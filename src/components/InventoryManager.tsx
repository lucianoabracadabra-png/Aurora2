import {useInventoryFormState} from '../hooks/useInventoryFormState';
import {CreateItemFormBody} from './inventory/CreateItemFormBody';
import {EditItemFormBody} from './inventory/EditItemFormBody';
import {ItemFormTabs} from './inventory/ItemFormTabs';
import {selectEquippedBySlot,summarizeInventoryLoad,selectStorageLocations,selectBagItems,type BagPreferences} from '../utils/inventorySelectors';
import {calculateItemCreationPA} from '../utils/itemCreationPA';
import {buildInventoryItem,commitInventoryItem,convertEditingItemCategory,normalizeEditedItem} from '../utils/inventoryItemDraft';
import {useDialogFocus} from '../utils/useDialogFocus';
import {DeferredDialog} from './ui/DeferredDialog';
import {EquipmentPanel} from './inventory/EquipmentPanel';
import {CurrencyPanel} from './inventory/CurrencyPanel';
import {sendToStorage,retrieveFromStorage,relocateStoredItem,equipInventoryItem,unequipInventoryItem,removeInventoryItem,changeQuantity,changeDurability,clampDurability,applyMoneyMovement} from '../utils/inventoryOperations';
import React, { useState, useMemo, useEffect, useRef, lazy, Suspense } from 'react';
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
  Table2,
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
import {FeedbackState} from './ui/FeedbackState';
const ItemsCatalogModal=lazy(()=>import('./inventory/ItemsCatalogModal').then(m=>({default:m.ItemsCatalogModal})));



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


const bagPreferences=new Map<string,BagPreferences>();
type Props = {
  preferenceScope?:string;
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
  preferenceScope,
  inventory,
  onUpdateInventory:applyInventoryUpdate,
  readonly,
  onRollDamage,
  onOpenCraftingGuide
}) => {
  const onUpdateInventory:Props['onUpdateInventory']=updater=>{if(!readonly)applyInventoryUpdate(updater)};
  // Estados de navegação e filtros
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<BagPreferences['category']>(()=>preferenceScope?bagPreferences.get(preferenceScope)?.category??'all':'all');
  const [searchQuery, setSearchQuery] = useState(()=>preferenceScope?bagPreferences.get(preferenceScope)?.query??'':'');
  const [bagViewMode, setBagViewMode] = useState<BagPreferences['mode']>(()=>preferenceScope?bagPreferences.get(preferenceScope)?.mode??'grid':'grid');
  const [sortOption, setSortOption] = useState<BagPreferences['sort']>(()=>preferenceScope?bagPreferences.get(preferenceScope)?.sort??'default':'default');
  useEffect(()=>{if(!preferenceScope)return;bagPreferences.set(preferenceScope,{category:activeCategoryFilter,query:searchQuery,mode:bagViewMode,sort:sortOption});if(bagPreferences.size>50)bagPreferences.delete(bagPreferences.keys().next().value!)},[preferenceScope,activeCategoryFilter,searchQuery,bagViewMode,sortOption]);
  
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
  const forms=useInventoryFormState();
  const {showPaQuickTable,setShowPaQuickTable,isAddModalOpen,setIsAddModalOpen,createActiveTab,setCreateActiveTab,showCategoryPicker,setShowCategoryPicker,showItemsCatalog,setShowItemsCatalog,presetSearchQuery,setPresetSearchQuery,materialSearchQuery,setMaterialSearchQuery,materialCategoryFilter,setMaterialCategoryFilter,newCategory,setNewCategory,newGeneralItemType,setNewGeneralItemType,newItemName,setNewItemName,newItemSlot,setNewItemSlot,newItemSlots,setNewItemSlots,showAllCreateSlots,setShowAllCreateSlots,newItemWeight,setNewItemWeight,newItemMechanicalWeight,setNewItemMechanicalWeight,newItemSize,setNewItemSize,newItemDestination,setNewItemDestination,newItemStorageLocation,setNewItemStorageLocation,newItemQuantity,setNewItemQuantity,newItemExtras,setNewItemExtras,newItemMagicalEffect,setNewItemMagicalEffect,newItemDesc,setNewItemDesc,newItemImageUrl,setNewItemImageUrl,newItemStars,setNewItemStars,newItemPaSpent,setNewItemPaSpent,ignoreMagicInPA,setIgnoreMagicInPA,allowDrawbacksInRandomizer,setAllowDrawbacksInRandomizer,magicPaReserve,setMagicPaReserve,accessoryManualPa,setAccessoryManualPa,newItemCustomValues,setNewItemCustomValues,weaponThrustDmg,setWeaponThrustDmg,weaponThrustType,setWeaponThrustType,weaponThrustAP,setWeaponThrustAP,weaponThrustPre,setWeaponThrustPre,weaponSwingDmg,setWeaponSwingDmg,weaponSwingType,setWeaponSwingType,weaponSwingAP,setWeaponSwingAP,weaponSwingPre,setWeaponSwingPre,weaponReach,setWeaponReach,weaponResistance,setWeaponResistance,weaponDurability,setWeaponDurability,armorSlashing,setArmorSlashing,armorBludgeoning,setArmorBludgeoning,armorPiercing,setArmorPiercing,armorCoverage,setArmorCoverage,armorResistance,setArmorResistance,armorDurability,setArmorDurability,projDmg,setProjDmg,projType,setProjType,projAP,setProjAP,projPre,setProjPre,editingItem,setEditingItem,editActiveTab,setEditActiveTab,showAllEditSlots,setShowAllEditSlots,diceGrowthTarget,setDiceGrowthTarget,createModalBodyRef,editModalBodyRef,selectedEquipCategoryKey,setSelectedEquipCategoryKey}=forms;

  // Camadas de modais para os portais inline (somente o modal do topo fecha no Esc / backdrop)
  const inspectLayer = useModalLayer(Boolean(selectedItem), 70);
  const slotPickerLayer = useModalLayer(Boolean(slotPickerTarget), 70);
  const addModalLayer = useModalLayer(isAddModalOpen, 75);
  const editModalLayer = useModalLayer(Boolean(editingItem), 75);
  const inspectDialogRef=useRef<HTMLDivElement>(null),slotDialogRef=useRef<HTMLDivElement>(null),addDialogRef=useRef<HTMLDivElement>(null),editDialogRef=useRef<HTMLDivElement>(null);
  useDialogFocus(Boolean(selectedItem),inspectDialogRef,inspectLayer.isTopLayer);
  useDialogFocus(Boolean(slotPickerTarget),slotDialogRef,slotPickerLayer.isTopLayer);
  useDialogFocus(isAddModalOpen,addDialogRef,addModalLayer.isTopLayer);
  useDialogFocus(Boolean(editingItem),editDialogRef,editModalLayer.isTopLayer);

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

  // Inspect the current inventory snapshot, not stale copies after quantity/slot changes.
  useEffect(()=>{setSelectedItem(prev=>prev?(allItems.find(it=>it.id===prev.id&&it.category===prev.category)??null):null)},[allItems]);

  // Mapa de itens atualmente equipados em cada Slot (suporta multi-slot)
  const equippedBySlot=useMemo(()=>selectEquippedBySlot(weapons,armors,projectiles,accessories,generalItems),[weapons,armors,projectiles,accessories,generalItems]);

  // Resumo de carga e defesas ativas
  const {totalWeightG,equippedWeightG,storedWeightG,warehouseWeightG,activeDefense}=useMemo(()=>summarizeInventoryLoad(allItems),[allItems]);

  // Itens guardados no Armazém / Depósito (isentos do peso da carga)
  const warehouseItems = useMemo(() => {
    return allItems.filter(item => item.stored === true);
  }, [allItems]);

  // Locais conhecidos onde há itens guardados ou salvos
  const availableLocations=useMemo(()=>selectStorageLocations(warehouseItems,savedStorageLocations),[warehouseItems,savedStorageLocations]);

  const formatWeight = (g: number) => {
    if (g >= 1000) {
      return `${(g / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 })} kg`;
    }
    return `${g} g`;
  };

  // Filtragem e Ordenação da Mochila WoW (apenas itens NÃO armazenados no Armazém)
  const bagItems=useMemo(()=>selectBagItems(allItems,activeCategoryFilter,searchQuery,sortOption),[allItems,activeCategoryFilter,searchQuery,sortOption]);

  // Ações de Armazenamento / Depósito
  const sendItemToStorage = (item: AnyItem, targetLocation: string = 'Carroça') => {
    const finalLocation = targetLocation.trim() || 'Carroça';
    addStorageLocation(finalLocation);
    onUpdateInventory(prev => sendToStorage(prev,item.id,finalLocation));

    if (selectedItem?.id === item.id) {
      setSelectedItem(prev => prev ? { ...prev, stored: true, storageLocation: finalLocation, location: finalLocation, equipped: false } : null);
    }
    setStorageDialogItem(null);
  };

  const retrieveItemFromStorage = (item: AnyItem) => {
    onUpdateInventory(prev => retrieveFromStorage(prev,item.id));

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
    onUpdateInventory(prev => equipInventoryItem(prev,item.id,targetSlots));

    if (selectedItem?.id === item.id) {
      setSelectedItem(prev => prev ? { ...prev, equipped: true, slot: primarySlot, slots: targetSlots, stored: false, storageLocation:undefined, location: 'Equipado' } : null);
    }
  };

  const updateItemStorageLocation = (item: AnyItem, newLoc: string) => {
    const finalLocation = newLoc.trim() || 'Armazém';
    addStorageLocation(finalLocation);
    onUpdateInventory(prev => relocateStoredItem(prev,item.id,finalLocation));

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

    onUpdateInventory(prev => equipInventoryItem(prev,item.id,targetSlots));

    setSlotPickerTarget(null);
    if (selectedItem?.id === item.id) {
      setSelectedItem(prev => prev ? { ...prev, equipped: true, stored: false, storageLocation: undefined, slot: primarySlot, slots: targetSlots, location: 'Equipado' } : null);
    }
  };

  const unequipItem = (item: AnyItem) => {
    onUpdateInventory(prev => unequipInventoryItem(prev,item.id));

    if (selectedItem?.id === item.id) {
      setSelectedItem(prev => prev ? { ...prev, equipped: false, location: 'Mochila', stored:false, storageLocation:undefined } : null);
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
    onUpdateInventory(prev => removeInventoryItem(prev,item));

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
    onUpdateInventory(prev => changeQuantity(prev,item,delta));
  };

  const setArmorDurabilityValue = (armorId: string, nextValue: number) => {
    if(!Number.isFinite(nextValue))return;
    onUpdateInventory(prev=>changeDurability(prev,'armor',armorId,nextValue));
    setSelectedItem(prev=>prev?.id===armorId&&prev.category==='armor'?{...prev,durabilityCurrent:clampDurability(nextValue,prev.durabilityMax??8)}:prev);
  };

  const adjustArmorDurability = (armorId: string, delta: number) => {
    const target = armors.find(a => a.id === armorId);
    if (!target) return;
    const current = target.durabilityCurrent ?? target.durabilityMax ?? 8;
    setArmorDurabilityValue(armorId, current + delta);
  };

  const setWeaponDurabilityValue = (weaponId: string, nextValue: number) => {
    if(!Number.isFinite(nextValue))return;
    onUpdateInventory(prev=>changeDurability(prev,'weapon',weaponId,nextValue));
    setSelectedItem(prev=>prev?.id===weaponId&&prev.category==='weapon'?{...prev,durabilityMax:Math.max(0,prev.durabilityMax??10),durabilityCurrent:clampDurability(nextValue,prev.durabilityMax??10)}:prev);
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
    const type=delta>0?'income':'expense',amount=Math.abs(delta),timestamp=Date.now();
    const label=coin==='gold'?'Ouro':coin==='silver'?'Prata':'Cobre';
    const movement={gold:0,silver:0,copper:0,[coin]:amount,type,coin,amount,reason:reason||(type==='income'?'Incremento de ':'Decremento de ')+label,id:`tx_${timestamp}_${Math.random().toString(36).slice(2,7)}`,timestamp} as const;
    onUpdateInventory(prev=>applyMoneyMovement(prev,movement));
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

    const timestamp=Date.now(),parts=[g>0?`${g} O`:'',s>0?`${s} P`:'',c>0?`${c} C`:''].filter(Boolean);
    const movement={gold:g,silver:s,copper:c,type:isInc?'income':'expense',reason:moveReason.trim()||`${isInc?'Entrada':'Saída'}: ${parts.join(', ')}`,id:`tx_${timestamp}_${Math.random().toString(36).slice(2,6)}`,timestamp} as const;
    onUpdateInventory(prev=>applyMoneyMovement(prev,movement));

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
  const paCalcState=useMemo(()=>calculateItemCreationPA({selectedEquipCategoryKey,weaponThrustDmg,weaponThrustAP,weaponThrustPre,weaponSwingDmg,weaponSwingAP,weaponSwingPre,weaponReach,weaponResistance,weaponDurability,armorSlashing,armorBludgeoning,armorPiercing,armorCoverage,armorResistance,armorDurability,newItemStars,accessoryManualPa,ignoreMagicInPA,magicPaReserve,newItemPaSpent}),[selectedEquipCategoryKey,weaponThrustDmg,weaponThrustAP,weaponThrustPre,weaponSwingDmg,weaponSwingAP,weaponSwingPre,weaponReach,weaponResistance,weaponDurability,armorSlashing,armorBludgeoning,armorPiercing,armorCoverage,armorResistance,armorDurability,newItemStars,accessoryManualPa,ignoreMagicInPA,magicPaReserve,newItemPaSpent]);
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
    const item=buildInventoryItem({newCategory,newGeneralItemType,newItemName,newItemSlot,newItemSlots,newItemWeight,newItemMechanicalWeight,newItemSize,newItemDestination,newItemStorageLocation,newItemQuantity,newItemExtras,newItemMagicalEffect,newItemDesc,newItemImageUrl,newItemStars,newItemCustomValues,weaponThrustDmg,weaponThrustType,weaponThrustAP,weaponThrustPre,weaponSwingDmg,weaponSwingType,weaponSwingAP,weaponSwingPre,weaponReach,weaponResistance,weaponDurability,armorSlashing,armorBludgeoning,armorPiercing,armorCoverage,armorResistance,armorDurability,projDmg,projType,projAP,projPre},id,equippedBySlot);
    if(item.stored&&item.storageLocation)addStorageLocation(item.storageLocation);
    onUpdateInventory(prev=>commitInventoryItem(prev,item,false));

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


  const handleSaveEditedItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const normalizedItem=normalizeEditedItem(editingItem,equippedBySlot);
    if(normalizedItem.stored&&normalizedItem.storageLocation)addStorageLocation(normalizedItem.storageLocation);
    onUpdateInventory(prev=>commitInventoryItem(prev,normalizedItem,true));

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

  return (
    <div className="flex flex-col gap-6 w-full relative">
      {/* ========================================================================= */}
      {/* 1. SEÇÃO DE ESPAÇOS DE EQUIPAMENTO (DOIS PILARES + 4 SLOTS ETC)           */}
      {/* ========================================================================= */}
      <EquipmentPanel equippedBySlot={equippedBySlot} equippedWeightG={equippedWeightG} formatWeight={formatWeight} renderSlotCard={renderSlotCard}/>
      {/* ========================================================================= */}
      {/* 2. BOLSA DE RIQUEZAS (POSICIONADA SEPARADA ENTRE INVENTÁRIO E MOCHILA)     */}
      {/* ========================================================================= */}
      <CurrencyPanel normalizedCurrency={normalizedCurrency} readonly={readonly} onMove={()=>{setMoveOpType('income');setIsCurrencyModalOpen(true)}} onHistory={()=>setIsHistoryModalOpen(true)}/>
      {/* ========================================================================= */}
      {/* 3. MOCHILA DE ITENS (GRID DE CAIXINHAS AO ESTILO WOW)                       */}
      {/* ========================================================================= */}
      <div id="inv-mochila" className="cosmic-section-e scroll-mt-6 snap-start bg-[#050508]/40 backdrop-blur-xl border border-white/10 rounded-[2rem] p-5 sm:p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)] flex flex-col gap-5 transition-all duration-300">
        {/* Cabeçalho da Mochila (Título, Carga e + Novo Item na mesma linha) */}
        <div className="flex items-center justify-between gap-2 sm:gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 min-w-0">
            <Backpack size={18} className="text-amber-400 shrink-0 drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
            <h3 className="cosmic-dialog-title text-xs sm:text-sm font-bold text-slate-100 uppercase tracking-wider truncate">
              Mochila
              <span className="hidden sm:inline"> do Aventureiro</span>
            </h3>
          </div>

          <div className="bg-black/50 border border-white/10 rounded-xl px-2.5 sm:px-3 py-1 sm:py-1.5 flex flex-col items-end shrink-0">
            <span className="text-[9px] uppercase font-bold text-white/40 whitespace-nowrap">
              Carga na Mochila
            </span>
            <span className="text-xs font-mono font-bold text-sky-300 whitespace-nowrap">
              {formatWeight(storedWeightG)}
            </span>
          </div>

          {!readonly && (
            <button
              type="button"
              onClick={openCreateItemModal}
              className="flex items-center gap-1 sm:gap-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-xl px-2.5 sm:px-3.5 py-2 text-[11px] sm:text-xs font-bold transition-all shadow-[0_0_15px_rgba(245,158,11,0.15)] cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Plus size={14} />
              <span>Novo Item</span>
            </button>
          )}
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
              <div className="cosmic-state cosmic-section-c bg-black/30 border border-white/5 rounded-2xl p-8 text-center text-white/40 text-xs">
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
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200 cosmic-overlay cosmic-legacy-dialog"
          ref={inspectDialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Detalhes do item" data-cosmic-theme="amber"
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
                className="cosmic-close text-white/40 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 cosmic-overlay cosmic-legacy-dialog"
          ref={slotDialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Equipar item" data-cosmic-theme="amber"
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
            <div className="cosmic-dialog-header flex items-center justify-between border-b border-white/10 px-5 py-4 shrink-0 bg-white/[0.02]">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <ArrowRightLeft size={16} />
                <span>
                  Equipar no Espaço: {EQUIPMENT_SLOTS.find(s => s.id === slotPickerTarget)?.label}
                </span>
              </div>
              <button onClick={() => setSlotPickerTarget(null)} className="cosmic-close text-white/40 hover:text-white p-1 rounded-lg cursor-pointer">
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
            
            <div className="cosmic-dialog-footer flex items-center justify-end p-3 sm:p-4 border-t border-white/10 shrink-0 bg-black/40">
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
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 cosmic-overlay cosmic-legacy-dialog"
          ref={addDialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Criar item" data-cosmic-theme="amber"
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
            <div className="cosmic-dialog-header flex items-center justify-between border-b border-white/10 px-5 py-4 shrink-0 bg-white/[0.02]">
              <div className="flex items-center gap-2.5 text-amber-400 font-bold text-sm">
                <Plus size={18} className="stroke-[2.5]" />
                <span className="cosmic-dialog-title uppercase tracking-wider">Novo Item</span>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="cosmic-close text-white/40 hover:text-white p-1 rounded-lg cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateNewItem} className="flex-1 min-h-0 flex flex-col overflow-hidden">
              {/* ABAS REAIS DO MODAL DE CRIAÇÃO (SEM NÚMEROS) */}
              <ItemFormTabs activeTab={createActiveTab} onChange={setCreateActiveTab} bodyRef={createModalBodyRef} label="Etapas de criação do item"/>

              <div
                ref={createModalBodyRef}
                className="flex-1 min-h-0 overflow-y-auto scroll-smooth p-4 sm:p-6 flex flex-col gap-4 custom-scrollbar"
              >
                <CreateItemFormBody forms={forms} savedStorageLocations={savedStorageLocations} openItemImageModal={openItemImageModal} applyPresetTemplate={applyPresetTemplate} paCalcState={paCalcState} handleRandomizeProperties={handleRandomizeProperties}/>
              </div>

              {/* BOTÕES DE AÇÃO FIXADOS NO RODAPÉ */}
              <div className="cosmic-dialog-footer flex items-center justify-end gap-2 p-3 sm:p-4 border-t border-white/10 shrink-0 bg-black/40">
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
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 cosmic-overlay cosmic-legacy-dialog"
          ref={editDialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Editar item" data-cosmic-theme="amber"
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
            <div className="cosmic-dialog-header flex items-center justify-between border-b border-white/10 px-5 py-4 shrink-0 bg-white/[0.02]">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <Edit3 size={16} />
                <span className="cosmic-dialog-title uppercase tracking-wider">Editar Item</span>
              </div>
              <button onClick={() => setEditingItem(null)} className="cosmic-close text-white/40 hover:text-white p-1 rounded-lg cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEditedItem} className="flex-1 min-h-0 flex flex-col overflow-hidden text-xs">
              {/* ABAS REAIS DO MODAL DE EDIÇÃO (SEM NÚMEROS) */}
              <ItemFormTabs activeTab={editActiveTab} onChange={setEditActiveTab} bodyRef={editModalBodyRef} label="Etapas de edição do item"/>

              <div
                ref={editModalBodyRef}
                className="flex-1 min-h-0 overflow-y-auto scroll-smooth p-4 sm:p-6 flex flex-col gap-4 custom-scrollbar"
              >
                <EditItemFormBody forms={forms} editingItem={editingItem} savedStorageLocations={savedStorageLocations} openItemImageModal={openItemImageModal}/>
              </div>

              <div className="cosmic-dialog-footer flex items-center justify-end gap-2 p-3 sm:p-4 border-t border-white/10 shrink-0 bg-black/40">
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

      <DeferredDialog open={showItemsCatalog} onClose={()=>setShowItemsCatalog(false)} title="Catálogo de Itens" theme="amber"><ItemsCatalogModal
        isOpen={showItemsCatalog}
        onClose={() => setShowItemsCatalog(false)}
        readonly={readonly}
        onUseCatalogEntry={(entry) => {
          setSelectedEquipCategoryKey(entry.categoryKey);
          setNewCategory(entry.kind);
          setNewItemSlot(entry.slots[0] || 'etc_1');
          setNewItemSlots(entry.slots);
          applyPresetTemplate(entry.preset, entry.kind);
          setCreateActiveTab('base');
          setShowItemsCatalog(false);
          setIsAddModalOpen(true);
        }}
      /></DeferredDialog>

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
