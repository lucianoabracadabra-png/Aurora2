import React from 'react';
import { User, ScrollText, Backpack, Sparkles, NotebookPen } from 'lucide-react';

export interface BottomNavProps {
  activeTab: 'profile' | 'stats' | 'inventory' | 'magic';
  onNavigate: (sectionId: string) => void;
  notesCount: number;
  onOpenNotes: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onNavigate,
  notesCount,
  onOpenNotes,
}) => {
  return (
    <nav
      className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 bg-[#030014]/90 backdrop-blur-2xl border border-white/10 rounded-full px-2 py-1.5 z-50 shadow-[0_10px_40px_rgba(0,0,0,0.7)]"
      role="navigation"
      aria-label="Navegação rápida de seções"
    >
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onNavigate('identidade')}
          className={`flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 ${
            activeTab === 'profile'
              ? 'bg-violet-500/20 text-violet-300 shadow-[0_0_15px_rgba(167,139,250,0.4)] border border-violet-400/40'
              : 'text-slate-500 hover:text-slate-300 hover:bg-white/5 border border-transparent'
          }`}
          title="Perfil, Alinhamento & Saúde"
          aria-label="Perfil"
        >
          <User size={19} className={activeTab === 'profile' ? 'drop-shadow-[0_0_8px_currentColor]' : ''} />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('fisico')}
          className={`flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 ${
            activeTab === 'stats'
              ? 'bg-cyan-500/20 text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.4)] border border-cyan-400/40'
              : 'text-slate-500 hover:text-slate-300 hover:bg-white/5 border border-transparent'
          }`}
          title="Atributos & Perícias"
          aria-label="Atributos"
        >
          <ScrollText size={19} className={activeTab === 'stats' ? 'drop-shadow-[0_0_8px_currentColor]' : ''} />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('equipamentos')}
          className={`flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 ${
            activeTab === 'inventory'
              ? 'bg-amber-500/20 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.4)] border border-amber-400/40'
              : 'text-slate-500 hover:text-slate-300 hover:bg-white/5 border border-transparent'
          }`}
          title="Equipamento & Inventário"
          aria-label="Inventário"
        >
          <Backpack size={19} className={activeTab === 'inventory' ? 'drop-shadow-[0_0_8px_currentColor]' : ''} />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('hab-especiais')}
          className={`flex items-center justify-center w-11 h-11 rounded-full transition-all duration-300 cursor-pointer active:scale-95 ${
            activeTab === 'magic'
              ? 'bg-fuchsia-500/20 text-fuchsia-300 shadow-[0_0_15px_rgba(232,121,249,0.4)] border border-fuchsia-400/40'
              : 'text-slate-500 hover:text-slate-300 hover:bg-white/5 border border-transparent'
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
