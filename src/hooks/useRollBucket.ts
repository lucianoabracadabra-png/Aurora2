import {useEffect,useState} from 'react';
import type {RollBucketEntry} from '../types';
import {StorageApi} from '../services/storageApi';
import {realtimeSync} from '../services/realtimeSync';
import {mergeRollEntries} from '../utils/rollBucketEntries';
export function useRollBucket(actor:string|null){
 const [rollBucketEntries,setRollBucketEntries]=useState<RollBucketEntry[]>([]);
 const [rollBucketVisibleSheets,setRollBucketVisibleSheets]=useState<string[]|null>(null);
 useEffect(()=>{
  let active=true,configEpoch=0;
  setRollBucketEntries([]);setRollBucketVisibleSheets(null);
  if(!actor)return;
  const append=(entry:RollBucketEntry)=>{if(active&&entry?.id)setRollBucketEntries(prev=>mergeRollEntries([entry],prev))};
  const config=(keys:string[]|null)=>{if(active){configEpoch++;setRollBucketVisibleSheets(keys)}};
  const offAdded=realtimeSync.onRollAdded(entry=>append({...entry,persistence:'local'})),offConfig=realtimeSync.onRollConfigUpdate(config);
  const localAdded=(ev:Event)=>append((ev as CustomEvent<RollBucketEntry>).detail);
  const localConfig=(ev:Event)=>config((ev as CustomEvent<string[]|null>).detail??null);
  window.addEventListener('aurora:roll-added',localAdded);window.addEventListener('aurora:roll-config-updated',localConfig);
  const refresh=()=>{StorageApi.getRollBucket(actor).then(entries=>{if(active&&Array.isArray(entries))setRollBucketEntries(prev=>mergeRollEntries(entries,prev))}).catch(()=>{});
   const epoch=configEpoch;StorageApi.getRollBucketConfig(actor).then(keys=>{if(active&&epoch===configEpoch)setRollBucketVisibleSheets(keys)}).catch(()=>{});};
  refresh();const timer=window.setInterval(()=>{if(document.visibilityState==='visible')refresh()},15000);
  window.addEventListener('focus',refresh);
  return()=>{active=false;clearInterval(timer);window.removeEventListener('focus',refresh);offAdded();offConfig();window.removeEventListener('aurora:roll-added',localAdded);window.removeEventListener('aurora:roll-config-updated',localConfig)};
 },[actor]);
 return {rollBucketEntries,rollBucketVisibleSheets,setRollBucketVisibleSheets};
}
