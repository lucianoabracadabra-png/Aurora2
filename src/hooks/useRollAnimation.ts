import {useCallback,useLayoutEffect,useRef} from 'react';
// One timer per mounted roller; request/identity changes and unmount invalidate pending callbacks.
export function useRollAnimation(request:unknown,identity:string|undefined){
 const timer=useRef<ReturnType<typeof setInterval>|null>(null);
 const cancel=useCallback(()=>{if(timer.current!==null){clearInterval(timer.current);timer.current=null}},[]);
 useLayoutEffect(()=>{cancel();return cancel},[request,identity,cancel]);
 const run=useCallback((iterations:number,preview:()=>void,finish:()=>void)=>{
  cancel();let count=0;
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  timer.current=setInterval(()=>{if(reduced||++count>=iterations){cancel();finish()}else preview()},reduced?1:30);
 },[cancel]);
 return {run,cancel};
}
