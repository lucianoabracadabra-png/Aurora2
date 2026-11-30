import React from 'react';
import { ChevronRight } from 'lucide-react';

export type SectionVaultTheme = 'amber' | 'fuchsia' | 'violet' | 'cyan';

export interface SectionVaultBarProps {
  id?: string;
  icon: React.ReactNode;
  title: string;
  meta?: React.ReactNode;
  theme?: SectionVaultTheme;
  onClick: () => void;
  titleAttr?: string;
  withTopDivider?: boolean;
  className?: string;
}

const THEME_STYLES: Record<
  SectionVaultTheme,
  {
    button: string;
    iconBox: string;
    title: string;
    chevronBox: string;
  }
> = {
  amber: {
    button:
      'bg-white/[0.02] hover:bg-amber-500/[0.07] border-amber-500/25 hover:border-amber-400/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_4px_20px_rgba(0,0,0,0.28)] hover:shadow-[0_4px_22px_rgba(245,158,11,0.12)]',
    iconBox:
      'bg-amber-500/12 border-amber-500/30 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.18)] group-hover:border-amber-400/60',
    title: 'text-amber-300 group-hover:text-amber-200',
    chevronBox:
      'group-hover:bg-amber-500/15 group-hover:border-amber-400/40 group-hover:text-amber-300',
  },
  fuchsia: {
    button:
      'bg-white/[0.02] hover:bg-fuchsia-500/[0.07] border-fuchsia-500/25 hover:border-fuchsia-400/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_4px_20px_rgba(0,0,0,0.28)] hover:shadow-[0_4px_22px_rgba(232,121,249,0.12)]',
    iconBox:
      'bg-fuchsia-500/12 border-fuchsia-500/30 text-fuchsia-300 shadow-[0_0_12px_rgba(232,121,249,0.18)] group-hover:border-fuchsia-400/60',
    title: 'text-fuchsia-300 group-hover:text-fuchsia-200',
    chevronBox:
      'group-hover:bg-fuchsia-500/15 group-hover:border-fuchsia-400/40 group-hover:text-fuchsia-300',
  },
  violet: {
    button:
      'bg-white/[0.02] hover:bg-violet-500/[0.07] border-violet-500/25 hover:border-violet-400/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_4px_20px_rgba(0,0,0,0.28)] hover:shadow-[0_4px_22px_rgba(167,139,250,0.12)]',
    iconBox:
      'bg-violet-500/12 border-violet-500/30 text-violet-300 shadow-[0_0_12px_rgba(167,139,250,0.18)] group-hover:border-violet-400/60',
    title: 'text-violet-300 group-hover:text-violet-200',
    chevronBox:
      'group-hover:bg-violet-500/15 group-hover:border-violet-400/40 group-hover:text-violet-300',
  },
  cyan: {
    button:
      'bg-white/[0.02] hover:bg-cyan-500/[0.07] border-cyan-500/25 hover:border-cyan-400/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_4px_20px_rgba(0,0,0,0.28)] hover:shadow-[0_4px_22px_rgba(34,211,238,0.12)]',
    iconBox:
      'bg-cyan-500/12 border-cyan-500/30 text-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.18)] group-hover:border-cyan-400/60',
    title: 'text-cyan-300 group-hover:text-cyan-200',
    chevronBox:
      'group-hover:bg-cyan-500/15 group-hover:border-cyan-400/40 group-hover:text-cyan-300',
  },
};

export const SectionVaultBar: React.FC<SectionVaultBarProps> = ({
  id,
  icon,
  title,
  meta,
  theme = 'violet',
  onClick,
  titleAttr,
  withTopDivider = true,
  className = '',
}) => {
  const styles = THEME_STYLES[theme];

  const buttonNode = (
    <button
      type="button"
      onClick={onClick}
      title={titleAttr}
      data-cosmic-theme={theme}
      className={`cosmic-section-d w-full px-3.5 py-3 rounded-2xl border backdrop-blur-md transition-all duration-200 flex items-center justify-between gap-3 group cursor-pointer active:scale-[0.99] ${styles.button} ${className}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`cosmic-section-icon w-9 h-9 rounded-xl border flex items-center justify-center transition-all duration-200 group-hover:scale-105 shrink-0 ${styles.iconBox}`}
        >
          {icon}
        </div>
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <span
            className={`cosmic-section-title text-[11px] uppercase font-bold tracking-[0.18em] transition-colors whitespace-nowrap ${styles.title}`}
          >
            {title}
          </span>
          {meta && (
            <>
              <span className="text-white/20 text-xs select-none" aria-hidden="true">
                ·
              </span>
              <span className="text-[11px] font-mono tabular-nums text-white/60 whitespace-nowrap">
                {meta}
              </span>
            </>
          )}
        </div>
      </div>

      <div
        className={`w-8 h-8 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-white/45 transition-all duration-200 shrink-0 ${styles.chevronBox}`}
        aria-hidden="true"
      >
        <ChevronRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
      </div>
    </button>
  );

  if (withTopDivider) {
    return (
      <div id={id} className="cosmic-divider pt-3.5 border-t border-white/10 mt-1 scroll-mt-6">
        {buttonNode}
      </div>
    );
  }

  return (
    <div id={id} className="mt-1 scroll-mt-6">
      {buttonNode}
    </div>
  );
};
