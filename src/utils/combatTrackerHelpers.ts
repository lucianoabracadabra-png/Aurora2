import {
  AccessoryItem,
  ArmorItem,
  BodyHealth,
  CharacterData,
  GeneralItem,
  GmModifiersMap,
  InitiativePrompt,
  ProjectileItem,
  WeaponItem,
} from '../types';
import {
  DEFAULT_BODY_HEALTH,
  createDefaultBodyHealth,
  getBodyHealthStats,
} from './healthEvolution';

export { DEFAULT_BODY_HEALTH, createDefaultBodyHealth };

export function normalizeEntityHandle(raw?: string): string {
  return (raw || '').toLowerCase().trim().replace(/[^a-z0-9_-]/g, '');
}

export function getEffectiveStatValue(
  base: number | undefined,
  label: string,
  gmModifiers?: GmModifiersMap,
  fallback: number = 0
): number {
  return Number(base ?? fallback) + (gmModifiers?.[label]?.bonus ?? 0);
}

export function abbreviateSkillName3(label: string): string {
  return label.trim().slice(0, 3).toUpperCase();
}

export interface BodyWoundSummary {
  simple: number;
  lethal: number;
  aggravated: number;
  totalDamage: number;
  totalSlots: number;
  criticalParts: string[];
}

const BODY_PART_LABELS: Record<keyof BodyHealth, string> = {
  head: 'Cabeça',
  torso: 'Torso',
  leftArm: 'Braço Esq.',
  rightArm: 'Braço Dir.',
  leftLeg: 'Perna Esq.',
  rightLeg: 'Perna Dir.',
};

export function summarizeBodyHealth(health?: BodyHealth): BodyWoundSummary {
  if (!health) {
    return { simple: 0, lethal: 0, aggravated: 0, totalDamage: 0, totalSlots: 84, criticalParts: [] };
  }

  const stats = getBodyHealthStats(health);
  const criticalParts: string[] = [];

  (Object.keys(BODY_PART_LABELS) as (keyof BodyHealth)[]).forEach((part) => {
    const slots = Array.isArray(health[part]) ? health[part] : [];
    let partDmg = 0;
    let partAggr = 0;
    for (const s of slots) {
      if (s !== 'none') partDmg += 1;
      if (s === 'aggravated') partAggr += 1;
    }
    if (slots.length > 0 && (partAggr === slots.length || partDmg >= Math.ceil(slots.length * 0.75))) {
      criticalParts.push(BODY_PART_LABELS[part]);
    }
  });

  return {
    simple: stats.simpleCount,
    lethal: stats.lethalCount,
    aggravated: stats.aggravatedCount,
    totalDamage: stats.simpleCount + stats.lethalCount + stats.aggravatedCount,
    totalSlots: Math.max(1, stats.totalSlots),
    criticalParts,
  };
}

export interface CombatVelocityProfile {
  agility: number;
  expression: number;
  reasoning: number;
  alertness: number;
  strength: number;
  dexterity: number;
  constitution: number;
  melee: number;
  brawl: number;
  combat: number;
  marksmanship: number;
  athletics: number;
  velocidade: number;
  baseInitiative: number;
}

export function extractCombatProfile(data?: CharacterData): CombatVelocityProfile {
  const phys = data?.attributes?.physical;
  const ment = data?.attributes?.mental;
  const soc = data?.attributes?.social;
  const physSkills = data?.skills?.physical;
  const mods = data?.gmModifiers;

  const agility = getEffectiveStatValue(phys?.agility, 'Agilidade', mods, 1);
  const expression = getEffectiveStatValue(soc?.expression, 'Expressão', mods, 1);
  const reasoning = getEffectiveStatValue(ment?.reasoning, 'Raciocínio', mods, 1);
  const alertness = getEffectiveStatValue(physSkills?.alertness, 'Prontidão', mods, 0);
  const strength = getEffectiveStatValue(phys?.strength, 'Força', mods, 1);
  const dexterity = getEffectiveStatValue(phys?.dexterity, 'Destreza', mods, 1);
  const constitution = getEffectiveStatValue(phys?.constitution, 'Constituição', mods, 1);

  const melee = getEffectiveStatValue(physSkills?.melee, 'Armas Brancas', mods, 0);
  const brawl = getEffectiveStatValue(physSkills?.brawl, 'Briga', mods, 0);
  const combat = getEffectiveStatValue(physSkills?.combat, 'Combate', mods, 0);
  const marksmanship = getEffectiveStatValue(physSkills?.marksmanship, 'Pontaria', mods, 0);
  const athletics = getEffectiveStatValue(physSkills?.athletics, 'Atletismo', mods, 0);

  const velocidade = agility + expression + reasoning;
  const baseInitiative = velocidade;

  return {
    agility,
    expression,
    reasoning,
    alertness,
    strength,
    dexterity,
    constitution,
    melee,
    brawl,
    combat,
    marksmanship,
    athletics,
    velocidade,
    baseInitiative,
  };
}

export function getEquippedWeapons(data?: CharacterData): WeaponItem[] {
  const weapons = data?.inventory?.weapons;
  if (!Array.isArray(weapons)) return [];
  return weapons.filter((w) => w.equipped && !w.stored);
}

export function getEquippedArmors(data?: CharacterData): ArmorItem[] {
  const armors = data?.inventory?.armors;
  if (!Array.isArray(armors)) return [];
  return armors.filter((a) => a.equipped && !a.stored);
}

export function getEquippedProjectiles(data?: CharacterData): ProjectileItem[] {
  const projectiles = data?.inventory?.projectiles;
  if (!Array.isArray(projectiles)) return [];
  return projectiles.filter((p) => p.equipped && !p.stored);
}

export function getEquippedUtilities(
  data?: CharacterData
): Array<AccessoryItem | GeneralItem> {
  const accessories = Array.isArray(data?.inventory?.accessories)
    ? data!.inventory.accessories.filter((a) => a.equipped && !a.stored)
    : [];
  const generalItems = Array.isArray(data?.inventory?.generalItems)
    ? data!.inventory.generalItems.filter((g) => g.equipped && !g.stored)
    : [];
  return [...accessories, ...generalItems];
}

function parseNumericMetric(raw: number | string | undefined): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw === 'string') {
    const parsed = parseFloat(raw.replace(',', '.'));
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export interface EquippedArmorSummary {
  piecesCount: number;
  slashing: number;
  bludgeoning: number;
  piercing: number;
  maxCoverage: number;
  totalResistance: number;
}

export function summarizeEquippedArmor(armors: ArmorItem[]): EquippedArmorSummary {
  if (armors.length === 0) {
    return {
      piecesCount: 0,
      slashing: 0,
      bludgeoning: 0,
      piercing: 0,
      maxCoverage: 0,
      totalResistance: 0,
    };
  }

  let slashing = 0;
  let bludgeoning = 0;
  let piercing = 0;
  let maxCoverage = 0;
  let totalResistance = 0;

  for (const armor of armors) {
    slashing += parseNumericMetric(armor.slashing);
    bludgeoning += parseNumericMetric(armor.bludgeoning);
    piercing += parseNumericMetric(armor.piercing);
    maxCoverage = Math.max(maxCoverage, parseNumericMetric(armor.coverage));
    totalResistance += parseNumericMetric(armor.resistance);
  }

  return {
    piecesCount: armors.length,
    slashing,
    bludgeoning,
    piercing,
    maxCoverage,
    totalResistance,
  };
}

export function getWeaponDefaultSkill(
  weapon: WeaponItem
): 'melee' | 'combat' | 'marksmanship' | 'brawl' {
  const name = (weapon.name || '').toLowerCase();
  const reach = (weapon.reach || '').toLowerCase();
  if (
    reach.includes('m') ||
    /arco|besta|balestra|funda|pistola|mosquete|rifle|azagaia|arremesso|zarabatana|dardo/.test(name)
  ) {
    return 'marksmanship';
  }
  if (/manopla|soqueira|soco|cestus|garra|desarmado|punho/.test(name)) {
    return 'brawl';
  }
  return 'melee';
}

export const DEFAULT_ATTACK_SKILL_KIT = [
  'melee',
  'combat',
  'marksmanship',
  'brawl',
] as const;

export type SkillCatalogGroup = 'Físicas' | 'Mentais' | 'Sociais' | 'Custom';

export interface SkillCatalogOption {
  key: string;
  label: string;
  shortLabel: string;
  group: SkillCatalogGroup;
  value: number;
}

const PHYSICAL_SKILL_ENTRIES: ReadonlyArray<{ key: keyof NonNullable<CharacterData['skills']>['physical']; label: string; shortLabel?: string }> = [
  { key: 'melee', label: 'Armas Brancas', shortLabel: 'Brancas' },
  { key: 'athletics', label: 'Atletismo' },
  { key: 'brawl', label: 'Briga' },
  { key: 'combat', label: 'Combate' },
  { key: 'driving', label: 'Condução' },
  { key: 'stealth', label: 'Furtividade' },
  { key: 'marksmanship', label: 'Pontaria' },
  { key: 'alertness', label: 'Prontidão' },
];

const MENTAL_SKILL_ENTRIES: ReadonlyArray<{ key: keyof NonNullable<CharacterData['skills']>['mental']; label: string }> = [
  { key: 'academics', label: 'Acadêmicos' },
  { key: 'intuition', label: 'Intuição' },
  { key: 'investigation', label: 'Investigação' },
  { key: 'mechanisms', label: 'Mecanismos' },
  { key: 'medicine', label: 'Medicina' },
  { key: 'occultism', label: 'Ocultismo' },
  { key: 'security', label: 'Segurança' },
  { key: 'survival', label: 'Sobrevivência' },
];

const SOCIAL_SKILL_ENTRIES: ReadonlyArray<{ key: keyof NonNullable<CharacterData['skills']>['social']; label: string }> = [
  { key: 'taming', label: 'Adestramento' },
  { key: 'etiquette', label: 'Etiqueta' },
  { key: 'intimidation', label: 'Intimidação' },
  { key: 'leadership', label: 'Liderança' },
  { key: 'performance', label: 'Performance' },
  { key: 'persuasion', label: 'Persuasão' },
  { key: 'sagacity', label: 'Sagacidade' },
  { key: 'traditions', label: 'Tradições' },
];

export function getCharacterSkillCatalog(data?: CharacterData): SkillCatalogOption[] {
  const mods = data?.gmModifiers;
  const catalog: SkillCatalogOption[] = [];

  for (const entry of PHYSICAL_SKILL_ENTRIES) {
    catalog.push({
      key: entry.key,
      label: entry.label,
      shortLabel: entry.shortLabel || entry.label,
      group: 'Físicas',
      value: getEffectiveStatValue(data?.skills?.physical?.[entry.key], entry.label, mods, 0),
    });
  }

  for (const entry of MENTAL_SKILL_ENTRIES) {
    catalog.push({
      key: entry.key,
      label: entry.label,
      shortLabel: entry.label,
      group: 'Mentais',
      value: getEffectiveStatValue(data?.skills?.mental?.[entry.key], entry.label, mods, 0),
    });
  }

  for (const entry of SOCIAL_SKILL_ENTRIES) {
    catalog.push({
      key: entry.key,
      label: entry.label,
      shortLabel: entry.label,
      group: 'Sociais',
      value: getEffectiveStatValue(data?.skills?.social?.[entry.key], entry.label, mods, 0),
    });
  }

  const customGroups = [
    data?.customSkills?.treinamentos || [],
    data?.customSkills?.ciencias || [],
    data?.customSkills?.artes || [],
  ];
  for (const list of customGroups) {
    for (const item of list) {
      const name = (item.name || '').trim();
      if (!name) continue;
      const customKey = `custom:${item.id || normalizeEntityHandle(name)}`;
      catalog.push({
        key: customKey,
        label: name,
        shortLabel: name,
        group: 'Custom',
        value: getEffectiveStatValue(item.value, name, mods, 0),
      });
    }
  }

  return catalog;
}

export function formatDamageTypeShort(rawType?: string): string {
  const norm = (rawType || '').toLowerCase().trim();
  if (norm === 'cor' || norm === 'cortante') return 'Cor';
  if (norm === 'per' || norm === 'perfurante') return 'Per';
  if (norm === 'esm' || norm === 'esmagamento' || norm === 'contundente') return 'Esm';
  return norm ? norm.slice(0, 3).toUpperCase() : '—';
}

export function createInitiativePrompt(
  requestedBy: string,
  note?: string
): InitiativePrompt {
  return {
    requestId: `init-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    requestedAt: new Date().toISOString(),
    requestedBy: requestedBy || 'Mestre',
    note: note?.trim() || undefined,
    completedEntityIds: [],
  };
}

export function getDefenseCostWithPenalty(baseCostAp: number, consecutiveDefenses: number = 0): number {
  return Math.max(2, baseCostAp) + Math.max(0, consecutiveDefenses);
}

export const TACTICAL_CONDITION_PRESETS = [
  { id: 'guarda_aberta', label: 'Guarda Aberta', tone: 'text-amber-300 border-amber-500/35 bg-amber-500/10' },
  { id: 'caido', label: 'Caído', tone: 'text-rose-300 border-rose-500/35 bg-rose-500/10' },
  { id: 'flanqueado', label: 'Flanqueado', tone: 'text-orange-300 border-orange-500/35 bg-orange-500/10' },
  { id: 'focado', label: 'Focado', tone: 'text-cyan-300 border-cyan-500/35 bg-cyan-500/10' },
  { id: 'amedrontado', label: 'Amedrontado', tone: 'text-violet-300 border-violet-500/35 bg-violet-500/10' },
] as const;

export const BRUXO_COMBAT_REFERENCE: { title: string; rule: string; status: 'consolidado' | 'pendente' }[] = [
  {
    title: 'Linha do Tempo & Ação (AP)',
    rule: 'Combate contínuo em ticks/AP: cada ataque, defesa ou movimento avança o marcador na timeline conforme seu custo em AP. Quem tem maior Iniciativa começa em AP 0 e os demais aguardam (Init Líder − Minha Init) AP.',
    status: 'consolidado',
  },
  {
    title: 'Velocidade, Iniciativa & Acerto V5',
    rule: 'Velocidade = Agilidade + Expressão + Raciocínio (integral). Iniciativa = Velocidade + 2 × sucessos líquidos de Prontidão (d10 ≥ 7). DIF de Acerto = Velocidade do alvo + Combate do alvo + porte + M.',
    status: 'consolidado',
  },
  {
    title: 'Faixas de Acerto, Precisão & Cobertura',
    rule: '1 acerto (físico dano mínimo / mágico dano normal, defensor escolhe); 2 (normal, defensor); 3 (normal, atacante); 4 (+1 Precisão); 5 (subdivisão +2 Precisão); 6 (ponto específico +3 Precisão +1 estágio de dano); 7+ (efeito extra em aberto). Cobertura só ignora armadura se houver abertura física real.',
    status: 'consolidado',
  },
  {
    title: 'Armadura, Penetração & Desgaste',
    rule: 'Absorção = floor(danoBruto / divisor), onde Penetração desloca /2→/3→/4→/5→sem absorção. Desgaste: floor(danoBruto × rompimento); se ≤ Resistência, 0 desgaste; se maior, floor(impacto / Resistência).',
    status: 'consolidado',
  },
  {
    title: 'Magia por Passos & Ritualística V5',
    rule: 'Magia: DIF 3+2P+M, Tempo 3+P AP, Atma P livres (+1 específico por preparo auxiliar). Ritual: DIF 3+P+faltas+M, Tempo 3+2L, Atma ceil(P/2), bônus integral de preparo sem /2 ou teto +3.',
    status: 'consolidado',
  },
  {
    title: 'Parâmetros em Teste & Itens em Aberto',
    rule: 'Fôlego por ação, movimentação completa por AP e limiares exatos de nocaute permanecem abertos; DIF de interrupção (10), piso de dissipação e capacidade de preparo ritual (Condução + Fluxo) são editáveis no bloco "em teste".',
    status: 'pendente',
  },
];
