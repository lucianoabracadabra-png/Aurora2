import React,{useEffect,useState} from 'react';
import {CalendarDays,ChevronLeft,ChevronRight,Landmark,LibraryBig,MoonStar,Sun,Orbit,Hourglass} from 'lucide-react';
import {CelestialCalendarApp} from './CelestialCalendarApp';
import {calendarAppProfile,type CalendarAppId} from '../../utils/calendarApps';
import {ACCORD_SETTLEMENT_DAYS,ACCORD_WEEKDAYS,calendarSystem,daysInMonth,formatGameDate,periodName,shiftCalendarPeriod,weekdayIndex,type CalendarDefinition,type GameDate} from '../../utils/campaignClock';

export const CALENDAR_ICONS={tormenta:CalendarDays,civil:Landmark,luz:Sun,lagrima:MoonStar,universal:Orbit,'terceiro-templo':Hourglass,chronologies:LibraryBig};
const control='min-h-11 min-w-11 rounded-xl border border-white/10 bg-white/[.04] hover:bg-white/10 disabled:opacity-30 grid place-items-center cursor-pointer';
const panel='rounded-2xl border border-white/10 bg-black/20 p-3 sm:p-4';
type Props={entry:CalendarAppId;calendar:CalendarDefinition;date:GameDate|null;minute?:number};
export function CalendarAppView(props:Props){
 if(props.entry==='luz'||props.entry==='lagrima')return <CelestialCalendarApp system={props.entry==='luz'?'light':'tears'} calendar={props.calendar} date={props.date}/>;
 return <ConventionalCalendarApp {...props}/>;
}
function ConventionalCalendarApp({entry,calendar,date}:Props){
 const profile=calendarAppProfile(entry);
 const system=calendarSystem(calendar.id),accord=system==='accord',archive=profile.layout==='archive',cosmic=profile.layout==='cosmic',eras=profile.layout==='eras';
 const [browse,setBrowse]=useState<Pick<GameDate,'month'|'year'>|null>(null);
 useEffect(()=>setBrowse(null),[calendar.id,date?.year,date?.month,date?.day]);
 // Year 1 is exclusively a browsable example, never a synchronized date.
 const display=browse??(date?{year:date.year,month:date.month}:{year:entry==='civil'?1537:entry==='tormenta'?537:1,month:1});
 const sample=!date;
 const Icon=CALENDAR_ICONS[entry];
 const yearLabel=display.year.toLocaleString('pt-BR',{useGrouping:false});
 const dailyLabel=date?formatGameDate(date,system):'Época não sincronizada';
 const accent=profile.accent;
 const selected=(day:number)=>date?.year===display.year&&date.month===display.month&&date.day===day;
 const choosePeriod=(month:number)=>setBrowse({year:display.year,month});
 const go=(delta:-1|1)=>{const next=shiftCalendarPeriod(display,delta,system);if(next)setBrowse(next)};
 const count=daysInMonth(display.year,display.month,system);
 const first=weekdayIndex({...display,day:1},system)??0;
 const dateNote=date&&calendar.provisional?<span className="text-xs text-amber-200">Referência</span>:null;
 const currentDate=<div className="text-sm text-slate-100 font-medium break-words">{dailyLabel}</div>;
 const monthNav=<div className="flex items-center gap-2">
   <button type="button" className={control} aria-label="Período anterior" disabled={!shiftCalendarPeriod(display,-1,system)} onClick={()=>go(-1)}><ChevronLeft size={18}/></button>
   <div className="min-w-0 flex-1 text-center"><div className="font-semibold text-sm sm:text-base text-white">{periodName(display.month,system)}</div><div className="text-xs text-slate-400 tabular-nums">{yearLabel}</div></div>
   <button type="button" className={control} aria-label="Próximo período" disabled={!shiftCalendarPeriod(display,1,system)} onClick={()=>go(1)}><ChevronRight size={18}/></button>
 </div>;
 function dayCell(day:number,round=false){
  const today=selected(day);return <div key={day} aria-current={today?'date':undefined} className={'min-h-9 aspect-square max-h-12 grid place-items-center text-xs sm:text-sm tabular-nums '+(round?'rounded-full ':'rounded-lg ')+(today?'border font-bold':'bg-white/[.035] text-slate-300')} style={today?{borderColor:accent,color:accent,background:accent+'24'}:undefined}>{day}</div>
 }
 const monthGrid=<div className={'grid gap-1 text-center '+(accord?'grid-cols-6':'grid-cols-7')} aria-label="Dias do mês">
   {(accord?ACCORD_WEEKDAYS:['Seg','Ter','Qua','Qui','Sex','Sáb','Dom']).map(w=><span key={w} className="text-[10px] sm:text-xs text-slate-400">{w}</span>)}
   {Array.from({length:first},(_,i)=><span key={'empty'+i}/>)}{Array.from({length:count},(_,i)=>dayCell(i+1))}
 </div>;
 return <div data-calendar-app={entry} className="space-y-3" style={{'--calendar-accent':accent} as React.CSSProperties}>
  {(cosmic||eras)?<section className={panel+' space-y-3'} style={{background:`radial-gradient(ellipse at 100% 0%,${accent}24,transparent 65%),#0a0916`}}>
    <div className="flex items-center gap-3"><div className="size-14 shrink-0 rounded-full border border-white/10 bg-white/5 grid place-items-center"><Icon size={28} style={{color:accent}}/></div><div className="min-w-0"><div className="text-xs text-slate-400">{cosmic?'Datação universal':'Ano do Terceiro Templo'}</div><div className="text-2xl sm:text-3xl font-light text-slate-100 tabular-nums break-words">{date?.year.toLocaleString('pt-BR',{useGrouping:false})??'—'}</div></div></div>
    {!date&&<div className="text-xs text-slate-400">Época não sincronizada</div>}
    {dateNote}
    {cosmic?<div className="grid gap-1.5 text-sm text-slate-300">{['Garças do Passado Infinito','Primeiro Templo','Segundo Templo','Terceiro Templo','Era da Tormenta'].map(name=><div key={name} className="rounded-lg border border-white/5 bg-white/[.035] px-3 py-2">{name}</div>)}</div>:<div className="rounded-xl border border-white/10 p-3 text-sm text-slate-200">Ruptura do Terceiro Templo · Corpus 1537</div>}
  </section>:<section className={panel+' flex gap-3 items-center'} style={{background:`linear-gradient(145deg,${accent}14,transparent 60%),#0b0a16`}}>
    <div className="size-[70px] shrink-0 rounded-2xl border border-white/10 grid place-items-center bg-white/[.04]"><div className="text-center">{archive?<LibraryBig size={29} style={{color:accent}}/>:date&&date.month!==0?<div className="text-3xl font-light tabular-nums" style={{color:accent}}>{date.day}</div>:<Icon size={27} style={{color:accent}}/>}{date&&date.month!==0&&!archive&&<div className="text-[10px] uppercase text-slate-400">{periodName(date.month,system).slice(0,3)}</div>}</div></div>
    <div className="min-w-0 flex-1">{currentDate}{dateNote}
    {accord&&date&&<div className="mt-1 text-xs text-cyan-200/80">{date.month===0?'Entreanos · fora das semanas':ACCORD_WEEKDAYS[(date.day-1)%6]+' · Semana '+Math.ceil(date.day/6)+' de 6'}</div>}
    </div>
  </section>}
  {!cosmic&&!eras&&<section className={panel+' space-y-3'}>
   {monthNav}
   {sample&&<div className="text-xs text-amber-200/80">Exemplo de calendário{entry==='civil'?' · marco histórico de 1537':''}</div>}
   {accord&&display.month===0?<div className="space-y-1.5" aria-label="Dias de Acerto">
     <div className="flex justify-between text-xs text-slate-400"><span>Entreanos · fora dos meses e semanas</span><span>{count} dias</span></div>
     {ACCORD_SETTLEMENT_DAYS.slice(0,count).map((item,i)=><div key={item.name} aria-current={selected(i+1)?'date':undefined} className="flex gap-3 items-center rounded-xl px-3 py-2 border border-white/5 bg-white/[.025]" style={selected(i+1)?{borderColor:accent,background:accent+'20'}:undefined}><span className="text-xs font-mono text-slate-400">{i+1}</span><div><div className="text-sm text-white">{item.name}</div><div className="text-xs text-slate-400">{item.description}</div></div></div>)}
   </div>:monthGrid}
   <div className="flex gap-2">
   {accord&&display.month!==0&&<button type="button" className="flex-1 min-h-11 rounded-xl border border-cyan-400/25 text-cyan-200 bg-cyan-500/10 text-xs font-medium" onClick={()=>choosePeriod(0)}>Dias de Acerto</button>}
   {browse&&<button type="button" className="flex-1 min-h-11 rounded-xl border border-white/10 bg-white/[.04] text-xs text-slate-200" onClick={()=>setBrowse(null)}>{date?'Voltar à data atual':'Voltar ao exemplo'}</button>}
   </div>
  </section>}
 </div>
}
