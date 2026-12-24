import React,{useEffect,useRef,useState} from 'react';
import {Maximize2,X} from 'lucide-react';
import {ConstellationGlyph} from './EhimSky';
import type {Constellation} from '../../data/ehimErimSky';
import {CardBack} from './CardBack';

/** Nome do arquivo da arte: o título sem acentos, em minúsculas e com hífens. Coringas: coringa-fogo etc. */
export const cardSlug=(title:string,region:string)=>(title==='?'?'coringa '+region:title).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

type Props={title:string;region:string;card:string;color:string;stars?:Constellation|null};
function Face({title,region,card,color,stars}:Props){
 const [missing,setMissing]=useState(false);
 if(!missing)return <img src={`/ehim-erim/${cardSlug(title,region)}.webp`} alt={title==='?'?'Coringa':title} onError={()=>setMissing(true)} className="h-full w-full object-cover"/>;
 return <span className="absolute inset-0 flex flex-col items-center justify-between p-4 text-center" style={{background:`radial-gradient(circle at 50% 42%,${color}40,#0b1020 70%)`}}>
  <span className="absolute inset-2 rounded-xl border border-[#d9bd7c]/45"/><span className="absolute inset-3.5 rounded-lg border border-[#d9bd7c]/15"/>
  <span className="mt-3 font-serif text-sm tracking-[.3em] text-[#d9bd7c]">{card}</span>
  <span className="grid h-24 w-24 place-items-center rounded-full border border-[#d9bd7c]/30 font-serif text-4xl" style={{color}}>{stars?<ConstellationGlyph data={stars} color={color} className="h-full w-full"/>:'✦'}</span>
  <span className="mb-3 px-2 font-serif text-lg leading-tight text-[#fbf4e2]">{title==='?'?'Coringa':title}</span>
 </span>;
}

export function RegencyCard(props:Props){
 const [flipped,setFlipped]=useState(false);
 const [open,setOpen]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{if(open&&!dialog.current?.open)dialog.current?.showModal()},[open]);
 const name=props.title==='?'?'Coringa':props.title;
 const frame='block aspect-[7/12] overflow-hidden rounded-2xl border border-[#d9bd7c]/50 bg-[#0b1020]';
 const side=frame+' absolute inset-0 h-full w-full shadow-2xl shadow-black/60 [backface-visibility:hidden] [-webkit-backface-visibility:hidden]';
 return <div>
  <button type="button" onClick={()=>setFlipped(f=>!f)} aria-pressed={flipped} aria-label={flipped?`Virar para o verso: ${name}`:`Revelar a carta: ${name}`} className="block w-full cursor-pointer rounded-2xl [perspective:1100px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d9bd7c]">
   <span className="relative block aspect-[7/12] transition-transform duration-700 ease-[cubic-bezier(.35,.1,.25,1)] [transform-style:preserve-3d] motion-reduce:transition-none" style={{transform:flipped?'rotateY(180deg)':'rotateY(0deg)'}}>
    <span className={side}><CardBack/></span>
    <span className={side} style={{transform:'rotateY(180deg)'}} aria-hidden={!flipped}><Face {...props}/></span>
   </span>
  </button>
  <div className="mt-2 flex min-h-11 items-center justify-center text-xs text-slate-400">
   {flipped?<button type="button" onClick={()=>setOpen(true)} className="flex min-h-11 items-center gap-2 px-4 text-[#d9bd7c] cursor-pointer"><Maximize2 size={14}/>Ampliar</button>:'Toque para revelar'}
  </div>
  {open&&<dialog ref={dialog} onClose={()=>setOpen(false)} onCancel={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==='Escape')e.stopPropagation()}} onClick={()=>dialog.current?.close()} className="m-auto bg-transparent p-0 backdrop:bg-black/90">
   <span className={frame+' relative'} style={{width:'min(86vw,46dvh)'}}><Face {...props}/></span>
   <button type="button" aria-label="Fechar carta" className="mx-auto mt-3 grid h-12 w-12 place-items-center rounded-full border border-white/20 text-white cursor-pointer"><X size={20}/></button>
  </dialog>}
 </div>;
}
