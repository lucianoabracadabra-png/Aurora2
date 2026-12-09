import {useCallback,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {readLocal,writeLocal} from '../services/sessionPolicy';
/** UI preference only. Never migrate a global pin to an unverified account/sheet. */
export function useScopedNotePin(actor:string|null,character:string){
 const key=actor&&character?'aurora_note_pin_v1:'+JSON.stringify([actor,character]):null;
 const scope=useMemo(()=>({key}),[key]);
 const committed=useRef<typeof scope|null>(null);
 const [entry,setEntry]=useState<{key:string|null;id:string|null}>(()=>({key,id:key?readLocal(key):null}));
 const live=useRef(entry);
 useLayoutEffect(()=>{committed.current=scope;const next={key,id:key?readLocal(key):null};live.current=next;setEntry(next);return()=>{if(committed.current===scope)committed.current=null}},[scope,key]);
 const handleTogglePinOnScreen=useCallback((id:string)=>{
  if(!key||committed.current!==scope)return;
  const next=live.current.key===key&&live.current.id===id?null:id;
  writeLocal(key,next);live.current={key,id:next};setEntry(live.current);
 },[key,scope]);
 return {pinnedOnScreenNoteId:entry.key===key?entry.id:null,handleTogglePinOnScreen};
}
