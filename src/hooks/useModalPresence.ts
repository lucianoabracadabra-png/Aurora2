import {useLayoutEffect,useState} from 'react';
// Keep the layer and focus trap alive while it exits. Reduced motion closes immediately.
export function useModalPresence(open:boolean,duration=160){
 const [retained,setRetained]=useState(open);
 useLayoutEffect(()=>{
  if(open){setRetained(true);return}
  if(!retained)return;
  if(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches){setRetained(false);return}
  const timer=setTimeout(()=>setRetained(false),duration);return()=>clearTimeout(timer);
 },[open,retained,duration]);
 return {present:open||retained,exiting:!open&&retained};
}
