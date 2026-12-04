import {useDialogFocus} from '../../utils/useDialogFocus';
import React, { useEffect,useRef } from 'react';
import { createPortal } from 'react-dom';
import { Coins, History, Minus, Plus, X } from 'lucide-react';
import { CurrencyTransaction } from '../../types';
import { useModalLayer } from '../../utils/modalStack';

export interface CurrencyMoveModalProps {
  isOpen: boolean;
  onClose: () => void;
  normalizedCurrency: { gold: number; silver: number; copper: number };
  moveOpType: 'income' | 'expense';
  onToggleOpType: () => void;
  moveGold: number | '';
  setMoveGold: (val: number | '') => void;
  moveSilver: number | '';
  setMoveSilver: (val: number | '') => void;
  moveCopper: number | '';
  setMoveCopper: (val: number | '') => void;
  moveReason: string;
  setMoveReason: (val: string) => void;
  onConfirm: () => void;
}

export const CurrencyMoveModal: React.FC<CurrencyMoveModalProps> = ({
  isOpen,
  onClose,
  normalizedCurrency,
  moveOpType,
  onToggleOpType,
  moveGold,
  setMoveGold,
  moveSilver,
  setMoveSilver,
  moveCopper,
  setMoveCopper,
  moveReason,
  setMoveReason,
  onConfirm,
}) => {
  const modalLayer = useModalLayer(isOpen, 80);
  const dialogRef=useRef<HTMLDivElement>(null);useDialogFocus(isOpen,dialogRef,modalLayer.isTopLayer);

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
      ref={dialogRef} role="dialog" aria-modal="true" aria-label="Movimentar Moedas" tabIndex={-1} data-cosmic-theme="amber"
      className="cosmic-overlay cosmic-legacy-dialog fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
      style={{ zIndex: modalLayer.zIndex }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget && modalLayer.isTopLayer()) {
          onClose();
        }
      }}
    >
      <div
        className="bg-[#0b0816] border border-amber-500/35 rounded-3xl max-w-lg w-full max-h-[92dvh] overflow-y-auto p-5 sm:p-6 shadow-2xl flex flex-col gap-4 text-xs animate-in fade-in zoom-in-95 duration-200 ease-out"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5 text-amber-400 font-bold text-sm">
            <Coins size={18} />
            <span className="uppercase tracking-wider">Movimentar Moedas</span>
          </div>
          <button
            type="button"
            onClick={onClose} aria-label="Fechar movimentação"
            className="text-white/40 hover:text-white p-1 rounded-lg cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Saldo Total Consolidado */}
        <div className="bg-black/50 border border-white/10 rounded-2xl p-3 flex items-center justify-between text-xs shadow-inner">
          <span className="text-white/60 font-medium">Saldo Atual na Bolsa:</span>
          <div className="flex items-center gap-2 font-mono font-bold">
            <span className="text-amber-300">{normalizedCurrency.gold} O</span>
            <span className="text-white/30">·</span>
            <span className="text-slate-200">{normalizedCurrency.silver} P</span>
            <span className="text-white/30">·</span>
            <span className="text-orange-400">{normalizedCurrency.copper} C</span>
          </div>
        </div>

        {/* Linha Principal de Slots: [ + / - ] [ QTD OURO ] [ QTD PRATA ] [ QTD COBRE ] */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 items-stretch">
          <button
            type="button"
            onClick={onToggleOpType}
            className={`rounded-2xl border-2 flex flex-col items-center justify-center p-2.5 sm:p-3 transition-all cursor-pointer shadow-md active:scale-95 select-none ${
              moveOpType === 'income'
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 hover:bg-emerald-500/30 shadow-[0_0_15px_rgba(52,211,153,0.25)]'
                : 'bg-rose-500/20 border-rose-400 text-rose-300 hover:bg-rose-500/30 shadow-[0_0_15px_rgba(244,63,94,0.25)]'
            }`}
            title="Clique para alternar entre Adicionar (+) e Subtrair (-)"
          >
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-black/40 border border-current">
              {moveOpType === 'income' ? (
                <Plus size={20} className="stroke-[3]" />
              ) : (
                <Minus size={20} className="stroke-[3]" />
              )}
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider mt-1.5 leading-none">
              {moveOpType === 'income' ? 'Adicionar' : 'Subtrair'}
            </span>
          </button>

          <div className="bg-black/50 border border-amber-500/40 rounded-2xl p-2.5 sm:p-3 flex flex-col items-center justify-center gap-1.5 shadow-inner focus-within:border-amber-400 focus-within:ring-1 focus-within:ring-amber-400">
            <div className="flex items-center gap-1 text-[11px] font-bold text-amber-400">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(245,158,11,0.8)] shrink-0" />
              <span>Ouro (O)</span>
            </div>
            <input aria-label="Ouro" type="number"
              min={0}
              placeholder="1"
              value={moveGold}
              onChange={(e) =>
                setMoveGold(e.target.value === '' ? '' : Math.max(0, parseInt(e.target.value, 10) || 0))
              }
              className="w-full bg-transparent text-center font-mono font-bold text-lg sm:text-xl text-amber-300 focus:outline-none placeholder:text-white/20"
            />
          </div>

          <div className="bg-black/50 border border-slate-300/40 rounded-2xl p-2.5 sm:p-3 flex flex-col items-center justify-center gap-1.5 shadow-inner focus-within:border-slate-300 focus-within:ring-1 focus-within:ring-slate-300">
            <div className="flex items-center gap-1 text-[11px] font-bold text-slate-200">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300 shadow-[0_0_6px_rgba(203,213,225,0.8)] shrink-0" />
              <span>Prata (P)</span>
            </div>
            <input aria-label="Prata" type="number"
              min={0}
              placeholder="1"
              value={moveSilver}
              onChange={(e) =>
                setMoveSilver(e.target.value === '' ? '' : Math.max(0, parseInt(e.target.value, 10) || 0))
              }
              className="w-full bg-transparent text-center font-mono font-bold text-lg sm:text-xl text-slate-200 focus:outline-none placeholder:text-white/20"
            />
          </div>

          <div className="bg-black/50 border border-orange-500/40 rounded-2xl p-2.5 sm:p-3 flex flex-col items-center justify-center gap-1.5 shadow-inner focus-within:border-orange-400 focus-within:ring-1 focus-within:ring-orange-400">
            <div className="flex items-center gap-1 text-[11px] font-bold text-orange-400">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-400 shadow-[0_0_6px_rgba(251,146,60,0.8)] shrink-0" />
              <span>Cobre (C)</span>
            </div>
            <input aria-label="Cobre" type="number"
              min={0}
              placeholder="1"
              value={moveCopper}
              onChange={(e) =>
                setMoveCopper(e.target.value === '' ? '' : Math.max(0, parseInt(e.target.value, 10) || 0))
              }
              className="w-full bg-transparent text-center font-mono font-bold text-lg sm:text-xl text-orange-400 focus:outline-none placeholder:text-white/20"
            />
          </div>
        </div>

        {/* Motivo Opcional */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-white/50 uppercase">Motivo / Descrição (Opcional)</label>
          <input
            type="text"
            placeholder="Vazio"
            value={moveReason}
            onChange={(e) => setMoveReason(e.target.value)}
            className="bg-black/60 border border-white/10 rounded-xl p-2 text-slate-200 focus:outline-none focus:border-amber-500/50"
          />
        </div>

        {/* Ações */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer font-medium"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-5 py-2 rounded-xl font-bold transition-all cursor-pointer shadow-md ${
              moveOpType === 'income'
                ? 'bg-emerald-500 hover:bg-emerald-600 text-black shadow-emerald-500/20'
                : 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/20'
            }`}
          >
            Confirmar {moveOpType === 'income' ? 'Incremento' : 'Decremento'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export interface CurrencyHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history?: CurrencyTransaction[];
}

export const CurrencyHistoryModal: React.FC<CurrencyHistoryModalProps> = ({
  isOpen,
  onClose,
  history,
}) => {
  const modalLayer = useModalLayer(isOpen, 80);
  const dialogRef=useRef<HTMLDivElement>(null);useDialogFocus(isOpen,dialogRef,modalLayer.isTopLayer);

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
      ref={dialogRef} role="dialog" aria-modal="true" aria-label="Histórico de transações" tabIndex={-1} data-cosmic-theme="amber" className="cosmic-overlay cosmic-legacy-dialog fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
      style={{ zIndex: modalLayer.zIndex }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget && modalLayer.isTopLayer()) {
          onClose();
        }
      }}
    >
      <div
        className="bg-[#0b0816] border border-amber-500/35 rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl flex flex-col gap-4 text-xs animate-in fade-in zoom-in-95 duration-200 ease-out"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5 text-amber-400 font-bold text-sm">
            <History size={18} />
            <span className="uppercase tracking-wider">Histórico de Transações</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white/40 hover:text-white p-1 rounded-lg cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
          {!history || history.length === 0 ? (
            <div className="text-center py-8 text-white/40 italic">
              Nenhuma transação registrada na bolsa.
            </div>
          ) : (
            history.map((tx) => {
              const isInc = tx.type === 'income';
              const coinName =
                tx.coin === 'gold' ? 'Ouro (O)' : tx.coin === 'silver' ? 'Prata (P)' : 'Cobre (C)';
              return (
                <div
                  key={tx.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/5 hover:border-white/15 transition-all"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-2 py-0.5 rounded-md font-mono font-bold text-xs border ${
                        isInc
                          ? 'text-emerald-400 bg-emerald-950/60 border-emerald-500/30'
                          : 'text-rose-400 bg-rose-950/60 border-rose-500/30'
                      }`}
                    >
                      {isInc ? '+' : '-'}
                      {tx.actualCopper===undefined?tx.amount:tx.actualCopper}
                    </span>
                    <div className="flex flex-col">
                      <span className="font-semibold text-white/90">
                        {tx.reason || (isInc ? 'Incremento' : 'Decremento')}
                      </span>
                      <span className="text-[10px] text-white/40 font-mono">{tx.actualCopper===undefined?coinName:'Cobre (C) · efetivo'}</span>{tx.actualCopper!==undefined&&tx.requestedCopper!==undefined&&tx.requestedCopper!==tx.actualCopper&&<span className="text-[10px] text-amber-300">Solicitado: {tx.requestedCopper} C</span>}
                    </div>
                  </div>
                  <span className="text-[10px] text-white/30 font-mono">
                    {new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              );
            })
          )}
        </div>

        <div className="flex justify-end pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
