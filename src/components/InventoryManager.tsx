import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  Sword, 
  Shield, 
  ShieldCheck, 
  Target, 
  Sparkles, 
  Package, 
  Plus, 
  Minus, 
  Trash2, 
  Dices, 
  Check, 
  Backpack, 
  Search, 
  X, 
  Coins, 
  FlaskConical, 
  Wrench, 
  Flame,
  Footprints,
  Shirt,
  Crown,
  Layers,
  ArrowRightLeft,
  Info,
  Scale,
  Edit3,
  ArrowUpDown,
  Grid,
  List,
  Sparkle,
  CircleDot,
  History,
  Archive,
  ChevronRight,
  MapPin,
  Boxes,
  User,
  Hammer,
  Shuffle
} from 'lucide-react';
import { 
  Inventory, 
  WeaponItem, 
  ArmorItem, 
  ProjectileItem, 
  AccessoryItem, 
  GeneralItem, 
  Currency,
  CurrencyTransaction,
  EquipmentSlot
} from '../types';
import { 
  resolveItemRarity, 
  ITEM_RARITIES, 
  ITEM_RARITY_LIST, 
  ItemRarityDefinition,
  resolveItemRarityByPA,
  getItemCraftingBudget,
  getMaxDrawbackPAReturn,
  GLOBAL_ABSOLUTE_LIMITS
} from '../utils/itemRarities';
import {
  ACCESSORY_UTIL_PROPERTIES,
  ArmorStatsDraft,
  DICE_STEPS,
  WeaponStatsDraft,
  computeArmorBuildPA,
  computeWeaponBuildPA,
  parseDamageFormula,
  randomizeAccessoryEffects,
  randomizeArmorBuild,
  randomizeWeaponBuild,
  stepFormulaDie,
  stepFormulaFlat,
  stepReachString,
} from '../utils/itemPaBuilder';
import { ConfirmModal } from './ui/ConfirmModal';
import { NumericInput } from './ui/NumericInput';

type Props = {
  inventory: Inventory;
  onUpdateInventory: (updater: (prev: Inventory) => Inventory) => void;
  readonly: boolean;
  onRollDamage: (
    name: string, 
    actionName: string, 
    formula: string, 
    damageType: string, 
    ap?: number, 
    precision?: number
  ) => void;
  onOpenCraftingGuide?: () => void;
};

export type AnyItem = 
  | GeneralItem 
  | WeaponItem 
  | ArmorItem 
  | ProjectileItem 
  | AccessoryItem;

export type SlotGroup = 'armor' | 'non_armor' | 'weapons' | 'etc';

// Definição dos Espaços de Equipamento Oficiais
export type SlotDefinition = {
  id: EquipmentSlot;
  group: SlotGroup;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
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
  { id: 'main_hand', group: 'weapons', label: 'Mão Principal (1M/2M)', icon: Sword, description: 'Arma principal (Uma Mão / Duas Mãos: espadas, machados, lanças, arcos ou adagas)' },
  { id: 'off_hand', group: 'weapons', label: 'Mão Secundária (1M/2M)', icon: ShieldCheck, description: 'Mão secundária (Uma Mão / Duas Mãos: escudo, arma secundária, adaga ou projétil)' },

  // 4 Espaços ETC / Acesso Rápido
  { id: 'etc_1', group: 'etc', label: 'ETC 1 (Rápido)', icon: Wrench, description: 'Espaço rápido 1 para ferramentas, poções, kits e miscelânea' },
  { id: 'etc_2', group: 'etc', label: 'ETC 2 (Rápido)', icon: FlaskConical, description: 'Espaço rápido 2 para poções, consumíveis e utilidades' },
  { id: 'etc_3', group: 'etc', label: 'ETC 3 (Rápido)', icon: Flame, description: 'Espaço rápido 3 para tochas, suprimentos e objetos de cena' },
  { id: 'etc_4', group: 'etc', label: 'ETC 4 (Rápido)', icon: Package, description: 'Espaço rápido 4 para itens diversos e miscelânea' },
];

export type EquipmentCategoryKey =
  | 'arma_1m'
  | 'arma_2m'
  | 'arma_distancia'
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

export interface EquipmentCategoryConfig {
  key: EquipmentCategoryKey;
  label: string;
  groupLabel: 'Armas' | 'Escudos' | 'Armaduras' | 'Acessórios' | 'ETC / MISC';
  kind: 'weapon' | 'armor' | 'accessory' | 'general';
  defaultSlot: EquipmentSlot;
  allowedSlots: EquipmentSlot[];
  icon: React.ComponentType<{ size?: number; className?: string }>;
  defaultWeight: number;
  description: string;
  presetTemplates: {
    name: string;
    weight: number;
    stars?: number;
    reach?: string;
    itemType?: GeneralItem['itemType'];
    thrustDmg?: string;
    thrustType?: string;
    thrustAP?: number;
    thrustPre?: number;
    swingDmg?: string;
    swingType?: string;
    swingAP?: number;
    swingPre?: number;
    slashing?: number;
    bludgeoning?: number;
    piercing?: number;
    coverage?: number;
    resistance?: number;
    durability?: number;
    effects?: string;
  }[];
}

export const EQUIPMENT_CATEGORIES: EquipmentCategoryConfig[] = [
  // 1. ARMAS
  {
    key: 'arma_1m',
    label: 'Arma de Uma Mão (1M)',
    groupLabel: 'Armas',
    kind: 'weapon',
    defaultSlot: 'main_hand',
    allowedSlots: ['main_hand', 'off_hand'],
    icon: Sword,
    defaultWeight: 1300,
    description: 'Espadas, adagas, machados e maças equilibradas (arquétipos 3★ = 0 PA e referências V2)',
    presetTemplates: [
      { name: 'Espada Reta Comum', weight: 1300, stars: 3, reach: '2', thrustDmg: '1d4', thrustType: 'per', thrustAP: 5, thrustPre: 1, swingDmg: '1d6', swingType: 'cor', swingAP: 6, swingPre: 0, resistance: 10, durability: 10 },
      { name: 'Adaga de Duelo', weight: 400, stars: 3, reach: '0', thrustDmg: '1d4', thrustType: 'per', thrustAP: 4, thrustPre: 2, swingDmg: '1d4', swingType: 'cor', swingAP: 5, swingPre: 1, resistance: 8, durability: 8 },
      { name: 'Machado de Batalha 1M', weight: 1650, stars: 3, reach: '2', thrustDmg: '1d4', thrustType: 'esm', thrustAP: 5, thrustPre: 0, swingDmg: '1d8', swingType: 'cor', swingAP: 7, swingPre: 0, resistance: 11, durability: 10 },
      { name: 'Maça Ferrada', weight: 1850, stars: 3, reach: '1', thrustDmg: '1d4', thrustType: 'esm', thrustAP: 5, thrustPre: 0, swingDmg: '1d8', swingType: 'esm', swingAP: 7, swingPre: 0, resistance: 12, durability: 12 },
      { name: 'Espada Longa Superior (5★)', weight: 1400, stars: 5, reach: '2', thrustDmg: '1d4', thrustType: 'per', thrustAP: 4, thrustPre: 2, swingDmg: '1d6', swingType: 'cor', swingAP: 6, swingPre: 0, resistance: 11, durability: 12 }
    ]
  },
  {
    key: 'arma_2m',
    label: 'Arma de Duas Mãos (2M)',
    groupLabel: 'Armas',
    kind: 'weapon',
    defaultSlot: 'main_hand',
    allowedSlots: ['main_hand'],
    icon: Sword,
    defaultWeight: 3000,
    description: 'Katanas, montantes, alabardas e martelos pesados calibrados no padrão V2',
    presetTemplates: [
      { name: 'Katana Comum', weight: 1150, stars: 3, reach: '2', thrustDmg: '1d4', thrustType: 'per', thrustAP: 5, thrustPre: 1, swingDmg: '1d6', swingType: 'cor', swingAP: 6, swingPre: 0, resistance: 10, durability: 10 },
      { name: 'Katana Obra-Prima (7★)', weight: 1100, stars: 7, reach: '2', thrustDmg: '1d4', thrustType: 'per', thrustAP: 4, thrustPre: 2, swingDmg: '1d8', swingType: 'cor', swingAP: 5, swingPre: 1, resistance: 13, durability: 14 },
      { name: 'Espadão Montante', weight: 3000, stars: 3, reach: '3', thrustDmg: '1d6', thrustType: 'per', thrustAP: 6, thrustPre: 0, swingDmg: '1d10', swingType: 'cor', swingAP: 8, swingPre: 0, resistance: 12, durability: 12 },
      { name: 'Alabarda de Infantaria', weight: 2800, stars: 3, reach: '4', thrustDmg: '1d8', thrustType: 'per', thrustAP: 6, thrustPre: 1, swingDmg: '1d8', swingType: 'cor', swingAP: 7, swingPre: 0, resistance: 12, durability: 10 },
      { name: 'Martelo de Guerra 2M', weight: 3400, stars: 3, reach: '3', thrustDmg: '1d6', thrustType: 'esm', thrustAP: 6, thrustPre: 0, swingDmg: '1d10', swingType: 'esm', swingAP: 8, swingPre: 0, resistance: 14, durability: 12 }
    ]
  },
  {
    key: 'arma_distancia',
    label: 'Arma à Distância / Disparo',
    groupLabel: 'Armas',
    kind: 'weapon',
    defaultSlot: 'main_hand',
    allowedSlots: ['main_hand', 'off_hand'],
    icon: Target,
    defaultWeight: 1350,
    description: 'Arcos curtos, arcos longos, bestas e fundas calibradas no padrão V2',
    presetTemplates: [
      { name: 'Arco Curto de Caça', weight: 900, stars: 3, reach: '25m', thrustDmg: '1d6', thrustType: 'per', thrustAP: 5, thrustPre: 1, swingDmg: '1d4', swingType: 'esm', swingAP: 3, swingPre: 0, resistance: 6, durability: 8 },
      { name: 'Arco Longo Recurvo', weight: 1350, stars: 3, reach: '45m', thrustDmg: '1d8', thrustType: 'per', thrustAP: 6, thrustPre: 1, swingDmg: '1d4', swingType: 'esm', swingAP: 4, swingPre: 0, resistance: 7, durability: 8 },
      { name: 'Besta Leve de Campo', weight: 2300, stars: 3, reach: '35m', thrustDmg: '1d8', thrustType: 'per', thrustAP: 6, thrustPre: 2, swingDmg: '1d4', swingType: 'esm', swingAP: 4, swingPre: 0, resistance: 9, durability: 10 },
      { name: 'Funda de Couro Trançado', weight: 250, stars: 3, reach: '15m', thrustDmg: '1d4', thrustType: 'esm', thrustAP: 4, thrustPre: 1, swingDmg: '1d4', swingType: 'esm', swingAP: 3, swingPre: 0, resistance: 6, durability: 8 }
    ]
  },

  // 2. ESCUDOS
  {
    key: 'escudo',
    label: 'Escudo (Defesa Secundária)',
    groupLabel: 'Escudos',
    kind: 'armor',
    defaultSlot: 'off_hand',
    allowedSlots: ['off_hand'],
    icon: ShieldCheck,
    defaultWeight: 3000,
    description: 'Broqueis (2 AP), escudos médios (3 AP) e escudos grandes (4 AP)',
    presetTemplates: [
      { name: 'Escudo Pequeno / Broquel', weight: 1200, stars: 3, slashing: 4, bludgeoning: 4, piercing: 4, coverage: 2, resistance: 7, durability: 6, effects: 'Bloqueio 2 AP' },
      { name: 'Escudo Médio de Infantaria', weight: 3000, stars: 3, slashing: 3, bludgeoning: 3, piercing: 3, coverage: 3, resistance: 10, durability: 8, effects: 'Bloqueio 3 AP' },
      { name: 'Escudo Médio Superior (5★)', weight: 3000, stars: 5, slashing: 3, bludgeoning: 3, piercing: 3, coverage: 3, resistance: 13, durability: 12, effects: 'Bloqueio 2 AP (-1 AP)' },
      { name: 'Escudo Grande / Pavês', weight: 5800, stars: 3, slashing: 2, bludgeoning: 2, piercing: 2, coverage: 4, resistance: 14, durability: 10, effects: 'Bloqueio 4 AP' }
    ]
  },

  // 3. ARMADURAS CORPORAIS (Divisores /N e Cobertura 0-5)
  {
    key: 'armadura_cabeca',
    label: 'Cabeça (Elmo / Capuz)',
    groupLabel: 'Armaduras',
    kind: 'armor',
    defaultSlot: 'head',
    allowedSlots: ['head'],
    icon: Crown,
    defaultWeight: 1800,
    description: 'Elmos com visor (Cob 5), coifas de malha e capuzes acolchoados',
    presetTemplates: [
      { name: 'Elmo Fechado com Viseira', weight: 2200, stars: 3, slashing: 2, bludgeoning: 3, piercing: 2, coverage: 5, resistance: 14, durability: 10 },
      { name: 'Coifa de Malha de Aço', weight: 1400, stars: 3, slashing: 2, bludgeoning: 5, piercing: 4, coverage: 4, resistance: 10, durability: 8 },
      { name: 'Capuz Acolchoado de Viagem', weight: 500, stars: 3, slashing: 3, bludgeoning: 3, piercing: 4, coverage: 2, resistance: 6, durability: 6 }
    ]
  },
  {
    key: 'armadura_ombros',
    label: 'Ombros (Hombreiras / Manto)',
    groupLabel: 'Armaduras',
    kind: 'armor',
    defaultSlot: 'shoulders',
    allowedSlots: ['shoulders'],
    icon: Shield,
    defaultWeight: 1500,
    description: 'Hombreiras de placas articuladas e mantos reforçados',
    presetTemplates: [
      { name: 'Hombreiras de Placas de Aço', weight: 1600, stars: 3, slashing: 2, bludgeoning: 3, piercing: 2, coverage: 4, resistance: 12, durability: 9 },
      { name: 'Manto de Guarda Acolchoado', weight: 900, stars: 3, slashing: 3, bludgeoning: 3, piercing: 4, coverage: 2, resistance: 7, durability: 6 }
    ]
  },
  {
    key: 'armadura_peitoral',
    label: 'Peitoral (Couraça / Cota / Gibão)',
    groupLabel: 'Armaduras',
    kind: 'armor',
    defaultSlot: 'chest',
    allowedSlots: ['chest'],
    icon: Shirt,
    defaultWeight: 6500,
    description: 'Proteção por divisor /N (/2 melhor, /5 pior) e Cobertura 0–5 por região',
    presetTemplates: [
      { name: 'Gibão Acolchoado', weight: 1800, stars: 3, slashing: 3, bludgeoning: 3, piercing: 4, coverage: 2, resistance: 8, durability: 6 },
      { name: 'Cota de Malha Comum', weight: 6500, stars: 3, slashing: 2, bludgeoning: 5, piercing: 4, coverage: 4, resistance: 12, durability: 10 },
      { name: 'Cota de Malha Superior (5★)', weight: 6500, stars: 5, slashing: 2, bludgeoning: 5, piercing: 3, coverage: 5, resistance: 15, durability: 10 },
      { name: 'Couraça de Placas Fechadas', weight: 9000, stars: 3, slashing: 2, bludgeoning: 3, piercing: 2, coverage: 5, resistance: 16, durability: 12, effects: 'Penalidade de Esquiva +1 AP' }
    ]
  },
  {
    key: 'armadura_pulsos',
    label: 'Pulsos (Braçadeiras)',
    groupLabel: 'Armaduras',
    kind: 'armor',
    defaultSlot: 'wrist',
    allowedSlots: ['wrist'],
    icon: ShieldCheck,
    defaultWeight: 600,
    description: 'Braçadeiras de aço e guardas de antebraço em couro',
    presetTemplates: [
      { name: 'Braçadeiras de Placas de Aço', weight: 800, stars: 3, slashing: 2, bludgeoning: 3, piercing: 2, coverage: 3, resistance: 11, durability: 8 },
      { name: 'Braceletes de Couro Batido', weight: 300, stars: 3, slashing: 3, bludgeoning: 4, piercing: 4, coverage: 2, resistance: 6, durability: 5 }
    ]
  },
  {
    key: 'armadura_maos',
    label: 'Mãos (Manoplas / Luvas)',
    groupLabel: 'Armaduras',
    kind: 'armor',
    defaultSlot: 'hands',
    allowedSlots: ['hands'],
    icon: Package,
    defaultWeight: 900,
    description: 'Manoplas articuladas de aço e luvas de couro reforçado',
    presetTemplates: [
      { name: 'Manoplas de Ferro Articuladas', weight: 1100, stars: 3, slashing: 2, bludgeoning: 3, piercing: 2, coverage: 4, resistance: 12, durability: 8 },
      { name: 'Luvas de Couro com Rebites', weight: 350, stars: 3, slashing: 3, bludgeoning: 4, piercing: 4, coverage: 2, resistance: 6, durability: 5 }
    ]
  },
  {
    key: 'armadura_cintura',
    label: 'Cintura (Cinto Tático)',
    groupLabel: 'Armaduras',
    kind: 'armor',
    defaultSlot: 'waist',
    allowedSlots: ['waist'],
    icon: Layers,
    defaultWeight: 600,
    description: 'Cintos com faixas metálicas e bolsas laterais',
    presetTemplates: [
      { name: 'Cinto Reforçado com Placas', weight: 600, stars: 3, slashing: 3, bludgeoning: 4, piercing: 4, coverage: 2, resistance: 8, durability: 6 }
    ]
  },
  {
    key: 'armadura_pernas',
    label: 'Pernas (Grevas / Perneiras)',
    groupLabel: 'Armaduras',
    kind: 'armor',
    defaultSlot: 'legs',
    allowedSlots: ['legs'],
    icon: Layers,
    defaultWeight: 3500,
    description: 'Grevas de placas, perneiras de malha e calças reforçadas',
    presetTemplates: [
      { name: 'Grevas de Placas Articuladas', weight: 4500, stars: 3, slashing: 2, bludgeoning: 3, piercing: 2, coverage: 4, resistance: 14, durability: 10 },
      { name: 'Perneiras de Malha de Aço', weight: 3000, stars: 3, slashing: 2, bludgeoning: 5, piercing: 4, coverage: 4, resistance: 11, durability: 8 },
      { name: 'Calças Acolchoadas de Caça', weight: 1500, stars: 3, slashing: 3, bludgeoning: 3, piercing: 4, coverage: 2, resistance: 7, durability: 6 }
    ]
  },
  {
    key: 'armadura_pes',
    label: 'Pés (Botas / Coturnos)',
    groupLabel: 'Armaduras',
    kind: 'armor',
    defaultSlot: 'feet',
    allowedSlots: ['feet'],
    icon: Footprints,
    defaultWeight: 1500,
    description: 'Sabatonas de placa e botas reforçadas de marcha',
    presetTemplates: [
      { name: 'Botas de Placa Reforçada', weight: 2000, stars: 3, slashing: 2, bludgeoning: 3, piercing: 2, coverage: 4, resistance: 12, durability: 8 },
      { name: 'Coturnos de Couro com Biqueira', weight: 1200, stars: 3, slashing: 3, bludgeoning: 3, piercing: 4, coverage: 2, resistance: 8, durability: 6 }
    ]
  },

  // 4. ACESSÓRIOS & MÁGICOS
  {
    key: 'acessorio_pescoco',
    label: 'Pescoço (Amuleto / Colar)',
    groupLabel: 'Acessórios',
    kind: 'accessory',
    defaultSlot: 'neck',
    allowedSlots: ['neck'],
    icon: Sparkles,
    defaultWeight: 50,
    description: 'Amuletos sagrados, colares e talismãs',
    presetTemplates: [
      { name: 'Talismã de Ferro Simples', weight: 50, stars: 3, effects: 'Item simbólico ou foco pessoal sem bônus mecânico (0 PA)' },
      { name: 'Amuleto de Precisão Condicional (4★)', weight: 50, stars: 4, effects: '+1 Precisão em ataque específico sob gatilho ritual (3 PA) + utilidade pontual (1 PA)' }
    ]
  },
  {
    key: 'acessorio_costas',
    label: 'Costas (Capa / Manto)',
    groupLabel: 'Acessórios',
    kind: 'accessory',
    defaultSlot: 'back',
    allowedSlots: ['back'],
    icon: Shield,
    defaultWeight: 500,
    description: 'Capas de viagem, mantos de camuflagem e vestes de proteção',
    presetTemplates: [
      { name: 'Capa de Lã Impermeável', weight: 650, stars: 3, effects: 'Proteção narrativa contra chuva e vento frio (0 PA)' },
      { name: 'Manto Sombrio Pontual (4★)', weight: 400, stars: 4, effects: 'Propriedade utilitária pontual em furtividade noturna (3 PA)' }
    ]
  },
  {
    key: 'acessorio_dedo',
    label: 'Dedo (Anel / Aliança)',
    groupLabel: 'Acessórios',
    kind: 'accessory',
    defaultSlot: 'finger',
    allowedSlots: ['finger'],
    icon: CircleDot,
    defaultWeight: 30,
    description: 'Anéis comuns, selos de clã e anéis arcanos',
    presetTemplates: [
      { name: 'Anel Comum / Selo de Clã', weight: 30, stars: 3, effects: 'Identificação pessoal ou sinete diplomático (0 PA)' },
      { name: 'Anel do Duelista (5★)', weight: 25, stars: 5, effects: '+1 Precisão em todos os ataques (8 PA) + utilidade pontual (1 PA)' }
    ]
  },
  {
    key: 'acessorio_reliquia',
    label: 'Berloque / Relíquia',
    groupLabel: 'Acessórios',
    kind: 'accessory',
    defaultSlot: 'trinket',
    allowedSlots: ['trinket'],
    icon: Sparkle,
    defaultWeight: 100,
    description: 'Relíquias místicas, focos espirituais e implementos rituais',
    presetTemplates: [
      { name: 'Fetiche Rúnico Comum', weight: 80, stars: 3, effects: 'Implemento ritual básico sem bônus numéricos (0 PA)' },
      { name: 'Relíquia Inquebrável (8★)', weight: 150, stars: 8, effects: 'Indestrutibilidade Física (24 PA) + foco utilitário (4 PA)' }
    ]
  },

  // 5. ETC / MISC (Consumíveis, Ferramentas, Suprimentos, Utilidades)
  {
    key: 'etc_misc',
    label: 'ETC / Miscelânea',
    groupLabel: 'ETC / MISC',
    kind: 'general',
    defaultSlot: 'etc_1',
    allowedSlots: ['etc_1', 'etc_2', 'etc_3', 'etc_4', 'waist', 'back', 'trinket', 'off_hand', 'main_hand'],
    icon: Wrench,
    defaultWeight: 300,
    description: 'Ferramentas, rações, poções, cordas, tochas e objetos utilitários diversos',
    presetTemplates: [
      { name: 'Kit de Primeiros Socorros', weight: 600, stars: 3, itemType: 'tool', effects: 'Ataduras limpas e antisséptico para estabilizar ferimentos' },
      { name: 'Ferramentas de Ladrão / Gazuas', weight: 450, stars: 3, itemType: 'tool', effects: 'Chaves de tensão e gazuas para Segurança / Mecanismos' },
      { name: 'Ração de Viagem & Cantil', weight: 800, stars: 3, itemType: 'supply', effects: 'Suprimentos para 1 dia de marcha' },
      { name: 'Corda de Cânhamo 15m & Gancho', weight: 1800, stars: 3, itemType: 'misc', effects: 'Suporta até 180kg em escaladas e ancoragem' },
      { name: 'Tocha / Lamparina a Óleo', weight: 400, stars: 3, itemType: 'supply', effects: 'Iluminação em raio de 6m' },
      { name: 'Pedra de Amolar & Óleo', weight: 300, stars: 3, itemType: 'tool', effects: 'Manutenção básica de lâminas e prevenção de ferrugem' },
      { name: 'Poção de Alívio Menor (4★)', weight: 250, stars: 4, itemType: 'consumable', effects: 'Uso único: alivia 1 ferimento simples ao ingerir' },
      { name: 'Objeto / Selo / Relíquia Menor', weight: 150, stars: 3, itemType: 'valuable', effects: 'Selo de passagem, mapa ou item diverso' }
    ]
  }
];

// Normalização para dados legados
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

// Dedução inteligente de slot caso o item não tenha um explicitamente configurado
export function inferItemSlot(item: AnyItem): EquipmentSlot {
  if (item.slot) return normalizeSlot(item.slot) || item.slot;
  if (item.category === 'general') return 'etc_1';
  const name = item.name.toLowerCase();
  const loc = (item.location || '').toLowerCase();

  // 1 Armaduras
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

  // 2 Não-Armaduras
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

  // 3 Armas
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

// Qualidade / Raridade canônica de 1★ a 9★ do Sistema Aurora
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

// Ícone visual representativo do item
export const ItemIcon: React.FC<{ item: AnyItem; size?: number; className?: string }> = ({ item, size = 18, className = '' }) => {
  const name = item.name.toLowerCase();

  if (item.category === 'weapon') {
    return <Sword size={size} className={className || 'text-amber-400'} />;
  }
  if (item.category === 'projectile') {
    return <Target size={size} className={className || 'text-emerald-400'} />;
  }
  if (item.category === 'armor') {
    if (name.includes('escudo')) return <ShieldCheck size={size} className={className || 'text-cyan-400'} />;
    if (name.includes('coifa') || name.includes('elmo')) return <Crown size={size} className={className || 'text-cyan-300'} />;
    if (name.includes('bota') || name.includes('calça')) return <Footprints size={size} className={className || 'text-amber-300'} />;
    return <Shirt size={size} className={className || 'text-cyan-400'} />;
  }
  if (item.category === 'accessory') {
    return <Sparkles size={size} className={className || 'text-violet-400'} />;
  }

  // Itens Gerais
  if (name.includes('poção') || name.includes('unguento') || name.includes('erva')) {
    return <FlaskConical size={size} className={className || 'text-pink-400'} />;
  }
  if (name.includes('tocha') || name.includes('pederneira') || name.includes('fogo')) {
    return <Flame size={size} className={className || 'text-orange-400'} />;
  }
  if (name.includes('ferramenta') || name.includes('corda') || name.includes('gancho')) {
    return <Wrench size={size} className={className || 'text-yellow-400'} />;
  }
  return <Package size={size} className={className || 'text-sky-400'} />;
};

// Tipo do Tooltip Flutuante
type HoveredTooltipState = 
  | { type: 'item'; item: AnyItem; x: number; y: number }
  | { type: 'slot'; slot: SlotDefinition; x: number; y: number }
  | null;

// Normalizador de moedas: 100 Cobre = 1 Prata (máx 99 Cobre), 100 Prata = 1 Ouro (máx 99 Prata)
export const normalizeCurrency = (gold: number = 0, silver: number = 0, copper: number = 0) => {
  const totalCopper = Math.max(0, (Math.floor(gold || 0) * 10000) + (Math.floor(silver || 0) * 100) + Math.floor(copper || 0));
  const g = Math.floor(totalCopper / 10000);
  const rem = totalCopper % 10000;
  const s = Math.floor(rem / 100);
  const c = rem % 100;
  return { gold: g, silver: s, copper: c, totalCopper };
};

export const InventoryManager: React.FC<Props> = ({
  inventory,
  onUpdateInventory,
  readonly,
  onRollDamage,
  onOpenCraftingGuide
}) => {
  // Estados de navegação e filtros
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<'all' | 'weapons' | 'armors' | 'projectiles' | 'accessories' | 'supplies' | 'misc'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [bagViewMode, setBagViewMode] = useState<'grid' | 'list'>('grid');
  const [sortOption, setSortOption] = useState<'default' | 'name' | 'rarity' | 'weight'>('default');
  
  // Hover & Tooltip flutuante de alta precisão
  const [hoveredTooltip, setHoveredTooltip] = useState<HoveredTooltipState>(null);
  const [selectedItem, setSelectedItem] = useState<AnyItem | null>(null);

  // Estado para modal de confirmação de ações destrutivas
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    itemName?: string;
    message: React.ReactNode;
    confirmLabel?: string;
    onConfirm: () => void;
  } | null>(null);

  // Estados do Armazém & Depósito de Itens
  const [isWarehouseModalOpen, setIsWarehouseModalOpen] = useState(false);
  const [warehouseSearchQuery, setWarehouseSearchQuery] = useState('');
  const [warehouseLocationFilter, setWarehouseLocationFilter] = useState<string>('all');
  const [storageDialogItem, setStorageDialogItem] = useState<AnyItem | null>(null);
  const [storageLocationInput, setStorageLocationInput] = useState<string>('Carroça');
  const [isPickingItemToStore, setIsPickingItemToStore] = useState(false);

  // Locais de armazenamento salvos e persistentes com histórico
  const [savedStorageLocations, setSavedStorageLocations] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('arcana_storage_locations');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return ['Carroça', 'Estalagem', 'Cofre', 'Esconderijo', 'Base / Torre'];
  });

  const persistStorageLocations = (locs: string[]) => {
    setSavedStorageLocations(locs);
    try {
      localStorage.setItem('arcana_storage_locations', JSON.stringify(locs));
    } catch (e) {}
  };

  const addStorageLocation = (loc: string) => {
    const trimmed = loc.trim();
    if (!trimmed) return;
    if (!savedStorageLocations.some(l => l.toLowerCase() === trimmed.toLowerCase())) {
      const updated = [...savedStorageLocations, trimmed];
      persistStorageLocations(updated);
    }
  };

  const removeStorageLocation = (locToRemove: string) => {
    const updated = savedStorageLocations.filter(l => l.toLowerCase() !== locToRemove.toLowerCase());
    persistStorageLocations(updated.length > 0 ? updated : ['Carroça']);
  };

  const requestRemoveStorageLocation = (locToRemove: string) => {
    setConfirmDialog({
      title: 'Remover Local Salvo',
      itemName: locToRemove,
      message: (
        <>
          Deseja remover <strong className="text-amber-300">{locToRemove}</strong> da lista de sugestões de armazenamento?
        </>
      ),
      confirmLabel: 'Remover Local',
      onConfirm: () => removeStorageLocation(locToRemove),
    });
  };

  // Modal para escolher item a equipar em um slot do Paperdoll
  const [slotPickerTarget, setSlotPickerTarget] = useState<EquipmentSlot | null>(null);

  // Modal de Consulta Rápida de PA e Orçamentos
  const [showPaQuickTable, setShowPaQuickTable] = useState(false);

  // Modal de Adicionar Novo Item (Ponto Zero V2 = 3★ Comum, 0 PA)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newCategory, setNewCategory] = useState<'general' | 'weapon' | 'armor' | 'projectile' | 'accessory'>('general');
  const [newGeneralItemType, setNewGeneralItemType] = useState<GeneralItem['itemType']>('supply');
  const [newItemName, setNewItemName] = useState('');
  const [newItemSlot, setNewItemSlot] = useState<EquipmentSlot>('etc_1');
  const [newItemWeight, setNewItemWeight] = useState(1000);
  const [newItemSize, setNewItemSize] = useState('m');
  const [newItemDestination, setNewItemDestination] = useState<'bag' | 'equipped' | 'stored'>('bag');
  const [newItemStorageLocation, setNewItemStorageLocation] = useState<string>('Carroça');
  const [newItemQuantity, setNewItemQuantity] = useState(1);
  const [newItemExtras, setNewItemExtras] = useState('');
  const [newItemMagicalEffect, setNewItemMagicalEffect] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemStars, setNewItemStars] = useState<number>(3);
  const [newItemPaSpent, setNewItemPaSpent] = useState<number>(0);
  const [ignoreMagicInPA, setIgnoreMagicInPA] = useState<boolean>(true);
  const [allowDrawbacksInRandomizer, setAllowDrawbacksInRandomizer] = useState<boolean>(false);
  const [magicPaReserve, setMagicPaReserve] = useState<number>(0);
  const [accessoryManualPa, setAccessoryManualPa] = useState<number>(0);

  // Estados específicos de arma / armadura / projétil (padrão 3★ V2)
  const [weaponThrustDmg, setWeaponThrustDmg] = useState('1d4');
  const [weaponThrustType, setWeaponThrustType] = useState('per');
  const [weaponThrustAP, setWeaponThrustAP] = useState(5);
  const [weaponThrustPre, setWeaponThrustPre] = useState(1);
  const [weaponSwingDmg, setWeaponSwingDmg] = useState('1d6');
  const [weaponSwingType, setWeaponSwingType] = useState('cor');
  const [weaponSwingAP, setWeaponSwingAP] = useState(6);
  const [weaponSwingPre, setWeaponSwingPre] = useState(0);
  const [weaponReach, setWeaponReach] = useState('2');
  const [weaponResistance, setWeaponResistance] = useState(10);
  const [weaponDurability, setWeaponDurability] = useState(10);

  const [armorSlashing, setArmorSlashing] = useState(3);
  const [armorBludgeoning, setArmorBludgeoning] = useState(3);
  const [armorPiercing, setArmorPiercing] = useState(4);
  const [armorCoverage, setArmorCoverage] = useState(2);
  const [armorResistance, setArmorResistance] = useState(10);
  const [armorDurability, setArmorDurability] = useState(8);

  const [projDmg, setProjDmg] = useState('1d6');
  const [projType, setProjType] = useState('per');
  const [projAP, setProjAP] = useState(5);
  const [projPre, setProjPre] = useState(1);

  // Modal de Edição de Item Existente
  const [editingItem, setEditingItem] = useState<AnyItem | null>(null);

  // Sistema de Categorias Pré-configuradas de Equipamentos & Parsing
  const [selectedEquipCategoryKey, setSelectedEquipCategoryKey] = useState<EquipmentCategoryKey>('arma_1m');

  // Modal Simples de Movimentação de Moedas & Histórico
  const [isCurrencyModalOpen, setIsCurrencyModalOpen] = useState(false);
  const [moveOpType, setMoveOpType] = useState<'income' | 'expense'>('income');
  const [moveGold, setMoveGold] = useState<number | ''>('');
  const [moveSilver, setMoveSilver] = useState<number | ''>('');
  const [moveCopper, setMoveCopper] = useState<number | ''>('');
  const [moveReason, setMoveReason] = useState<string>('');
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  // Fallbacks de segurança e Moeda Normalizada (100 Cobre = 1 Prata, 100 Prata = 1 Ouro)
  const rawCurrency: Currency = inventory.currency || { gold: 0, silver: 0, copper: 0, gems: '' };
  const normalizedCurrency = useMemo(() => {
    const totalCopper = Math.max(0, (Math.floor(rawCurrency.gold || 0) * 10000) + (Math.floor(rawCurrency.silver || 0) * 100) + Math.floor(rawCurrency.copper || 0));
    const g = Math.floor(totalCopper / 10000);
    const rem = totalCopper % 10000;
    const s = Math.floor(rem / 100);
    const c = rem % 100;
    return { gold: g, silver: s, copper: c, totalCopper };
  }, [rawCurrency.gold, rawCurrency.silver, rawCurrency.copper]);

  const currency: Currency = {
    ...rawCurrency,
    gold: normalizedCurrency.gold,
    silver: normalizedCurrency.silver,
    copper: normalizedCurrency.copper
  };
  const generalItems: GeneralItem[] = inventory.generalItems || [];
  const weapons: WeaponItem[] = inventory.weapons || [];
  const armors: ArmorItem[] = inventory.armors || [];
  const projectiles: ProjectileItem[] = inventory.projectiles || [];
  const accessories: AccessoryItem[] = inventory.accessories || [];

  // Lista unificada de todos os itens
  const allItems: AnyItem[] = useMemo(() => {
    return [
      ...weapons,
      ...armors,
      ...projectiles,
      ...accessories,
      ...generalItems
    ];
  }, [weapons, armors, projectiles, accessories, generalItems]);

  // Mapa de itens atualmente equipados em cada Slot
  const equippedBySlot = useMemo(() => {
    const map = new Map<EquipmentSlot, AnyItem>();
    
    weapons.filter(w => w.equipped).forEach(w => {
      const slot = inferItemSlot(w);
      if (!map.has(slot)) map.set(slot, w);
    });

    armors.filter(a => a.equipped).forEach(a => {
      const slot = inferItemSlot(a);
      if (!map.has(slot)) map.set(slot, a);
    });

    projectiles.filter(p => p.equipped).forEach(p => {
      const slot = inferItemSlot(p);
      if (!map.has(slot)) map.set(slot, p);
    });

    accessories.filter(acc => acc.equipped).forEach(acc => {
      const slot = inferItemSlot(acc);
      if (!map.has(slot)) map.set(slot, acc);
    });

    generalItems.filter(g => g.equipped).forEach(g => {
      const slot = inferItemSlot(g);
      if (!map.has(slot)) map.set(slot, g);
    });

    return map;
  }, [weapons, armors, projectiles, accessories, generalItems]);

  // Resumo de carga e defesas ativas
  const { totalWeightG, equippedWeightG, storedWeightG, warehouseWeightG, activeDefense } = useMemo(() => {
    let totalG = 0;
    let equippedG = 0;
    let warehouseG = 0;
    let sumSlashing = 0;
    let sumBludgeoning = 0;
    let sumPiercing = 0;
    let maxCoverage = 0;
    let maxResistance = 0;
    let equippedArmorCount = 0;

    allItems.forEach(item => {
      const qty = 'quantity' in item && typeof item.quantity === 'number' ? item.quantity : 1;
      const weight = (item.weight || 0) * qty;

      // Se o item estiver armazenado no Armazém, NÃO conta na carga do personagem!
      if (item.stored) {
        warehouseG += weight;
        return;
      }

      totalG += weight;

      if (item.equipped) {
        equippedG += weight;
        if (item.category === 'armor') {
          equippedArmorCount++;
          sumSlashing += Number(item.slashing) || 0;
          sumBludgeoning += Number(item.bludgeoning) || 0;
          sumPiercing += Number(item.piercing) || 0;
          maxCoverage = Math.max(maxCoverage, Number(item.coverage) || 0);
          maxResistance = Math.max(maxResistance, Number(item.resistance) || 0);
        }
      }
    });

    return {
      totalWeightG: totalG,
      equippedWeightG: equippedG,
      storedWeightG: Math.max(0, totalG - equippedG),
      warehouseWeightG: warehouseG,
      activeDefense: {
        count: equippedArmorCount,
        sumSlashing,
        sumBludgeoning,
        sumPiercing,
        maxCoverage,
        maxResistance
      }
    };
  }, [allItems]);

  // Itens guardados no Armazém / Depósito (isentos do peso da carga)
  const warehouseItems = useMemo(() => {
    return allItems.filter(item => item.stored === true);
  }, [allItems]);

  // Locais conhecidos onde há itens guardados ou salvos
  const availableLocations = useMemo(() => {
    const locSet = new Set<string>();
    warehouseItems.forEach(item => {
      const loc = (item.storageLocation || item.location || '').trim();
      if (loc && loc.toLowerCase() !== 'mochila' && loc.toLowerCase() !== 'equipado') {
        locSet.add(loc);
      }
    });
    savedStorageLocations.forEach(loc => {
      const trimmed = loc.trim();
      if (trimmed && trimmed.toLowerCase() !== 'mochila' && trimmed.toLowerCase() !== 'equipado') {
        locSet.add(trimmed);
      }
    });
    return Array.from(locSet);
  }, [warehouseItems, savedStorageLocations]);

  // Filtragem e busca dos itens do Armazém
  const filteredWarehouseItems = useMemo(() => {
    let list = warehouseItems;
    if (warehouseLocationFilter !== 'all') {
      list = list.filter(item => (item.storageLocation || item.location || '').trim().toLowerCase() === warehouseLocationFilter.toLowerCase());
    }
    if (warehouseSearchQuery.trim()) {
      const q = warehouseSearchQuery.toLowerCase();
      list = list.filter(item => {
        const matchName = item.name.toLowerCase().includes(q);
        const matchLoc = (item.storageLocation || item.location || '').toLowerCase().includes(q);
        const matchDesc = 'description' in item && typeof item.description === 'string' && item.description.toLowerCase().includes(q);
        return matchName || matchLoc || matchDesc;
      });
    }
    return list;
  }, [warehouseItems, warehouseLocationFilter, warehouseSearchQuery]);

  const formatWeight = (g: number) => {
    if (g >= 1000) {
      return `${(g / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 })} kg`;
    }
    return `${g} g`;
  };

  // Filtragem e Ordenação da Mochila WoW (apenas itens NÃO armazenados no Armazém)
  const bagItems = useMemo(() => {
    let list = allItems.filter(item => {
      // Itens no armazém não ficam na mochila ativa
      if (item.stored) return false;

      if (activeCategoryFilter === 'weapons' && item.category !== 'weapon') return false;
      if (activeCategoryFilter === 'armors' && item.category !== 'armor') return false;
      if (activeCategoryFilter === 'projectiles' && item.category !== 'projectile') return false;
      if (activeCategoryFilter === 'accessories' && item.category !== 'accessory') return false;
      if (activeCategoryFilter === 'supplies') {
        if (item.category !== 'general') return false;
        const isMiscType = item.itemType === 'misc' || item.itemType === 'tool' || item.itemType === 'valuable';
        if (isMiscType) return false;
      }
      if (activeCategoryFilter === 'misc') {
        if (item.category !== 'general') return false;
        const isMiscType = item.itemType === 'misc' || item.itemType === 'tool' || item.itemType === 'valuable';
        if (!isMiscType) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = item.name.toLowerCase().includes(q);
        const matchLoc = (item.location || '').toLowerCase().includes(q);
        const matchDesc = 'description' in item && typeof item.description === 'string' && item.description.toLowerCase().includes(q);
        const matchExtras = 'extras' in item && typeof item.extras === 'string' && item.extras.toLowerCase().includes(q);
        return matchName || matchLoc || matchDesc || matchExtras;
      }

      return true;
    });

    if (sortOption === 'name') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortOption === 'weight') {
      list = [...list].sort((a, b) => (b.weight || 0) - (a.weight || 0));
    } else if (sortOption === 'rarity') {
      const rarityRank = (it: AnyItem) => getItemRarity(it).stars;
      list = [...list].sort((a, b) => rarityRank(b) - rarityRank(a));
    }

    return list;
  }, [allItems, activeCategoryFilter, searchQuery, sortOption]);

  // Ações de Armazenamento / Depósito
  const sendItemToStorage = (item: AnyItem, targetLocation: string = 'Carroça') => {
    const finalLocation = targetLocation.trim() || 'Carroça';
    addStorageLocation(finalLocation);
    onUpdateInventory(prev => {
      const updateList = (list: any[]) => {
        return list.map(it => {
          if (it.id === item.id) {
            return {
              ...it,
              stored: true,
              storageLocation: finalLocation,
              location: finalLocation,
              equipped: false
            };
          }
          return it;
        });
      };

      return {
        ...prev,
        weapons: updateList(prev.weapons || []),
        armors: updateList(prev.armors || []),
        projectiles: updateList(prev.projectiles || []),
        accessories: updateList(prev.accessories || []),
        generalItems: updateList(prev.generalItems || [])
      };
    });

    if (selectedItem?.id === item.id) {
      setSelectedItem(prev => prev ? { ...prev, stored: true, storageLocation: finalLocation, location: finalLocation, equipped: false } : null);
    }
    setStorageDialogItem(null);
  };

  const retrieveItemFromStorage = (item: AnyItem) => {
    onUpdateInventory(prev => {
      const updateList = (list: any[]) => {
        return list.map(it => {
          if (it.id === item.id) {
            return {
              ...it,
              stored: false,
              location: 'Mochila'
            };
          }
          return it;
        });
      };

      return {
        ...prev,
        weapons: updateList(prev.weapons || []),
        armors: updateList(prev.armors || []),
        projectiles: updateList(prev.projectiles || []),
        accessories: updateList(prev.accessories || []),
        generalItems: updateList(prev.generalItems || [])
      };
    });

    if (selectedItem?.id === item.id) {
      setSelectedItem(prev => prev ? { ...prev, stored: false, location: 'Mochila' } : null);
    }
    setStorageDialogItem(null);
  };

  // Equipar diretamente do armazém no personagem:
  // Se já havia um item equipado nesse slot, o antigo vai para a MOCHILA (não para o armazém)
  const equipItemDirectlyFromStorage = (item: AnyItem) => {
    const targetSlot = inferItemSlot(item);
    onUpdateInventory(prev => {
      const processList = (list: any[]) => {
        return list.map(it => {
          if (it.equipped && inferItemSlot(it) === targetSlot && it.id !== item.id) {
            // Desequipa para a mochila do personagem, não para o armazém!
            return {
              ...it,
              equipped: false,
              location: 'Mochila',
              stored: false,
              storageLocation: undefined
            };
          }
          if (it.id === item.id) {
            // O item do armazém agora fica equipado no corpo
            return {
              ...it,
              equipped: true,
              slot: targetSlot,
              location: 'Equipado',
              stored: false,
              storageLocation: undefined
            };
          }
          return it;
        });
      };

      return {
        ...prev,
        weapons: processList(prev.weapons || []),
        armors: processList(prev.armors || []),
        projectiles: processList(prev.projectiles || []),
        accessories: processList(prev.accessories || []),
        generalItems: processList(prev.generalItems || [])
      };
    });

    if (selectedItem?.id === item.id) {
      setSelectedItem(prev => prev ? { ...prev, equipped: true, slot: targetSlot, stored: false, location: 'Equipado' } : null);
    }
  };

  const updateItemStorageLocation = (item: AnyItem, newLoc: string) => {
    const finalLocation = newLoc.trim() || 'Armazém';
    addStorageLocation(finalLocation);
    onUpdateInventory(prev => {
      const updateList = (list: any[]) => {
        return list.map(it => {
          if (it.id === item.id) {
            return {
              ...it,
              storageLocation: finalLocation,
              location: finalLocation
            };
          }
          return it;
        });
      };

      return {
        ...prev,
        weapons: updateList(prev.weapons || []),
        armors: updateList(prev.armors || []),
        projectiles: updateList(prev.projectiles || []),
        accessories: updateList(prev.accessories || []),
        generalItems: updateList(prev.generalItems || [])
      };
    });

    if (selectedItem?.id === item.id) {
      setSelectedItem(prev => prev ? { ...prev, storageLocation: finalLocation, location: finalLocation } : null);
    }
  };

  const totalBagSlots = Math.max(24, Math.ceil((bagItems.length + 4) / 4) * 4);
  const bagSlotsArray = Array.from({ length: totalBagSlots });

  // ---------------------------------------------------------------------------
  // AÇÕES: EQUIPAR / DESEQUIPAR / SWAP DE ITENS
  // ---------------------------------------------------------------------------
  const equipItemToSlot = (item: AnyItem, targetSlot: EquipmentSlot) => {
    onUpdateInventory(prev => {
      const desequipPrev = (list: any[]) => {
        return list.map(it => {
          if (it.equipped && (inferItemSlot(it) === targetSlot) && it.id !== item.id) {
            return { ...it, equipped: false, location: 'Mochila' };
          }
          if (it.id === item.id) {
            return { ...it, equipped: true, slot: targetSlot, location: 'Equipado' };
          }
          return it;
        });
      };

      return {
        ...prev,
        weapons: desequipPrev(prev.weapons || []),
        armors: desequipPrev(prev.armors || []),
        projectiles: desequipPrev(prev.projectiles || []),
        accessories: desequipPrev(prev.accessories || []),
        generalItems: desequipPrev(prev.generalItems || [])
      };
    });

    setSlotPickerTarget(null);
    if (selectedItem?.id === item.id) {
      setSelectedItem(prev => prev ? { ...prev, equipped: true, slot: targetSlot } : null);
    }
  };

  const unequipItem = (item: AnyItem) => {
    onUpdateInventory(prev => {
      const unequipFromList = (list: any[]) => {
        return list.map(it => {
          if (it.id === item.id) {
            return { ...it, equipped: false, location: 'Mochila' };
          }
          return it;
        });
      };

      return {
        ...prev,
        weapons: unequipFromList(prev.weapons || []),
        armors: unequipFromList(prev.armors || []),
        projectiles: unequipFromList(prev.projectiles || []),
        accessories: unequipFromList(prev.accessories || []),
        generalItems: unequipFromList(prev.generalItems || [])
      };
    });

    if (selectedItem?.id === item.id) {
      setSelectedItem(prev => prev ? { ...prev, equipped: false, location: 'Mochila' } : null);
    }
  };

  const toggleEquipAuto = (item: AnyItem) => {
    if (item.equipped) {
      unequipItem(item);
    } else {
      let slot = inferItemSlot(item);
      if (item.category === 'general' && !item.slot) {
        const etcOrder: EquipmentSlot[] = ['etc_1', 'etc_2', 'etc_3', 'etc_4'];
        const freeEtc = etcOrder.find(s => !equippedBySlot.has(s));
        slot = freeEtc || 'etc_1';
      }
      equipItemToSlot(item, slot);
    }
  };

  const deleteItem = (item: AnyItem) => {
    onUpdateInventory(prev => {
      const categoryKey = item.category === 'general' ? 'generalItems'
        : item.category === 'weapon' ? 'weapons'
        : item.category === 'armor' ? 'armors'
        : item.category === 'projectile' ? 'projectiles'
        : 'accessories';

      return {
        ...prev,
        [categoryKey]: ((prev[categoryKey] as any[]) || []).filter(it => it.id !== item.id)
      };
    });

    if (selectedItem?.id === item.id) setSelectedItem(null);
    if (hoveredTooltip?.type === 'item' && hoveredTooltip.item.id === item.id) {
      setHoveredTooltip(null);
    }
  };

  const requestDeleteItem = (item: AnyItem) => {
    setConfirmDialog({
      title: 'Excluir Equipamento / Item',
      itemName: item.name,
      message: (
        <>
          Tem certeza que deseja excluir permanentemente <strong className="text-rose-300">{item.name}</strong> do inventário? Esta ação não pode ser desfeita.
        </>
      ),
      confirmLabel: 'Excluir Item',
      onConfirm: () => deleteItem(item),
    });
  };

  const adjustQuantity = (item: AnyItem, delta: number) => {
    onUpdateInventory(prev => {
      if (item.category === 'general') {
        return {
          ...prev,
          generalItems: (prev.generalItems || []).map(g => {
            if (g.id !== item.id) return g;
            return { ...g, quantity: Math.max(0, (g.quantity || 1) + delta) };
          })
        };
      }
      if (item.category === 'projectile') {
        return {
          ...prev,
          projectiles: (prev.projectiles || []).map(p => {
            if (p.id !== item.id) return p;
            return { ...p, quantity: Math.max(0, p.quantity + delta) };
          })
        };
      }
      return prev;
    });
  };

  const adjustArmorDurability = (armorId: string, delta: number) => {
    onUpdateInventory(prev => ({
      ...prev,
      armors: (prev.armors || []).map(a => {
        if (a.id !== armorId) return a;
        return {
          ...a,
          durabilityCurrent: Math.max(0, Math.min(a.durabilityMax, a.durabilityCurrent + delta))
        };
      })
    }));
  };

  const adjustWeaponDurability = (weaponId: string, delta: number) => {
    onUpdateInventory(prev => ({
      ...prev,
      weapons: (prev.weapons || []).map(w => {
        if (w.id !== weaponId) return w;
        const max = w.durabilityMax ?? 10;
        const current = w.durabilityCurrent ?? max;
        return {
          ...w,
          durabilityMax: max,
          durabilityCurrent: Math.max(0, Math.min(max, current + delta))
        };
      })
    }));
  };

  const recordTransaction = (coin: 'gold' | 'silver' | 'copper', delta: number, reason?: string) => {
    onUpdateInventory(prev => {
      const cur = prev.currency || { gold: 0, silver: 0, copper: 0, gems: '', history: [] };
      const currentNorm = normalizeCurrency(cur.gold || 0, cur.silver || 0, cur.copper || 0);

      const deltaCopper = coin === 'gold' ? delta * 10000 : coin === 'silver' ? delta * 100 : delta;
      const nextTotalCopper = Math.max(0, currentNorm.totalCopper + deltaCopper);
      const nextNorm = normalizeCurrency(0, 0, nextTotalCopper);

      if (nextNorm.totalCopper === currentNorm.totalCopper) return prev;

      const isInc = delta > 0;
      const coinLabel = coin === 'gold' ? 'Ouro' : coin === 'silver' ? 'Prata' : 'Cobre';
      const newTx: CurrencyTransaction = {
        id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        type: isInc ? 'income' : 'expense',
        amount: Math.abs(delta),
        coin,
        reason: reason || (isInc ? `Incremento de ${coinLabel}` : `Decremento de ${coinLabel}`),
        timestamp: Date.now()
      };

      const updatedHistory = [newTx, ...(cur.history || [])].slice(0, 30);

      return {
        ...prev,
        currency: {
          ...cur,
          gold: nextNorm.gold,
          silver: nextNorm.silver,
          copper: nextNorm.copper,
          history: updatedHistory
        }
      };
    });
  };

  const updateCurrency = (coin: 'gold' | 'silver' | 'copper', delta: number) => {
    recordTransaction(coin, delta);
  };

  const handleConfirmCurrencyMovement = () => {
    const isInc = moveOpType === 'income';
    const g = typeof moveGold === 'number' ? moveGold : 0;
    const s = typeof moveSilver === 'number' ? moveSilver : 0;
    const c = typeof moveCopper === 'number' ? moveCopper : 0;

    if (g === 0 && s === 0 && c === 0) {
      setIsCurrencyModalOpen(false);
      return;
    }

    onUpdateInventory(prev => {
      const cur = prev.currency || { gold: 0, silver: 0, copper: 0, gems: '', history: [] };
      const currentNorm = normalizeCurrency(cur.gold || 0, cur.silver || 0, cur.copper || 0);

      const deltaCopper = (isInc ? 1 : -1) * ((g * 10000) + (s * 100) + c);
      const nextTotalCopper = Math.max(0, currentNorm.totalCopper + deltaCopper);
      const nextNorm = normalizeCurrency(0, 0, nextTotalCopper);

      if (nextNorm.totalCopper === currentNorm.totalCopper) {
        return prev;
      }

      const txs: CurrencyTransaction[] = [];
      const parts: string[] = [];
      if (g > 0) parts.push(`${g} O`);
      if (s > 0) parts.push(`${s} P`);
      if (c > 0) parts.push(`${c} C`);

      const summaryText = parts.join(', ');
      const txReason = moveReason.trim() || (isInc ? `Entrada: ${summaryText}` : `Saída: ${summaryText}`);

      txs.push({
        id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        type: isInc ? 'income' : 'expense',
        amount: g > 0 ? g : s > 0 ? s : c,
        coin: g > 0 ? 'gold' : s > 0 ? 'silver' : 'copper',
        reason: txReason,
        timestamp: Date.now()
      });

      const updatedHistory = [...txs, ...(cur.history || [])].slice(0, 30);

      return {
        ...prev,
        currency: {
          ...cur,
          gold: nextNorm.gold,
          silver: nextNorm.silver,
          copper: nextNorm.copper,
          history: updatedHistory
        }
      };
    });

    setMoveGold('');
    setMoveSilver('');
    setMoveCopper('');
    setMoveReason('');
    setIsCurrencyModalOpen(false);
  };

  const recentTransactions = useMemo(() => {
    return (currency.history || []).slice(0, 3);
  }, [currency.history]);

  useEffect(() => {
    const handleTouch = () => {
      setHoveredTooltip(null);
    };
    window.addEventListener('touchstart', handleTouch, { passive: true });
    return () => window.removeEventListener('touchstart', handleTouch);
  }, []);

  const handleSelectEquipCategory = (catKey: EquipmentCategoryKey) => {
    setSelectedEquipCategoryKey(catKey);
    const cat = EQUIPMENT_CATEGORIES.find(c => c.key === catKey);
    if (!cat) return;
    setNewCategory(cat.kind);
    setNewItemSlot(cat.defaultSlot);
    setNewItemWeight(cat.defaultWeight);
    if (cat.kind === 'general') {
      setNewGeneralItemType('misc');
    }
    if (cat.presetTemplates.length > 0) {
      applyPresetTemplate(cat.presetTemplates[0]);
    }
  };

  const applyPresetTemplate = (preset: typeof EQUIPMENT_CATEGORIES[0]['presetTemplates'][0]) => {
    setNewItemName(preset.name);
    setNewItemWeight(preset.weight);
    const presetStars = preset.stars ?? 3;
    const presetPa = getItemCraftingBudget(presetStars).pa;
    setNewItemStars(presetStars);
    setNewItemPaSpent(presetPa);
    setAccessoryManualPa(presetPa);
    if (preset.itemType) setNewGeneralItemType(preset.itemType);
    if (preset.reach) setWeaponReach(preset.reach);
    if (preset.thrustDmg) setWeaponThrustDmg(preset.thrustDmg);
    if (preset.thrustType) setWeaponThrustType(preset.thrustType);
    if (preset.thrustAP !== undefined) setWeaponThrustAP(preset.thrustAP);
    if (preset.thrustPre !== undefined) setWeaponThrustPre(preset.thrustPre);
    if (preset.swingDmg) setWeaponSwingDmg(preset.swingDmg);
    if (preset.swingType) setWeaponSwingType(preset.swingType);
    if (preset.swingAP !== undefined) setWeaponSwingAP(preset.swingAP);
    if (preset.swingPre !== undefined) setWeaponSwingPre(preset.swingPre);
    if (preset.slashing !== undefined) setArmorSlashing(preset.slashing);
    if (preset.bludgeoning !== undefined) setArmorBludgeoning(preset.bludgeoning);
    if (preset.piercing !== undefined) setArmorPiercing(preset.piercing);
    if (preset.coverage !== undefined) setArmorCoverage(preset.coverage);
    if (preset.resistance !== undefined) {
      setWeaponResistance(preset.resistance);
      setArmorResistance(preset.resistance);
    }
    if (preset.durability !== undefined) {
      setWeaponDurability(preset.durability);
      setArmorDurability(preset.durability);
    }
    setNewItemExtras(preset.effects || '');
  };

  // Base 3★ (0 PA) da categoria selecionada e cálculo ao vivo de PA
  const paCalcState = useMemo(() => {
    const currentCat = EQUIPMENT_CATEGORIES.find(c => c.key === selectedEquipCategoryKey) || EQUIPMENT_CATEGORIES[0];
    const zeroPreset = currentCat.presetTemplates.find(p => (p.stars ?? 3) === 3) || currentCat.presetTemplates[0];
    const kind = currentCat.kind;

    const baseWeapon: WeaponStatsDraft = {
      thrustDmg: zeroPreset?.thrustDmg || '1d4',
      thrustAP: zeroPreset?.thrustAP ?? 5,
      thrustPre: zeroPreset?.thrustPre ?? 1,
      swingDmg: zeroPreset?.swingDmg || '1d6',
      swingAP: zeroPreset?.swingAP ?? 6,
      swingPre: zeroPreset?.swingPre ?? 0,
      reach: zeroPreset?.reach || '2',
      resistance: zeroPreset?.resistance ?? 10,
      durability: zeroPreset?.durability ?? 10,
    };

    const currentWeapon: WeaponStatsDraft = {
      thrustDmg: weaponThrustDmg,
      thrustAP: Number(weaponThrustAP) || 1,
      thrustPre: Number(weaponThrustPre) || 0,
      swingDmg: weaponSwingDmg,
      swingAP: Number(weaponSwingAP) || 1,
      swingPre: Number(weaponSwingPre) || 0,
      reach: weaponReach,
      resistance: Number(weaponResistance) || 0,
      durability: Number(weaponDurability) || 0,
    };

    const baseArmor: ArmorStatsDraft = {
      slashing: zeroPreset?.slashing ?? 3,
      bludgeoning: zeroPreset?.bludgeoning ?? 3,
      piercing: zeroPreset?.piercing ?? 4,
      coverage: zeroPreset?.coverage ?? 2,
      resistance: zeroPreset?.resistance ?? 10,
      durability: zeroPreset?.durability ?? 8,
    };

    const currentArmor: ArmorStatsDraft = {
      slashing: Number(armorSlashing) || 5,
      bludgeoning: Number(armorBludgeoning) || 5,
      piercing: Number(armorPiercing) || 5,
      coverage: Number(armorCoverage) || 0,
      resistance: Number(armorResistance) || 0,
      durability: Number(armorDurability) || 0,
    };

    const breakdown = kind === 'weapon'
      ? computeWeaponBuildPA(currentWeapon, baseWeapon, newItemStars)
      : kind === 'armor'
        ? computeArmorBuildPA(currentArmor, baseArmor, newItemStars)
        : {
            positivePA: Math.max(0, accessoryManualPa),
            creditPA: Math.min(0, accessoryManualPa),
            netPA: accessoryManualPa,
            overDrawbackLimit: false,
            maxAllowedCredit: getMaxDrawbackPAReturn(newItemStars),
          };

    const magicCost = ignoreMagicInPA ? 0 : (Number(magicPaReserve) || 0);
    const totalNetPA = breakdown.netPA + magicCost;
    const targetPA = Number(newItemPaSpent) || 0;
    const diffFromTarget = totalNetPA - targetPA;

    return {
      kind,
      baseWeapon,
      baseArmor,
      currentWeapon,
      currentArmor,
      breakdown,
      magicCost,
      totalNetPA,
      targetPA,
      diffFromTarget,
      resolvedQuality: resolveItemRarityByPA(totalNetPA),
    };
  }, [
    selectedEquipCategoryKey,
    weaponThrustDmg,
    weaponThrustAP,
    weaponThrustPre,
    weaponSwingDmg,
    weaponSwingAP,
    weaponSwingPre,
    weaponReach,
    weaponResistance,
    weaponDurability,
    armorSlashing,
    armorBludgeoning,
    armorPiercing,
    armorCoverage,
    armorResistance,
    armorDurability,
    newItemStars,
    accessoryManualPa,
    ignoreMagicInPA,
    magicPaReserve,
    newItemPaSpent,
  ]);

  const handleRandomizeProperties = () => {
    const targetForPhysicalStats =
      (Number(newItemPaSpent) || 0) - (ignoreMagicInPA ? 0 : (Number(magicPaReserve) || 0));

    if (paCalcState.kind === 'weapon') {
      const { stats } = randomizeWeaponBuild(paCalcState.baseWeapon, targetForPhysicalStats, {
        allowDrawbacks: allowDrawbacksInRandomizer,
        targetStars: newItemStars,
      });
      setWeaponThrustDmg(stats.thrustDmg);
      setWeaponThrustAP(stats.thrustAP);
      setWeaponThrustPre(stats.thrustPre);
      setWeaponSwingDmg(stats.swingDmg);
      setWeaponSwingAP(stats.swingAP);
      setWeaponSwingPre(stats.swingPre);
      setWeaponReach(stats.reach);
      setWeaponResistance(stats.resistance);
      setWeaponDurability(stats.durability);
    } else if (paCalcState.kind === 'armor') {
      const { stats } = randomizeArmorBuild(paCalcState.baseArmor, targetForPhysicalStats, {
        allowDrawbacks: allowDrawbacksInRandomizer,
        targetStars: newItemStars,
      });
      setArmorSlashing(stats.slashing);
      setArmorBludgeoning(stats.bludgeoning);
      setArmorPiercing(stats.piercing);
      setArmorCoverage(stats.coverage);
      setArmorResistance(stats.resistance);
      setArmorDurability(stats.durability);
    } else {
      const res = randomizeAccessoryEffects(targetForPhysicalStats);
      setNewItemExtras(res.extrasText);
      setAccessoryManualPa(res.paTotal);
    }
  };

  // ---------------------------------------------------------------------------
  // HOVER & MOUSE MOVE DINÂMICO PARA O TOOLTIP FLUTUANTE
  // ---------------------------------------------------------------------------
  const isTouchDevice = () => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(hover: none), (pointer: coarse)').matches || window.innerWidth < 768;
  };

  const handleItemMouseMove = (item: AnyItem, e: React.MouseEvent) => {
    if (isTouchDevice() || selectedItem || slotPickerTarget || editingItem || isAddModalOpen || isCurrencyModalOpen || isHistoryModalOpen) {
      if (hoveredTooltip) setHoveredTooltip(null);
      return;
    }
    const tooltipWidth = 320;
    const tooltipHeight = 420;
    const padding = 16;
    
    let x = e.clientX + 16;
    let y = e.clientY + 14;

    if (x + tooltipWidth > window.innerWidth - padding) {
      x = e.clientX - tooltipWidth - 16;
    }

    if (y + tooltipHeight > window.innerHeight - padding) {
      y = Math.max(padding, window.innerHeight - tooltipHeight - padding);
    }

    x = Math.max(padding, x);
    y = Math.max(padding, y);

    setHoveredTooltip({ type: 'item', item, x, y });
  };

  const handleSlotMouseMove = (slotDef: SlotDefinition, e: React.MouseEvent) => {
    if (isTouchDevice() || selectedItem || slotPickerTarget || editingItem || isAddModalOpen || isCurrencyModalOpen || isHistoryModalOpen) {
      if (hoveredTooltip) setHoveredTooltip(null);
      return;
    }
    const tooltipWidth = 280;
    const tooltipHeight = 160;
    const padding = 16;

    let x = e.clientX + 16;
    let y = e.clientY + 14;

    if (x + tooltipWidth > window.innerWidth - padding) {
      x = e.clientX - tooltipWidth - 16;
    }
    if (y + tooltipHeight > window.innerHeight - padding) {
      y = Math.max(padding, window.innerHeight - tooltipHeight - padding);
    }

    x = Math.max(padding, x);
    y = Math.max(padding, y);

    setHoveredTooltip({ type: 'slot', slot: slotDef, x, y });
  };

  const handleMouseLeave = () => {
    setHoveredTooltip(null);
  };

  // ---------------------------------------------------------------------------
  // ADICIONAR NOVO ITEM
  // ---------------------------------------------------------------------------
  const handleCreateNewItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    const id = `${newCategory[0]}_${Math.random().toString(36).substring(7)}`;
    const isEquipped = newItemDestination === 'equipped';
    const isStored = newItemDestination === 'stored';
    const finalStorageLoc = isStored ? (newItemStorageLocation.trim() || 'Carroça') : undefined;
    const magicalEffectVal = newItemMagicalEffect.trim() || undefined;

    if (isStored && finalStorageLoc) {
      addStorageLocation(finalStorageLoc);
    }

    const unequipSlot = (list: any[]) => {
      if (!isEquipped) return list;
      return list.map(it => {
        if (it.equipped && inferItemSlot(it) === newItemSlot) {
          return { ...it, equipped: false, location: 'Mochila' };
        }
        return it;
      });
    };

    const resolvedStars = Math.max(1, Math.min(9, newItemStars || 3));

    if (newCategory === 'weapon') {
      const w: WeaponItem = {
        id,
        name: newItemName.trim(),
        category: 'weapon',
        equipped: isEquipped,
        stored: isStored,
        storageLocation: finalStorageLoc,
        slot: newItemSlot,
        thrust: {
          damage: weaponThrustDmg.trim() || '1d8',
          type: weaponThrustType,
          ap: Number(weaponThrustAP) || 1,
          precision: Number(weaponThrustPre) || 0
        },
        swing: {
          damage: weaponSwingDmg.trim() || '1d6',
          type: weaponSwingType,
          ap: Number(weaponSwingAP) || 1,
          precision: Number(weaponSwingPre) || 0
        },
        size: newItemSize,
        weight: Number(newItemWeight) || 0,
        reach: weaponReach.trim() || 'Corpo a Corpo',
        resistance: Number(weaponResistance) || 10,
        durabilityMax: Number(weaponDurability) || 10,
        durabilityCurrent: Number(weaponDurability) || 10,
        location: isStored ? finalStorageLoc! : (isEquipped ? 'Em Mãos' : 'Mochila'),
        magicalEffect: magicalEffectVal,
        extras: newItemExtras.trim(),
        description: newItemDesc.trim() || undefined,
        stars: resolvedStars,
        rarity: ITEM_RARITIES[resolvedStars].name
      };
      onUpdateInventory(prev => ({
        ...prev,
        weapons: [...unequipSlot(prev.weapons || []), w],
        armors: unequipSlot(prev.armors || []),
        projectiles: unequipSlot(prev.projectiles || []),
        accessories: unequipSlot(prev.accessories || []),
        generalItems: unequipSlot(prev.generalItems || [])
      }));
    } else if (newCategory === 'armor') {
      const a: ArmorItem = {
        id,
        name: newItemName.trim(),
        category: 'armor',
        equipped: isEquipped,
        stored: isStored,
        storageLocation: finalStorageLoc,
        slot: newItemSlot,
        slashing: Number(armorSlashing) || 0,
        bludgeoning: Number(armorBludgeoning) || 0,
        piercing: Number(armorPiercing) || 0,
        coverage: Number(armorCoverage) || 0,
        resistance: Number(armorResistance) || 0,
        durabilityMax: Number(armorDurability) || 8,
        durabilityCurrent: Number(armorDurability) || 8,
        size: newItemSize,
        weight: Number(newItemWeight) || 0,
        location: isStored ? finalStorageLoc! : (isEquipped ? 'Equipado' : 'Mochila'),
        magicalEffect: magicalEffectVal,
        extras: newItemExtras.trim(),
        description: newItemDesc.trim() || undefined,
        stars: resolvedStars,
        rarity: ITEM_RARITIES[resolvedStars].name
      };
      onUpdateInventory(prev => ({
        ...prev,
        weapons: unequipSlot(prev.weapons || []),
        armors: [...unequipSlot(prev.armors || []), a],
        projectiles: unequipSlot(prev.projectiles || []),
        accessories: unequipSlot(prev.accessories || []),
        generalItems: unequipSlot(prev.generalItems || [])
      }));
    } else if (newCategory === 'projectile') {
      const p: ProjectileItem = {
        id,
        name: newItemName.trim(),
        category: 'projectile',
        equipped: isEquipped,
        stored: isStored,
        storageLocation: finalStorageLoc,
        slot: newItemSlot,
        damage: projDmg.trim() || '1d8',
        type: projType,
        ap: Number(projAP) || 0,
        precision: Number(projPre) || 0,
        quantity: Math.max(1, Number(newItemQuantity) || 1),
        size: newItemSize,
        weight: Number(newItemWeight) || 0,
        location: isStored ? finalStorageLoc! : (isEquipped ? 'Coldre' : 'Mochila'),
        magicalEffect: magicalEffectVal,
        extras: newItemExtras.trim(),
        description: newItemDesc.trim() || undefined,
        stars: resolvedStars,
        rarity: ITEM_RARITIES[resolvedStars].name
      };
      onUpdateInventory(prev => ({
        ...prev,
        weapons: unequipSlot(prev.weapons || []),
        armors: unequipSlot(prev.armors || []),
        projectiles: [...unequipSlot(prev.projectiles || []), p],
        accessories: unequipSlot(prev.accessories || []),
        generalItems: unequipSlot(prev.generalItems || [])
      }));
    } else if (newCategory === 'accessory') {
      const acc: AccessoryItem = {
        id,
        name: newItemName.trim(),
        category: 'accessory',
        equipped: isEquipped,
        stored: isStored,
        storageLocation: finalStorageLoc,
        slot: newItemSlot,
        typeAndDesc: 'Acessório Místico / Utilitário',
        effect: newItemExtras.trim(),
        magicalEffect: magicalEffectVal,
        description: newItemDesc.trim() || undefined,
        size: newItemSize,
        weight: Number(newItemWeight) || 0,
        location: isStored ? finalStorageLoc! : (isEquipped ? 'No Corpo' : 'Mochila'),
        stars: resolvedStars,
        rarity: ITEM_RARITIES[resolvedStars].name
      };
      onUpdateInventory(prev => ({
        ...prev,
        weapons: unequipSlot(prev.weapons || []),
        armors: unequipSlot(prev.armors || []),
        projectiles: unequipSlot(prev.projectiles || []),
        accessories: [...unequipSlot(prev.accessories || []), acc],
        generalItems: unequipSlot(prev.generalItems || [])
      }));
    } else {
      const gen: GeneralItem = {
        id,
        name: newItemName.trim(),
        category: 'general',
        itemType: newGeneralItemType || 'misc',
        quantity: Math.max(1, Number(newItemQuantity) || 1),
        weight: Number(newItemWeight) || 0,
        equipped: isEquipped,
        stored: isStored,
        storageLocation: finalStorageLoc,
        slot: newItemSlot,
        location: isStored ? finalStorageLoc! : (isEquipped ? 'Equipado (ETC)' : 'Mochila'),
        magicalEffect: magicalEffectVal,
        description: newItemDesc.trim() || newItemExtras.trim(),
        stars: resolvedStars,
        rarity: ITEM_RARITIES[resolvedStars].name
      };
      onUpdateInventory(prev => ({
        ...prev,
        weapons: unequipSlot(prev.weapons || []),
        armors: unequipSlot(prev.armors || []),
        projectiles: unequipSlot(prev.projectiles || []),
        accessories: unequipSlot(prev.accessories || []),
        generalItems: [...unequipSlot(prev.generalItems || []), gen]
      }));
    }

    setNewItemName('');
    setNewItemExtras('');
    setNewItemMagicalEffect('');
    setNewItemDesc('');
    setNewItemStars(3);
    setNewItemPaSpent(0);
    setMagicPaReserve(0);
    setAccessoryManualPa(0);
    setNewItemQuantity(1);
    setNewItemDestination('bag');
    setIsAddModalOpen(false);
  };

  // ---------------------------------------------------------------------------
  // EDITAR ITEM EXISTENTE
  // ---------------------------------------------------------------------------
  const handleSaveEditedItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const targetSlot = inferItemSlot(editingItem);

    onUpdateInventory(prev => {
      const updateInList = (list: any[]) => {
        return list.map(it => {
          if (it.id === editingItem.id) return editingItem;
          if (editingItem.equipped && it.equipped && inferItemSlot(it) === targetSlot) {
            return { ...it, equipped: false, location: 'Mochila' };
          }
          return it;
        });
      };

      return {
        ...prev,
        weapons: updateInList(prev.weapons || []),
        armors: updateInList(prev.armors || []),
        projectiles: updateInList(prev.projectiles || []),
        accessories: updateInList(prev.accessories || []),
        generalItems: updateInList(prev.generalItems || [])
      };
    });

    if (selectedItem?.id === editingItem.id) {
      setSelectedItem(editingItem);
    }
    setEditingItem(null);
  };

  // ---------------------------------------------------------------------------
  // COMPONENTE: CONTEÚDO DETALHADO DO CARD DO ITEM (TOOLTIP / INSPEÇÃO)
  // ---------------------------------------------------------------------------
  const renderItemDetailsCard = (item: AnyItem, isFloatingPreview = false) => {
    const rarity = getItemRarity(item);
    const assignedSlot = inferItemSlot(item);
    const slotDef = EQUIPMENT_SLOTS.find(s => s.id === assignedSlot);
    const qty = 'quantity' in item && typeof item.quantity === 'number' ? item.quantity : 1;
    const totalItemWeight = (item.weight || 0) * qty;

    return (
      <div className="flex flex-col gap-2.5 text-xs text-left">
        {/* Barra luminosa no topo acompanhando a cor da raridade do item */}
        <div 
          className="w-full h-1 rounded-full mb-1" 
          style={{ 
            backgroundColor: rarity.color, 
            boxShadow: rarity.stars <= 2 ? 'none' : `0 0 10px ${rarity.color}` 
          }} 
        />

        {/* Topo do Card: Qualidade, Status e Nome */}
        <div className="border-b border-white/10 pb-2.5">
          <div className="flex items-center justify-between gap-2">
            <span 
              className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border"
              style={{
                color: rarity.color,
                borderColor: `${rarity.color}80`,
                backgroundColor: `${rarity.color}15`,
                boxShadow: rarity.stars <= 2 ? 'none' : `0 0 8px ${rarity.color}30`
              }}
            >
              {rarity.label}
            </span>

            {item.stored ? (
              <span className="text-[10px] font-bold text-amber-300 flex items-center gap-1 bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/40 shadow-xs">
                <Archive size={11} className="text-amber-400" />
                <span>Armazém: {item.storageLocation || 'Carroça'}</span>
              </span>
            ) : item.equipped ? (
              <span className="text-[10px] font-bold text-amber-300 flex items-center gap-1 bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/40">
                <Check size={11} className="text-amber-400" />
                <span>Equipado no Corpo</span>
              </span>
            ) : (
              <span className="text-[10px] text-white/60 bg-white/5 px-2 py-0.5 rounded border border-white/10">
                Guardado na Mochila
              </span>
            )}
          </div>

          <h3 
            className="text-base font-bold mt-1.5 leading-snug drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
            style={{ color: rarity.color }}
          >
            {item.name}
          </h3>

          <div className="flex items-center justify-between text-[11px] text-white/60 mt-1">
            <span className="flex items-center gap-1.5">
              <span className="text-white/40 uppercase text-[10px]">Espaço:</span>
              <strong className="text-amber-300 font-semibold">{slotDef ? slotDef.label : 'Corpo / Mochila'}</strong>
            </span>
            {'size' in item && item.size && (
              <span className="uppercase font-mono bg-white/5 px-1.5 py-0.5 rounded text-white/70 border border-white/10">
                Tam: {item.size}
              </span>
            )}
          </div>
        </div>

        {/* PESO EM DESTAQUE COM ÍCONE DEDICADO */}
        <div className="flex items-center justify-between bg-black/50 px-3 py-2 rounded-xl border border-white/10">
          <div className="flex items-center gap-2">
            <Scale size={14} className="text-amber-400/80" />
            <span className="text-[11px] text-white/60">Peso:</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-white text-xs">
              {formatWeight(item.weight || 0)}
            </span>
            {qty > 1 && (
              <span className="text-[10px] font-mono text-sky-400 bg-sky-500/10 px-1.5 py-0.5 rounded border border-sky-500/30">
                Total ({qty}x): {formatWeight(totalItemWeight)}
              </span>
            )}
          </div>
        </div>

        {/* ESTATÍSTICAS DE ARMAS */}
        {item.category === 'weapon' && (
          <div className="flex flex-col gap-2.5 bg-amber-500/10 p-3 rounded-2xl border border-amber-500/25">
            <div className="flex items-center justify-between text-[11px]">
              <div>
                <span className="text-amber-300 font-bold uppercase text-[10px] tracking-wider">Estocada: </span>
                <span className="font-mono font-bold text-white text-xs">{item.thrust.damage}</span>
                <span className="text-white/50 uppercase ml-1">({item.thrust.type})</span>
                <div className="text-[10px] text-white/60">AP {item.thrust.ap} • Prec. +{item.thrust.precision}</div>
              </div>
              {readonly && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRollDamage(item.name, 'Estocada', item.thrust.damage, item.thrust.type, item.thrust.ap, item.thrust.precision);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/40 text-amber-300 border border-amber-500/40 font-bold flex items-center gap-1 transition-all cursor-pointer"
                  title="Rolar dano de estocada"
                >
                  <Dices size={12} />
                  <span>Rolar</span>
                </button>
              )}
            </div>

            <div className="h-px bg-amber-500/20" />

            <div className="flex items-center justify-between text-[11px]">
              <div>
                <span className="text-amber-300 font-bold uppercase text-[10px] tracking-wider">Golpe: </span>
                <span className="font-mono font-bold text-white text-xs">{item.swing.damage}</span>
                <span className="text-white/50 uppercase ml-1">({item.swing.type})</span>
                <div className="text-[10px] text-white/60">AP {item.swing.ap} • Prec. +{item.swing.precision}</div>
              </div>
              {readonly && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRollDamage(item.name, 'Golpe', item.swing.damage, item.swing.type, item.swing.ap, item.swing.precision);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/40 text-amber-300 border border-amber-500/40 font-bold flex items-center gap-1 transition-all cursor-pointer"
                  title="Rolar dano de golpe"
                >
                  <Dices size={12} />
                  <span>Rolar</span>
                </button>
              )}
            </div>

            {/* Alcance e Resistência da Arma */}
            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-amber-500/20">
              <div className="bg-black/50 p-2 rounded-xl border border-white/10 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] text-white/60 uppercase font-semibold">Alcance</span>
                <span className="text-xs font-mono font-bold text-amber-300 mt-0.5">{item.reach || 'Corpo a Corpo'}</span>
              </div>
              <div className="bg-black/50 p-2 rounded-xl border border-white/10 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] text-white/60 uppercase font-semibold">Resistência</span>
                <span className="text-xs font-mono font-bold text-emerald-300 mt-0.5">{item.resistance ?? 10}</span>
              </div>
            </div>

            {/* Durabilidade da Arma com Barra de Integridade */}
            {(() => {
              const maxD = item.durabilityMax ?? 10;
              const curD = item.durabilityCurrent ?? maxD;
              return (
                <div className="flex flex-col gap-1.5 pt-1 border-t border-white/5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-white/60 uppercase font-semibold">Durabilidade:</span>
                    <span className="font-mono font-bold text-slate-200">
                      {curD} / {maxD}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden border border-white/10">
                    <div 
                      className={`h-full transition-all ${
                        curD <= Math.ceil(maxD * 0.25) ? 'bg-rose-500' : curD <= Math.ceil(maxD * 0.5) ? 'bg-amber-400' : 'bg-emerald-400'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(0, (curD / maxD) * 100))}%` }}
                    />
                  </div>

                  {!readonly && (
                    <div className="flex items-center justify-end gap-1.5 mt-1">
                      <button
                        onClick={(e) => { e.stopPropagation(); adjustWeaponDurability(item.id, -1); }}
                        disabled={curD <= 0}
                        className="p-1 rounded bg-white/5 hover:bg-white/15 text-slate-300 disabled:opacity-30 cursor-pointer"
                        title="Diminuir Durabilidade"
                      >
                        <Minus size={10} />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); adjustWeaponDurability(item.id, 1); }}
                        disabled={curD >= maxD}
                        className="p-1 rounded bg-white/5 hover:bg-white/15 text-slate-300 disabled:opacity-30 cursor-pointer"
                        title="Reparar Durabilidade"
                      >
                        <Plus size={10} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}

        {/* ESTATÍSTICAS DE ARMADURAS */}
        {item.category === 'armor' && (
          <div className="flex flex-col gap-2.5 bg-cyan-500/10 p-3 rounded-2xl border border-cyan-500/25">
            {/* Corte, Esmag., Perf. sem o prefixo + e expandidos */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-black/50 p-2.5 rounded-xl border border-white/10 flex flex-col items-center justify-center">
                <span className="text-[10px] text-white/50 uppercase font-semibold">Corte</span>
                <span className="font-mono font-bold text-cyan-300 text-sm mt-0.5">{item.slashing}</span>
              </div>
              <div className="bg-black/50 p-2.5 rounded-xl border border-white/10 flex flex-col items-center justify-center">
                <span className="text-[10px] text-white/50 uppercase font-semibold">Esmag.</span>
                <span className="font-mono font-bold text-cyan-300 text-sm mt-0.5">{item.bludgeoning}</span>
              </div>
              <div className="bg-black/50 p-2.5 rounded-xl border border-white/10 flex flex-col items-center justify-center">
                <span className="text-[10px] text-white/50 uppercase font-semibold">Perf.</span>
                <span className="font-mono font-bold text-cyan-300 text-sm mt-0.5">{item.piercing}</span>
              </div>
            </div>

            {/* Cobertura e Resistência expandidas em caixas dedicadas */}
            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-cyan-500/20">
              <div className="bg-black/50 p-2 rounded-xl border border-white/10 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] text-white/60 uppercase font-semibold">Cobertura</span>
                <span className="text-sm font-mono font-bold text-amber-300 mt-0.5">{item.coverage ?? '—'}</span>
              </div>
              <div className="bg-black/50 p-2 rounded-xl border border-white/10 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] text-white/60 uppercase font-semibold">Resistência</span>
                <span className="text-sm font-mono font-bold text-emerald-300 mt-0.5">{item.resistance ?? '—'}</span>
              </div>
            </div>

            {/* Durabilidade com Barra de Integridade */}
            <div className="flex flex-col gap-1.5 pt-1 border-t border-white/5">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-white/60 uppercase font-semibold">Durabilidade:</span>
                <span className="font-mono font-bold text-slate-200">
                  {item.durabilityCurrent} / {item.durabilityMax}
                </span>
              </div>
              <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden border border-white/10">
                <div 
                  className={`h-full transition-all ${
                    item.durabilityCurrent <= 2 ? 'bg-rose-500' : item.durabilityCurrent <= 4 ? 'bg-amber-400' : 'bg-emerald-400'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(0, (item.durabilityCurrent / item.durabilityMax) * 100))}%` }}
                />
              </div>

              {!readonly && (
                <div className="flex items-center justify-end gap-1.5 mt-1">
                  <button
                    onClick={(e) => { e.stopPropagation(); adjustArmorDurability(item.id, -1); }}
                    disabled={item.durabilityCurrent <= 0}
                    className="p-1 rounded bg-white/5 hover:bg-white/15 text-slate-300 disabled:opacity-30 cursor-pointer"
                    title="Diminuir Durabilidade"
                  >
                    <Minus size={10} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); adjustArmorDurability(item.id, 1); }}
                    disabled={item.durabilityCurrent >= item.durabilityMax}
                    className="p-1 rounded bg-white/5 hover:bg-white/15 text-slate-300 disabled:opacity-30 cursor-pointer"
                    title="Reparar Durabilidade"
                  >
                    <Plus size={10} />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ESTATÍSTICAS DE PROJÉTEIS */}
        {item.category === 'projectile' && (
          <div className="flex items-center justify-between bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/25">
            <div>
              <span className="text-emerald-300 font-bold uppercase text-[10px]">Dano: </span>
              <span className="font-mono font-bold text-white text-xs">{item.damage}</span>
              <span className="text-white/50 uppercase ml-1">({item.type})</span>
              <div className="text-[10px] text-white/60">AP {item.ap} • Prec. +{item.precision}</div>
            </div>
            {readonly && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRollDamage(item.name, 'Disparo', item.damage, item.type, item.ap, item.precision);
                }}
                className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/40 text-emerald-300 border border-emerald-500/40 font-bold flex items-center gap-1 transition-all cursor-pointer"
                title="Disparar Projétil"
              >
                <Dices size={12} />
                <span>Disparar</span>
              </button>
            )}
          </div>
        )}

        {/* ESTATÍSTICAS DE ITENS GERAIS / CONSUMÍVEIS */}
        {item.category === 'general' && (
          <div className="flex flex-col gap-2 bg-sky-500/10 p-2.5 rounded-xl border border-sky-500/25">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-white/60">Em estoque:</span>
              <div className="flex items-center gap-1.5 bg-black/40 px-2 py-1 rounded-lg border border-white/10">
                <button
                  onClick={(e) => { e.stopPropagation(); adjustQuantity(item, -1); }}
                  disabled={item.quantity <= 0}
                  className="w-5 h-5 rounded flex items-center justify-center bg-white/5 hover:bg-white/20 text-white disabled:opacity-30"
                  title="Consumir 1 unidade"
                >
                  <Minus size={10} />
                </button>
                <span className="font-mono font-bold text-sky-400 px-1">{item.quantity}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); adjustQuantity(item, 1); }}
                  className="w-5 h-5 rounded flex items-center justify-center bg-white/5 hover:bg-white/20 text-white"
                  title="Adicionar 1 unidade"
                >
                  <Plus size={10} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ACESSÓRIOS */}
        {item.category === 'accessory' && (
          <div className="flex flex-col gap-1.5 bg-violet-500/10 p-2.5 rounded-xl border border-violet-500/25">
            {item.typeAndDesc && (
              <div className="text-[11px] font-semibold text-violet-300">{item.typeAndDesc}</div>
            )}
            {item.effect && (
              <p className="text-[11px] text-slate-300 italic bg-black/30 p-2 rounded-lg border border-white/5">
                {item.effect}
              </p>
            )}
          </div>
        )}

        {/* EFEITO MÁGICO / ENCANTAMENTO */}
        {'magicalEffect' in item && item.magicalEffect && (
          <div className="bg-violet-500/15 p-2.5 rounded-xl border border-violet-400/35 flex flex-col gap-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
              <Sparkles size={12} className="text-violet-400" />
              <span>Efeito Mágico</span>
            </span>
            <p className="text-[11px] text-violet-100 leading-relaxed">{item.magicalEffect}</p>
          </div>
        )}

        {/* DESCRIÇÃO E HISTÓRIA DO ITEM */}
        {(('description' in item && item.description) || ('extras' in item && item.extras)) && (
          <div className="text-[11px] text-amber-200/80 italic bg-[#0f0a1c] p-2.5 rounded-xl border border-amber-500/20">
            &ldquo;{'description' in item && item.description ? item.description : ('extras' in item ? item.extras : '')}&rdquo;
          </div>
        )}

        {/* BARRA DE AÇÕES (EQUIPAR / DESEQUIPAR / ARMAZENAR / EDITAR / EXCLUIR) */}
        {!isFloatingPreview && (
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2 mt-1">
            {item.stored ? (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  retrieveItemFromStorage(item);
                }}
                className="flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 select-none bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40 cursor-pointer"
                title="Retirar item do armazém e mover para a mochila do personagem"
              >
                <Backpack size={13} />
                <span>Mover para Mochila</span>
              </button>
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleEquipAuto(item);
                }}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 select-none ${
                  item.equipped
                    ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40'
                    : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40'
                }`}
              >
                {item.equipped ? (
                  <>
                    <X size={13} />
                    <span>Desequipar para a Mochila</span>
                  </>
                ) : (
                  <>
                    <Check size={13} />
                    <span>Equipar no Corpo</span>
                  </>
                )}
              </button>
            )}

            {!readonly && (
              <>
                {/* Botão de Armazenar / Pequeno Baú ao lado de Editar / Excluir */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setStorageLocationInput(item.storageLocation || 'Carroça');
                    setStorageDialogItem(item);
                  }}
                  className={`p-2 rounded-xl border transition-all cursor-pointer ${
                    item.stored
                      ? 'bg-amber-500/25 hover:bg-amber-500/35 text-amber-200 border-amber-400/60 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                      : 'bg-white/5 hover:bg-amber-500/20 text-slate-300 hover:text-amber-300 border-white/10 hover:border-amber-500/40'
                  }`}
                  title={item.stored ? `Guardado em "${item.storageLocation || 'Armazém'}". Clique para alterar local ou retirar` : "Guardar no Armazém (Baú - isenção de peso)"}
                >
                  <Archive size={14} />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingItem(item);
                  }}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 border border-white/10 transition-all cursor-pointer"
                  title="Editar Propriedades do Item"
                >
                  <Edit3 size={14} />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    requestDeleteItem(item);
                  }}
                  className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 transition-all cursor-pointer"
                  title="Excluir Item do Personagem"
                >
                  <Trash2 size={14} />
                </button>
              </>
            )}
          </div>
        )}

        {isFloatingPreview && (
          <div className="pt-1.5 border-t border-white/10 text-[10px] text-white/40 italic text-center">
            * Clique para inspecionar ou botão direito para equipar
          </div>
        )}
      </div>
    );
  };

  // ---------------------------------------------------------------------------
  // RENDERIZAÇÃO DE UM SLOT DE EQUIPAMENTO
  // ---------------------------------------------------------------------------
  const renderSlotCard = (slotDef: SlotDefinition) => {
    const equippedItem = equippedBySlot.get(slotDef.id);
    const SlotIcon = slotDef.icon;
    const rarity = equippedItem ? getItemRarity(equippedItem) : null;

    return (
      <div 
        key={slotDef.id}
        onDoubleClick={() => {
          if (equippedItem) unequipItem(equippedItem);
        }}
        className="flex items-center gap-3 p-2.5 rounded-2xl bg-black/40 border border-white/10 hover:border-amber-500/30 transition-all group relative cursor-pointer"
      >
        {/* Caixa de Equipamento Estilo WoW */}
        <button
          onClick={() => {
            setHoveredTooltip(null);
            if (equippedItem) {
              setSelectedItem(equippedItem);
            } else {
              setSlotPickerTarget(slotDef.id);
            }
          }}
          onDoubleClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (equippedItem) unequipItem(equippedItem);
          }}
          onContextMenu={(e) => {
            e.preventDefault();
            if (equippedItem) unequipItem(equippedItem);
          }}
          onMouseMove={(e) => {
            if (equippedItem) {
              handleItemMouseMove(equippedItem, e);
            } else {
              handleSlotMouseMove(slotDef, e);
            }
          }}
          onMouseLeave={handleMouseLeave}
          className={`w-13 h-13 sm:w-14 sm:h-14 rounded-2xl border-2 transition-all duration-200 flex flex-col items-center justify-center relative overflow-hidden select-none cursor-pointer shrink-0 ${
            equippedItem && rarity
              ? `bg-[#0e0a1b]/95 ${rarity.glow} hover:scale-105`
              : 'bg-[#080511]/80 border-dashed border-white/20 hover:border-amber-500/60 hover:bg-amber-500/5'
          }`}
          style={{
            borderColor: equippedItem && rarity ? rarity.color : undefined
          }}
          title={`${slotDef.label}: ${equippedItem ? `${equippedItem.name} (Clique duplo para desequipar)` : 'Vazio (Clique para equipar)'}`}
        >
          {equippedItem ? (
            <>
              {/* Ícone e Brilho do Item */}
              <ItemIcon item={equippedItem} size={22} />

              {/* Indicador de Quantidade se for > 1 */}
              {'quantity' in equippedItem && typeof equippedItem.quantity === 'number' && equippedItem.quantity > 1 && (
                <span className="absolute bottom-1 right-1 text-[9px] font-mono font-bold text-sky-300 bg-black/80 px-1 rounded border border-sky-400/40 leading-none">
                  {equippedItem.quantity}
                </span>
              )}

              {/* Marcador de integridade se for armadura */}
              {equippedItem.category === 'armor' && (
                <div className="absolute top-1 left-1 w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
              )}
            </>
          ) : (
            <SlotIcon size={18} className="text-white/20 group-hover:text-amber-400/60 transition-colors" />
          )}
        </button>

        {/* Rótulo do Slot com Nome e Status (Apenas PT-BR) */}
        <div className="flex flex-col min-w-0 text-left flex-1 justify-center">
          <span className="text-xs uppercase font-bold tracking-wider text-amber-400/90 leading-tight">
            {slotDef.label}
          </span>
          
          <span 
            className="text-xs font-semibold truncate leading-snug mt-0.5"
            style={{ color: equippedItem && rarity ? rarity.color : undefined }}
          >
            {equippedItem ? equippedItem.name : <span className="text-white/30 italic text-[11px]">Vazio</span>}
          </span>

          {equippedItem && (
            <div className="flex items-center justify-between text-[10px] text-white/50 font-mono mt-0.5">
              <span className="text-amber-300 font-bold">
                {formatWeight(equippedItem.weight || 0)}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Separação em dois pilares de slots (7 slots em cada coluna) + 4 slots ETC
  const pillar1Slots = EQUIPMENT_SLOTS.slice(0, 7);
  const pillar2Slots = EQUIPMENT_SLOTS.slice(7, 14);
  const etcQuickSlots = EQUIPMENT_SLOTS.slice(14, 18);

  return (
    <div className="flex flex-col gap-6 w-full relative">
      {/* ========================================================================= */}
      {/* 1. SEÇÃO DE ESPAÇOS DE EQUIPAMENTO (DOIS PILARES + 4 SLOTS ETC)           */}
      {/* ========================================================================= */}
      <div id="inv-equipamentos" className="bg-[#050508]/40 backdrop-blur-xl border border-white/10 hover:border-amber-500/30 rounded-[2rem] p-5 sm:p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)] flex flex-col gap-6 relative overflow-hidden transition-all duration-300">
        {/* Glows Místicos de Fundo */}
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-amber-500/10 rounded-full blur-[90px] pointer-events-none" />

        {/* Topo do Painel de Equipamentos */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 relative z-10">
          <div className="flex flex-col justify-center">
            {/* Linha de cima: SÓ o título com ícone */}
            <div className="flex items-center gap-2">
              <Shield size={16} className="text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
              <span className="text-xs uppercase font-bold tracking-[0.2em] text-amber-400">
                Espaços de Equipamento
              </span>
            </div>
            {/* Linha de baixo: resumo de slots e peso */}
            <div className="flex items-center gap-2 text-[11px] text-white/50 mt-0.5 font-mono">
              <span>{EQUIPMENT_SLOTS.filter(s => equippedBySlot.has(s.id)).length} / {EQUIPMENT_SLOTS.length} equipados</span>
              <span className="text-white/20">·</span>
              <span>Carga: <strong className="text-amber-300 font-semibold">{formatWeight(equippedWeightG)}</strong></span>
            </div>
          </div>
        </div>

        {/* DOIS PILARES DE SLOTS DE EQUIPAMENTO (AGRUPAMENTO APENAS CONCEITUAL) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 relative z-10">
          {/* Pilar Esquerdo (7 slots) */}
          <div className="flex flex-col gap-2.5">
            {pillar1Slots.map(renderSlotCard)}
          </div>

          {/* Pilar Direito (7 slots) */}
          <div className="flex flex-col gap-2.5">
            {pillar2Slots.map(renderSlotCard)}
          </div>
        </div>

        {/* 4 ESPAÇOS ETC / ACESSO RÁPIDO */}
        <div className="pt-4 border-t border-white/10 relative z-10 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase font-bold tracking-wider text-sky-300/90 flex items-center gap-1.5">
              <Wrench size={13} className="text-sky-400" />
              <span>Espaços ETC / Acesso Rápido</span>
            </span>
            <span className="text-[10px] font-mono text-white/40">
              {etcQuickSlots.filter(s => equippedBySlot.has(s.id)).length} / 4 em uso
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            {etcQuickSlots.map(renderSlotCard)}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. BOLSA DE RIQUEZAS (POSICIONADA SEPARADA ENTRE INVENTÁRIO E MOCHILA)     */}
      {/* ========================================================================= */}
      <div id="inv-riquezas" className="bg-gradient-to-r from-amber-500/10 via-yellow-500/5 to-amber-600/10 border border-amber-500/25 rounded-3xl p-4 sm:p-5 shadow-[0_8px_32px_rgba(0,0,0,0.3)] flex flex-col gap-3.5 w-full transition-all">
        {/* Linha 1: Título e Botões de Ação Menores (+ e Histórico) + Saldo Consolidado */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Coins size={16} className="text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
            <span className="text-xs uppercase font-bold tracking-wider text-amber-300 whitespace-nowrap select-none">
              Bolsa de Riquezas
            </span>
          </div>

          {/* Saldo total e botões no canto superior direito */}
          <div className="flex items-center gap-2">
            {/* Código de Saldo Total Consolidado ex: 52o08p02c */}
            <div className="px-2.5 py-1 rounded-lg bg-black/60 border border-amber-500/30 font-mono font-bold text-xs text-amber-300 tracking-wider shadow-inner select-none" title="Saldo Total Consolidado">
              {`${normalizedCurrency.gold}o${normalizedCurrency.silver.toString().padStart(2, '0')}p${normalizedCurrency.copper.toString().padStart(2, '0')}c`}
            </div>

            {!readonly && (
              <button
                type="button"
                onClick={() => {
                  setMoveOpType('income');
                  setIsCurrencyModalOpen(true);
                }}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-500/25 hover:bg-amber-500/40 active:scale-95 text-amber-300 hover:text-amber-100 border border-amber-500/50 hover:border-amber-400 flex items-center justify-center transition-all shadow-[0_0_10px_rgba(245,158,11,0.2)] cursor-pointer"
                title="Movimentar Moedas (Incrementar / Decrementar)"
              >
                <Plus size={15} className="stroke-[3]" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsHistoryModalOpen(true)}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-black/60 hover:bg-black/90 active:scale-95 text-amber-300/80 hover:text-amber-300 border border-white/15 hover:border-amber-500/50 flex items-center justify-center transition-all shadow-sm cursor-pointer"
              title="Histórico de Transações da Bolsa"
            >
              <List size={14} className="stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* Linha 2: Caixinhas de Ouro, Prata e Cobre */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full items-center">
          {/* Ouro */}
          <div className="flex items-center justify-center gap-2 bg-black/60 px-3 py-2 rounded-xl border border-amber-500/30 shadow-inner select-none w-full h-9 sm:h-10" title="Ouro">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.8)] inline-block shrink-0" />
            <span className="font-mono font-bold text-amber-300 text-xs sm:text-sm">{normalizedCurrency.gold}</span>
          </div>

          {/* Prata */}
          <div className="flex items-center justify-center gap-2 bg-black/60 px-3 py-2 rounded-xl border border-slate-300/30 shadow-inner select-none w-full h-9 sm:h-10" title="Prata">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-300 shadow-[0_0_8px_rgba(203,213,225,0.8)] inline-block shrink-0" />
            <span className="font-mono font-bold text-slate-200 text-xs sm:text-sm">{normalizedCurrency.silver}</span>
          </div>

          {/* Cobre */}
          <div className="flex items-center justify-center gap-2 bg-black/60 px-3 py-2 rounded-xl border border-orange-500/30 shadow-inner select-none w-full h-9 sm:h-10" title="Cobre">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.8)] inline-block shrink-0" />
            <span className="font-mono font-bold text-orange-300 text-xs sm:text-sm">{normalizedCurrency.copper}</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. MOCHILA DE ITENS (GRID DE CAIXINHAS AO ESTILO WOW)                       */}
      {/* ========================================================================= */}
      <div className="bg-[#050508]/40 backdrop-blur-xl border border-white/10 rounded-[2rem] p-5 sm:p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)] flex flex-col gap-5 transition-all duration-300">
        {/* Cabeçalho da Mochila */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <Backpack size={20} className="text-amber-400 shrink-0 drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
              Mochila do Aventureiro
            </h3>
          </div>

          {/* Botão de Adicionar Novo Item & Peso da Mochila */}
          <div className="flex items-center gap-3">
            <div className="bg-black/50 border border-white/10 rounded-xl px-3 py-1.5 flex flex-col text-right">
              <span className="text-[9px] uppercase font-bold text-white/40">Carga na Mochila</span>
              <span className="text-xs font-mono font-bold text-sky-300">{formatWeight(storedWeightG)}</span>
            </div>

            {!readonly && (
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center gap-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-xl px-3.5 py-2 text-xs font-bold transition-all shadow-[0_0_15px_rgba(245,158,11,0.15)]"
              >
                <Plus size={14} />
                <span>Novo Item</span>
              </button>
            )}
          </div>
        </div>

        {/* Filtros, Ordenação e Barra de Busca da Mochila */}
        <div className="flex flex-col gap-3">
          {/* LINHA 1: Tags de Categorias com Ícones Apenas (Expandindo ao Selecionar) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-none border-b border-white/5">
            {[
              { id: 'all' as const, label: 'Todos', count: allItems.filter(i => !i.stored).length, icon: Package, activeCls: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
              { id: 'weapons' as const, label: 'Armas', count: weapons.filter(i => !i.stored).length, icon: Sword, activeCls: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
              { id: 'armors' as const, label: 'Armaduras', count: armors.filter(i => !i.stored).length, icon: Shield, activeCls: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' },
              { id: 'projectiles' as const, label: 'Projéteis', count: projectiles.filter(i => !i.stored).length, icon: Target, activeCls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
              { id: 'accessories' as const, label: 'Acessórios', count: accessories.filter(i => !i.stored).length, icon: Sparkles, activeCls: 'bg-violet-500/20 text-violet-300 border-violet-500/40' },
              { id: 'supplies' as const, label: 'Suprimentos', count: generalItems.filter(i => !i.stored && i.itemType !== 'misc' && i.itemType !== 'tool' && i.itemType !== 'valuable').length, icon: FlaskConical, activeCls: 'bg-sky-500/20 text-sky-300 border-sky-500/40' },
              { id: 'misc' as const, label: 'ETC / MISC', count: generalItems.filter(i => !i.stored && (i.itemType === 'misc' || i.itemType === 'tool' || i.itemType === 'valuable')).length, icon: Wrench, activeCls: 'bg-amber-500/20 text-amber-300 border-amber-500/40' }
            ].map(tab => {
              const isSelected = activeCategoryFilter === tab.id;
              const IconComp = tab.icon;

              if (isSelected) {
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveCategoryFilter(tab.id)}
                    className={`h-8 px-3.5 rounded-xl text-xs font-bold transition-[width,background-color,border-color,color] duration-150 select-none flex items-center justify-center gap-1.5 shrink-0 border shadow-sm cursor-pointer ${tab.activeCls}`}
                  >
                    <IconComp size={14} />
                    <span>{tab.label}</span>
                    <span className="text-[10px] font-mono opacity-70">({tab.count})</span>
                  </button>
                );
              }

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveCategoryFilter(tab.id)}
                  title={`${tab.label} (${tab.count})`}
                  className="h-8 w-8 sm:w-9 rounded-xl text-xs font-bold transition-[width,background-color,border-color,color] duration-150 select-none flex items-center justify-center shrink-0 text-white/50 hover:text-white hover:bg-white/5 border border-transparent cursor-pointer"
                >
                  <IconComp size={15} />
                </button>
              );
            })}
          </div>

          {/* LINHA 2: Barra de Ferramentas (Busca, Ordenação e Grade/Lista) */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Campo de Busca */}
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                type="text"
                placeholder="Buscar item pelo nome, descrição ou notas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl pl-8 pr-7 py-2 text-xs text-slate-200 placeholder-white/30 focus:outline-none focus:border-amber-500/50"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            {/* Controles da Direita: Ordenação e Alternador Grade/Lista */}
            <div className="flex items-center gap-2 justify-end">
              {/* Seletor de Ordenação */}
              <div className="flex items-center gap-1.5 bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-xs">
                <ArrowUpDown size={12} className="text-white/40" />
                <span className="text-[10px] text-white/40 uppercase font-semibold">Ordem:</span>
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value as any)}
                  className="bg-transparent border-none text-white/80 text-xs focus:outline-none cursor-pointer"
                >
                  <option value="default">Padrão</option>
                  <option value="rarity">Raridade</option>
                  <option value="weight">Peso</option>
                  <option value="name">Nome (A-Z)</option>
                </select>
              </div>

              {/* Alternador de Modo de Visualização (Grade / Lista) */}
              <div className="flex items-center bg-black/40 border border-white/10 rounded-xl p-1">
                <button
                  onClick={() => setBagViewMode('grid')}
                  className={`p-1.5 rounded-lg transition-colors ${
                    bagViewMode === 'grid' ? 'bg-amber-500/20 text-amber-300' : 'text-white/40 hover:text-white'
                  }`}
                  title="Modo Grade (WoW Caixinhas)"
                >
                  <Grid size={15} />
                </button>
                <button
                  onClick={() => setBagViewMode('list')}
                  className={`p-1.5 rounded-lg transition-colors ${
                    bagViewMode === 'list' ? 'bg-amber-500/20 text-amber-300' : 'text-white/40 hover:text-white'
                  }`}
                  title="Modo Lista Compacta"
                >
                  <List size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* GRADE DE CAIXINHAS DE ITENS (GRID DE SLOTS WOW OU MODO LISTA) */}
        {bagViewMode === 'grid' ? (
          <div className="bg-[#05030c] border border-white/5 rounded-2xl p-4 sm:p-5">
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5 sm:gap-3">
              {bagSlotsArray.map((_, index) => {
                const item = bagItems[index];

                if (!item) {
                  return (
                    <div
                      key={`empty_slot_${index}`}
                      className="aspect-square rounded-2xl bg-[#090714]/60 border border-white/5 flex items-center justify-center shadow-inner"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-white/5" />
                    </div>
                  );
                }

                const rarity = getItemRarity(item);
                const isSelected = selectedItem?.id === item.id;

                return (
                  <button
                    key={`${item.category}_${item.id}`}
                    onClick={() => {
                      setHoveredTooltip(null);
                      setSelectedItem(item);
                    }}
                    onDoubleClick={(e) => {
                      e.preventDefault();
                      toggleEquipAuto(item);
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      toggleEquipAuto(item);
                    }}
                    onMouseMove={(e) => handleItemMouseMove(item, e)}
                    onMouseLeave={handleMouseLeave}
                    className={`aspect-square rounded-2xl border-2 transition-all duration-150 flex flex-col items-center justify-center relative p-1 select-none cursor-pointer group ${
                      rarity.glow
                    } ${
                      isSelected ? 'ring-2 ring-amber-400 scale-105' : 'hover:scale-105'
                    } bg-[#0c0819]`}
                    style={{
                      borderColor: rarity.color
                    }}
                    title={`${item.name} • Clique duplo para ${item.equipped ? 'desequipar' : 'equipar'}`}
                  >
                    {/* Ícone Expressivo */}
                    <ItemIcon item={item} size={22} />

                    {/* Tag Indicando se Está Equipado */}
                    {item.equipped && (
                      <div className="absolute top-1.5 left-1.5 w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,1)]" />
                    )}

                    {/* Contador de Quantidade (x7, x5) */}
                    {'quantity' in item && typeof item.quantity === 'number' && item.quantity > 1 && (
                      <span className="absolute bottom-1 right-1 text-[10px] font-mono font-bold text-sky-300 bg-black/80 px-1 rounded border border-sky-400/40 leading-none">
                        {item.quantity}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* MODO LISTA COMPACTA */
          <div className="flex flex-col gap-2">
            {bagItems.length === 0 ? (
              <div className="bg-black/30 border border-white/5 rounded-2xl p-8 text-center text-white/40 text-xs">
                Nenhum item encontrado nesta categoria.
              </div>
            ) : (
              bagItems.map(item => {
                const rarity = getItemRarity(item);
                const isSelected = selectedItem?.id === item.id;

                return (
                  <div
                    key={`list_${item.category}_${item.id}`}
                    onClick={() => {
                      setHoveredTooltip(null);
                      setSelectedItem(item);
                    }}
                    onDoubleClick={(e) => {
                      e.preventDefault();
                      toggleEquipAuto(item);
                    }}
                    onMouseMove={(e) => handleItemMouseMove(item, e)}
                    onMouseLeave={handleMouseLeave}
                    title={`${item.name} • Clique duplo para ${item.equipped ? 'desequipar' : 'equipar'}`}
                    className={`p-3 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                      isSelected 
                        ? 'bg-amber-500/15 border-amber-400 shadow-md' 
                        : 'bg-black/30 border-white/5 hover:border-white/20 hover:bg-black/50'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-black/60 border ${rarity.border} shrink-0`}>
                        <ItemIcon item={item} size={20} />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold truncate ${rarity.text}`}>{item.name}</span>
                          {item.equipped && (
                            <span className="text-[10px] font-bold text-amber-300 bg-amber-500/20 px-1.5 py-0.5 rounded border border-amber-500/30">
                              Equipado
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-white/50 font-mono">
                          {formatWeight(item.weight || 0)}
                          {'quantity' in item && typeof item.quantity === 'number' && item.quantity > 1 && ` • Qtd: ${item.quantity}`}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {/* Botão Baú de Armazenar no modo lista */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setStorageLocationInput(item.storageLocation || 'Carroça');
                          setStorageDialogItem(item);
                        }}
                        className={`p-2 rounded-xl border transition-all cursor-pointer ${
                          item.stored
                            ? 'bg-amber-500/25 hover:bg-amber-500/35 text-amber-200 border-amber-400/60 shadow-[0_0_8px_rgba(245,158,11,0.25)]'
                            : 'bg-white/5 hover:bg-amber-500/20 text-white/50 hover:text-amber-300 border-white/10 hover:border-amber-500/40'
                        }`}
                        title={item.stored ? `Armazenado em "${item.storageLocation || 'Armazém'}". Clique para retirar ou alterar local` : "Guardar no Armazém (Baú)"}
                      >
                        <Archive size={14} />
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleEquipAuto(item);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                          item.equipped
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 hover:bg-rose-500/30'
                            : 'bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30'
                        }`}
                      >
                        {item.equipped ? 'Desequipar' : 'Equipar'}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* BOTÃO ARMAZÉM: ABAIXO DAS CAIXAS DO INVENTÁRIO (ÍCONE, TÍTULO E QUANTIDADE) */}
        {/* ========================================================================= */}
        <div id="inv-armazem" className="pt-3 border-t border-white/10 mt-1">
          <button
            type="button"
            onClick={() => setIsWarehouseModalOpen(true)}
            className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-950/30 via-[#0e0a1b] to-amber-950/30 border border-amber-500/30 hover:border-amber-400/80 hover:bg-amber-500/15 text-amber-200 transition-all flex items-center justify-between shadow-[0_4px_20px_rgba(245,158,11,0.12)] group cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.25)] group-hover:scale-105 group-hover:border-amber-400 transition-transform shrink-0">
                <Archive size={17} />
              </div>
              <span className="text-xs uppercase font-extrabold tracking-widest text-amber-300">
                Armazém & Depósito
              </span>
              <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-200">
                {warehouseItems.length} {warehouseItems.length === 1 ? 'item' : 'itens'}
              </span>
            </div>

            <div className="w-8 h-8 rounded-lg bg-white/5 group-hover:bg-amber-500/20 flex items-center justify-center text-white/50 group-hover:text-amber-300 transition-colors">
              <ChevronRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 3. MODAL DE INSPEÇÃO / DETALHES DO ITEM SELECIONADO                       */}
      {/* ========================================================================= */}
      {selectedItem && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200"
          onClick={() => setSelectedItem(null)}
        >
          <div 
            className="bg-[#0b0817] border-2 rounded-3xl p-5 sm:p-6 shadow-2xl max-w-md w-full animate-in zoom-in-95 duration-200 relative max-h-[90vh] overflow-y-auto"
            style={{
              borderColor: getItemRarity(selectedItem).color,
              boxShadow: getItemRarity(selectedItem).stars <= 2
                ? '0 20px 50px rgba(0,0,0,0.95)'
                : `0 20px 50px rgba(0,0,0,0.95), 0 0 30px ${getItemRarity(selectedItem).color}50`
            }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
                <Info size={16} />
                <span>Detalhes do Item</span>
              </div>
              <button 
                onClick={() => setSelectedItem(null)}
                className="text-white/40 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {renderItemDetailsCard(selectedItem, false)}
          </div>
        </div>,
        document.body
      )}

      {/* ========================================================================= */}
      {/* 4. HOVER-BASED TOOLTIP FLUTUANTE (BORDA SEGUE A COR DA RARIDADE DO ITEM) */}
      {/* ========================================================================= */}
      {hoveredTooltip && !selectedItem && !slotPickerTarget && !editingItem && !isAddModalOpen && !isCurrencyModalOpen && !isHistoryModalOpen && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed z-50 pointer-events-none p-4 rounded-2xl bg-[#080512]/98 backdrop-blur-md w-80 animate-in fade-in duration-100 transition-all select-none"
          style={{
            left: hoveredTooltip.x,
            top: hoveredTooltip.y,
            borderWidth: '2px',
            borderStyle: 'solid',
            borderColor: hoveredTooltip.type === 'item' 
              ? getItemRarity(hoveredTooltip.item).color 
              : 'rgba(245, 158, 11, 0.8)',
            boxShadow: hoveredTooltip.type === 'item'
              ? (getItemRarity(hoveredTooltip.item).stars <= 2
                  ? '0 20px 48px rgba(0,0,0,0.95)'
                  : `0 20px 48px rgba(0,0,0,0.95), 0 0 24px ${getItemRarity(hoveredTooltip.item).color}70, inset 0 0 16px ${getItemRarity(hoveredTooltip.item).color}15`)
              : '0 20px 48px rgba(0,0,0,0.85), 0 0 16px rgba(245,158,11,0.3)'
          }}
        >
          {hoveredTooltip.type === 'item' ? (
            renderItemDetailsCard(hoveredTooltip.item, true)
          ) : (
            <div className="flex flex-col gap-2 text-xs text-left">
              <div 
                className="w-full h-1 rounded-full mb-1" 
                style={{ backgroundColor: 'rgba(245, 158, 11, 0.8)', boxShadow: '0 0 10px rgba(245, 158, 11, 0.5)' }} 
              />
              <div className="border-b border-white/10 pb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                  Espaço de Equipamento
                </span>
                <h4 className="text-base font-bold text-slate-100 mt-1">
                  {hoveredTooltip.slot.label}
                </h4>
              </div>
              <p className="text-[11px] text-white/70">
                {hoveredTooltip.slot.description}
              </p>
              <div className="bg-black/40 p-2 rounded-xl border border-white/5 text-[11px] text-amber-300/80">
                Status: <strong className="text-white/40">Vazio</strong>
              </div>
              <div className="text-[10px] text-white/40 italic">
                * Clique neste espaço para equipar um item da sua mochila.
              </div>
            </div>
          )}
        </div>,
        document.body
      )}

      {/* ========================================================================= */}
      {/* 5. MODAL: ESCOLHER ITEM PARA EQUIPAR NO SLOT                               */}
      {/* ========================================================================= */}
      {slotPickerTarget && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setSlotPickerTarget(null)}
        >
          <div 
            className="bg-[#0c0818] border border-amber-500/40 rounded-3xl max-w-xl w-full h-[86vh] max-h-[760px] min-h-[460px] flex flex-col overflow-hidden shadow-2xl text-xs animate-in fade-in zoom-in-95 duration-200 ease-out"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 shrink-0 bg-white/[0.02]">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <ArrowRightLeft size={16} />
                <span>
                  Equipar no Espaço: {EQUIPMENT_SLOTS.find(s => s.id === slotPickerTarget)?.label}
                </span>
              </div>
              <button onClick={() => setSlotPickerTarget(null)} className="text-white/40 hover:text-white p-1 rounded-lg cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <div className="p-4 sm:px-6 pt-4 pb-2 border-b border-white/5 flex items-center justify-between gap-2 shrink-0 bg-black/20">
              <p className="text-xs text-white/60">
                Selecione um item da mochila para equipar:
              </p>
              {!readonly && (
                <button
                  type="button"
                  onClick={() => {
                    const matchingCat = EQUIPMENT_CATEGORIES.find(c => c.allowedSlots.includes(slotPickerTarget));
                    if (matchingCat) {
                      handleSelectEquipCategory(matchingCat.key);
                    }
                    setNewItemSlot(slotPickerTarget);
                    setNewItemDestination('equipped');
                    setSlotPickerTarget(null);
                    setIsAddModalOpen(true);
                  }}
                  className="flex items-center gap-1 text-[11px] font-bold text-amber-300 hover:text-amber-200 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 rounded-xl px-2.5 py-1 transition-all cursor-pointer shadow-sm shrink-0"
                  title="Criar e equipar um novo item sob medida para este espaço"
                >
                  <Plus size={13} className="stroke-[2.5]" />
                  <span>Criar Novo</span>
                </button>
              )}
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 flex flex-col gap-2 custom-scrollbar">
              {allItems.map(it => {
                const isEquippedHere = it.equipped && (inferItemSlot(it) === slotPickerTarget);
                const rarity = getItemRarity(it);

                return (
                  <div
                    key={`picker_${it.category}_${it.id}`}
                    onClick={() => equipItemToSlot(it, slotPickerTarget)}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                      isEquippedHere
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'bg-white/5 border-white/10 hover:border-amber-500/60 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-black/50 border ${rarity.border}`}>
                        <ItemIcon item={it} size={18} />
                      </div>
                      <div>
                        <div className={`text-xs font-bold ${rarity.text}`}>{it.name}</div>
                        <div className="text-[10px] text-white/50">{formatWeight(it.weight || 0)}</div>
                      </div>
                    </div>

                    <button className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 cursor-pointer">
                      {isEquippedHere ? 'Equipado' : 'Equipar'}
                    </button>
                  </div>
                );
              })}
            </div>
            
            <div className="flex items-center justify-end p-3 sm:p-4 border-t border-white/10 shrink-0 bg-black/40">
              <button
                type="button"
                onClick={() => setSlotPickerTarget(null)}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ========================================================================= */}
      {/* 6. MODAL: ADICIONAR NOVO EQUIPAMENTO / ITEM                                */}
      {/* ========================================================================= */}
      {isAddModalOpen && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setIsAddModalOpen(false)}
        >
          <div 
            className="bg-[#0b0816] border border-amber-500/30 rounded-3xl max-w-xl w-full h-[92vh] max-h-[850px] min-h-[460px] shadow-2xl flex flex-col overflow-hidden text-xs animate-in fade-in zoom-in-95 duration-200 ease-out"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 shrink-0 bg-white/[0.02]">
              <div className="flex items-center gap-2.5 text-amber-400 font-bold text-sm">
                <Plus size={18} className="stroke-[2.5]" />
                <span className="uppercase tracking-wider">Novo Equipamento / Item</span>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="text-white/40 hover:text-white p-1 rounded-lg cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateNewItem} className="flex-1 min-h-0 flex flex-col overflow-hidden">
              <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 flex flex-col gap-4 custom-scrollbar">
                {/* 1. SELEÇÃO DE CATEGORIA DE EQUIPAMENTO (SISTEMA DE PARSING PRÉ-CONFIGURADO) */}
                <div className="shrink-0 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                      Categoria do Equipamento
                    </label>
                    <span className="text-[10px] text-white/40 font-mono text-right">
                      Limita slots e atributos
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 max-h-36 overflow-y-auto pr-1 custom-scrollbar">
                    {EQUIPMENT_CATEGORIES.map(cat => {
                      const isSelected = selectedEquipCategoryKey === cat.key;
                      const CatIcon = cat.icon;
                      return (
                        <button
                          key={cat.key}
                          type="button"
                          onClick={() => handleSelectEquipCategory(cat.key)}
                          className={`p-2 rounded-xl border flex flex-col items-start gap-1 transition-all text-left cursor-pointer ${
                            isSelected
                              ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-sm'
                              : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white hover:bg-white/[0.07]'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 w-full">
                            <CatIcon size={14} className={isSelected ? 'text-amber-400' : 'text-white/40'} />
                            <span className="text-[11px] font-bold truncate leading-tight">{cat.label}</span>
                          </div>
                          <span className="text-[9px] text-white/40 leading-none truncate w-full">{cat.groupLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. MODELOS PRÉ-CONFIGURADOS (PRESETS RÁPIDOS) */}
                {(() => {
                  const currentCat = EQUIPMENT_CATEGORIES.find(c => c.key === selectedEquipCategoryKey);
                  if (!currentCat || currentCat.presetTemplates.length === 0) return null;
                  return (
                    <div className="shrink-0 flex flex-col gap-1.5 bg-black/40 border border-white/5 rounded-2xl p-2.5">
                      <span className="text-[10px] uppercase font-bold text-white/50 tracking-wider">
                        Modelos Pré-Configurados (Clique para preencher):
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {currentCat.presetTemplates.map((p, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => applyPresetTemplate(p)}
                            className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-[11px] font-medium transition-all cursor-pointer"
                          >
                            {p.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* 3. NOME E PESO */}
                <div className="shrink-0 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-white/60">Nome do Equipamento *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Espada Longa Rúnica..."
                      value={newItemName}
                      onChange={(e) => setNewItemName(e.target.value)}
                      className="bg-black/50 border border-white/10 rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-amber-500/50"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-white/60">Peso (gramas)</label>
                    <NumericInput
                      min={0}
                      value={newItemWeight}
                      onChange={(val) => setNewItemWeight(val)}
                      className="bg-black/50 border border-white/10 rounded-xl p-2.5 text-slate-200 font-mono focus:outline-none"
                    />
                    <div className="flex gap-1 mt-1">
                      {[500, 1500, 3000, 6000].map(w => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => setNewItemWeight(w)}
                          className="text-[9px] font-mono text-white/40 hover:text-amber-300 bg-white/5 px-1 py-0.5 rounded cursor-pointer"
                        >
                          {w >= 1000 ? `${w/1000}kg` : `${w}g`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 4. DESTINO DIRETO & ESPAÇO NO CORPO */}
                <div className="shrink-0 flex flex-col gap-2.5 bg-black/35 border border-white/10 rounded-2xl p-3">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-white/70 uppercase tracking-wider">
                      Destino do Item ao Salvar
                    </label>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setNewItemDestination('bag')}
                      className={`py-2 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        newItemDestination === 'bag'
                          ? 'bg-sky-500/20 border-sky-400 text-sky-200 shadow-sm'
                          : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white'
                      }`}
                    >
                      <Backpack size={13} />
                      <span>Mochila</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setNewItemDestination('equipped')}
                      className={`py-2 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        newItemDestination === 'equipped'
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 shadow-sm'
                          : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white'
                      }`}
                    >
                      <Check size={13} />
                      <span>Equipar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setNewItemDestination('stored')}
                      className={`py-2 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        newItemDestination === 'stored'
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-sm'
                          : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white'
                      }`}
                    >
                      <Archive size={13} />
                      <span>Armazenar</span>
                    </button>
                  </div>

                  {newItemDestination === 'stored' ? (
                    <div className="flex flex-col gap-2 pt-1 border-t border-white/10">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                        <MapPin size={11} />
                        <span>Onde guardar no Depósito? (Isento da carga pessoal)</span>
                      </label>
                      <input
                        type="text"
                        value={newItemStorageLocation}
                        onChange={(e) => setNewItemStorageLocation(e.target.value)}
                        placeholder="Ex: Carroça, Estalagem, Cofre..."
                        className="bg-black/60 border border-amber-500/30 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {savedStorageLocations.map(loc => (
                          <button
                            key={loc}
                            type="button"
                            onClick={() => setNewItemStorageLocation(loc)}
                            className={`px-2 py-0.5 rounded-lg text-[10px] border transition-colors cursor-pointer ${
                              newItemStorageLocation.toLowerCase() === loc.toLowerCase()
                                ? 'bg-amber-500/25 border-amber-400 text-amber-200 font-bold'
                                : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
                            }`}
                          >
                            {loc}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1 pt-1 border-t border-white/10">
                      <label className="text-[10px] font-bold text-white/50 uppercase">Espaço no Corpo (Slot)</label>
                      <select
                        value={newItemSlot}
                        onChange={(e) => setNewItemSlot(e.target.value as EquipmentSlot)}
                        className="bg-black/60 border border-white/10 rounded-xl p-2 text-slate-200 focus:outline-none cursor-pointer"
                      >
                        {(() => {
                          const currentCat = EQUIPMENT_CATEGORIES.find(c => c.key === selectedEquipCategoryKey);
                          const allowed = currentCat ? currentCat.allowedSlots : EQUIPMENT_SLOTS.map(s => s.id);
                          return EQUIPMENT_SLOTS.filter(s => allowed.includes(s.id)).map(s => (
                            <option key={s.id} value={s.id}>{s.label}</option>
                          ));
                        })()}
                      </select>
                    </div>
                  )}
                </div>

                {/* 5. ATRIBUTOS ESPECÍFICOS DE ACORDO COM A CATEGORIA */}
                {(() => {
                  const currentCat = EQUIPMENT_CATEGORIES.find(c => c.key === selectedEquipCategoryKey);
                  const kind = currentCat ? currentCat.kind : newCategory;

                  if (kind === 'weapon') {
                    return (
                      <div className="shrink-0 flex flex-col gap-2.5 bg-amber-500/[0.04] border border-amber-500/20 rounded-2xl p-3">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                          Atributos de Combate da Arma
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="flex flex-col gap-1.5 bg-black/40 p-2.5 rounded-xl border border-white/5">
                            <span className="text-[10px] font-bold text-white/70">Estocada / Perfuração</span>
                            <div className="grid grid-cols-2 gap-1.5">
                              <div>
                                <span className="text-[9px] text-white/40">Dano</span>
                                <input
                                  type="text"
                                  value={weaponThrustDmg}
                                  onChange={(e) => setWeaponThrustDmg(e.target.value)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-amber-300 text-xs"
                                />
                              </div>
                              <div>
                                <span className="text-[9px] text-white/40">Tipo</span>
                                <select
                                  value={weaponThrustType}
                                  onChange={(e) => setWeaponThrustType(e.target.value)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-xs text-white/80 cursor-pointer"
                                >
                                  <option value="per">Perfurante</option>
                                  <option value="cor">Cortante</option>
                                  <option value="esm">Esmagamento</option>
                                </select>
                              </div>
                              <div>
                                <span className="text-[9px] text-white/40">Custo (AP)</span>
                                <NumericInput
                                  min={1}
                                  value={weaponThrustAP}
                                  onChange={(val) => setWeaponThrustAP(val)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-cyan-300 text-xs"
                                />
                              </div>
                              <div>
                                <span className="text-[9px] text-white/40">Precisão</span>
                                <NumericInput
                                  allowNegative
                                  value={weaponThrustPre}
                                  onChange={(val) => setWeaponThrustPre(val)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-emerald-300 text-xs"
                                />
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col gap-1.5 bg-black/40 p-2.5 rounded-xl border border-white/5">
                            <span className="text-[10px] font-bold text-white/70">Golpe / Corte</span>
                            <div className="grid grid-cols-2 gap-1.5">
                              <div>
                                <span className="text-[9px] text-white/40">Dano</span>
                                <input
                                  type="text"
                                  value={weaponSwingDmg}
                                  onChange={(e) => setWeaponSwingDmg(e.target.value)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-amber-300 text-xs"
                                />
                              </div>
                              <div>
                                <span className="text-[9px] text-white/40">Tipo</span>
                                <select
                                  value={weaponSwingType}
                                  onChange={(e) => setWeaponSwingType(e.target.value)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-xs text-white/80 cursor-pointer"
                                >
                                  <option value="cor">Cortante</option>
                                  <option value="esm">Esmagamento</option>
                                  <option value="per">Perfurante</option>
                                </select>
                              </div>
                              <div>
                                <span className="text-[9px] text-white/40">Custo (AP)</span>
                                <NumericInput
                                  min={1}
                                  value={weaponSwingAP}
                                  onChange={(val) => setWeaponSwingAP(val)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-cyan-300 text-xs"
                                />
                              </div>
                              <div>
                                <span className="text-[9px] text-white/40">Precisão</span>
                                <NumericInput
                                  allowNegative
                                  value={weaponSwingPre}
                                  onChange={(val) => setWeaponSwingPre(val)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-emerald-300 text-xs"
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Alcance, Resistência e Durabilidade da Arma */}
                        <div className="grid grid-cols-3 gap-2 pt-1 border-t border-amber-500/15">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[9px] text-white/50 uppercase font-semibold">Alcance</span>
                            <input
                              type="text"
                              value={weaponReach}
                              onChange={(e) => setWeaponReach(e.target.value)}
                              placeholder="Ex: 0, 2, 25m..."
                              className="bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-amber-300 text-xs"
                            />
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[9px] text-white/50 uppercase font-semibold">Resistência</span>
                            <NumericInput
                              min={0}
                              value={weaponResistance}
                              onChange={(val) => setWeaponResistance(val)}
                              className="bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-emerald-300 text-xs"
                            />
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[9px] text-white/50 uppercase font-semibold">Durabilidade</span>
                            <NumericInput
                              min={0}
                              value={weaponDurability}
                              onChange={(val) => setWeaponDurability(val)}
                              className="bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-cyan-300 text-xs"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  }

                  if (kind === 'armor') {
                    return (
                      <div className="shrink-0 flex flex-col gap-2.5 bg-cyan-500/[0.04] border border-cyan-500/20 rounded-2xl p-3">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                          Defesas e Proteções (Divisor /N & Cobertura 0–5)
                        </span>
                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[9px] text-white/40 uppercase">Corte (/N)</span>
                            <NumericInput
                              min={2}
                              max={5}
                              value={armorSlashing}
                              onChange={(val) => setArmorSlashing(val)}
                              className="bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-cyan-300 text-xs"
                            />
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[9px] text-white/40 uppercase">Esmag. (/N)</span>
                            <NumericInput
                              min={2}
                              max={5}
                              value={armorBludgeoning}
                              onChange={(val) => setArmorBludgeoning(val)}
                              className="bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-cyan-300 text-xs"
                            />
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[9px] text-white/40 uppercase">Perf. (/N)</span>
                            <NumericInput
                              min={2}
                              max={5}
                              value={armorPiercing}
                              onChange={(val) => setArmorPiercing(val)}
                              className="bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-cyan-300 text-xs"
                            />
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[9px] text-white/40 uppercase">Cob. (0-5)</span>
                            <NumericInput
                              min={0}
                              max={5}
                              value={armorCoverage}
                              onChange={(val) => setArmorCoverage(val)}
                              className="bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-amber-300 text-xs"
                            />
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[9px] text-white/40 uppercase">Res.</span>
                            <NumericInput
                              min={0}
                              value={armorResistance}
                              onChange={(val) => setArmorResistance(val)}
                              className="bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-emerald-300 text-xs"
                            />
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[9px] text-white/40 uppercase">Durab.</span>
                            <NumericInput
                              min={0}
                              value={armorDurability}
                              onChange={(val) => setArmorDurability(val)}
                              className="bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-slate-300 text-xs"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  }

                  if (kind === 'general') {
                    return (
                      <div className="shrink-0 flex flex-col gap-2.5 bg-sky-500/[0.04] border border-sky-500/20 rounded-2xl p-3">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                          Propriedades de Item Geral / ETC / Miscelânea
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="flex flex-col gap-1">
                            <label className="text-[9px] text-white/50 uppercase font-semibold">Classificação</label>
                            <select
                              value={newGeneralItemType || 'misc'}
                              onChange={(e) => setNewGeneralItemType(e.target.value as GeneralItem['itemType'])}
                              className="bg-black/60 border border-white/10 rounded-xl p-2 text-slate-200 text-xs focus:outline-none cursor-pointer"
                            >
                              <option value="misc">ETC / Miscelânea</option>
                              <option value="tool">Ferramenta / Kit</option>
                              <option value="supply">Suprimento</option>
                              <option value="consumable">Consumível / Poção</option>
                              <option value="valuable">Valioso / Tesouro</option>
                            </select>
                          </div>
                          <div className="flex flex-col gap-1">
                            <label className="text-[9px] text-white/50 uppercase font-semibold">Quantidade</label>
                            <NumericInput
                              min={1}
                              value={newItemQuantity}
                              onChange={(val) => setNewItemQuantity(val)}
                              className="bg-black/60 border border-white/10 rounded-xl p-2 text-center font-mono font-bold text-sky-300 text-xs focus:outline-none"
                            />
                          </div>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-[9px] text-white/50 uppercase font-semibold">Efeito / Utilidade Física</span>
                          <input
                            type="text"
                            value={newItemExtras}
                            onChange={(e) => setNewItemExtras(e.target.value)}
                            placeholder="Ex: Usos, cargas, regra utilitária..."
                            className="bg-black/60 border border-white/10 rounded-xl p-2 text-slate-200 focus:outline-none"
                          />
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div className="shrink-0 flex flex-col gap-1.5 bg-sky-500/[0.04] border border-sky-500/20 rounded-2xl p-3">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                        Propriedade Estrutural / Utilidade do Acessório
                      </span>
                      <input
                        type="text"
                        value={newItemExtras}
                        onChange={(e) => setNewItemExtras(e.target.value)}
                        placeholder="Ex: +1 Precisão condicional, foco ritual..."
                        className="bg-black/60 border border-white/10 rounded-xl p-2 text-slate-200 focus:outline-none"
                      />
                    </div>
                  );
                })()}

                {/* 6. CAMPO DEDICADO DE EFEITO MÁGICO / ENCANTAMENTO */}
                <div className="shrink-0 flex flex-col gap-1.5 bg-violet-500/[0.06] border border-violet-500/25 rounded-2xl p-3">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
                    <Sparkles size={13} className="text-violet-400" />
                    <span>Efeito Mágico / Encantamento (Opcional)</span>
                  </label>
                  <textarea
                    rows={2}
                    value={newItemMagicalEffect}
                    onChange={(e) => setNewItemMagicalEffect(e.target.value)}
                    placeholder="Ex: Runas de fogo (+1d4 ígneo 1x/cena), absorve 1 magia por descanso, brilha perto de mortos-vivos..."
                    className="bg-black/60 border border-violet-500/25 rounded-xl p-2.5 text-slate-100 placeholder:text-white/30 focus:outline-none focus:border-violet-400"
                  />
                </div>

                {/* 7. DESCRIÇÃO / NOTAS EXTRAS */}
                <div className="shrink-0 flex flex-col gap-1">
                  <label className="text-[11px] font-bold text-white/60">Descrição / Histórico</label>
                  <textarea
                    rows={2}
                    value={newItemDesc}
                    onChange={(e) => setNewItemDesc(e.target.value)}
                    placeholder="História, aparência ou anotações do item..."
                    className="bg-black/50 border border-white/10 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                  />
                </div>

                {/* 8. CALCULADORA DE PA & RARIDADE (AO FINAL, POLIDA E COMPLETA) */}
                <div className="shrink-0 flex flex-col gap-3 bg-gradient-to-b from-black/60 to-amber-950/15 border border-amber-500/35 rounded-2xl p-3.5 sm:p-4 relative overflow-hidden">
                  <div className="absolute -top-8 -right-8 w-36 h-36 bg-amber-500/10 rounded-full blur-[45px] pointer-events-none" />

                  {/* Cabeçalho da Calculadora */}
                  <div className="flex flex-wrap items-center justify-between gap-2 relative z-10">
                    <div className="flex items-center gap-1.5">
                      <Sparkles size={14} className="text-amber-400 shrink-0" />
                      <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                        Calculadora de PA & Raridade:
                      </span>
                      <span className={`text-xs font-extrabold ${ITEM_RARITIES[newItemStars].text}`}>
                        {ITEM_RARITIES[newItemStars].starSymbol} {ITEM_RARITIES[newItemStars].name}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowPaQuickTable(true)}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 text-amber-300 border border-amber-500/45 text-[10px] font-mono font-bold transition-all cursor-pointer flex items-center gap-1 shadow-sm"
                      title="Ver Tabela Completa de Regras e Tetos de PA"
                    >
                      <Hammer size={12} />
                      <span>Tabela de PA</span>
                    </button>
                  </div>

                  {/* Seletor de Meta de PA + Qualidade (1★ a 9★) */}
                  <div className="flex flex-col gap-2 bg-black/50 border border-white/10 rounded-xl p-2.5 relative z-10">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-white/75 font-semibold">
                        Meta de PA (Ponto Zero = 3★):
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const cur = Number(newItemPaSpent) || 0;
                            const next = Math.max(-10, cur - 1);
                            setNewItemPaSpent(next);
                            setNewItemStars(resolveItemRarityByPA(next).stars);
                          }}
                          className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center cursor-pointer"
                        >
                          -
                        </button>
                        <NumericInput
                          min={-10}
                          max={60}
                          allowNegative
                          value={newItemPaSpent}
                          onChange={(val) => {
                            setNewItemPaSpent(val);
                            setNewItemStars(resolveItemRarityByPA(val).stars);
                          }}
                          className="w-16 bg-black border border-amber-500/40 rounded-lg p-1 text-center font-mono font-bold text-amber-300 text-xs focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const cur = Number(newItemPaSpent) || 0;
                            const next = Math.min(60, cur + 1);
                            setNewItemPaSpent(next);
                            setNewItemStars(resolveItemRarityByPA(next).stars);
                          }}
                          className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Grid de Estrelas 1★ a 9★ */}
                    <div className="grid grid-cols-3 sm:grid-cols-9 gap-1">
                      {ITEM_RARITY_LIST.map((r) => {
                        const isSelected = newItemStars === r.stars;
                        const budget = getItemCraftingBudget(r.stars);
                        return (
                          <button
                            key={r.stars}
                            type="button"
                            onClick={() => {
                              setNewItemStars(r.stars);
                              setNewItemPaSpent(budget.pa);
                            }}
                            className={`p-1.5 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                              isSelected
                                ? `${r.bgGlow} ${r.border} ${r.text} shadow-sm ring-1 ring-amber-400/60`
                                : 'bg-white/[0.02] border-white/5 text-white/45 hover:text-white hover:bg-white/5'
                            }`}
                            title={`${r.starSymbol} ${r.name} (${budget.pa > 0 ? `+${budget.pa}` : budget.pa} PA)`}
                          >
                            <span className="font-mono font-bold text-[11px] leading-tight">{r.starSymbol}</span>
                            <span className="text-[9px] font-mono opacity-75 leading-tight">{budget.pa > 0 ? `+${budget.pa}` : budget.pa}PA</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Aleatorizador Matemático + Opções de PA Mágico / Reduções */}
                  <div className="flex flex-col gap-2 bg-black/50 border border-amber-500/20 rounded-xl p-2.5 relative z-10">
                    <button
                      type="button"
                      onClick={handleRandomizeProperties}
                      className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500/25 via-amber-500/35 to-yellow-500/25 hover:from-amber-500/35 hover:to-yellow-500/35 border border-amber-400/60 text-amber-200 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99] shadow-sm"
                    >
                      <Shuffle size={14} className="text-amber-300" />
                      <span>
                        Aleatorizar Propriedades para {(Number(newItemPaSpent) || 0) > 0 ? `+${newItemPaSpent}` : newItemPaSpent} PA
                      </span>
                    </button>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                      <label className="flex items-center gap-1.5 text-white/75 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={ignoreMagicInPA}
                          onChange={(e) => setIgnoreMagicInPA(e.target.checked)}
                          className="rounded text-violet-400 focus:ring-0 cursor-pointer"
                        />
                        <span>Ignorar efeito mágico no PA</span>
                      </label>

                      <label className="flex items-center gap-1.5 text-white/75 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={allowDrawbacksInRandomizer}
                          onChange={(e) => setAllowDrawbacksInRandomizer(e.target.checked)}
                          className="rounded text-amber-400 focus:ring-0 cursor-pointer"
                        />
                        <span>Permitir reduções (-PA)</span>
                      </label>
                    </div>

                    {!ignoreMagicInPA && (
                      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/10">
                        <span className="text-[10px] text-violet-300 font-semibold">
                          PA reservado p/ Efeito Mágico:
                        </span>
                        <NumericInput
                          min={0}
                          max={40}
                          value={magicPaReserve}
                          onChange={(val) => setMagicPaReserve(val)}
                          className="w-16 bg-black/70 border border-violet-500/40 rounded-lg p-1 text-center font-mono text-violet-300 text-xs focus:outline-none"
                        />
                      </div>
                    )}
                  </div>

                  {/* Resumo ao Vivo da Matemática V2 */}
                  <div className="grid grid-cols-3 gap-2 bg-black/60 border border-white/10 rounded-xl p-2.5 text-center font-mono relative z-10">
                    <div className="flex flex-col">
                      <span className="text-[9px] text-white/45 uppercase">PA Atual (Build)</span>
                      <strong className="text-xs text-amber-300">
                        {paCalcState.totalNetPA > 0 ? `+${paCalcState.totalNetPA}` : paCalcState.totalNetPA} PA
                      </strong>
                    </div>
                    <div className="flex flex-col border-x border-white/10">
                      <span className="text-[9px] text-white/45 uppercase">Diferença p/ Meta</span>
                      <strong
                        className={`text-xs ${
                          paCalcState.diffFromTarget === 0
                            ? 'text-emerald-300'
                            : paCalcState.diffFromTarget > 0
                              ? 'text-rose-300'
                              : 'text-sky-300'
                        }`}
                      >
                        {paCalcState.diffFromTarget === 0
                          ? 'Exato (0)'
                          : paCalcState.diffFromTarget > 0
                            ? `+${paCalcState.diffFromTarget} PA`
                            : `${paCalcState.diffFromTarget} PA`}
                      </strong>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[9px] text-white/45 uppercase">Qualidade Real</span>
                      <strong className={`text-xs ${ITEM_RARITIES[paCalcState.resolvedQuality.stars].text}`}>
                        {paCalcState.resolvedQuality.starSymbol}
                      </strong>
                    </div>
                  </div>

                  {paCalcState.breakdown.overDrawbackLimit && (
                    <div className="text-[10px] text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-2.5 py-1.5 relative z-10">
                      Atenção V2: Créditos por reduções ({paCalcState.breakdown.creditPA} PA) excedem o teto permitido (-{paCalcState.breakdown.maxAllowedCredit} PA).
                    </div>
                  )}

                  {/* Ajustes Mínimos (Tweaks +/-) */}
                  <div className="flex flex-col gap-2 bg-black/45 border border-white/10 rounded-xl p-2.5 relative z-10">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                        Ajustes Mínimos (Tweaks +/-)
                      </span>
                      <button
                        type="button"
                        onClick={() => applyPresetTemplate(
                          EQUIPMENT_CATEGORIES.find(c => c.key === selectedEquipCategoryKey)?.presetTemplates[0] ||
                          EQUIPMENT_CATEGORIES[0].presetTemplates[0]
                        )}
                        className="text-[10px] text-white/45 hover:text-amber-300 underline cursor-pointer"
                      >
                        Resetar Base 3★
                      </button>
                    </div>

                    {paCalcState.kind === 'weapon' && (
                      <div className="flex flex-col gap-2 text-[10px]">
                        {/* Tweaks Estocada */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-white/[0.02] p-2 rounded-lg border border-white/5">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-white/55">Est.Dado</span>
                            <div className="flex items-center gap-1">
                              <button type="button" onClick={() => setWeaponThrustDmg(d => stepFormulaDie(d, -1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                              <span className="font-mono text-amber-300 w-8 text-center">{DICE_STEPS[parseDamageFormula(weaponThrustDmg).dieIndex]}</span>
                              <button type="button" onClick={() => setWeaponThrustDmg(d => stepFormulaDie(d, 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                            </div>
                          </div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-white/55">Est.Fixo</span>
                            <div className="flex items-center gap-1">
                              <button type="button" onClick={() => setWeaponThrustDmg(d => stepFormulaFlat(d, -1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                              <span className="font-mono text-amber-300 w-6 text-center">{parseDamageFormula(weaponThrustDmg).flatBonus >= 0 ? `+${parseDamageFormula(weaponThrustDmg).flatBonus}` : parseDamageFormula(weaponThrustDmg).flatBonus}</span>
                              <button type="button" onClick={() => setWeaponThrustDmg(d => stepFormulaFlat(d, 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                            </div>
                          </div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-white/55">Est.AP</span>
                            <div className="flex items-center gap-1">
                              <button type="button" onClick={() => setWeaponThrustAP(v => Math.max(1, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                              <span className="font-mono text-cyan-300 w-5 text-center">{weaponThrustAP}</span>
                              <button type="button" onClick={() => setWeaponThrustAP(v => Math.min(12, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                            </div>
                          </div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-white/55">Est.Prec</span>
                            <div className="flex items-center gap-1">
                              <button type="button" onClick={() => setWeaponThrustPre(v => Math.max(-3, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                              <span className="font-mono text-emerald-300 w-6 text-center">{weaponThrustPre >= 0 ? `+${weaponThrustPre}` : weaponThrustPre}</span>
                              <button type="button" onClick={() => setWeaponThrustPre(v => Math.min(6, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                            </div>
                          </div>
                        </div>

                        {/* Tweaks Golpe */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-white/[0.02] p-2 rounded-lg border border-white/5">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-white/55">Glp.Dado</span>
                            <div className="flex items-center gap-1">
                              <button type="button" onClick={() => setWeaponSwingDmg(d => stepFormulaDie(d, -1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                              <span className="font-mono text-amber-300 w-8 text-center">{DICE_STEPS[parseDamageFormula(weaponSwingDmg).dieIndex]}</span>
                              <button type="button" onClick={() => setWeaponSwingDmg(d => stepFormulaDie(d, 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                            </div>
                          </div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-white/55">Glp.Fixo</span>
                            <div className="flex items-center gap-1">
                              <button type="button" onClick={() => setWeaponSwingDmg(d => stepFormulaFlat(d, -1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                              <span className="font-mono text-amber-300 w-6 text-center">{parseDamageFormula(weaponSwingDmg).flatBonus >= 0 ? `+${parseDamageFormula(weaponSwingDmg).flatBonus}` : parseDamageFormula(weaponSwingDmg).flatBonus}</span>
                              <button type="button" onClick={() => setWeaponSwingDmg(d => stepFormulaFlat(d, 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                            </div>
                          </div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-white/55">Glp.AP</span>
                            <div className="flex items-center gap-1">
                              <button type="button" onClick={() => setWeaponSwingAP(v => Math.max(1, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                              <span className="font-mono text-cyan-300 w-5 text-center">{weaponSwingAP}</span>
                              <button type="button" onClick={() => setWeaponSwingAP(v => Math.min(12, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                            </div>
                          </div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-white/55">Glp.Prec</span>
                            <div className="flex items-center gap-1">
                              <button type="button" onClick={() => setWeaponSwingPre(v => Math.max(-3, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                              <span className="font-mono text-emerald-300 w-6 text-center">{weaponSwingPre >= 0 ? `+${weaponSwingPre}` : weaponSwingPre}</span>
                              <button type="button" onClick={() => setWeaponSwingPre(v => Math.min(6, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                            </div>
                          </div>
                        </div>

                        {/* Tweaks Gerais da Arma */}
                        <div className="grid grid-cols-3 gap-1.5 bg-white/[0.02] p-2 rounded-lg border border-white/5">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-white/55">Alc.</span>
                            <div className="flex items-center gap-1">
                              <button type="button" onClick={() => setWeaponReach(r => stepReachString(r, -1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                              <span className="font-mono text-amber-300">{weaponReach}</span>
                              <button type="button" onClick={() => setWeaponReach(r => stepReachString(r, 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                            </div>
                          </div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-white/55">Res.</span>
                            <div className="flex items-center gap-1">
                              <button type="button" onClick={() => setWeaponResistance(v => Math.max(1, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                              <span className="font-mono text-emerald-300">{weaponResistance}</span>
                              <button type="button" onClick={() => setWeaponResistance(v => v + 1)} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                            </div>
                          </div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-white/55">Dur.</span>
                            <div className="flex items-center gap-1">
                              <button type="button" onClick={() => setWeaponDurability(v => Math.max(2, v - 2))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-2</button>
                              <span className="font-mono text-cyan-300">{weaponDurability}</span>
                              <button type="button" onClick={() => setWeaponDurability(v => v + 2)} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+2</button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {paCalcState.kind === 'armor' && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[10px]">
                        <div className="flex items-center justify-between bg-white/[0.02] p-2 rounded-lg border border-white/5">
                          <span className="text-white/55">Corte</span>
                          <div className="flex items-center gap-1">
                            <button type="button" onClick={() => setArmorSlashing(v => Math.min(5, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                            <span className="font-mono text-cyan-300">/{armorSlashing}</span>
                            <button type="button" onClick={() => setArmorSlashing(v => Math.max(2, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between bg-white/[0.02] p-2 rounded-lg border border-white/5">
                          <span className="text-white/55">Esmag.</span>
                          <div className="flex items-center gap-1">
                            <button type="button" onClick={() => setArmorBludgeoning(v => Math.min(5, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                            <span className="font-mono text-cyan-300">/{armorBludgeoning}</span>
                            <button type="button" onClick={() => setArmorBludgeoning(v => Math.max(2, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between bg-white/[0.02] p-2 rounded-lg border border-white/5">
                          <span className="text-white/55">Perf.</span>
                          <div className="flex items-center gap-1">
                            <button type="button" onClick={() => setArmorPiercing(v => Math.min(5, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                            <span className="font-mono text-cyan-300">/{armorPiercing}</span>
                            <button type="button" onClick={() => setArmorPiercing(v => Math.max(2, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between bg-white/[0.02] p-2 rounded-lg border border-white/5">
                          <span className="text-white/55">Cob.</span>
                          <div className="flex items-center gap-1">
                            <button type="button" onClick={() => setArmorCoverage(v => Math.max(0, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                            <span className="font-mono text-amber-300">{armorCoverage}</span>
                            <button type="button" onClick={() => setArmorCoverage(v => Math.min(5, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between bg-white/[0.02] p-2 rounded-lg border border-white/5">
                          <span className="text-white/55">Res.</span>
                          <div className="flex items-center gap-1">
                            <button type="button" onClick={() => setArmorResistance(v => Math.max(1, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                            <span className="font-mono text-emerald-300">{armorResistance}</span>
                            <button type="button" onClick={() => setArmorResistance(v => v + 1)} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between bg-white/[0.02] p-2 rounded-lg border border-white/5">
                          <span className="text-white/55">Dur.</span>
                          <div className="flex items-center gap-1">
                            <button type="button" onClick={() => setArmorDurability(v => Math.max(2, v - 2))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-2</button>
                            <span className="font-mono text-slate-200">{armorDurability}</span>
                            <button type="button" onClick={() => setArmorDurability(v => v + 2)} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+2</button>
                          </div>
                        </div>
                      </div>
                    )}

                    {(paCalcState.kind === 'accessory' || paCalcState.kind === 'general') && (
                      <div className="flex flex-col gap-2 text-[10px]">
                        <div className="flex flex-wrap gap-1">
                          {ACCESSORY_UTIL_PROPERTIES.slice(0, 6).map(prop => (
                            <button
                              key={prop.id}
                              type="button"
                              onClick={() => {
                                setNewItemExtras(prev => prev ? `${prev} + ${prop.text}` : prop.text);
                                setAccessoryManualPa(v => v + prop.pa);
                              }}
                              className="px-2 py-1 rounded-lg bg-white/5 hover:bg-amber-500/20 border border-white/10 hover:border-amber-400/40 text-white/75 hover:text-amber-200 transition-colors cursor-pointer"
                            >
                              + {prop.label} ({prop.pa}PA)
                            </button>
                          ))}
                        </div>
                        <div className="flex items-center justify-between bg-white/[0.02] p-2 rounded-lg border border-white/5">
                          <span className="text-white/60">Ajuste Manual de PA do Item:</span>
                          <div className="flex items-center gap-1.5">
                            <button type="button" onClick={() => setAccessoryManualPa(v => Math.max(-10, v - 1))} className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                            <span className="font-mono font-bold text-amber-300 w-10 text-center">{accessoryManualPa > 0 ? `+${accessoryManualPa}` : accessoryManualPa}</span>
                            <button type="button" onClick={() => setAccessoryManualPa(v => Math.min(50, v + 1))} className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <p className="text-[10px] text-white/55 italic px-1 leading-relaxed relative z-10">
                    <strong>{ITEM_RARITIES[newItemStars].name}</strong>: "{ITEM_RARITIES[newItemStars].description}"
                  </p>
                </div>
              </div>

              {/* BOTÕES DE AÇÃO FIXADOS NO RODAPÉ */}
              <div className="flex items-center justify-end gap-2 p-3 sm:p-4 border-t border-white/10 shrink-0 bg-black/40">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-black font-bold transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] cursor-pointer flex items-center gap-1.5"
                >
                  <Check size={16} />
                  <span>
                    {newItemDestination === 'stored'
                      ? 'Salvar no Depósito'
                      : newItemDestination === 'equipped'
                        ? 'Salvar e Equipar'
                        : 'Salvar Item'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* ========================================================================= */}
      {/* 6.1 MODAL DE TABELA RÁPIDA DE PA E ORÇAMENTOS                              */}
      {/* ========================================================================= */}
      {showPaQuickTable && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setShowPaQuickTable(false)}
        >
          <div 
            className="bg-[#0b0816] border border-amber-500/40 rounded-3xl max-w-2xl w-full max-h-[85vh] shadow-2xl flex flex-col overflow-hidden text-xs animate-in zoom-in-95 duration-200"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 shrink-0 bg-white/[0.02]">
              <div className="flex items-center gap-2.5 text-amber-400 font-bold text-sm">
                <Hammer size={18} className="text-amber-400" />
                <div className="flex items-center gap-2">
                  <span className="uppercase tracking-wider">Tabela de PA & Orçamentos de Criação</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono">1★ a 9★</span>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setShowPaQuickTable(false)} 
                className="text-white/40 hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-6 overflow-y-auto custom-scrollbar flex flex-col gap-4">
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-3 text-amber-200 text-[11px] leading-relaxed">
                <strong>Sistema Bruxo V2.0 (Ponto Zero = 3★):</strong> O item <strong>3★ Comum</strong> vale <strong>0 PA</strong> e representa o arquétipo base da categoria. Qualidades inferiores (<strong>1★ = -4 PA</strong>, <strong>2★ = -2 PA</strong>) exigem defeitos reais, e qualidades superiores (<strong>4★ = +4 PA</strong> até <strong>9★ = +40 PA</strong>) compram melhorias com custo marginal progressivo.
              </div>

              {/* Tabela dos 9 Níveis */}
              <div className="border border-white/10 rounded-2xl overflow-hidden bg-black/40">
                <div className="grid grid-cols-6 gap-2 p-2.5 bg-white/5 border-b border-white/10 font-bold text-[10px] text-white/60 uppercase tracking-wider">
                  <span className="col-span-2">Qualidade & Nível</span>
                  <span className="text-center">Saldo PA</span>
                  <span className="text-center">Red. AP</span>
                  <span className="text-center">Precisão</span>
                  <span className="text-center">Dano / Dado</span>
                </div>

                <div className="divide-y divide-white/5 text-[11px] font-mono">
                  {ITEM_RARITY_LIST.map((r) => {
                    const budget = getItemCraftingBudget(r.stars);
                    const isSelectedInModal = newItemStars === r.stars;

                    return (
                      <div 
                        key={r.stars} 
                        onClick={() => {
                          setNewItemStars(r.stars);
                          setNewItemPaSpent(budget.pa);
                          setShowPaQuickTable(false);
                        }}
                        className={`grid grid-cols-6 gap-2 p-2.5 items-center transition-colors cursor-pointer hover:bg-white/5 ${
                          isSelectedInModal ? `${r.bgGlow} ring-1 ring-amber-400/50` : ''
                        }`}
                        title="Clique para selecionar este nível no item"
                      >
                        <div className="col-span-2 flex items-center gap-2">
                          <span className={`font-bold ${r.text}`}>{r.starSymbol}</span>
                          <span className="text-slate-200 font-sans font-medium text-xs">{r.name}</span>
                        </div>

                        <div className="text-center font-bold text-amber-300">
                          {budget.pa > 0 ? `+${budget.pa}` : budget.pa} PA
                        </div>

                        <div className="text-center text-cyan-300">
                          {budget.tetos.reducao_ap === 0 ? '—' : `${budget.tetos.reducao_ap} AP`}
                        </div>

                        <div className="text-center text-emerald-300">
                          {budget.tetos.precisao === 0 ? '—' : `+${budget.tetos.precisao}`}
                        </div>

                        <div className="text-center text-rose-300 text-[10px]">
                          {budget.tetos.dano_fixo === 0 ? '—' : `+${budget.tetos.dano_fixo}`}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Custos Marginais V2 Rápidos */}
              <div className="bg-black/40 border border-white/10 rounded-2xl p-3 text-[10px] font-mono text-white/70 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <div><strong className="text-cyan-300">-1 AP Ataque:</strong> 4 / +5 / +6 PA (acum. 4 / 9 / 15)</div>
                <div><strong className="text-emerald-300">+1 Precisão / +1 Dado:</strong> 3 / +4 / +5 PA</div>
                <div><strong className="text-amber-300">+1 Cobertura (0–5):</strong> 3 / +5 PA por região</div>
                <div><strong className="text-sky-300">Proteção /5→/4→/3→/2:</strong> +2 / +3 / +5 PA</div>
              </div>

              {/* Limites Globais V2 */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[10px] font-mono">
                <div className="bg-black/30 border border-white/5 rounded-xl p-2 text-center">
                  <span className="text-white/40 block">AP Mín. Ataque</span>
                  <strong className="text-emerald-300 text-xs">{GLOBAL_ABSOLUTE_LIMITS.ap_minimo_absoluto} AP</strong>
                </div>
                <div className="bg-black/30 border border-white/5 rounded-xl p-2 text-center">
                  <span className="text-white/40 block">AP Mín. Defesa</span>
                  <strong className="text-sky-300 text-xs">{GLOBAL_ABSOLUTE_LIMITS.bloqueio_ap_minimo} AP</strong>
                </div>
                <div className="bg-black/30 border border-white/5 rounded-xl p-2 text-center">
                  <span className="text-white/40 block">Cobertura Máx.</span>
                  <strong className="text-cyan-300 text-xs">0 a {GLOBAL_ABSOLUTE_LIMITS.cobertura_maxima}</strong>
                </div>
                <div className="bg-black/30 border border-white/5 rounded-xl p-2 text-center">
                  <span className="text-white/40 block">Proteção /N</span>
                  <strong className="text-amber-300 text-xs">/{GLOBAL_ABSOLUTE_LIMITS.protecao_pior_divisor} a /{GLOBAL_ABSOLUTE_LIMITS.protecao_melhor_divisor}</strong>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between p-4 border-t border-white/10 shrink-0 bg-black/40">
              {onOpenCraftingGuide && (
                <button
                  type="button"
                  onClick={() => {
                    setShowPaQuickTable(false);
                    onOpenCraftingGuide();
                  }}
                  className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold transition-all cursor-pointer flex items-center gap-1.5 text-xs"
                >
                  <Hammer size={14} />
                  <span>Manual Completo no Guia</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowPaQuickTable(false)}
                className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold cursor-pointer transition-all ml-auto text-xs"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ========================================================================= */}
      {/* 8. MODAL: MOVIMENTAÇÃO DE MOEDAS (BOLSA DE RIQUEZAS)                      */}
      {/* ========================================================================= */}
      {isCurrencyModalOpen && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => {
            setMoveGold('');
            setMoveSilver('');
            setMoveCopper('');
            setMoveReason('');
            setIsCurrencyModalOpen(false);
          }}
        >
          <div 
            className="bg-[#0b0816] border border-amber-500/35 rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-2xl flex flex-col gap-4 text-xs animate-in fade-in zoom-in-95 duration-200 ease-out"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5 text-amber-400 font-bold text-sm">
                <Coins size={18} />
                <span className="uppercase tracking-wider">Movimentar Moedas</span>
              </div>
              <button 
                onClick={() => {
                  setMoveGold('');
                  setMoveSilver('');
                  setMoveCopper('');
                  setMoveReason('');
                  setIsCurrencyModalOpen(false);
                }} 
                className="text-white/40 hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Menção Única de Saldo Total Consolidado */}
            <div className="bg-black/50 border border-white/10 rounded-2xl p-3 flex items-center justify-between text-xs shadow-inner">
              <span className="text-white/60 font-medium">Saldo Atual na Bolsa:</span>
              <div className="flex items-center gap-2 font-mono font-bold">
                <span className="text-amber-300">{normalizedCurrency.gold} O</span>
                <span className="text-white/30">·</span>
                <span className="text-slate-200">{normalizedCurrency.silver} P</span>
                <span className="text-white/30">·</span>
                <span className="text-orange-400">{normalizedCurrency.copper} C</span>
              </div>
            </div>

            {/* Linha Principal de Slots: [ + / - ] [ QTD OURO ] [ QTD PRATA ] [ QTD COBRE ] */}
            <div className="grid grid-cols-4 gap-2 sm:gap-3 items-stretch">
              {/* Slot 1: Toggle [ + / - ] */}
              <button
                type="button"
                onClick={() => setMoveOpType(prev => prev === 'income' ? 'expense' : 'income')}
                className={`rounded-2xl border-2 flex flex-col items-center justify-center p-2.5 sm:p-3 transition-all cursor-pointer shadow-md active:scale-95 select-none ${
                  moveOpType === 'income'
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 hover:bg-emerald-500/30 shadow-[0_0_15px_rgba(52,211,153,0.25)]'
                    : 'bg-rose-500/20 border-rose-400 text-rose-300 hover:bg-rose-500/30 shadow-[0_0_15px_rgba(244,63,94,0.25)]'
                }`}
                title="Clique para alternar entre Adicionar (+) e Subtrair (-)"
              >
                <div className="w-8 h-8 rounded-full flex items-center justify-center bg-black/40 border border-current">
                  {moveOpType === 'income' ? (
                    <Plus size={20} className="stroke-[3]" />
                  ) : (
                    <Minus size={20} className="stroke-[3]" />
                  )}
                </div>
                <span className="text-[10px] uppercase font-bold tracking-wider mt-1.5 leading-none">
                  {moveOpType === 'income' ? 'Adicionar' : 'Subtrair'}
                </span>
              </button>

              {/* Slot 2: [ QTD OURO ] */}
              <div className="bg-black/50 border border-amber-500/40 rounded-2xl p-2.5 sm:p-3 flex flex-col items-center justify-center gap-1.5 shadow-inner focus-within:border-amber-400 focus-within:ring-1 focus-within:ring-amber-400">
                <div className="flex items-center gap-1 text-[11px] font-bold text-amber-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(245,158,11,0.8)] shrink-0" />
                  <span>Ouro (O)</span>
                </div>
                <input
                  type="number"
                  min={0}
                  placeholder="1"
                  value={moveGold}
                  onChange={(e) => setMoveGold(e.target.value === '' ? '' : Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="w-full bg-transparent text-center font-mono font-bold text-lg sm:text-xl text-amber-300 focus:outline-none placeholder:text-white/20"
                />
              </div>

              {/* Slot 3: [ QTD PRATA ] */}
              <div className="bg-black/50 border border-slate-300/40 rounded-2xl p-2.5 sm:p-3 flex flex-col items-center justify-center gap-1.5 shadow-inner focus-within:border-slate-300 focus-within:ring-1 focus-within:ring-slate-300">
                <div className="flex items-center gap-1 text-[11px] font-bold text-slate-200">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300 shadow-[0_0_6px_rgba(203,213,225,0.8)] shrink-0" />
                  <span>Prata (P)</span>
                </div>
                <input
                  type="number"
                  min={0}
                  placeholder="1"
                  value={moveSilver}
                  onChange={(e) => setMoveSilver(e.target.value === '' ? '' : Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="w-full bg-transparent text-center font-mono font-bold text-lg sm:text-xl text-slate-200 focus:outline-none placeholder:text-white/20"
                />
              </div>

              {/* Slot 4: [ QTD COBRE ] */}
              <div className="bg-black/50 border border-orange-500/40 rounded-2xl p-2.5 sm:p-3 flex flex-col items-center justify-center gap-1.5 shadow-inner focus-within:border-orange-400 focus-within:ring-1 focus-within:ring-orange-400">
                <div className="flex items-center gap-1 text-[11px] font-bold text-orange-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-orange-400 shadow-[0_0_6px_rgba(251,146,60,0.8)] shrink-0" />
                  <span>Cobre (C)</span>
                </div>
                <input
                  type="number"
                  min={0}
                  placeholder="1"
                  value={moveCopper}
                  onChange={(e) => setMoveCopper(e.target.value === '' ? '' : Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="w-full bg-transparent text-center font-mono font-bold text-lg sm:text-xl text-orange-400 focus:outline-none placeholder:text-white/20"
                />
              </div>
            </div>

            {/* Motivo Opcional */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-white/50 uppercase">Motivo / Descrição (Opcional)</label>
              <input
                type="text"
                placeholder="Vazio"
                value={moveReason}
                onChange={(e) => setMoveReason(e.target.value)}
                className="bg-black/60 border border-white/10 rounded-xl p-2 text-slate-200 focus:outline-none focus:border-amber-500/50"
              />
            </div>

            {/* Ações: Cancelar / Confirmar */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  setMoveGold('');
                  setMoveSilver('');
                  setMoveCopper('');
                  setMoveReason('');
                  setIsCurrencyModalOpen(false);
                }}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer font-medium"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmCurrencyMovement}
                className={`px-5 py-2 rounded-xl font-bold transition-all cursor-pointer shadow-md ${
                  moveOpType === 'income'
                    ? 'bg-emerald-500 hover:bg-emerald-600 text-black shadow-emerald-500/20'
                    : 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/20'
                }`}
              >
                Confirmar {moveOpType === 'income' ? 'Incremento' : 'Decremento'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ========================================================================= */}
      {/* 9. MODAL: HISTÓRICO DE TRANSAÇÕES DA BOLSA                                */}
      {/* ========================================================================= */}
      {isHistoryModalOpen && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setIsHistoryModalOpen(false)}
        >
          <div 
            className="bg-[#0b0816] border border-amber-500/35 rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl flex flex-col gap-4 text-xs animate-in fade-in zoom-in-95 duration-200 ease-out"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5 text-amber-400 font-bold text-sm">
                <History size={18} />
                <span className="uppercase tracking-wider">Histórico de Transações</span>
              </div>
              <button onClick={() => setIsHistoryModalOpen(false)} className="text-white/40 hover:text-white p-1 rounded-lg cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
              {(!currency.history || currency.history.length === 0) ? (
                <div className="text-center py-8 text-white/40 italic">
                  Nenhuma transação registrada na bolsa.
                </div>
              ) : (
                currency.history.map(tx => {
                  const isInc = tx.type === 'income';
                  const coinName = tx.coin === 'gold' ? 'Ouro (O)' : tx.coin === 'silver' ? 'Prata (P)' : 'Cobre (C)';
                  return (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/5 hover:border-white/15 transition-all"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className={`px-2 py-0.5 rounded-md font-mono font-bold text-xs border ${
                          isInc
                            ? 'text-emerald-400 bg-emerald-950/60 border-emerald-500/30'
                            : 'text-rose-400 bg-rose-950/60 border-rose-500/30'
                        }`}>
                          {isInc ? '+' : '-'}{tx.amount}
                        </span>
                        <div className="flex flex-col">
                          <span className="font-semibold text-white/90">{tx.reason || (isInc ? 'Incremento' : 'Decremento')}</span>
                          <span className="text-[10px] text-white/40 font-mono">{coinName}</span>
                        </div>
                      </div>
                      <span className="text-[10px] text-white/30 font-mono">
                        {new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex justify-end pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setIsHistoryModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ========================================================================= */}
      {/* 7. MODAL: EDITAR ITEM EXISTENTE                                           */}
      {/* ========================================================================= */}
      {editingItem && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setEditingItem(null)}
        >
          <div 
            className="bg-[#0b0816] border border-amber-500/40 rounded-3xl max-w-xl w-full h-[86vh] max-h-[760px] min-h-[460px] shadow-2xl flex flex-col overflow-hidden text-xs animate-in fade-in zoom-in-95 duration-200 ease-out"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 shrink-0 bg-white/[0.02]">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <Edit3 size={16} />
                <span>Editar Propriedades do Item</span>
              </div>
              <button onClick={() => setEditingItem(null)} className="text-white/40 hover:text-white p-1 rounded-lg cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEditedItem} className="flex-1 min-h-0 flex flex-col overflow-hidden text-xs">
              <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 flex flex-col gap-4 custom-scrollbar">
                <div className="shrink-0 flex flex-col gap-1">
                  <label className="text-[11px] font-bold text-white/60">Nome do Item</label>
                  <input
                    type="text"
                    required
                    value={editingItem.name}
                    onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                    className="bg-black/40 border border-white/10 rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-amber-500/50"
                  />
                </div>

                {/* Qualidade / Raridade (Estrelas 1★ a 9★) */}
                {(() => {
                  const editingRarity = getItemRarity(editingItem);
                  return (
                    <div className="shrink-0 flex flex-col gap-2 bg-black/40 border border-white/10 rounded-2xl p-3">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-[11px] font-bold text-white/70 flex items-center gap-1.5">
                          <Sparkles size={13} className="text-amber-400" />
                          <span>Qualidade (Estrelas)</span>
                        </label>
                        <span
                          className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border"
                          style={{
                            color: editingRarity.color,
                            borderColor: `${editingRarity.color}80`,
                            backgroundColor: `${editingRarity.color}15`,
                            boxShadow: editingRarity.stars <= 2 ? 'none' : `0 0 8px ${editingRarity.color}30`
                          }}
                        >
                          {editingRarity.label}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 sm:grid-cols-9 gap-1.5">
                        {ITEM_RARITY_LIST.map((r) => {
                          const isSelected = editingRarity.stars === r.stars;
                          return (
                            <button
                              key={r.stars}
                              type="button"
                              onClick={() => {
                                const nextItem: any = {
                                  ...editingItem,
                                  stars: r.stars,
                                  rarity: r.name
                                };
                                if ('rarityStars' in nextItem) {
                                  nextItem.rarityStars = r.stars;
                                }
                                setEditingItem(nextItem);
                              }}
                              className={`py-1.5 px-1 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                                isSelected
                                  ? `${r.bgGlow} ${r.border} ${r.text} shadow-sm ring-1 ring-amber-400/60`
                                  : 'bg-white/[0.02] border-white/10 text-white/50 hover:text-white hover:bg-white/5'
                              }`}
                              title={`${r.starSymbol} ${r.name} — ${r.description}`}
                            >
                              <span className="font-mono font-bold text-xs leading-tight">{r.starSymbol}</span>
                              <span className="text-[9px] truncate max-w-full opacity-75 leading-tight mt-0.5">
                                {r.name.split('/')[0].trim()}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <p className="text-[10px] text-white/50 italic leading-snug">
                        {editingRarity.description}
                      </p>
                    </div>
                  );
                })()}

              <div className="shrink-0 grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold text-white/60">Espaço no Corpo</label>
                  <select
                    value={editingItem.slot || inferItemSlot(editingItem)}
                    onChange={(e) => setEditingItem({ ...editingItem, slot: e.target.value as EquipmentSlot })}
                    className="bg-black/40 border border-white/10 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                  >
                    {EQUIPMENT_SLOTS.map(s => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold text-white/60">Peso (em gramas)</label>
                  <NumericInput
                    min={0}
                    value={editingItem.weight || 0}
                    onChange={(val) => setEditingItem({ ...editingItem, weight: val })}
                    className="bg-black/40 border border-white/10 rounded-xl p-2.5 text-slate-200 font-mono focus:outline-none"
                  />
                </div>
              </div>

              {editingItem.category === 'general' && (
                <div className="shrink-0 flex flex-col gap-1">
                  <label className="text-[11px] font-bold text-white/60">Classificação (ETC / Suprimentos)</label>
                  <select
                    value={editingItem.itemType || 'misc'}
                    onChange={(e) => setEditingItem({ ...editingItem, itemType: e.target.value as GeneralItem['itemType'] })}
                    className="bg-black/40 border border-white/10 rounded-xl p-2.5 text-slate-200 focus:outline-none cursor-pointer"
                  >
                    <option value="misc">ETC / Miscelânea</option>
                    <option value="tool">Ferramenta / Kit</option>
                    <option value="supply">Suprimento</option>
                    <option value="consumable">Consumível / Poção</option>
                    <option value="valuable">Valioso / Tesouro</option>
                  </select>
                </div>
              )}

              {'quantity' in editingItem && typeof editingItem.quantity === 'number' && (
                <div className="shrink-0 flex flex-col gap-1">
                  <label className="text-[11px] font-bold text-white/60">Quantidade</label>
                  <NumericInput
                    min={1}
                    value={editingItem.quantity}
                    onChange={(val) => setEditingItem({ ...editingItem, quantity: Math.max(1, val) } as any)}
                    className="bg-black/40 border border-white/10 rounded-xl p-2.5 text-slate-200 font-mono focus:outline-none"
                  />
                </div>
              )}

              {/* Detalhes específicos de Arma */}
              {editingItem.category === 'weapon' && (
                <div className="shrink-0 flex flex-col gap-2.5 p-3 rounded-xl bg-black/40 border border-white/10">
                  <span className="font-bold text-amber-400 text-xs">Ataques e Atributos da Arma:</span>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] text-white/60 font-semibold">Estocada: Dano</span>
                      <input
                        type="text"
                        value={editingItem.thrust.damage}
                        onChange={(e) => setEditingItem({
                          ...editingItem,
                          thrust: { ...editingItem.thrust, damage: e.target.value }
                        })}
                        className="bg-black/60 border border-white/10 rounded p-1 text-white font-mono"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] text-white/60 font-semibold">Golpe: Dano</span>
                      <input
                        type="text"
                        value={editingItem.swing.damage}
                        onChange={(e) => setEditingItem({
                          ...editingItem,
                          swing: { ...editingItem.swing, damage: e.target.value }
                        })}
                        className="bg-black/60 border border-white/10 rounded p-1 text-white font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1 border-t border-white/10">
                    <div>
                      <span className="text-[10px] text-white/60">Alcance</span>
                      <input
                        type="text"
                        value={editingItem.reach || 'Corpo a Corpo'}
                        onChange={(e) => setEditingItem({ ...editingItem, reach: e.target.value })}
                        className="w-full bg-black/60 border border-white/10 rounded p-1 text-white font-mono text-xs"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-white/60">Resistência</span>
                      <NumericInput
                        min={0}
                        value={editingItem.resistance ?? 10}
                        onChange={(val) => setEditingItem({ ...editingItem, resistance: val })}
                        className="w-full bg-black/60 border border-white/10 rounded p-1 text-white font-mono text-xs"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-white/60">Durabilidade</span>
                      <NumericInput
                        min={0}
                        value={editingItem.durabilityMax ?? 10}
                        onChange={(max) => {
                          setEditingItem({ 
                            ...editingItem, 
                            durabilityMax: max,
                            durabilityCurrent: Math.min(editingItem.durabilityCurrent ?? max, max)
                          });
                        }}
                        className="w-full bg-black/60 border border-white/10 rounded p-1 text-white font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Detalhes de Armadura */}
              {editingItem.category === 'armor' && (
                <div className="shrink-0 flex flex-col gap-2.5 p-3 rounded-xl bg-black/40 border border-white/10">
                  <span className="font-bold text-cyan-400 text-xs">Proteção da Armadura:</span>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <span className="text-[10px] text-white/60">Corte</span>
                      <input
                        type="text"
                        value={editingItem.slashing}
                        onChange={(e) => setEditingItem({ ...editingItem, slashing: e.target.value })}
                        className="w-full bg-black/60 border border-white/10 rounded p-1 text-white font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-white/60">Esmag.</span>
                      <input
                        type="text"
                        value={editingItem.bludgeoning}
                        onChange={(e) => setEditingItem({ ...editingItem, bludgeoning: e.target.value })}
                        className="w-full bg-black/60 border border-white/10 rounded p-1 text-white font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-white/60">Perf.</span>
                      <input
                        type="text"
                        value={editingItem.piercing}
                        onChange={(e) => setEditingItem({ ...editingItem, piercing: e.target.value })}
                        className="w-full bg-black/60 border border-white/10 rounded p-1 text-white font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1 border-t border-white/10">
                    <div>
                      <span className="text-[10px] text-white/60">Cobertura</span>
                      <input
                        type="text"
                        value={editingItem.coverage}
                        onChange={(e) => setEditingItem({ ...editingItem, coverage: e.target.value })}
                        className="w-full bg-black/60 border border-white/10 rounded p-1 text-white font-mono text-xs"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-white/60">Resistência</span>
                      <input
                        type="text"
                        value={editingItem.resistance}
                        onChange={(e) => setEditingItem({ ...editingItem, resistance: e.target.value })}
                        className="w-full bg-black/60 border border-white/10 rounded p-1 text-white font-mono text-xs"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-white/60">Durabilidade</span>
                      <NumericInput
                        min={0}
                        value={editingItem.durabilityMax}
                        onChange={(max) => {
                          setEditingItem({ 
                            ...editingItem, 
                            durabilityMax: max,
                            durabilityCurrent: Math.min(editingItem.durabilityCurrent, max)
                          });
                        }}
                        className="w-full bg-black/60 border border-white/10 rounded p-1 text-white font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Efeito Mágico */}
              <div className="shrink-0 flex flex-col gap-1.5 bg-violet-500/[0.06] border border-violet-500/25 rounded-2xl p-3">
                <label className="text-[11px] font-bold uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
                  <Sparkles size={13} className="text-violet-400" />
                  <span>Efeito Mágico / Encantamento</span>
                </label>
                <textarea
                  rows={2}
                  value={editingItem.magicalEffect || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, magicalEffect: e.target.value })}
                  placeholder="Ex: Runas elementais, cargas arcanas, encantamentos..."
                  className="bg-black/50 border border-violet-500/25 rounded-xl p-2 text-slate-100 placeholder:text-white/30 focus:outline-none focus:border-violet-400"
                />
              </div>

              {/* Descrição */}
              <div className="shrink-0 flex flex-col gap-1">
                <label className="text-[11px] font-bold text-white/60">Descrição / Notas</label>
                <textarea
                  rows={2}
                  value={'description' in editingItem && editingItem.description ? editingItem.description : ('extras' in editingItem && editingItem.extras ? editingItem.extras : '')}
                  onChange={(e) => {
                    if (editingItem.category === 'general') {
                      setEditingItem({ ...editingItem, description: e.target.value });
                    } else {
                      setEditingItem({ ...editingItem, extras: e.target.value } as any);
                    }
                  }}
                  className="bg-black/40 border border-white/10 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 p-3 sm:p-4 border-t border-white/10 shrink-0 bg-black/40">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-black font-bold transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] cursor-pointer"
              >
                Salvar Alterações
              </button>
            </div>
          </form>
          </div>
        </div>,
        document.body
      )}

      {/* ========================================================================= */}
      {/* 8. MODAL DE ARMAZENAMENTO: DEFINIR LOCAL DE GUARDA (CARROÇA, ESTALAGEM)   */}
      {/* ========================================================================= */}
      {storageDialogItem && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200"
          onClick={() => setStorageDialogItem(null)}
        >
          <div 
            className="bg-[#0b0817] border border-amber-500/40 rounded-3xl p-5 sm:p-6 shadow-2xl max-w-md w-full animate-in zoom-in-95 duration-200 relative text-left"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm uppercase tracking-wider">
                <Archive size={18} />
                <span>Armazenar no Depósito</span>
              </div>
              <button 
                type="button"
                onClick={() => setStorageDialogItem(null)}
                className="text-white/40 hover:text-white p-1 rounded-lg cursor-pointer transition-colors"
                title="Fechar"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex items-center gap-3 bg-white/[0.02] border border-white/5 rounded-2xl p-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center shrink-0">
                <ItemIcon item={storageDialogItem} size={20} />
              </div>
              <div className="flex flex-col min-w-0">
                <h4 className="text-sm font-bold text-white truncate">{storageDialogItem.name}</h4>
                <span className="text-[11px] font-mono text-amber-300/80">
                  Peso: {formatWeight(storageDialogItem.weight || 0)} (isento da carga transportada)
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <label className="text-[11px] font-bold uppercase tracking-wider text-white/70 flex items-center gap-1.5">
                <MapPin size={12} className="text-amber-400" />
                <span>Onde o item está sendo armazenado?</span>
              </label>

              <input 
                type="text"
                value={storageLocationInput}
                onChange={e => setStorageLocationInput(e.target.value)}
                placeholder="Ex: Carroça, Estalagem da Rosa, Cofre da Guilda..."
                className="w-full bg-black/50 border border-white/15 focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-white/30 focus:outline-none transition-colors"
                autoFocus
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    sendItemToStorage(storageDialogItem, storageLocationInput);
                  }
                }}
              />

              {/* Sugestões Rápidas de Locais & Histórico com Remoção */}
              <div className="flex flex-col gap-1.5 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-white/50 font-medium">Locais Salvos / Sugestões:</span>
                  <span className="text-[9px] text-white/30 italic">Clique para usar • × para apagar</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 max-h-28 overflow-y-auto custom-scrollbar p-0.5">
                  {savedStorageLocations.map(sug => (
                    <div 
                      key={sug}
                      className="group flex items-center bg-white/5 hover:bg-amber-500/20 text-white/80 hover:text-amber-200 border border-white/10 hover:border-amber-400/40 rounded-lg text-[10px] transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => setStorageLocationInput(sug)}
                        className="px-2 py-1 cursor-pointer font-medium"
                      >
                        {sug}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          requestRemoveStorageLocation(sug);
                        }}
                        className="pr-1.5 pl-0.5 py-1 text-white/30 hover:text-rose-400 cursor-pointer transition-colors"
                        title={`Remover "${sug}" dos locais salvos`}
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-4 mt-2 border-t border-white/10">
                {storageDialogItem.stored ? (
                  <button
                    type="button"
                    onClick={() => retrieveItemFromStorage(storageDialogItem)}
                    className="px-3.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Backpack size={13} />
                    <span>Mover para Mochila</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setStorageDialogItem(null)}
                    className="px-3 py-2 rounded-xl text-white/50 hover:text-white text-xs cursor-pointer"
                  >
                    Cancelar
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => sendItemToStorage(storageDialogItem, storageLocationInput)}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(245,158,11,0.4)] cursor-pointer ml-auto flex items-center gap-1.5"
                >
                  <Archive size={14} />
                  <span>{storageDialogItem.stored ? 'Atualizar Local' : 'Confirmar Armazenamento'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* ========================================================================= */}
      {/* 9. MODAL PRINCIPAL DO ARMAZÉM & DEPÓSITO DE ITENS                         */}
      {/* ========================================================================= */}
      {isWarehouseModalOpen && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
          onClick={() => {
            setIsWarehouseModalOpen(false);
            setIsPickingItemToStore(false);
          }}
        >
          <div 
            className="bg-[#0b0818] border border-amber-500/40 rounded-3xl w-full max-w-3xl h-[88vh] max-h-[820px] flex flex-col shadow-[0_20px_70px_rgba(0,0,0,0.95)] overflow-hidden text-left animate-in zoom-in-95 duration-200"
            onClick={e => e.stopPropagation()}
          >
            {/* Header do Armazém */}
            <div className="p-5 sm:p-6 border-b border-white/10 bg-gradient-to-r from-amber-950/40 via-yellow-950/20 to-transparent flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.3)] shrink-0">
                  <Archive size={22} />
                </div>
                <div>
                  <h3 className="font-extrabold text-base sm:text-lg text-white flex items-center gap-2">
                    <span>Armazém & Depósito</span>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-200">
                      {warehouseItems.length} {warehouseItems.length === 1 ? 'item' : 'itens'}
                    </span>
                  </h3>
                  <p className="text-xs text-white/50 tracking-wide mt-0.5">
                    Itens guardados em carroças, estalagens ou cofres • Isentos da carga pessoal
                  </p>
                </div>
              </div>

              <button 
                type="button"
                onClick={() => {
                  setIsWarehouseModalOpen(false);
                  setIsPickingItemToStore(false);
                }}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 text-white/40 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                title="Fechar"
              >
                <X size={18} />
              </button>
            </div>

            {/* Resumo de Locais do Armazém: 3/4 para Tags e 1/4 para o Botão */}
            <div className="px-5 sm:px-6 py-3 border-b border-white/5 bg-black/40 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shrink-0">
              {/* Box 1 (3/4): Tags com Itens Guardados (sem scrollbar feia) */}
              <div className="w-full md:w-3/4 flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
                <button
                  type="button"
                  onClick={() => setWarehouseLocationFilter('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                    warehouseLocationFilter === 'all'
                      ? 'bg-amber-500/25 border border-amber-400 text-amber-200'
                      : 'bg-white/5 border border-white/10 text-white/60 hover:text-white'
                  }`}
                >
                  Todos ({warehouseItems.length})
                </button>
                {availableLocations
                  .filter(loc => warehouseItems.some(i => (i.storageLocation || i.location || '').toLowerCase() === loc.toLowerCase()))
                  .map(loc => {
                    const count = warehouseItems.filter(i => (i.storageLocation || i.location || '').toLowerCase() === loc.toLowerCase()).length;
                    return (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => setWarehouseLocationFilter(loc)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                          warehouseLocationFilter.toLowerCase() === loc.toLowerCase()
                            ? 'bg-amber-500/25 border border-amber-400 text-amber-200'
                            : 'bg-white/5 border border-white/10 text-white/60 hover:text-white'
                        }`}
                      >
                        <MapPin size={11} className="text-amber-400" />
                        <span>{loc}</span>
                        <span className="text-[10px] opacity-70">({count})</span>
                      </button>
                    );
                  })}
              </div>

              {/* Box 2 (1/4): Botão Guardar item */}
              <div className="w-full md:w-1/4 flex items-center justify-end">
                {!readonly && (
                  <button
                    type="button"
                    onClick={() => setIsPickingItemToStore(!isPickingItemToStore)}
                    className="w-full md:w-auto px-3.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Plus size={13} />
                    <span>Guardar item</span>
                  </button>
                )}
              </div>
            </div>

            {/* Subpainel para Escolher Item da Mochila para Guardar */}
            {isPickingItemToStore && (
              <div className="p-4 bg-amber-950/20 border-b border-amber-500/20 flex flex-col gap-2 shrink-0 animate-in slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Backpack size={14} />
                    <span>Selecione um item da mochila para guardar no armazém:</span>
                  </span>
                  <button 
                    type="button"
                    onClick={() => setIsPickingItemToStore(false)}
                    className="text-white/40 hover:text-white text-xs cursor-pointer"
                  >
                    Fechar
                  </button>
                </div>

                {bagItems.length === 0 ? (
                  <p className="text-xs text-white/40 italic py-2">Sua mochila ativa não possui itens disponíveis para guardar.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto custom-scrollbar p-1">
                    {bagItems.map(item => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setStorageLocationInput(warehouseLocationFilter !== 'all' ? warehouseLocationFilter : 'Carroça');
                          setStorageDialogItem(item);
                          setIsPickingItemToStore(false);
                        }}
                        className="p-2 rounded-xl bg-black/40 hover:bg-amber-500/20 border border-white/10 hover:border-amber-400 text-left flex items-center justify-between gap-2 transition-all cursor-pointer"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <ItemIcon item={item} size={16} />
                          <span className="text-xs text-white truncate font-medium">{item.name}</span>
                        </div>
                        <span className="text-[10px] font-mono text-white/50 shrink-0">{formatWeight(item.weight || 0)}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Barra de Busca de Itens Armazenados */}
            <div className="px-5 sm:px-6 py-2.5 border-b border-white/5 bg-black/20 flex items-center justify-between gap-3 shrink-0">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
                <input 
                  type="text"
                  value={warehouseSearchQuery}
                  onChange={e => setWarehouseSearchQuery(e.target.value)}
                  placeholder="Buscar itens guardados no armazém..."
                  className="w-full bg-black/40 border border-white/10 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder:text-white/30 focus:outline-none focus:border-amber-400/60"
                />
              </div>
            </div>

            {/* Lista dos Itens Armazenados */}
            <div className="p-5 sm:p-6 overflow-y-auto flex-1 custom-scrollbar flex flex-col gap-2.5">
              {filteredWarehouseItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3 text-center text-white/40">
                  <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/30">
                    <Boxes size={28} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white/70">Nenhum item encontrado no armazém</h4>
                    <p className="text-xs text-white/40 max-w-sm mt-1">
                      {warehouseSearchQuery || warehouseLocationFilter !== 'all' 
                        ? 'Tente ajustar os filtros ou a busca acima.' 
                        : 'Você pode guardar itens da mochila clicando no pequeno ícone de baú ao lado de editar/excluir.'}
                    </p>
                  </div>
                </div>
              ) : (
                filteredWarehouseItems.map(item => {
                  const rarity = getItemRarity(item);
                  const loc = item.storageLocation || item.location || 'Carroça';

                  return (
                    <div
                      key={`warehouse_${item.id}`}
                      className="p-3 sm:p-3.5 rounded-2xl bg-black/40 border border-white/10 hover:border-amber-500/40 flex items-center justify-between gap-3 transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div 
                          className={`w-11 h-11 rounded-xl flex items-center justify-center bg-black/60 border ${rarity.border} shrink-0 cursor-pointer`}
                          onClick={() => setSelectedItem(item)}
                          title="Clique para inspecionar o item"
                        >
                          <ItemIcon item={item} size={20} />
                        </div>

                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-2">
                            <span 
                              className="text-xs sm:text-sm font-bold truncate cursor-pointer hover:underline"
                              style={{ color: rarity.color }}
                              onClick={() => setSelectedItem(item)}
                            >
                              {item.name}
                            </span>
                            <span className="text-[10px] font-mono text-amber-300/80 flex items-center gap-1 shrink-0">
                              <MapPin size={11} className="text-amber-400" />
                              <span>{loc}</span>
                            </span>
                          </div>

                          {/* Mínimo de Atributos do Item */}
                          <div className="flex items-center gap-2 text-[10px] font-mono mt-0.5 truncate">
                            {item.category === 'weapon' && (
                              <span className="text-amber-300/90 truncate">
                                Estocada: {item.thrust.damage} ({item.thrust.type}) • Golpe: {item.swing.damage} ({item.swing.type}) • AP {item.thrust.ap}/{item.swing.ap}
                              </span>
                            )}
                            {item.category === 'armor' && (
                              <span className="text-cyan-300/90 truncate">
                                Corte +{item.slashing} • Esmag +{item.bludgeoning} • Perf +{item.piercing} • Cob {item.coverage}
                              </span>
                            )}
                            {item.category === 'projectile' && (
                              <span className="text-emerald-300/90 truncate">
                                Dano: {item.damage} ({item.type}) • AP {item.ap} • Prec +{item.precision}
                              </span>
                            )}
                            {item.category === 'accessory' && (
                              <span className="text-violet-300/90 truncate">
                                {item.typeAndDesc || item.extras || 'Acessório Místico'}
                              </span>
                            )}
                            {item.category === 'general' && (
                              <span className="text-sky-300/90 truncate">
                                {'quantity' in item && typeof item.quantity === 'number' && item.quantity > 1 ? `Qtd: ${item.quantity}` : (item.description || item.extras || 'Suprimento / Utilidade')}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {/* Botão de Alterar Local (somente ícone) */}
                        <button
                          type="button"
                          onClick={() => {
                            setStorageLocationInput(loc);
                            setStorageDialogItem(item);
                          }}
                          className="p-2 rounded-xl bg-white/5 hover:bg-amber-500/20 text-white/60 hover:text-amber-300 border border-white/10 transition-colors cursor-pointer"
                          title={`Local de Armazenamento: "${loc}". Clique para alterar`}
                        >
                          <MapPin size={14} />
                        </button>

                        {/* Botão Retirar para Mochila (somente ícone) */}
                        <button
                          type="button"
                          onClick={() => retrieveItemFromStorage(item)}
                          className="p-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/35 text-sky-300 border border-sky-500/40 transition-colors cursor-pointer"
                          title="Mover de volta para a mochila do personagem"
                        >
                          <Backpack size={14} />
                        </button>

                        {/* Botão Equipar Diretamente no Personagem (somente ícone, desloca o item atual do slot para a mochila) */}
                        <button
                          type="button"
                          onClick={() => equipItemDirectlyFromStorage(item)}
                          className="p-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 text-amber-300 border border-amber-500/40 transition-colors cursor-pointer"
                          title="Equipar diretamente no personagem (o item atual do slot vai para a mochila)"
                        >
                          <User size={14} />
                        </button>

                        {/* Excluir (somente ícone) */}
                        {!readonly && (
                          <button
                            type="button"
                            onClick={() => requestDeleteItem(item)}
                            className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 transition-colors cursor-pointer"
                            title="Excluir item permanentemente"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>,
        document.body
      )}

      <ConfirmModal
        isOpen={Boolean(confirmDialog)}
        onClose={() => setConfirmDialog(null)}
        onConfirm={() => confirmDialog?.onConfirm()}
        title={confirmDialog?.title}
        itemName={confirmDialog?.itemName}
        message={confirmDialog?.message ?? ''}
        confirmLabel={confirmDialog?.confirmLabel}
      />
    </div>
  );
};
