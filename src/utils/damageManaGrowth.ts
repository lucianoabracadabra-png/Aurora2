import {
  DICE_GROWTH_LEVELS,
  type DiceGrowthLevel,
  type DiceGrowthOption,
} from '../data/diceGrowth';
import { getBruxoConfig } from './bruxoConfig';

export interface ParsedBaseDamageFormula {
  ok: true;
  normalizedFormula: string;
  dice: string;
  count: number;
  sides: number;
  flatBonus: number;
  flatSuffix: string;
}

export interface DamageFormulaParseError {
  ok: false;
  error: string;
}

export interface ExactGrowthMatch {
  exact: true;
  levelIndex: number;
  level: number;
  levelEntry: DiceGrowthLevel;
  matchedOption: DiceGrowthOption;
}

export interface NonExactGrowthMatch {
  exact: false;
  suggestedLevelIndex: number;
  suggestedLevel: number;
  suggestedEntry: DiceGrowthLevel;
  computedMax: number;
}

export interface DamageStageStats {
  formula: string;
  dice: string;
  flatBonus: number;
  stage: number;
  min: number;
  mean: number;
  max: number;
  probabilityOfMax: number;
  variability: string;
}

export interface DamageGrowthPreview {
  ok: true;
  parsedBase: ParsedBaseDamageFormula;
  hasExactBaseMatch: boolean;
  needsBaseStageConfirmation: boolean;
  suggestedBaseStage: number;
  baseStage: number;
  extraMana: number;
  manaPerGrowthStage: number;
  manaStages: number;
  otherStageAdjustments: number;
  rawFinalStage: number;
  finalStage: number;
  exceedsMaxStage: boolean;
  belowMinStage: boolean;
  maxExtraManaAllowed: number;
  options: readonly DiceGrowthOption[];
  selectedOption: DiceGrowthOption;
  isRestoredToOriginal: boolean;
  baseStats: DamageStageStats;
  empoweredStats: DamageStageStats;
  deltaMax: number;
  deltaMean: number;
}

export function normalizeBaseDamageFormula(
  rawFormula: string,
): ParsedBaseDamageFormula | DamageFormulaParseError {
  const clean = String(rawFormula || '').toLowerCase().replace(/\s+/g, '');
  const match = clean.match(/^(\d*)d(\d+)([+-]\d+)?$/);
  if (!match) {
    return {
      ok: false,
      error: `Fórmula de dano base inválida: "${rawFormula}". Use formato NdX ou NdX+B (ex: 1d8+3).`,
    };
  }
  const count = match[1] ? parseInt(match[1], 10) : 1;
  const sides = parseInt(match[2], 10);
  const flatBonus = match[3] ? parseInt(match[3], 10) : 0;

  if (!Number.isSafeInteger(count) || count < 1 || count > 200 || !Number.isSafeInteger(sides) || sides < 2 || sides > 1000) {
    return {
      ok: false,
      error: `Dados fora do limite válido na fórmula "${rawFormula}".`,
    };
  }
  if (!Number.isSafeInteger(flatBonus) || Math.abs(flatBonus) > 10000) {
    return {
      ok: false,
      error: `Bônus fixo inválido na fórmula "${rawFormula}".`,
    };
  }

  const dice = `${count}d${sides}`;
  const flatSuffix = flatBonus > 0 ? `+${flatBonus}` : flatBonus < 0 ? `${flatBonus}` : '';
  return {
    ok: true,
    normalizedFormula: `${dice}${flatSuffix}`,
    dice,
    count,
    sides,
    flatBonus,
    flatSuffix,
  };
}

export function findGrowthStageForDice(
  dice: string,
  count: number,
  sides: number,
): ExactGrowthMatch | NonExactGrowthMatch {
  const norm = dice.toLowerCase();
  for (let i = 0; i < DICE_GROWTH_LEVELS.length; i++) {
    const entry = DICE_GROWTH_LEVELS[i];
    const opt = entry.options.find((o) => o.dice.toLowerCase() === norm);
    if (opt) {
      return {
        exact: true,
        levelIndex: i,
        level: entry.level,
        levelEntry: entry,
        matchedOption: opt,
      };
    }
  }

  const computedMax = count * sides;
  let bestIdx = 0;
  let bestDiff = Infinity;
  for (let i = 0; i < DICE_GROWTH_LEVELS.length; i++) {
    const diff = Math.abs(DICE_GROWTH_LEVELS[i].max - computedMax);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i;
    }
  }
  return {
    exact: false,
    suggestedLevelIndex: bestIdx,
    suggestedLevel: DICE_GROWTH_LEVELS[bestIdx].level,
    suggestedEntry: DICE_GROWTH_LEVELS[bestIdx],
    computedMax,
  };
}

function describeVariability(count: number, sides: number): string {
  if (count === 1) return `Uniforme (1 dado de ${sides} faces)`;
  if (count <= 3) return `Moderada (${count} dados · tendência central leve)`;
  return `Estável (${count} dados · curva concentrada na média)`;
}

export function computeDamageManaGrowthPreview(params: {
  baseFormula: string;
  extraMana: number;
  otherStageAdjustments?: number;
  selectedOptionDice?: string;
  confirmedBaseStage?: number | null;
  manaPerGrowthStage?: number;
}): DamageGrowthPreview | DamageFormulaParseError {
  const parsed = normalizeBaseDamageFormula(params.baseFormula);
  if (!parsed.ok) return parsed as DamageFormulaParseError;
  const baseParsed = parsed as ParsedBaseDamageFormula;

  const cfg = getBruxoConfig();
  const manaPerGrowthStage =
    typeof params.manaPerGrowthStage === 'number' && params.manaPerGrowthStage >= 1
      ? Math.floor(params.manaPerGrowthStage)
      : cfg.manaPerGrowthStage;
  const extraMana = Math.max(0, Math.floor(params.extraMana || 0));
  const otherStageAdjustments = Math.trunc(params.otherStageAdjustments || 0);

  const match = findGrowthStageForDice(baseParsed.dice, baseParsed.count, baseParsed.sides);
  const hasExactBaseMatch = match.exact;
  const suggestedBaseStage = 'suggestedLevel' in match ? match.suggestedLevel : match.level;

  let baseStage = suggestedBaseStage;
  let needsBaseStageConfirmation = false;

  if (!match.exact) {
    if (
      typeof params.confirmedBaseStage === 'number' &&
      Number.isInteger(params.confirmedBaseStage) &&
      params.confirmedBaseStage >= 1 &&
      params.confirmedBaseStage <= DICE_GROWTH_LEVELS.length
    ) {
      baseStage = params.confirmedBaseStage;
    } else {
      needsBaseStageConfirmation = true;
    }
  }

  const manaStages = extraMana * manaPerGrowthStage;
  const rawFinalStage = baseStage + manaStages + otherStageAdjustments;
  const maxStage = DICE_GROWTH_LEVELS.length;
  const exceedsMaxStage = rawFinalStage > maxStage;
  const belowMinStage = rawFinalStage < 1;
  const finalStage = Math.max(1, Math.min(maxStage, rawFinalStage));

  const remainingStagesToCap = Math.max(0, maxStage - (baseStage + otherStageAdjustments));
  const maxExtraManaAllowed = Math.floor(remainingStagesToCap / manaPerGrowthStage);

  const baseOption: DiceGrowthOption =
    'matchedOption' in match
      ? match.matchedOption
      : {
          dice: baseParsed.dice,
          count: baseParsed.count,
          sides: baseParsed.sides,
          mean: Math.round(baseParsed.count * ((baseParsed.sides + 1) / 2) * 100) / 100,
          probabilityOfMax: Math.pow(1 / baseParsed.sides, baseParsed.count),
        };

  const finalLevelEntry = DICE_GROWTH_LEVELS[finalStage - 1];
  const isRestoredToOriginal = extraMana === 0 && otherStageAdjustments === 0;

  let selectedOption: DiceGrowthOption = finalLevelEntry.options[0];
  if (isRestoredToOriginal) {
    selectedOption = 'matchedOption' in match ? match.matchedOption : baseOption;
  } else if (params.selectedOptionDice) {
    const found = finalLevelEntry.options.find(
      (o) => o.dice.toLowerCase() === params.selectedOptionDice!.toLowerCase(),
    );
    if (found) selectedOption = found;
  }

  const finalFormula = isRestoredToOriginal
    ? baseParsed.normalizedFormula
    : `${selectedOption.dice}${baseParsed.flatSuffix}`;

  const baseMin = baseOption.count + baseParsed.flatBonus;
  const baseMax = baseOption.count * baseOption.sides + baseParsed.flatBonus;
  const baseMean = Math.round((baseOption.mean + baseParsed.flatBonus) * 100) / 100;

  const empMin = selectedOption.count + baseParsed.flatBonus;
  const empMax = selectedOption.count * selectedOption.sides + baseParsed.flatBonus;
  const empMean = Math.round((selectedOption.mean + baseParsed.flatBonus) * 100) / 100;

  return {
    ok: true,
    parsedBase: baseParsed,
    hasExactBaseMatch,
    needsBaseStageConfirmation,
    suggestedBaseStage,
    baseStage,
    extraMana,
    manaPerGrowthStage,
    manaStages,
    otherStageAdjustments,
    rawFinalStage,
    finalStage,
    exceedsMaxStage,
    belowMinStage,
    maxExtraManaAllowed,
    options: isRestoredToOriginal && !match.exact ? [baseOption] : finalLevelEntry.options,
    selectedOption,
    isRestoredToOriginal,
    baseStats: {
      formula: baseParsed.normalizedFormula,
      dice: baseOption.dice,
      flatBonus: baseParsed.flatBonus,
      stage: baseStage,
      min: baseMin,
      mean: baseMean,
      max: baseMax,
      probabilityOfMax: baseOption.probabilityOfMax,
      variability: describeVariability(baseOption.count, baseOption.sides),
    },
    empoweredStats: {
      formula: finalFormula,
      dice: selectedOption.dice,
      flatBonus: baseParsed.flatBonus,
      stage: finalStage,
      min: empMin,
      mean: empMean,
      max: empMax,
      probabilityOfMax: selectedOption.probabilityOfMax,
      variability: describeVariability(selectedOption.count, selectedOption.sides),
    },
    deltaMax: empMax - baseMax,
    deltaMean: Math.round((empMean - baseMean) * 100) / 100,
  };
}

export function validateDamageGrowthCharge(params: {
  preview: DamageGrowthPreview;
  poolBalance: number;
  prepaidAlreadyDeducted?: boolean;
  canEditCharacter?: boolean;
}): { ok: true } | { ok: false; error: string } {
  const { preview, poolBalance, prepaidAlreadyDeducted = false, canEditCharacter = true } = params;

  if (preview.exceedsMaxStage) {
    return {
      ok: false,
      error: `O investimento ultrapassa o teto oficial da tabela Dice Growth (estágio ${DICE_GROWTH_LEVELS.length}). Reduza a Mana extra para no máximo ${preview.maxExtraManaAllowed}.`,
    };
  }

  if (preview.extraMana > 0) {
    if (preview.needsBaseStageConfirmation) {
      return {
        ok: false,
        error: `A fórmula "${preview.parsedBase.dice}" não possui equivalência exata na tabela Dice Growth. Confirme o estágio-base antes de descontar Mana.`,
      };
    }

    if (!prepaidAlreadyDeducted) {
      if (!canEditCharacter) {
        return {
          ok: false,
          error: 'Sem permissão para alterar a ficha ativa ao descontar Mana.',
        };
      }
      if (preview.extraMana > poolBalance) {
        return {
          ok: false,
          error: `Saldo insuficiente na reserva selecionada: disponível ${poolBalance}, necessário ${preview.extraMana}.`,
        };
      }
    }
  }

  return { ok: true };
}
