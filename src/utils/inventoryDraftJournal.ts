import type {AnyItem} from './inventoryCatalog';
import type {CreateItemDraft} from './inventoryItemDraft';
import type {ItemCreationPAInput} from './itemCreationPA';
import type {Inventory} from '../types';
export type CreationDraftSnapshot=CreateItemDraft & ItemCreationPAInput & {allowDrawbacksInRandomizer:boolean};
type EditDraft={base:string;item:AnyItem};
const clone=<T>(value:T):T=>structuredClone(value);
export function itemFingerprint(value:AnyItem):string{
 return JSON.stringify(value,(_key,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
}
export function validDraftScope(scope:string|undefined):scope is string{
 if(!scope)return false;try{const v=JSON.parse(scope);return Array.isArray(v)&&v.length===2&&v.every(x=>typeof x==='string'&&x.trim().length>0)}catch{return false}
}
/** Deliberately in-memory: survives route changes, never persists character data to disk.
 * Scope is [account, character]. No automatic writes to inventory or server. */
export function createInventoryDraftJournal(){
 const creates=new Map<string,CreationDraftSnapshot>(),edits=new Map<string,Map<string,EditDraft>>();
 return {
  readCreate(scope:string|undefined){if(!validDraftScope(scope))return null;const d=creates.get(scope);return d?clone(d):null},
  writeCreate(scope:string|undefined,value:CreationDraftSnapshot){if(validDraftScope(scope))creates.set(scope,clone(value))},
  clearCreate(scope:string|undefined){if(validDraftScope(scope))creates.delete(scope)},
  readEdit(scope:string|undefined,id:string){if(!validDraftScope(scope))return null;const d=edits.get(scope)?.get(id);return d?clone(d):null},
  writeEdit(scope:string|undefined,base:string,item:AnyItem){if(!validDraftScope(scope))return;let group=edits.get(scope);if(!group){group=new Map();edits.set(scope,group)}group.set(item.id,{base,item:clone(item)})},
  clearEdit(scope:string|undefined,id:string){if(!validDraftScope(scope))return;const group=edits.get(scope);group?.delete(id);if(group?.size===0)edits.delete(scope)},
 };
}
export const inventoryDraftJournal=createInventoryDraftJournal();
export function currentInventoryItem(inventory:Inventory,id:string):AnyItem|null{
 const matches=[...(inventory.weapons||[]),...(inventory.armors||[]),...(inventory.projectiles||[]),...(inventory.accessories||[]),...(inventory.generalItems||[])].filter(x=>x.id===id);
 return matches.length===1?matches[0]:null;
}
export function canApplyEdit(inventory:Inventory,id:string,base:string):boolean{
 const item=currentInventoryItem(inventory,id);return Boolean(item&&itemFingerprint(item)===base);
}
