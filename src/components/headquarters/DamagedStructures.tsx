import React,{useState} from 'react';
import {Hammer,ChevronRight,AlertTriangle,CheckCircle2,ArrowUp} from 'lucide-react';
import {Modal} from '../ui/Modal';
import {Button} from '../ui/Button';
import {AutoGrowTextarea} from '../ui/AutoGrowTextarea';
import {HQ_DAMAGE_STATES,HQ_CATALOG,PROFILE_RULES,recoveredDamageArea,remainingDamageArea,type Headquarters,type HQDamagedStructure,type HQDamageState,type Upgrade} from '../../utils/headquarters';

const stateTone:Record<HQDamageState,string>={
 danificada:'text-amber-300',interditada:'text-rose-300',destruída:'text-rose-300',restrita:'text-amber-300','em obras':'text-cyan-300',recuperada:'text-emerald-300'
};
const field='cosmic-dialog-field w-full min-w-0 bg-black/50 border border-white/10 p-2.5 text-slate-100 text-xs focus:outline-none focus:border-violet-500/60';
const suggested:Record<string,string>={'old-workshop':'forge','old-storage':'pantry','study-rooms':'study','old-archive':'archive','basement-collapse':'vault'};
export function DamagedStructures({q,editing,canEdit,change,grow}:{q:Headquarters;editing:boolean;canEdit:boolean;change:(q:Headquarters)=>void;grow:(u:Upgrade)=>void}){
 const list=q.damagedStructures??[];
 const [draft,setDraft]=useState<HQDamagedStructure|null>(null);
 const [historyOpen,setHistoryOpen]=useState(false);
 if(!list.length)return null;
 const outstanding=list.filter(s=>remainingDamageArea(s)>0);
 const completed=list.filter(s=>remainingDamageArea(s)===0);
 const current=draft&&list.find(s=>s.id===draft.id);
 const available=current?Math.min(remainingDamageArea(current),q.reservedArea):0;
 function beginRecovery(s:HQDamagedStructure){
  const area=Math.min(remainingDamageArea(s),q.reservedArea);
  const options=HQ_CATALOG.filter(c=>PROFILE_RULES[c.profile].areas[1]<=area);
  const choice=options.find(c=>c.id===suggested[s.id])??options[0];
  if(!choice)return;
  setDraft(null);grow({kind:'build',type:choice.id,reclaim:true,damagedStructureId:s.id});
 }
 const row=(s:HQDamagedStructure)=><button key={s.id} type="button" onClick={()=>setDraft({...s})} className="w-full flex items-center gap-3 p-3 rounded-2xl text-left border border-white/10 bg-white/[.025] hover:bg-white/5 cursor-pointer">
   <div className={'size-9 rounded-xl border border-white/10 bg-white/5 grid place-items-center shrink-0 '+stateTone[s.status]}>{remainingDamageArea(s)===0?<CheckCircle2 size={17}/>:<AlertTriangle size={17}/>}</div>
   <div className="flex-1 min-w-0"><span className="text-sm font-semibold break-words">{s.name}</span><div className="flex gap-2 flex-wrap text-[10px] mt-0.5"><span className={stateTone[s.status]}>{s.status}</span><span className="text-white/50">{remainingDamageArea(s)>0?remainingDamageArea(s)+' UE restantes':s.originalArea+' UE recuperadas'}</span>{recoveredDamageArea(s)>0&&remainingDamageArea(s)>0&&<span className="text-emerald-300">{recoveredDamageArea(s)}/{s.originalArea} UE recuperadas</span>}</div></div><ChevronRight size={15} className="text-white/40 shrink-0"/>
  </button>;
 return <div className="mt-4 pt-3 border-t border-white/10 space-y-2">
  <div className="flex items-center gap-2">
   <Hammer size={15} className="text-amber-300"/>
   <h3 className="text-[10px] font-bold uppercase tracking-widest text-amber-200">Estruturas a recuperar</h3>
   <span className="ml-auto text-xs text-white/50 font-mono">{q.reservedArea} UE em reserva</span>
  </div>
  {outstanding.map(row)}
  {!outstanding.length&&<p className="text-xs text-emerald-300">Todas as áreas registradas foram aproveitadas.</p>}
  {completed.length>0&&<div className="space-y-2"><button type="button" aria-expanded={historyOpen} onClick={()=>setHistoryOpen(!historyOpen)} className="w-full flex items-center gap-2 text-xs text-emerald-300/80 py-2 text-left"><CheckCircle2 size={14}/> Recuperadas ({completed.length}) <ChevronRight size={14} className={'ml-auto transition-transform '+(historyOpen?'rotate-90':'')}/></button>{historyOpen&&completed.map(row)}</div>}
  <Modal isOpen={!!draft} onClose={()=>setDraft(null)} title={draft?.name} subtitle={draft?draft.originalArea+' UE na planta original':undefined} icon={<Hammer size={18}/>} theme="amber">
   {draft&&current&&<div className="space-y-3">
    <div className="grid grid-cols-2 gap-2"><div className="rounded-xl border border-white/10 bg-white/5 p-2.5"><span className="text-[10px] text-white/50">Área aproveitada</span><p className="text-lg font-mono text-emerald-300">{recoveredDamageArea(current)}/{current.originalArea} UE</p></div><div className="rounded-xl border border-white/10 bg-white/5 p-2.5"><span className="text-[10px] text-white/50">Reserva disponível</span><p className="text-lg font-mono text-amber-300">{available} UE</p></div></div>
    {!!current.recovery?.length&&<div className="rounded-xl border border-emerald-400/15 bg-emerald-500/5 p-2.5"><span className="text-[10px] uppercase text-emerald-300">Instalações construídas</span>{current.recovery.map(r=><div key={r.facilityId} className="text-xs flex justify-between gap-2 mt-1"><span>{q.facilities.find(f=>f.id===r.facilityId)?.name}</span><span className="text-white/50">{r.area} UE</span></div>)}</div>}
    {editing?<><label className="flex flex-col gap-1"><span className="cosmic-dialog-label">Estado</span><select className={field} aria-label="Estado" disabled={remainingDamageArea(current)===0} value={draft.status} onChange={e=>setDraft({...draft,status:e.target.value as HQDamageState})}>{HQ_DAMAGE_STATES.map(s=><option key={s}>{s}</option>)}</select></label><label className="flex flex-col gap-1"><span className="cosmic-dialog-label">Condição registrada</span><AutoGrowTextarea className={field} aria-label="Condição" minRows={3} value={draft.condition} onChange={e=>setDraft({...draft,condition:e.target.value})}/></label></>:<><span className={'text-xs font-semibold uppercase tracking-wider '+stateTone[current.status]}>{current.status}</span>{current.condition&&<div className="space-y-1">{current.recovery?.length&&<p className="text-[10px] uppercase text-white/45">Condição registrada antes da obra</p>}<p className="text-sm text-white/75 whitespace-pre-wrap">{current.condition}</p></div>}</>}
    {available>0&&<p className="text-xs text-white/50">A área em reserva não fornece perícias ou estações até a instalação ser construída.</p>}
    {editing&&<div className="cosmic-dialog-actions justify-end"><Button variant="ghost" size="sm" onClick={()=>setDraft(null)}>Cancelar</Button><Button size="sm" onClick={()=>{change({...q,damagedStructures:list.map(s=>s.id===draft.id?{...s,status:draft.status,condition:draft.condition}:s)});setDraft(null)}}>Salvar estado</Button></div>}
    {canEdit&&available>0&&<Button className="w-full" theme="amber" icon={<ArrowUp size={15}/>} onClick={()=>beginRecovery(current)}>Recuperar / construir instalação</Button>}
   </div>}
  </Modal>
 </div>;
}
