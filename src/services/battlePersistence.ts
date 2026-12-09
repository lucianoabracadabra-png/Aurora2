import {StorageApi} from './storageApi';
import {createSaveQueue,type SaveNotice} from './saveQueue.mjs';
import type {BattleTrackerState} from '../types';
export function createBattlePersistence(notify:(notice:SaveNotice)=>void){
 let storage:Storage|undefined;try{storage=window.localStorage}catch{}
 return createSaveQueue<BattleTrackerState>({storage,namespace:'battle',notify,write:(draft,revision)=>StorageApi.saveBattleRevision(draft.payload,draft.actor,revision)});
}

// Session-owned queue survives navigation/unmount; listeners belong to views.
const listeners=new Set<(notice:SaveNotice)=>void>();
let shared:ReturnType<typeof createBattlePersistence>|undefined;
export function getBattlePersistence(){return shared??=createBattlePersistence(n=>{for(const listener of listeners)listener(n)})}
export function subscribeBattlePersistence(listener:(notice:SaveNotice)=>void){listeners.add(listener);return ()=>{listeners.delete(listener)}}
