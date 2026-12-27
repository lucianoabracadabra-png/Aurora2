import type { Ability, CharacterData, Domains, ModifierCondition } from '../types';
import { BRUXO_STORAGE_KEYS, getBruxoConfig } from './bruxoConfig';
import { resolveArcanaAttribute, resolveArcanaSkill } from './arcanaLookup';
import {
  getCharacterSkillCatalog,
  getEffectiveStatValue,
} from './combatTrackerHelpers';
import {
  computeDamageManaGrowthPreview,
  type DamageFormulaParseError,
  type DamageGrowthPreview,
} from './damageManaGrowth';
import {
  countSkillSuccesses,
  rollSkillDice,
  type SkillDieRoll,
} from './diceRollOperations';
import type { DiceRollRequest } from './diceRollRequest';
import {
  computeSafeMargin,
  getPoolSnapshot,
  type ManaPoolKey,
  type SafeMarginReport,
} from './manaPools';
import { manaRegeneration } from './sheetRegeneration';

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
  poolKey: ManaPoolKey;
}> = [
  { key: 'fire', label: 'Fogo', poolKey: 'fogo' },
  { key: 'water', label: 'Água', poolKey: 'agua' },
  { key: 'air', label: 'Ar', poolKey: 'ar' },
  { key: 'earth', label: 'Terra', poolKey: 'terra' },
  { key: 'anima', label: 'Ânima', poolKey: 'anima' },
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

export interface SpellConfig {
  id: string;
  sourceAbilityId?: string;
  name: string;
  description: string;
  casterName: string;
  domainKey: keyof Domains;
  attributeKey: string;
  skillKey: string;
  /** Campo independente editável; null significa Pendente (nunca assume 0 automático). */
  difficulty: number | null;
  circumstantialModifier: number;
  rollCondition: ModifierCondition;
  manaPoolKey: ManaPoolKey;
  /** Campo independente editável; null significa Pendente (nunca assume 0 automático). */
  baseManaCost: number | null;
  extraManaCost: number;
  /** Se true, a Mana adicional também potencializa o dano via Dice Growth; caso contrário vai apenas para o gasto geral/efeito. */
  extraManaAppliesToDamageGrowth: boolean;
  otherDamageStageAdjustments: number;
  selectedDamageOptionDice: string;
  confirmedDamageBaseStage: number | null;
  /** Campo independente editável; null significa Pendente (nunca assume 0 automático). */
  ticks: number | null;
  potency: SpellPotencyKey;
  targetsArea: SpellTargetsAreaKey;
  duration: SpellDurationKey;
  range: SpellRangeKey;
  rangeMeters: string;
  nature: SpellNatureKey;
  gmPcAdjustment: number;
  damageFormula: string;
  damageType: string;
  resolutionMode: SpellResolutionMode;
  hitAttributeKey: string;
  hitSkillKey: string;
  hitDifficulty: number | null;
  resistedLabel: string;
  resistedDifficulty: number | null;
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

export interface SpellSkillCheckResult {
  stepLabel: 'Conjuração' | 'Acerto' | 'Teste Resistido';
  skillLabel: string;
  attributeLabel: string;
  diceCount: number;
  attributeValue: number;
  modifier: number;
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

export interface SpellCostSummary {
  manaPoolKey: ManaPoolKey;
  manaPoolLabel: string;
  baseManaCost: number | null;
  extraManaCost: number;
  totalManaNumeric: number;
  hasPendingCost: boolean;
  hasPendingDifficulty: boolean;
  hasPendingTicks: boolean;
  currentPoolBalance: number;
  projectedPoolBalance: number;
  insufficientBalance: boolean;
  safeMargin: SafeMarginReport | null;
  exceedsSafeMarginBy: number;
  sheetManaRegen: number;
}

export interface SpellResolutionResult {
  mode: SpellResolutionMode;
  simulated: boolean;
  chargedMana: number;
  chargedPoolLabel: string;
  castCheck?: SpellSkillCheckResult;
  hitCheck?: SpellSkillCheckResult;
  resistedCheck?: SpellSkillCheckResult;
  damagePreview?: DamageGrowthPreview;
  directEffectNote?: string;
}

export function createDefaultSpellConfig(characterData?: CharacterData): SpellConfig {
  const casterName = characterData?.identity?.name || '';
  return {
    id: `spell-${crypto.randomUUID()}`,
    name: '',
    description: '',
    casterName,
    domainKey: 'fire',
    attributeKey: 'intelligence',
    skillKey: 'occultism',
    difficulty: null,
    circumstantialModifier: 0,
    rollCondition: 'normal',
    manaPoolKey: 'foco',
    baseManaCost: null,
    extraManaCost: 0,
    extraManaAppliesToDamageGrowth: true,
    otherDamageStageAdjustments: 0,
    selectedDamageOptionDice: '',
    confirmedDamageBaseStage: null,
    ticks: null,
    potency: 'moderada',
    targetsArea: 'unico',
    duration: 'instantanea',
    range: 'curto',
    rangeMeters: '',
    nature: 'convencional',
    gmPcAdjustment: 0,
    damageFormula: '',
    damageType: 'fogo',
    resolutionMode: 'cast',
    hitAttributeKey: 'dexterity',
    hitSkillKey: 'marksmanship',
    hitDifficulty: null,
    resistedLabel: 'Resistência do alvo',
    resistedDifficulty: null,
    updatedAt: new Date().toISOString(),
  };
}

export function formatPendingNumber(value: number | null | undefined, suffix = ''): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 'Pendente';
  }
  return suffix ? `${value}${suffix}` : String(value);
}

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

function detectPoolFromCostText(text: string): ManaPoolKey | null {
  const norm = text.toLowerCase();
  if (/\bfoco\b|\bmental\b/.test(norm)) return 'foco';
  if (/\bvigor\b|\bf[ií]sic/.test(norm)) return 'vigor';
  if (/\bgra[çc]a\b|\bsocial\b/.test(norm)) return 'graca';
  if (/\balma\b|\bfluxo\b/.test(norm)) return 'alma';
  if (/\bfogo\b/.test(norm)) return 'fogo';
  if (/\b[aá]gua\b/.test(norm)) return 'agua';
  if (/\bar\b/.test(norm)) return 'ar';
  if (/\bterra\b/.test(norm)) return 'terra';
  if (/\b[aâ]nima\b|\banima\b/.test(norm)) return 'anima';
  return null;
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
 * Campos não identificados permanecem explicitamente como null ("Pendente").
 */
export function importAbilityToSpellConfig(
  ability: Ability,
  characterData?: CharacterData,
): SpellConfig {
  const base = createDefaultSpellConfig(characterData);
  const costText = ability.cost || '';
  const mechanicText = ability.mechanic || '';
  const combined = `${ability.name} ${costText} ${mechanicText} ${ability.description || ''}`;

  const manaMatch = costText.match(/(\d+)\s*(?:de\s*)?(?:mana|natureza|vigor|foco|gra[çc]a|alma)/i);
  const ticksMatch = `${costText} ${mechanicText}`.match(/(\d+)\s*ticks?/i);
  const difMatch = mechanicText.match(/(?:dif(?:iculdade)?|cd)\s*[:=]?\s*(\d+)/i);
  const dmgMatch = mechanicText.match(/\b(\d+d\d+(?:\s*[+-]\s*\d+)?)\b/i);

  const detectedPool = detectPoolFromCostText(costText) || detectPoolFromCostText(mechanicText);
  const detectedDomain = detectDomainFromText(combined);

  return {
    ...base,
    id: `spell-${crypto.randomUUID()}`,
    sourceAbilityId: ability.id,
    name: ability.name,
    description: [ability.mechanic, ability.description].filter(Boolean).join('\n\n'),
    casterName: characterData?.identity?.name || base.casterName,
    domainKey: detectedDomain || base.domainKey,
    manaPoolKey: detectedPool || base.manaPoolKey,
    baseManaCost: manaMatch ? parseInt(manaMatch[1], 10) : null,
    ticks: ticksMatch ? parseInt(ticksMatch[1], 10) : null,
    difficulty: difMatch ? parseInt(difMatch[1], 10) : null,
    damageFormula: dmgMatch ? dmgMatch[1].replace(/\s+/g, '') : '',
    resolutionMode: dmgMatch ? 'cast_and_hit' : 'cast',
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

export function computeSpellCostSummary(
  config: SpellConfig,
  characterData?: CharacterData,
): SpellCostSummary {
  const poolSnap = characterData ? getPoolSnapshot(characterData, config.manaPoolKey) : null;
  const baseManaNumeric = config.baseManaCost !== null ? Math.max(0, config.baseManaCost) : 0;
  const extraManaNumeric = Math.max(0, Math.trunc(config.extraManaCost || 0));
  const totalManaNumeric = baseManaNumeric + extraManaNumeric;
  const currentPoolBalance = poolSnap?.current ?? 0;
  const projectedPoolBalance = Math.max(0, currentPoolBalance - totalManaNumeric);
  const safeMargin = characterData ? computeSafeMargin(characterData, config.domainKey) : null;
  const exceedsSafeMarginBy = safeMargin
    ? Math.max(0, totalManaNumeric - safeMargin.safeMargin)
    : 0;

  return {
    manaPoolKey: config.manaPoolKey,
    manaPoolLabel: poolSnap?.label || config.manaPoolKey,
    baseManaCost: config.baseManaCost,
    extraManaCost: extraManaNumeric,
    totalManaNumeric,
    hasPendingCost: config.baseManaCost === null,
    hasPendingDifficulty: config.difficulty === null,
    hasPendingTicks: config.ticks === null,
    currentPoolBalance,
    projectedPoolBalance,
    insufficientBalance: totalManaNumeric > 0 && (!characterData || totalManaNumeric > currentPoolBalance),
    safeMargin,
    exceedsSafeMarginBy,
    sheetManaRegen: characterData ? manaRegeneration(characterData) : 0,
  };
}

export function computeSpellDamagePreview(
  config: SpellConfig,
): DamageGrowthPreview | DamageFormulaParseError | null {
  if (!config.damageFormula.trim()) return null;
  const extraForGrowth = config.extraManaAppliesToDamageGrowth ? config.extraManaCost : 0;
  return computeDamageManaGrowthPreview({
    baseFormula: config.damageFormula.trim(),
    extraMana: extraForGrowth,
    otherStageAdjustments: config.otherDamageStageAdjustments,
    selectedOptionDice: config.selectedDamageOptionDice,
    confirmedBaseStage: config.confirmedDamageBaseStage,
  });
}

function runSkillCheckStep(
  stepLabel: 'Conjuração' | 'Acerto' | 'Teste Resistido',
  characterData: CharacterData | undefined,
  attributeKey: string,
  skillKey: string,
  difficultyInput: number | null,
  circumstantialModifier: number,
  condition: ModifierCondition,
  rng: () => number,
): SpellSkillCheckResult {
  const cfg = getBruxoConfig();
  const attr = getCharacterAttributeValue(characterData, attributeKey);
  const skill = getCharacterSkillValue(characterData, skillKey);
  const difficultyWasPending = difficultyInput === null;
  const difficulty = difficultyInput ?? cfg.defaultCastDifficulty;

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

  const outcomeLabel =
    netSuccesses >= 1
      ? `${netSuccesses} Sucesso(s)`
      : netSuccesses === 0
      ? 'Falha (0)'
      : netSuccesses === -1
      ? 'Erro Crítico (-1)'
      : `Falha Agravada (${netSuccesses})`;

  return {
    stepLabel,
    skillLabel: skill.label,
    attributeLabel: attr.label,
    diceCount: baseCount,
    attributeValue: attr.value,
    modifier: Math.trunc(circumstantialModifier || 0),
    totalModifier,
    condition: effectiveCondition,
    difficulty,
    difficultyWasPending,
    netSuccesses,
    grossHits,
    baseOnes,
    outcomeLabel,
    rolls,
  };
}

/**
 * Executa apenas as etapas selecionadas para a magia.
 * Se simulated=true, nunca consome recursos nem publica rolagens.
 */
export function resolveSpellSteps(params: {
  config: SpellConfig;
  characterData?: CharacterData;
  simulated: boolean;
  chargedMana?: number;
  rng?: () => number;
}): SpellResolutionResult {
  const { config, characterData, simulated, chargedMana = 0, rng = Math.random } = params;
  const mode = config.resolutionMode;
  const poolSnap = characterData ? getPoolSnapshot(characterData, config.manaPoolKey) : null;
  const chargedPoolLabel = poolSnap?.shortLabel || config.manaPoolKey;
  const rawDamagePreview = computeSpellDamagePreview(config);
  const damagePreview =
    rawDamagePreview && rawDamagePreview.ok
      ? (rawDamagePreview as DamageGrowthPreview)
      : undefined;

  if (mode === 'direct_effect') {
    return {
      mode,
      simulated,
      chargedMana,
      chargedPoolLabel,
      damagePreview,
      directEffectNote: 'Efeito aplicado diretamente sem rolagem de conjuração ou acerto.',
    };
  }

  if (mode === 'direct_damage') {
    return {
      mode,
      simulated,
      chargedMana,
      chargedPoolLabel,
      damagePreview,
      directEffectNote: config.damageFormula.trim()
        ? 'Pronto para encaminhar a rolagem direta de dano.'
        : 'Nenhuma fórmula de dano configurada.',
    };
  }

  let castCheck: SpellSkillCheckResult | undefined;
  let hitCheck: SpellSkillCheckResult | undefined;
  let resistedCheck: SpellSkillCheckResult | undefined;

  if (mode === 'cast' || mode === 'cast_and_hit') {
    castCheck = runSkillCheckStep(
      'Conjuração',
      characterData,
      config.attributeKey,
      config.skillKey,
      config.difficulty,
      config.circumstantialModifier,
      config.rollCondition,
      rng,
    );
  }

  if (mode === 'hit' || mode === 'cast_and_hit') {
    hitCheck = runSkillCheckStep(
      'Acerto',
      characterData,
      config.hitAttributeKey || config.attributeKey,
      config.hitSkillKey || config.skillKey,
      config.hitDifficulty ?? config.difficulty,
      config.circumstantialModifier,
      config.rollCondition,
      rng,
    );
  }

  if (mode === 'resisted') {
    resistedCheck = runSkillCheckStep(
      'Teste Resistido',
      characterData,
      config.attributeKey,
      config.skillKey,
      config.resistedDifficulty ?? config.difficulty,
      config.circumstantialModifier,
      config.rollCondition,
      rng,
    );
  }

  return {
    mode,
    simulated,
    chargedMana,
    chargedPoolLabel,
    castCheck,
    hitCheck,
    resistedCheck,
    damagePreview,
  };
}

/**
 * Monta o DiceRollRequest para encaminhar dano da Magia à Seção 3 (DamageRollPanel)
 * sem cobrar Mana nem aplicar crescimento de dados duas vezes.
 */
export function buildSpellDamageHandoffRequest(params: {
  config: SpellConfig;
  damagePreview: DamageGrowthPreview;
  alreadyDeducted: boolean;
  poolShortLabel: string;
}): DiceRollRequest | null {
  const { config, damagePreview, alreadyDeducted, poolShortLabel } = params;
  if (!damagePreview.ok) return null;

  const extraGrowthMana = config.extraManaAppliesToDamageGrowth ? Math.max(0, config.extraManaCost) : 0;

  return {
    type: 'damage',
    name: config.name || 'Manifestação Arcana',
    actionName: 'Dano Mágico',
    formula: damagePreview.empoweredStats.formula,
    damageType: config.damageType || 'arcano',
    ap: config.ticks ?? 0,
    precision: 0,
    theme: 'violet',
    prepaidManaGrowth: {
      amount: extraGrowthMana,
      pool: poolShortLabel,
      alreadyDeducted,
      baseFormula: config.damageFormula.trim(),
      baseStage: damagePreview.baseStage,
      finalStage: damagePreview.finalStage,
    },
  };
}

export function loadSavedSpellConfigs(): SpellConfig[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(BRUXO_STORAGE_KEYS.spellConfigs);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSpellConfigLocally(config: SpellConfig): SpellConfig[] {
  const existing = loadSavedSpellConfigs();
  const nextItem: SpellConfig = { ...config, updatedAt: new Date().toISOString() };
  const idx = existing.findIndex((c) => c.id === nextItem.id);
  const next = idx >= 0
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
