import {useLayoutEffect, type RefObject} from 'react';

const selector='a[href],button,input:not([type=hidden]),select,textarea,summary,[tabindex],[contenteditable=true]';
export function dialogTabStops(root:HTMLElement):HTMLElement[]{
 return Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(el=>el.tabIndex>=0&&!el.matches(':disabled')&&!el.closest('[hidden],[inert],[aria-hidden=true]')&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden');
}
// Opt-in to dialogs with a known root; Escape remains owned by the existing layer.
export function useDialogFocus(open:boolean,rootRef:RefObject<HTMLDivElement|null>,isTopLayer:()=>boolean){
 useLayoutEffect(()=>{
  if(!open||typeof document==='undefined')return;
  const root=rootRef.current;if(!root)return;
  const previous=document.activeElement instanceof HTMLElement?document.activeElement:null;
  const initial=()=>{if(!isTopLayer())return;const preferred=root.querySelector<HTMLElement>('[data-dialog-initial-focus]');(preferred??dialogTabStops(root)[0]??root).focus({preventScroll:true})};
  const frame=requestAnimationFrame(initial);
  const onKey=(event:KeyboardEvent)=>{
   if(event.key!=='Tab'||!isTopLayer()||event.defaultPrevented)return;
   const items=dialogTabStops(root),active=document.activeElement;
   if(!items.length){event.preventDefault();root.focus({preventScroll:true});return}
   const idx=items.indexOf(active as HTMLElement);
   if(idx<0||(event.shiftKey&&idx===0)||(!event.shiftKey&&idx===items.length-1)){
    event.preventDefault();items[event.shiftKey?items.length-1:0].focus({preventScroll:true});
   }
  };
  document.addEventListener('keydown',onKey);
  return ()=>{cancelAnimationFrame(frame);document.removeEventListener('keydown',onKey);if(previous?.isConnected&&(root.contains(document.activeElement)||document.activeElement===document.body))previous.focus({preventScroll:true})};
 },[open,rootRef,isTopLayer]);
}
