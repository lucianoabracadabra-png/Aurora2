import React from 'react';
import { User, ScrollText, Backpack, Sparkles, NotebookPen } from 'lucide-react';

export type NavTab = 'profile' | 'stats' | 'inventory' | 'magic';

export interface BottomNavSteps {
  profile: number;
  stats: number;
  inventory: number;
}

export interface BottomNavProps {
  activeTab: NavTab;
  subSteps: BottomNavSteps;
  onSelectTab: (tab: NavTab) => void;
  activeToast?: { label: string; badgeClass: string } | null;
  notesCount: number;
  onOpenNotes: () => void;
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
  activeToast,
  notesCount,
  onOpenNotes,
}) => {
  const statsTheme =
    STATS_STEP_THEMES[subSteps.stats % STATS_STEP_THEMES.length] || STATS_STEP_THEMES[0];

  return (
    <nav
      className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 bg-[#030014]/90 backdrop-blur-2xl border border-white/10 rounded-full px-2 py-1.5 z-50 shadow-[0_10px_40px_rgba(0,0,0,0.7)]"
      role="navigation"
      aria-label="Navegação rápida de seções"
    >
      {activeToast && (
        <div
          className={`pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full border backdrop-blur-xl text-[10px] font-bold uppercase tracking-wider whitespace-nowrap shadow-lg animate-in fade-in slide-in-from-bottom-1 duration-150 ${activeToast.badgeClass}`}
        >
          {activeToast.label}
        </div>
      )}

      <div className="flex items-center gap-2">
        {/* 1º Menu: Perfil (3 quadrantes — Identidade -> Vantagens & Personalidade -> Domínios & Spiritus) */}
        <button
          type="button"
          onClick={() => onSelectTab('profile')}
          className={`relative flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 ${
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
          className={`relative flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 ${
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
          className={`relative flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 ${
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
          className={`flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 border ${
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

        {/* Notebook & Quick Notes */}
        <button
          type="button"
          onClick={onOpenNotes}
          className="flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 text-slate-400 hover:text-violet-300 hover:bg-violet-500/15 relative group cursor-pointer active:scale-95"
          title="Caderno de Anotações"
          aria-label="Anotações"
        >
          <NotebookPen size={19} className="group-hover:scale-105 transition-transform" />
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
