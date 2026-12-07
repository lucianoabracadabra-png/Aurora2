import {useCallback,useLayoutEffect,useRef,useState,type PointerEvent} from 'react';
import {beginAtlasGesture,clampAtlasZoom,computeAtlasGesture,type AtlasCamera,type AtlasGesture,type AtlasPoint} from '../utils/atlasCameraMath';
export function useAtlasCamera(open:boolean,mapId:string,view:string){
 const [mapZoom,setZoomState]=useState(1),zoom=useRef(1),viewportRef=useRef<HTMLDivElement>(null);
 const cameras=useRef(new Map<string,AtlasCamera>()),scope=useRef({open,mapId,view});
 const pointers=useRef(new Map<number,AtlasPoint>()),gesture=useRef<AtlasGesture|null>(null),suppressClick=useRef(false);
 const raf=useRef<number|null>(null),timer=useRef<number|null>(null);
 const cancelRestore=useCallback(()=>{if(raf.current!==null){window.cancelAnimationFrame(raf.current);raf.current=null}},[]);
 const resetGestures=useCallback(()=>{pointers.current.clear();gesture.current=null;suppressClick.current=false;if(timer.current!==null){window.clearTimeout(timer.current);timer.current=null}},[]);
 useLayoutEffect(()=>{scope.current={open,mapId,view};resetGestures();if(!open)cancelRestore()},[open,mapId,view,resetGestures,cancelRestore]);
 useLayoutEffect(()=>()=>{cancelRestore();resetGestures()},[cancelRestore,resetGestures]);
 const setMapZoom=useCallback((z:number)=>{const next=clampAtlasZoom(z);zoom.current=next;setZoomState(next)},[]);
 const saveCamera=useCallback(()=>{const v=viewportRef.current,s=scope.current;if(s.open&&s.view==='map'&&v&&v.clientWidth>0)cameras.current.set(s.mapId,{zoom:zoom.current,left:v.scrollLeft,top:v.scrollTop})},[]);
 const scheduleRestore=useCallback((id:string,snapshot:AtlasCamera)=>{cancelRestore();raf.current=window.requestAnimationFrame(()=>{raf.current=null;const s=scope.current;if(s.open&&s.view==='map'&&s.mapId===id){viewportRef.current?.scrollTo(snapshot.left,snapshot.top);saveCamera()}})},[cancelRestore,saveCamera]);
 const restoreCamera=useCallback((id:string)=>{const snapshot=cameras.current.get(id)||{zoom:1,left:0,top:0};setMapZoom(snapshot.zoom);scheduleRestore(id,snapshot)},[setMapZoom,scheduleRestore]);
 const restoreScroll=useCallback((id:string)=>{const snapshot=cameras.current.get(id);if(snapshot)scheduleRestore(id,snapshot)},[scheduleRestore]);
 const changeZoom=useCallback((z:number)=>{cancelRestore();setMapZoom(z);saveCamera()},[cancelRestore,setMapZoom,saveCamera]);
 const pointerDown=(e:PointerEvent<HTMLDivElement>)=>{if(e.button!==0&&e.pointerType==='mouse')return;if(timer.current!==null){window.clearTimeout(timer.current);timer.current=null}if(!pointers.current.size)suppressClick.current=false;cancelRestore();const v=e.currentTarget;pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});gesture.current=beginAtlasGesture([...pointers.current.values()],{zoom:zoom.current,left:v.scrollLeft,top:v.scrollTop},suppressClick.current);if(pointers.current.size>1)suppressClick.current=true};
 const pointerMove=(e:PointerEvent<HTMLDivElement>)=>{if(!pointers.current.has(e.pointerId)||!gesture.current)return;pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});const next=computeAtlasGesture(gesture.current,[...pointers.current.values()]);if(!next)return;gesture.current.moved=true;suppressClick.current=true;if(pointers.current.size>1)changeZoom(next.zoom);else{e.currentTarget.scrollLeft=next.left;e.currentTarget.scrollTop=next.top}try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}};
 const pointerUp=(e:PointerEvent<HTMLDivElement>)=>{if(!pointers.current.delete(e.pointerId))return;const v=e.currentTarget;gesture.current=beginAtlasGesture([...pointers.current.values()],{zoom:zoom.current,left:v.scrollLeft,top:v.scrollTop},suppressClick.current);if(!pointers.current.size){if(timer.current!==null)window.clearTimeout(timer.current);timer.current=window.setTimeout(()=>{timer.current=null;suppressClick.current=false},0)}};
 const recordScroll=()=>{if(raf.current===null)saveCamera()};
 return {mapZoom,setMapZoom,viewportRef,saveCamera,restoreCamera,restoreScroll,changeZoom,pointerDown,pointerMove,pointerUp,suppressClick,recordScroll};
}
