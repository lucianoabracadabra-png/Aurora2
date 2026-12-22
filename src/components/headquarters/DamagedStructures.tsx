import React,{useState} from 'react';
import {Hammer,ChevronRight,AlertTriangle} from 'lucide-react';
import {Modal} from '../ui/Modal';
import {Button} from '../ui/Button';
import {AutoGrowTextarea} from '../ui/AutoGrowTextarea';
import {HQ_DAMAGE_STATES,type Headquarters,type HQDamagedStructure,type HQDamageState} from '../../utils/headquarters';

const stateTone:Record<HQDamageState,string>={
 danificada:'text-amber-300',interditada:'text-rose-300',destruída:'text-rose-300',restrita:'text-amber-300','em obras':'text-cyan-300',recuperada:'text-emerald-300'
};
const field='cosmic-dialog-field w-full min-w-0 bg-black/50 border border-white/10 p-2.5 text-slate-100 text-xs focus:outline-none focus:border-violet-500/60';
export function DamagedStructures({q,editing,change}:{q:Headquarters;editing:boolean;change:(q:Headquarters)=>void}){
 const list=q.damagedStructures??[];
 const [draft,setDraft]=useState<HQDamagedStructure|null>(null);
 if(!list.length)return null;
 return <div className="mt-4 pt-3 border-t border-white/10 space-y-2">
  <div className="flex items-center gap-2">
   <Hammer size={15} className="text-amber-300"/>
   <h3 className="text-[10px] font-bold uppercase tracking-widest text-amber-200">Estruturas a recuperar</h3>
   <span className="ml-auto text-xs text-white/50 font-mono">{q.reservedArea} UE em reserva</span>
  </div>
  {list.map(s=><button key={s.id} type="button" onClick={()=>setDraft({...s})} className="w-full flex items-center gap-3 p-3 rounded-2xl text-left border border-white/10 bg-white/[.025] hover:bg-white/5 cursor-pointer">
    <div className={'size-9 rounded-xl border border-white/10 bg-white/5 grid place-items-center shrink-0 '+stateTone[s.status]}>{s.status==='recuperada'?<Hammer size={17}/>:<AlertTriangle size={17}/>}</div>
    <div className="flex-1 min-w-0"><span className="text-sm font-semibold break-words">{s.name}</span><div className="flex gap-2 flex-wrap text-[10px] mt-0.5"><span className={stateTone[s.status]}>{s.status}</span><span className="text-white/50">{s.originalArea} UE orig.</span></div></div><ChevronRight size={15} className="text-white/40 shrink-0"/>
  </button>)}
  <Modal isOpen={!!draft} onClose={()=>setDraft(null)} title={draft?.name} subtitle={draft?draft.originalArea+' UE na planta original':undefined} icon={<Hammer size={18}/>} theme="amber">
   {draft&&<div className="space-y-3">
    {editing?<><label className="flex flex-col gap-1"><span className="cosmic-dialog-label">Estado</span><select className={field} aria-label="Estado" value={draft.status} onChange={e=>setDraft({...draft,status:e.target.value as HQDamageState})}>{HQ_DAMAGE_STATES.map(s=><option key={s}>{s}</option>)}</select></label><label className="flex flex-col gap-1"><span className="cosmic-dialog-label">Condição</span><AutoGrowTextarea className={field} aria-label="Condição" minRows={3} value={draft.condition} onChange={e=>setDraft({...draft,condition:e.target.value})}/></label></>:<><span className={'text-xs font-semibold uppercase tracking-wider '+stateTone[draft.status]}>{draft.status}</span><p className="text-sm text-white/75 whitespace-pre-wrap">{draft.condition}</p></>}
    <p className="text-xs text-white/50">O espaço não concede perícias nem estações. Para aproveitá-lo, registre a obra em Melhorias e utilize a área em reserva.</p>
    {editing&&<div className="cosmic-dialog-actions justify-end"><Button variant="ghost" size="sm" onClick={()=>setDraft(null)}>Cancelar</Button><Button size="sm" onClick={()=>{change({...q,damagedStructures:list.map(s=>s.id===draft.id?draft:s)});setDraft(null)}}>Salvar estado</Button></div>}
   </div>}
  </Modal>
 </div>;
}
