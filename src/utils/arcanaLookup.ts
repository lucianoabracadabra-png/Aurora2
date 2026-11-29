export type ArcanaStatGroup = 'physical' | 'mental' | 'social';

export interface ArcanaStatMapping {
  group: ArcanaStatGroup;
  key: string;
  label: string;
}

export function normalizeArcanaKey(raw?: string): string {
  return String(raw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export const ARCANA_ATTRIBUTE_LOOKUP: Record<string, ArcanaStatMapping> = {
  forca: { group: 'physical', key: 'strength', label: 'Força' },
  strength: { group: 'physical', key: 'strength', label: 'Força' },
  destreza: { group: 'physical', key: 'dexterity', label: 'Destreza' },
  dexterity: { group: 'physical', key: 'dexterity', label: 'Destreza' },
  agilidade: { group: 'physical', key: 'agility', label: 'Agilidade' },
  agility: { group: 'physical', key: 'agility', label: 'Agilidade' },
  constituicao: { group: 'physical', key: 'constitution', label: 'Constituição' },
  constitution: { group: 'physical', key: 'constitution', label: 'Constituição' },
  inteligencia: { group: 'mental', key: 'intelligence', label: 'Inteligência' },
  intelligence: { group: 'mental', key: 'intelligence', label: 'Inteligência' },
  intelecto: { group: 'mental', key: 'intelligence', label: 'Inteligência' },
  percepcao: { group: 'mental', key: 'perception', label: 'Percepção' },
  perception: { group: 'mental', key: 'perception', label: 'Percepção' },
  raciocinio: { group: 'mental', key: 'reasoning', label: 'Raciocínio' },
  reasoning: { group: 'mental', key: 'reasoning', label: 'Raciocínio' },
  sabedoria: { group: 'mental', key: 'wisdom', label: 'Sabedoria' },
  wisdom: { group: 'mental', key: 'wisdom', label: 'Sabedoria' },
  empatia: { group: 'social', key: 'empathy', label: 'Empatia' },
  empathy: { group: 'social', key: 'empathy', label: 'Empatia' },
  manipulacao: { group: 'social', key: 'manipulation', label: 'Manipulação' },
  manipulation: { group: 'social', key: 'manipulation', label: 'Manipulação' },
  expressao: { group: 'social', key: 'expression', label: 'Expressão' },
  expression: { group: 'social', key: 'expression', label: 'Expressão' },
  resiliencia: { group: 'social', key: 'resilience', label: 'Resiliência' },
  resilience: { group: 'social', key: 'resilience', label: 'Resiliência' },
};

export const ARCANA_SKILL_LOOKUP: Record<string, ArcanaStatMapping> = {
  'armas brancas': { group: 'physical', key: 'melee', label: 'Armas Brancas' },
  melee: { group: 'physical', key: 'melee', label: 'Armas Brancas' },
  atletismo: { group: 'physical', key: 'athletics', label: 'Atletismo' },
  athletics: { group: 'physical', key: 'athletics', label: 'Atletismo' },
  briga: { group: 'physical', key: 'brawl', label: 'Briga' },
  brawl: { group: 'physical', key: 'brawl', label: 'Briga' },
  combate: { group: 'physical', key: 'combat', label: 'Combate' },
  combat: { group: 'physical', key: 'combat', label: 'Combate' },
  conducao: { group: 'physical', key: 'driving', label: 'Condução' },
  driving: { group: 'physical', key: 'driving', label: 'Condução' },
  furtividade: { group: 'physical', key: 'stealth', label: 'Furtividade' },
  stealth: { group: 'physical', key: 'stealth', label: 'Furtividade' },
  pontaria: { group: 'physical', key: 'marksmanship', label: 'Pontaria' },
  marksmanship: { group: 'physical', key: 'marksmanship', label: 'Pontaria' },
  prontidao: { group: 'physical', key: 'alertness', label: 'Prontidão' },
  alertness: { group: 'physical', key: 'alertness', label: 'Prontidão' },
  academicos: { group: 'mental', key: 'academics', label: 'Acadêmicos' },
  academics: { group: 'mental', key: 'academics', label: 'Acadêmicos' },
  intuicao: { group: 'mental', key: 'intuition', label: 'Intuição' },
  intuition: { group: 'mental', key: 'intuition', label: 'Intuição' },
  investigacao: { group: 'mental', key: 'investigation', label: 'Investigação' },
  investigation: { group: 'mental', key: 'investigation', label: 'Investigação' },
  mecanismos: { group: 'mental', key: 'mechanisms', label: 'Mecanismos' },
  mechanisms: { group: 'mental', key: 'mechanisms', label: 'Mecanismos' },
  medicina: { group: 'mental', key: 'medicine', label: 'Medicina' },
  medicine: { group: 'mental', key: 'medicine', label: 'Medicina' },
  ocultismo: { group: 'mental', key: 'occultism', label: 'Ocultismo' },
  occultism: { group: 'mental', key: 'occultism', label: 'Ocultismo' },
  seguranca: { group: 'mental', key: 'security', label: 'Segurança' },
  security: { group: 'mental', key: 'security', label: 'Segurança' },
  sobrevivencia: { group: 'mental', key: 'survival', label: 'Sobrevivência' },
  survival: { group: 'mental', key: 'survival', label: 'Sobrevivência' },
  adestramento: { group: 'social', key: 'taming', label: 'Adestramento' },
  taming: { group: 'social', key: 'taming', label: 'Adestramento' },
  etiqueta: { group: 'social', key: 'etiquette', label: 'Etiqueta' },
  etiquette: { group: 'social', key: 'etiquette', label: 'Etiqueta' },
  intimidacao: { group: 'social', key: 'intimidation', label: 'Intimidação' },
  intimidation: { group: 'social', key: 'intimidation', label: 'Intimidação' },
  lideranca: { group: 'social', key: 'leadership', label: 'Liderança' },
  leadership: { group: 'social', key: 'leadership', label: 'Liderança' },
  performance: { group: 'social', key: 'performance', label: 'Performance' },
  persuasao: { group: 'social', key: 'persuasion', label: 'Persuasão' },
  persuasion: { group: 'social', key: 'persuasion', label: 'Persuasão' },
  sagacidade: { group: 'social', key: 'sagacity', label: 'Sagacidade' },
  sagacity: { group: 'social', key: 'sagacity', label: 'Sagacidade' },
  tradicoes: { group: 'social', key: 'traditions', label: 'Tradições' },
  traditions: { group: 'social', key: 'traditions', label: 'Tradições' },
  // Aliases legados
  'armas de fogo': { group: 'physical', key: 'marksmanship', label: 'Pontaria' },
  firearms: { group: 'physical', key: 'marksmanship', label: 'Pontaria' },
  arquearia: { group: 'physical', key: 'marksmanship', label: 'Pontaria' },
  archery: { group: 'physical', key: 'marksmanship', label: 'Pontaria' },
  arremesso: { group: 'physical', key: 'athletics', label: 'Atletismo' },
  throwing: { group: 'physical', key: 'athletics', label: 'Atletismo' },
  armadilhas: { group: 'mental', key: 'mechanisms', label: 'Mecanismos' },
  traps: { group: 'mental', key: 'mechanisms', label: 'Mecanismos' },
  barganha: { group: 'social', key: 'persuasion', label: 'Persuasão' },
  bargain: { group: 'social', key: 'persuasion', label: 'Persuasão' },
  labia: { group: 'social', key: 'persuasion', label: 'Persuasão' },
  smoothtalk: { group: 'social', key: 'persuasion', label: 'Persuasão' },
  cavalgar: { group: 'physical', key: 'driving', label: 'Condução' },
  montaria: { group: 'physical', key: 'driving', label: 'Condução' },
  riding: { group: 'physical', key: 'driving', label: 'Condução' },
  seducao: { group: 'social', key: 'performance', label: 'Performance' },
  seduction: { group: 'social', key: 'performance', label: 'Performance' },
};

export function resolveArcanaAttribute(name?: string): ArcanaStatMapping | undefined {
  return ARCANA_ATTRIBUTE_LOOKUP[normalizeArcanaKey(name)];
}

export function resolveArcanaSkill(name?: string): ArcanaStatMapping | undefined {
  return ARCANA_SKILL_LOOKUP[normalizeArcanaKey(name)];
}
