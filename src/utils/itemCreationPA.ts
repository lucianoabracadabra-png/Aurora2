import {EQUIPMENT_CATEGORIES,type EquipmentCategoryKey} from './inventoryCatalog';
import {computeArmorBuildPA,computeWeaponBuildPA,type ArmorStatsDraft,type WeaponStatsDraft} from './itemPaBuilder';
import {getMaxDrawbackPAReturn,resolveItemRarityByPA} from './itemRarities';
export interface ItemCreationPAInput {selectedEquipCategoryKey:EquipmentCategoryKey;
weaponThrustDmg:string;
weaponThrustAP:number;
weaponThrustPre:number;
weaponSwingDmg:string;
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
newItemStars:number;
accessoryManualPa:number;
ignoreMagicInPA:boolean;
magicPaReserve:number;
newItemPaSpent:number}
export function calculateItemCreationPA({selectedEquipCategoryKey,weaponThrustDmg,weaponThrustAP,weaponThrustPre,weaponSwingDmg,weaponSwingAP,weaponSwingPre,weaponReach,weaponResistance,weaponDurability,armorSlashing,armorBludgeoning,armorPiercing,armorCoverage,armorResistance,armorDurability,newItemStars,accessoryManualPa,ignoreMagicInPA,magicPaReserve,newItemPaSpent}:ItemCreationPAInput){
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
  }
