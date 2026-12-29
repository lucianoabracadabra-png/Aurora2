export interface DiceFormulaResult {
  ok: true;
  count: number;
  sides: number;
  modifier: number;
  rolls: number[];
  total: number;
  compactFormula: string;
  spacedModifierStr: string;
}

export interface DiceFormulaError {
  ok: false;
  error: string;
}

export function parseDiceFormula(formulaRaw:string): {ok:true;count:number;sides:number;modifier:number}|DiceFormulaError {
  const normFormula = String(formulaRaw || '').toLowerCase().replace(/\s+/g, '');
  const match = normFormula.match(/^(\d*)d(\d+)([+-]\d+)?$/);

  if (!match) {
    return {
      ok: false,
      error: `Formato de dado inválido: "${formulaRaw}". Use ex: 1d20, 2d10+4, 3d6-1.`,
    };
  }

  const count = parseInt(match[1] || '1', 10);
  const sides = parseInt(match[2], 10);
  const modifier = match[3] ? parseInt(match[3], 10) : 0;

  if (!Number.isSafeInteger(modifier) || count < 1 || count > 50 || sides < 2 || sides > 1000) {
    return {
      ok: false,
      error: 'Quantidade ou lados dos dados fora do limite permitido (1-50 dados, 2-1000 lados).',
    };
  }

  return {ok:true,count,sides,modifier};
}

export function rollDiceFormula(formulaRaw:string,rng:()=>number=Math.random):DiceFormulaResult|DiceFormulaError{
  const parsed=parseDiceFormula(formulaRaw);if(parsed.ok===false)return parsed;
  const {count,sides,modifier}=parsed;
  const rolls: number[] = [];
  let sum = 0;
  for (let i = 0; i < count; i++) {
    const val = Math.floor(rng() * sides) + 1;
    rolls.push(val);
    sum += val;
  }

  const total = sum + modifier;
  const spacedModifierStr =
    modifier !== 0 ? (modifier > 0 ? ` + ${modifier}` : ` - ${Math.abs(modifier)}`) : '';
  const compactFormula = `${count}d${sides}${
    modifier !== 0 ? (modifier > 0 ? `+${modifier}` : `${modifier}`) : ''
  }`;

  return {
    ok: true,
    count,
    sides,
    modifier,
    rolls,
    total,
    compactFormula,
    spacedModifierStr,
  };
}

export {
  classifyCombatHitTier,
  computeHitDifficulty,
  computeInitiativeOffsets,
  computeSizeDiffAdjustment,
} from './bruxoCombatEngine';

export interface InitiativeRollResult {
  velocidade: number;
  baseInit: number;
  advantageDice: number;
  initialCount: number;
  baseDice: { val: number; discarded: boolean }[];
  explosionRolls: number[];
  hits: number;
  baseOnes: number;
  netSuccesses: number;
  totalInitiative: number;
}

export function rollInitiativeCheck({
  agility,
  expression,
  reasoning,
  alertness,
  rawAdvantage = 0,
  rng = Math.random,
}: {
  agility: number;
  expression: number;
  reasoning: number;
  alertness: number;
  rawAdvantage?: number;
  rng?: () => number;
}): InitiativeRollResult {
  const velocidade = agility + expression + reasoning;
  // V5 Consolidada: Velocidade integral como base da Iniciativa (sem ÷3)
  const baseInit = velocidade;

  const effAdv = alertness === 0 && rawAdvantage === 0 ? -1 : rawAdvantage;
  const basePool = Math.max(1, Math.min(7, alertness));
  const initialCount = basePool + Math.abs(effAdv);

  const baseDice: { val: number; discarded: boolean }[] = [];
  for (let i = 0; i < initialCount; i++) {
    baseDice.push({ val: Math.floor(rng() * 10) + 1, discarded: false });
  }

  if (effAdv > 0) {
    const indexed = baseDice.map((d, i) => ({ val: d.val, i })).sort((a, b) => a.val - b.val);
    for (let k = 0; k < Math.min(effAdv, baseDice.length - 1); k++) {
      baseDice[indexed[k].i].discarded = true;
    }
  } else if (effAdv < 0) {
    const indexed = baseDice.map((d, i) => ({ val: d.val, i })).sort((a, b) => b.val - a.val);
    for (let k = 0; k < Math.min(Math.abs(effAdv), baseDice.length - 1); k++) {
      baseDice[indexed[k].i].discarded = true;
    }
  }

  const explosionRolls: number[] = [];
  const queue: number[] = [];
  let hits = 0;
  let baseOnes = 0;

  baseDice.forEach((d) => {
    if (d.discarded) return;
    if (d.val >= 7) hits += 1;
    if (d.val === 1) baseOnes += 1;
    if (d.val === 10) queue.push(1);
  });

  let safety = 0;
  while (queue.length > 0 && safety < 50) {
    queue.shift();
    safety++;
    const v = Math.floor(rng() * 10) + 1;
    explosionRolls.push(v);
    if (v >= 7) hits += 1;
    if (v === 10) queue.push(1);
  }

  const netSuccesses = Math.max(0, hits - baseOnes);
  const totalInitiative = baseInit + 2 * netSuccesses;

  return {
    velocidade,
    baseInit,
    advantageDice: effAdv,
    initialCount,
    baseDice,
    explosionRolls,
    hits,
    baseOnes,
    netSuccesses,
    totalInitiative,
  };
}

export interface UniversalBaseDie {
  raw: number;
  adjusted: number;
  discarded: boolean;
  isHit: boolean;
  isBaseOne: boolean;
}

export interface UniversalExplosionDie {
  raw: number;
  adjusted: number;
  isHit: boolean;
}

export interface UniversalSkillCheckResult {
  advantageDice: number;
  isZeroSkillPenalty: boolean;
  totalInitialDice: number;
  baseDice: UniversalBaseDie[];
  explosionDice: UniversalExplosionDie[];
  grossHits: number;
  baseOnes: number;
  netSuccesses: number;
  outcomeLabel: string;
  precisionBonus: number;
  totalPrecision: number;
  openedGuard: boolean | null;
}

export function computeAccuracyBonus(netSuccesses: number): number {
  const positiveHits = Math.max(0, netSuccesses);
  if (positiveHits <= 3) return 0;
  if (positiveHits === 4) return 1;
  if (positiveHits === 5) return 2;
  return 3;
}

export function rollUniversalSkillCheck({
  skillValue,
  attributeValue,
  difficulty = 10,
  rawAdvantage = 0,
  basePrecision = 0,
  targetCoverage = null,
  rng = Math.random,
}: {
  skillValue: number;
  attributeValue: number;
  difficulty?: number;
  rawAdvantage?: number;
  basePrecision?: number;
  targetCoverage?: number | null;
  rng?: () => number;
}): UniversalSkillCheckResult {
  const isZeroSkillPenalty = skillValue === 0 && rawAdvantage === 0;
  const effAdvantage = isZeroSkillPenalty ? -1 : rawAdvantage;

  const basePool = Math.max(1, Math.min(7, skillValue));
  const extraRollCount = Math.abs(effAdvantage);
  const totalInitialDice = Math.min(20, basePool + extraRollCount);

  const baseDice: UniversalBaseDie[] = [];
  for (let i = 0; i < totalInitialDice; i++) {
    const raw = Math.floor(rng() * 10) + 1;
    baseDice.push({
      raw,
      adjusted: raw + attributeValue,
      discarded: false,
      isHit: false,
      isBaseOne: false,
    });
  }

  if (effAdvantage > 0) {
    const sortedIdx = baseDice.map((d, i) => ({ val: d.raw, i })).sort((a, b) => a.val - b.val);
    for (let k = 0; k < Math.min(effAdvantage, baseDice.length - 1); k++) {
      baseDice[sortedIdx[k].i].discarded = true;
    }
  } else if (effAdvantage < 0) {
    const sortedIdx = baseDice.map((d, i) => ({ val: d.raw, i })).sort((a, b) => b.val - a.val);
    for (let k = 0; k < Math.min(Math.abs(effAdvantage), baseDice.length - 1); k++) {
      baseDice[sortedIdx[k].i].discarded = true;
    }
  }

  let grossHits = 0;
  let baseOnes = 0;
  const explosionQueue: number[] = [];

  baseDice.forEach((d) => {
    if (d.discarded) return;
    if (d.adjusted >= difficulty) {
      d.isHit = true;
      grossHits += 1;
    }
    if (d.raw === 1) {
      d.isBaseOne = true;
      baseOnes += 1;
    }
    if (d.raw === 10) {
      explosionQueue.push(1);
    }
  });

  const explosionDice: UniversalExplosionDie[] = [];
  let safetyCount = 0;
  while (explosionQueue.length > 0 && safetyCount < 50) {
    explosionQueue.shift();
    safetyCount++;
    const raw = Math.floor(rng() * 10) + 1;
    const adjusted = raw + attributeValue;
    const isHit = adjusted >= difficulty;
    if (isHit) grossHits += 1;
    explosionDice.push({ raw, adjusted, isHit });
    if (raw === 10) {
      explosionQueue.push(1);
    }
  }

  const netSuccesses = grossHits - baseOnes;
  const precisionBonus = computeAccuracyBonus(netSuccesses);
  const totalPrecision = basePrecision + precisionBonus;
  const openedGuard =
    targetCoverage !== null && netSuccesses > 0
      ? totalPrecision >= targetCoverage
      : targetCoverage !== null
        ? false
        : null;

  let outcomeLabel = `${netSuccesses} sucesso(s)`;
  if (netSuccesses === 0) outcomeLabel = 'Falha normal (0)';
  else if (netSuccesses === -1) outcomeLabel = 'Erro crítico (-1)';
  else if (netSuccesses <= -2) outcomeLabel = `Falha agravada (${netSuccesses})`;

  return {
    advantageDice: effAdvantage,
    isZeroSkillPenalty,
    totalInitialDice,
    baseDice,
    explosionDice,
    grossHits,
    baseOnes,
    netSuccesses,
    outcomeLabel,
    precisionBonus,
    totalPrecision,
    openedGuard,
  };
}
