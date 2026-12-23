import React,{useEffect,useState} from 'react';
import {CalendarCorrespondences} from './CalendarCorrespondences';
import {ChevronLeft,ChevronRight,Orbit,RotateCcw,Play,Pause} from 'lucide-react';
import {LunarDial,MoonDisc,SolarDial} from './CelestialDials';
import {calendarPeriods,dateFromDay,dayNumber,daysInMonth,formatGameDate,MAX_YEAR,shiftCalendarPeriod,translateCalendarDate,doramCorpusCycle,LIGHT_REFERENCE,referenceTearDate,type CalendarDefinition,type GameDate,type CampaignClock} from '../../utils/campaignClock';
import {LIGHT_ARCS,LIGHT_PHASES,TEAR_MONTHS,TEAR_MEANINGS,TEAR_PHASES,TEAR_LEAP_POSITIONS,celestialPhase,phaseWindows,tearCyclePosition,tearIntercalary,doramPosition,solarDialAngles,moonDialPhase,lunarPrecession,MEAN_SOLAR_YEAR,LUNAR_PRECESSION_YEARS,LUNAR_PRECESSION_REFERENCE_LIGHT_YEAR} from '../../utils/celestialCalendar';

type Props={system:'light'|'tears';calendar:CalendarDefinition;date:GameDate|null;clock?:CampaignClock;gm?:boolean};
const panel='rounded-2xl border border-white/10 bg-black/20 p-3 sm:p-4';
const control='min-h-11 min-w-11 rounded-xl border border-white/10 bg-white/[.04] hover:bg-white/10 disabled:opacity-25 grid place-items-center cursor-pointer';
const yearFormat=(n:number)=>n.toLocaleString('pt-BR');
const sameDate=(a:GameDate|null,b:GameDate)=>!!a&&a.year===b.year&&a.month===b.month&&a.day===b.day;

export function CelestialCalendarApp({system,calendar,date,clock,gm}:Props){
 const solar=system==='light', accent=solar?'#fcd34d':'#c4b5fd';
 const sample:GameDate=solar?{...LIGHT_REFERENCE}:{year:3,month:1,day:1};
 const [browse,setBrowse]=useState<GameDate|null>(null);
 const [playing,setPlaying]=useState(false);
 const [previewMode,setPreviewMode]=useState<'days'|'doram'|'precession'>('days');
 const display=browse??date??sample;
 const [yearDraft,setYearDraft]=useState(String(display.year));
 useEffect(()=>{setBrowse(null);setPlaying(false);setPreviewMode('days')},[calendar.id,date?.year,date?.month,date?.day]);
 useEffect(()=>setYearDraft(String(display.year)),[display.year]);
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
 const consult=(d:GameDate)=>{setPlaying(false);setBrowse(d)};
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
 const doramPreview=solar&&previewMode==='doram';
 // Use the synchronized Light date when available, otherwise the documented
 // working lunar epoch. No unpublished calendar date is exposed in the UI.
 const lightDate=!solar&&clock&&clock.calendars.some(c=>c.id==='luz'&&(c.visible||gm))?translateCalendarDate(clock,calendar.id,display,'luz'):null;
 const precessionLightEpoch=dayNumber({year:LUNAR_PRECESSION_REFERENCE_LIGHT_YEAR,month:1,day:1},'light');
 const precessionEpoch=lightDate?ordinal-dayNumber(lightDate,'light')+precessionLightEpoch:dayNumber(referenceTearDate(),'tears')+precessionLightEpoch-dayNumber(LIGHT_REFERENCE,'light');
 const inclination=lunarPrecession(ordinal-precessionEpoch);
 const precessionPreview=!solar&&previewMode==='precession';
 const precessionCycleStart=precessionEpoch+inclination.cycle*LUNAR_PRECESSION_YEARS*MEAN_SOLAR_YEAR;
 const lastTearMonth=calendarPeriods('tears',MAX_YEAR).length;
 const lastTearOrdinal=dayNumber({year:MAX_YEAR,month:lastTearMonth,day:daysInMonth(MAX_YEAR,lastTearMonth,'tears')},'tears');
 const previewValue=doramPreview?cyclePosition:precessionPreview?inclination.position:solar?dayInYear:display.day;
 const previewMin=doramPreview?Math.max(1,1-cycleStart):precessionPreview?Math.max(1,Math.ceil(-precessionCycleStart/MEAN_SOLAR_YEAR)+1):1;
 const previewMax=doramPreview?Math.min(32,MAX_YEAR-cycleStart+1):precessionPreview?Math.min(LUNAR_PRECESSION_YEARS,Math.floor((lastTearOrdinal-precessionCycleStart)/MEAN_SOLAR_YEAR)+1):solar?yearLength:count;
 const previewTarget=(index:number):GameDate|null=>{
  if(index<previewMin||index>previewMax)return null;
  if(doramPreview)return cycleTarget(cycleYear(index-1));
  if(precessionPreview){
   try{return dateFromDay(Math.ceil(precessionCycleStart+(index-1)*MEAN_SOLAR_YEAR),'tears')}catch{return null}
  }
  if(!solar)return {...display,day:index};
  return dateFromDay(dayNumber({year:display.year,month:1,day:1},system)+index-1,system);
 };
 const movePreview=(index:number)=>{const target=previewTarget(index);if(target)consult(target)};
 const upcoming=playing?previewTarget(previewValue+1):null;
 useEffect(()=>{
  if(!playing)return;
  if(!upcoming){setPlaying(false);return}
  const timer=window.setTimeout(()=>setBrowse(upcoming),doramPreview||precessionPreview?650:360);
  return ()=>window.clearTimeout(timer);
 },[playing,upcoming?.year,upcoming?.month,upcoming?.day,doramPreview,precessionPreview]);
 const togglePlayback=()=>{
  if(playing){setPlaying(false);return}
  if(previewValue===previewMax){const first=previewTarget(previewMin);if(!first)return;setBrowse(first)}
  setPlaying(true);
 };
 const label=solar?LIGHT_ARCS[display.month-1].name:TEAR_MONTHS[display.month-1];
 const currentLabel=date?formatGameDate(date,system):'Época não sincronizada';
 const activeStyle={borderColor:accent,color:accent,background:accent+'20'};
 const dayButton=(n:number)=>{const p=celestialPhase(display.year,display.month,n,system);return <button key={n} type="button" aria-label={'Dia '+n+' · '+phases[p].name} aria-pressed={display.day===n} aria-current={sameDate(date,{...display,day:n})?'date':undefined} onClick={()=>chooseDay(n)} className="min-h-10 flex flex-col items-center justify-center gap-0.5 rounded-xl border border-white/5 bg-white/[.035] hover:bg-white/10 text-xs tabular-nums" style={display.day===n?activeStyle:undefined}>{!solar&&<MoonDisc phase={p} size={15}/>}<span>{n}</span></button>};
 return <div data-calendar-app={solar?'luz':'lagrima'} className="space-y-3" style={{'--calendar-accent':accent} as React.CSSProperties}>
  <section className={panel+' overflow-hidden space-y-3'} style={{background:solar?'radial-gradient(ellipse at 50% 0%, #a76b242f, transparent 70%), #120e12':'radial-gradient(ellipse at 48% 0%, #5b408c4a, transparent 75%), #0d0b1c'}}>
   <div className="flex justify-between gap-2 items-start"><div className="min-w-0">
    <div className="text-[11px] text-slate-400">{!date?'Época não sincronizada':browse&&!isCurrent?'Data em consulta':calendar.provisional?'Referência':solar?'Ano da Luz':'Ano das Lágrimas'}</div>
    <div className="font-light text-xl sm:text-2xl tracking-tight break-words" style={{color:accent}}>{yearFormat(display.year)} <span className="text-sm">{solar?'da Luz':'das Lágrimas'}</span></div>
    <div className="text-sm text-white font-medium">{display.day} {label} · {phases[phase].name}</div>
    <div className="text-xs text-slate-400">{phases[phase].meaning}{!solar?' · '+TEAR_PHASES[phase].phase:''}</div>
   </div></div>
   {solar?<SolarDial arc={display.month} annualAngle={angles.babsin} secondAngle={angles.second} dayInYear={dayInYear} yearLength={yearLength} cyclePosition={cyclePosition} onSelect={selectPeriod}/>:<LunarDial ordinal={ordinal} phase={moonDialPhase(display.year,display.month,display.day)} inclination={inclination}/>}
   <div className="space-y-2 rounded-xl border border-white/10 bg-black/25 p-2.5">
    <div className="flex justify-between items-center gap-2">
     <div className="text-[11px] font-medium text-slate-300">Explorar o céu</div>
     <div className="flex items-center rounded-lg border border-white/15 p-0.5 gap-0.5" role="group" aria-label="Escala da consulta">
      {(solar?(['days','doram'] as const):(['days','precession'] as const)).map(mode=><button type="button" key={mode} aria-pressed={previewMode===mode} aria-label={mode==='days'?'Percorrer dias':mode==='doram'?'Percorrer Doram':'Percorrer inclinação'} onClick={()=>{setPlaying(false);setPreviewMode(mode)}} className="min-h-8 rounded-md px-2 text-[11px] hover:bg-white/10" style={previewMode===mode?{color:accent,background:accent+'18'}:undefined}>{mode==='days'?(solar?'Ano solar':'Lunação'):mode==='doram'?'Doram':'Inclinação'}</button>)}
     </div>
    </div>
    <div className="flex items-center gap-1.5">
     <button type="button" aria-label={doramPreview||precessionPreview?'Ano anterior na consulta':'Dia anterior na consulta'} disabled={previewValue<=previewMin} onClick={()=>movePreview(previewValue-1)} className={control}><ChevronLeft size={17}/></button>
     <button type="button" aria-label={playing?'Pausar consulta':'Reproduzir consulta'} aria-pressed={playing} onClick={togglePlayback} className={control} style={playing?activeStyle:{color:accent}}>{playing?<Pause size={17}/>:<Play size={17}/>}</button>
     <div className="flex-1 min-w-0">
      <input type="range" min={previewMin} max={previewMax} step={1} value={previewValue} onChange={e=>movePreview(Number(e.target.value))} aria-label={doramPreview?'Ano do ciclo Doram':precessionPreview?'Ano do ciclo de inclinação':solar?'Dia do ano solar':'Dia da lunação'} className="w-full h-6 cursor-pointer block" style={{accentColor:accent}}/>
      <div className="text-[10px] text-slate-400 tabular-nums text-center">{previewValue} / {previewMax}</div>
     </div>
     <button type="button" aria-label={doramPreview||precessionPreview?'Próximo ano na consulta':'Próximo dia na consulta'} disabled={previewValue>=previewMax} onClick={()=>movePreview(previewValue+1)} className={control}><ChevronRight size={17}/></button>
    </div>
    {precessionPreview?<div className="flex flex-wrap items-center justify-center gap-1.5 text-[10px] text-slate-400"><span>Alinhamentos do ciclo</span>{[1,17].map(i=><button key={i} type="button" disabled={i<previewMin||i>previewMax} onClick={()=>movePreview(i)} aria-label={'Consultar alinhamento '+i} className="min-h-8 rounded-md border border-violet-200/20 px-2 text-violet-200 hover:bg-violet-300/10 disabled:opacity-30">Ano {i}</button>)}</div>:<div className="text-[10px] text-slate-400 text-center">{solar?(doram?'Doram · conjunção em '+doram.conjunctionYear+' E.A. (ano de referência)':'Doram · posição teórica sem referência civil'):'Posições orbitais esquemáticas · sem previsão de eclipses'}</div>}
   </div>
   <div className="flex items-center justify-between gap-2 text-xs border-t border-white/10 pt-3"><span className="text-slate-400">{!date?'Exemplo de calendário':browse&&!isCurrent?'Hoje: '+currentLabel:solar?'8 Arcos · 24 fases':'Pôr do sol'}</span>{browse&&<button type="button" onClick={()=>{setPlaying(false);setBrowse(null)}} className="shrink-0 flex gap-1 items-center border border-white/10 rounded-lg px-2 py-1.5 text-xs hover:bg-white/10"><RotateCcw size={12}/>{date?'Hoje':'Exemplo'}</button>}</div>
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
   <form className="flex gap-2" onSubmit={e=>{e.preventDefault();if(yearDraft.trim())selectYear(Number(yearDraft))}}>
    <button type="button" aria-label="Ano anterior" className={control} disabled={display.year===0} onClick={()=>selectYear(display.year-1)}><ChevronLeft size={16}/></button>
    <input aria-label="Consultar ano" value={yearDraft} onChange={e=>setYearDraft(e.target.value)} type="number" min={0} max={MAX_YEAR} className="flex-1 min-w-0 min-h-11 rounded-xl border border-white/10 bg-black/30 px-2 text-sm tabular-nums"/>
    <button type="submit" className="min-h-11 rounded-xl border border-white/10 bg-white/5 px-3 text-xs hover:bg-white/10" disabled={!yearDraft.trim()||!Number.isSafeInteger(Number(yearDraft))||Number(yearDraft)<0||Number(yearDraft)>MAX_YEAR}>Ir</button>
    <button type="button" aria-label="Próximo ano" className={control} disabled={display.year===MAX_YEAR} onClick={()=>selectYear(display.year+1)}><ChevronRight size={16}/></button>
   </form>
  </section>
  <CalendarCorrespondences clock={clock} fromId={calendar.id} date={date?display:null} gm={gm}/>
 </div>;
}
