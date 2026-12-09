import React from 'react';
import {Coins,Plus,List} from 'lucide-react';
type Props={normalizedCurrency:{gold:number;silver:number;copper:number};readonly:boolean;onMove:()=>void;onHistory:()=>void};
export function CurrencyPanel({normalizedCurrency,readonly,onMove,onHistory}:Props){
 return (
<div id="inv-riquezas" className="scroll-mt-6 snap-start bg-gradient-to-r from-amber-500/10 via-yellow-500/5 to-amber-600/10 border border-amber-500/25 rounded-3xl p-4 sm:p-5 shadow-[0_8px_32px_rgba(0,0,0,0.3)] flex flex-col gap-3.5 w-full transition-all">
        {/* Linha 1: Título e Botões de Ação Menores (+ e Histórico) + Saldo Consolidado */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Coins size={16} className="text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
            <span className="text-xs uppercase font-bold tracking-wider text-amber-300 whitespace-nowrap select-none">
              Bolsa de Riquezas
            </span>
          </div>

          {/* Saldo total e botões no canto superior direito */}
          <div className="flex items-center gap-2">
            {/* Código de Saldo Total Consolidado ex: 52o08p02c */}
            <div className="px-2.5 py-1 rounded-lg bg-black/60 border border-amber-500/30 font-mono font-bold text-xs text-amber-300 tracking-wider shadow-inner select-none" title="Saldo Total Consolidado">
              {`${normalizedCurrency.gold}o${normalizedCurrency.silver.toString().padStart(2, '0')}p${normalizedCurrency.copper.toString().padStart(2, '0')}c`}
            </div>

            {!readonly && (
              <button
                type="button"
                onClick={onMove}
                className="w-11 h-11 sm:w-9 sm:h-9 rounded-lg bg-amber-500/25 hover:bg-amber-500/40 active:scale-95 text-amber-300 hover:text-amber-100 border border-amber-500/50 hover:border-amber-400 flex items-center justify-center transition-all shadow-[0_0_10px_rgba(245,158,11,0.2)] cursor-pointer"
                title="Movimentar Moedas (Incrementar / Decrementar)"
              >
                <Plus size={15} className="stroke-[3]" />
              </button>
            )}

            <button
              type="button"
              onClick={onHistory}
              className="w-11 h-11 sm:w-9 sm:h-9 rounded-lg bg-black/60 hover:bg-black/90 active:scale-95 text-amber-300/80 hover:text-amber-300 border border-white/15 hover:border-amber-500/50 flex items-center justify-center transition-all shadow-sm cursor-pointer"
              title="Histórico de Transações da Bolsa"
            >
              <List size={14} className="stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* Linha 2: Caixinhas de Ouro, Prata e Cobre */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full items-center">
          {/* Ouro */}
          <div className="flex items-center justify-center gap-2 bg-black/60 px-3 py-2 rounded-xl border border-amber-500/30 shadow-inner select-none w-full h-9 sm:h-10" title="Ouro">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.8)] inline-block shrink-0" />
            <span className="font-mono font-bold text-amber-300 text-xs sm:text-sm">{normalizedCurrency.gold}</span>
          </div>

          {/* Prata */}
          <div className="flex items-center justify-center gap-2 bg-black/60 px-3 py-2 rounded-xl border border-slate-300/30 shadow-inner select-none w-full h-9 sm:h-10" title="Prata">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-300 shadow-[0_0_8px_rgba(203,213,225,0.8)] inline-block shrink-0" />
            <span className="font-mono font-bold text-slate-200 text-xs sm:text-sm">{normalizedCurrency.silver}</span>
          </div>

          {/* Cobre */}
          <div className="flex items-center justify-center gap-2 bg-black/60 px-3 py-2 rounded-xl border border-orange-500/30 shadow-inner select-none w-full h-9 sm:h-10" title="Cobre">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.8)] inline-block shrink-0" />
            <span className="font-mono font-bold text-orange-300 text-xs sm:text-sm">{normalizedCurrency.copper}</span>
          </div>
        </div>
      </div>
 );
}
