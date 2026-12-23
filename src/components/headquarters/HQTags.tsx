import React from 'react';
import {HQ_ATTRIBUTES,HQ_SKILLS} from '../../utils/headquarters';
const kinds={
 skill:['PER','border-cyan-400/25 bg-cyan-500/10 text-cyan-200'],
 attribute:['ATR','border-violet-400/25 bg-violet-500/10 text-violet-200'],
 ability:['HAB','border-fuchsia-400/25 bg-fuchsia-500/10 text-fuchsia-200'],
 specialization:['ESP','border-indigo-400/25 bg-indigo-500/10 text-indigo-200'],
 quality:['QUA','border-emerald-400/25 bg-emerald-500/10 text-emerald-200'],
 defect:['DEF','border-rose-400/25 bg-rose-500/10 text-rose-200'],
} as const;
export function HQTag({kind,children}:{kind:keyof typeof kinds;children:React.ReactNode}){
 const [label,tone]=kinds[kind];return <span className={'inline-flex items-baseline gap-1 rounded-md border px-1.5 py-0.5 text-[10px] leading-tight '+tone}><span className="font-mono text-[8px] opacity-60">{label}</span>{children}</span>
}
const names=[...HQ_ATTRIBUTES,...HQ_SKILLS].sort((a,b)=>b.length-a.length);
const pattern=new RegExp('('+names.join('|')+')','gi');
export function TaggedHQText({text}:{text:string}){
 return <>{text.split(pattern).map((part,i)=>{const normalized=part.toLocaleLowerCase('pt-BR'),attr=HQ_ATTRIBUTES.some(x=>x.toLocaleLowerCase('pt-BR')===normalized),skill=HQ_SKILLS.some(x=>x.toLocaleLowerCase('pt-BR')===normalized);return attr||skill?<HQTag key={i} kind={attr?'attribute':'skill'}>{part}</HQTag>:part})}</>
}
