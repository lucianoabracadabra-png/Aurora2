import {inventoryDraftJournal,itemFingerprint,canApplyEdit,currentInventoryItem} from '../utils/inventoryDraftJournal';
import {BagPanel} from './inventory/BagPanel';
import {ItemDetailsCard} from './inventory/ItemDetailsCard';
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
import React, { useState, useMemo, useEffect, useLayoutEffect, useRef, lazy, Suspense } from 'react';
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

export const InventoryManager:React.FC<Props> = props=><InventoryManagerInstance key={props.preferenceScope??'unscoped'} {...props}/>;
const InventoryManagerInstance: React.FC<Props> = ({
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
  const forms=useInventoryFormState(preferenceScope,readonly);
  const editBaseRef=useRef<{id:string;base:string;initial:string}|null>(null);
  const [pendingEdit,setPendingEdit]=useState<{item:AnyItem;base:string}|null>(null);
  const [formConflict,setFormConflict]=useState('');
  const [recoveredEdit,setRecoveredEdit]=useState(false);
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
    if(readonly)return;
    const finalLocation = targetLocation.trim() || 'Carroça';
    addStorageLocation(finalLocation);
    onUpdateInventory(prev => sendToStorage(prev,item.id,finalLocation));

    if (selectedItem?.id === item.id) {
      setSelectedItem(prev => prev ? { ...prev, stored: true, storageLocation: finalLocation, location: finalLocation, equipped: false } : null);
    }
    setStorageDialogItem(null);
  };

  const retrieveItemFromStorage = (item: AnyItem) => {
    if(readonly)return;
    onUpdateInventory(prev => retrieveFromStorage(prev,item.id));

    if (selectedItem?.id === item.id) {
      setSelectedItem(prev => prev ? { ...prev, stored: false, equipped: false, storageLocation: undefined, location: 'Mochila' } : null);
    }
    setStorageDialogItem(null);
  };

  // Equipar diretamente do armazém no personagem (suporta multi-slot):
  // Se já havia itens equipados nos slots alvo, eles vão para a MOCHILA (não para o armazém)
  const equipItemDirectlyFromStorage = (item: AnyItem) => {
    if(readonly)return;
    const targetSlots = getItemSlots(item);
    const primarySlot = targetSlots[0];
    onUpdateInventory(prev => equipInventoryItem(prev,item.id,targetSlots));

    if (selectedItem?.id === item.id) {
      setSelectedItem(prev => prev ? { ...prev, equipped: true, slot: primarySlot, slots: targetSlots, stored: false, storageLocation:undefined, location: 'Equipado' } : null);
    }
  };

  const updateItemStorageLocation = (item: AnyItem, newLoc: string) => {
    if(readonly)return;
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
    if(readonly)return;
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
    if(readonly)return;
    onUpdateInventory(prev => unequipInventoryItem(prev,item.id));

    if (selectedItem?.id === item.id) {
      setSelectedItem(prev => prev ? { ...prev, equipped: false, location: 'Mochila', stored:false, storageLocation:undefined } : null);
    }
  };

  const toggleEquipAuto = (item: AnyItem) => {
    if(readonly)return;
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
    if(readonly)return;
    onUpdateInventory(prev => removeInventoryItem(prev,item));

    if (selectedItem?.id === item.id) setSelectedItem(null);
    if (hoveredTooltip?.type === 'item' && hoveredTooltip.item.id === item.id) {
      setHoveredTooltip(null);
    }
  };

  const requestDeleteItem = (item: AnyItem) => {
    if(readonly)return;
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
    if(readonly)return;
    setCreateActiveTab('base');
    setShowCategoryPicker(false);
    setPresetSearchQuery('');
    setIsAddModalOpen(true);
  };

  const openEditItemModal = (item: AnyItem) => {
    if(readonly)return;
    const current=currentInventoryItem(inventory,item.id);if(!current)return;
    const base=itemFingerprint(current);
    const initial={...current,name:cleanItemTitle(current.name)} as AnyItem;
    const draft=inventoryDraftJournal.readEdit(preferenceScope,current.id);
    if(draft&&draft.base!==base){
      setConfirmDialog({title:'Rascunho em conflito',itemName:current.name,message:<>O item foi alterado desde a abertura do rascunho. A versão atual está protegida. Deseja descartar o rascunho antigo e editar a versão atual?</>,confirmLabel:'Descartar rascunho',onConfirm:()=>{inventoryDraftJournal.clearEdit(preferenceScope,current.id);openEditItemModal(current)}});
      return;
    }
    editBaseRef.current={id:current.id,base,initial:itemFingerprint(initial)};
    setFormConflict('');setRecoveredEdit(Boolean(draft));setShowAllEditSlots(false);setEditActiveTab('base');
    setEditingItem(draft?.item??initial);
  };
  useLayoutEffect(()=>{
    const base=editBaseRef.current;if(!editingItem||readonly||!base||base.id!==editingItem.id)return;
    if(itemFingerprint(editingItem)!==base.initial)inventoryDraftJournal.writeEdit(preferenceScope,base.base,editingItem);
    else inventoryDraftJournal.clearEdit(preferenceScope,editingItem.id);
  },[editingItem,preferenceScope,readonly]);
  useEffect(()=>{
    if(!pendingEdit)return;
    const latest=currentInventoryItem(inventory,pendingEdit.item.id);
    if(latest&&itemFingerprint(latest)===itemFingerprint(pendingEdit.item)){
      inventoryDraftJournal.clearEdit(preferenceScope,pendingEdit.item.id);
      editBaseRef.current=null;
      if(selectedItem?.id===latest.id)setSelectedItem(latest);
      setEditingItem(null);setShowAllEditSlots(false);setFormConflict('');
    }else setFormConflict('Edição não aplicada: o item mudou ou não está mais disponível. Seu rascunho foi preservado.');
    setPendingEdit(null);
  },[pendingEdit,inventory,preferenceScope]);

  const clearBagLongPress = () => {
    if (bagLongPressTimerRef.current) {
      clearTimeout(bagLongPressTimerRef.current);
      bagLongPressTimerRef.current = null;
    }
    bagLongPressOriginRef.current = null;
  };

  useEffect(()=>()=>{if(bagLongPressTimerRef.current)clearTimeout(bagLongPressTimerRef.current)},[]);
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
    if (readonly || !newItemName.trim()) return;

    const id = `${newCategory[0]}_${Math.random().toString(36).substring(7)}`;
    const item=buildInventoryItem({newCategory,newGeneralItemType,newItemName,newItemSlot,newItemSlots,newItemWeight,newItemMechanicalWeight,newItemSize,newItemDestination,newItemStorageLocation,newItemQuantity,newItemExtras,newItemMagicalEffect,newItemDesc,newItemImageUrl,newItemStars,newItemCustomValues,weaponThrustDmg,weaponThrustType,weaponThrustAP,weaponThrustPre,weaponSwingDmg,weaponSwingType,weaponSwingAP,weaponSwingPre,weaponReach,weaponResistance,weaponDurability,armorSlashing,armorBludgeoning,armorPiercing,armorCoverage,armorResistance,armorDurability,projDmg,projType,projAP,projPre},id,equippedBySlot);
    if(item.stored&&item.storageLocation)addStorageLocation(item.storageLocation);
    onUpdateInventory(prev=>commitInventoryItem(prev,item,false));
    forms.clearCreationDraft();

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
    if (readonly || !editingItem || pendingEdit) return;
    const base=editBaseRef.current;
    if(!base||base.id!==editingItem.id||!canApplyEdit(inventory,editingItem.id,base.base)){
      setFormConflict('O item foi alterado ou removido. Seu rascunho foi preservado; nenhuma alteração foi aplicada.');return;
    }
    const normalizedItem=normalizeEditedItem(editingItem,equippedBySlot);
    if(normalizedItem.stored&&normalizedItem.storageLocation)addStorageLocation(normalizedItem.storageLocation);
    setPendingEdit({item:normalizedItem,base:base.base});
    onUpdateInventory(prev=>canApplyEdit(prev,normalizedItem.id,base.base)?commitInventoryItem(prev,normalizedItem,true):prev);
  };

  // ---------------------------------------------------------------------------
  // COMPONENTE: CONTEÚDO DETALHADO DO CARD DO ITEM (TOOLTIP / INSPEÇÃO)
  // ---------------------------------------------------------------------------
  const renderItemDetailsCard=(item:AnyItem,isFloatingPreview=false)=><ItemDetailsCard item={item} isFloatingPreview={isFloatingPreview} readonly={readonly} onRollDamage={onRollDamage} adjustWeaponDurability={adjustWeaponDurability} setWeaponDurabilityValue={setWeaponDurabilityValue} adjustArmorDurability={adjustArmorDurability} setArmorDurabilityValue={setArmorDurabilityValue} adjustQuantity={adjustQuantity} formatWeight={formatWeight} retrieveItemFromStorage={retrieveItemFromStorage} toggleEquipAuto={toggleEquipAuto} setStorageLocationInput={setStorageLocationInput} setStorageDialogItem={setStorageDialogItem} openEditItemModal={openEditItemModal} requestDeleteItem={requestDeleteItem}/>;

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
      <BagPanel activeCategoryFilter={activeCategoryFilter} setActiveCategoryFilter={setActiveCategoryFilter} searchQuery={searchQuery} setSearchQuery={setSearchQuery} bagViewMode={bagViewMode} setBagViewMode={setBagViewMode} sortOption={sortOption} setSortOption={setSortOption} selectedItem={selectedItem} setSelectedItem={setSelectedItem} setHoveredTooltip={setHoveredTooltip} setIsWarehouseModalOpen={setIsWarehouseModalOpen} setStorageDialogItem={setStorageDialogItem} setStorageLocationInput={setStorageLocationInput} bagLongPressTriggeredIdRef={bagLongPressTriggeredIdRef} generalItems={generalItems} weapons={weapons} armors={armors} projectiles={projectiles} accessories={accessories} allItems={allItems} warehouseItems={warehouseItems} formatWeight={formatWeight} bagItems={bagItems} bagSlotsArray={bagSlotsArray} toggleEquipAuto={toggleEquipAuto} openCreateItemModal={openCreateItemModal} clearBagLongPress={clearBagLongPress} startBagLongPress={startBagLongPress} moveBagLongPress={moveBagLongPress} handleItemMouseMove={handleItemMouseMove} handleMouseLeave={handleMouseLeave} storedWeightG={storedWeightG} readonly={readonly}/>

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
                {forms.recoveredCreation&&<p role="status" className="text-xs text-amber-200">Rascunho recuperado desta ficha.</p>}
                <CreateItemFormBody forms={forms} savedStorageLocations={savedStorageLocations} openItemImageModal={openItemImageModal} applyPresetTemplate={applyPresetTemplate} paCalcState={paCalcState} handleRandomizeProperties={handleRandomizeProperties}/>
              </div>

              {/* BOTÕES DE AÇÃO FIXADOS NO RODAPÉ */}
              <div className="cosmic-dialog-footer flex items-center justify-end gap-2 p-3 sm:p-4 border-t border-white/10 shrink-0 bg-black/40">
                <button
                  type="button"
                  onClick={()=>{if(window.confirm('Descartar as alterações não salvas deste formulário?'))forms.discardCreationDraft()}}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
                >
                  Descartar rascunho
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
                {recoveredEdit&&<p role="status" className="text-xs text-amber-200">Rascunho recuperado deste item.</p>}
                {formConflict&&<p role="alert" className="text-xs text-rose-300">{formConflict}</p>}
                <EditItemFormBody forms={forms} editingItem={editingItem} savedStorageLocations={savedStorageLocations} openItemImageModal={openItemImageModal}/>
              </div>

              <div className="cosmic-dialog-footer flex items-center justify-end gap-2 p-3 sm:p-4 border-t border-white/10 shrink-0 bg-black/40">
                <button
                  type="button"
                  onClick={()=>{if(editingItem&&window.confirm('Descartar o rascunho de edição?')){inventoryDraftJournal.clearEdit(preferenceScope,editingItem.id);setEditingItem(null)}}}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
                >
                  Descartar rascunho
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
