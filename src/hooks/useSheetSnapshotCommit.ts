import {useLayoutEffect,useRef,useState} from 'react';
import type {CharacterData} from '../types';
import {sameSheetSnapshot,applySheetSnapshot} from '../utils/snapshotCommit';
type Pending={next:CharacterData;resolve:(ok:boolean)=>void};
/** Confirm the actual React commit, not merely the dispatch of an updater.
 * The caller's scoped mutation boundary remains authoritative for permission. */
export function useSheetSnapshotCommit(current:CharacterData,apply:(updater:(prev:CharacterData)=>CharacterData)=>void,enabled:boolean){
 const live=useRef(current),allowed=useRef(enabled),pending=useRef<Pending|null>(null);
 const [sequence,setSequence]=useState(0);
 useLayoutEffect(()=>{
  live.current=current;allowed.current=enabled;
  const p=pending.current;if(p){pending.current=null;p.resolve(enabled&&sameSheetSnapshot(current,p.next))}
 },[current,enabled,sequence]);
 useLayoutEffect(()=>()=>{const p=pending.current;pending.current=null;p?.resolve(false)},[]);
 return (base:CharacterData,next:CharacterData):Promise<boolean>=>{
  if(!allowed.current||pending.current||!sameSheetSnapshot(live.current,base))return Promise.resolve(false);
  if(sameSheetSnapshot(base,next))return Promise.resolve(true);
  return new Promise(resolve=>{pending.current={next,resolve};apply(prev=>applySheetSnapshot(prev,base,next));setSequence(n=>n+1)});
 };
}
