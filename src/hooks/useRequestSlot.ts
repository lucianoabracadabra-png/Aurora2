import {useCallback,useLayoutEffect,useRef} from 'react';
export function useRequestSlot(scope:string){
 const current=useRef<AbortController|null>(null);
 const cancel=useCallback(()=>{current.current?.abort();current.current=null},[]);
 useLayoutEffect(()=>cancel,[scope,cancel]);
 const begin=useCallback(()=>{cancel();const controller=new AbortController();current.current=controller;return controller},[cancel]);
 const isCurrent=useCallback((controller:AbortController)=>current.current===controller&&!controller.signal.aborted,[]);
 return {begin,cancel,isCurrent};
}
