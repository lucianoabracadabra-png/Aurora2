import React, {useRef, useState} from 'react';
import type {LucideIcon} from 'lucide-react';

interface AppItem {
  id: string;
  label: string;
  Icon: LucideIcon;
  color: string;
  name?: string;
  count?: number;
  disabled?: boolean;
  title?: string;
  run?: () => void;
}

function readOrder(key: string): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(saved) ? saved.filter(id => typeof id === 'string') : [];
  } catch { return []; }
}

interface Drag {
  pointer: number;
  startX: number;
  startY: number;
  from: number;
  cells: DOMRect[];
  scroll: number;
}

// Keep all slots, including apps temporarily hidden by the environment or role.
export function AppGrid({apps, storageKey, launch}: {
  apps: AppItem[];
  storageKey: string;
  launch: (action: () => void) => void;
}) {
  const [order, setOrder] = useState(() => readOrder(storageKey));
  const ids = Array.from(new Set([...order, ...apps.map(app => app.id)]));
  const items = ids.map(id => apps.find(app => app.id === id)).filter((app): app is AppItem => !!app?.run);
  const drag = useRef<Drag | null>(null);
  const moved = useRef(false);
  const [preview, setPreview] = useState<{to:number; dx:number; dy:number} | null>(null);

  function commit(from: number, to: number) {
    if (from === to || to < 0 || to >= items.length) return;
    const visible = items.map(item => item.id);
    visible.splice(to, 0, ...visible.splice(from, 1));
    let i = 0;
    const next = ids.map(id => items.some(app => app.id === id) ? visible[i++] : id);
    setOrder(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* Private browsing */ }
  }
  function cancel() {
    drag.current = null;
    setPreview(null);
  }
  function start(event: React.PointerEvent<HTMLButtonElement>, from: number) {
    if (!event.isPrimary || event.button !== 0 || drag.current) return;
    const button = event.currentTarget;
    moved.current = false;
    button.setPointerCapture(event.pointerId);
    drag.current = {pointer:event.pointerId, from, startX:event.clientX, startY:event.clientY,
      scroll:button.closest('.cosmic-menu-drawer')?.scrollTop || 0,
      cells:Array.from(button.parentElement!.children, el => el.getBoundingClientRect())};
  }
  function move(event: React.PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || event.pointerId !== d.pointer) return;
    const dx = event.clientX - d.startX;
    const dy = event.clientY - d.startY;
    if (!moved.current && Math.hypot(dx,dy) < 7) return;
    moved.current = true;
    const drawer = event.currentTarget.closest('.cosmic-menu-drawer');
    if (drawer) {
      const bounds = drawer.getBoundingClientRect();
      if (event.clientY < bounds.top + 30) drawer.scrollTop -= 10;
      if (event.clientY > bounds.bottom - 30) drawer.scrollTop += 10;
    }
    const offset = (drawer?.scrollTop || 0) - d.scroll;
    let to = d.from;
    let best = Infinity;
    d.cells.forEach((cell,index) => {
      const distance = Math.hypot(cell.left + cell.width/2 - event.clientX, cell.top + cell.height/2 - event.clientY - offset);
      if (distance < best) { best = distance; to = index; }
    });
    setPreview({to, dx, dy:dy + offset});
  }
  const d = drag.current;
  return <div className="grid grid-cols-4 gap-x-1 gap-y-4 relative select-none pt-2 pb-1" data-app-grid="">
    {items.map(({id, label, Icon, color, run, name, title, count, disabled}, index) => {
      const held = !!preview && d?.from === index;
      let transform: string | undefined;
      if (preview && d) {
        const target = index >= preview.to && index < d.from ? index+1 :
          index <= preview.to && index > d.from ? index-1 : index;
        const x = d.cells[target].left - d.cells[index].left;
        const y = d.cells[target].top - d.cells[index].top;
        transform = held ? 'translate('+preview.dx+'px,'+preview.dy+'px) scale(1.1)' : 'translate('+x+'px,'+y+'px)';
      }
      return <button type="button" key={id} data-app={id} aria-label={name || label} title={title || name || label}
        aria-disabled={!!disabled} onPointerDown={e => start(e,index)} onPointerMove={move}
        onPointerUp={e => {
          if (drag.current?.pointer !== e.pointerId) return;
          if (preview && e.currentTarget.closest('.cosmic-menu-drawer')?.contains(document.elementFromPoint(e.clientX,e.clientY))) {
            commit(index, preview.to);
            if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
              e.currentTarget.animate([{scale:'1.1'}, {scale:'.96'}, {scale:'1'}], {duration:220,easing:'ease-out'});
            }
          }
          cancel();
        }}
        onPointerCancel={cancel} onLostPointerCapture={cancel}
        onContextMenu={e => e.preventDefault()}
        onKeyDown={e => {
          const step = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[e.key];
          if (e.altKey && step) { e.preventDefault(); commit(index,index+step); }
        }}
        onClick={e => { if (!disabled && run && (!e.detail || !moved.current)) launch(run); }}
        style={{transform, zIndex:held ? 2 : undefined}}
        className={'flex flex-col items-center gap-1.5 min-w-0 cursor-pointer aria-disabled:opacity-40 '+(held ? 'cursor-grabbing drop-shadow-lg' : preview ? 'motion-safe:transition-transform duration-200' : '')}>
        <span className={'relative touch-none size-12 rounded-full flex items-center justify-center border hover:brightness-125 '+color}>
          <Icon size={20}/>
          {!!count && <span className="absolute -right-1 -top-1 px-1.5 rounded-full bg-slate-800 text-white font-mono text-[10px] leading-5">{count>99?'99+':count}</span>}
        </span>
        <span className="text-xs font-medium text-slate-200 leading-4">{label}</span>
      </button>;
    })}
    {preview && d && <span aria-hidden="true" data-drop-target="" className="absolute pointer-events-none size-12 rounded-full border-2 border-dashed motion-safe:transition-transform"
      style={{left:'calc(12.5% - 25.5px)',top:8,borderColor:'var(--sheet-ink)',background:'var(--sheet-soft)',
        transform:'translate('+(d.cells[preview.to].left-d.cells[0].left)+'px,'+(d.cells[preview.to].top-d.cells[0].top)+'px)'}}/>}
  </div>;
}
