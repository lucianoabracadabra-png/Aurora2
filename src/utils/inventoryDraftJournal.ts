import type {AnyItem} from './inventoryCatalog';
import type {CreateItemDraft} from './inventoryItemDraft';
import type {ItemCreationPAInput} from './itemCreationPA';
import type {Inventory} from '../types';
export type CreationDraftSnapshot=CreateItemDraft & ItemCreationPAInput & {allowDrawbacksInRandomizer:boolean;creationId?:string};
type EditDraft={base:string;item:AnyItem};
import {createFormDraftJournal,formDraftJournal,validDraftScope,type DraftStorage} from './formDraftJournal';
export {validDraftScope};
export function itemFingerprint(value:AnyItem):string{
 return JSON.stringify(value,(_key,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
}
const object=(v:unknown):v is Record<string,unknown>=>Boolean(v&&typeof v==='object'&&!Array.isArray(v));
const strings=['newCategory','newGeneralItemType','newItemName','newItemSlot','newItemMechanicalWeight','newItemSize','newItemDestination','newItemStorageLocation','newItemExtras','newItemMagicalEffect','newItemDesc','newItemImageUrl','weaponThrustDmg','weaponThrustType','weaponSwingDmg','weaponSwingType','weaponReach','projDmg','projType','selectedEquipCategoryKey'];
const numbers=['newItemWeight','newItemQuantity','newItemStars','weaponThrustAP','weaponThrustPre','weaponSwingAP','weaponSwingPre','weaponResistance','weaponDurability','armorSlashing','armorBludgeoning','armorPiercing','armorCoverage','armorResistance','armorDurability','projAP','projPre','newItemPaSpent','magicPaReserve','accessoryManualPa'];
const custom=(v:unknown)=>Array.isArray(v)&&v.every(x=>object(x)&&typeof x.name==='string'&&typeof x.value==='string');
const slots=(v:unknown)=>Array.isArray(v)&&v.every(x=>typeof x==='string');
const categories=['general','weapon','armor','projectile','accessory'];
export function validCreationDraft(v:unknown):v is CreationDraftSnapshot{
 return object(v)&&(v.creationId===undefined||typeof v.creationId==='string'&&v.creationId.length>0&&v.creationId.length<=128)&&strings.every(k=>typeof v[k]==='string')&&numbers.every(k=>typeof v[k]==='number'&&Number.isFinite(v[k]))&&categories.includes(String(v.newCategory))&&['consumable','tool','supply','valuable','misc'].includes(String(v.newGeneralItemType))&&['leve','medio','pesado'].includes(String(v.newItemMechanicalWeight))&&['bag','equipped','stored'].includes(String(v.newItemDestination))&&typeof v.ignoreMagicInPA==='boolean'&&typeof v.allowDrawbacksInRandomizer==='boolean'&&slots(v.newItemSlots)&&custom(v.newItemCustomValues);
}
const attack=(v:unknown)=>object(v)&&typeof v.damage==='string'&&typeof v.type==='string'&&typeof v.ap==='number'&&typeof v.precision==='number';
function validEdit(v:unknown):v is EditDraft{
 if(!object(v)||typeof v.base!=='string'||!object(v.item))return false;
 const i=v.item;if(typeof i.id!=='string'||typeof i.name!=='string'||!categories.includes(String(i.category))||typeof i.equipped!=='boolean'||typeof i.weight!=='number'||typeof i.location!=='string'||(i.slots!==undefined&&!slots(i.slots))||(i.customValues!==undefined&&!custom(i.customValues)))return false;
 if(i.category==='weapon')return attack(i.thrust)&&attack(i.swing);
 if(i.category==='projectile')return typeof i.damage==='string'&&typeof i.type==='string'&&typeof i.ap==='number'&&typeof i.precision==='number'&&typeof i.quantity==='number';
 if(i.category==='general')return typeof i.quantity==='number';
 return true;
}
function adapt(journal:ReturnType<typeof createFormDraftJournal>){
 return {
  readCreate:(scope:string|undefined)=>journal.read(scope,'inventory:create',validCreationDraft),
  writeCreate:(scope:string|undefined,value:CreationDraftSnapshot)=>journal.write(scope,'inventory:create',value),
  clearCreate:(scope:string|undefined)=>journal.clear(scope,'inventory:create'),
  createStatus:(scope:string|undefined)=>journal.status(scope,'inventory:create',validCreationDraft),
  createVersions:(scope:string|undefined)=>journal.versions(scope,'inventory:create',validCreationDraft),
  readEdit:(scope:string|undefined,id:string)=>journal.read(scope,'inventory:edit:'+id,validEdit),
  writeEdit:(scope:string|undefined,base:string,item:AnyItem)=>journal.write(scope,'inventory:edit:'+item.id,{base,item}),
  clearEdit:(scope:string|undefined,id:string)=>journal.clear(scope,'inventory:edit:'+id),
  editStatus:(scope:string|undefined,id:string)=>journal.status(scope,'inventory:edit:'+id,validEdit),
  editVersions:(scope:string|undefined,id:string)=>journal.versions(scope,'inventory:edit:'+id,validEdit),
 };
}
export function createInventoryDraftJournal(storage?:()=>DraftStorage|undefined,writer?:string){return adapt(createFormDraftJournal(storage,writer))}
export const inventoryDraftJournal=adapt(formDraftJournal);
export function currentInventoryItem(inventory:Inventory,id:string):AnyItem|null{
 const matches=[...(inventory.weapons||[]),...(inventory.armors||[]),...(inventory.projectiles||[]),...(inventory.accessories||[]),...(inventory.generalItems||[])].filter(x=>x.id===id);
 return matches.length===1?matches[0]:null;
}
export function canApplyEdit(inventory:Inventory,id:string,base:string):boolean{
 const item=currentInventoryItem(inventory,id);return Boolean(item&&itemFingerprint(item)===base);
}
