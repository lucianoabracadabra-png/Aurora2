import React,{useId} from 'react';
import {createPortal} from 'react-dom';
import {Plus,Edit3,X,Check} from 'lucide-react';
import {ItemFormTabs,type ItemFormTab} from './ItemFormTabs';
type Props={mode:'create'|'edit';dialogRef:React.RefObject<HTMLDivElement|null>;bodyRef:React.RefObject<HTMLDivElement|null>;layer:{zIndex:number;isTopLayer:()=>boolean};activeTab:ItemFormTab;onTabChange:(tab:ItemFormTab)=>void;onClose:()=>void;onDiscard:()=>void;onSubmit:(e:React.FormEvent<HTMLFormElement>)=>void;submitLabel:string;disabled?:boolean;children:React.ReactNode};
export function ItemFormDialog({mode,dialogRef,bodyRef,layer,activeTab,onTabChange,onClose,onDiscard,onSubmit,submitLabel,disabled,children}:Props){
 const id=useId(),create=mode==='create';
 if(typeof document==='undefined')return null;
 return createPortal(
 <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 cosmic-overlay cosmic-legacy-dialog"
  ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={create?'Criar item':'Editar item'} data-cosmic-theme="amber" style={{zIndex:layer.zIndex}} onClick={e=>{e.stopPropagation();if(e.target===e.currentTarget&&layer.isTopLayer())onClose()}}>
  <div className={`bg-[#0b0816] border ${create?'border-amber-500/30':'border-amber-500/40'} rounded-3xl max-w-2xl w-full h-[88vh] max-h-[820px] min-h-[440px] shadow-2xl flex flex-col overflow-hidden text-xs animate-in fade-in zoom-in-95 duration-200 ease-out`} onClick={e=>e.stopPropagation()}>
   <div className="cosmic-dialog-header flex items-center justify-between border-b border-white/10 px-5 py-4 shrink-0 bg-white/[0.02]">
    <div className={`flex items-center ${create?'gap-2.5':'gap-2'} text-amber-400 font-bold text-sm`}>{create?<Plus size={18} className="stroke-[2.5]"/>:<Edit3 size={16}/>}
    <span className="cosmic-dialog-title uppercase tracking-wider">{create?'Novo Item':'Editar Item'}</span></div>
    <button type="button" aria-label="Fechar formulário" onClick={onClose} className="cosmic-close text-white/40 hover:text-white p-1 rounded-lg cursor-pointer"><X size={18}/></button>
   </div>
   <form onSubmit={onSubmit} className="flex-1 min-h-0 flex flex-col overflow-hidden">
    <ItemFormTabs activeTab={activeTab} onChange={onTabChange} bodyRef={bodyRef} idPrefix={id} label={create?'Etapas de criação do item':'Etapas de edição do item'}/>
    <div ref={bodyRef} id={id+'-panel'} role="tabpanel" aria-labelledby={id+'-'+activeTab} className="flex-1 min-h-0 overflow-y-auto scroll-smooth p-4 sm:p-6 flex flex-col gap-4 custom-scrollbar">{children}</div>
    <div className="cosmic-dialog-footer flex items-center justify-end gap-2 p-3 sm:p-4 border-t border-white/10 shrink-0 bg-black/40">
     <button type="button" onClick={onDiscard} className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer">Descartar rascunho</button>
     <button type="submit" disabled={disabled} className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-black font-bold transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] cursor-pointer flex items-center gap-1.5 disabled:opacity-50">{create&&<Check size={16}/>}<span>{submitLabel}</span></button>
    </div>
   </form>
  </div>
 </div>,document.body);
}
