import React from 'react';
import { Plus } from 'lucide-react';

export interface ExpSummaryBarProps {
  initialExp: number;
  campaignExp: number;
  totalSpent: number;
  remainingExp: number;
  canAddExp?: boolean;
  onOpenAddExp: () => void;
  className?: string;
}

export const ExpSummaryBar: React.FC<ExpSummaryBarProps> = ({
  initialExp,
  campaignExp,
  totalSpent,
  remainingExp,
  canAddExp = true,
  onOpenAddExp,
  className = '',
}) => {
  return (
    <div
      className={`grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] gap-2 sm:gap-2.5 items-stretch ${className}`}
    >
      {/* Caixa 1: Criação em cima de Campanha */}
      <div className="rounded-2xl bg-black/45 border border-white/10 px-2.5 sm:px-3.5 py-2.5 flex flex-col justify-center gap-1 min-w-0">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <span className="text-[9px] sm:text-[10px] uppercase font-bold text-white/50 tracking-wider truncate">
            Criação
          </span>
          <span className="font-mono tabular-nums text-[11px] sm:text-xs font-bold text-white whitespace-nowrap shrink-0">
            {initialExp} EXP
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 min-w-0">
          <span className="text-[9px] sm:text-[10px] uppercase font-bold text-white/50 tracking-wider truncate">
            Campanha
          </span>
          <span className="font-mono tabular-nums text-[11px] sm:text-xs font-bold text-amber-300 whitespace-nowrap shrink-0">
            {campaignExp >= 0 ? `+${campaignExp}` : campaignExp} EXP
          </span>
        </div>
      </div>

      {/* Caixa 2: Total Gasto | Saldo Restante */}
      <div className="rounded-2xl bg-black/45 border border-white/10 px-2.5 sm:px-3.5 py-2.5 grid grid-cols-2 divide-x divide-white/10 items-center min-w-0">
        <div className="flex flex-col justify-center gap-0.5 pr-2 sm:pr-3 min-w-0">
          <span className="text-[9px] sm:text-[10px] uppercase font-bold text-white/50 tracking-wider truncate">
            Total Gasto
          </span>
          <span className="font-mono tabular-nums text-xs sm:text-sm font-bold text-cyan-300 whitespace-nowrap">
            {totalSpent} EXP
          </span>
        </div>

        <div className="flex flex-col justify-center gap-0.5 pl-2 sm:pl-3 min-w-0">
          <span className="text-[9px] sm:text-[10px] uppercase font-bold text-white/50 tracking-wider truncate">
            Saldo Restante
          </span>
          <span
            className={`font-mono tabular-nums text-xs sm:text-sm font-extrabold whitespace-nowrap ${
              remainingExp < 0 ? 'text-rose-400 animate-pulse' : 'text-emerald-400'
            }`}
          >
            {remainingExp >= 0 ? `+${remainingExp}` : remainingExp} EXP
          </span>
        </div>
      </div>

      {/* Caixa 3: Botão + EXP */}
      <button
        type="button"
        onClick={onOpenAddExp}
        disabled={!canAddExp}
        aria-label="Adicionar EXP"
        title={canAddExp ? 'Adicionar ou ajustar EXP' : 'Sem permissão para alterar EXP'}
        className={`rounded-2xl border px-3 sm:px-4 py-2.5 flex items-center justify-center gap-1.5 font-bold text-xs whitespace-nowrap transition-all shrink-0 ${
          canAddExp
            ? 'bg-amber-500/15 hover:bg-amber-500/25 border-amber-400/40 hover:border-amber-400/75 text-amber-200 cursor-pointer active:scale-[0.98] shadow-[0_0_16px_rgba(245,158,11,0.12)]'
            : 'bg-black/35 border-white/10 text-white/30 cursor-not-allowed'
        }`}
      >
        <Plus size={14} className="shrink-0" />
        <span>EXP</span>
      </button>
    </div>
  );
};
