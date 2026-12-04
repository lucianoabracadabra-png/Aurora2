import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Check, Trash2, ArrowUpRight, ArrowDownRight, Wand2, ShieldAlert } from 'lucide-react';
import { GmModifier, ModifierCondition } from '../types';
import { ConfirmModal } from './ui/ConfirmModal';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  targetName: string; // Ex: 'Força', 'Armas Brancas', etc.
  targetType: string;
  currentModifier?: GmModifier;
  onSaveModifier: (name: string, modifier: GmModifier | null) => void;
  isGmView?: boolean;
}

export const GmModifierModal: React.FC<Props> = ({
  isOpen,
  onClose,
  targetName,
  targetType,
  currentModifier,
  onSaveModifier,
  isGmView = true,
}) => {
  const [bonus, setBonus] = useState<number>(0);
  const [condition, setCondition] = useState<ModifierCondition>('normal');
  const [conditionReason, setConditionReason] = useState<string>('');
  const [reasonsList, setReasonsList] = useState<string[]>([]);
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const curBonus = currentModifier?.bonus ?? 0;
      setBonus(curBonus);
      setCondition(currentModifier?.condition ?? 'normal');
      setConditionReason(currentModifier?.conditionReason || currentModifier?.reason || '');

      // Inicializa a lista de razões para cada ponto
      const absCount = Math.abs(curBonus);
      const existing = currentModifier?.reasons || [];
      const initialReasons: string[] = [];
      for (let i = 0; i < absCount; i++) {
        initialReasons.push(existing[i] || (i === 0 ? (currentModifier?.reason || '') : ''));
      }
      setReasonsList(initialReasons);
    }
  }, [isOpen, currentModifier]);

  // Se não for GM ou não estiver aberto, não renderiza
  if (!isOpen || !isGmView || typeof document === 'undefined') return null;

  const handleAdjustBonus = (newBonus: number) => {
    const clamped = Math.max(-10, Math.min(10, newBonus));
    setBonus(clamped);

    const absCount = Math.abs(clamped);
    setReasonsList(prev => {
      const next = [...prev];
      if (next.length < absCount) {
        while (next.length < absCount) {
          next.push('');
        }
      } else if (next.length > absCount) {
        return next.slice(0, absCount);
      }
      return next;
    });
  };

  const handleUpdateReasonLine = (index: number, val: string) => {
    setReasonsList(prev => {
      const next = [...prev];
      next[index] = val;
      return next;
    });
  };

  const handleSave = () => {
    const trimmedReasons = reasonsList.map(r => r.trim()).filter(Boolean);
    const trimmedConditionReason = conditionReason.trim();

    if (bonus === 0 && condition === 'normal') {
      onSaveModifier(targetName, null);
    } else {
      onSaveModifier(targetName, {
        bonus,
        condition,
        conditionReason: trimmedConditionReason || undefined,
        reasons: reasonsList,
        reason: trimmedConditionReason || (trimmedReasons.length > 0 ? trimmedReasons.join('; ') : undefined),
      });
    }
    onClose();
  };

  const handleRemove = () => {
    onSaveModifier(targetName, null);
    onClose();
  };

  return createPortal(
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 cosmic-overlay cosmic-legacy-dialog"
      onClick={onClose}
    >
      <div 
        className="bg-[#0b0816] border border-amber-500/40 rounded-3xl max-w-lg w-full shadow-2xl flex flex-col overflow-hidden text-xs animate-in zoom-in-95 duration-200 ease-out"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Exclusivo do GM */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 bg-white/[0.02]">
          <div className="flex items-center gap-2.5 text-amber-400 font-bold text-sm">
            <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
              <Wand2 size={16} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="uppercase tracking-wider">Modificador do GM</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/30 text-amber-300 font-mono font-bold">
                  Restrito
                </span>
              </div>
              <p className="text-[11px] font-mono text-white/50 font-normal">
                {targetType === 'attribute' || targetType === 'atributo' ? 'Atributo:' : targetType === 'skill' || targetType === 'perícia' ? 'Perícia:' : targetType.charAt(0).toUpperCase() + targetType.slice(1) + ':'} <span className="text-amber-300 font-bold">{targetName}</span>
              </p>
            </div>
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            className="cosmic-close text-white/40 hover:text-white p-1 rounded-lg cursor-pointer transition-colors" aria-label="Fechar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 flex flex-col gap-4 overflow-y-auto max-h-[75vh] custom-scrollbar">
          {/* Seletor de Condição: Normal / Vantagem / Desvantagem */}
          <div className="flex flex-col gap-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-white/60">
              Condição no Teste
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setCondition('normal')}
                className={`py-2 px-3 rounded-xl border flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                  condition === 'normal'
                    ? 'bg-white/15 border-white/40 text-white shadow-[0_0_12px_rgba(255,255,255,0.15)]'
                    : 'bg-white/[0.03] border-white/10 text-white/40 hover:text-white/80'
                }`}
              >
                <span className="text-xs font-bold">Normal</span>
                <span className="text-[9px] text-white/40">1 Dado</span>
              </button>

              <button
                type="button"
                onClick={() => setCondition('vantagem')}
                className={`py-2 px-3 rounded-xl border flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                  condition === 'vantagem'
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200 shadow-[0_0_15px_rgba(52,211,153,0.35)] ring-1 ring-emerald-400/50'
                    : 'bg-white/[0.03] border-white/10 text-emerald-400/60 hover:text-emerald-300 hover:border-emerald-500/30'
                }`}
              >
                <div className="flex items-center gap-1 text-emerald-400">
                  <ArrowUpRight size={13} className="stroke-[3]" />
                  <span className="text-xs font-bold">Vantagem</span>
                </div>
                <span className="text-[9px] text-emerald-300/60">2D • Maior</span>
              </button>

              <button
                type="button"
                onClick={() => setCondition('desvantagem')}
                className={`py-2 px-3 rounded-xl border flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                  condition === 'desvantagem'
                    ? 'bg-rose-500/25 border-rose-400 text-rose-200 shadow-[0_0_15px_rgba(244,63,94,0.35)] ring-1 ring-rose-400/50'
                    : 'bg-white/[0.03] border-white/10 text-rose-400/60 hover:text-rose-300 hover:border-rose-500/30'
                }`}
              >
                <div className="flex items-center gap-1 text-rose-400">
                  <ArrowDownRight size={13} className="stroke-[3]" />
                  <span className="text-xs font-bold">Desvantagem</span>
                </div>
                <span className="text-[9px] text-rose-300/60">2D • Menor</span>
              </button>
            </div>

            {/* Caixinha com a borda colorida apropriada para declarar o motivo da Vantagem ou Desvantagem */}
            {condition !== 'normal' && (
              <div className={`p-3 rounded-xl border flex flex-col gap-1.5 animate-in fade-in slide-in-from-top-1 duration-200 ${
                condition === 'vantagem'
                  ? 'bg-emerald-950/20 border-emerald-400/60 shadow-[0_0_12px_rgba(52,211,153,0.15)] text-emerald-200'
                  : 'bg-rose-950/20 border-rose-400/60 shadow-[0_0_12px_rgba(244,63,94,0.15)] text-rose-200'
              }`}>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                    {condition === 'vantagem' ? <ArrowUpRight size={12} className="text-emerald-400" /> : <ArrowDownRight size={12} className="text-rose-400" />}
                    <span>Motivo da {condition === 'vantagem' ? 'Vantagem' : 'Desvantagem'}:</span>
                  </span>
                  <span className="text-[9px] font-mono opacity-60">Exibição na Ficha</span>
                </div>
                <input
                  type="text"
                  placeholder={condition === 'vantagem' ? "Ex: Terreno elevado, Inimigo cego, Flanco favorável..." : "Ex: Perna ferida, Baixa visibilidade, Alvo em cobertura..."}
                  value={conditionReason}
                  onChange={(e) => setConditionReason(e.target.value)}
                  className="bg-black/60 border border-white/15 rounded-lg p-2 text-white text-xs focus:outline-none focus:border-white/40"
                />
              </div>
            )}
          </div>

          {/* Seletor de Bônus: Apenas controle de + e - */}
          <div className="flex flex-col gap-2.5 bg-black/40 border border-white/10 rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold uppercase tracking-wider text-white/60">
                Bônus Base do GM (Soma no Teste)
              </label>
              <span className={`text-base font-mono font-bold px-3 py-0.5 rounded-lg border ${
                bonus === 0
                  ? 'bg-white/5 border-white/10 text-white/50'
                  : bonus > 0
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-[0_0_10px_rgba(52,211,153,0.3)]'
                    : 'bg-rose-500/20 border-rose-400 text-rose-300 shadow-[0_0_10px_rgba(244,63,94,0.3)]'
              }`}>
                {bonus > 0 ? `+${bonus}` : bonus}
              </span>
            </div>

            {/* Stepper com + e - */}
            <div className="flex items-center justify-center gap-4 my-1">
              <button
                type="button"
                onClick={() => handleAdjustBonus(bonus - 1)}
                className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/15 active:scale-95 text-white text-lg font-bold flex items-center justify-center border border-white/10 cursor-pointer transition-all shadow-sm"
                title="Diminuir bônus (-1)"
              >
                -
              </button>
              
              <div className="flex flex-col items-center">
                <span className={`text-2xl font-mono font-bold ${bonus > 0 ? 'text-emerald-300' : bonus < 0 ? 'text-rose-300' : 'text-white/60'}`}>
                  {bonus > 0 ? `+${bonus}` : bonus}
                </span>
                <span className="text-[9px] text-white/40 font-mono">pontos de bônus</span>
              </div>

              <button
                type="button"
                onClick={() => handleAdjustBonus(bonus + 1)}
                className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/15 active:scale-95 text-white text-lg font-bold flex items-center justify-center border border-white/10 cursor-pointer transition-all shadow-sm"
                title="Aumentar bônus (+1)"
              >
                +
              </button>
            </div>

            {/* Display Dinâmico de Declarações para cada ponto do bônus (+1, +2, etc.) */}
            {bonus !== 0 && (
              <div className="flex flex-col gap-2 pt-3 border-t border-white/10">
                <span className="text-[10px] uppercase font-bold text-white/50 tracking-wider">
                  Declaração dos Pontos ({reasonsList.length} {reasonsList.length === 1 ? 'motivo' : 'motivos'}):
                </span>

                <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                  {reasonsList.map((reasonText, idx) => {
                    const stepNumber = bonus > 0 ? `+${idx + 1}` : `-${idx + 1}`;
                    return (
                      <div key={idx} className="flex items-center gap-2 bg-black/50 border border-white/10 rounded-xl p-1.5 animate-in fade-in duration-150">
                        <span className={`px-2 py-1 rounded-lg font-mono font-bold text-xs shrink-0 border ${
                          bonus > 0 
                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300' 
                            : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                        }`}>
                          {stepNumber}
                        </span>
                        <input
                          type="text"
                          placeholder={`Motivo do ${stepNumber} (ex: Bênção, Poção, Treino, Maldição...)`}
                          value={reasonText}
                          onChange={(e) => handleUpdateReasonLine(idx, e.target.value)}
                          className="bg-transparent border-none text-slate-100 text-xs w-full focus:outline-none placeholder:text-white/20"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-white/10 bg-black/40">
          {currentModifier ? (
            <button
              type="button"
              onClick={() => setShowConfirmClear(true)}
              className="px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Trash2 size={14} />
              <span>Limpar</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] cursor-pointer flex items-center gap-1.5"
            >
              <Check size={16} />
              <span>Aplicar</span>
            </button>
          </div>
        </div>
      </div>
      <ConfirmModal
        isOpen={showConfirmClear}
        onClose={() => setShowConfirmClear(false)}
        onConfirm={handleRemove}
        title="Limpar Modificador"
        itemName={targetName}
        message="Tem certeza que deseja remover o modificador e todas as justificativas aplicados a este campo?"
        confirmLabel="Limpar"
      />
    </div>,
    document.body
  );
};
