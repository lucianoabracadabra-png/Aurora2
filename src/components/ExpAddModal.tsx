import React, { useEffect, useMemo, useState } from 'react';
import { Coins, Plus, RotateCcw } from 'lucide-react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { NumericInput } from './ui/NumericInput';

export interface ExpAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  expBudget: { initial: number; campaign: number };
  totalSpent: number;
  onApplyBudget: (nextBudget: { initial: number; campaign: number }) => void;
  readonly?: boolean;
}

const DELTA_PRESETS = [-50, -10, -5, 5, 10, 25, 50] as const;

export const ExpAddModal: React.FC<ExpAddModalProps> = ({
  isOpen,
  onClose,
  expBudget,
  totalSpent,
  onApplyBudget,
  readonly = false,
}) => {
  const [target, setTarget] = useState<'campaign' | 'initial'>('campaign');
  const [mode, setMode] = useState<'delta' | 'set'>('delta');
  const [amount, setAmount] = useState<number>(10);

  useEffect(() => {
    if (isOpen) {
      setTarget('campaign');
      setMode('delta');
      setAmount(10);
    }
  }, [isOpen]);

  const currentInitial = expBudget?.initial ?? 1100;
  const currentCampaign = expBudget?.campaign ?? 0;
  const currentTotal = currentInitial + currentCampaign;
  const currentRemaining = currentTotal - totalSpent;

  const preview = useMemo(() => {
    const safeAmount = Number.isFinite(amount) ? Math.trunc(amount) : 0;
    const nextInitial =
      target === 'initial'
        ? mode === 'delta'
          ? Math.max(0, currentInitial + safeAmount)
          : Math.max(0, safeAmount)
        : currentInitial;

    const nextCampaign =
      target === 'campaign'
        ? mode === 'delta'
          ? Math.max(0, currentCampaign + safeAmount)
          : Math.max(0, safeAmount)
        : currentCampaign;

    const nextTotal = nextInitial + nextCampaign;
    const nextRemaining = nextTotal - totalSpent;
    const hasChanges = nextInitial !== currentInitial || nextCampaign !== currentCampaign;

    return {
      nextInitial,
      nextCampaign,
      nextTotal,
      nextRemaining,
      hasChanges,
    };
  }, [amount, currentCampaign, currentInitial, mode, target, totalSpent]);

  const handleSelectTarget = (nextTarget: 'campaign' | 'initial') => {
    setTarget(nextTarget);
    if (mode === 'set') {
      setAmount(nextTarget === 'campaign' ? currentCampaign : currentInitial);
    }
  };

  const handleSelectMode = (nextMode: 'delta' | 'set') => {
    setMode(nextMode);
    if (nextMode === 'set') {
      setAmount(target === 'campaign' ? currentCampaign : currentInitial);
    } else {
      setAmount(10);
    }
  };

  const handleConfirm = () => {
    if (readonly || !preview.hasChanges) return;
    onApplyBudget({
      initial: preview.nextInitial,
      campaign: preview.nextCampaign,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Gerenciar Banco de EXP"
      subtitle="Adicione ou ajuste pontos de EXP de Criação e Campanha"
      icon={<Coins size={18} />}
      theme="amber"
      maxWidth="md"
      footer={
        <>
          <Button variant="ghost" theme="amber" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            theme="amber"
            size="sm"
            icon={<Plus size={14} />}
            onClick={handleConfirm}
            disabled={readonly || !preview.hasChanges}
          >
            Aplicar EXP
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Seletor de Banco */}
        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] uppercase font-bold tracking-wider text-white/50">
            Banco de Destino
          </span>
          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-black/50 border border-white/10">
            <button
              type="button"
              onClick={() => handleSelectTarget('campaign')}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex flex-col items-center gap-0.5 transition-all cursor-pointer ${
                target === 'campaign'
                  ? 'bg-amber-500/25 border border-amber-400/60 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.25)]'
                  : 'text-white/60 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              <span>Campanha</span>
              <span className="font-mono text-[11px] text-amber-300/90">
                Atual: +{currentCampaign} EXP
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectTarget('initial')}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex flex-col items-center gap-0.5 transition-all cursor-pointer ${
                target === 'initial'
                  ? 'bg-amber-500/25 border border-amber-400/60 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.25)]'
                  : 'text-white/60 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              <span>Criação</span>
              <span className="font-mono text-[11px] text-white/80">
                Atual: {currentInitial} EXP
              </span>
            </button>
          </div>
        </div>

        {/* Modo de Ajuste */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-white/50">
              Operação
            </span>
            <div className="flex items-center rounded-xl bg-black/50 border border-white/10 p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => handleSelectMode('delta')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer font-semibold ${
                  mode === 'delta'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Adicionar / Remover
              </button>
              <button
                type="button"
                onClick={() => handleSelectMode('set')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer font-semibold ${
                  mode === 'set'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Definir Valor
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <NumericInput
              value={amount}
              onChange={(val) => setAmount(val)}
              allowNegative={mode === 'delta'}
              min={mode === 'set' ? 0 : undefined}
              fallbackValue={0}
              aria-label={mode === 'delta' ? 'Quantidade de EXP a somar ou subtrair' : 'Novo valor de EXP'}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-amber-500/30 text-white font-mono text-base font-bold text-center focus:outline-none focus:border-amber-400"
            />
            <button
              type="button"
              onClick={() => {
                setMode('set');
                setAmount(0);
              }}
              className="px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
              title={`Zerar banco de ${target === 'campaign' ? 'Campanha' : 'Criação'}`}
            >
              <RotateCcw size={13} />
              <span>Zerar</span>
            </button>
          </div>

          {mode === 'delta' && (
            <div className="flex flex-wrap items-center gap-1.5">
              {DELTA_PRESETS.map((preset) => {
                const isSelected = amount === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(preset)}
                    className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500/30 border-amber-400 text-amber-200 shadow-[0_0_8px_rgba(245,158,11,0.3)]'
                        : preset < 0
                        ? 'bg-rose-500/10 hover:bg-rose-500/20 border-rose-500/25 text-rose-300'
                        : 'bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/25 text-emerald-300'
                    }`}
                  >
                    {preset > 0 ? `+${preset}` : preset}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Pré-visualização */}
        <div className="p-3.5 rounded-2xl bg-black/50 border border-white/10 flex flex-col gap-2">
          <span className="text-[10px] uppercase font-bold tracking-wider text-white/50">
            Pré-visualização do Saldo
          </span>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="flex flex-col gap-0.5 p-2 rounded-xl bg-white/[0.02] border border-white/5">
              <span className="text-[10px] text-white/50 uppercase font-semibold">Criação</span>
              <div className="font-mono font-bold text-white flex items-center gap-1.5">
                <span className={preview.nextInitial !== currentInitial ? 'text-white/50 line-through' : ''}>
                  {currentInitial}
                </span>
                {preview.nextInitial !== currentInitial && (
                  <>
                    <span className="text-white/30">➔</span>
                    <span className="text-amber-300">{preview.nextInitial} EXP</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-0.5 p-2 rounded-xl bg-white/[0.02] border border-white/5">
              <span className="text-[10px] text-white/50 uppercase font-semibold">Campanha</span>
              <div className="font-mono font-bold text-amber-300 flex items-center gap-1.5">
                <span className={preview.nextCampaign !== currentCampaign ? 'text-white/50 line-through' : ''}>
                  +{currentCampaign}
                </span>
                {preview.nextCampaign !== currentCampaign && (
                  <>
                    <span className="text-white/30">➔</span>
                    <span className="text-amber-200">+{preview.nextCampaign} EXP</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-0.5 p-2 rounded-xl bg-white/[0.02] border border-white/5">
              <span className="text-[10px] text-white/50 uppercase font-semibold">Total Disponível</span>
              <div className="font-mono font-bold text-cyan-300 flex items-center gap-1.5">
                <span className={preview.nextTotal !== currentTotal ? 'text-white/50 line-through' : ''}>
                  {currentTotal}
                </span>
                {preview.nextTotal !== currentTotal && (
                  <>
                    <span className="text-white/30">➔</span>
                    <span>{preview.nextTotal} EXP</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-0.5 p-2 rounded-xl bg-white/[0.02] border border-white/5">
              <span className="text-[10px] text-white/50 uppercase font-semibold">Saldo Restante</span>
              <div className="font-mono font-extrabold flex items-center gap-1.5">
                <span
                  className={
                    preview.nextRemaining !== currentRemaining
                      ? 'text-white/50 line-through'
                      : currentRemaining < 0
                      ? 'text-rose-400'
                      : 'text-emerald-400'
                  }
                >
                  {currentRemaining >= 0 ? `+${currentRemaining}` : currentRemaining}
                </span>
                {preview.nextRemaining !== currentRemaining && (
                  <>
                    <span className="text-white/30">➔</span>
                    <span className={preview.nextRemaining < 0 ? 'text-rose-400' : 'text-emerald-400'}>
                      {preview.nextRemaining >= 0 ? `+${preview.nextRemaining}` : preview.nextRemaining} EXP
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
