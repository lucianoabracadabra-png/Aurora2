import React, { useState, useMemo, useEffect, useRef } from 'react';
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
  Shuffle,
  Image as ImageIcon,
  Upload,
  Link2,
  Loader2,
  AlertCircle,
  Crop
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
  EquipmentSlot,
  MechanicalWeight
} from '../types';
import {
  GiKatana,
  GiBroadsword,
  GiDaggers,
  GiPocketBow,
  GiBowArrow,
  GiCrossbow,
  GiBattleAxe,
  GiWarhammer,
  GiMaceHead,
  GiSpearHook,
  GiTrident,
  GiShield,
  GiRoundShield,
  GiHelmet,
  GiVisoredHelm,
  GiBreastplate,
  GiChestArmor,
  GiGloves,
  GiGauntlet,
  GiBeltArmor,
  GiLegArmor,
  GiGreaves,
  GiBoots,
  GiLeatherBoot,
  GiCloak,
  GiRing,
  GiNecklace,
  GiGemPendant,
  GiPotionBall,
  GiHealthPotion,
  GiScrollUnfurled,
  GiTorch,
  GiLantern,
  GiKeyring,
  GiLockpicks,
  GiCoins,
  GiBackpack,
  GiRopeCoil,
  GiQuiver,
  GiArrowCluster,
  GiCrystalWand,
  GiSpellBook,
  GiSparkles,
  GiFire,
  GiSnowflake1,
  GiLightningTrio,
  GiPoisonBottle,
  GiDeathSkull,
  GiFeather,
  GiWrench
} from 'react-icons/gi';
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
import { CosmicCheckbox, CosmicSlider } from './ui/CosmicControls';
import { AutoGrowTextarea } from './ui/AutoGrowTextarea';
import { ImageCropModal } from './ui/ImageCropModal';
import {
  ACCEPTED_INPUT_ACCEPT,
  detectAnimatedOrVideoFile,
  sanitizeAvatarUrl,
  uploadItemImageToSupabase,
} from '../utils/imageUpload';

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

export interface EquipmentCategoryConfig {
  key: EquipmentCategoryKey;
  label: string;
  groupLabel: 'Armas' | 'Projéteis' | 'Escudos' | 'Armaduras' | 'Acessórios' | 'Misc';
  kind: 'weapon' | 'armor' | 'projectile' | 'accessory' | 'general';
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
  }[];
}

export const EQUIPMENT_CATEGORIES: EquipmentCategoryConfig[] = [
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
      { name: 'Selo / Mapa / Objeto Diverso', weight: 150, stars: 3, itemType: 'valuable', effects: 'Selo de passagem, mapa ou item diverso' }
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
  const base = EQUIPMENT_SLOTS.filter(s => {
    if (s.id === 'etc_2' || s.id === 'etc_3' || s.id === 'etc_4') return false;
    if (showAll) return true;
    if (s.id === 'etc_1') return hasEtcAllowed || hasEtcActive;
    return allowedSlots.includes(s.id) || activeSlots.includes(s.id);
  });
  return base;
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

// Ícone visual customizado por tags/palavras-chave do item (Game-Icons + camadas elementais/mágicas)
export const ItemIcon: React.FC<{ item: AnyItem; size?: number; className?: string }> = ({ item, size = 18, className = '' }) => {
  const rawName = (item.name || '').toLowerCase();
  const mag = ('magicalEffect' in item && item.magicalEffect ? item.magicalEffect : '').toLowerCase();
  const desc = ('description' in item && item.description ? item.description : '').toLowerCase();
  const extras = ('extras' in item && item.extras ? item.extras : '').toLowerCase();
  const tagText = `${rawName} ${mag} ${desc} ${extras}`;
  const primarySlot = getItemSlots(item)[0];

  let MainIcon: React.ComponentType<{ size?: number; className?: string }> = GiBackpack;
  let defaultColor = 'text-sky-400';

  if (item.category === 'weapon') {
    defaultColor = 'text-amber-400';
    if (rawName.includes('katana') || rawName.includes('odachi') || rawName.includes('wakizashi') || rawName.includes('sabre') || rawName.includes('cimitarra')) {
      MainIcon = GiKatana;
    } else if (rawName.includes('adaga') || rawName.includes('punhal') || rawName.includes('faca') || rawName.includes('estilete') || rawName.includes('kukri')) {
      MainIcon = GiDaggers;
    } else if (rawName.includes('besta') || rawName.includes('balestra')) {
      MainIcon = GiCrossbow;
    } else if (rawName.includes('arco curto') || rawName.includes('funda')) {
      MainIcon = GiPocketBow;
    } else if (rawName.includes('arco')) {
      MainIcon = GiBowArrow;
    } else if (rawName.includes('machado') || rawName.includes('alabarda') || rawName.includes('machadinha')) {
      MainIcon = GiBattleAxe;
    } else if (rawName.includes('martelo') || rawName.includes('marreta')) {
      MainIcon = GiWarhammer;
    } else if (rawName.includes('maça') || rawName.includes('maca') || rawName.includes('clava') || rawName.includes('mangual') || rawName.includes('porrete')) {
      MainIcon = GiMaceHead;
    } else if (rawName.includes('tridente') || rawName.includes('forquilha')) {
      MainIcon = GiTrident;
    } else if (rawName.includes('lança') || rawName.includes('lanca') || rawName.includes('pique') || rawName.includes('glaive') || rawName.includes('bastão')) {
      MainIcon = GiSpearHook;
    } else if (rawName.includes('cajado') || rawName.includes('varinha') || rawName.includes('cetro')) {
      MainIcon = GiCrystalWand;
      defaultColor = 'text-violet-300';
    } else {
      MainIcon = GiBroadsword;
    }
  } else if (item.category === 'projectile') {
    defaultColor = 'text-emerald-400';
    if (rawName.includes('aljava') || rawName.includes('coldre')) {
      MainIcon = GiQuiver;
    } else {
      MainIcon = GiArrowCluster;
    }
  } else if (item.category === 'armor') {
    defaultColor = 'text-cyan-400';
    if (rawName.includes('broquel') || rawName.includes('redondo')) {
      MainIcon = GiRoundShield;
    } else if (rawName.includes('escudo') || rawName.includes('pavês') || rawName.includes('paves') || primarySlot === 'off_hand') {
      MainIcon = GiShield;
    } else if (rawName.includes('viseira') || rawName.includes('fechado') || rawName.includes('elmo')) {
      MainIcon = GiVisoredHelm;
      defaultColor = 'text-cyan-300';
    } else if (rawName.includes('coifa') || rawName.includes('capuz') || rawName.includes('coroa') || rawName.includes('tiara') || primarySlot === 'head') {
      MainIcon = GiHelmet;
      defaultColor = 'text-cyan-300';
    } else if (rawName.includes('bota') || rawName.includes('coturno') || rawName.includes('sabatona') || rawName.includes('sapato') || primarySlot === 'feet') {
      MainIcon = rawName.includes('couro') ? GiLeatherBoot : GiBoots;
      defaultColor = 'text-amber-300';
    } else if (rawName.includes('greva')) {
      MainIcon = GiGreaves;
      defaultColor = 'text-cyan-300';
    } else if (rawName.includes('perneira') || rawName.includes('calça') || rawName.includes('calca') || primarySlot === 'legs') {
      MainIcon = GiLegArmor;
      defaultColor = 'text-cyan-300';
    } else if (rawName.includes('manopla')) {
      MainIcon = GiGauntlet;
    } else if (rawName.includes('luva') || rawName.includes('braçadeira') || rawName.includes('bracelete') || primarySlot === 'hands' || primarySlot === 'wrist') {
      MainIcon = GiGloves;
    } else if (rawName.includes('cinto') || rawName.includes('faixa') || primarySlot === 'waist') {
      MainIcon = GiBeltArmor;
      defaultColor = 'text-amber-300';
    } else if (rawName.includes('couraça') || rawName.includes('placa')) {
      MainIcon = GiBreastplate;
    } else {
      MainIcon = GiChestArmor;
    }
  } else if (item.category === 'accessory') {
    defaultColor = 'text-violet-400';
    if (rawName.includes('anel') || rawName.includes('aliança') || rawName.includes('selo') || primarySlot === 'finger') {
      MainIcon = GiRing;
      defaultColor = 'text-amber-300';
    } else if (rawName.includes('colar') || rawName.includes('gargantilha') || primarySlot === 'neck') {
      MainIcon = GiNecklace;
    } else if (rawName.includes('capa') || rawName.includes('manto') || primarySlot === 'back') {
      MainIcon = GiCloak;
      defaultColor = 'text-indigo-300';
    } else if (rawName.includes('cajado') || rawName.includes('foco') || rawName.includes('varinha')) {
      MainIcon = GiCrystalWand;
    } else {
      MainIcon = GiGemPendant;
    }
  } else {
    // Itens Gerais / ETC / Misc
    defaultColor = 'text-sky-400';
    if (rawName.includes('veneno') || rawName.includes('toxina') || rawName.includes('ácido') || rawName.includes('acido')) {
      MainIcon = GiPoisonBottle;
      defaultColor = 'text-lime-400';
    } else if (rawName.includes('poção') || rawName.includes('pocao') || rawName.includes('elixir') || rawName.includes('unguento') || rawName.includes('antídoto')) {
      MainIcon = rawName.includes('vida') || rawName.includes('cura') || rawName.includes('alívio') ? GiHealthPotion : GiPotionBall;
      defaultColor = 'text-rose-400';
    } else if (rawName.includes('grimório') || rawName.includes('grimorio') || rawName.includes('livro') || rawName.includes('tomo')) {
      MainIcon = GiSpellBook;
      defaultColor = 'text-violet-300';
    } else if (rawName.includes('pergaminho') || rawName.includes('mapa') || rawName.includes('carta')) {
      MainIcon = GiScrollUnfurled;
      defaultColor = 'text-amber-200';
    } else if (rawName.includes('lamparina') || rawName.includes('lanterna')) {
      MainIcon = GiLantern;
      defaultColor = 'text-amber-400';
    } else if (rawName.includes('tocha') || rawName.includes('pederneira') || rawName.includes('fogo')) {
      MainIcon = GiTorch;
      defaultColor = 'text-orange-400';
    } else if (rawName.includes('corda') || rawName.includes('gancho')) {
      MainIcon = GiRopeCoil;
      defaultColor = 'text-amber-300';
    } else if (rawName.includes('gazua') || rawName.includes('arrombamento')) {
      MainIcon = GiLockpicks;
      defaultColor = 'text-slate-300';
    } else if (rawName.includes('chave')) {
      MainIcon = GiKeyring;
      defaultColor = 'text-amber-300';
    } else if (rawName.includes('moeda') || rawName.includes('gema') || rawName.includes('ouro') || rawName.includes('tesouro')) {
      MainIcon = GiCoins;
      defaultColor = 'text-amber-400';
    } else if (rawName.includes('pena') || rawName.includes('tinta')) {
      MainIcon = GiFeather;
      defaultColor = 'text-sky-300';
    } else if (rawName.includes('ferramenta') || rawName.includes('kit') || rawName.includes('amolar') || rawName.includes('martelo')) {
      MainIcon = GiWrench;
      defaultColor = 'text-yellow-400';
    } else {
      MainIcon = GiBackpack;
    }
  }

  // Camada de Overlay (Tag Elemental ou Mágica)
  let LayerIcon: React.ComponentType<{ size?: number; className?: string }> | null = null;
  let layerColor = '';
  if (tagText.includes('fogo') || tagText.includes('chama') || tagText.includes('ígneo') || tagText.includes('igneo') || tagText.includes('brasa')) {
    LayerIcon = GiFire;
    layerColor = 'text-orange-400';
  } else if (tagText.includes('gelo') || tagText.includes('gélido') || tagText.includes('gelido') || tagText.includes('glacial') || tagText.includes('neve')) {
    LayerIcon = GiSnowflake1;
    layerColor = 'text-cyan-300';
  } else if (tagText.includes('raio') || tagText.includes('elétrico') || tagText.includes('eletrico') || tagText.includes('relâmpago') || tagText.includes('trovão')) {
    LayerIcon = GiLightningTrio;
    layerColor = 'text-yellow-300';
  } else if (tagText.includes('necro') || tagText.includes('sombri') || tagText.includes('maldiç') || tagText.includes('caveira')) {
    LayerIcon = GiDeathSkull;
    layerColor = 'text-purple-300';
  } else if (mag.length > 0 || rawName.includes('rúnic') || rawName.includes('runic') || rawName.includes('mágic') || rawName.includes('arcano')) {
    LayerIcon = GiSparkles;
    layerColor = 'text-violet-300';
  }

  const badgeSize = Math.max(9, Math.round(size * 0.48));

  return (
    <span className="relative inline-flex items-center justify-center shrink-0">
      <MainIcon size={size} className={className || defaultColor} />
      {LayerIcon && (
        <span
          className={`absolute -top-1 -right-1.5 rounded-full bg-[#090614]/90 p-[1px] ${layerColor} drop-shadow-[0_0_4px_currentColor] pointer-events-none`}
        >
          <LayerIcon size={badgeSize} />
        </span>
      )}
    </span>
  );
};

function isWebmMedia(url: string): boolean {
  if (!url) return false;
  return /\.webm(?:$|\?|#)/i.test(url.trim());
}

function formatImageBytes(bytes: number): string {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const ItemVisual: React.FC<{
  item: AnyItem;
  size?: number;
  className?: string;
  fillContainer?: boolean;
}> = ({ item, size = 22, className = '', fillContainer = false }) => {
  const [imgError, setImgError] = useState(false);
  const safeUrl = item.imageUrl ? sanitizeAvatarUrl(item.imageUrl) : null;

  useEffect(() => {
    setImgError(false);
  }, [safeUrl]);

  if (safeUrl && !imgError) {
    const mediaCls = fillContainer
      ? `w-full h-full object-cover ${className}`
      : `w-full h-full object-cover rounded-lg ${className}`;
    return isWebmMedia(safeUrl) ? (
      <video
        src={safeUrl}
        autoPlay
        loop
        muted
        playsInline
        onError={() => setImgError(true)}
        className={mediaCls}
      />
    ) : (
      <img
        src={safeUrl}
        alt={item.name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={mediaCls}
      />
    );
  }

  return <ItemIcon item={item} size={size} className={className} />;
};

const ItemShowcaseBanner: React.FC<{
  url: string;
  alt: string;
  borderColor: string;
  compact?: boolean;
}> = ({ url, alt, borderColor, compact = false }) => {
  const [imgError, setImgError] = useState(false);
  const safeUrl = sanitizeAvatarUrl(url);

  useEffect(() => {
    setImgError(false);
  }, [safeUrl]);

  if (!safeUrl || imgError) return null;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border bg-[#06040d] ${
        compact ? 'h-24' : 'h-40 sm:h-48'
      }`}
      style={{ borderColor: `${borderColor}55` }}
    >
      {isWebmMedia(safeUrl) ? (
        <video
          src={safeUrl}
          autoPlay
          loop
          muted
          playsInline
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <img
          src={safeUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#080512]/80 via-transparent to-black/25 pointer-events-none" />
    </div>
  );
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
  const [newItemSlots, setNewItemSlots] = useState<EquipmentSlot[]>(['etc_1']);
  const [showAllCreateSlots, setShowAllCreateSlots] = useState(false);
  const [newItemWeight, setNewItemWeight] = useState(1000);
  const [newItemMechanicalWeight, setNewItemMechanicalWeight] = useState<MechanicalWeight>('leve');
  const [newItemSize, setNewItemSize] = useState('m');
  const [newItemDestination, setNewItemDestination] = useState<'bag' | 'equipped' | 'stored'>('bag');
  const [newItemStorageLocation, setNewItemStorageLocation] = useState<string>('Carroça');
  const [newItemQuantity, setNewItemQuantity] = useState(1);
  const [newItemExtras, setNewItemExtras] = useState('');
  const [newItemMagicalEffect, setNewItemMagicalEffect] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemImageUrl, setNewItemImageUrl] = useState('');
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
  const [showAllEditSlots, setShowAllEditSlots] = useState(false);

  // Modal Dedicado de Configuração de Imagem do Item (Upload ou Link)
  const [itemImageModalTarget, setItemImageModalTarget] = useState<null | 'create' | 'edit'>(null);
  const [itemImageUrlDraft, setItemImageUrlDraft] = useState('');
  const [itemImageUploading, setItemImageUploading] = useState(false);
  const [itemImageStatusText, setItemImageStatusText] = useState('');
  const [itemImageError, setItemImageError] = useState<string | null>(null);
  const [itemImageStatsBadge, setItemImageStatsBadge] = useState<string | null>(null);
  const [pendingItemCropFile, setPendingItemCropFile] = useState<File | null>(null);
  const [itemCropSourceUrl, setItemCropSourceUrl] = useState<string | null>(null);
  const itemImageFileInputRef = useRef<HTMLInputElement | null>(null);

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

  // Mapa de itens atualmente equipados em cada Slot (suporta multi-slot)
  const equippedBySlot = useMemo(() => {
    const map = new Map<EquipmentSlot, AnyItem>();

    const registerEquipped = (list: AnyItem[]) => {
      list.filter(it => it.equipped && !it.stored).forEach(it => {
        getItemSlots(it).forEach(slot => {
          if (!map.has(slot)) map.set(slot, it);
        });
      });
    };

    registerEquipped(weapons);
    registerEquipped(armors);
    registerEquipped(projectiles);
    registerEquipped(accessories);
    registerEquipped(generalItems);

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
              equipped: false,
              storageLocation: undefined,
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
      setSelectedItem(prev => prev ? { ...prev, stored: false, equipped: false, storageLocation: undefined, location: 'Mochila' } : null);
    }
    setStorageDialogItem(null);
  };

  // Equipar diretamente do armazém no personagem (suporta multi-slot):
  // Se já havia itens equipados nos slots alvo, eles vão para a MOCHILA (não para o armazém)
  const equipItemDirectlyFromStorage = (item: AnyItem) => {
    const targetSlots = getItemSlots(item);
    const primarySlot = targetSlots[0];
    onUpdateInventory(prev => {
      const processList = (list: any[]) => {
        return list.map(it => {
          if (it.equipped && it.id !== item.id && getItemSlots(it).some(s => targetSlots.includes(s))) {
            return {
              ...it,
              equipped: false,
              location: 'Mochila',
              stored: false,
              storageLocation: undefined
            };
          }
          if (it.id === item.id) {
            return {
              ...it,
              equipped: true,
              slot: primarySlot,
              slots: targetSlots,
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
      setSelectedItem(prev => prev ? { ...prev, equipped: true, slot: primarySlot, slots: targetSlots, stored: false, location: 'Equipado' } : null);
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
  // AÇÕES: EQUIPAR / DESEQUIPAR / SWAP DE ITENS (MULTI-SLOT)
  // ---------------------------------------------------------------------------
  const equipItemToSlot = (item: AnyItem, targetSlot: EquipmentSlot) => {
    const existingSlots = Array.isArray(item.slots) && item.slots.length > 0 ? getItemSlots(item) : [];
    const targetSlots = existingSlots.includes(targetSlot) ? existingSlots : [targetSlot];
    const primarySlot = targetSlots[0];

    onUpdateInventory(prev => {
      const desequipPrev = (list: any[]) => {
        return list.map(it => {
          if (it.equipped && it.id !== item.id && getItemSlots(it).some(s => targetSlots.includes(s))) {
            return { ...it, equipped: false, location: 'Mochila' };
          }
          if (it.id === item.id) {
            return { ...it, equipped: true, stored: false, storageLocation: undefined, slot: primarySlot, slots: targetSlots, location: 'Equipado' };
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
      setSelectedItem(prev => prev ? { ...prev, equipped: true, stored: false, storageLocation: undefined, slot: primarySlot, slots: targetSlots, location: 'Equipado' } : null);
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
      let slot = getItemSlots(item)[0];
      if (item.category === 'general' && !item.slot && (!item.slots || item.slots.length === 0)) {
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

  const setArmorDurabilityValue = (armorId: string, nextValue: number) => {
    let clampedValue = nextValue;
    onUpdateInventory(prev => ({
      ...prev,
      armors: (prev.armors || []).map(a => {
        if (a.id !== armorId) return a;
        const max = Math.max(0, a.durabilityMax ?? 8);
        clampedValue = Math.max(0, Math.min(max, Math.round(nextValue)));
        return {
          ...a,
          durabilityCurrent: clampedValue
        };
      })
    }));
    if (selectedItem?.id === armorId && selectedItem.category === 'armor') {
      const max = Math.max(0, selectedItem.durabilityMax ?? 8);
      setSelectedItem(prev =>
        prev && prev.category === 'armor'
          ? { ...prev, durabilityCurrent: Math.max(0, Math.min(max, Math.round(clampedValue))) }
          : prev
      );
    }
  };

  const adjustArmorDurability = (armorId: string, delta: number) => {
    const target = armors.find(a => a.id === armorId);
    if (!target) return;
    const current = target.durabilityCurrent ?? target.durabilityMax ?? 8;
    setArmorDurabilityValue(armorId, current + delta);
  };

  const setWeaponDurabilityValue = (weaponId: string, nextValue: number) => {
    let resolvedMax = 10;
    let clampedValue = nextValue;
    onUpdateInventory(prev => ({
      ...prev,
      weapons: (prev.weapons || []).map(w => {
        if (w.id !== weaponId) return w;
        resolvedMax = Math.max(0, w.durabilityMax ?? 10);
        clampedValue = Math.max(0, Math.min(resolvedMax, Math.round(nextValue)));
        return {
          ...w,
          durabilityMax: resolvedMax,
          durabilityCurrent: clampedValue
        };
      })
    }));
    if (selectedItem?.id === weaponId && selectedItem.category === 'weapon') {
      const max = Math.max(0, selectedItem.durabilityMax ?? 10);
      setSelectedItem(prev =>
        prev && prev.category === 'weapon'
          ? { ...prev, durabilityMax: max, durabilityCurrent: Math.max(0, Math.min(max, Math.round(clampedValue))) }
          : prev
      );
    }
  };

  const adjustWeaponDurability = (weaponId: string, delta: number) => {
    const target = weapons.find(w => w.id === weaponId);
    if (!target) return;
    const max = target.durabilityMax ?? 10;
    const current = target.durabilityCurrent ?? max;
    setWeaponDurabilityValue(weaponId, current + delta);
  };

  const openItemImageModal = (target: 'create' | 'edit', currentUrl?: string) => {
    setItemImageModalTarget(target);
    setItemImageUrlDraft(currentUrl || '');
    setItemImageError(null);
    setItemImageStatsBadge(null);
    setItemImageStatusText('');
  };

  const uploadItemImageDirectly = async (file: File) => {
    setItemImageError(null);
    setItemImageStatsBadge(null);
    setItemImageUploading(true);
    setItemImageStatusText('Analisando arquivo...');

    const scopeName =
      itemImageModalTarget === 'edit'
        ? editingItem?.name || 'item'
        : newItemName || 'novo-item';

    const res = await uploadItemImageToSupabase(file, scopeName, (status) =>
      setItemImageStatusText(status)
    );

    setItemImageUploading(false);
    setItemImageStatusText('');

    if (!res.success || !res.publicUrl) {
      setItemImageError(res.error || 'Falha no envio da imagem.');
      return;
    }

    setItemImageUrlDraft(res.publicUrl);
    if (res.wasCompressed) {
      setItemImageStatsBadge(
        `Comprimido de ${formatImageBytes(res.originalBytes)} → ${formatImageBytes(res.finalBytes)}`
      );
    } else {
      setItemImageStatsBadge(`Enviado (${formatImageBytes(res.finalBytes)})`);
    }
  };

  const handleItemImageFileSelect = async (file: File | undefined | null) => {
    if (!file) return;
    setItemImageError(null);
    setItemImageStatsBadge(null);
    const kind = await detectAnimatedOrVideoFile(file);
    if (kind.isVideo) {
      await uploadItemImageDirectly(file);
      return;
    }
    setItemCropSourceUrl(null);
    setPendingItemCropFile(file);
  };

  const handleConfirmItemImageModal = () => {
    const trimmed = itemImageUrlDraft.trim();
    let nextUrl: string | undefined = undefined;
    if (trimmed) {
      const safe = sanitizeAvatarUrl(trimmed);
      if (!safe) {
        setItemImageError('URL inválida. Utilize apenas endereços seguros https:// ou caminhos de assets válidos.');
        return;
      }
      nextUrl = safe;
    }

    if (itemImageModalTarget === 'create') {
      setNewItemImageUrl(nextUrl || '');
    } else if (itemImageModalTarget === 'edit' && editingItem) {
      setEditingItem({ ...editingItem, imageUrl: nextUrl });
    }
    setItemImageModalTarget(null);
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
    setNewItemSlots(catKey === 'arma_2m' ? ['main_hand', 'off_hand'] : [cat.defaultSlot]);
    setNewItemWeight(cat.defaultWeight);
    setNewItemMechanicalWeight(suggestMechanicalWeight(cat.defaultWeight, cat.kind));
    if (cat.kind === 'general') {
      setNewGeneralItemType('misc');
      setNewItemQuantity(1);
    } else if (cat.kind === 'projectile') {
      setNewItemQuantity(20);
    }
    if (cat.presetTemplates.length > 0) {
      applyPresetTemplate(cat.presetTemplates[0], cat.kind);
    }
  };

  const applyPresetTemplate = (
    preset: typeof EQUIPMENT_CATEGORIES[0]['presetTemplates'][0],
    explicitKind?: AnyItem['category']
  ) => {
    const activeCat = EQUIPMENT_CATEGORIES.find(c => c.key === selectedEquipCategoryKey);
    const kind = explicitKind || activeCat?.kind || newCategory;
    setNewItemName(cleanItemTitle(preset.name));
    setNewItemWeight(preset.weight);
    setNewItemMechanicalWeight(suggestMechanicalWeight(preset.weight, kind));
    const presetStars = preset.stars ?? 3;
    const presetPa = getItemCraftingBudget(presetStars).pa;
    setNewItemStars(presetStars);
    setNewItemPaSpent(presetPa);
    setAccessoryManualPa(presetPa);
    if (preset.quantity !== undefined) setNewItemQuantity(preset.quantity);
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
    if (preset.projDmg) setProjDmg(preset.projDmg);
    if (preset.projType) setProjType(preset.projType);
    if (preset.projAP !== undefined) setProjAP(preset.projAP);
    if (preset.projPre !== undefined) setProjPre(preset.projPre);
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
    const isStored = newItemDestination === 'stored';
    const isEquipped = !isStored && newItemDestination === 'equipped';
    const finalStorageLoc = isStored ? (newItemStorageLocation.trim() || 'Carroça') : undefined;
    const magicalEffectVal = newItemMagicalEffect.trim() || undefined;
    let finalSlots = newItemSlots.length > 0 ? Array.from(new Set(newItemSlots)) : [newItemSlot];
    if (isEquipped && finalSlots.length === 1 && finalSlots[0].startsWith('etc_')) {
      const etcOrder: EquipmentSlot[] = ['etc_1', 'etc_2', 'etc_3', 'etc_4'];
      const freeEtc = etcOrder.find(s => !equippedBySlot.has(s));
      if (freeEtc) finalSlots = [freeEtc];
    }
    const primarySlot = finalSlots[0];

    if (isStored && finalStorageLoc) {
      addStorageLocation(finalStorageLoc);
    }

    const unequipSlot = (list: any[]) => {
      if (!isEquipped) return list;
      return list.map(it => {
        if (it.equipped && getItemSlots(it).some(s => finalSlots.includes(s))) {
          return { ...it, equipped: false, location: 'Mochila' };
        }
        return it;
      });
    };

    const resolvedStars = Math.max(1, Math.min(9, newItemStars || 3));
    const resolvedImageUrl = sanitizeAvatarUrl(newItemImageUrl || '') || undefined;

    if (newCategory === 'weapon') {
      const w: WeaponItem = {
        id,
        name: cleanItemTitle(newItemName.trim()),
        category: 'weapon',
        equipped: isEquipped,
        stored: isStored,
        storageLocation: finalStorageLoc,
        slot: primarySlot,
        slots: finalSlots,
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
        mechanicalWeight: newItemMechanicalWeight,
        reach: weaponReach.trim() || '1',
        resistance: Number(weaponResistance) || 10,
        durabilityMax: Number(weaponDurability) || 10,
        durabilityCurrent: Number(weaponDurability) || 10,
        location: isStored ? finalStorageLoc! : (isEquipped ? 'Em Mãos' : 'Mochila'),
        magicalEffect: magicalEffectVal,
        extras: newItemExtras.trim() || undefined,
        description: newItemDesc.trim() || undefined,
        stars: resolvedStars,
        rarity: ITEM_RARITIES[resolvedStars].name,
        imageUrl: resolvedImageUrl,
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
        name: cleanItemTitle(newItemName.trim()),
        category: 'armor',
        equipped: isEquipped,
        stored: isStored,
        storageLocation: finalStorageLoc,
        slot: primarySlot,
        slots: finalSlots,
        slashing: Number(armorSlashing) || 0,
        bludgeoning: Number(armorBludgeoning) || 0,
        piercing: Number(armorPiercing) || 0,
        coverage: Number(armorCoverage) || 0,
        resistance: Number(armorResistance) || 0,
        durabilityMax: Number(armorDurability) || 8,
        durabilityCurrent: Number(armorDurability) || 8,
        size: newItemSize,
        weight: Number(newItemWeight) || 0,
        mechanicalWeight: newItemMechanicalWeight,
        location: isStored ? finalStorageLoc! : (isEquipped ? 'Equipado' : 'Mochila'),
        magicalEffect: magicalEffectVal,
        extras: newItemExtras.trim() || undefined,
        description: newItemDesc.trim() || undefined,
        stars: resolvedStars,
        rarity: ITEM_RARITIES[resolvedStars].name,
        imageUrl: resolvedImageUrl,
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
        name: cleanItemTitle(newItemName.trim()),
        category: 'projectile',
        equipped: isEquipped,
        stored: isStored,
        storageLocation: finalStorageLoc,
        slot: primarySlot,
        slots: finalSlots,
        damage: projDmg.trim() || '1d8',
        type: projType,
        ap: Number(projAP) || 0,
        precision: Number(projPre) || 0,
        quantity: Math.max(1, Number(newItemQuantity) || 1),
        size: newItemSize,
        weight: Number(newItemWeight) || 0,
        mechanicalWeight: newItemMechanicalWeight,
        location: isStored ? finalStorageLoc! : (isEquipped ? 'Coldre' : 'Mochila'),
        magicalEffect: magicalEffectVal,
        extras: newItemExtras.trim() || undefined,
        description: newItemDesc.trim() || undefined,
        stars: resolvedStars,
        rarity: ITEM_RARITIES[resolvedStars].name,
        imageUrl: resolvedImageUrl,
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
        name: cleanItemTitle(newItemName.trim()),
        category: 'accessory',
        equipped: isEquipped,
        stored: isStored,
        storageLocation: finalStorageLoc,
        slot: primarySlot,
        slots: finalSlots,
        effect: newItemExtras.trim() || undefined,
        magicalEffect: magicalEffectVal,
        description: newItemDesc.trim() || undefined,
        size: newItemSize,
        weight: Number(newItemWeight) || 0,
        mechanicalWeight: newItemMechanicalWeight,
        location: isStored ? finalStorageLoc! : (isEquipped ? 'No Corpo' : 'Mochila'),
        stars: resolvedStars,
        rarity: ITEM_RARITIES[resolvedStars].name,
        imageUrl: resolvedImageUrl,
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
        name: cleanItemTitle(newItemName.trim()),
        category: 'general',
        itemType: newGeneralItemType || 'misc',
        quantity: Math.max(1, Number(newItemQuantity) || 1),
        weight: Number(newItemWeight) || 0,
        mechanicalWeight: newItemMechanicalWeight,
        equipped: isEquipped,
        stored: isStored,
        storageLocation: finalStorageLoc,
        slot: primarySlot,
        slots: finalSlots,
        location: isStored ? finalStorageLoc! : (isEquipped ? 'Equipado (Misc)' : 'Mochila'),
        magicalEffect: magicalEffectVal,
        description: newItemDesc.trim() || newItemExtras.trim() || undefined,
        stars: resolvedStars,
        rarity: ITEM_RARITIES[resolvedStars].name,
        imageUrl: resolvedImageUrl,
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
    setNewItemImageUrl('');
    setNewItemStars(3);
    setNewItemPaSpent(0);
    setMagicPaReserve(0);
    setAccessoryManualPa(0);
    setNewItemQuantity(1);
    setNewItemDestination('bag');
    setShowAllCreateSlots(false);
    setIsAddModalOpen(false);
  };

  // ---------------------------------------------------------------------------
  // EDITAR ITEM EXISTENTE (SUPORTA TROCA DE CATEGORIA E MULTI-SLOT)
  // ---------------------------------------------------------------------------
  const convertEditingItemCategory = (item: AnyItem, nextCat: AnyItem['category']): AnyItem => {
    if (item.category === nextCat) return item;
    const suggestedSlots = getSuggestedSlotsForCategory(nextCat);
    const currentSlots = getItemSlots(item);
    const validCurrent = currentSlots.filter(s =>
      suggestedSlots.includes(s) || (s.startsWith('etc_') && suggestedSlots.includes('etc_1'))
    );
    const nextPrimarySlot = validCurrent[0] || suggestedSlots[0];
    const nextSlots = validCurrent.length > 0 ? validCurrent : [nextPrimarySlot];

    const base = {
      id: item.id,
      name: item.name,
      equipped: item.stored ? false : item.equipped,
      slot: nextPrimarySlot,
      slots: nextSlots,
      size: 'size' in item && item.size ? item.size : 'm',
      weight: item.weight || 0,
      mechanicalWeight: item.mechanicalWeight,
      location: item.location || 'Mochila',
      stored: item.stored,
      storageLocation: item.storageLocation,
      magicalEffect: item.magicalEffect,
      description: item.description,
      stars: item.stars,
      rarity: item.rarity,
      imageUrl: item.imageUrl,
    };
    const existingExtras = ('extras' in item ? item.extras : 'effect' in item ? item.effect : '') || '';

    if (nextCat === 'weapon') {
      return {
        ...base,
        category: 'weapon',
        thrust: { damage: '1d4', type: 'per', ap: 5, precision: 1 },
        swing: { damage: '1d6', type: 'cor', ap: 6, precision: 0 },
        reach: '2',
        resistance: 10,
        durabilityMax: 10,
        durabilityCurrent: 10,
        extras: existingExtras,
      };
    }
    if (nextCat === 'armor') {
      return {
        ...base,
        category: 'armor',
        slashing: 3,
        bludgeoning: 3,
        piercing: 4,
        coverage: 2,
        resistance: 10,
        durabilityMax: 8,
        durabilityCurrent: 8,
        extras: existingExtras,
      };
    }
    if (nextCat === 'projectile') {
      return {
        ...base,
        category: 'projectile',
        damage: '1d6',
        type: 'per',
        ap: 5,
        precision: 1,
        quantity: 'quantity' in item && typeof item.quantity === 'number' ? item.quantity : 20,
        extras: existingExtras,
      };
    }
    if (nextCat === 'accessory') {
      return {
        ...base,
        category: 'accessory',
        effect: existingExtras || undefined,
      };
    }
    return {
      ...base,
      category: 'general',
      itemType: 'misc',
      quantity: 'quantity' in item && typeof item.quantity === 'number' ? item.quantity : 1,
      description: base.description || existingExtras || undefined,
    };
  };

  const handleSaveEditedItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const finalStored = Boolean(editingItem.stored);
    const finalEquipped = finalStored ? false : Boolean(editingItem.equipped);
    const finalStorageLoc = finalStored ? (editingItem.storageLocation?.trim() || 'Carroça') : undefined;
    if (finalStored && finalStorageLoc) {
      addStorageLocation(finalStorageLoc);
    }

    let targetSlots = getItemSlots(editingItem);
    if (finalEquipped && targetSlots.length === 1 && targetSlots[0].startsWith('etc_')) {
      const etcOrder: EquipmentSlot[] = ['etc_1', 'etc_2', 'etc_3', 'etc_4'];
      const currentOwner = equippedBySlot.get(targetSlots[0]);
      if (currentOwner && currentOwner.id !== editingItem.id) {
        const freeEtc = etcOrder.find(s => !equippedBySlot.has(s));
        if (freeEtc) targetSlots = [freeEtc];
      }
    }

    const normalizedItem: AnyItem = {
      ...editingItem,
      name: cleanItemTitle(editingItem.name.trim()) || editingItem.name,
      equipped: finalEquipped,
      stored: finalStored,
      storageLocation: finalStorageLoc,
      location: finalStored ? finalStorageLoc! : (finalEquipped ? 'Equipado' : 'Mochila'),
      slot: targetSlots[0],
      slots: targetSlots,
      imageUrl: editingItem.imageUrl ? sanitizeAvatarUrl(editingItem.imageUrl) || undefined : undefined,
    };

    onUpdateInventory(prev => {
      const cleanAndUnequip = (list: any[]) =>
        list
          .filter(it => it.id !== normalizedItem.id)
          .map(it => {
            if (normalizedItem.equipped && it.equipped && getItemSlots(it).some(s => targetSlots.includes(s))) {
              return { ...it, equipped: false, location: 'Mochila' };
            }
            return it;
          });

      const weapons = cleanAndUnequip(prev.weapons || []);
      const armors = cleanAndUnequip(prev.armors || []);
      const projectiles = cleanAndUnequip(prev.projectiles || []);
      const accessories = cleanAndUnequip(prev.accessories || []);
      const generalItems = cleanAndUnequip(prev.generalItems || []);

      if (normalizedItem.category === 'weapon') weapons.push(normalizedItem);
      else if (normalizedItem.category === 'armor') armors.push(normalizedItem);
      else if (normalizedItem.category === 'projectile') projectiles.push(normalizedItem);
      else if (normalizedItem.category === 'accessory') accessories.push(normalizedItem);
      else generalItems.push(normalizedItem);

      return {
        ...prev,
        weapons,
        armors,
        projectiles,
        accessories,
        generalItems,
      };
    });

    if (selectedItem?.id === normalizedItem.id) {
      setSelectedItem(normalizedItem);
    }
    setShowAllEditSlots(false);
    setEditingItem(null);
  };

  // ---------------------------------------------------------------------------
  // COMPONENTE: CONTEÚDO DETALHADO DO CARD DO ITEM (TOOLTIP / INSPEÇÃO)
  // ---------------------------------------------------------------------------
  const renderItemDetailsCard = (item: AnyItem, isFloatingPreview = false) => {
    const rarity = getItemRarity(item);
    const displayTitle = cleanItemTitle(item.name);
    const assignedSlots = getItemSlots(item);
    const slotLabels = Array.from(
      new Set(assignedSlots.map(sId => EQUIPMENT_SLOTS.find(s => s.id === sId)?.label || sId))
    ).join(' + ');
    const qty = 'quantity' in item && typeof item.quantity === 'number' ? item.quantity : 1;
    const totalItemWeight = (item.weight || 0) * qty;
    const mechWeight = inferMechanicalWeight(item);
    const mechWeightColor =
      mechWeight === 'leve'
        ? 'text-emerald-300'
        : mechWeight === 'medio'
          ? 'text-amber-300'
          : 'text-rose-300';

    const formatArmorDivisor = (val: string | number) => {
      if (typeof val === 'number') {
        return val >= 2 && val <= 5 ? `/${val}` : String(val);
      }
      return val;
    };

    const getDurabilityColors = (cur: number, max: number) => {
      const safeMax = Math.max(1, max);
      const pct = (cur / safeMax) * 100;
      if (pct <= 30) {
        return { bar: 'bg-rose-500', text: 'text-rose-400' };
      }
      if (pct <= 60) {
        return { bar: 'bg-orange-400', text: 'text-orange-300' };
      }
      return { bar: 'bg-emerald-400', text: 'text-emerald-300' };
    };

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
          <div className="flex items-center justify-between gap-2 text-[10px]">
            <span
              className="font-bold uppercase tracking-wider"
              style={{ color: rarity.color }}
            >
              {rarity.label}
            </span>

            {item.stored ? (
              <span className="font-bold text-amber-300 flex items-center gap-1">
                <Archive size={11} className="text-amber-400" />
                <span>Armazém: {item.storageLocation || 'Carroça'}</span>
              </span>
            ) : item.equipped ? (
              <span className="font-bold text-emerald-300 flex items-center gap-1">
                <Check size={11} className="text-emerald-400" />
                <span>Equipado</span>
              </span>
            ) : (
              <span className="text-white/55">
                Na Mochila
              </span>
            )}
          </div>

          <h3
            className="text-base font-bold mt-1 leading-snug drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
            style={{ color: rarity.color }}
          >
            {displayTitle}
          </h3>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/60 mt-1">
            <span className="flex items-center gap-1.5">
              <span className="text-white/40 uppercase text-[10px]">Local:</span>
              <strong className="text-amber-300 font-semibold">{slotLabels || 'Mochila'}</strong>
            </span>
            {'size' in item && item.size && (
              <span className="uppercase font-mono text-[10px] text-white/65">
                Tam: {item.size}
              </span>
            )}
          </div>
        </div>

        {item.imageUrl && (
          <ItemShowcaseBanner
            url={item.imageUrl}
            alt={displayTitle}
            borderColor={rarity.color}
            compact={isFloatingPreview}
          />
        )}

        {/* ESTATÍSTICAS DE ARMAS (GRID SIMÉTRICA ESTOCADA / BALANÇO) */}
        {item.category === 'weapon' && (
          <div className="flex flex-col gap-2 bg-amber-500/10 p-3 rounded-2xl border border-amber-500/25">
            {/* Linha 1: Estocada e Balanço lado a lado */}
            <div className="grid grid-cols-2 gap-2">
              {/* Bloco Estocada */}
              <div className="bg-black/55 p-2.5 rounded-xl border border-white/10 flex flex-col justify-between gap-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] text-amber-300 uppercase font-bold tracking-wider">Estocada</span>
                  <span className="text-[9px] font-mono uppercase text-white/50">{item.thrust.type}</span>
                </div>
                <div className="text-center py-0.5">
                  <span className="font-mono font-extrabold text-white text-lg leading-none tracking-tight">
                    {item.thrust.damage || '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono border-t border-white/10 pt-1">
                  <span className="text-cyan-300 font-bold">AP {item.thrust.ap}</span>
                  <span className="text-emerald-300 font-bold">
                    Prec {item.thrust.precision >= 0 ? `+${item.thrust.precision}` : item.thrust.precision}
                  </span>
                </div>
                {!isFloatingPreview && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRollDamage(displayTitle, 'Estocada', item.thrust.damage, item.thrust.type, item.thrust.ap, item.thrust.precision);
                    }}
                    className="w-full py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 text-amber-300 border border-amber-500/40 font-bold flex items-center justify-center gap-1 transition-all cursor-pointer text-[10px]"
                    title="Rolar dano de estocada"
                  >
                    <Dices size={11} />
                    <span>Rolar</span>
                  </button>
                )}
              </div>

              {/* Bloco Balanço */}
              <div className="bg-black/55 p-2.5 rounded-xl border border-white/10 flex flex-col justify-between gap-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] text-amber-300 uppercase font-bold tracking-wider">Balanço</span>
                  <span className="text-[9px] font-mono uppercase text-white/50">{item.swing.type}</span>
                </div>
                <div className="text-center py-0.5">
                  <span className="font-mono font-extrabold text-white text-lg leading-none tracking-tight">
                    {item.swing.damage || '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono border-t border-white/10 pt-1">
                  <span className="text-cyan-300 font-bold">AP {item.swing.ap}</span>
                  <span className="text-emerald-300 font-bold">
                    Prec {item.swing.precision >= 0 ? `+${item.swing.precision}` : item.swing.precision}
                  </span>
                </div>
                {!isFloatingPreview && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRollDamage(displayTitle, 'Balanço', item.swing.damage, item.swing.type, item.swing.ap, item.swing.precision);
                    }}
                    className="w-full py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 text-amber-300 border border-amber-500/40 font-bold flex items-center justify-center gap-1 transition-all cursor-pointer text-[10px]"
                    title="Rolar dano de balanço"
                  >
                    <Dices size={11} />
                    <span>Rolar</span>
                  </button>
                )}
              </div>
            </div>

            {/* Linha 2: Alcance e Resistência + Durabilidade na mesma linha */}
            <div className="bg-black/50 px-3 py-2 rounded-xl border border-white/10 flex items-center justify-between text-center">
              <span className="text-[10px] text-white/60 uppercase font-semibold">Alcance</span>
              <span className="text-xs font-mono font-bold text-amber-300">
                {item.reach && item.reach.trim() ? item.reach : '—'}
              </span>
            </div>

            {(() => {
              const maxD = item.durabilityMax ?? 10;
              const curD = item.durabilityCurrent ?? maxD;
              const durColors = getDurabilityColors(curD, maxD);
              return (
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-black/50 p-2 rounded-xl border border-white/10 flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] text-white/60 uppercase font-semibold">Resistência</span>
                    <span className="text-sm font-mono font-bold text-emerald-300 mt-0.5">{item.resistance ?? 10}</span>
                  </div>

                  <div className="bg-black/50 p-2 rounded-xl border border-white/10 flex flex-col justify-between gap-1.5">
                    <div className="flex items-center justify-between gap-1 text-[10px]">
                      <span className="text-white/60 uppercase font-semibold">Durab.</span>
                      <div className="flex items-center gap-1.5">
                        <span className={`font-mono font-bold ${durColors.text}`}>
                          {curD}/{maxD}
                        </span>
                        {!isFloatingPreview && !readonly && (
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); adjustWeaponDurability(item.id, -1); }}
                              disabled={curD <= 0}
                              className="p-0.5 px-1 rounded bg-white/5 hover:bg-white/15 text-slate-300 disabled:opacity-30 cursor-pointer"
                              title="Diminuir Durabilidade"
                            >
                              <Minus size={10} />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); adjustWeaponDurability(item.id, 1); }}
                              disabled={curD >= maxD}
                              className="p-0.5 px-1 rounded bg-white/5 hover:bg-white/15 text-slate-300 disabled:opacity-30 cursor-pointer"
                              title="Reparar Durabilidade"
                            >
                              <Plus size={10} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    {!isFloatingPreview && !readonly ? (
                      <div onClick={(e) => e.stopPropagation()}>
                        <CosmicSlider
                          theme="durability"
                          min={0}
                          max={Math.max(1, maxD)}
                          value={curD}
                          onChange={(val) => setWeaponDurabilityValue(item.id, val)}
                          ariaLabel="Durabilidade da Arma"
                        />
                      </div>
                    ) : (
                      <div className="w-full h-1.5 bg-black/70 rounded-full overflow-hidden border border-white/10">
                        <div
                          className={`h-full transition-all ${durColors.bar}`}
                          style={{ width: `${Math.min(100, Math.max(0, (curD / Math.max(1, maxD)) * 100))}%` }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* ESTATÍSTICAS DE ARMADURAS */}
        {item.category === 'armor' && (
          <div className="flex flex-col gap-2 bg-cyan-500/10 p-3 rounded-2xl border border-cyan-500/25">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-black/50 p-2.5 rounded-xl border border-white/10 flex flex-col items-center justify-center">
                <span className="text-[10px] text-white/50 uppercase font-semibold">Corte</span>
                <span className="font-mono font-bold text-cyan-300 text-sm mt-0.5">{formatArmorDivisor(item.slashing)}</span>
              </div>
              <div className="bg-black/50 p-2.5 rounded-xl border border-white/10 flex flex-col items-center justify-center">
                <span className="text-[10px] text-white/50 uppercase font-semibold">Esmag.</span>
                <span className="font-mono font-bold text-cyan-300 text-sm mt-0.5">{formatArmorDivisor(item.bludgeoning)}</span>
              </div>
              <div className="bg-black/50 p-2.5 rounded-xl border border-white/10 flex flex-col items-center justify-center">
                <span className="text-[10px] text-white/50 uppercase font-semibold">Perf.</span>
                <span className="font-mono font-bold text-cyan-300 text-sm mt-0.5">{formatArmorDivisor(item.piercing)}</span>
              </div>
            </div>

            <div className="bg-black/50 px-3 py-2 rounded-xl border border-white/10 flex items-center justify-between text-center">
              <span className="text-[10px] text-white/60 uppercase font-semibold">Cobertura</span>
              <span className="text-sm font-mono font-bold text-amber-300">{item.coverage ?? '—'}</span>
            </div>

            {(() => {
              const maxD = Math.max(1, item.durabilityMax ?? 8);
              const curD = item.durabilityCurrent ?? maxD;
              const durColors = getDurabilityColors(curD, maxD);
              return (
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-black/50 p-2 rounded-xl border border-white/10 flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] text-white/60 uppercase font-semibold">Resistência</span>
                    <span className="text-sm font-mono font-bold text-emerald-300 mt-0.5">{item.resistance ?? '—'}</span>
                  </div>

                  <div className="bg-black/50 p-2 rounded-xl border border-white/10 flex flex-col justify-between gap-1.5">
                    <div className="flex items-center justify-between gap-1 text-[10px]">
                      <span className="text-white/60 uppercase font-semibold">Durab.</span>
                      <div className="flex items-center gap-1.5">
                        <span className={`font-mono font-bold ${durColors.text}`}>
                          {curD}/{maxD}
                        </span>
                        {!isFloatingPreview && !readonly && (
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); adjustArmorDurability(item.id, -1); }}
                              disabled={curD <= 0}
                              className="p-0.5 px-1 rounded bg-white/5 hover:bg-white/15 text-slate-300 disabled:opacity-30 cursor-pointer"
                              title="Diminuir Durabilidade"
                            >
                              <Minus size={10} />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); adjustArmorDurability(item.id, 1); }}
                              disabled={curD >= maxD}
                              className="p-0.5 px-1 rounded bg-white/5 hover:bg-white/15 text-slate-300 disabled:opacity-30 cursor-pointer"
                              title="Reparar Durabilidade"
                            >
                              <Plus size={10} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    {!isFloatingPreview && !readonly ? (
                      <div onClick={(e) => e.stopPropagation()}>
                        <CosmicSlider
                          theme="durability"
                          min={0}
                          max={maxD}
                          value={curD}
                          onChange={(val) => setArmorDurabilityValue(item.id, val)}
                          ariaLabel="Durabilidade da Armadura"
                        />
                      </div>
                    ) : (
                      <div className="w-full h-1.5 bg-black/70 rounded-full overflow-hidden border border-white/10">
                        <div
                          className={`h-full transition-all ${durColors.bar}`}
                          style={{ width: `${Math.min(100, Math.max(0, (curD / maxD) * 100))}%` }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* ESTATÍSTICAS DE PROJÉTEIS */}
        {item.category === 'projectile' && (
          <div className="flex items-center justify-between bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/25">
            <div>
              <span className="text-emerald-300 font-bold uppercase text-[10px]">Dano: </span>
              <span className="font-mono font-bold text-white text-xs">{item.damage}</span>
              <span className="text-white/50 uppercase ml-1">({item.type})</span>
              <div className="text-[10px] text-white/60">AP {item.ap} · Prec. {item.precision >= 0 ? `+${item.precision}` : item.precision}</div>
            </div>
            {!isFloatingPreview && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRollDamage(displayTitle, 'Disparo', item.damage, item.type, item.ap, item.precision);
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
                  className="w-5 h-5 rounded flex items-center justify-center bg-white/5 hover:bg-white/20 text-white disabled:opacity-30 cursor-pointer"
                  title="Consumir 1 unidade"
                >
                  <Minus size={10} />
                </button>
                <span className="font-mono font-bold text-sky-400 px-1">{item.quantity}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); adjustQuantity(item, 1); }}
                  className="w-5 h-5 rounded flex items-center justify-center bg-white/5 hover:bg-white/20 text-white cursor-pointer"
                  title="Adicionar 1 unidade"
                >
                  <Plus size={10} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ACESSÓRIOS (somente renderiza se houver subtítulo ou efeito preenchido) */}
        {item.category === 'accessory' && ((item.typeAndDesc && item.typeAndDesc.trim() !== '') || (item.effect && item.effect.trim() !== '')) && (
          <div className="flex flex-col gap-1.5 bg-violet-500/10 p-2.5 rounded-xl border border-violet-500/25">
            {item.typeAndDesc && item.typeAndDesc.trim() !== '' && (
              <div className="text-[11px] font-semibold text-violet-300">{item.typeAndDesc}</div>
            )}
            {item.effect && item.effect.trim() !== '' && (
              <p className="text-[11px] text-slate-300 italic bg-black/30 p-2 rounded-lg border border-white/5">
                {item.effect}
              </p>
            )}
          </div>
        )}

        {/* PROPRIEDADES MECÂNICAS / EXTRAS */}
        {'extras' in item && item.extras && item.extras.trim() !== '' && (
          <div className="text-[11px] text-cyan-200/85 bg-cyan-950/25 p-2.5 rounded-xl border border-cyan-500/20">
            <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 block mb-0.5">Propriedades</span>
            <span>{item.extras}</span>
          </div>
        )}

        {/* EFEITO MÁGICO / ENCANTAMENTO */}
        {'magicalEffect' in item && item.magicalEffect && item.magicalEffect.trim() !== '' && (
          <div className="bg-violet-500/15 p-2.5 rounded-xl border border-violet-400/35 flex flex-col gap-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
              <Sparkles size={12} className="text-violet-400" />
              <span>Efeito Mágico</span>
            </span>
            <p className="text-[11px] text-violet-100 leading-relaxed">{item.magicalEffect}</p>
          </div>
        )}

        {/* DESCRIÇÃO E HISTÓRIA DO ITEM */}
        {'description' in item && item.description && item.description.trim() !== '' && (
          <div className="text-[11px] text-amber-200/80 italic bg-[#0f0a1c] p-2.5 rounded-xl border border-amber-500/20 whitespace-pre-wrap">
            &ldquo;{item.description}&rdquo;
          </div>
        )}

        {/* PESO NARRATIVO + PORTE (NO FINAL DE TODAS AS INFORMAÇÕES) */}
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center justify-between bg-black/50 px-3 py-2 rounded-xl border border-white/10">
            <div className="flex items-center gap-1.5 text-white/55 text-[10px] uppercase font-semibold">
              <Scale size={12} className="text-amber-400/80" />
              <span>Peso</span>
            </div>
            <div className="text-right font-mono font-bold text-white text-xs">
              {formatWeight(item.weight || 0)}
              {qty > 1 && (
                <span className="block text-[9px] text-sky-400 font-normal">
                  {qty}x = {formatWeight(totalItemWeight)}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between bg-black/50 px-3 py-2 rounded-xl border border-white/10">
            <span className="text-[10px] text-white/55 uppercase font-semibold">Porte</span>
            <span className={`font-mono font-bold text-xs ${mechWeightColor}`}>
              {MECHANICAL_WEIGHT_LABELS[mechWeight]}
            </span>
          </div>
        </div>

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
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 select-none cursor-pointer ${
                  item.equipped
                    ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40'
                    : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40'
                }`}
              >
                {item.equipped ? (
                  <>
                    <X size={13} />
                    <span>Desequipar</span>
                  </>
                ) : (
                  <>
                    <Check size={13} />
                    <span>Equipar</span>
                  </>
                )}
              </button>
            )}

            {!readonly && (
              <>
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
                  title={item.stored ? `Guardado em "${item.storageLocation || 'Armazém'}". Clique para alterar local ou retirar` : 'Guardar no Armazém'}
                >
                  <Archive size={14} />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowAllEditSlots(false);
                    setEditingItem({ ...item, name: cleanItemTitle(item.name) });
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
            Clique para inspecionar · Duplo clique para equipar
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
          title={`${slotDef.label}: ${equippedItem ? `${cleanItemTitle(equippedItem.name)} (Clique duplo para desequipar)` : 'Vazio (Clique para equipar)'}`}
        >
          {equippedItem ? (
            <>
              {/* Ícone ou Imagem e Brilho do Item */}
              <ItemVisual item={equippedItem} size={22} fillContainer />

              {/* Indicador de Quantidade se for > 1 */}
              {'quantity' in equippedItem && typeof equippedItem.quantity === 'number' && equippedItem.quantity > 1 && (
                <span className="absolute bottom-1 right-1 z-10 text-[9px] font-mono font-bold text-sky-300 bg-black/80 px-1 rounded border border-sky-400/40 leading-none">
                  {equippedItem.quantity}
                </span>
              )}

              {/* Marcador de integridade se for armadura */}
              {equippedItem.category === 'armor' && (
                <div className="absolute top-1 left-1 z-10 w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
              )}
            </>
          ) : (
            <SlotIcon size={18} className="text-white/20 group-hover:text-amber-400/60 transition-colors" />
          )}
        </button>

        {/* Rótulo do Slot com Nome e Status (Apenas PT-BR) */}
        <div className="flex flex-col min-w-0 text-left flex-1 justify-center">
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs uppercase font-bold tracking-wider text-amber-400/90 leading-tight truncate">
              {slotDef.label}
            </span>
            {equippedItem && getItemSlots(equippedItem).length > 1 && (
              <span className="text-[9px] font-mono text-sky-300/80 shrink-0" title="Item ocupa múltiplos slots">
                {getItemSlots(equippedItem).length}x
              </span>
            )}
          </div>
          
          <span 
            className="text-xs font-semibold truncate leading-snug mt-0.5"
            style={{ color: equippedItem && rarity ? rarity.color : undefined }}
          >
            {equippedItem ? cleanItemTitle(equippedItem.name) : <span className="text-white/30 italic text-[11px]">Vazio</span>}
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
            <div className="flex items-center gap-2">
              <Shield size={16} className="text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
              <span className="text-xs uppercase font-bold tracking-[0.2em] text-amber-400">
                Espaços de Equipamento
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-white/50 mt-0.5 font-mono">
              <span>{EQUIPMENT_SLOTS.filter(s => equippedBySlot.has(s.id)).length} / {EQUIPMENT_SLOTS.length} equipados</span>
              <span className="text-white/20">·</span>
              <span>Carga: <strong className="text-amber-300 font-semibold">{formatWeight(equippedWeightG)}</strong></span>
            </div>
          </div>
        </div>

        {/* DOIS PILARES DE SLOTS DE EQUIPAMENTO */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 relative z-10">
          <div className="flex flex-col gap-2.5">
            {pillar1Slots.map(renderSlotCard)}
          </div>
          <div className="flex flex-col gap-2.5">
            {pillar2Slots.map(renderSlotCard)}
          </div>
        </div>

        {/* 4 ESPAÇOS MISC */}
        <div className="pt-4 border-t border-white/10 relative z-10 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase font-bold tracking-wider text-sky-300/90 flex items-center gap-1.5">
              <Wrench size={13} className="text-sky-400" />
              <span>Espaços Misc</span>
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
              { id: 'misc' as const, label: 'Misc', count: generalItems.filter(i => !i.stored && (i.itemType === 'misc' || i.itemType === 'tool' || i.itemType === 'valuable')).length, icon: Wrench, activeCls: 'bg-amber-500/20 text-amber-300 border-amber-500/40' }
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
                    className={`aspect-square rounded-2xl border-2 transition-all duration-150 flex flex-col items-center justify-center relative overflow-hidden select-none cursor-pointer group ${
                      item.imageUrl ? 'p-0' : 'p-1'
                    } ${
                      rarity.glow
                    } ${
                      isSelected ? 'ring-2 ring-amber-400 scale-105' : 'hover:scale-105'
                    } bg-[#0c0819]`}
                    style={{
                      borderColor: rarity.color
                    }}
                    title={`${cleanItemTitle(item.name)} • Clique duplo para ${item.equipped ? 'desequipar' : 'equipar'}`}
                  >
                    {/* Ícone Expressivo ou Imagem */}
                    <ItemVisual item={item} size={22} fillContainer />

                    {/* Tag Indicando se Está Equipado */}
                    {item.equipped && (
                      <div className="absolute top-1.5 left-1.5 z-10 w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,1)]" />
                    )}

                    {/* Contador de Quantidade (x7, x5) */}
                    {'quantity' in item && typeof item.quantity === 'number' && item.quantity > 1 && (
                      <span className="absolute bottom-1 right-1 z-10 text-[10px] font-mono font-bold text-sky-300 bg-black/80 px-1 rounded border border-sky-400/40 leading-none">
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
                    title={`${cleanItemTitle(item.name)} • Clique duplo para ${item.equipped ? 'desequipar' : 'equipar'}`}
                    className={`p-3 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                      isSelected 
                        ? 'bg-amber-500/15 border-amber-400 shadow-md' 
                        : 'bg-black/30 border-white/5 hover:border-white/20 hover:bg-black/50'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-black/60 border ${rarity.border} shrink-0 overflow-hidden`}>
                        <ItemVisual item={item} size={20} fillContainer />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold truncate ${rarity.text}`}>{cleanItemTitle(item.name)}</span>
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
      {hoveredTooltip && !selectedItem && !slotPickerTarget && !editingItem && !isAddModalOpen && !isCurrencyModalOpen && !isHistoryModalOpen && !itemImageModalTarget && typeof document !== 'undefined' && createPortal(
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
                    setNewItemSlots([slotPickerTarget]);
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
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-black/50 border ${rarity.border} overflow-hidden shrink-0`}>
                        <ItemVisual item={it} size={18} fillContainer />
                      </div>
                      <div>
                        <div className={`text-xs font-bold ${rarity.text}`}>{cleanItemTitle(it.name)}</div>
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
            className="bg-[#0b0816] border border-amber-500/30 rounded-3xl max-w-2xl w-full h-[92vh] max-h-[860px] min-h-[460px] shadow-2xl flex flex-col overflow-hidden text-xs animate-in fade-in zoom-in-95 duration-200 ease-out"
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
                {/* ========================================================= */}
                {/* ETAPA 1 · BASE (CATEGORIA, MODELO, NOME, IMAGEM, DESTINO) */}
                {/* ========================================================= */}
                <div className="shrink-0 flex flex-col gap-3.5 bg-white/[0.02] border border-white/10 rounded-2xl p-3.5 sm:p-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/40 text-amber-300 font-mono font-bold text-[10px]">
                        01
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-200">
                        Base do Item
                      </span>
                    </div>
                    <span className="text-[10px] text-white/40 font-mono">
                      Categoria, Nome & Destino
                    </span>
                  </div>

                  {/* Categoria do Equipamento (sem scrollbar interna apertada) */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-[11px] font-bold text-white/75 uppercase tracking-wider">
                        Categoria
                      </label>
                      <span className="text-[10px] text-white/40 font-mono">
                        Define slots sugeridos e atributos
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5">
                      {EQUIPMENT_CATEGORIES.map(cat => {
                        const isSelected = selectedEquipCategoryKey === cat.key;
                        const CatIcon = cat.icon;
                        return (
                          <button
                            key={cat.key}
                            type="button"
                            onClick={() => handleSelectEquipCategory(cat.key)}
                            className={`px-2.5 py-2 rounded-xl border flex flex-col items-start gap-0.5 transition-all text-left cursor-pointer ${
                              isSelected
                                ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-sm'
                                : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white hover:bg-white/[0.07]'
                            }`}
                          >
                            <div className="flex items-center gap-1.5 w-full">
                              <CatIcon size={13} className={isSelected ? 'text-amber-400 shrink-0' : 'text-white/40 shrink-0'} />
                              <span className="text-[11px] font-bold truncate leading-tight">{cat.label}</span>
                            </div>
                            <span className="text-[9px] text-white/40 leading-none truncate w-full">{cat.groupLabel}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Modelos Pré-Configurados (Opcional) */}
                  {(() => {
                    const currentCat = EQUIPMENT_CATEGORIES.find(c => c.key === selectedEquipCategoryKey);
                    if (!currentCat || currentCat.presetTemplates.length === 0) return null;
                    return (
                      <div className="flex flex-col gap-1.5 bg-black/40 border border-white/5 rounded-xl p-2.5">
                        <span className="text-[10px] uppercase font-bold text-white/50 tracking-wider">
                          Modelo Pré-Configurado (Opcional — clique para preencher):
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {currentCat.presetTemplates.map((p, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => applyPresetTemplate(p)}
                              className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-[11px] font-medium transition-all cursor-pointer flex items-center gap-1.5"
                            >
                              <span>{cleanItemTitle(p.name)}</span>
                              {(p.stars ?? 3) !== 3 && (
                                <span className="text-[9px] font-mono text-amber-400/75">{p.stars}★</span>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Nome + Imagem Opcional */}
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
                    <div className="sm:col-span-3 flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-white/65">Nome do Item *</label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Espada Longa, Aljava Élfica, Luvas de Couro..."
                        value={newItemName}
                        onChange={(e) => setNewItemName(e.target.value)}
                        className="bg-black/50 border border-white/10 rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-amber-500/50"
                      />
                    </div>

                    <div className="sm:col-span-2 flex items-center justify-between gap-2 bg-black/40 border border-white/10 rounded-xl px-2.5 py-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        {newItemImageUrl && sanitizeAvatarUrl(newItemImageUrl) ? (
                          <div className="w-8 h-8 rounded-lg overflow-hidden border border-amber-500/40 bg-black/60 shrink-0">
                            {isWebmMedia(newItemImageUrl) ? (
                              <video
                                src={sanitizeAvatarUrl(newItemImageUrl)!}
                                autoPlay
                                loop
                                muted
                                playsInline
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <img
                                src={sanitizeAvatarUrl(newItemImageUrl)!}
                                alt="Prévia do item"
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-lg border border-white/10 bg-white/[0.03] flex items-center justify-center text-white/40 shrink-0">
                            <ImageIcon size={15} />
                          </div>
                        )}
                        <span className="text-[10px] text-white/60 truncate">
                          {newItemImageUrl ? 'Imagem ativa' : 'Imagem (opcional)'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {newItemImageUrl && (
                          <button
                            type="button"
                            onClick={() => setNewItemImageUrl('')}
                            className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-300 text-[10px] font-bold cursor-pointer"
                            title="Remover imagem"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openItemImageModal('create', newItemImageUrl)}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-[10px] font-bold cursor-pointer"
                        >
                          {newItemImageUrl ? 'Alterar' : 'Imagem'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Destino ao Salvar & Local de Uso (Multi-Slot filtrado por categoria) */}
                  <div className="flex flex-col gap-2.5 bg-black/35 border border-white/10 rounded-xl p-3">
                    <label className="text-[10px] font-bold text-white/70 uppercase tracking-wider">
                      Destino ao Salvar
                    </label>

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
                      <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                          <MapPin size={11} />
                          <span>Onde guardar no Armazém? (Isento da carga pessoal)</span>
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
                      <div className="flex flex-col gap-1.5 pt-2 border-t border-white/10">
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-[10px] font-bold text-white/55 uppercase">
                            Local de Uso / Slots (Multi-Slot)
                          </label>
                          <button
                            type="button"
                            onClick={() => setShowAllCreateSlots(v => !v)}
                            className="text-[10px] text-amber-300 hover:underline cursor-pointer"
                          >
                            {showAllCreateSlots ? 'Mostrar padrão da categoria' : 'Mostrar todos os slots'}
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {(() => {
                            const currentCat = EQUIPMENT_CATEGORIES.find(c => c.key === selectedEquipCategoryKey);
                            const allowed = currentCat?.allowedSlots || getSuggestedSlotsForCategory(newCategory);
                            const visibleSlots = getSelectableSlotsList(allowed, newItemSlots, showAllCreateSlots);

                            return visibleSlots.map(s => {
                              const isEtc = s.id === 'etc_1';
                              const active = isEtc
                                ? newItemSlots.some(id => id.startsWith('etc_'))
                                : newItemSlots.includes(s.id);
                              return (
                                <button
                                  key={s.id}
                                  type="button"
                                  onClick={() => {
                                    const next = active
                                      ? (() => {
                                          const filtered = isEtc
                                            ? newItemSlots.filter(id => !id.startsWith('etc_'))
                                            : newItemSlots.filter(id => id !== s.id);
                                          return filtered.length > 0 ? filtered : newItemSlots;
                                        })()
                                      : [...newItemSlots, s.id];
                                    setNewItemSlots(next);
                                    setNewItemSlot(next[0]);
                                  }}
                                  className={`px-2 py-1 rounded-lg border text-[10px] font-semibold transition-all cursor-pointer ${
                                    active
                                      ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                                      : 'bg-black/40 border-white/10 text-white/55 hover:text-white hover:border-white/25'
                                  }`}
                                >
                                  {s.label}
                                </button>
                              );
                            });
                          })()}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* ========================================================= */}
                {/* ETAPA 2 · STATS & CARGA (ATRIBUTOS DA CATEGORIA + PESO)   */}
                {/* ========================================================= */}
                <div className="shrink-0 flex flex-col gap-3.5 bg-white/[0.02] border border-white/10 rounded-2xl p-3.5 sm:p-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 font-mono font-bold text-[10px]">
                        02
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-200">
                        Stats & Carga
                      </span>
                    </div>
                    <span className="text-[10px] text-white/40 font-mono">
                      Atributos mecânicos, Peso & Porte
                    </span>
                  </div>

                  {(() => {
                    const currentCat = EQUIPMENT_CATEGORIES.find(c => c.key === selectedEquipCategoryKey);
                    const kind = currentCat ? currentCat.kind : newCategory;

                    return (
                      <>
                        {kind === 'weapon' && (
                          <div className="flex flex-col gap-2.5 bg-amber-500/[0.04] border border-amber-500/20 rounded-xl p-3">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                              Atributos de Combate da Arma
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div className="flex flex-col gap-2 bg-black/40 p-2.5 rounded-xl border border-white/5">
                                <span className="text-[10px] font-bold text-white/75 uppercase tracking-wider border-b border-white/10 pb-1">
                                  Estocada
                                </span>
                                <div className="grid grid-cols-2 gap-2">
                                  <div className="flex flex-col items-center gap-1">
                                    <input
                                      type="text"
                                      value={weaponThrustDmg}
                                      onChange={(e) => setWeaponThrustDmg(e.target.value)}
                                      className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-amber-300 text-xs focus:outline-none focus:border-amber-400/50"
                                    />
                                    <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Dano</span>
                                  </div>
                                  <div className="flex flex-col items-center gap-1">
                                    <select
                                      value={weaponThrustType}
                                      onChange={(e) => setWeaponThrustType(e.target.value)}
                                      className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-xs text-white/85 cursor-pointer focus:outline-none focus:border-amber-400/50"
                                    >
                                      <option value="per">Perfurante</option>
                                      <option value="cor">Cortante</option>
                                      <option value="esm">Esmagamento</option>
                                    </select>
                                    <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Tipo</span>
                                  </div>
                                  <div className="flex flex-col items-center gap-1">
                                    <NumericInput
                                      min={1}
                                      value={weaponThrustAP}
                                      onChange={(val) => setWeaponThrustAP(val)}
                                      className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-cyan-300 text-xs focus:outline-none focus:border-cyan-400/50"
                                    />
                                    <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Custo (AP)</span>
                                  </div>
                                  <div className="flex flex-col items-center gap-1">
                                    <NumericInput
                                      allowNegative
                                      value={weaponThrustPre}
                                      onChange={(val) => setWeaponThrustPre(val)}
                                      className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-emerald-300 text-xs focus:outline-none focus:border-emerald-400/50"
                                    />
                                    <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Precisão</span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-col gap-2 bg-black/40 p-2.5 rounded-xl border border-white/5">
                                <span className="text-[10px] font-bold text-white/75 uppercase tracking-wider border-b border-white/10 pb-1">
                                  Balanço
                                </span>
                                <div className="grid grid-cols-2 gap-2">
                                  <div className="flex flex-col items-center gap-1">
                                    <input
                                      type="text"
                                      value={weaponSwingDmg}
                                      onChange={(e) => setWeaponSwingDmg(e.target.value)}
                                      className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-amber-300 text-xs focus:outline-none focus:border-amber-400/50"
                                    />
                                    <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Dano</span>
                                  </div>
                                  <div className="flex flex-col items-center gap-1">
                                    <select
                                      value={weaponSwingType}
                                      onChange={(e) => setWeaponSwingType(e.target.value)}
                                      className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-xs text-white/85 cursor-pointer focus:outline-none focus:border-amber-400/50"
                                    >
                                      <option value="cor">Cortante</option>
                                      <option value="esm">Esmagamento</option>
                                      <option value="per">Perfurante</option>
                                    </select>
                                    <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Tipo</span>
                                  </div>
                                  <div className="flex flex-col items-center gap-1">
                                    <NumericInput
                                      min={1}
                                      value={weaponSwingAP}
                                      onChange={(val) => setWeaponSwingAP(val)}
                                      className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-cyan-300 text-xs focus:outline-none focus:border-cyan-400/50"
                                    />
                                    <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Custo (AP)</span>
                                  </div>
                                  <div className="flex flex-col items-center gap-1">
                                    <NumericInput
                                      allowNegative
                                      value={weaponSwingPre}
                                      onChange={(val) => setWeaponSwingPre(val)}
                                      className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-emerald-300 text-xs focus:outline-none focus:border-emerald-400/50"
                                    />
                                    <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Precisão</span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Alcance, Resistência e Durabilidade da Arma */}
                            <div className="grid grid-cols-3 gap-2 pt-1.5 border-t border-amber-500/15">
                              <div className="flex flex-col items-center gap-1">
                                <input
                                  type="text"
                                  value={weaponReach}
                                  onChange={(e) => setWeaponReach(e.target.value)}
                                  placeholder="Ex: 0, 2, 25m..."
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-amber-300 text-xs focus:outline-none"
                                />
                                <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Alcance</span>
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <NumericInput
                                  min={0}
                                  value={weaponResistance}
                                  onChange={(val) => setWeaponResistance(val)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-emerald-300 text-xs focus:outline-none"
                                />
                                <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Resistência</span>
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <NumericInput
                                  min={0}
                                  value={weaponDurability}
                                  onChange={(val) => setWeaponDurability(val)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-cyan-300 text-xs focus:outline-none"
                                />
                                <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Durabilidade</span>
                              </div>
                            </div>
                          </div>
                        )}

                        {kind === 'armor' && (
                          <div className="flex flex-col gap-2.5 bg-cyan-500/[0.04] border border-cyan-500/20 rounded-xl p-3">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                              Defesas e Proteções (Divisor /N & Cobertura 0–5)
                            </span>
                            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                              <div className="flex flex-col items-center gap-1">
                                <NumericInput
                                  min={2}
                                  max={5}
                                  value={armorSlashing}
                                  onChange={(val) => setArmorSlashing(val)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-cyan-300 text-xs focus:outline-none"
                                />
                                <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Corte (/N)</span>
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <NumericInput
                                  min={2}
                                  max={5}
                                  value={armorBludgeoning}
                                  onChange={(val) => setArmorBludgeoning(val)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-cyan-300 text-xs focus:outline-none"
                                />
                                <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Esmag. (/N)</span>
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <NumericInput
                                  min={2}
                                  max={5}
                                  value={armorPiercing}
                                  onChange={(val) => setArmorPiercing(val)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-cyan-300 text-xs focus:outline-none"
                                />
                                <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Perf. (/N)</span>
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <NumericInput
                                  min={0}
                                  max={5}
                                  value={armorCoverage}
                                  onChange={(val) => setArmorCoverage(val)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-amber-300 text-xs focus:outline-none"
                                />
                                <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Cob. (0-5)</span>
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <NumericInput
                                  min={0}
                                  value={armorResistance}
                                  onChange={(val) => setArmorResistance(val)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-emerald-300 text-xs focus:outline-none"
                                />
                                <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Res.</span>
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <NumericInput
                                  min={0}
                                  value={armorDurability}
                                  onChange={(val) => setArmorDurability(val)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-slate-300 text-xs focus:outline-none"
                                />
                                <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Durab.</span>
                              </div>
                            </div>
                          </div>
                        )}

                        {kind === 'projectile' && (
                          <div className="flex flex-col gap-2.5 bg-emerald-500/[0.04] border border-emerald-500/20 rounded-xl p-3">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                              Atributos de Munição / Projétil
                            </span>
                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                              <div className="flex flex-col items-center gap-1">
                                <input
                                  type="text"
                                  value={projDmg}
                                  onChange={(e) => setProjDmg(e.target.value)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-amber-300 text-xs focus:outline-none"
                                />
                                <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Dano</span>
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <select
                                  value={projType}
                                  onChange={(e) => setProjType(e.target.value)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-xs text-white/85 cursor-pointer focus:outline-none"
                                >
                                  <option value="per">Perfurante</option>
                                  <option value="cor">Cortante</option>
                                  <option value="esm">Esmagamento</option>
                                </select>
                                <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Tipo</span>
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <NumericInput
                                  min={0}
                                  value={projAP}
                                  onChange={(val) => setProjAP(val)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-cyan-300 text-xs focus:outline-none"
                                />
                                <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">AP</span>
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <NumericInput
                                  allowNegative
                                  value={projPre}
                                  onChange={(val) => setProjPre(val)}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono text-emerald-300 text-xs focus:outline-none"
                                />
                                <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Precisão</span>
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <NumericInput
                                  min={1}
                                  value={newItemQuantity}
                                  onChange={(val) => setNewItemQuantity(Math.max(1, val))}
                                  className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center font-mono font-bold text-sky-300 text-xs focus:outline-none"
                                />
                                <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Qtd.</span>
                              </div>
                            </div>
                          </div>
                        )}

                        {kind === 'general' && (
                          <div className="flex flex-col gap-2.5 bg-sky-500/[0.04] border border-sky-500/20 rounded-xl p-3">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                              Propriedades de Item Geral / Miscelânea
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div className="flex flex-col items-center gap-1">
                                <select
                                  value={newGeneralItemType || 'misc'}
                                  onChange={(e) => setNewGeneralItemType(e.target.value as GeneralItem['itemType'])}
                                  className="w-full bg-black/60 border border-white/10 rounded-xl p-2 text-slate-200 text-xs focus:outline-none cursor-pointer"
                                >
                                  <option value="misc">Miscelânea</option>
                                  <option value="tool">Ferramenta / Kit</option>
                                  <option value="supply">Suprimento</option>
                                  <option value="consumable">Consumível / Poção</option>
                                  <option value="valuable">Valioso / Tesouro</option>
                                </select>
                                <label className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Classificação</label>
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <NumericInput
                                  min={1}
                                  value={newItemQuantity}
                                  onChange={(val) => setNewItemQuantity(Math.max(1, val))}
                                  className="w-full bg-black/60 border border-white/10 rounded-xl p-2 text-center font-mono font-bold text-sky-300 text-xs focus:outline-none"
                                />
                                <label className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Quantidade</label>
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
                        )}

                        {kind === 'accessory' && (
                          <div className="flex flex-col gap-1.5 bg-sky-500/[0.04] border border-sky-500/20 rounded-xl p-3">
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
                        )}

                        {/* Peso & Porte ao final da Etapa 2 (com sugestão automática por gramas/categoria) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2.5 border-t border-white/10">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[11px] font-bold text-white/65">Peso (gramas)</label>
                              <div className="flex gap-1">
                                {[250, 500, 1500, 3000].map(w => (
                                  <button
                                    key={w}
                                    type="button"
                                    onClick={() => {
                                      setNewItemWeight(w);
                                      setNewItemMechanicalWeight(suggestMechanicalWeight(w, kind));
                                    }}
                                    className="text-[9px] font-mono text-white/45 hover:text-amber-300 bg-white/5 px-1.5 py-0.5 rounded cursor-pointer"
                                  >
                                    {w >= 1000 ? `${w / 1000}kg` : `${w}g`}
                                  </button>
                                ))}
                              </div>
                            </div>
                            <NumericInput
                              min={0}
                              value={newItemWeight}
                              onChange={(val) => {
                                setNewItemWeight(val);
                                setNewItemMechanicalWeight(suggestMechanicalWeight(val, kind));
                              }}
                              className="bg-black/50 border border-white/10 rounded-xl p-2 text-slate-200 font-mono focus:outline-none"
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <div className="flex items-center justify-between gap-2">
                              <label className="text-[11px] font-bold text-white/65">Porte (Carga)</label>
                              <span className="text-[9px] text-white/45 font-mono">
                                Sugerido: {MECHANICAL_WEIGHT_LABELS[suggestMechanicalWeight(newItemWeight, kind)]}
                              </span>
                            </div>
                            <select
                              value={newItemMechanicalWeight}
                              onChange={(e) => setNewItemMechanicalWeight(e.target.value as MechanicalWeight)}
                              className="bg-black/50 border border-white/10 rounded-xl p-2 text-slate-200 focus:outline-none cursor-pointer"
                            >
                              <option value="leve">Leve</option>
                              <option value="medio">Médio</option>
                              <option value="pesado">Pesado</option>
                            </select>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>

                {/* ========================================================= */}
                {/* ETAPA 3 · QUALIDADE & PA (CALCULADORA + TWEAKS +/-)       */}
                {/* ========================================================= */}
                <div className="shrink-0 flex flex-col gap-3 bg-gradient-to-b from-black/60 to-amber-950/15 border border-amber-500/35 rounded-2xl p-3.5 sm:p-4 relative overflow-hidden">
                  <div className="absolute -top-8 -right-8 w-36 h-36 bg-amber-500/10 rounded-full blur-[45px] pointer-events-none" />

                  {/* Cabeçalho da Etapa 3 / Calculadora */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-2 relative z-10">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/40 text-amber-300 font-mono font-bold text-[10px]">
                        03
                      </span>
                      <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                        Qualidade & PA:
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

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
                      <CosmicCheckbox
                        compact
                        theme="violet"
                        checked={ignoreMagicInPA}
                        onChange={setIgnoreMagicInPA}
                        label="Ignorar efeito mágico no PA"
                      />

                      <CosmicCheckbox
                        compact
                        theme="amber"
                        checked={allowDrawbacksInRandomizer}
                        onChange={setAllowDrawbacksInRandomizer}
                        label="Permitir reduções (-PA)"
                      />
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
                        {/* 2 Colunas: Balanço (Esq) | Estocada (Dir) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {/* Coluna Balanço */}
                          <div className="bg-amber-500/[0.04] p-2.5 rounded-xl border border-amber-500/20 flex flex-col gap-2">
                            <span className="text-[9px] font-black uppercase tracking-widest text-amber-300 border-b border-amber-500/15 pb-1">
                              Balanço
                            </span>
                            <div className="grid grid-cols-2 gap-2">
                              <div className="flex flex-col items-center gap-1 bg-black/40 p-1.5 rounded-lg border border-white/5">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button type="button" onClick={() => setWeaponSwingDmg(d => stepFormulaDie(d, -1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                                  <span className="font-mono font-bold text-amber-300 min-w-[2.2rem] text-center">{DICE_STEPS[parseDamageFormula(weaponSwingDmg).dieIndex]}</span>
                                  <button type="button" onClick={() => setWeaponSwingDmg(d => stepFormulaDie(d, 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                                </div>
                                <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Dano</span>
                              </div>
                              <div className="flex flex-col items-center gap-1 bg-black/40 p-1.5 rounded-lg border border-white/5">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button type="button" onClick={() => setWeaponSwingDmg(d => stepFormulaFlat(d, -1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                                  <span className="font-mono font-bold text-amber-300 min-w-[2rem] text-center">{parseDamageFormula(weaponSwingDmg).flatBonus >= 0 ? `+${parseDamageFormula(weaponSwingDmg).flatBonus}` : parseDamageFormula(weaponSwingDmg).flatBonus}</span>
                                  <button type="button" onClick={() => setWeaponSwingDmg(d => stepFormulaFlat(d, 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                                </div>
                                <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Fixo</span>
                              </div>
                              <div className="flex flex-col items-center gap-1 bg-black/40 p-1.5 rounded-lg border border-white/5">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button type="button" onClick={() => setWeaponSwingAP(v => Math.max(1, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                                  <span className="font-mono font-bold text-cyan-300 min-w-[2rem] text-center">{weaponSwingAP}</span>
                                  <button type="button" onClick={() => setWeaponSwingAP(v => Math.min(12, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                                </div>
                                <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">AP</span>
                              </div>
                              <div className="flex flex-col items-center gap-1 bg-black/40 p-1.5 rounded-lg border border-white/5">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button type="button" onClick={() => setWeaponSwingPre(v => Math.max(-3, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                                  <span className="font-mono font-bold text-emerald-300 min-w-[2rem] text-center">{weaponSwingPre >= 0 ? `+${weaponSwingPre}` : weaponSwingPre}</span>
                                  <button type="button" onClick={() => setWeaponSwingPre(v => Math.min(6, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                                </div>
                                <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Precisão</span>
                              </div>
                            </div>
                          </div>

                          {/* Coluna Estocada */}
                          <div className="bg-cyan-500/[0.04] p-2.5 rounded-xl border border-cyan-500/20 flex flex-col gap-2">
                            <span className="text-[9px] font-black uppercase tracking-widest text-cyan-300 border-b border-cyan-500/15 pb-1">
                              Estocada
                            </span>
                            <div className="grid grid-cols-2 gap-2">
                              <div className="flex flex-col items-center gap-1 bg-black/40 p-1.5 rounded-lg border border-white/5">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button type="button" onClick={() => setWeaponThrustDmg(d => stepFormulaDie(d, -1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                                  <span className="font-mono font-bold text-amber-300 min-w-[2.2rem] text-center">{DICE_STEPS[parseDamageFormula(weaponThrustDmg).dieIndex]}</span>
                                  <button type="button" onClick={() => setWeaponThrustDmg(d => stepFormulaDie(d, 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                                </div>
                                <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Dano</span>
                              </div>
                              <div className="flex flex-col items-center gap-1 bg-black/40 p-1.5 rounded-lg border border-white/5">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button type="button" onClick={() => setWeaponThrustDmg(d => stepFormulaFlat(d, -1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                                  <span className="font-mono font-bold text-amber-300 min-w-[2rem] text-center">{parseDamageFormula(weaponThrustDmg).flatBonus >= 0 ? `+${parseDamageFormula(weaponThrustDmg).flatBonus}` : parseDamageFormula(weaponThrustDmg).flatBonus}</span>
                                  <button type="button" onClick={() => setWeaponThrustDmg(d => stepFormulaFlat(d, 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                                </div>
                                <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Fixo</span>
                              </div>
                              <div className="flex flex-col items-center gap-1 bg-black/40 p-1.5 rounded-lg border border-white/5">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button type="button" onClick={() => setWeaponThrustAP(v => Math.max(1, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                                  <span className="font-mono font-bold text-cyan-300 min-w-[2rem] text-center">{weaponThrustAP}</span>
                                  <button type="button" onClick={() => setWeaponThrustAP(v => Math.min(12, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                                </div>
                                <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">AP</span>
                              </div>
                              <div className="flex flex-col items-center gap-1 bg-black/40 p-1.5 rounded-lg border border-white/5">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button type="button" onClick={() => setWeaponThrustPre(v => Math.max(-3, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                                  <span className="font-mono font-bold text-emerald-300 min-w-[2rem] text-center">{weaponThrustPre >= 0 ? `+${weaponThrustPre}` : weaponThrustPre}</span>
                                  <button type="button" onClick={() => setWeaponThrustPre(v => Math.min(6, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                                </div>
                                <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Precisão</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Tweaks Gerais da Arma */}
                        <div className="grid grid-cols-3 gap-2 bg-white/[0.02] p-2 rounded-xl border border-white/5">
                          <div className="flex flex-col items-center gap-1 bg-black/40 p-1.5 rounded-lg border border-white/5">
                            <div className="flex items-center justify-center gap-1.5">
                              <button type="button" onClick={() => setWeaponReach(r => stepReachString(r, -1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                              <span className="font-mono font-bold text-amber-300 min-w-[1.8rem] text-center">{weaponReach}</span>
                              <button type="button" onClick={() => setWeaponReach(r => stepReachString(r, 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                            </div>
                            <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Alcance</span>
                          </div>
                          <div className="flex flex-col items-center gap-1 bg-black/40 p-1.5 rounded-lg border border-white/5">
                            <div className="flex items-center justify-center gap-1.5">
                              <button type="button" onClick={() => setWeaponResistance(v => Math.max(1, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                              <span className="font-mono font-bold text-emerald-300 min-w-[1.8rem] text-center">{weaponResistance}</span>
                              <button type="button" onClick={() => setWeaponResistance(v => v + 1)} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                            </div>
                            <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Resistência</span>
                          </div>
                          <div className="flex flex-col items-center gap-1 bg-black/40 p-1.5 rounded-lg border border-white/5">
                            <div className="flex items-center justify-center gap-1.5">
                              <button type="button" onClick={() => setWeaponDurability(v => Math.max(2, v - 2))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-2</button>
                              <span className="font-mono font-bold text-cyan-300 min-w-[1.8rem] text-center">{weaponDurability}</span>
                              <button type="button" onClick={() => setWeaponDurability(v => v + 2)} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+2</button>
                            </div>
                            <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Durabilidade</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {paCalcState.kind === 'armor' && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[10px]">
                        <div className="flex flex-col items-center gap-1 bg-black/40 p-2 rounded-xl border border-white/5">
                          <div className="flex items-center justify-center gap-1.5">
                            <button type="button" onClick={() => setArmorSlashing(v => Math.min(5, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                            <span className="font-mono font-bold text-cyan-300 min-w-[2rem] text-center">/{armorSlashing}</span>
                            <button type="button" onClick={() => setArmorSlashing(v => Math.max(2, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                          </div>
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Corte</span>
                        </div>
                        <div className="flex flex-col items-center gap-1 bg-black/40 p-2 rounded-xl border border-white/5">
                          <div className="flex items-center justify-center gap-1.5">
                            <button type="button" onClick={() => setArmorBludgeoning(v => Math.min(5, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                            <span className="font-mono font-bold text-cyan-300 min-w-[2rem] text-center">/{armorBludgeoning}</span>
                            <button type="button" onClick={() => setArmorBludgeoning(v => Math.max(2, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                          </div>
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Esmagamento</span>
                        </div>
                        <div className="flex flex-col items-center gap-1 bg-black/40 p-2 rounded-xl border border-white/5">
                          <div className="flex items-center justify-center gap-1.5">
                            <button type="button" onClick={() => setArmorPiercing(v => Math.min(5, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                            <span className="font-mono font-bold text-cyan-300 min-w-[2rem] text-center">/{armorPiercing}</span>
                            <button type="button" onClick={() => setArmorPiercing(v => Math.max(2, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                          </div>
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Perfuração</span>
                        </div>
                        <div className="flex flex-col items-center gap-1 bg-black/40 p-2 rounded-xl border border-white/5">
                          <div className="flex items-center justify-center gap-1.5">
                            <button type="button" onClick={() => setArmorCoverage(v => Math.max(0, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                            <span className="font-mono font-bold text-amber-300 min-w-[2rem] text-center">{armorCoverage}</span>
                            <button type="button" onClick={() => setArmorCoverage(v => Math.min(5, v + 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                          </div>
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Cobertura</span>
                        </div>
                        <div className="flex flex-col items-center gap-1 bg-black/40 p-2 rounded-xl border border-white/5">
                          <div className="flex items-center justify-center gap-1.5">
                            <button type="button" onClick={() => setArmorResistance(v => Math.max(1, v - 1))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                            <span className="font-mono font-bold text-emerald-300 min-w-[2rem] text-center">{armorResistance}</span>
                            <button type="button" onClick={() => setArmorResistance(v => v + 1)} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                          </div>
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Resistência</span>
                        </div>
                        <div className="flex flex-col items-center gap-1 bg-black/40 p-2 rounded-xl border border-white/5">
                          <div className="flex items-center justify-center gap-1.5">
                            <button type="button" onClick={() => setArmorDurability(v => Math.max(2, v - 2))} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-2</button>
                            <span className="font-mono font-bold text-slate-200 min-w-[2rem] text-center">{armorDurability}</span>
                            <button type="button" onClick={() => setArmorDurability(v => v + 2)} className="w-5 h-5 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+2</button>
                          </div>
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Durabilidade</span>
                        </div>
                      </div>
                    )}

                    {(paCalcState.kind === 'accessory' || paCalcState.kind === 'general' || paCalcState.kind === 'projectile') && (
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
                        <div className="flex flex-col items-center gap-1 bg-black/40 p-2 rounded-xl border border-white/5">
                          <div className="flex items-center justify-center gap-2">
                            <button type="button" onClick={() => setAccessoryManualPa(v => Math.max(-10, v - 1))} className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">-</button>
                            <span className="font-mono font-bold text-amber-300 w-10 text-center">{accessoryManualPa > 0 ? `+${accessoryManualPa}` : accessoryManualPa}</span>
                            <button type="button" onClick={() => setAccessoryManualPa(v => Math.min(50, v + 1))} className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 font-bold cursor-pointer">+</button>
                          </div>
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Ajuste Manual de PA do Item</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <p className="text-[10px] text-white/55 italic px-1 leading-relaxed relative z-10">
                    <strong>{ITEM_RARITIES[newItemStars].name}</strong>: "{ITEM_RARITIES[newItemStars].description}"
                  </p>
                </div>

                {/* ========================================================= */}
                {/* ETAPA 4 · MAGIA & DESCRIÇÃO                               */}
                {/* ========================================================= */}
                <div className="shrink-0 flex flex-col gap-3 bg-white/[0.02] border border-white/10 rounded-2xl p-3.5 sm:p-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-violet-500/20 border border-violet-500/40 text-violet-300 font-mono font-bold text-[10px]">
                        04
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-violet-200">
                        Magia & Descrição
                      </span>
                    </div>
                    <span className="text-[10px] text-white/40 font-mono">
                      Extras, Encantamentos & Notas
                    </span>
                  </div>

                  {(paCalcState.kind === 'weapon' || paCalcState.kind === 'armor' || paCalcState.kind === 'projectile') && (
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-white/60">Propriedades Mecânicas / Extras (Opcional)</label>
                      <input
                        type="text"
                        value={newItemExtras}
                        onChange={(e) => setNewItemExtras(e.target.value)}
                        placeholder="Ex: Bloqueio 2 AP, +1 Precisão condicional, perfura cobertura..."
                        className="bg-black/50 border border-white/10 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                      />
                    </div>
                  )}

                  <div className="flex flex-col gap-1.5 bg-violet-500/[0.06] border border-violet-500/25 rounded-xl p-3">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
                      <Sparkles size={13} className="text-violet-400" />
                      <span>Efeito Mágico / Encantamento (Opcional)</span>
                    </label>
                    <AutoGrowTextarea
                      minRows={2}
                      value={newItemMagicalEffect}
                      onChange={(e) => setNewItemMagicalEffect(e.target.value)}
                      placeholder="Ex: Runas de fogo (+1d4 ígneo 1x/cena), absorve 1 magia por descanso, brilha perto de mortos-vivos..."
                      className="bg-black/60 border border-violet-500/25 rounded-xl p-2.5 text-slate-100 placeholder:text-white/30 focus:outline-none focus:border-violet-400"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-white/60">Descrição / Histórico</label>
                    <AutoGrowTextarea
                      minRows={2}
                      value={newItemDesc}
                      onChange={(e) => setNewItemDesc(e.target.value)}
                      placeholder="História, aparência ou anotações do item..."
                      className="bg-black/50 border border-white/10 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                    />
                  </div>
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
                      ? 'Salvar no Armazém'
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
            className="bg-[#0b0816] border border-amber-500/40 rounded-3xl max-w-2xl w-full h-[92vh] max-h-[840px] min-h-[460px] shadow-2xl flex flex-col overflow-hidden text-xs animate-in fade-in zoom-in-95 duration-200 ease-out"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 shrink-0 bg-white/[0.02]">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <Edit3 size={16} />
                <span className="uppercase tracking-wider">Editar Equipamento / Item</span>
              </div>
              <button onClick={() => setEditingItem(null)} className="text-white/40 hover:text-white p-1 rounded-lg cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEditedItem} className="flex-1 min-h-0 flex flex-col overflow-hidden text-xs">
              <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 flex flex-col gap-4 custom-scrollbar">
                {/* ========================================================= */}
                {/* ETAPA 1 · BASE (NOME, CATEGORIA, IMAGEM, DESTINO & SLOTS) */}
                {/* ========================================================= */}
                <div className="shrink-0 flex flex-col gap-3.5 bg-white/[0.02] border border-white/10 rounded-2xl p-3.5 sm:p-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/40 text-amber-300 font-mono font-bold text-[10px]">
                        01
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-200">
                        Base do Item
                      </span>
                    </div>
                    <span className="text-[10px] text-white/40 font-mono">
                      Categoria, Nome & Destino
                    </span>
                  </div>

                  {/* Nome + Categoria */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2 flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-white/65">Nome do Item *</label>
                      <input
                        type="text"
                        required
                        value={editingItem.name}
                        onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                        className="bg-black/50 border border-white/10 rounded-xl p-2.5 text-slate-200 focus:outline-none focus:border-amber-500/50"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-white/65">Categoria</label>
                      <select
                        value={editingItem.category}
                        onChange={(e) => setEditingItem(convertEditingItemCategory(editingItem, e.target.value as AnyItem['category']))}
                        className="bg-black/50 border border-white/10 rounded-xl p-2.5 text-slate-200 focus:outline-none cursor-pointer"
                      >
                        <option value="weapon">Arma</option>
                        <option value="armor">Armadura / Escudo</option>
                        <option value="projectile">Projétil</option>
                        <option value="accessory">Acessório</option>
                        <option value="general">Geral / Misc</option>
                      </select>
                    </div>
                  </div>

                  {/* Imagem Opcional */}
                  <div className="flex items-center justify-between gap-3 bg-black/35 border border-white/10 rounded-xl p-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      {editingItem.imageUrl && sanitizeAvatarUrl(editingItem.imageUrl) ? (
                        <div className="w-10 h-10 rounded-lg overflow-hidden border border-amber-500/40 bg-black/60 shrink-0">
                          {isWebmMedia(editingItem.imageUrl) ? (
                            <video
                              src={sanitizeAvatarUrl(editingItem.imageUrl)!}
                              autoPlay
                              loop
                              muted
                              playsInline
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <img
                              src={sanitizeAvatarUrl(editingItem.imageUrl)!}
                              alt={cleanItemTitle(editingItem.name)}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-lg border border-white/10 bg-white/[0.03] flex items-center justify-center text-white/40 shrink-0">
                          <ImageIcon size={16} />
                        </div>
                      )}
                      <div className="flex flex-col min-w-0">
                        <span className="text-[11px] font-bold text-white/80">Imagem do Item (Opcional)</span>
                        <span className="text-[10px] text-white/45 truncate">
                          {editingItem.imageUrl ? 'Imagem ativa — clique para trocar ou remover.' : 'Nenhuma imagem definida. Adicione por link ou upload.'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {editingItem.imageUrl && (
                        <button
                          type="button"
                          onClick={() => setEditingItem({ ...editingItem, imageUrl: undefined })}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-300 text-[10px] font-bold transition-colors cursor-pointer"
                          title="Remover imagem"
                        >
                          Remover
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openItemImageModal('edit', editingItem.imageUrl)}
                        className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-[10px] font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <ImageIcon size={12} />
                        <span>{editingItem.imageUrl ? 'Alterar' : 'Configurar Imagem'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Destino (Mochila / Equipado / Armazenado - estritamente excludentes) & Slots por Categoria */}
                  <div className="flex flex-col gap-2.5 bg-black/35 border border-white/10 rounded-xl p-3">
                    <label className="text-[10px] font-bold text-white/70 uppercase tracking-wider">
                      Localização / Destino do Item
                    </label>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingItem({
                          ...editingItem,
                          stored: false,
                          equipped: false,
                          storageLocation: undefined,
                        })}
                        className={`py-2 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          !editingItem.stored && !editingItem.equipped
                            ? 'bg-sky-500/20 border-sky-400 text-sky-200 shadow-sm'
                            : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white'
                        }`}
                      >
                        <Backpack size={13} />
                        <span>Mochila</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditingItem({
                          ...editingItem,
                          stored: false,
                          equipped: true,
                          storageLocation: undefined,
                        })}
                        className={`py-2 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          !editingItem.stored && editingItem.equipped
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 shadow-sm'
                            : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white'
                        }`}
                      >
                        <Check size={13} />
                        <span>Equipado</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditingItem({
                          ...editingItem,
                          stored: true,
                          equipped: false,
                          storageLocation: editingItem.storageLocation || 'Carroça',
                        })}
                        className={`py-2 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          editingItem.stored
                            ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-sm'
                            : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white'
                        }`}
                      >
                        <Archive size={13} />
                        <span>Armazém</span>
                      </button>
                    </div>

                    {editingItem.stored ? (
                      <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                          <MapPin size={11} />
                          <span>Onde está armazenado? (Isento da carga pessoal)</span>
                        </label>
                        <input
                          type="text"
                          value={editingItem.storageLocation || ''}
                          onChange={(e) => setEditingItem({ ...editingItem, storageLocation: e.target.value })}
                          placeholder="Ex: Carroça, Estalagem, Cofre..."
                          className="bg-black/60 border border-amber-500/30 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                        />
                        <div className="flex flex-wrap gap-1.5">
                          {savedStorageLocations.map(loc => (
                            <button
                              key={loc}
                              type="button"
                              onClick={() => setEditingItem({ ...editingItem, storageLocation: loc })}
                              className={`px-2 py-0.5 rounded-lg text-[10px] border transition-colors cursor-pointer ${
                                (editingItem.storageLocation || '').toLowerCase() === loc.toLowerCase()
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
                      <div className="flex flex-col gap-1.5 pt-2 border-t border-white/10">
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-[10px] font-bold text-white/55 uppercase">
                            Local de Uso / Slots (Multi-Slot)
                          </label>
                          <button
                            type="button"
                            onClick={() => setShowAllEditSlots(v => !v)}
                            className="text-[10px] text-amber-300 hover:underline cursor-pointer"
                          >
                            {showAllEditSlots ? 'Mostrar padrão da categoria' : 'Mostrar todos os slots'}
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {(() => {
                            const activeSlots = getItemSlots(editingItem);
                            const allowedSlots = getSuggestedSlotsForCategory(editingItem.category);
                            const visibleSlots = getSelectableSlotsList(allowedSlots, activeSlots, showAllEditSlots);

                            return visibleSlots.map(s => {
                              const isEtc = s.id === 'etc_1';
                              const isActive = isEtc
                                ? activeSlots.some(id => id.startsWith('etc_'))
                                : activeSlots.includes(s.id);
                              return (
                                <button
                                  key={s.id}
                                  type="button"
                                  onClick={() => {
                                    const nextSlots = isActive
                                      ? (() => {
                                          const filtered = isEtc
                                            ? activeSlots.filter(id => !id.startsWith('etc_'))
                                            : activeSlots.filter(id => id !== s.id);
                                          return filtered.length > 0 ? filtered : activeSlots;
                                        })()
                                      : [...activeSlots, s.id];
                                    setEditingItem({
                                      ...editingItem,
                                      slot: nextSlots[0],
                                      slots: nextSlots
                                    });
                                  }}
                                  className={`px-2 py-1 rounded-lg border text-[10px] font-semibold transition-all cursor-pointer ${
                                    isActive
                                      ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                                      : 'bg-black/40 border-white/10 text-white/55 hover:text-white hover:border-white/25'
                                  }`}
                                >
                                  {s.label}
                                </button>
                              );
                            });
                          })()}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* ========================================================= */}
                {/* ETAPA 2 · STATS & CARGA (ATRIBUTOS DA CATEGORIA + PESO)   */}
                {/* ========================================================= */}
                <div className="shrink-0 flex flex-col gap-3.5 bg-white/[0.02] border border-white/10 rounded-2xl p-3.5 sm:p-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 font-mono font-bold text-[10px]">
                        02
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-200">
                        Stats & Carga
                      </span>
                    </div>
                    <span className="text-[10px] text-white/40 font-mono">
                      Atributos mecânicos, Peso & Porte
                    </span>
                  </div>

                  {editingItem.category === 'weapon' && (
                    <div className="flex flex-col gap-2.5 p-3 rounded-xl bg-amber-500/[0.04] border border-amber-500/20">
                      <span className="font-bold text-amber-300 text-[11px] uppercase tracking-wider">Ataques e Atributos da Arma</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex flex-col gap-2 bg-black/40 p-2.5 rounded-xl border border-white/5">
                          <span className="text-[10px] font-bold text-amber-300 uppercase border-b border-white/10 pb-1">Estocada</span>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="flex flex-col items-center gap-1">
                              <input
                                type="text"
                                value={editingItem.thrust.damage}
                                onChange={(e) => setEditingItem({
                                  ...editingItem,
                                  thrust: { ...editingItem.thrust, damage: e.target.value }
                                })}
                                className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-amber-300 font-mono text-xs focus:outline-none"
                              />
                              <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Dano</span>
                            </div>
                            <div className="flex flex-col items-center gap-1">
                              <select
                                value={editingItem.thrust.type}
                                onChange={(e) => setEditingItem({
                                  ...editingItem,
                                  thrust: { ...editingItem.thrust, type: e.target.value }
                                })}
                                className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-white text-xs cursor-pointer focus:outline-none"
                              >
                                <option value="per">Perfurante</option>
                                <option value="cor">Cortante</option>
                                <option value="esm">Esmagamento</option>
                              </select>
                              <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Tipo</span>
                            </div>
                            <div className="flex flex-col items-center gap-1">
                              <NumericInput
                                min={1}
                                value={editingItem.thrust.ap}
                                onChange={(val) => setEditingItem({
                                  ...editingItem,
                                  thrust: { ...editingItem.thrust, ap: val }
                                })}
                                className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-cyan-300 font-mono text-xs focus:outline-none"
                              />
                              <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">AP</span>
                            </div>
                            <div className="flex flex-col items-center gap-1">
                              <NumericInput
                                allowNegative
                                value={editingItem.thrust.precision}
                                onChange={(val) => setEditingItem({
                                  ...editingItem,
                                  thrust: { ...editingItem.thrust, precision: val }
                                })}
                                className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-emerald-300 font-mono text-xs focus:outline-none"
                              />
                              <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Precisão</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2 bg-black/40 p-2.5 rounded-xl border border-white/5">
                          <span className="text-[10px] font-bold text-amber-300 uppercase border-b border-white/10 pb-1">Balanço</span>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="flex flex-col items-center gap-1">
                              <input
                                type="text"
                                value={editingItem.swing.damage}
                                onChange={(e) => setEditingItem({
                                  ...editingItem,
                                  swing: { ...editingItem.swing, damage: e.target.value }
                                })}
                                className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-amber-300 font-mono text-xs focus:outline-none"
                              />
                              <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Dano</span>
                            </div>
                            <div className="flex flex-col items-center gap-1">
                              <select
                                value={editingItem.swing.type}
                                onChange={(e) => setEditingItem({
                                  ...editingItem,
                                  swing: { ...editingItem.swing, type: e.target.value }
                                })}
                                className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-white text-xs cursor-pointer focus:outline-none"
                              >
                                <option value="cor">Cortante</option>
                                <option value="esm">Esmagamento</option>
                                <option value="per">Perfurante</option>
                              </select>
                              <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Tipo</span>
                            </div>
                            <div className="flex flex-col items-center gap-1">
                              <NumericInput
                                min={1}
                                value={editingItem.swing.ap}
                                onChange={(val) => setEditingItem({
                                  ...editingItem,
                                  swing: { ...editingItem.swing, ap: val }
                                })}
                                className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-cyan-300 font-mono text-xs focus:outline-none"
                              />
                              <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">AP</span>
                            </div>
                            <div className="flex flex-col items-center gap-1">
                              <NumericInput
                                allowNegative
                                value={editingItem.swing.precision}
                                onChange={(val) => setEditingItem({
                                  ...editingItem,
                                  swing: { ...editingItem.swing, precision: val }
                                })}
                                className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-emerald-300 font-mono text-xs focus:outline-none"
                              />
                              <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Precisão</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1.5 border-t border-white/10">
                        <div className="flex flex-col items-center gap-1">
                          <input
                            type="text"
                            value={editingItem.reach ?? ''}
                            onChange={(e) => setEditingItem({ ...editingItem, reach: e.target.value })}
                            placeholder="Ex: 2, 25m..."
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-white font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Alcance</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <NumericInput
                            min={0}
                            value={editingItem.resistance ?? 10}
                            onChange={(val) => setEditingItem({ ...editingItem, resistance: val })}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-emerald-300 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Resistência</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <NumericInput
                            min={0}
                            max={editingItem.durabilityMax ?? 10}
                            value={editingItem.durabilityCurrent ?? (editingItem.durabilityMax ?? 10)}
                            onChange={(val) => setEditingItem({ ...editingItem, durabilityCurrent: val })}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-cyan-300 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Durab. Atual</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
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
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-slate-200 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Durab. Máx.</span>
                        </div>
                      </div>

                      <div className="pt-1.5 border-t border-white/5 flex flex-col gap-1">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-white/55 uppercase font-semibold">Ajuste Rápido de Durabilidade</span>
                          <span className="font-mono font-bold text-cyan-300">
                            {editingItem.durabilityCurrent ?? (editingItem.durabilityMax ?? 10)} / {editingItem.durabilityMax ?? 10}
                          </span>
                        </div>
                        <CosmicSlider
                          theme="durability"
                          min={0}
                          max={Math.max(1, editingItem.durabilityMax ?? 10)}
                          value={editingItem.durabilityCurrent ?? (editingItem.durabilityMax ?? 10)}
                          onChange={(val) => setEditingItem({ ...editingItem, durabilityCurrent: val })}
                          ariaLabel="Durabilidade da Arma"
                        />
                      </div>
                    </div>
                  )}

                  {editingItem.category === 'armor' && (
                    <div className="flex flex-col gap-2.5 p-3 rounded-xl bg-cyan-500/[0.04] border border-cyan-500/20">
                      <span className="font-bold text-cyan-300 text-[11px] uppercase tracking-wider">Proteção da Armadura</span>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="flex flex-col items-center gap-1">
                          <input
                            type="text"
                            value={editingItem.slashing ?? ''}
                            onChange={(e) => setEditingItem({ ...editingItem, slashing: e.target.value })}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-cyan-300 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Corte (/N)</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <input
                            type="text"
                            value={editingItem.bludgeoning ?? ''}
                            onChange={(e) => setEditingItem({ ...editingItem, bludgeoning: e.target.value })}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-cyan-300 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Esmag. (/N)</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <input
                            type="text"
                            value={editingItem.piercing ?? ''}
                            onChange={(e) => setEditingItem({ ...editingItem, piercing: e.target.value })}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-cyan-300 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Perf. (/N)</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1.5 border-t border-white/10">
                        <div className="flex flex-col items-center gap-1">
                          <input
                            type="text"
                            value={editingItem.coverage ?? ''}
                            onChange={(e) => setEditingItem({ ...editingItem, coverage: e.target.value })}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-amber-300 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Cobertura</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <input
                            type="text"
                            value={editingItem.resistance ?? ''}
                            onChange={(e) => setEditingItem({ ...editingItem, resistance: e.target.value })}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-emerald-300 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Resistência</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <NumericInput
                            min={0}
                            max={editingItem.durabilityMax}
                            value={editingItem.durabilityCurrent}
                            onChange={(val) => setEditingItem({ ...editingItem, durabilityCurrent: val })}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-cyan-300 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Durab. Atual</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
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
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-slate-200 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Durab. Máx.</span>
                        </div>
                      </div>

                      <div className="pt-1.5 border-t border-white/5 flex flex-col gap-1">
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-white/55 uppercase font-semibold">Ajuste Rápido de Durabilidade</span>
                          <span className="font-mono font-bold text-cyan-300">
                            {editingItem.durabilityCurrent} / {editingItem.durabilityMax}
                          </span>
                        </div>
                        <CosmicSlider
                          theme="durability"
                          min={0}
                          max={Math.max(1, editingItem.durabilityMax)}
                          value={editingItem.durabilityCurrent}
                          onChange={(val) => setEditingItem({ ...editingItem, durabilityCurrent: val })}
                          ariaLabel="Durabilidade da Armadura"
                        />
                      </div>
                    </div>
                  )}

                  {editingItem.category === 'projectile' && (
                    <div className="flex flex-col gap-2.5 p-3 rounded-xl bg-emerald-500/[0.04] border border-emerald-500/20">
                      <span className="font-bold text-emerald-300 text-[11px] uppercase tracking-wider">Atributos de Munição / Projétil</span>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        <div className="flex flex-col items-center gap-1">
                          <input
                            type="text"
                            value={editingItem.damage}
                            onChange={(e) => setEditingItem({ ...editingItem, damage: e.target.value })}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-amber-300 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Dano</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <select
                            value={editingItem.type}
                            onChange={(e) => setEditingItem({ ...editingItem, type: e.target.value })}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-white text-xs cursor-pointer focus:outline-none"
                          >
                            <option value="per">Perfurante</option>
                            <option value="cor">Cortante</option>
                            <option value="esm">Esmagamento</option>
                          </select>
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Tipo</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <NumericInput
                            min={0}
                            value={editingItem.ap}
                            onChange={(val) => setEditingItem({ ...editingItem, ap: val })}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-cyan-300 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">AP</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <NumericInput
                            allowNegative
                            value={editingItem.precision}
                            onChange={(val) => setEditingItem({ ...editingItem, precision: val })}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-emerald-300 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Precisão</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <NumericInput
                            min={1}
                            value={editingItem.quantity}
                            onChange={(val) => setEditingItem({ ...editingItem, quantity: Math.max(1, val) })}
                            className="w-full bg-black/60 border border-white/10 rounded-lg p-1.5 text-center text-sky-300 font-mono text-xs focus:outline-none"
                          />
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Qtd.</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {editingItem.category === 'general' && (
                    <div className="flex flex-col gap-2.5 p-3 rounded-xl bg-sky-500/[0.04] border border-sky-500/20">
                      <span className="font-bold text-sky-300 text-[11px] uppercase tracking-wider">Propriedades de Item Geral / Miscelânea</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-white/60">Classificação (Misc / Suprimentos)</label>
                          <select
                            value={editingItem.itemType || 'misc'}
                            onChange={(e) => setEditingItem({ ...editingItem, itemType: e.target.value as GeneralItem['itemType'] })}
                            className="bg-black/60 border border-white/10 rounded-xl p-2 text-slate-200 focus:outline-none cursor-pointer"
                          >
                            <option value="misc">Miscelânea</option>
                            <option value="tool">Ferramenta / Kit</option>
                            <option value="supply">Suprimento</option>
                            <option value="consumable">Consumível / Poção</option>
                            <option value="valuable">Valioso / Tesouro</option>
                          </select>
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-white/60">Quantidade</label>
                          <NumericInput
                            min={1}
                            value={editingItem.quantity}
                            onChange={(val) => setEditingItem({ ...editingItem, quantity: Math.max(1, val) })}
                            className="bg-black/60 border border-white/10 rounded-xl p-2 text-slate-200 font-mono focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {editingItem.category === 'accessory' && (
                    <div className="flex flex-col gap-2.5 p-3 rounded-xl bg-sky-500/[0.04] border border-sky-500/20">
                      <span className="font-bold text-violet-300 text-[11px] uppercase tracking-wider">Dados do Acessório</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] text-white/60">Subtítulo / Tipo</label>
                          <input
                            type="text"
                            value={editingItem.typeAndDesc ?? ''}
                            onChange={(e) => setEditingItem({ ...editingItem, typeAndDesc: e.target.value })}
                            placeholder="Ex: Anel, Amuleto, Relíquia..."
                            className="bg-black/60 border border-white/10 rounded-xl p-2 text-white text-xs focus:outline-none"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] text-white/60">Efeito Estrutural / Utilidade</label>
                          <input
                            type="text"
                            value={editingItem.effect ?? ''}
                            onChange={(e) => setEditingItem({ ...editingItem, effect: e.target.value })}
                            placeholder="Ex: +1 Precisão condicional..."
                            className="bg-black/60 border border-white/10 rounded-xl p-2 text-white text-xs focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Peso & Porte ao final da Etapa 2 */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2.5 border-t border-white/10">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-[11px] font-bold text-white/65">Peso (gramas)</label>
                        <div className="flex gap-1">
                          {[250, 500, 1500, 3000].map(w => (
                            <button
                              key={w}
                              type="button"
                              onClick={() => setEditingItem({
                                ...editingItem,
                                weight: w,
                                mechanicalWeight: suggestMechanicalWeight(w, editingItem.category)
                              })}
                              className="text-[9px] font-mono text-white/45 hover:text-amber-300 bg-white/5 px-1.5 py-0.5 rounded cursor-pointer"
                            >
                              {w >= 1000 ? `${w / 1000}kg` : `${w}g`}
                            </button>
                          ))}
                        </div>
                      </div>
                      <NumericInput
                        min={0}
                        value={editingItem.weight || 0}
                        onChange={(val) => setEditingItem({
                          ...editingItem,
                          weight: val,
                          mechanicalWeight: suggestMechanicalWeight(val, editingItem.category)
                        })}
                        className="bg-black/50 border border-white/10 rounded-xl p-2 text-slate-200 font-mono focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-[11px] font-bold text-white/65">Porte (Carga)</label>
                        <span className="text-[9px] text-white/45 font-mono">
                          Sugerido: {MECHANICAL_WEIGHT_LABELS[suggestMechanicalWeight(editingItem.weight || 0, editingItem.category)]}
                        </span>
                      </div>
                      <select
                        value={inferMechanicalWeight(editingItem)}
                        onChange={(e) => setEditingItem({ ...editingItem, mechanicalWeight: e.target.value as MechanicalWeight })}
                        className="bg-black/50 border border-white/10 rounded-xl p-2 text-slate-200 focus:outline-none cursor-pointer"
                      >
                        <option value="leve">Leve</option>
                        <option value="medio">Médio</option>
                        <option value="pesado">Pesado</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* ========================================================= */}
                {/* ETAPA 3 · QUALIDADE (ESTRELAS 1★ a 9★)                    */}
                {/* ========================================================= */}
                {(() => {
                  const editingRarity = getItemRarity(editingItem);
                  const budgetInfo = getItemCraftingBudget(editingRarity.stars);
                  return (
                    <div className="shrink-0 flex flex-col gap-2.5 bg-gradient-to-b from-black/60 to-amber-950/15 border border-amber-500/35 rounded-2xl p-3.5 sm:p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/40 text-amber-300 font-mono font-bold text-[10px]">
                            03
                          </span>
                          <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                            Qualidade (Estrelas)
                          </span>
                          <span
                            className="text-[10px] font-bold uppercase tracking-wider"
                            style={{ color: editingRarity.color }}
                          >
                            {editingRarity.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold text-amber-200/80">
                            Orçamento Base: {budgetInfo.pa > 0 ? `+${budgetInfo.pa}` : budgetInfo.pa} PA
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowPaQuickTable(true)}
                            className="px-2 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-[10px] font-mono font-bold flex items-center gap-1 cursor-pointer transition-colors"
                            title="Consultar Tabela de PA da Forja"
                          >
                            <Hammer size={11} />
                            <span>Tabela PA</span>
                          </button>
                        </div>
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

                {/* ========================================================= */}
                {/* ETAPA 4 · MAGIA & DESCRIÇÃO                               */}
                {/* ========================================================= */}
                <div className="shrink-0 flex flex-col gap-3 bg-white/[0.02] border border-white/10 rounded-2xl p-3.5 sm:p-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-violet-500/20 border border-violet-500/40 text-violet-300 font-mono font-bold text-[10px]">
                        04
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-violet-200">
                        Magia & Descrição
                      </span>
                    </div>
                    <span className="text-[10px] text-white/40 font-mono">
                      Extras, Encantamentos & Notas
                    </span>
                  </div>

                  {editingItem.category !== 'accessory' && (
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-white/60">Propriedades Mecânicas / Extras (Opcional)</label>
                      <input
                        type="text"
                        value={(editingItem as any).extras ?? ''}
                        onChange={(e) => setEditingItem({ ...editingItem, extras: e.target.value } as any)}
                        placeholder="Ex: Bloqueio 2 AP, +1 Precisão condicional..."
                        className="bg-black/50 border border-white/10 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                      />
                    </div>
                  )}

                  <div className="flex flex-col gap-1.5 bg-violet-500/[0.06] border border-violet-500/25 rounded-xl p-3">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
                      <Sparkles size={13} className="text-violet-400" />
                      <span>Efeito Mágico / Encantamento</span>
                    </label>
                    <AutoGrowTextarea
                      minRows={2}
                      value={editingItem.magicalEffect ?? ''}
                      onChange={(e) => setEditingItem({ ...editingItem, magicalEffect: e.target.value })}
                      placeholder="Ex: Runas elementais, cargas arcanas, encantamentos..."
                      className="bg-black/60 border border-violet-500/25 rounded-xl p-2.5 text-slate-100 placeholder:text-white/30 focus:outline-none focus:border-violet-400"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-white/60">Descrição / Notas</label>
                    <AutoGrowTextarea
                      minRows={2}
                      value={editingItem.description ?? ''}
                      onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                      placeholder="História, aparência ou anotações livres..."
                      className="bg-black/50 border border-white/10 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                    />
                  </div>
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
                <h4 className="text-sm font-bold text-white truncate">{cleanItemTitle(storageDialogItem.name)}</h4>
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
                          <div className="w-6 h-6 rounded-md overflow-hidden flex items-center justify-center bg-black/50 shrink-0">
                            <ItemVisual item={item} size={16} fillContainer />
                          </div>
                          <span className="text-xs text-white truncate font-medium">{cleanItemTitle(item.name)}</span>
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
                          className={`w-11 h-11 rounded-xl flex items-center justify-center bg-black/60 border ${rarity.border} shrink-0 overflow-hidden cursor-pointer`}
                          onClick={() => setSelectedItem(item)}
                          title="Clique para inspecionar o item"
                        >
                          <ItemVisual item={item} size={20} fillContainer />
                        </div>

                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-2">
                            <span 
                              className="text-xs sm:text-sm font-bold truncate cursor-pointer hover:underline"
                              style={{ color: rarity.color }}
                              onClick={() => setSelectedItem(item)}
                            >
                              {cleanItemTitle(item.name)}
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
                                Estocada: {item.thrust.damage} ({item.thrust.type}) · Balanço: {item.swing.damage} ({item.swing.type}) · AP {item.thrust.ap}/{item.swing.ap}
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

      {/* ========================================================================= */}
      {/* MODAL DEDICADO: CONFIGURAR IMAGEM DO ITEM (LINK OU UPLOAD)                 */}
      {/* ========================================================================= */}
      {itemImageModalTarget && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-150"
          onClick={() => {
            if (!itemImageUploading) setItemImageModalTarget(null);
          }}
        >
          <div
            className="bg-[#0b0817] border border-amber-500/45 rounded-3xl max-w-md w-full shadow-[0_25px_70px_rgba(0,0,0,0.95)] flex flex-col overflow-hidden text-xs animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 bg-white/[0.02]">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <ImageIcon size={16} />
                <span>Configurar Imagem do Item</span>
              </div>
              <button
                type="button"
                disabled={itemImageUploading}
                onClick={() => setItemImageModalTarget(null)}
                className="text-white/40 hover:text-white p-1 rounded-lg disabled:opacity-30 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 flex flex-col gap-4">
              {/* Prévia e Área de Upload / Drag-and-Drop */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (!itemImageUploading) {
                    const f = e.dataTransfer.files?.[0];
                    if (f) void handleItemImageFileSelect(f);
                  }
                }}
                onClick={() => {
                  if (!itemImageUploading) itemImageFileInputRef.current?.click();
                }}
                className={`relative w-full h-48 rounded-2xl border-2 border-dashed transition-all overflow-hidden flex flex-col items-center justify-center cursor-pointer group ${
                  itemImageUploading
                    ? 'border-amber-400/60 bg-amber-500/10'
                    : 'border-white/15 hover:border-amber-400/60 bg-black/50 hover:bg-black/70'
                }`}
              >
                <input
                  ref={itemImageFileInputRef}
                  type="file"
                  accept={ACCEPTED_INPUT_ACCEPT}
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f) void handleItemImageFileSelect(f);
                  }}
                />

                {itemImageUploading ? (
                  <div className="flex flex-col items-center gap-2 text-amber-300">
                    <Loader2 size={28} className="animate-spin" />
                    <span className="text-xs font-semibold">{itemImageStatusText || 'Enviando...'}</span>
                  </div>
                ) : itemImageUrlDraft.trim() && sanitizeAvatarUrl(itemImageUrlDraft.trim()) ? (
                  <>
                    {isWebmMedia(itemImageUrlDraft.trim()) ? (
                      <video
                        src={sanitizeAvatarUrl(itemImageUrlDraft.trim())!}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-contain bg-[#06040d]"
                      />
                    ) : (
                      <img
                        src={sanitizeAvatarUrl(itemImageUrlDraft.trim())!}
                        alt="Prévia da imagem do item"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain bg-[#06040d]"
                      />
                    )}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 text-amber-200">
                      <Upload size={22} />
                      <span className="text-xs font-bold">Clique ou arraste para substituir</span>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center gap-2 text-center px-4">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-300 group-hover:scale-105 transition-transform">
                      <Upload size={20} />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs font-bold text-slate-200">
                        Clique ou arraste um arquivo aqui
                      </span>
                      <span className="text-[10px] text-white/45">
                        JPG, PNG, JFIF ou WebM animado (compressão automática)
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {itemImageStatsBadge && (
                <div className="flex items-center gap-1.5 text-[11px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-2">
                  <Check size={13} className="shrink-0" />
                  <span>{itemImageStatsBadge}</span>
                </div>
              )}

              {itemImageError && (
                <div className="flex items-center gap-1.5 text-[11px] text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
                  <AlertCircle size={13} className="shrink-0" />
                  <span>{itemImageError}</span>
                </div>
              )}

              {/* Campo de Link Direto */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold text-white/70 flex items-center gap-1.5">
                  <Link2 size={12} className="text-amber-400" />
                  <span>Ou cole o Link (URL) da Imagem</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    type="url"
                    value={itemImageUrlDraft}
                    onChange={(e) => {
                      setItemImageUrlDraft(e.target.value);
                      setItemImageError(null);
                    }}
                    placeholder="https://exemplo.com/espada.png"
                    className="w-full bg-black/50 border border-white/15 focus:border-amber-400/60 rounded-xl pl-3 pr-8 py-2.5 text-slate-200 text-xs focus:outline-none"
                  />
                  {itemImageUrlDraft && (
                    <button
                      type="button"
                      onClick={() => {
                        setItemImageUrlDraft('');
                        setItemImageError(null);
                        setItemImageStatsBadge(null);
                      }}
                      className="absolute right-2.5 text-white/40 hover:text-white cursor-pointer"
                      title="Limpar link"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 px-5 py-3.5 border-t border-white/10 bg-black/40">
              <div className="flex items-center gap-2">
                {itemImageUrlDraft.trim() && (
                  <button
                    type="button"
                    disabled={itemImageUploading}
                    onClick={() => {
                      setItemImageUrlDraft('');
                      setItemImageError(null);
                      setItemImageStatsBadge(null);
                    }}
                    className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 font-bold text-[11px] cursor-pointer disabled:opacity-40"
                  >
                    Remover Imagem
                  </button>
                )}
                {itemImageUrlDraft.trim() &&
                  sanitizeAvatarUrl(itemImageUrlDraft.trim()) &&
                  !isWebmMedia(itemImageUrlDraft.trim()) && (
                    <button
                      type="button"
                      disabled={itemImageUploading}
                      onClick={() => {
                        setPendingItemCropFile(null);
                        setItemCropSourceUrl(sanitizeAvatarUrl(itemImageUrlDraft.trim())!);
                      }}
                      className="px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-200 font-bold text-[11px] flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                    >
                      <Crop size={13} />
                      <span>Cortar / Dimensionar</span>
                    </button>
                  )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={itemImageUploading}
                  onClick={() => setItemImageModalTarget(null)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer disabled:opacity-40"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={itemImageUploading}
                  onClick={handleConfirmItemImageModal}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-black font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40 shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                >
                  <Check size={14} />
                  <span>Confirmar Imagem</span>
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      <ImageCropModal
        isOpen={Boolean(pendingItemCropFile || itemCropSourceUrl)}
        file={pendingItemCropFile}
        sourceUrl={itemCropSourceUrl}
        defaultAspect="1:1"
        theme="amber"
        title="Cortar & Dimensionar Imagem do Item"
        onCancel={() => {
          setPendingItemCropFile(null);
          setItemCropSourceUrl(null);
        }}
        onConfirmCropped={(croppedFile) => {
          setPendingItemCropFile(null);
          setItemCropSourceUrl(null);
          void uploadItemImageDirectly(croppedFile);
        }}
        onSkipCropOriginal={
          pendingItemCropFile
            ? (originalFile) => {
                setPendingItemCropFile(null);
                setItemCropSourceUrl(null);
                void uploadItemImageDirectly(originalFile);
              }
            : undefined
        }
      />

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
