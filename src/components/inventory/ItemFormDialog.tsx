import React,{useId} from 'react';
import {createPortal} from 'react-dom';
import {Plus,Edit3,X,Check} from 'lucide-react';
import {ItemFormTabs,type ItemFormTab} from './ItemFormTabs';
import {Button} from '../ui/Button';
type Props={mode:'create'|'edit';dialogRef:React.RefObject<HTMLDivElement|null>;bodyRef:React.RefObject<HTMLDivElement|null>;layer:{zIndex:number;isTopLayer:()=>boolean};activeTab:ItemFormTab;onTabChange:(tab:ItemFormTab)=>void;onClose:()=>void;onDiscard:()=>void;onSubmit:(e:React.FormEvent<HTMLFormElement>)=>void;submitLabel:string;disabled?:boolean;children:React.ReactNode};
export function ItemFormDialog({mode,dialogRef,bodyRef,layer,activeTab,onTabChange,onClose,onDiscard,onSubmit,submitLabel,disabled,children}:Props){
 const id=useId(),create=mode==='create';
 if(typeof document==='undefined')return null;
 return createPortal(
 <div className="cosmic-overlay fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
  ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={create?'Criar item':'Editar item'} data-cosmic-theme="amber" style={{zIndex:layer.zIndex}} onClick={e=>{e.stopPropagation();if(e.target===e.currentTarget&&layer.isTopLayer())onClose()}}>
  <div className="cosmic-dialog-panel border max-w-2xl w-full h-[88dvh] max-h-[820px] flex flex-col overflow-hidden" onClick={e=>e.stopPropagation()}>
   <div className="cosmic-dialog-header flex items-center justify-between shrink-0">
    <div className="flex items-center gap-2.5 min-w-0"><div className="cosmic-dialog-icon cosmic-theme-icon border flex items-center justify-center">{create?<Plus size={18}/>:<Edit3 size={18}/>}</div>
    <span className="cosmic-dialog-title text-slate-100">{create?'Novo Item':'Editar Item'}</span></div>
    <button type="button" aria-label="Fechar formulário" onClick={onClose} className="cosmic-close text-white/40 hover:text-white p-1 rounded-lg cursor-pointer"><X size={18}/></button>
   </div>
   <form onSubmit={onSubmit} className="flex-1 min-h-0 flex flex-col overflow-hidden">
    <ItemFormTabs activeTab={activeTab} onChange={onTabChange} bodyRef={bodyRef} idPrefix={id} label={create?'Etapas de criação do item':'Etapas de edição do item'}/>
    <div ref={bodyRef} id={id+'-panel'} role="tabpanel" aria-labelledby={id+'-'+activeTab} className="cosmic-dialog-body cosmic-dialog-body-standard flex-1 min-h-0 overflow-y-auto scroll-smooth flex flex-col gap-4 custom-scrollbar">{children}</div>
    <div className="cosmic-dialog-footer flex items-center justify-end shrink-0">
     <Button type="button" onClick={onDiscard} theme="amber" variant="ghost" size="sm">Descartar rascunho</Button>
     <Button type="submit" disabled={disabled} theme="amber" size="sm" icon={create?<Check size={16}/>:undefined}>{submitLabel}</Button>
    </div>
   </form>
  </div>
 </div>,document.body);
}
