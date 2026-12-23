import type {Inventory,EquipmentSlot,CurrencyTransaction} from '../types';
import {getItemSlots,normalizeCurrency,type AnyItem} from './inventoryCatalog';
const mapItems=(inventory:Inventory,fn:(item:AnyItem)=>AnyItem):Inventory=>({
 ...inventory,weapons:(inventory.weapons||[]).map(x=>fn(x) as typeof x),armors:(inventory.armors||[]).map(x=>fn(x) as typeof x),projectiles:(inventory.projectiles||[]).map(x=>fn(x) as typeof x),accessories:(inventory.accessories||[]).map(x=>fn(x) as typeof x),generalItems:(inventory.generalItems||[]).map(x=>fn(x) as typeof x)
});
const items=(i:Inventory):AnyItem[]=>[...(i.weapons||[]),...(i.armors||[]),...(i.projectiles||[]),...(i.accessories||[]),...(i.generalItems||[])];
export const DEFAULT_STORAGE_LOCATIONS=['Carroça','Estalagem','Cofre','Esconderijo','Base / Torre','QG'];
export function inventoryStorageLocations(i:Inventory):string[]{
 const names=Array.isArray(i.storageLocations)?i.storageLocations:DEFAULT_STORAGE_LOCATIONS;
 const result:string[]=[];
 for(const name of [...names,'QG'])if(typeof name==='string'&&name.trim()&&!result.some(x=>x.toLowerCase()===name.trim().toLowerCase()))result.push(name.trim());
 return result;
}
export function rememberStorageLocation(i:Inventory,location:string):Inventory{
 const name=location.trim();if(!name)return i;
 const locations=inventoryStorageLocations(i);
 if(locations.some(x=>x.toLowerCase()===name.toLowerCase()))return i;
 return {...i,storageLocations:[...locations,name]};
}
export function forgetStorageLocation(i:Inventory,location:string):Inventory{
 if(location.trim().toLowerCase()==='qg')return i;
 return {...i,storageLocations:inventoryStorageLocations(i).filter(x=>x.toLowerCase()!==location.trim().toLowerCase())};
}
const patch=(i:Inventory,id:string,changes:Partial<AnyItem>)=>mapItems(i,x=>x.id===id?{...x,...changes} as AnyItem:x);
export const sendToStorage=(i:Inventory,id:string,location:string)=>rememberStorageLocation(patch(i,id,{stored:true,storageLocation:location,location,equipped:false}),location);
export const retrieveFromStorage=(i:Inventory,id:string)=>patch(i,id,{stored:false,equipped:false,storageLocation:undefined,location:'Mochila'});
export const relocateStoredItem=(i:Inventory,id:string,location:string)=>rememberStorageLocation(patch(i,id,{storageLocation:location,location}),location);
export const unequipInventoryItem=(i:Inventory,id:string)=>patch(i,id,{equipped:false,location:'Mochila',stored:false,storageLocation:undefined});
export function equipInventoryItem(i:Inventory,id:string,slots:EquipmentSlot[]):Inventory{
 if(!slots.length||!items(i).some(x=>x.id===id))return i;
 return mapItems(i,x=>x.id===id?{...x,equipped:true,stored:false,storageLocation:undefined,slot:slots[0],slots:[...slots],location:'Equipado'}:x.equipped&&getItemSlots(x).some(s=>slots.includes(s))?{...x,equipped:false,stored:false,storageLocation:undefined,location:'Mochila'}:x);
}
export function removeInventoryItem(i:Inventory,item:AnyItem):Inventory{
 const k=item.category==='general'?'generalItems':item.category==='weapon'?'weapons':item.category==='armor'?'armors':item.category==='projectile'?'projectiles':'accessories';
 return {...i,[k]:(i[k]||[]).filter(x=>x.id!==item.id)};
}
export function changeQuantity(i:Inventory,item:AnyItem,delta:number):Inventory{
 if(!Number.isFinite(delta))return i;
 if(item.category==='general')return {...i,generalItems:(i.generalItems||[]).map(x=>x.id===item.id?{...x,quantity:Math.max(0,(x.quantity??1)+delta)}:x)};
 if(item.category==='projectile')return {...i,projectiles:(i.projectiles||[]).map(x=>x.id===item.id?{...x,quantity:Math.max(0,(x.quantity??0)+delta)}:x)};
 return i;
}
export function clampDurability(value:number,max:number){return Math.max(0,Math.min(Math.max(0,max),Math.round(value)))}
export function changeDurability(i:Inventory,kind:'armor'|'weapon',id:string,value:number):Inventory{
 if(!Number.isFinite(value))return i;
 if(kind==='armor')return {...i,armors:(i.armors||[]).map(x=>x.id===id?{...x,durabilityCurrent:clampDurability(value,x.durabilityMax??8)}:x)};
 return {...i,weapons:(i.weapons||[]).map(x=>x.id===id?{...x,durabilityMax:Math.max(0,x.durabilityMax??10),durabilityCurrent:clampDurability(value,x.durabilityMax??10)}:x)};
}
export type MoneyMovement={gold:number;silver:number;copper:number;type:'income'|'expense';reason:string;id:string;timestamp:number;coin?:CurrencyTransaction['coin'];amount?:number};
export function applyMoneyMovement(i:Inventory,m:MoneyMovement):Inventory{
 const cur=i.currency||{gold:0,silver:0,copper:0,gems:'',history:[]};
 if(![m.gold,m.silver,m.copper].every(n=>Number.isSafeInteger(n)&&n>=0))return i;
 const before=normalizeCurrency(cur.gold||0,cur.silver||0,cur.copper||0);
 const requested=m.gold*10000+m.silver*100+m.copper;
 if(!Number.isSafeInteger(requested))return i;
 const total=Math.max(0,before.totalCopper+(m.type==='income'?requested:-requested));
 if(!Number.isSafeInteger(total)||total===before.totalCopper)return i;
 const after=normalizeCurrency(0,0,total);
 const tx:CurrencyTransaction={id:m.id,type:m.type,amount:m.amount??(m.gold||m.silver||m.copper),coin:m.coin??(m.gold?'gold':m.silver?'silver':'copper'),reason:m.reason,timestamp:m.timestamp,actualCopper:Math.abs(total-before.totalCopper),requestedCopper:requested};
 return {...i,currency:{...cur,gold:after.gold,silver:after.silver,copper:after.copper,history:[tx,...(cur.history||[])]}};
}
