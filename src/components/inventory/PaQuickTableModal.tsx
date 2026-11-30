import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Hammer, X } from 'lucide-react';
import {
  GLOBAL_ABSOLUTE_LIMITS,
  ITEM_RARITY_LIST,
  getItemCraftingBudget,
} from '../../utils/itemRarities';
import { useModalLayer } from '../../utils/modalStack';

export interface PaQuickTableModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedStars: number;
  onSelectStars: (stars: number, budgetPa: number) => void;
  onOpenCraftingGuide?: () => void;
}

export const PaQuickTableModal: React.FC<PaQuickTableModalProps> = ({
  isOpen,
  onClose,
  selectedStars,
  onSelectStars,
  onOpenCraftingGuide,
}) => {
  const modalLayer = useModalLayer(isOpen, 85);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modalLayer.isTopLayer()) {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, modalLayer]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
      style={{ zIndex: modalLayer.zIndex }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget && modalLayer.isTopLayer()) {
          onClose();
        }
      }}
    >
      <div
        className="bg-[#0b0816] border border-amber-500/40 rounded-3xl max-w-2xl w-full max-h-[85vh] shadow-2xl flex flex-col overflow-hidden text-xs animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 shrink-0 bg-white/[0.02]">
          <div className="flex items-center gap-2.5 text-amber-400 font-bold text-sm">
            <Hammer size={18} className="text-amber-400" />
            <div className="flex items-center gap-2">
              <span className="uppercase tracking-wider">Tabela de PA & Orçamentos de Criação</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono">
                1★ a 9★
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white/40 hover:text-white p-1 rounded-lg cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto custom-scrollbar flex flex-col gap-4">
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-3 text-amber-200 text-[11px] leading-relaxed">
            <strong>Sistema Bruxo V2.0 (Ponto Zero = 3★):</strong> O item <strong>3★ Comum</strong> vale{' '}
            <strong>0 PA</strong> e representa o arquétipo base da categoria. Qualidades inferiores (
            <strong>1★ = -4 PA</strong>, <strong>2★ = -2 PA</strong>) exigem defeitos reais, e qualidades
            superiores (<strong>4★ = +4 PA</strong> até <strong>9★ = +40 PA</strong>) compram melhorias com custo
            marginal progressivo.
          </div>

          {/* Tabela dos 9 Níveis */}
          <div className="border border-white/10 rounded-2xl overflow-hidden bg-black/40">
            <div className="grid grid-cols-6 gap-2 p-2.5 bg-white/5 border-b border-white/10 font-bold text-[10px] text-white/60 uppercase tracking-wider">
              <span className="col-span-2">Qualidade & Nível</span>
              <span className="text-center">Saldo PA</span>
              <span className="text-center">Red. AP</span>
              <span className="text-center">Precisão</span>
              <span className="text-center">Dano / Dado</span>
            </div>

            <div className="divide-y divide-white/5 text-[11px] font-mono">
              {ITEM_RARITY_LIST.map((r) => {
                const budget = getItemCraftingBudget(r.stars);
                const isSelectedInModal = selectedStars === r.stars;

                return (
                  <div
                    key={r.stars}
                    onClick={() => {
                      onSelectStars(r.stars, budget.pa);
                      onClose();
                    }}
                    className={`grid grid-cols-6 gap-2 p-2.5 items-center transition-colors cursor-pointer hover:bg-white/5 ${
                      isSelectedInModal ? `${r.bgGlow} ring-1 ring-amber-400/50` : ''
                    }`}
                    title="Clique para selecionar este nível no item"
                  >
                    <div className="col-span-2 flex items-center gap-2">
                      <span className={`font-bold ${r.text}`}>{r.starSymbol}</span>
                      <span className="text-slate-200 font-sans font-medium text-xs">{r.name}</span>
                    </div>

                    <div className="text-center font-bold text-amber-300">
                      {budget.pa > 0 ? `+${budget.pa}` : budget.pa} PA
                    </div>

                    <div className="text-center text-cyan-300">
                      {budget.tetos.reducao_ap === 0 ? '—' : `${budget.tetos.reducao_ap} AP`}
                    </div>

                    <div className="text-center text-emerald-300">
                      {budget.tetos.precisao === 0 ? '—' : `+${budget.tetos.precisao}`}
                    </div>

                    <div className="text-center text-rose-300 text-[10px]">
                      {budget.tetos.dano_fixo === 0 ? '—' : `+${budget.tetos.dano_fixo}`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Custos Marginais V2 Rápidos */}
          <div className="bg-black/40 border border-white/10 rounded-2xl p-3 text-[10px] font-mono text-white/70 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            <div>
              <strong className="text-cyan-300">-1 AP Ataque:</strong> 4 / +5 / +6 PA (acum. 4 / 9 / 15)
            </div>
            <div>
              <strong className="text-emerald-300">+1 Precisão / +1 Dado:</strong> 3 / +4 / +5 PA
            </div>
            <div>
              <strong className="text-amber-300">+1 Cobertura (0–5):</strong> 3 / +5 PA por região
            </div>
            <div>
              <strong className="text-sky-300">Proteção /5→/4→/3→/2:</strong> +2 / +3 / +5 PA
            </div>
          </div>

          {/* Limites Globais V2 */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[10px] font-mono">
            <div className="bg-black/30 border border-white/5 rounded-xl p-2 text-center">
              <span className="text-white/40 block">AP Mín. Ataque</span>
              <strong className="text-emerald-300 text-xs">{GLOBAL_ABSOLUTE_LIMITS.ap_minimo_absoluto} AP</strong>
            </div>
            <div className="bg-black/30 border border-white/5 rounded-xl p-2 text-center">
              <span className="text-white/40 block">AP Mín. Defesa</span>
              <strong className="text-sky-300 text-xs">{GLOBAL_ABSOLUTE_LIMITS.bloqueio_ap_minimo} AP</strong>
            </div>
            <div className="bg-black/30 border border-white/5 rounded-xl p-2 text-center">
              <span className="text-white/40 block">Cobertura Máx.</span>
              <strong className="text-cyan-300 text-xs">0 a {GLOBAL_ABSOLUTE_LIMITS.cobertura_maxima}</strong>
            </div>
            <div className="bg-black/30 border border-white/5 rounded-xl p-2 text-center">
              <span className="text-white/40 block">Proteção /N</span>
              <strong className="text-amber-300 text-xs">
                /{GLOBAL_ABSOLUTE_LIMITS.protecao_pior_divisor} a /{GLOBAL_ABSOLUTE_LIMITS.protecao_melhor_divisor}
              </strong>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-white/10 shrink-0 bg-black/40">
          {onOpenCraftingGuide && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCraftingGuide();
              }}
              className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold transition-all cursor-pointer flex items-center gap-1.5 text-xs"
            >
              <Hammer size={14} />
              <span>Manual Completo no Guia</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold cursor-pointer transition-all ml-auto text-xs"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
