import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  ScrollText,
  Backpack,
  Sparkles,
  NotebookPen,
  Compass,
  X,
  Moon,
  Calculator,
  HelpCircle,
} from 'lucide-react';

export type NavTab = 'profile' | 'stats' | 'inventory' | 'magic';

export interface BottomNavSteps {
  profile: number;
  stats: number;
  inventory: number;
}

export interface SheetAnchorItem {
  id: string;
  label: string;
  tab: NavTab;
  step?: number;
  accentClass: string;
}

export const SHEET_ANCHORS: SheetAnchorItem[] = [
  { id: 'identidade', label: 'Identidade', tab: 'profile', step: 0, accentClass: 'text-violet-300 border-violet-500/25 hover:border-violet-400/60' },
  { id: 'vantagens', label: 'Vantagens', tab: 'profile', step: 1, accentClass: 'text-violet-300 border-violet-500/25 hover:border-violet-400/60' },
  { id: 'personalidade', label: 'Personalidade', tab: 'profile', step: 1, accentClass: 'text-violet-300 border-violet-500/25 hover:border-violet-400/60' },
  { id: 'dominios', label: 'Domínios', tab: 'profile', step: 2, accentClass: 'text-fuchsia-300 border-fuchsia-500/25 hover:border-fuchsia-400/60' },
  { id: 'spiritus', label: 'Spiritus', tab: 'profile', step: 2, accentClass: 'text-fuchsia-300 border-fuchsia-500/25 hover:border-fuchsia-400/60' },
  { id: 'fisico', label: 'Físico', tab: 'stats', step: 0, accentClass: 'text-rose-300 border-rose-500/25 hover:border-rose-400/60' },
  { id: 'mental', label: 'Mental', tab: 'stats', step: 1, accentClass: 'text-cyan-300 border-cyan-500/25 hover:border-cyan-400/60' },
  { id: 'social', label: 'Social', tab: 'stats', step: 2, accentClass: 'text-emerald-300 border-emerald-500/25 hover:border-emerald-400/60' },
  { id: 'natureza', label: 'Natureza', tab: 'stats', step: 3, accentClass: 'text-violet-300 border-violet-500/25 hover:border-violet-400/60' },
  { id: 'hp', label: 'Pontos de Vida', tab: 'stats', step: 3, accentClass: 'text-rose-300 border-rose-500/25 hover:border-rose-400/60' },
  { id: 'inv-equipamentos', label: 'Equipamentos', tab: 'inventory', step: 0, accentClass: 'text-amber-300 border-amber-500/25 hover:border-amber-400/60' },
  { id: 'inv-riquezas', label: 'Bolsa & Mochila', tab: 'inventory', step: 1, accentClass: 'text-amber-300 border-amber-500/25 hover:border-amber-400/60' },
  { id: 'inv-armazem', label: 'Armazém', tab: 'inventory', step: 2, accentClass: 'text-amber-300 border-amber-500/25 hover:border-amber-400/60' },
  { id: 'hab-especiais', label: 'Habilidades', tab: 'magic', accentClass: 'text-fuchsia-300 border-fuchsia-500/25 hover:border-fuchsia-400/60' },
  { id: 'hab-grimorio', label: 'Grimório', tab: 'magic', accentClass: 'text-fuchsia-300 border-fuchsia-500/25 hover:border-fuchsia-400/60' },
];

export interface BottomNavProps {
  activeTab: NavTab;
  subSteps: BottomNavSteps;
  onSelectTab: (tab: NavTab) => void;
  onSelectAnchor: (anchor: SheetAnchorItem) => void;
  activeToast?: { label: string; badgeClass: string } | null;
  notesCount: number;
  onOpenNotes: () => void;
  onOpenRest?: () => void;
  onOpenFocusExp?: () => void;
  onOpenGuide?: () => void;
  onOpenAurora?: () => void;
}

const STATS_STEP_THEMES = [
  {
    label: 'Físico',
    activeClass:
      'bg-rose-500/20 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.4)] border-transparent',
    ringStroke: '#fb7185',
    ringGlow: 'rgba(244,63,94,0.85)',
  },
  {
    label: 'Mental',
    activeClass:
      'bg-cyan-500/20 text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.4)] border-transparent',
    ringStroke: '#22d3ee',
    ringGlow: 'rgba(34,211,238,0.85)',
  },
  {
    label: 'Social',
    activeClass:
      'bg-emerald-500/20 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.4)] border-transparent',
    ringStroke: '#34d399',
    ringGlow: 'rgba(16,185,129,0.85)',
  },
  {
    label: 'Natureza & Pontos de Vida',
    activeClass:
      'bg-violet-500/20 text-violet-300 shadow-[0_0_15px_rgba(167,139,250,0.4)] border-transparent',
    ringStroke: '#a78bfa',
    ringGlow: 'rgba(167,139,250,0.85)',
  },
] as const;

const PROFILE_STEP_LABELS = [
  'Identidade',
  'Vantagens & Personalidade',
  'Domínios & Spiritus',
];

const INVENTORY_STEP_LABELS = [
  'Equipamentos',
  'Riquezas & Mochila',
  'Armazém',
];

function polarToCartesian(cx: number, cy: number, radius: number, angleInDegrees: number) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: cx + radius * Math.cos(angleInRadians),
    y: cy + radius * Math.sin(angleInRadians),
  };
}

function describeArc(cx: number, cy: number, radius: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return ['M', start.x, start.y, 'A', radius, radius, 0, largeArcFlag, 0, end.x, end.y].join(' ');
}

/**
 * Xbox 360 Ring-of-Light style segmented border ring around circular switch buttons.
 */
const RingOfLight: React.FC<{
  count: number;
  activeIndex: number;
  isTabActive: boolean;
  strokeColor: string;
  glowColor: string;
}> = ({ count, activeIndex, isTabActive, strokeColor, glowColor }) => {
  const cx = 24;
  const cy = 24;
  const r = 21.25;
  const gapDeg = count === 4 ? 22 : 24;
  const spanDeg = (360 - count * gapDeg) / count;
  // Start at Top-Left (esquerda superior) and progress clockwise (sentido horário)
  const stepDeg = 360 / count;
  const baseOffset = 360 - stepDeg + gapDeg / 2;

  return (
    <svg
      viewBox="0 0 48 48"
      className="pointer-events-none absolute -inset-[2px] w-[calc(100%+4px)] h-[calc(100%+4px)] overflow-visible"
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, idx) => {
        const startAngle = baseOffset + idx * (spanDeg + gapDeg);
        const endAngle = startAngle + spanDeg;
        const isLit = isTabActive && idx === activeIndex;
        const d = describeArc(cx, cy, r, startAngle, endAngle);

        return (
          <path
            key={idx}
            d={d}
            fill="none"
            stroke={isLit ? strokeColor : isTabActive ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.07)'}
            strokeWidth={isLit ? 2.75 : 1.75}
            strokeLinecap="round"
            style={
              isLit
                ? {
                    filter: `drop-shadow(0 0 4px ${glowColor})`,
                    transition: 'stroke 220ms ease, stroke-width 220ms ease, filter 220ms ease',
                  }
                : { transition: 'stroke 220ms ease, stroke-width 220ms ease' }
            }
          />
        );
      })}
    </svg>
  );
};

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  subSteps,
  onSelectTab,
  onSelectAnchor,
  activeToast,
  notesCount,
  onOpenNotes,
  onOpenRest,
  onOpenFocusExp,
  onOpenGuide,
  onOpenAurora,
}) => {
  const [isAnchorMenuOpen, setIsAnchorMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  const statsTheme =
    STATS_STEP_THEMES[subSteps.stats % STATS_STEP_THEMES.length] || STATS_STEP_THEMES[0];

  useEffect(() => {
    if (!isAnchorMenuOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setIsAnchorMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsAnchorMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isAnchorMenuOpen]);

  return (
    <nav
      ref={navRef}
      className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 bg-[#030014]/90 backdrop-blur-2xl border border-white/10 rounded-full px-2 py-1.5 z-50 shadow-[0_10px_40px_rgba(0,0,0,0.7)]"
      role="navigation"
      aria-label="Navegação rápida de seções"
    >
      {/* Quick Anchor Map Popover */}
      {isAnchorMenuOpen && (
        <div
          className="absolute bottom-[calc(100%+12px)] left-1/2 -translate-x-1/2 w-[310px] sm:w-[360px] bg-[#070414]/95 backdrop-blur-2xl border border-violet-500/30 rounded-2xl p-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.85),0_0_25px_rgba(167,139,250,0.18)] animate-in fade-in slide-in-from-bottom-2 duration-150"
          role="dialog"
          aria-label="Âncoras da ficha e modais"
        >
          <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-white/10">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-violet-300">
              <Compass size={13} className="text-violet-400" />
              <span>Âncoras da Ficha</span>
            </div>
            <button
              type="button"
              onClick={() => setIsAnchorMenuOpen(false)}
              className="w-6 h-6 rounded-lg bg-white/5 hover:bg-white/15 text-white/50 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
              aria-label="Fechar âncoras"
            >
              <X size={13} />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-[42dvh] overflow-y-auto pr-0.5 custom-scrollbar">
            {SHEET_ANCHORS.map((anchor) => (
              <button
                key={anchor.id}
                type="button"
                onClick={() => {
                  setIsAnchorMenuOpen(false);
                  onSelectAnchor(anchor);
                }}
                className={`px-2.5 py-1.5 rounded-xl bg-white/[0.025] hover:bg-white/[0.07] border text-[11px] font-medium text-left truncate transition-all cursor-pointer active:scale-[0.98] ${anchor.accentClass}`}
              >
                {anchor.label}
              </button>
            ))}
          </div>

          {(onOpenRest || onOpenFocusExp || onOpenGuide || onOpenAurora) && (
            <div className="pt-2.5 mt-2.5 border-t border-white/10 flex flex-col gap-1.5">
              <span className="text-[9px] uppercase tracking-widest font-semibold text-white/40">
                Modais & Ferramentas
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {onOpenRest && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsAnchorMenuOpen(false);
                      onOpenRest();
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/25 text-cyan-200 text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <Moon size={12} className="text-cyan-300 shrink-0" />
                    <span>Descanso</span>
                  </button>
                )}
                {onOpenFocusExp && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsAnchorMenuOpen(false);
                      onOpenFocusExp();
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/25 text-violet-200 text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <Calculator size={12} className="text-violet-300 shrink-0" />
                    <span>Focos & EXP</span>
                  </button>
                )}
                {onOpenGuide && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsAnchorMenuOpen(false);
                      onOpenGuide();
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/10 text-slate-200 text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <HelpCircle size={12} className="text-cyan-300 shrink-0" />
                    <span>Guia & Regras</span>
                  </button>
                )}
                {onOpenAurora && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsAnchorMenuOpen(false);
                      onOpenAurora();
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-fuchsia-500/10 hover:bg-fuchsia-500/20 border border-fuchsia-500/25 text-fuchsia-200 text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <Sparkles size={12} className="text-fuchsia-300 shrink-0" />
                    <span>Aurora</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {activeToast && !isAnchorMenuOpen && (
        <div
          className={`pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full border backdrop-blur-xl text-[10px] font-bold uppercase tracking-wider whitespace-nowrap shadow-lg animate-in fade-in slide-in-from-bottom-1 duration-150 ${activeToast.badgeClass}`}
        >
          {activeToast.label}
        </div>
      )}

      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* 1º Menu: Perfil (3 quadrantes — Identidade -> Vantagens & Personalidade -> Domínios & Spiritus) */}
        <button
          type="button"
          onClick={() => onSelectTab('profile')}
          className={`relative flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 ${
            activeTab === 'profile'
              ? 'bg-violet-500/20 text-violet-300 shadow-[0_0_15px_rgba(167,139,250,0.35)]'
              : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
          }`}
          title={`Perfil: ${PROFILE_STEP_LABELS[subSteps.profile % 3]} (clique para alternar)`}
          aria-label="Perfil"
        >
          {activeTab === 'profile' && (
            <RingOfLight
              count={3}
              activeIndex={subSteps.profile % 3}
              isTabActive={true}
              strokeColor="#c4b5fd"
              glowColor="rgba(167,139,250,0.9)"
            />
          )}
          <User
            size={18}
            className={`${activeTab === 'profile' ? 'drop-shadow-[0_0_8px_currentColor]' : ''} transition-transform`}
          />
        </button>

        {/* 2º Menu: Atributos & Saúde (4 quadrantes Xbox 360 — Físico -> Mental -> Social -> Natureza & PV) */}
        <button
          type="button"
          onClick={() => onSelectTab('stats')}
          className={`relative flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 ${
            activeTab === 'stats'
              ? statsTheme.activeClass
              : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
          }`}
          title={`Atributos: ${statsTheme.label} (clique para alternar)`}
          aria-label="Atributos"
        >
          {activeTab === 'stats' && (
            <RingOfLight
              count={4}
              activeIndex={subSteps.stats % 4}
              isTabActive={true}
              strokeColor={statsTheme.ringStroke}
              glowColor={statsTheme.ringGlow}
            />
          )}
          <ScrollText
            size={18}
            className={`${activeTab === 'stats' ? 'drop-shadow-[0_0_8px_currentColor]' : ''} transition-transform`}
          />
        </button>

        {/* 3º Menu: Mochila (3 quadrantes — Equipamentos -> Riquezas & Mochila -> Armazém) */}
        <button
          type="button"
          onClick={() => onSelectTab('inventory')}
          className={`relative flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 ${
            activeTab === 'inventory'
              ? 'bg-amber-500/20 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.35)]'
              : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
          }`}
          title={`Mochila: ${INVENTORY_STEP_LABELS[subSteps.inventory % 3]} (clique para alternar)`}
          aria-label="Inventário"
        >
          {activeTab === 'inventory' && (
            <RingOfLight
              count={3}
              activeIndex={subSteps.inventory % 3}
              isTabActive={true}
              strokeColor="#fcd34d"
              glowColor="rgba(245,158,11,0.9)"
            />
          )}
          <Backpack
            size={18}
            className={`${activeTab === 'inventory' ? 'drop-shadow-[0_0_8px_currentColor]' : ''} transition-transform`}
          />
        </button>

        {/* 4º Menu: Habilidades Especiais */}
        <button
          type="button"
          onClick={() => onSelectTab('magic')}
          className={`flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 border ${
            activeTab === 'magic'
              ? 'bg-fuchsia-500/20 text-fuchsia-300 shadow-[0_0_15px_rgba(232,121,249,0.4)] border-fuchsia-400/50'
              : 'text-slate-500 hover:text-slate-300 hover:bg-white/5 border-transparent'
          }`}
          title="Habilidades & Magia"
          aria-label="Magia"
        >
          <Sparkles size={19} className={activeTab === 'magic' ? 'drop-shadow-[0_0_8px_currentColor]' : ''} />
        </button>

        <div className="w-px h-5 bg-white/10 mx-0.5" />

        {/* Âncoras Suaves (Índice Direto de Caixas & Modais) */}
        <button
          type="button"
          onClick={() => setIsAnchorMenuOpen((prev) => !prev)}
          className={`flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 border ${
            isAnchorMenuOpen
              ? 'bg-violet-500/25 text-violet-200 border-violet-400/50 shadow-[0_0_12px_rgba(167,139,250,0.35)]'
              : 'text-slate-400 hover:text-violet-300 hover:bg-violet-500/15 border-transparent'
          }`}
          title="Âncoras rápidas das caixas e modais"
          aria-label="Âncoras rápidas"
          aria-expanded={isAnchorMenuOpen}
        >
          <Compass size={18} />
        </button>

        {/* Notebook & Quick Notes */}
        <button
          type="button"
          onClick={onOpenNotes}
          className="flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full transition-all duration-300 text-slate-400 hover:text-violet-300 hover:bg-violet-500/15 relative group cursor-pointer active:scale-95"
          title="Caderno de Anotações"
          aria-label="Anotações"
        >
          <NotebookPen size={18} className="group-hover:scale-105 transition-transform" />
          {notesCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-violet-500 text-black font-extrabold font-mono tabular-nums text-[10px] flex items-center justify-center shadow-[0_0_8px_rgba(167,139,250,0.6)]">
              {notesCount > 9 ? '9+' : notesCount}
            </span>
          )}
        </button>
      </div>
    </nav>
  );
};
