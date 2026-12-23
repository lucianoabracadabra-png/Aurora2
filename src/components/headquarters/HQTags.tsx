import React from 'react';
import {HQ_ATTRIBUTES,HQ_SKILLS} from '../../utils/headquarters';
const kinds={
 skill:'border-cyan-400/25 bg-cyan-500/10 text-cyan-200',
 attribute:'border-violet-400/25 bg-violet-500/10 text-violet-200',
 ability:'border-fuchsia-400/25 bg-fuchsia-500/10 text-fuchsia-200',
 specialization:'border-indigo-400/25 bg-indigo-500/10 text-indigo-200',
 quality:'border-emerald-400/25 bg-emerald-500/10 text-emerald-200',
 defect:'border-rose-400/25 bg-rose-500/10 text-rose-200',
 rose:'border-rose-400/25 bg-rose-500/10 text-rose-200',
 cyan:'border-cyan-400/25 bg-cyan-500/10 text-cyan-200',
 emerald:'border-emerald-400/25 bg-emerald-500/10 text-emerald-300',
 gold:'border-amber-400/25 bg-amber-500/10 text-amber-200',
 gray:'border-slate-400/25 bg-slate-500/10 text-slate-300',
} as const;
export function HQTag({kind,children,className='',title}:{kind:keyof typeof kinds|string;children:React.ReactNode;className?:string;title?:string}){
 const tone = kinds[kind as keyof typeof kinds] || kinds.skill;
 return <span title={title} className={'inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] leading-tight '+tone+(className?' '+className:'')}>{children}</span>;
}
const names=[...HQ_ATTRIBUTES,...HQ_SKILLS].sort((a,b)=>b.length-a.length);
const pattern=new RegExp('('+names.join('|')+')','gi');
export function TaggedHQText({text}:{text:string}){
 return <>{text.split(pattern).map((part,i)=>{const normalized=part.toLocaleLowerCase('pt-BR'),attr=HQ_ATTRIBUTES.some(x=>x.toLocaleLowerCase('pt-BR')===normalized),skill=HQ_SKILLS.some(x=>x.toLocaleLowerCase('pt-BR')===normalized);return attr||skill?<HQTag key={i} kind={attr?'attribute':'skill'}>{part}</HQTag>:part})}</>
}
