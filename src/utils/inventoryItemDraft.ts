import type {Inventory,WeaponItem,ArmorItem,ProjectileItem,AccessoryItem,GeneralItem,EquipmentSlot,MechanicalWeight,ItemCustomValue} from '../types';
import {type AnyItem,getItemSlots,getSuggestedSlotsForCategory,getItemCustomValues,sanitizeCustomValues,cleanItemTitle} from './inventoryCatalog';
import {ITEM_RARITIES} from './itemRarities';
import {sanitizeAvatarUrl} from './imageUrl';
export interface CreateItemDraft {
newCategory:AnyItem['category'];
newGeneralItemType:GeneralItem['itemType'];
newItemName:string;
newItemSlot:EquipmentSlot;
newItemSlots:EquipmentSlot[];
newItemWeight:number;
newItemMechanicalWeight:MechanicalWeight;
newItemSize:string;
newItemDestination:'bag'|'equipped'|'stored';
newItemStorageLocation:string;
newItemQuantity:number;
newItemExtras:string;
newItemMagicalEffect:string;
newItemDesc:string;
newItemImageUrl:string;
newItemStars:number;
newItemCustomValues:ItemCustomValue[];
weaponThrustDmg:string;
weaponThrustType:string;
weaponThrustAP:number;
weaponThrustPre:number;
weaponSwingDmg:string;
weaponSwingType:string;
weaponSwingAP:number;
weaponSwingPre:number;
weaponReach:string;
weaponResistance:number;
weaponDurability:number;
armorSlashing:number;
armorBludgeoning:number;
armorPiercing:number;
armorCoverage:number;
armorResistance:number;
armorDurability:number;
projDmg:string;
projType:string;
projAP:number;
projPre:number;
}
/** Build a draft using the existing form defaults; identity is supplied by the caller. */
export function buildInventoryItem({newCategory,newGeneralItemType,newItemName,newItemSlot,newItemSlots,newItemWeight,newItemMechanicalWeight,newItemSize,newItemDestination,newItemStorageLocation,newItemQuantity,newItemExtras,newItemMagicalEffect,newItemDesc,newItemImageUrl,newItemStars,newItemCustomValues,weaponThrustDmg,weaponThrustType,weaponThrustAP,weaponThrustPre,weaponSwingDmg,weaponSwingType,weaponSwingAP,weaponSwingPre,weaponReach,weaponResistance,weaponDurability,armorSlashing,armorBludgeoning,armorPiercing,armorCoverage,armorResistance,armorDurability,projDmg,projType,projAP,projPre}:CreateItemDraft,id:string,equippedBySlot:ReadonlyMap<EquipmentSlot,AnyItem>):AnyItem{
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
      return w;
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
      return a;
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
      return p;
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
      return acc;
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
      return gen;
    }

}
export const convertEditingItemCategory = (item: AnyItem, nextCat: AnyItem['category']): AnyItem => {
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
export function normalizeEditedItem(editingItem:AnyItem,equippedBySlot:ReadonlyMap<EquipmentSlot,AnyItem>):AnyItem{
    const finalStored = Boolean(editingItem.stored);
    const finalEquipped = finalStored ? false : Boolean(editingItem.equipped);
    const finalStorageLoc = finalStored ? (editingItem.storageLocation?.trim() || 'Carroça') : undefined;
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

return normalizedItem;
}
/** Creation appends without removing existing identities; editing replaces across categories. */
export function commitInventoryItem(prev:Inventory,item:AnyItem,replace:boolean):Inventory{
 if(!replace&&[...(prev.weapons||[]),...(prev.armors||[]),...(prev.projectiles||[]),...(prev.accessories||[]),...(prev.generalItems||[])].some(it=>it.id===item.id))return prev;
 const slots=item.slots?.length?item.slots:getItemSlots(item);
 const clean=<T extends AnyItem>(list:T[]):T[]=>list.filter(it=>!replace||it.id!==item.id).map(it=>item.equipped&&it.equipped&&getItemSlots(it).some(s=>slots.includes(s))?{...it,equipped:false,location:'Mochila'}:it);
 const weapons=clean(prev.weapons||[]),armors=clean(prev.armors||[]),projectiles=clean(prev.projectiles||[]),accessories=clean(prev.accessories||[]),generalItems=clean(prev.generalItems||[]);
 if(item.category==='weapon')weapons.push(item);else if(item.category==='armor')armors.push(item);else if(item.category==='projectile')projectiles.push(item);else if(item.category==='accessory')accessories.push(item);else generalItems.push(item);
 return {...prev,weapons,armors,projectiles,accessories,generalItems};
}
