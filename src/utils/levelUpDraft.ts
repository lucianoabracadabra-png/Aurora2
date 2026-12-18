import type { CharacterData } from '../types';
import { getSheetLevelUpStatus, type LevelUpCandidate, type SheetLevelUpStatus } from './expCalculations';

export function findLevelUpCandidate(status: SheetLevelUpStatus, selection: LevelUpCandidate): LevelUpCandidate | undefined {
  switch (selection.kind) {
    case 'attribute': return selection.group ? status.attributes[selection.group]?.[selection.key] : undefined;
    case 'skill': return selection.group ? status.skills[selection.group]?.[selection.key] : undefined;
    case 'customSkill': return selection.customCategory ? status.customSkills[selection.customCategory]?.[selection.key] : undefined;
    case 'domain': return status.domains[selection.key];
    case 'personality': return status.personality[selection.key];
    case 'spiritus': return selection.key === 'fluxo' || selection.key === 'patrono' ? status.spiritus[selection.key] : undefined;
  }
}

function applyCandidate(data: CharacterData, candidate: LevelUpCandidate): CharacterData {
  const { kind, group, customCategory, key, nextLevel } = candidate;
  if (kind === 'attribute' && group) return { ...data, attributes: { ...data.attributes, [group]: { ...data.attributes[group], [key]: nextLevel } } };
  if (kind === 'skill' && group) return { ...data, skills: { ...data.skills, [group]: { ...data.skills[group], [key]: nextLevel } } };
  if (kind === 'customSkill' && customCategory) return { ...data, customSkills: { ...data.customSkills, [customCategory]: data.customSkills[customCategory].map(item => item.id === key ? { ...item, value: nextLevel } : item) } };
  if (kind === 'domain') return { ...data, domains: { ...data.domains, [key]: nextLevel } };
  if (kind === 'personality') return { ...data, personality: { ...data.personality, [key]: nextLevel } };
  if (kind === 'spiritus' && (key === 'fluxo' || key === 'patrono')) return { ...data, spiritus: { ...(data.spiritus || { fluxo: 1, patrono: 1, rachadura: Array(10).fill(false) }), [key]: nextLevel } };
  return data;
}

/** Replay the complete selection against current sheet values and cost tables.
 * If any expected level, focus, price or budget changes, nothing is applied. */
export function previewLevelUp(data: CharacterData, selections: readonly LevelUpCandidate[]) {
  const before = getSheetLevelUpStatus(data);
  let projected = data;
  let status = before;
  for (const selection of selections) {
    const current = findLevelUpCandidate(status, selection);
    if (!current || !current.canAfford || current.currentLevel !== selection.currentLevel ||
        current.nextLevel !== selection.nextLevel || current.cost !== selection.cost || current.focus !== selection.focus) {
      return { valid: false, data, before, status: before, cost: 0 };
    }
    projected = applyCandidate(projected, current);
    status = getSheetLevelUpStatus(projected);
    if (status.remainingExp < 0) return { valid: false, data, before, status: before, cost: 0 };
  }
  return { valid: true, data: projected, before, status, cost: status.totalSpent - before.totalSpent };
}

export function summarizeLevelUp(selections: readonly LevelUpCandidate[]) {
  const groups = new Map<string, LevelUpCandidate & { levels: number }>();
  for (const selection of selections) {
    const id = JSON.stringify([selection.kind, selection.group, selection.customCategory, selection.key]);
    const existing = groups.get(id);
    groups.set(id, existing ? { ...existing, nextLevel: selection.nextLevel, cost: existing.cost + selection.cost, levels: existing.levels + 1 } : { ...selection, levels: 1 });
  }
  return [...groups.values()];
}
