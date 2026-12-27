import React, {createContext, useContext} from 'react';
import {ArrowLeft} from 'lucide-react';

export type DockTool = 'auth'|'exp'|'rest'|'dice'|'party'|'notes'|'atlas'|'guide'|'notifications'|'settings'|'recovery'|'calendar'|'aurora'|'spells'|'rituals';
export const DockReturnContext = createContext<(() => void)|null>(null);

/** Only the root dialog opened by the launcher receives this context. */
export function DockBackButton({onClose,onBack}:{
  onClose?:()=>void;
  onBack?:(restore:()=>void)=>void;
}){
  const restore=useContext(DockReturnContext);
  if(!restore || (!onClose&&!onBack))return null;
  return <button type="button" className="cosmic-close cursor-pointer shrink-0"
    aria-label="Voltar ao menu de apps" title="Voltar ao menu de apps"
    onClick={()=>{if(onBack)onBack(restore);else{onClose?.();restore()}}}>
    <ArrowLeft size={18}/>
  </button>;
}
