import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Pin } from 'lucide-react';
import { CharacterNote } from '../types';

interface Props {
  notes: CharacterNote[];
  onOpenNoteModal: (noteId: string) => void;
  readonly?: boolean;
}

const COLOR_DOTS: Record<string, string> = {
  amber: 'bg-amber-400 border-amber-500 text-amber-950 shadow-[0_0_12px_rgba(245,158,11,0.5)]',
  cyan: 'bg-cyan-400 border-cyan-500 text-cyan-950 shadow-[0_0_12px_rgba(34,211,238,0.5)]',
  rose: 'bg-rose-400 border-rose-500 text-rose-950 shadow-[0_0_12px_rgba(244,63,94,0.5)]',
  emerald: 'bg-emerald-400 border-emerald-500 text-emerald-950 shadow-[0_0_12px_rgba(52,211,153,0.5)]',
  violet: 'bg-violet-400 border-violet-500 text-violet-950 shadow-[0_0_12px_rgba(167,139,250,0.5)]',
  slate: 'bg-slate-300 border-slate-400 text-slate-950 shadow-[0_0_12px_rgba(255,255,255,0.3)]',
};

export const FloatingNotesWidget: React.FC<Props> = ({
  notes,
  onOpenNoteModal,
  readonly = false,
}) => {
  const pinnedNotes = notes.filter((n) => n.pinned);

  // Positions for each pinned note icon by note id
  const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('arcana_pinned_notes_positions');
        if (saved) return JSON.parse(saved);
      } catch (_) {}
    }
    return {};
  });

  const draggingRef = useRef<{ noteId: string; startX: number; startY: number; initialX: number; initialY: number } | null>(null);
  const hasDraggedRef = useRef(false);

  useEffect(() => {
    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!draggingRef.current) return;
      hasDraggedRef.current = true;
      const clientX = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY;
      const { noteId, startX, startY, initialX, initialY } = draggingRef.current;

      const dx = clientX - startX;
      const dy = clientY - startY;

      const newX = Math.max(10, Math.min(window.innerWidth - 60, initialX + dx));
      const newY = Math.max(10, Math.min(window.innerHeight - 60, initialY + dy));

      setPositions((prev) => {
        const next = { ...prev, [noteId]: { x: newX, y: newY } };
        try {
          localStorage.setItem('arcana_pinned_notes_positions', JSON.stringify(next));
        } catch (_) {}
        return next;
      });
    };

    const handleUp = () => {
      draggingRef.current = null;
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('touchmove', handleMove, { passive: false });
    window.addEventListener('touchend', handleUp);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleUp);
    };
  }, []);

  if (pinnedNotes.length === 0 || typeof document === 'undefined') return null;

  return createPortal(
    <>
      {pinnedNotes.map((note, index) => {
        const pos = positions[note.id] || {
          x: Math.max(20, window.innerWidth - 70),
          y: 100 + index * 70,
        };
        const colorStyle = COLOR_DOTS[note.color || 'amber'] || COLOR_DOTS.amber;

        return (
          <div
            key={note.id}
            style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
            className="fixed z-40 select-none touch-none group"
          >
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                hasDraggedRef.current = false;
                draggingRef.current = {
                  noteId: note.id,
                  startX: e.clientX,
                  startY: e.clientY,
                  initialX: pos.x,
                  initialY: pos.y,
                };
              }}
              onTouchStart={(e) => {
                hasDraggedRef.current = false;
                draggingRef.current = {
                  noteId: note.id,
                  startX: e.touches[0].clientX,
                  startY: e.touches[0].clientY,
                  initialX: pos.x,
                  initialY: pos.y,
                };
              }}
              onClick={() => {
                if (!hasDraggedRef.current) {
                  onOpenNoteModal(note.id);
                }
              }}
              className={`relative flex items-center justify-center w-12 h-12 rounded-2xl bg-[#0e0a1a]/95 backdrop-blur-md border ${colorStyle} hover:scale-105 active:scale-95 transition-transform cursor-grab active:cursor-grabbing`}
              title={`Nota Pinada: ${note.title || 'Sem Título'} (Arraste para mover)`}
            >
              <Pin size={18} className="fill-current text-current stroke-[2.5]" />
              
              {/* Tooltip on hover */}
              <div className="absolute right-14 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-xl bg-black/95 border border-white/20 text-white text-[10px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-xl">
                {note.title || 'Nota Pinada'}
              </div>
            </button>
          </div>
        );
      })}
    </>,
    document.body
  );
};
