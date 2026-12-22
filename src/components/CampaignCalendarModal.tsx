import React,{useCallback,useEffect,useRef,useState} from 'react';
import {CalendarDays,Clock3,ChevronLeft,ChevronRight,Plus,Save,RefreshCw} from 'lucide-react';
import {Modal} from './ui/Modal';
import {BentoBox} from './BentoBox';
import {Button} from './ui/Button';
import {FeedbackState} from './ui/FeedbackState';
import {realtimeSync} from '../services/realtimeSync';
import {readCampaignClock,saveCampaignClock} from '../services/campaignClockApi';
import type {Campaign} from '../types';
import type {AuthSession} from '../services/storageApi';
import {ACCORD_SETTLEMENT_DAYS,ACCORD_WEEKDAYS,advanceClock,calendarDate,calendarPeriods,calendarSystem,daysInMonth,formatGameDate,formatGameTime,MAX_YEAR,periodName,setCalendarDate,shiftCalendarPeriod,validGameDate,weekdayIndex,type CampaignClock} from '../utils/campaignClock';
const input='w-full min-w-0 rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-400/60';
const small='rounded-xl min-h-10 border border-white/10 bg-white/5 px-2 py-2 text-xs hover:bg-white/10 disabled:opacity-40';
type Props={isOpen:boolean;onClose:()=>void;campaigns:Campaign[];preferredCampaignId?:string;actor:AuthSession;gm:boolean};
export function CampaignCalendarModal({isOpen,onClose,campaigns,preferredCampaignId,actor,gm}:Props){
 const [selected,setSelected]=useState(preferredCampaignId??campaigns[0]?.id??''),[dirty,setDirty]=useState(false);
 const close=()=>{if(!dirty||window.confirm('Descartar alterações de tempo não publicadas?')){setDirty(false);onClose()}};
 const campaign=campaigns.find(c=>c.id===selected)??campaigns[0];
 useEffect(()=>{if(isOpen)setSelected(preferredCampaignId??campaigns[0]?.id??'')},[isOpen,preferredCampaignId]);
 return <Modal isOpen={isOpen} onClose={close} theme="cyan" title={gm?'Tempo da campanha':'Calendário'} icon={gm?<Clock3 size={20}/>:<CalendarDays size={20}/>} maxWidth="lg">
  {campaigns.length>1&&<select className={input+' mb-3'} aria-label="Campanha do calendário" value={campaign?.id??''} onChange={e=>{if(!dirty||window.confirm('Descartar alterações de tempo?')){setDirty(false);setSelected(e.target.value)}}}>{campaigns.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>}
  {isOpen&&campaign?<ClockContent key={actor.username+':'+campaign.id+':'+gm} campaignId={campaign.id} actor={actor} gm={gm} onDirty={setDirty}/>:isOpen?<FeedbackState kind="empty" title="Sem campanha"/>:null}
 </Modal>
}
function ClockContent({campaignId,actor,gm,onDirty}:{campaignId:string;actor:AuthSession;gm:boolean;onDirty:(v:boolean)=>void}){
 const [snapshot,setSnapshot]=useState<{clock:CampaignClock;persisted:boolean;needsMigration:boolean}|null>(null),[draft,setDraft]=useState<CampaignClock|null>(null),[selected,setSelected]=useState('tormenta'),[error,setError]=useState(''),[stale,setStale]=useState(false),[busy,setBusy]=useState(false),[browse,setBrowse]=useState<{year:number;month:number}|null>(null),[newName,setNewName]=useState('');
 const mounted=useRef(true),seq=useRef(0),draftRef=useRef<CampaignClock|null>(null),snapRef=useRef<typeof snapshot>(null),busyRef=useRef(false);
 const update=(next:CampaignClock|null)=>{draftRef.current=next;setDraft(next);onDirty(!!next)};
 const refresh=useCallback(async(force=false)=>{
  const n=++seq.current;
  try{const remote=await readCampaignClock(campaignId,actor);if(!mounted.current||n!==seq.current||busyRef.current)return;
   if(draftRef.current&&!force){if(remote.clock.revision!==snapRef.current?.clock.revision)setStale(true);return}
   snapRef.current=remote;setSnapshot(remote);setStale(false);setError('');if(force)update(null);
  }catch(e){if(mounted.current&&n===seq.current)setError(e instanceof Error?e.message:'Calendário indisponível.')}
 },[campaignId,actor.username,actor.role]);
 useEffect(()=>{mounted.current=true;void refresh();const unsub=realtimeSync.onCampaignWorkspaceUpdate(()=>void refresh());const timer=window.setInterval(()=>void refresh(),12000);return()=>{mounted.current=false;seq.current++;unsub();window.clearInterval(timer)}},[refresh]);
 const clock=draft??snapshot?.clock;
 const calendars=clock?.calendars.filter(c=>gm||c.visible)??[];
 const c=calendars.find(c=>c.id===selected)??calendars[0];
 const d=clock&&c?calendarDate(clock,c):null;
 const system=calendarSystem(c?.id),accord=system==='accord';
 const [year,setYear]=useState(''),[month,setMonth]=useState(1),[day,setDay]=useState(1),[provisional,setProvisional]=useState(true),[time,setTime]=useState('08:00');
 useEffect(()=>{setYear(d?String(d.year):'');setMonth(d?.month??1);setDay(d?.day??1);setProvisional(c?.provisional??true);setBrowse(null)},[c?.id,d?.year,d?.month,d?.day,c?.provisional]);
 useEffect(()=>{if(clock)setTime(formatGameTime(clock.minute))},[clock?.minute]);
 function modify(fn:(v:CampaignClock)=>CampaignClock){if(!gm||!clock||busy||stale)return;try{update(fn(clock));setError('')}catch(e){setError(e instanceof Error?e.message:'Alteração inválida.')}}
 async function save(){
  if(!gm||!clock||!snapshot||busyRef.current||stale)return;
  busyRef.current=true;setBusy(true);setError('');seq.current++;
  try{const next=await saveCampaignClock(campaignId,actor,gm,clock,snapshot.clock.revision);if(mounted.current){snapRef.current=next;setSnapshot(next);update(null);setStale(false)}}
  catch(e){if(mounted.current){setError(e instanceof Error?e.message:'Não foi possível salvar.');setStale(true)}}
  finally{busyRef.current=false;if(mounted.current)setBusy(false)}
 }
 if(!clock)return <FeedbackState kind={error?'error':'loading'} title={error?'Calendário indisponível':'Carregando calendário'} detail={error||undefined} onRetry={error?()=>void refresh(true):undefined} skeleton/>;
 const display=browse??(d?{year:d.year,month:d.month}:null);
 function browseMonth(delta:-1|1){if(!display)return;const next=shiftCalendarPeriod(display,delta,system);if(next)setBrowse(next)}
 const first=display?weekdayIndex({...display,day:1},system)??0:0;
 const dateInput={year:Number(year),month,day};
 const dayLimit=daysInMonth(Number(year),month,system);
 const complement=accord&&display?.month===0;
 const advanceOptions:[number,string][]=[[-60,'−1h'],[60,'+1h'],[240,'+4h'],[1440,'+1d'],[accord?8640:10080,accord?'+6d':'+7d'],[-1440,'−1d']];
 function changePeriod(next:number){setMonth(next);setDay(v=>Math.min(Math.max(1,v),daysInMonth(Number(year),next,system)))}
 function changeYear(next:string){setYear(next);if(next.trim()&&Number.isSafeInteger(Number(next)))setDay(v=>Math.min(Math.max(1,v),daysInMonth(Number(next),month,system)))}
  return <div className="space-y-3">
  <div className="flex gap-2 items-center"><select className={input+' flex-1'} aria-label="Calendário" value={c?.id??''} onChange={e=>setSelected(e.target.value)}>{calendars.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select><button className={small} aria-label="Atualizar calendário" onClick={()=>{if(!draft||window.confirm('Descartar alterações do tempo?'))void refresh(true)}}><RefreshCw size={15}/></button></div>
  <BentoBox title={c?.name??'Tempo'} icon={<CalendarDays size={16}/>} titleClassName="text-cyan-300" padding="compact">
   <div className="text-center p-2"><div className="text-4xl font-light font-mono text-cyan-100 tabular-nums">{formatGameTime(clock.minute)}</div><div className="text-lg mt-2">{d?formatGameDate(d,system):'Datação não sincronizada'}</div>{d&&c?.provisional&&<span className="text-[10px] text-amber-300">Data de referência provisória</span>}</div>
   {d&&accord&&<div className="text-center text-xs text-white/50">{d.month===0?'Entreanos · fora das semanas':ACCORD_WEEKDAYS[(d.day-1)%6]+' · Semana '+Math.ceil(d.day/6)+' de 6'}</div>}
   {display&&<div className="mt-3">
    <div className="flex items-center gap-2 mb-3"><button className={small} aria-label="Período anterior" disabled={!shiftCalendarPeriod(display,-1,system)} onClick={()=>browseMonth(-1)}><ChevronLeft size={16}/></button><button className="flex-1 text-center text-sm text-white/80" onClick={()=>setBrowse(null)} title="Voltar à data atual">{periodName(display.month,system)} · {display.year.toLocaleString('pt-BR',{useGrouping:false})}</button><button className={small} aria-label="Próximo período" disabled={!shiftCalendarPeriod(display,1,system)} onClick={()=>browseMonth(1)}><ChevronRight size={16}/></button></div>
    {complement?<div className="space-y-1.5" aria-label="Dias de Acerto">
      <div className="flex items-center justify-between text-[11px] text-white/50"><span>Entreanos · fora dos meses e semanas</span><span>{daysInMonth(display.year,0,system)} dias</span></div>
      {ACCORD_SETTLEMENT_DAYS.slice(0,daysInMonth(display.year,0,system)).map((item,i)=>{const today=d?.year===display.year&&d.month===0&&d.day===i+1;return <div key={item.name} aria-current={today?'date':undefined} className={'flex gap-3 items-center rounded-xl px-3 py-2 border '+(today?'border-cyan-400/50 bg-cyan-500/15':'border-white/5 bg-white/[.025]')}><span className="text-xs tabular-nums text-white/40">{i+1}</span><div className="min-w-0"><div className="text-sm text-white/90">{item.name}</div><div className="text-[11px] text-white/45">{item.description}</div></div></div>})}
    </div>:<div className={'grid gap-1 text-center '+(accord?'grid-cols-6':'grid-cols-7')}>
      {(accord?ACCORD_WEEKDAYS:['S','T','Q','Q','S','S','D']).map((w,i)=><span key={i} className="text-[10px] text-white/50">{w}</span>)}
      {Array.from({length:first},(_,i)=><span key={'empty'+i}/>)}
      {Array.from({length:daysInMonth(display.year,display.month,system)},(_,i)=>{const today=d?.year===display.year&&d.month===display.month&&d.day===i+1;return <div key={i} className={'aspect-square grid place-items-center rounded-lg text-xs tabular-nums '+(today?'bg-cyan-500/25 border border-cyan-400/50 text-cyan-100 font-semibold':'bg-white/[.025] text-white/70')} aria-current={today?'date':undefined}>{i+1}</div>})}
    </div>}
    {accord&&!complement&&<button type="button" className={small+' mt-2 w-full'} onClick={()=>setBrowse({year:display.year,month:0})}>Ver Dias de Acerto</button>}
   </div>}
   {accord&&snapshot?.needsMigration&&<p className="mt-2 text-xs text-amber-300">Data antiga convertida provisoriamente. {gm?'Revise a âncora e publique para confirmar o novo formato.':'Aguardando confirmação do mestre.'}</p>}
  </BentoBox>
  {calendars.length>1&&<div className="space-y-1">{calendars.filter(x=>x.id!==c?.id).map(x=>{const date=calendarDate(clock,x);return <button key={x.id} type="button" className="w-full px-3 py-2 rounded-xl border border-white/5 bg-white/[.025] flex justify-between gap-2 items-center text-left" onClick={()=>setSelected(x.id)}><span className="text-xs text-white/70">{x.name}</span><span className="text-xs text-right text-white/45">{date?formatGameDate(date,calendarSystem(x.id))+(x.provisional?' · provisória':''):'Sem época definida'}</span></button>})}</div>}
  {gm&&<BentoBox title="Controle do tempo" icon={<Clock3 size={16}/>} titleClassName="text-cyan-300" padding="compact">
   <div className="grid grid-cols-4 gap-1.5">{advanceOptions.map(([n,label])=><button key={label} type="button" disabled={busy||stale} className={small} onClick={()=>modify(v=>advanceClock(v,n))}>{label}</button>)}<button type="button" className={small+' col-span-2'} disabled={busy||stale} onClick={()=>modify(v=>advanceClock(v,((1440-v.minute)+480)%1440||1440))}>Próxima manhã</button>{accord&&<button type="button" className={small+' col-span-4'} disabled={busy||stale} onClick={()=>modify(v=>advanceClock(v,36*1440))}>+36 dias</button>}</div>
   <div className="flex gap-2 mt-3"><input className={input} aria-label="Hora da campanha" type="time" value={time} onChange={e=>setTime(e.target.value)}/><button className={small+' shrink-0'} disabled={!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||busy||stale} onClick={()=>modify(v=>({...v,minute:Number(time.slice(0,2))*60+Number(time.slice(3,5))}))}>Definir hora</button></div>
   {c&&<div className="mt-4 border-t border-white/10 pt-3 space-y-2"><p className="text-xs text-white/60">Data de {c.name}</p><div className="grid grid-cols-3 gap-2"><input className={input} aria-label="Ano" type="number" min={0} max={MAX_YEAR} value={year} placeholder="Ano" onChange={e=>changeYear(e.target.value)}/><select className={input} aria-label="Mês ou período" value={month} onChange={e=>changePeriod(Number(e.target.value))}>{calendarPeriods(system).map(m=><option key={m} value={m}>{periodName(m,system)}</option>)}</select>{accord&&month===0?<select className={input} aria-label="Dia de Acerto" value={day} onChange={e=>setDay(Number(e.target.value))}>{ACCORD_SETTLEMENT_DAYS.slice(0,dayLimit).map((item,i)=><option value={i+1} key={item.name}>{item.name}</option>)}</select>:<input className={input} aria-label="Dia" type="number" min={1} max={dayLimit} value={day} onChange={e=>setDay(Number(e.target.value))}/>}</div>
    <label className="flex gap-2 items-center text-xs text-white/65"><input type="checkbox" checked={provisional} onChange={e=>setProvisional(e.target.checked)}/> Âncora provisória</label>
    <button className={small+' w-full'} disabled={!year.trim()||!validGameDate(dateInput,system)||(accord&&dateInput.year===0&&!provisional)||busy||stale} onClick={()=>modify(v=>setCalendarDate(v,c.id,dateInput,provisional))}>Sincronizar data neste calendário</button>
    <label className="flex gap-2 items-center text-xs text-white/65"><input type="checkbox" checked={c.visible} disabled={busy||stale} onChange={e=>modify(v=>({...v,calendars:v.calendars.map(x=>x.id===c.id?{...x,visible:e.target.checked}:x)}))}/> Visível aos jogadores</label>
   </div>}
   <div className="flex gap-2 mt-3"><input className={input} placeholder="Novo calendário" aria-label="Nome do novo calendário" maxLength={100} value={newName} onChange={e=>setNewName(e.target.value)}/><button className={small} aria-label="Criar calendário" disabled={!newName.trim()||busy||stale||clock.calendars.length>=24} onClick={()=>{const id=crypto.randomUUID();modify(v=>({...v,calendars:[...v.calendars,{id,name:newName.trim(),visible:true,anchor:null,provisional:true}]}));setSelected(id);setNewName('')}}><Plus size={16}/></button></div>
   {c?.legacyAnchor&&<p className="text-[11px] text-white/45">Âncora original preservada: {formatGameDate(c.legacyAnchor.date)} (formato anterior).</p>}
   {draft&&<p className="text-xs text-amber-300 mt-2">Alterações ainda não publicadas.</p>}
   <Button theme="cyan" className="w-full mt-3" icon={<Save size={15}/>} disabled={busy||stale||(!draft&&snapshot?.persisted&&!snapshot.needsMigration)} onClick={()=>void save()}>{busy?'Salvando…':'Publicar tempo'}</Button>
  </BentoBox>}
  {(error||stale)&&<p role="alert" className="text-xs text-rose-300">{error||'O tempo mudou em outro dispositivo. Recarregue antes de continuar.'}</p>}
 </div>
}
