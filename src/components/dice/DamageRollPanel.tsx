import React, { useMemo, useState } from 'react';
import { Dices, RotateCcw, SlidersHorizontal, Zap } from 'lucide-react';
import type { DiceRollRequest } from '../DiceRollerModal';
import { computeManualDiceGrowthPreview } from '../../utils/damageManaGrowth';
import { ExtraManaLookupButton } from '../bruxo/ExtraManaReferenceModal';
import { DamageManaGrowthPanel } from './DamageManaGrowthPanel';

type Props = {
  request: Extract<DiceRollRequest, { type: 'damage' }>;
  rollError: string;
  damageResults: { dieIndex: number; sides: number; val: number }[];
  landedAnimationKey: number;
  isRolling: boolean;
  damageModifier: number;
  executeDamageRoll: (formula: string) => void;
  themeColors: { border: string; bgGlow: string; text: string; glow: string };
};

export function DamageRollPanel({
  request,
  rollError,
  damageResults,
  landedAnimationKey,
  isRolling,
  damageModifier,
  executeDamageRoll,
  themeColors,
}: Props) {
  const [showManualGrowth, setShowManualGrowth] = useState<boolean>(false);
  const [stageDelta, setStageDelta] = useState<number>(0);
  const [selectedOptionDice, setSelectedOptionDice] = useState<string>('');
  const [confirmedBaseStage, setConfirmedBaseStage] = useState<number | null>(null);
  const [localError, setLocalError] = useState<string>('');
  const [lastActiveFormula, setLastActiveFormula] = useState<string>(request.formula);

  const preview = useMemo(
    () =>
      computeManualDiceGrowthPreview({
        baseFormula: request.formula,
        stageDelta,
        selectedOptionDice,
        confirmedBaseStage,
      }),
    [request.formula, stageDelta, selectedOptionDice, confirmedBaseStage],
  );

  const effectiveFormula = preview.ok ? preview.adjustedStats.formula : request.formula;

  const handleQuickRoll = () => {
    setLocalError('');
    setLastActiveFormula(request.formula);
    executeDamageRoll(request.formula);
  };

  const handleRollAdjusted = () => {
    if (isRolling) return;
    setLocalError('');
    if (!preview.ok) {
      setLocalError((preview as { error?: string }).error || 'Fórmula inválida.');
      return;
    }
    if (preview.exceedsMaxStage) {
      setLocalError(
        `O estágio ajustado excede o teto oficial da tabela Dice Growth (máx +${preview.maxStageDeltaAllowed}).`,
      );
      return;
    }
    setLastActiveFormula(effectiveFormula);
    executeDamageRoll(effectiveFormula);
  };

  const activeError = localError || rollError;

  return (
    <div className="flex flex-col gap-4">
      {/* Fórmula e tipo */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white/[0.02] border border-white/5 rounded-xl p-3 text-xs">
        <span className="text-white/60">Fórmula do Ataque:</span>
        <div className="flex items-center gap-2 font-mono">
          <span className="text-amber-400 font-bold text-sm bg-amber-500/10 px-2.5 py-0.5 rounded border border-amber-500/20">
            {damageResults.length > 0 ? lastActiveFormula : effectiveFormula}
          </span>
          <span className="text-white/50 uppercase text-[10px] font-semibold">
            {request.damageType === 'cor'
              ? 'Cortante'
              : request.damageType === 'per'
              ? 'Perfurante'
              : request.damageType === 'esm'
              ? 'Esmagamento'
              : request.damageType}
          </span>
        </div>
      </div>

      {/* Pré-rolagem: Rolar Rápido, Dice Growth Manual e Consulta passiva de Mana Extra */}
      {damageResults.length === 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isRolling}
            onClick={handleQuickRoll}
            className="flex-1 min-h-[42px] px-3 py-2 rounded-xl border border-amber-400/50 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Zap size={14} />
            <span>Rolar Rápido ({request.formula})</span>
          </button>

          <button
            type="button"
            onClick={() => setShowManualGrowth((v) => !v)}
            aria-expanded={showManualGrowth}
            className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              showManualGrowth
                ? 'border-amber-400/60 bg-amber-500/20 text-amber-100'
                : 'border-white/15 bg-white/5 hover:bg-white/10 text-white/80'
            }`}
          >
            <SlidersHorizontal size={14} />
            <span>{showManualGrowth ? 'Ocultar Dice Growth' : 'Dice Growth (Manual)'}</span>
          </button>

          <ExtraManaLookupButton defaultUseFilter="Ataque/Dano" className="min-h-[42px]" />
        </div>
      )}

      {/* Painel manual de Dice Growth (sem Mana) */}
      {showManualGrowth && damageResults.length === 0 && (
        <DamageManaGrowthPanel
          baseFormula={request.formula}
          stageDelta={stageDelta}
          onChangeStageDelta={(n) => {
            setLocalError('');
            setStageDelta(n);
          }}
          selectedOptionDice={selectedOptionDice}
          onChangeSelectedOptionDice={setSelectedOptionDice}
          confirmedBaseStage={confirmedBaseStage}
          onChangeConfirmedBaseStage={setConfirmedBaseStage}
        />
      )}

      {/* Exibição do resultado */}
      <div className="bg-black/30 border border-white/5 rounded-2xl p-6 flex flex-col items-center justify-center min-h-[150px] relative overflow-hidden">
        <div className="absolute inset-0 bg-radial from-amber-500/10 via-transparent to-transparent pointer-events-none" />

        {activeError ? (
          <p role="alert" className="text-sm text-rose-300 break-words text-center">
            {activeError}
          </p>
        ) : damageResults.length === 0 ? (
          <div className="text-center py-3">
            <span className="text-xs uppercase tracking-widest text-white/40 block mb-1">
              Antes de rolar os dados
            </span>
            <span className="text-lg font-mono text-white/75 font-bold">
              Pronto: {effectiveFormula}
            </span>
          </div>
        ) : (
          <div
            key={landedAnimationKey || 'dmg-res'}
            className={`flex flex-col items-center gap-3 relative z-10 ${
              !isRolling && landedAnimationKey > 0 ? 'animate-shake-impact' : ''
            }`}
          >
            <div className="flex items-center justify-center">
              <span
                className={`text-6xl font-black tracking-tight font-mono ${
                  isRolling ? 'scale-110 opacity-70 blur-xs' : 'scale-100'
                } text-amber-400 drop-shadow-[0_0_25px_rgba(245,158,11,0.6)]`}
              >
                {damageResults.reduce((acc, d) => acc + d.val, damageModifier)}
              </span>
            </div>

            {damageResults.length > 1 && (
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-white/60">
                <span>Faces:</span>
                {damageResults.map((d, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-white font-bold"
                  >
                    {d.val}
                  </span>
                ))}
              </div>
            )}

            {damageModifier !== 0 && (
              <span className="text-xs text-amber-300">
                Modificador fixo: {damageModifier > 0 ? '+' : ''}
                {damageModifier}
              </span>
            )}

            <div className="flex items-center gap-3 pt-1">
              <div className="flex items-center gap-1.5 text-xs bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 px-3 py-1 rounded-full">
                <span className="text-[10px] uppercase tracking-wider font-bold">AP:</span>
                <span className="font-mono font-bold">{request.ap ?? 0}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-3 py-1 rounded-full">
                <span className="text-[10px] uppercase tracking-wider font-bold">Precisão:</span>
                <span className="font-mono font-bold">+{request.precision ?? 0}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Botão de rolagem com estágio manual / Rerrolagem */}
      {damageResults.length === 0 ? (
        showManualGrowth && (
          <button
            type="button"
            disabled={isRolling}
            onClick={handleRollAdjusted}
            className={`w-full min-h-[46px] py-3.5 rounded-xl border font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer ${
              isRolling
                ? 'opacity-50 cursor-not-allowed border-white/10 text-white/40'
                : `${themeColors.border} ${themeColors.bgGlow} ${themeColors.text} ${themeColors.glow} hover:brightness-125`
            }`}
          >
            <Dices size={15} />
            <span>Rolar Dano ({effectiveFormula})</span>
          </button>
        )
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isRolling}
            onClick={() => executeDamageRoll(lastActiveFormula)}
            className="flex-1 min-h-[44px] py-3 rounded-xl border bg-white/5 border-white/10 hover:bg-white/10 text-white hover:border-white/20 font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw size={15} className={isRolling ? 'animate-spin' : ''} />
            <span>Rolar Novamente ({lastActiveFormula})</span>
          </button>
          <ExtraManaLookupButton defaultUseFilter="Ataque/Dano" className="min-h-[44px]" />
        </div>
      )}
    </div>
  );
}
