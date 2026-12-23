import React,{useEffect,useState} from 'react';
import {ChevronLeft,ChevronRight,Clock3,Orbit,Sun,RotateCcw} from 'lucide-react';
import {calendarPeriods,dayNumber,daysInMonth,formatGameDate,formatGameTime,MAX_YEAR,shiftCalendarPeriod,type CalendarDefinition,type GameDate} from '../../utils/campaignClock';
import {LIGHT_ARCS,LIGHT_PHASES,TEAR_MONTHS,TEAR_MEANINGS,TEAR_PHASES,TEAR_LEAP_POSITIONS,TEAR_ALIGNMENT_DAYS,TEAR_CONFIGURATION_DAYS,TEAR_SUNSET_MINUTE,celestialPhase,phaseWindows,simulatedCrystalAngles,tearCyclePosition,tearIntercalary,doramPosition} from '../../utils/celestialCalendar';

type Props={system:'light'|'tears';calendar:CalendarDefinition;date:GameDate|null;minute:number};
const panel='rounded-2xl border border-white/10 bg-black/20 p-3 sm:p-4';
const control='min-h-11 min-w-11 rounded-xl border border-white/10 bg-white/[.04] hover:bg-white/10 disabled:opacity-25 grid place-items-center cursor-pointer';
const yearFormat=(n:number)=>n.toLocaleString('pt-BR');
const sameDate=(a:GameDate|null,b:GameDate)=>!!a&&a.year===b.year&&a.month===b.month&&a.day===b.day;

function MoonDisc({phase,size=26}: {phase:number;size?:number}){
 const shadow='#18172d', light='#d8d4ed';
 const waxing=phase<4, quarter=phase===2||phase===6, crescent=phase===1||phase===7;
 const base=phase===0||crescent?shadow:phase===4?light:waxing?'linear-gradient(90deg, '+shadow+' 50%, '+light+' 50%)':'linear-gradient(90deg, '+light+' 50%, '+shadow+' 50%)';
 return <span aria-hidden="true" className="relative block rounded-full shrink-0 overflow-hidden border border-violet-200/25" style={{width:size,height:size,background:base,boxShadow:phase===4?'0 0 14px #c4b5fd50':undefined}}>
  {phase!==0&&phase!==4&&!quarter&&<span className="absolute top-0 h-full rounded-full" style={{width:'70%',left:crescent?(waxing?'30%':'0%'):'15%',background:light,clipPath:crescent?(waxing?'ellipse(38% 52% at 100% 50%)':'ellipse(38% 52% at 0% 50%)'):undefined}}/>}
 </span>;
}

function OrbitalScene({ordinal,phase,fraction}:{ordinal:number;phase:number;fraction:number}){
 const a=simulatedCrystalAngles(ordinal,fraction);
 const center=(degrees:number,rx:number,ry:number)=>({left:(50+rx*Math.cos(degrees*Math.PI/180))+'%',top:(50+ry*Math.sin(degrees*Math.PI/180))+'%'});
 return <div className="relative mx-auto w-full max-w-[290px] h-[152px]" role="img" aria-label="Simulação de Lúnasa, Yacy e Uyara em órbitas opostas">
  <div className="absolute inset-x-[15%] top-[19%] bottom-[19%] rounded-[50%] border border-cyan-200/25 -rotate-12"/>
  <div className="absolute inset-x-[4%] top-[8%] bottom-[8%] rounded-[50%] border border-violet-300/25 rotate-12 border-dashed"/>
  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"><MoonDisc phase={phase} size={70}/></div>
  <div className="absolute -translate-x-1/2 -translate-y-1/2" style={center(a.yacy,34,27)}><div className="size-4 rounded-full bg-cyan-200 shadow-[0_0_16px_#67e8f9] border border-white/60"/></div>
  <div className="absolute -translate-x-1/2 -translate-y-1/2" style={center(a.uyara,44,37)}><div className="size-5 rounded-full bg-[#39304c] border border-violet-400 shadow-[0_0_12px_#a78bfa80]"/></div>
 </div>;
}

export function CelestialCalendarApp({system,calendar,date,minute}:Props){
 const solar=system==='light', accent=solar?'#fcd34d':'#c4b5fd';
 const sample:GameDate=solar?{year:4_603_218_472,month:1,day:1}:{year:3,month:1,day:1};
 const [browse,setBrowse]=useState<GameDate|null>(null);
 const display=browse??date??sample;
 const [yearDraft,setYearDraft]=useState(String(display.year));
 useEffect(()=>setBrowse(null),[calendar.id,date?.year,date?.month,date?.day]);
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
 const selectPeriod=(m:number)=>setBrowse({year:display.year,month:m,day:1});
 const selectYear=(y:number)=>{if(Number.isSafeInteger(y)&&y>=0&&y<=MAX_YEAR){const month=Math.min(display.month,calendarPeriods(system,y).length);setBrowse({year:y,month,day:Math.min(display.day,daysInMonth(y,month,system))})}};
 const chooseDay=(d:number)=>setBrowse({...display,day:d});
 const isCurrent=!browse&&!!date||sameDate(date,display);
 const cyclePosition=solar?doramPosition(display.year):tearCyclePosition(display.year);
 const cycleSize=solar?32:19;
 const cycleStart=display.year-cyclePosition+1;
 const doramAngle=(cyclePosition-1+(dayInYear-1)/yearLength)*Math.PI*2/32;
 const lunarFraction=isCurrent?((minute-TEAR_SUNSET_MINUTE+1440)%1440)/1440:.5;
 const alignmentPhase=((ordinal%TEAR_CONFIGURATION_DAYS+lunarFraction)/TEAR_ALIGNMENT_DAYS)%1;
 const nextAlignment=(1-alignmentPhase)*TEAR_ALIGNMENT_DAYS;
 const label=solar?LIGHT_ARCS[display.month-1].name:TEAR_MONTHS[display.month-1];
 const currentLabel=date?formatGameDate(date,system):'Época não sincronizada';
 const activeStyle={borderColor:accent,color:accent,background:accent+'20'};
 const dayButton=(n:number)=>{const p=celestialPhase(display.year,display.month,n,system);return <button key={n} type="button" aria-label={'Dia '+n+' · '+phases[p].name} aria-pressed={display.day===n} aria-current={sameDate(date,{...display,day:n})?'date':undefined} onClick={()=>chooseDay(n)} className="min-h-10 flex flex-col items-center justify-center gap-0.5 rounded-xl border border-white/5 bg-white/[.035] hover:bg-white/10 text-xs tabular-nums" style={display.day===n?activeStyle:undefined}>{!solar&&<MoonDisc phase={p} size={15}/>}<span>{n}</span></button>};
 return <div data-calendar-app={solar?'luz':'lagrima'} className="space-y-3" style={{'--calendar-accent':accent} as React.CSSProperties}>
  <section className={panel+' overflow-hidden space-y-3'} style={{background:solar?'radial-gradient(ellipse at 50% 0%, #a76b242f, transparent 70%), #120e12':'radial-gradient(ellipse at 48% 0%, #5b408c4a, transparent 75%), #0d0b1c'}}>
   <div className="flex justify-between gap-2 items-start"><div className="min-w-0">
    <div className="text-[11px] text-slate-400">{!date?'Época não sincronizada':browse&&!isCurrent?'Data em consulta':calendar.provisional?'Data de referência provisória':solar?'Ano da Luz':'Ano das Lágrimas'}</div>
    <div className="font-light text-xl sm:text-2xl tracking-tight break-words" style={{color:accent}}>{yearFormat(display.year)} <span className="text-sm">{solar?'da Luz':'das Lágrimas'}</span></div>
    <div className="text-sm text-white font-medium">{display.day} {label} · {phases[phase].name}</div>
    <div className="text-xs text-slate-400">{phases[phase].meaning}{!solar?' · '+TEAR_PHASES[phase].phase:''}</div>
   </div><span className="shrink-0 flex gap-1 items-center font-mono text-xs text-slate-300"><Clock3 size={13}/><span title="Hora do relógio da campanha">{formatGameTime(minute)}</span></span></div>
   {solar?<div className="mx-auto relative w-full max-w-[260px] aspect-square select-none" aria-label="Roda dos oito Arcos">
    <div className="absolute inset-[14%] rounded-full border border-amber-200/20" style={{background:'conic-gradient(from -22.5deg,'+LIGHT_ARCS.map((_,i)=>(i===display.month-1?'#e6b451bb':i<4?'#99641b40':'#79513a40')+' '+i*45+'deg '+(i+1)*45+'deg').join(',')+')'}}/>
    <div className="absolute inset-[23%] rounded-full border border-amber-200/20 bg-[#161017] grid place-items-center">
     <div className="absolute inset-[7%] rounded-full border border-dashed border-orange-300/25"/><div className="absolute -translate-x-1/2 -translate-y-1/2 size-3.5 rounded-full bg-orange-200 border border-yellow-100 shadow-[0_0_12px_#fb923c]" style={{left:(50+43*Math.sin(doramAngle))+'%',top:(50-43*Math.cos(doramAngle))+'%'}} title="Segundo sol · posição teórica no ciclo Doram"/><div className="text-center"><Sun size={40} strokeWidth={1.2} className="mx-auto text-amber-300 drop-shadow-[0_0_15px_#fbbf24aa]"/><div className="text-xs text-amber-100 mt-2">Babsin</div><div className="text-[10px] text-slate-400">{dayInYear} / {yearLength}</div></div>
    </div>
    {LIGHT_ARCS.map((arc,i)=>{const q=i*Math.PI/4;return <button type="button" key={arc.name} onClick={()=>selectPeriod(i+1)} aria-label={'Arco '+arc.name+' · '+arc.meaning} aria-pressed={display.month===i+1} className="absolute -translate-x-1/2 -translate-y-1/2 min-w-11 min-h-10 px-1.5 rounded-xl border border-amber-200/15 bg-[#211815] text-[11px] font-medium hover:bg-amber-900" style={{left:(50+39*Math.sin(q))+'%',top:(50-39*Math.cos(q))+'%',...(display.month===i+1?activeStyle:{})}}>{arc.name}</button>})}
   </div>:<><OrbitalScene ordinal={ordinal} phase={phase} fraction={lunarFraction}/>
     <div className="grid grid-cols-3 gap-2 text-center text-xs"><div className="text-cyan-200"><span className="inline-block size-2 rounded-full bg-cyan-200 mr-1"/>Yacy <div className="text-slate-400">13 dias</div></div><div className="text-violet-100">Lúnasa <div className="text-slate-400">29,53 dias</div></div><div className="text-violet-300"><span className="inline-block size-2 rounded-full bg-violet-500 mr-1"/>Uyara <div className="text-slate-400">21 dias</div></div></div>
     <div className="text-center text-[11px] text-violet-200/75">Próximo alinhamento teórico: {nextAlignment.toFixed(1).replace('.',',')} d · simulação</div>
   </>}
   <div className="flex items-center justify-between gap-2 text-xs border-t border-white/10 pt-3"><span className="text-slate-400">{!date?'Exemplo de calendário · sem âncora publicada':browse&&!isCurrent?'Hoje: '+currentLabel:solar?'8 Arcos · 24 fases · segundo sol teórico':'Pôr do sol · referência 18:00'}</span>{browse&&<button type="button" onClick={()=>setBrowse(null)} className="shrink-0 flex gap-1 items-center border border-white/10 rounded-lg px-2 py-1.5 text-xs hover:bg-white/10"><RotateCcw size={12}/>{date?'Hoje':'Exemplo'}</button>}</div>
  </section>

  <section className={panel+' space-y-3'}>
   <div className="flex items-center gap-2">
    <button type="button" aria-label="Período anterior" className={control} disabled={!previous} onClick={()=>previous&&setBrowse({...previous,day:1})}><ChevronLeft size={18}/></button>
    <div className="text-center flex-1 min-w-0"><div className="font-semibold" style={{color:accent}}>{label}</div><div className="text-xs text-slate-400">{solar?LIGHT_ARCS[display.month-1].meaning:TEAR_MEANINGS[display.month-1]} · {count} dias</div></div>
    <button type="button" aria-label="Próximo período" className={control} disabled={!next} onClick={()=>next&&setBrowse({...next,day:1})}><ChevronRight size={18}/></button>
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
   <div className="flex items-center gap-2"><Orbit size={18} style={{color:accent}}/><div className="flex-1"><div className="font-semibold text-sm">{solar?'Doram · ciclo de 32 anos':'Ciclo lunissolar · 19 anos'}</div><div className="text-xs text-slate-400">{solar?'Ano '+cyclePosition+' de 32 · fase solar não calibrada':tearIntercalary(display.year)?'Ano intercalar · 13 lunações':'Ano comum · 12 lunações'}</div></div></div>
   <div className={'grid gap-1.5 '+(solar?'grid-cols-8':'grid-cols-5')} aria-label={solar?'Anos do Doram teórico':'Anos do ciclo lunissolar'}>
    {Array.from({length:cycleSize},(_,i)=>{const y=cycleStart+i,leap=!solar&&TEAR_LEAP_POSITIONS.some(p=>p===i+1);return <button key={i} type="button" disabled={y<0||y>MAX_YEAR} onClick={()=>selectYear(y)} aria-pressed={i+1===cyclePosition} aria-label={'Ano '+yearFormat(y)+(leap?' · intercalar':'')} className="min-h-10 rounded-lg border border-white/10 bg-white/[.025] disabled:opacity-25 text-xs tabular-nums hover:bg-white/10" style={i+1===cyclePosition?activeStyle:leap?{background:'#a78bfa13',borderColor:'#a78bfa50',color:'#ddd6fe'}:undefined}>{i+1}{leap&&<span className="block text-[9px]">+1</span>}</button>})}
   </div>
   <form className="flex gap-2" onSubmit={e=>{e.preventDefault();if(yearDraft.trim())selectYear(Number(yearDraft))}}>
    <button type="button" aria-label="Ano anterior" className={control} disabled={display.year===0} onClick={()=>selectYear(display.year-1)}><ChevronLeft size={16}/></button>
    <input aria-label="Consultar ano" value={yearDraft} onChange={e=>setYearDraft(e.target.value)} type="number" min={0} max={MAX_YEAR} className="flex-1 min-w-0 min-h-11 rounded-xl border border-white/10 bg-black/30 px-2 text-sm tabular-nums"/>
    <button type="submit" className="min-h-11 rounded-xl border border-white/10 bg-white/5 px-3 text-xs hover:bg-white/10" disabled={!yearDraft.trim()||!Number.isSafeInteger(Number(yearDraft))||Number(yearDraft)<0||Number(yearDraft)>MAX_YEAR}>Ir</button>
    <button type="button" aria-label="Próximo ano" className={control} disabled={display.year===MAX_YEAR} onClick={()=>selectYear(display.year+1)}><ChevronRight size={16}/></button>
   </form>
   <div className="text-xs text-slate-400">{solar?'O Doram é uma referência de navegação a partir do ano zero da Luz; a conjunção real aguarda uma âncora.':'Modelo orbital ilustrativo · alinhamento longitudinal a cada ~'+TEAR_ALIGNMENT_DAYS.toFixed(2).replace('.',',')+' dias; configuração relativa em '+TEAR_CONFIGURATION_DAYS+' dias. Não prevê eclipses sem uma época calibrada.'}</div>
  </section>
 </div>;
}
