import type { Ability, CharacterData, Domains, ModifierCondition } from '../types';
import {
  classifyCombatHitTier,
  computeHitDifficulty,
  type CombatHitTierResult,
  type HitAttackMode,
} from './bruxoCombatEngine';
import { BRUXO_STORAGE_KEYS, getBruxoConfig } from './bruxoConfig';
import { resolveArcanaAttribute, resolveArcanaSkill } from './arcanaLookup';
import {
  getCharacterSkillCatalog,
  getEffectiveStatValue,
} from './combatTrackerHelpers';
import { computeManualDiceGrowthPreview } from './damageManaGrowth';
import {
  countSkillSuccesses,
  rollSkillDice,
  type SkillDieRoll,
} from './diceRollOperations';
import type { DiceRollRequest } from './diceRollRequest';

export type SpellPotencyKey = 'leve' | 'moderada' | 'grave' | 'massiva';
export type SpellTargetsAreaKey = 'unico' | 'multiplos' | 'area_pequena' | 'area_grande';
export type SpellDurationKey = 'instantanea' | 'cena' | 'estendida' | 'permanente';
export type SpellRangeKey = 'toque' | 'curto' | 'longo' | 'simpatico';
export type SpellNatureKey = 'convencional' | 'sutil' | 'alterar_materia' | 'criar_materia';

export type SpellResolutionMode =
  | 'direct_effect'
  | 'cast'
  | 'hit'
  | 'resisted'
  | 'cast_and_hit'
  | 'direct_damage';

export type SpellFailurePhase = 'inicio' | 'meio' | 'fim';

export type SpellAuxPrepFocus = 'vigor' | 'foco' | 'graca';

export interface SpellAuxPrepSkill {
  id: string;
  label: string;
  focus: SpellAuxPrepFocus;
  applied: boolean;
}

export interface SpellVerbFamilyEntry {
  family: string;
  verbs: readonly string[];
}

/**
 * Catálogo completo das 11 famílias de verbos da Seção 04 (V5 Consolidada).
 */
export const SPELL_VERB_FAMILIES: readonly SpellVerbFamilyEntry[] = [
  {
    family: 'Acesso e autoridade',
    verbs: ['Convocar', 'Captar', 'Atrair', 'Despertar', 'Controlar', 'Dominar'],
  },
  {
    family: 'Movimento e direção',
    verbs: ['Impulsionar', 'Mover', 'Acelerar', 'Frear', 'Girar', 'Acompanhar', 'Arremessar'],
  },
  {
    family: 'Geometria',
    verbs: ['Moldar', 'Alongar', 'Comprimir', 'Fragmentar', 'Unir'],
  },
  {
    family: 'Escala e distribuição',
    verbs: ['Engrandecer', 'Reduzir', 'Expandir', 'Dividir', 'Reunir', 'Multiplicar'],
  },
  {
    family: 'Intensidade',
    verbs: ['Amplificar', 'Concentrar', 'Enfraquecer', 'Aquecer', 'Resfriar'],
  },
  {
    family: 'Transformação',
    verbs: ['Gerar', 'Materializar', 'Solidificar', 'Liquefazer', 'Transmutar'],
  },
  {
    family: 'Conexão',
    verbs: ['Vincular', 'Conectar', 'Transmitir', 'Sincronizar'],
  },
  {
    family: 'Permanência',
    verbs: ['Sustentar', 'Manter', 'Estabilizar', 'Ancorar', 'Selar'],
  },
  {
    family: 'Percepção',
    verbs: ['Detectar', 'Distinguir', 'Identificar', 'Reconhecer'],
  },
  {
    family: 'Condição',
    verbs: ['Ativar', 'Aguardar', 'Comparar', 'Repetir', 'Condicionar'],
  },
  {
    family: 'Interferência e conclusão',
    verbs: ['Desviar', 'Dissipar', 'Romper', 'Silenciar', 'Inverter', 'Liberar', 'Interromper', 'Encerrar'],
  },
];

export interface SpellVerbCatalogItem {
  verb: string;
  family: string;
}

export const SPELL_VERB_CATALOG: readonly SpellVerbCatalogItem[] = SPELL_VERB_FAMILIES.flatMap(
  (entry) => entry.verbs.map((verb) => ({ verb, family: entry.family })),
);

export function searchSpellVerbs(query: string): SpellVerbCatalogItem[] {
  const norm = query
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
  if (!norm) return [...SPELL_VERB_CATALOG];
  return SPELL_VERB_CATALOG.filter((item) => {
    const vNorm = item.verb.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const fNorm = item.family.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return vNorm.includes(norm) || fNorm.includes(norm);
  });
}

export interface SpellOperationStep {
  id: string;
  verb: string;
  object: string;
  transformation: string;
  domainOrKnowledge: string;
  requiredCondition: string;
  conditionMet: boolean;
  /** Dependências explícitas entre comandos */
  dependsOnStepIds?: string[];
  /** Dispensa por operação inata (reduz P pago, preserva etapa estrutural) */
  isInnateDispensation?: boolean;
  dispensationReason?: string;
  innateObject?: string;
  innateDomains?: string;
  innateCondition?: string;
  innateLimit?: string;
  /** Condição de término obrigatória para comandos "Repetir" */
  repeatStopCondition?: string;
  /** Marca se o comando (ex.: Amplificar) acrescenta +1 estágio de dano */
  amplifiesDamage?: boolean;
  /** Campos reutilizados pela Calculadora de Rituais */
  responsible?: string;
  simultaneous?: boolean;
}

export const SPELL_SUGGESTED_VERBS = [
  'Convocar',
  'Controlar',
  'Moldar',
  'Amplificar',
  'Gerar',
  'Dividir',
  'Vincular',
  'Sustentar',
  'Selar',
  'Arremessar',
  'Repetir',
] as const;

export const FAILURE_CONSEQUENCE_GUIDANCE: Record<
  SpellFailurePhase,
  { label: string; summary: string; arbitrationNote: string }
> = {
  inicio: {
    label: 'Início da sequência',
    summary: 'A manifestação se dissipa antes de ganhar forma.',
    arbitrationNote:
      'Referência para arbitragem do mestre: a ordem inicial falha sem consolidar o efeito. Nenhuma condição ou dano automático é aplicado.',
  },
  meio: {
    label: 'Meio da sequência',
    summary: 'A energia pode retornar ao conjurador.',
    arbitrationNote:
      'Referência para arbitragem do mestre: há energia já mobilizada sem fechamento. O mestre decide eventual rebote narrativo ou mecânico.',
  },
  fim: {
    label: 'Fim da sequência',
    summary: 'A manifestação pode atingir um destino involuntário.',
    arbitrationNote:
      'Referência para arbitragem do mestre: o fenômeno já tomou forma e escapa ao controle final. O mestre arbitra o desvio ou impacto.',
  },
};

export interface SpellGraphValidationResult {
  valid: boolean;
  brokenDependencies: Array<{ stepId: string; missingDepId: string }>;
  accidentalCycles: string[][];
  controlledLoops: Array<{ stepId: string; stopCondition: string }>;
  missingRepeatStopConditions: string[];
  executorConflicts: Array<{ responsible: string; stepIds: string[] }>;
}

function normalizePersonKey(raw?: string): string {
  return (raw || '').trim().toLowerCase();
}

export function validateSpellStepGraph(steps: SpellOperationStep[]): SpellGraphValidationResult {
  const byId = new Map(steps.map((s) => [s.id, s]));
  const brokenDependencies: Array<{ stepId: string; missingDepId: string }> = [];
  const controlledLoops: Array<{ stepId: string; stopCondition: string }> = [];
  const missingRepeatStopConditions: string[] = [];

  for (const step of steps) {
    const isRepeat = /^repetir\b/i.test((step.verb || '').trim());
    const stopCond = (step.repeatStopCondition || '').trim();
    if (isRepeat && !stopCond) {
      missingRepeatStopConditions.push(step.id);
    } else if (isRepeat && stopCond) {
      controlledLoops.push({ stepId: step.id, stopCondition: stopCond });
    }
    for (const depId of step.dependsOnStepIds || []) {
      if (!byId.has(depId)) {
        brokenDependencies.push({ stepId: step.id, missingDepId: depId });
      }
    }
  }

  // Conflitos de executor simultâneo no mesmo responsável
  const simByResp = new Map<string, string[]>();
  for (const step of steps) {
    if (!step.simultaneous || step.isInnateDispensation) continue;
    const resp = normalizePersonKey(step.responsible);
    if (!resp) continue;
    const arr = simByResp.get(resp) || [];
    arr.push(step.id);
    simByResp.set(resp, arr);
  }
  const executorConflicts: Array<{ responsible: string; stepIds: string[] }> = [];
  for (const [responsible, stepIds] of simByResp.entries()) {
    if (stepIds.length > 1) {
      executorConflicts.push({ responsible, stepIds });
    }
  }

  // Detecção de ciclos em dependsOnStepIds (permitindo Repetir com condição de término)
  const accidentalCycles: string[][] = [];
  const state = new Map<string, 0 | 1 | 2>(); // 0=unvisited, 1=visiting, 2=done

  const dfs = (id: string, stack: string[]) => {
    state.set(id, 1);
    const step = byId.get(id);
    const deps = step?.dependsOnStepIds || [];
    for (const depId of deps) {
      if (!byId.has(depId)) continue;
      const depState = state.get(depId) || 0;
      if (depState === 1) {
        const cycleStart = stack.indexOf(depId);
        const cycle = cycleStart >= 0 ? stack.slice(cycleStart) : [depId, id];
        const hasValidRepeat = cycle.some((cid) => {
          const cs = byId.get(cid);
          return (
            cs &&
            /^repetir\b/i.test((cs.verb || '').trim()) &&
            Boolean((cs.repeatStopCondition || '').trim())
          );
        });
        if (!hasValidRepeat) {
          accidentalCycles.push(cycle);
        }
      } else if (depState === 0) {
        dfs(depId, [...stack, depId]);
      }
    }
    state.set(id, 2);
  };

  for (const step of steps) {
    if ((state.get(step.id) || 0) === 0) {
      dfs(step.id, [step.id]);
    }
  }

  const valid =
    brokenDependencies.length === 0 &&
    accidentalCycles.length === 0 &&
    missingRepeatStopConditions.length === 0 &&
    executorConflicts.length === 0;

  return {
    valid,
    brokenDependencies,
    accidentalCycles,
    controlledLoops,
    missingRepeatStopConditions,
    executorConflicts,
  };
}

export interface ArquitetoOption<K extends string> {
  key: K;
  label: string;
  pc: number;
}

export const ARQUITETO_POTENCY_OPTIONS: ArquitetoOption<SpellPotencyKey>[] = [
  { key: 'leve', label: 'Leve', pc: 1 },
  { key: 'moderada', label: 'Moderada', pc: 3 },
  { key: 'grave', label: 'Grave', pc: 6 },
  { key: 'massiva', label: 'Massiva', pc: 10 },
];

export const ARQUITETO_TARGETS_OPTIONS: ArquitetoOption<SpellTargetsAreaKey>[] = [
  { key: 'unico', label: 'Único', pc: 0 },
  { key: 'multiplos', label: 'Múltiplos', pc: 2 },
  { key: 'area_pequena', label: 'Área pequena', pc: 3 },
  { key: 'area_grande', label: 'Área grande', pc: 6 },
];

export const ARQUITETO_DURATION_OPTIONS: ArquitetoOption<SpellDurationKey>[] = [
  { key: 'instantanea', label: 'Instantânea', pc: 0 },
  { key: 'cena', label: 'Cena', pc: 2 },
  { key: 'estendida', label: 'Estendida', pc: 5 },
  { key: 'permanente', label: 'Permanente', pc: 15 },
];

export const ARQUITETO_RANGE_OPTIONS: ArquitetoOption<SpellRangeKey>[] = [
  { key: 'toque', label: 'Toque', pc: 0 },
  { key: 'curto', label: 'Curto', pc: 1 },
  { key: 'longo', label: 'Longo', pc: 3 },
  { key: 'simpatico', label: 'Simpático', pc: 10 },
];

export const ARQUITETO_NATURE_OPTIONS: ArquitetoOption<SpellNatureKey>[] = [
  { key: 'convencional', label: 'Convencional', pc: 0 },
  { key: 'sutil', label: 'Sutil', pc: 3 },
  { key: 'alterar_materia', label: 'Alterar matéria', pc: 5 },
  { key: 'criar_materia', label: 'Criar matéria', pc: 8 },
];

export const SPELL_DOMAIN_OPTIONS: Array<{
  key: keyof Domains;
  label: string;
}> = [
  { key: 'fire', label: 'Fogo' },
  { key: 'water', label: 'Água' },
  { key: 'air', label: 'Ar' },
  { key: 'earth', label: 'Terra' },
  { key: 'anima', label: 'Ânima' },
];

export const SPELL_ATTRIBUTE_OPTIONS = [
  { key: 'strength', label: 'Força' },
  { key: 'dexterity', label: 'Destreza' },
  { key: 'agility', label: 'Agilidade' },
  { key: 'constitution', label: 'Constituição' },
  { key: 'intelligence', label: 'Inteligência' },
  { key: 'perception', label: 'Percepção' },
  { key: 'reasoning', label: 'Raciocínio' },
  { key: 'wisdom', label: 'Sabedoria' },
  { key: 'empathy', label: 'Empatia' },
  { key: 'manipulation', label: 'Manipulação' },
  { key: 'expression', label: 'Expressão' },
  { key: 'resilience', label: 'Resiliência' },
] as const;

export interface SpellRefinementNote {
  property: string;
  successes: number;
  note: string;
}

export interface SpellConfig {
  id: string;
  sourceAbilityId?: string;
  name: string;
  casterName: string;
  intention: string;
  comprehensionExplanation: string;
  paradigm: string;
  domainKey: keyof Domains;
  fluxoOverride: number | null;
  energySourceDescription: string;
  range: SpellRangeKey;
  rangeMeters: string;
  targetsDescription: string;
  durationDescription: string;
  magnitude: string;
  limitations: string;
  environmentConditions: string;
  effectDescription: string;
  steps: SpellOperationStep[];
  /** Perícias auxiliares de preparo (somente magia: +1 Atma específico cada) */
  auxPrepSkills?: SpellAuxPrepSkill[];
  /** Substituição justificada do Domínio por Personalidade */
  paradigmSubstitution?: {
    skillKey: string;
    label: string;
    justification: string;
    active: boolean;
  } | null;
  /** Marca manifestação ofensiva convencional (referência 1d6 em P>=3 estrutural) */
  isOffensiveManifestation?: boolean;
  registeredBaseDamage?: string;
  innateBaseDamage?: string;
  /** Refinamentos de execução declarados ANTES do acerto */
  refinements?: {
    damageSuccesses: number;
    selectedDiceOption?: string;
    notes: SpellRefinementNote[];
  };
  deflectionCancelledHits?: number;
  hitAttackMode?: HitAttackMode;
  targetDefense?: {
    targetVelocidade: number;
    targetCombat: number;
    sizeAdjustment?: number;
    sceneAdjustment?: number;
  } | null;
  efficiencyOriginal?: number | null;
  efficiencyCurrent?: number | null;
  lifecycleStatus?: 'rascunho' | 'aprendida' | 'armazenada' | 'sustentada' | 'encerrada';
  sustainedState?: {
    active: boolean;
    validUntil: string;
    trigger: string;
    containerOwner: string;
    thirdPartyAuth: string;
    source: string;
    endCondition: string;
    ruptureEffect: string;
  };
  almaRecovered?: number;
  atmaAllocation?: Record<string, number>;
  executedActionIds?: string[];
  failureInspectionPhase?: SpellFailurePhase | null;
  isLegacyPcDraft?: boolean;
  legacyNotice?: string;
  /** Reconhecimento excepcional de operação composta pelo mestre. */
  masterCompoundCountOverride: number | null;
  compoundTechniqueJustification: string;
  /** Ajuste M de dificuldade do mestre (inicialmente 0). */
  difficultyAdjustment: number;
  difficultyJustification: string;
  costJustification: string;
  timeJustification: string;
  /** Valores reais editáveis ou vindos da habilidade cadastrada. */
  realDifficulty: number | null;
  realApCost: number | null;
  realManaCost: number | null;
  /** Snapshot somente leitura do custo original quando importado da ficha. */
  registeredAbilityCost?: string;
  registeredAbilityDifficulty?: number | null;
  registeredAbilityTicks?: number | null;
  registeredAbilityManaNumeric?: number | null;
  circumstantialModifier: number;
  rollCondition: ModifierCondition;
  damageFormula: string;
  damageType: string;
  resolutionMode: SpellResolutionMode;
  hitAttributeKey: string;
  hitSkillKey: string;
  hitDifficulty: number | null;
  resistedLabel: string;
  resistedDifficulty: number | null;
  /** Referência histórica opcional de PC (nunca converte automaticamente). */
  potency: SpellPotencyKey;
  targetsArea: SpellTargetsAreaKey;
  duration: SpellDurationKey;
  nature: SpellNatureKey;
  gmPcAdjustment: number;
  updatedAt: string;
}

export interface ComplexityBreakdown {
  potencyPc: number;
  targetsAreaPc: number;
  durationPc: number;
  rangePc: number;
  naturePc: number;
  gmAdjustment: number;
  baseTotalPc: number;
  totalPc: number;
}

export interface SpellStepEstimate {
  incomplete: boolean;
  allDispensedNeedsGmArbitration: boolean;
  rawStepsCount: number;
  structuralStepsCount: number;
  innateDispensedCount: number;
  /** Passos efetivamente cobrados (P_pago) */
  validatedStepsCount: number;
  compoundOverrideApplied: boolean;
  compoundOverrideNeedsJustification: boolean;
  difficultyAdjustment: number;
  suggestedDifficulty: number | null;
  suggestedAp: number | null;
  suggestedFreeAtma: number | null;
  auxPrepSpecificCosts: Record<SpellAuxPrepFocus, number>;
  suggestedSpecificAtmaTotal: number;
  suggestedMana: number | null;
  amplificarCount: number;
  baseOffensiveDamageFormula: string;
  domainLabel: string;
  domainValue: number;
  executionDiceCount: number;
  executionUntrained: boolean;
  fluxoValue: number;
  pendingConditions: SpellOperationStep[];
  graphValidation: SpellGraphValidationResult;
  hasThrowVerb: boolean;
  hasSeparateHitResolution: boolean;
  diffVsRegistered: {
    difficultyDelta: number | null;
    apDelta: number | null;
    manaDelta: number | null;
  };
}

export interface SpellSkillCheckResult {
  stepLabel: 'Execução (Domínio + Fluxo)' | 'Execução (Paradigma)' | 'Acerto' | 'Teste Resistido';
  skillLabel: string;
  attributeLabel: string;
  diceCount: number;
  modifierLabel: string;
  modifierValue: number;
  totalModifier: number;
  condition: ModifierCondition;
  difficulty: number;
  difficultyWasPending: boolean;
  netSuccesses: number;
  grossHits: number;
  baseOnes: number;
  outcomeLabel: string;
  rolls: SkillDieRoll[];
}

export interface SpellResolutionResult {
  mode: SpellResolutionMode;
  simulated: boolean;
  executionSucceeded: boolean;
  noAutoDamageOnFailure: boolean;
  efficiencyOriginal: number;
  efficiencyCurrent: number;
  deflectionCancelledHits: number;
  postDeflectionHits: number | null;
  hitTier: CombatHitTierResult | null;
  preHitRefinementStages: number;
  amplificarStages: number;
  hitTierBonusStages: number;
  finalDamageStages: number;
  resolvedDamageFormula: string;
  extraManaConsultiveStages: 0;
  castCheck?: SpellSkillCheckResult;
  hitCheck?: SpellSkillCheckResult;
  resistedCheck?: SpellSkillCheckResult;
  preservedDamageFormula: string;
  directEffectNote?: string;
}

export function createSpellStep(overrides: Partial<SpellOperationStep> = {}): SpellOperationStep {
  return {
    id: overrides.id || `step-${crypto.randomUUID()}`,
    verb: overrides.verb ?? '',
    object: overrides.object ?? '',
    transformation: overrides.transformation ?? '',
    domainOrKnowledge: overrides.domainOrKnowledge ?? '',
    requiredCondition: overrides.requiredCondition ?? '',
    conditionMet: overrides.conditionMet ?? true,
    dependsOnStepIds: overrides.dependsOnStepIds ? [...overrides.dependsOnStepIds] : [],
    isInnateDispensation: overrides.isInnateDispensation ?? false,
    dispensationReason: overrides.dispensationReason ?? '',
    innateObject: overrides.innateObject ?? '',
    innateDomains: overrides.innateDomains ?? '',
    innateCondition: overrides.innateCondition ?? '',
    innateLimit: overrides.innateLimit ?? '',
    repeatStopCondition: overrides.repeatStopCondition ?? '',
    amplifiesDamage:
      overrides.amplifiesDamage ?? /^amplificar\b/i.test((overrides.verb ?? '').trim()),
    responsible: overrides.responsible ?? '',
    simultaneous: overrides.simultaneous ?? false,
  };
}

export function duplicateSpellStep(step: SpellOperationStep): SpellOperationStep {
  return {
    ...step,
    id: `step-${crypto.randomUUID()}`,
    dependsOnStepIds: step.dependsOnStepIds ? [...step.dependsOnStepIds] : [],
  };
}

export function reorderSpellSteps(
  steps: SpellOperationStep[],
  index: number,
  direction: 'up' | 'down',
): SpellOperationStep[] {
  const target = direction === 'up' ? index - 1 : index + 1;
  if (index < 0 || index >= steps.length || target < 0 || target >= steps.length) {
    return steps;
  }
  const next = [...steps];
  const [moved] = next.splice(index, 1);
  next.splice(target, 0, moved);
  return next;
}

export function formatSpellStepsAsPhrases(steps: SpellOperationStep[]): string[] {
  return steps.map((step, idx) => {
    const verb = step.verb.trim() || 'operação';
    const obj = step.object.trim();
    const trans = step.transformation.trim();
    const domain = step.domainOrKnowledge.trim();
    const cond = step.requiredCondition.trim();

    const coreParts = [verb, obj].filter(Boolean).join(' ');
    const details: string[] = [];
    if (trans) details.push(`para ${trans}`);
    if (domain) details.push(`[${domain}]`);
    if (step.isInnateDispensation) {
      details.push(`(INATA DISPENSADA: ${step.dispensationReason || 'técnica registrada'})`);
    }
    if (cond) {
      details.push(step.conditionMet ? `(condição: ${cond})` : `(PENDÊNCIA: ${cond})`);
    }
    if (step.repeatStopCondition?.trim()) {
      details.push(`(até: ${step.repeatStopCondition.trim()})`);
    }
    if (step.simultaneous) details.push('(simultânea)');
    if (step.responsible?.trim()) details.push(`— resp.: ${step.responsible.trim()}`);

    return `${idx + 1}. ${coreParts}${details.length > 0 ? ` ${details.join(' ')}` : ''}.`;
  });
}

export function classifyStepFailurePosition(
  stepIndex: number,
  totalSteps: number,
): SpellFailurePhase {
  if (totalSteps <= 1 || stepIndex <= 0) return 'inicio';
  if (stepIndex >= totalSteps - 1) return 'fim';
  return 'meio';
}

export function createDefaultSpellConfig(characterData?: CharacterData): SpellConfig {
  const casterName = characterData?.identity?.name || '';
  return {
    id: `spell-${crypto.randomUUID()}`,
    name: '',
    casterName,
    intention: '',
    comprehensionExplanation: '',
    paradigm: '',
    domainKey: 'fire',
    fluxoOverride: null,
    energySourceDescription: '',
    range: 'curto',
    rangeMeters: '',
    targetsDescription: 'Único',
    durationDescription: 'Instantânea',
    magnitude: '',
    limitations: '',
    environmentConditions: '',
    effectDescription: '',
    steps: [],
    auxPrepSkills: [],
    paradigmSubstitution: null,
    isOffensiveManifestation: false,
    registeredBaseDamage: '',
    innateBaseDamage: '',
    refinements: { damageSuccesses: 0, notes: [] },
    deflectionCancelledHits: 0,
    hitAttackMode: 'magic',
    targetDefense: null,
    efficiencyOriginal: null,
    efficiencyCurrent: null,
    lifecycleStatus: 'rascunho',
    almaRecovered: 0,
    atmaAllocation: {},
    executedActionIds: [],
    failureInspectionPhase: null,
    isLegacyPcDraft: false,
    legacyNotice: '',
    masterCompoundCountOverride: null,
    compoundTechniqueJustification: '',
    difficultyAdjustment: 0,
    difficultyJustification: '',
    costJustification: '',
    timeJustification: '',
    realDifficulty: null,
    realApCost: null,
    realManaCost: null,
    circumstantialModifier: 0,
    rollCondition: 'normal',
    damageFormula: '',
    damageType: 'arcano',
    resolutionMode: 'cast',
    hitAttributeKey: 'dexterity',
    hitSkillKey: 'marksmanship',
    hitDifficulty: null,
    resistedLabel: 'Resistência do alvo',
    resistedDifficulty: null,
    potency: 'moderada',
    targetsArea: 'unico',
    duration: 'instantanea',
    nature: 'convencional',
    gmPcAdjustment: 0,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Normaliza rascunhos legados da antiga tabela PC e ignora com segurança
 * flags obsoletas de Mana extra automática sem mutar histórico ou inventar passos.
 */
export function normalizeLegacyPcSpellDraft(rawDraft: Record<string, unknown>): SpellConfig {
  const base = createDefaultSpellConfig();
  const cleanCopy: Record<string, unknown> = { ...rawDraft };
  delete cleanCopy.extraManaCost;
  delete cleanCopy.extraManaAppliesToDamageGrowth;
  delete cleanCopy.prepaidManaGrowth;

  const steps = Array.isArray(rawDraft.steps) ? (rawDraft.steps as SpellOperationStep[]) : [];
  const hasHistoricalPc =
    typeof rawDraft.potency === 'string' ||
    typeof rawDraft.gmPcAdjustment === 'number' ||
    typeof rawDraft.nature === 'string';
  const isLegacyPcDraft = Boolean(rawDraft.isLegacyPcDraft) || (steps.length === 0 && hasHistoricalPc);

  return {
    ...base,
    ...(cleanCopy as Partial<SpellConfig>),
    steps,
    auxPrepSkills: Array.isArray(rawDraft.auxPrepSkills)
      ? (rawDraft.auxPrepSkills as SpellAuxPrepSkill[])
      : [],
    executedActionIds: Array.isArray(rawDraft.executedActionIds)
      ? (rawDraft.executedActionIds as string[])
      : [],
    isLegacyPcDraft,
    legacyNotice: isLegacyPcDraft
      ? 'Rascunho antigo importado da tabela histórica de PC (sem passos estruturados). Revisão manual necessária antes de conjurar na V5.'
      : (rawDraft.legacyNotice as string) || '',
  };
}

export function formatPendingNumber(value: number | null | undefined, suffix = ''): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 'Pendente';
  }
  return suffix ? `${value}${suffix}` : String(value);
}

/** Referência histórica opcional: nunca converte PC em passos, sucessos, custo ou dificuldade. */
export function calculateComplexityPoints(
  config: Pick<
    SpellConfig,
    'potency' | 'targetsArea' | 'duration' | 'range' | 'nature' | 'gmPcAdjustment'
  >,
): ComplexityBreakdown {
  const potencyPc =
    ARQUITETO_POTENCY_OPTIONS.find((o) => o.key === config.potency)?.pc ?? 0;
  const targetsAreaPc =
    ARQUITETO_TARGETS_OPTIONS.find((o) => o.key === config.targetsArea)?.pc ?? 0;
  const durationPc =
    ARQUITETO_DURATION_OPTIONS.find((o) => o.key === config.duration)?.pc ?? 0;
  const rangePc = ARQUITETO_RANGE_OPTIONS.find((o) => o.key === config.range)?.pc ?? 0;
  const naturePc = ARQUITETO_NATURE_OPTIONS.find((o) => o.key === config.nature)?.pc ?? 0;
  const gmAdjustment = Math.trunc(config.gmPcAdjustment || 0);
  const baseTotalPc = potencyPc + targetsAreaPc + durationPc + rangePc + naturePc;
  return {
    potencyPc,
    targetsAreaPc,
    durationPc,
    rangePc,
    naturePc,
    gmAdjustment,
    baseTotalPc,
    totalPc: baseTotalPc + gmAdjustment,
  };
}

function detectDomainFromText(text: string): keyof Domains | null {
  const norm = text.toLowerCase();
  if (/\bfogo\b|\bchama|\bígn/.test(norm)) return 'fire';
  if (/\b[aá]gua\b|\bgelo\b|\bmar/.test(norm)) return 'water';
  if (/\bar\b|\bvento\b|\brel[aâ]mpago/.test(norm)) return 'air';
  if (/\bterra\b|\brocha\b|\bpedra/.test(norm)) return 'earth';
  if (/\b[aâ]nima\b|\banima\b|\bvida|\balma/.test(norm)) return 'anima';
  return null;
}

/**
 * Carrega uma habilidade da ficha sem sobrescrever ou mutar o item original.
 * Preserva o custo original cadastrado para comparação com a estimativa por passos.
 */
export function importAbilityToSpellConfig(
  ability: Ability,
  characterData?: CharacterData,
): SpellConfig {
  const base = createDefaultSpellConfig(characterData);
  const costText = ability.cost || '';
  const mechanicText = ability.mechanic || '';
  const combined = `${ability.name} ${costText} ${mechanicText} ${ability.description || ''}`;

  const manaMatch = costText.match(/(\d+)\s*(?:de\s*)?(?:atma|mana|natureza|vigor|foco|gra[çc]a|alma)/i);
  const ticksMatch = `${costText} ${mechanicText}`.match(/(\d+)\s*(?:ticks?|ap)\b/i);
  const difMatch = mechanicText.match(/(?:dif(?:iculdade)?|cd)\s*[:=]?\s*(\d+)/i);
  const dmgMatch = mechanicText.match(/\b(\d+d\d+(?:\s*[+-]\s*\d+)?)\b/i);

  const detectedDomain = detectDomainFromText(combined);
  const parsedMana = manaMatch ? parseInt(manaMatch[1], 10) : null;
  const parsedTicks = ticksMatch ? parseInt(ticksMatch[1], 10) : null;
  const parsedDif = difMatch ? parseInt(difMatch[1], 10) : null;
  const parsedDmg = dmgMatch ? dmgMatch[1].replace(/\s+/g, '') : '';

  return {
    ...base,
    id: `spell-${crypto.randomUUID()}`,
    sourceAbilityId: ability.id,
    name: ability.name,
    intention: ability.description || '',
    effectDescription: [ability.mechanic, ability.description].filter(Boolean).join('\n\n'),
    casterName: characterData?.identity?.name || base.casterName,
    domainKey: detectedDomain || base.domainKey,
    realDifficulty: parsedDif,
    realApCost: parsedTicks,
    realManaCost: parsedMana,
    registeredAbilityCost: ability.cost || '',
    registeredAbilityDifficulty: parsedDif,
    registeredAbilityTicks: parsedTicks,
    registeredAbilityManaNumeric: parsedMana,
    registeredBaseDamage: parsedDmg,
    damageFormula: parsedDmg,
    isOffensiveManifestation: Boolean(parsedDmg),
    resolutionMode: parsedDmg ? 'cast_and_hit' : 'cast',
  };
}

export function getCharacterAttributeValue(
  characterData: CharacterData | undefined,
  attributeKey: string,
): { label: string; value: number } {
  const meta =
    SPELL_ATTRIBUTE_OPTIONS.find((a) => a.key === attributeKey) ||
    SPELL_ATTRIBUTE_OPTIONS.find((a) => a.key === 'intelligence')!;
  if (!characterData) return { label: meta.label, value: 0 };

  const a = characterData.attributes;
  let base = 0;
  if (meta.key === 'strength') base = a?.physical?.strength ?? 0;
  else if (meta.key === 'dexterity') base = a?.physical?.dexterity ?? 0;
  else if (meta.key === 'agility') base = a?.physical?.agility ?? 0;
  else if (meta.key === 'constitution') base = a?.physical?.constitution ?? 0;
  else if (meta.key === 'intelligence') base = a?.mental?.intelligence ?? 0;
  else if (meta.key === 'perception') base = a?.mental?.perception ?? 0;
  else if (meta.key === 'reasoning') base = a?.mental?.reasoning ?? 0;
  else if (meta.key === 'wisdom') base = a?.mental?.wisdom ?? 0;
  else if (meta.key === 'empathy') base = a?.social?.empathy ?? 0;
  else if (meta.key === 'manipulation') base = a?.social?.manipulation ?? 0;
  else if (meta.key === 'expression') base = a?.social?.expression ?? 0;
  else if (meta.key === 'resilience') base = a?.social?.resilience ?? 0;

  return {
    label: meta.label,
    value: getEffectiveStatValue(base, meta.label, characterData.gmModifiers),
  };
}

export function getCharacterSkillValue(
  characterData: CharacterData | undefined,
  skillKey: string,
): { label: string; value: number } {
  if (!characterData) {
    const resolved = resolveArcanaSkill(skillKey);
    return { label: resolved?.label || skillKey || 'Ocultismo', value: 0 };
  }
  const catalog = getCharacterSkillCatalog(characterData);
  const found = catalog.find(
    (s) => s.key === skillKey || s.label.toLowerCase() === skillKey.toLowerCase(),
  );
  if (found) return { label: found.label, value: found.value };

  const resolvedAttr = resolveArcanaAttribute(skillKey);
  if (resolvedAttr) {
    return getCharacterAttributeValue(characterData, resolvedAttr.key);
  }
  const resolvedSkill = resolveArcanaSkill(skillKey);
  return { label: resolvedSkill?.label || skillKey || 'Ocultismo', value: 0 };
}

/**
 * Calcula estimativa V5 de Magia por Passos:
 *   P_estrutural = passos declarados
 *   P_pago = passos ativos não dispensados por operação inata
 *   DIF = 3 + 2 * P + M
 *   Tempo = 3 + P AP
 *   Custo Atma = P livres + 1 específico por perícia auxiliar aplicada (Foco / Vigor / Graça)
 */
export function computeSpellStepEstimate(
  config: SpellConfig,
  characterData?: CharacterData,
): SpellStepEstimate {
  const cfg = getBruxoConfig();
  const steps = config.steps || [];
  const rawStepsCount = steps.length;
  const structuralStepsCount = rawStepsCount;
  const innateDispensedCount = steps.filter((s) => Boolean(s.isInnateDispensation)).length;
  const nonDispensedCount = Math.max(0, rawStepsCount - innateDispensedCount);

  const hasCompoundJustification = (config.compoundTechniqueJustification || '').trim().length > 0;
  const hasOverride =
    config.masterCompoundCountOverride !== null &&
    config.masterCompoundCountOverride !== undefined &&
    Number.isFinite(config.masterCompoundCountOverride);

  const compoundOverrideApplied = Boolean(hasOverride && hasCompoundJustification);
  const compoundOverrideNeedsJustification = Boolean(hasOverride && !hasCompoundJustification);

  const validatedStepsCount = compoundOverrideApplied
    ? Math.max(0, Math.trunc(config.masterCompoundCountOverride as number))
    : nonDispensedCount;

  const difficultyAdjustment = Math.trunc(config.difficultyAdjustment || 0);
  const allDispensedNeedsGmArbitration = rawStepsCount > 0 && validatedStepsCount === 0;
  const incomplete = rawStepsCount <= 0 || allDispensedNeedsGmArbitration;

  const auxPrepSpecificCosts: Record<SpellAuxPrepFocus, number> = {
    vigor: 0,
    foco: 0,
    graca: 0,
  };
  for (const aux of config.auxPrepSkills || []) {
    if (!aux.applied) continue;
    auxPrepSpecificCosts[aux.focus] += cfg.spellPrepSpecificSurcharge;
  }
  const suggestedSpecificAtmaTotal =
    auxPrepSpecificCosts.vigor + auxPrepSpecificCosts.foco + auxPrepSpecificCosts.graca;

  const suggestedDifficulty = incomplete
    ? null
    : cfg.spellDiffBase + cfg.spellDiffPerStep * validatedStepsCount + difficultyAdjustment;
  const suggestedAp = incomplete ? null : cfg.spellApBase + validatedStepsCount;
  const suggestedFreeAtma = incomplete ? null : validatedStepsCount * cfg.spellManaPerStep;
  const suggestedMana =
    suggestedFreeAtma === null ? null : suggestedFreeAtma + suggestedSpecificAtmaTotal;

  const domainMeta =
    SPELL_DOMAIN_OPTIONS.find((d) => d.key === config.domainKey) || SPELL_DOMAIN_OPTIONS[0];
  const domainValue = Math.max(0, characterData?.domains?.[config.domainKey] ?? 0);
  const executionUntrained = domainValue <= 0;
  const executionDiceCount = Math.max(1, domainValue);
  const fluxoValue =
    config.fluxoOverride !== null && Number.isFinite(config.fluxoOverride)
      ? Math.trunc(config.fluxoOverride)
      : Math.trunc(characterData?.spiritus?.fluxo ?? 0);

  const pendingConditions = steps.filter(
    (s) => s.requiredCondition.trim().length > 0 && !s.conditionMet,
  );
  const graphValidation = validateSpellStepGraph(steps);

  const amplificarCount = steps.filter(
    (s) =>
      !s.isInnateDispensation &&
      (Boolean(s.amplifiesDamage) || /^amplificar\b/i.test((s.verb || '').trim())),
  ).length;

  const hasThrowVerb = steps.some((s) =>
    /arremess|lan[cç]ar|disparar|impulsion/i.test((s.verb || '').trim()),
  );
  const hasSeparateHitResolution =
    config.resolutionMode === 'hit' || config.resolutionMode === 'cast_and_hit';

  const explicitDmg =
    (config.innateBaseDamage || '').trim() ||
    (config.registeredBaseDamage || '').trim() ||
    (config.damageFormula || '').trim();
  const baseOffensiveDamageFormula = explicitDmg
    ? explicitDmg
    : (config.isOffensiveManifestation || hasThrowVerb) && structuralStepsCount >= 3
      ? '1d6'
      : '';

  const regDif = config.registeredAbilityDifficulty ?? null;
  const regAp = config.registeredAbilityTicks ?? null;
  const regMana = config.registeredAbilityManaNumeric ?? null;

  return {
    incomplete,
    allDispensedNeedsGmArbitration,
    rawStepsCount,
    structuralStepsCount,
    innateDispensedCount,
    validatedStepsCount,
    compoundOverrideApplied,
    compoundOverrideNeedsJustification,
    difficultyAdjustment,
    suggestedDifficulty,
    suggestedAp,
    suggestedFreeAtma,
    auxPrepSpecificCosts,
    suggestedSpecificAtmaTotal,
    suggestedMana,
    amplificarCount,
    baseOffensiveDamageFormula,
    domainLabel: domainMeta.label,
    domainValue,
    executionDiceCount,
    executionUntrained,
    fluxoValue,
    pendingConditions,
    graphValidation,
    hasThrowVerb,
    hasSeparateHitResolution,
    diffVsRegistered: {
      difficultyDelta:
        suggestedDifficulty !== null && regDif !== null ? suggestedDifficulty - regDif : null,
      apDelta: suggestedAp !== null && regAp !== null ? suggestedAp - regAp : null,
      manaDelta: suggestedMana !== null && regMana !== null ? suggestedMana - regMana : null,
    },
  };
}

function formatOutcomeLabel(netSuccesses: number): string {
  if (netSuccesses >= 1) return `${netSuccesses} Sucesso(s)`;
  if (netSuccesses === 0) return 'Falha (0)';
  if (netSuccesses === -1) return 'Erro Crítico (-1)';
  return `Falha Agravada (${netSuccesses})`;
}

function getPersonalitySkillValue(characterData: CharacterData | undefined, key: string): number {
  if (!characterData?.personality) return 0;
  if (key === 'courage' || key === 'coragem') return characterData.personality.courage ?? 0;
  if (key === 'conviction' || key === 'conviccao') return characterData.personality.conviction ?? 0;
  if (key === 'serenity' || key === 'serenidade') return characterData.personality.serenity ?? 0;
  return getCharacterSkillValue(characterData, key).value;
}

function runDomainExecutionCheck(
  config: SpellConfig,
  estimate: SpellStepEstimate,
  difficulty: number,
  difficultyWasPending: boolean,
  characterData: CharacterData | undefined,
  rng: () => number,
): SpellSkillCheckResult {
  const useParadigmSub =
    Boolean(config.paradigmSubstitution?.active) &&
    Boolean(config.paradigmSubstitution?.justification?.trim());

  const diceCount = useParadigmSub
    ? Math.max(1, getPersonalitySkillValue(characterData, config.paradigmSubstitution!.skillKey))
    : estimate.executionDiceCount;
  const untrained = useParadigmSub
    ? getPersonalitySkillValue(characterData, config.paradigmSubstitution!.skillKey) <= 0
    : estimate.executionUntrained;

  const effectiveCondition: ModifierCondition =
    config.rollCondition === 'normal' && untrained
      ? 'desvantagem'
      : config.rollCondition;
  const circ = Math.trunc(config.circumstantialModifier || 0);
  const totalModifier = estimate.fluxoValue + circ;
  const rolls = rollSkillDice(diceCount, effectiveCondition, rng);
  const { netSuccesses, grossHits, baseOnes } = countSkillSuccesses(
    rolls,
    totalModifier,
    difficulty,
  );

  return {
    stepLabel: useParadigmSub ? 'Execução (Paradigma)' : 'Execução (Domínio + Fluxo)',
    skillLabel: useParadigmSub
      ? config.paradigmSubstitution!.label
      : `Domínio ${estimate.domainLabel}`,
    attributeLabel: 'Fluxo',
    diceCount,
    modifierLabel: 'Fluxo',
    modifierValue: estimate.fluxoValue,
    totalModifier,
    condition: effectiveCondition,
    difficulty,
    difficultyWasPending,
    netSuccesses,
    grossHits,
    baseOnes,
    outcomeLabel: formatOutcomeLabel(netSuccesses),
    rolls,
  };
}

function runSeparateSkillCheck(
  stepLabel: 'Acerto' | 'Teste Resistido',
  characterData: CharacterData | undefined,
  attributeKey: string,
  skillKey: string,
  difficultyInput: number | null,
  fallbackDifficulty: number,
  circumstantialModifier: number,
  condition: ModifierCondition,
  rng: () => number,
): SpellSkillCheckResult {
  const attr = getCharacterAttributeValue(characterData, attributeKey);
  const skill = getCharacterSkillValue(characterData, skillKey);
  const difficultyWasPending = difficultyInput === null;
  const difficulty = difficultyInput ?? fallbackDifficulty;

  const isUntrained = skill.value <= 0;
  const baseCount = Math.max(1, skill.value);
  const effectiveCondition: ModifierCondition =
    condition === 'normal' && isUntrained ? 'desvantagem' : condition;

  const rolls = rollSkillDice(baseCount, effectiveCondition, rng);
  const totalModifier = attr.value + Math.trunc(circumstantialModifier || 0);
  const { netSuccesses, grossHits, baseOnes } = countSkillSuccesses(
    rolls,
    totalModifier,
    difficulty,
  );

  return {
    stepLabel,
    skillLabel: skill.label,
    attributeLabel: attr.label,
    diceCount: baseCount,
    modifierLabel: attr.label,
    modifierValue: attr.value,
    totalModifier,
    condition: effectiveCondition,
    difficulty,
    difficultyWasPending,
    netSuccesses,
    grossHits,
    baseOnes,
    outcomeLabel: formatOutcomeLabel(netSuccesses),
    rolls,
  };
}

/**
 * Executa a magia seguindo a sequência V5 Consolidada:
 *   1. Execução única (Domínio + Fluxo ou substituição de paradigma).
 *   2. Se netSuccesses <= 0: interrompe antes de acerto e dano.
 *   3. Registra eficiência original/atual e aplica refinamentos antes do acerto.
 *   4. Rola acerto independente (quando aplicável), aplica deflexão e classifica faixa pós-deflexão.
 *   5. Soma +1 estágio SOMENTE se acertos pós-deflexão === 6 (removido se cair para 5).
 *   6. Nunca debita Mana automaticamente nem converte Mana extra consultiva em dano.
 */
export function resolveSpellExecution(params: {
  config: SpellConfig;
  characterData?: CharacterData;
  simulated: boolean;
  rng?: () => number;
  hitRng?: () => number;
}): SpellResolutionResult {
  const { config, characterData, simulated, rng = Math.random, hitRng } = params;
  const cfg = getBruxoConfig();
  const estimate = computeSpellStepEstimate(config, characterData);
  const mode = config.resolutionMode;
  const preservedDamageFormula =
    config.damageFormula.trim() || estimate.baseOffensiveDamageFormula;
  const deflectionCancelledHits = Math.max(0, Math.floor(config.deflectionCancelledHits || 0));

  if (mode === 'direct_effect') {
    return {
      mode,
      simulated,
      executionSucceeded: true,
      noAutoDamageOnFailure: false,
      efficiencyOriginal: 0,
      efficiencyCurrent: 0,
      deflectionCancelledHits: 0,
      postDeflectionHits: null,
      hitTier: null,
      preHitRefinementStages: 0,
      amplificarStages: estimate.amplificarCount,
      hitTierBonusStages: 0,
      finalDamageStages: estimate.amplificarCount,
      resolvedDamageFormula: preservedDamageFormula,
      extraManaConsultiveStages: 0,
      preservedDamageFormula,
      directEffectNote: 'Efeito aplicado diretamente sem rolagem de execução ou acerto.',
    };
  }

  if (mode === 'direct_damage') {
    return {
      mode,
      simulated,
      executionSucceeded: true,
      noAutoDamageOnFailure: false,
      efficiencyOriginal: 0,
      efficiencyCurrent: 0,
      deflectionCancelledHits: 0,
      postDeflectionHits: null,
      hitTier: null,
      preHitRefinementStages: 0,
      amplificarStages: estimate.amplificarCount,
      hitTierBonusStages: 0,
      finalDamageStages: estimate.amplificarCount,
      resolvedDamageFormula: preservedDamageFormula,
      extraManaConsultiveStages: 0,
      preservedDamageFormula,
      directEffectNote: preservedDamageFormula
        ? 'Fórmula preservada para encaminhamento direto ao rolador de dano.'
        : 'Nenhuma fórmula de dano configurada.',
    };
  }

  const effectiveCastDiff =
    config.realDifficulty ?? estimate.suggestedDifficulty ?? cfg.defaultCastDifficulty;
  const castWasPending =
    config.realDifficulty === null && estimate.suggestedDifficulty === null;

  let castCheck: SpellSkillCheckResult | undefined;
  let hitCheck: SpellSkillCheckResult | undefined;
  let resistedCheck: SpellSkillCheckResult | undefined;

  if (mode === 'cast' || mode === 'cast_and_hit' || mode === 'resisted') {
    castCheck = runDomainExecutionCheck(
      config,
      estimate,
      effectiveCastDiff,
      castWasPending,
      characterData,
      rng,
    );
  }

  const executionSucceeded = castCheck ? castCheck.netSuccesses > 0 : true;
  if (castCheck && !executionSucceeded) {
    // Falha de execução interrompe ANTES de acerto e de dano automático
    return {
      mode,
      simulated,
      executionSucceeded: false,
      noAutoDamageOnFailure: true,
      efficiencyOriginal: 0,
      efficiencyCurrent: 0,
      deflectionCancelledHits: 0,
      postDeflectionHits: null,
      hitTier: null,
      preHitRefinementStages: 0,
      amplificarStages: estimate.amplificarCount,
      hitTierBonusStages: 0,
      finalDamageStages: 0,
      resolvedDamageFormula: '',
      extraManaConsultiveStages: 0,
      castCheck,
      preservedDamageFormula,
      directEffectNote: 'Execução falhou: nenhum teste de acerto ou rolagem automática de dano executados.',
    };
  }

  const efficiencyOriginal = castCheck ? castCheck.netSuccesses : 0;
  const efficiencyCurrent = efficiencyOriginal;

  const damageSuccesses = Math.min(
    efficiencyOriginal || Number.MAX_SAFE_INTEGER,
    Math.max(0, Math.floor(config.refinements?.damageSuccesses || 0)),
  );
  const preHitRefinementStages = Math.floor(damageSuccesses / 2);
  const amplificarStages = estimate.amplificarCount;
  const basePreHitStages = preHitRefinementStages + amplificarStages;

  let postDeflectionHits: number | null = null;
  let hitTier: CombatHitTierResult | null = null;
  let hitTierBonusStages = 0;

  if (mode === 'hit' || mode === 'cast_and_hit') {
    const computedTargetHitDiff =
      config.hitDifficulty ??
      (config.targetDefense ? computeHitDifficulty(config.targetDefense) : null);

    hitCheck = runSeparateSkillCheck(
      'Acerto',
      characterData,
      config.hitAttributeKey,
      config.hitSkillKey,
      computedTargetHitDiff,
      effectiveCastDiff,
      config.circumstantialModifier,
      config.rollCondition,
      hitRng || rng,
    );

    postDeflectionHits = hitCheck.netSuccesses - deflectionCancelledHits;
    hitTier = classifyCombatHitTier(postDeflectionHits, config.hitAttackMode ?? 'magic');
    hitTierBonusStages = hitTier.extraDamageStages;
  }

  if (mode === 'resisted' && config.resistedDifficulty !== null) {
    resistedCheck = runDomainExecutionCheck(
      config,
      estimate,
      config.resistedDifficulty,
      false,
      characterData,
      hitRng || rng,
    );
    resistedCheck = { ...resistedCheck, stepLabel: 'Teste Resistido' };
  }

  const finalDamageStages = basePreHitStages + hitTierBonusStages;
  let resolvedDamageFormula = preservedDamageFormula;
  if (preservedDamageFormula && finalDamageStages > 0) {
    const growth = computeManualDiceGrowthPreview({
      baseFormula: preservedDamageFormula,
      stageDelta: finalDamageStages,
      selectedOptionDice: config.refinements?.selectedDiceOption,
    });
    if (growth.ok) {
      resolvedDamageFormula = growth.adjustedStats.formula;
    }
  }

  return {
    mode,
    simulated,
    executionSucceeded,
    noAutoDamageOnFailure: false,
    efficiencyOriginal,
    efficiencyCurrent,
    deflectionCancelledHits,
    postDeflectionHits,
    hitTier,
    preHitRefinementStages,
    amplificarStages,
    hitTierBonusStages,
    finalDamageStages,
    resolvedDamageFormula,
    extraManaConsultiveStages: 0,
    castCheck,
    hitCheck,
    resistedCheck,
    preservedDamageFormula,
  };
}

/**
 * Monta o DiceRollRequest limpo para o Rolador de Dano sem vínculo com Mana
 * nem pré-crescimento automático de Mana extra consultiva.
 */
export function buildCleanSpellDamageHandoffRequest(
  config: SpellConfig,
  estimate?: SpellStepEstimate,
  resolvedFormulaOverride?: string,
): DiceRollRequest | null {
  const formula = (
    resolvedFormulaOverride ||
    config.damageFormula ||
    estimate?.baseOffensiveDamageFormula ||
    ''
  ).trim();
  if (!formula) return null;

  return {
    type: 'damage',
    name: config.name.trim() || 'Manifestação Arcana',
    actionName: 'Dano Mágico',
    formula,
    damageType: config.damageType.trim() || 'arcano',
    ap: config.realApCost ?? estimate?.suggestedAp ?? 0,
    precision: 0,
    theme: 'violet',
  };
}

/**
 * Constrói uma nova habilidade pronta para ser salva como cópia no Grimório
 * sem sobrescrever a habilidade original importada.
 */
export function buildGrimoireCopyFromSpell(
  config: SpellConfig,
  estimate: SpellStepEstimate,
): Omit<Ability, 'id'> {
  const cleanName = config.name.trim() || 'Manifestação por Passos';
  const baseName = config.sourceAbilityId ? `${cleanName} (Cópia)` : cleanName;
  const difValue = config.realDifficulty ?? estimate.suggestedDifficulty;
  const apValue = config.realApCost ?? estimate.suggestedAp;
  const manaValue = config.realManaCost ?? estimate.suggestedMana;

  const costParts: string[] = [];
  if (manaValue !== null) costParts.push(`${manaValue} Atma`);
  if (apValue !== null) costParts.push(`${apValue} AP`);
  const cost = costParts.join(', ') || config.registeredAbilityCost || '';

  const mechanicParts: string[] = [];
  if (difValue !== null) mechanicParts.push(`Dif ${difValue}`);
  mechanicParts.push(`Domínio ${estimate.domainLabel} + Fluxo`);
  const dmgFormula = config.damageFormula.trim() || estimate.baseOffensiveDamageFormula;
  if (dmgFormula) {
    mechanicParts.push(`Dano ${dmgFormula} (${config.damageType || 'arcano'})`);
  }
  if (config.steps.length > 0) {
    mechanicParts.push(
      estimate.innateDispensedCount > 0
        ? `P = ${estimate.validatedStepsCount} pago(s) / ${estimate.structuralStepsCount} estrutural`
        : `P = ${estimate.validatedStepsCount}`,
    );
  }

  const phrases = formatSpellStepsAsPhrases(config.steps);
  const descriptionLines: string[] = [];
  if (config.intention.trim()) descriptionLines.push(`Intenção: ${config.intention.trim()}`);
  if (config.comprehensionExplanation.trim()) {
    descriptionLines.push(`Compreensão: ${config.comprehensionExplanation.trim()}`);
  }
  if (phrases.length > 0) {
    descriptionLines.push(`Passos:\n${phrases.join('\n')}`);
  }
  if (config.effectDescription.trim()) {
    descriptionLines.push(config.effectDescription.trim());
  }

  return {
    name: baseName,
    cost,
    mechanic: mechanicParts.join(' · '),
    description: descriptionLines.join('\n\n'),
    selected: true,
  };
}

export function loadSavedSpellConfigs(): SpellConfig[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(BRUXO_STORAGE_KEYS.spellConfigs);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.map((item) => normalizeLegacyPcSpellDraft((item || {}) as Record<string, unknown>))
      : [];
  } catch {
    return [];
  }
}

export function saveSpellConfigLocally(config: SpellConfig): SpellConfig[] {
  const existing = loadSavedSpellConfigs();
  const nextItem: SpellConfig = { ...config, updatedAt: new Date().toISOString() };
  const idx = existing.findIndex((c) => c.id === nextItem.id);
  const next =
    idx >= 0
      ? existing.map((c, i) => (i === idx ? nextItem : c))
      : [nextItem, ...existing].slice(0, 40);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(BRUXO_STORAGE_KEYS.spellConfigs, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }
  return next;
}

export function deleteSavedSpellConfig(id: string): SpellConfig[] {
  const next = loadSavedSpellConfigs().filter((c) => c.id !== id);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(BRUXO_STORAGE_KEYS.spellConfigs, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}
