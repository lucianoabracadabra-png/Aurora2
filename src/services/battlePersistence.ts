import {StorageApi} from './storageApi';
import {createSaveQueue,type SaveNotice} from './saveQueue.mjs';
import type {BattleTrackerState} from '../types';
export function createBattlePersistence(notify:(notice:SaveNotice)=>void){
 let storage:Storage|undefined;try{storage=window.localStorage}catch{}
 return createSaveQueue<BattleTrackerState>({storage,namespace:'battle',notify,write:(draft,revision)=>StorageApi.saveBattleRevision(draft.payload,draft.actor,revision)});
}
