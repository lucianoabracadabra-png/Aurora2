import {
  GLOBAL_ABSOLUTE_LIMITS,
  V2_MARGINAL_COSTS,
  getItemCraftingBudget,
  getMaxDrawbackPAReturn,
  sumMarginalCost,
} from './itemRarities';
import {
  findDiceGrowthLevelIndex,
  stepDiceGrowthFormula,
} from '../data/diceGrowth';

export const DICE_STEPS = ['1d4', '1d6', '1d8', '1d10', '1d12'] as const;

export type WeaponStatsDraft = {
  thrustDmg: string;
  thrustAP: number;
  thrustPre: number;
  swingDmg: string;
  swingAP: number;
  swingPre: number;
  reach: string;
  resistance: number;
  durability: number;
};

export type ArmorStatsDraft = {
  slashing: number;
  bludgeoning: number;
  piercing: number;
  coverage: number;
  resistance: number;
  durability: number;
};

export type PABreakdown = {
  positivePA: number;
  creditPA: number;
  netPA: number;
  overDrawbackLimit: boolean;
  maxAllowedCredit: number;
};

export function parseDamageFormula(formula: string): {
  dieIndex: number;
  growthLevelIndex: number;
  flatBonus: number;
  customDie: string | null;
  dieLabel: string;
} {
  const clean = String(formula || '1d6').replace(/\s+/g, '').toLowerCase();
  const match = clean.match(/^(\d+d\d+)([+-]\d+)?$/);
  if (!match) {
    return { dieIndex: 1, growthLevelIndex: 1, flatBonus: 0, customDie: null, dieLabel: '1d6' };
  }
  const diePart = match[1];
  const flatBonus = match[2] ? parseInt(match[2], 10) || 0 : 0;
  const idx = DICE_STEPS.indexOf(diePart as (typeof DICE_STEPS)[number]);
  const growthLevelIndex = findDiceGrowthLevelIndex(diePart);
  if (idx === -1) {
    return { dieIndex: 1, growthLevelIndex, flatBonus, customDie: diePart, dieLabel: diePart };
  }
  return { dieIndex: idx, growthLevelIndex, flatBonus, customDie: null, dieLabel: diePart };
}

export function formatDamageFormula(
  dieIndex: number,
  flatBonus: number,
  customDie: string | null = null
): string {
  const clampedIdx = Math.max(0, Math.min(DICE_STEPS.length - 1, dieIndex));
  const base = customDie || DICE_STEPS[clampedIdx];
  if (flatBonus > 0) return `${base}+${flatBonus}`;
  if (flatBonus < 0) return `${base}${flatBonus}`;
  return base;
}

export function stepFormulaDie(formula: string, delta: number): string {
  return stepDiceGrowthFormula(formula, delta);
}

export function stepFormulaFlat(formula: string, delta: number): string {
  const parsed = parseDamageFormula(formula);
  const nextFlat = Math.max(-5, Math.min(10, parsed.flatBonus + delta));
  return formatDamageFormula(parsed.dieIndex, nextFlat, parsed.customDie);
}

export function parseReachValue(reach: string): { value: number; unit: string } {
  const clean = String(reach || '1').trim();
  const match = clean.match(/^(\d+)(.*)$/);
  if (!match) return { value: 1, unit: '' };
  return { value: parseInt(match[1], 10) || 0, unit: match[2].trim() };
}

export function stepReachString(reach: string, deltaSteps: number): string {
  const parsed = parseReachValue(reach);
  const stepSize = parsed.unit.toLowerCase() === 'm' ? 5 : 1;
  const minVal = parsed.unit.toLowerCase() === 'm' ? 5 : 0;
  const maxVal = parsed.unit.toLowerCase() === 'm' ? 90 : 8;
  const nextVal = Math.max(minVal, Math.min(maxVal, parsed.value + deltaSteps * stepSize));
  return parsed.unit ? `${nextVal}${parsed.unit}` : String(nextVal);
}

function getReachStepDelta(currentReach: string, baseReach: string): number {
  const cur = parseReachValue(currentReach);
  const base = parseReachValue(baseReach);
  const stepSize = base.unit.toLowerCase() === 'm' ? 5 : 1;
  return Math.round((cur.value - base.value) / stepSize);
}

function splitCostAndCredit(delta: number, posCosts: number[], negCredits: number[]): { pos: number; cred: number } {
  if (delta === 0) return { pos: 0, cred: 0 };
  if (delta > 0) return { pos: sumMarginalCost(delta, posCosts), cred: 0 };
  return { pos: 0, cred: sumMarginalCost(-delta, negCredits) };
}

export function computeWeaponBuildPA(
  current: WeaponStatsDraft,
  base: WeaponStatsDraft,
  targetStarsForLimit: number = 3
): PABreakdown {
  let positivePA = 0;
  let creditPA = 0;

  const addPair = (pair: { pos: number; cred: number }) => {
    positivePA += pair.pos;
    creditPA += pair.cred;
  };

  // Estocada (Thrust)
  const baseThrust = parseDamageFormula(base.thrustDmg);
  const curThrust = parseDamageFormula(current.thrustDmg);
  addPair(splitCostAndCredit(curThrust.growthLevelIndex - baseThrust.growthLevelIndex, V2_MARGINAL_COSTS.arma_acao.dado_mais_1, V2_MARGINAL_COSTS.arma_acao.dado_menos_1_credito));
  addPair(splitCostAndCredit(curThrust.flatBonus - baseThrust.flatBonus, V2_MARGINAL_COSTS.arma_acao.dano_fixo_mais_1, V2_MARGINAL_COSTS.arma_acao.dano_fixo_menos_1_credito));
  // Lower AP is positive improvement!
  addPair(splitCostAndCredit(base.thrustAP - current.thrustAP, V2_MARGINAL_COSTS.arma_acao.ap_menos_1, V2_MARGINAL_COSTS.arma_acao.ap_mais_1_credito));
  addPair(splitCostAndCredit(current.thrustPre - base.thrustPre, V2_MARGINAL_COSTS.arma_acao.precisao_mais_1, V2_MARGINAL_COSTS.arma_acao.precisao_menos_1_credito));

  // Balanço (Swing)
  const baseSwing = parseDamageFormula(base.swingDmg);
  const curSwing = parseDamageFormula(current.swingDmg);
  addPair(splitCostAndCredit(curSwing.growthLevelIndex - baseSwing.growthLevelIndex, V2_MARGINAL_COSTS.arma_acao.dado_mais_1, V2_MARGINAL_COSTS.arma_acao.dado_menos_1_credito));
  addPair(splitCostAndCredit(curSwing.flatBonus - baseSwing.flatBonus, V2_MARGINAL_COSTS.arma_acao.dano_fixo_mais_1, V2_MARGINAL_COSTS.arma_acao.dano_fixo_menos_1_credito));
  addPair(splitCostAndCredit(base.swingAP - current.swingAP, V2_MARGINAL_COSTS.arma_acao.ap_menos_1, V2_MARGINAL_COSTS.arma_acao.ap_mais_1_credito));
  addPair(splitCostAndCredit(current.swingPre - base.swingPre, V2_MARGINAL_COSTS.arma_acao.precisao_mais_1, V2_MARGINAL_COSTS.arma_acao.precisao_menos_1_credito));

  // Alcance
  const reachDelta = getReachStepDelta(current.reach, base.reach);
  addPair(splitCostAndCredit(reachDelta, V2_MARGINAL_COSTS.arma_geral.alcance_mais_1, V2_MARGINAL_COSTS.arma_geral.alcance_menos_1_credito));

  // Resistência (+1 = 1 PA, -1 = -1 PA)
  const resDelta = (current.resistance || 0) - (base.resistance || 0);
  if (resDelta > 0) positivePA += resDelta * V2_MARGINAL_COSTS.arma_geral.resistencia_mais_1;
  else if (resDelta < 0) creditPA += (-resDelta) * V2_MARGINAL_COSTS.arma_geral.resistencia_menos_1_credito;

  // Durabilidade (+2 = 1 PA, -2 = -1 PA)
  const durDelta = (current.durability || 0) - (base.durability || 0);
  if (durDelta > 0) positivePA += Math.ceil(durDelta / 2) * V2_MARGINAL_COSTS.arma_geral.durabilidade_mais_2;
  else if (durDelta < 0) creditPA += Math.floor((-durDelta) / 2) * V2_MARGINAL_COSTS.arma_geral.durabilidade_menos_2_credito;

  const maxAllowedCredit = getMaxDrawbackPAReturn(targetStarsForLimit, positivePA);
  const netPA = positivePA + creditPA;

  return {
    positivePA,
    creditPA,
    netPA,
    overDrawbackLimit: targetStarsForLimit >= 4 && Math.abs(creditPA) > maxAllowedCredit,
    maxAllowedCredit,
  };
}

function computeDivisorCost(curDiv: number, baseDiv: number): { pos: number; cred: number } {
  const c = Math.max(2, Math.min(5, Math.round(curDiv || 5)));
  const b = Math.max(2, Math.min(5, Math.round(baseDiv || 5)));
  if (c === b) return { pos: 0, cred: 0 };

  let pos = 0;
  let cred = 0;
  if (c < b) {
    // Improved protection: 5->4 (+2), 4->3 (+3), 3->2 (+5)
    for (let d = b; d > c; d--) {
      if (d === 5) pos += V2_MARGINAL_COSTS.armadura.protecao_5_para_4;
      else if (d === 4) pos += V2_MARGINAL_COSTS.armadura.protecao_4_para_3;
      else if (d === 3) pos += V2_MARGINAL_COSTS.armadura.protecao_3_para_2;
    }
  } else {
    // Reduced protection: 2->3 (-3), 3->4 (-2), 4->5 (-1)
    for (let d = b; d < c; d++) {
      if (d === 2) cred += V2_MARGINAL_COSTS.armadura.protecao_2_para_3_credito;
      else if (d === 3) cred += V2_MARGINAL_COSTS.armadura.protecao_3_para_4_credito;
      else if (d === 4) cred += V2_MARGINAL_COSTS.armadura.protecao_4_para_5_credito;
    }
  }
  return { pos, cred };
}

export function computeArmorBuildPA(
  current: ArmorStatsDraft,
  base: ArmorStatsDraft,
  targetStarsForLimit: number = 3
): PABreakdown {
  let positivePA = 0;
  let creditPA = 0;

  const s = computeDivisorCost(current.slashing, base.slashing);
  const b = computeDivisorCost(current.bludgeoning, base.bludgeoning);
  const p = computeDivisorCost(current.piercing, base.piercing);
  positivePA += s.pos + b.pos + p.pos;
  creditPA += s.cred + b.cred + p.cred;

  const covDelta = (current.coverage || 0) - (base.coverage || 0);
  const covPair = splitCostAndCredit(
    covDelta,
    V2_MARGINAL_COSTS.armadura.cobertura_mais_1_por_regiao,
    [V2_MARGINAL_COSTS.armadura.cobertura_menos_1_credito]
  );
  positivePA += covPair.pos;
  creditPA += covPair.cred;

  const resDelta = (current.resistance || 0) - (base.resistance || 0);
  if (resDelta > 0) positivePA += resDelta * V2_MARGINAL_COSTS.armadura.resistencia_mais_1;
  else if (resDelta < 0) creditPA += resDelta; // -1 PA por -1 Res

  const durDelta = (current.durability || 0) - (base.durability || 0);
  if (durDelta > 0) positivePA += Math.ceil(durDelta / 2) * V2_MARGINAL_COSTS.armadura.durabilidade_mais_2;
  else if (durDelta < 0) creditPA += -Math.floor((-durDelta) / 2);

  const maxAllowedCredit = getMaxDrawbackPAReturn(targetStarsForLimit, positivePA);
  const netPA = positivePA + creditPA;

  return {
    positivePA,
    creditPA,
    netPA,
    overDrawbackLimit: targetStarsForLimit >= 4 && Math.abs(creditPA) > maxAllowedCredit,
    maxAllowedCredit,
  };
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function randomizeWeaponBuild(
  base: WeaponStatsDraft,
  targetPA: number,
  options: { allowDrawbacks?: boolean; targetStars?: number } = {}
): { stats: WeaponStatsDraft; breakdown: PABreakdown } {
  const targetStars = options.targetStars ?? 3;
  const allowDrawbacks = options.allowDrawbacks ?? false;

  const stats: WeaponStatsDraft = { ...base };
  const baseThrust = parseDamageFormula(base.thrustDmg);
  const baseSwing = parseDamageFormula(base.swingDmg);

  // When targetPA > 0 and allowDrawbacks is true, optionally inject 1 or 2 real drawbacks
  // within the V2 cap so positive budget rises correspondingly (creates flawed high-output gear).
  let creditGoal = 0;
  if (targetPA < 0) {
    creditGoal = targetPA; // negative goal
  } else if (targetPA >= 4 && allowDrawbacks) {
    const budgetCap = Math.floor(getItemCraftingBudget(targetStars).pa * GLOBAL_ABSOLUTE_LIMITS.limite_creditos_defeitos_percentual);
    const maxWanted = Math.min(budgetCap, Math.max(1, Math.floor(targetPA * 0.35)));
    if (maxWanted >= 1 && Math.random() < 0.75) {
      creditGoal = -(1 + Math.floor(Math.random() * maxWanted));
    }
  }

  // Apply drawback steps if creditGoal < 0
  if (creditGoal < 0) {
    let guard = 0;
    while (computeWeaponBuildPA(stats, base, targetStars).creditPA > creditGoal && guard < 30) {
      guard++;
      const curCred = computeWeaponBuildPA(stats, base, targetStars).creditPA;
      const needed = creditGoal - curCred; // negative
      const candidates: Array<{ cost: number; apply: () => void }> = [];

      const tParsed = parseDamageFormula(stats.thrustDmg);
      const sParsed = parseDamageFormula(stats.swingDmg);

      if (stats.thrustAP - base.thrustAP < 2) {
        const nextIdx = stats.thrustAP - base.thrustAP;
        const c = V2_MARGINAL_COSTS.arma_acao.ap_mais_1_credito[nextIdx];
        if (c >= needed) candidates.push({ cost: c, apply: () => { stats.thrustAP += 1; } });
      }
      if (stats.swingAP - base.swingAP < 2) {
        const nextIdx = stats.swingAP - base.swingAP;
        const c = V2_MARGINAL_COSTS.arma_acao.ap_mais_1_credito[nextIdx];
        if (c >= needed) candidates.push({ cost: c, apply: () => { stats.swingAP += 1; } });
      }
      if (base.thrustPre - stats.thrustPre < 2) {
        const nextIdx = base.thrustPre - stats.thrustPre;
        const c = V2_MARGINAL_COSTS.arma_acao.precisao_menos_1_credito[nextIdx];
        if (c >= needed) candidates.push({ cost: c, apply: () => { stats.thrustPre -= 1; } });
      }
      if (base.swingPre - stats.swingPre < 2) {
        const nextIdx = base.swingPre - stats.swingPre;
        const c = V2_MARGINAL_COSTS.arma_acao.precisao_menos_1_credito[nextIdx];
        if (c >= needed) candidates.push({ cost: c, apply: () => { stats.swingPre -= 1; } });
      }
      if (tParsed.dieIndex > 0 && baseThrust.dieIndex - tParsed.dieIndex < 1) {
        candidates.push({
          cost: V2_MARGINAL_COSTS.arma_acao.dado_menos_1_credito[0],
          apply: () => { stats.thrustDmg = stepFormulaDie(stats.thrustDmg, -1); }
        });
      }
      if (sParsed.dieIndex > 0 && baseSwing.dieIndex - sParsed.dieIndex < 1) {
        candidates.push({
          cost: V2_MARGINAL_COSTS.arma_acao.dado_menos_1_credito[0],
          apply: () => { stats.swingDmg = stepFormulaDie(stats.swingDmg, -1); }
        });
      }
      if (base.resistance - stats.resistance < 2 && stats.resistance > 2) {
        candidates.push({ cost: -1, apply: () => { stats.resistance -= 1; } });
      }
      if (base.durability - stats.durability < 4 && stats.durability > 2) {
        candidates.push({ cost: -1, apply: () => { stats.durability -= 2; } });
      }

      if (candidates.length === 0) break;
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      pick.apply();
    }
  }

  // Now upgrade forward until netPA reaches targetPA
  let guard = 0;
  while (guard < 80) {
    guard++;
    const cur = computeWeaponBuildPA(stats, base, targetStars);
    const remaining = targetPA - cur.netPA;
    if (remaining <= 0) break;

    const tParsed = parseDamageFormula(stats.thrustDmg);
    const sParsed = parseDamageFormula(stats.swingDmg);
    const reachDelta = getReachStepDelta(stats.reach, base.reach);
    const resGain = stats.resistance - base.resistance;
    const durGain = stats.durability - base.durability;

    const moves: Array<{ cost: number; weight: number; apply: () => void }> = [];

    // Thrust AP reduction
    const tApRed = base.thrustAP - stats.thrustAP;
    if (tApRed >= 0 && tApRed < 3 && stats.thrustAP > GLOBAL_ABSOLUTE_LIMITS.ap_minimo_absoluto) {
      const c = V2_MARGINAL_COSTS.arma_acao.ap_menos_1[tApRed];
      if (c <= remaining) moves.push({ cost: c, weight: 4, apply: () => { stats.thrustAP -= 1; } });
    }
    // Swing AP reduction
    const sApRed = base.swingAP - stats.swingAP;
    if (sApRed >= 0 && sApRed < 3 && stats.swingAP > GLOBAL_ABSOLUTE_LIMITS.ap_minimo_absoluto) {
      const c = V2_MARGINAL_COSTS.arma_acao.ap_menos_1[sApRed];
      if (c <= remaining) moves.push({ cost: c, weight: 4, apply: () => { stats.swingAP -= 1; } });
    }

    // Precision upgrades
    const tPreGain = stats.thrustPre - base.thrustPre;
    if (tPreGain >= 0 && tPreGain < 3) {
      const c = V2_MARGINAL_COSTS.arma_acao.precisao_mais_1[tPreGain];
      if (c <= remaining) moves.push({ cost: c, weight: 4, apply: () => { stats.thrustPre += 1; } });
    }
    const sPreGain = stats.swingPre - base.swingPre;
    if (sPreGain >= 0 && sPreGain < 3) {
      const c = V2_MARGINAL_COSTS.arma_acao.precisao_mais_1[sPreGain];
      if (c <= remaining) moves.push({ cost: c, weight: 4, apply: () => { stats.swingPre += 1; } });
    }

    // Die upgrades
    const tDieGain = tParsed.dieIndex - baseThrust.dieIndex;
    if (tDieGain >= 0 && tDieGain < 3 && tParsed.dieIndex < DICE_STEPS.length - 1) {
      const c = V2_MARGINAL_COSTS.arma_acao.dado_mais_1[tDieGain];
      if (c <= remaining) moves.push({ cost: c, weight: 4, apply: () => { stats.thrustDmg = stepFormulaDie(stats.thrustDmg, 1); } });
    }
    const sDieGain = sParsed.dieIndex - baseSwing.dieIndex;
    if (sDieGain >= 0 && sDieGain < 3 && sParsed.dieIndex < DICE_STEPS.length - 1) {
      const c = V2_MARGINAL_COSTS.arma_acao.dado_mais_1[sDieGain];
      if (c <= remaining) moves.push({ cost: c, weight: 4, apply: () => { stats.swingDmg = stepFormulaDie(stats.swingDmg, 1); } });
    }

    // Fixed damage upgrades
    const tFlatGain = tParsed.flatBonus - baseThrust.flatBonus;
    if (tFlatGain >= 0 && tFlatGain < 3) {
      const c = V2_MARGINAL_COSTS.arma_acao.dano_fixo_mais_1[tFlatGain];
      if (c <= remaining) moves.push({ cost: c, weight: 3, apply: () => { stats.thrustDmg = stepFormulaFlat(stats.thrustDmg, 1); } });
    }
    const sFlatGain = sParsed.flatBonus - baseSwing.flatBonus;
    if (sFlatGain >= 0 && sFlatGain < 3) {
      const c = V2_MARGINAL_COSTS.arma_acao.dano_fixo_mais_1[sFlatGain];
      if (c <= remaining) moves.push({ cost: c, weight: 3, apply: () => { stats.swingDmg = stepFormulaFlat(stats.swingDmg, 1); } });
    }

    // Reach upgrades
    if (reachDelta >= 0 && reachDelta < 2) {
      const c = V2_MARGINAL_COSTS.arma_geral.alcance_mais_1[reachDelta];
      if (c <= remaining) moves.push({ cost: c, weight: 2, apply: () => { stats.reach = stepReachString(stats.reach, 1); } });
    }

    // Resistance & Durability (prefer bounded weight unless needed to close remainder)
    const maxResCap = targetPA >= 22 ? 6 : 3;
    if (resGain < maxResCap && remaining >= 1) {
      moves.push({ cost: 1, weight: remaining <= 2 ? 3 : 1, apply: () => { stats.resistance += 1; } });
    }
    const maxDurCap = targetPA >= 22 ? 10 : 6;
    if (durGain < maxDurCap && remaining >= 1) {
      moves.push({ cost: 1, weight: remaining <= 2 ? 3 : 1, apply: () => { stats.durability += 2; } });
    }

    // Emergency fallback if all soft caps hit and budget still remaining
    if (moves.length === 0) {
      if (remaining >= 1) {
        stats.resistance += 1;
        continue;
      }
      break;
    }

    // Weighted random pick
    const pool: typeof moves = [];
    shuffleArray(moves).forEach(m => {
      for (let w = 0; w < m.weight; w++) pool.push(m);
    });
    const picked = pool[Math.floor(Math.random() * pool.length)];
    picked.apply();
  }

  return {
    stats,
    breakdown: computeWeaponBuildPA(stats, base, targetStars),
  };
}

export function randomizeArmorBuild(
  base: ArmorStatsDraft,
  targetPA: number,
  options: { allowDrawbacks?: boolean; targetStars?: number } = {}
): { stats: ArmorStatsDraft; breakdown: PABreakdown } {
  const targetStars = options.targetStars ?? 3;
  const allowDrawbacks = options.allowDrawbacks ?? false;

  const stats: ArmorStatsDraft = { ...base };

  let creditGoal = 0;
  if (targetPA < 0) {
    creditGoal = targetPA;
  } else if (targetPA >= 4 && allowDrawbacks) {
    const budgetCap = Math.floor(getItemCraftingBudget(targetStars).pa * GLOBAL_ABSOLUTE_LIMITS.limite_creditos_defeitos_percentual);
    const maxWanted = Math.min(budgetCap, Math.max(1, Math.floor(targetPA * 0.35)));
    if (maxWanted >= 1 && Math.random() < 0.75) {
      creditGoal = -(1 + Math.floor(Math.random() * maxWanted));
    }
  }

  if (creditGoal < 0) {
    let guard = 0;
    while (computeArmorBuildPA(stats, base, targetStars).creditPA > creditGoal && guard < 30) {
      guard++;
      const curCred = computeArmorBuildPA(stats, base, targetStars).creditPA;
      const needed = creditGoal - curCred;
      const candidates: Array<{ cost: number; apply: () => void }> = [];

      (['slashing', 'bludgeoning', 'piercing'] as const).forEach(field => {
        const d = stats[field];
        if (d < 5) {
          const c = d === 2 ? -3 : d === 3 ? -2 : -1;
          if (c >= needed) candidates.push({ cost: c, apply: () => { stats[field] = d + 1; } });
        }
      });
      if (stats.coverage > 0 && base.coverage - stats.coverage < 1) {
        if (-2 >= needed) candidates.push({ cost: -2, apply: () => { stats.coverage -= 1; } });
      }
      if (base.resistance - stats.resistance < 2 && stats.resistance > 2) {
        candidates.push({ cost: -1, apply: () => { stats.resistance -= 1; } });
      }
      if (base.durability - stats.durability < 4 && stats.durability > 2) {
        candidates.push({ cost: -1, apply: () => { stats.durability -= 2; } });
      }

      if (candidates.length === 0) break;
      const picked = candidates[Math.floor(Math.random() * candidates.length)];
      picked.apply();
    }
  }

  let guard = 0;
  while (guard < 80) {
    guard++;
    const cur = computeArmorBuildPA(stats, base, targetStars);
    const remaining = targetPA - cur.netPA;
    if (remaining <= 0) break;

    const moves: Array<{ cost: number; weight: number; apply: () => void }> = [];

    (['slashing', 'bludgeoning', 'piercing'] as const).forEach(field => {
      const d = stats[field];
      if (d > GLOBAL_ABSOLUTE_LIMITS.protecao_melhor_divisor) {
        const c = d === 5 ? 2 : d === 4 ? 3 : 5;
        if (c <= remaining) moves.push({ cost: c, weight: 4, apply: () => { stats[field] = d - 1; } });
      }
    });

    const covGain = stats.coverage - base.coverage;
    if (stats.coverage < GLOBAL_ABSOLUTE_LIMITS.cobertura_maxima && covGain >= 0 && covGain < 2) {
      const c = V2_MARGINAL_COSTS.armadura.cobertura_mais_1_por_regiao[covGain];
      if (c <= remaining) moves.push({ cost: c, weight: 4, apply: () => { stats.coverage += 1; } });
    }

    const resGain = stats.resistance - base.resistance;
    const maxResCap = targetPA >= 22 ? 8 : 4;
    if (resGain < maxResCap && remaining >= 1) {
      moves.push({ cost: 1, weight: remaining <= 2 ? 3 : 1, apply: () => { stats.resistance += 1; } });
    }

    const durGain = stats.durability - base.durability;
    const maxDurCap = targetPA >= 22 ? 12 : 6;
    if (durGain < maxDurCap && remaining >= 1) {
      moves.push({ cost: 1, weight: remaining <= 2 ? 3 : 1, apply: () => { stats.durability += 2; } });
    }

    if (moves.length === 0) {
      if (remaining >= 1) {
        stats.resistance += 1;
        continue;
      }
      break;
    }

    const pool: typeof moves = [];
    shuffleArray(moves).forEach(m => {
      for (let w = 0; w < m.weight; w++) pool.push(m);
    });
    const picked = pool[Math.floor(Math.random() * pool.length)];
    picked.apply();
  }

  return {
    stats,
    breakdown: computeArmorBuildPA(stats, base, targetStars),
  };
}

export const ACCESSORY_UTIL_PROPERTIES = [
  { id: 'util_1', label: 'Utilidade Pontual Menor', pa: 1, text: 'Utilidade pontual leve (1 PA)' },
  { id: 'util_2', label: 'Utilidade Pontual Prática', pa: 2, text: 'Utilidade pontual prática em cena (2 PA)' },
  { id: 'util_4', label: 'Utilidade Pontual Versátil', pa: 4, text: 'Utilidade pontual versátil recorrente (4 PA)' },
  { id: 'prec_cond', label: '+1 Precisão Condicional', pa: 3, text: '+1 Precisão sob gatilho/condição específica (3 PA)' },
  { id: 'prec_all', label: '+1 Precisão (Todos Ataques)', pa: 8, text: '+1 Precisão em todos os ataques (8 PA)' },
  { id: 'no_wear', label: 'Sem Desgaste Convencional', pa: 8, text: 'Imune a desgaste convencional de uso (8 PA)' },
  { id: 'skill_cond', label: '+1 Dado Perícia (Condicional)', pa: 10, text: '+1 dado em perícia específica sob condição (10 PA)' },
  { id: 'skill_perm', label: '+1 Dado Perícia (Permanente)', pa: 18, text: '+1 dado permanente em uma perícia (18 PA)' },
  { id: 'attr_1', label: '+1 Atributo Permanente', pa: 20, text: '+1 em um Atributo físico/mental/social (20 PA)' },
  { id: 'indestruct', label: 'Indestrutibilidade Física', pa: 24, text: 'Indestrutibilidade física absoluta (24 PA)' },
] as const;

export function randomizeAccessoryEffects(targetPA: number): {
  extrasText: string;
  paTotal: number;
} {
  if (targetPA <= 0) {
    if (targetPA === 0) return { extrasText: 'Propriedade comum ou simbólica (0 PA)', paTotal: 0 };
    return {
      extrasText: `Defeito ou restrição de uso compatível (${targetPA} PA)`,
      paTotal: targetPA,
    };
  }

  let remaining = targetPA;
  const chosen: string[] = [];
  let sum = 0;

  // Pick among candidates greedily/randomly while <= remaining
  let guard = 0;
  while (remaining > 0 && guard < 20) {
    guard++;
    const candidates = ACCESSORY_UTIL_PROPERTIES.filter(p => p.pa <= remaining);
    if (candidates.length === 0) break;
    // Prefer larger impactful options when remaining >= 8, otherwise small utilities
    const weighted = candidates.filter(p => (remaining >= 10 ? p.pa >= 3 : p.pa <= 4));
    const pool = weighted.length > 0 ? weighted : candidates;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    chosen.push(picked.text);
    sum += picked.pa;
    remaining -= picked.pa;
  }

  return {
    extrasText: chosen.join(' + ') || `Propriedade utilitária (+${targetPA} PA)`,
    paTotal: sum,
  };
}
