import type { ComponentType } from 'react';
import {
  Sword,
  Shield,
  ShieldCheck,
  Target,
  Sparkles,
  Package,
  FlaskConical,
  Wrench,
  Flame,
  Footprints,
  Shirt,
  Crown,
  Layers,
  Sparkle,
  CircleDot,
} from 'lucide-react';
import {
  WeaponItem,
  ArmorItem,
  ProjectileItem,
  AccessoryItem,
  GeneralItem,
  EquipmentSlot,
  MechanicalWeight,
  ItemCustomValue,
} from '../types';
import { resolveItemRarity } from './itemRarities';
import { ARSENAL_V2_PRESETS, ARSENAL_V2_MATERIALS_EXTRAS, ArsenalMaterialExtra } from '../data/arsenalCatalogV2';
export { ARSENAL_V2_MATERIALS_EXTRAS };
export type { ArsenalMaterialExtra };

export type AnyItem =
  | GeneralItem
  | WeaponItem
  | ArmorItem
  | ProjectileItem
  | AccessoryItem;

export type SlotGroup = 'armor' | 'non_armor' | 'weapons' | 'etc';

export type SlotDefinition = {
  id: EquipmentSlot;
  group: SlotGroup;
  label: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  description: string;
};

export const EQUIPMENT_SLOTS: SlotDefinition[] = [
  // Armaduras
  { id: 'head', group: 'armor', label: 'Cabeça', icon: Crown, description: 'Elmos, coifas, tiaras e capuzes' },
  { id: 'shoulders', group: 'armor', label: 'Ombros', icon: Shield, description: 'Ombreiras de placas, mantas de guarda e proteções de ombro' },
  { id: 'chest', group: 'armor', label: 'Peitoral', icon: Shirt, description: 'Couraças, cotas de malha, hauberks e peitorais' },
  { id: 'wrist', group: 'armor', label: 'Pulsos', icon: ShieldCheck, description: 'Braçadeiras de combate, guardas de antebraço e braceletes' },
  { id: 'hands', group: 'armor', label: 'Mãos', icon: Package, description: 'Manoplas de ferro, luvas de couro e empunhaduras' },
  { id: 'waist', group: 'armor', label: 'Cintura', icon: Layers, description: 'Cintos utilitários, faixas de suporte e fivelas reforçadas' },
  { id: 'legs', group: 'armor', label: 'Pernas', icon: Layers, description: 'Calças reforçadas, grevas e perneiras' },
  { id: 'feet', group: 'armor', label: 'Pés', icon: Footprints, description: 'Botas de viagem, sapatos de couro e coturnos' },

  // Não-Armaduras
  { id: 'neck', group: 'non_armor', label: 'Pescoço', icon: Sparkles, description: 'Amuletos sagrados, colares, gargantilhas e talismãs' },
  { id: 'back', group: 'non_armor', label: 'Costas', icon: Shield, description: 'Capas de viagem, mantos constelares e mantas de guarda' },
  { id: 'finger', group: 'non_armor', label: 'Dedo', icon: CircleDot, description: 'Anéis arcanos, alianças de clã e selos mágicos' },
  { id: 'trinket', group: 'non_armor', label: 'Berloque', icon: Sparkle, description: 'Relíquias místicas, instrumentos rituais e fetiches' },

  // Armas
  { id: 'main_hand', group: 'weapons', label: 'Mão Principal', icon: Sword, description: 'Arma principal (uma ou duas mãos)' },
  { id: 'off_hand', group: 'weapons', label: 'Mão Secundária', icon: ShieldCheck, description: 'Escudo, arma secundária, adaga ou projétil' },

  // 4 Espaços Misc
  { id: 'etc_1', group: 'etc', label: 'Misc', icon: Wrench, description: 'Ferramentas, poções, kits e miscelânea' },
  { id: 'etc_2', group: 'etc', label: 'Misc', icon: FlaskConical, description: 'Poções, consumíveis e utilidades' },
  { id: 'etc_3', group: 'etc', label: 'Misc', icon: Flame, description: 'Tochas, suprimentos e objetos de cena' },
  { id: 'etc_4', group: 'etc', label: 'Misc', icon: Package, description: 'Itens diversos e miscelânea' },
];

export type EquipmentCategoryKey =
  | 'arma_1m'
  | 'arma_2m'
  | 'arma_distancia'
  | 'projeteis'
  | 'escudo'
  | 'armadura_cabeca'
  | 'armadura_ombros'
  | 'armadura_peitoral'
  | 'armadura_pulsos'
  | 'armadura_maos'
  | 'armadura_cintura'
  | 'armadura_pernas'
  | 'armadura_pes'
  | 'acessorio_pescoco'
  | 'acessorio_costas'
  | 'acessorio_dedo'
  | 'acessorio_reliquia'
  | 'etc_misc';

export interface EquipmentPresetTemplate {
  name: string;
  weight: number;
  stars?: number;
  reach?: string;
  quantity?: number;
  itemType?: GeneralItem['itemType'];
  thrustDmg?: string;
  thrustType?: string;
  thrustAP?: number;
  thrustPre?: number;
  swingDmg?: string;
  swingType?: string;
  swingAP?: number;
  swingPre?: number;
  projDmg?: string;
  projType?: string;
  projAP?: number;
  projPre?: number;
  slashing?: number;
  bludgeoning?: number;
  piercing?: number;
  coverage?: number;
  resistance?: number;
  durability?: number;
  effects?: string;
  customValues?: ItemCustomValue[];
}

export interface EquipmentCategoryConfig {
  key: EquipmentCategoryKey;
  label: string;
  groupLabel: 'Armas' | 'Projéteis' | 'Escudos' | 'Armaduras' | 'Acessórios' | 'Misc';
  kind: 'weapon' | 'armor' | 'projectile' | 'accessory' | 'general';
  defaultSlot: EquipmentSlot;
  allowedSlots: EquipmentSlot[];
  icon: ComponentType<{ size?: number; className?: string }>;
  defaultWeight: number;
  description: string;
  presetTemplates: EquipmentPresetTemplate[];
}

function mergePresetLists(
  baseList: EquipmentPresetTemplate[],
  v2List: EquipmentPresetTemplate[]
): EquipmentPresetTemplate[] {
  const seen = new Set<string>();
  const merged: EquipmentPresetTemplate[] = [];
  for (const item of [...baseList, ...v2List]) {
    const key = item.name.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    merged.push(item);
  }
  return merged;
}

const BASE_EQUIPMENT_CATEGORIES: EquipmentCategoryConfig[] = [
  // 1. ARMAS
  {
    key: 'arma_1m',
    label: 'Uma Mão',
    groupLabel: 'Armas',
    kind: 'weapon',
    defaultSlot: 'main_hand',
    allowedSlots: ['main_hand', 'off_hand'],
    icon: Sword,
    defaultWeight: 1300,
    description: 'Espadas, adagas, machados e maças equilibradas',
    presetTemplates: [
      { name: 'Espada Reta Comum', weight: 1300, stars: 3, reach: '2', thrustDmg: '1d4', thrustType: 'per', thrustAP: 5, thrustPre: 1, swingDmg: '1d6', swingType: 'cor', swingAP: 6, swingPre: 0, resistance: 10, durability: 10 },
      { name: 'Adaga de Duelo', weight: 400, stars: 3, reach: '0', thrustDmg: '1d4', thrustType: 'per', thrustAP: 4, thrustPre: 2, swingDmg: '1d4', swingType: 'cor', swingAP: 5, swingPre: 1, resistance: 8, durability: 8 },
      { name: 'Machado de Batalha', weight: 1650, stars: 3, reach: '2', thrustDmg: '1d4', thrustType: 'esm', thrustAP: 5, thrustPre: 0, swingDmg: '1d8', swingType: 'cor', swingAP: 7, swingPre: 0, resistance: 11, durability: 10 },
      { name: 'Maça Ferrada', weight: 1850, stars: 3, reach: '1', thrustDmg: '1d4', thrustType: 'esm', thrustAP: 5, thrustPre: 0, swingDmg: '1d8', swingType: 'esm', swingAP: 7, swingPre: 0, resistance: 12, durability: 12 },
      { name: 'Espada Longa Reforçada', weight: 1400, stars: 5, reach: '2', thrustDmg: '1d4', thrustType: 'per', thrustAP: 4, thrustPre: 2, swingDmg: '1d6', swingType: 'cor', swingAP: 6, swingPre: 0, resistance: 11, durability: 12 }
    ]
  },
  {
    key: 'arma_2m',
    label: 'Duas Mãos',
    groupLabel: 'Armas',
    kind: 'weapon',
    defaultSlot: 'main_hand',
    allowedSlots: ['main_hand', 'off_hand'],
    icon: Sword,
    defaultWeight: 3000,
    description: 'Katanas, montantes, alabardas e martelos pesados',
    presetTemplates: [
      { name: 'Katana Comum', weight: 1150, stars: 3, reach: '2', thrustDmg: '1d4', thrustType: 'per', thrustAP: 5, thrustPre: 1, swingDmg: '1d6', swingType: 'cor', swingAP: 6, swingPre: 0, resistance: 10, durability: 10 },
      { name: 'Katana Forjada de Mestre', weight: 1100, stars: 7, reach: '2', thrustDmg: '1d4', thrustType: 'per', thrustAP: 4, thrustPre: 2, swingDmg: '1d8', swingType: 'cor', swingAP: 5, swingPre: 1, resistance: 13, durability: 14 },
      { name: 'Espadão Montante', weight: 3000, stars: 3, reach: '3', thrustDmg: '1d6', thrustType: 'per', thrustAP: 6, thrustPre: 0, swingDmg: '1d10', swingType: 'cor', swingAP: 8, swingPre: 0, resistance: 12, durability: 12 },
      { name: 'Alabarda de Infantaria', weight: 2800, stars: 3, reach: '4', thrustDmg: '1d8', thrustType: 'per', thrustAP: 6, thrustPre: 1, swingDmg: '1d8', swingType: 'cor', swingAP: 7, swingPre: 0, resistance: 12, durability: 10 },
      { name: 'Martelo de Guerra', weight: 3400, stars: 3, reach: '3', thrustDmg: '1d6', thrustType: 'esm', thrustAP: 6, thrustPre: 0, swingDmg: '1d10', swingType: 'esm', swingAP: 8, swingPre: 0, resistance: 14, durability: 12 }
    ]
  },
  {
    key: 'arma_distancia',
    label: 'À Distância',
    groupLabel: 'Armas',
    kind: 'weapon',
    defaultSlot: 'main_hand',
    allowedSlots: ['main_hand', 'off_hand'],
    icon: Target,
    defaultWeight: 1350,
    description: 'Arcos, bestas e fundas',
    presetTemplates: [
      { name: 'Arco Curto de Caça', weight: 900, stars: 3, reach: '25m', thrustDmg: '1d6', thrustType: 'per', thrustAP: 5, thrustPre: 1, swingDmg: '1d4', swingType: 'esm', swingAP: 3, swingPre: 0, resistance: 6, durability: 8 },
      { name: 'Arco Longo Recurvo', weight: 1350, stars: 3, reach: '45m', thrustDmg: '1d8', thrustType: 'per', thrustAP: 6, thrustPre: 1, swingDmg: '1d4', swingType: 'esm', swingAP: 4, swingPre: 0, resistance: 7, durability: 8 },
      { name: 'Besta Leve de Campo', weight: 2300, stars: 3, reach: '35m', thrustDmg: '1d8', thrustType: 'per', thrustAP: 6, thrustPre: 2, swingDmg: '1d4', swingType: 'esm', swingAP: 4, swingPre: 0, resistance: 9, durability: 10 },
      { name: 'Funda de Couro Trançado', weight: 250, stars: 3, reach: '15m', thrustDmg: '1d4', thrustType: 'esm', thrustAP: 4, thrustPre: 1, swingDmg: '1d4', swingType: 'esm', swingAP: 3, swingPre: 0, resistance: 6, durability: 8 }
    ]
  },

  // 2. PROJÉTEIS
  {
    key: 'projeteis',
    label: 'Projéteis',
    groupLabel: 'Projéteis',
    kind: 'projectile',
    defaultSlot: 'off_hand',
    allowedSlots: ['off_hand', 'etc_1', 'waist'],
    icon: Target,
    defaultWeight: 40,
    description: 'Flechas, virotes de besta, esferas de funda e dardos',
    presetTemplates: [
      { name: 'Flecha de Caça', weight: 40, stars: 3, quantity: 20, projDmg: '1d6', projType: 'per', projAP: 5, projPre: 1 },
      { name: 'Flecha Perfurante de Aço', weight: 50, stars: 4, quantity: 12, projDmg: '1d8', projType: 'per', projAP: 4, projPre: 1, effects: 'Ponta estreita perfurante contra malha e placas' },
      { name: 'Virote de Besta', weight: 60, stars: 3, quantity: 15, projDmg: '1d8', projType: 'per', projAP: 5, projPre: 1 },
      { name: 'Esfera de Funda', weight: 50, stars: 3, quantity: 20, projDmg: '1d4', projType: 'esm', projAP: 4, projPre: 1 },
      { name: 'Dardo de Arremesso', weight: 220, stars: 3, quantity: 6, projDmg: '1d4', projType: 'per', projAP: 4, projPre: 1, effects: 'Arremesso equilibrado' },
      { name: 'Flecha Alquímica Inflamável', weight: 70, stars: 5, quantity: 6, projDmg: '1d6', projType: 'per', projAP: 5, projPre: 0, effects: 'Ponta embebida em óleo inflamável' }
    ]
  },

  // 3. ESCUDOS
  {
    key: 'escudo',
    label: 'Escudo',
    groupLabel: 'Escudos',
    kind: 'armor',
    defaultSlot: 'off_hand',
    allowedSlots: ['off_hand'],
    icon: ShieldCheck,
    defaultWeight: 3000,
    description: 'Broqueis, escudos médios e escudos grandes',
    presetTemplates: [
      { name: 'Escudo Pequeno / Broquel', weight: 1200, stars: 3, slashing: 4, bludgeoning: 4, piercing: 4, coverage: 2, resistance: 7, durability: 6, effects: 'Bloqueio 2 AP' },
      { name: 'Escudo Médio de Infantaria', weight: 3000, stars: 3, slashing: 3, bludgeoning: 3, piercing: 3, coverage: 3, resistance: 10, durability: 8, effects: 'Bloqueio 3 AP' },
      { name: 'Escudo Médio Reforçado', weight: 3000, stars: 5, slashing: 3, bludgeoning: 3, piercing: 3, coverage: 3, resistance: 13, durability: 12, effects: 'Bloqueio 2 AP (-1 AP)' },
      { name: 'Escudo Grande / Pavês', weight: 5800, stars: 3, slashing: 2, bludgeoning: 2, piercing: 2, coverage: 4, resistance: 14, durability: 10, effects: 'Bloqueio 4 AP' }
    ]
  },

  // 4. ARMADURAS CORPORAIS
  {
    key: 'armadura_cabeca',
    label: 'Cabeça',
    groupLabel: 'Armaduras',
    kind: 'armor',
    defaultSlot: 'head',
    allowedSlots: ['head'],
    icon: Crown,
    defaultWeight: 1800,
    description: 'Elmos, coifas e capuzes',
    presetTemplates: [
      { name: 'Elmo Fechado com Viseira', weight: 2200, stars: 3, slashing: 2, bludgeoning: 3, piercing: 2, coverage: 5, resistance: 14, durability: 10 },
      { name: 'Coifa de Malha de Aço', weight: 1400, stars: 3, slashing: 2, bludgeoning: 5, piercing: 4, coverage: 4, resistance: 10, durability: 8 },
      { name: 'Capuz Acolchoado de Viagem', weight: 500, stars: 3, slashing: 3, bludgeoning: 3, piercing: 4, coverage: 2, resistance: 6, durability: 6 }
    ]
  },
  {
    key: 'armadura_ombros',
    label: 'Ombros',
    groupLabel: 'Armaduras',
    kind: 'armor',
    defaultSlot: 'shoulders',
    allowedSlots: ['shoulders'],
    icon: Shield,
    defaultWeight: 1500,
    description: 'Hombreiras e mantos reforçados',
    presetTemplates: [
      { name: 'Hombreiras de Placas de Aço', weight: 1600, stars: 3, slashing: 2, bludgeoning: 3, piercing: 2, coverage: 4, resistance: 12, durability: 9 },
      { name: 'Manto de Guarda Acolchoado', weight: 900, stars: 3, slashing: 3, bludgeoning: 3, piercing: 4, coverage: 2, resistance: 7, durability: 6 }
    ]
  },
  {
    key: 'armadura_peitoral',
    label: 'Peitoral',
    groupLabel: 'Armaduras',
    kind: 'armor',
    defaultSlot: 'chest',
    allowedSlots: ['chest'],
    icon: Shirt,
    defaultWeight: 6500,
    description: 'Couraças, cotas de malha e gibões',
    presetTemplates: [
      { name: 'Gibão Acolchoado', weight: 1800, stars: 3, slashing: 3, bludgeoning: 3, piercing: 4, coverage: 2, resistance: 8, durability: 6 },
      { name: 'Cota de Malha Comum', weight: 6500, stars: 3, slashing: 2, bludgeoning: 5, piercing: 4, coverage: 4, resistance: 12, durability: 10 },
      { name: 'Cota de Malha Reforçada', weight: 6500, stars: 5, slashing: 2, bludgeoning: 5, piercing: 3, coverage: 5, resistance: 15, durability: 10 },
      { name: 'Couraça de Placas Fechadas', weight: 9000, stars: 3, slashing: 2, bludgeoning: 3, piercing: 2, coverage: 5, resistance: 16, durability: 12, effects: 'Penalidade de Esquiva +1 AP' }
    ]
  },
  {
    key: 'armadura_pulsos',
    label: 'Pulsos',
    groupLabel: 'Armaduras',
    kind: 'armor',
    defaultSlot: 'wrist',
    allowedSlots: ['wrist'],
    icon: ShieldCheck,
    defaultWeight: 600,
    description: 'Braçadeiras e guardas de antebraço',
    presetTemplates: [
      { name: 'Braçadeiras de Placas de Aço', weight: 800, stars: 3, slashing: 2, bludgeoning: 3, piercing: 2, coverage: 3, resistance: 11, durability: 8 },
      { name: 'Braceletes de Couro Batido', weight: 300, stars: 3, slashing: 3, bludgeoning: 4, piercing: 4, coverage: 2, resistance: 6, durability: 5 }
    ]
  },
  {
    key: 'armadura_maos',
    label: 'Mãos',
    groupLabel: 'Armaduras',
    kind: 'armor',
    defaultSlot: 'hands',
    allowedSlots: ['hands'],
    icon: Package,
    defaultWeight: 900,
    description: 'Manoplas e luvas reforçadas',
    presetTemplates: [
      { name: 'Manoplas de Ferro Articuladas', weight: 1100, stars: 3, slashing: 2, bludgeoning: 3, piercing: 2, coverage: 4, resistance: 12, durability: 8 },
      { name: 'Luvas de Couro com Rebites', weight: 350, stars: 3, slashing: 3, bludgeoning: 4, piercing: 4, coverage: 2, resistance: 6, durability: 5 }
    ]
  },
  {
    key: 'armadura_cintura',
    label: 'Cintura',
    groupLabel: 'Armaduras',
    kind: 'armor',
    defaultSlot: 'waist',
    allowedSlots: ['waist'],
    icon: Layers,
    defaultWeight: 600,
    description: 'Cintos e faixas reforçadas',
    presetTemplates: [
      { name: 'Cinto Reforçado com Placas', weight: 600, stars: 3, slashing: 3, bludgeoning: 4, piercing: 4, coverage: 2, resistance: 8, durability: 6 }
    ]
  },
  {
    key: 'armadura_pernas',
    label: 'Pernas',
    groupLabel: 'Armaduras',
    kind: 'armor',
    defaultSlot: 'legs',
    allowedSlots: ['legs', 'feet'],
    icon: Layers,
    defaultWeight: 3500,
    description: 'Grevas, perneiras e calças reforçadas',
    presetTemplates: [
      { name: 'Grevas de Placas Articuladas', weight: 4500, stars: 3, slashing: 2, bludgeoning: 3, piercing: 2, coverage: 4, resistance: 14, durability: 10 },
      { name: 'Perneiras de Malha de Aço', weight: 3000, stars: 3, slashing: 2, bludgeoning: 5, piercing: 4, coverage: 4, resistance: 11, durability: 8 },
      { name: 'Calças Acolchoadas de Caça', weight: 1500, stars: 3, slashing: 3, bludgeoning: 3, piercing: 4, coverage: 2, resistance: 7, durability: 6 }
    ]
  },
  {
    key: 'armadura_pes',
    label: 'Pés',
    groupLabel: 'Armaduras',
    kind: 'armor',
    defaultSlot: 'feet',
    allowedSlots: ['feet'],
    icon: Footprints,
    defaultWeight: 1500,
    description: 'Sabatonas e botas reforçadas',
    presetTemplates: [
      { name: 'Botas de Placa Reforçada', weight: 2000, stars: 3, slashing: 2, bludgeoning: 3, piercing: 2, coverage: 4, resistance: 12, durability: 8 },
      { name: 'Coturnos de Couro com Biqueira', weight: 1200, stars: 3, slashing: 3, bludgeoning: 3, piercing: 4, coverage: 2, resistance: 8, durability: 6 }
    ]
  },

  // 5. ACESSÓRIOS & MÁGICOS
  {
    key: 'acessorio_pescoco',
    label: 'Pescoço',
    groupLabel: 'Acessórios',
    kind: 'accessory',
    defaultSlot: 'neck',
    allowedSlots: ['neck'],
    icon: Sparkles,
    defaultWeight: 50,
    description: 'Amuletos, colares e talismãs',
    presetTemplates: [
      { name: 'Talismã de Ferro Simples', weight: 50, stars: 3, effects: 'Item simbólico ou foco pessoal sem bônus mecânico' },
      { name: 'Amuleto de Precisão Condicional', weight: 50, stars: 4, effects: '+1 Precisão em ataque específico sob gatilho ritual + utilidade pontual' }
    ]
  },
  {
    key: 'acessorio_costas',
    label: 'Costas',
    groupLabel: 'Acessórios',
    kind: 'accessory',
    defaultSlot: 'back',
    allowedSlots: ['back'],
    icon: Shield,
    defaultWeight: 500,
    description: 'Capas e mantos',
    presetTemplates: [
      { name: 'Capa de Lã Impermeável', weight: 650, stars: 3, effects: 'Proteção narrativa contra chuva e vento frio' },
      { name: 'Manto Sombrio', weight: 400, stars: 4, effects: 'Propriedade utilitária pontual em furtividade noturna' }
    ]
  },
  {
    key: 'acessorio_dedo',
    label: 'Dedo',
    groupLabel: 'Acessórios',
    kind: 'accessory',
    defaultSlot: 'finger',
    allowedSlots: ['finger'],
    icon: CircleDot,
    defaultWeight: 30,
    description: 'Anéis, alianças e selos',
    presetTemplates: [
      { name: 'Anel / Selo de Clã', weight: 30, stars: 3, effects: 'Identificação pessoal ou sinete diplomático' },
      { name: 'Anel do Duelista', weight: 25, stars: 5, effects: '+1 Precisão em todos os ataques + utilidade pontual' }
    ]
  },
  {
    key: 'acessorio_reliquia',
    label: 'Berloque',
    groupLabel: 'Acessórios',
    kind: 'accessory',
    defaultSlot: 'trinket',
    allowedSlots: ['trinket'],
    icon: Sparkle,
    defaultWeight: 100,
    description: 'Relíquias, focos e fetiches',
    presetTemplates: [
      { name: 'Fetiche Rúnico Comum', weight: 80, stars: 3, effects: 'Implemento ritual básico sem bônus numéricos' },
      { name: 'Relíquia Inquebrável', weight: 150, stars: 8, effects: 'Indestrutibilidade Física + foco utilitário' }
    ]
  },

  // 6. MISC (Consumíveis, Ferramentas, Suprimentos, Utilidades)
  {
    key: 'etc_misc',
    label: 'Miscelânea',
    groupLabel: 'Misc',
    kind: 'general',
    defaultSlot: 'etc_1',
    allowedSlots: ['etc_1', 'waist', 'back', 'trinket', 'off_hand', 'main_hand'],
    icon: Wrench,
    defaultWeight: 300,
    description: 'Ferramentas, rações, poções, cordas e utilitários',
    presetTemplates: [
      { name: 'Kit de Primeiros Socorros', weight: 600, stars: 3, itemType: 'tool', effects: 'Ataduras limpas e antisséptico para estabilizar ferimentos' },
      { name: 'Ferramentas de Ladrão / Gazuas', weight: 450, stars: 3, itemType: 'tool', effects: 'Chaves de tensão e gazuas para Segurança / Mecanismos' },
      { name: 'Ração de Viagem & Cantil', weight: 800, stars: 3, itemType: 'supply', effects: 'Suprimentos para 1 dia de marcha' },
      { name: 'Corda de Cânhamo 15m & Gancho', weight: 1800, stars: 3, itemType: 'misc', effects: 'Suporta até 180kg em escaladas e ancoragem' },
      { name: 'Tocha / Lamparina a Óleo', weight: 400, stars: 3, itemType: 'supply', effects: 'Iluminação em raio de 6m' },
      { name: 'Pedra de Amolar & Óleo', weight: 300, stars: 3, itemType: 'tool', effects: 'Manutenção básica de lâminas e prevenção de ferrugem' },
      { name: 'Poção de Alívio Menor', weight: 250, stars: 4, itemType: 'consumable', effects: 'Uso único: alivia 1 ferimento simples ao ingerir' },
      {
        name: 'Montaria de Viagem (Cavalo)',
        weight: 0,
        stars: 3,
        itemType: 'misc',
        effects: 'Montaria adestrada para deslocamento e carga em viagem',
        customValues: [
          { name: 'Movimento', value: '12' },
          { name: 'Cansaço', value: '0/6' },
          { name: 'Carga Máx.', value: '120 kg' },
        ],
      },
      { name: 'Selo / Mapa / Objeto Diverso', weight: 150, stars: 3, itemType: 'valuable', effects: 'Selo de passagem, mapa ou item diverso' }
    ]
  }
];

export const EQUIPMENT_CATEGORIES: EquipmentCategoryConfig[] = BASE_EQUIPMENT_CATEGORIES.map((cat) => ({
  ...cat,
  presetTemplates: mergePresetLists(cat.presetTemplates, ARSENAL_V2_PRESETS[cat.key] || []),
}));

export const TOTAL_ARSENAL_PRESET_COUNT = EQUIPMENT_CATEGORIES.reduce(
  (sum, cat) => sum + cat.presetTemplates.length,
  0
);

export function normalizeSlot(slot?: EquipmentSlot): EquipmentSlot | undefined {
  if (!slot) return undefined;
  if (slot === 'torso') return 'chest';
  if (slot === 'arm_left' || slot === 'arm_right') return 'wrist';
  if (slot === 'hands_main') return 'main_hand';
  if (slot === 'hands_off') return 'off_hand';
  if (slot === 'hands_gloves') return 'hands';
  if (slot === 'leg_left') return 'legs';
  if (slot === 'leg_right') return 'feet';
  if (slot === 'neck_back') return 'neck';
  return slot;
}

export function inferItemSlot(item: AnyItem): EquipmentSlot {
  if (item.slot) return normalizeSlot(item.slot) || item.slot;
  if (item.category === 'general') return 'etc_1';
  const name = item.name.toLowerCase();
  const loc = (item.location || '').toLowerCase();

  if (name.includes('coifa') || name.includes('elmo') || name.includes('capacete') || name.includes('máscara') || name.includes('tiara') || name.includes('chapéu')) {
    return 'head';
  }
  if (name.includes('ombro') || name.includes('ombreira')) {
    return 'shoulders';
  }
  if (name.includes('couraça') || name.includes('hauberk') || name.includes('peitoral') || name.includes('camisa') || name.includes('cota') || name.includes('túnica')) {
    return 'chest';
  }
  if (name.includes('braçadeira') || name.includes('pulso') || name.includes('bracelete')) {
    return 'wrist';
  }
  if (name.includes('luva') || name.includes('manopla')) {
    return 'hands';
  }
  if (name.includes('cinto') || name.includes('cintura') || name.includes('faixa')) {
    return 'waist';
  }
  if (name.includes('calça') || name.includes('perneira') || name.includes('greva')) {
    return 'legs';
  }
  if (name.includes('bota') || name.includes('sapato') || name.includes('calçado')) {
    return 'feet';
  }

  if (name.includes('colar') || name.includes('gargantilha') || (name.includes('amuleto') && loc.includes('pescoço')) || loc.includes('pescoço')) {
    return 'neck';
  }
  if (name.includes('manto') || name.includes('capa') || loc.includes('costas') || name.includes('mochila')) {
    return 'back';
  }
  if (name.includes('anel') || name.includes('aliança') || name.includes('dedo')) {
    return 'finger';
  }
  if (name.includes('berloque') || name.includes('relíquia') || name.includes('tambor') || name.includes('fetiche') || name.includes('amuleto')) {
    return 'trinket';
  }

  if (name.includes('escudo') || name.includes('broquel') || name.includes('mambele') || name.includes('faca') || name.includes('dardo') || name.includes('flecha')) {
    return 'off_hand';
  }
  if (item.category === 'weapon') {
    return 'main_hand';
  }
  if (item.category === 'projectile') {
    return 'off_hand';
  }
  if (item.category === 'armor') {
    return 'chest';
  }
  if (item.category === 'accessory') {
    return 'trinket';
  }

  return 'etc_1';
}

export function getItemSlots(item: AnyItem): EquipmentSlot[] {
  if (Array.isArray(item.slots) && item.slots.length > 0) {
    const normalized = item.slots.map(s => normalizeSlot(s) || s);
    return Array.from(new Set(normalized));
  }
  return [inferItemSlot(item)];
}

export const MECHANICAL_WEIGHT_LABELS: Record<MechanicalWeight, string> = {
  leve: 'Leve',
  medio: 'Médio',
  pesado: 'Pesado',
};

export function cleanItemTitle(name: string): string {
  if (!name) return '';
  return name.replace(/\s*\([1-9][★*](?:\s+[^)]+)?\)\s*$/i, '').trim() || name;
}

export function suggestMechanicalWeight(grams: number, category?: AnyItem['category']): MechanicalWeight {
  const w = Number(grams) || 0;
  if (category === 'projectile' || category === 'accessory') {
    if (w <= 1000) return 'leve';
    if (w <= 3500) return 'medio';
    return 'pesado';
  }
  if (category === 'armor') {
    if (w <= 1200) return 'leve';
    if (w <= 4500) return 'medio';
    return 'pesado';
  }
  if (w <= 1000) return 'leve';
  if (w <= 3500) return 'medio';
  return 'pesado';
}

export function inferMechanicalWeight(item: AnyItem): MechanicalWeight {
  if (item.mechanicalWeight) return item.mechanicalWeight;
  return suggestMechanicalWeight(Number(item.weight) || 0, item.category);
}

export function getSuggestedSlotsForCategory(category: AnyItem['category']): EquipmentSlot[] {
  if (category === 'weapon') return ['main_hand', 'off_hand'];
  if (category === 'armor') return ['head', 'shoulders', 'chest', 'wrist', 'hands', 'waist', 'legs', 'feet', 'off_hand'];
  if (category === 'projectile') return ['off_hand', 'etc_1', 'waist'];
  if (category === 'accessory') return ['neck', 'back', 'finger', 'trinket'];
  return ['etc_1', 'waist', 'back', 'trinket', 'off_hand', 'main_hand'];
}

export function getSelectableSlotsList(allowedSlots: EquipmentSlot[], activeSlots: EquipmentSlot[], showAll: boolean): SlotDefinition[] {
  const hasEtcActive = activeSlots.some(s => s.startsWith('etc_'));
  const hasEtcAllowed = allowedSlots.some(s => s.startsWith('etc_'));
  return EQUIPMENT_SLOTS.filter(s => {
    if (s.id === 'etc_2' || s.id === 'etc_3' || s.id === 'etc_4') return false;
    if (showAll) return true;
    if (s.id === 'etc_1') return hasEtcAllowed || hasEtcActive;
    return allowedSlots.includes(s.id) || activeSlots.includes(s.id);
  });
}

export function getItemRarity(item: AnyItem): {
  color: string;
  border: string;
  glow: string;
  bgGlow: string;
  badgeBg: string;
  text: string;
  label: string;
  stars: number;
  starSymbol: string;
  description: string;
} {
  const r = resolveItemRarity(item);
  return {
    color: r.color,
    border: r.border,
    glow: r.glow,
    bgGlow: r.bgGlow,
    badgeBg: r.badgeBg,
    text: r.text,
    label: `${r.starSymbol} ${r.name}`,
    stars: r.stars,
    starSymbol: r.starSymbol,
    description: r.description
  };
}

export const normalizeCurrency = (gold: number = 0, silver: number = 0, copper: number = 0) => {
  const totalCopper = Math.max(0, (Math.floor(gold || 0) * 10000) + (Math.floor(silver || 0) * 100) + Math.floor(copper || 0));
  const g = Math.floor(totalCopper / 10000);
  const rem = totalCopper % 10000;
  const s = Math.floor(rem / 100);
  const c = rem % 100;
  return { gold: g, silver: s, copper: c, totalCopper };
};

export const CUSTOM_VALUE_PRESETS: { name: string; defaultValue: string }[] = [
  { name: 'Movimento', defaultValue: '12' },
  { name: 'Cansaço', defaultValue: '0/6' },
  { name: 'Carga', defaultValue: '120 kg' },
  { name: 'Usos', defaultValue: '3/3' },
  { name: 'Fôlego', defaultValue: '6/6' },
  { name: 'Bônus', defaultValue: '+1' },
];

export function sanitizeCustomValues(raw: unknown): ItemCustomValue[] {
  if (!raw) return [];

  if (Array.isArray(raw)) {
    const result: ItemCustomValue[] = [];
    raw.forEach((entry, idx) => {
      if (!entry || typeof entry !== 'object') return;
      const obj = entry as Record<string, unknown>;
      const name = String(obj.name ?? obj.label ?? obj.key ?? '').trim();
      const rawVal = obj.value ?? obj.val ?? obj.amount ?? '';
      const value =
        typeof rawVal === 'number' || typeof rawVal === 'boolean'
          ? String(rawVal)
          : String(rawVal ?? '').trim();
      if (!name || value === '') return;
      result.push({
        id: typeof obj.id === 'string' && obj.id ? obj.id : `cv_${idx}_${name.toLowerCase().replace(/\s+/g, '_')}`,
        name,
        value,
      });
    });
    return result;
  }

  if (typeof raw === 'object') {
    return Object.entries(raw as Record<string, unknown>)
      .map(([k, v], idx) => ({
        id: `cv_${idx}_${k.toLowerCase().replace(/\s+/g, '_')}`,
        name: String(k).trim(),
        value: typeof v === 'number' || typeof v === 'boolean' ? String(v) : String(v ?? '').trim(),
      }))
      .filter((entry) => entry.name && entry.value !== '');
  }

  return [];
}

/**
 * Lê automaticamente valores customizados do JSON do item em múltiplas convenções possíveis
 * (customValues, custom_values, customAttributes, stats).
 */
export function getItemCustomValues(item: any): { id: string; name: string; value: string }[] {
  if (!item || typeof item !== 'object') return [];
  const rawSource =
    item.customValues ??
    item.custom_values ??
    item.customAttributes ??
    item.customStats ??
    null;

  return sanitizeCustomValues(rawSource).map((entry, idx) => ({
    id: entry.id || `cv_${idx}`,
    name: entry.name,
    value: entry.value,
  }));
}
