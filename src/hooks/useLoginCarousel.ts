import {useCallback,useLayoutEffect,useRef,useState} from 'react';

export const LOGIN_CAROUSEL_IDLE_MS = 1000;
export const LOGIN_CAROUSEL_SPEED = 22;

/** Keep the viewport within an identical, contiguous pair of cycle positions.
 * Rebasing by a whole cycle leaves every visible pixel in the same position. */
export function wrapCarouselOffset(offset:number, cycle:number){
  if(!Number.isFinite(offset)||!Number.isFinite(cycle)||cycle<=0)return 0;
  if(offset>=cycle/2&&offset<cycle*1.5)return offset;
  const start=cycle/2;
  return start+((offset-start)%cycle+cycle)%cycle;
}

/** Allow the full viewport to fit after the upper wrap boundary (1.5 cycles).
 * Two guard cycles also cover fractional widths and keep the seam invisible. */
export function getCarouselCopyCount(viewportWidth:number,cycleWidth:number){
  if(!Number.isFinite(viewportWidth)||!Number.isFinite(cycleWidth)||viewportWidth<=0||cycleWidth<=0)return 3;
  return Math.max(3,Math.ceil(viewportWidth/cycleWidth)+2);
}

export function useLoginCarousel(enabled:boolean,rosterKey:string,blocked:boolean){
  const [copyCount,setCopyCount]=useState(3);
  const viewportRef=useRef<HTMLDivElement>(null);
  const cycleRef=useRef<HTMLDivElement>(null);
  const lastActivityRef=useRef(-Infinity);
  const wasBlockedRef=useRef(blocked);
  const blockedRef=useRef(blocked);
  blockedRef.current=blocked;

  const interact=useCallback(()=>{lastActivityRef.current=performance.now()},[]);

  // Restart the full idle delay when closing a password/GM/creation prompt.
  useLayoutEffect(()=>{
    if(blocked||wasBlockedRef.current)interact();
    wasBlockedRef.current=blocked;
  },[blocked,interact]);

  useLayoutEffect(()=>{
    const viewport=viewportRef.current,group=cycleRef.current;
    const track=group?.parentElement;
    if(!enabled||!viewport||!group||!track)return;
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    let cycle=0,position=0,lastWritten=0,ready=false;
    let lastFrame=performance.now(),frame=0;
    let pointer:number|null=null,lastX=0,startX=0,dragging=false,suppressClick=false;
    let heldPointer:number|null=null;
    const touchActivity=interact;
    const keyboardFocused=()=>{
      const active=document.activeElement;
      return active instanceof HTMLElement&&viewport.contains(active)&&active.matches(':focus-visible');
    };

    const write=(offset:number)=>{
      if(!ready||!cycle)return;
      position=wrapCarouselOffset(offset,cycle);
      viewport.scrollLeft=position;
      // Keep the fractional position for smooth subpixel accumulation; native
      // scrollLeft can round to whole pixels depending on zoom/device scale.
      lastWritten=viewport.scrollLeft;
    };
    const measure=()=>{
      const next=group.getBoundingClientRect().width;
      if(!next||!Number.isFinite(next))return;
      const cards=group.children.length;
      if(!cards)return;
      const needed=getCarouselCopyCount(viewport.clientWidth,next);
      // A wide monitor (or a tiny roster) needs more than three copies. Wait
      // for React to commit enough identical cycles before writing scrollLeft.
      ready=track.children.length>=needed;
      setCopyCount(previous=>previous===needed?previous:needed);
      if(!ready)return;
      const old=cycle;
      cycle=next;
      const gap=parseFloat(getComputedStyle(group).columnGap)||0;
      write(old?position*cycle/old:cycle-gap/2);
    };

    // Native touch/trackpad scroll stays native. Only the repeat seam is
    // rebased. Keyboard focus in the canonical cycle is never teleported.
    const onScroll=()=>{
      if(!ready)return;
      const current=viewport.scrollLeft;
      if(Math.abs(current-lastWritten)<.5)return;
      touchActivity();
      position=current;lastWritten=current;
      if(!blockedRef.current&&!keyboardFocused()&&cycle){
        const wrapped=wrapCarouselOffset(current,cycle);
        if(Math.abs(wrapped-current)>.5)write(wrapped);
      }
    };
    const onPointerDown=(event:PointerEvent)=>{
      if(blockedRef.current)return;
      touchActivity();suppressClick=false;heldPointer=event.pointerId;
      if(event.pointerType!=='mouse'||event.button!==0)return;
      pointer=event.pointerId;lastX=startX=event.clientX;dragging=false;
    };
    const onPointerMove=(event:PointerEvent)=>{
      if(blockedRef.current)return;
      // Movement over the portraits counts as interaction; merely parking
      // a mouse over the strip does not permanently stop autoscroll.
      if(event.pointerType==='mouse'&&(event.movementX!==0||event.movementY!==0))touchActivity();
      if(pointer!==event.pointerId)return;
      if(!dragging&&Math.abs(event.clientX-startX)<8)return;
      if(!dragging){
        dragging=true;suppressClick=true;
        viewport.setPointerCapture?.(event.pointerId);
        viewport.dataset.dragging='true';
      }
      event.preventDefault();
      const delta=lastX-event.clientX;
      lastX=event.clientX;
      write(position+delta);
    };
    const endPointer=(event:PointerEvent)=>{
      if(heldPointer===event.pointerId){heldPointer=null;touchActivity()}
      if(pointer!==event.pointerId)return;
      if(dragging&&viewport.hasPointerCapture?.(event.pointerId))viewport.releasePointerCapture(event.pointerId);
      pointer=null;dragging=false;delete viewport.dataset.dragging;
    };
    const onClick=(event:MouseEvent)=>{
      if(!suppressClick)return;
      suppressClick=false;
      if(event.detail===0)return; // keyboard activation is not a drag click
      event.preventDefault();event.stopPropagation();
    };
    const onFocus=()=>{touchActivity()};
    const onVisibility=()=>{touchActivity();lastFrame=performance.now()};
    const onBlur=()=>{heldPointer=null;pointer=null;dragging=false;delete viewport.dataset.dragging;touchActivity()};
    const onMotionChange=()=>{touchActivity()};

    const tick=(now:number)=>{
      // Preserve the drift rate during slow initial paints, while capping long stalls.
      const elapsed=Math.min(220,Math.max(0,now-lastFrame));
      lastFrame=now;
      if(blockedRef.current||document.hidden||heldPointer!==null){
        lastActivityRef.current=now;
      }else if(ready&&!motion.matches&&now-lastActivityRef.current>=LOGIN_CAROUSEL_IDLE_MS&&!keyboardFocused()){
        write(position+LOGIN_CAROUSEL_SPEED*elapsed/1000);
      }
      frame=requestAnimationFrame(tick);
    };

    measure();
    const resize=new ResizeObserver(measure);resize.observe(group);resize.observe(viewport);resize.observe(track);
    viewport.addEventListener('scroll',onScroll,{passive:true});
    viewport.addEventListener('pointerdown',onPointerDown,{passive:true});
    viewport.addEventListener('pointermove',onPointerMove);
    viewport.addEventListener('lostpointercapture',endPointer);
    window.addEventListener('pointerup',endPointer);
    window.addEventListener('pointercancel',endPointer);
    window.addEventListener('blur',onBlur);
    viewport.addEventListener('wheel',touchActivity,{passive:true});
    viewport.addEventListener('focusin',onFocus);
    viewport.addEventListener('focusout',onFocus);
    viewport.addEventListener('click',onClick,true);
    document.addEventListener('visibilitychange',onVisibility);
    motion.addEventListener('change',onMotionChange);
    frame=requestAnimationFrame(tick);
    return ()=>{
      cancelAnimationFrame(frame);resize.disconnect();
      viewport.removeEventListener('scroll',onScroll);
      viewport.removeEventListener('pointerdown',onPointerDown);
      viewport.removeEventListener('pointermove',onPointerMove);
      viewport.removeEventListener('lostpointercapture',endPointer);
      window.removeEventListener('pointerup',endPointer);
      window.removeEventListener('pointercancel',endPointer);
      window.removeEventListener('blur',onBlur);
      viewport.removeEventListener('wheel',touchActivity);
      viewport.removeEventListener('focusin',onFocus);
      viewport.removeEventListener('focusout',onFocus);
      viewport.removeEventListener('click',onClick,true);
      document.removeEventListener('visibilitychange',onVisibility);
      motion.removeEventListener('change',onMotionChange);
      delete viewport.dataset.dragging;
    };
  },[enabled,rosterKey,interact]);

  return {viewportRef,cycleRef,interact,copyCount};
}
