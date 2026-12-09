import {inventoryDraftJournal,type CreationDraftSnapshot} from '../utils/inventoryDraftJournal';
import {useState,useRef,useLayoutEffect} from 'react';
import type {GeneralItem,EquipmentSlot,MechanicalWeight,ItemCustomValue} from '../types';
import type {AnyItem,EquipmentCategoryKey} from '../utils/inventoryCatalog';
/** State belongs to one inventory instance; auxiliary dialogs share this controller. */
export function useInventoryFormState(scope:string|undefined,readonly:boolean){
  const [restoredCreation]=useState(()=>inventoryDraftJournal.readCreate(scope));
  const creationIdRef=useRef(restoredCreation?.creationId??crypto.randomUUID());
  const [recoveredCreation,setRecoveredCreation]=useState(Boolean(restoredCreation));
  const [creationDraftStatus,setCreationDraftStatus]=useState(()=>inventoryDraftJournal.createStatus(scope));
  const [showPaQuickTable, setShowPaQuickTable] = useState(false);

  // Modal de Adicionar Novo Item (Ponto Zero V2 = 3★ Comum, 0 PA)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [createActiveTab, setCreateActiveTab] = useState<'base' | 'stats' | 'quality' | 'notes'>('base');
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showItemsCatalog, setShowItemsCatalog] = useState(false);
  const [presetSearchQuery, setPresetSearchQuery] = useState('');
  const [materialSearchQuery, setMaterialSearchQuery] = useState('');
  const [materialCategoryFilter, setMaterialCategoryFilter] = useState<'all' | 'Material' | 'Aprimoramento' | 'Encantamento'>('all');
  const [newCategory, setNewCategory] = useState<'general' | 'weapon' | 'armor' | 'projectile' | 'accessory'>(restoredCreation?.newCategory ?? 'general');
  const [newGeneralItemType, setNewGeneralItemType] = useState<GeneralItem['itemType']>(restoredCreation?.newGeneralItemType ?? 'supply');
  const [newItemName, setNewItemName] = useState(restoredCreation?.newItemName ?? '');
  const [newItemSlot, setNewItemSlot] = useState<EquipmentSlot>(restoredCreation?.newItemSlot ?? 'etc_1');
  const [newItemSlots, setNewItemSlots] = useState<EquipmentSlot[]>(restoredCreation?.newItemSlots ?? ['etc_1']);
  const [showAllCreateSlots, setShowAllCreateSlots] = useState(false);
  const [newItemWeight, setNewItemWeight] = useState(restoredCreation?.newItemWeight ?? 1000);
  const [newItemMechanicalWeight, setNewItemMechanicalWeight] = useState<MechanicalWeight>(restoredCreation?.newItemMechanicalWeight ?? 'leve');
  const [newItemSize, setNewItemSize] = useState(restoredCreation?.newItemSize ?? 'm');
  const [newItemDestination, setNewItemDestination] = useState<'bag' | 'equipped' | 'stored'>(restoredCreation?.newItemDestination ?? 'bag');
  const [newItemStorageLocation, setNewItemStorageLocation] = useState<string>(restoredCreation?.newItemStorageLocation ?? 'Carroça');
  const [newItemQuantity, setNewItemQuantity] = useState(restoredCreation?.newItemQuantity ?? 1);
  const [newItemExtras, setNewItemExtras] = useState(restoredCreation?.newItemExtras ?? '');
  const [newItemMagicalEffect, setNewItemMagicalEffect] = useState(restoredCreation?.newItemMagicalEffect ?? '');
  const [newItemDesc, setNewItemDesc] = useState(restoredCreation?.newItemDesc ?? '');
  const [newItemImageUrl, setNewItemImageUrl] = useState(restoredCreation?.newItemImageUrl ?? '');
  const [newItemStars, setNewItemStars] = useState<number>(restoredCreation?.newItemStars ?? 3);
  const [newItemPaSpent, setNewItemPaSpent] = useState<number>(restoredCreation?.newItemPaSpent ?? 0);
  const [ignoreMagicInPA, setIgnoreMagicInPA] = useState<boolean>(restoredCreation?.ignoreMagicInPA ?? true);
  const [allowDrawbacksInRandomizer, setAllowDrawbacksInRandomizer] = useState<boolean>(restoredCreation?.allowDrawbacksInRandomizer ?? false);
  const [magicPaReserve, setMagicPaReserve] = useState<number>(restoredCreation?.magicPaReserve ?? 0);
  const [accessoryManualPa, setAccessoryManualPa] = useState<number>(restoredCreation?.accessoryManualPa ?? 0);
  const [newItemCustomValues, setNewItemCustomValues] = useState<ItemCustomValue[]>(restoredCreation?.newItemCustomValues ?? []);
  const createModalBodyRef = useRef<HTMLDivElement>(null);
  const editModalBodyRef = useRef<HTMLDivElement>(null);

  // Estados específicos de arma / armadura / projétil (padrão 3★ V2)
  const [weaponThrustDmg, setWeaponThrustDmg] = useState(restoredCreation?.weaponThrustDmg ?? '1d4');
  const [weaponThrustType, setWeaponThrustType] = useState(restoredCreation?.weaponThrustType ?? 'per');
  const [weaponThrustAP, setWeaponThrustAP] = useState(restoredCreation?.weaponThrustAP ?? 5);
  const [weaponThrustPre, setWeaponThrustPre] = useState(restoredCreation?.weaponThrustPre ?? 1);
  const [weaponSwingDmg, setWeaponSwingDmg] = useState(restoredCreation?.weaponSwingDmg ?? '1d6');
  const [weaponSwingType, setWeaponSwingType] = useState(restoredCreation?.weaponSwingType ?? 'cor');
  const [weaponSwingAP, setWeaponSwingAP] = useState(restoredCreation?.weaponSwingAP ?? 6);
  const [weaponSwingPre, setWeaponSwingPre] = useState(restoredCreation?.weaponSwingPre ?? 0);
  const [weaponReach, setWeaponReach] = useState(restoredCreation?.weaponReach ?? '2');
  const [weaponResistance, setWeaponResistance] = useState(restoredCreation?.weaponResistance ?? 10);
  const [weaponDurability, setWeaponDurability] = useState(restoredCreation?.weaponDurability ?? 10);

  const [armorSlashing, setArmorSlashing] = useState(restoredCreation?.armorSlashing ?? 3);
  const [armorBludgeoning, setArmorBludgeoning] = useState(restoredCreation?.armorBludgeoning ?? 3);
  const [armorPiercing, setArmorPiercing] = useState(restoredCreation?.armorPiercing ?? 4);
  const [armorCoverage, setArmorCoverage] = useState(restoredCreation?.armorCoverage ?? 2);
  const [armorResistance, setArmorResistance] = useState(restoredCreation?.armorResistance ?? 10);
  const [armorDurability, setArmorDurability] = useState(restoredCreation?.armorDurability ?? 8);

  const [projDmg, setProjDmg] = useState(restoredCreation?.projDmg ?? '1d6');
  const [projType, setProjType] = useState(restoredCreation?.projType ?? 'per');
  const [projAP, setProjAP] = useState(restoredCreation?.projAP ?? 5);
  const [projPre, setProjPre] = useState(restoredCreation?.projPre ?? 1);

  // Modal de Edição de Item Existente
  const [editingItem, setEditingItem] = useState<AnyItem | null>(null);
  const [editActiveTab, setEditActiveTab] = useState<'base' | 'stats' | 'quality' | 'notes'>('base');
  const [showAllEditSlots, setShowAllEditSlots] = useState(false);

  // Modal de Crescimento de Dado (Crescimento não-linear 1–100)
  const [diceGrowthTarget, setDiceGrowthTarget] = useState<{
    mode: 'create' | 'edit';
    field: 'swing' | 'thrust' | 'proj';
  } | null>(null);
  const [selectedEquipCategoryKey, setSelectedEquipCategoryKey] = useState<EquipmentCategoryKey>(restoredCreation?.selectedEquipCategoryKey ?? 'arma_1m');
const clearCreationDraft=()=>{inventoryDraftJournal.clearCreate(scope);creationIdRef.current=crypto.randomUUID();setRecoveredCreation(false);setCreationDraftStatus(inventoryDraftJournal.createStatus(scope))};
const discardCreationDraft=()=>{clearCreationDraft();setNewCategory('general');setNewGeneralItemType('supply');setNewItemName('');setNewItemSlot('etc_1');setNewItemSlots(['etc_1']);setNewItemWeight(1000);setNewItemMechanicalWeight('leve');setNewItemSize('m');setNewItemDestination('bag');setNewItemStorageLocation('Carroça');setNewItemQuantity(1);setNewItemExtras('');setNewItemMagicalEffect('');setNewItemDesc('');setNewItemImageUrl('');setNewItemStars(3);setNewItemCustomValues([]);setWeaponThrustDmg('1d4');setWeaponThrustType('per');setWeaponThrustAP(5);setWeaponThrustPre(1);setWeaponSwingDmg('1d6');setWeaponSwingType('cor');setWeaponSwingAP(6);setWeaponSwingPre(0);setWeaponReach('2');setWeaponResistance(10);setWeaponDurability(10);setArmorSlashing(3);setArmorBludgeoning(3);setArmorPiercing(4);setArmorCoverage(2);setArmorResistance(10);setArmorDurability(8);setProjDmg('1d6');setProjType('per');setProjAP(5);setProjPre(1);setSelectedEquipCategoryKey('arma_1m');setNewItemPaSpent(0);setIgnoreMagicInPA(true);setAllowDrawbacksInRandomizer(false);setMagicPaReserve(0);setAccessoryManualPa(0);setIsAddModalOpen(false)};
const creationSnapshot:CreationDraftSnapshot={creationId:creationIdRef.current,newCategory,newGeneralItemType,newItemName,newItemSlot,newItemSlots,newItemWeight,newItemMechanicalWeight,newItemSize,newItemDestination,newItemStorageLocation,newItemQuantity,newItemExtras,newItemMagicalEffect,newItemDesc,newItemImageUrl,newItemStars,newItemCustomValues,weaponThrustDmg,weaponThrustType,weaponThrustAP,weaponThrustPre,weaponSwingDmg,weaponSwingType,weaponSwingAP,weaponSwingPre,weaponReach,weaponResistance,weaponDurability,armorSlashing,armorBludgeoning,armorPiercing,armorCoverage,armorResistance,armorDurability,projDmg,projType,projAP,projPre,selectedEquipCategoryKey,newItemPaSpent,ignoreMagicInPA,allowDrawbacksInRandomizer,magicPaReserve,accessoryManualPa};
const creationBaseline=useRef<string|null>(null);
useLayoutEffect(()=>{if(!isAddModalOpen){creationBaseline.current=null;return}if(readonly)return;const fingerprint=JSON.stringify(creationSnapshot);if(creationBaseline.current===null){creationBaseline.current=fingerprint;return}if(creationBaseline.current!==fingerprint){inventoryDraftJournal.writeCreate(scope,creationSnapshot);setCreationDraftStatus(inventoryDraftJournal.createStatus(scope));creationBaseline.current=fingerprint}},[scope,readonly,isAddModalOpen,newCategory,newGeneralItemType,newItemName,newItemSlot,newItemSlots,newItemWeight,newItemMechanicalWeight,newItemSize,newItemDestination,newItemStorageLocation,newItemQuantity,newItemExtras,newItemMagicalEffect,newItemDesc,newItemImageUrl,newItemStars,newItemCustomValues,weaponThrustDmg,weaponThrustType,weaponThrustAP,weaponThrustPre,weaponSwingDmg,weaponSwingType,weaponSwingAP,weaponSwingPre,weaponReach,weaponResistance,weaponDurability,armorSlashing,armorBludgeoning,armorPiercing,armorCoverage,armorResistance,armorDurability,projDmg,projType,projAP,projPre,selectedEquipCategoryKey,newItemPaSpent,ignoreMagicInPA,allowDrawbacksInRandomizer,magicPaReserve,accessoryManualPa]);
return {creationSnapshot,creationDraftStatus,clearCreationDraft,discardCreationDraft,recoveredCreation,showPaQuickTable,setShowPaQuickTable,isAddModalOpen,setIsAddModalOpen,createActiveTab,setCreateActiveTab,showCategoryPicker,setShowCategoryPicker,showItemsCatalog,setShowItemsCatalog,presetSearchQuery,setPresetSearchQuery,materialSearchQuery,setMaterialSearchQuery,materialCategoryFilter,setMaterialCategoryFilter,newCategory,setNewCategory,newGeneralItemType,setNewGeneralItemType,newItemName,setNewItemName,newItemSlot,setNewItemSlot,newItemSlots,setNewItemSlots,showAllCreateSlots,setShowAllCreateSlots,newItemWeight,setNewItemWeight,newItemMechanicalWeight,setNewItemMechanicalWeight,newItemSize,setNewItemSize,newItemDestination,setNewItemDestination,newItemStorageLocation,setNewItemStorageLocation,newItemQuantity,setNewItemQuantity,newItemExtras,setNewItemExtras,newItemMagicalEffect,setNewItemMagicalEffect,newItemDesc,setNewItemDesc,newItemImageUrl,setNewItemImageUrl,newItemStars,setNewItemStars,newItemPaSpent,setNewItemPaSpent,ignoreMagicInPA,setIgnoreMagicInPA,allowDrawbacksInRandomizer,setAllowDrawbacksInRandomizer,magicPaReserve,setMagicPaReserve,accessoryManualPa,setAccessoryManualPa,newItemCustomValues,setNewItemCustomValues,weaponThrustDmg,setWeaponThrustDmg,weaponThrustType,setWeaponThrustType,weaponThrustAP,setWeaponThrustAP,weaponThrustPre,setWeaponThrustPre,weaponSwingDmg,setWeaponSwingDmg,weaponSwingType,setWeaponSwingType,weaponSwingAP,setWeaponSwingAP,weaponSwingPre,setWeaponSwingPre,weaponReach,setWeaponReach,weaponResistance,setWeaponResistance,weaponDurability,setWeaponDurability,armorSlashing,setArmorSlashing,armorBludgeoning,setArmorBludgeoning,armorPiercing,setArmorPiercing,armorCoverage,setArmorCoverage,armorResistance,setArmorResistance,armorDurability,setArmorDurability,projDmg,setProjDmg,projType,setProjType,projAP,setProjAP,projPre,setProjPre,editingItem,setEditingItem,editActiveTab,setEditActiveTab,showAllEditSlots,setShowAllEditSlots,diceGrowthTarget,setDiceGrowthTarget,createModalBodyRef,editModalBodyRef,selectedEquipCategoryKey,setSelectedEquipCategoryKey};
}
export type InventoryFormState=ReturnType<typeof useInventoryFormState>;
