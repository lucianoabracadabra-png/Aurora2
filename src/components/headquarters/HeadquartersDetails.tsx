import React,{useState} from 'react';
import {Castle,Map,ShieldCheck,ShieldAlert,Sparkles,Users,Backpack,BookOpen,Plus,X,Clock,ArrowUp} from 'lucide-react';
import {BentoBox} from '../BentoBox';
import {Modal} from '../ui/Modal';
import {HQ_TRAIT_CATALOG,HQ_SPECIALIZATION_SUGGESTIONS} from '../../utils/headquartersCatalog';
import {availableStation,stations,integrityPenalty,facilityType,facilitySkill,specializationSlots,traitAvailable,traitsForSource,type Headquarters,type HQRecord,type HQIdentity,type Upgrade,type HQSkill} from '../../utils/headquarters';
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
// The trait is a global HQ record; this component projects it beside its source only.
export function Traits({q,editing,change,facilityId}:EditProps&{facilityId?:string}){
 const [selected,setSelected]=useState<string|null>(null),[adding,setAdding]=useState<HQRecord['kind']|null>(null),[choice,setChoice]=useState(''),[name,setName]=useState(''),[desc,setDesc]=useState(''),[source,setSource]=useState(''),[quality,setQuality]=useState(1);
 const records=traitsForSource(q,facilityId);
 const t=q.traits.find(t=>t.id===selected);
 const catalog=HQ_TRAIT_CATALOG.filter(t=>t.kind===adding);
 function add(){if(!adding||!name.trim()||!desc.trim())return;change({...q,traits:[...q.traits,{id:crypto.randomUUID(),name:name.trim(),description:desc.trim(),kind:adding,active:true,facilityId:facilityId||undefined,source:source.trim(),minQuality:quality}]});setAdding(null)}
 if(!records.length&&!editing)return null;
 return <div className="space-y-2">
  {groups.map(({kind,name:heading,Icon,color})=>{const list=records.filter(t=>t.kind===kind);if(!list.length&&!editing)return null;return <div key={kind}>
   <div className="flex items-center gap-1.5 mb-1.5"><Icon size={13} className={color}/><span className={'text-[10px] font-semibold uppercase tracking-wider '+color}>{heading}</span>{editing&&<button type="button" className="ml-auto p-1 rounded-md hover:bg-white/10" aria-label={'Adicionar '+kind} onClick={()=>{setAdding(kind);setChoice('');setName('');setDesc('');setSource('');setQuality(1)}}><Plus size={14}/></button>}</div>
   <div className="flex flex-wrap gap-1.5">{list.map(t=><button key={t.id} type="button" onClick={()=>setSelected(t.id)} className={'border rounded-lg px-2 py-1.5 text-xs text-left '+(traitAvailable(q,t)?'border-white/10 bg-white/5 '+color:'border-white/5 bg-white/[.025] text-white/40')} title={t.active?(traitAvailable(q,t)?'Consultar efeito':'Fonte indisponível'):'Inativa'}>{t.name}{!traitAvailable(q,t)&&' · inativa'}</button>)}</div>
  </div>})}
  <Modal isOpen={!!t} onClose={()=>setSelected(null)} title={t?.name} theme={t?.kind==='defeito'?'rose':t?.kind==='qualidade'?'emerald':'violet'}>{t&&<div className="space-y-3">
   <p className="text-sm text-slate-200">{t.description}</p><p className="text-xs text-white/50">Fonte: {t.source||q.facilities.find(f=>f.id===t.facilityId)?.name||HQ_TRAIT_CATALOG.find(c=>c.name===t.name)?.source||'Core / estrutura'}</p>
   {t.skill&&<p className="text-xs text-white/50">Perícia vinculada: {t.skill}</p>}<p className="text-xs text-white/50">Qualidade mínima: {t.minQuality??HQ_TRAIT_CATALOG.find(c=>c.name===t.name)?.minQuality??1}</p>
   {editing&&<><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={t.active} onChange={e=>change({...q,traits:q.traits.map(x=>x.id===t.id?{...x,active:e.target.checked,minQuality:x.minQuality??HQ_TRAIT_CATALOG.find(c=>c.name===x.name)?.minQuality??1}:x)})}/> Ativa</label><label className="text-xs text-white/60">Vínculo<select className={input} aria-label="Fonte da característica" value={t.facilityId??''} onChange={e=>{change({...q,traits:q.traits.map(x=>x.id===t.id?{...x,facilityId:e.target.value||undefined,skill:undefined}:x)});setSelected(null)}}><option value="">Core / estrutura</option>{q.facilities.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select></label>
   <button className={btn+' w-full'} onClick={()=>{change({...q,traits:q.traits.filter(x=>x.id!==t.id)});setSelected(null)}}>Remover registro</button></>}
  </div>}</Modal>
  <Modal isOpen={!!adding} onClose={()=>setAdding(null)} title={'Adicionar '+(adding??'')} subtitle={q.facilities.find(f=>f.id===facilityId)?.name??'Core / estrutura'} theme="violet"><div className="space-y-3">
   <select className={input} aria-label="Catálogo de características" value={choice} onChange={e=>{setChoice(e.target.value);const c=catalog.find(t=>t.name===e.target.value);if(c){setName(c.name);setDesc(c.description);setSource(c.source);setQuality(c.minQuality)}}}><option value="">Personalizada / catálogo</option>{catalog.filter(c=>!q.traits.some(t=>t.name===c.name)).map(c=><option key={c.name}>{c.name}</option>)}</select>
   <input className={input} placeholder="Nome" value={name} onChange={e=>setName(e.target.value)}/><textarea className={input} placeholder="Efeito, requisitos e custo/consumo" rows={3} value={desc} onChange={e=>setDesc(e.target.value)}/><input className={input} placeholder="Origem / condição" value={source} onChange={e=>setSource(e.target.value)}/><label className="text-xs text-white/60">Qualidade mínima<input className={input} type="number" min={1} max={7} value={quality} onChange={e=>setQuality(Math.max(1,Math.min(7,Math.floor(Number(e.target.value)||1))))}/></label><button className={primary+' w-full'} disabled={!name.trim()||!desc.trim()||q.traits.some(t=>t.name.toLowerCase()===name.trim().toLowerCase())} onClick={add}>Adicionar característica</button>
  </div></Modal>
 </div>
}
export type HQOperatorPreset={name:string;username?:string;avatarUrl?:string};
export function StationPanel({q,facility:f,actor,gm,locked,operate,operators,roll}:{q:Headquarters;facility:Headquarters['facilities'][number];actor:AuthSession;gm:boolean;locked:boolean;operate:(action:HQStationAction)=>Promise<void>;operators:HQOperatorPreset[];roll?:(skill:HQSkill,facilityId:string,assignmentId:string)=>void}){
 const [selection,setSelection]=useState<number|null>(null),[activity,setActivity]=useState(''),[operator,setOperator]=useState(''),[operatorUsername,setOperatorUsername]=useState<string|undefined>(),[error,setError]=useState('');
 const assignments=q.assignments??[],occupations=assignments.filter(a=>a.facilityId===f.id),enabled=availableStation(f)&&integrityPenalty(q)!==null;
 const presets=gm?operators:[{name:actor.name||actor.username,username:actor.username}];
 const occupied=(p:HQOperatorPreset)=>assignments.some(a=>a.operator.toLowerCase()===p.name.toLowerCase()||p.username!==undefined&&a.owner===p.username);
 const c=facilityType(f);
 const begin=(slot:number)=>{setSelection(slot);setActivity('');setOperator(gm?'':actor.name||actor.username);setOperatorUsername(gm?undefined:actor.username);setError('')};
 return <div className="space-y-2">
   <div className="flex items-center gap-2"><Users size={13} className="text-amber-300"/><span className="text-[10px] uppercase tracking-wider text-white/55">Estações</span><span className="ml-auto text-xs font-mono text-amber-200">{occupations.length}/{stations(f)}</span></div>
   <div className={'grid gap-2 '+(stations(f)===1?'grid-cols-1':'grid-cols-2')}>{Array.from({length:stations(f)},(_,i)=>{const a=occupations.find(a=>a.slot===i+1);
     return <div key={i} className={'min-w-0 rounded-xl border p-2 '+(a?'border-amber-400/25 bg-amber-500/5':'border-white/10 bg-black/15')}><p className="text-[10px] text-white/40 mb-1">Estação {i+1}</p>{a?<><p className="text-xs font-semibold break-words">{a.operator}</p><p className="text-xs text-white/50 break-words">{a.activity}</p><p className={'text-[10px] mt-1 '+(a.used?'text-white/35':'text-emerald-300')}>{!enabled?'Indisponível':a.used?'Apoio utilizado':'Ocupada'}</p>{(gm||a.owner===actor.username)&&<div className="space-y-1.5 mt-2">{!a.used&&enabled&&roll&&<div className="flex flex-wrap gap-1">{[c.primary,c.secondary].filter(s=>facilitySkill(f,s)>0).map(s=><button type="button" key={s} className="rounded-lg border border-cyan-400/25 bg-cyan-500/10 text-cyan-200 text-[10px] px-2 py-1.5" disabled={locked} onClick={()=>roll(s,f.id,a.id)}>{s}</button>)}</div>}<button type="button" disabled={locked} className={btn+' w-full !min-h-8'} onClick={()=>void operate({kind:'release',facilityId:f.id,slot:i+1}).catch(e=>setError(e instanceof Error?e.message:'Não foi possível liberar.'))}>Liberar</button></div>}</>:<button type="button" disabled={locked||!enabled||(!gm&&assignments.some(a=>a.owner===actor.username))} className={btn+' w-full !min-h-8'} onClick={()=>begin(i+1)}>{enabled?'Ocupar':'Fechada'}</button>}</div>
    })}</div>
   {error&&!selection&&<p role="alert" className="text-xs text-rose-300">{error}</p>}
   <Modal isOpen={selection!==null} onClose={()=>{setSelection(null);setError('')}} title="Ocupar estação" subtitle={f.name+' · Estação '+selection} icon={<Users size={18}/>} theme="amber">
    <div className="space-y-3">
     <div className="grid grid-cols-2 gap-2">{presets.map(p=><button type="button" key={p.username??p.name} aria-label={p.name} disabled={occupied(p)||locked} aria-pressed={operator===p.name&&operatorUsername===p.username} onClick={()=>{setOperator(p.name);setOperatorUsername(p.username)}} className={'rounded-xl flex items-center text-left gap-2 p-2 border min-w-0 '+(operator===p.name&&operatorUsername===p.username?'border-amber-400/60 bg-amber-500/10':'border-white/10 bg-white/[.025]')+' disabled:opacity-40'}>{p.avatarUrl?<img className="size-8 rounded-full object-cover" src={p.avatarUrl} alt=""/>:<div aria-hidden="true" className="size-8 rounded-full grid place-items-center bg-white/5 text-xs text-white/50 shrink-0">{p.name.slice(0,1)}</div>}<span className="text-xs min-w-0 break-words">{p.name}{occupied(p)&&<span className="block text-[10px] text-amber-300">Ocupado</span>}</span></button>)}</div>
     {gm&&<input className={input} aria-label="Nome do operador" placeholder="Outro personagem ou NPC…" maxLength={80} value={operator} onChange={e=>{setOperator(e.target.value);setOperatorUsername(operators.find(p=>p.name.toLocaleLowerCase()===e.target.value.trim().toLocaleLowerCase())?.username)}}/>}
     <input className={input} aria-label="Atividade" placeholder="Atividade" maxLength={150} value={activity} onChange={e=>setActivity(e.target.value)}/>
     {error&&<p role="alert" className="text-xs text-rose-300">{error}</p>}
     <button className={primary+' w-full'} disabled={!operator.trim()||!activity.trim()||locked} onClick={async()=>{if(selection!==null)try{await operate({kind:'occupy',facilityId:f.id,slot:selection,activity,operator,operatorUsername});setSelection(null)}catch(e){setError(e instanceof Error?e.message:'Não foi possível ocupar.')}}}>Ocupar estação</button>
    </div>
   </Modal>
 </div>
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
