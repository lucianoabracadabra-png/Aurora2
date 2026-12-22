import {useEffect,useRef} from 'react';
import {HQ_STOPS} from '../utils/headquartersNavigation';
import {navigationScope,pickPosition,type Environment,type Position} from '../utils/navigationContext';
const ids={headquarters:['hq-overview',...Object.values(HQ_STOPS).flat().map(s=>s.id).filter(id=>id!=='hq-overview')],sheet:['page-start','identidade','vantagens','personalidade','dominios','spiritus','fisico','mental','social','natureza','hp','equipamentos','inv-equipamentos','inv-riquezas','inv-mochila','inv-armazem','hab-especiais'],battleTracker:['page-start','bt-timeline','bt-queue','bt-summary','bt-weapons','bt-equipment','bt-combatants','bt-gm','bt-rules']};
export function useEnvironmentPosition(actor:string|null|undefined,character:string,environment:Environment,onRestore:()=>void){
 const saved=useRef(new Map<string,Position>()),pending=useRef<{key:string;position:Position}|null>(null);
 const key=navigationScope(actor,character,environment);
 const capture=(next:Environment)=>{
  const anchors=ids[environment].flatMap(id=>{const element=document.getElementById(id);return element?[{id,top:element.getBoundingClientRect().top}]:[]});
  if(anchors.length)saved.current.set(key,pickPosition(anchors,ids[environment][0]));
  const target=navigationScope(actor,character,next);
  pending.current={key:target,position:saved.current.get(target)??{anchor:ids[next][0],offset:0}};
 };
 useEffect(()=>{
  const request=pending.current;if(!request||request.key!==key)return;
  let frame=0,observer:MutationObserver|undefined;
  const apply=()=>{const el=document.getElementById(request.position.anchor);if(!el)return false;pending.current=null;observer?.disconnect();onRestore();window.scrollTo({top:Math.max(0,window.scrollY+el.getBoundingClientRect().top-request.position.offset),behavior:'instant' as ScrollBehavior});return true};
  frame=requestAnimationFrame(()=>{if(!apply()){observer=new MutationObserver(()=>{apply()});observer.observe(document.body,{childList:true,subtree:true})}});
  const timeout=setTimeout(()=>{observer?.disconnect();if(pending.current===request)pending.current=null},5000);
  return ()=>{cancelAnimationFrame(frame);clearTimeout(timeout);observer?.disconnect()};
 },[key]);
 return capture;
}

