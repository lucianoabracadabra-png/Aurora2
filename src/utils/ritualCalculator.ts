import type {
  CharacterData,
  GeneralItem,
  ModifierCondition,
} from '../types';
import { BRUXO_STORAGE_KEYS, getBruxoConfig } from './bruxoConfig';
import { countSkillSuccesses, rollSkillDice, type SkillDieRoll } from './diceRollOperations';
import {
  availableStation,
  facilitySkill,
  integrityPenalty,
  traitsForSource,
  type HQFacility,
  type HQInventoryItem,
  type HQRecord,
  type Headquarters,
} from './headquarters';
import {
  SPELL_DOMAIN_OPTIONS,
  calculateComplexityPoints,
  createDefaultSpellConfig,
  getCharacterAttributeValue,
  getCharacterSkillValue,
  validateSpellStepGraph,
  type SpellConfig,
  type SpellGraphValidationResult,
  type SpellOperationStep,
} from './spellCalculator';

export type RitualComponentState = 'available' | 'reserved' | 'consumed' | 'reusable';
export type RitualComponentSource = 'manual' | 'character' | 'hq';
export type RitualFinalApproach = 'rituais' | 'ocultismo' | 'dominio';
export type RitualTimeUnit = 'minutos' | 'horas' | 'dias' | 'turnos' | 'unidades';
export type RitualFoundationStatus = 'definido_explicito' | 'resolvido_implicito' | 'ausente';

export interface RitualFoundationDetail {
  status: RitualFoundationStatus;
  text: string;
  responsible: string;
  risks: string;
  materials: string;
}

export interface RitualFoundations {
  corpo: string;
  espirito: string;
  alma: string;
  troca: string;
}

export type RitualFoundationKey = keyof RitualFoundations;

export const RITUAL_FOUNDATION_RISK_DEFAULTS: Record<RitualFoundationKey, string> = {
  corpo: 'Forma defeituosa, ruptura, lacunas espaciais.',
  espirito: 'Vazamento energético, retorno, caminho aberto.',
  alma: 'Alvo errado, padrão incorreto, ambiguidade de intenção.',
  troca: 'Dívida espiritual, consumo de outra fonte, cobrança posterior.',
};

export interface RitualParticipant {
  id: string;
  characterName: string;
  isConductor: boolean;
  role: string;
  /** Problema independente resolvido por esta preparação (ex.: geometria dos batentes) */
  problemSolved?: string;
  /** Fundamento associado */
  foundationKey?: RitualFoundationKey | '';
  attributeKey: string;
  attributeValue: number;
  skillKey: string;
  skillLabel: string;
  skillLevel: number;
  difficulty: number | null;
  circumstantialModifier: number;
  rollCondition: ModifierCondition;
  netSuccesses: number | null;
  netSuccessesSource: 'pending' | 'roller' | 'gm_manual';
  multiplier: number;
  bonusProduced: number;
  failed: boolean;
  rollSummary?: {
    diceCount: number;
    outcomeLabel: string;
    rolls: SkillDieRoll[];
  };
}

export interface RitualComponentItem {
  id: string;
  name: string;
  quantity: number;
  quality: string;
  rarity: string;
  value: string;
  origin: string;
  mechanicalEffect: string;
  modifier: string;
  availability: string;
  consumable: boolean;
  state: RitualComponentState;
  sourceType: RitualComponentSource;
  sourceItemId?: string;
  unit?: string;
}

export interface RitualHqInfrastructureSelection {
  headquartersName: string;
  facilityId: string;
  facilityName: string;
  facilityType: string;
  quality: number;
  status: HQFacility['status'];
  condition: string;
  availableSkills: string[];
  specializations: string[];
  activeTraits: Array<{ id: string; name: string; description: string; kind: HQRecord['kind'] }>;
  operational: boolean;
  integrityPenalty: number | null;
  selectedSkillBonus: number;
}

export interface RitualGmAppliedBonus {
  amountApplied: number | null;
  targetDescription: string;
  roundingAndLimitNote: string;
}

export interface RitualConductionResult {
  executed: boolean;
  source: 'roller' | 'gm_manual';
  approach: RitualFinalApproach;
  approachLabel: string;
  baseDice: number;
  fluxoUsed: number;
  approvedBonusUsed: number;
  totalModifier: number;
  difficulty: number;
  netSuccesses: number | null;
  outcomeLabel: string;
  rolls: SkillDieRoll[];
}

export interface RitualStepEstimate {
  incomplete: boolean;
  rawStepsCount: number;
  validatedStepsCount: number;
  /** Cadeia dependente mais longa (L) considerando executores e paralelismo */
  longestChainLength: number;
  simultaneousStepsCount: number;
  stepsAdjustmentApplied: number;
  stepsAdjustmentNeedsReason: boolean;
  missingFoundationsCount: number;
  missingFoundationsPenalty: number;
  difficultyAdjustment: number;
  suggestedDifficulty: number | null;
  suggestedTime: number | null;
  suggestedMana: number | null;
  graphValidation: SpellGraphValidationResult;
}

export interface RitualStorageState {
  storedPointLabel: string;
  containerOrInscription: string;
  containerOwner: string;
  thirdPartyAuthorized: string[];
  triggerCondition: string;
  validUntil: string;
  maintenanceRule: string;
  paidAtmaBalance: number;
  requiredAtmaTotal: number;
  paidEventIds: string[];
  sabotagedStepIds: string[];
  lastActivationAt?: string;
}

export interface RitualDraft {
  id: string;
  title: string;
  status: 'em_preparacao' | 'armazenado' | 'ativo' | 'concluido' | 'sabotado' | 'encerrado';
  spell: SpellConfig;
  /** Os quatro fundamentos são orientadores e NUNCA somam passos automaticamente. */
  foundations: RitualFoundations;
  /** Detalhamento V5 opcional por fundamento (estado, riscos, materiais, responsável) */
  foundationDetails?: Record<RitualFoundationKey, RitualFoundationDetail>;
  /** Número de operadores / executores disponíveis para paralelismo (default 1) */
  availableExecutors?: number;
  /** Registro de fontes externas / trocas financiadoras */
  externalSources?: Array<{ id: string; label: string; amount: number; counted: boolean }>;
  /** Ajuste justificado de operações pelo mestre (opcional). */
  stepsAdjustment: number;
  stepsAdjustmentReason: string;
  difficultyAdjustment: number;
  timeUnit: RitualTimeUnit;
  parallelismNote: string;
  ritualRealTime: string;
  manaRealCost: number | null;
  finalApproach: RitualFinalApproach;
  conductionDiceOverride: number | null;
  conductionFluxoOverride: number | null;
  conductionCircumstantialModifier: number;
  conductionCondition: ModifierCondition;
  participants: RitualParticipant[];
  components: RitualComponentItem[];
  hqInfrastructure: RitualHqInfrastructureSelection | null;
  originalDifficulty: number | null;
  finalDifficulty: number | null;
  requiredSuccesses: number | null;
  prepTime: string;
  executionTime: string;
  gmAppliedBonus: RitualGmAppliedBonus;
  conduction: RitualConductionResult;
  storageState?: RitualStorageState;
  notes: string;
  updatedAt: string;
}

/**
 * Tabela autoral de 29/10/2026 / V5 para testes de preparação ritual:
 *  - Nível 1 a 3 => ×0,5
 *  - Nível 4 a 5 => ×1
 *  - Nível 6 => ×2
 *  - Nível 7+ => ×4
 * Qualquer valor <= 0 retorna 0 (destreinado).
 */
export function getRitualPreparationMultiplier(skillLevel: number): number {
  const level = Math.trunc(skillLevel || 0);
  if (level <= 0) return 0;
  if (level <= 3) return 0.5;
  if (level <= 5) return 1;
  if (level === 6) return 2;
  return 4;
}

export function roundRitualFraction(val: number): number {
  return Math.round(val * 10000) / 10000;
}

/**
 * Apenas sucessos líquidos positivos geram bônus.
 * Falhas (netSuccesses <= 0) retornam bonusProduced = 0 e failed = true,
 * sendo registradas separadamente sem reduzir o total bruto acumulado.
 */
export function computeParticipantBonus(skillLevel: number, netSuccesses: number | null): {
  multiplier: number;
  bonusProduced: number;
  failed: boolean;
} {
  const multiplier = getRitualPreparationMultiplier(skillLevel);
  if (netSuccesses === null || !Number.isFinite(netSuccesses)) {
    return { multiplier, bonusProduced: 0, failed: false };
  }
  if (netSuccesses <= 0) {
    return { multiplier, bonusProduced: 0, failed: true };
  }
  return {
    multiplier,
    bonusProduced: roundRitualFraction(netSuccesses * multiplier),
    failed: false,
  };
}

export function computeRitualGrossBonus(participants: RitualParticipant[]): number {
  const sum = participants.reduce((acc, p) => {
    const { bonusProduced } = computeParticipantBonus(p.skillLevel, p.netSuccesses);
    return acc + bonusProduced;
  }, 0);
  return roundRitualFraction(sum);
}

/**
 * Na V5 Consolidada o bônus integral de preparo entra na condução sem /2 e sem teto +3.
 */
export function computeRitualPrepSuggestion(grossPrepBonus: number): number {
  if (!Number.isFinite(grossPrepBonus) || grossPrepBonus <= 0) return 0;
  return roundRitualFraction(grossPrepBonus);
}

/**
 * Resolve o estado V5 efetivo de um dos 4 fundamentos com total compatibilidade
 * para rascunhos legados que preenchem apenas `draft.foundations[key]`.
 */
export function getRitualFoundationDetail(
  draft: Pick<RitualDraft, 'foundations' | 'foundationDetails'>,
  key: RitualFoundationKey,
): RitualFoundationDetail {
  const text = (draft.foundations?.[key] || '').trim();
  const detail = draft.foundationDetails?.[key];
  if (detail) {
    const resolvedStatus: RitualFoundationStatus =
      detail.status === 'ausente' &&
      text.length > 0 &&
      (!detail.risks || detail.risks === RITUAL_FOUNDATION_RISK_DEFAULTS[key])
        ? 'definido_explicito'
        : detail.status;
    return {
      status: resolvedStatus,
      text: detail.text || text,
      responsible: detail.responsible || '',
      risks:
        detail.risks ||
        (resolvedStatus === 'ausente' ? RITUAL_FOUNDATION_RISK_DEFAULTS[key] : ''),
      materials: detail.materials || '',
    };
  }
  if (text.length > 0) {
    return {
      status: 'definido_explicito',
      text,
      responsible: '',
      risks: '',
      materials: '',
    };
  }
  return {
    status: 'ausente',
    text: '',
    responsible: '',
    risks: RITUAL_FOUNDATION_RISK_DEFAULTS[key],
    materials: '',
  };
}

export function getMissingFoundationsSummary(
  draft: Pick<RitualDraft, 'foundations' | 'foundationDetails'>,
  validatedStepsCount: number,
): {
  missingKeys: RitualFoundationKey[];
  activeRisks: Array<{ key: RitualFoundationKey; risk: string }>;
  penaltyPerMissing: number;
  totalPenalty: number;
} {
  const cfg = getBruxoConfig();
  const keys: RitualFoundationKey[] = ['corpo', 'espirito', 'alma', 'troca'];
  const missingKeys: RitualFoundationKey[] = [];
  const activeRisks: Array<{ key: RitualFoundationKey; risk: string }> = [];

  for (const key of keys) {
    const detail = getRitualFoundationDetail(draft, key);
    if (detail.status === 'ausente') {
      missingKeys.push(key);
      activeRisks.push({
        key,
        risk: detail.risks || RITUAL_FOUNDATION_RISK_DEFAULTS[key],
      });
    }
  }

  const p = Math.max(1, validatedStepsCount);
  const penaltyPerMissing =
    cfg.missingFoundationBasePenalty + Math.floor((p - 1) / cfg.missingFoundationStepDivisor);
  const totalPenalty = missingKeys.length * penaltyPerMissing;

  return {
    missingKeys,
    activeRisks,
    penaltyPerMissing,
    totalPenalty,
  };
}

/**
 * Calcula L (cadeia dependente mais longa) considerando:
 *  - dependências explícitas `dependsOnStepIds`
 *  - disponibilidade real de executores (`availableExecutors`)
 *  - paralelismo `simultaneous` e `sabotagedStepIds`
 * Sem paralelismo ou com apenas 1 executor, L = P.
 */
export function computeRitualLongestChain(
  steps: SpellOperationStep[],
  availableExecutors = 1,
  sabotagedStepIds: string[] = [],
): number {
  const activeSteps = steps.filter((s) => !s.isInnateDispensation);
  if (activeSteps.length === 0) return 0;
  const executors = Math.max(1, Math.trunc(availableExecutors || 1));

  const sabotagedSet = new Set(sabotagedStepIds);
  const usableSteps = activeSteps.filter((s) => !sabotagedSet.has(s.id));
  if (usableSteps.length === 0) return 0;

  const hasExplicitDeps = usableSteps.some((s) => (s.dependsOnStepIds || []).length > 0);
  if (!hasExplicitDeps) {
    if (executors <= 1) return usableSteps.length;
    let totalWaves = 0;
    let simGroupSize = 0;
    for (const s of usableSteps) {
      if (s.simultaneous) {
        simGroupSize += 1;
      } else {
        if (simGroupSize > 0) {
          totalWaves += Math.ceil(simGroupSize / executors);
          simGroupSize = 0;
        }
        totalWaves += 1;
      }
    }
    if (simGroupSize > 0) {
      totalWaves += Math.ceil(simGroupSize / executors);
    }
    return totalWaves;
  }

  // Agendamento topológico em ondas limitado por `executors` e conflito de `responsible`
  const byId = new Map(usableSteps.map((s) => [s.id, s]));
  const completed = new Set<string>();
  let waves = 0;
  let safety = 0;

  while (completed.size < usableSteps.length && safety < usableSteps.length + 5) {
    safety += 1;
    const ready = usableSteps.filter((s) => {
      if (completed.has(s.id)) return false;
      const deps = (s.dependsOnStepIds || []).filter((d) => byId.has(d));
      return deps.every((d) => completed.has(d));
    });

    if (ready.length === 0) {
      // Quebra ciclo residual contando etapas restantes sequencialmente
      waves += usableSteps.length - completed.size;
      break;
    }

    const usedRespThisWave = new Set<string>();
    let picked = 0;
    for (const step of ready) {
      if (picked >= executors) break;
      const resp = (step.responsible || '').trim().toLowerCase();
      if (resp && usedRespThisWave.has(resp)) {
        continue;
      }
      if (resp) usedRespThisWave.add(resp);
      completed.add(step.id);
      picked += 1;
    }

    if (picked === 0) {
      completed.add(ready[0].id);
    }
    waves += 1;
  }

  return waves;
}

/**
 * Calcula estimativas V5 da Ritualística:
 *   DIF = 3 + P + faltasFundamentos + M
 *   Tempo = 3 + 2L (+ unidade declarada)
 *   Custo Atma = ceil(P / 2) ("em teste") — SEM taxa por perícia auxiliar!
 */
export function computeRitualStepEstimate(
  draft: Pick<
    RitualDraft,
    | 'spell'
    | 'foundations'
    | 'foundationDetails'
    | 'availableExecutors'
    | 'stepsAdjustment'
    | 'stepsAdjustmentReason'
    | 'difficultyAdjustment'
    | 'storageState'
  >,
): RitualStepEstimate {
  const cfg = getBruxoConfig();
  const steps = draft.spell.steps || [];
  const rawStepsCount = steps.filter((s) => !s.isInnateDispensation).length;
  const simultaneousStepsCount = steps.filter((s) => Boolean(s.simultaneous)).length;
  const graphValidation = validateSpellStepGraph(steps);

  const adj = Math.trunc(draft.stepsAdjustment || 0);
  const hasReason = (draft.stepsAdjustmentReason || '').trim().length > 0;
  const stepsAdjustmentApplied = adj !== 0 && hasReason ? adj : 0;
  const stepsAdjustmentNeedsReason = adj !== 0 && !hasReason;

  const validatedStepsCount = Math.max(0, rawStepsCount + stepsAdjustmentApplied);
  const difficultyAdjustment = Math.trunc(draft.difficultyAdjustment || 0);
  const incomplete = validatedStepsCount <= 0;

  if (incomplete) {
    return {
      incomplete: true,
      rawStepsCount,
      validatedStepsCount: 0,
      longestChainLength: 0,
      simultaneousStepsCount,
      stepsAdjustmentApplied,
      stepsAdjustmentNeedsReason,
      missingFoundationsCount: 0,
      missingFoundationsPenalty: 0,
      difficultyAdjustment,
      suggestedDifficulty: null,
      suggestedTime: null,
      suggestedMana: null,
      graphValidation,
    };
  }

  const computedL = computeRitualLongestChain(
    steps,
    draft.availableExecutors ?? 1,
    draft.storageState?.sabotagedStepIds || [],
  );
  const longestChainLength =
    stepsAdjustmentApplied !== 0
      ? Math.max(1, computedL + stepsAdjustmentApplied)
      : computedL;

  const missingSummary = getMissingFoundationsSummary(draft, validatedStepsCount);
  const rawCost = validatedStepsCount / cfg.ritualCostDivisor;
  const suggestedMana = cfg.ritualRoundCostUp ? Math.ceil(rawCost) : Math.floor(rawCost);

  return {
    incomplete: false,
    rawStepsCount,
    validatedStepsCount,
    longestChainLength,
    simultaneousStepsCount,
    stepsAdjustmentApplied,
    stepsAdjustmentNeedsReason,
    missingFoundationsCount: missingSummary.missingKeys.length,
    missingFoundationsPenalty: missingSummary.totalPenalty,
    difficultyAdjustment,
    suggestedDifficulty:
      cfg.ritualDiffBase +
      validatedStepsCount +
      missingSummary.totalPenalty +
      difficultyAdjustment,
    suggestedTime: cfg.ritualTimeBase + cfg.ritualTimePerStep * longestChainLength,
    suggestedMana,
    graphValidation,
  };
}

export interface RitualPrepCapacityReport {
  conductionSkillLevel: number;
  fluxoValue: number;
  maxCapacity: number | null;
  distinctProblemsCount: number;
  exceedsCapacity: boolean;
  duplicateProblems: string[];
  capacityMode: 'skill_plus_fluxo' | 'unlimited';
}

export function computeRitualPrepCapacity(
  draft: Pick<RitualDraft, 'finalApproach' | 'conductionDiceOverride' | 'conductionFluxoOverride' | 'spell' | 'participants'>,
  characterData?: CharacterData,
): RitualPrepCapacityReport {
  const cfg = getBruxoConfig();
  const conductor = draft.participants.find((p) => p.isConductor) || draft.participants[0];

  let autoSkill = conductor?.skillLevel ?? 1;
  if (draft.finalApproach === 'rituais') {
    const r = getCharacterSkillValue(characterData, 'rituals');
    if (r.value > 0) autoSkill = r.value;
  } else if (draft.finalApproach === 'ocultismo') {
    const o = getCharacterSkillValue(characterData, 'occultism');
    if (o.value > 0) autoSkill = o.value;
  } else {
    autoSkill = characterData?.domains?.[draft.spell.domainKey] ?? (conductor?.skillLevel ?? 1);
  }

  const conductionSkillLevel =
    draft.conductionDiceOverride !== null && Number.isFinite(draft.conductionDiceOverride)
      ? Math.max(0, Math.trunc(draft.conductionDiceOverride))
      : Math.max(0, Math.trunc(autoSkill));

  const fluxoValue =
    draft.conductionFluxoOverride !== null && Number.isFinite(draft.conductionFluxoOverride)
      ? Math.max(0, Math.trunc(draft.conductionFluxoOverride))
      : Math.max(0, Math.trunc(draft.spell.fluxoOverride ?? characterData?.spiritus?.fluxo ?? 0));

  const seenProblems = new Map<string, number>();
  for (const p of draft.participants) {
    if (p.netSuccessesSource === 'pending' && p.netSuccesses === null && !p.problemSolved?.trim()) {
      continue;
    }
    const probKey = (p.problemSolved || p.role || p.id).trim().toLowerCase();
    seenProblems.set(probKey, (seenProblems.get(probKey) || 0) + 1);
  }

  const duplicateProblems = Array.from(seenProblems.entries())
    .filter(([, count]) => count > 1)
    .map(([prob]) => prob);

  const distinctProblemsCount = seenProblems.size;
  const maxCapacity =
    cfg.ritualPrepCapacityMode === 'unlimited'
      ? null
      : conductionSkillLevel + fluxoValue;

  return {
    conductionSkillLevel,
    fluxoValue,
    maxCapacity,
    distinctProblemsCount,
    exceedsCapacity: maxCapacity !== null && distinctProblemsCount > maxCapacity,
    duplicateProblems,
    capacityMode: cfg.ritualPrepCapacityMode,
  };
}

export function getMissingPreparationChecklist(draft: RitualDraft): string[] {
  const missing: string[] = [];
  const steps = draft.spell.steps || [];

  if (steps.length === 0) {
    missing.push('Definir ao menos 1 operação mágica no editor de passos.');
  }

  const fLabels: Record<RitualFoundationKey, string> = {
    corpo: 'Corpo (espaço, geometria, materiais ou instalação)',
    espirito: 'Espírito (origem, caminho e canalizadores de energia)',
    alma: 'Alma (intenção, beneficiários, vínculos e finalidade)',
    troca: 'Troca (oferta, condição, compromisso ou contraparte)',
  };
  (['corpo', 'espirito', 'alma', 'troca'] as RitualFoundationKey[]).forEach((k) => {
    const d = getRitualFoundationDetail(draft, k);
    if (d.status === 'ausente') {
      missing.push(`Fundamento ausente — ${fLabels[k]} (risco ativo: ${d.risks}).`);
    }
  });

  const pendingConditions = steps.filter(
    (s) => s.requiredCondition.trim().length > 0 && !s.conditionMet,
  );
  if (pendingConditions.length > 0) {
    missing.push(
      `Atender ${pendingConditions.length} condição(ões) necessária(s) nos passos do ritual.`,
    );
  }

  const stepsWithoutResp = steps.filter((s) => !(s.responsible || '').trim());
  if (steps.length > 0 && stepsWithoutResp.length > 0) {
    missing.push(
      `Atribuir responsável em ${stepsWithoutResp.length} operação(ões) da sequência.`,
    );
  }

  if (!draft.participants.some((p) => p.isConductor && p.characterName.trim())) {
    missing.push('Definir o nome e o condutor principal do ritual.');
  }

  const pendingRolls = draft.participants.filter((p) => p.netSuccessesSource === 'pending');
  if (pendingRolls.length > 0) {
    missing.push(
      `Registrar ou rolar preparo auxiliar para ${pendingRolls.length} participante(s).`,
    );
  }

  const unreservedComponents = draft.components.filter((c) => c.state === 'available');
  if (unreservedComponents.length > 0) {
    missing.push(
      `Reservar ou confirmar ${unreservedComponents.length} ingrediente(s) na mesa.`,
    );
  }

  const graph = validateSpellStepGraph(steps);
  if (!graph.valid) {
    if (graph.executorConflicts.length > 0) {
      missing.push('Corrigir conflito de executor simultâneo na mesma etapa.');
    }
    if (graph.accidentalCycles.length > 0) {
      missing.push('Remover ciclo acidental nas dependências dos passos.');
    }
  }

  return missing;
}

export function createRitualParticipant(
  overrides: Partial<RitualParticipant> = {},
): RitualParticipant {
  const skillLevel = overrides.skillLevel ?? 4;
  const netSuccesses = overrides.netSuccesses ?? null;
  const { multiplier, bonusProduced, failed } = computeParticipantBonus(
    skillLevel,
    netSuccesses,
  );
  return {
    id: overrides.id || `part-${crypto.randomUUID()}`,
    characterName: overrides.characterName ?? '',
    isConductor: overrides.isConductor ?? false,
    role: overrides.role ?? (overrides.isConductor ? 'Condutor' : 'Participante'),
    problemSolved: overrides.problemSolved ?? '',
    foundationKey: overrides.foundationKey ?? '',
    attributeKey: overrides.attributeKey ?? 'intelligence',
    attributeValue: overrides.attributeValue ?? 3,
    skillKey: overrides.skillKey ?? 'occultism',
    skillLabel: overrides.skillLabel ?? 'Rituais / Ocultismo',
    skillLevel,
    difficulty: overrides.difficulty !== undefined ? overrides.difficulty : null,
    circumstantialModifier: overrides.circumstantialModifier ?? 0,
    rollCondition: overrides.rollCondition ?? 'normal',
    netSuccesses,
    netSuccessesSource:
      overrides.netSuccessesSource ?? (netSuccesses !== null ? 'gm_manual' : 'pending'),
    multiplier,
    bonusProduced,
    failed,
    rollSummary: overrides.rollSummary,
  };
}

export function createDefaultRitualDraft(
  spellSeed?: SpellConfig,
  characterData?: CharacterData,
): RitualDraft {
  const spell = spellSeed
    ? { ...createDefaultSpellConfig(characterData), ...spellSeed, steps: spellSeed.steps || [] }
    : createDefaultSpellConfig(characterData);
  const conductorName = characterData?.identity?.name || spell.casterName || '';
  const conductorAttr = getCharacterAttributeValue(characterData, 'intelligence');
  const conductorSkill = getCharacterSkillValue(characterData, 'occultism');

  return {
    id: `ritual-${crypto.randomUUID()}`,
    title: spell.name ? `Ritual: ${spell.name}` : 'Novo Ritual',
    status: 'em_preparacao',
    spell,
    foundations: {
      corpo: '',
      espirito: '',
      alma: '',
      troca: '',
    },
    foundationDetails: {
      corpo: {
        status: 'ausente',
        text: '',
        responsible: '',
        risks: RITUAL_FOUNDATION_RISK_DEFAULTS.corpo,
        materials: '',
      },
      espirito: {
        status: 'ausente',
        text: '',
        responsible: '',
        risks: RITUAL_FOUNDATION_RISK_DEFAULTS.espirito,
        materials: '',
      },
      alma: {
        status: 'ausente',
        text: '',
        responsible: '',
        risks: RITUAL_FOUNDATION_RISK_DEFAULTS.alma,
        materials: '',
      },
      troca: {
        status: 'ausente',
        text: '',
        responsible: '',
        risks: RITUAL_FOUNDATION_RISK_DEFAULTS.troca,
        materials: '',
      },
    },
    availableExecutors: 1,
    externalSources: [],
    stepsAdjustment: 0,
    stepsAdjustmentReason: '',
    difficultyAdjustment: 0,
    timeUnit: 'unidades',
    parallelismNote: '',
    ritualRealTime: '',
    manaRealCost: null,
    finalApproach: 'rituais',
    conductionDiceOverride: null,
    conductionFluxoOverride: null,
    conductionCircumstantialModifier: 0,
    conductionCondition: 'normal',
    participants: [
      createRitualParticipant({
        characterName: conductorName || 'Condutor',
        isConductor: true,
        role: 'Condutor',
        attributeKey: 'intelligence',
        attributeValue: conductorAttr.value,
        skillKey: 'occultism',
        skillLabel: conductorSkill.label,
        skillLevel: Math.max(1, conductorSkill.value || 1),
        difficulty: spell.realDifficulty,
      }),
    ],
    components: [],
    hqInfrastructure: null,
    originalDifficulty: spell.realDifficulty,
    finalDifficulty: spell.realDifficulty,
    requiredSuccesses: null,
    prepTime: 'Pendente',
    executionTime: 'Pendente',
    gmAppliedBonus: {
      amountApplied: null,
      targetDescription: '',
      roundingAndLimitNote: '',
    },
    conduction: {
      executed: false,
      source: 'roller',
      approach: 'rituais',
      approachLabel: 'Rituais',
      baseDice: 1,
      fluxoUsed: 0,
      approvedBonusUsed: 0,
      totalModifier: 0,
      difficulty: 10,
      netSuccesses: null,
      outcomeLabel: 'Aguardando condução',
      rolls: [],
    },
    storageState: {
      storedPointLabel: '',
      containerOrInscription: '',
      containerOwner: conductorName || '',
      thirdPartyAuthorized: [],
      triggerCondition: '',
      validUntil: '',
      maintenanceRule: '',
      paidAtmaBalance: 0,
      requiredAtmaTotal: 0,
      paidEventIds: [],
      sabotagedStepIds: [],
    },
    notes: '',
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Executa o teste de preparação de UM participante usando o Teste Universal oficial.
 */
export function rollParticipantPreparation(
  participant: RitualParticipant,
  rng: () => number = Math.random,
): RitualParticipant {
  const cfg = getBruxoConfig();
  const difficulty = participant.difficulty ?? cfg.defaultCastDifficulty;
  const level = Math.max(0, Math.trunc(participant.skillLevel));
  const baseDice = Math.max(1, level);
  const effectiveCondition: ModifierCondition =
    participant.rollCondition === 'normal' && level <= 0
      ? 'desvantagem'
      : participant.rollCondition;

  const rolls = rollSkillDice(baseDice, effectiveCondition, rng);
  const totalMod = participant.attributeValue + Math.trunc(participant.circumstantialModifier || 0);
  const { netSuccesses } = countSkillSuccesses(rolls, totalMod, difficulty);
  const { multiplier, bonusProduced, failed } = computeParticipantBonus(level, netSuccesses);

  const outcomeLabel =
    netSuccesses >= 1
      ? `${netSuccesses} Sucesso(s)`
      : netSuccesses === 0
      ? 'Falha (0)'
      : netSuccesses === -1
      ? 'Erro Crítico (-1)'
      : `Falha Agravada (${netSuccesses})`;

  return {
    ...participant,
    difficulty,
    netSuccesses,
    netSuccessesSource: 'roller',
    multiplier,
    bonusProduced,
    failed,
    rollSummary: {
      diceCount: baseDice,
      outcomeLabel,
      rolls,
    },
  };
}

export function applyManualParticipantSuccesses(
  participant: RitualParticipant,
  netSuccesses: number | null,
): RitualParticipant {
  const { multiplier, bonusProduced, failed } = computeParticipantBonus(
    participant.skillLevel,
    netSuccesses,
  );
  return {
    ...participant,
    netSuccesses,
    netSuccessesSource: netSuccesses === null ? 'pending' : 'gm_manual',
    multiplier,
    bonusProduced,
    failed,
  };
}

/**
 * Resolve parâmetros de condução V5:
 *  - Soma o bônus integral (inclusive fracionário como 1.5 ou >3 como 16) UMA única vez
 *    ao modificador de atributo da condução.
 *  - NUNCA divide por 2, NUNCA limita a +3 e NUNCA subtrai da DIF.
 */
export function resolveRitualConductionParameters(
  draft: RitualDraft,
  characterData?: CharacterData,
): {
  approachLabel: string;
  baseDice: number;
  isUntrained: boolean;
  fluxoUsed: number;
  approvedBonusUsed: number;
  circumstantial: number;
  totalModifier: number;
  difficulty: number;
} {
  const cfg = getBruxoConfig();
  const estimate = computeRitualStepEstimate(draft);
  const conductor =
    draft.participants.find((p) => p.isConductor) || draft.participants[0];

  const domainMeta =
    SPELL_DOMAIN_OPTIONS.find((d) => d.key === draft.spell.domainKey) || SPELL_DOMAIN_OPTIONS[0];

  let approachLabel = 'Rituais';
  let autoDice = conductor?.skillLevel ?? 1;

  if (draft.finalApproach === 'rituais') {
    const rituaisSkill = getCharacterSkillValue(characterData, 'rituals');
    approachLabel = 'Rituais';
    autoDice = rituaisSkill.value > 0 ? rituaisSkill.value : conductor?.skillLevel ?? 1;
  } else if (draft.finalApproach === 'ocultismo') {
    const occSkill = getCharacterSkillValue(characterData, 'occultism');
    approachLabel = 'Ocultismo';
    autoDice = occSkill.value > 0 ? occSkill.value : conductor?.skillLevel ?? 1;
  } else {
    approachLabel = `Domínio (${domainMeta.label})`;
    autoDice = characterData?.domains?.[draft.spell.domainKey] ?? (conductor?.skillLevel ?? 1);
  }

  const rawDice =
    draft.conductionDiceOverride !== null && Number.isFinite(draft.conductionDiceOverride)
      ? Math.max(0, Math.trunc(draft.conductionDiceOverride))
      : Math.max(0, Math.trunc(autoDice));

  const isUntrained = rawDice <= 0;
  const baseDice = Math.max(1, rawDice);

  const fluxoUsed =
    draft.conductionFluxoOverride !== null && Number.isFinite(draft.conductionFluxoOverride)
      ? Math.trunc(draft.conductionFluxoOverride)
      : Math.trunc(
          draft.spell.fluxoOverride ?? characterData?.spiritus?.fluxo ?? 0,
        );

  const approvedBonusUsed =
    draft.gmAppliedBonus.amountApplied !== null &&
    Number.isFinite(draft.gmAppliedBonus.amountApplied)
      ? roundRitualFraction(draft.gmAppliedBonus.amountApplied)
      : 0;

  const circumstantial = Math.trunc(draft.conductionCircumstantialModifier || 0);
  const totalModifier = roundRitualFraction(fluxoUsed + approvedBonusUsed + circumstantial);

  const difficulty =
    draft.finalDifficulty ??
    draft.originalDifficulty ??
    estimate.suggestedDifficulty ??
    conductor?.difficulty ??
    cfg.defaultCastDifficulty;

  return {
    approachLabel,
    baseDice,
    isUntrained,
    fluxoUsed,
    approvedBonusUsed,
    circumstantial,
    totalModifier,
    difficulty,
  };
}

/**
 * Executa a condução final usando Rituais, Ocultismo ou Domínio + Fluxo + bônus integral aprovado (UMA única vez).
 */
export function rollRitualConduction(
  draft: RitualDraft,
  characterData?: CharacterData,
  rng: () => number = Math.random,
): RitualConductionResult {
  const params = resolveRitualConductionParameters(draft, characterData);
  const condition: ModifierCondition =
    draft.conductionCondition === 'normal' && params.isUntrained
      ? 'desvantagem'
      : draft.conductionCondition;

  const rolls = rollSkillDice(params.baseDice, condition, rng);
  const { netSuccesses } = countSkillSuccesses(rolls, params.totalModifier, params.difficulty);

  let outcomeLabel =
    netSuccesses >= 1
      ? `${netSuccesses} Sucesso(s) obtidos`
      : netSuccesses === 0
      ? 'Falha (0 sucessos)'
      : netSuccesses === -1
      ? 'Erro Crítico (-1)'
      : `Falha Agravada (${netSuccesses})`;

  if (draft.requiredSuccesses !== null) {
    outcomeLabel +=
      netSuccesses >= draft.requiredSuccesses
        ? ` · Meta ${draft.requiredSuccesses} atingida!`
        : ` · Abaixo da meta (${netSuccesses}/${draft.requiredSuccesses})`;
  }

  return {
    executed: true,
    source: 'roller',
    approach: draft.finalApproach,
    approachLabel: params.approachLabel,
    baseDice: params.baseDice,
    fluxoUsed: params.fluxoUsed,
    approvedBonusUsed: params.approvedBonusUsed,
    totalModifier: params.totalModifier,
    difficulty: params.difficulty,
    netSuccesses,
    outcomeLabel,
    rolls,
  };
}

/**
 * Registra pagamento de Atma para o ritual de forma idempotente (nunca cobra duas vezes pelo mesmo eventId).
 */
export function recordRitualAtmaPayment(
  draft: RitualDraft,
  amount: number,
  eventId: string,
): { draft: RitualDraft; duplicateSkipped: boolean; chargedAmount: number } {
  const cleanEventId = String(eventId || '').trim();
  const est = computeRitualStepEstimate(draft);
  const currentStorage: RitualStorageState = draft.storageState || {
    storedPointLabel: '',
    containerOrInscription: '',
    containerOwner: '',
    thirdPartyAuthorized: [],
    triggerCondition: '',
    validUntil: '',
    maintenanceRule: '',
    paidAtmaBalance: 0,
    requiredAtmaTotal: draft.manaRealCost ?? est.suggestedMana ?? 0,
    paidEventIds: [],
    sabotagedStepIds: [],
  };

  if (!cleanEventId || currentStorage.paidEventIds.includes(cleanEventId)) {
    return { draft, duplicateSkipped: true, chargedAmount: 0 };
  }

  const chargedAmount = Math.max(0, Math.floor(amount || 0));
  return {
    draft: {
      ...draft,
      storageState: {
        ...currentStorage,
        paidAtmaBalance: currentStorage.paidAtmaBalance + chargedAmount,
        requiredAtmaTotal:
          currentStorage.requiredAtmaTotal || draft.manaRealCost || est.suggestedMana || 0,
        paidEventIds: [...currentStorage.paidEventIds, cleanEventId],
      },
    },
    duplicateSkipped: false,
    chargedAmount,
  };
}

/**
 * Avalia o impacto de sabotagem em etapas do rito:
 *  - Etapas dependentes dos trechos sabotados ficam invalidadas (exigem reparo/redesenho)
 *  - Operações independentes que mantêm suas bases continuam preservadas
 */
export function computeRitualSabotageImpact(
  draft: Pick<RitualDraft, 'spell' | 'storageState'>,
  sabotagedStepIds: string[] = draft.storageState?.sabotagedStepIds || [],
): {
  sabotagedStepIds: string[];
  invalidatedStepIds: string[];
  preservedStepIds: string[];
  needsRepairOrRedesign: boolean;
} {
  const steps = draft.spell.steps || [];
  const invalidated = new Set<string>(sabotagedStepIds);
  let changed = true;

  while (changed) {
    changed = false;
    for (const step of steps) {
      if (invalidated.has(step.id)) continue;
      if ((step.dependsOnStepIds || []).some((depId) => invalidated.has(depId))) {
        invalidated.add(step.id);
        changed = true;
      }
    }
  }

  const invalidatedStepIds = steps.filter((s) => invalidated.has(s.id)).map((s) => s.id);
  const preservedStepIds = steps.filter((s) => !invalidated.has(s.id)).map((s) => s.id);

  return {
    sabotagedStepIds: [...sabotagedStepIds],
    invalidatedStepIds,
    preservedStepIds,
    needsRepairOrRedesign: invalidatedStepIds.length > 0,
  };
}

export interface RitualActivationCheckResult {
  allowed: boolean;
  reason: string;
  remainingAtmaToPay: number;
  preservedEfficiency: number;
  sabotageImpact: ReturnType<typeof computeRitualSabotageImpact>;
  activatedDraft?: RitualDraft;
}

/**
 * Ativa um ritual armazenado sem recalcular a montagem completa nem cobrar duas vezes a energia já paga.
 */
export function activateStoredRitual(params: {
  draft: RitualDraft;
  actorName: string;
  currentIsoDate?: string;
  activationEventId: string;
}): RitualActivationCheckResult {
  const { draft, actorName, currentIsoDate, activationEventId } = params;
  const storage = draft.storageState;
  const est = computeRitualStepEstimate(draft);
  const totalCost = storage?.requiredAtmaTotal || draft.manaRealCost || est.suggestedMana || 0;
  const alreadyPaid = storage?.paidAtmaBalance || 0;
  const remainingAtmaToPay = Math.max(0, totalCost - alreadyPaid);
  const preservedEfficiency = Math.max(0, draft.conduction.netSuccesses ?? 0);

  const sabotageImpact = computeRitualSabotageImpact(draft);
  if (sabotageImpact.needsRepairOrRedesign) {
    return {
      allowed: false,
      reason: `Rito com ${sabotageImpact.invalidatedStepIds.length} etapa(s) comprometida(s) por sabotagem. Repare ou redesenhe antes de disparar.`,
      remainingAtmaToPay,
      preservedEfficiency,
      sabotageImpact,
    };
  }

  if (storage?.validUntil && currentIsoDate && currentIsoDate > storage.validUntil) {
    return {
      allowed: false,
      reason: `Prazo de validade expirado em ${storage.validUntil}.`,
      remainingAtmaToPay,
      preservedEfficiency,
      sabotageImpact,
    };
  }

  const conductorName =
    draft.participants.find((p) => p.isConductor)?.characterName?.trim().toLowerCase() || '';
  const actorNorm = actorName.trim().toLowerCase();
  const ownerNorm = (storage?.containerOwner || '').trim().toLowerCase();
  const authorizedList = (storage?.thirdPartyAuthorized || []).map((n) => n.trim().toLowerCase());
  const isAuthorized =
    !actorNorm ||
    actorNorm === conductorName ||
    actorNorm === ownerNorm ||
    authorizedList.includes(actorNorm);

  if (!isAuthorized) {
    return {
      allowed: false,
      reason: `"${actorName}" não possui autorização do condutor/titular do recipiente para disparar este rito.`,
      remainingAtmaToPay,
      preservedEfficiency,
      sabotageImpact,
    };
  }

  const paidResult = recordRitualAtmaPayment(draft, remainingAtmaToPay, activationEventId);
  const activatedDraft: RitualDraft = {
    ...paidResult.draft,
    status: 'ativo',
    storageState: {
      ...(paidResult.draft.storageState || {
        storedPointLabel: '',
        containerOrInscription: '',
        containerOwner: '',
        thirdPartyAuthorized: [],
        triggerCondition: '',
        validUntil: '',
        maintenanceRule: '',
        paidAtmaBalance: 0,
        requiredAtmaTotal: totalCost,
        paidEventIds: [],
        sabotagedStepIds: [],
      }),
      lastActivationAt: currentIsoDate || new Date().toISOString(),
    },
  };

  return {
    allowed: true,
    reason: paidResult.duplicateSkipped
      ? 'Ativação idempotente confirmada sem nova cobrança.'
      : `Rito ativado por ${actorName || 'executor autorizado'} (eficiência preservada: ${preservedEfficiency}).`,
    remainingAtmaToPay: paidResult.duplicateSkipped ? 0 : remainingAtmaToPay,
    preservedEfficiency,
    sabotageImpact,
    activatedDraft,
  };
}

/**
 * Converte uma instalação do QG em seleção institucional isolada para o Ritual.
 */
export function buildHqInfrastructureSelection(
  hq: Headquarters,
  facilityId: string,
): RitualHqInfrastructureSelection | null {
  const facility = hq.facilities.find((f) => f.id === facilityId);
  if (!facility) return null;

  const traits = traitsForSource(hq, facility.id).filter((t) => t.active);
  const pen = integrityPenalty(hq);
  const ritualisticLevel = facilitySkill(facility, 'Ritualística');
  const researchLevel = facilitySkill(facility, 'Pesquisa');
  const anchoringLevel = facilitySkill(facility, 'Ancoragem');
  const analysisLevel = facilitySkill(facility, 'Análise');

  return {
    headquartersName: hq.name,
    facilityId: facility.id,
    facilityName: facility.name,
    facilityType: facility.type,
    quality: facility.quality,
    status: facility.status,
    condition: facility.condition || 'Sem restrição registrada',
    availableSkills: [...facility.availableSkills],
    specializations: [...facility.specializations],
    activeTraits: traits.map((t) => ({
      id: t.id,
      name: t.name,
      description: t.description,
      kind: t.kind,
    })),
    operational: availableStation(facility),
    integrityPenalty: pen,
    selectedSkillBonus: Math.max(
      ritualisticLevel,
      researchLevel,
      anchoringLevel,
      analysisLevel,
      0,
    ),
  };
}

export function componentFromCharacterItem(item: GeneralItem): RitualComponentItem {
  return {
    id: `comp-${crypto.randomUUID()}`,
    name: item.name,
    quantity: Math.max(1, item.quantity || 1),
    quality: item.stars ? `${item.stars}★` : 'Padrão',
    rarity: item.rarity || 'Ficha do Personagem',
    value: 'Inventário Pessoal',
    origin: item.location || 'Mochila do Personagem',
    mechanicalEffect: item.magicalEffect || item.description || 'Sem efeito mecânico cadastrado',
    modifier: '—',
    availability: `${item.quantity} disponível(is)`,
    consumable: item.itemType === 'consumable' || item.itemType === 'supply',
    state: 'available',
    sourceType: 'character',
    sourceItemId: item.id,
  };
}

export function componentFromHqItem(item: HQInventoryItem, hqName: string): RitualComponentItem {
  return {
    id: `comp-${crypto.randomUUID()}`,
    name: item.name,
    quantity: Math.max(1, item.quantity || 1),
    quality: 'Estoque Institucional',
    rarity: 'QG',
    value: 'Armazenamento do QG',
    origin: hqName || 'Quartel-general',
    mechanicalEffect: 'Material armazenado no depósito do QG',
    modifier: '—',
    availability: `${item.quantity} ${item.unit || 'un.'} no QG`,
    consumable: true,
    state: 'available',
    sourceType: 'hq',
    sourceItemId: item.id,
    unit: item.unit,
  };
}

export interface RitualSummarySnapshot {
  totalPc: number;
  validatedStepsCount: number;
  longestChainLength: number;
  grossPrepBonus: number;
  suggestedInterfaceBonus: number;
  appliedBonus: number | null;
  participantsCount: number;
  failedPreparationsCount: number;
  reservedComponentsCount: number;
  consumedComponentsCount: number;
  reusableComponentsCount: number;
  usesFractionPreserved: boolean;
}

export function summarizeRitual(draft: RitualDraft): RitualSummarySnapshot {
  const pc = calculateComplexityPoints(draft.spell);
  const estimate = computeRitualStepEstimate(draft);
  const grossPrepBonus = computeRitualGrossBonus(draft.participants);
  const failedPreparationsCount = draft.participants.filter((p) => {
    const res = computeParticipantBonus(p.skillLevel, p.netSuccesses);
    return res.failed;
  }).length;

  return {
    totalPc: pc.totalPc,
    validatedStepsCount: estimate.validatedStepsCount,
    longestChainLength: estimate.longestChainLength,
    grossPrepBonus,
    suggestedInterfaceBonus: computeRitualPrepSuggestion(grossPrepBonus),
    appliedBonus: draft.gmAppliedBonus.amountApplied,
    participantsCount: draft.participants.length,
    failedPreparationsCount,
    reservedComponentsCount: draft.components.filter((c) => c.state === 'reserved').length,
    consumedComponentsCount: draft.components.filter((c) => c.state === 'consumed').length,
    reusableComponentsCount: draft.components.filter((c) => c.state === 'reusable').length,
    usesFractionPreserved: Math.abs(grossPrepBonus - Math.trunc(grossPrepBonus)) > 1e-6,
  };
}

/** Deduplica participantes por ID e garante estado normalizado ao retomar ritual salvo. */
export function normalizeResumedRitualDraft(rawDraft: RitualDraft): RitualDraft {
  const seen = new Set<string>();
  const uniqueParticipants: RitualParticipant[] = [];
  for (const p of rawDraft.participants || []) {
    if (!p?.id || seen.has(p.id)) continue;
    seen.add(p.id);
    const { multiplier, bonusProduced, failed } = computeParticipantBonus(
      p.skillLevel,
      p.netSuccesses,
    );
    uniqueParticipants.push({
      ...p,
      multiplier,
      bonusProduced,
      failed,
    });
  }

  return {
    ...createDefaultRitualDraft(),
    ...rawDraft,
    spell: {
      ...createDefaultSpellConfig(),
      ...(rawDraft.spell || {}),
      steps: rawDraft.spell?.steps || [],
    },
    foundations: {
      corpo: rawDraft.foundations?.corpo || '',
      espirito: rawDraft.foundations?.espirito || '',
      alma: rawDraft.foundations?.alma || '',
      troca: rawDraft.foundations?.troca || '',
    },
    participants: uniqueParticipants,
    components: rawDraft.components || [],
  };
}

export function loadSavedRituals(): RitualDraft[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(BRUXO_STORAGE_KEYS.rituals);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((d) => normalizeResumedRitualDraft(d as RitualDraft));
  } catch {
    return [];
  }
}

export function saveRitualLocally(draft: RitualDraft): RitualDraft[] {
  const existing = loadSavedRituals();
  const normalized = normalizeResumedRitualDraft({
    ...draft,
    updatedAt: new Date().toISOString(),
  });
  const idx = existing.findIndex((r) => r.id === normalized.id);
  const next =
    idx >= 0
      ? existing.map((r, i) => (i === idx ? normalized : r))
      : [normalized, ...existing].slice(0, 30);

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(BRUXO_STORAGE_KEYS.rituals, JSON.stringify(next));
    } catch {
      // ignore quota
    }
  }
  return next;
}

export function deleteSavedRitual(id: string): RitualDraft[] {
  const next = loadSavedRituals().filter((r) => r.id !== id);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(BRUXO_STORAGE_KEYS.rituals, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}
