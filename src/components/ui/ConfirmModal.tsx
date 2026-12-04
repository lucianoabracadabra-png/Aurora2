import {useModalPresence} from '../../hooks/useModalPresence';
import {useDialogFocus} from '../../utils/useDialogFocus';
import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Trash2, AlertTriangle, X } from 'lucide-react';
import { Button } from './Button';
import { useModalLayer } from '../../utils/modalStack';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message: React.ReactNode;
  itemName?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'warning';
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirmar Exclusão',
  message,
  itemName,
  confirmLabel = 'Excluir',
  cancelLabel = 'Cancelar',
  tone = 'danger',
}) => {
  const {present,exiting}=useModalPresence(isOpen);
  const { zIndex, isTopLayer } = useModalLayer(present, 95);
  const dialogRef=useRef<HTMLDivElement>(null);
  const titleId=useId();
  const messageId=useId();
  useDialogFocus(present,dialogRef,isTopLayer);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isTopLayer()) {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, isTopLayer]);

  if (!present || typeof document === 'undefined') return null;

  const isDanger = tone === 'danger';

  return createPortal(
    <div
      data-cosmic-theme={isDanger ? "rose" : "amber"}
      className="cosmic-overlay fixed inset-0 z-[95] flex items-center justify-center p-4 overflow-y-auto bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
      data-presence={exiting?'exiting':'open'}
      onClickCapture={e=>{if(exiting){e.preventDefault();e.stopPropagation()}}}
      onKeyDownCapture={e=>{if(exiting&&e.key!=='Tab'){e.preventDefault();e.stopPropagation()}}}
      style={{ zIndex }}
      onClick={(e) => {
        e.stopPropagation();
        if (isOpen && e.target === e.currentTarget && isTopLayer()) {
          onClose();
        }
      }}
      ref={dialogRef} tabIndex={-1} role="alertdialog"
      aria-modal="true" aria-labelledby={titleId} aria-describedby={messageId}
    >
      <div
        className={`cosmic-dialog-panel w-full max-w-sm rounded-2xl bg-[#0b0716]/95 border p-5 shadow-[0_0_40px_rgba(0,0,0,0.9)] flex flex-col gap-4 animate-in zoom-in-95 duration-150 ${
          isDanger
            ? 'border-rose-500/40 shadow-[0_0_35px_rgba(244,63,94,0.2)]'
            : 'border-amber-500/40 shadow-[0_0_35px_rgba(245,158,11,0.2)]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`cosmic-dialog-icon w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 ${
                isDanger
                  ? 'bg-rose-500/15 border-rose-500/35 text-rose-400'
                  : 'bg-amber-500/15 border-amber-500/35 text-amber-400'
              }`}
            >
              {isDanger ? <Trash2 size={18} /> : <AlertTriangle size={18} />}
            </div>
            <div>
              <h3 id={titleId} className="cosmic-dialog-title text-sm font-bold text-slate-100 leading-tight">{title}</h3>
              {itemName && (
                <p className="cosmic-dialog-subtitle text-[11px] font-semibold text-white/70 mt-0.5 truncate max-w-[220px]">
                  {itemName}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={()=>{if(isOpen)onClose()}}
            className="cosmic-close p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Fechar confirmação"
          >
            <X size={15} />
          </button>
        </div>

        <div id={messageId} className="cosmic-state text-xs text-slate-300 leading-relaxed">{message}</div>

        <div className="cosmic-divider flex items-center justify-end gap-2 pt-2 border-t border-white/10">
          <Button data-dialog-initial-focus type="button" variant="ghost" theme={isDanger ? 'rose' : 'amber'} onClick={()=>{if(isOpen)onClose()}}>{cancelLabel}</Button>
          <Button type="button" theme={isDanger ? 'rose' : 'amber'} onClick={() => { if(isOpen){onConfirm(); onClose();} }} icon={isDanger ? <Trash2 size={16} /> : <AlertTriangle size={16} />}>{confirmLabel}</Button>
        </div>
      </div>
    </div>,
    document.body
  );
};
