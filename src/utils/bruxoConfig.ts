/**
 * Configuração central do Sistema Bruxo (Aurora2).
 *
 * Separação explícita entre:
 *  - Regras Oficiais (tabelas e estruturas canônicas do sistema)
 *  - Parâmetros Provisórios Configuráveis (ajustáveis em um único ponto)
 */

export interface BruxoProvisionalConfig {
  /** Quantidade de Mana extra necessária para avançar +1 estágio na tabela Dice Growth (PROVISÓRIO: 1) */
  manaPerGrowthStage: number;
  /** Dificuldade padrão sugerida para testes de conjuração quando não informada */
  defaultCastDifficulty: number;
  /** Taxa de conversão automática de frações residuais em rituais (0 = nunca converter automaticamente) */
  ritualFractionalConversionRate: number;
  /** Exibe alerta não-bloqueante ao ultrapassar a Margem Segura (Domínio + Fluxo) */
  enableSafeMarginWarning: boolean;
  /** Teto oficial de estágios da tabela Dice Growth */
  maxDiceGrowthStage: number;
}

export const BRUXO_STORAGE_KEYS = {
  configOverrides: 'aurora.bruxo.config.v1',
  spellConfigs: 'aurora.bruxo.spellConfigs.v1',
  rituals: 'aurora.bruxo.rituals.v1',
  genericFavorites: 'aurora.bruxo.genericFavorites.v1',
  genericAnimDisabled: 'aurora.bruxo.genericAnimDisabled.v1',
} as const;

export const DEFAULT_BRUXO_CONFIG: Readonly<BruxoProvisionalConfig> = Object.freeze({
  manaPerGrowthStage: 1,
  defaultCastDifficulty: 10,
  ritualFractionalConversionRate: 0,
  enableSafeMarginWarning: true,
  maxDiceGrowthStage: 100,
});

export function getBruxoConfig(): BruxoProvisionalConfig {
  if (typeof window === 'undefined') return { ...DEFAULT_BRUXO_CONFIG };
  try {
    const raw = localStorage.getItem(BRUXO_STORAGE_KEYS.configOverrides);
    if (!raw) return { ...DEFAULT_BRUXO_CONFIG };
    const parsed = JSON.parse(raw) as Partial<BruxoProvisionalConfig>;
    return {
      manaPerGrowthStage:
        typeof parsed.manaPerGrowthStage === 'number' &&
        Number.isFinite(parsed.manaPerGrowthStage) &&
        parsed.manaPerGrowthStage >= 1 &&
        parsed.manaPerGrowthStage <= 20
          ? Math.floor(parsed.manaPerGrowthStage)
          : DEFAULT_BRUXO_CONFIG.manaPerGrowthStage,
      defaultCastDifficulty:
        typeof parsed.defaultCastDifficulty === 'number' &&
        Number.isFinite(parsed.defaultCastDifficulty) &&
        parsed.defaultCastDifficulty >= 1 &&
        parsed.defaultCastDifficulty <= 50
          ? Math.floor(parsed.defaultCastDifficulty)
          : DEFAULT_BRUXO_CONFIG.defaultCastDifficulty,
      ritualFractionalConversionRate: DEFAULT_BRUXO_CONFIG.ritualFractionalConversionRate,
      enableSafeMarginWarning:
        typeof parsed.enableSafeMarginWarning === 'boolean'
          ? parsed.enableSafeMarginWarning
          : DEFAULT_BRUXO_CONFIG.enableSafeMarginWarning,
      maxDiceGrowthStage: DEFAULT_BRUXO_CONFIG.maxDiceGrowthStage,
    };
  } catch {
    return { ...DEFAULT_BRUXO_CONFIG };
  }
}

export function saveBruxoConfigOverrides(partial: Partial<BruxoProvisionalConfig>): BruxoProvisionalConfig {
  const merged: BruxoProvisionalConfig = {
    ...getBruxoConfig(),
    ...partial,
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

export function resetBruxoConfigOverrides(): BruxoProvisionalConfig {
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(BRUXO_STORAGE_KEYS.configOverrides);
    } catch {
      // Ignore
    }
  }
  return { ...DEFAULT_BRUXO_CONFIG };
}
