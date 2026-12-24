import React,{useEffect,useState} from 'react';
import {CalendarDays,ChevronLeft,ChevronRight,Landmark,LibraryBig,MoonStar,Sun,Orbit,Hourglass,Stars} from 'lucide-react';
import {CelestialCalendarApp} from './CelestialCalendarApp';
import {EhimErimApp} from './EhimErimApp';
import {CalendarCorrespondences} from './CalendarCorrespondences';
import {CalendarRemindersPanel,REMINDER_COLORS} from './CalendarRemindersPanel';
import {calendarAppProfile,type CalendarAppId} from '../../utils/calendarApps';
import {ACCORD_SETTLEMENT_DAYS,ACCORD_WEEKDAYS,CORPUS_ORIGINAL_MONTHS,CORPUS_REFERENCE,MAX_YEAR,calendarPeriods,calendarSystem,daysInMonth,formatGameDate,periodName,remindersInPeriod,shiftCalendarPeriod,shiftGameDate,validGameDate,weekdayIndex,type CalendarDefinition,type CalendarReminder,type GameDate,type CampaignClock} from '../../utils/campaignClock';

export const CALENDAR_ICONS={tormenta:CalendarDays,civil:Landmark,luz:Sun,'ehim-erim':Stars,lagrima:MoonStar,universal:Orbit,'terceiro-templo':Hourglass,chronologies:LibraryBig};
const control='min-h-11 min-w-11 rounded-xl border border-white/10 bg-white/[.04] hover:bg-white/10 disabled:opacity-30 grid place-items-center cursor-pointer';
const panel='rounded-2xl border border-white/10 bg-black/20 p-3 sm:p-4';
type Props={
 entry:CalendarAppId;
 calendar:CalendarDefinition;
 date:GameDate|null;
 minute?:number;
 clock?:CampaignClock;
 gm?:boolean;
 onAddReminder?:(reminder:Omit<CalendarReminder,'id'|'createdBy'>)=>void;
 onRemoveReminder?:(id:string)=>void;
 onApplyCampaignDate?:(date:GameDate)=>void;
};
export function CalendarAppView(props:Props){
 if(props.entry==='ehim-erim')return <EhimErimApp date={props.date} provisional={props.calendar.provisional}/>;
 if(props.entry==='luz'||props.entry==='lagrima')return <CelestialCalendarApp system={props.entry==='luz'?'light':'tears'} calendar={props.calendar} date={props.date} clock={props.clock} gm={props.gm} onAddReminder={props.onAddReminder} onRemoveReminder={props.onRemoveReminder} onApplyCampaignDate={props.onApplyCampaignDate}/>;
 return <ConventionalCalendarApp {...props}/>;
}
function ConventionalCalendarApp({entry,calendar,date,clock,gm,onAddReminder,onRemoveReminder,onApplyCampaignDate}:Props){
 const profile=calendarAppProfile(entry);
 const system=calendarSystem(calendar.id),accord=system==='accord',corpus=system==='corpus',archive=profile.layout==='archive',cosmic=profile.layout==='cosmic',eras=profile.layout==='eras';
 const [browse,setBrowse]=useState<GameDate|null>(null);
 const [yearDraft,setYearDraft]=useState('');
 const [dayDraft,setDayDraft]=useState('1');
 const [monthDraft,setMonthDraft]=useState(1);
 useEffect(()=>setBrowse(null),[calendar.id,date?.year,date?.month,date?.day]);
 // If there is no published anchor, this date is only a browsable example.
 const display=browse??date??(corpus?CORPUS_REFERENCE:{year:accord?537:1,month:1,day:1});
 useEffect(()=>{setYearDraft(String(display.year));setDayDraft(String(display.day));setMonthDraft(display.month)},[display.year,display.month,display.day]);
 const sample=!date;
 const Icon=CALENDAR_ICONS[entry];
 const yearLabel=display.year.toLocaleString('pt-BR',{useGrouping:false});
 const dailyLabel=date?formatGameDate(date,system):'Época não sincronizada';
 const accent=profile.accent;
 const selected=(day:number)=>date?.year===display.year&&date.month===display.month&&date.day===day;
 const choosePeriod=(month:number)=>setBrowse({year:display.year,month,day:1});
 const chooseYear=(year:number)=>{if(!Number.isSafeInteger(year)||year<0||year>MAX_YEAR)return;const month=calendarPeriods(system,year).includes(display.month)?display.month:1;setBrowse({year,month,day:Math.min(display.day,daysInMonth(year,month,system))})};
 const stepDay=(delta:number)=>{const next=shiftGameDate(display,delta,system);if(next)setBrowse(next)};
 const go=(delta:-1|1)=>{const next=shiftCalendarPeriod(display,delta,system);if(next)setBrowse({...next,day:1})};
 const count=daysInMonth(display.year,display.month,system);
 const first=weekdayIndex({...display,day:1},system)??0;
 const periodReminders=remindersInPeriod(clock,calendar.id,display.year,display.month);
 const currentDate=<div className="text-sm text-slate-100 font-medium break-words">{browse?formatGameDate(display,system):dailyLabel}{corpus&&(date||browse)&&<div className="text-xs text-emerald-200/90 mt-1">{display.day} {CORPUS_ORIGINAL_MONTHS[display.month-1]}, {yearLabel} E.A.</div>}</div>;
 const monthNav=<div className="flex items-center gap-2">
   <button type="button" className={control} aria-label="Período anterior" disabled={!shiftCalendarPeriod(display,-1,system)} onClick={()=>go(-1)}><ChevronLeft size={18}/></button>
   <div className="min-w-0 flex-1 text-center"><div className="font-semibold text-sm sm:text-base text-white">{periodName(display.month,system)}{corpus&&<span className="text-emerald-200/80 text-xs font-normal"> · {CORPUS_ORIGINAL_MONTHS[display.month-1]}</span>}</div><div className="text-xs text-slate-400 tabular-nums">{yearLabel}{corpus?' E.A.':''}</div></div>
   <button type="button" className={control} aria-label="Próximo período" disabled={!shiftCalendarPeriod(display,1,system)} onClick={()=>go(1)}><ChevronRight size={18}/></button>
 </div>;
 function dayCell(day:number){
  const today=selected(day),active=display.day===day,rems=periodReminders.get(day);
  return <button type="button" key={day} aria-label={'Dia '+day+(rems?.length?` · ${rems.length} lembrete(s)`:'')} aria-pressed={active} aria-current={today?'date':undefined} onClick={()=>setBrowse({...display,day})} className={'relative min-h-9 aspect-square max-h-12 grid place-items-center text-xs sm:text-sm tabular-nums rounded-lg '+(active||today?'border font-bold':'bg-white/[.035] text-slate-300 hover:bg-white/10')} style={active||today?{borderColor:accent,color:accent,background:accent+'24'}:undefined}>
   {day}
   {rems?.length?<span className="absolute bottom-1 flex gap-0.5">{rems.slice(0,3).map(r=><span key={r.id} className={'size-1 rounded-full '+REMINDER_COLORS[r.color??'amber'].dot}/>)}</span>:null}
  </button>;
 }
 const monthGrid=<div className={'grid gap-1 text-center '+(accord?'grid-cols-6':'grid-cols-7')} aria-label="Dias do mês">
   {(accord?ACCORD_WEEKDAYS:['Seg','Ter','Qua','Qui','Sex','Sáb','Dom']).map(w=><span key={w} className="text-[10px] sm:text-xs text-slate-400">{w}</span>)}
   {Array.from({length:first},(_,i)=><span key={'empty'+i}/>)}{Array.from({length:count},(_,i)=>dayCell(i+1))}
 </div>;
 const jumpYearNum=Number(yearDraft),jumpDayNum=Number(dayDraft),jumpCandidate={year:jumpYearNum,month:monthDraft,day:jumpDayNum};
 const jumpValid=Boolean(yearDraft.trim()&&dayDraft.trim()&&validGameDate(jumpCandidate,system));
 const isBrowsingOther=Boolean(browse&&(!date||browse.year!==date.year||browse.month!==date.month||browse.day!==date.day));
 return <div data-calendar-app={entry} className="space-y-3" style={{'--calendar-accent':accent} as React.CSSProperties}>
  {(cosmic||eras)?<section className={panel+' space-y-3'} style={{background:`radial-gradient(ellipse at 100% 0%,${accent}24,transparent 65%),#0a0916`}}>
    <div className="flex items-center gap-3"><div className="size-14 shrink-0 rounded-full border border-white/10 bg-white/5 grid place-items-center"><Icon size={28} style={{color:accent}}/></div><div className="min-w-0"><div className="text-xs text-slate-400">{cosmic?'Datação universal':'Ano do Terceiro Templo'}</div><div className="text-2xl sm:text-3xl font-light text-slate-100 tabular-nums break-words">{date?.year.toLocaleString('pt-BR',{useGrouping:false})??(cosmic?'≈ 13,8 bilhões':'1537 E.A.')}</div></div></div>
    {!date&&<div className="text-xs text-slate-400">{cosmic?'Idade do universo · estimativa':'Ruptura do Terceiro Templo'}</div>}
    {cosmic?<div className="grid gap-1.5 text-sm text-slate-300">{['Garças do Passado Infinito','Primeiro Templo','Segundo Templo','Terceiro Templo','Era da Tormenta'].map(name=><div key={name} className="rounded-lg border border-white/5 bg-white/[.035] px-3 py-2">{name}</div>)}</div>:<div className="rounded-xl border border-white/10 p-3 text-sm text-slate-200">Ruptura do Terceiro Templo · Corpus 1537</div>}
  </section>:<section className={panel+' flex gap-3 items-center'} style={{background:`linear-gradient(145deg,${accent}14,transparent 60%),#0b0a16`}}>
    <div className="size-[70px] shrink-0 rounded-2xl border border-white/10 grid place-items-center bg-white/[.04]"><div className="text-center">{archive?<LibraryBig size={29} style={{color:accent}}/>:(date||browse)&&display.month!==0?<div className="text-3xl font-light tabular-nums" style={{color:accent}}>{display.day}</div>:<Icon size={27} style={{color:accent}}/>}{(date||browse)&&display.month!==0&&!archive&&<div className="text-[10px] uppercase text-slate-400">{periodName(display.month,system).slice(0,3)}</div>}</div></div>
    <div className="min-w-0 flex-1">{currentDate}
    {accord&&(date||browse)&&<div className="mt-1 text-xs text-cyan-200/80">{display.month===0?'Entreanos · fora das semanas':ACCORD_WEEKDAYS[(display.day-1)%6]+' · Semana '+Math.ceil(display.day/6)+' de 6'}</div>}
    </div>
  </section>}
  {!cosmic&&!eras&&<section className={panel+' space-y-3'}>
   {monthNav}
   <div className="flex items-center gap-1.5">
    <button type="button" disabled={!shiftGameDate(display,-1,system)} onClick={()=>stepDay(-1)} className="flex-1 min-h-9 rounded-xl border border-white/10 bg-white/[.04] hover:bg-white/10 disabled:opacity-30 text-xs text-slate-200 cursor-pointer">−1 dia</button>
    <button type="button" disabled={!shiftGameDate(display,1,system)} onClick={()=>stepDay(1)} className="flex-1 min-h-9 rounded-xl border border-white/10 bg-white/[.04] hover:bg-white/10 disabled:opacity-30 text-xs text-slate-200 cursor-pointer">+1 dia</button>
   </div>
   {sample&&<div className="text-xs text-amber-200/80">Exemplo de calendário</div>}
   {accord&&display.month===0?<div className="space-y-1.5" aria-label="Dias de Acerto">
     <div className="flex justify-between text-xs text-slate-400"><span>Entreanos · fora dos meses e semanas</span><span>{count} dias</span></div>
     {ACCORD_SETTLEMENT_DAYS.slice(0,count).map((item,i)=>{const rems=periodReminders.get(i+1);return <button type="button" key={item.name} onClick={()=>setBrowse({...display,day:i+1})} aria-pressed={display.day===i+1} aria-current={selected(i+1)?'date':undefined} className="w-full text-left flex gap-3 items-center rounded-xl px-3 py-2 border border-white/5 bg-white/[.025]" style={display.day===i+1||selected(i+1)?{borderColor:accent,background:accent+'20'}:undefined}><span className="text-xs font-mono text-slate-400">{i+1}</span><div className="flex-1 min-w-0"><div className="text-sm text-white flex items-center gap-1.5">{item.name}{rems?.map(r=><span key={r.id} className={'size-1.5 rounded-full '+REMINDER_COLORS[r.color??'amber'].dot}/>)}</div><div className="text-xs text-slate-400">{item.description}</div></div></button>})}
   </div>:monthGrid}
   {corpus&&<div className="grid grid-cols-4 gap-1.5" aria-label="Meses do ano">{calendarPeriods(system,display.year).map(m=><button type="button" key={m} onClick={()=>choosePeriod(m)} aria-pressed={m===display.month} className="min-h-10 text-xs rounded-lg border border-white/10 hover:bg-white/10" style={m===display.month?{borderColor:accent,color:accent,background:accent+'18'}:undefined}>{periodName(m,system).slice(0,3)}<span className="block text-[10px] text-slate-400">{CORPUS_ORIGINAL_MONTHS[m-1]}</span></button>)}</div>}
   <form className="space-y-2" onSubmit={e=>{e.preventDefault();if(jumpValid)setBrowse(jumpCandidate)}}>
    <div className="grid grid-cols-3 gap-1.5">
     <input type="number" min={1} max={daysInMonth(Number.isSafeInteger(jumpYearNum)?jumpYearNum:display.year,monthDraft,system)||36} aria-label="Consultar dia" className="min-w-0 min-h-10 rounded-xl border border-white/10 px-2 bg-black/30 text-xs tabular-nums" value={dayDraft} onChange={e=>setDayDraft(e.target.value)} placeholder="Dia"/>
     <select aria-label="Consultar período" className="min-w-0 min-h-10 rounded-xl border border-white/10 px-2 bg-black/30 text-xs" value={monthDraft} onChange={e=>setMonthDraft(Number(e.target.value))}>{calendarPeriods(system,Number.isSafeInteger(jumpYearNum)?jumpYearNum:display.year).map(m=><option key={m} value={m}>{periodName(m,system)}</option>)}</select>
     <input type="number" min={0} max={MAX_YEAR} aria-label="Consultar ano" className="min-w-0 min-h-10 rounded-xl border border-white/10 px-2 bg-black/30 text-xs tabular-nums" value={yearDraft} onChange={e=>setYearDraft(e.target.value)} placeholder="Ano"/>
    </div>
    <div className="flex gap-1.5">
     <button className={control} type="button" disabled={display.year===0} aria-label="Ano anterior" onClick={()=>chooseYear(display.year-1)}><ChevronLeft size={16}/></button>
     <button type="submit" disabled={!jumpValid} className="flex-1 min-h-11 rounded-xl border border-white/10 bg-white/[.04] hover:bg-white/10 disabled:opacity-30 text-xs text-slate-200 cursor-pointer">Ir para data</button>
     <button className={control} type="button" disabled={display.year===MAX_YEAR} aria-label="Próximo ano" onClick={()=>chooseYear(display.year+1)}><ChevronRight size={16}/></button>
    </div>
   </form>
   <div className="flex flex-wrap gap-2">
   {accord&&display.month!==0&&<button type="button" className="flex-1 min-h-11 rounded-xl border border-cyan-400/25 text-cyan-200 bg-cyan-500/10 text-xs font-medium" onClick={()=>choosePeriod(0)}>Dias de Acerto</button>}
   {browse&&<button type="button" className="flex-1 min-h-11 rounded-xl border border-white/10 bg-white/[.04] text-xs text-slate-200" onClick={()=>setBrowse(null)}>{date?'Voltar à data atual':'Voltar ao exemplo'}</button>}
   {gm&&onApplyCampaignDate&&isBrowsingOther&&calendar.anchor&&<button type="button" className="flex-1 min-h-11 rounded-xl border border-amber-400/35 bg-amber-500/15 text-xs font-medium text-amber-100 cursor-pointer" onClick={()=>onApplyCampaignDate(display)}>Definir como hoje</button>}
   </div>
  </section>}
  {!cosmic&&!eras&&<CalendarRemindersPanel clock={clock} calendarId={calendar.id} date={display} accent={accent} gm={gm} onAddReminder={onAddReminder} onRemoveReminder={onRemoveReminder} onJumpToDate={d=>setBrowse(d)}/>}
  {!cosmic&&!eras&&<CalendarCorrespondences clock={clock} fromId={calendar.id} date={date?display:null} gm={gm}/>}
 </div>
}
