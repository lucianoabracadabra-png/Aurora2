import React,{useEffect,useRef,useState} from 'react';
import {LIGHT_ARCS,dialOrbitPoint,shortestOrbitDelta,simulatedCrystalAngles} from '../../utils/celestialCalendar';

// Animate a consulted date along the actual drawn orbit. There is no
// continuously running simulation, no clock write and no real-time drift.
function useOrbitAngle(target:number){
 const [angle,setAngle]=useState(target);
 const current=useRef(target);
 useEffect(()=>{
  const from=current.current,delta=shortestOrbitDelta(from,target);
  if(!delta)return;
  const reduced=typeof window!=='undefined'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced){current.current=target;setAngle(target);return;}
  let start:number|undefined,frame=0;
  const animate=(time:number)=>{
   start??=time;
   const t=Math.min(1,(time-start)/280);
   current.current=from+delta*(1-Math.pow(1-t,3));
   setAngle(current.current);
   if(t<1)frame=requestAnimationFrame(animate);
  };
  frame=requestAnimationFrame(animate);
  return ()=>cancelAnimationFrame(frame);
 },[target]);
 return angle;
}

function OrbitMarker({angle,rx,ry=rx,id,children}:{angle:number;rx:number;ry?:number;id:string;children:React.ReactNode}){
 const animated=useOrbitAngle(angle);
 const point=dialOrbitPoint(animated,rx,ry);
 return <div data-orbit={id} data-angle={angle.toFixed(5)} className="absolute z-10 -translate-x-1/2 -translate-y-1/2 pointer-events-none" style={{left:point.left+'%',top:point.top+'%'}} aria-hidden="true">{children}</div>;
}

function StarField({gold=false}:{gold?:boolean}){
 return <div aria-hidden="true" className="absolute inset-0 rounded-full pointer-events-none opacity-50" style={{backgroundImage:[
  'radial-gradient(circle at 17% 23%, #fff9 0 0.7px, transparent 1.5px)',
  'radial-gradient(circle at 84% 18%, #fff6 0 1px, transparent 1.8px)',
  'radial-gradient(circle at 12% 72%, #fff7 0 0.8px, transparent 1.5px)',
  'radial-gradient(circle at 76% 84%, #fff8 0 0.7px, transparent 1.5px)',
  'radial-gradient(circle at 92% 57%, #fff6 0 0.6px, transparent 1.5px)',
  'radial-gradient(circle at 57% 8%, #fff5 0 0.7px, transparent 1.5px)',
  gold?'radial-gradient(ellipse, #eac46b14, transparent 67%)':'radial-gradient(ellipse, #aaa0e815, transparent 67%)',
 ].join(',')}}/>;
}

function SunDisc({secondary=false}:{secondary?:boolean}){
 return <span className={'block rounded-full border '+(secondary?'size-3.5 border-orange-100/90 sm:size-4':'size-5 border-yellow-50 sm:size-6')} style={{
  background:secondary?'radial-gradient(circle at 34% 30%, #fff4cc, #fba45b 45%, #b94f23 85%)':'radial-gradient(circle at 34% 28%, #fffde7, #ffda72 50%, #e68b25 88%)',
  boxShadow:secondary?'0 0 4px #ffe4b4, 0 0 13px #fb923cbb':'0 0 5px #fff3c0, 0 0 15px #ffc54cdd, 0 0 27px #e5a54e70'
 }}/>;
}

export function SolarDial({arc,annualAngle,secondAngle,dayInYear,yearLength,cyclePosition,onSelect}:{arc:number;annualAngle:number;secondAngle:number;dayInYear:number;yearLength:number;cyclePosition:number;onSelect:(arc:number)=>void}){
 const accent='#fcd34d';
 return <>
  <div className="relative mx-auto w-full max-w-[310px] aspect-square select-none" aria-label="Roda dos oito Arcos">
   <StarField gold/>
   <div className="absolute inset-[7%] rounded-full border border-amber-100/15" style={{background:'conic-gradient(from -22.5deg,'+LIGHT_ARCS.map((_,i)=>(i===arc-1?'#d4a04c66':i%2===0?'#79512328':'#bb8c4e18')+' '+i*45+'deg '+(i+1)*45+'deg').join(',')+')'}}/>
   <div aria-hidden="true" className="absolute inset-[14%] rounded-full border border-amber-100/10" style={{background:'repeating-conic-gradient(from -22.5deg,#e5b96933 0 .7deg,transparent .7deg 5.625deg)',maskImage:'radial-gradient(transparent 62%, black 63%, black 70%, transparent 71%)'}}/>
   <div className="absolute inset-[17%] rounded-full bg-[#171019] border border-amber-100/10" style={{background:'radial-gradient(circle, #31201b 0%, #181119 70%)'}}/>
   {/* Separate rings: annual Arc traversal and long Doram cycle. */}
   <div aria-hidden="true" className="absolute inset-[20%] rounded-full border border-amber-300/45 shadow-[inset_0_0_18px_#fbbf240b]"/>
   <div aria-hidden="true" className="absolute inset-[31%] rounded-full border border-orange-200/25 border-dashed" style={{background:'conic-gradient(from 0deg,#ffac7330 0 11.25deg,transparent 11.25deg 360deg)'}}/>
   <OrbitMarker angle={annualAngle} rx={30} id="babsin"><SunDisc/></OrbitMarker>
   <OrbitMarker angle={secondAngle} rx={19} id="second-sun"><SunDisc secondary/></OrbitMarker>
   <div className="absolute inset-[36%] rounded-full grid place-items-center text-center pointer-events-none">
    <div><div className="text-amber-100 font-semibold tabular-nums text-xs sm:text-sm">{dayInYear}<span className="text-amber-200/45 text-[10px]">/{yearLength}</span></div><div className="text-[10px] text-slate-400">dia do ano</div></div>
   </div>
   {LIGHT_ARCS.map((item,i)=>{const point=dialOrbitPoint(i*45,43);const selected=arc===i+1;return <button type="button" key={item.name} onClick={()=>onSelect(i+1)} aria-label={'Arco '+item.name+' · '+item.meaning} aria-pressed={selected} className="absolute z-20 -translate-x-1/2 -translate-y-1/2 min-w-10 min-h-10 px-1.5 rounded-xl border border-amber-200/15 bg-[#211815] text-[11px] font-medium hover:bg-amber-900 focus-visible:outline-2 focus-visible:outline-amber-200" style={{left:point.left+'%',top:point.top+'%',...(selected?{borderColor:accent,color:accent,background:'#483220',boxShadow:'0 0 12px #d4a04c25'}:{})}}>{item.name}</button>})}
  </div>
  <div className="grid grid-cols-2 gap-2 text-xs">
   <div className="flex gap-2 items-center justify-center min-w-0"><span className="size-3 rounded-full bg-amber-200 shadow-[0_0_8px_#fbbf24] shrink-0"/><div><div className="text-amber-100 font-medium">Babsin</div><div className="text-slate-400">Ciclo anual</div></div></div>
   <div className="flex gap-2 items-center justify-center min-w-0"><span className="size-2.5 rounded-full bg-orange-300 shadow-[0_0_8px_#fb923c] shrink-0"/><div><div className="text-orange-200 font-medium">Segundo sol</div><div className="text-slate-400">Doram · {cyclePosition}/32</div></div></div>
  </div>
 </>;
}

export function MoonDisc({phase,size=26}: {phase:number;size?:number}){
 // Draw the bright hemisphere and the elliptical terminator. This gives
 // crescents, quarters and gibbous phases their proper silhouette.
 const normalized=((phase%8)+8)%8;
 const waxing=normalized<4,cosine=Math.cos(normalized*Math.PI/4);
 const full=Math.abs(normalized-4)<1e-8,newMoon=normalized<1e-8;
 const moonLight='radial-gradient(circle at 33% 27%, #f4f0ff 0%, #d0cde5 47%, #a9a5c3 100%)';
 const moonShadow='radial-gradient(circle at 37% 35%, #3b3751, #1c1a30 78%)';
 const crescent=cosine>0;
 return <span aria-hidden="true" className="relative block rounded-full shrink-0 overflow-hidden border border-violet-100/30" style={{width:size,height:size,background:full?moonLight:moonShadow,boxShadow:full?'0 0 18px #c4b5fd65':'0 0 8px #c4b5fd15'}}>
  {!newMoon&&!full&&<>
   <span className="absolute inset-y-0 w-1/2" style={{left:waxing?'50%':'0%',background:moonLight}}/>
   <span className="absolute inset-y-0 left-1/2 -translate-x-1/2 rounded-[50%]" style={{width:Math.abs(cosine)*100+'%',background:crescent?moonShadow:moonLight}}/>
  </>}
  {size>=40&&<span className="absolute inset-0 rounded-full pointer-events-none" style={{background:'radial-gradient(ellipse at 32% 31%,#766e9a39 0 9%,transparent 11%),radial-gradient(ellipse at 65% 66%,#726b9133 0 12%,transparent 15%),radial-gradient(ellipse at 69% 32%,#968ba528 0 5%,transparent 7%)'}}/>}
 </span>;
}

// The two crystalline moons retain the small, luminous sphere appearance.
function LunarSphere({voidMoon=false,scale=1}:{voidMoon?:boolean;scale?:number}){
 return <span className={'block rounded-full border '+(voidMoon?'size-5 border-violet-300/85':'size-4 border-cyan-100/85')} style={{
  transform:'scale('+scale+')',
  background:voidMoon?'radial-gradient(circle at 34% 29%, #68518f 0%, #3a2d56 42%, #1e172e 85%)':'radial-gradient(circle at 33% 30%, #edffff 0%, #b5f8ff 48%, #58c8dd 100%)',
  boxShadow:voidMoon?'0 0 3px #ceb7ff70, 0 0 12px #9370db75':'0 0 4px #d6fdffcc, 0 0 16px #67e8f9bc'
 }}/>;
}

// Rotate the complete plane (ellipse AND its body) together. The body's
// own movement follows the ellipse exactly even while its plane precesses.
function LunarOrbit({id,angle,tilt,outer=false}:{id:string;angle:number;tilt:number;outer?:boolean}){
 const animatedTilt=useOrbitAngle(tilt);
 const animatedAngle=useOrbitAngle(angle);
 const point=dialOrbitPoint(animatedAngle,outer?44:34,outer?37:27);
 const scale=1-.12*Math.cos(animatedAngle*Math.PI/180);
 return <div data-lunar-plane={id} data-tilt={tilt.toFixed(5)} className="absolute inset-0 pointer-events-none" style={{transform:'rotate('+animatedTilt+'deg)'}} aria-hidden="true">
  <div className={'absolute rounded-[50%] border '+(outer?'inset-x-[6%] inset-y-[13%] border-violet-300/35 border-dashed':'inset-x-[16%] inset-y-[23%] border-cyan-100/30')}/>
  <div data-orbit={id} data-angle={angle.toFixed(5)} className="absolute z-10 -translate-x-1/2 -translate-y-1/2" style={{left:point.left+'%',top:point.top+'%'}}><LunarSphere voidMoon={outer} scale={scale}/></div>
 </div>;
}

export function LunarDial({ordinal,phase,inclination}:{ordinal:number;phase:number;inclination:{yacy:number;uyara:number;aligned:boolean;separation:number;yearsUntilAlignment:number}}){
 const angles=simulatedCrystalAngles(ordinal,.5);
 return <>
  <div className="relative mx-auto w-full max-w-[310px] aspect-[1.65] select-none" role="img" aria-label="Simulação das órbitas inclinadas de Lúnasa, Yacy e Uyara">
   <StarField/>
   <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"><MoonDisc phase={phase} size={76}/></div>
   <LunarOrbit id="uyara" outer angle={angles.uyara} tilt={inclination.uyara}/>
   <LunarOrbit id="yacy" angle={angles.yacy} tilt={inclination.yacy}/>
  </div>
  <div className="grid grid-cols-3 gap-1.5 text-center text-xs">
   <div className="text-cyan-200"><span className="inline-block size-2 rounded-full bg-cyan-200 mr-1"/>Yacy <div className="text-slate-400">13 dias</div></div>
   <div className="text-violet-100">Lúnasa <div className="text-slate-400">29,53 dias</div></div>
   <div className="text-violet-300"><span className="inline-block size-2 rounded-full bg-violet-500 mr-1"/>Uyara <div className="text-slate-400">21 dias</div></div>
  </div>
  <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] tabular-nums" data-testid="lunar-inclination">
   <span className={inclination.aligned?'text-violet-100 font-medium':'text-violet-200/90'}>{inclination.aligned?'Anéis alinhados':'Inclinação relativa · '+inclination.separation.toFixed(1).replace('.',',')+'°'}</span>
   {!inclination.aligned&&<span className="text-slate-400">Alinhamento em ~{inclination.yearsUntilAlignment.toFixed(1).replace('.',',')} anos</span>}
  </div>
 </>;
}
