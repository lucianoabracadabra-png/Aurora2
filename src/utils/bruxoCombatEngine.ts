import type { CharacterData } from '../types';
import { getBruxoConfig } from './bruxoConfig';
import { getAllPoolSnapshots, ManaPoolKey, trySpendManaFromCharacter } from './manaPools';

export type HitAttackMode = 'physical' | 'magic';

export interface CombatHitTierResult {
  netHits: number;
  effectiveImpact: boolean;
  damageMode: 'none' | 'min' | 'normal';
  selector:
    | 'none'
    | 'defender_member'
    | 'attacker_member'
    | 'attacker_subdivision'
    | 'attacker_specific_point';
  precisionFromTier: number;
  extraDamageStages: number;
  hasGmOpenEffect: boolean;
  label: string;
}

/**
 * Ajuste de porte V5:
 *  - Se o alvo for maior que o atacante: -1 DIF por categoria de diferença
 *  - Se o alvo for menor que o atacante: +1 DIF por categoria de diferença
 */
export function computeSizeDiffAdjustment(attackerSizeCategory: number, targetSizeCategory: number): number {
  const att = Number.isFinite(attackerSizeCategory) ? Math.trunc(attackerSizeCategory) : 0;
  const tgt = Number.isFinite(targetSizeCategory) ? Math.trunc(targetSizeCategory) : 0;
  return att - tgt;
}

/**
 * Dificuldade de Acerto V5:
 * DIF_acerto = Velocidade_alvo + Combate_alvo + ajuste_porte + M
 * (Sem offset fixo +3 pré-V5)
 */
export function computeHitDifficulty({
  targetVelocidade,
  targetCombat,
  sizeAdjustment = 0,
  sceneAdjustment = 0,
}: {
  targetVelocidade: number;
  targetCombat: number;
  sizeAdjustment?: number;
  sceneAdjustment?: number;
}): number {
  return Math.max(
    1,
    Math.round(
      (Number.isFinite(targetVelocidade) ? targetVelocidade : 0) +
        (Number.isFinite(targetCombat) ? targetCombat : 0) +
        (Number.isFinite(sizeAdjustment) ? sizeAdjustment : 0) +
        (Number.isFinite(sceneAdjustment) ? sceneAdjustment : 0),
    ),
  );
}

/**
 * Faixas de Acerto V5 pós-deflexão:
 *  <= 0 : Sem impacto efetivo
 *  1    : Defensor escolhe membro; físico = dano mínimo, mágico = dano normal
 *  2    : Dano normal; defensor escolhe membro
 *  3    : Dano normal; atacante escolhe membro
 *  4    : Como 3 + 1 Precisão da faixa
 *  5    : Atacante escolhe subdivisão do membro + 2 Precisão da faixa
 *  6    : Ponto específico do membro + 3 Precisão da faixa + 1 estágio de dano
 *  7+   : Preserva benefícios de 6 + arbitragem/efeito adicional do Mestre ("em aberto")
 */
export function classifyCombatHitTier(
  postDeflectionHits: number,
  attackMode: HitAttackMode = 'physical',
): CombatHitTierResult {
  const netHits = Math.trunc(Number.isFinite(postDeflectionHits) ? postDeflectionHits : 0);

  if (netHits <= 0) {
    return {
      netHits,
      effectiveImpact: false,
      damageMode: 'none',
      selector: 'none',
      precisionFromTier: 0,
      extraDamageStages: 0,
      hasGmOpenEffect: false,
      label: 'Sem impacto efetivo (≤ 0)',
    };
  }

  if (netHits === 1) {
    return {
      netHits: 1,
      effectiveImpact: true,
      damageMode: attackMode === 'magic' ? 'normal' : 'min',
      selector: 'defender_member',
      precisionFromTier: 0,
      extraDamageStages: 0,
      hasGmOpenEffect: false,
      label:
        attackMode === 'magic'
          ? '1 acerto líquido: dano normal, defensor escolhe membro'
          : '1 acerto líquido: dano mínimo, defensor escolhe membro',
    };
  }

  if (netHits === 2) {
    return {
      netHits: 2,
      effectiveImpact: true,
      damageMode: 'normal',
      selector: 'defender_member',
      precisionFromTier: 0,
      extraDamageStages: 0,
      hasGmOpenEffect: false,
      label: '2 acertos líquidos: dano normal, defensor escolhe membro',
    };
  }

  if (netHits === 3) {
    return {
      netHits: 3,
      effectiveImpact: true,
      damageMode: 'normal',
      selector: 'attacker_member',
      precisionFromTier: 0,
      extraDamageStages: 0,
      hasGmOpenEffect: false,
      label: '3 acertos líquidos: dano normal, atacante escolhe membro',
    };
  }

  if (netHits === 4) {
    return {
      netHits: 4,
      effectiveImpact: true,
      damageMode: 'normal',
      selector: 'attacker_member',
      precisionFromTier: 1,
      extraDamageStages: 0,
      hasGmOpenEffect: false,
      label: '4 acertos líquidos: dano normal, atacante escolhe membro + 1 Precisão',
    };
  }

  if (netHits === 5) {
    return {
      netHits: 5,
      effectiveImpact: true,
      damageMode: 'normal',
      selector: 'attacker_subdivision',
      precisionFromTier: 2,
      extraDamageStages: 0,
      hasGmOpenEffect: false,
      label: '5 acertos líquidos: subdivisão do membro + 2 Precisão',
    };
  }

  if (netHits === 6) {
    return {
      netHits: 6,
      effectiveImpact: true,
      damageMode: 'normal',
      selector: 'attacker_specific_point',
      precisionFromTier: 3,
      extraDamageStages: 1,
      hasGmOpenEffect: false,
      label: '6 acertos líquidos: ponto específico + 3 Precisão + 1 estágio de dano',
    };
  }

  return {
    netHits,
    effectiveImpact: true,
    damageMode: 'normal',
    selector: 'attacker_specific_point',
    precisionFromTier: 3,
    extraDamageStages: 1,
    hasGmOpenEffect: true,
    label: `${netHits} acertos líquidos (7+): benefícios de 6 + arbitragem adicional do Mestre ("em aberto")`,
  };
}

export type ArmorDivisor = 2 | 3 | 4 | 5 | 0;

export interface ArmorProtectionInput {
  rawDamage: number;
  baseDivisor: number;
  penetration?: number;
  totalPrecision?: number;
  targetCoverage?: number;
  hasRealOpening?: boolean;
  rompimento?: number;
  armorResistance?: number;
}

export interface ArmorProtectionResult {
  rawDamage: number;
  baseDivisor: ArmorDivisor;
  effectiveDivisor: ArmorDivisor;
  penetrationSteps: number;
  bypassedByOpening: boolean;
  requiresRealOpening: boolean;
  armorAbsorbed: number;
  netBodyDamage: number;
  structuralImpact: number;
  durabilityLoss: number;
  resistanceChecked: number;
  gmWearArbitrationRequired: boolean;
  summary: string;
}

const DIVISOR_STEPS: readonly ArmorDivisor[] = [2, 3, 4, 5, 0];

export function normalizeArmorDivisor(raw: number): ArmorDivisor {
  if (raw === 2 || raw === 3 || raw === 4 || raw === 5 || raw === 0) return raw;
  if (raw <= 0) return 0;
  if (raw <= 2) return 2;
  if (raw <= 3) return 3;
  if (raw <= 4) return 4;
  return 5;
}

/**
 * Proteção, Penetração, Cobertura e Desgaste V5:
 *  - Cada ponto de Penetração reduz 1 degrau: /2 -> /3 -> /4 -> /5 -> sem absorção (0)
 *  - Perfurante isolado não concede penetração automática (passar penetration explicitamente)
 *  - Cobertura: Precisão Total >= Cobertura só ignora armadura se houver abertura física real (`hasRealOpening`)
 *  - Absorção = floor(danoBruto / divisorEfetivo)
 *  - Desgaste: impactoEstrutural = floor(danoBruto * rompimento)
 *    - Se impactoEstrutural <= Resistência (inclusive ===) => desgaste = 0
 *    - Se impactoEstrutural > Resistência (Resistência > 0) => floor(impactoEstrutural / Resistência)
 *    - Rompimento nunca vaza como dano corporal
 */
export function resolveArmorProtection(input: ArmorProtectionInput): ArmorProtectionResult {
  const rawDamage = Math.max(0, Math.floor(Number.isFinite(input.rawDamage) ? input.rawDamage : 0));
  const baseDivisor = normalizeArmorDivisor(input.baseDivisor);
  const penetrationSteps = Math.max(0, Math.floor(Number.isFinite(input.penetration) ? Number(input.penetration) : 0));
  const totalPrecision = Number.isFinite(input.totalPrecision) ? Number(input.totalPrecision) : 0;
  const targetCoverage = Number.isFinite(input.targetCoverage) ? Number(input.targetCoverage) : 0;
  const hasRealOpening = Boolean(input.hasRealOpening);

  const coverageMet = totalPrecision >= targetCoverage && targetCoverage >= 0;
  const bypassedByOpening = coverageMet && hasRealOpening;

  let effectiveDivisor: ArmorDivisor = baseDivisor;
  if (bypassedByOpening || baseDivisor === 0) {
    effectiveDivisor = 0;
  } else {
    const startIdx = DIVISOR_STEPS.indexOf(baseDivisor);
    const nextIdx = Math.min(DIVISOR_STEPS.length - 1, Math.max(0, startIdx) + penetrationSteps);
    effectiveDivisor = DIVISOR_STEPS[nextIdx];
  }

  const armorAbsorbed = effectiveDivisor === 0 ? 0 : Math.floor(rawDamage / effectiveDivisor);
  const netBodyDamage = Math.max(0, rawDamage - armorAbsorbed);

  const rompimento = Math.max(0, Number.isFinite(input.rompimento) ? Number(input.rompimento) : 0);
  const armorResistance = Math.max(0, Math.floor(Number.isFinite(input.armorResistance) ? Number(input.armorResistance) : 0));

  const structuralImpact = Math.floor(rawDamage * rompimento);
  let durabilityLoss = 0;
  let gmWearArbitrationRequired = false;

  if (!bypassedByOpening && rompimento > 0 && structuralImpact > 0) {
    if (armorResistance <= 0) {
      gmWearArbitrationRequired = true;
    } else if (structuralImpact > armorResistance) {
      durabilityLoss = Math.floor(structuralImpact / armorResistance);
    }
  }

  const divisorLabel = effectiveDivisor === 0 ? 'sem absorção' : `/${effectiveDivisor}`;
  const summary = bypassedByOpening
    ? `Brecha real explorada (Precisão ${totalPrecision} ≥ Cob ${targetCoverage}): ${rawDamage} direto no corpo.`
    : `Bruto ${rawDamage} em ${divisorLabel} → absorve ${armorAbsorbed}, passa ${netBodyDamage}. Desgaste: ${durabilityLoss}.`;

  return {
    rawDamage,
    baseDivisor,
    effectiveDivisor,
    penetrationSteps,
    bypassedByOpening,
    requiresRealOpening: coverageMet && !hasRealOpening,
    armorAbsorbed,
    netBodyDamage,
    structuralImpact,
    durabilityLoss,
    resistanceChecked: armorResistance,
    gmWearArbitrationRequired,
    summary,
  };
}

export interface SustainedInterruptionInput {
  netBodyDamage: number;
  impactAp: number;
  actionEndAp: number;
  checkNetSuccesses?: number | null;
  difficulty?: number;
}

export interface SustainedInterruptionResult {
  requiresCheck: boolean;
  simultaneousWithCompletion: boolean;
  interrupted: boolean;
  keepSustainingEvaluation: boolean;
  reason: string;
}

/**
 * Interrupção de Ação/Sustentação V5:
 *  - Dano corporal > 0 durante execução exige teste (Serenidade + Patrono >= DIF, default 10 "em teste")
 *  - Absorção total (dano corporal 0) dispensa teste
 *  - Se impacto ocorre em AP < endAP e falha => interrompe antes de concluir
 *  - Se impacto ocorre no mesmo AP (AP === endAP) => resolve ambos simultaneamente e reavalia sustentação
 */
export function resolveSustainedInterruption(input: SustainedInterruptionInput): SustainedInterruptionResult {
  const cfg = getBruxoConfig();
  const difficulty = input.difficulty ?? cfg.interruptionDefaultDiff;
  const netDmg = Math.max(0, Math.floor(input.netBodyDamage || 0));

  if (netDmg <= 0) {
    return {
      requiresCheck: false,
      simultaneousWithCompletion: false,
      interrupted: false,
      keepSustainingEvaluation: true,
      reason: 'Impacto totalmente absorvido (0 dano corporal): nenhum teste de interrupção exigido.',
    };
  }

  const simultaneousWithCompletion = input.impactAp >= input.actionEndAp;
  const hasRoll = typeof input.checkNetSuccesses === 'number' && Number.isFinite(input.checkNetSuccesses);
  const succeeded = hasRoll ? Number(input.checkNetSuccesses) > 0 : false;

  if (!hasRoll) {
    return {
      requiresCheck: true,
      simultaneousWithCompletion,
      interrupted: false,
      keepSustainingEvaluation: !simultaneousWithCompletion,
      reason: simultaneousWithCompletion
        ? `Dano corporal (${netDmg}) simultâneo em AP ${input.impactAp}: resolver efeito e testar Serenidade + Patrono vs DIF ${difficulty} para manter sustentação.`
        : `Dano corporal (${netDmg}) em AP ${input.impactAp} (< ${input.actionEndAp}): exige 1 teste de Serenidade + Patrono vs DIF ${difficulty}.`,
    };
  }

  if (simultaneousWithCompletion) {
    return {
      requiresCheck: true,
      simultaneousWithCompletion: true,
      interrupted: false,
      keepSustainingEvaluation: succeeded,
      reason: succeeded
        ? `Impacto simultâneo em AP ${input.impactAp}: conjuração/efeito resolve e sustentação é mantida.`
        : `Impacto simultâneo em AP ${input.impactAp}: ambos os efeitos resolvem; sustentação cai após a falha.`,
    };
  }

  return {
    requiresCheck: true,
    simultaneousWithCompletion: false,
    interrupted: !succeeded,
    keepSustainingEvaluation: succeeded,
    reason: succeeded
      ? `Interrupção evitada (${input.checkNetSuccesses} sucesso(s) em DIF ${difficulty}): ação continua.`
      : `Ação interrompida em AP ${input.impactAp} (< ${input.actionEndAp}) por dano corporal (${netDmg}).`,
  };
}

export interface DissipationAttemptInput {
  currentEfficiency: number;
  ownCounterDifficulty?: number;
  netSuccesses?: number;
  stablePhysicalMatterExists?: boolean;
}

export interface DissipationAttemptResult {
  previousEfficiency: number;
  interferenceDifficulty: number;
  adoptedDifficulty: number;
  netSuccessesApplied: number;
  remainingEfficiency: number;
  collapsed: boolean;
  stablePhysicalMatterPreserved: boolean;
  summary: string;
}

/**
 * Contramagia e Dissipação V5:
 *  - DIF de interferência = 3 + eficiênciaAtual
 *  - Regra adotada ("em teste"): DIF_adotada = max(difPrópriaContramagia, 3 + eficiênciaAtual) — NUNCA soma!
 *  - Cada sucesso líquido positivo reduz 1 de eficiênciaAtual até 0
 *  - Quando zera, encerra apenas sustentação/ancoragem; matéria fisicamente estabilizada (ex.: gelo) permanece
 */
export function resolveMagicDissipation(input: DissipationAttemptInput): DissipationAttemptResult {
  const cfg = getBruxoConfig();
  const previousEfficiency = Math.max(0, Math.floor(input.currentEfficiency || 0));
  const interferenceDifficulty = cfg.dissipationBase + previousEfficiency;
  const ownCounter = Math.max(
    1,
    Math.floor(
      typeof input.ownCounterDifficulty === 'number' && Number.isFinite(input.ownCounterDifficulty)
        ? input.ownCounterDifficulty
        : cfg.dissipationFloorDiff,
    ),
  );
  const adoptedDifficulty = Math.max(ownCounter, interferenceDifficulty);
  const netSuccesses = Math.max(0, Math.floor(input.netSuccesses || 0));
  const remainingEfficiency = Math.max(0, previousEfficiency - netSuccesses);
  const collapsed = remainingEfficiency === 0 && previousEfficiency > 0;

  return {
    previousEfficiency,
    interferenceDifficulty,
    adoptedDifficulty,
    netSuccessesApplied: Math.min(previousEfficiency, netSuccesses),
    remainingEfficiency,
    collapsed,
    stablePhysicalMatterPreserved: Boolean(input.stablePhysicalMatterExists ?? true),
    summary:
      previousEfficiency <= 0
        ? 'Eficiência já zerada: efeito sustentado encerrado (matéria já estabilizada permanece intacta).'
        : `DIF interferência = 3 + ${previousEfficiency} = ${interferenceDifficulty}; adotada = max(${ownCounter}, ${interferenceDifficulty}) = ${adoptedDifficulty}. Eficiência ${previousEfficiency} → ${remainingEfficiency}${
            collapsed ? ' (sustentação encerrada; efeitos físicos estáveis preservados)' : ''
          }.`,
  };
}

export interface InitiativeTimelineParticipant {
  id: string;
  name: string;
  totalInitiative: number;
}

export interface InitiativeTimelineOffset extends InitiativeTimelineParticipant {
  startAp: number;
}

/**
 * Linha do Tempo V5 (Iniciativa integral):
 * Maior iniciativa inicia em AP 0; cada participante entra em AP = maxInit - minhaInit.
 */
export function computeInitiativeOffsets(
  participants: InitiativeTimelineParticipant[],
): InitiativeTimelineOffset[] {
  if (participants.length === 0) return [];
  const maxInit = Math.max(...participants.map((p) => p.totalInitiative));
  return [...participants]
    .map((p) => ({
      ...p,
      startAp: Math.max(0, maxInit - p.totalInitiative),
    }))
    .sort((a, b) => a.startAp - b.startAp || b.totalInitiative - a.totalInitiative);
}

/**
 * Conversão Alma → Atma V5:
 *  - 1 ponto de Alma gera 3 pontos de Atma (nunca multiplica o gasto da ação!)
 *  - Distribuição livre respeitando estritamente o teto máximo de cada pool
 */
export function resolveAlmaRecovery(
  prev: CharacterData,
  almaSpentAmount: number,
  distribution: Partial<Record<Exclude<ManaPoolKey, 'alma'>, number>>,
):
  | {
      ok: true;
      data: CharacterData;
      generatedAtma: number;
      appliedDistribution: Partial<Record<Exclude<ManaPoolKey, 'alma'>, number>>;
    }
  | { ok: false; error: string } {
  const cfg = getBruxoConfig();
  const almaAmount = Math.floor(almaSpentAmount);
  if (!Number.isFinite(almaAmount) || almaAmount <= 0) {
    return { ok: false, error: 'Informe uma quantidade positiva de Alma para converter.' };
  }

  const spendRes = trySpendManaFromCharacter(prev, 'alma', almaAmount);
  if ('error' in spendRes) {
    return { ok: false, error: spendRes.error };
  }

  const generatedAtma = almaAmount * cfg.almaToAtmaRatio;
  const snapshots = getAllPoolSnapshots(spendRes.data);
  let nextData: CharacterData = spendRes.data;
  const appliedDistribution: Partial<Record<Exclude<ManaPoolKey, 'alma'>, number>> = {};
  let requestedSum = 0;

  for (const [poolKeyRaw, valRaw] of Object.entries(distribution)) {
    const poolKey = poolKeyRaw as Exclude<ManaPoolKey, 'alma'>;
    const reqVal = Math.max(0, Math.floor(Number(valRaw || 0)));
    if (reqVal === 0) continue;
    requestedSum += reqVal;
  }

  if (requestedSum > generatedAtma) {
    return {
      ok: false,
      error: `Distribuição solicitada (${requestedSum} Atma) excede o total gerado por ${almaAmount} Alma (${generatedAtma} Atma).`,
    };
  }

  for (const [poolKeyRaw, valRaw] of Object.entries(distribution)) {
    const poolKey = poolKeyRaw as Exclude<ManaPoolKey, 'alma'>;
    const reqVal = Math.max(0, Math.floor(Number(valRaw || 0)));
    if (reqVal === 0) continue;

    const snap = snapshots.find((s) => s.key === poolKey);
    if (!snap) continue;

    const recoverable = Math.min(reqVal, snap.spent);
    appliedDistribution[poolKey] = recoverable;
    if (recoverable === 0) continue;

    if (poolKey === 'vigor' || poolKey === 'foco' || poolKey === 'graca') {
      const field = poolKey === 'vigor' ? 'physical' : poolKey === 'foco' ? 'mental' : 'social';
      const curSpent = nextData.manaSpent || { physical: 0, mental: 0, social: 0 };
      nextData = {
        ...nextData,
        manaSpent: {
          ...curSpent,
          [field]: Math.max(0, (curSpent[field] || 0) - recoverable),
        },
      };
    } else {
      const domMap: Record<'agua' | 'ar' | 'anima' | 'fogo' | 'terra', keyof NonNullable<CharacterData['naturezaSpent']>> = {
        agua: 'water',
        ar: 'air',
        anima: 'anima',
        fogo: 'fire',
        terra: 'earth',
      };
      const domKey = domMap[poolKey];
      const curNat = nextData.naturezaSpent || { water: 0, air: 0, anima: 0, fire: 0, earth: 0 };
      nextData = {
        ...nextData,
        naturezaSpent: {
          ...curNat,
          [domKey]: Math.max(0, (curNat[domKey] || 0) - recoverable),
        },
      };
    }
  }

  return {
    ok: true,
    data: nextData,
    generatedAtma,
    appliedDistribution,
  };
}

export interface AtmaAllocationPlan {
  /** Gasto por pool de Atma (exceto alma direta) */
  allocations: Partial<Record<Exclude<ManaPoolKey, 'alma'>, number>>;
  /** ID único de execução para idempotência contra duplo clique / reprocessamento */
  actionExecutionId: string;
}

/**
 * Executa débito explícito de Atma em múltiplas pools de forma atômica e idempotente.
 */
export function applyAtmaAllocationIdempotent(
  prev: CharacterData,
  plan: AtmaAllocationPlan,
  executedIds: Set<string>,
):
  | { ok: true; data: CharacterData; duplicateSkipped: boolean; totalSpent: number }
  | { ok: false; error: string } {
  const execId = String(plan.actionExecutionId || '').trim();
  if (!execId) {
    return { ok: false, error: 'Identificador de execução ausente.' };
  }
  if (executedIds.has(execId)) {
    return { ok: true, data: prev, duplicateSkipped: true, totalSpent: 0 };
  }

  let next = prev;
  let totalSpent = 0;

  for (const [poolKeyRaw, rawAmount] of Object.entries(plan.allocations)) {
    const poolKey = poolKeyRaw as Exclude<ManaPoolKey, 'alma'>;
    const amount = Math.max(0, Math.floor(Number(rawAmount || 0)));
    if (amount === 0) continue;
    const res = trySpendManaFromCharacter(next, poolKey, amount);
    if ('error' in res) {
      return { ok: false, error: res.error };
    }
    next = res.data;
    totalSpent += amount;
  }

  executedIds.add(execId);
  return { ok: true, data: next, duplicateSkipped: false, totalSpent };
}
