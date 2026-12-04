import {useModalPresence} from '../../hooks/useModalPresence';
import {useDialogFocus} from '../../utils/useDialogFocus';
import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { smoothScrollToElement } from '../../utils/smoothScroll';
import { useModalLayer } from '../../utils/modalStack';

export interface ModalAnchor {
  id: string;
  label: string;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  anchors?: ModalAnchor[];
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl';
  theme?: 'violet' | 'rose' | 'cyan' | 'emerald' | 'amber';
  placement?: 'top' | 'center';
  zIndexClass?: string;
  className?: string;
}

const themeStyles = {
  violet: {
    border: 'border-violet-500/30',
    iconBg: 'bg-violet-500/15 border-violet-500/30 text-violet-300 shadow-[0_0_12px_rgba(167,139,250,0.25)]',
    glow: 'shadow-[0_20px_60px_rgba(0,0,0,0.8),0_0_30px_rgba(167,139,250,0.15)]',
    titleText: 'text-violet-300',
    anchorHover: 'hover:border-violet-400/50 hover:text-violet-200 hover:bg-violet-500/15'
  },
  rose: {
    border: 'border-rose-500/30',
    iconBg: 'bg-rose-500/15 border-rose-500/30 text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.25)]',
    glow: 'shadow-[0_20px_60px_rgba(0,0,0,0.8),0_0_30px_rgba(244,63,94,0.15)]',
    titleText: 'text-rose-300',
    anchorHover: 'hover:border-rose-400/50 hover:text-rose-200 hover:bg-rose-500/15'
  },
  cyan: {
    border: 'border-cyan-500/30',
    iconBg: 'bg-cyan-500/15 border-cyan-500/30 text-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.25)]',
    glow: 'shadow-[0_20px_60px_rgba(0,0,0,0.8),0_0_30px_rgba(34,211,238,0.15)]',
    titleText: 'text-cyan-300',
    anchorHover: 'hover:border-cyan-400/50 hover:text-cyan-200 hover:bg-cyan-500/15'
  },
  emerald: {
    border: 'border-emerald-500/30',
    iconBg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.25)]',
    glow: 'shadow-[0_20px_60px_rgba(0,0,0,0.8),0_0_30px_rgba(52,211,153,0.15)]',
    titleText: 'text-emerald-300',
    anchorHover: 'hover:border-emerald-400/50 hover:text-emerald-200 hover:bg-emerald-500/15'
  },
  amber: {
    border: 'border-amber-500/30',
    iconBg: 'bg-amber-500/15 border-amber-500/30 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.25)]',
    glow: 'shadow-[0_20px_60px_rgba(0,0,0,0.8),0_0_30px_rgba(245,158,11,0.15)]',
    titleText: 'text-amber-300',
    anchorHover: 'hover:border-amber-400/50 hover:text-amber-200 hover:bg-amber-500/15'
  }
};

const widthClasses = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
  '4xl': 'max-w-4xl',
  '5xl': 'max-w-5xl'
};

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  children,
  footer,
  anchors,
  maxWidth = 'lg',
  theme = 'violet',
  placement = 'center',
  zIndexClass = 'z-[80]',
  className = ''
}) => {
  const titleId = useId();
  const bodyRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const {present,exiting}=useModalPresence(isOpen);
  const { zIndex, isTopLayer } = useModalLayer(present, 80);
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

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, isTopLayer]);

  if (!present) return null;

  const style = themeStyles[theme];

  const placementClasses =
    placement === 'top'
      ? 'items-start pt-5 sm:pt-8 pb-6'
      : 'items-center py-4';
  const maxHeightClass =
    placement === 'top' ? 'max-h-[calc(100dvh-2.5rem)]' : 'max-h-[90dvh]';

  const modalContent = (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : 'Janela de diálogo'}
      data-cosmic-theme={theme}
      className={`cosmic-overlay fixed inset-0 ${zIndexClass} flex ${placementClasses} justify-center px-3 sm:px-5 overflow-y-auto bg-black/80 backdrop-blur-md animate-in fade-in duration-200`}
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
    >
      <div
        className={`cosmic-dialog-panel bg-[#06040f] border ${style.border} rounded-2xl sm:rounded-[2rem] w-full ${widthClasses[maxWidth]} ${maxHeightClass} overflow-hidden ${style.glow} flex flex-col relative transition-all animate-in zoom-in-95 duration-200 ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="cosmic-dialog-header px-4 py-3.5 sm:px-6 sm:py-5 border-b border-white/10 bg-white/[0.02] flex items-center justify-between relative z-10 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 pr-2">
            {icon && (
              <div className={`cosmic-dialog-icon w-8 h-8 sm:w-9 sm:h-9 rounded-xl border flex items-center justify-center shrink-0 ${style.iconBg}`}>
                {icon}
              </div>
            )}
            <div className="min-w-0">
              {title && (
                <h3 id={titleId} className="cosmic-dialog-title text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-100 flex items-center gap-2 min-w-0">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="cosmic-dialog-subtitle text-[10px] sm:text-[11px] text-white/50 mt-0.5">{subtitle}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={()=>{if(isOpen)onClose()}}
            className="cosmic-close w-8 h-8 rounded-xl bg-white/5 hover:bg-white/15 text-white/60 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 ml-1"
            title="Fechar (Esc)"
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Sticky Smooth Anchors Strip (optional) */}
        {anchors && anchors.length > 0 && (
          <div className="px-4 sm:px-6 py-2 border-b border-white/10 bg-black/40 flex items-center gap-1.5 overflow-x-auto scrollbar-none shrink-0 relative z-10">
            {anchors.map((anchor) => (
              <button
                key={anchor.id}
                type="button"
                onClick={() =>
                  smoothScrollToElement(anchor.id, {
                    container: bodyRef.current,
                    offset: 12,
                    highlight: true,
                  })
                }
                className={`px-2.5 py-1 rounded-lg bg-white/[0.03] border border-white/10 text-[10px] font-semibold uppercase tracking-wider text-white/60 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${style.anchorHover}`}
              >
                {anchor.label}
              </button>
            ))}
          </div>
        )}

        {/* Modal Body */}
        <div
          ref={bodyRef}
          className="cosmic-dialog-body flex-1 min-h-0 overflow-y-auto scroll-smooth p-3.5 sm:p-6 overscroll-contain scrollbar-thin scrollbar-thumb-white/10 relative z-10"
        >
          {children}
        </div>

        {/* Modal Footer */}
        {footer && (
          <div className="cosmic-dialog-footer px-4 py-3 sm:px-6 sm:py-4 border-t border-white/10 bg-white/[0.02] flex items-center justify-between relative z-10 shrink-0 gap-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : null;
};
