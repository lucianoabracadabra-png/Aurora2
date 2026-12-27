import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Dices,
  Eraser,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
  Zap,
} from 'lucide-react';
import {
  GENERIC_DIE_SIDES,
  MAX_DICE_PER_TERM,
  MAX_GENERIC_MODIFIER,
  buildGenericFormulaFromCounts,
  computeGenericStats,
  countsToTerms,
  createEmptyGenericCounts,
  parseGenericExpression,
  rollGenericExpression,
  type GenericDiceCounts,
  type GenericDieSides,
  type GenericDieTerm,
  type GenericRollResult,
} from '../../utils/genericDiceEngine';
import { BRUXO_STORAGE_KEYS } from '../../utils/bruxoConfig';

export interface GenericFavoritePreset {
  id: string;
  label: string;
  formula: string;
}

interface Props {
  initialFormula?: string;
  onRecordRoll: (payload: {
    rollName: string;
    formula: string;
    result: GenericRollResult;
  }) => void;
}

function DieShapeIcon({ sides }: { sides: GenericDieSides }) {
  switch (sides) {
    case 4:
      return (
        <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <polygon points="12,3 21,19 3,19" strokeLinejoin="round" />
        </svg>
      );
    case 6:
      return (
        <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="3" />
          <circle cx="9" cy="9" r="1" fill="currentColor" />
          <circle cx="15" cy="15" r="1" fill="currentColor" />
        </svg>
      );
    case 8:
      return (
        <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <polygon points="12,2.5 21,12 12,21.5 3,12" strokeLinejoin="round" />
        </svg>
      );
    case 10:
      return (
        <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <polygon points="12,2 20,10 12,22 4,10" strokeLinejoin="round" />
          <line x1="4" y1="10" x2="20" y2="10" strokeOpacity="0.45" />
        </svg>
      );
    case 12:
      return (
        <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <polygon points="12,2.5 20.5,8.7 17.3,18.8 6.7,18.8 3.5,8.7" strokeLinejoin="round" />
        </svg>
      );
    case 20:
      return (
        <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <polygon points="12,2 20.5,7 20.5,17 12,22 3.5,17 3.5,7" strokeLinejoin="round" />
          <polygon points="12,6 17,15 7,15" strokeOpacity="0.45" strokeLinejoin="round" />
        </svg>
      );
    case 100:
      return (
        <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="9.5" cy="12" r="5.5" />
          <circle cx="15" cy="12" r="5.5" strokeOpacity="0.7" />
        </svg>
      );
  }
}

function readLocalFavorites(): GenericFavoritePreset[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(BRUXO_STORAGE_KEYS.genericFavorites);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((f): f is GenericFavoritePreset => f && typeof f.id === 'string' && typeof f.formula === 'string')
      : [];
  } catch {
    return [];
  }
}

function readAnimDisabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(BRUXO_STORAGE_KEYS.genericAnimDisabled) === '1';
  } catch {
    return false;
  }
}

export const GenericRollPanel: React.FC<Props> = ({ initialFormula, onRecordRoll }) => {
  const [counts, setCounts] = useState<GenericDiceCounts>(() => {
    if (initialFormula) {
      const parsed = parseGenericExpression(initialFormula);
      if (parsed.ok) return parsed.counts;
    }
    return { ...createEmptyGenericCounts(), 20: 1 };
  });
  const [modifier, setModifier] = useState<number>(() => {
    if (initialFormula) {
      const parsed = parseGenericExpression(initialFormula);
      if (parsed.ok) return parsed.modifier;
    }
    return 0;
  });
  const [formulaText, setFormulaText] = useState<string>(() => {
    if (initialFormula) return initialFormula;
    return '1d20';
  });
  const [rollName, setRollName] = useState<string>('');
  const [animDisabled, setAnimDisabled] = useState<boolean>(readAnimDisabled);
  const [favorites, setFavorites] = useState<GenericFavoritePreset[]>(readLocalFavorites);
  const [copiedFlag, setCopiedFlag] = useState<'formula' | 'result' | null>(null);
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [rollingTick, setRollingTick] = useState<number>(0);
  const [previewFaces, setPreviewFaces] = useState<GenericRollResult | null>(null);
  const [lastResult, setLastResult] = useState<GenericRollResult | null>(null);
  const [validationError, setValidationError] = useState<string>('');
  const animTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (animTimerRef.current) clearTimeout(animTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(BRUXO_STORAGE_KEYS.genericAnimDisabled, animDisabled ? '1' : '0');
    } catch {
      // Ignore storage error
    }
  }, [animDisabled]);

  const parsedCurrent = useMemo(() => parseGenericExpression(formulaText), [formulaText]);

  const activeTerms: GenericDieTerm[] = useMemo(() => {
    if (parsedCurrent.ok) return parsedCurrent.terms;
    return countsToTerms(counts);
  }, [parsedCurrent, counts]);

  const activeModifier = parsedCurrent.ok ? parsedCurrent.modifier : modifier;
  const stats = useMemo(() => computeGenericStats(activeTerms, activeModifier), [activeTerms, activeModifier]);

  const syncFromCounts = (nextCounts: GenericDiceCounts, nextMod: number) => {
    setCounts(nextCounts);
    setModifier(nextMod);
    const nextFormula = buildGenericFormulaFromCounts(nextCounts, nextMod);
    setFormulaText(nextFormula);
    setValidationError('');
  };

  const handleStepDie = (sides: GenericDieSides, delta: number) => {
    const baseCounts = parsedCurrent.ok && !parsedCurrent.hasCustomSides ? parsedCurrent.counts : counts;
    const baseMod = parsedCurrent.ok ? parsedCurrent.modifier : modifier;
    const nextVal = Math.max(0, Math.min(MAX_DICE_PER_TERM, (baseCounts[sides] || 0) + delta));
    syncFromCounts({ ...baseCounts, [sides]: nextVal }, baseMod);
  };

  const handleSetDieCount = (sides: GenericDieSides, raw: string) => {
    const clean = raw.replace(/[^\d]/g, '');
    const nextVal = clean === '' ? 0 : Math.max(0, Math.min(MAX_DICE_PER_TERM, parseInt(clean, 10) || 0));
    const baseCounts = parsedCurrent.ok && !parsedCurrent.hasCustomSides ? parsedCurrent.counts : counts;
    const baseMod = parsedCurrent.ok ? parsedCurrent.modifier : modifier;
    syncFromCounts({ ...baseCounts, [sides]: nextVal }, baseMod);
  };

  const handleSetModifier = (nextMod: number) => {
    const clamped = Math.max(-MAX_GENERIC_MODIFIER, Math.min(MAX_GENERIC_MODIFIER, Math.trunc(nextMod || 0)));
    const baseCounts = parsedCurrent.ok && !parsedCurrent.hasCustomSides ? parsedCurrent.counts : counts;
    syncFromCounts(baseCounts, clamped);
  };

  const handleFormulaInputChange = (val: string) => {
    setFormulaText(val);
    const parsed = parseGenericExpression(val);
    if (parsed.ok) {
      setValidationError('');
      setModifier(parsed.modifier);
      if (!parsed.hasCustomSides) {
        setCounts(parsed.counts);
      }
    } else if (val.trim()) {
      setValidationError((parsed as { error?: string }).error || 'Expressão inválida.');
    } else {
      setCounts(createEmptyGenericCounts());
      setModifier(0);
      setValidationError('');
    }
  };

  const handleClearAll = () => {
    if (animTimerRef.current) clearTimeout(animTimerRef.current);
    setIsRolling(false);
    setPreviewFaces(null);
    setLastResult(null);
    setValidationError('');
    setRollName('');
    syncFromCounts(createEmptyGenericCounts(), 0);
  };

  const executeGenericRoll = (overrideFormula?: string) => {
    if (isRolling) return;
    const targetExpr = overrideFormula ?? formulaText;
    const parsed = parseGenericExpression(targetExpr);
    if (!parsed.ok) {
      setValidationError((parsed as { error?: string }).error || 'Expressão inválida.');
      return;
    }

    setValidationError('');
    const finalRes = rollGenericExpression(parsed.terms, parsed.modifier);
    if (!finalRes.ok) {
      setValidationError((finalRes as { error?: string }).error || 'Erro ao rolar expressão.');
      return;
    }

    const effectiveName = rollName.trim() || `Rolagem Genérica (${parsed.canonicalFormula})`;

    if (animDisabled) {
      setPreviewFaces(null);
      setLastResult(finalRes);
      onRecordRoll({
        rollName: effectiveName,
        formula: parsed.canonicalFormula,
        result: finalRes,
      });
      return;
    }

    setIsRolling(true);
    let step = 0;
    const totalSteps = 10;

    const runStep = () => {
      step += 1;
      setRollingTick(step);
      const fake = rollGenericExpression(parsed.terms, parsed.modifier);
      if (fake.ok) setPreviewFaces(fake);
      if (step < totalSteps) {
        animTimerRef.current = setTimeout(runStep, 38);
      } else {
        setIsRolling(false);
        setPreviewFaces(null);
        setLastResult(finalRes);
        onRecordRoll({
          rollName: effectiveName,
          formula: parsed.canonicalFormula,
          result: finalRes,
        });
      }
    };

    runStep();
  };

  const handleSaveFavorite = () => {
    if (!parsedCurrent.ok) {
      setValidationError((parsedCurrent as { error?: string }).error || 'Expressão inválida.');
      return;
    }
    const label = rollName.trim() || parsedCurrent.canonicalFormula;
    const nextItem: GenericFavoritePreset = {
      id: `genfav_${Date.now()}`,
      label,
      formula: parsedCurrent.canonicalFormula,
    };
    const nextList = [
      nextItem,
      ...favorites.filter((f) => !(f.formula === nextItem.formula && f.label === nextItem.label)),
    ].slice(0, 12);
    setFavorites(nextList);
    try {
      localStorage.setItem(BRUXO_STORAGE_KEYS.genericFavorites, JSON.stringify(nextList));
    } catch {
      // Ignore
    }
  };

  const handleRemoveFavorite = (id: string) => {
    const nextList = favorites.filter((f) => f.id !== id);
    setFavorites(nextList);
    try {
      localStorage.setItem(BRUXO_STORAGE_KEYS.genericFavorites, JSON.stringify(nextList));
    } catch {
      // Ignore
    }
  };

  const handleCopy = async (kind: 'formula' | 'result') => {
    let text = '';
    if (kind === 'formula') {
      text = parsedCurrent.ok ? parsedCurrent.canonicalFormula : formulaText.trim();
    } else if (lastResult) {
      const groupSummary = lastResult.groups
        .map((g) => `${g.count}${g.dieType}: [${g.rolls.map((r) => r.val).join(', ')}] = ${g.subtotal}`)
        .join(' | ');
      const modStr =
        lastResult.modifier !== 0
          ? ` ${lastResult.modifier > 0 ? `+ ${lastResult.modifier}` : `- ${Math.abs(lastResult.modifier)}`}`
          : '';
      text = `${rollName.trim() ? `${rollName.trim()} — ` : ''}${lastResult.compactFormula}: ${lastResult.grandTotal} (${groupSummary}${modStr})`;
    }
    if (!text) return;
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedFlag(kind);
      setTimeout(() => setCopiedFlag(null), 1600);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  const shownResult = isRolling ? previewFaces : lastResult;

  return (
    <div className="flex flex-col gap-3.5">
      {/* Linha superior: Nome opcional + Preferência de animação */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={rollName}
          onChange={(e) => setRollName(e.target.value)}
          placeholder="Nome da rolagem (opcional)"
          aria-label="Nome da rolagem"
          className="cosmic-field flex-1 min-w-[160px] bg-black/45 border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-amber-400"
        />
        <button
          type="button"
          onClick={() => setAnimDisabled((v) => !v)}
          aria-pressed={!animDisabled}
          className={`px-3 py-2 rounded-xl border text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
            animDisabled
              ? 'bg-white/5 border-white/10 text-white/50'
              : 'bg-amber-500/10 border-amber-400/35 text-amber-200'
          }`}
          title="Alternar animação visual ao rolar"
        >
          <Sparkles size={13} />
          <span>{animDisabled ? 'Animação: Off' : 'Animação: On'}</span>
        </button>
      </div>

      {/* Favoritos salvos localmente */}
      {favorites.length > 0 && (
        <div className="flex flex-col gap-1.5 bg-black/30 border border-white/10 rounded-xl p-2.5">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-white/50">
            <span className="flex items-center gap-1 font-semibold">
              <Star size={11} className="text-amber-300" />
              Favoritos (local)
            </span>
            <span>Salvos neste navegador</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {favorites.map((fav) => (
              <div
                key={fav.id}
                className="inline-flex items-center rounded-lg border border-amber-400/25 bg-amber-500/10 text-xs overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => {
                    setRollName(fav.label === fav.formula ? '' : fav.label);
                    handleFormulaInputChange(fav.formula);
                  }}
                  className="px-2.5 py-1 text-amber-200 hover:bg-amber-500/20 cursor-pointer font-medium truncate max-w-[160px]"
                  title={`Carregar ${fav.formula}`}
                >
                  {fav.label}
                  {fav.label !== fav.formula && (
                    <span className="ml-1.5 font-mono text-[10px] text-amber-300/75">{fav.formula}</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveFavorite(fav.id)}
                  aria-label={`Remover favorito ${fav.label}`}
                  className="px-1.5 py-1 text-white/40 hover:text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                >
                  <Trash2 size={11} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grade de 7 dados independentes (d4, d6, d8, d10, d12, d20, d100) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {GENERIC_DIE_SIDES.map((sides) => {
          const count = counts[sides] || 0;
          const active = count > 0;
          return (
            <div
              key={sides}
              className={`rounded-xl border p-2.5 flex flex-col gap-2 transition-colors ${
                active
                  ? 'bg-amber-500/10 border-amber-400/50 text-amber-100'
                  : 'bg-black/35 border-white/10 text-white/70'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className={`flex items-center gap-1.5 font-mono text-sm font-bold ${active ? 'text-amber-300' : 'text-white/75'}`}>
                  <DieShapeIcon sides={sides} />
                  <span>d{sides}</span>
                </span>
                {active && (
                  <button
                    type="button"
                    onClick={() => handleSetDieCount(sides, '0')}
                    className="text-[10px] text-white/45 hover:text-rose-300 cursor-pointer px-1"
                    title={`Zerar d${sides}`}
                  >
                    zerar
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleStepDie(sides, -1)}
                  disabled={count <= 0}
                  aria-label={`Diminuir d${sides}`}
                  className="size-8 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 disabled:opacity-30 font-mono text-sm font-bold cursor-pointer shrink-0"
                >
                  -
                </button>
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label={`Quantidade de d${sides}`}
                  value={count}
                  onChange={(e) => handleSetDieCount(sides, e.target.value)}
                  className="w-full min-w-0 text-center bg-black/50 border border-white/10 rounded-lg py-1 font-mono tabular-nums text-sm font-bold text-white focus:outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={() => handleStepDie(sides, 1)}
                  disabled={count >= MAX_DICE_PER_TERM}
                  aria-label={`Aumentar d${sides}`}
                  className="size-8 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 disabled:opacity-30 font-mono text-sm font-bold cursor-pointer shrink-0"
                >
                  +
                </button>
              </div>
            </div>
          );
        })}

        {/* Card de Modificador Fixo */}
        <div
          className={`rounded-xl border p-2.5 flex flex-col gap-2 transition-colors ${
            activeModifier !== 0
              ? 'bg-cyan-500/10 border-cyan-400/45 text-cyan-100'
              : 'bg-black/35 border-white/10 text-white/70'
          }`}
        >
          <div className="flex items-center justify-between gap-1">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-300">
              Mod Fixo
            </span>
            {activeModifier !== 0 && (
              <button
                type="button"
                onClick={() => handleSetModifier(0)}
                className="text-[10px] text-white/45 hover:text-rose-300 cursor-pointer px-1"
              >
                zerar
              </button>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleSetModifier(activeModifier - 1)}
              aria-label="Diminuir modificador fixo"
              className="size-8 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 font-mono text-sm font-bold cursor-pointer shrink-0"
            >
              -
            </button>
            <input
              type="number"
              aria-label="Modificador fixo"
              value={activeModifier}
              onChange={(e) => handleSetModifier(parseInt(e.target.value, 10) || 0)}
              className="w-full min-w-0 text-center bg-black/50 border border-white/10 rounded-lg py-1 font-mono tabular-nums text-sm font-bold text-white focus:outline-none focus:border-cyan-400"
            />
            <button
              type="button"
              onClick={() => handleSetModifier(activeModifier + 1)}
              aria-label="Aumentar modificador fixo"
              className="size-8 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 font-mono text-sm font-bold cursor-pointer shrink-0"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* Fórmula manual sincronizada + Resumo Min / Médio / Máx */}
      <div className="rounded-xl border border-white/10 bg-black/40 p-3 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="generic-formula-input" className="text-[11px] uppercase tracking-wider font-semibold text-white/55">
            Fórmula livre
          </label>
          <span className="font-mono tabular-nums text-[11px] text-white/55">
            {stats.totalDice} dado(s) · Mín {stats.min} · Méd {stats.mean} · Máx {stats.max}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <input
            id="generic-formula-input"
            type="text"
            value={formulaText}
            onChange={(e) => handleFormulaInputChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                executeGenericRoll();
              }
            }}
            placeholder="Ex: 2d6 + 1d8 + 3"
            className="cosmic-field flex-1 min-w-0 bg-black/60 border border-white/15 rounded-xl px-3 py-2 font-mono text-sm text-amber-200 placeholder:text-white/25 focus:outline-none focus:border-amber-400"
          />
          <button
            type="button"
            onClick={() => handleCopy('formula')}
            disabled={!parsedCurrent.ok}
            className="size-10 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 disabled:opacity-35 flex items-center justify-center text-white/75 cursor-pointer shrink-0"
            title="Copiar fórmula"
            aria-label="Copiar fórmula"
          >
            {copiedFlag === 'formula' ? <Check size={15} className="text-emerald-300" /> : <Copy size={15} />}
          </button>
          <button
            type="button"
            onClick={handleSaveFavorite}
            disabled={!parsedCurrent.ok}
            className="size-10 rounded-xl border border-white/10 bg-white/5 hover:bg-amber-500/15 disabled:opacity-35 flex items-center justify-center text-amber-300 cursor-pointer shrink-0"
            title="Salvar fórmula nos favoritos locais"
            aria-label="Favoritar fórmula"
          >
            <Star size={15} />
          </button>
          <button
            type="button"
            onClick={handleClearAll}
            className="size-10 rounded-xl border border-white/10 bg-white/5 hover:bg-rose-500/15 flex items-center justify-center text-white/65 hover:text-rose-300 cursor-pointer shrink-0"
            title="Limpar dados e resultados"
            aria-label="Limpar rolador genérico"
          >
            <Eraser size={15} />
          </button>
        </div>

        {validationError && (
          <p role="alert" className="text-xs text-rose-300 font-medium">
            {validationError}
          </p>
        )}
      </div>

      {/* Área de Resultado */}
      {shownResult && (
        <div
          key={isRolling ? `tick-${rollingTick}` : 'settled'}
          className="rounded-2xl border border-amber-400/30 bg-black/45 p-3.5 flex flex-col gap-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-white/50 block">
                {isRolling ? 'Rolando dados...' : 'Resultado total'}
              </span>
              <span className="font-mono text-xs text-amber-300/85">{shownResult.compactFormula}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right font-mono tabular-nums text-[11px] text-white/55">
                <div>Dados: <strong className="text-white/85">{shownResult.diceSubtotal}</strong></div>
                {shownResult.modifier !== 0 && (
                  <div>
                    Mod: <strong className="text-cyan-300">{shownResult.modifier > 0 ? `+${shownResult.modifier}` : shownResult.modifier}</strong>
                  </div>
                )}
              </div>
              <span
                className={`text-4xl font-black font-mono tabular-nums ${
                  isRolling ? 'text-amber-300/70 blur-[1px]' : 'text-amber-300'
                }`}
              >
                {shownResult.grandTotal}
              </span>
            </div>
          </div>

          {/* Grupos por tipo de dado */}
          <div className="flex flex-col gap-2">
            {shownResult.groups.map((group) => (
              <div
                key={group.dieType}
                className="rounded-xl border border-white/10 bg-white/[0.025] px-2.5 py-2 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-amber-200 font-bold">
                    {group.count}{group.dieType}
                  </span>
                  <span className="text-white/65 tabular-nums">
                    Subtotal: <strong className="text-white">{group.subtotal}</strong>
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {group.rolls.map((die, idx) => (
                    <span
                      key={idx}
                      title={`${die.dieType}: ${die.val}${die.isNaturalMax ? ' (Máximo natural)' : die.isNaturalMin ? ' (Mínimo natural)' : ''}`}
                      className={`inline-flex min-w-[32px] min-h-[28px] items-center justify-center gap-0.5 rounded-lg border px-1.5 font-mono text-xs font-bold tabular-nums ${
                        die.isNaturalMax
                          ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                          : die.isNaturalMin
                          ? 'bg-rose-500/15 border-rose-400/45 text-rose-200'
                          : 'bg-black/50 border-white/15 text-white/90'
                      }`}
                    >
                      {die.val}
                      {die.isNaturalMax && <Zap size={9} aria-hidden="true" />}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {!isRolling && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-mono tabular-nums text-white/55">
              <span>
                {shownResult.stats.totalDice} dado(s) · Mín {shownResult.stats.min} · Méd {shownResult.stats.mean} · Máx {shownResult.stats.max}
              </span>
              <button
                type="button"
                onClick={() => handleCopy('result')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-white/80 cursor-pointer font-sans font-medium"
              >
                {copiedFlag === 'result' ? <Check size={12} className="text-emerald-300" /> : <Copy size={12} />}
                <span>{copiedFlag === 'result' ? 'Resultado copiado' : 'Copiar resultado'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Botão principal de rolagem / rerrolagem */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={isRolling || !parsedCurrent.ok}
          onClick={() => executeGenericRoll()}
          className="flex-1 min-h-[44px] rounded-xl border border-amber-400/50 bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-40 text-amber-200 font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all"
        >
          {lastResult ? <RotateCcw size={15} className={isRolling ? 'animate-spin' : ''} /> : <Dices size={15} />}
          <span>{lastResult ? 'Rolar Novamente' : 'Girar Dados'}</span>
        </button>
      </div>
    </div>
  );
};
