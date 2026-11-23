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
      'bg-rose-500/20 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.45)] border-rose-400/45',
    dotClass: 'bg-rose-300 shadow-[0_0_6px_rgba(253,164,175,0.9)]',
  },
  {
    label: 'Mental',
    activeClass:
      'bg-cyan-500/20 text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.45)] border-cyan-400/45',
    dotClass: 'bg-cyan-300 shadow-[0_0_6px_rgba(103,232,249,0.9)]',
  },
  {
    label: 'Social',
    activeClass:
      'bg-emerald-500/20 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.45)] border-emerald-400/45',
    dotClass: 'bg-emerald-300 shadow-[0_0_6px_rgba(110,231,183,0.9)]',
  },
  {
    label: 'Natureza & Pontos de Vida',
    activeClass:
      'bg-violet-500/20 text-violet-300 shadow-[0_0_15px_rgba(167,139,250,0.45)] border-violet-400/45',
    dotClass: 'bg-violet-300 shadow-[0_0_6px_rgba(196,181,253,0.9)]',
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

const StepDots: React.FC<{
  count: number;
  activeIndex: number;
  activeDotClass: string;
}> = ({ count, activeIndex, activeDotClass }) => (
  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 flex items-center gap-[3px] pointer-events-none">
    {Array.from({ length: count }).map((_, idx) => (
      <span
        key={idx}
        className={`rounded-full transition-all duration-200 ${
          idx === activeIndex
            ? `w-1.5 h-1 ${activeDotClass}`
            : 'w-1 h-1 bg-white/30'
        }`}
      />
    ))}
  </span>
);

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

      <div className="flex items-center gap-1.5">
        {/* 1º Menu: Perfil (Identidade -> Vantagens & Personalidade -> Domínios & Spiritus) */}
        <button
          type="button"
          onClick={() => onSelectTab('profile')}
          className={`relative flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 border ${
            activeTab === 'profile'
              ? 'bg-violet-500/20 text-violet-300 shadow-[0_0_15px_rgba(167,139,250,0.4)] border-violet-400/40'
              : 'text-slate-500 hover:text-slate-300 hover:bg-white/5 border-transparent'
          }`}
          title={`Perfil: ${PROFILE_STEP_LABELS[subSteps.profile % 3]} (clique para alternar)`}
          aria-label="Perfil"
        >
          <User
            size={18}
            className={`${activeTab === 'profile' ? 'drop-shadow-[0_0_8px_currentColor] -translate-y-0.5' : ''} transition-transform`}
          />
          {activeTab === 'profile' && (
            <StepDots
              count={3}
              activeIndex={subSteps.profile % 3}
              activeDotClass="bg-violet-300 shadow-[0_0_6px_rgba(196,181,253,0.9)]"
            />
          )}
        </button>

        {/* 2º Menu: Atributos & Saúde (Físico -> Mental -> Social -> Natureza & PV) */}
        <button
          type="button"
          onClick={() => onSelectTab('stats')}
          className={`relative flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 border ${
            activeTab === 'stats'
              ? statsTheme.activeClass
              : 'text-slate-500 hover:text-slate-300 hover:bg-white/5 border-transparent'
          }`}
          title={`Atributos: ${statsTheme.label} (clique para alternar)`}
          aria-label="Atributos"
        >
          <ScrollText
            size={18}
            className={`${activeTab === 'stats' ? 'drop-shadow-[0_0_8px_currentColor] -translate-y-0.5' : ''} transition-transform`}
          />
          {activeTab === 'stats' && (
            <StepDots
              count={4}
              activeIndex={subSteps.stats % 4}
              activeDotClass={statsTheme.dotClass}
            />
          )}
        </button>

        {/* 3º Menu: Mochila (Equipamentos -> Riquezas & Mochila -> Armazém) */}
        <button
          type="button"
          onClick={() => onSelectTab('inventory')}
          className={`relative flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 border ${
            activeTab === 'inventory'
              ? 'bg-amber-500/20 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.4)] border-amber-400/40'
              : 'text-slate-500 hover:text-slate-300 hover:bg-white/5 border-transparent'
          }`}
          title={`Mochila: ${INVENTORY_STEP_LABELS[subSteps.inventory % 3]} (clique para alternar)`}
          aria-label="Inventário"
        >
          <Backpack
            size={18}
            className={`${activeTab === 'inventory' ? 'drop-shadow-[0_0_8px_currentColor] -translate-y-0.5' : ''} transition-transform`}
          />
          {activeTab === 'inventory' && (
            <StepDots
              count={3}
              activeIndex={subSteps.inventory % 3}
              activeDotClass="bg-amber-300 shadow-[0_0_6px_rgba(252,211,77,0.9)]"
            />
          )}
        </button>

        {/* 4º Menu: Habilidades Especiais */}
        <button
          type="button"
          onClick={() => onSelectTab('magic')}
          className={`flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 border ${
            activeTab === 'magic'
              ? 'bg-fuchsia-500/20 text-fuchsia-300 shadow-[0_0_15px_rgba(232,121,249,0.4)] border-fuchsia-400/40'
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
