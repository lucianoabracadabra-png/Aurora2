import React,{useEffect,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight,ChevronDown,RotateCcw} from 'lucide-react';
import {EhimSky,ConstellationGlyph,skyKey} from './EhimSky';
import {SKY,RELATIONS} from '../../data/ehimErimSky';
import {RegencyCard} from './RegencyCard';
import {REGENCIES} from '../../data/ehimErimCards';
import {regencyOfDay} from '../../utils/ehimErim';
import {LIGHT_ARCS} from '../../utils/celestialCalendar';
import {calendarPeriods,dayNumber,daysInMonth,type GameDate} from '../../utils/campaignClock';

const REGIONS=['Fogo','Água','Terra','Ar'] as const;
const COLORS={'Fogo':'#e08a63','Água':'#69a8dc','Terra':'#93b877','Ar':'#b196dc'};
const GOLD='#d9bd7c';
const xy=(r:number,deg:number)=>{const a=(deg-90)*Math.PI/180;return [+(200+r*Math.cos(a)).toFixed(2),+(200+r*Math.sin(a)).toFixed(2)]};
const wedge=(from:number,to:number,outer:number,inner:number)=>`M${xy(outer,from)}A${outer} ${outer} 0 0 1 ${xy(outer,to)}L${xy(inner,to)}A${inner} ${inner} 0 0 0 ${xy(inner,from)}Z`;
/** Arco de texto; na metade de baixo corre ao contrário para não ficar de cabeça para baixo. */
const label=(from:number,to:number,r:number)=>{const flip=(from+to)/2>90&&(from+to)/2<270;const R=flip?r+3:r-3;return `M${xy(R,flip?to:from)}A${R} ${R} 0 0 ${flip?0:1} ${xy(R,flip?from:to)}`};
const STARS=Array.from({length:70},(_,i)=>[...xy(14+(i*47)%92,(i*137.5)%360),i%9===0?1.3:.6]);
const round='h-12 w-12 shrink-0 rounded-full border border-[#d9bd7c]/25 bg-white/[.03] text-[#d9bd7c] grid place-items-center cursor-pointer transition-colors hover:bg-[#d9bd7c]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d9bd7c]';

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
 const color=COLORS[region],joker=title==='?',arc=Math.floor(index/9);
 const sky=skyKey(index),stars=sky?SKY[sky]:null;
 const links=RELATIONS.filter(([a,b])=>a===sky||b===sky).map(([a,b,type])=>({type,i:REGENCIES.findIndex((_,n)=>skyKey(n)===(a===sky?b:a))}));
 const details=useRef<HTMLElement>(null);
 const [mode,setMode]=useState<'anel'|'ceu'>('anel');
 const step=(d:number)=>setPicked(prev=>(((prev??today??0)+d)%72+72)%72);
 const mid=index*5+2.5;

 // Continuous rotation angle so wrap-around (71 -> 0) turns smoothly like a vault dial.
 const [dialDeg,setDialDeg]=useState(mid);
 const dialDegRef=useRef(mid);
 useEffect(()=>{
  const prev=dialDegRef.current;
  const mod=((prev%360)+360)%360;
  const delta=((mid-mod+540)%360)-180;
  const next=prev+delta;
  dialDegRef.current=next;
  setDialDeg(next);
 },[mid]);

 const dialRef=useRef<HTMLDivElement>(null);
 const wheelAcc=useRef(0);
 const dragRef=useRef<{active:boolean;moved:boolean;lastAngle:number;accDeg:number;startIdx:number}>({active:false,moved:false,lastAngle:0,accDeg:0,startIdx:0});
 const suppressClick=useRef(false);

 useEffect(()=>{
  const el=dialRef.current;
  if(!el)return;
  const onWheel=(e:WheelEvent)=>{
   e.preventDefault();
   const raw=Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX;
   if(!raw)return;
   wheelAcc.current+=raw;
   const threshold=42;
   if(Math.abs(wheelAcc.current)>=threshold){
    const steps=Math.trunc(wheelAcc.current/threshold);
    wheelAcc.current-=steps*threshold;
    const clamped=Math.max(-4,Math.min(4,steps));
    if(clamped)step(clamped);
   }
  };
  el.addEventListener('wheel',onWheel,{passive:false});
  return()=>el.removeEventListener('wheel',onWheel);
 },[today,mode]);

 const pointerAngle=(clientX:number,clientY:number)=>{
  const rect=dialRef.current?.getBoundingClientRect();
  if(!rect)return 0;
  return Math.atan2(clientY-(rect.top+rect.height/2),clientX-(rect.left+rect.width/2))*180/Math.PI;
 };

 const onPointerDown=(e:React.PointerEvent<HTMLDivElement>)=>{
  if(e.button!==0&&e.pointerType==='mouse')return;
  dragRef.current={active:true,moved:false,lastAngle:pointerAngle(e.clientX,e.clientY),accDeg:0,startIdx:index};
 };
 const onPointerMove=(e:React.PointerEvent<HTMLDivElement>)=>{
  const d=dragRef.current;
  if(!d.active)return;
  const a=pointerAngle(e.clientX,e.clientY);
  let delta=((a-d.lastAngle+540)%360)-180;
  d.lastAngle=a;
  d.accDeg+=delta;
  if(!d.moved&&Math.abs(d.accDeg)>3.5){
   d.moved=true;
   suppressClick.current=true;
   try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}
  }
  if(d.moved){
   const offset=Math.round(d.accDeg/5);
   setPicked((((d.startIdx+offset)%72)+72)%72);
  }
 };
 const endDrag=(e:React.PointerEvent<HTMLDivElement>)=>{
  if(dragRef.current.moved){
   try{e.currentTarget.releasePointerCapture(e.pointerId)}catch{}
   window.setTimeout(()=>{suppressClick.current=false},40);
  }
  dragRef.current.active=false;
 };

 return <div data-calendar-app="ehim-erim" className="mx-auto max-w-md space-y-4">
  <div className="flex justify-center gap-2" role="group" aria-label="Visualização">
   {([['anel','Anel'],['ceu','Céu']] as const).map(([m,t])=><button key={m} type="button" aria-pressed={mode===m} onClick={()=>setMode(m)} className={'min-h-11 cursor-pointer rounded-full border border-[#d9bd7c]/30 px-6 text-sm '+(mode===m?'bg-[#d9bd7c] text-[#0b1020]':'text-[#d9bd7c]')}>{t}</button>)}
  </div>
  {mode==='ceu'?<EhimSky index={index} colors={COLORS} onPick={setPicked} onDetails={()=>details.current?.scrollIntoView({behavior:'smooth'})}/>:<div ref={dialRef} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerCancel={endDrag} className="relative rounded-[2rem] border border-[#d9bd7c]/15 p-2 select-none touch-none cursor-grab active:cursor-grabbing" style={{background:'radial-gradient(circle at 50% 45%,#18233f,#0a0f1e 68%,#070a14)'}}>
  <svg viewBox="0 0 400 400" className="block w-full" role="img" aria-label={`Anel das 72 regências. Selecionada: ${title}`}>
   <defs><radialGradient id="ehim-halo"><stop offset="0" stopColor={color} stopOpacity=".38"/><stop offset="1" stopColor={color} stopOpacity="0"/></radialGradient></defs>
   {[197,157,131,112].map(r=><circle key={r} cx="200" cy="200" r={r} fill="none" stroke={GOLD} strokeOpacity=".22" strokeWidth=".7"/>)}
   {Array.from({length:72},(_,i)=>{const [a,b]=xy(197,i*5),[c,d]=xy(i%9===0?188:193,i*5);return <line key={i} x1={a} y1={b} x2={c} y2={d} stroke={GOLD} strokeOpacity={i%9===0?.8:.3} strokeWidth=".8"/>})}
   {STARS.map(([x,y,r],i)=><circle key={i} cx={x} cy={y} r={r} fill="#e8edff" opacity={.18+(i%5)*.09}/>)}
   <circle cx="200" cy="200" r="100" fill="url(#ehim-halo)"/>
   {REGIONS.map((r,i)=><g key={r}><path d={wedge(i*90+1,i*90+89,161,159)} fill={COLORS[r]}/><path id={'ehim-region-'+i} d={label(i*90+10,i*90+80,121.5)} fill="none"/><text fontSize="9.5" letterSpacing="5" fill={COLORS[r]} opacity={r===region?1:.55}><textPath href={'#ehim-region-'+i} startOffset="50%" textAnchor="middle">{r.toUpperCase()}</textPath></text></g>)}
   {REGENCIES.map(([r,t],i)=>{const on=i===index;return <g key={i} className="cursor-pointer" onClick={()=>{if(!suppressClick.current)setPicked(i)}}><title>{t}</title>
    <path d={wedge(i*5,i*5+5,197,160)} fill="transparent"/>
    <path d={wedge(i*5+.9,i*5+4.1,on?190:184,166)} fill={COLORS[r]} fillOpacity={on?1:t==='?'?.04:Math.floor(i/9)===arc?.55:.26} stroke={on?'#fff7df':COLORS[r]} strokeOpacity={on?1:.55} strokeWidth={on?1.2:.6} strokeDasharray={t==='?'&&!on?'2 1.6':undefined} style={{transition:'fill-opacity .2s'}}/>
   </g>})}
   {LIGHT_ARCS.map((a,i)=><g key={a.name} className="cursor-pointer" onClick={()=>{if(!suppressClick.current)setPicked(i*9)}}><path d={wedge(i*45+.6,i*45+44.4,155,133)} fill={GOLD} fillOpacity={i===arc?.17:.035}/><path id={'ehim-arc-'+i} d={label(i*45+2,i*45+43,144)} fill="none"/><text fontSize="10.5" fontFamily="Georgia,serif" letterSpacing="1.2" fill={i===arc?'#fff2cf':'#aeb6cd'}><textPath href={'#ehim-arc-'+i} startOffset="50%" textAnchor="middle">{a.name}</textPath></text></g>)}
   <g style={{transform:`rotate(${dialDeg}deg)`,transformOrigin:'200px 200px',transition:'transform .18s cubic-bezier(.2,.8,.2,1)'}} pointerEvents="none">
    <circle cx="200" cy="200" r="106" fill="none" stroke={GOLD} strokeOpacity=".22" strokeWidth="1" strokeDasharray="2 7.25"/>
    <line x1="200" y1="88" x2="200" y2="105" stroke="#fff2cf" strokeWidth="1.4" strokeOpacity=".75"/>
    <circle cx="200" cy="88" r="2.8" fill="#fff2cf"/>
   </g>
   {today!==null&&(()=>{const [x,y]=xy(194,today*5+2.5);return <g pointerEvents="none"><circle cx={x} cy={y} r="7" fill="#ffd36b" opacity=".25"/><circle cx={x} cy={y} r="3.2" fill="#ffdf8f"/></g>})()}
   <g textAnchor="middle" fontFamily="Georgia,serif" pointerEvents="none">
    <text x="200" y="167" fontSize="9" letterSpacing="4" fill="#97a0bb">REGÊNCIA</text>
    <text x="200" y="216" fontSize="50" fill="#fbf4e2">{card}</text>
    <text x="200" y="240" fontSize="11" fill={GOLD}>{index+1} de 72</text>
   </g>
  </svg>
  <p className="text-center text-[10px] tracking-wide text-[#d9bd7c]/60 pb-1">Role ou arraste o disco para girar</p>
  </div>}

  <section ref={details} className="overflow-hidden rounded-3xl border border-[#d9bd7c]/15 bg-white/[.025]" style={{borderTopColor:color}} aria-live="polite">
   <div className="mx-auto w-3/5 pt-4"><RegencyCard key={index} title={title} region={region} card={card} color={color} stars={stars}/></div>
   <div className="flex items-center gap-2 p-3">
    <button type="button" className={round} aria-label="Regência anterior" onClick={()=>step(-1)}><ChevronLeft size={20}/></button>
    <label className="relative min-w-0 flex-1 cursor-pointer rounded-xl py-1 text-center focus-within:outline focus-within:outline-2 focus-within:outline-[#d9bd7c]">
     <h3 className="font-serif text-2xl leading-tight text-[#fbf4e2] text-balance">{joker?'Coringa sem nome':title}</h3>
     <span className="mt-1 flex items-center justify-center gap-1 text-xs tracking-wide" style={{color}}>{joker?region:element.split(', ').join(' · ')}<ChevronDown size={13} aria-hidden="true"/></span>
     <select aria-label="Escolher regência" className="absolute inset-0 h-full w-full cursor-pointer bg-[#0a0f1e] text-base text-slate-200 opacity-0" value={index} onChange={e=>setPicked(Number(e.target.value))}>
      {REGIONS.map((r,q)=><optgroup key={r} label={r}>{REGENCIES.slice(q*18,q*18+18).map(([,t],i)=><option key={i} value={q*18+i}>{q*18+i+1}. {t==='?'?'Coringa':t}</option>)}</optgroup>)}
     </select>
    </label>
    <button type="button" className={round} aria-label="Próxima regência" onClick={()=>step(1)}><ChevronRight size={20}/></button>
   </div>
   {stars&&<div className="flex items-center gap-3 border-t border-[#d9bd7c]/10 px-4 py-3">
    <button type="button" onClick={()=>setMode('ceu')} aria-label={`Ver ${stars.nome} no céu`} className="shrink-0 cursor-pointer rounded-xl border border-[#d9bd7c]/20"><ConstellationGlyph data={stars} color={color} className="h-20 w-20"/></button>
    <div className="min-w-0 text-left text-xs text-slate-400">
     <p className="font-serif text-base text-[#fbf4e2]">{stars.nome}</p>
     <p>Grandeza {stars.g}, {stars.s.length} estrelas</p>
     <div className="mt-1 flex flex-wrap gap-1">{links.map(l=><button key={l.i+l.type} type="button" onClick={()=>setPicked(l.i)} className="min-h-9 cursor-pointer rounded-full border border-[#d9bd7c]/20 px-3 text-[#d9bd7c]">{REGENCIES[l.i][1]} ({l.type})</button>)}</div>
    </div>
   </div>}
   <div className="border-t border-[#d9bd7c]/10 px-4 py-4 text-center">
    <h4 className="text-xs text-slate-400">Favorece</h4>
    {effective?<ul className="mt-2 flex flex-wrap justify-center gap-2">{effective.split(/[,;]/).map(x=>x.trim()).filter(Boolean).map(x=><li key={x} className="rounded-full border border-[#d9bd7c]/20 bg-[#d9bd7c]/[.06] px-3 py-1 text-sm text-slate-100 first-letter:uppercase">{x}</li>)}</ul>:<p className="mt-1 text-sm text-slate-300">A definir</p>}
   </div>
   <p className="border-t border-[#d9bd7c]/10 px-4 py-3 text-center font-serif text-sm text-slate-300">Arco {LIGHT_ARCS[arc].name}, fase {['En','Reth','Un'][Math.floor(index%9/3)]} <span className="block mt-1 text-xs text-slate-400">Dias {index*5+1} a {index*5+5} depois de Babsin</span></p>
  </section>

  {picked!==null&&picked!==today&&today!==null&&<button type="button" onClick={()=>setPicked(null)} className="mx-auto flex min-h-11 items-center gap-2 px-4 text-sm text-[#d9bd7c] cursor-pointer"><RotateCcw size={15}/>Voltar à regência de hoje</button>}
  <p className="text-center text-xs text-slate-500">{!date?'Sem data publicada no calendário da Luz.':today===null?`Hoje é o dia ${day} de Babsin.`:`Hoje: ${REGENCIES[today][1]==='?'?'Coringa':REGENCIES[today][1]}.`}{date&&provisional?' Data de Referência.':''} Ordem provisória.</p>
 </div>
}
