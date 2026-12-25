import React,{useCallback,useEffect,useRef,useState} from 'react';
import {ArrowLeft,ChevronDown,ChevronRight,Plus,Save,Settings2} from 'lucide-react';
import {Modal} from './ui/Modal';
import {Button} from './ui/Button';
import {ConfirmModal} from './ui/ConfirmModal';
import {FeedbackState} from './ui/FeedbackState';
import {CalendarAppView,CALENDAR_ICONS} from './calendars/CalendarAppView';
import {realtimeSync} from '../services/realtimeSync';
import {readCampaignClock,saveCampaignClock} from '../services/campaignClockApi';
import type {Campaign} from '../types';
import type {AuthSession} from '../services/storageApi';
import {cleanCharacterHandle} from '../utils/campaignWorkspace';
import {calendarAppForId,calendarAppProfile,calendarsForApp,type CalendarAppId} from '../utils/calendarApps';
import {ACCORD_SETTLEMENT_DAYS,accordDate,advanceCalendarDays,goToCalendarDate,calendarDate,calendarPeriods,calendarSystem,daysInMonth,formatGameDate,MAX_YEAR,periodName,setCalendarDate,validGameDate,type CalendarReminder,type CampaignClock} from '../utils/campaignClock';
import type {CalendarTargetCharacter} from './calendars/CalendarRemindersPanel';
const input='w-full min-w-0 min-h-11 rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-white/40';
const small='rounded-xl min-h-11 border border-white/10 bg-white/5 px-2 py-2 text-xs hover:bg-white/10 disabled:opacity-40';
type Props={
 entry:CalendarAppId;
 isOpen:boolean;
 onClose:()=>void;
 campaigns:Campaign[];
 preferredCampaignId?:string;
 actor:AuthSession;
 gm:boolean;
 personalReminders?:CalendarReminder[];
 onAddPersonalReminder?:(reminder:Omit<CalendarReminder,'id'|'createdBy'>)=>void;
 onRemovePersonalReminder?:(id:string)=>void;
 campaignCharacters?:CalendarTargetCharacter[];
 onDispatchToCharacters?:(reminder:Omit<CalendarReminder,'id'|'createdBy'>,usernames:string[])=>Promise<void>;
};
export function CampaignCalendarModal({entry,isOpen,onClose,campaigns,preferredCampaignId,actor,gm,personalReminders,onAddPersonalReminder,onRemovePersonalReminder,campaignCharacters,onDispatchToCharacters}:Props){
 const [selected,setSelected]=useState(preferredCampaignId??campaigns[0]?.id??''),[dirty,setDirty]=useState(false);
 const [pending,setPending]=useState<(()=>void)|null>(null);
 const profile=calendarAppProfile(entry),Icon=CALENDAR_ICONS[entry];
 const requestDiscard=useCallback((action:()=>void)=>{if(dirty)setPending(()=>action);else action()},[dirty]);
 const close=()=>requestDiscard(()=>{setDirty(false);onClose()});
 const campaign=campaigns.find(c=>c.id===selected)??campaigns[0];
 const campaignTargets=campaign?.characterUsernames?.length&&campaignCharacters?.length
  ? campaignCharacters.filter(ch=>campaign.characterUsernames.map(cleanCharacterHandle).includes(cleanCharacterHandle(ch.username)))
  : campaignCharacters;
 useEffect(()=>{if(isOpen){setSelected(preferredCampaignId??campaigns[0]?.id??'');setPending(null)}else{setDirty(false);setPending(null)}},[isOpen,preferredCampaignId]);
 return <>
  <Modal isOpen={isOpen} onClose={close} onDockBack={restore=>requestDiscard(()=>{setDirty(false);onClose();restore()})} theme={profile.theme} title={profile.title} icon={<Icon size={20}/>} maxWidth="lg">
   {campaigns.length>1&&<select className={input+' mb-3'} aria-label="Campanha do calendário" value={campaign?.id??''} onChange={e=>{const next=e.target.value;requestDiscard(()=>{setDirty(false);setSelected(next)})}}>{campaigns.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>}
   {isOpen&&campaign?<ClockContent key={actor.username+':'+campaign.id+':'+gm+':'+entry} entry={entry} campaignId={campaign.id} actor={actor} gm={gm} onDirty={setDirty} requestDiscard={requestDiscard} personalReminders={personalReminders} onAddPersonalReminder={onAddPersonalReminder} onRemovePersonalReminder={onRemovePersonalReminder} campaignCharacters={campaignTargets} onDispatchToCharacters={onDispatchToCharacters}/>:isOpen?<FeedbackState kind="empty" title="Sem campanha"/>:null}
  </Modal>
  <ConfirmModal isOpen={isOpen&&!!pending} onClose={()=>setPending(null)} onConfirm={()=>pending?.()} title="Descartar alterações?" message="Existem alterações no tempo que ainda não foram publicadas. Descartá-las?" confirmLabel="Descartar" tone="warning"/>
 </>
}
function ClockContent({entry,campaignId,actor,gm,onDirty,requestDiscard,personalReminders,onAddPersonalReminder,onRemovePersonalReminder,campaignCharacters,onDispatchToCharacters}:{entry:CalendarAppId;campaignId:string;actor:AuthSession;gm:boolean;onDirty:(v:boolean)=>void;requestDiscard:(action:()=>void)=>void;personalReminders?:CalendarReminder[];onAddPersonalReminder?:(reminder:Omit<CalendarReminder,'id'|'createdBy'>)=>void;onRemovePersonalReminder?:(id:string)=>void;campaignCharacters?:CalendarTargetCharacter[];onDispatchToCharacters?:(reminder:Omit<CalendarReminder,'id'|'createdBy'>,usernames:string[])=>Promise<void>}){
 const [snapshot,setSnapshot]=useState<{clock:CampaignClock;persisted:boolean;needsMigration:boolean}|null>(null),[draft,setDraft]=useState<CampaignClock|null>(null),[selected,setSelected]=useState(''),[error,setError]=useState(''),[stale,setStale]=useState(false),[busy,setBusy]=useState(false),[newName,setNewName]=useState(''),[controls,setControls]=useState(false);
 const profile=calendarAppProfile(entry),archive=entry==='chronologies';
 const mounted=useRef(true),seq=useRef(0),draftRef=useRef<CampaignClock|null>(null),snapRef=useRef<typeof snapshot>(null),busyRef=useRef(false);
 const update=(next:CampaignClock|null)=>{draftRef.current=next;setDraft(next);onDirty(!!next)};
 const refresh=useCallback(async(force=false)=>{
  const n=++seq.current;
  try{const remote=await readCampaignClock(campaignId,actor);if(!mounted.current||n!==seq.current||busyRef.current)return;
   if(draftRef.current&&!force){if(remote.clock.revision!==snapRef.current?.clock.revision)setStale(true);return}
   snapRef.current=remote;setSnapshot(remote);setStale(false);setError('');if(force)update(null);
  }catch(e){if(mounted.current&&n===seq.current)setError(e instanceof Error?e.message:'Calendário indisponível.')}
 },[campaignId,actor.username,actor.role]);
 useEffect(()=>{mounted.current=true;void refresh();const unsub=realtimeSync.onCampaignWorkspaceUpdate(()=>void refresh());const timer=window.setInterval(()=>void refresh(),12000);const focus=()=>void refresh();window.addEventListener('focus',focus);return()=>{mounted.current=false;seq.current++;unsub();window.clearInterval(timer);window.removeEventListener('focus',focus)}},[refresh]);
 const clock=draft??snapshot?.clock;
 const calendars=clock?calendarsForApp(clock,entry,gm):[];
 // No fallback to another calendar when the selected app is hidden or absent.
 const c=archive?calendars.find(x=>x.id===selected):calendars[0];
 const d=clock&&c?calendarDate(clock,c):null;
 const system=calendarSystem(c?.id),accord=system==='accord';
 const [year,setYear]=useState(''),[month,setMonth]=useState(1),[day,setDay]=useState(1),[provisional,setProvisional]=useState(true);
 useEffect(()=>{setYear(d?String(d.year):'');setMonth(d?.month??1);setDay(d?.day??1);setProvisional(c?.provisional??true)},[c?.id,d?.year,d?.month,d?.day,c?.provisional]);
 function modify(fn:(v:CampaignClock)=>CampaignClock){if(!gm||!clock||busy||stale)return;try{update(fn(clock));setError('')}catch(e){setError(e instanceof Error?e.message:'Alteração inválida.')}}
 async function save(){
  if(!gm||!clock||!snapshot||busyRef.current||stale)return;
  busyRef.current=true;setBusy(true);setError('');seq.current++;
  try{const next=await saveCampaignClock(campaignId,actor,gm,clock,snapshot.clock.revision);if(mounted.current){snapRef.current=next;setSnapshot(next);update(null);setStale(false)}}
  catch(e){if(mounted.current){setError(e instanceof Error?e.message:'Não foi possível salvar.');setStale(true)}}
  finally{busyRef.current=false;if(mounted.current)setBusy(false)}
 }
 if(!clock)return <FeedbackState kind={error?'error':'loading'} title={error?'Calendário indisponível':'Carregando calendário'} detail={error||undefined} onRetry={error?()=>void refresh(true):undefined} skeleton/>;
 const dateInput={year:Number(year),month,day};
 const dayLimit=daysInMonth(Number(year),month,system);
 const advanceOptions:[number,string][]=[[-1,'−1 dia'],[1,'+1 dia'],[6,'+6 dias'],[30,'+30 dias']];
 function changePeriod(next:number){setMonth(next);setDay(v=>Math.min(Math.max(1,v),daysInMonth(Number(year),next,system)))}
 function changeYear(next:string){setYear(next);const y=Number(next);if(next.trim()&&Number.isSafeInteger(y)&&y>=0&&y<=MAX_YEAR){const allowed=calendarPeriods(system,y);const newMonth=allowed.includes(month)?month:allowed[allowed.length-1];setMonth(newMonth);setDay(v=>Math.min(Math.max(1,v),daysInMonth(y,newMonth,system)))}}
 const masterDate=accordDate(clock);
 const canSave=gm&&(!!draft||!snapshot?.persisted||!!snapshot?.needsMigration);
  return <div className="space-y-3">
   {archive&&c&&<button type="button" className={small+' flex gap-2 items-center'} onClick={()=>setSelected('')}><ArrowLeft size={16}/> Cronologias</button>}
   {c?<CalendarAppView key={c.id} entry={archive?calendarAppForId(c.id):entry} calendar={c} date={d} clock={clock} gm={gm}
    onApplyCampaignDate={gm?(target=>modify(v=>goToCalendarDate(v,c.id,target))):undefined}
    onAddReminder={gm?(rem=>modify(v=>({...v,reminders:[...(v.reminders??[]),{...rem,id:crypto.randomUUID(),createdBy:actor.username}]}))):undefined}
    onRemoveReminder={gm?(id=>modify(v=>({...v,reminders:(v.reminders??[]).filter(r=>r.id!==id)}))):undefined}
    personalReminders={personalReminders}
    onAddPersonalReminder={onAddPersonalReminder}
    onRemovePersonalReminder={onRemovePersonalReminder}
    campaignCharacters={campaignCharacters}
    onDispatchToCharacters={onDispatchToCharacters}/>:archive?<div className="space-y-2">
    {calendars.map(item=>{const date=calendarDate(clock,item);return <button type="button" key={item.id} className="min-h-14 w-full flex items-center justify-between gap-3 text-left rounded-2xl border border-white/10 bg-white/[.035] hover:bg-white/[.075] p-3" onClick={()=>setSelected(item.id)}>
      <div className="min-w-0"><div className="text-sm font-medium text-slate-100 break-words">{item.name}</div><div className="text-xs text-slate-400">{date?formatGameDate(date,calendarSystem(item.id)):'Sem época definida'}{gm&&!item.visible?' · Somente mestre':''}</div></div><ChevronRight size={16} className="text-slate-400 shrink-0"/>
    </button>})}
    {!calendars.length&&<FeedbackState kind="empty" title="Nenhuma outra cronologia disponível"/>}
    {gm&&<div className="flex gap-2"><input className={input} placeholder="Novo calendário" aria-label="Nome do novo calendário" maxLength={100} value={newName} onChange={e=>setNewName(e.target.value)}/><button className={small+' min-w-11 grid place-items-center'} aria-label="Criar calendário" disabled={!newName.trim()||busy||stale||clock.calendars.length>=24} onClick={()=>{const id=crypto.randomUUID();modify(v=>({...v,calendars:[...v.calendars,{id,name:newName.trim(),visible:true,anchor:null,provisional:true}]}));setSelected(id);setNewName('');setControls(true)}}><Plus size={18}/></button></div>}
   </div>:<FeedbackState kind="empty" title="Calendário não disponível nesta campanha"/>}
   {gm&&<section className="rounded-2xl border border-white/10 bg-white/[.025] overflow-hidden">
    <button type="button" className="w-full min-h-12 px-3 flex items-center gap-2 text-sm font-medium text-slate-200 hover:bg-white/5" aria-expanded={controls} onClick={()=>setControls(v=>!v)}><Settings2 size={16} style={{color:profile.accent}}/> Tempo e data <ChevronDown size={16} className={'ml-auto transition-transform '+(controls?'rotate-180':'')}/></button>
    {controls&&<div className="p-3 border-t border-white/10 space-y-3">
     {masterDate&&<div className="text-sm font-medium text-cyan-200">{formatGameDate(masterDate,'accord')}</div>}
     <div className="grid grid-cols-4 gap-1.5">{advanceOptions.map(([n,label])=><button key={label} type="button" disabled={busy||stale} className={small} onClick={()=>modify(v=>advanceCalendarDays(v,n))}>{label}</button>)}{accord&&<button type="button" className={small+' col-span-4'} disabled={busy||stale} onClick={()=>modify(v=>advanceCalendarDays(v,36))}>+36 dias</button>}</div>
     {c&&<details className="border-t border-white/10 pt-2"><summary className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer py-1">Calibrar referência (avançado)</summary><div className="pt-2 space-y-2"><p className="text-xs text-slate-300">Data de {c.name}</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2"><input className={input} aria-label="Ano" type="number" min={0} max={MAX_YEAR} value={year} placeholder="Ano" onChange={e=>changeYear(e.target.value)}/><select className={input} aria-label={system==='light'?'Arco':system==='tears'?'Lunação':'Mês ou período'} value={month} onChange={e=>changePeriod(Number(e.target.value))}>{calendarPeriods(system,Number(year)).map(m=><option key={m} value={m}>{periodName(m,system)}</option>)}</select>{accord&&month===0?<select className={input+' col-span-2 sm:col-span-1'} aria-label="Dia de Acerto" value={day} onChange={e=>setDay(Number(e.target.value))}>{ACCORD_SETTLEMENT_DAYS.slice(0,dayLimit).map((item,i)=><option value={i+1} key={item.name}>{item.name}</option>)}</select>:<input className={input+' col-span-2 sm:col-span-1'} aria-label="Dia" type="number" min={1} max={dayLimit} value={day} onChange={e=>setDay(Number(e.target.value))}/>}</div>
      {c.anchor&&<button className={small+' w-full font-semibold'} disabled={!year.trim()||!validGameDate(dateInput,system)||busy||stale} onClick={()=>modify(v=>goToCalendarDate(v,c.id,dateInput))}>Ir para esta data · todos os calendários</button>}
      <label className="flex gap-2 items-center min-h-10 text-xs text-slate-300"><input type="checkbox" checked={provisional} onChange={e=>setProvisional(e.target.checked)}/> Âncora provisória</label>
      <button className={small+' w-full'} disabled={!year.trim()||!validGameDate(dateInput,system)||(accord&&dateInput.year===0&&!provisional)||busy||stale} onClick={()=>modify(v=>setCalendarDate(v,c.id,dateInput,provisional))}>{c.anchor?'Ajustar referência deste calendário':'Sincronizar calendário'}</button>
      <label className="flex gap-2 items-center min-h-10 text-xs text-slate-300"><input type="checkbox" checked={c.visible} disabled={busy||stale} onChange={e=>modify(v=>({...v,calendars:v.calendars.map(x=>x.id===c.id?{...x,visible:e.target.checked}:x)}))}/> Visível aos jogadores</label>
     </div></details>}
     {clock.calendars.some(item=>item.anchor&&item.id!=='tormenta')&&<section className="border-t border-white/10 pt-3 space-y-1.5"><h3 className="text-xs font-medium text-slate-300">Correspondências</h3>{clock.calendars.filter(item=>item.anchor&&item.id!=='tormenta').map(item=>{const date=calendarDate(clock,item);return <div key={item.id} className="flex flex-wrap justify-between gap-1 text-xs"><span className="text-slate-400">{item.name}</span><span>{date?(item.provisional?'≈ ':'')+formatGameDate(date,calendarSystem(item.id)):'—'}</span></div>})}</section>}
    </div>}
   </section>}
   {gm&&canSave&&<div className="space-y-2">
    {draft&&<p className="text-xs text-amber-300">Alterações ainda não publicadas.</p>}
    <Button theme={profile.theme} className="w-full min-h-11" icon={<Save size={15}/>} isLoading={busy} disabled={busy||stale} onClick={()=>void save()}>{busy?'Salvando…':'Publicar tempo'}</Button>
   </div>}
   {(error||stale)&&<p role="alert" className="text-xs text-rose-300">{error||'O tempo mudou em outro dispositivo. Descarte o rascunho para acompanhar a versão atual.'}</p>}
   {stale&&draft&&<Button theme={profile.theme} className="w-full" disabled={busy} onClick={()=>requestDiscard(()=>void refresh(true))}>Descartar rascunho</Button>}
  </div>
}
