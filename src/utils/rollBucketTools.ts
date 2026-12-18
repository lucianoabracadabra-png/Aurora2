import type { RollBucketEntry } from '../types';

export interface RollBucketSheetTag {
  key: string;
  label: string;
  color?: string;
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

