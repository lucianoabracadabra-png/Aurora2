import React, { useMemo, useRef, useState } from 'react';
import { Dices, RotateCcw, Sparkles, Zap } from 'lucide-react';
import type { DiceRollRequest } from '../DiceRollerModal';
import type { CharacterData } from '../../types';
import {
  computeDamageManaGrowthPreview,
  validateDamageGrowthCharge,
} from '../../utils/damageManaGrowth';
import { getPoolSnapshot, type ManaPoolKey } from '../../utils/manaPools';
import { DamageManaGrowthPanel } from './DamageManaGrowthPanel';

export interface DamageRollConfirmPayload {
  formulaToRoll: string;
  baseFormula: string;
  extraMana: number;
  poolKey: ManaPoolKey;
  poolLabel: string;
  baseStage: number;
  finalStage: number;
  alreadyDeducted: boolean;
}

type Props = {
  request: Extract<DiceRollRequest, { type: 'damage' }>;
  rollError: string;
  damageResults: { dieIndex: number; sides: number; val: number }[];
  landedAnimationKey: number;
  isRolling: boolean;
  damageModifier: number;
  executeDamageRoll: (formula: string, growthMeta?: DamageRollConfirmPayload) => void;
  themeColors: { border: string; bgGlow: string; text: string; glow: string };
  characterData?: CharacterData;
  canEditCharacter?: boolean;
  onSpendMana?: (poolKey: ManaPoolKey, amount: number) => { ok: boolean; error?: string };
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
  characterData,
  canEditCharacter = true,
  onSpendMana,
}: Props) {
  const prepaid = request.prepaidManaGrowth;
  const initialPoolKey: ManaPoolKey =
    prepaid?.pool === 'Foco'
      ? 'foco'
      : prepaid?.pool === 'Graça'
      ? 'graca'
      : prepaid?.pool === 'Alma'
      ? 'alma'
      : prepaid?.pool === 'Água'
      ? 'agua'
      : prepaid?.pool === 'Ar'
      ? 'ar'
      : prepaid?.pool === 'Anima'
      ? 'anima'
      : prepaid?.pool === 'Fogo'
      ? 'fogo'
      : prepaid?.pool === 'Terra'
      ? 'terra'
      : 'vigor';

  const [showManaConfig, setShowManaConfig] = useState<boolean>(Boolean(prepaid?.amount));
  const [extraMana, setExtraMana] = useState<number>(prepaid?.amount || 0);
  const [poolKey, setPoolKey] = useState<ManaPoolKey>(initialPoolKey);
  const [otherAdjustments, setOtherAdjustments] = useState<number>(0);
  const [selectedOptionDice, setSelectedOptionDice] = useState<string>('');
  const [confirmedBaseStage, setConfirmedBaseStage] = useState<number | null>(
    prepaid?.baseStage ?? null,
  );
  const [chargeError, setChargeError] = useState<string>('');
  const [chargeApplied, setChargeApplied] = useState<boolean>(Boolean(prepaid?.alreadyDeducted));
  const [lastActiveFormula, setLastActiveFormula] = useState<string>(request.formula);
  const confirmingRef = useRef<boolean>(false);

  const baseFormula = prepaid?.baseFormula || request.formula;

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

  const effectiveFormula = prepaid?.alreadyDeducted
    ? request.formula
    : preview.ok
    ? preview.empoweredStats.formula
    : request.formula;

  const handleQuickRoll = () => {
    setChargeError('');
    setLastActiveFormula(request.formula);
    executeDamageRoll(request.formula, undefined);
  };

  const handleConfirmAndRoll = () => {
    if (confirmingRef.current || isRolling) return;
    setChargeError('');

    // Se veio pré-pago da Calculadora de Magias, rola direto sem dupla cobrança nem novo crescimento
    if (prepaid?.alreadyDeducted) {
      setLastActiveFormula(request.formula);
      executeDamageRoll(request.formula, {
        formulaToRoll: request.formula,
        baseFormula,
        extraMana: prepaid.amount || 0,
        poolKey: initialPoolKey,
        poolLabel: prepaid.pool || 'Vigor',
        baseStage: prepaid.baseStage ?? (preview.ok ? preview.baseStage : 1),
        finalStage: prepaid.finalStage ?? (preview.ok ? preview.finalStage : 1),
        alreadyDeducted: true,
      });
      return;
    }

    if (!preview.ok) {
      setChargeError((preview as { error?: string }).error || 'Fórmula inválida.');
      return;
    }

    const poolSnap = characterData ? getPoolSnapshot(characterData, poolKey) : null;
    const validation = validateDamageGrowthCharge({
      preview,
      poolBalance: poolSnap?.current ?? 0,
      prepaidAlreadyDeducted: chargeApplied,
      canEditCharacter,
    });

    if (!validation.ok) {
      setChargeError((validation as { error?: string }).error || 'Falha na validação.');
      return;
    }

    confirmingRef.current = true;
    try {
      let paidNow = false;
      if (extraMana > 0 && !chargeApplied) {
        if (!onSpendMana) {
          setChargeError('Integração de reserva da ficha indisponível neste contexto.');
          confirmingRef.current = false;
          return;
        }
        const spendRes = onSpendMana(poolKey, extraMana);
        if (!spendRes.ok) {
          setChargeError(spendRes.error || 'Falha ao descontar Mana da ficha.');
          confirmingRef.current = false;
          return;
        }
        setChargeApplied(true);
        paidNow = true;
      }

      setLastActiveFormula(effectiveFormula);
      executeDamageRoll(effectiveFormula, {
        formulaToRoll: effectiveFormula,
        baseFormula,
        extraMana: paidNow || chargeApplied ? extraMana : 0,
        poolKey,
        poolLabel: poolSnap?.shortLabel || poolKey,
        baseStage: preview.baseStage,
        finalStage: preview.finalStage,
        alreadyDeducted: chargeApplied && !paidNow,
      });
    } finally {
      setTimeout(() => {
        confirmingRef.current = false;
      }, 250);
    }
  };

  const activeError = chargeError || rollError;

  return (
    <div className="flex flex-col gap-4">
      {/* Formula and type badge */}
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

      {/* Pré-rolagem: Escolha entre Rolagem Rápida ou Investir Mana Extra */}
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

          {!prepaid?.alreadyDeducted && (
            <button
              type="button"
              onClick={() => setShowManaConfig((v) => !v)}
              aria-expanded={showManaConfig}
              className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                showManaConfig
                  ? 'border-violet-400/60 bg-violet-500/20 text-violet-100'
                  : 'border-white/15 bg-white/5 hover:bg-white/10 text-white/80'
              }`}
            >
              <Sparkles size={14} />
              <span>{showManaConfig ? 'Ocultar Mana Extra' : 'Investir Mana Extra'}</span>
            </button>
          )}
        </div>
      )}

      {/* Painel de Investimento de Mana antes da rolagem */}
      {(showManaConfig || prepaid?.alreadyDeducted) && damageResults.length === 0 && (
        <DamageManaGrowthPanel
          baseFormula={baseFormula}
          damageType={request.damageType}
          characterData={characterData}
          canEditCharacter={canEditCharacter}
          prepaidManaGrowth={prepaid}
          extraMana={extraMana}
          onChangeExtraMana={(n) => {
            setChargeError('');
            setExtraMana(n);
          }}
          poolKey={poolKey}
          onChangePoolKey={(k) => {
            setChargeError('');
            setPoolKey(k);
          }}
          otherAdjustments={otherAdjustments}
          onChangeOtherAdjustments={(n) => {
            setChargeError('');
            setOtherAdjustments(n);
          }}
          selectedOptionDice={selectedOptionDice}
          onChangeSelectedOptionDice={setSelectedOptionDice}
          confirmedBaseStage={confirmedBaseStage}
          onChangeConfirmedBaseStage={setConfirmedBaseStage}
        />
      )}

      {/* Main Result Display */}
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
              {extraMana > 0
                ? `Pronto: ${effectiveFormula} (+${extraMana} Mana)`
                : `Pronto: ${request.formula}`}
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

            {extraMana > 0 && (
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-lg border border-amber-400/35 bg-amber-500/10 text-amber-200">
                Crescimento por Mana: {extraMana} ({prepaid?.pool || (characterData ? getPoolSnapshot(characterData, poolKey).shortLabel : poolKey)}) · {baseFormula} → {lastActiveFormula}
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

      {/* Botão de Confirmação / Rerrolagem */}
      {damageResults.length === 0 ? (
        (showManaConfig || prepaid?.alreadyDeducted) && (
          <button
            type="button"
            disabled={isRolling}
            onClick={handleConfirmAndRoll}
            className={`w-full min-h-[46px] py-3.5 rounded-xl border font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer ${
              isRolling
                ? 'opacity-50 cursor-not-allowed border-white/10 text-white/40'
                : `${themeColors.border} ${themeColors.bgGlow} ${themeColors.text} ${themeColors.glow} hover:brightness-125`
            }`}
          >
            <Dices size={15} />
            <span>
              {prepaid?.alreadyDeducted
                ? `Rolar Magia Potencializada (${effectiveFormula})`
                : extraMana > 0
                ? `Confirmar Gasto (-${extraMana} Mana) e Rolar (${effectiveFormula})`
                : `Rolar Dano (${effectiveFormula})`}
            </span>
          </button>
        )
      ) : (
        <button
          type="button"
          disabled={isRolling}
          onClick={() => executeDamageRoll(lastActiveFormula, undefined)}
          className="w-full min-h-[44px] py-3 rounded-xl border bg-white/5 border-white/10 hover:bg-white/10 text-white hover:border-white/20 font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw size={15} className={isRolling ? 'animate-spin' : ''} />
          <span>Rolar Novamente ({lastActiveFormula}) — sem novo gasto</span>
        </button>
      )}
    </div>
  );
}
