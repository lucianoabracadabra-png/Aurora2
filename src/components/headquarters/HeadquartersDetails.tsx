import React,{useState} from 'react';
import {Castle,Map,ShieldCheck,ShieldAlert,Sparkles,Users,Backpack,BookOpen,Plus,X,Clock,ArrowUp} from 'lucide-react';
import {BentoBox} from '../BentoBox';
import {Modal} from '../ui/Modal';
import {HQ_TRAIT_CATALOG,HQ_SPECIALIZATION_SUGGESTIONS} from '../../utils/headquartersCatalog';
import {availableStation,stations,integrityPenalty,facilityType,specializationSlots,traitAvailable,type Headquarters,type HQRecord,type HQIdentity,type Upgrade} from '../../utils/headquarters';
import type {HQStationAction} from '../../utils/headquartersWorkspace';
import type {AuthSession} from '../../services/storageApi';
const accent='#b89258',input='w-full min-w-0 rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-400/60',btn='min-h-10 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200 hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer',primary=btn+' !border-amber-400/35 !bg-amber-500/15 !text-amber-100';
type EditProps={q:Headquarters;editing:boolean;change:(q:Headquarters)=>void};
export function Identity({q,editing,change,right}:EditProps&{right:React.ReactNode}){
 const [plan,setPlan]=useState(false),i=q.identity!;
 const patch=(v:Partial<HQIdentity>)=>change({...q,identity:{...i,...v}});
 return <BentoBox title="Identidade" icon={<Castle size={16}/>} accentColor={accent} padding="compact" rightContent={right}>
  <div className="rounded-2xl border border-white/10 overflow-hidden relative bg-white/[.02]">
   {i.portrait?<img src={i.portrait} alt={q.name} className="w-full h-56 sm:h-64 object-cover object-center"/>:<div className="h-32 flex items-center justify-center bg-gradient-to-b from-amber-500/10 to-transparent"><Castle className="text-amber-200/40" size={48}/></div>}
   <div className="p-4 bg-gradient-to-b from-black/10 to-black/30">
    {editing?<div className="space-y-2"><input className={input} aria-label="Nome" value={q.name} onChange={e=>change({...q,name:e.target.value})}/><input className={input} aria-label="Localização" value={q.location} onChange={e=>change({...q,location:e.target.value})}/></div>:<><h1 className="text-2xl font-light text-white break-words">{q.name}</h1><p className="text-xs mt-1 text-amber-100/65">{q.location}</p></>}
    {!editing&&i.purpose&&<p className="text-sm text-white/65 mt-3">{i.purpose}</p>}
   </div>
  </div>
  {editing?<div className="space-y-2 mt-3">
   {([['purpose','Finalidade'],['history','História'],['owners','Proprietários'],['portrait','Imagem (URL HTTPS ou asset)'],['plan','Planta (URL HTTPS ou asset)']] as const).map(([k,n])=><label key={k} className="block"><span className="text-[10px] uppercase tracking-wider text-white/45">{n}</span>{k==='history'?<textarea className={input} rows={3} value={i[k]} onChange={e=>patch({[k]:e.target.value})}/>:<input className={input} value={i[k]} onChange={e=>patch({[k]:e.target.value})}/>}</label>)}
  </div>:<div className="space-y-2 mt-3">{i.owners&&<div className="text-xs text-white/50">Proprietários: {i.owners}</div>}{i.history&&<details className="text-xs text-white/60"><summary className="cursor-pointer">História</summary><p className="mt-2">{i.history}</p></details>}</div>}
  {i.plan&&<button type="button" onClick={()=>setPlan(true)} className={btn+' mt-3 w-full flex items-center justify-center gap-2'}><Map size={15}/> Planta da Casa</button>}
  <Modal isOpen={plan} onClose={()=>setPlan(false)} title="Planta da Casa" subtitle="Referência histórica / preliminar" theme="amber" maxWidth="4xl"><img src={i.plan} alt="Planta preliminar da casa" className="w-full rounded-xl"/></Modal>
 </BentoBox>
}
const groups=[{kind:'qualidade',name:'Qualidades',Icon:ShieldCheck,color:'text-emerald-300'},{kind:'defeito',name:'Defeitos',Icon:ShieldAlert,color:'text-rose-300'},{kind:'habilidade',name:'Habilidades especiais',Icon:Sparkles,color:'text-violet-300'}] as const;
export function Traits({q,editing,change}:EditProps){
 const [selected,setSelected]=useState<string|null>(null),[adding,setAdding]=useState<HQRecord['kind']|null>(null),[choice,setChoice]=useState(''),[name,setName]=useState(''),[desc,setDesc]=useState(''),[source,setSource]=useState(''),[facility,setFacility]=useState(''),[quality,setQuality]=useState(1);
 const t=q.traits.find(t=>t.id===selected);
 const catalog=HQ_TRAIT_CATALOG.filter(t=>t.kind===adding);
 function add(){if(!adding||!name.trim()||!desc.trim())return;change({...q,traits:[...q.traits,{id:crypto.randomUUID(),name:name.trim(),description:desc.trim(),kind:adding,active:false,facilityId:facility||undefined,source:source.trim(),minQuality:quality}]});setAdding(null)}
 return <>
  {groups.map(({kind,name:heading,Icon,color})=><BentoBox key={kind} title={heading} titleClassName={color} icon={<Icon size={16}/>} padding="compact" rightContent={editing&&<button type="button" className={btn+' !min-h-8 !p-2'} aria-label={'Adicionar '+kind} onClick={()=>{setAdding(kind);setChoice('');setName('');setDesc('');setSource('');setFacility('');setQuality(1)}}><Plus size={14}/></button>}>
   <div className="space-y-1">{q.traits.filter(t=>t.kind===kind).map(t=><button key={t.id} type="button" onClick={()=>setSelected(t.id)} className="w-full border border-white/5 rounded-xl bg-white/[.025] hover:bg-white/5 p-3 flex items-center gap-2 text-left"><span className={'size-2 rounded-full shrink-0 '+(traitAvailable(q,t)?'bg-current '+color:'bg-slate-500')}/><span className="flex-1 min-w-0 text-sm break-words">{t.name}</span><span className="text-[10px] shrink-0 text-white/45">{!t.active?'A confirmar':traitAvailable(q,t)?'Ativa':'Suspensa'}</span></button>)}
   {!q.traits.some(t=>t.kind===kind)&&<p className="text-xs text-white/40 py-1">Nenhuma registrada</p>}</div>
  </BentoBox>)}
  <Modal isOpen={!!t} onClose={()=>setSelected(null)} title={t?.name} theme={t?.kind==='defeito'?'rose':t?.kind==='qualidade'?'emerald':'violet'}>{t&&<div className="space-y-3">
   <p className="text-sm text-slate-200">{t.description}</p>
   <p className="text-xs text-white/50">Fonte: {q.facilities.find(f=>f.id===t.facilityId)?.name||t.source||HQ_TRAIT_CATALOG.find(c=>c.name===t.name)?.source||'Estrutura / evento'}</p>
   <p className="text-xs text-white/50">Qualidade mínima: {t.minQuality??HQ_TRAIT_CATALOG.find(c=>c.name===t.name)?.minQuality??1}</p>
   {editing&&<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={t.active} onChange={e=>change({...q,traits:q.traits.map(x=>x.id===t.id?{...x,active:e.target.checked,minQuality:x.minQuality??HQ_TRAIT_CATALOG.find(c=>c.name===x.name)?.minQuality}:x)})}/> Confirmado pelo mestre</label>}
   {editing&&<button className={btn+' w-full'} onClick={()=>{change({...q,traits:q.traits.filter(x=>x.id!==t.id)});setSelected(null)}}>Remover registro</button>}
  </div>}</Modal>
  <Modal isOpen={!!adding} onClose={()=>setAdding(null)} title={'Adicionar '+(adding??'')} theme="violet"><div className="space-y-3">
   <select className={input} aria-label="Catálogo de características" value={choice} onChange={e=>{setChoice(e.target.value);const c=catalog.find(t=>t.name===e.target.value);if(c){setName(c.name);setDesc(c.description);setSource(c.source);setQuality(c.minQuality)}}}><option value="">Personalizada / catálogo</option>{catalog.filter(c=>!q.traits.some(t=>t.name===c.name)).map(c=><option key={c.name}>{c.name}</option>)}</select>
   <input className={input} placeholder="Nome" value={name} onChange={e=>setName(e.target.value)}/><textarea className={input} placeholder="Efeito, requisitos e custo/consumo" rows={3} value={desc} onChange={e=>setDesc(e.target.value)}/><input className={input} placeholder="Origem / condição" value={source} onChange={e=>setSource(e.target.value)}/><select className={input} aria-label="Instalação de origem" value={facility} onChange={e=>setFacility(e.target.value)}><option value="">Estrutura / evento</option>{q.facilities.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select><label className="text-xs text-white/60">Qualidade mínima<input className={input} type="number" min={1} max={7} value={quality} onChange={e=>setQuality(Math.max(1,Math.min(7,Math.floor(Number(e.target.value)||1))))}/></label><button className={primary+' w-full'} disabled={!name.trim()||!desc.trim()||q.traits.some(t=>t.name.toLowerCase()===name.trim().toLowerCase())} onClick={add}>Registrar para confirmação</button>
  </div></Modal>
 </>
}
export function Specializations({q,grow,canEdit}:{q:Headquarters;grow:(u:Upgrade)=>void;canEdit:boolean}){
 const fs=q.facilities.filter(f=>specializationSlots(f)>0);
 return <BentoBox title="Especializações" icon={<BookOpen size={16}/>} padding="compact" titleClassName="text-cyan-300">
  {fs.map(f=><div key={f.id} className="p-2 border-b border-white/5 last:border-0">
   <div className="flex items-center justify-between gap-2"><span className="text-xs text-white/65">{f.name}</span><span className="text-xs font-mono text-white/45">{f.specializations.length}/{specializationSlots(f)} {canEdit&&f.specializations.length<specializationSlots(f)&&<button className="ml-2 text-amber-300" aria-label={'Evoluir especialização '+f.name} onClick={()=>grow({kind:'specialization',id:f.id,name:''})}><Plus size={14}/></button>}</span></div>
   {f.specializations.length?<div className="flex flex-wrap gap-1 mt-2">{f.specializations.map(s=><span key={s} className="rounded-md px-2 py-1 text-xs bg-cyan-500/10 text-cyan-200">{s}{!availableStation(f)&&' · suspensa'}</span>)}</div>:<p className="text-xs text-white/35 mt-1">Vaga disponível</p>}
  </div>)}{!fs.length&&<p className="text-xs text-white/40">Sem vagas</p>}
 </BentoBox>
}
export function StationPanel({q,actor,gm,locked,operate}:{q:Headquarters;actor:AuthSession;gm:boolean;locked:boolean;operate:(action:HQStationAction)=>Promise<void>}){
 const [selection,setSelection]=useState<{facilityId:string;slot:number}|null>(null),[activity,setActivity]=useState(''),[operator,setOperator]=useState('');
 const assignments=q.assignments??[],capacity=q.facilities.filter(availableStation).reduce((n,f)=>n+stations(f),0);
 return <BentoBox title="Estações de trabalho" icon={<Users size={16}/>} accentColor={accent} padding="compact" rightContent={<span className="text-xs font-mono text-amber-200">{assignments.length}/{capacity}</span>}>
   <div className="space-y-3">{q.facilities.map(f=><div key={f.id} className="rounded-xl bg-white/[.025] border border-white/5 p-3">
    <div className="flex justify-between gap-2 mb-2"><span className="text-sm font-medium">{f.name}</span><span className="text-xs text-white/45">{assignments.filter(a=>a.facilityId===f.id).length}/{stations(f)}</span></div>
    <div className="grid grid-cols-2 gap-2">{Array.from({length:stations(f)},(_,i)=>{const a=assignments.find(a=>a.facilityId===f.id&&a.slot===i+1),enabled=availableStation(f)&&integrityPenalty(q)!==null;
     return <div key={i} className={'min-w-0 rounded-xl border p-2 '+(a?'border-amber-400/25 bg-amber-500/5':'border-white/10 bg-black/15')}><p className="text-[10px] text-white/40 mb-1">Estação {i+1}</p>{a?<><p className="text-xs font-semibold break-words">{a.operator}</p><p className="text-xs text-white/50 break-words">{a.activity}</p><p className={'text-[10px] mt-1 '+(a.used?'text-white/35':'text-emerald-300')}>{!enabled?'Indisponível':a.used?'Apoio utilizado':'Ocupada'}</p>{(gm||a.owner===actor.username)&&<button type="button" disabled={locked} className={btn+' w-full mt-2 !min-h-8'} onClick={()=>void operate({kind:'release',facilityId:f.id,slot:i+1}).catch(()=>{})}>Liberar</button>}</>:<button type="button" disabled={locked||!enabled||(!gm&&assignments.some(a=>a.owner===actor.username))} className={btn+' w-full !min-h-8'} onClick={()=>{setSelection({facilityId:f.id,slot:i+1});setActivity('');setOperator('')}}>{enabled?'Ocupar':'Fechada'}</button>}</div>
    })}</div>
   </div>)}</div>
   {!q.facilities.length&&<p className="text-xs text-white/45">Nenhuma estação disponível</p>}
   <Modal isOpen={!!selection} onClose={()=>setSelection(null)} title="Ocupar estação" subtitle={q.facilities.find(f=>f.id===selection?.facilityId)?.name} icon={<Users size={18}/>} theme="amber"><div className="space-y-3">{gm&&<input className={input} aria-label="Operador" placeholder="Operador / NPC (opcional)" value={operator} onChange={e=>setOperator(e.target.value)}/>}<input className={input} aria-label="Atividade" placeholder="Atividade" maxLength={150} value={activity} onChange={e=>setActivity(e.target.value)}/><button className={primary+' w-full'} disabled={!activity.trim()||locked} onClick={async()=>{if(selection)try{await operate({kind:'occupy',...selection,activity,operator});setSelection(null)}catch{setSelection(null)}}}>Ocupar estação</button></div></Modal>
 </BentoBox>
}
export function Inventory({q,editing,change}:EditProps){
 const [name,setName]=useState(''),[quantity,setQuantity]=useState(1),[unit,setUnit]=useState('un.');
 return <BentoBox title="Inventário do QG" icon={<Backpack size={16}/>} accentColor={accent} padding="compact">
  {(q.inventory??[]).map(i=><div key={i.id} className="flex items-center gap-2 py-2 border-b border-white/5"><span className="flex-1 text-sm break-words">{i.name}</span>{editing?<input type="number" min={0} aria-label={'Quantidade '+i.name} className={input+' !w-20'} value={i.quantity} onChange={e=>change({...q,inventory:q.inventory!.map(x=>x.id===i.id?{...x,quantity:Math.max(0,Math.floor(Number(e.target.value)||0))}:x)})}/>:<span className="font-mono text-xs">{i.quantity}</span>}<span className="text-xs text-white/50">{i.unit}</span>{editing&&<button aria-label={'Remover '+i.name} className="text-rose-300" onClick={()=>change({...q,inventory:q.inventory!.filter(x=>x.id!==i.id)})}><X size={14}/></button>}</div>)}
  {!q.inventory?.length&&<p className="text-xs text-white/40">Sem itens registrados</p>}
  {editing&&<div className="space-y-2 mt-3"><input className={input} placeholder="Item" value={name} onChange={e=>setName(e.target.value)}/><div className="grid grid-cols-2 gap-2"><input className={input} type="number" min={0} aria-label="Quantidade" value={quantity} onChange={e=>setQuantity(Math.max(0,Math.floor(Number(e.target.value)||0)))}/><input className={input} aria-label="Unidade" value={unit} onChange={e=>setUnit(e.target.value)}/></div><button className={btn+' w-full'} disabled={!name.trim()} onClick={()=>{change({...q,inventory:[...(q.inventory??[]),{id:crypto.randomUUID(),name:name.trim(),quantity,unit}]});setName('')}}>Adicionar item</button></div>}
 </BentoBox>
}
export function Projects({q,editing,change}:EditProps){
 const [name,setName]=useState('');
 return <BentoBox title="Projetos" icon={<Clock size={16}/>} accentColor={accent} padding="compact">
  {(q.projects??[]).map(p=><div key={p.id} className="flex items-center gap-2 py-2 border-b border-white/5"><span className="flex-1 text-sm break-words">{p.name}</span>{editing?<select aria-label={'Estado de '+p.name} className={input+' !w-36 !text-xs'} value={p.status} onChange={e=>change({...q,projects:q.projects!.map(x=>x.id===p.id?{...x,status:e.target.value as typeof p.status}:x)})}><option>planejado</option><option>em andamento</option><option>concluído</option></select>:<span className="text-xs text-white/50">{p.status}</span>}</div>)}
  {!q.projects?.length&&<p className="text-xs text-white/40">Sem projetos registrados</p>}
  {editing&&<div className="flex gap-2 mt-3"><input className={input} placeholder="Novo projeto" value={name} onChange={e=>setName(e.target.value)}/><button className={btn} disabled={!name.trim()} onClick={()=>{change({...q,projects:[...(q.projects??[]),{id:crypto.randomUUID(),name:name.trim(),status:'planejado'}]});setName('')}}><Plus size={14}/></button></div>}
 </BentoBox>
}
