import React from 'react';
import { Check } from 'lucide-react';

export type CosmicCheckboxTheme = 'amber' | 'violet' | 'fuchsia' | 'cyan' | 'emerald';

const CHECKBOX_THEME_MAP: Record<
  CosmicCheckboxTheme,
  {
    activeBox: string;
    activeGlow: string;
    hoverBorder: string;
    activeCard: string;
  }
> = {
  amber: {
    activeBox: 'bg-amber-500 border-amber-300 text-black',
    activeGlow: 'shadow-[0_0_12px_rgba(245,158,11,0.55)]',
    hoverBorder: 'hover:border-amber-400/50',
    activeCard: 'border-amber-500/35 bg-amber-500/[0.08]',
  },
  violet: {
    activeBox: 'bg-violet-500 border-violet-300 text-white',
    activeGlow: 'shadow-[0_0_12px_rgba(139,92,246,0.6)]',
    hoverBorder: 'hover:border-violet-400/50',
    activeCard: 'border-violet-500/35 bg-violet-500/[0.08]',
  },
  fuchsia: {
    activeBox: 'bg-fuchsia-500 border-fuchsia-300 text-white',
    activeGlow: 'shadow-[0_0_12px_rgba(217,70,239,0.6)]',
    hoverBorder: 'hover:border-fuchsia-400/50',
    activeCard: 'border-fuchsia-500/35 bg-fuchsia-500/[0.08]',
  },
  cyan: {
    activeBox: 'bg-cyan-500 border-cyan-300 text-black',
    activeGlow: 'shadow-[0_0_12px_rgba(6,182,212,0.55)]',
    hoverBorder: 'hover:border-cyan-400/50',
    activeCard: 'border-cyan-500/35 bg-cyan-500/[0.08]',
  },
  emerald: {
    activeBox: 'bg-emerald-500 border-emerald-300 text-black',
    activeGlow: 'shadow-[0_0_12px_rgba(16,185,129,0.55)]',
    hoverBorder: 'hover:border-emerald-400/50',
    activeCard: 'border-emerald-500/35 bg-emerald-500/[0.08]',
  },
};

export interface CosmicCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: React.ReactNode;
  theme?: CosmicCheckboxTheme;
  disabled?: boolean;
  className?: string;
  compact?: boolean;
}

export const CosmicCheckbox: React.FC<CosmicCheckboxProps> = ({
  checked,
  onChange,
  label,
  theme = 'amber',
  disabled = false,
  className = '',
  compact = false,
}) => {
  const t = CHECKBOX_THEME_MAP[theme];

  return (
    <button
      type="button"
      role="checkbox"
      data-cosmic-theme={theme}
      aria-checked={checked}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled) onChange(!checked);
      }}
      className={`cosmic-checkbox group flex items-center gap-2.5 text-left select-none transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
        compact
          ? `px-2.5 py-1.5 rounded-xl border ${
              checked ? t.activeCard : `bg-black/40 border-white/10 ${t.hoverBorder}`
            }`
          : `w-full py-2.5 px-3 rounded-xl border ${
              checked ? t.activeCard : `bg-black/40 border-white/10 ${t.hoverBorder}`
            }`
      } ${className}`}
    >
      <span
        className={`cosmic-checkbox-mark w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-all duration-150 ${
          checked
            ? `${t.activeBox} ${t.activeGlow} scale-105`
            : 'bg-[#080612] border-white/25 group-hover:border-white/45'
        }`}
      >
        <Check
          size={11}
          strokeWidth={3}
          className={`transition-transform duration-150 ${
            checked ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
          }`}
        />
      </span>
      <span className={`cosmic-checkbox-label text-[11px] leading-snug transition-colors ${checked ? 'text-white font-semibold' : 'text-white/70 group-hover:text-white/90'}`}>
        {label}
      </span>
    </button>
  );
};

export type CosmicSliderTheme = 'durability' | 'cyan' | 'rose' | 'emerald' | 'amber' | 'violet';

export interface CosmicSliderProps {
  value: number;
  min?: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  theme?: CosmicSliderTheme;
  className?: string;
  heightClass?: string;
  ariaLabel?: string;
}

export const CosmicSlider: React.FC<CosmicSliderProps> = ({
  value,
  min = 0,
  max,
  step = 1,
  onChange,
  disabled = false,
  theme = 'amber',
  className = '',
  heightClass = 'h-2',
  ariaLabel,
}) => {
  const safeMax = Math.max(min, max);
  const clamped = Math.max(min, Math.min(safeMax, value));
  const range = safeMax - min;
  const pct = range > 0 ? ((clamped - min) / range) * 100 : 0;

  const resolveColors = () => {
    if (theme === 'durability') {
      if (pct <= 30) {
        return {
          fill: 'from-rose-600 via-rose-500 to-rose-400',
          thumb: 'bg-rose-400 border-rose-100 shadow-[0_0_12px_rgba(244,63,94,0.85)]',
          glow: 'shadow-[inset_0_0_8px_rgba(244,63,94,0.25)]',
        };
      }
      if (pct <= 60) {
        return {
          fill: 'from-amber-600 via-orange-500 to-orange-400',
          thumb: 'bg-orange-400 border-orange-100 shadow-[0_0_12px_rgba(251,146,60,0.85)]',
          glow: 'shadow-[inset_0_0_8px_rgba(251,146,60,0.25)]',
        };
      }
      return {
        fill: 'from-emerald-600 via-emerald-500 to-emerald-400',
        thumb: 'bg-emerald-400 border-emerald-100 shadow-[0_0_12px_rgba(52,211,153,0.85)]',
        glow: 'shadow-[inset_0_0_8px_rgba(52,211,153,0.25)]',
      };
    }
    if (theme === 'cyan') {
      return {
        fill: 'from-cyan-600 via-cyan-500 to-sky-400',
        thumb: 'bg-cyan-300 border-white shadow-[0_0_12px_rgba(34,211,238,0.85)]',
        glow: 'shadow-[inset_0_0_8px_rgba(34,211,238,0.25)]',
      };
    }
    if (theme === 'rose') {
      return {
        fill: 'from-rose-600 via-rose-500 to-pink-400',
        thumb: 'bg-rose-400 border-white shadow-[0_0_12px_rgba(244,63,94,0.85)]',
        glow: 'shadow-[inset_0_0_8px_rgba(244,63,94,0.25)]',
      };
    }
    if (theme === 'emerald') {
      return {
        fill: 'from-emerald-600 via-emerald-500 to-teal-400',
        thumb: 'bg-emerald-400 border-white shadow-[0_0_12px_rgba(52,211,153,0.85)]',
        glow: 'shadow-[inset_0_0_8px_rgba(52,211,153,0.25)]',
      };
    }
    if (theme === 'violet') {
      return {
        fill: 'from-violet-600 via-violet-500 to-fuchsia-400',
        thumb: 'bg-violet-300 border-white shadow-[0_0_12px_rgba(167,139,250,0.85)]',
        glow: 'shadow-[inset_0_0_8px_rgba(167,139,250,0.25)]',
      };
    }
    return {
      fill: 'from-amber-600 via-amber-500 to-yellow-400',
      thumb: 'bg-amber-300 border-white shadow-[0_0_12px_rgba(245,158,11,0.85)]',
      glow: 'shadow-[inset_0_0_8px_rgba(245,158,11,0.25)]',
    };
  };

  const colors = resolveColors();

  return (
    <div
      className={`cosmic-slider relative flex items-center w-full select-none group/slider ${
        disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
      } ${className}`}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Visual recessed dark track */}
      <div
        className={`relative w-full ${heightClass} rounded-full bg-[#070510] border border-white/15 overflow-hidden ${colors.glow}`}
      >
        <div
          className={`h-full rounded-full bg-gradient-to-r ${colors.fill} transition-[width] duration-100`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Tactile glowing orb thumb */}
      <div
        aria-hidden="true"
        className={`cosmic-slider-thumb absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full border-2 pointer-events-none transition-transform duration-150 ${
          colors.thumb
        } ${disabled ? '' : 'group-hover/slider:scale-115 group-active/slider:scale-125'}`}
        style={{ left: `${pct}%` }}
      />

      {/* Accessible native range input overlay (invisible) */}
      <input
        type="range"
        aria-label={ariaLabel}
        min={min}
        max={safeMax}
        step={step}
        disabled={disabled || safeMax <= min}
        value={clamped}
        onChange={(e) => onChange(Number(e.target.value))}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-10 m-0"
      />
    </div>
  );
};
