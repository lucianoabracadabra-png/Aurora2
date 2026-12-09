import {useCallback,useLayoutEffect,useMemo,useRef,type Dispatch,type SetStateAction,type RefObject} from 'react';
import type {CharacterData} from '../types';
import {canApplySheetMutation,type SheetMutationScope} from '../utils/sheetMutationScope';
export type SheetMutation=(updater:(previous:CharacterData)=>CharacterData)=>void;
/** Bind UI callbacks to the committed account/character/permission generation.
 * Realtime hydration, reconciliation and login remain separate from user edits. */
export function useGuardedSheetMutation(actor:string|null,character:string,allowed:boolean,actorRef:RefObject<string|null>,characterRef:RefObject<string>,setData:Dispatch<SetStateAction<CharacterData>>,privilege=''):SheetMutation{
 const scope=useMemo<SheetMutationScope>(()=>({actor,character,allowed,generation:Symbol('sheet-edit-scope')}),[actor,character,allowed,privilege]);
 const current=useRef<SheetMutationScope|null>(null);
 useLayoutEffect(()=>{current.current=scope;return()=>{if(current.current===scope)current.current=null}},[scope]);
 return useCallback(updater=>{
  const valid=()=>canApplySheetMutation(scope,current.current,actorRef.current,characterRef.current);
  if(!valid())return;
  setData(previous=>valid()?updater(previous):previous);
 },[scope,actorRef,characterRef,setData]);
}
