import type { DetailedTreeExpBreakdown, SheetLevelUpStatus, LevelUpCandidate } from './expCalculations';

export type ExpPointCategory = 'attributes' | 'skills' | 'fixed';

export function normalizeExpSearch(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

/** Join the existing audit and level-up models by their stable IDs, not by display names. */
export function getExpPointGroups(
  breakdown: DetailedTreeExpBreakdown,
  status: SheetLevelUpStatus,
) {
  const candidates = new Map<string, LevelUpCandidate>();
  const add = (prefix: string, entries: Record<string, LevelUpCandidate>) => {
    Object.entries(entries).forEach(([key, candidate]) => candidates.set(prefix + key, candidate));
  };
  const axes = [
    ['physical', 'phys', 'treinamentos'],
    ['mental', 'ment', 'ciencias'],
    ['social', 'soc', 'artes'],
  ] as const;
  for (const [axis, prefix, custom] of axes) {
    add(prefix + '_attr_', status.attributes[axis]);
    add(prefix + '_skill_', status.skills[axis]);
    add(prefix + '_custom_', status.customSkills[custom]);
  }
  add('domain_', status.domains);
  add('personality_', status.personality);
  add('spiritus_', status.spiritus);

  return breakdown.sectionsByCategory.flatMap(section =>
    section.subgroups.map(group => ({
      id: group.id,
      category: section.category as ExpPointCategory,
      title: section.category === 'fixed'
        ? group.title.replace(' (Fluxo & Patrono)', '')
        : section.title + ' · ' + (group.axisName || group.title),
      focus: group.focus,
      totalExp: group.totalExp,
      items: group.items.map(item => ({ ...item, candidate: candidates.get(item.id) })),
    })),
  );
}
