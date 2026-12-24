import React,{useEffect,useState} from 'react';
import {CalendarCorrespondences} from './CalendarCorrespondences';
import {CalendarRemindersPanel,REMINDER_COLORS} from './CalendarRemindersPanel';
import {ChevronLeft,ChevronRight,Orbit,RotateCcw} from 'lucide-react';
import {LunarDial,MoonDisc,SolarDial} from './CelestialDials';
import {calendarPeriods,dayNumber,daysInMonth,formatGameDate,MAX_YEAR,periodName,remindersInPeriod,shiftCalendarPeriod,shiftGameDate,translateCalendarDate,doramCorpusCycle,LIGHT_REFERENCE,referenceTearDate,validGameDate,type CalendarDefinition,type CalendarReminder,type GameDate,type CampaignClock} from '../../utils/campaignClock';
import {LIGHT_ARCS,LIGHT_PHASES,TEAR_MONTHS,TEAR_MEANINGS,TEAR_PHASES,TEAR_LEAP_POSITIONS,celestialPhase,phaseWindows,tearCyclePosition,tearIntercalary,doramPosition,solarDialAngles,moonDialPhase,lunarPrecession,LUNAR_PRECESSION_REFERENCE_LIGHT_YEAR} from '../../utils/celestialCalendar';

type Props={
 system:'light'|'tears';
 calendar:CalendarDefinition;
 date:GameDate|null;
 clock?:CampaignClock;
 gm?:boolean;
 onAddReminder?:(reminder:Omit<CalendarReminder,'id'|'createdBy'>)=>void;
 onRemoveReminder?:(id:string)=>void;
 onApplyCampaignDate?:(date:GameDate)=>void;
};
const panel='rounded-2xl border border-white/10 bg-black/20 p-3 sm:p-4';
const control='min-h-11 min-w-11 rounded-xl border border-white/10 bg-white/[.04] hover:bg-white/10 disabled:opacity-25 grid place-items-center cursor-pointer';
const yearFormat=(n:number)=>n.toLocaleString('pt-BR');
const sameDate=(a:GameDate|null,b:GameDate)=>!!a&&a.year===b.year&&a.month===b.month&&a.day===b.day;

export function CelestialCalendarApp({system,calendar,date,clock,gm,onAddReminder,onRemoveReminder,onApplyCampaignDate}:Props){
 const solar=system==='light', accent=solar?'#fcd34d':'#c4b5fd';
 const sample:GameDate=solar?{...LIGHT_REFERENCE}:{year:3,month:1,day:1};
 const [browse,setBrowse]=useState<GameDate|null>(null);
 const display=browse??date??sample;
 const [yearDraft,setYearDraft]=useState(String(display.year));
 const [monthDraft,setMonthDraft]=useState(display.month);
 const [dayDraft,setDayDraft]=useState(String(display.day));
 useEffect(()=>{setBrowse(null)},[calendar.id,date?.year,date?.month,date?.day]);
 useEffect(()=>{setYearDraft(String(display.year));setMonthDraft(display.month);setDayDraft(String(display.day))},[display.year,display.month,display.day]);
 const phase=celestialPhase(display.year,display.month,display.day,system);
 const phases=solar?LIGHT_PHASES:TEAR_PHASES;
 const periods=calendarPeriods(system,display.year);
 const count=daysInMonth(display.year,display.month,system);
 const windows=phaseWindows(display.year,display.month,system);
 const selectedWindow=windows[phase];
 const ordinal=dayNumber(display,system);
 const dayInYear=ordinal-dayNumber({year:display.year,month:1,day:1},system)+1;
 const yearLength=periods.reduce((sum,m)=>sum+daysInMonth(display.year,m,system),0);
 const next=shiftCalendarPeriod(display,1,system),previous=shiftCalendarPeriod(display,-1,system);
 const consult=(d:GameDate)=>{setBrowse(d)};
 const stepDay=(delta:number)=>{const target=shiftGameDate(display,delta,system);if(target)consult(target)};
 const selectPeriod=(m:number)=>consult({year:display.year,month:m,day:1});
 const selectYear=(y:number)=>{if(Number.isSafeInteger(y)&&y>=0&&y<=MAX_YEAR){const month=Math.min(display.month,calendarPeriods(system,y).length);consult({year:y,month,day:Math.min(display.day,daysInMonth(y,month,system))})}};
 const chooseDay=(d:number)=>consult({...display,day:d});
 const isCurrent=!browse&&!!date||sameDate(date,display);
 const corpusDate=solar&&clock&&clock.calendars.some(c=>c.id==='civil'&&(c.visible||gm))?translateCalendarDate(clock,calendar.id,display,'civil'):null;
 const doram=corpusDate?doramCorpusCycle(corpusDate.year):null;
 const cyclePosition=solar?(doram?.position??doramPosition(display.year)):tearCyclePosition(display.year);
 const cycleSize=solar?32:19;
 const cycleStart=doram?.start??display.year-cyclePosition+1;
 const cycleYear=(i:number)=>cycleStart+i;
 const cycleTarget=(y:number):GameDate|null=>{
  if(!Number.isSafeInteger(y)||y<0||y>MAX_YEAR)return null;
  if(doram&&clock&&corpusDate){
   return translateCalendarDate(clock,'civil',{year:y,month:corpusDate.month,day:Math.min(corpusDate.day,daysInMonth(y,corpusDate.month,'corpus'))},calendar.id);
  }
  const month=Math.min(display.month,calendarPeriods(system,y).length);
  return {year:y,month,day:Math.min(display.day,daysInMonth(y,month,system))};
 };
 const selectCycleYear=(y:number)=>{const target=cycleTarget(y);if(target)consult(target)};
 const corpusYearDay=corpusDate?dayNumber(corpusDate,'corpus')-dayNumber({year:corpusDate.year,month:1,day:1},'corpus'):0;
 const corpusYearLength=corpusDate?calendarPeriods('corpus',corpusDate.year).reduce((sum,m)=>sum+daysInMonth(corpusDate.year,m,'corpus'),0):1;
 const angles=solarDialAngles(display.month,display.day,count,cyclePosition,corpusDate?(corpusYearDay+.5)/corpusYearLength:(dayInYear-.5)/yearLength);
 const lightDate=!solar&&clock&&clock.calendars.some(c=>c.id==='luz'&&(c.visible||gm))?translateCalendarDate(clock,calendar.id,display,'luz'):null;
 const precessionLightEpoch=dayNumber({year:LUNAR_PRECESSION_REFERENCE_LIGHT_YEAR,month:1,day:1},'light');
 const precessionEpoch=lightDate?ordinal-dayNumber(lightDate,'light')+precessionLightEpoch:dayNumber(referenceTearDate(),'tears')+precessionLightEpoch-dayNumber(LIGHT_REFERENCE,'light');
 const inclination=lunarPrecession(ordinal-precessionEpoch);
 const label=solar?LIGHT_ARCS[display.month-1].name:TEAR_MONTHS[display.month-1];
 const currentLabel=date?formatGameDate(date,system):'Época não sincronizada';
 const activeStyle={borderColor:accent,color:accent,background:accent+'20'};
 const periodReminders=remindersInPeriod(clock,calendar.id,display.year,display.month);
 const dayButton=(n:number)=>{const p=celestialPhase(display.year,display.month,n,system),rems=periodReminders.get(n);return <button key={n} type="button" aria-label={'Dia '+n+' · '+phases[p].name+(rems?.length?` · ${rems.length} lembrete(s)`:'')} aria-pressed={display.day===n} aria-current={sameDate(date,{...display,day:n})?'date':undefined} onClick={()=>chooseDay(n)} className="relative min-h-10 flex flex-col items-center justify-center gap-0.5 rounded-xl border border-white/5 bg-white/[.035] hover:bg-white/10 text-xs tabular-nums" style={display.day===n?activeStyle:undefined}>{!solar&&<MoonDisc phase={p} size={15}/>}<span>{n}</span>{rems?.length?<span className="absolute top-1 right-1 flex gap-0.5">{rems.slice(0,2).map(r=><span key={r.id} className={'size-1 rounded-full '+REMINDER_COLORS[r.color??'amber'].dot}/>)}</span>:null}</button>};
 const jumpYearNum=Number(yearDraft),jumpDayNum=Number(dayDraft),jumpCandidate={year:jumpYearNum,month:monthDraft,day:jumpDayNum};
 const jumpValid=Boolean(yearDraft.trim()&&dayDraft.trim()&&validGameDate(jumpCandidate,system));
 return <div data-calendar-app={solar?'luz':'lagrima'} className="space-y-3" style={{'--calendar-accent':accent} as React.CSSProperties}>
  <section className={panel+' overflow-hidden space-y-3'} style={{background:solar?'radial-gradient(ellipse at 50% 0%, #a76b242f, transparent 70%), #120e12':'radial-gradient(ellipse at 48% 0%, #5b408c4a, transparent 75%), #0d0b1c'}}>
   <div className="flex justify-between gap-2 items-start"><div className="min-w-0">
    <div className="text-[11px] text-slate-400">{!date?'Época não sincronizada':browse&&!isCurrent?'Data em consulta':solar?'Ano da Luz':'Ano das Lágrimas'}</div>
    <div className="font-light text-xl sm:text-2xl tracking-tight break-words" style={{color:accent}}>{yearFormat(display.year)} <span className="text-sm">{solar?'da Luz':'das Lágrimas'}</span></div>
    <div className="text-sm text-white font-medium">{display.day} {label} · {phases[phase].name}</div>
    <div className="text-xs text-slate-400">{phases[phase].meaning}{!solar?' · '+TEAR_PHASES[phase].phase:''}</div>
   </div></div>
   {solar?<SolarDial arc={display.month} annualAngle={angles.babsin} secondAngle={angles.second} dayInYear={dayInYear} yearLength={yearLength} cyclePosition={cyclePosition} onSelect={selectPeriod}/>:<LunarDial ordinal={ordinal} phase={moonDialPhase(display.year,display.month,display.day)} inclination={inclination}/>}
   <div className="flex flex-wrap items-center gap-1.5 border-t border-white/10 pt-3">
    <button type="button" disabled={!shiftGameDate(display,-1,system)} onClick={()=>stepDay(-1)} className="flex-1 min-h-9 rounded-xl border border-white/10 bg-white/[.04] hover:bg-white/10 disabled:opacity-30 text-xs text-slate-200 cursor-pointer">−1 dia</button>
    <button type="button" disabled={!shiftGameDate(display,1,system)} onClick={()=>stepDay(1)} className="flex-1 min-h-9 rounded-xl border border-white/10 bg-white/[.04] hover:bg-white/10 disabled:opacity-30 text-xs text-slate-200 cursor-pointer">+1 dia</button>
    {browse&&<button type="button" onClick={()=>setBrowse(null)} className="shrink-0 flex gap-1 items-center border border-white/10 rounded-xl px-2.5 min-h-9 text-xs hover:bg-white/10 cursor-pointer"><RotateCcw size={12}/>{date?'Hoje':'Exemplo'}</button>}
    {gm&&onApplyCampaignDate&&browse&&!isCurrent&&calendar.anchor&&<button type="button" onClick={()=>onApplyCampaignDate(display)} className="shrink-0 rounded-xl border border-amber-400/35 bg-amber-500/15 px-2.5 min-h-9 text-xs font-medium text-amber-100 cursor-pointer">Definir como hoje</button>}
   </div>
   {browse&&date&&!isCurrent&&<div className="text-[11px] text-slate-400">Hoje: {currentLabel}</div>}
  </section>

  <section className={panel+' space-y-3'}>
   <div className="flex items-center gap-2">
    <button type="button" aria-label="Período anterior" className={control} disabled={!previous} onClick={()=>previous&&consult({...previous,day:1})}><ChevronLeft size={18}/></button>
    <div className="text-center flex-1 min-w-0"><div className="font-semibold" style={{color:accent}}>{label}</div><div className="text-xs text-slate-400">{solar?LIGHT_ARCS[display.month-1].meaning:TEAR_MEANINGS[display.month-1]} · {count} dias</div></div>
    <button type="button" aria-label="Próximo período" className={control} disabled={!next} onClick={()=>next&&consult({...next,day:1})}><ChevronRight size={18}/></button>
   </div>
   {!solar&&<div className="grid grid-cols-4 gap-1.5" aria-label="Lunações do ano">{periods.map(m=><button key={m} type="button" onClick={()=>selectPeriod(m)} aria-pressed={m===display.month} className="min-h-10 px-1 rounded-lg border border-white/10 bg-white/[.025] text-[11px] hover:bg-white/10" style={m===display.month?activeStyle:m===13?{borderColor:'#a78bfa60'}:undefined}>{TEAR_MONTHS[m-1]}{m===13?' +':''}</button>)}</div>}
   <div aria-label={solar?'Fases do Arco':'Sequência dos dias do mês'} className="space-y-2">
    {windows.map(w=><div key={w.index} className="rounded-xl border p-2 space-y-2" style={phase===w.index?{borderColor:accent+'80',background:accent+'0c'}:{borderColor:'#ffffff12'}}>
      <button type="button" className="w-full flex items-center justify-between gap-2 text-left min-h-8" onClick={()=>chooseDay(w.first)} aria-label={'Ir para '+phases[w.index].name}>
       <span className="flex items-center gap-2 min-w-0">{!solar&&<MoonDisc phase={w.index}/>}<span><span className="text-xs font-semibold" style={{color:phase===w.index?accent:'#e2e8f0'}}>{phases[w.index].name}</span> <span className="text-[11px] text-slate-400">{phases[w.index].meaning}</span></span></span><span className="text-[11px] text-slate-400 shrink-0">{w.first}–{w.last}</span>
      </button>
      <div className={'grid gap-1 '+(solar?'grid-cols-8':'grid-cols-4')}>{Array.from({length:w.last-w.first+1},(_,i)=>dayButton(w.first+i))}</div>
    </div>)}
   </div>
   {!solar&&<div className="text-xs text-violet-200/80">Dia {display.day-selectedWindow.first+1} · {TEAR_PHASES[phase].meaning} de {label}</div>}
  </section>

  <section className={panel+' space-y-3'}>
   <div className="flex items-center gap-2"><Orbit size={18} style={{color:accent}}/><div className="flex-1"><div className="font-semibold text-sm">{solar?'Doram · ciclo de 32 anos':'Ciclo lunissolar · 19 anos'}</div><div className="text-xs text-slate-400">{solar?'Ano '+cyclePosition+' de 32':tearIntercalary(display.year)?'Ano intercalar · 13 lunações':'Ano comum · 12 lunações'}</div></div></div>
   {doram&&<div className="rounded-xl border border-amber-300/20 bg-amber-300/5 px-3 py-2 flex items-center justify-between gap-2 text-sm"><span className="text-amber-100">Conjunção solar</span><strong className="text-amber-300 tabular-nums">{doram.conjunctionYear} E.A.</strong></div>}
   <div className={'grid gap-1.5 '+(solar?'grid-cols-4 sm:grid-cols-8':'grid-cols-5')} aria-label={solar?'Anos do Doram':'Anos do ciclo lunissolar'}>
    {Array.from({length:cycleSize},(_,i)=>{const y=cycleYear(i),leap=!solar&&TEAR_LEAP_POSITIONS.some(p=>p===i+1);return <button key={i} type="button" disabled={y<0||y>MAX_YEAR} onClick={()=>selectCycleYear(y)} aria-pressed={i+1===cyclePosition} aria-label={'Ano '+yearFormat(y)+(doram?' E.A.':'')+(leap?' · intercalar':'')} className="min-h-10 rounded-lg border border-white/10 bg-white/[.025] disabled:opacity-25 text-xs tabular-nums hover:bg-white/10" style={i+1===cyclePosition?activeStyle:leap?{background:'#a78bfa13',borderColor:'#a78bfa50',color:'#ddd6fe'}:undefined}>{doram?y:i+1}{leap&&<span className="block text-[9px]">+1</span>}</button>})}
   </div>
   <form className="space-y-2" onSubmit={e=>{e.preventDefault();if(jumpValid)consult(jumpCandidate)}}>
    <div className="grid grid-cols-3 gap-1.5">
     <input type="number" min={1} max={daysInMonth(Number.isSafeInteger(jumpYearNum)?jumpYearNum:display.year,monthDraft,system)||46} aria-label="Consultar dia" className="min-w-0 min-h-10 rounded-xl border border-white/10 bg-black/30 px-2 text-xs tabular-nums" value={dayDraft} onChange={e=>setDayDraft(e.target.value)} placeholder="Dia"/>
     <select aria-label={solar?'Consultar arco':'Consultar lunação'} className="min-w-0 min-h-10 rounded-xl border border-white/10 bg-black/30 px-2 text-xs" value={monthDraft} onChange={e=>setMonthDraft(Number(e.target.value))}>{calendarPeriods(system,Number.isSafeInteger(jumpYearNum)?jumpYearNum:display.year).map(m=><option key={m} value={m}>{periodName(m,system)}</option>)}</select>
     <input aria-label="Consultar ano" value={yearDraft} onChange={e=>setYearDraft(e.target.value)} type="number" min={0} max={MAX_YEAR} className="min-w-0 min-h-10 rounded-xl border border-white/10 bg-black/30 px-2 text-xs tabular-nums" placeholder="Ano"/>
    </div>
    <div className="flex gap-2">
     <button type="button" aria-label="Ano anterior" className={control} disabled={display.year===0} onClick={()=>selectYear(display.year-1)}><ChevronLeft size={16}/></button>
     <button type="submit" className="flex-1 min-h-11 rounded-xl border border-white/10 bg-white/5 px-3 text-xs hover:bg-white/10 disabled:opacity-30 cursor-pointer" disabled={!jumpValid}>Ir para data</button>
     <button type="button" aria-label="Próximo ano" className={control} disabled={display.year===MAX_YEAR} onClick={()=>selectYear(display.year+1)}><ChevronRight size={16}/></button>
    </div>
   </form>
  </section>
  <CalendarRemindersPanel clock={clock} calendarId={calendar.id} date={display} accent={accent} gm={gm} onAddReminder={onAddReminder} onRemoveReminder={onRemoveReminder} onJumpToDate={consult}/>
  <CalendarCorrespondences clock={clock} fromId={calendar.id} date={date?display:null} gm={gm}/>
 </div>;
}
