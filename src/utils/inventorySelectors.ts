import type {EquipmentSlot} from '../types';
import {getItemSlots,getItemRarity,type AnyItem} from './inventoryCatalog';
export type BagPreferences={category:'all'|'weapons'|'armors'|'projectiles'|'accessories'|'supplies'|'misc';query:string;mode:'grid'|'list';sort:'default'|'name'|'rarity'|'weight'};
export function selectEquippedBySlot(weapons:AnyItem[],armors:AnyItem[],projectiles:AnyItem[],accessories:AnyItem[],generalItems:AnyItem[]) {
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
  }
export function summarizeInventoryLoad(allItems:AnyItem[]) {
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
  }
export function selectStorageLocations(warehouseItems:AnyItem[],savedStorageLocations:string[]) {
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
  }
export function selectBagItems(allItems:AnyItem[],activeCategoryFilter:BagPreferences['category'],searchQuery:string,sortOption:BagPreferences['sort']) {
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
  }
