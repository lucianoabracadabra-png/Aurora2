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
  ArrowRightLeft,
  Info,
  Scale,
  Edit3,
  ArrowUpDown,
  Grid,
  List,
  History,
  Archive,
  MapPin,
  Hammer,
  Shuffle,
  Image as ImageIcon,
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
  MechanicalWeight,
  ItemCustomValue,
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
import { Modal } from './ui/Modal';
import { ConfirmModal } from './ui/ConfirmModal';
import { NumericInput } from './ui/NumericInput';
import { CosmicCheckbox, CosmicSlider } from './ui/CosmicControls';
import { AutoGrowTextarea } from './ui/AutoGrowTextarea';
import { SectionVaultBar } from './ui/SectionVaultBar';
import { isWebmMedia, sanitizeAvatarUrl } from '../utils/imageUpload';
import {
  AnyItem,
  SlotGroup,
  SlotDefinition,
  EQUIPMENT_SLOTS,
  EquipmentCategoryKey,
  EquipmentCategoryConfig,
  EQUIPMENT_CATEGORIES,
  normalizeSlot,
  inferItemSlot,
  getItemSlots,
  MECHANICAL_WEIGHT_LABELS,
  cleanItemTitle,
  suggestMechanicalWeight,
  inferMechanicalWeight,
  getSuggestedSlotsForCategory,
  getSelectableSlotsList,
  getItemRarity,
  normalizeCurrency,
  getItemCustomValues,
  sanitizeCustomValues,
  ARSENAL_V2_MATERIALS_EXTRAS,
  ArsenalMaterialExtra,
} from '../utils/inventoryCatalog';
import { useModalLayer } from '../utils/modalStack';
import { smoothScrollToElement } from '../utils/smoothScroll';
import { ItemIcon, ItemVisual, ItemShowcaseBanner } from './inventory/ItemVisuals';
import { PaQuickTableModal } from './inventory/PaQuickTableModal';
import { CurrencyMoveModal, CurrencyHistoryModal } from './inventory/CurrencyModals';
import { ItemCustomValuesEditor } from './inventory/ItemCustomValuesEditor';
import { StorageLocationModal, WarehouseModal } from './inventory/WarehouseModals';
import { ItemImageConfigModal } from './inventory/ItemImageConfigModal';
import { DiceGrowthModal } from './inventory/DiceGrowthModal';
import { DamageTypeSwitch, WeaponCombatEditor } from './inventory/WeaponCombatEditor';

const MATERIAL_GROUP_ORDER = ['Material', 'Aprimoramento', 'Encantamento'] as const;

function isMaterialExtraActive(
  mod: ArsenalMaterialExtra,
  extrasValue: string,
  magicalValue: string
): boolean {
  const isEnchant = mod.category === 'Encantamento';
  const raw = isEnchant ? magicalValue : extrasValue;
  const sep = isEnchant ? '|' : '·';
  const targetName = mod.name.toLowerCase();
  return String(raw || '')
    .split(sep)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .some((seg) => seg === targetName || seg.startsWith(`${targetName}:`));
}

function toggleMaterialExtraText(mod: ArsenalMaterialExtra, currentRaw: string): string {
  const isEnchant = mod.category === 'Encantamento';
  const sep = isEnchant ? '|' : '·';
  const joinSep = isEnchant ? ' | ' : ' · ';
  const targetName = mod.name.toLowerCase();
  const segments = String(currentRaw || '')
    .split(sep)
    .map((s) => s.trim())
    .filter(Boolean);
  const exists = segments.some((seg) => {
    const lower = seg.toLowerCase();
    return lower === targetName || lower.startsWith(`${targetName}:`);
  });

  if (exists) {
    return segments
      .filter((seg) => {
        const lower = seg.toLowerCase();
        return lower !== targetName && !lower.startsWith(`${targetName}:`);
      })
      .join(joinSep);
  }

  return [...segments, `${mod.name}: ${mod.bruxoRule}`].join(joinSep);
}

function hasAccessoryUtilProp(propText: string, extrasRaw: string): boolean {
  return String(extrasRaw || '')
    .split(' + ')
    .map((s) => s.trim())
    .filter(Boolean)
    .includes(propText);
}

function toggleAccessoryUtilProp(
  propText: string,
  extrasRaw: string
): { nextText: string; added: boolean } {
  const parts = String(extrasRaw || '')
    .split(' + ')
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.includes(propText)) {
    return { nextText: parts.filter((p) => p !== propText).join(' + '), added: false };
  }
  return { nextText: [...parts, propText].join(' + '), added: true };
}

export type { AnyItem, SlotGroup, SlotDefinition, EquipmentCategoryKey, EquipmentCategoryConfig };
export {
  EQUIPMENT_SLOTS,
  EQUIPMENT_CATEGORIES,
  normalizeSlot,
  inferItemSlot,
  getItemSlots,
  MECHANICAL_WEIGHT_LABELS,
  cleanItemTitle,
  suggestMechanicalWeight,
  inferMechanicalWeight,
  getSuggestedSlotsForCategory,
  getSelectableSlotsList,
  getItemRarity,
  normalizeCurrency,
  ItemIcon,
};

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

// Tipo do Tooltip Flutuante
type HoveredTooltipState = 
  | { type: 'item'; item: AnyItem; x: number; y: number }
  | { type: 'slot'; slot: SlotDefinition; x: number; y: number }
  | null;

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
  const [storageDialogItem, setStorageDialogItem] = useState<AnyItem | null>(null);
  const [storageLocationInput, setStorageLocationInput] = useState<string>('Carroça');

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
  const [createActiveTab, setCreateActiveTab] = useState<'base' | 'stats' | 'quality' | 'notes'>('base');
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showWeaponsCatalog, setShowWeaponsCatalog] = useState(false);
  const [weaponsCatalogFilter, setWeaponsCatalogFilter] = useState<'all' | 'arma_1m' | 'arma_2m' | 'arma_distancia'>('all');
  const [weaponsCatalogSearch, setWeaponsCatalogSearch] = useState('');
  const [presetSearchQuery, setPresetSearchQuery] = useState('');
  const [materialSearchQuery, setMaterialSearchQuery] = useState('');
  const [materialCategoryFilter, setMaterialCategoryFilter] = useState<'all' | 'Material' | 'Aprimoramento' | 'Encantamento'>('all');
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
  const [newItemCustomValues, setNewItemCustomValues] = useState<ItemCustomValue[]>([]);
  const createModalBodyRef = useRef<HTMLDivElement>(null);
  const editModalBodyRef = useRef<HTMLDivElement>(null);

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
  const [editActiveTab, setEditActiveTab] = useState<'base' | 'stats' | 'quality' | 'notes'>('base');
  const [showAllEditSlots, setShowAllEditSlots] = useState(false);

  // Modal de Crescimento de Dado (Crescimento não-linear 1–100)
  const [diceGrowthTarget, setDiceGrowthTarget] = useState<{
    mode: 'create' | 'edit';
    field: 'swing' | 'thrust' | 'proj';
  } | null>(null);

  // Camadas de modais para os portais inline (somente o modal do topo fecha no Esc / backdrop)
  const inspectLayer = useModalLayer(Boolean(selectedItem), 70);
  const slotPickerLayer = useModalLayer(Boolean(slotPickerTarget), 70);
  const addModalLayer = useModalLayer(isAddModalOpen, 75);
  const editModalLayer = useModalLayer(Boolean(editingItem), 75);

  useEffect(() => {
    const hasOpenInlineModal =
      Boolean(selectedItem) ||
      Boolean(slotPickerTarget) ||
      isAddModalOpen ||
      Boolean(editingItem);
    if (!hasOpenInlineModal) return;

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (selectedItem && inspectLayer.isTopLayer()) {
        e.stopPropagation();
        setSelectedItem(null);
      } else if (slotPickerTarget && slotPickerLayer.isTopLayer()) {
        e.stopPropagation();
        setSlotPickerTarget(null);
      } else if (isAddModalOpen && addModalLayer.isTopLayer()) {
        e.stopPropagation();
        setIsAddModalOpen(false);
      } else if (editingItem && editModalLayer.isTopLayer()) {
        e.stopPropagation();
        setEditingItem(null);
      }
    };

    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [
    selectedItem,
    slotPickerTarget,
    isAddModalOpen,
    editingItem,
    inspectLayer,
    slotPickerLayer,
    addModalLayer,
    editModalLayer,
  ]);

  // Refs para Clique Longo (abrir edição) vs Clique Duplo (equipar/retirar) na Mochila
  const bagLongPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bagLongPressOriginRef = useRef<{ x: number; y: number } | null>(null);
  const bagLongPressTriggeredIdRef = useRef<string | null>(null);

  // Modal Dedicado de Configuração de Imagem do Item (Upload ou Link)
  const [itemImageModalTarget, setItemImageModalTarget] = useState<null | 'create' | 'edit'>(null);
  const [itemImageInitialUrl, setItemImageInitialUrl] = useState('');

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
  const normalizedCurrency = useMemo(
    () => normalizeCurrency(rawCurrency.gold || 0, rawCurrency.silver || 0, rawCurrency.copper || 0),
    [rawCurrency.gold, rawCurrency.silver, rawCurrency.copper]
  );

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
    setItemImageInitialUrl(currentUrl || '');
  };

  const handleConfirmItemImageUrl = (nextUrl: string | undefined) => {
    if (itemImageModalTarget === 'create') {
      setNewItemImageUrl(nextUrl || '');
    } else if (itemImageModalTarget === 'edit' && editingItem) {
      setEditingItem({ ...editingItem, imageUrl: nextUrl });
    }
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

  const openCreateItemModal = () => {
    setCreateActiveTab('base');
    setShowCategoryPicker(false);
    setPresetSearchQuery('');
    setIsAddModalOpen(true);
  };

  const openEditItemModal = (item: AnyItem) => {
    setShowAllEditSlots(false);
    setEditActiveTab('base');
    setEditingItem({ ...item, name: cleanItemTitle(item.name) });
  };

  const clearBagLongPress = () => {
    if (bagLongPressTimerRef.current) {
      clearTimeout(bagLongPressTimerRef.current);
      bagLongPressTimerRef.current = null;
    }
    bagLongPressOriginRef.current = null;
  };

  const startBagLongPress = (item: AnyItem, e: React.PointerEvent) => {
    if (readonly) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    clearBagLongPress();
    bagLongPressOriginRef.current = { x: e.clientX, y: e.clientY };
    bagLongPressTimerRef.current = setTimeout(() => {
      bagLongPressTimerRef.current = null;
      bagLongPressTriggeredIdRef.current = item.id;
      setHoveredTooltip(null);
      openEditItemModal(item);
    }, 450);
  };

  const moveBagLongPress = (e: React.PointerEvent) => {
    if (!bagLongPressOriginRef.current || !bagLongPressTimerRef.current) return;
    const dx = e.clientX - bagLongPressOriginRef.current.x;
    const dy = e.clientY - bagLongPressOriginRef.current.y;
    if (dx * dx + dy * dy > 64) {
      clearBagLongPress();
    }
  };

  const handleSelectEquipCategory = (catKey: EquipmentCategoryKey) => {
    setSelectedEquipCategoryKey(catKey);
    setShowCategoryPicker(false);
    setPresetSearchQuery('');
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
    setNewItemCustomValues(sanitizeCustomValues(preset.customValues));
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
    const cleanedCustomValues = sanitizeCustomValues(newItemCustomValues);
    const customValuesProp = cleanedCustomValues.length > 0 ? cleanedCustomValues : undefined;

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
        customValues: customValuesProp,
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
        customValues: customValuesProp,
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
        customValues: customValuesProp,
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
        customValues: customValuesProp,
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
        customValues: customValuesProp,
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
    setNewItemCustomValues([]);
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
      customValues: getItemCustomValues(item).length > 0 ? getItemCustomValues(item) : undefined,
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

    const cleanedEditCustomValues = sanitizeCustomValues(getItemCustomValues(editingItem));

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
      customValues: cleanedEditCustomValues.length > 0 ? cleanedEditCustomValues : undefined,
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

        {/* VALORES CUSTOMIZADOS AUTOMÁTICOS (Lidos do JSON ou inseridos no item) */}
        {(() => {
          const itemCustomVals = getItemCustomValues(item);
          if (itemCustomVals.length === 0) return null;
          return (
            <div className="bg-sky-500/[0.06] border border-sky-400/20 rounded-xl p-2.5 flex flex-col gap-1.5">
              <span className="text-[9px] font-bold uppercase tracking-widest text-sky-300/80">
                Atributos Customizados
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {itemCustomVals.map((entry, idx) => (
                  <div
                    key={entry.id || `${entry.name}-${idx}`}
                    className="flex items-center justify-between gap-2 bg-black/50 px-2.5 py-1.5 rounded-lg border border-white/10 min-w-0"
                  >
                    <span className="text-[10px] text-white/60 uppercase font-semibold truncate">
                      {entry.name}
                    </span>
                    <span className="text-xs font-mono tabular-nums font-bold text-sky-200 shrink-0">
                      {entry.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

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
                    openEditItemModal(item);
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
      <div id="inv-equipamentos" className="scroll-mt-6 snap-start bg-[#050508]/40 backdrop-blur-xl border border-white/10 hover:border-amber-500/30 rounded-[2rem] p-5 sm:p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)] flex flex-col gap-6 relative overflow-hidden transition-all duration-300">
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
      <div id="inv-riquezas" className="scroll-mt-6 snap-start bg-gradient-to-r from-amber-500/10 via-yellow-500/5 to-amber-600/10 border border-amber-500/25 rounded-3xl p-4 sm:p-5 shadow-[0_8px_32px_rgba(0,0,0,0.3)] flex flex-col gap-3.5 w-full transition-all">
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
      <div id="inv-mochila" className="scroll-mt-6 snap-start bg-[#050508]/40 backdrop-blur-xl border border-white/10 rounded-[2rem] p-5 sm:p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)] flex flex-col gap-5 transition-all duration-300">
        {/* Cabeçalho da Mochila */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <Backpack size={20} className="text-amber-400 shrink-0 drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
              Mochila do Aventureiro
            </h3>
          </div>

          {/* Botões de Catálogo de Armas, Novo Item & Peso da Mochila */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
            <div className="bg-black/50 border border-white/10 rounded-xl px-3 py-1.5 flex flex-col text-right">
              <span className="text-[9px] uppercase font-bold text-white/40">Carga na Mochila</span>
              <span className="text-xs font-mono font-bold text-sky-300">{formatWeight(storedWeightG)}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                setWeaponsCatalogSearch('');
                setShowWeaponsCatalog(true);
              }}
              className="flex items-center gap-1.5 bg-white/5 hover:bg-amber-500/15 text-amber-200 border border-white/15 hover:border-amber-400/50 rounded-xl px-3 py-2 text-xs font-bold transition-all cursor-pointer"
            >
              <Sword size={14} className="text-amber-300" />
              <span>Catálogo de Armas</span>
            </button>

            {!readonly && (
              <button
                type="button"
                onClick={openCreateItemModal}
                className="flex items-center gap-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-xl px-3.5 py-2 text-xs font-bold transition-all shadow-[0_0_15px_rgba(245,158,11,0.15)] cursor-pointer"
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
                    onPointerDown={(e) => startBagLongPress(item, e)}
                    onPointerMove={moveBagLongPress}
                    onPointerUp={clearBagLongPress}
                    onPointerCancel={clearBagLongPress}
                    onPointerLeave={clearBagLongPress}
                    onClick={() => {
                      if (bagLongPressTriggeredIdRef.current === item.id) {
                        bagLongPressTriggeredIdRef.current = null;
                        return;
                      }
                      setHoveredTooltip(null);
                      setSelectedItem(item);
                    }}
                    onDoubleClick={(e) => {
                      e.preventDefault();
                      clearBagLongPress();
                      setSelectedItem(null);
                      toggleEquipAuto(item);
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      clearBagLongPress();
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
                    title={`${cleanItemTitle(item.name)} • Clique duplo para ${item.equipped ? 'desequipar' : 'equipar'} • Segure para editar`}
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
                    onPointerDown={(e) => startBagLongPress(item, e)}
                    onPointerMove={moveBagLongPress}
                    onPointerUp={clearBagLongPress}
                    onPointerCancel={clearBagLongPress}
                    onPointerLeave={clearBagLongPress}
                    onClick={() => {
                      if (bagLongPressTriggeredIdRef.current === item.id) {
                        bagLongPressTriggeredIdRef.current = null;
                        return;
                      }
                      setHoveredTooltip(null);
                      setSelectedItem(item);
                    }}
                    onDoubleClick={(e) => {
                      e.preventDefault();
                      clearBagLongPress();
                      setSelectedItem(null);
                      toggleEquipAuto(item);
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      clearBagLongPress();
                      toggleEquipAuto(item);
                    }}
                    onMouseMove={(e) => handleItemMouseMove(item, e)}
                    onMouseLeave={handleMouseLeave}
                    title={`${cleanItemTitle(item.name)} • Clique duplo para ${item.equipped ? 'desequipar' : 'equipar'} • Segure para editar`}
                    className={`p-3 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all select-none ${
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
        {/* BOTÃO ARMAZÉM: ABAIXO DAS CAIXAS DO INVENTÁRIO (ESTÉTICA UNIFICADA)       */}
        {/* ========================================================================= */}
        <SectionVaultBar
          id="inv-armazem"
          theme="amber"
          icon={<Archive size={16} />}
          title="Armazém & Depósito"
          meta={`${warehouseItems.length} ${warehouseItems.length === 1 ? 'item' : 'itens'}`}
          onClick={() => setIsWarehouseModalOpen(true)}
          titleAttr="Abrir Armazém & Depósito para gerenciar itens guardados"
        />

      </div>

      {/* ========================================================================= */}
      {/* 3. MODAL DE INSPEÇÃO / DETALHES DO ITEM SELECIONADO                       */}
      {/* ========================================================================= */}
      {selectedItem && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200"
          style={{ zIndex: inspectLayer.zIndex }}
          onClick={(e) => {
            e.stopPropagation();
            if (e.target === e.currentTarget && inspectLayer.isTopLayer()) {
              setSelectedItem(null);
            }
          }}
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
          style={{ zIndex: slotPickerLayer.zIndex }}
          onClick={(e) => {
            e.stopPropagation();
            if (e.target === e.currentTarget && slotPickerLayer.isTopLayer()) {
              setSlotPickerTarget(null);
            }
          }}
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
                    openCreateItemModal();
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
          style={{ zIndex: addModalLayer.zIndex }}
          onClick={(e) => {
            e.stopPropagation();
            if (e.target === e.currentTarget && addModalLayer.isTopLayer()) {
              setIsAddModalOpen(false);
            }
          }}
        >
          <div
            className="bg-[#0b0816] border border-amber-500/30 rounded-3xl max-w-2xl w-full h-[88vh] max-h-[820px] min-h-[440px] shadow-2xl flex flex-col overflow-hidden text-xs animate-in fade-in zoom-in-95 duration-200 ease-out"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 shrink-0 bg-white/[0.02]">
              <div className="flex items-center gap-2.5 text-amber-400 font-bold text-sm">
                <Plus size={18} className="stroke-[2.5]" />
                <span className="uppercase tracking-wider">Novo Item</span>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="text-white/40 hover:text-white p-1 rounded-lg cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateNewItem} className="flex-1 min-h-0 flex flex-col overflow-hidden">
              {/* ABAS REAIS DO MODAL DE CRIAÇÃO (SEM NÚMEROS) */}
              <div
                className="px-4 sm:px-6 py-2 border-b border-white/10 bg-black/45 grid grid-cols-4 gap-1.5 shrink-0"
                role="tablist"
                aria-label="Etapas de criação do item"
              >
                {([
                  { id: 'base', label: 'BASE' },
                  { id: 'stats', label: 'STATS' },
                  { id: 'quality', label: 'PA' },
                  { id: 'notes', label: 'EXTRAS' },
                ] as const).map((tab) => {
                  const isActive = createActiveTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setCreateActiveTab(tab.id);
                        if (createModalBodyRef.current) {
                          createModalBodyRef.current.scrollTop = 0;
                        }
                      }}
                      className={`min-h-[38px] px-2 py-1.5 rounded-xl border text-[10px] sm:text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap truncate ${
                        isActive
                          ? 'bg-amber-500/20 border-amber-400/70 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                          : 'bg-white/[0.03] border-white/10 text-white/55 hover:text-white hover:bg-white/[0.06]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div
                ref={createModalBodyRef}
                className="flex-1 min-h-0 overflow-y-auto scroll-smooth p-4 sm:p-6 flex flex-col gap-4 custom-scrollbar"
              >
                {/* ========================================================= */}
                {/* ABA BASE (CATEGORIA, MODELO, NOME, IMAGEM, DESTINO)        */}
                {/* ========================================================= */}
                {createActiveTab === 'base' && (
                <div
                  id="create-stage-1"
                  className="shrink-0 flex flex-col gap-3.5"
                >
                  {/* Categoria do Equipamento: Botão que abre pop-up centralizado */}
                  {(() => {
                    const activeCat =
                      EQUIPMENT_CATEGORIES.find((c) => c.key === selectedEquipCategoryKey) ||
                      EQUIPMENT_CATEGORIES[0];
                    const ActiveCatIcon = activeCat.icon;
                    return (
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-[11px] font-bold text-white/75 uppercase tracking-wider">
                            Categoria
                          </label>
                          <span className="text-[10px] text-white/40 font-mono">
                            Define slots e atributos base
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setShowCategoryPicker(true)}
                          className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border bg-black/45 hover:bg-white/[0.06] border-white/15 hover:border-amber-400/50 text-white flex items-center justify-between gap-2 transition-all cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <ActiveCatIcon size={15} className="text-amber-400 shrink-0" />
                            <span className="font-bold text-xs truncate">{activeCat.label}</span>
                            <span className="text-[10px] text-white/50 font-mono truncate">
                              · {activeCat.groupLabel}
                            </span>
                          </div>
                          <span className="flex items-center gap-1.5 text-[10px] font-bold text-amber-300 uppercase tracking-wider shrink-0">
                            <Grid size={13} />
                            <span>Trocar Categoria</span>
                          </span>
                        </button>
                      </div>
                    );
                  })()}

                  {/* Modelos Pré-Configurados (Com busca e grade rolável para catálogo V2 completo) */}
                  {(() => {
                    const currentCat = EQUIPMENT_CATEGORIES.find(c => c.key === selectedEquipCategoryKey);
                    if (!currentCat || currentCat.presetTemplates.length === 0) return null;
                    const q = presetSearchQuery.trim().toLowerCase();
                    const filteredPresets = q
                      ? currentCat.presetTemplates.filter((p) =>
                          cleanItemTitle(p.name).toLowerCase().includes(q)
                        )
                      : currentCat.presetTemplates;

                    return (
                      <div className="flex flex-col gap-2 bg-black/40 border border-white/10 rounded-xl p-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] uppercase font-bold text-white/55 tracking-wider">
                              Modelos Pré-Configurados
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setWeaponsCatalogSearch('');
                                setShowWeaponsCatalog(true);
                              }}
                              className="px-2 py-0.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <Sword size={11} />
                              <span>Catálogo de Armas</span>
                            </button>
                          </div>
                          {currentCat.presetTemplates.length > 8 && (
                            <div className="relative w-full sm:w-48">
                              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/40" />
                              <input
                                type="text"
                                value={presetSearchQuery}
                                onChange={(e) => setPresetSearchQuery(e.target.value)}
                                placeholder="Filtrar modelo..."
                                className="w-full min-h-[30px] bg-black/60 border border-white/15 rounded-lg pl-7 pr-2 py-1 text-[11px] text-slate-200 placeholder:text-white/35 focus:outline-none focus:border-amber-400/50"
                              />
                            </div>
                          )}
                        </div>
                        <div className="max-h-36 overflow-y-auto custom-scrollbar pr-1 flex flex-wrap gap-1.5">
                          {filteredPresets.map((p, idx) => (
                            <button
                              key={`${p.name}_${idx}`}
                              type="button"
                              onClick={() => applyPresetTemplate(p)}
                              className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                                cleanItemTitle(newItemName) === cleanItemTitle(p.name)
                                  ? 'bg-amber-500/25 border-amber-400 text-amber-100'
                                  : 'bg-amber-500/10 hover:bg-amber-500/25 border-amber-500/30 text-amber-300'
                              }`}
                            >
                              <span>{cleanItemTitle(p.name)}</span>
                              {(p.stars ?? 3) !== 3 && (
                                <span className="text-[9px] font-mono text-amber-400/75">{p.stars}★</span>
                              )}
                            </button>
                          ))}
                          {filteredPresets.length === 0 && (
                            <span className="text-[11px] text-white/40 italic py-1">
                              Nenhum modelo encontrado.
                            </span>
                          )}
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
                          <div className="h-8 w-auto max-w-[72px] rounded-lg overflow-hidden border border-amber-500/40 bg-black/60 shrink-0 inline-block">
                            {isWebmMedia(newItemImageUrl) ? (
                              <video
                                src={sanitizeAvatarUrl(newItemImageUrl)!}
                                autoPlay
                                loop
                                muted
                                playsInline
                                className="block h-full w-auto max-w-full"
                              />
                            ) : (
                              <img
                                src={sanitizeAvatarUrl(newItemImageUrl)!}
                                alt="Prévia do item"
                                referrerPolicy="no-referrer"
                                className="block h-full w-auto max-w-full"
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
                            Local de Uso
                          </label>
                          <button
                            type="button"
                            onClick={() => setShowAllCreateSlots(v => !v)}
                            className="px-2.5 py-1 rounded-lg bg-amber-500/12 hover:bg-amber-500/25 border border-amber-500/35 text-[10px] font-bold text-amber-300 transition-colors cursor-pointer"
                          >
                            {showAllCreateSlots ? 'Padrão' : 'Todos'}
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
                )}

                {/* ========================================================= */}
                {/* ABA STATS & CARGA (ATRIBUTOS DA CATEGORIA + PESO)         */}
                {/* ========================================================= */}
                {createActiveTab === 'stats' && (
                <div className="shrink-0 flex flex-col gap-3.5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-200">
                      Stats & Carga
                    </span>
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
                          <WeaponCombatEditor
                            swingDmg={weaponSwingDmg}
                            swingType={weaponSwingType}
                            swingAP={weaponSwingAP}
                            swingPre={weaponSwingPre}
                            onChangeSwingDmg={setWeaponSwingDmg}
                            onChangeSwingType={setWeaponSwingType}
                            onChangeSwingAP={setWeaponSwingAP}
                            onChangeSwingPre={setWeaponSwingPre}
                            thrustDmg={weaponThrustDmg}
                            thrustType={weaponThrustType}
                            thrustAP={weaponThrustAP}
                            thrustPre={weaponThrustPre}
                            onChangeThrustDmg={setWeaponThrustDmg}
                            onChangeThrustType={setWeaponThrustType}
                            onChangeThrustAP={setWeaponThrustAP}
                            onChangeThrustPre={setWeaponThrustPre}
                            reach={weaponReach}
                            onChangeReach={setWeaponReach}
                            resistance={weaponResistance}
                            onChangeResistance={setWeaponResistance}
                            durabilityMax={weaponDurability}
                            onChangeDurabilityMax={setWeaponDurability}
                            onOpenDiceGrowth={(field) => setDiceGrowthTarget({ mode: 'create', field })}
                          />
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
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                              <div className="flex flex-col items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setDiceGrowthTarget({ mode: 'create', field: 'proj' })}
                                  className="w-full min-h-[34px] bg-transparent hover:bg-white/10 border border-transparent rounded-lg p-1.5 text-center font-mono font-bold text-amber-300 hover:text-amber-200 text-xs cursor-pointer transition-colors"
                                  title="Abrir Crescimento de Dado"
                                >
                                  {projDmg}
                                </button>
                                <span className="text-[9px] text-white/45 uppercase font-semibold text-center leading-none">Dano</span>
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
                            <DamageTypeSwitch value={projType} onChange={setProjType} showLabel ariaLabel="Tipo de dano do projétil" />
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

                        {/* Valores Customizados (Atributos extras livres para montarias, kits, itens especiais) */}
                        <ItemCustomValuesEditor
                          values={newItemCustomValues}
                          onChange={setNewItemCustomValues}
                        />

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
                )}

                {/* ========================================================= */}
                {/* ABA QUALIDADE & PA (CALCULADORA + TWEAKS +/-)             */}
                {/* ========================================================= */}
                {createActiveTab === 'quality' && (
                <div
                  id="create-stage-3"
                  className="shrink-0 flex flex-col gap-3 relative"
                >

                  {/* Cabeçalho da Calculadora */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-2 relative z-10">
                    <div className="flex items-center gap-2">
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
                                  <button
                                    type="button"
                                    onClick={() => setDiceGrowthTarget({ mode: 'create', field: 'swing' })}
                                    className="font-mono font-bold text-amber-300 hover:text-amber-200 bg-transparent border border-transparent hover:bg-white/10 rounded px-1 min-w-[2.4rem] text-center cursor-pointer transition-colors"
                                    title="Abrir Crescimento de Dado"
                                  >
                                    {parseDamageFormula(weaponSwingDmg).dieLabel}
                                  </button>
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
                                  <button
                                    type="button"
                                    onClick={() => setDiceGrowthTarget({ mode: 'create', field: 'thrust' })}
                                    className="font-mono font-bold text-amber-300 hover:text-amber-200 bg-transparent border border-transparent hover:bg-white/10 rounded px-1 min-w-[2.4rem] text-center cursor-pointer transition-colors"
                                    title="Abrir Crescimento de Dado"
                                  >
                                    {parseDamageFormula(weaponThrustDmg).dieLabel}
                                  </button>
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
                        <div className="flex flex-wrap gap-1.5">
                          {[...ACCESSORY_UTIL_PROPERTIES]
                            .sort((a, b) => a.pa - b.pa)
                            .map((prop) => {
                              const isActive = hasAccessoryUtilProp(prop.text, newItemExtras);
                              return (
                                <button
                                  key={prop.id}
                                  type="button"
                                  aria-pressed={isActive}
                                  onClick={() => {
                                    const { nextText, added } = toggleAccessoryUtilProp(prop.text, newItemExtras);
                                    setNewItemExtras(nextText);
                                    setAccessoryManualPa((v) => v + (added ? prop.pa : -prop.pa));
                                  }}
                                  className={`px-2.5 py-1 rounded-lg border text-[10px] font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                                    isActive
                                      ? 'bg-amber-500/25 border-amber-400 text-amber-100 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                                      : 'bg-black/45 hover:bg-white/[0.06] border-white/10 text-white/65 hover:text-white'
                                  }`}
                                >
                                  <span>{prop.label}</span>
                                  <span className="text-[9px] font-mono opacity-65">{prop.pa}PA</span>
                                </button>
                              );
                            })}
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
                )}

                {/* ========================================================= */}
                {/* ABA MAGIA & DESCRIÇÃO                                     */}
                {/* ========================================================= */}
                {createActiveTab === 'notes' && (
                <div
                  id="create-stage-4"
                  className="shrink-0 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-violet-200">
                      Extras & Encantamentos
                    </span>
                    <span className="text-[10px] text-white/40 font-mono">
                      Materiais V2, Magia & Notas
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

                  {/* Seleção de tags liga/desliga agrupadas e ordenadas por PA */}
                  <div className="flex flex-col gap-2.5 bg-black/40 border border-white/10 rounded-xl p-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        Materiais & Encantamentos
                      </span>
                      <div className="flex flex-wrap items-center gap-1">
                        {(['all', 'Material', 'Aprimoramento', 'Encantamento'] as const).map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setMaterialCategoryFilter(cat)}
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold cursor-pointer border transition-colors ${
                              materialCategoryFilter === cat
                                ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                                : 'bg-white/[0.03] border-white/10 text-white/55 hover:text-white'
                            }`}
                          >
                            {cat === 'all' ? 'Todos' : cat}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="relative">
                      <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/40" />
                      <input
                        type="text"
                        value={materialSearchQuery}
                        onChange={(e) => setMaterialSearchQuery(e.target.value)}
                        placeholder="Filtrar material ou encantamento (ex: Mitral, Flamejante)..."
                        className="w-full min-h-[32px] bg-black/60 border border-white/15 rounded-lg pl-7 pr-2 py-1 text-[11px] text-slate-200 placeholder:text-white/35 focus:outline-none focus:border-amber-400/50"
                      />
                    </div>
                    <div className="max-h-48 overflow-y-auto custom-scrollbar pr-1 flex flex-col gap-2.5">
                      {MATERIAL_GROUP_ORDER.filter(
                        (group) => materialCategoryFilter === 'all' || materialCategoryFilter === group
                      ).map((group) => {
                        const q = materialSearchQuery.trim().toLowerCase();
                        const items = ARSENAL_V2_MATERIALS_EXTRAS.filter((m) => {
                          if (m.category !== group) return false;
                          if (!q) return true;
                          return (
                            m.name.toLowerCase().includes(q) ||
                            m.bruxoRule.toLowerCase().includes(q) ||
                            m.originEffect.toLowerCase().includes(q)
                          );
                        }).sort(
                          (a, b) =>
                            (a.paCost ?? 999) - (b.paCost ?? 999) ||
                            a.name.localeCompare(b.name, 'pt-BR')
                        );
                        if (items.length === 0) return null;

                        const activeStyle =
                          group === 'Encantamento'
                            ? 'bg-violet-500/25 border-violet-400 text-violet-100 shadow-[0_0_10px_rgba(167,139,250,0.22)]'
                            : group === 'Material'
                            ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100 shadow-[0_0_10px_rgba(34,211,238,0.22)]'
                            : 'bg-amber-500/25 border-amber-400 text-amber-100 shadow-[0_0_10px_rgba(245,158,11,0.22)]';
                        const groupTitleColor =
                          group === 'Encantamento'
                            ? 'text-violet-300/85'
                            : group === 'Material'
                            ? 'text-cyan-300/85'
                            : 'text-amber-300/85';

                        return (
                          <div key={`create_grp_${group}`} className="flex flex-col gap-1.5">
                            <span className={`text-[9px] font-black uppercase tracking-widest ${groupTitleColor}`}>
                              {group}
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {items.map((m) => {
                                const isActive = isMaterialExtraActive(m, newItemExtras, newItemMagicalEffect);
                                return (
                                  <button
                                    key={m.id}
                                    type="button"
                                    aria-pressed={isActive}
                                    onClick={() => {
                                      if (m.category === 'Encantamento') {
                                        setNewItemMagicalEffect((prev) => toggleMaterialExtraText(m, prev));
                                      } else {
                                        setNewItemExtras((prev) => toggleMaterialExtraText(m, prev));
                                      }
                                    }}
                                    title={`${m.category} (${m.paCost} PA) · ${m.originEffect} — ${m.bruxoRule}`}
                                    className={`px-2.5 py-1 rounded-lg border text-[10px] font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
                                      isActive
                                        ? activeStyle
                                        : 'bg-black/45 hover:bg-white/[0.06] border-white/10 text-white/60 hover:text-white'
                                    }`}
                                  >
                                    <span>{m.name}</span>
                                    <span className="text-[9px] font-mono opacity-60">{m.paCost}PA</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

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
                )}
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

      <PaQuickTableModal
        isOpen={showPaQuickTable}
        onClose={() => setShowPaQuickTable(false)}
        selectedStars={newItemStars}
        onSelectStars={(stars, pa) => {
          setNewItemStars(stars);
          setNewItemPaSpent(pa);
        }}
        onOpenCraftingGuide={onOpenCraftingGuide}
      />

      <CurrencyMoveModal
        isOpen={isCurrencyModalOpen}
        onClose={() => {
          setMoveGold('');
          setMoveSilver('');
          setMoveCopper('');
          setMoveReason('');
          setIsCurrencyModalOpen(false);
        }}
        normalizedCurrency={normalizedCurrency}
        moveOpType={moveOpType}
        onToggleOpType={() => setMoveOpType((prev) => (prev === 'income' ? 'expense' : 'income'))}
        moveGold={moveGold}
        setMoveGold={setMoveGold}
        moveSilver={moveSilver}
        setMoveSilver={setMoveSilver}
        moveCopper={moveCopper}
        setMoveCopper={setMoveCopper}
        moveReason={moveReason}
        setMoveReason={setMoveReason}
        onConfirm={handleConfirmCurrencyMovement}
      />

      <CurrencyHistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        history={currency.history}
      />

      {/* ========================================================================= */}
      {/* 7. MODAL: EDITAR ITEM EXISTENTE                                           */}
      {/* ========================================================================= */}
      {editingItem && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
          style={{ zIndex: editModalLayer.zIndex }}
          onClick={(e) => {
            e.stopPropagation();
            if (e.target === e.currentTarget && editModalLayer.isTopLayer()) {
              setEditingItem(null);
            }
          }}
        >
          <div
            className="bg-[#0b0816] border border-amber-500/40 rounded-3xl max-w-2xl w-full h-[88vh] max-h-[820px] min-h-[440px] shadow-2xl flex flex-col overflow-hidden text-xs animate-in fade-in zoom-in-95 duration-200 ease-out"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 shrink-0 bg-white/[0.02]">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <Edit3 size={16} />
                <span className="uppercase tracking-wider">Editar Item</span>
              </div>
              <button onClick={() => setEditingItem(null)} className="text-white/40 hover:text-white p-1 rounded-lg cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEditedItem} className="flex-1 min-h-0 flex flex-col overflow-hidden text-xs">
              {/* ABAS REAIS DO MODAL DE EDIÇÃO (SEM NÚMEROS) */}
              <div
                className="px-4 sm:px-6 py-2 border-b border-white/10 bg-black/45 grid grid-cols-4 gap-1.5 shrink-0"
                role="tablist"
                aria-label="Etapas de edição do item"
              >
                {([
                  { id: 'base', label: 'BASE' },
                  { id: 'stats', label: 'STATS' },
                  { id: 'quality', label: 'PA' },
                  { id: 'notes', label: 'EXTRAS' },
                ] as const).map((tab) => {
                  const isActive = editActiveTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setEditActiveTab(tab.id);
                        if (editModalBodyRef.current) {
                          editModalBodyRef.current.scrollTop = 0;
                        }
                      }}
                      className={`min-h-[38px] px-2 py-1.5 rounded-xl border text-[10px] sm:text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap truncate ${
                        isActive
                          ? 'bg-amber-500/20 border-amber-400/70 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                          : 'bg-white/[0.03] border-white/10 text-white/55 hover:text-white hover:bg-white/[0.06]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div
                ref={editModalBodyRef}
                className="flex-1 min-h-0 overflow-y-auto scroll-smooth p-4 sm:p-6 flex flex-col gap-4 custom-scrollbar"
              >
                {/* ========================================================= */}
                {/* ABA BASE (NOME, CATEGORIA, IMAGEM, DESTINO & SLOTS)       */}
                {/* ========================================================= */}
                {editActiveTab === 'base' && (
                <div
                  id="edit-stage-1"
                  className="shrink-0 flex flex-col gap-3.5"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-200">
                      Base do Item
                    </span>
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
                        <div className="h-10 w-auto max-w-[96px] rounded-lg overflow-hidden border border-amber-500/40 bg-black/60 shrink-0 inline-block">
                          {isWebmMedia(editingItem.imageUrl) ? (
                            <video
                              src={sanitizeAvatarUrl(editingItem.imageUrl)!}
                              autoPlay
                              loop
                              muted
                              playsInline
                              className="block h-full w-auto max-w-full"
                            />
                          ) : (
                            <img
                              src={sanitizeAvatarUrl(editingItem.imageUrl)!}
                              alt={cleanItemTitle(editingItem.name)}
                              referrerPolicy="no-referrer"
                              className="block h-full w-auto max-w-full"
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
                            Local de Uso
                          </label>
                          <button
                            type="button"
                            onClick={() => setShowAllEditSlots(v => !v)}
                            className="px-2.5 py-1 rounded-lg bg-amber-500/12 hover:bg-amber-500/25 border border-amber-500/35 text-[10px] font-bold text-amber-300 transition-colors cursor-pointer"
                          >
                            {showAllEditSlots ? 'Padrão' : 'Todos'}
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
                )}

                {/* ========================================================= */}
                {/* ABA STATS & VALORES (ATRIBUTOS DA CATEGORIA + PESO)       */}
                {/* ========================================================= */}
                {editActiveTab === 'stats' && (
                <div
                  id="edit-stage-2"
                  className="shrink-0 flex flex-col gap-3.5"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-200">
                      Stats & Valores
                    </span>
                    <span className="text-[10px] text-white/40 font-mono">
                      Atributos mecânicos, Peso & Porte
                    </span>
                  </div>

                  {editingItem.category === 'weapon' && (
                    <WeaponCombatEditor
                      swingDmg={editingItem.swing.damage}
                      swingType={editingItem.swing.type}
                      swingAP={editingItem.swing.ap}
                      swingPre={editingItem.swing.precision}
                      onChangeSwingDmg={(damage) =>
                        setEditingItem({ ...editingItem, swing: { ...editingItem.swing, damage } })
                      }
                      onChangeSwingType={(type) =>
                        setEditingItem({ ...editingItem, swing: { ...editingItem.swing, type } })
                      }
                      onChangeSwingAP={(ap) =>
                        setEditingItem({ ...editingItem, swing: { ...editingItem.swing, ap } })
                      }
                      onChangeSwingPre={(precision) =>
                        setEditingItem({ ...editingItem, swing: { ...editingItem.swing, precision } })
                      }
                      thrustDmg={editingItem.thrust.damage}
                      thrustType={editingItem.thrust.type}
                      thrustAP={editingItem.thrust.ap}
                      thrustPre={editingItem.thrust.precision}
                      onChangeThrustDmg={(damage) =>
                        setEditingItem({ ...editingItem, thrust: { ...editingItem.thrust, damage } })
                      }
                      onChangeThrustType={(type) =>
                        setEditingItem({ ...editingItem, thrust: { ...editingItem.thrust, type } })
                      }
                      onChangeThrustAP={(ap) =>
                        setEditingItem({ ...editingItem, thrust: { ...editingItem.thrust, ap } })
                      }
                      onChangeThrustPre={(precision) =>
                        setEditingItem({ ...editingItem, thrust: { ...editingItem.thrust, precision } })
                      }
                      reach={editingItem.reach ?? ''}
                      onChangeReach={(reach) => setEditingItem({ ...editingItem, reach })}
                      resistance={editingItem.resistance ?? 10}
                      onChangeResistance={(resistance) =>
                        setEditingItem({ ...editingItem, resistance })
                      }
                      durabilityMax={editingItem.durabilityMax ?? 10}
                      onChangeDurabilityMax={(max) =>
                        setEditingItem({
                          ...editingItem,
                          durabilityMax: max,
                          durabilityCurrent: Math.min(editingItem.durabilityCurrent ?? max, max),
                        })
                      }
                      durabilityCurrent={editingItem.durabilityCurrent ?? (editingItem.durabilityMax ?? 10)}
                      onChangeDurabilityCurrent={(durabilityCurrent) =>
                        setEditingItem({ ...editingItem, durabilityCurrent })
                      }
                      onOpenDiceGrowth={(field) => setDiceGrowthTarget({ mode: 'edit', field })}
                    />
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
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <div className="flex flex-col items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setDiceGrowthTarget({ mode: 'edit', field: 'proj' })}
                            className="w-full min-h-[34px] bg-transparent hover:bg-white/10 border border-transparent rounded-lg p-1.5 text-center text-amber-300 hover:text-amber-200 font-mono font-bold text-xs cursor-pointer transition-colors"
                            title="Abrir Crescimento de Dado"
                          >
                            {editingItem.damage}
                          </button>
                          <span className="text-[9px] text-white/50 uppercase font-semibold text-center leading-none">Dano</span>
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
                      <DamageTypeSwitch
                        value={editingItem.type}
                        onChange={(nextType) => setEditingItem({ ...editingItem, type: nextType })}
                        showLabel
                        ariaLabel="Tipo de dano do projétil"
                      />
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

                  {/* Valores Customizados */}
                  <ItemCustomValuesEditor
                    values={getItemCustomValues(editingItem)}
                    onChange={(nextValues) => setEditingItem({ ...editingItem, customValues: nextValues })}
                  />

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
                )}

                {/* ========================================================= */}
                {/* ABA QUALIDADE (ESTRELAS 1★ a 9★)                          */}
                {/* ========================================================= */}
                {editActiveTab === 'quality' && (() => {
                  const editingRarity = getItemRarity(editingItem);
                  const budgetInfo = getItemCraftingBudget(editingRarity.stars);
                  return (
                    <div
                      id="edit-stage-3"
                      className="shrink-0 flex flex-col gap-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-2">
                        <div className="flex items-center gap-2">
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
                {/* ABA MAGIA & DESCRIÇÃO                                     */}
                {/* ========================================================= */}
                {editActiveTab === 'notes' && (
                <div
                  id="edit-stage-4"
                  className="shrink-0 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-violet-200">
                      Extras & Encantamentos
                    </span>
                    <span className="text-[10px] text-white/40 font-mono">
                      Materiais V2, Magia & Notas
                    </span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-white/60">
                      {editingItem.category === 'accessory'
                        ? 'Efeito Estrutural / Extras (Opcional)'
                        : 'Propriedades Mecânicas / Extras (Opcional)'}
                    </label>
                    <input
                      type="text"
                      value={
                        editingItem.category === 'accessory'
                          ? editingItem.effect ?? ''
                          : (editingItem as any).extras ?? ''
                      }
                      onChange={(e) => {
                        if (editingItem.category === 'accessory') {
                          setEditingItem({ ...editingItem, effect: e.target.value });
                        } else {
                          setEditingItem({ ...editingItem, extras: e.target.value } as any);
                        }
                      }}
                      placeholder="Ex: Bloqueio 2 AP, +1 Precisão condicional..."
                      className="bg-black/50 border border-white/10 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                    />
                  </div>

                  {/* Seleção de tags liga/desliga agrupadas e ordenadas por PA */}
                  <div className="flex flex-col gap-2.5 bg-black/40 border border-white/10 rounded-xl p-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        Materiais & Encantamentos
                      </span>
                      <div className="flex flex-wrap items-center gap-1">
                        {(['all', 'Material', 'Aprimoramento', 'Encantamento'] as const).map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setMaterialCategoryFilter(cat)}
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold cursor-pointer border transition-colors ${
                              materialCategoryFilter === cat
                                ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                                : 'bg-white/[0.03] border-white/10 text-white/55 hover:text-white'
                            }`}
                          >
                            {cat === 'all' ? 'Todos' : cat}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="relative">
                      <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/40" />
                      <input
                        type="text"
                        value={materialSearchQuery}
                        onChange={(e) => setMaterialSearchQuery(e.target.value)}
                        placeholder="Filtrar material ou encantamento (ex: Mitral, Flamejante)..."
                        className="w-full min-h-[32px] bg-black/60 border border-white/15 rounded-lg pl-7 pr-2 py-1 text-[11px] text-slate-200 placeholder:text-white/35 focus:outline-none focus:border-amber-400/50"
                      />
                    </div>
                    <div className="max-h-48 overflow-y-auto custom-scrollbar pr-1 flex flex-col gap-2.5">
                      {MATERIAL_GROUP_ORDER.filter(
                        (group) => materialCategoryFilter === 'all' || materialCategoryFilter === group
                      ).map((group) => {
                        const q = materialSearchQuery.trim().toLowerCase();
                        const items = ARSENAL_V2_MATERIALS_EXTRAS.filter((m) => {
                          if (m.category !== group) return false;
                          if (!q) return true;
                          return (
                            m.name.toLowerCase().includes(q) ||
                            m.bruxoRule.toLowerCase().includes(q) ||
                            m.originEffect.toLowerCase().includes(q)
                          );
                        }).sort(
                          (a, b) =>
                            (a.paCost ?? 999) - (b.paCost ?? 999) ||
                            a.name.localeCompare(b.name, 'pt-BR')
                        );
                        if (items.length === 0) return null;

                        const activeStyle =
                          group === 'Encantamento'
                            ? 'bg-violet-500/25 border-violet-400 text-violet-100 shadow-[0_0_10px_rgba(167,139,250,0.22)]'
                            : group === 'Material'
                            ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100 shadow-[0_0_10px_rgba(34,211,238,0.22)]'
                            : 'bg-amber-500/25 border-amber-400 text-amber-100 shadow-[0_0_10px_rgba(245,158,11,0.22)]';
                        const groupTitleColor =
                          group === 'Encantamento'
                            ? 'text-violet-300/85'
                            : group === 'Material'
                            ? 'text-cyan-300/85'
                            : 'text-amber-300/85';

                        return (
                          <div key={`edit_grp_${group}`} className="flex flex-col gap-1.5">
                            <span className={`text-[9px] font-black uppercase tracking-widest ${groupTitleColor}`}>
                              {group}
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {items.map((m) => {
                                const curExtras =
                                  editingItem.category === 'accessory'
                                    ? editingItem.effect ?? ''
                                    : (editingItem as any).extras ?? '';
                                const curMagic = editingItem.magicalEffect ?? '';
                                const isActive = isMaterialExtraActive(m, curExtras, curMagic);
                                return (
                                  <button
                                    key={m.id}
                                    type="button"
                                    aria-pressed={isActive}
                                    onClick={() => {
                                      if (m.category === 'Encantamento') {
                                        setEditingItem({
                                          ...editingItem,
                                          magicalEffect: toggleMaterialExtraText(m, editingItem.magicalEffect ?? ''),
                                        });
                                      } else if (editingItem.category === 'accessory') {
                                        setEditingItem({
                                          ...editingItem,
                                          effect: toggleMaterialExtraText(m, editingItem.effect ?? ''),
                                        });
                                      } else {
                                        setEditingItem({
                                          ...editingItem,
                                          extras: toggleMaterialExtraText(m, (editingItem as any).extras ?? ''),
                                        } as any);
                                      }
                                    }}
                                    title={`${m.category} (${m.paCost} PA) · ${m.originEffect} — ${m.bruxoRule}`}
                                    className={`px-2.5 py-1 rounded-lg border text-[10px] font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
                                      isActive
                                        ? activeStyle
                                        : 'bg-black/45 hover:bg-white/[0.06] border-white/10 text-white/60 hover:text-white'
                                    }`}
                                  >
                                    <span>{m.name}</span>
                                    <span className="text-[9px] font-mono opacity-60">{m.paCost}PA</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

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
                )}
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

      <StorageLocationModal
        item={storageDialogItem}
        storageLocationInput={storageLocationInput}
        setStorageLocationInput={setStorageLocationInput}
        savedStorageLocations={savedStorageLocations}
        formatWeight={formatWeight}
        onClose={() => setStorageDialogItem(null)}
        onRequestRemoveLocation={requestRemoveStorageLocation}
        onRetrieveToBag={retrieveItemFromStorage}
        onSendToStorage={sendItemToStorage}
      />

      <WarehouseModal
        isOpen={isWarehouseModalOpen}
        onClose={() => setIsWarehouseModalOpen(false)}
        readonly={readonly}
        warehouseItems={warehouseItems}
        bagItems={bagItems}
        availableLocations={availableLocations}
        formatWeight={formatWeight}
        onInspectItem={(item) => setSelectedItem(item)}
        onOpenLocationDialog={(item, defaultLoc) => {
          setStorageLocationInput(defaultLoc);
          setStorageDialogItem(item);
        }}
        onRetrieveToBag={retrieveItemFromStorage}
        onEquipFromStorage={equipItemDirectlyFromStorage}
        onRequestDeleteItem={requestDeleteItem}
      />

      <ItemImageConfigModal
        isOpen={Boolean(itemImageModalTarget)}
        initialUrl={itemImageInitialUrl}
        scopeName={
          itemImageModalTarget === 'edit'
            ? editingItem?.name || 'item'
            : newItemName || 'novo-item'
        }
        onClose={() => setItemImageModalTarget(null)}
        onConfirm={handleConfirmItemImageUrl}
      />

      <DiceGrowthModal
        isOpen={Boolean(diceGrowthTarget)}
        onClose={() => setDiceGrowthTarget(null)}
        titleLabel={
          diceGrowthTarget?.field === 'swing'
            ? 'Balanço'
            : diceGrowthTarget?.field === 'thrust'
            ? 'Estocada'
            : 'Projétil'
        }
        currentFormula={(() => {
          if (!diceGrowthTarget) return '1d6';
          if (diceGrowthTarget.mode === 'create') {
            if (diceGrowthTarget.field === 'swing') return weaponSwingDmg;
            if (diceGrowthTarget.field === 'thrust') return weaponThrustDmg;
            return projDmg;
          }
          if (editingItem?.category === 'weapon') {
            return diceGrowthTarget.field === 'swing'
              ? editingItem.swing.damage
              : editingItem.thrust.damage;
          }
          if (editingItem?.category === 'projectile') {
            return editingItem.damage;
          }
          return '1d6';
        })()}
        onSelectFormula={(nextFormula) => {
          if (!diceGrowthTarget) return;
          if (diceGrowthTarget.mode === 'create') {
            if (diceGrowthTarget.field === 'swing') setWeaponSwingDmg(nextFormula);
            else if (diceGrowthTarget.field === 'thrust') setWeaponThrustDmg(nextFormula);
            else setProjDmg(nextFormula);
            return;
          }
          if (editingItem?.category === 'weapon') {
            if (diceGrowthTarget.field === 'swing') {
              setEditingItem({
                ...editingItem,
                swing: { ...editingItem.swing, damage: nextFormula },
              });
            } else {
              setEditingItem({
                ...editingItem,
                thrust: { ...editingItem.thrust, damage: nextFormula },
              });
            }
          } else if (editingItem?.category === 'projectile') {
            setEditingItem({ ...editingItem, damage: nextFormula });
          }
        }}
      />

      <Modal
        isOpen={showCategoryPicker}
        onClose={() => setShowCategoryPicker(false)}
        placement="center"
        maxWidth="2xl"
        zIndexClass="z-[90]"
        theme="amber"
        title="Selecionar Categoria"
        subtitle="Escolha o tipo e os espaços base do equipamento"
        icon={<Grid size={16} />}
      >
        <div className="flex flex-col gap-4 text-xs">
          {(['Armas', 'Projéteis', 'Escudos', 'Armaduras', 'Acessórios', 'Misc'] as const).map((groupName) => {
            const cats = EQUIPMENT_CATEGORIES.filter((c) => c.groupLabel === groupName);
            if (cats.length === 0) return null;
            return (
              <div key={groupName} className="flex flex-col gap-2">
                <div className="flex items-center justify-between border-b border-white/10 pb-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-300/85">
                    {groupName}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {cats.map((cat) => {
                    const isSelected = selectedEquipCategoryKey === cat.key;
                    const CatIcon = cat.icon;
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => handleSelectEquipCategory(cat.key)}
                        className={`min-h-[48px] px-3 py-2 rounded-xl border flex flex-col items-start justify-center gap-0.5 transition-all text-left cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.25)]'
                            : 'bg-black/45 border-white/10 text-white/75 hover:text-white hover:border-amber-400/45 hover:bg-white/[0.05]'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 min-w-0 w-full">
                          <CatIcon
                            size={14}
                            className={isSelected ? 'text-amber-300 shrink-0' : 'text-white/45 shrink-0'}
                          />
                          <span className="text-xs font-bold truncate">{cat.label}</span>
                        </div>
                        <span className="text-[10px] text-white/40 truncate w-full">
                          {cat.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </Modal>

      <Modal
        isOpen={showWeaponsCatalog}
        onClose={() => setShowWeaponsCatalog(false)}
        placement="center"
        maxWidth="3xl"
        zIndexClass="z-[90]"
        theme="amber"
        title="Catálogo de Armas"
        subtitle="Referência completa de armas de 1 mão, 2 mãos e distância"
        icon={<Sword size={16} />}
      >
        <div className="flex flex-col gap-3 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-black/50 border border-white/10">
              {([
                { id: 'all', label: 'Todas' },
                { id: 'arma_1m', label: '1 Mão' },
                { id: 'arma_2m', label: '2 Mãos' },
                { id: 'arma_distancia', label: 'Distância' },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setWeaponsCatalogFilter(tab.id)}
                  className={`min-h-[34px] px-2 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    weaponsCatalogFilter === tab.id
                      ? 'bg-amber-500/25 border border-amber-400/60 text-amber-200'
                      : 'border border-transparent text-white/55 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-56">
              <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                type="text"
                value={weaponsCatalogSearch}
                onChange={(e) => setWeaponsCatalogSearch(e.target.value)}
                placeholder="Buscar arma ou efeito..."
                className="w-full min-h-[36px] bg-black/55 border border-white/15 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-white/35 focus:outline-none focus:border-amber-400/60"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 max-h-[55vh] overflow-y-auto custom-scrollbar pr-1">
            {(['arma_1m', 'arma_2m', 'arma_distancia'] as const)
              .filter((key) => weaponsCatalogFilter === 'all' || weaponsCatalogFilter === key)
              .map((catKey) => {
                const cat = EQUIPMENT_CATEGORIES.find((c) => c.key === catKey);
                if (!cat) return null;
                const q = weaponsCatalogSearch.trim().toLowerCase();
                const weaponsList = cat.presetTemplates.filter((w) => {
                  if (!q) return true;
                  return (
                    cleanItemTitle(w.name).toLowerCase().includes(q) ||
                    (w.effects || '').toLowerCase().includes(q)
                  );
                });
                if (weaponsList.length === 0) return null;

                return (
                  <div key={`wcat_${catKey}`} className="flex flex-col gap-1.5">
                    <div className="text-[10px] font-black uppercase tracking-widest text-amber-300/85 border-b border-white/10 pb-1">
                      {cat.label}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {weaponsList.map((w, idx) => (
                        <div
                          key={`${catKey}_${w.name}_${idx}`}
                          className="p-2.5 rounded-xl bg-black/45 border border-white/10 hover:border-amber-400/35 flex flex-col justify-between gap-2 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="font-bold text-amber-200 truncate">
                                {cleanItemTitle(w.name)}
                              </div>
                              <div className="text-[10px] text-white/50 font-mono">
                                {formatWeight(w.weight)} · Alc {w.reach || '1'} · Res {w.resistance ?? 10} · Dur {w.durability ?? 8}
                              </div>
                            </div>
                            {!readonly && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedEquipCategoryKey(catKey);
                                  setNewCategory(cat.kind);
                                  setNewItemSlot(cat.defaultSlot);
                                  setNewItemSlots(
                                    catKey === 'arma_2m' ? ['main_hand', 'off_hand'] : [cat.defaultSlot]
                                  );
                                  applyPresetTemplate(w, cat.kind);
                                  setCreateActiveTab('base');
                                  setShowWeaponsCatalog(false);
                                  setIsAddModalOpen(true);
                                }}
                                className="min-h-[32px] px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 text-[10px] font-bold shrink-0 cursor-pointer transition-colors"
                              >
                                Usar
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono">
                            <div className="px-2 py-1 rounded-lg bg-white/[0.03] border border-white/10">
                              <span className="text-amber-300/80 font-bold">BAL </span>
                              <span className="text-white font-bold">{w.swingDmg || '—'}</span>
                              <span className="text-white/45"> · {(w.swingType || 'cor').toUpperCase()} · {w.swingAP ?? 5}AP · {w.swingPre !== undefined ? (w.swingPre >= 0 ? `+${w.swingPre}` : w.swingPre) : '+0'}</span>
                            </div>
                            <div className="px-2 py-1 rounded-lg bg-white/[0.03] border border-white/10">
                              <span className="text-cyan-300/80 font-bold">EST </span>
                              <span className="text-white font-bold">{w.thrustDmg || '—'}</span>
                              <span className="text-white/45"> · {(w.thrustType || 'per').toUpperCase()} · {w.thrustAP ?? 5}AP · {w.thrustPre !== undefined ? (w.thrustPre >= 0 ? `+${w.thrustPre}` : w.thrustPre) : '+0'}</span>
                            </div>
                          </div>

                          {w.effects && (
                            <p className="text-[10px] text-white/45 leading-snug line-clamp-2">
                              {w.effects}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </Modal>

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
