/**
 * Configuração central do Sistema Bruxo (Aurora2 — Especificação V5 Consolidada 29/12/2026).
 *
 * Separação explícita entre:
 *  - Regras Consolidadas V5 (estruturas, fórmulas e leis canônicas do sistema)
 *  - Parâmetros "em teste" / Ajuste de Cena (M) (editáveis para o Mestre sem mutar histórico salvo)
 */

export const OFFICIAL_BRUXO_V5_RULES = Object.freeze({
  version: 'V5-2026-12-29',
  velocityFormula: 'Agilidade + Expressão + Raciocínio (integral, sem ÷3)',
  initiativeFormula: 'Velocidade + 2 × max(0, sucessos líquidos de Prontidão em d10 ≥ 7)',
  hitDifficultyFormula: 'Velocidade do alvo + Combate do alvo + Ajuste de Porte + M',
  spellDiffBase: 3,
  spellDiffPerStep: 2,
  spellApBase: 3,
  spellAtmaFreePerStep: 1,
  spellPrepSpecificSurcharge: 1,
  ritualDiffBase: 3,
  ritualTimeBase: 3,
  ritualTimePerStep: 2,
  almaToAtmaRatio: 3,
  dissipationBase: 3,
  armorDivisors: [2, 3, 4, 5, 0] as const,
  maxDiceGrowthStage: 100,
});

export type RitualPrepCapacityMode = 'skill_plus_fluxo' | 'unlimited';

export interface BruxoExperimentalBalanceConfig {
  /** Dificuldade padrão sugerida no Teste Universal quando não informada */
  defaultCastDifficulty: number;
  /** Regra V5 consolidada: DIF base de Magia = 3 + 2P + M */
  spellDiffBase: number;
  spellDiffPerStep: number;
  /** Regra V5 consolidada: Tempo base de Magia = 3 + P (em AP) */
  spellApBase: number;
  /** Regra V5 consolidada: Atma livre base = P */
  spellManaPerStep: number;
  /** Regra V5 consolidada: +1 Atma específico por perícia auxiliar de preparo aplicada (somente magia) */
  spellPrepSpecificSurcharge: number;
  /** Regra V5 consolidada: 1 Alma = 3 Atma recuperados respeitando o teto de cada pool */
  almaToAtmaRatio: number;
  /** Regra V5 consolidada: DIF base de Ritual = 3 + P + faltasFundamentos + M */
  ritualDiffBase: number;
  /** Regra V5 consolidada: Tempo base de Ritual = 3 + 2L (+ unidade declarada) */
  ritualTimeBase: number;
  ritualTimePerStep: number;
  /** "em teste": divisor do custo de Atma em rituais = ceil(P / 2) */
  ritualCostDivisor: number;
  /** "em teste": arredondamento para cima no custo de Atma do ritual */
  ritualRoundCostUp: boolean;
  /** Campo legado mantido em 0 para compatibilidade de tipo */
  ritualManaBase: number;
  /** Campo legado (em V5 não há mais /2 nem teto +3 na condução de ritual) */
  ritualPrepDivisor: number;
  ritualPrepSuggestedCap: number;
  /** "em teste": limite de preparos independentes = Condução + Fluxo */
  ritualPrepCapacityMode: RitualPrepCapacityMode;
  /** "em teste": penalidade por fundamento ausente = 2 + floor((P - 1) / 10) */
  missingFoundationBasePenalty: number;
  missingFoundationStepDivisor: number;
  /** Taxa de conversão automática de frações residuais em rituais (0 = nunca converter automaticamente) */
  ritualFractionalConversionRate: number;
  /** "em teste": piso de DIF da contramagia / dissipação (adota max(piso/própria, 3 + eficiênciaAtual)) */
  dissipationBase: number;
  dissipationFloorDiff: number;
  /** "em teste": DIF padrão do teste de interrupção durante execução (Serenidade + Patrono) */
  interruptionDefaultDiff: number;
  /** "em teste": intervalo padrão de barreira pessoal em AP */
  personalBarrierApInterval: number;
  /** Teto oficial de estágios da tabela Dice Growth */
  maxDiceGrowthStage: number;
}

export const BRUXO_STORAGE_KEYS = {
  configOverrides: 'aurora.bruxo.config.v1',
  spellConfigs: 'aurora.bruxo.spellConfigs.v2',
  rituals: 'aurora.bruxo.rituals.v2',
  genericFavorites: 'aurora.bruxo.genericFavorites.v1',
  genericAnimDisabled: 'aurora.bruxo.genericAnimDisabled.v1',
} as const;

export const DEFAULT_BRUXO_CONFIG: Readonly<BruxoExperimentalBalanceConfig> = Object.freeze({
  defaultCastDifficulty: 10,
  spellDiffBase: 3,
  spellDiffPerStep: 2,
  spellApBase: 3,
  spellManaPerStep: 1,
  spellPrepSpecificSurcharge: 1,
  almaToAtmaRatio: 3,
  ritualDiffBase: 3,
  ritualTimeBase: 3,
  ritualTimePerStep: 2,
  ritualCostDivisor: 2,
  ritualRoundCostUp: true,
  ritualManaBase: 0,
  ritualPrepDivisor: 1,
  ritualPrepSuggestedCap: 999,
  ritualPrepCapacityMode: 'skill_plus_fluxo',
  missingFoundationBasePenalty: 2,
  missingFoundationStepDivisor: 10,
  ritualFractionalConversionRate: 0,
  dissipationBase: 3,
  dissipationFloorDiff: 7,
  interruptionDefaultDiff: 10,
  personalBarrierApInterval: 12,
  maxDiceGrowthStage: 100,
});

function clampInt(val: unknown, fallback: number, min: number, max: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(val)));
}

export function getBruxoConfig(): BruxoExperimentalBalanceConfig {
  if (typeof window === 'undefined') return { ...DEFAULT_BRUXO_CONFIG };
  try {
    const raw = localStorage.getItem(BRUXO_STORAGE_KEYS.configOverrides);
    if (!raw) return { ...DEFAULT_BRUXO_CONFIG };
    const parsed = JSON.parse(raw) as Partial<BruxoExperimentalBalanceConfig>;
    return {
      ...DEFAULT_BRUXO_CONFIG,
      defaultCastDifficulty: clampInt(parsed.defaultCastDifficulty, DEFAULT_BRUXO_CONFIG.defaultCastDifficulty, 1, 50),
      ritualCostDivisor: clampInt(parsed.ritualCostDivisor, DEFAULT_BRUXO_CONFIG.ritualCostDivisor, 1, 10),
      ritualRoundCostUp:
        typeof parsed.ritualRoundCostUp === 'boolean'
          ? parsed.ritualRoundCostUp
          : DEFAULT_BRUXO_CONFIG.ritualRoundCostUp,
      ritualPrepCapacityMode:
        parsed.ritualPrepCapacityMode === 'unlimited' ? 'unlimited' : 'skill_plus_fluxo',
      missingFoundationBasePenalty: clampInt(
        parsed.missingFoundationBasePenalty,
        DEFAULT_BRUXO_CONFIG.missingFoundationBasePenalty,
        0,
        20,
      ),
      missingFoundationStepDivisor: clampInt(
        parsed.missingFoundationStepDivisor,
        DEFAULT_BRUXO_CONFIG.missingFoundationStepDivisor,
        1,
        50,
      ),
      dissipationFloorDiff: clampInt(
        parsed.dissipationFloorDiff,
        DEFAULT_BRUXO_CONFIG.dissipationFloorDiff,
        1,
        50,
      ),
      interruptionDefaultDiff: clampInt(
        parsed.interruptionDefaultDiff,
        DEFAULT_BRUXO_CONFIG.interruptionDefaultDiff,
        1,
        50,
      ),
      personalBarrierApInterval: clampInt(
        parsed.personalBarrierApInterval,
        DEFAULT_BRUXO_CONFIG.personalBarrierApInterval,
        1,
        100,
      ),
      ritualFractionalConversionRate: 0,
      maxDiceGrowthStage: DEFAULT_BRUXO_CONFIG.maxDiceGrowthStage,
    };
  } catch {
    return { ...DEFAULT_BRUXO_CONFIG };
  }
}

export function saveBruxoConfigOverrides(
  partial: Partial<BruxoExperimentalBalanceConfig>,
): BruxoExperimentalBalanceConfig {
  const current = getBruxoConfig();
  const merged: BruxoExperimentalBalanceConfig = {
    ...current,
    ...partial,
    // Leis consolidadas V5 não são sobrescritas por experimentos legados
    spellDiffBase: DEFAULT_BRUXO_CONFIG.spellDiffBase,
    spellDiffPerStep: DEFAULT_BRUXO_CONFIG.spellDiffPerStep,
    spellApBase: DEFAULT_BRUXO_CONFIG.spellApBase,
    spellManaPerStep: DEFAULT_BRUXO_CONFIG.spellManaPerStep,
    spellPrepSpecificSurcharge: DEFAULT_BRUXO_CONFIG.spellPrepSpecificSurcharge,
    almaToAtmaRatio: DEFAULT_BRUXO_CONFIG.almaToAtmaRatio,
    ritualDiffBase: DEFAULT_BRUXO_CONFIG.ritualDiffBase,
    ritualTimeBase: DEFAULT_BRUXO_CONFIG.ritualTimeBase,
    ritualTimePerStep: DEFAULT_BRUXO_CONFIG.ritualTimePerStep,
    ritualManaBase: DEFAULT_BRUXO_CONFIG.ritualManaBase,
    ritualPrepDivisor: DEFAULT_BRUXO_CONFIG.ritualPrepDivisor,
    ritualPrepSuggestedCap: DEFAULT_BRUXO_CONFIG.ritualPrepSuggestedCap,
    dissipationBase: DEFAULT_BRUXO_CONFIG.dissipationBase,
    ritualFractionalConversionRate: 0,
    maxDiceGrowthStage: DEFAULT_BRUXO_CONFIG.maxDiceGrowthStage,
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(BRUXO_STORAGE_KEYS.configOverrides, JSON.stringify(merged));
    } catch {
      // Ignore storage quota / private mode failures
    }
  }
  return merged;
}

export function resetBruxoConfigOverrides(): BruxoExperimentalBalanceConfig {
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(BRUXO_STORAGE_KEYS.configOverrides);
    } catch {
      // Ignore
    }
  }
  return { ...DEFAULT_BRUXO_CONFIG };
}
