import { BodyHealth, CharacterData, WeaponItem } from '../types';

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

  let simple = 0;
  let lethal = 0;
  let aggravated = 0;
  let totalSlots = 0;
  const criticalParts: string[] = [];

  (Object.keys(BODY_PART_LABELS) as (keyof BodyHealth)[]).forEach((part) => {
    const slots = Array.isArray(health[part]) ? health[part] : [];
    totalSlots += slots.length;
    let partDmg = 0;
    let partAggr = 0;
    for (const s of slots) {
      if (s === 'simple') {
        simple += 1;
        partDmg += 1;
      } else if (s === 'lethal') {
        lethal += 1;
        partDmg += 1;
      } else if (s === 'aggravated') {
        aggravated += 1;
        partDmg += 1;
        partAggr += 1;
      }
    }
    if (slots.length > 0 && (partAggr === slots.length || partDmg >= Math.ceil(slots.length * 0.75))) {
      criticalParts.push(BODY_PART_LABELS[part]);
    }
  });

  return {
    simple,
    lethal,
    aggravated,
    totalDamage: simple + lethal + aggravated,
    totalSlots: Math.max(1, totalSlots),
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
  melee: number;
  brawl: number;
  combat: number;
  marksmanship: number;
  velocidade: number;
  baseInitiative: number;
}

export function extractCombatProfile(data?: CharacterData): CombatVelocityProfile {
  const phys = data?.attributes?.physical;
  const ment = data?.attributes?.mental;
  const soc = data?.attributes?.social;
  const physSkills = data?.skills?.physical;

  const agility = Number(phys?.agility ?? 1);
  const expression = Number(soc?.expression ?? 1);
  const reasoning = Number(ment?.reasoning ?? 1);
  const alertness = Number(physSkills?.alertness ?? 0);
  const strength = Number(phys?.strength ?? 1);
  const dexterity = Number(phys?.dexterity ?? 1);

  const melee = Number(physSkills?.melee ?? 0);
  const brawl = Number(physSkills?.brawl ?? 0);
  const combat = Number(physSkills?.combat ?? 0);
  const marksmanship = Number(physSkills?.marksmanship ?? 0);

  const velocidade = agility + expression + reasoning;
  const baseInitiative = Math.floor(velocidade / 3);

  return {
    agility,
    expression,
    reasoning,
    alertness,
    strength,
    dexterity,
    melee,
    brawl,
    combat,
    marksmanship,
    velocidade,
    baseInitiative,
  };
}

export function getEquippedWeapons(data?: CharacterData): WeaponItem[] {
  const weapons = data?.inventory?.weapons;
  if (!Array.isArray(weapons)) return [];
  return weapons.filter((w) => w.equipped && !w.stored);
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
    rule: 'Combate contínuo em ticks/AP: cada ataque, defesa ou movimento avança o marcador na timeline conforme seu custo em AP.',
    status: 'consolidado',
  },
  {
    title: 'Velocidade & Iniciativa',
    rule: 'Velocidade = Agilidade + Expressão + Raciocínio. Iniciativa = ⌊Velocidade / 3⌋ + 2 × sucessos líquidos de Prontidão (d10 ≥ 7).',
    status: 'consolidado',
  },
  {
    title: 'Estocada, Balanço & Cobertura',
    rule: 'Cada arma possui Estocada e Balanço com Dano, AP e Precisão. A cada 1 sucesso além de 3 no ataque (+1 Precisão). Para ignorar armadura e ferir carne nua, Precisão Total ≥ Cobertura (0–5) do alvo.',
    status: 'consolidado',
  },
  {
    title: 'Defesas Consecutivas',
    rule: 'Reações defensivas (Esquiva / Bloqueio) custam no mínimo 2 AP e acumulam +1 AP de penalidade para cada defesa seguida sem realizar ação ativa.',
    status: 'consolidado',
  },
  {
    title: 'Saúde Corporal & Saturação',
    rule: 'Cada região (Cabeça 8, Torso 20, Braços 12, Pernas 16) satura na ordem: Vazio → Simples → Letal → Agravado.',
    status: 'consolidado',
  },
  {
    title: 'Desgaste, Deslocamento em AP & Limiar de KO',
    rule: 'Custos exatos de Fôlego por ação, tabela completa de deslocamento em AP, taxa de desgaste de armadura e limiares exatos de nocaute aguardam definição no documento oficial.',
    status: 'pendente',
  },
];
