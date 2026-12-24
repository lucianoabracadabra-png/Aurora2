import React,{useState} from 'react';
import {Castle,Map,Users,Backpack,Plus,X,Clock,Pencil,FolderKanban} from 'lucide-react';
import {BentoBox} from '../BentoBox';
import {Modal} from '../ui/Modal';
import {availableStation,stations,integrityPenalty,facilityType,facilitySkill,type Headquarters,type HQAssignment,type HQIdentity,type HQSkill} from '../../utils/headquarters';
import type {HQStationAction} from '../../utils/headquartersWorkspace';
import type {AuthSession} from '../../services/storageApi';
const accent='#b89258',input='w-full min-w-0 rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-400/60',btn='min-h-10 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200 hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer',primary=btn+' !border-amber-400/35 !bg-amber-500/15 !text-amber-100';
type EditProps={q:Headquarters;editing:boolean;change:(q:Headquarters)=>void};
export function Identity({q,editing,change,right}:EditProps&{right:React.ReactNode}){
 const [plan,setPlan]=useState(false),[open,setOpen]=useState(false),i=q.identity!;
 const patch=(v:Partial<HQIdentity>)=>change({...q,identity:{...i,...v}});
 return <BentoBox title="Identidade" icon={<Castle size={16}/>} accentColor={accent} padding="compact" rightContent={right}>
  <div className={'rounded-2xl border border-white/10 bg-white/[.025] p-3 '+(open?'space-y-3':'flex gap-3 items-center')}>
   <button type="button" aria-expanded={open} aria-label={open?'Recolher retrato':'Ampliar retrato'} onClick={()=>setOpen(!open)} className={'block rounded-xl overflow-hidden border border-amber-400/30 cursor-pointer shrink-0 '+(open?'w-full h-56':'w-28 h-24')}>
    {i.portrait?<img src={i.portrait} alt={q.name} className="size-full object-cover"/>:<span className="size-full grid place-items-center"><Castle className="text-amber-200/50"/></span>}
   </button>
   {!editing?<div className="min-w-0 flex-1"><h1 className="text-xl font-light text-white break-words leading-tight">{q.name}</h1>{q.location&&<p className="text-[11px] text-amber-200/70 mt-1 break-words">{q.location}</p>}{open&&i.purpose&&<p className="text-xs text-white/70 mt-2">{i.purpose}</p>}</div>:<div className="min-w-0 flex-1 space-y-2"><input className={input} aria-label="Nome" value={q.name} onChange={e=>change({...q,name:e.target.value})}/><input className={input} aria-label="Localização" value={q.location} onChange={e=>change({...q,location:e.target.value})}/></div>}
  </div>
  {!editing&&!open&&i.purpose&&<p className="mt-3 text-xs leading-relaxed text-white/65">{i.purpose}</p>}

  {editing?<div className="space-y-2 mt-3">
   {([['purpose','Finalidade'],['history','História'],['owners','Proprietários'],['portrait','Imagem (URL HTTPS ou asset)'],['plan','Planta (URL HTTPS ou asset)']] as const).map(([k,n])=><label key={k} className="block"><span className="text-[10px] uppercase tracking-wider text-white/45">{n}</span>{k==='history'?<textarea className={input} rows={3} value={i[k]} onChange={e=>patch({[k]:e.target.value})}/>:<input className={input} value={i[k]} onChange={e=>patch({[k]:e.target.value})}/>}</label>)}
  </div>:<div className="space-y-2 mt-3">{i.owners&&<div className="text-xs text-white/50">Proprietários: {i.owners}</div>}{i.history&&<details className="text-xs text-white/60"><summary className="cursor-pointer">História</summary><p className="mt-2">{i.history}</p></details>}</div>}
  {i.plan&&<button type="button" onClick={()=>setPlan(true)} className={btn+' mt-3 w-full flex items-center justify-center gap-2'}><Map size={15}/> Planta da Casa</button>}
  <Modal isOpen={plan} onClose={()=>setPlan(false)} title="Planta da Casa" subtitle="Referência histórica / preliminar" theme="amber" maxWidth="4xl"><img src={i.plan} alt="Planta preliminar da casa" className="w-full rounded-xl"/></Modal>
 </BentoBox>
}
export {HeadquartersTraits as Traits} from './HeadquartersTraits';
export type HQOperatorPreset={name:string;username?:string;avatarUrl?:string;kind?:'player'|'recurring-npc'};
export type HQOperatorKind='player'|'recurring-npc'|'random-npc';
export function operatorKind(a:Pick<HQAssignment,'operator'|'operatorUsername'>,operators:HQOperatorPreset[]):HQOperatorKind{
 const name=a.operator.trim().toLowerCase();
 if(a.operatorUsername||operators.some(p=>(p.kind==='player'||Boolean(p.username))&&p.name.toLowerCase()===name))return 'player';
 if(operators.some(p=>p.kind==='recurring-npc'&&p.name.toLowerCase()===name))return 'recurring-npc';
 return 'random-npc';
}
export function operatorDotClass(kind:HQOperatorKind){
 return kind==='player'
  ?'bg-amber-400 shadow-[0_0_5px_rgba(251,191,36,0.75)]'
  :kind==='recurring-npc'
  ?'bg-emerald-400 shadow-[0_0_5px_rgba(52,211,153,0.75)]'
  :'bg-white/90';
}
function formatElapsed(a:HQAssignment,campaignElapsedDay?:number):string|null{
 if(a.startedDay!==undefined&&campaignElapsedDay!==undefined){
  const days=Math.max(0,campaignElapsedDay-a.startedDay);
  if(days===0)return 'Hoje';
  if(days===1)return 'Há 1 dia';
  return `Há ${days} dias`;
 }
 if(a.startedAt){
  const ms=Date.now()-Date.parse(a.startedAt);
  if(Number.isFinite(ms)){
   const hours=Math.floor(ms/3600000);
   if(hours<1)return 'Agora';
   if(hours<24)return `Há ${hours}h`;
   const d=Math.floor(hours/24);
   return d===1?'Há 1 dia real':`Há ${d} dias reais`;
  }
 }
 return null;
}

export function StationPanel({q,facility:f,actor,gm,locked,operate,operators,roll,campaignElapsedDay}:{q:Headquarters;facility:Headquarters['facilities'][number];actor:AuthSession;gm:boolean;locked:boolean;operate:(action:HQStationAction)=>Promise<void>;operators:HQOperatorPreset[];roll?:(skill:HQSkill,facilityId:string,assignmentId:string)=>void;campaignElapsedDay?:number}){
 const [selection,setSelection]=useState<{slot:number;mode:'occupy'|'edit'}|null>(null);
 const [activity,setActivity]=useState('');
 const [operator,setOperator]=useState('');
 const [operatorUsername,setOperatorUsername]=useState<string|undefined>();
 const [projectId,setProjectId]=useState<string>('');
 const [startedDayDraft,setStartedDayDraft]=useState<string>('');
 const [error,setError]=useState('');
 const assignments=q.assignments??[],occupations=assignments.filter(a=>a.facilityId===f.id),enabled=availableStation(f)&&integrityPenalty(q)!==null;
 const presets:HQOperatorPreset[]=operators.some(p=>p.username===actor.username)||gm?operators:[{name:actor.name||actor.username,username:actor.username,kind:'player'},...operators];
 const editingAssignment=selection?.mode==='edit'?occupations.find(a=>a.slot===selection.slot):undefined;
 const occupiedByOther=(p:HQOperatorPreset)=>assignments.some(a=>a.id!==editingAssignment?.id&&(a.operator.toLowerCase()===p.name.toLowerCase()||(p.username!==undefined&&a.owner===p.username)));
 const c=facilityType(f);
 const begin=(slot:number)=>{
  setSelection({slot,mode:'occupy'});
  setActivity('');
  setOperator(gm?'':actor.name||actor.username);
  setOperatorUsername(gm?undefined:actor.username);
  setProjectId('');
  setStartedDayDraft(campaignElapsedDay!==undefined?String(campaignElapsedDay):'');
  setError('');
 };
 const beginEdit=(a:HQAssignment)=>{
  setSelection({slot:a.slot,mode:'edit'});
  setActivity(a.activity);
  setOperator(a.operator);
  setOperatorUsername(a.operatorUsername);
  setProjectId(a.projectId??'');
  setStartedDayDraft(a.startedDay!==undefined?String(a.startedDay):(campaignElapsedDay!==undefined?String(campaignElapsedDay):''));
  setError('');
 };
 const projects=q.projects??[];
 const parsedStartedDay=startedDayDraft.trim()!==''&&Number.isSafeInteger(Number(startedDayDraft))?Number(startedDayDraft):undefined;

 return <div className="space-y-2">
   <div className="flex items-center gap-2"><Users size={13} className="text-amber-300"/><span className="text-[10px] uppercase tracking-wider text-white/55">Estações</span><span className="ml-auto text-xs font-mono text-amber-200">{occupations.length}/{stations(f)}</span></div>
   <div className={'grid gap-2 '+(stations(f)===1?'grid-cols-1':'grid-cols-2')}>{Array.from({length:stations(f)},(_,i)=>{
    const a=occupations.find(a=>a.slot===i+1);
    if(!a){
     return <div key={i} className="min-w-0 rounded-xl border border-white/10 bg-black/15 p-2 flex items-center">
      <button type="button" disabled={locked||!enabled} className={btn+' w-full !min-h-9'} onClick={()=>begin(i+1)}>{enabled?'Ocupar':'Fechada'}</button>
     </div>;
    }
    const kind=operatorKind(a,presets);
    const linkedProject=a.projectId?projects.find(p=>p.id===a.projectId):undefined;
    const elapsed=formatElapsed(a,campaignElapsedDay);
    return <div key={i} className="min-w-0 rounded-xl border border-white/15 bg-slate-500/10 p-2.5 space-y-1.5">
     <div className="flex items-start justify-between gap-1.5">
      <div className="flex items-center gap-1.5 min-w-0">
       <span className={'size-2 rounded-full shrink-0 '+operatorDotClass(kind)}/>
       <span className="text-xs font-semibold text-slate-100 break-words">{a.operator}</span>
      </div>
      <div className="flex items-center gap-1 shrink-0">
       <button type="button" disabled={locked} aria-label={'Editar ocupação de '+a.operator} title="Editar" onClick={()=>beginEdit(a)} className="size-6 rounded-md border border-white/10 bg-white/[.04] hover:bg-white/10 text-slate-300 grid place-items-center disabled:opacity-40 cursor-pointer"><Pencil size={11}/></button>
       <button type="button" disabled={locked} aria-label={'Liberar estação de '+a.operator} title="Liberar" onClick={()=>void operate({kind:'release',facilityId:f.id,slot:i+1}).catch(e=>setError(e instanceof Error?e.message:'Não foi possível liberar.'))} className="size-6 rounded-md border border-white/10 bg-white/[.04] hover:bg-rose-500/20 hover:border-rose-400/35 text-slate-300 hover:text-rose-200 grid place-items-center disabled:opacity-40 cursor-pointer"><X size={12}/></button>
      </div>
     </div>
     <p className="text-xs text-slate-300/80 break-words">{a.activity}</p>
     {(elapsed||linkedProject)&&<div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-slate-400">
      {elapsed&&<span className="inline-flex items-center gap-1"><Clock size={10} className="text-amber-300/80"/>{elapsed}</span>}
      {linkedProject&&<span className="inline-flex items-center gap-1 text-amber-200/85 break-words"><FolderKanban size={10} className="shrink-0"/>{linkedProject.name}</span>}
     </div>}
     {(!enabled||a.used)&&<p className="text-[10px] text-white/40">{!enabled?'Indisponível':'Apoio utilizado'}</p>}
     {(gm||a.owner===actor.username)&&!a.used&&enabled&&roll&&<div className="flex flex-wrap gap-1 pt-0.5">{[c.primary,c.secondary].filter(s=>facilitySkill(f,s)>0).map(s=><button type="button" key={s} className="rounded-lg border border-cyan-400/25 bg-cyan-500/10 text-cyan-200 text-[10px] px-2 py-1 cursor-pointer hover:bg-cyan-500/20" disabled={locked} onClick={()=>roll(s,f.id,a.id)}>{s}</button>)}</div>}
    </div>;
   })}</div>
   {error&&!selection&&<p role="alert" className="text-xs text-rose-300">{error}</p>}
   <Modal isOpen={selection!==null} onClose={()=>{setSelection(null);setError('')}} title={selection?.mode==='edit'?'Editar ocupação':'Ocupar estação'} subtitle={f.name} icon={<Users size={18}/>} theme="amber">
    <div className="space-y-3">
     <div className="grid grid-cols-2 gap-2">{presets.map(p=>{const isOff=occupiedByOther(p);const active=operator===p.name&&operatorUsername===p.username;const pKind=p.kind??(p.username?'player':'recurring-npc');return <button type="button" key={p.username??p.name} aria-label={p.name} disabled={isOff||locked} aria-pressed={active} onClick={()=>{setOperator(p.name);setOperatorUsername(p.username)}} className={'rounded-xl flex items-center text-left gap-2 p-2 border min-w-0 '+(active?'border-amber-400/60 bg-amber-500/10':'border-white/10 bg-white/[.025]')+' disabled:opacity-40 cursor-pointer'}>{p.avatarUrl?<img className="size-8 rounded-full object-cover shrink-0" src={p.avatarUrl} alt=""/>:<div aria-hidden="true" className="size-8 rounded-full grid place-items-center bg-white/5 text-xs text-white/50 shrink-0">{p.name.slice(0,1)}</div>}<span className="text-xs min-w-0 break-words flex-1"><span className="inline-flex items-center gap-1.5"><span className={'size-1.5 rounded-full shrink-0 '+operatorDotClass(pKind)}/><span>{p.name}</span></span>{isOff&&<span className="block text-[10px] text-amber-300">Ocupado</span>}</span></button>})}</div>
     <input className={input} aria-label="Nome do operador" placeholder="Outro personagem ou NPC…" maxLength={80} value={operator} onChange={e=>{const val=e.target.value;setOperator(val);const matched=presets.find(p=>p.name.toLocaleLowerCase()===val.trim().toLocaleLowerCase());setOperatorUsername(matched?.username)}}/>
     <input className={input} aria-label="Atividade" placeholder="Atividade" maxLength={150} value={activity} onChange={e=>setActivity(e.target.value)}/>
     {projects.length>0&&<label className="block"><span className="block text-[10px] uppercase tracking-wider text-white/45 mb-1">Projeto vinculado (opcional)</span><select className={input} aria-label="Projeto vinculado" value={projectId} onChange={e=>setProjectId(e.target.value)}><option value="">Sem projeto vinculado</option>{projects.map(p=><option key={p.id} value={p.id}>{p.name} ({p.status})</option>)}</select></label>}
     {campaignElapsedDay!==undefined&&<label className="block"><span className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-white/45 mb-1"><Clock size={11}/>Dia de início na campanha (atual: {campaignElapsedDay})</span><input className={input} type="number" aria-label="Dia de início" value={startedDayDraft} onChange={e=>setStartedDayDraft(e.target.value)}/></label>}
     {error&&<p role="alert" className="text-xs text-rose-300">{error}</p>}
     <button className={primary+' w-full'} disabled={!operator.trim()||!activity.trim()||locked} onClick={async()=>{if(selection!==null)try{await operate({kind:selection.mode,facilityId:f.id,slot:selection.slot,activity,operator,operatorUsername,projectId:projectId||undefined,startedDay:parsedStartedDay});setSelection(null)}catch(e){setError(e instanceof Error?e.message:'Não foi possível confirmar.')}}}>{selection?.mode==='edit'?'Salvar ocupação':'Ocupar estação'}</button>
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
export function Projects({q,editing,change,campaignElapsedDay}:EditProps&{campaignElapsedDay?:number}){
 const [name,setName]=useState('');
 const assignments=q.assignments??[];
 return <BentoBox title="Projetos" icon={<Clock size={16}/>} accentColor={accent} padding="compact">
  {(q.projects??[]).map(p=>{
   const workers=assignments.filter(a=>a.projectId===p.id);
   return <div key={p.id} className="py-2 border-b border-white/5 space-y-1">
    <div className="flex items-center gap-2">
     <span className="flex-1 text-sm break-words">{p.name}</span>
     {editing?<select aria-label={'Estado de '+p.name} className={input+' !w-36 !text-xs'} value={p.status} onChange={e=>change({...q,projects:q.projects!.map(x=>x.id===p.id?{...x,status:e.target.value as typeof p.status}:x)})}><option>planejado</option><option>em andamento</option><option>concluído</option></select>:<span className="text-xs text-white/50">{p.status}</span>}
     {editing&&<button type="button" aria-label={'Remover '+p.name} className="text-rose-300 cursor-pointer" onClick={()=>change({...q,projects:q.projects!.filter(x=>x.id!==p.id)})}><X size={14}/></button>}
    </div>
    {workers.length>0&&<div className="flex flex-wrap gap-1.5 text-[10px] text-slate-400">
     {workers.map(w=>{const elapsed=formatElapsed(w,campaignElapsedDay);return <span key={w.id} className="inline-flex items-center gap-1 rounded bg-white/[.04] px-1.5 py-0.5"><Clock size={9} className="text-amber-300/80"/>{w.operator}{elapsed?` · ${elapsed}`:''}</span>})}
    </div>}
   </div>;
  })}
  {!q.projects?.length&&<p className="text-xs text-white/40">Sem projetos registrados</p>}
  {editing&&<div className="flex gap-2 mt-3"><input className={input} placeholder="Novo projeto" value={name} onChange={e=>setName(e.target.value)}/><button className={btn} disabled={!name.trim()} onClick={()=>{change({...q,projects:[...(q.projects??[]),{id:crypto.randomUUID(),name:name.trim(),status:'planejado'}]});setName('')}}><Plus size={14}/></button></div>}
 </BentoBox>
}

