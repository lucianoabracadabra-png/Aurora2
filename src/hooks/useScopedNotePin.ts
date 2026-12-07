import {useCallback,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {readLocal,writeLocal} from '../services/sessionPolicy';
/** UI preference only. Never migrate a global pin to an unverified account/sheet. */
export function useScopedNotePin(actor:string|null,character:string){
 const key=actor&&character?'aurora_note_pin_v1:'+JSON.stringify([actor,character]):null;
 const scope=useMemo(()=>({key}),[key]);
 const committed=useRef<typeof scope|null>(null);
 const [entry,setEntry]=useState<{key:string|null;id:string|null}>(()=>({key,id:key?readLocal(key):null}));
 useLayoutEffect(()=>{committed.current=scope;setEntry({key,id:key?readLocal(key):null});return()=>{if(committed.current===scope)committed.current=null}},[scope,key]);
 const handleTogglePinOnScreen=useCallback((id:string)=>{
  if(!key||committed.current!==scope)return;
  const next=readLocal(key)===id?null:id;
  writeLocal(key,next);setEntry({key,id:next});
 },[key,scope]);
 return {pinnedOnScreenNoteId:entry.key===key?entry.id:null,handleTogglePinOnScreen};
}
