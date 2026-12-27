import React, { useMemo } from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, RotateCcw, Sparkles, Zap } from 'lucide-react';
import { DICE_GROWTH_LEVELS } from '../../data/diceGrowth';
import type { CharacterData, Domains } from '../../types';
import { computeDamageManaGrowthPreview, type DamageGrowthPreview } from '../../utils/damageManaGrowth';
import {
  computeSafeMargin,
  getAllPoolSnapshots,
  type ManaPoolKey,
} from '../../utils/manaPools';

export interface PrepaidManaGrowthInfo {
  amount: number;
  pool?: string;
  alreadyDeducted?: boolean;
  baseFormula?: string;
  baseStage?: number;
  finalStage?: number;
}

interface Props {
  baseFormula: string;
  damageType?: string;
  characterData?: CharacterData;
  canEditCharacter?: boolean;
  prepaidManaGrowth?: PrepaidManaGrowthInfo;
  extraMana: number;
  onChangeExtraMana: (next: number) => void;
  poolKey: ManaPoolKey;
  onChangePoolKey: (next: ManaPoolKey) => void;
  otherAdjustments: number;
  onChangeOtherAdjustments: (next: number) => void;
  selectedOptionDice: string;
  onChangeSelectedOptionDice: (next: string) => void;
  confirmedBaseStage: number | null;
  onChangeConfirmedBaseStage: (next: number | null) => void;
  safeMarginDomain?: keyof Domains | 'highest';
  previewOut?: DamageGrowthPreview | null;
}

function formatProb(p: number): string {
  const pct = p * 100;
  if (pct >= 1) return `${pct.toFixed(1)}%`;
  if (pct >= 0.01) return `${pct.toFixed(2)}%`;
  return `${pct.toExponential(1)}`;
}

export const DamageManaGrowthPanel: React.FC<Props> = ({
  baseFormula,
  characterData,
  canEditCharacter = true,
  prepaidManaGrowth,
  extraMana,
  onChangeExtraMana,
  poolKey,
  onChangePoolKey,
  otherAdjustments,
  onChangeOtherAdjustments,
  selectedOptionDice,
  onChangeSelectedOptionDice,
  confirmedBaseStage,
  onChangeConfirmedBaseStage,
  safeMarginDomain = 'highest',
}) => {
  const isPrepaid = Boolean(prepaidManaGrowth?.alreadyDeducted);

  const pools = useMemo(
    () => (characterData ? getAllPoolSnapshots(characterData) : []),
    [characterData],
  );

  const activePool = useMemo(
    () => pools.find((p) => p.key === poolKey) || pools[0] || null,
    [pools, poolKey],
  );

  const safeMargin = useMemo(
    () => (characterData ? computeSafeMargin(characterData, activePool?.domainKey || safeMarginDomain) : null),
    [characterData, activePool?.domainKey, safeMarginDomain],
  );

  const preview = useMemo(
    () =>
      computeDamageManaGrowthPreview({
        baseFormula,
        extraMana,
        otherStageAdjustments: otherAdjustments,
        selectedOptionDice,
        confirmedBaseStage,
      }),
    [baseFormula, extraMana, otherAdjustments, selectedOptionDice, confirmedBaseStage],
  );

  if (!preview.ok) {
    return (
      <div role="alert" className="rounded-xl border border-rose-400/35 bg-rose-500/10 p-3 text-xs text-rose-200">
        {(preview as { error?: string }).error || 'Fórmula inválida.'}
      </div>
    );
  }

  const availablePool = activePool?.current ?? 0;
  const projectedPool = isPrepaid ? availablePool : Math.max(0, availablePool - extraMana);
  const insufficientBalance = !isPrepaid && extraMana > 0 && (!characterData || extraMana > availablePool);
  const exceedsSafeMargin = Boolean(safeMargin && extraMana > safeMargin.safeMargin);

  return (
    <div className="rounded-2xl border border-amber-400/25 bg-black/40 p-3.5 flex flex-col gap-3">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles size={15} className="text-amber-300" />
          <span className="text-xs font-bold uppercase tracking-wider text-amber-200">
            Investimento de Mana (Dice Growth)
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-amber-400/30 bg-amber-500/10 text-amber-200">
            Provisório: 1 Mana = +{preview.manaPerGrowthStage} estágio
          </span>
        </div>

        {(extraMana > 0 || otherAdjustments !== 0) && !isPrepaid && (
          <button
            type="button"
            onClick={() => {
              onChangeExtraMana(0);
              onChangeOtherAdjustments(0);
              onChangeSelectedOptionDice('');
            }}
            className="text-[11px] text-white/65 hover:text-amber-200 inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw size={11} />
            <span>Restaurar original</span>
          </button>
        )}
      </div>

      {isPrepaid && (
        <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 size={14} className="shrink-0" />
          <span>
            Mana já descontada na etapa anterior ({prepaidManaGrowth?.amount ?? extraMana} em {prepaidManaGrowth?.pool || activePool?.shortLabel || 'reserva'}). Esta rolagem não aplicará dupla cobrança nem novo crescimento automático.
          </span>
        </div>
      )}

      {/* Alerta se fórmula não tem correspondência exata */}
      {!preview.hasExactBaseMatch && (
        <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-2.5 text-xs text-amber-100 flex flex-col gap-2">
          <div className="flex items-start gap-2">
            <AlertTriangle size={14} className="text-amber-300 shrink-0 mt-0.5" />
            <div>
              <strong>Fórmula fora da tabela oficial ({preview.parsedBase.dice}).</strong>{' '}
              Antes de investir Mana, confirme o estágio-base na tabela Dice Growth (sugerido pela aproximação por máximo: Estágio {preview.suggestedBaseStage}).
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
                const v = Math.max(1, Math.min(DICE_GROWTH_LEVELS.length, parseInt(e.target.value, 10) || preview.suggestedBaseStage));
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
              <span className="text-[11px] text-emerald-300 font-semibold">Estágio {preview.baseStage} confirmado</span>
            )}
          </div>
        </div>
      )}

      {/* Reserva + Controle de Mana Extra + Outros Ajustes */}
      {!isPrepaid && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {/* Reserva */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
              Reserva de Mana
            </label>
            {characterData ? (
              <select
                aria-label="Reserva de Mana para dano"
                value={poolKey}
                onChange={(e) => onChangePoolKey(e.target.value as ManaPoolKey)}
                className="cosmic-field bg-black/60 border border-white/15 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              >
                {pools.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.label} — {p.current}/{p.max}
                  </option>
                ))}
              </select>
            ) : (
              <div className="text-[11px] text-amber-300/80 bg-black/40 border border-white/10 rounded-xl px-2.5 py-2">
                Ficha não vinculada
              </div>
            )}
          </div>

          {/* Quantidade de Mana extra */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
              Mana extra no dano
            </label>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onChangeExtraMana(Math.max(0, extraMana - 1))}
                disabled={extraMana <= 0}
                aria-label="Diminuir Mana extra no dano"
                className="size-9 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 disabled:opacity-30 font-mono text-sm font-bold cursor-pointer"
              >
                -
              </button>
              <input
                type="number"
                min={0}
                max={Math.max(0, preview.maxExtraManaAllowed)}
                aria-label="Quantidade de Mana extra no dano"
                value={extraMana}
                onChange={(e) => onChangeExtraMana(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
                className="w-full min-w-0 text-center bg-black/60 border border-white/15 rounded-lg py-1.5 font-mono tabular-nums text-sm font-bold text-amber-200 focus:outline-none focus:border-amber-400"
              />
              <button
                type="button"
                onClick={() => onChangeExtraMana(extraMana + 1)}
                disabled={extraMana >= preview.maxExtraManaAllowed}
                aria-label="Aumentar Mana extra no dano"
                className="size-9 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 disabled:opacity-30 font-mono text-sm font-bold cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          {/* Outros ajustes de estágio */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
              Outros ajustes de estágio
            </label>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onChangeOtherAdjustments(otherAdjustments - 1)}
                aria-label="Diminuir ajuste de estágio"
                className="size-9 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 font-mono text-sm font-bold cursor-pointer"
              >
                -
              </button>
              <input
                type="number"
                aria-label="Outros ajustes de estágio"
                value={otherAdjustments}
                onChange={(e) => onChangeOtherAdjustments(Math.trunc(Number(e.target.value) || 0))}
                className="w-full min-w-0 text-center bg-black/60 border border-white/15 rounded-lg py-1.5 font-mono tabular-nums text-sm font-bold text-white focus:outline-none focus:border-amber-400"
              />
              <button
                type="button"
                onClick={() => onChangeOtherAdjustments(otherAdjustments + 1)}
                aria-label="Aumentar ajuste de estágio"
                className="size-9 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 font-mono text-sm font-bold cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        </div>
      )}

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
                  {opt.dice}{preview.parsedBase.flatSuffix} · méd {opt.mean + preview.parsedBase.flatBonus} · P(máx) {formatProb(opt.probabilityOfMax)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Comparativo Base vs Potencializado */}
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2 items-center bg-black/50 border border-white/10 rounded-xl p-2.5 text-xs">
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] uppercase text-white/45 font-semibold">Base · Estágio {preview.baseStats.stage}</span>
          <span className="font-mono text-base font-bold text-white/85">{preview.baseStats.formula}</span>
          <span className="font-mono tabular-nums text-[11px] text-white/55">
            Mín {preview.baseStats.min} · Méd {preview.baseStats.mean} · Máx {preview.baseStats.max} · P(máx) {formatProb(preview.baseStats.probabilityOfMax)}
          </span>
          <span className="text-[10px] text-white/40">{preview.baseStats.variability}</span>
        </div>

        <ArrowRight size={16} className="text-amber-300 hidden sm:block shrink-0" />

        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] uppercase text-amber-300/85 font-semibold">
            Potencializado · Estágio {preview.empoweredStats.stage}
          </span>
          <span className="font-mono text-base font-bold text-amber-300">{preview.empoweredStats.formula}</span>
          <span className="font-mono tabular-nums text-[11px] text-amber-100/80">
            Mín {preview.empoweredStats.min} · Méd {preview.empoweredStats.mean} · Máx {preview.empoweredStats.max} · P(máx) {formatProb(preview.empoweredStats.probabilityOfMax)}
          </span>
          <span className="text-[10px] text-amber-200/60">
            {preview.deltaMax > 0 ? `+${preview.deltaMax} dano máx (${preview.deltaMean >= 0 ? '+' : ''}${preview.deltaMean} méd)` : preview.empoweredStats.variability}
          </span>
        </div>
      </div>

      {/* Saldo projetado + Margem Segura + Avisos */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
        {activePool && (
          <span className={insufficientBalance ? 'text-rose-300 font-semibold' : 'text-white/75'}>
            {activePool.shortLabel}: {availablePool} →{' '}
            <strong className={insufficientBalance ? 'text-rose-300' : 'text-emerald-300'}>
              {projectedPool}
            </strong>
          </span>
        )}
        {safeMargin && (
          <span className="text-white/55">
            Margem segura ref.: {safeMargin.safeMargin} (Dom {safeMargin.domainValue} + Fluxo {safeMargin.activeFluxo})
          </span>
        )}
      </div>

      {exceedsSafeMargin && !insufficientBalance && (
        <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200 flex items-center gap-2">
          <Zap size={13} className="shrink-0 text-amber-300" />
          <span>
            Excede a Margem Segura de referência ({safeMargin?.safeMargin}). Apenas aviso — nenhuma penalidade automática é aplicada.
          </span>
        </div>
      )}

      {preview.exceedsMaxStage && (
        <div role="alert" className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-[11px] text-rose-200">
          O crescimento excede o limite oficial de 100 estágios da tabela Dice Growth. Máximo permitido de Mana extra: {preview.maxExtraManaAllowed}.
        </div>
      )}

      {insufficientBalance && (
        <div role="alert" className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-[11px] text-rose-200">
          Saldo insuficiente em {activePool?.label || 'reserva'}: disponível {availablePool}, necessário {extraMana}.
        </div>
      )}

      {!isPrepaid && extraMana > 0 && !canEditCharacter && (
        <div role="alert" className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-[11px] text-rose-200">
          Você não possui permissão para descontar Mana da ficha ativa. Use rolagem rápida sem gasto.
        </div>
      )}
    </div>
  );
};
