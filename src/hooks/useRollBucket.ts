import {useEffect,useState} from 'react';
import type {RollBucketEntry} from '../types';
import {StorageApi} from '../services/storageApi';
import {realtimeSync} from '../services/realtimeSync';
export function mergeRollEntries(current:RollBucketEntry[],incoming:RollBucketEntry[]){
 const map=new Map<string,RollBucketEntry>();for(const e of [...incoming,...current])if(e?.id)map.set(e.id,e);
 return [...map.values()].sort((a,b)=>(Date.parse(b.createdAt)||0)-(Date.parse(a.createdAt)||0)).slice(0,80);
}
export function useRollBucket(actor:string|null){
 const [rollBucketEntries,setRollBucketEntries]=useState<RollBucketEntry[]>([]);
 const [rollBucketVisibleSheets,setRollBucketVisibleSheets]=useState<string[]|null>(null);
 useEffect(()=>{
  let active=true,configEpoch=0;
  setRollBucketEntries([]);setRollBucketVisibleSheets(null);
  if(!actor)return;
  const append=(entry:RollBucketEntry)=>{if(active&&entry?.id)setRollBucketEntries(prev=>mergeRollEntries([entry],prev))};
  const config=(keys:string[]|null)=>{if(active){configEpoch++;setRollBucketVisibleSheets(keys)}};
  const offAdded=realtimeSync.onRollAdded(append),offConfig=realtimeSync.onRollConfigUpdate(config);
  const localAdded=(ev:Event)=>append((ev as CustomEvent<RollBucketEntry>).detail);
  const localConfig=(ev:Event)=>config((ev as CustomEvent<string[]|null>).detail??null);
  window.addEventListener('aurora:roll-added',localAdded);window.addEventListener('aurora:roll-config-updated',localConfig);
  StorageApi.getRollBucket().then(entries=>{if(active&&Array.isArray(entries))setRollBucketEntries(prev=>mergeRollEntries(prev,entries))}).catch(()=>{});
  const epoch=configEpoch;StorageApi.getRollBucketConfig().then(keys=>{if(active&&epoch===configEpoch)setRollBucketVisibleSheets(keys)}).catch(()=>{});
  return()=>{active=false;offAdded();offConfig();window.removeEventListener('aurora:roll-added',localAdded);window.removeEventListener('aurora:roll-config-updated',localConfig)};
 },[actor]);
 return {rollBucketEntries,rollBucketVisibleSheets,setRollBucketVisibleSheets};
}
