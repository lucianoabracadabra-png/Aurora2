import React,{useState} from 'react';
import {ChevronLeft,ChevronRight} from 'lucide-react';
import {REGENCIES} from '../../data/ehimErimCards';
import {regencyOfDay} from '../../utils/ehimErim';
import {LIGHT_ARCS} from '../../utils/celestialCalendar';
import {calendarPeriods,dayNumber,daysInMonth,type GameDate} from '../../utils/campaignClock';

const COLORS={'Fogo':'#c4785a','Água':'#6b9ac4','Terra':'#8fa876','Ar':'#a58cc4'};
const point=(r:number,deg:number)=>{const a=(deg-90)*Math.PI/180;return (200+r*Math.cos(a)).toFixed(2)+' '+(200+r*Math.sin(a)).toFixed(2)};
const wedge=(from:number,to:number,outer:number,inner:number)=>`M${point(outer,from)}A${outer} ${outer} 0 0 1 ${point(outer,to)}L${point(inner,to)}A${inner} ${inner} 0 0 0 ${point(inner,from)}Z`;
const button='min-h-11 min-w-11 rounded-xl border border-white/10 bg-white/[.04] grid place-items-center cursor-pointer';

export function EhimErimApp({date,provisional}:{date:GameDate|null;provisional?:boolean}){
 let today:number|null=null,day=0;
 if(date){
  const length=calendarPeriods('light',date.year).reduce((n,m)=>n+daysInMonth(date.year,m,'light'),0);
  day=dayNumber(date,'light')-dayNumber({year:date.year,month:1,day:1},'light')+1;
  today=regencyOfDay(day,length);
 }
 const [picked,setPicked]=useState<number|null>(null);
 const index=picked??today??0;
 const [region,title,card,element,effective]=REGENCIES[index];
 const step=(d:number)=>setPicked((index+d+72)%72);
 return <div data-calendar-app="ehim-erim" className="space-y-3">
  <svg viewBox="0 0 400 400" className="w-full max-w-md mx-auto touch-manipulation" role="img" aria-label="Anel das 72 regências">
   {REGENCIES.map(([r,t],i)=><path key={i} d={wedge(i*5+.5,i*5+4.5,i===index?198:192,160)} fill={COLORS[r]} fillOpacity={i===index?1:t==='?'?.18:.55} stroke={i===today?'#fcd34d':'none'} strokeWidth={3} className="cursor-pointer" onClick={()=>setPicked(i)}><title>{t}</title></path>)}
   {LIGHT_ARCS.map((a,i)=><g key={a.name}><path d={wedge(i*45+.5,i*45+44.5,152,128)} fill="#fff" fillOpacity={Math.floor(index/9)===i?.16:.05}/><text x={point(140,i*45+22.5).split(' ')[0]} y={point(140,i*45+22.5).split(' ')[1]} textAnchor="middle" dominantBaseline="middle" fontSize="11" fill="#e2e8f0">{a.name}</text></g>)}
   <text x="200" y="182" textAnchor="middle" fontSize="15" fill="#94a3b8">{region}</text>
   <text x="200" y="218" textAnchor="middle" fontSize="38" fontFamily="Georgia,serif" fill="#f8fafc">{card}</text>
  </svg>
  <div className="flex items-center gap-2">
   <button type="button" className={button} aria-label="Regência anterior" onClick={()=>step(-1)}><ChevronLeft size={18}/></button>
   <select aria-label="Regência" className="flex-1 min-w-0 min-h-11 rounded-xl border border-white/10 bg-black/40 px-2 text-sm" value={index} onChange={e=>setPicked(Number(e.target.value))}>
    {REGENCIES.map(([r,t],i)=><option key={i} value={i}>{i+1}. {t} ({r})</option>)}
   </select>
   <button type="button" className={button} aria-label="Próxima regência" onClick={()=>step(1)}><ChevronRight size={18}/></button>
  </div>
  <section className="rounded-2xl border border-white/10 bg-black/20 p-4" style={{borderColor:COLORS[region]}} aria-live="polite">
   <h3 className="text-xl text-slate-100 font-serif">{title}</h3>
   <p className="text-sm text-slate-400">{element}, dias {index*5+1} a {index*5+5} depois de Babsin</p>
   {effective&&<p className="text-sm text-slate-200 mt-2">Bônus sugerido: {effective}. O mestre decide se aplica.</p>}
  </section>
  <p className="text-xs text-slate-400">{!date?'Sem data publicada no calendário da Luz.':today===null?`Hoje é o dia ${day} de Babsin.`:`Hoje rege: ${REGENCIES[today][1]}.`} {date&&provisional?' Data de Referência.':''} A ordem das regências é provisória.</p>
  {picked!==null&&<button type="button" className={button+' w-full text-sm'} onClick={()=>setPicked(null)}>Voltar a hoje</button>}
 </div>
}
