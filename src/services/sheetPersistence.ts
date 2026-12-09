import {StorageApi} from './storageApi';
import {createSaveQueue} from './saveQueue.mjs';
import type {CharacterData} from '../types';
export type SheetPayload={data:CharacterData;color?:string;name?:string;isGm:boolean};
export type SyncNotice={actor:string;entity:string;status:string;durable:boolean;revision:string|null};
export function createSheetPersistence(notify:(notice:SyncNotice)=>void){
 let storage:Storage|undefined;try{storage=window.localStorage}catch{}
 return createSaveQueue<SheetPayload>({storage,namespace:'sheet',notify,write:async(draft,revision)=>{
  const p=draft.payload as SheetPayload;
  const result=await StorageApi.saveCharacter(draft.entity,p.data,p.color,p.name,draft.actor,p.isGm,revision);
  return {success:result.success,conflict:result.conflict,revision:result.updatedAt};
 }});
}
