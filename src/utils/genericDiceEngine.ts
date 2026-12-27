/**
 * Engine pura e segura (sem eval) para o Rolador Genérico.
 * Suporta múltiplos tipos de dados simultâneos (d4, d6, d8, d10, d12, d20, d100)
 * e expressões manuais com modificadores inteiros (+/-).
 */

export const GENERIC_DIE_SIDES = [4, 6, 8, 10, 12, 20, 100] as const;
export type GenericDieSides = (typeof GENERIC_DIE_SIDES)[number];
export type GenericDiceCounts = Record<GenericDieSides, number>;

export interface GenericDieTerm {
  sides: number;
  count: number;
}

export interface ParsedGenericExpression {
  ok: true;
  terms: GenericDieTerm[];
  modifier: number;
  counts: GenericDiceCounts;
  hasCustomSides: boolean;
  canonicalFormula: string;
}

export interface GenericExpressionError {
  ok: false;
  error: string;
}

export interface GenericRolledDie {
  val: number;
  sides: number;
  dieType: string;
  isNaturalMin: boolean;
  isNaturalMax: boolean;
}

export interface GenericRollGroup {
  sides: number;
  dieType: string;
  count: number;
  rolls: GenericRolledDie[];
  subtotal: number;
}

export interface GenericFormulaStats {
  totalDice: number;
  min: number;
  mean: number;
  max: number;
}

export interface GenericRollResult {
  ok: true;
  groups: GenericRollGroup[];
  flatFaces: GenericRolledDie[];
  modifier: number;
  diceSubtotal: number;
  grandTotal: number;
  stats: GenericFormulaStats;
  compactFormula: string;
}

export const MAX_DICE_PER_TERM = 50;
export const MAX_TOTAL_GENERIC_DICE = 200;
export const MAX_GENERIC_SIDES = 1000;
export const MAX_GENERIC_MODIFIER = 10000;

export function createEmptyGenericCounts(): GenericDiceCounts {
  return { 4: 0, 6: 0, 8: 0, 10: 0, 12: 0, 20: 0, 100: 0 };
}

export function countsToTerms(counts: GenericDiceCounts): GenericDieTerm[] {
  const terms: GenericDieTerm[] = [];
  for (const sides of GENERIC_DIE_SIDES) {
    const count = Math.max(0, Math.floor(counts[sides] || 0));
    if (count > 0) terms.push({ sides, count });
  }
  return terms;
}

export function formatGenericFormula(terms: GenericDieTerm[], modifier: number): string {
  const parts = terms
    .filter((t) => t.count > 0 && t.sides >= 2)
    .map((t) => `${t.count}d${t.sides}`);
  if (parts.length === 0) {
    return modifier !== 0 ? String(modifier) : '';
  }
  const base = parts.join(' + ');
  if (modifier > 0) return `${base} + ${modifier}`;
  if (modifier < 0) return `${base} - ${Math.abs(modifier)}`;
  return base;
}

export function buildGenericFormulaFromCounts(counts: GenericDiceCounts, modifier: number): string {
  return formatGenericFormula(countsToTerms(counts), modifier);
}

/**
 * Parser seguro baseado em tokenização estrita (sem eval / Function).
 * Aceita apenas termos de dados (`NdM` ou `dM`) e constantes inteiras ligadas por `+` ou `-`.
 */
export function parseGenericExpression(rawInput: string): ParsedGenericExpression | GenericExpressionError {
  const trimmed = String(rawInput ?? '').trim();
  if (!trimmed) {
    return { ok: false, error: 'Informe ao menos um dado (ex: 2d6 + 1d8 + 3).' };
  }

  // Rejeita qualquer caractere fora de dígitos, d/D, +, -, espaços
  if (/[^0-9dD+\-\s]/.test(trimmed)) {
    return {
      ok: false,
      error: 'Expressão inválida: use apenas dados (ex: 2d6), inteiros e operadores + ou -.',
    };
  }

  const compact = trimmed.toLowerCase().replace(/\s+/g, '');
  if (!compact || /[+-]{2,}/.test(compact) || /[+-]$/.test(compact)) {
    return {
      ok: false,
      error: 'Sintaxe incompleta na fórmula de dados. Confira operadores e quantidades.',
    };
  }

  // Divide em tokens com sinal explícito mantendo '+' ou '-'
  const tokens = compact.match(/[+-]?[^+-]+/g);
  if (!tokens || tokens.length === 0) {
    return { ok: false, error: 'Nenhum termo válido encontrado.' };
  }

  const counts = createEmptyGenericCounts();
  const extraBySides = new Map<number, number>();
  const orderedSides: number[] = [];
  let modifier = 0;
  let totalDice = 0;
  let hasCustomSides = false;

  for (const token of tokens) {
    const sign = token.startsWith('-') ? -1 : 1;
    const body = token.startsWith('+') || token.startsWith('-') ? token.slice(1) : token;
    if (!body) {
      return { ok: false, error: 'Operador sem valor na expressão.' };
    }

    if (body.includes('d')) {
      if (sign < 0) {
        return {
          ok: false,
          error: 'Subtrações de dados (ex: -1d6) não são suportadas no rolador genérico; use apenas soma de dados e modificadores +/-.',
        };
      }
      const match = body.match(/^(\d*)d(\d+)$/);
      if (!match) {
        return { ok: false, error: `Termo de dado inválido: "${token}". Use formato NdX (ex: 2d6).` };
      }
      const count = match[1] ? parseInt(match[1], 10) : 1;
      const sides = parseInt(match[2], 10);

      if (!Number.isSafeInteger(count) || count < 0 || count > MAX_DICE_PER_TERM) {
        return {
          ok: false,
          error: `Quantidade inválida em "${token}" (permitido: 0 a ${MAX_DICE_PER_TERM} por tipo).`,
        };
      }
      if (!Number.isSafeInteger(sides) || sides < 2 || sides > MAX_GENERIC_SIDES) {
        return {
          ok: false,
          error: `Número de lados inválido em "${token}" (permitido: d2 a d${MAX_GENERIC_SIDES}).`,
        };
      }

      totalDice += count;
      if (totalDice > MAX_TOTAL_GENERIC_DICE) {
        return {
          ok: false,
          error: `Máximo de ${MAX_TOTAL_GENERIC_DICE} dados por rolagem excedido.`,
        };
      }

      if (count > 0) {
        if ((GENERIC_DIE_SIDES as readonly number[]).includes(sides)) {
          counts[sides as GenericDieSides] = Math.min(
            MAX_DICE_PER_TERM,
            (counts[sides as GenericDieSides] || 0) + count,
          );
        } else {
          hasCustomSides = true;
        }
        if (!extraBySides.has(sides)) orderedSides.push(sides);
        extraBySides.set(sides, (extraBySides.get(sides) || 0) + count);
      }
    } else {
      if (!/^\d+$/.test(body)) {
        return { ok: false, error: `Modificador inválido: "${token}".` };
      }
      const val = parseInt(body, 10);
      if (!Number.isSafeInteger(val) || val > MAX_GENERIC_MODIFIER) {
        return {
          ok: false,
          error: `Modificador fora do limite permitido (±${MAX_GENERIC_MODIFIER}).`,
        };
      }
      modifier += sign * val;
      if (Math.abs(modifier) > MAX_GENERIC_MODIFIER) {
        return {
          ok: false,
          error: `Modificador acumulado excede ±${MAX_GENERIC_MODIFIER}.`,
        };
      }
    }
  }

  const terms: GenericDieTerm[] = [];
  if (!hasCustomSides) {
    for (const s of GENERIC_DIE_SIDES) {
      if (counts[s] > 0) terms.push({ sides: s, count: counts[s] });
    }
  } else {
    for (const s of orderedSides) {
      const c = extraBySides.get(s) || 0;
      if (c > 0) terms.push({ sides: s, count: c });
    }
  }

  if (terms.length === 0) {
    return { ok: false, error: 'Selecione ou informe ao menos 1 dado (ex: 1d20 ou 2d6 + 1d8).' };
  }

  return {
    ok: true,
    terms,
    modifier,
    counts,
    hasCustomSides,
    canonicalFormula: formatGenericFormula(terms, modifier),
  };
}

export function computeGenericStats(terms: GenericDieTerm[], modifier: number): GenericFormulaStats {
  let totalDice = 0;
  let min = modifier;
  let mean = modifier;
  let max = modifier;

  for (const t of terms) {
    if (t.count <= 0 || t.sides < 2) continue;
    totalDice += t.count;
    min += t.count * 1;
    max += t.count * t.sides;
    mean += t.count * ((t.sides + 1) / 2);
  }

  return {
    totalDice,
    min,
    mean: Math.round(mean * 100) / 100,
    max,
  };
}

export function rollGenericExpression(
  terms: GenericDieTerm[],
  modifier: number,
  rng: () => number = Math.random,
): GenericRollResult | GenericExpressionError {
  const validTerms = terms.filter((t) => t.count > 0 && t.sides >= 2);
  if (validTerms.length === 0) {
    return { ok: false, error: 'Adicione ao menos 1 dado antes de rolar.' };
  }

  const totalCount = validTerms.reduce((acc, t) => acc + t.count, 0);
  if (totalCount > MAX_TOTAL_GENERIC_DICE) {
    return { ok: false, error: `Máximo de ${MAX_TOTAL_GENERIC_DICE} dados por rolagem.` };
  }

  const groups: GenericRollGroup[] = [];
  const flatFaces: GenericRolledDie[] = [];
  let diceSubtotal = 0;

  for (const term of validTerms) {
    const rolls: GenericRolledDie[] = [];
    let groupSubtotal = 0;
    for (let i = 0; i < term.count; i++) {
      const rawRand = rng();
      const clampedRand = Number.isFinite(rawRand) ? Math.min(0.999999999999, Math.max(0, rawRand)) : 0;
      const val = Math.floor(clampedRand * term.sides) + 1;
      const die: GenericRolledDie = {
        val,
        sides: term.sides,
        dieType: `d${term.sides}`,
        isNaturalMin: val === 1,
        isNaturalMax: val === term.sides,
      };
      rolls.push(die);
      flatFaces.push(die);
      groupSubtotal += val;
    }
    diceSubtotal += groupSubtotal;
    groups.push({
      sides: term.sides,
      dieType: `d${term.sides}`,
      count: term.count,
      rolls,
      subtotal: groupSubtotal,
    });
  }

  return {
    ok: true,
    groups,
    flatFaces,
    modifier,
    diceSubtotal,
    grandTotal: diceSubtotal + modifier,
    stats: computeGenericStats(validTerms, modifier),
    compactFormula: formatGenericFormula(validTerms, modifier),
  };
}
