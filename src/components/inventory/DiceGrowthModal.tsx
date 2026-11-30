import React, { useEffect, useMemo, useState } from 'react';
import { Dices, Search, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { Modal } from '../ui/Modal';
import {
  DICE_GROWTH_LEVELS,
  DICE_GROWTH_RULES,
  applyDiceGrowthSelection,
  extractDiceAndFlat,
  findDiceGrowthLevelIndex,
} from '../../data/diceGrowth';

interface DiceGrowthModalProps {
  isOpen: boolean;
  onClose: () => void;
  titleLabel?: string;
  currentFormula: string;
  onSelectFormula: (nextFormula: string) => void;
}

const LEVEL_BRACKETS = [
  { label: '1–20', start: 0, end: 20 },
  { label: '21–40', start: 20, end: 40 },
  { label: '41–60', start: 40, end: 60 },
  { label: '61–80', start: 60, end: 80 },
  { label: '81–100', start: 80, end: 100 },
] as const;

function formatMaxProbability(prob: number): string {
  const pct = prob * 100;
  if (pct >= 1) return `${pct.toFixed(1)}%`;
  if (pct >= 0.01) return `${pct.toFixed(2)}%`;
  return '<0.01%';
}

export const DiceGrowthModal: React.FC<DiceGrowthModalProps> = ({
  isOpen,
  onClose,
  titleLabel = 'Dano',
  currentFormula,
  onSelectFormula,
}) => {
  const { dice: initialDice, flatBonus } = useMemo(
    () => extractDiceAndFlat(currentFormula),
    [currentFormula]
  );
  const initialLevelIdx = useMemo(
    () => findDiceGrowthLevelIndex(currentFormula),
    [currentFormula]
  );

  const [focusedIndex, setFocusedIndex] = useState<number>(initialLevelIdx);
  const [selectedDice, setSelectedDice] = useState<string>(initialDice);
  const [activeBracketIdx, setActiveBracketIdx] = useState<number>(
    Math.floor(initialLevelIdx / 20)
  );
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setFocusedIndex(initialLevelIdx);
    setSelectedDice(initialDice);
    setActiveBracketIdx(Math.floor(initialLevelIdx / 20));
    setSearchQuery('');
  }, [isOpen, initialLevelIdx, initialDice]);

  const clampedIndex = Math.max(0, Math.min(DICE_GROWTH_LEVELS.length - 1, focusedIndex));
  const focusedLevel = DICE_GROWTH_LEVELS[clampedIndex] || DICE_GROWTH_LEVELS[0];
  const prevLevel = clampedIndex > 0 ? DICE_GROWTH_LEVELS[clampedIndex - 1] : null;
  const nextLevel =
    clampedIndex < DICE_GROWTH_LEVELS.length - 1 ? DICE_GROWTH_LEVELS[clampedIndex + 1] : null;

  const activeVariant =
    focusedLevel.options.find((o) => o.dice.toLowerCase() === selectedDice.toLowerCase()) ||
    focusedLevel.options[0];

  const moveToIndex = (targetIdx: number, preferredDice?: string) => {
    const safeIdx = Math.max(0, Math.min(DICE_GROWTH_LEVELS.length - 1, targetIdx));
    const level = DICE_GROWTH_LEVELS[safeIdx];
    setFocusedIndex(safeIdx);
    setActiveBracketIdx(Math.floor(safeIdx / 20));
    if (preferredDice) {
      setSelectedDice(preferredDice);
    } else {
      const stillExists = level.options.find(
        (o) => o.dice.toLowerCase() === selectedDice.toLowerCase()
      );
      setSelectedDice(stillExists ? stillExists.dice : level.options[0].dice);
    }
  };

  const handleApplyAndClose = () => {
    onSelectFormula(applyDiceGrowthSelection(currentFormula, activeVariant.dice));
    onClose();
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    const q = value.trim().toLowerCase();
    if (!q) return;

    const exactIdx = DICE_GROWTH_LEVELS.findIndex((lvl) => {
      if (String(lvl.level) === q || `nv ${lvl.level}` === q || `nv${lvl.level}` === q) return true;
      return lvl.options.some((opt) => opt.dice.toLowerCase() === q);
    });
    if (exactIdx >= 0) {
      const matchedOpt = DICE_GROWTH_LEVELS[exactIdx].options.find(
        (o) => o.dice.toLowerCase() === q
      );
      moveToIndex(exactIdx, matchedOpt?.dice);
      return;
    }

    const partialIdx = DICE_GROWTH_LEVELS.findIndex((lvl) => {
      if (String(lvl.max) === q) return true;
      return lvl.options.some((opt) => opt.dice.toLowerCase().includes(q));
    });
    if (partialIdx >= 0) {
      const matchedOpt = DICE_GROWTH_LEVELS[partialIdx].options.find((o) =>
        o.dice.toLowerCase().includes(q)
      );
      moveToIndex(partialIdx, matchedOpt?.dice);
    }
  };

  const bracket = LEVEL_BRACKETS[activeBracketIdx] || LEVEL_BRACKETS[0];
  const bracketLevels = DICE_GROWTH_LEVELS.slice(bracket.start, bracket.end);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      theme="amber"
      placement="center"
      maxWidth="xl"
      zIndexClass="z-[90]"
      title={`Crescimento de Dado · ${titleLabel}`}
      subtitle="Escala não-linear por dano máximo (Níveis 1–100)"
      icon={<Dices size={16} />}
      footer={
        <div className="flex items-center justify-between gap-3 flex-wrap text-[11px]">
          <span className="text-white/50 font-mono">
            {flatBonus !== 0
              ? `Fixo atual (${flatBonus > 0 ? `+${flatBonus}` : flatBonus}) será mantido`
              : `Base ${DICE_GROWTH_RULES.initialDice} · Máx ${focusedLevel.max}`}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-white/75 font-semibold cursor-pointer transition-colors"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleApplyAndClose}
              className="min-h-[44px] px-5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-[0_0_16px_rgba(245,158,11,0.35)]"
            >
              <Check size={15} />
              <span>
                Aplicar ({activeVariant.dice}
                {flatBonus !== 0 ? (flatBonus > 0 ? `+${flatBonus}` : flatBonus) : ''})
              </span>
            </button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-3.5 text-xs">
        {/* Resumo do Patamar Selecionado + Busca */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-2xl bg-black/50 border border-amber-500/25">
          <div className="flex items-center gap-3 min-w-0">
            <div className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/50 text-center shrink-0">
              <div className="text-[9px] uppercase font-bold text-amber-300/80">Nível</div>
              <div className="text-sm font-mono font-black text-amber-200 tabular-nums">
                {focusedLevel.level}
              </div>
            </div>

            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-mono font-black text-xl text-white tracking-tight">
                  {activeVariant.dice}
                </span>
                {flatBonus !== 0 && (
                  <span className="font-mono font-bold text-sm text-cyan-300">
                    {flatBonus > 0 ? `+${flatBonus}` : flatBonus}
                  </span>
                )}
              </div>
              <span className="text-[11px] text-white/60 font-mono tabular-nums">
                Máx {focusedLevel.max} · Méd {activeVariant.mean} · Crit {formatMaxProbability(activeVariant.probabilityOfMax)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={!prevLevel}
              onClick={() => moveToIndex(clampedIndex - 1)}
              className="min-h-[40px] px-2.5 rounded-xl bg-white/[0.06] hover:bg-white/15 disabled:opacity-30 border border-white/15 text-white font-semibold flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed transition-colors"
              title="Nível anterior"
            >
              <ChevronLeft size={14} />
              <span className="font-mono text-[11px]">{prevLevel ? prevLevel.options[0].dice : '—'}</span>
            </button>

            <button
              type="button"
              disabled={!nextLevel}
              onClick={() => moveToIndex(clampedIndex + 1)}
              className="min-h-[40px] px-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-30 border border-amber-400/45 text-amber-200 font-bold flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed transition-colors"
              title="Próximo nível"
            >
              <span className="font-mono text-[11px]">{nextLevel ? nextLevel.options[0].dice : '—'}</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* Busca + Abas de Faixa (1–20 ... 81–100) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-black/50 border border-white/10 flex-1">
            {LEVEL_BRACKETS.map((b, bIdx) => {
              const isActiveBracket = activeBracketIdx === bIdx;
              const containsFocused =
                clampedIndex >= b.start && clampedIndex < b.end;
              return (
                <button
                  key={b.label}
                  type="button"
                  onClick={() => setActiveBracketIdx(bIdx)}
                  className={`min-h-[36px] px-1.5 rounded-lg font-mono text-[11px] font-bold transition-all cursor-pointer relative ${
                    isActiveBracket
                      ? 'bg-amber-500/25 border border-amber-400/60 text-amber-200'
                      : 'border border-transparent text-white/55 hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  <span>{b.label}</span>
                  {containsFocused && !isActiveBracket && (
                    <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-400" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-44 shrink-0">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Ir p/ dado ou Nv..."
              className="w-full min-h-[38px] bg-black/55 border border-white/15 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-white/35 focus:outline-none focus:border-amber-400/60"
            />
          </div>
        </div>

        {/* Grade Limpa de Níveis da Faixa Atual (20 patamares legíveis) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {bracketLevels.map((lvl) => {
            const idx = lvl.level - 1;
            const isSelected = idx === clampedIndex;
            const isInitial = idx === initialLevelIdx;
            const primaryDice = lvl.options[0].dice;
            const hasAlternatives = lvl.options.length > 1;

            return (
              <button
                key={lvl.level}
                type="button"
                onClick={() => moveToIndex(idx)}
                className={`min-h-[54px] px-3 py-2 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500/20 border-amber-400 text-amber-100 shadow-[0_0_14px_rgba(245,158,11,0.25)]'
                    : isInitial
                    ? 'bg-cyan-500/10 border-cyan-400/40 text-cyan-100 hover:bg-cyan-500/15'
                    : 'bg-black/45 border-white/10 text-white/80 hover:border-white/25 hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex items-center justify-between gap-1 w-full">
                  <span
                    className={`text-[10px] font-mono font-bold tabular-nums ${
                      isSelected
                        ? 'text-amber-300'
                        : isInitial
                        ? 'text-cyan-300'
                        : 'text-white/45'
                    }`}
                  >
                    Nv {lvl.level}
                  </span>
                  <span className="text-[10px] font-mono text-white/45 tabular-nums">
                    Máx {lvl.max}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-1 w-full mt-0.5">
                  <span className="font-mono font-bold text-sm tabular-nums truncate">
                    {primaryDice}
                  </span>
                  {hasAlternatives && (
                    <span className="text-[9px] font-mono text-amber-300/75">
                      +{lvl.options.length - 1}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Variantes do Patamar Atual (empates com mesmo máximo, ex: 2d6 vs 1d12) */}
        <div className="flex flex-col gap-1.5 pt-1 border-t border-white/10">
          <div className="flex items-center justify-between text-[10px] text-white/55">
            <span className="uppercase font-bold tracking-wider text-amber-300/90">
              Combinações do Nível {focusedLevel.level} (Máx {focusedLevel.max})
            </span>
            <span className="font-mono">
              {focusedLevel.options.length > 1
                ? `${focusedLevel.options.length} variantes equivalentes`
                : 'Única combinação'}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {focusedLevel.options.map((opt) => {
              const isSelected = activeVariant.dice.toLowerCase() === opt.dice.toLowerCase();
              return (
                <button
                  key={opt.dice}
                  type="button"
                  onClick={() => setSelectedDice(opt.dice)}
                  className={`min-h-[44px] flex-1 min-w-[130px] px-3 py-2 rounded-xl border flex items-center justify-between gap-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.25)]'
                      : 'bg-black/45 hover:bg-white/[0.06] border-white/10 text-white/80'
                  }`}
                >
                  <span className="font-mono font-bold text-sm">{opt.dice}</span>
                  <span className="text-[10px] font-mono text-white/60 tabular-nums">
                    Méd {opt.mean} · {formatMaxProbability(opt.probabilityOfMax)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
};
