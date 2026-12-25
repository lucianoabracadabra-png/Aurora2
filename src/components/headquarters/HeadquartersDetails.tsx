import React,{useState} from 'react';
import {
 Castle,Map,Users,Backpack,Plus,X,Clock,Pencil,FolderKanban,Building2,Trash2,
 Play,Pause,Check,ChevronDown,Settings,Dices,FileText,Ban,History,AlertTriangle,UserPlus,Sparkles,RefreshCw
} from 'lucide-react';
import {BentoBox} from '../BentoBox';
import {Modal} from '../ui/Modal';
import {HQOperatorBadge} from './HQTags';
import {
 availableStation,stations,integrityPenalty,
 type Headquarters,type HQAssignment,type HQIdentity,type HQProject,type HQProjectKind,type HQSkill,type HQDedication,type HQProjectEvaluation
} from '../../utils/headquarters';
import {
 DEDICATION_LEVELS,DEFAULT_PROJECT_RARITY,
 summarizeProjectMetrics,getQualitySpec,formatExpValue,formatJEValue,
 type HQProjectReport
} from '../../utils/headquartersProjects';
import type {HQProjectAction,HQStationAction} from '../../utils/headquartersWorkspace';
import type {AuthSession} from '../../services/storageApi';
import type {DiceRollRequest} from '../../utils/diceRollRequest';
import {
 HQProjectFormModal,HQProjectRollLauncherModal,HQProjectVoidModal,HQProjectCompletionModal,HQProjectSettingsModal
} from './HQProjectModals';
import {HQProjectReportModal,HQCompletedProjectsArchiveModal} from './HQProjectReportModal';

const accent='#b89258',input='w-full min-w-0 rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-400/60',btn='min-h-10 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200 hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer',primary=btn+' !border-amber-400/35 !bg-amber-500/15 !text-amber-100';
const PROJECT_KIND_LABELS:Record<HQProjectKind,string>={projeto:'Projeto',reforma:'Reforma',evolucao:'Evolução'};
const PROJECT_KIND_CLASSES:Record<HQProjectKind,string>={
 projeto:'border-amber-400/30 bg-amber-500/10 text-amber-200',
 reforma:'border-orange-400/30 bg-orange-500/10 text-orange-200',
 evolucao:'border-violet-400/30 bg-violet-500/10 text-violet-200',
};
const PROJECT_STATUS_CLASSES:Record<HQProject['status'],string>={
 'planejado':'border-slate-400/30 bg-slate-500/10 text-slate-300',
 'em andamento':'border-emerald-400/30 bg-emerald-500/10 text-emerald-200',
 'pausado':'border-amber-400/30 bg-amber-500/10 text-amber-200',
 'concluído':'border-violet-400/30 bg-violet-500/10 text-violet-200',
};

type EditProps={q:Headquarters;editing:boolean;change:(q:Headquarters)=>void};
export function Identity({q,editing,change,right}:EditProps&{right:React.ReactNode}){
 const [plan,setPlan]=useState(false),[open,setOpen]=useState(false),i=q.identity!;
 const patch=(v:Partial<HQIdentity>)=>change({...q,identity:{...i,...v}});
 return <BentoBox title="Identidade" icon={<Castle size={16}/>} accentColor={accent} rightContent={right}>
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
export function formatElapsed(a:Pick<HQAssignment,'startedDay'|'startedAt'>,campaignElapsedDay?:number):string|null{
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
export function projectTiming(p:HQProject,workers:HQAssignment[],campaignElapsedDay?:number){
 const workerDays=workers.map(w=>w.startedDay).filter((d):d is number=>d!==undefined);
 const startDay=p.startedDay??(workerDays.length?Math.min(...workerDays):undefined);
 const elapsedDays=(startDay!==undefined&&campaignElapsedDay!==undefined)?Math.max(0,campaignElapsedDay-startDay):undefined;
 const progressPct=(elapsedDays!==undefined&&p.targetDays&&p.targetDays>0)?Math.min(100,Math.round((elapsedDays/p.targetDays)*100)):undefined;
 return {startDay,elapsedDays,progressPct};
}

export function StationPanel({q,facility:f,actor,gm,locked,operate,operators,campaignElapsedDay,projectChange}:{q:Headquarters;facility:Headquarters['facilities'][number];actor:AuthSession;gm:boolean;locked:boolean;operate:(action:HQStationAction)=>Promise<void>;operators:HQOperatorPreset[];roll?:(skill:HQSkill,facilityId:string,assignmentId:string)=>void;campaignElapsedDay?:number;projectChange?:(action:HQProjectAction)=>Promise<void>}){
 const [selection,setSelection]=useState<{slot:number;mode:'occupy'|'edit'}|null>(null);
 const [activity,setActivity]=useState('');
 const [operator,setOperator]=useState('');
 const [operatorUsername,setOperatorUsername]=useState<string|undefined>();
 const [projectId,setProjectId]=useState<string>('');
 const [startedDayDraft,setStartedDayDraft]=useState<string>('');
 const [quickProjOpen,setQuickProjOpen]=useState(false);
 const [quickProjName,setQuickProjName]=useState('');
 const [quickProjKind,setQuickProjKind]=useState<HQProjectKind>('projeto');
 const [quickProjDays,setQuickProjDays]=useState('');
 const [error,setError]=useState('');
 const assignments=q.assignments??[],occupations=assignments.filter(a=>a.facilityId===f.id),enabled=availableStation(f)&&integrityPenalty(q)!==null;
 const presets:HQOperatorPreset[]=operators.some(p=>p.username===actor.username)||gm?operators:[{name:actor.name||actor.username,username:actor.username,kind:'player'},...operators];
 const editingAssignment=selection?.mode==='edit'?occupations.find(a=>a.slot===selection.slot):undefined;
 const occupiedByOther=(p:HQOperatorPreset)=>assignments.some(a=>a.id!==editingAssignment?.id&&(a.operator.toLowerCase()===p.name.toLowerCase()||(p.username!==undefined&&a.owner===p.username)));
 const begin=(slot:number)=>{
  setSelection({slot,mode:'occupy'});
  setActivity('');
  setOperator(gm?'':actor.name||actor.username);
  setOperatorUsername(gm?undefined:actor.username);
  setProjectId('');
  setStartedDayDraft(campaignElapsedDay!==undefined?String(campaignElapsedDay):'');
  setQuickProjOpen(false);
  setQuickProjName('');
  setQuickProjDays('');
  setError('');
 };
 const beginEdit=(a:HQAssignment)=>{
  setSelection({slot:a.slot,mode:'edit'});
  setActivity(a.activity);
  setOperator(a.operator);
  setOperatorUsername(a.operatorUsername);
  setProjectId(a.projectId??'');
  setStartedDayDraft(a.startedDay!==undefined?String(a.startedDay):(campaignElapsedDay!==undefined?String(campaignElapsedDay):''));
  setQuickProjOpen(false);
  setError('');
 };
 const projects=(q.projects??[]).filter(p=>p.status!=='concluído');
 const parsedStartedDay=startedDayDraft.trim()!==''&&Number.isSafeInteger(Number(startedDayDraft))?Number(startedDayDraft):undefined;

 const createQuickProject=async()=>{
  if(!projectChange||!quickProjName.trim()||locked)return;
  const days=quickProjDays.trim()!==''?Number(quickProjDays):undefined;
  if(days!==undefined&&(!Number.isSafeInteger(days)||days<1||days>10000)){setError('Prazo deve ser um número inteiro de dias (1 a 10.000).');return}
  setError('');
  try{
   const beforeIds=new Set((q.projects??[]).map(p=>p.id));
   await projectChange({
    kind:'create',
    name:quickProjName.trim(),
    projectKind:quickProjKind,
    rarity:DEFAULT_PROJECT_RARITY,
    facilityId:f.id,
    status:'em andamento',
    targetDays:days,
    targetJE:days,
    createdDay:campaignElapsedDay,
    startedDay:parsedStartedDay??campaignElapsedDay,
    autoSuggestEvaluations:true,
   });
   setQuickProjOpen(false);setQuickProjName('');setQuickProjDays('');
   const latest=(q.projects??[]).find(p=>!beforeIds.has(p.id));
   if(latest)setProjectId(latest.id);
  }catch(e){setError(e instanceof Error?e.message:'Não foi possível criar o projeto.')}
 };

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
    const linkedProject=a.projectId?(q.projects??[]).find(p=>p.id===a.projectId):undefined;
    const elapsed=formatElapsed(a,campaignElapsedDay);
    return <div key={i} className="min-w-0 rounded-xl border border-white/15 bg-slate-500/10 p-2.5 space-y-1.5">
     <div className="flex items-start justify-between gap-1.5">
      <HQOperatorBadge dotClass={operatorDotClass(kind)} name={a.operator} title={a.operator} muted={a.used}/>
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
    </div>;
   })}</div>
   {error&&!selection&&<p role="alert" className="text-xs text-rose-300">{error}</p>}
   <Modal isOpen={selection!==null} onClose={()=>{setSelection(null);setError('')}} title={selection?.mode==='edit'?'Editar ocupação':'Ocupar estação'} subtitle={f.name} icon={<Users size={18}/>} theme="amber">
    <div className="space-y-3">
     <div className="grid grid-cols-2 gap-2">{presets.map(p=>{const isOff=occupiedByOther(p);const active=operator===p.name&&operatorUsername===p.username;const pKind=p.kind??(p.username?'player':'recurring-npc');return <button type="button" key={p.username??p.name} aria-label={p.name} disabled={isOff||locked} aria-pressed={active} onClick={()=>{setOperator(p.name);setOperatorUsername(p.username)}} className={'rounded-xl flex items-center text-left gap-2 p-2 border min-w-0 '+(active?'border-amber-400/60 bg-amber-500/10':'border-white/10 bg-white/[.025]')+' disabled:opacity-40 cursor-pointer'}>{p.avatarUrl?<img className="size-8 rounded-full object-cover shrink-0" src={p.avatarUrl} alt=""/>:<div aria-hidden="true" className="size-8 rounded-full grid place-items-center bg-white/5 text-xs text-white/50 shrink-0">{p.name.slice(0,1)}</div>}<span className="text-xs min-w-0 break-words flex-1"><span className="inline-flex items-center gap-1.5"><span className={'size-1.5 rounded-full shrink-0 '+operatorDotClass(pKind)}/><span>{p.name}</span></span>{isOff&&<span className="block text-[10px] text-amber-300">Ocupado</span>}</span></button>})}</div>
     <input className={input} aria-label="Nome do operador" placeholder="Outro personagem ou NPC…" maxLength={80} value={operator} onChange={e=>{const val=e.target.value;setOperator(val);const matched=presets.find(p=>p.name.toLocaleLowerCase()===val.trim().toLocaleLowerCase());setOperatorUsername(matched?.username)}}/>
     <input className={input} aria-label="Atividade" placeholder="Atividade" maxLength={150} value={activity} onChange={e=>setActivity(e.target.value)}/>
     <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
       <span className="block text-[10px] uppercase tracking-wider text-white/45">Projeto vinculado (opcional)</span>
       {projectChange&&!locked&&<button type="button" onClick={()=>setQuickProjOpen(v=>!v)} className="text-[11px] text-amber-300 hover:text-amber-200 cursor-pointer">{quickProjOpen?'Fechar novo':'+ Novo projeto'}</button>}
      </div>
      <select className={input} aria-label="Projeto vinculado" value={projectId} onChange={e=>setProjectId(e.target.value)}>
       <option value="">Sem projeto vinculado</option>
       {projects.map(p=><option key={p.id} value={p.id}>{p.name} ({p.status})</option>)}
      </select>
      {quickProjOpen&&projectChange&&<div className="rounded-xl border border-amber-400/25 bg-amber-500/5 p-2.5 space-y-2">
       <input className={input} placeholder="Nome do projeto nesta instalação" maxLength={120} value={quickProjName} onChange={e=>setQuickProjName(e.target.value)}/>
       <div className="grid grid-cols-2 gap-2">
        <select className={input} aria-label="Tipo de projeto" value={quickProjKind} onChange={e=>setQuickProjKind(e.target.value as HQProjectKind)}><option value="projeto">Projeto</option><option value="reforma">Reforma</option><option value="evolucao">Evolução</option></select>
        <input className={input} type="number" min={1} max={10000} placeholder="Prazo (dias)" aria-label="Prazo em dias" value={quickProjDays} onChange={e=>setQuickProjDays(e.target.value)}/>
       </div>
       <button type="button" disabled={!quickProjName.trim()||locked} onClick={()=>void createQuickProject()} className={primary+' w-full !min-h-9'}>Criar e disponibilizar projeto</button>
      </div>}
     </div>
     {campaignElapsedDay!==undefined&&<label className="block"><span className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-white/45 mb-1"><Clock size={11}/>Dia de início na campanha (atual: {campaignElapsedDay})</span><input className={input} type="number" aria-label="Dia de início" value={startedDayDraft} onChange={e=>setStartedDayDraft(e.target.value)}/></label>}
     {error&&<p role="alert" className="text-xs text-rose-300">{error}</p>}
     <button className={primary+' w-full'} disabled={!operator.trim()||!activity.trim()||locked} onClick={async()=>{if(selection!==null)try{await operate({kind:selection.mode,facilityId:f.id,slot:selection.slot,activity,operator,operatorUsername,operatorKind:operatorKind({operator,operatorUsername},presets),projectId:projectId||undefined,startedDay:parsedStartedDay});setSelection(null)}catch(e){setError(e instanceof Error?e.message:'Não foi possível confirmar.')}}}>{selection?.mode==='edit'?'Salvar ocupação':'Ocupar estação'}</button>
    </div>
   </Modal>
 </div>
}
export function Inventory({q,editing,change}:EditProps){
 const [name,setName]=useState(''),[quantity,setQuantity]=useState(1),[unit,setUnit]=useState('un.');
 return <BentoBox title="Inventário do QG" icon={<Backpack size={16}/>} accentColor={accent}>
  {(q.inventory??[]).map(i=><div key={i.id} className="flex items-center gap-2 py-2 border-b border-white/5"><span className="flex-1 text-sm break-words">{i.name}</span>{editing?<input type="number" min={0} aria-label={'Quantidade '+i.name} className={input+' !w-20'} value={i.quantity} onChange={e=>change({...q,inventory:q.inventory!.map(x=>x.id===i.id?{...x,quantity:Math.max(0,Math.floor(Number(e.target.value)||0))}:x)})}/>:<span className="font-mono text-xs">{i.quantity}</span>}<span className="text-xs text-white/50">{i.unit}</span>{editing&&<button aria-label={'Remover '+i.name} className="text-rose-300" onClick={()=>change({...q,inventory:q.inventory!.filter(x=>x.id!==i.id)})}><X size={14}/></button>}</div>)}
  {!q.inventory?.length&&<p className="text-xs text-white/40">Sem itens registrados</p>}
  {editing&&<div className="space-y-2 mt-3"><input className={input} placeholder="Item" value={name} onChange={e=>setName(e.target.value)}/><div className="grid grid-cols-2 gap-2"><input className={input} type="number" min={0} aria-label="Quantidade" value={quantity} onChange={e=>setQuantity(Math.max(0,Math.floor(Number(e.target.value)||0)))}/><input className={input} aria-label="Unidade" value={unit} onChange={e=>setUnit(e.target.value)}/></div><button className={btn+' w-full'} disabled={!name.trim()} onClick={()=>{change({...q,inventory:[...(q.inventory??[]),{id:crypto.randomUUID(),name:name.trim(),quantity,unit}]});setName('')}}>Adicionar item</button></div>}
 </BentoBox>
}

export function Projects({
 q,editing,change,campaignElapsedDay,projectChange,canManageProjects=false,facilityFilterId,gm=false,actor={role:'player',username:''},operators=[],onRoll
}:{
 q:Headquarters;
 editing:boolean;
 change:(q:Headquarters)=>void;
 campaignElapsedDay?:number;
 projectChange?:(action:HQProjectAction)=>Promise<void>;
 canManageProjects?:boolean;
 facilityFilterId?:string;
 gm?:boolean;
 actor?:{role?:string;username:string;name?:string};
 operators?:HQOperatorPreset[];
 onRoll?:(req:DiceRollRequest)=>void;
}){
 const [formOpen,setFormOpen]=useState(false);
 const [editingProj,setEditingProj]=useState<HQProject|null>(null);
 const [expandedId,setExpandedId]=useState<string|null>(null);
 const [showCompletedInline,setShowCompletedInline]=useState(false);
 const [addingParticipantFor,setAddingParticipantFor]=useState<string|null>(null);
 const [newPartName,setNewPartName]=useState('');
 const [newPartDedication,setNewPartDedication]=useState<HQDedication>(1);
 const [addingEvalFor,setAddingEvalFor]=useState<string|null>(null);
 const [newEvalTitle,setNewEvalTitle]=useState('');
 const [newEvalDiff,setNewEvalDiff]=useState(10);
 const [rollTarget,setRollTarget]=useState<{project:HQProject;evaluation:HQProjectEvaluation}|null>(null);
 const [voidTarget,setVoidTarget]=useState<{project:HQProject;evaluation:HQProjectEvaluation}|null>(null);
 const [completeTarget,setCompleteTarget]=useState<HQProject|null>(null);
 const [reportOpen,setReportOpen]=useState<HQProjectReport|null>(null);
 const [archiveOpen,setArchiveOpen]=useState(false);
 const [settingsOpen,setSettingsOpen]=useState(false);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');

 const assignments=q.assignments??[];
 const allScoped=(q.projects??[]).filter(p=>!facilityFilterId||p.facilityId===facilityFilterId);
 const completedList=allScoped.filter(p=>p.status==='concluído');
 const activeList=allScoped.filter(p=>p.status!=='concluído');
 const displayList=showCompletedInline?allScoped:activeList;
 const interactive=Boolean(editing||(projectChange&&canManageProjects));

 const runAction=async(action:HQProjectAction)=>{
  if(!projectChange||busy)return;
  setBusy(true);setError('');
  try{await projectChange(action)}
  catch(ex){setError(ex instanceof Error?ex.message:'Não foi possível atualizar o projeto.')}
  finally{setBusy(false)}
 };

 const toggleStatus=async(p:HQProject)=>{
  if(p.status==='concluído')return;
  if(editing){
   const nextStatus:HQProject['status']=p.status==='em andamento'?'pausado':'em andamento';
   change({...q,projects:(q.projects??[]).map(x=>x.id===p.id?{...x,status:nextStatus}:x)});
   return;
  }
  await runAction({kind:'toggleStatus',id:p.id,currentDay:campaignElapsedDay});
 };

 const removeProject=async(p:HQProject)=>{
  if(editing){change({...q,projects:(q.projects??[]).filter(x=>x.id!==p.id)});return}
  await runAction({kind:'remove',id:p.id});
 };

 const addParticipant=async(p:HQProject)=>{
  if(!newPartName.trim())return;
  const trimmed=newPartName.trim();
  const matched=operators.find(o=>o.name.toLowerCase()===trimmed.toLowerCase());
  const pKind=matched?(matched.kind??(matched.username?'player':'recurring-npc')):'random-npc';
  await runAction({
   kind:'manageParticipant',
   id:p.id,
   op:'add',
   name:matched?.name??trimmed,
   username:matched?.username,
   participantKind:pKind,
   dedication:newPartDedication,
   currentDay:campaignElapsedDay,
  });
  setNewPartName('');
  setNewPartDedication(1);
  setAddingParticipantFor(null);
 };

 const addEvaluation=async(p:HQProject)=>{
  if(!newEvalTitle.trim())return;
  await runAction({
   kind:'manageEvaluation',
   id:p.id,
   op:'add',
   title:newEvalTitle.trim(),
   difficulty:newEvalDiff,
   facilityId:p.facilityId,
  });
  setNewEvalTitle('');
  setNewEvalDiff(10);
  setAddingEvalFor(null);
 };

 const renderBody=()=><>
  <div className="space-y-2.5">
   {displayList.map(p=>{
    const workers=assignments.filter(a=>a.projectId===p.id);
    const fac=p.facilityId?q.facilities.find(f=>f.id===p.facilityId):undefined;
    const summary=summarizeProjectMetrics(p,q,campaignElapsedDay,workers.map(w=>w.startedDay).filter((d):d is number=>d!==undefined));
    const pKind=p.kind??'projeto';
    const isExpanded=expandedId===p.id;
    const participants=p.participants??[];
    const activeParticipants=participants.filter(x=>x.active);
    const isDone=p.status==='concluído';
    const progressPct=summary.jeProgressPct??(summary.elapsedDays!==undefined&&p.targetDays?Math.min(100,Math.round((summary.elapsedDays/p.targetDays)*100)):undefined);
    const hasPendingRollback=Boolean(p.rollbackNotice&&!p.rollbackNotice.acknowledged);

    return <div key={p.id} className="relative rounded-xl border border-white/10 bg-white/[.025] overflow-hidden pl-3.5 pr-3 py-3 space-y-2">
     <span className={'absolute inset-y-0 left-0 w-[3px] '+summary.raritySpec.stripeClass} aria-hidden="true"/>
     {/* Header compacto */}
     <div className="flex items-start gap-2">
      <button type="button" onClick={()=>setExpandedId(isExpanded?null:p.id)} className="min-w-0 flex-1 text-left space-y-1 cursor-pointer">
       <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-sm font-medium text-slate-100 break-words">{p.name}</span>
        {pKind!=='projeto'&&<span className={'inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-medium '+PROJECT_KIND_CLASSES[pKind]}>{PROJECT_KIND_LABELS[pKind]}</span>}
        <span className={'inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-mono '+summary.raritySpec.badgeClass} title={`Raridade ${summary.raritySpec.id} — ${summary.raritySpec.label} (${summary.raritySpec.fibonacci}×)`}>{summary.raritySpec.id} · {summary.raritySpec.label}</span>
        <span className={'inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] '+PROJECT_STATUS_CLASSES[p.status]}>{p.status}</span>
        {fac&&!facilityFilterId&&<span className="inline-flex items-center gap-1 rounded border border-white/10 bg-white/[.04] px-1.5 py-0.5 text-[10px] text-slate-300"><Building2 size={10} className="text-amber-300/80"/>{fac.name}</span>}
        {summary.reachedPendingTests.length>0&&!isDone&&<span className="inline-flex items-center gap-1 rounded border border-cyan-400/35 bg-cyan-500/15 px-1.5 py-0.5 text-[10px] text-cyan-200"><Dices size={10}/>{summary.reachedPendingTests.length} avaliação</span>}
        {hasPendingRollback&&<span className="inline-flex items-center gap-1 rounded border border-amber-400/35 bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-200"><AlertTriangle size={10}/>Data alterada</span>}
       </div>
       {p.objective&&!isExpanded&&<p className="text-[11px] text-slate-400 line-clamp-1">{p.objective}</p>}
      </button>

      <div className="flex items-center gap-1 shrink-0">
       {interactive&&!isDone&&<button type="button" disabled={busy} aria-label={p.status==='em andamento'?'Pausar '+p.name:'Iniciar ou retomar '+p.name} title={p.status==='em andamento'?'Pausar projeto':'Iniciar / retomar projeto'} onClick={()=>void toggleStatus(p)} className={'size-7 rounded-lg border grid place-items-center cursor-pointer disabled:opacity-40 '+(p.status==='em andamento'?'border-amber-400/35 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25':'border-emerald-400/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25')}>{p.status==='em andamento'?<Pause size={12}/>:<Play size={12}/>}</button>}
       {gm&&!editing&&!isDone&&projectChange&&<button type="button" disabled={busy} aria-label={'Confirmar conclusão de '+p.name} title="Concluir projeto (Mestre)" onClick={()=>setCompleteTarget(p)} className="size-7 rounded-lg border border-emerald-400/35 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 grid place-items-center cursor-pointer disabled:opacity-40"><Check size={13}/></button>}
       {isDone&&p.completionReport&&<button type="button" aria-label={'Ver relatório de '+p.name} title="Relatório Institucional" onClick={()=>setReportOpen(p.completionReport!)} className="h-7 px-2 rounded-lg border border-violet-400/35 bg-violet-500/15 hover:bg-violet-500/25 text-violet-200 text-[10px] font-medium flex items-center gap-1 cursor-pointer"><FileText size={11}/>Relatório</button>}
       {interactive&&!isDone&&<button type="button" disabled={busy} aria-label={'Editar projeto '+p.name} title="Editar" onClick={()=>{setEditingProj(p);setFormOpen(true)}} className="size-7 rounded-lg border border-white/10 bg-white/[.04] hover:bg-white/10 text-slate-300 grid place-items-center cursor-pointer"><Pencil size={12}/></button>}
       {interactive&&!isDone&&<button type="button" disabled={busy} aria-label={'Remover '+p.name} title="Remover" onClick={()=>void removeProject(p)} className="size-7 rounded-lg border border-white/10 bg-white/[.04] hover:bg-rose-500/20 hover:border-rose-400/30 text-slate-300 hover:text-rose-200 grid place-items-center cursor-pointer"><Trash2 size={12}/></button>}
       <button type="button" aria-expanded={isExpanded} aria-label={(isExpanded?'Recolher ':'Expandir ')+p.name} onClick={()=>setExpandedId(isExpanded?null:p.id)} className="size-7 rounded-lg border border-white/10 bg-white/[.03] hover:bg-white/10 text-white/50 grid place-items-center cursor-pointer"><ChevronDown size={13} className={'transition-transform '+(isExpanded?'rotate-180':'')}/></button>
      </div>
     </div>

     {/* Linha de progresso compacto */}
     <div className="space-y-1.5 pt-1 border-t border-white/5">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-slate-300">
       <span className="inline-flex items-center gap-1.5">
        <Clock size={11} className="text-amber-300 shrink-0"/>
        <span>JE: <strong className="font-mono text-amber-200">{formatJEValue(summary.accumulatedJE)}{summary.targetJE!==undefined?` / ${formatJEValue(summary.targetJE)}`:''}</strong></span>
        {summary.elapsedDays!==undefined&&<span className="text-white/50 font-mono">· {summary.elapsedDays}{p.targetDays?`/${p.targetDays}d`:'d'}</span>}
       </span>
       <div className="flex items-center gap-2 text-[10px]">
        <span className={'rounded border px-1.5 py-0.5 '+(isDone&&p.completionReport?getQualitySpec(p.completionReport.confirmedQuality).toneClass:summary.calculatedQualitySpec.toneClass)}>{isDone&&p.completionReport?getQualitySpec(p.completionReport.confirmedQuality).label:summary.calculatedQualitySpec.label}</span>
        <span className="font-mono text-violet-200">{isDone&&p.completionReport?`+${formatExpValue(p.completionReport.creditedExp)} EXP`:`~${formatExpValue(summary.projectedExp)} EXP`}</span>
       </div>
      </div>
      {progressPct!==undefined&&<div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all" style={{width:`${progressPct}%`}}/></div>}
      {(activeParticipants.length>0||workers.length>0)&&<div className="flex flex-wrap gap-1.5">
       {activeParticipants.map(part=><HQOperatorBadge key={part.id} dotClass={operatorDotClass(part.kind)} name={part.name} title={`${part.name} · ${part.dedication}× · ${formatJEValue(part.accumulatedJE)} JE`}/>)}
       {workers.filter(w=>!activeParticipants.some(part=>part.stationAssignmentId===w.id||part.name.toLowerCase()===w.operator.toLowerCase())).map(w=><HQOperatorBadge key={w.id} dotClass={operatorDotClass(operatorKind(w,operators))} name={w.operator} title={w.operator}/>)}
      </div>}
     </div>

     {/* Visão Expandida */}
     {isExpanded&&<div className="pt-2.5 border-t border-white/10 space-y-3 text-xs">
      {hasPendingRollback&&<div className="rounded-xl border border-amber-400/35 bg-amber-500/10 p-2.5 flex items-center justify-between gap-2 text-amber-200">
       <div className="text-[11px]">Data oficial retrocedeu (Dia {p.rollbackNotice!.previousDay} → Dia {p.rollbackNotice!.newDay}). O JE acumulado anterior foi preservado para revisão.</div>
       {gm&&projectChange&&<button type="button" onClick={()=>void runAction({kind:'acknowledgeRollback',id:p.id})} className="rounded-lg border border-amber-400/40 bg-amber-500/20 px-2 py-1 text-[10px] font-medium shrink-0 cursor-pointer">Reconhecer</button>}
      </div>}

      {p.objective&&<div className="rounded-lg bg-black/20 border border-white/5 p-2.5 text-slate-300"><span className="block text-[10px] uppercase tracking-wider text-white/45 mb-0.5">Objetivo</span>{p.objective}</div>}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
       <div className="rounded-lg bg-black/25 p-2"><span className="block text-[10px] text-white/45">Início / Prazo</span><span className="font-mono text-slate-100">{summary.startDay!==undefined?`Dia ${summary.startDay}`:'—'} · {p.targetDays?`${p.targetDays}d`:'livre'}</span></div>
       <div className="rounded-lg bg-black/25 p-2"><span className="block text-[10px] text-white/45">Dias ativos / Pessoa·dia</span><span className="font-mono text-slate-100">{summary.activeDays}d · {summary.personDays} p·d</span></div>
       <div className="rounded-lg bg-black/25 p-2"><span className="block text-[10px] text-white/45">Dedicação média</span><span className="font-mono text-slate-100">{summary.weightedAverageDedication.toLocaleString('pt-BR')}× ({formatJEValue(summary.totalDailyJE)} JE/d)</span></div>
       <div className="rounded-lg bg-black/25 p-2"><span className="block text-[10px] text-white/45">Média sucessos</span><span className="font-mono text-cyan-200">{summary.meanNetSuccesses!==null?summary.meanNetSuccesses.toLocaleString('pt-BR'):'Sem testes'}</span></div>
      </div>

      {/* Participantes & Dedicações */}
      <div className="space-y-2">
       <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] uppercase tracking-wider text-white/55 flex items-center gap-1"><Users size={12} className="text-amber-300"/>Participantes &amp; Dedicação</span>
        {!isDone&&projectChange&&canManageProjects&&<button type="button" onClick={()=>setAddingParticipantFor(addingParticipantFor===p.id?null:p.id)} className="text-[11px] text-amber-300 hover:text-amber-200 flex items-center gap-1 cursor-pointer"><UserPlus size={12}/>Adicionar</button>}
       </div>
       {addingParticipantFor===p.id&&<div className="rounded-xl border border-amber-400/25 bg-amber-500/5 p-2.5 space-y-2">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
         <input list={'hq-part-presets-'+p.id} className={input+' sm:col-span-2 !py-1.5 !text-xs'} placeholder="Personagem ou NPC..." value={newPartName} onChange={e=>setNewPartName(e.target.value)}/>
         <datalist id={'hq-part-presets-'+p.id}>{operators.map(o=><option key={o.username??o.name} value={o.name}/>)}</datalist>
         <select className={input+' !py-1.5 !text-xs'} aria-label="Dedicação inicial" value={newPartDedication} onChange={e=>setNewPartDedication(Number(e.target.value) as HQDedication)}>
          {DEDICATION_LEVELS.filter(d=>!d.gmOnly||gm).map(d=><option key={d.value} value={d.value}>{d.code} {d.label}</option>)}
         </select>
        </div>
        <div className="flex justify-end gap-2">
         <button type="button" onClick={()=>setAddingParticipantFor(null)} className={btn+' !min-h-8 !py-1'}>Cancelar</button>
         <button type="button" disabled={!newPartName.trim()||busy} onClick={()=>void addParticipant(p)} className={primary+' !min-h-8 !py-1'}>Vincular ao projeto</button>
        </div>
       </div>}

       {participants.length>0?<div className="space-y-1.5">
        {participants.map(part=><div key={part.id} className={'rounded-lg border border-white/10 bg-black/20 p-2 flex flex-wrap items-center justify-between gap-2 '+(!part.active?'opacity-65':'')}>
         <div className="flex items-center gap-2 min-w-0">
          <HQOperatorBadge dotClass={operatorDotClass(part.kind)} name={part.name} title={part.name} muted={!part.active}/>
          <span className="font-mono text-[11px] text-amber-200">{formatJEValue(part.accumulatedJE)} JE</span>
          <span className="font-mono text-[10px] text-white/45">{part.activeDays}d</span>
          {!part.active&&<span className="text-[10px] text-slate-400">(inativo)</span>}
         </div>
         {!isDone&&projectChange&&canManageProjects?<div className="flex items-center gap-1.5">
          <select aria-label={'Dedicação de '+part.name} disabled={busy} className={input+' !w-32 !min-h-8 !py-1 !px-2 !text-[11px]'} value={part.dedication} onChange={e=>void runAction({kind:'manageParticipant',id:p.id,op:'update',participantId:part.id,dedication:Number(e.target.value) as HQDedication,currentDay:campaignElapsedDay})}>
           {DEDICATION_LEVELS.map(d=><option key={d.value} value={d.value} disabled={d.gmOnly&&!gm}>{d.code} {d.label}{d.gmOnly?' (GM)':''}</option>)}
          </select>
          <button type="button" disabled={busy} title={part.active?'Pausar participação':'Retomar participação'} onClick={()=>void runAction({kind:'manageParticipant',id:p.id,op:'update',participantId:part.id,active:!part.active,currentDay:campaignElapsedDay})} className="size-7 rounded-lg border border-white/10 bg-white/[.04] hover:bg-white/10 text-slate-200 grid place-items-center cursor-pointer">{part.active?<Pause size={11}/>:<Play size={11}/>}</button>
          <button type="button" disabled={busy} title={part.accumulatedJE>0?'Encerrar preservando JE':'Remover participante'} onClick={()=>void runAction({kind:'manageParticipant',id:p.id,op:'remove',participantId:part.id,currentDay:campaignElapsedDay})} className="size-7 rounded-lg border border-white/10 bg-white/[.04] hover:bg-rose-500/20 text-slate-300 hover:text-rose-200 grid place-items-center cursor-pointer"><X size={11}/></button>
         </div>:<span className="font-mono text-[11px] text-slate-300">{part.dedication}×</span>}
        </div>)}
       </div>:<p className="text-[11px] text-white/40">Nenhum participante alocado. Vincule pela estação de trabalho ou adicione diretamente.</p>}
      </div>

      {/* Avaliações / Testes de Qualidade */}
      <div className="space-y-2">
       <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-[10px] uppercase tracking-wider text-white/55 flex items-center gap-1"><Dices size={12} className="text-cyan-300"/>Avaliações ({summary.validCompletedTests.length} concluída(s) · {summary.pendingTests.length} pendente(s))</span>
        <div className="flex items-center gap-2">
         {gm&&!isDone&&projectChange&&<button type="button" disabled={busy} onClick={()=>void runAction({kind:'manageEvaluation',id:p.id,op:'resuggest'})} className="text-[10px] text-slate-400 hover:text-slate-200 flex items-center gap-1 cursor-pointer" title="Recalcular marcos pendentes pela matriz"><RefreshCw size={10}/>Matriz</button>}
         {!isDone&&projectChange&&canManageProjects&&<button type="button" onClick={()=>setAddingEvalFor(addingEvalFor===p.id?null:p.id)} className="text-[11px] text-cyan-300 hover:text-cyan-200 flex items-center gap-1 cursor-pointer"><Plus size={12}/>Avaliação</button>}
        </div>
       </div>

       {addingEvalFor===p.id&&<div className="rounded-xl border border-cyan-400/25 bg-cyan-500/5 p-2.5 space-y-2">
        <div className="grid grid-cols-3 gap-2">
         <input className={input+' col-span-2 !py-1.5 !text-xs'} placeholder="Título da avaliação..." value={newEvalTitle} onChange={e=>setNewEvalTitle(e.target.value)}/>
         <input className={input+' !py-1.5 !text-xs'} type="number" min={1} max={50} value={newEvalDiff} onChange={e=>setNewEvalDiff(Math.max(1,Math.min(50,Math.floor(Number(e.target.value)||10))))} aria-label="Dificuldade"/>
        </div>
        <div className="flex justify-end gap-2">
         <button type="button" onClick={()=>setAddingEvalFor(null)} className={btn+' !min-h-8 !py-1'}>Cancelar</button>
         <button type="button" disabled={!newEvalTitle.trim()||busy} onClick={()=>void addEvaluation(p)} className={primary+' !min-h-8 !py-1'}>Adicionar etapa</button>
        </div>
       </div>}

       {(p.evaluations??[]).length>0?<div className="space-y-1.5">
        {(p.evaluations??[]).map(ev=>{
         const isPending=ev.status==='pendente';
         const isVoid=ev.status==='anulado'||ev.status==='substituido';
         const isReached=isPending&&summary.reachedPendingTests.some(r=>r.id===ev.id);
         return <div key={ev.id} className={'rounded-lg border p-2 space-y-1 '+(isVoid?'border-white/5 bg-black/15 opacity-55':isReached?'border-cyan-400/35 bg-cyan-500/10':'border-white/10 bg-black/20')}>
          <div className="flex items-center justify-between gap-2 flex-wrap">
           <div className="flex items-center gap-1.5 min-w-0">
            <span className="font-medium text-slate-200">{ev.title}</span>
            {ev.status==='realizado'&&<span className="font-mono text-[11px] text-emerald-300">{(ev.netSuccesses??0)>=0?'+':''}{ev.netSuccesses} suc.</span>}
            {isReached&&<span className="text-[10px] text-cyan-200">· Marco atingido</span>}
            {isVoid&&<span className="text-[10px] text-rose-300">· {ev.status}</span>}
           </div>
           {!isDone&&projectChange&&<div className="flex items-center gap-1">
            {isPending&&canManageProjects&&<button type="button" disabled={busy} onClick={()=>setRollTarget({project:p,evaluation:ev})} className="rounded-md border border-cyan-400/35 bg-cyan-500/15 hover:bg-cyan-500/25 px-2 py-1 text-[10px] text-cyan-100 flex items-center gap-1 cursor-pointer"><Dices size={11}/>Rolar teste</button>}
            {gm&&!isVoid&&<button type="button" disabled={busy} title="Anular ou substituir (Mestre)" onClick={()=>setVoidTarget({project:p,evaluation:ev})} className="size-6 rounded-md border border-white/10 bg-white/[.04] hover:bg-rose-500/20 text-slate-300 hover:text-rose-200 grid place-items-center cursor-pointer"><Ban size={11}/></button>}
            {gm&&isPending&&<button type="button" disabled={busy} title="Remover pendente" onClick={()=>void runAction({kind:'manageEvaluation',id:p.id,op:'remove',evaluationId:ev.id})} className="size-6 rounded-md border border-white/10 bg-white/[.04] hover:bg-rose-500/20 text-slate-300 hover:text-rose-200 grid place-items-center cursor-pointer"><Trash2 size={11}/></button>}
           </div>}
          </div>
          {(ev.formula||ev.skillName||ev.characterName||ev.voidReason)&&<div className="text-[10px] text-white/55">
           {[ev.characterName,ev.skillName,ev.attributeName,ev.formula,ev.difficulty?`Dif ${ev.difficulty}`:undefined,ev.executedDay!==undefined?`Dia ${ev.executedDay}`:undefined,ev.voidReason?`Motivo: ${ev.voidReason}`:undefined].filter(Boolean).join(' · ')}
          </div>}
         </div>;
        })}
       </div>:<p className="text-[11px] text-white/40">Nenhuma avaliação registrada.</p>}
      </div>

      {/* Fórmula de EXP projetado & Custos */}
      <div className="rounded-lg border border-violet-400/20 bg-violet-500/5 p-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
       <div className="text-violet-200 flex items-center gap-1.5">
        <Sparkles size={12}/>
        <span>Projeção EXP: <strong className="font-mono text-white">+{formatExpValue(summary.projectedExp)}</strong></span>
        {summary.targetProjectedExp!==undefined&&<span className="text-violet-300/75 font-mono">(meta: +{formatExpValue(summary.targetProjectedExp)})</span>}
       </div>
       {(p.plannedCost||p.actualCost)&&<span className="text-slate-300">Custo: {p.actualCost||p.plannedCost}</span>}
      </div>

      {/* Histórico resumido de dedicação / dias */}
      {((p.dedicationHistory?.length??0)>0||(p.workHistory?.length??0)>0)&&<details className="text-[11px] text-slate-400">
       <summary className="cursor-pointer hover:text-slate-200">Auditoria de trabalho &amp; dedicação ({(p.workHistory?.length??0)} período(s))</summary>
       <div className="mt-2 space-y-1 max-h-40 overflow-y-auto pr-1">
        {(p.workHistory??[]).slice(0,15).map(w=><div key={w.id} className="rounded bg-black/25 px-2 py-1 flex justify-between gap-2">
         <span>Dia {w.fromDay} → {w.toDay} ({w.days}d)</span>
         <span className="font-mono text-amber-200">{w.blockedReason?w.blockedReason:`+${formatJEValue(w.totalJE)} JE (${w.eligibleCount} part.)`}</span>
        </div>)}
        {(p.dedicationHistory??[]).slice(-10).reverse().map(h=><div key={h.id} className="rounded bg-black/20 px-2 py-1 flex justify-between gap-2 text-[10px]">
         <span>{h.participantName}: {h.action==='changed'?`${h.previousDedication}× → ${h.dedication}×`:`${h.action} (${h.dedication}×)`}</span>
         <span>{h.changedBy}{h.changedAtDay!==undefined?` · Dia ${h.changedAtDay}`:''}</span>
        </div>)}
       </div>
      </details>}

      {p.notes&&<p className="text-[11px] text-slate-400 break-words">{p.notes}</p>}
     </div>}
    </div>;
   })}
   {!displayList.length&&<p className="text-xs text-white/45">{facilityFilterId?'Nenhum projeto ativo nesta instalação.':'Nenhum projeto em andamento, pausado ou planejado.'}</p>}
   {error&&<p role="alert" className="text-xs text-rose-300">{error}</p>}
  </div>

  <HQProjectFormModal
   isOpen={formOpen}
   onClose={()=>setFormOpen(false)}
   q={q}
   editingProj={editingProj}
   presetFacilityId={facilityFilterId}
   campaignElapsedDay={campaignElapsedDay}
   editingSheet={editing}
   onSaveSheet={change}
   projectChange={projectChange}
  />
  {projectChange&&<HQProjectRollLauncherModal
   isOpen={rollTarget!==null}
   onClose={()=>setRollTarget(null)}
   q={q}
   project={rollTarget?.project??null}
   evaluation={rollTarget?.evaluation??null}
   gm={gm}
   actor={actor}
   operators={operators}
   campaignElapsedDay={campaignElapsedDay}
   onRoll={onRoll}
   projectChange={projectChange}
  />}
  {projectChange&&<HQProjectVoidModal
   isOpen={voidTarget!==null}
   onClose={()=>setVoidTarget(null)}
   project={voidTarget?.project??null}
   evaluation={voidTarget?.evaluation??null}
   projectChange={projectChange}
  />}
  {projectChange&&<HQProjectCompletionModal
   isOpen={completeTarget!==null}
   onClose={()=>setCompleteTarget(null)}
   q={q}
   project={completeTarget}
   campaignElapsedDay={campaignElapsedDay}
   projectChange={projectChange}
   onCompletedReport={id=>{
    const done=(q.projects??[]).find(x=>x.id===id);
    if(done?.completionReport)setReportOpen(done.completionReport);
   }}
  />}
  <HQProjectReportModal isOpen={reportOpen!==null} onClose={()=>setReportOpen(null)} report={reportOpen}/>
  <HQCompletedProjectsArchiveModal isOpen={archiveOpen} onClose={()=>setArchiveOpen(false)} projects={allScoped} onSelectReport={rep=>{setArchiveOpen(false);setReportOpen(rep)}}/>
  {projectChange&&<HQProjectSettingsModal isOpen={settingsOpen} onClose={()=>setSettingsOpen(false)} q={q} projectChange={projectChange}/>}
 </>;

 if(facilityFilterId){
  return <div className="space-y-2">
   <div className="flex items-center justify-between gap-2">
    <div className="flex items-center gap-1.5"><FolderKanban size={13} className="text-amber-300"/><span className="text-[10px] uppercase tracking-wider text-white/55">Projetos desta instalação</span></div>
    <div className="flex items-center gap-2">
     {completedList.length>0&&<button type="button" onClick={()=>setShowCompletedInline(v=>!v)} className="text-[10px] text-white/55 hover:text-white cursor-pointer">{showCompletedInline?'Ocultar concluídos':`Concluídos (${completedList.length})`}</button>}
     {interactive&&<button type="button" onClick={()=>{setEditingProj(null);setFormOpen(true)}} className="text-[11px] font-medium text-amber-300 hover:text-amber-200 flex items-center gap-1 cursor-pointer"><Plus size={13}/>Projeto</button>}
    </div>
   </div>
   {renderBody()}
  </div>;
 }

 return <BentoBox title="Projetos e prazos" icon={<Clock size={16}/>} accentColor={accent} rightContent={<div className="flex items-center gap-1.5">
  {completedList.length>0&&<button type="button" onClick={()=>setArchiveOpen(true)} title="Histórico de projetos concluídos" className={btn+' !min-h-8 !py-1 !px-2 flex items-center gap-1'}><History size={12}/><span className="hidden sm:inline">Histórico</span><span className="font-mono">{completedList.length}</span></button>}
  {gm&&projectChange&&<button type="button" onClick={()=>setSettingsOpen(true)} aria-label="Configurar fórmula de EXP" title="Fórmula de EXP (Mestre)" className={btn+' !min-h-8 !py-1 !px-2'}><Settings size={13}/></button>}
  {interactive&&<button type="button" onClick={()=>{setEditingProj(null);setFormOpen(true)}} className={primary+' !min-h-8 !py-1 !px-2.5 flex items-center gap-1'}><Plus size={13}/>Projeto</button>}
 </div>}>
  {renderBody()}
 </BentoBox>;
}


