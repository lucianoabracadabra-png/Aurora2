import {HeadquartersTreasury,HQGrantExp} from './HeadquartersTreasury';
import {CurrencyPanel} from '../inventory/CurrencyPanel';
import {copperValue,splitCopper,validCopper} from '../../utils/currency';
import {HQOperatorBadge,HQSkillTag,HQTag,TaggedHQText} from './HQTags';
import {DockReturnContext} from '../ui/DockReturn';
import React,{forwardRef,useCallback,useEffect,useImperativeHandle,useMemo,useRef,useState} from 'react';
import {Castle,Building2,HeartPulse,BookOpen,Coins,Save,ArrowUp,ScrollText,Plus,Shield,Users,ChevronDown,PenLine,X,Brain,Crown,Flame,Hammer,Wrench,Scissors,Utensils,Sprout,Package,Warehouse,Lock,Swords,FlaskRound,Target,ShieldAlert,Compass,Archive,FlaskConical,Microscope,Eye,Map,Sparkles,Anchor,PenTool,Binoculars,Languages,BedDouble,DoorOpen,Store,Scale,Handshake,Landmark,Mail,UserPlus,Frame,KeyRound,Feather,UtensilsCrossed,Tent,FolderKanban} from 'lucide-react';
import {Modal} from '../ui/Modal';
import {ConfirmModal} from '../ui/ConfirmModal';
import {Identity,Traits,StationPanel,Inventory,Projects,operatorKind,operatorDotClass,type HQOperatorPreset} from './HeadquartersDetails';
import {formatExpValue} from '../../utils/headquartersProjects';
import {LivroDaCasa} from './LivroDaCasa';
import {DamagedStructures} from './DamagedStructures';
import {HQ_SPECIALIZATION_SUGGESTIONS} from '../../utils/headquartersCatalog';
import type {HQStationAction,HQResourceAction,HQProjectAction} from '../../utils/headquartersWorkspace';
import {BentoBox} from '../BentoBox';
import {DotRating} from '../DotRating';
import {AttributeInput} from '../AttributeInput';
import {AnimatedSection} from '../AnimatedSection';
import {FeedbackState} from '../ui/FeedbackState';
import type {Campaign,CampaignCharacter} from '../../types';
import type {AuthSession} from '../../services/storageApi';
import {readHeadquarters,saveHeadquarters,changeHeadquartersStation,changeHeadquartersResources,changeHeadquartersProject,depositHeadquartersMoney,type HeadquartersSnapshot} from '../../services/headquartersApi';
import {readCampaignClock} from '../../services/campaignClockApi';
import {realtimeSync} from '../../services/realtimeSync';
import type {DiceRollRequest} from '../../utils/diceRollRequest';
import {headquartersSkillRequest,headquartersAttributeRequest} from '../../utils/headquartersRoll';
import {HQ_AXES,HQ_ATTRIBUTES,HQ_CATALOG,PROFILE_RULES,CORE_NAMES,CORE_LIMITS,attributeBudget,usedAttributes,freeArea,maxAttribute,integrityCapacity,integrityPenalty,skillLevel,skillSources,facilityType,stations,specializationSlots,previewUpgrade,applyUpgrade,damageHQ,recordHQ,validateHeadquarters,traitsForSource,availableStation,remainingDamageArea,unassignedReservedArea,headquartersCopper,type Headquarters,type HQFacility,type HQSkill,type HQAttribute,type Upgrade,type FacilityStatus,type HQRecord} from '../../utils/headquarters';

const FACILITY_ICONS:Record<string,React.ComponentType<{size?:number;className?:string}>>={
 forge:Flame,carpentry:Hammer,mechanical:Wrench,sewing:Scissors,kitchen:Utensils,garden:Sprout,pantry:Package,
 warehouse:Warehouse,vault:Lock,guard:Shield,armory:Swords,infirmary:HeartPulse,apothecary:FlaskRound,
 training:Target,containment:ShieldAlert,stable:Compass,library:BookOpen,archive:Archive,lab:FlaskConical,
 analysis:Microscope,observatory:Eye,maps:Map,ritual:Sparkles,anchor:Anchor,study:PenTool,cartography:Compass,
 tower:Binoculars,translation:Languages,lodging:BedDouble,reception:DoorOpen,shop:Store,trade:Scale,
 negotiation:Handshake,council:Landmark,auditorium:Users,messages:Mail,admissions:UserPlus,gallery:Frame,
 private:KeyRound,press:Feather,dining:UtensilsCrossed,events:Tent,
};

const accent='#b89258';
const input='w-full min-w-0 rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-400/60';
const btn='min-h-10 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer';
const primary=btn+' !border-amber-400/35 !bg-amber-500/15 !text-amber-100';
const label='block text-[10px] uppercase tracking-widest text-slate-400 mb-1';
const format=(n:number|null)=>n===null?'—':n.toLocaleString('pt-BR');
const errorText=(e:unknown)=>e instanceof Error?e.message:'Não foi possível concluir a operação.';
const tracks=[['wear','Desgaste','bg-blue-500'],['compromise','Comprometimento','bg-orange-500'],['rupture','Ruptura','bg-red-600']] as const;
const statuses:FacilityStatus[]=['operacional','restrito','interditado','em obras'];
const noop=()=>{};
export type HqEditState={editing:boolean;canEdit:boolean};
export type ProjectEvaluationRollRecordPayload={projectId:string;evaluationId:string;netSuccesses:number;grossHits:number;baseOnes:number;formula:string;rollModifier:'normal'|'vantagem'|'desvantagem';difficulty:number;attributeName?:string;skillName:string;characterName?:string;characterUsername?:string;facilityId?:string};
export type HeadquartersHandle={canLeave:()=>Promise<boolean>;toggleEdit:()=>void;refresh:()=>void;openExp:(u?:Upgrade,restore?:()=>void)=>void;getCampaignId:()=>string|undefined;prepareSupport:(facilityId:string,assignmentId:string,skill:HQSkill)=>Promise<void>;recordProjectEvaluationRoll:(payload:ProjectEvaluationRollRecordPayload)=>Promise<void>};
type HeadquartersContentHandle=Omit<HeadquartersHandle,'canLeave'>;
type ContentProps={wallet?:number;canDeposit:()=>boolean;onDeposited:()=>void;campaignId:string;operators:HQOperatorPreset[];actor:AuthSession;canEdit:boolean;onBusy:(v:boolean)=>void;onDirty:(v:boolean)=>void;onRoll:(r:DiceRollRequest)=>void;onState:(state:HqEditState)=>void};
type Props={canDeposit:()=>boolean;onDeposited:()=>void;campaigns:Campaign[];characters?:CampaignCharacter[];preferredCampaignId?:string;actor:AuthSession;isGmView:boolean;onRoll:(r:DiceRollRequest)=>void;onState:(state:HqEditState)=>void};
export const HeadquartersEnvironment=forwardRef<HeadquartersHandle,Props>(function HeadquartersEnvironment({campaigns,characters=[],preferredCampaignId,actor,isGmView,onRoll,onState,canDeposit,onDeposited},ref){
 const [selected,setSelected]=useState(preferredCampaignId||campaigns[0]?.id||'');
 const campaign=campaigns.find(c=>c.id===selected)||campaigns[0];
 const busy=useRef(false),dirty=useRef(false),content=useRef<HeadquartersContentHandle>(null);
 const [leaveOpen,setLeaveOpen]=useState(false);
 const leaveDecision=useRef<((allowed:boolean)=>void)|null>(null);
 const canEdit=actor.role==='gamemaster'&&isGmView;
 const rawWallet=characters.find(c=>(c.username??c.id.replace(/^char-/,''))===actor.username)?.data?.inventory?.currency;
 const wallet=rawWallet?copperValue({gold:rawWallet.gold||0,silver:rawWallet.silver||0,copper:rawWallet.copper||0}):undefined;
 const operators:HQOperatorPreset[]=characters.filter(c=>campaign?.characterUsernames.includes(c.username??c.id.replace(/^char-/,''))).map(c=>({name:c.data?.identity?.name||c.name,username:c.username??c.id.replace(/^char-/,''),avatarUrl:c.avatarUrl,kind:'player'}));
 if(campaign?.id==='main')for(const name of ['Mara','Odran','Saren'])if(!operators.some(p=>p.name.toLowerCase()===name.toLowerCase()))operators.push({name,kind:'recurring-npc'});
 const finishLeave=(allowed:boolean)=>{const decide=leaveDecision.current;leaveDecision.current=null;setLeaveOpen(false);decide?.(allowed&&!busy.current)};
 const confirmLeave=():Promise<boolean>=>{
  if(busy.current||leaveDecision.current)return Promise.resolve(false);
  if(!dirty.current)return Promise.resolve(true);
  return new Promise(resolve=>{leaveDecision.current=resolve;setLeaveOpen(true)});
 };
 useEffect(()=>()=>{leaveDecision.current?.(false);leaveDecision.current=null},[]);
 useImperativeHandle(ref,()=>({canLeave:confirmLeave,toggleEdit:()=>content.current?.toggleEdit(),refresh:()=>content.current?.refresh(),openExp:(u,restore)=>content.current?.openExp(u,restore),getCampaignId:()=>campaign?.id,prepareSupport:async(f,a,s)=>{if(!content.current)throw Error("QG indisponível.");await content.current.prepareSupport(f,a,s)},recordProjectEvaluationRoll:async(p)=>{if(!content.current)throw Error("QG indisponível.");await content.current.recordProjectEvaluationRoll(p)}}));
 const onBusy=useCallback((v:boolean)=>{busy.current=v},[]);
 const onDirty=useCallback((v:boolean)=>{dirty.current=v},[]);
 useEffect(()=>{const warn=(e:BeforeUnloadEvent)=>{if(dirty.current||busy.current){e.preventDefault();e.returnValue=''}};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)},[]);
 useEffect(()=>()=>onState({editing:false,canEdit:false}),[onState]);
 return <main className="p-3 sm:p-5 max-w-lg mx-auto relative z-0 flex flex-col gap-6 pb-28" data-qg-app="">
  {campaigns.length>1&&<select aria-label="Campanha" className={input} value={campaign?.id||''} onChange={async e=>{const id=e.target.value;if(await confirmLeave()){dirty.current=false;setSelected(id);window.scrollTo(0,0)}}}>{campaigns.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>}
  {campaign?<HeadquartersContent key={actor.username+':'+campaign.id} ref={content} wallet={wallet!==undefined&&validCopper(wallet)?wallet:undefined} canDeposit={canDeposit} onDeposited={onDeposited} campaignId={campaign.id} operators={operators} actor={actor} canEdit={canEdit} onBusy={onBusy} onDirty={onDirty} onRoll={onRoll} onState={onState}/>:<div id="hq-overview"><FeedbackState kind="empty" title="Sem campanha vinculada"/></div>}
  <ConfirmModal isOpen={leaveOpen} onClose={()=>finishLeave(false)} onConfirm={()=>finishLeave(true)} title="Descartar alterações do QG?" message="As alterações ainda não salvas serão descartadas ao sair." confirmLabel="Descartar e sair" tone="warning"/>
 </main>
});
function Metric({label,value,color='text-amber-200',detail}:{label:string;value:string|number;color?:string;detail?:string}){return <div className="h-full min-h-[64px] rounded-xl bg-white/[.035] border border-white/5 text-center flex flex-col justify-center p-2"><div className="text-[10px] uppercase tracking-wider text-white/40">{label}</div><div className={'font-mono tabular-nums text-2xl font-light '+color}>{value}</div>{detail&&<span className="text-[10px] text-white/40 leading-none mt-1">{detail}</span>}</div>}
const HeadquartersContent=forwardRef<HeadquartersContentHandle,ContentProps>(function HeadquartersContent({campaignId,operators,actor,canEdit,onBusy,onDirty,onRoll,onState,wallet,canDeposit,onDeposited},ref){
 const [snapshot,setSnapshot]=useState<HeadquartersSnapshot|null>(null);
 const [campaignElapsedDay,setCampaignElapsedDay]=useState<number|undefined>(undefined);
 const [draft,setDraft]=useState<Headquarters|null>(null);
 const [error,setError]=useState('');
 const [stale,setStale]=useState(false);
 const [saving,setSaving]=useState(false);
 const [upgrade,setUpgrade]=useState<Upgrade>({kind:'core'});
 const [expOpen,setExpOpen]=useState(false);
 const [expDockReturn,setExpDockReturn]=useState<(()=>void)|null>(null);
 const closeExp=()=>{setExpOpen(false);setExpDockReturn(null)};
 const [expanded,setExpanded]=useState<string|null>(null);
 const [book,setBook]=useState<string|null>(null);
 const [discardAction,setDiscardAction]=useState<'discard'|'refresh'|null>(null);
 const mounted=useRef(true),readSeq=useRef(0),savingRef=useRef(false),draftRef=useRef<Headquarters|null>(null);
 const snapshotRef=useRef<HeadquartersSnapshot|null>(null),actorRef=useRef(actor);actorRef.current=actor;
 const canEditRef=useRef(canEdit);canEditRef.current=canEdit;
 const campaignElapsedDayRef=useRef<number|undefined>(undefined);campaignElapsedDayRef.current=campaignElapsedDay;
 const refresh=useCallback(async(force=false)=>{
  const seq=++readSeq.current;
  try{
   const [remote,clockSnap]=await Promise.all([
    readHeadquarters(campaignId,actorRef.current),
    readCampaignClock(campaignId,actorRef.current).catch(()=>null),
   ]);
   if(!mounted.current||seq!==readSeq.current||savingRef.current)return;
   if(clockSnap)setCampaignElapsedDay(clockSnap.clock.elapsedDay);
   if(draftRef.current&&!force){
    if(remote.persisted!==snapshotRef.current?.persisted||remote.headquarters.revision!==snapshotRef.current?.headquarters.revision)setStale(true);
    else {setStale(false);setError('')}
    return;
   }
   snapshotRef.current=remote;setSnapshot(remote);setError('');setStale(false);
   if(force){draftRef.current=null;setDraft(null);onDirty(false)}
  }catch(e){if(mounted.current&&seq===readSeq.current&&!savingRef.current){setError(errorText(e));setStale(true)}}
 },[campaignId,onDirty]);
 useEffect(()=>{
  mounted.current=true;void refresh();
  const unsubscribe=realtimeSync.onCampaignWorkspaceUpdate(()=>void refresh());
  const timer=window.setInterval(()=>void refresh(),12000);
  const focus=()=>void refresh();window.addEventListener('focus',focus);
  return ()=>{mounted.current=false;readSeq.current++;window.clearInterval(timer);unsubscribe();window.removeEventListener('focus',focus)}
 },[refresh]);
 useEffect(()=>{if(!canEdit){draftRef.current=null;setDraft(null);onDirty(false)}},[canEdit,onDirty]);
 const q=draft||snapshot?.headquarters;
 const change=(next:Headquarters)=>{if(!canEditRef.current||!draftRef.current||savingRef.current)return;draftRef.current=next;setDraft(next);onDirty(true)};
 function startEdit(){if(!snapshot||!canEdit||stale||saving)return;const next=structuredClone(snapshot.headquarters);draftRef.current=next;setDraft(next);onDirty(true)}
 async function save(){
  if(!draftRef.current||!snapshotRef.current||!canEditRef.current||savingRef.current||stale)return;
  const value=draftRef.current,expected=snapshotRef.current.headquarters.revision;
  if(!validateHeadquarters(value)){setError('Verifique o nome, os limites de espaço, atributos e recursos.');return}
  savingRef.current=true;setSaving(true);onBusy(true);setError('');readSeq.current++;
  try{
   const next=await saveHeadquarters(campaignId,actorRef.current,canEditRef.current,value,expected);
   if(!mounted.current)return;snapshotRef.current=next;setSnapshot(next);draftRef.current=null;setDraft(null);setStale(false);onDirty(false);
  }catch(e){if(mounted.current){setError(errorText(e));setStale(true)}}
  finally{savingRef.current=false;if(mounted.current){setSaving(false);onBusy(false)}}
 }
 async function stationChange(action:HQStationAction){
  if(!snapshotRef.current||(action.kind!=='occupy'&&!snapshotRef.current.persisted)||draftRef.current||savingRef.current||stale)throw Error('Salve a ficha ou recarregue antes de usar estações.');
  savingRef.current=true;setSaving(true);onBusy(true);setError('');readSeq.current++;
  try{const next=await changeHeadquartersStation(campaignId,actorRef.current,canEditRef.current,action,snapshotRef.current.headquarters.revision);
   if(mounted.current){snapshotRef.current=next;setSnapshot(next);setStale(false)}
  }catch(e){if(mounted.current){setError(errorText(e));setStale(true)}throw e}
  finally{savingRef.current=false;if(mounted.current){setSaving(false);onBusy(false)}}
 }
 async function resourceMutation(action:HQResourceAction){
  if(!snapshotRef.current||draftRef.current||savingRef.current||stale)throw Error('Salve a ficha ou recarregue antes de movimentar recursos.');
  savingRef.current=true;setSaving(true);onBusy(true);setError('');readSeq.current++;
  try{const next=await changeHeadquartersResources(campaignId,actorRef.current,canEditRef.current,action,snapshotRef.current.headquarters.revision);
   if(mounted.current){snapshotRef.current=next;setSnapshot(next);setStale(false)}
  }catch(e){if(mounted.current)setError(errorText(e));throw e}
  finally{savingRef.current=false;if(mounted.current){setSaving(false);onBusy(false)}}
 }
 async function projectChange(action:HQProjectAction){
  if(!snapshotRef.current||draftRef.current||savingRef.current||stale)throw Error('Salve a ficha ou recarregue antes de alterar projetos.');
  savingRef.current=true;setSaving(true);onBusy(true);setError('');readSeq.current++;
  try{const next=await changeHeadquartersProject(campaignId,actorRef.current,canEditRef.current,action,snapshotRef.current.headquarters.revision);
   if(mounted.current){snapshotRef.current=next;setSnapshot(next);setStale(false)}
  }catch(e){if(mounted.current)setError(errorText(e));throw e}
  finally{savingRef.current=false;if(mounted.current){setSaving(false);onBusy(false)}}
 }
 async function deposit(amount:number,reason:string,id:string){
  if(!canDeposit()||!snapshotRef.current?.persisted||draftRef.current||savingRef.current||stale)throw Error('Confirme a sincronização da sua ficha e recarregue o QG antes de depositar.');
  savingRef.current=true;setSaving(true);onBusy(true);setError('');readSeq.current++;
  try{const next=await depositHeadquartersMoney(campaignId,actorRef.current,amount,reason,snapshotRef.current.headquarters.revision,id);
   if(mounted.current){snapshotRef.current=next;setSnapshot(next);setStale(false);onDeposited()}
  }finally{savingRef.current=false;if(mounted.current){setSaving(false);onBusy(false)}}
 }
 const editing=Boolean(draft)&&canEdit;
 const discard=()=>{if(!savingRef.current)setDiscardAction('discard')};
 const requestRefresh=()=>{if(savingRef.current)return;if(draftRef.current)setDiscardAction('refresh');else void refresh(true)};
 const confirmDiscard=()=>{if(savingRef.current)return;if(discardAction==='refresh'){void refresh(true)}else if(discardAction==='discard'){draftRef.current=null;setDraft(null);onDirty(false);void refresh()}};
 useImperativeHandle(ref,()=>({toggleEdit:()=>{if(editing)void save();else startEdit()},refresh:requestRefresh,openExp:(u,restore)=>{if(u)setUpgrade(u);setExpDockReturn(()=>restore??null);setExpOpen(true)},getCampaignId:()=>campaignId,prepareSupport:(facilityId,assignmentId,skill)=>stationChange({kind:'consume',facilityId,assignmentId,skill}),recordProjectEvaluationRoll:(p)=>projectChange({kind:'manageEvaluation',id:p.projectId,op:'record',evaluationId:p.evaluationId,netSuccesses:p.netSuccesses,grossHits:p.grossHits,baseOnes:p.baseOnes,formula:p.formula,rollModifier:p.rollModifier,difficulty:p.difficulty,attributeName:p.attributeName,skillName:p.skillName,characterName:p.characterName,characterUsername:p.characterUsername,facilityId:p.facilityId,executedDay:campaignElapsedDayRef.current})}));
 useEffect(()=>{onState({editing,canEdit:canEdit&&!!snapshot&&!stale&&!saving})},[editing,canEdit,snapshot,stale,saving,onState]);
 const beginUpgrade=(u:Upgrade)=>{setExpDockReturn(null);setUpgrade(u);setExpOpen(true)};
 const allOperators=useMemo(()=>{
  const list=[...operators];
  if(q?.staff){
   const matches=q.staff.matchAll(/(?:^|[.\n])\s*([A-ZÀ-Ý][A-Za-zÀ-ÿ' -]{1,30})\s*:/g);
   for(const m of matches){
    const name=m[1].trim();
    if(name&&!list.some(p=>p.name.toLowerCase()===name.toLowerCase()))list.push({name,kind:'recurring-npc'});
   }
  }
  return list;
 },[operators,q?.staff]);
 if(!q)return <div id="hq-overview"><FeedbackState kind={error?'error':'loading'} title={error?'QG indisponível':'Carregando QG'} detail={error||undefined} onRetry={error?()=>void refresh():undefined} skeleton/></div>;
 const canRoll=!editing;
 const stationLocked=editing||saving||stale;
 function sendRoll(r:DiceRollRequest|null,assignmentId?:string){
  if(!r||editing)return;if(r.headquarters){if(stale)r.headquarters.unavailableReason='Ficha desatualizada. Recarregue para rolar.';if(assignmentId)r.headquarters.preferredAssignmentId=assignmentId}onRoll(r);
 }
 function beginRoll(skill:HQSkill,id?:string,assignmentId?:string){sendRoll(headquartersSkillRequest(q!,skill,id,{username:actor.username,gm:canEdit},true),assignmentId)}
 const coreUpgrade=()=>beginUpgrade({kind:'core'});
 return <>
  <AnimatedSection id="hq-overview" index={0} className="flex flex-col gap-4">
   <Identity q={q} editing={editing} change={change} right={<div className="flex gap-1">
    {canEdit&&!editing&&<button type="button" className={primary+' !min-h-8 !py-1 flex items-center gap-1'} disabled={stale} onClick={startEdit}><PenLine size={13}/>Editar</button>}
   </div>}/>
   {snapshot&&!snapshot.persisted&&!stale&&<p role="status" className="text-xs text-amber-200/80 px-1">Ficha inicial · ainda não gravada no Supabase</p>}
   {(error||stale)&&<div role="alert" className="rounded-xl border border-amber-400/35 bg-amber-500/10 text-amber-200 p-3 text-sm">{error||'Revisão desatualizada. Descarte o rascunho para acompanhar a versão atual.'}</div>}
  </AnimatedSection>
  {editing&&<div className="sticky top-2 z-30 rounded-2xl bg-[#090616]/95 backdrop-blur-xl border border-amber-400/40 p-2 flex gap-2 items-center">
   <div className="flex-1 min-w-0 px-1 text-[11px] text-white/60 font-mono">{formatExpValue(q.xp)} EXP · {format(q.gold)} ouro</div>
   <button type="button" disabled={saving} className={btn+' !px-2'} aria-label="Cancelar edição" onClick={discard}><X size={15}/></button>
   <button type="button" disabled={saving||stale} className={primary+' flex items-center gap-1'} onClick={()=>void save()}><Save size={15}/>{saving?'Salvando…':'Salvar'}</button>
  </div>}
  {HQ_AXES.map((axis,i)=>{
   const themeStyle=axis.theme==='rose'?{heading:'text-rose-300/90',divider:'via-rose-500/20'}:axis.theme==='cyan'?{heading:'text-cyan-300/90',divider:'via-cyan-500/20'}:{heading:'text-emerald-300/90',divider:'via-emerald-500/20'};
   return <AnimatedSection key={axis.name} id={['hq-fisico','hq-mental','hq-social'][i]} index={i+1}>
    <BentoBox title={axis.name} titleClassName={axis.theme==='rose'?'text-rose-400':axis.theme==='cyan'?'text-cyan-400':'text-emerald-400'} icon={i===0?<Shield size={16}/>:i===1?<Brain size={16}/>:<Crown size={16}/>}>
     <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
       <h3 className={`cosmic-section-b text-[10px] tracking-widest ${themeStyle.heading} uppercase font-medium mb-1 text-left`}>Atributos</h3>
       <div className="grid grid-cols-2 gap-3">{axis.attrs.map(key=>{
        const u:Upgrade={kind:'attribute',key};const preview=previewUpgrade(q,u);
        return <AttributeInput key={key} fullLabel label={key} value={q.attributes[key]} theme={axis.theme} readonly onChange={noop} onRoll={canRoll?()=>sendRoll(headquartersAttributeRequest(q,key,true)):undefined} levelUpMode={editing} canLevelUp={editing&&!saving&&preview.ok} levelUpCost={preview.ok?preview.xp:undefined} onLevelUp={()=>beginUpgrade(u)}/>
       })}</div>
      </div>
      <div className={`h-px w-full bg-gradient-to-r from-transparent ${themeStyle.divider} to-transparent`}/>
      <div className="flex flex-col gap-4">
       <h3 className={`cosmic-section-b text-[10px] tracking-widest ${themeStyle.heading} uppercase font-medium text-left`}>Perícias</h3>
       <div className="grid grid-cols-2 gap-3">{axis.skills.map(key=><DotRating key={key} label={key} value={skillLevel(q,key)} readonly onChange={noop} theme={axis.theme} onRoll={canRoll?()=>beginRoll(key):undefined}/>)}</div>
      </div>
     </div>
    </BentoBox>
   </AnimatedSection>;
  })}
  <AnimatedSection id="hq-structure" index={4} className="flex flex-col gap-4">
   <BentoBox title="Estrutura" icon={<Castle size={16}/>} accentColor={accent}>
    <div className="grid grid-cols-3 gap-2.5"><button type="button" onClick={coreUpgrade}><Metric label="Core" value={q.core} detail={CORE_NAMES[q.core]}/></button><Metric label="Instalações" value={q.facilities.length+'/'+CORE_LIMITS[q.core]}/><Metric label="UE livre" value={freeArea(q)+'/'+q.size}/></div>
    {(traitsForSource(q).length>0||editing)&&<div className="mt-4"><Traits q={q} editing={editing&&!saving} change={change}/></div>}
   </BentoBox>
   <IntegrityPanel q={q} editing={editing&&!saving} change={change}/>
  </AnimatedSection>
  <AnimatedSection id="hq-facilities" index={5} className="flex flex-col gap-4">
   <BentoBox title="Instalações" icon={<Building2 size={16}/>} accentColor={accent} rightContent={<span className="text-xs text-white/50 font-mono">{q.facilities.length}/{CORE_LIMITS[q.core]}</span>}>
    <div className="flex h-2 rounded-full overflow-hidden bg-white/5">{[q.core+2,q.facilities.reduce((s,f)=>s+f.area,0),q.reservedArea,Math.max(0,freeArea(q))].map((n,i)=><div key={i} style={{width:100*n/q.size+'%',background:['#64748b','#b89258','#9b6952','#33313b'][i]}}/>)}</div>
    <div className="grid grid-cols-4 gap-1 mt-2.5 text-[10px] text-white/45">{[['Core',q.core+2],['Salas',q.facilities.reduce((s,f)=>s+f.area,0)],['Reserva',q.reservedArea],['Livre',freeArea(q)]].map(([name,n])=><div key={name} className="text-center"><div className="text-sm font-mono text-white/80">{n}</div>{name}</div>)}</div>
    {editing&&<div className="grid grid-cols-3 gap-2 mt-3">{([['size','Área'],['geography','Limite'],['reservedArea','Reserva']] as const).map(([key,name])=><label key={key}><span className={label}>{name}</span><input type="number" min={0} max={100000} className={input+' !px-2'} value={q[key]} onChange={e=>change({...q,[key]:Number(e.target.value)})}/></label>)}</div>}
    <div className="space-y-3 mt-4">{q.facilities.map(f=><FacilityCard key={f.id} onBook={()=>setBook(f.type)} f={f} q={q} editing={editing&&!saving} change={change} roll={beginRoll} onRoll={canRoll?onRoll:undefined} grow={beginUpgrade} expanded={expanded===f.id} onToggle={()=>setExpanded(expanded===f.id?null:f.id)} canRoll={canRoll} actor={actor} gm={canEdit} stationLocked={stationLocked} operate={stationChange} projectChange={projectChange} operators={allOperators} campaignElapsedDay={campaignElapsedDay}/>)}</div>
    {canEdit&&!saving&&!stale&&<button type="button" className={primary+' w-full flex items-center justify-center gap-2 mt-3'} onClick={()=>beginUpgrade({kind:'build',type:'guard'})}><Plus size={16}/> Instalação</button>}
    {!q.facilities.length&&!editing&&<p className="text-xs text-white/45 mt-2">Nenhuma instalação</p>}
    <button type="button" className={btn+' w-full flex items-center justify-center gap-2 mt-3'} onClick={()=>setBook('')}><BookOpen size={16}/> Livro da Casa</button>
    <DamagedStructures q={q} editing={editing&&!saving} canEdit={canEdit&&!saving&&!stale} change={change} grow={beginUpgrade}/>
   </BentoBox>
   <Projects q={q} editing={editing&&!saving} change={change} projectChange={projectChange} canManageProjects={!stationLocked&&(actor.role==='player'||canEdit)} campaignElapsedDay={campaignElapsedDay} gm={canEdit} actor={actor} operators={allOperators} onRoll={canRoll?onRoll:undefined}/>
  </AnimatedSection>
  <AnimatedSection id="hq-inventory" index={6} className="flex flex-col gap-4"><HeadquartersTreasury q={q} actor={actor} gm={canEdit} locked={stationLocked} persisted={!!snapshot?.persisted} wallet={wallet} move={resourceMutation} deposit={deposit}/><Inventory q={q} editing={editing&&!saving} change={change}/></AnimatedSection>
  <LivroDaCasa isOpen={book!==null} facility={book??''} onClose={()=>setBook(null)} house={q} storageKey={'aurora:livro:compras:'+campaignId+':'+actor.username} start={!stationLocked&&(actor.role==='player'||canEdit)?projectChange:undefined}/>
  <DockReturnContext.Provider value={expDockReturn}><Modal isOpen={expOpen} onClose={closeExp} title="Experiência do QG" icon={<ArrowUp size={20}/>} theme="violet" maxWidth="2xl" footer={editing?<button type="button" disabled={saving||stale} className={primary+' w-full'} onClick={()=>void save()}>Salvar QG</button>:undefined}>
   <GrowthPanel q={q} editing={editing&&!saving} upgrade={upgrade} select={setUpgrade} change={change} startEdit={startEdit} canEdit={canEdit&&!stale} expAction={canEdit?<HQGrantExp q={q} locked={stationLocked} grant={resourceMutation}/>:undefined}/>
   <div className="mt-4"><Projects q={q} editing={editing&&!saving} change={change} projectChange={projectChange} canManageProjects={!stationLocked&&(actor.role==='player'||canEdit)} campaignElapsedDay={campaignElapsedDay} gm={canEdit} actor={actor} operators={allOperators} onRoll={canRoll?onRoll:undefined}/></div>
   {(error||stale)&&<p role="alert" className="mt-2 text-xs text-rose-300">{error||'Recarregue o QG.'}</p>}
  </Modal></DockReturnContext.Provider>
  <ConfirmModal isOpen={discardAction!==null} onClose={()=>setDiscardAction(null)} onConfirm={confirmDiscard} title="Descartar rascunho?" message={discardAction==='refresh'?'A recarga substituirá as alterações não salvas se for bem-sucedida.':'As alterações não salvas serão descartadas.'} confirmLabel="Descartar" tone="warning"/>
 </>
});
const integrityTracks=[
 {key:'wear',title:'Desgaste',impact:'−1',bar:'bg-sky-400',text:'text-sky-300'},
 {key:'compromise',title:'Comprometimento',impact:'−2',bar:'bg-amber-400',text:'text-amber-300'},
 {key:'rupture',title:'Ruptura',impact:'Interdita',bar:'bg-rose-500',text:'text-rose-300'},
] as const;
function IntegrityPanel({q,editing,change}:{q:Headquarters;editing:boolean;change:(q:Headquarters)=>void}){
 const h=integrityCapacity(q),pen=integrityPenalty(q);
 const [repair,setRepair]=useState<readonly [typeof tracks[number][0],string,string]|null>(null);
 const [repairCost,setRepairCost]=useState(''),[repairReason,setRepairReason]=useState(''),[repairError,setRepairError]=useState('');
 function openRepair(track:readonly [typeof tracks[number][0],string,string]){setRepair(track);setRepairCost('');setRepairReason('');setRepairError('')}
 function applyRepair(){
  if(!repair||!editing||q.integrity[repair[0]]<1)return;
  const cost=Number(repairCost);
  if(!repairCost.trim()||!Number.isSafeInteger(cost)||cost<0||(cost>0&&(q.gold===null||q.gold<cost))){setRepairError('Custo inválido ou saldo insuficiente.');return}
  if(!repairReason.trim()){setRepairError('Informe a intervenção realizada.');return}
  change(recordHQ({...q,integrity:{...q.integrity,[repair[0]]:q.integrity[repair[0]]-1},gold:q.gold===null?null:q.gold-cost},'Reparo de '+repair[1]+' — '+repairReason.trim(),0,-cost));setRepair(null);
 }
 const statusBadge=pen===null
  ?'border-rose-400/35 bg-rose-500/15 text-rose-200'
  :pen===-2
  ?'border-amber-400/35 bg-amber-500/15 text-amber-200'
  :pen===-1
  ?'border-sky-400/30 bg-sky-500/10 text-sky-200'
  :'border-emerald-400/25 bg-emerald-500/10 text-emerald-300';
 return <BentoBox title="Integridade" icon={<HeartPulse size={16}/>} accentColor={accent} rightContent={<span className={'inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium '+statusBadge}>{pen===null?'Interditado':pen===0?'Estável':pen+' nos testes'}</span>}>
  <div className="rounded-xl border border-white/10 bg-black/25 divide-y divide-white/5 overflow-hidden">
   {integrityTracks.map(({key,title,impact,bar,text})=>{
    const val=q.integrity[key],full=val>=h;
    const legacyTrack=tracks.find(t=>t[0]===key)!;
    return <div key={key} className="flex items-center gap-2.5 px-3 py-2">
     <div className="w-[108px] sm:w-32 shrink-0 min-w-0">
      <div className="text-xs text-slate-200 truncate">{title}</div>
      <div className={'text-[10px] leading-tight '+(full?text+' font-medium':'text-white/40')}>Limite: {impact}</div>
     </div>
     <div className="flex-1 min-w-0 flex gap-1 items-center h-2.5" role="meter" aria-label={title} aria-valuenow={val} aria-valuemin={0} aria-valuemax={h}>
      {Array.from({length:h},(_,i)=><span key={i} className={'flex-1 h-full rounded-[3px] first:rounded-l-full last:rounded-r-full transition-colors '+(i<val?bar:'bg-white/[.07]')}/>)}
     </div>
     <div className="flex items-center gap-1 shrink-0">
      <span className={'font-mono tabular-nums text-xs w-9 text-right '+(full?text:'text-slate-300')}>{val}/{h}</span>
      {editing&&<button type="button" disabled={!val} className="size-7 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 disabled:opacity-30 text-xs grid place-items-center cursor-pointer" aria-label={'Reparar '+title} onClick={()=>openRepair(legacyTrack)}>−</button>}
      {editing&&<button type="button" className="size-7 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-xs grid place-items-center cursor-pointer" aria-label={'Adicionar '+title} onClick={()=>change(recordHQ(damageHQ(q,key),'Dano registrado: '+title))}>+</button>}
     </div>
    </div>;
   })}
  </div>
  <Modal isOpen={repair!==null} onClose={()=>setRepair(null)} title={repair?'Reparar '+repair[1]:'Reparar integridade'} theme="amber" footer={<button type="button" className={primary+' w-full'} onClick={applyRepair} disabled={!editing}>Registrar reparo</button>}>
    <label className="block"><span className={label}>Custo real em ouro (0 se gratuito)</span><input type="number" min={0} className={input} value={repairCost} onChange={e=>{setRepairCost(e.target.value);setRepairError('')}}/></label>
    <label className="block mt-3"><span className={label}>Intervenção realizada</span><textarea className={input} rows={3} value={repairReason} onChange={e=>{setRepairReason(e.target.value);setRepairError('')}}/></label>
    {repairError&&<p role="alert" className="mt-2 text-sm text-rose-300">{repairError}</p>}
   </Modal>
 </BentoBox>
}
function FacilityCard({onBook,f,q,editing,change,roll,onRoll,grow,expanded,onToggle,canRoll,actor,gm,stationLocked,operate,projectChange,operators,campaignElapsedDay}:{onBook:()=>void;f:HQFacility;q:Headquarters;editing:boolean;change:(q:Headquarters)=>void;roll:(s:HQSkill,id?:string,assignmentId?:string)=>void;onRoll?:(r:DiceRollRequest)=>void;grow:(u:Upgrade)=>void;expanded:boolean;onToggle:()=>void;canRoll:boolean;actor:AuthSession;gm:boolean;stationLocked:boolean;operate:(action:HQStationAction)=>Promise<void>;projectChange:(action:HQProjectAction)=>Promise<void>;operators:HQOperatorPreset[];campaignElapsedDay?:number}){
 const c=facilityType(f);
 const FacilityIcon=FACILITY_ICONS[f.type]??Building2;
 const occupations=(q.assignments??[]).filter(a=>a.facilityId===f.id);
 const facilityProjects=(q.projects??[]).filter(p=>p.facilityId===f.id&&p.status!=='concluído');
 const records=traitsForSource(q,f.id);
 const enabled=availableStation(f)&&integrityPenalty(q)!==null;
 const sourceSkills=[c.primary,c.secondary].map(skill=>({skill,value:skillSources(q,skill).find(x=>x.facility.id===f.id)?.value??0}));
 const patch=(next:Partial<HQFacility>)=>change({...q,facilities:q.facilities.map(x=>x.id===f.id?{...x,...next}:x)});
 return <div className="rounded-2xl border border-white/10 bg-white/[.025] overflow-hidden">
  <button type="button" className="flex items-center gap-3 w-full text-left p-3.5 cursor-pointer hover:bg-white/5" aria-expanded={expanded} onClick={onToggle}>
   <div className="size-12 shrink-0 rounded-2xl bg-amber-500/5 border border-dashed border-amber-400/40 flex items-center justify-center text-amber-300"><FacilityIcon size={21}/></div>
   <div className="flex-1 min-w-0 space-y-1.5">
    <div className="flex items-center gap-2 flex-wrap">
     <span className="text-sm font-semibold text-amber-200 break-words">{f.name}</span>
     <span className="inline-flex items-center rounded border border-amber-400/25 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-amber-300">Nv. {f.quality}</span>
     {f.status!=='operacional'&&<HQTag kind={f.status==='interditado'?'defect':f.status==='restrito'?'gold':'cyan'}>{f.status}</HQTag>}
     {!expanded&&facilityProjects.length>0&&<span className="inline-flex items-center gap-1 rounded border border-amber-400/25 bg-amber-500/10 px-1.5 py-0.5 text-[10px] text-amber-200"><FolderKanban size={10}/>{facilityProjects.length}</span>}
    </div>
    {!expanded&&<>
     <div className="flex flex-wrap gap-1.5">
      {sourceSkills.map(({skill,value})=>{
       const axis=HQ_AXES.find(a=>(a.skills as readonly string[]).includes(skill));
       const theme=axis?.theme==='rose'?'rose':axis?.theme==='emerald'?'emerald':'cyan';
       return <HQSkillTag key={skill} axis={theme} skill={skill} value={value}/>;
      })}
     </div>
     {(records.length>0||f.specializations.length>0)&&<div className="flex flex-wrap gap-1.5">
      {records.map(r=><HQTag key={r.id} kind={r.kind==='habilidade'?'ability':r.kind==='qualidade'?'quality':'defect'}>{r.name}</HQTag>)}
      {f.specializations.map(x=><HQTag key={x} kind="specialization">{x}</HQTag>)}
     </div>}
     <div className="flex flex-wrap gap-1.5">
      {Array.from({length:stations(f)},(_,i)=>{
       const a=occupations.find(x=>x.slot===i+1);
       if(!a){
        return enabled
         ?<HQTag key={`slot-${i}`} kind="gray" className="border-dashed text-slate-400" title="Estação livre"><span className="size-1.5 rounded-full border border-emerald-400/80 shrink-0"/>Livre</HQTag>
         :<HQTag key={`slot-${i}`} kind="gray" className="opacity-50" title="Estação fechada">Fechada</HQTag>;
       }
       const kind=operatorKind(a,operators);
       const proj=a.projectId?q.projects?.find(p=>p.id===a.projectId):undefined;
       return <HQOperatorBadge key={a.id} dotClass={operatorDotClass(kind)} name={a.operator} muted={a.used} title={`${a.operator}${a.activity?` · ${a.activity}`:''}${proj?` · Projeto: ${proj.name}`:''}`}/>;
      })}
     </div>
    </>}
   </div>
   <ChevronDown size={16} className={'shrink-0 text-white/40 transition-transform '+(expanded?'rotate-180':'')}/>
  </button>
  {expanded&&<>
  <div className="grid grid-cols-2 gap-3 px-4 pb-4">
   {[c.primary,c.secondary].map((skill,i)=><DotRating key={skill} label={skill} value={skillSources(q,skill).find(x=>x.facility.id===f.id)?.value??0} theme={HQ_AXES.find(a=>(a.skills as readonly string[]).includes(skill))?.theme??'cyan'} readonly onChange={noop} onRoll={canRoll?()=>roll(skill,f.id):undefined}/>)}
  </div>
  <div className="border-t border-white/5 p-3.5 space-y-3.5">
   <StationPanel q={q} facility={f} actor={actor} gm={gm} locked={stationLocked} operate={operate} projectChange={projectChange} operators={operators} roll={canRoll?roll:undefined} campaignElapsedDay={campaignElapsedDay}/>
   <Projects q={q} editing={editing} change={change} projectChange={projectChange} canManageProjects={!stationLocked&&(actor.role==='player'||gm)} campaignElapsedDay={campaignElapsedDay} facilityFilterId={f.id} gm={gm} actor={actor} operators={operators} onRoll={canRoll?onRoll:undefined}/>
   <Traits q={q} facilityId={f.id} editing={editing} change={change}/>
   {specializationSlots(f)>0&&<div><div className="flex items-center gap-1.5"><BookOpen size={13} className="text-cyan-300"/><span className="text-[10px] uppercase tracking-wider text-cyan-300">Especializações</span><span className="ml-auto text-xs font-mono text-white/45">{f.specializations.length}/{specializationSlots(f)}</span>{gm&&f.specializations.length<specializationSlots(f)&&<button type="button" className="p-1 text-cyan-300" aria-label={'Adicionar especialização '+f.name} onClick={()=>grow({kind:'specialization',id:f.id,name:''})}><Plus size={14}/></button>}</div>
     <div className="flex flex-wrap gap-1.5 mt-1.5">{f.specializations.map(x=><HQTag key={x} kind="specialization">{x}</HQTag>)}{!f.specializations.length&&<span className="text-xs text-white/35">Vaga livre</span>}</div></div>}
  </div>
  </>}
  {expanded&&<div className="border-t border-white/5 p-3.5 space-y-3">
   <p className="text-xs text-white/45">{c.profile} · {f.area} UE</p>
   <button type="button" className={btn+' w-full flex items-center justify-center gap-2'} onClick={onBook}><BookOpen size={14}/> Ver esta sala no Livro</button>
   {editing?<div className="space-y-2"><input className={input} aria-label="Nome da instalação" value={f.name} onChange={e=>patch({name:e.target.value})}/><select className={input} aria-label="Condição" value={f.status} onChange={e=>patch({status:e.target.value as FacilityStatus,availableSkills:[]})}>{statuses.map(s=><option key={s}>{s}</option>)}</select>
    {f.status==='restrito'&&<div className="text-xs text-slate-300">Usos autorizados{[c.primary,c.secondary].map(s=><label key={s} className="flex items-center gap-2 py-1"><input type="checkbox" checked={f.availableSkills.includes(s)} onChange={e=>patch({availableSkills:e.target.checked?[...f.availableSkills,s]:f.availableSkills.filter(x=>x!==s)})}/>{s}</label>)}</div>}
    <textarea rows={2} aria-label="Condição e observações" placeholder="Observações" value={f.condition} className={input} onChange={e=>patch({condition:e.target.value})}/>
    <div className="grid grid-cols-2 gap-2"><button className={primary} type="button" onClick={()=>grow({kind:'facility',id:f.id})}><ArrowUp size={14} className="inline mr-1"/>Nível</button><button className={btn} type="button" onClick={()=>grow({kind:'station',id:f.id})}>+ Estação</button><button className={btn+' col-span-2'} type="button" onClick={()=>grow({kind:'specialization',id:f.id,name:''})}>+ Especialização</button></div>
   </div>:<>{f.condition&&<p className="text-xs text-slate-300 whitespace-pre-wrap"><TaggedHQText text={f.condition}/></p>}{gm&&<button type="button" className={btn+" w-full flex items-center justify-center gap-2"} onClick={()=>grow({kind:'facility',id:f.id})}><ArrowUp size={14}/> Melhorias desta instalação</button>}</>}
  </div>}
 </div>;
}
function GrowthPanel({q,editing,upgrade,select,change,startEdit,canEdit,expAction}:{expAction?:React.ReactNode;q:Headquarters;editing:boolean;upgrade:Upgrade;select:(u:Upgrade)=>void;change:(q:Headquarters)=>void;startEdit:()=>void;canEdit:boolean}){
 const [reason,setReason]=useState(''),[catalogSearch,setCatalogSearch]=useState(''),[upgradeError,setUpgradeError]=useState('');const p=React.useMemo(()=>previewUpgrade(q,upgrade),[q,upgrade]);
 const enough=p.ok&&(p.xp===0||(q.xp!==null&&q.xp>=p.xp))&&(p.gold===0||(q.gold!==null&&q.gold>=p.gold));
 const type=upgrade.kind;
 function choose(k:Upgrade['kind']){setCatalogSearch('');setUpgradeError('');switch(k){case 'core':select({kind:k});break;case 'attribute':select({kind:k,key:'Instrumentação'});break;case 'build':select({kind:k,type:'guard'});break;case 'space':select({kind:k,amount:1});break;case 'specialization':select({kind:k,id:q.facilities[0]?.id||'',name:''});break;default:select({kind:k,id:q.facilities[0]?.id||''});}}
 return <div className="space-y-4">
  <BentoBox title="Recursos" icon={<Coins size={16}/>} accentColor={accent}>
   <div className="flex justify-between gap-2 text-xs text-slate-400"><span>Atributos {usedAttributes(q)}/{attributeBudget(q)}</span><span>Máx. {maxAttribute(q)}</span></div>
   <div className="flex items-center gap-2 mt-2"><div className="flex-1"><Metric label="EXP" value={formatExpValue(q.xp)} color="text-violet-300"/></div>{expAction}</div>
   <div className="mt-3"><CurrencyPanel id="hq-growth-treasury" title="Cofre" normalizedCurrency={splitCopper(headquartersCopper(q))} readonly/></div>
  </BentoBox>
  <BentoBox title="Melhorias" icon={<ArrowUp size={16}/>} accentColor={accent}>
   <div className="space-y-3">
   <label><span className={label}>Melhoria</span><select className={input} value={type} onChange={e=>choose(e.target.value as Upgrade['kind'])}>{[['core','Core'],['attribute','Atributo'],['build','Nova instalação'],['facility','Nível da instalação'],['station','Estação adicional'],['specialization','Especialização'],['space','Expandir espaço']].map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>
   {type==='attribute'&&<select className={input} aria-label="Atributo" value={upgrade.key} onChange={e=>select({kind:type,key:e.target.value as HQAttribute})}>{HQ_ATTRIBUTES.map(k=><option key={k} value={k}>{k} {q.attributes[k]}</option>)}</select>}
   {type==='build'&&<>
    <label className="block"><span className={label}>Local da obra</span><select className={input} aria-label="Local da obra" value={upgrade.damagedStructureId??(upgrade.reclaim?'__reserve':'__free')} onChange={e=>{const value=e.target.value;select({...upgrade,damagedStructureId:value.startsWith('__')?undefined:value,reclaim:value!=='__free'});setCatalogSearch('')}}>
      <option value="__free">Área livre ({freeArea(q)} UE)</option>
      {(q.damagedStructures??[]).filter(d=>remainingDamageArea(d)>0).map(d=><option key={d.id} value={d.id}>{d.name} · {Math.min(q.reservedArea,remainingDamageArea(d))} UE</option>)}
      {unassignedReservedArea(q)>0&&<option value="__reserve">Reserva sem identificação · {unassignedReservedArea(q)} UE</option>}
    </select></label>
    <label className="block"><span className={label}>Buscar no catálogo de instalações</span><input aria-label="Buscar instalação" className={input} placeholder="Nome ou perícia" value={catalogSearch} onChange={e=>setCatalogSearch(e.target.value)}/></label>
    <div role="group" aria-label="Catálogo de instalações" className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
     {HQ_CATALOG.filter(c=>!catalogSearch.trim()||[c.name,c.primary,c.secondary].join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase().includes(catalogSearch.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase())).map(c=>{
      const area=PROFILE_RULES[c.profile].areas[1],selected=c.id===upgrade.type;
      const damaged=(q.damagedStructures??[]).find(d=>d.id===upgrade.damagedStructureId);
      const maxArea=upgrade.damagedStructureId?(damaged?Math.min(q.reservedArea,remainingDamageArea(damaged)):0):upgrade.reclaim?unassignedReservedArea(q):freeArea(q);
      const fits=area<=maxArea&&q.facilities.length<CORE_LIMITS[q.core]&&integrityPenalty(q)!==null;
      return <button type="button" key={c.id} aria-pressed={selected} onClick={()=>select({...upgrade,type:c.id})} className={'rounded-xl border p-2 min-w-0 text-left cursor-pointer '+(selected?'border-amber-400/50 bg-amber-500/10':'border-white/10 bg-white/[.025]')+(fits?'':' opacity-65')}><span className="block text-xs font-semibold break-words">{c.name}</span><span className="block text-[10px] text-white/65 break-words">{c.primary} · {c.secondary}</span><span className="block mt-1 text-[10px] text-amber-200">{area} UE · 2 EXP · {PROFILE_RULES[c.profile].cost*10+area*10} ouro</span>{!fits&&<span className="block text-[10px] text-amber-300/70">Requer ajuste</span>}</button>
     })}
    </div>
   </>}
   {(type==='facility'||type==='station'||type==='specialization')&&<select className={input} aria-label="Instalação" value={upgrade.id} onChange={e=>select({...upgrade,id:e.target.value})}><option value="">Selecione a instalação</option>{q.facilities.map(f=><option key={f.id} value={f.id}>{f.name} · Nv. {f.quality} · {f.area} UE</option>)}</select>}
   {type==='specialization'&&<><input className={input} aria-label="Tema da especialização" list="hq-specialization-suggestions" placeholder="Tema da especialização" value={upgrade.name} onChange={e=>select({...upgrade,name:e.target.value})}/><datalist id="hq-specialization-suggestions">{(HQ_SPECIALIZATION_SUGGESTIONS[facilityType(q.facilities.find(f=>f.id===upgrade.id)??{type:""} as HQFacility)?.name]??[]).map(s=><option key={s} value={s}/>)}</datalist></>}
   {type==='space'&&<label><span className={label}>UE a construir</span><input className={input} type="number" min={1} max={100} value={upgrade.amount} onChange={e=>select({...upgrade,amount:Number(e.target.value)})}/></label>}
   {p.ok===true?<div className="rounded-xl border border-amber-400/20 bg-amber-500/5 p-3"><p className="font-medium text-amber-100">{p.description}</p><div className="grid grid-cols-2 gap-2 mt-2"><div><p className="text-[10px] text-slate-400">EXP</p><strong className="font-mono text-xl text-violet-200">{p.xp}</strong></div><div><p className="text-[10px] text-slate-400">OURO BASE</p><strong className="font-mono text-xl text-amber-200">{p.gold}</strong></div></div>{(type==='facility'||type==='station'||type==='specialization')&&(()=>{const sel=q.facilities.find(f=>f.id===upgrade.id),nextSel=p.next.facilities.find(f=>f.id===upgrade.id);return sel?<p className="text-xs text-slate-300 mt-2">Instalação: {facilityType(sel).profile} · {nextSel&&nextSel.area!==sel.area?`${sel.area} → ${nextSel.area}`:sel.area} UE</p>:null})()}<p className="text-xs text-slate-400 mt-1">Espaço livre após: {freeArea(p.next)} UE · {p.next.facilities.length}/{CORE_LIMITS[p.next.core]} instalações</p>{type==='build'&&<p className="text-xs text-slate-400 mt-1">Reserva: {q.reservedArea} → {p.next.reservedArea} UE{upgrade.damagedStructureId?' · '+(q.damagedStructures??[]).find(d=>d.id===upgrade.damagedStructureId)?.name:''}</p>}{!enough&&<p className="text-xs text-amber-300 mt-1">Recursos não definidos ou insuficientes.</p>}</div>:<p className="text-xs text-amber-300 border border-amber-400/20 rounded-xl p-3">{p.error}</p>}
   {editing?<><textarea rows={2} className={input} placeholder="Motivo / obra realizada" aria-label="Justificativa da melhoria" value={reason} onChange={e=>setReason(e.target.value)}/><button type="button" className={primary+' w-full'} disabled={!p.ok||!enough||!reason.trim()} onClick={()=>{try{change(applyUpgrade(q,upgrade,reason));setReason('');setUpgradeError('')}catch(e){setUpgradeError(errorText(e))}}}>Aplicar melhoria</button></>:canEdit?<button type="button" className={btn+' w-full'} onClick={startEdit}>Evoluir</button>:null}
   </div>
   {upgradeError&&<p role="alert" className="text-xs text-rose-300">{upgradeError}</p>}
  </BentoBox>
  <BentoBox title="Histórico" icon={<ScrollText size={16}/>} accentColor={accent}>
   {q.log.length?q.log.map(l=><div key={l.id} className="border-b border-white/5 py-2 text-sm"><p>{l.description}</p><p className="text-[11px] text-slate-400">{new Date(l.at).toLocaleString('pt-BR')} · {formatExpValue(l.xp)} EXP · {l.gold} ouro</p></div>):<p className="text-xs text-slate-400">Sem alterações.</p>}
  </BentoBox>
 </div>
}

