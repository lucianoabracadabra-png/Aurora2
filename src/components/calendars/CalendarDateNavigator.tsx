import React,{useEffect,useState} from 'react';
import {CalendarSearch,RotateCcw} from 'lucide-react';
import {ACCORD_SETTLEMENT_DAYS,MAX_YEAR,calendarPeriods,calendarScaleLabels,daysInMonth,formatGameDate,periodName,stepCalendarScale,validGameDate,type CalendarSystem,type GameDate} from '../../utils/campaignClock';

type Props={
 system:CalendarSystem;
 display:GameDate;
 date:GameDate|null;
 accent:string;
 gm?:boolean;
 hasAnchor?:boolean;
 isBrowsingOther:boolean;
 onBrowse:(d:GameDate|null)=>void;
 onApplyCampaignDate?:(d:GameDate)=>void;
};

const stepBtn='h-9 min-w-[28px] sm:min-w-[32px] px-1.5 rounded-lg border border-white/10 bg-white/[.04] hover:bg-white/10 disabled:opacity-25 text-[11px] font-mono text-slate-200 grid place-items-center cursor-pointer transition-colors shrink-0';

export function CalendarDateNavigator({system,display,date,accent,gm,hasAnchor,isBrowsingOther,onBrowse,onApplyCampaignDate}:Props){
 const [open,setOpen]=useState(false);
 const [dayDraft,setDayDraft]=useState(String(display.day));
 const [monthDraft,setMonthDraft]=useState(display.month);
 const [yearDraft,setYearDraft]=useState(String(display.year));

 useEffect(()=>{
  setDayDraft(String(display.day));
  setMonthDraft(display.month);
  setYearDraft(String(display.year));
 },[display.day,display.month,display.year]);

 const labels=calendarScaleLabels(system);
 const accord=system==='accord';
 const prevCycle=stepCalendarScale(display,'cycle',-1,system);
 const prevPeriod=stepCalendarScale(display,'period',-1,system);
 const prevDay=stepCalendarScale(display,'day',-1,system);
 const nextDay=stepCalendarScale(display,'day',1,system);
 const nextPeriod=stepCalendarScale(display,'period',1,system);
 const nextCycle=stepCalendarScale(display,'cycle',1,system);

 const jumpYearNum=Number(yearDraft);
 const jumpDayNum=Number(dayDraft);
 const jumpCandidate={year:jumpYearNum,month:monthDraft,day:jumpDayNum};
 const jumpValid=Boolean(yearDraft.trim()&&dayDraft.trim()&&validGameDate(jumpCandidate,system));
 const monthPeriods=calendarPeriods(system,Number.isSafeInteger(jumpYearNum)&&jumpYearNum>=0?jumpYearNum:display.year);
 const maxMonthDay=daysInMonth(Number.isSafeInteger(jumpYearNum)&&jumpYearNum>=0?jumpYearNum:display.year,monthDraft,system)||36;

 const shiftOneYear=(delta:-1|1)=>{
  const targetYear=display.year+delta;
  if(!Number.isSafeInteger(targetYear)||targetYear<0||targetYear>MAX_YEAR)return;
  const periods=calendarPeriods(system,targetYear);
  const m=periods.includes(display.month)?display.month:periods[0];
  onBrowse({year:targetYear,month:m,day:Math.min(display.day,daysInMonth(targetYear,m,system))});
 };

 const compactDate=system==='light'
  ?`${display.day} ${periodName(display.month,system)} · ${display.year.toLocaleString('pt-BR')}`
  :system==='tears'
  ?`${display.day} ${periodName(display.month,system)} · ${display.year}`
  :formatGameDate(display,system);

 return <div className="space-y-2">
  <div className="flex items-center gap-1" role="group" aria-label="Navegação de data">
   <button type="button" className={stepBtn} disabled={!prevCycle} onClick={()=>prevCycle&&onBrowse(prevCycle)} aria-label={`Recuar 1 ${labels.cycle}`} title={`Recuar 1 ${labels.cycle}`}>&laquo;&lsaquo;</button>
   <button type="button" className={stepBtn} disabled={!prevPeriod} onClick={()=>prevPeriod&&onBrowse(prevPeriod)} aria-label={`Recuar 1 ${labels.period}`} title={`Recuar 1 ${labels.period}`}>&laquo;</button>
   <button type="button" className={stepBtn} disabled={!prevDay} onClick={()=>prevDay&&onBrowse(prevDay)} aria-label={`Recuar 1 ${labels.day}`} title={`Recuar 1 ${labels.day}`}>&lsaquo;</button>

   <button type="button" aria-expanded={open} aria-label={`Ir para data específica (${compactDate})`} title="Ir para data" onClick={()=>setOpen(v=>!v)} className="flex-1 min-w-0 min-h-9 rounded-lg border px-2 py-1 text-center cursor-pointer transition-colors hover:bg-white/[.08] flex items-center justify-center gap-1.5" style={{borderColor:open?accent:'rgba(255,255,255,0.14)',background:open?accent+'18':'rgba(255,255,255,0.04)'}}>
    <CalendarSearch size={13} className="shrink-0 opacity-75" style={{color:accent}}/>
    <span className="truncate text-xs font-medium text-slate-100">{compactDate}</span>
    <span className="sr-only">Ir para data</span>
   </button>

   <button type="button" className={stepBtn} disabled={!nextDay} onClick={()=>nextDay&&onBrowse(nextDay)} aria-label={`Avançar 1 ${labels.day}`} title={`Avançar 1 ${labels.day}`}>&rsaquo;</button>
   <button type="button" className={stepBtn} disabled={!nextPeriod} onClick={()=>nextPeriod&&onBrowse(nextPeriod)} aria-label={`Avançar 1 ${labels.period}`} title={`Avançar 1 ${labels.period}`}>&raquo;</button>
   <button type="button" className={stepBtn} disabled={!nextCycle} onClick={()=>nextCycle&&onBrowse(nextCycle)} aria-label={`Avançar 1 ${labels.cycle}`} title={`Avançar 1 ${labels.cycle}`}>&rsaquo;&raquo;</button>
  </div>

  {open&&<form className="rounded-xl border border-white/10 bg-black/35 p-2.5 space-y-2" onSubmit={e=>{e.preventDefault();if(jumpValid){onBrowse(jumpCandidate);setOpen(false)}}}>
   <div className="grid grid-cols-3 gap-1.5">
    {accord&&monthDraft===0?(
     <select aria-label="Consultar dia de acerto" className="min-w-0 min-h-9 rounded-lg border border-white/10 px-2 bg-black/40 text-xs text-slate-100" value={dayDraft} onChange={e=>setDayDraft(e.target.value)}>
      {ACCORD_SETTLEMENT_DAYS.slice(0,maxMonthDay).map((item,i)=><option key={item.name} value={String(i+1)}>{item.name}</option>)}
     </select>
    ):(
     <input type="number" min={1} max={maxMonthDay} aria-label="Consultar dia" className="min-w-0 min-h-9 rounded-lg border border-white/10 px-2 bg-black/40 text-xs tabular-nums text-slate-100" value={dayDraft} onChange={e=>setDayDraft(e.target.value)} placeholder="Dia"/>
    )}
    <select aria-label={system==='light'?'Consultar arco':system==='tears'?'Consultar lunação':'Consultar período'} className="min-w-0 min-h-9 rounded-lg border border-white/10 px-2 bg-black/40 text-xs text-slate-100" value={monthDraft} onChange={e=>setMonthDraft(Number(e.target.value))}>
     {monthPeriods.map(m=><option key={m} value={m}>{periodName(m,system)}</option>)}
    </select>
    <input type="number" min={0} max={MAX_YEAR} aria-label="Consultar ano" className="min-w-0 min-h-9 rounded-lg border border-white/10 px-2 bg-black/40 text-xs tabular-nums text-slate-100" value={yearDraft} onChange={e=>setYearDraft(e.target.value)} placeholder="Ano"/>
   </div>
   <div className="flex items-center gap-1.5">
    <button type="button" disabled={display.year===0} onClick={()=>shiftOneYear(-1)} className="min-h-9 rounded-lg border border-white/10 bg-white/[.04] hover:bg-white/10 disabled:opacity-30 px-2.5 text-[11px] text-slate-300 cursor-pointer">−1 ano</button>
    <button type="submit" disabled={!jumpValid} className="flex-1 min-h-9 rounded-lg border border-white/15 bg-white/10 hover:bg-white/20 disabled:opacity-30 text-xs font-medium text-white cursor-pointer">Ir para data</button>
    <button type="button" disabled={display.year===MAX_YEAR} onClick={()=>shiftOneYear(1)} className="min-h-9 rounded-lg border border-white/10 bg-white/[.04] hover:bg-white/10 disabled:opacity-30 px-2.5 text-[11px] text-slate-300 cursor-pointer">+1 ano</button>
   </div>
  </form>}

  {isBrowsingOther&&<div className="flex flex-wrap gap-2">
   <button type="button" className="flex-1 min-h-9 rounded-xl border border-white/10 bg-white/[.04] hover:bg-white/10 px-2.5 text-xs text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer" onClick={()=>onBrowse(null)}>
    <RotateCcw size={12}/>{date?'Voltar à data atual':'Voltar ao exemplo'}
   </button>
   {gm&&onApplyCampaignDate&&hasAnchor&&<button type="button" className="flex-1 min-h-9 rounded-xl border border-amber-400/35 bg-amber-500/15 hover:bg-amber-500/25 px-2.5 text-xs font-medium text-amber-100 cursor-pointer" onClick={()=>onApplyCampaignDate(display)}>
    Definir como hoje
   </button>}
  </div>}
 </div>;
}
