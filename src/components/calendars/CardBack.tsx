import React from 'react';

const G='#d9bd7c';
const at=(r:number,deg:number,cy=210)=>{const a=(deg-90)*Math.PI/180;return `${(120+r*Math.cos(a)).toFixed(1)},${(cy+r*Math.sin(a)).toFixed(1)}`};
const star=(n:number,R:number,r:number)=>Array.from({length:n*2},(_,i)=>at(i%2?r:R,i*180/n)).join(' ');
const DOTS=Array.from({length:90},(_,i)=>({x:20+(i*73.7)%200,y:20+(i*127.3)%372,r:i%11===0?1.4:.55}));

/** Verso das cartas: desenho original, simétrico para não revelar a orientação. */
export function CardBack(){
 return <svg viewBox="0 0 240 412" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
  <defs>
   <radialGradient id="cb-sky" cx="50%" cy="50%" r="65%"><stop offset="0" stopColor="#263463"/><stop offset=".55" stopColor="#121a38"/><stop offset="1" stopColor="#080b18"/></radialGradient>
   <linearGradient id="cb-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8d7440"/><stop offset=".5" stopColor="#fff0bd"/><stop offset="1" stopColor="#8d7440"/></linearGradient>
  </defs>
  <rect width="240" height="412" fill="url(#cb-sky)"/>
  {DOTS.map((d,i)=><circle key={i} cx={d.x} cy={d.y} r={d.r} fill="#eef1ff" opacity={.2+(i%6)*.1}/>)}
  <g fill="none" stroke="url(#cb-gold)">
   <rect x="9" y="9" width="222" height="394" rx="14" strokeWidth="2"/>
   <rect x="16" y="16" width="208" height="380" rx="9" strokeWidth=".7"/>
   {[[16,16,1,1],[224,16,-1,1],[16,396,1,-1],[224,396,-1,-1]].map(([x,y,sx,sy],i)=><g key={i} transform={`translate(${x} ${y}) scale(${sx} ${sy})`}><path d="M0 42Q4 4 42 0M0 30Q18 18 30 0M7 7L25 25" strokeWidth=".9"/><circle cx="25" cy="25" r="3"/></g>)}
   {[0,180].map(t=><g key={t} transform={`rotate(${t} 120 206)`}>
    <circle cx="120" cy="66" r="20" strokeWidth=".8"/><path d="M127 49A18 18 0 1 0 127 83A23 23 0 0 1 127 49Z" fill={G} fillOpacity=".3"/>
    <path d="M120 86V114M96 66H42M144 66H198M54 96L84 80L104 112M186 96L156 80L136 112" strokeWidth=".6" opacity=".7"/>
    {[[54,96],[84,80],[186,96],[156,80],[42,66],[198,66]].map(([x,y])=><circle key={x+'-'+y} cx={x} cy={y} r="2.2" fill="#fff0bd"/>)}
   </g>)}
   <g transform="translate(0 -4)">
    <circle cx="120" cy="210" r="96" strokeWidth=".6"/><circle cx="120" cy="210" r="88" strokeWidth="1.4"/>
    {Array.from({length:72},(_,i)=><path key={i} d={`M${at(88,i*5)}L${at(i%9?92:96,i*5)}`} strokeWidth=".6"/>)}
    {Array.from({length:8},(_,i)=><circle key={i} cx={at(68,i*45).split(',')[0]} cy={at(68,i*45).split(',')[1]} r="20" strokeWidth=".55" opacity=".65"/>)}
    <polygon points={star(8,86,34)} strokeWidth="1"/><polygon points={star(16,58,30)} strokeWidth=".6" opacity=".8"/>
    <circle cx="120" cy="210" r="30" fill="#0d1330" strokeWidth="1.3"/>
    <polygon points={star(8,25,9)} fill="url(#cb-gold)" stroke="none"/><circle cx="120" cy="210" r="4" fill="#0d1330"/>
   </g>
  </g>
 </svg>;
}
