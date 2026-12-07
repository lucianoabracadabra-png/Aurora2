import {useState,useRef} from 'react';
import type {GeneralItem,EquipmentSlot,MechanicalWeight,ItemCustomValue} from '../types';
import type {AnyItem,EquipmentCategoryKey} from '../utils/inventoryCatalog';
/** State belongs to one inventory instance; auxiliary dialogs share this controller. */
export function useInventoryFormState(){
  const [showPaQuickTable, setShowPaQuickTable] = useState(false);

  // Modal de Adicionar Novo Item (Ponto Zero V2 = 3★ Comum, 0 PA)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [createActiveTab, setCreateActiveTab] = useState<'base' | 'stats' | 'quality' | 'notes'>('base');
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showItemsCatalog, setShowItemsCatalog] = useState(false);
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
  const [selectedEquipCategoryKey, setSelectedEquipCategoryKey] = useState<EquipmentCategoryKey>('arma_1m');
return {showPaQuickTable,setShowPaQuickTable,isAddModalOpen,setIsAddModalOpen,createActiveTab,setCreateActiveTab,showCategoryPicker,setShowCategoryPicker,showItemsCatalog,setShowItemsCatalog,presetSearchQuery,setPresetSearchQuery,materialSearchQuery,setMaterialSearchQuery,materialCategoryFilter,setMaterialCategoryFilter,newCategory,setNewCategory,newGeneralItemType,setNewGeneralItemType,newItemName,setNewItemName,newItemSlot,setNewItemSlot,newItemSlots,setNewItemSlots,showAllCreateSlots,setShowAllCreateSlots,newItemWeight,setNewItemWeight,newItemMechanicalWeight,setNewItemMechanicalWeight,newItemSize,setNewItemSize,newItemDestination,setNewItemDestination,newItemStorageLocation,setNewItemStorageLocation,newItemQuantity,setNewItemQuantity,newItemExtras,setNewItemExtras,newItemMagicalEffect,setNewItemMagicalEffect,newItemDesc,setNewItemDesc,newItemImageUrl,setNewItemImageUrl,newItemStars,setNewItemStars,newItemPaSpent,setNewItemPaSpent,ignoreMagicInPA,setIgnoreMagicInPA,allowDrawbacksInRandomizer,setAllowDrawbacksInRandomizer,magicPaReserve,setMagicPaReserve,accessoryManualPa,setAccessoryManualPa,newItemCustomValues,setNewItemCustomValues,weaponThrustDmg,setWeaponThrustDmg,weaponThrustType,setWeaponThrustType,weaponThrustAP,setWeaponThrustAP,weaponThrustPre,setWeaponThrustPre,weaponSwingDmg,setWeaponSwingDmg,weaponSwingType,setWeaponSwingType,weaponSwingAP,setWeaponSwingAP,weaponSwingPre,setWeaponSwingPre,weaponReach,setWeaponReach,weaponResistance,setWeaponResistance,weaponDurability,setWeaponDurability,armorSlashing,setArmorSlashing,armorBludgeoning,setArmorBludgeoning,armorPiercing,setArmorPiercing,armorCoverage,setArmorCoverage,armorResistance,setArmorResistance,armorDurability,setArmorDurability,projDmg,setProjDmg,projType,setProjType,projAP,setProjAP,projPre,setProjPre,editingItem,setEditingItem,editActiveTab,setEditActiveTab,showAllEditSlots,setShowAllEditSlots,diceGrowthTarget,setDiceGrowthTarget,createModalBodyRef,editModalBodyRef,selectedEquipCategoryKey,setSelectedEquipCategoryKey};
}
export type InventoryFormState=ReturnType<typeof useInventoryFormState>;
