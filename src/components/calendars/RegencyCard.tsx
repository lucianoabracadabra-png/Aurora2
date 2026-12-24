import React,{useEffect,useRef,useState} from 'react';
import {X} from 'lucide-react';

/** Nome do arquivo da arte: o título sem acentos, em minúsculas e com hífens. Coringas: coringa-fogo etc. */
export const cardSlug=(title:string,region:string)=>(title==='?'?'coringa '+region:title).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

type Props={title:string;region:string;card:string;color:string};
function Face({title,region,card,color}:Props){
 const [missing,setMissing]=useState(false);
 if(!missing)return <img src={`/ehim-erim/${cardSlug(title,region)}.webp`} alt={title==='?'?'Coringa':title} onError={()=>setMissing(true)} className="h-full w-full object-cover"/>;
 return <span className="absolute inset-0 flex flex-col items-center justify-between p-4 text-center" style={{background:`radial-gradient(circle at 50% 42%,${color}40,#0b1020 70%)`}}>
  <span className="absolute inset-2 rounded-xl border border-[#d9bd7c]/45"/><span className="absolute inset-3.5 rounded-lg border border-[#d9bd7c]/15"/>
  <span className="mt-3 font-serif text-sm tracking-[.3em] text-[#d9bd7c]">{card}</span>
  <span className="grid h-24 w-24 place-items-center rounded-full border border-[#d9bd7c]/30 font-serif text-4xl" style={{color}}>✦</span>
  <span className="mb-3 px-2 font-serif text-lg leading-tight text-[#fbf4e2]">{title==='?'?'Coringa':title}</span>
 </span>;
}

export function RegencyCard(props:Props){
 const [open,setOpen]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{if(open&&!dialog.current?.open)dialog.current?.showModal()},[open]);
 const frame='relative block aspect-[7/12] overflow-hidden rounded-2xl border border-[#d9bd7c]/50 bg-[#0b1020] shadow-2xl shadow-black/60';
 return <>
  <button type="button" onClick={()=>setOpen(true)} aria-label={`Ampliar carta: ${props.title==='?'?'Coringa':props.title}`} className={frame+' w-full cursor-zoom-in'}><Face key={props.title+props.region} {...props}/></button>
  {open&&<dialog ref={dialog} onClose={()=>setOpen(false)} onCancel={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==='Escape')e.stopPropagation()}} onClick={()=>dialog.current?.close()} className="m-auto bg-transparent p-0 backdrop:bg-black/90">
   <span className={frame} style={{width:'min(86vw,46dvh)'}}><Face key={props.title+props.region} {...props}/></span>
   <button type="button" aria-label="Fechar carta" className="mx-auto mt-3 grid h-12 w-12 place-items-center rounded-full border border-white/20 text-white cursor-pointer"><X size={20}/></button>
  </dialog>}
 </>;
}
