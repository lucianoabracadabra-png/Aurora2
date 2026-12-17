import type { ModifierCondition, RollBucketEntry } from '../types';
import { countSkillSuccesses, rollAttributeDice, rollSkillDice } from './diceRollOperations';

export interface RollBucketSheetTag {
  key: string;
  label: string;
  color?: string;
}

export type GenericRollResult = Omit<RollBucketEntry,
  'id' | 'createdAt' | 'rollerName' | 'rollerUsername' | 'rollerColor' | 'isGm'>;

export type GenericRollInput =
  | { kind: 'skill'; count: number; modifier: number; difficulty: number; condition: ModifierCondition }
  | { kind: 'attribute'; sides: number; target?: number; condition: ModifierCondition };

export const ATTRIBUTE_DICE = [4, 6, 8, 10, 12, 20] as const;

export function makeGenericRoll(input: GenericRollInput, rng: () => number = Math.random): GenericRollResult | null {
  if (input.kind === 'skill') {
    if (!Number.isInteger(input.count) || input.count < 1 || input.count > 100 ||
        !Number.isInteger(input.modifier) || Math.abs(input.modifier) > 100 ||
        !Number.isInteger(input.difficulty) || input.difficulty < 2 || input.difficulty > 30) return null;
    const rolled = rollSkillDice(input.count, input.condition, rng);
    const { netSuccesses } = countSkillSuccesses(rolled, input.modifier, input.difficulty);
    return {
      rollKind: 'skill',
      testTitle: 'Perícia livre',
      formula: `${input.count + (input.condition === 'normal' ? 0 : 1)}d10`,
      condition: input.condition,
      modifier: input.modifier,
      diceFaces: rolled.map(({ val, isDiscarded, isExplosion }) => ({ val, isDiscarded, isExplosion })),
      netSuccesses,
      targetValue: input.difficulty,
      outcomeLabel: netSuccesses > 0 ? `${netSuccesses} Sucesso(s)`
        : netSuccesses === 0 ? 'Falha (0)'
        : netSuccesses === -1 ? 'Erro Crítico (-1)' : `Falha Agravada (${netSuccesses})`,
      outcomeTone: netSuccesses > 0 ? 'emerald' : netSuccesses === 0 ? 'slate' : 'rose',
      details: `Dif ${input.difficulty}`,
    };
  }
  if (!ATTRIBUTE_DICE.some(sides => sides === input.sides) ||
      (input.target !== undefined && (!Number.isInteger(input.target) || input.target < 0 || input.target > 100))) return null;
  const { kept, rolls } = rollAttributeDice(input.sides, input.condition, rng);
  const success = input.target === undefined ? undefined : kept <= input.target;
  return {
    rollKind: 'attribute',
    testTitle: 'Atributo livre',
    formula: `${input.condition === 'normal' ? 1 : 2}d${input.sides}`,
    condition: input.condition,
    diceFaces: rolls,
    totalValue: input.target === undefined ? kept : kept + input.target,
    targetValue: input.target,
    outcomeLabel: success === undefined ? `Resultado ${kept}`
      : success ? `Sucesso (${kept} ≤ ${input.target})` : `Falha (${kept} > ${input.target})`,
    outcomeTone: success === undefined ? 'amber' : success ? 'emerald' : 'rose',
    details: input.target === undefined ? undefined : `Soma ${kept + input.target}`,
  };
}

const normalizeKey = (value?: string | null) => (value || '').trim().toLowerCase();
const normalizeName = (value?: string | null) => normalizeKey(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const GM_KEY = '__gm__';
const UNKNOWN_KEY = '__unknown__';

export function buildRollHistory(
  entries: RollBucketEntry[],
  roster: RollBucketSheetTag[],
  visibleSheetKeys: string[] | null,
) {
  const sheets = new Map<string, RollBucketSheetTag>();
  for (const sheet of roster) {
    const key = normalizeKey(sheet.key);
    if (key && !sheets.has(key)) sheets.set(key, { ...sheet, key });
  }
  const nameKeys = new Map<string, Set<string>>();
  for (const sheet of sheets.values()) {
    const name = normalizeName(sheet.label);
    if (!name) continue;
    if (!nameKeys.has(name)) nameKeys.set(name, new Set());
    nameKeys.get(name)!.add(sheet.key);
  }

  const resolved = entries.map(entry => {
    let key: string;
    if (entry.isGm || normalizeKey(entry.rollerUsername) === GM_KEY) key = GM_KEY;
    else if (normalizeKey(entry.rollerUsername)) key = normalizeKey(entry.rollerUsername);
    else {
      const name = normalizeName(entry.rollerName);
      const matches = nameKeys.get(name);
      // Older entries may not have a username. Never guess when display names collide.
      key = matches?.size === 1 ? [...matches][0] : name ? `legacy:${name}` : UNKNOWN_KEY;
    }
    if (!sheets.has(key)) {
      sheets.set(key, {
        key,
        label: key === GM_KEY ? 'Mestre' : entry.rollerName?.trim() || entry.rollerUsername || 'Sem identificação',
        color: entry.rollerColor,
      });
    }
    return { entry, key };
  });

  const allowed = visibleSheetKeys === null ? null : new Set(visibleSheetKeys.map(normalizeKey));
  const isAllowed = (key: string) => allowed === null || allowed.has(key);
  return {
    sheets: [...sheets.values()],
    allowedSheets: [...sheets.values()].filter(sheet => isAllowed(sheet.key)),
    allowedEntries: resolved.filter(row => isAllowed(row.key)),
  };
}

export function toggleSharedRollVisibility(
  current: string[] | null,
  sheets: RollBucketSheetTag[],
  key: string,
): string[] | null {
  const existing = new Set(current === null ? sheets.map(sheet => normalizeKey(sheet.key)) : current.map(normalizeKey));
  const normalized = normalizeKey(key);
  if (existing.has(normalized)) existing.delete(normalized);
  else existing.add(normalized);
  // An explicit empty selection must stay empty. Preserve configured identities not yet loaded.
  if (sheets.length > 0 && sheets.every(sheet => existing.has(normalizeKey(sheet.key)))) return null;
  return [...existing];
}

export function shortRollerName(name: string, isGm?: boolean): string {
  if (isGm) return 'Mestre';
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return parts[0] || 'Sem nome';
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}
