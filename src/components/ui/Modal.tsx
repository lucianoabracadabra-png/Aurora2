import {useModalPresence} from '../../hooks/useModalPresence';
import {useDialogFocus} from '../../utils/useDialogFocus';
import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import {DockBackButton,DockReturnContext} from './DockReturn';
import { smoothScrollToElement } from '../../utils/smoothScroll';
import { useModalLayer } from '../../utils/modalStack';

export interface ModalAnchor {
  id: string;
  label: string;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Guarded return, for dialogs that need to confirm discarding changes. */
  onDockBack?: (restore:()=>void)=>void;
  /** Optional lifecycle callback once the retained exit layer is removed. */
  onExited?: () => void;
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
  /** Identity-only accent; semantic dialogs keep their own theme. */
  accentColor?: string;
  bodyClassName?: string;
}

/** Safe explicit CSS variables, including portal roots (which do not inherit the sheet). */
export function cosmicAccentStyle(accentColor?: string): React.CSSProperties {
  if (!accentColor || !/^#[0-9a-f]{6}$/i.test(accentColor)) return {};
  const rgb = [1, 3, 5].map(index => parseInt(accentColor.slice(index, index + 2), 16)).join(',');
  return {
    '--cosmic-accent': accentColor,
    '--cosmic-rgb': rgb,
  } as React.CSSProperties;
}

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
  onDockBack,
  onExited,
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
  className = '',
  accentColor,
  bodyClassName = ''
}) => {
  const titleId = useId();
  const bodyRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const {present,exiting}=useModalPresence(isOpen);
  const { zIndex, isTopLayer } = useModalLayer(present, 80);
  useDialogFocus(present,dialogRef,isTopLayer);
  const wasPresent = useRef(present);
  useEffect(() => {
    const exited = wasPresent.current && !present;
    wasPresent.current = present;
    if (exited) onExited?.();
  }, [present, onExited]);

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
      className={`cosmic-overlay fixed inset-0 ${zIndexClass} flex ${placementClasses} justify-center px-3 sm:px-5 overflow-y-auto`}
      data-presence={exiting?'exiting':'open'}
      onClickCapture={e=>{if(exiting){e.preventDefault();e.stopPropagation()}}}
      onKeyDownCapture={e=>{if(exiting&&e.key!=='Tab'){e.preventDefault();e.stopPropagation()}}}
      style={{ zIndex, ...cosmicAccentStyle(accentColor) }}
      onClick={(e) => {
        e.stopPropagation();
        if (isOpen && e.target === e.currentTarget && isTopLayer()) {
          onClose();
        }
      }}
    >
      <div
        className={`cosmic-dialog-panel border w-full ${widthClasses[maxWidth]} ${maxHeightClass} overflow-hidden flex flex-col relative ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="cosmic-dialog-header flex items-center justify-between relative z-10 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 pr-2">
            {icon && (
              <div className="cosmic-dialog-icon cosmic-theme-icon border flex items-center justify-center shrink-0">
                {icon}
              </div>
            )}
            <div className="min-w-0">
              {title && (
                <h3 id={titleId} className="cosmic-dialog-title text-slate-100 flex flex-wrap items-center gap-2 min-w-0">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="cosmic-dialog-subtitle mt-0.5">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {isOpen&&<DockBackButton onClose={onClose} onBack={onDockBack}/>}
            <button
              type="button"
              onClick={()=>{if(isOpen)onClose()}}
              className="cosmic-close cursor-pointer"
              title="Fechar (Esc)"
              aria-label="Fechar"
            >
              <X size={18} />
            </button>
          </div>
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
                className="cosmic-dialog-anchor px-2.5 py-1 border text-[10px] font-semibold uppercase tracking-wider cursor-pointer whitespace-nowrap shrink-0"
              >
                {anchor.label}
              </button>
            ))}
          </div>
        )}

        {/* Modal Body */}
        <div
          ref={bodyRef}
          className={`cosmic-dialog-body cosmic-dialog-body-standard flex-1 min-h-0 overflow-y-auto scroll-smooth scrollbar-thin scrollbar-thumb-white/10 relative z-10 ${bodyClassName}`}
        >
          <DockReturnContext.Provider value={null}>{children}</DockReturnContext.Provider>
        </div>

        {/* Modal Footer */}
        {footer && (
          <div className="cosmic-dialog-footer flex items-center justify-between relative z-10 shrink-0">
            <DockReturnContext.Provider value={null}>{footer}</DockReturnContext.Provider>
          </div>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : null;
};
