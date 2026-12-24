import React,{useEffect,useRef,useState} from 'react';
import {SKY,RELATIONS,type Constellation} from '../../data/ehimErimSky';
import {REGENCIES} from '../../data/ehimErimCards';

export const skyKey=(i:number)=>{const [,title,card,element]=REGENCIES[i];return title==='?'?null:card+(element.includes('Vazio')?'-vazio':'')};
const RAD=Math.PI/180;
/** Projeção ortográfica centrada em (lon0,lat0); z<0 é o outro lado da esfera. */
const project=(lon:number,lat:number,lon0:number,lat0:number)=>{
 const l=(lon-lon0)*RAD,p=lat*RAD,p0=lat0*RAD;
 return {x:Math.cos(p)*Math.sin(l),y:-(Math.cos(p0)*Math.sin(p)-Math.sin(p0)*Math.cos(p)*Math.cos(l)),z:Math.sin(p0)*Math.sin(p)+Math.cos(p0)*Math.cos(p)*Math.cos(l)};
};
const starRadius=(mag:number)=>Math.max(.6,(3.6-mag)*.55);

/** Ícone da constelação: a mesma geometria do céu, vista de frente. */
export function ConstellationGlyph({data,color,className}:{data:Constellation;color:string;className?:string}){
 const pts=data.s.map(([lon,lat])=>project(lon,lat,data.c[0],data.c[1]));
 const k=42/Math.max(...pts.map(p=>Math.hypot(p.x,p.y)),.001);
 return <svg viewBox="-50 -50 100 100" className={className} aria-hidden="true">
  {data.l.map((line,i)=><polyline key={i} points={line.map(n=>`${pts[n].x*k},${pts[n].y*k}`).join(' ')} fill="none" stroke={color} strokeWidth="1.4" strokeOpacity=".7"/>)}
  {pts.map((p,i)=><circle key={i} cx={p.x*k} cy={p.y*k} r={starRadius(data.s[i][2])*1.7+1.6} fill="#fbf4e2"/>)}
 </svg>;
}

/** Pontos do arco de círculo máximo entre dois centros. */
const arc=(a:number[],b:number[])=>{
 const vec=([lo,la]:number[])=>[Math.cos(la*RAD)*Math.cos(lo*RAD),Math.cos(la*RAD)*Math.sin(lo*RAD),Math.sin(la*RAD)];
 const u=vec(a),v=vec(b);
 return Array.from({length:33},(_,i)=>{const t=i/32,[x,y,z]=u.map((n,k)=>n*(1-t)+v[k]*t);return [Math.atan2(y,x)/RAD,Math.atan2(z,Math.hypot(x,y))/RAD]});
};
const REGIONS=['Fogo','Água','Terra','Ar'] as const;
const center=(region:string)=>{
 const v=[0,0,0];
 REGENCIES.forEach(([r],i)=>{const k=skyKey(i);if(r!==region||!k)return;const [lo,la]=SKY[k].c.map(n=>n*RAD);v[0]+=Math.cos(la)*Math.cos(lo);v[1]+=Math.cos(la)*Math.sin(lo);v[2]+=Math.sin(la)});
 return {lon:Math.atan2(v[1],v[0])/RAD,lat:Math.atan2(v[2],Math.hypot(v[0],v[1]))/RAD};
};
const DUST=Array.from({length:260},(_,i)=>[(i*137.508)%360,Math.asin(2*(i+.5)/260-1)/RAD]);
const clamp=(v:number,a:number,b:number)=>Math.min(b,Math.max(a,v));

export function EhimSky({index,colors,onPick,onDetails}:{onDetails:()=>void;index:number;colors:Record<string,string>;onPick:(i:number)=>void}){
 const start=SKY[skyKey(index)??'10♠'].c;
 const [view,setView]=useState({lon:start[0],lat:start[1],zoom:1.6});
 const [region,setRegion]=useState<string|null>(null);
 const svg=useRef<SVGSVGElement>(null);
 const pointers=useRef(new Map<number,{x:number;y:number}>());
 const moved=useRef(0);
 const zoomBy=(f:number)=>setView(v=>({...v,zoom:clamp(v.zoom*f,.95,7)}));

 // Trocar a regência (setas, lista, relações) leva o céu até ela.
 const first=useRef(true);
 useEffect(()=>{
  if(first.current){first.current=false;return}
  const k=skyKey(index);if(k)setView(v=>({lon:SKY[k].c[0],lat:SKY[k].c[1],zoom:Math.max(v.zoom,2.2)}));
 },[index]);
 useEffect(()=>{
  const el=svg.current;if(!el)return;
  const wheel=(e:WheelEvent)=>{e.preventDefault();zoomBy(Math.exp(-e.deltaY*.0015))};
  el.addEventListener('wheel',wheel,{passive:false});
  return()=>el.removeEventListener('wheel',wheel);
 },[]);

 const move=(e:React.PointerEvent)=>{
  const old=pointers.current.get(e.pointerId);if(!old)return;
  const now={x:e.clientX,y:e.clientY};
  const other=[...pointers.current].find(([id])=>id!==e.pointerId)?.[1];
  pointers.current.set(e.pointerId,now);
  moved.current+=Math.hypot(now.x-old.x,now.y-old.y);
  if(other){
   const before=Math.hypot(old.x-other.x,old.y-other.y);
   if(before>0)zoomBy(Math.hypot(now.x-other.x,now.y-other.y)/before);
   return;
  }
  const deg=400/(svg.current!.clientWidth*180*view.zoom)/RAD;
  setView(v=>({...v,lon:v.lon-(now.x-old.x)*deg,lat:clamp(v.lat+(now.y-old.y)*deg,-89,89)}));
 };
 const up=(e:React.PointerEvent)=>{pointers.current.delete(e.pointerId)};
 const focus=(r:string|null)=>{setRegion(r);setView(v=>r?{...center(r),zoom:1.7}:{...v,zoom:.95})};
 const R=180*view.zoom;
 const at=(lon:number,lat:number)=>{const p=project(lon,lat,view.lon,view.lat);return {x:200+p.x*R,y:200+p.y*R,z:p.z}};
 const sky=skyKey(index),chosen=sky?SKY[sky]:null;
 const related=sky?RELATIONS.filter(([a,b])=>a===sky||b===sky).map(([a,b])=>a===sky?b:a):[];
 const chip='min-h-11 cursor-pointer rounded-xl border text-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300';
 const off=' border-white/10 bg-white/[.04] text-slate-300 hover:bg-white/10';

 return <div className="space-y-2">
  <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black/20">
   <svg ref={svg} viewBox="0 0 400 400" className="block aspect-square w-full touch-none select-none cursor-grab" role="group" aria-label="Céu de Ehim Erim. Arraste para girar, pince ou role para aproximar."
    onPointerDown={e=>{if(!pointers.current.size)moved.current=0;pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY})}} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
    <circle cx="200" cy="200" r={R} fill="#0b1230" stroke="#d9bd7c" strokeOpacity=".2"/>
    {DUST.map(([lo,la],i)=>{const p=at(lo,la);return p.z>0?<circle key={i} cx={p.x} cy={p.y} r={i%7?.6:1} fill="#aab6e0" opacity={.35*p.z} pointerEvents="none"/>:null})}
    {chosen&&related.map(k=>arc(chosen.c,SKY[k].c).map(([lo,la])=>at(lo,la))).map((pts,n)=>
     <path key={n} d={pts.map((p,m)=>p.z>0&&pts[m-1]?.z>0?`L${p.x},${p.y}`:`M${p.x},${p.y}`).join('')} fill="none" stroke="#d9bd7c" strokeOpacity=".55" strokeDasharray="3 4" pointerEvents="none"/>)}
    {REGENCIES.map(([r,title],i)=>{
     const k=skyKey(i);if(!k)return null;
     const data=SKY[k],c=at(data.c[0],data.c[1]);
     if(c.z<.05||c.x<-60||c.x>460||c.y<-60||c.y>460)return null;
     const on=i===index,color=colors[r],pts=data.s.map(([lon,lat])=>at(lon,lat));
     return <g key={k} opacity={(region&&region!==r&&!on&&!related.includes(k)?.18:1)*clamp(c.z*2.5,0,1)} className="cursor-pointer" onClick={()=>{if(moved.current<8)onPick(i)}}>
      <title>{title}</title>
      <circle cx={c.x} cy={c.y} r={Math.max(14,R*.1)} fill={color} fillOpacity={on?.16:0}/>
      {data.l.map((line,n)=><polyline key={n} points={line.map(m=>`${pts[m].x},${pts[m].y}`).join(' ')} fill="none" stroke={on?'#fff2cf':color} strokeOpacity={on?1:.6} strokeWidth={on?1.6:.9}/>)}
      {pts.map((p,n)=><circle key={n} cx={p.x} cy={p.y} r={starRadius(data.s[n][2])*Math.sqrt(view.zoom)*.8} fill="#fbf4e2"/>)}
      {(on||related.includes(k)||view.zoom>=1.5)&&<text x={c.x} y={c.y+R*.12+8} textAnchor="middle" fontSize={on?13:11} fill={on?'#fff2cf':'#aab2cc'}>{data.nome}</text>}
     </g>;
    })}
   </svg>
   {chosen&&<button type="button" onClick={onDetails} className="absolute bottom-2 left-2 flex max-w-[calc(100%-4.5rem)] cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-[#0a0916]/90 p-2 pr-3 text-left" aria-live="polite">
    <ConstellationGlyph data={chosen} color={colors[REGENCIES[index][0]]} className="h-11 w-11 shrink-0"/>
    <span className="min-w-0"><span className="block font-semibold text-sm leading-tight text-[#fbf4e2]">{REGENCIES[index][1]}</span><span className="block text-xs text-slate-400">{REGENCIES[index][2]}, ver detalhes</span></span>
   </button>}
   <div className="absolute bottom-2 right-2 flex flex-col gap-1">
    {[['+',1.4,'Aproximar'],['−',1/1.4,'Afastar']].map(([t,f,l])=><button key={l} type="button" aria-label={String(l)} onClick={()=>zoomBy(Number(f))} className="h-11 w-11 cursor-pointer rounded-xl border border-white/10 bg-[#0a0916]/90 text-xl text-slate-200">{t}</button>)}
   </div>
  </div>
  <div className="grid grid-cols-5 gap-1.5">
   <button type="button" aria-pressed={!region} onClick={()=>focus(null)} className={chip+(region?off:' border-amber-300/50 bg-amber-300/15 text-amber-200')}>Tudo</button>
   {REGIONS.map(r=><button key={r} type="button" aria-pressed={region===r} onClick={()=>focus(r)} className={chip+(region===r?' text-white':off)} style={region===r?{borderColor:colors[r],background:colors[r]+'33'}:undefined}><span className="mr-1 inline-block size-1.5 rounded-full align-middle" style={{background:colors[r]}}/>{r}</button>)}
  </div>
 </div>;
}
