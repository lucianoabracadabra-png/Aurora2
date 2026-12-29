import React, { useMemo } from 'react';
import { AlertTriangle, ArrowRight, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { DICE_GROWTH_LEVELS } from '../../data/diceGrowth';
import { computeManualDiceGrowthPreview } from '../../utils/damageManaGrowth';
import { ExtraManaLookupButton } from '../bruxo/ExtraManaReferenceModal';

interface Props {
  baseFormula: string;
  stageDelta: number;
  onChangeStageDelta: (next: number) => void;
  selectedOptionDice: string;
  onChangeSelectedOptionDice: (next: string) => void;
  confirmedBaseStage: number | null;
  onChangeConfirmedBaseStage: (next: number | null) => void;
}

function formatProb(p: number): string {
  const pct = p * 100;
  if (pct >= 1) return `${pct.toFixed(1)}%`;
  if (pct >= 0.01) return `${pct.toFixed(2)}%`;
  return `${pct.toExponential(1)}`;
}

/**
 * Painel estritamente MANUAL de progressão na tabela Dice Growth.
 * Não altera reservas de Mana, não recebe Mana como entrada e não aplica tabela automática.
 */
export const DamageManaGrowthPanel: React.FC<Props> = ({
  baseFormula,
  stageDelta,
  onChangeStageDelta,
  selectedOptionDice,
  onChangeSelectedOptionDice,
  confirmedBaseStage,
  onChangeConfirmedBaseStage,
}) => {
  const preview = useMemo(
    () =>
      computeManualDiceGrowthPreview({
        baseFormula,
        stageDelta,
        selectedOptionDice,
        confirmedBaseStage,
      }),
    [baseFormula, stageDelta, selectedOptionDice, confirmedBaseStage],
  );

  if (!preview.ok) {
    return (
      <div role="alert" className="rounded-xl border border-rose-400/35 bg-rose-500/10 p-3 text-xs text-rose-200">
        {(preview as { error?: string }).error || 'Fórmula de dano inválida.'}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-amber-400/25 bg-black/40 p-3.5 flex flex-col gap-3">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={14} className="text-amber-300" />
          <span className="text-xs font-bold uppercase tracking-wider text-amber-200">
            Dice Growth (Ajuste Manual)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {stageDelta !== 0 && (
            <button
              type="button"
              onClick={() => {
                onChangeStageDelta(0);
                onChangeSelectedOptionDice('');
              }}
              className="text-[11px] text-white/65 hover:text-amber-200 inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw size={11} />
              <span>Restaurar original</span>
            </button>
          )}
          <ExtraManaLookupButton defaultUseFilter="Ataque/Dano" />
        </div>
      </div>

      {/* Alerta se fórmula não tem correspondência exata na tabela */}
      {!preview.hasExactBaseMatch && (
        <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-2.5 text-xs text-amber-100 flex flex-col gap-2">
          <div className="flex items-start gap-2">
            <AlertTriangle size={14} className="text-amber-300 shrink-0 mt-0.5" />
            <div>
              <strong>Fórmula fora da tabela oficial ({preview.parsedBase.dice}).</strong>{' '}
              Confirme o estágio-base na tabela Dice Growth se desejar ajustar manualmente (sugerido por máximo: Estágio {preview.suggestedBaseStage}).
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-[11px] text-amber-200/80">Estágio-base:</label>
            <input
              type="number"
              min={1}
              max={DICE_GROWTH_LEVELS.length}
              value={confirmedBaseStage ?? preview.suggestedBaseStage}
              onChange={(e) => {
                const v = Math.max(
                  1,
                  Math.min(
                    DICE_GROWTH_LEVELS.length,
                    parseInt(e.target.value, 10) || preview.suggestedBaseStage,
                  ),
                );
                onChangeConfirmedBaseStage(v);
              }}
              className="w-20 bg-black/60 border border-amber-400/40 rounded-lg px-2 py-1 font-mono text-xs text-white"
            />
            {preview.needsBaseStageConfirmation ? (
              <button
                type="button"
                onClick={() => onChangeConfirmedBaseStage(preview.suggestedBaseStage)}
                className="px-2.5 py-1 rounded-lg bg-amber-500/25 hover:bg-amber-500/35 border border-amber-400/50 text-amber-100 text-[11px] font-semibold cursor-pointer"
              >
                Confirmar estágio {preview.suggestedBaseStage}
              </button>
            ) : (
              <span className="text-[11px] text-emerald-300 font-semibold">
                Estágio {preview.baseStage} confirmado
              </span>
            )}
          </div>
        </div>
      )}

      {/* Controle de deslocamento manual de estágio */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-black/35 border border-white/10 rounded-xl p-2.5">
        <div className="flex flex-col">
          <span className="text-[11px] font-semibold text-white/85">
            Ajuste de estágio na tabela Dice Growth
          </span>
          <span className="text-[10px] text-white/50">
            Escolha manual para a mesa · não altera nenhuma reserva de Mana
          </span>
        </div>
        <div className="flex items-center gap-1.5 w-full sm:w-44">
          <button
            type="button"
            onClick={() => onChangeStageDelta(stageDelta - 1)}
            disabled={preview.finalStage <= 1 && stageDelta <= 0}
            aria-label="Diminuir estágio Dice Growth"
            className="size-9 shrink-0 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 disabled:opacity-30 font-mono text-sm font-bold cursor-pointer"
          >
            -
          </button>
          <input
            type="number"
            aria-label="Deslocamento de estágio Dice Growth"
            value={stageDelta}
            onChange={(e) => onChangeStageDelta(Math.trunc(Number(e.target.value) || 0))}
            className="w-full min-w-0 text-center bg-black/60 border border-white/15 rounded-lg py-1.5 font-mono tabular-nums text-sm font-bold text-amber-200 focus:outline-none focus:border-amber-400"
          />
          <button
            type="button"
            onClick={() => onChangeStageDelta(stageDelta + 1)}
            disabled={stageDelta >= preview.maxStageDeltaAllowed}
            aria-label="Aumentar estágio Dice Growth"
            className="size-9 shrink-0 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 disabled:opacity-30 font-mono text-sm font-bold cursor-pointer"
          >
            +
          </button>
        </div>
      </div>

      {/* Seleção de variante empatada no estágio final */}
      {preview.options.length > 1 && !preview.isRestoredToOriginal && (
        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] uppercase tracking-wider text-white/55 font-semibold">
            Variantes equivalentes no Estágio {preview.finalStage}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {preview.options.map((opt) => {
              const active = opt.dice === preview.selectedOption.dice;
              return (
                <button
                  key={opt.dice}
                  type="button"
                  onClick={() => onChangeSelectedOptionDice(opt.dice)}
                  aria-pressed={active}
                  className={`px-2.5 py-1.5 rounded-xl border text-xs font-mono cursor-pointer transition-colors ${
                    active
                      ? 'bg-amber-500/20 border-amber-400/60 text-amber-200 font-bold'
                      : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                  }`}
                >
                  {opt.dice}
                  {preview.parsedBase.flatSuffix} · méd {opt.mean + preview.parsedBase.flatBonus} · P(máx){' '}
                  {formatProb(opt.probabilityOfMax)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Comparativo Base vs Ajustado */}
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2 items-center bg-black/50 border border-white/10 rounded-xl p-2.5 text-xs">
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] uppercase text-white/45 font-semibold">
            Base · Estágio {preview.baseStats.stage}
          </span>
          <span className="font-mono text-base font-bold text-white/85">
            {preview.baseStats.formula}
          </span>
          <span className="font-mono tabular-nums text-[11px] text-white/55">
            Mín {preview.baseStats.min} · Méd {preview.baseStats.mean} · Máx {preview.baseStats.max} ·
            P(máx) {formatProb(preview.baseStats.probabilityOfMax)}
          </span>
          <span className="text-[10px] text-white/40">{preview.baseStats.variability}</span>
        </div>

        <ArrowRight size={16} className="text-amber-300 hidden sm:block shrink-0" />

        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] uppercase text-amber-300/85 font-semibold">
            Manual · Estágio {preview.adjustedStats.stage}
          </span>
          <span className="font-mono text-base font-bold text-amber-300">
            {preview.adjustedStats.formula}
          </span>
          <span className="font-mono tabular-nums text-[11px] text-amber-100/80">
            Mín {preview.adjustedStats.min} · Méd {preview.adjustedStats.mean} · Máx{' '}
            {preview.adjustedStats.max} · P(máx){' '}
            {formatProb(preview.adjustedStats.probabilityOfMax)}
          </span>
          <span className="text-[10px] text-amber-200/60">
            {preview.deltaMax !== 0
              ? `${preview.deltaMax > 0 ? '+' : ''}${preview.deltaMax} dano máx (${
                  preview.deltaMean >= 0 ? '+' : ''
                }${preview.deltaMean} méd)`
              : preview.adjustedStats.variability}
          </span>
        </div>
      </div>

      {preview.exceedsMaxStage && (
        <div
          role="alert"
          className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-[11px] text-rose-200"
        >
          O ajuste excede o limite oficial de {DICE_GROWTH_LEVELS.length} estágios da tabela Dice Growth. Deslocamento máximo a partir deste dado: +{preview.maxStageDeltaAllowed}.
        </div>
      )}
    </div>
  );
};
