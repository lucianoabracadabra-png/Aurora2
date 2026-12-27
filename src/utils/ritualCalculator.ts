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
import type { ManaPoolKey } from './manaPools';
import {
  calculateComplexityPoints,
  createDefaultSpellConfig,
  getCharacterAttributeValue,
  getCharacterSkillValue,
  type SpellConfig,
} from './spellCalculator';

export type RitualComponentState = 'available' | 'reserved' | 'consumed';
export type RitualComponentSource = 'manual' | 'character' | 'hq';

export interface RitualParticipant {
  id: string;
  characterName: string;
  isConductor: boolean;
  role: string;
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
  manaPoolKey: ManaPoolKey;
  manaInvested: number;
  manaDeducted: boolean;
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
  netSuccesses: number | null;
  outcomeLabel: string;
  rolls: SkillDieRoll[];
}

export interface RitualDraft {
  id: string;
  title: string;
  status: 'em_preparacao' | 'concluido';
  spell: SpellConfig;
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
  notes: string;
  updatedAt: string;
}

/**
 * Tabela autoral de 29/10/2026 para testes de preparação ritual.
 * - Nível 1 a 3 => ×0,5
 * - Nível 4 a 5 => ×1
 * - Nível 6 => ×2
 * - Nível 7 => ×4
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

export function computeParticipantBonus(skillLevel: number, netSuccesses: number | null): {
  multiplier: number;
  bonusProduced: number;
} {
  const multiplier = getRitualPreparationMultiplier(skillLevel);
  if (netSuccesses === null || !Number.isFinite(netSuccesses)) {
    return { multiplier, bonusProduced: 0 };
  }
  return {
    multiplier,
    bonusProduced: roundRitualFraction(netSuccesses * multiplier),
  };
}

export function computeRitualGrossBonus(participants: RitualParticipant[]): number {
  const sum = participants.reduce((acc, p) => {
    const { bonusProduced } = computeParticipantBonus(p.skillLevel, p.netSuccesses);
    return acc + bonusProduced;
  }, 0);
  return roundRitualFraction(sum);
}

export function createRitualParticipant(
  overrides: Partial<RitualParticipant> = {},
): RitualParticipant {
  const skillLevel = overrides.skillLevel ?? 4;
  const netSuccesses = overrides.netSuccesses ?? null;
  const { multiplier, bonusProduced } = computeParticipantBonus(skillLevel, netSuccesses);
  return {
    id: overrides.id || `part-${crypto.randomUUID()}`,
    characterName: overrides.characterName ?? '',
    isConductor: overrides.isConductor ?? false,
    role: overrides.role ?? (overrides.isConductor ? 'Condutor' : 'Participante'),
    attributeKey: overrides.attributeKey ?? 'intelligence',
    attributeValue: overrides.attributeValue ?? 3,
    skillKey: overrides.skillKey ?? 'occultism',
    skillLabel: overrides.skillLabel ?? 'Ritualística / Ocultismo',
    skillLevel,
    difficulty: overrides.difficulty !== undefined ? overrides.difficulty : null,
    circumstantialModifier: overrides.circumstantialModifier ?? 0,
    rollCondition: overrides.rollCondition ?? 'normal',
    netSuccesses,
    netSuccessesSource: overrides.netSuccessesSource ?? (netSuccesses !== null ? 'gm_manual' : 'pending'),
    multiplier,
    bonusProduced,
    manaPoolKey: overrides.manaPoolKey ?? 'foco',
    manaInvested: overrides.manaInvested ?? 0,
    manaDeducted: overrides.manaDeducted ?? false,
    rollSummary: overrides.rollSummary,
  };
}

export function createDefaultRitualDraft(
  spellSeed?: SpellConfig,
  characterData?: CharacterData,
): RitualDraft {
  const spell = spellSeed
    ? { ...spellSeed }
    : createDefaultSpellConfig(characterData);
  const conductorName = characterData?.identity?.name || spell.casterName || '';
  const conductorAttr = getCharacterAttributeValue(characterData, spell.attributeKey);
  const conductorSkill = getCharacterSkillValue(characterData, spell.skillKey);

  return {
    id: `ritual-${crypto.randomUUID()}`,
    title: spell.name ? `Ritual: ${spell.name}` : 'Novo Ritual',
    status: 'em_preparacao',
    spell,
    participants: [
      createRitualParticipant({
        characterName: conductorName || 'Condutor',
        isConductor: true,
        role: 'Condutor',
        attributeKey: spell.attributeKey,
        attributeValue: conductorAttr.value,
        skillKey: spell.skillKey,
        skillLabel: conductorSkill.label,
        skillLevel: Math.max(1, conductorSkill.value || 1),
        difficulty: spell.difficulty,
      }),
    ],
    components: [],
    hqInfrastructure: null,
    originalDifficulty: spell.difficulty,
    finalDifficulty: spell.difficulty,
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
      netSuccesses: null,
      outcomeLabel: 'Aguardando condução',
      rolls: [],
    },
    notes: '',
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Executa o teste de preparação de UM participante usando o Teste Universal oficial.
 * Nunca recalcula participantes que já têm resultado registrado a menos que o usuário peça novo teste.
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
  const { multiplier, bonusProduced } = computeParticipantBonus(level, netSuccesses);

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
  const { multiplier, bonusProduced } = computeParticipantBonus(
    participant.skillLevel,
    netSuccesses,
  );
  return {
    ...participant,
    netSuccesses,
    netSuccessesSource: netSuccesses === null ? 'pending' : 'gm_manual',
    multiplier,
    bonusProduced,
  };
}

/**
 * Executa a condução do ritual usando o condutor e a dificuldade final do ritual.
 */
export function rollRitualConduction(
  draft: RitualDraft,
  rng: () => number = Math.random,
): RitualConductionResult {
  const cfg = getBruxoConfig();
  const conductor =
    draft.participants.find((p) => p.isConductor) || draft.participants[0];
  if (!conductor) {
    return {
      executed: false,
      source: 'roller',
      netSuccesses: null,
      outcomeLabel: 'Nenhum condutor definido',
      rolls: [],
    };
  }
  const difficulty =
    draft.finalDifficulty ??
    draft.originalDifficulty ??
    conductor.difficulty ??
    cfg.defaultCastDifficulty;
  const level = Math.max(0, Math.trunc(conductor.skillLevel));
  const baseDice = Math.max(1, level);
  const condition: ModifierCondition =
    conductor.rollCondition === 'normal' && level <= 0
      ? 'desvantagem'
      : conductor.rollCondition;
  const rolls = rollSkillDice(baseDice, condition, rng);
  const totalMod =
    conductor.attributeValue + Math.trunc(conductor.circumstantialModifier || 0);
  const { netSuccesses } = countSkillSuccesses(rolls, totalMod, difficulty);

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
    netSuccesses,
    outcomeLabel,
    rolls,
  };
}

/**
 * Converte uma instalação do QG em seleção institucional isolada para o Ritual.
 * Preserva a regra própria do QG e NUNCA aplica multiplicadores rituais (0.5/1/2/4).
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
  grossPrepBonus: number;
  appliedBonus: number | null;
  participantsCount: number;
  totalManaInvested: number;
  totalManaDeducted: number;
  reservedComponentsCount: number;
  consumedComponentsCount: number;
  usesFractionPreserved: boolean;
}

export function summarizeRitual(draft: RitualDraft): RitualSummarySnapshot {
  const pc = calculateComplexityPoints(draft.spell);
  const grossPrepBonus = computeRitualGrossBonus(draft.participants);
  const totalManaInvested = draft.participants.reduce(
    (s, p) => s + Math.max(0, p.manaInvested || 0),
    0,
  );
  const totalManaDeducted = draft.participants.reduce(
    (s, p) => s + (p.manaDeducted ? Math.max(0, p.manaInvested || 0) : 0),
    0,
  );
  return {
    totalPc: pc.totalPc,
    grossPrepBonus,
    appliedBonus: draft.gmAppliedBonus.amountApplied,
    participantsCount: draft.participants.length,
    totalManaInvested,
    totalManaDeducted,
    reservedComponentsCount: draft.components.filter((c) => c.state === 'reserved').length,
    consumedComponentsCount: draft.components.filter((c) => c.state === 'consumed').length,
    usesFractionPreserved: Math.abs(grossPrepBonus - Math.trunc(grossPrepBonus)) > 1e-6,
  };
}

export function loadSavedRituals(): RitualDraft[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(BRUXO_STORAGE_KEYS.rituals);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRitualLocally(draft: RitualDraft): RitualDraft[] {
  const existing = loadSavedRituals();
  const nextItem: RitualDraft = {
    ...draft,
    updatedAt: new Date().toISOString(),
  };
  const idx = existing.findIndex((r) => r.id === nextItem.id);
  const next =
    idx >= 0
      ? existing.map((r, i) => (i === idx ? nextItem : r))
      : [nextItem, ...existing].slice(0, 30);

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
