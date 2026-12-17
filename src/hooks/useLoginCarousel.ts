import {useCallback,useLayoutEffect,useRef} from 'react';

export const LOGIN_CAROUSEL_IDLE_MS = 3000;
export const LOGIN_CAROUSEL_SPEED = 22;

/** Keep the viewport inside the middle of three identical, contiguous cycles.
 * Rebasing by a whole cycle leaves every visible pixel in the same position. */
export function wrapCarouselOffset(offset:number, cycle:number){
  if(!Number.isFinite(offset)||!Number.isFinite(cycle)||cycle<=0)return 0;
  if(offset>=cycle/2&&offset<cycle*1.5)return offset;
  const start=cycle/2;
  return start+((offset-start)%cycle+cycle)%cycle;
}

type Runtime={step:(direction:-1|1)=>void;interact:()=>void};

export function useLoginCarousel(enabled:boolean,rosterKey:string,blocked:boolean){
  const viewportRef=useRef<HTMLDivElement>(null);
  const cycleRef=useRef<HTMLDivElement>(null);
  const runtimeRef=useRef<Runtime|null>(null);
  const blockedRef=useRef(blocked);
  blockedRef.current=blocked;

  const step=useCallback((direction:-1|1)=>runtimeRef.current?.step(direction),[]);
  const interact=useCallback(()=>runtimeRef.current?.interact(),[]);

  // Restart the full idle delay when closing a password/GM/creation prompt.
  useLayoutEffect(()=>{interact()},[blocked,interact]);

  useLayoutEffect(()=>{
    const viewport=viewportRef.current,group=cycleRef.current;
    if(!enabled||!viewport||!group)return;
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    let cycle=0,stride=0,position=0,lastWritten=0;
    let lastActivity=performance.now(),lastFrame=lastActivity,frame=0;
    let pointer:number|null=null,lastX=0,startX=0,dragging=false,suppressClick=false;
    let heldPointer:number|null=null;
    let manual:{from:number;distance:number;start:number}|null=null;
    const touchActivity=()=>{lastActivity=performance.now();manual=null};
    const keyboardFocused=()=>{
      const active=document.activeElement;
      return active instanceof HTMLElement&&viewport.contains(active)&&active.matches(':focus-visible');
    };

    const write=(offset:number)=>{
      if(!cycle)return;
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
      if(Math.abs(next-cycle)<.25&&cycle)return;
      const old=cycle;
      cycle=next;stride=cycle/cards;
      const gap=parseFloat(getComputedStyle(group).columnGap)||0;
      write(old?position*cycle/old:cycle-gap/2);
      manual=null;lastActivity=performance.now();
    };

    // Native touch/trackpad scroll stays native. Only the repeat seam is
    // rebased. Keyboard focus in the canonical cycle is never teleported.
    const onScroll=()=>{
      const current=viewport.scrollLeft;
      if(Math.abs(current-lastWritten)<.5)return;
      lastActivity=performance.now();manual=null;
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
    const runtime:Runtime={
      interact:touchActivity,
      step(direction){
        if(blockedRef.current||!cycle)return;
        touchActivity();
        if(motion.matches)write(position+direction*stride);
        else manual={from:position,distance:direction*stride,start:performance.now()};
      },
    };

    const tick=(now:number)=>{
      const elapsed=Math.min(64,Math.max(0,now-lastFrame));
      lastFrame=now;
      if(blockedRef.current||document.hidden||heldPointer!==null){
        manual=null;lastActivity=now;
      }else if(manual){
        const t=Math.min(1,(now-manual.start)/360);
        const ease=1-Math.pow(1-t,3);
        write(manual.from+manual.distance*ease);
        if(t===1){manual=null;lastActivity=now}
      }else if(!motion.matches&&now-lastActivity>=LOGIN_CAROUSEL_IDLE_MS&&!keyboardFocused()){
        write(position+LOGIN_CAROUSEL_SPEED*elapsed/1000);
      }
      frame=requestAnimationFrame(tick);
    };

    runtimeRef.current=runtime;measure();
    const resize=new ResizeObserver(measure);resize.observe(group);resize.observe(viewport);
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
      cancelAnimationFrame(frame);resize.disconnect();runtimeRef.current=null;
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
  },[enabled,rosterKey]);

  return {viewportRef,cycleRef,step,interact};
}
