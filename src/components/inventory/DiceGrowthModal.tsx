import React, { useMemo, useState } from 'react';
import { Dices, ArrowUpRight, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { Modal } from '../ui/Modal';
import {
  DICE_GROWTH_LEVELS,
  DICE_GROWTH_RULES,
  applyDiceGrowthSelection,
  extractDiceAndFlat,
  findDiceGrowthLevelIndex,
  stepDiceGrowthFormula,
} from '../../data/diceGrowth';

interface DiceGrowthModalProps {
  isOpen: boolean;
  onClose: () => void;
  titleLabel?: string;
  currentFormula: string;
  onSelectFormula: (nextFormula: string) => void;
}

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
  const [searchQuery, setSearchQuery] = useState('');

  const { dice: currentDice, flatBonus } = useMemo(
    () => extractDiceAndFlat(currentFormula),
    [currentFormula]
  );
  const currentLevelIdx = useMemo(
    () => findDiceGrowthLevelIndex(currentFormula),
    [currentFormula]
  );
  const currentLevel = DICE_GROWTH_LEVELS[currentLevelIdx] || DICE_GROWTH_LEVELS[0];
  const prevLevel = currentLevelIdx > 0 ? DICE_GROWTH_LEVELS[currentLevelIdx - 1] : null;
  const nextLevel =
    currentLevelIdx < DICE_GROWTH_LEVELS.length - 1
      ? DICE_GROWTH_LEVELS[currentLevelIdx + 1]
      : null;

  const filteredLevels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return DICE_GROWTH_LEVELS;
    return DICE_GROWTH_LEVELS.filter((lvl) => {
      if (String(lvl.level) === q || `nv ${lvl.level}`.includes(q) || `max ${lvl.max}`.includes(q)) {
        return true;
      }
      if (String(lvl.max).includes(q)) return true;
      return lvl.options.some((opt) => opt.dice.toLowerCase().includes(q));
    });
  }, [searchQuery]);

  const handlePickDice = (dice: string) => {
    onSelectFormula(applyDiceGrowthSelection(currentFormula, dice));
    onClose();
  };

  const handleStep = (delta: number) => {
    const next = stepDiceGrowthFormula(currentFormula, delta);
    onSelectFormula(next);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      theme="amber"
      placement="center"
      maxWidth="lg"
      zIndexClass="z-[90]"
      title={`Crescimento de Dado · ${titleLabel}`}
      subtitle="Progressão oficial não-linear ordenada pelo dano máximo (Níveis 1–100)"
      icon={<Dices size={16} />}
      footer={
        <div className="flex items-center justify-between gap-3 flex-wrap text-[11px]">
          <span className="text-white/50 font-mono">
            {flatBonus !== 0
              ? `Bônus fixo atual (${flatBonus > 0 ? `+${flatBonus}` : flatBonus}) será preservado.`
              : 'Selecione uma combinação de dados para aplicar.'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-white/80 font-semibold cursor-pointer transition-colors"
          >
            Fechar
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-3.5 text-xs">
        {/* Documentação das Regras Não-Lineares */}
        <div className="p-3 rounded-2xl bg-amber-500/[0.06] border border-amber-500/25 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              Regra de Crescimento Não-Linear
            </span>
            <span className="text-[10px] font-mono text-amber-200/75">
              Base {DICE_GROWTH_RULES.initialDice} · Lados [{DICE_GROWTH_RULES.allowedSides.join(', ')}]
            </span>
          </div>
          <p className="text-[11px] text-white/70 leading-relaxed">
            Os patamares avançam pelo <strong className="text-amber-200">valor máximo possível</strong> do lance (empates oferecem variantes equivalentes com médias distintas, ex.:{' '}
            <span className="font-mono text-amber-300">2d6</span> ou{' '}
            <span className="font-mono text-amber-300">1d12</span> no Nv 5). Combinações excluídas pela tabela:{' '}
            <span className="font-mono text-rose-300/90">
              {DICE_GROWTH_RULES.excludedDiceInOriginal.join(', ')}
            </span>
            .
          </p>
        </div>

        {/* Estado Atual & Passo Rápido Anterior / Próximo Nível */}
        <div className="p-3 rounded-2xl bg-black/50 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/50 text-center shrink-0">
              <div className="text-[9px] uppercase font-bold text-amber-300/80">Nível Atual</div>
              <div className="text-sm font-mono font-black text-amber-200 tabular-nums">
                Nv {currentLevel.level}
              </div>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-mono font-black text-base text-white">{currentDice}</span>
                {flatBonus !== 0 && (
                  <span className="font-mono font-bold text-xs text-cyan-300">
                    {flatBonus > 0 ? `+${flatBonus}` : flatBonus}
                  </span>
                )}
              </div>
              <span className="text-[11px] text-white/55 font-mono tabular-nums">
                Máximo do dado: {currentLevel.max}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={!prevLevel}
              onClick={() => handleStep(-1)}
              className="min-h-[40px] px-3 rounded-xl bg-white/5 hover:bg-white/15 disabled:opacity-35 border border-white/15 text-white/85 font-semibold flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              <ChevronLeft size={14} />
              <span>
                Anterior{prevLevel ? ` (${prevLevel.options[0].dice})` : ''}
              </span>
            </button>

            <button
              type="button"
              disabled={!nextLevel}
              onClick={() => handleStep(1)}
              className="min-h-[40px] px-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 disabled:opacity-35 border border-amber-400/50 text-amber-200 font-bold flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              <span>
                Próximo Nível{nextLevel ? ` (${nextLevel.options[0].dice})` : ''}
              </span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* Busca por Dado, Nível ou Máximo */}
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtrar por dado (ex: 2d6, 3d10), nível ou máximo..."
            className="w-full min-h-[40px] bg-black/55 border border-white/15 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 placeholder:text-white/35 focus:outline-none focus:border-amber-400/60"
          />
        </div>

        {/* Tabela Completa de Níveis 1–100 */}
        <div className="max-h-[340px] overflow-y-auto custom-scrollbar pr-1 flex flex-col gap-1.5">
          {filteredLevels.map((lvl) => {
            const isCurrentTier = lvl.level === currentLevel.level;
            const isNextTier = nextLevel && lvl.level === nextLevel.level;
            return (
              <div
                key={lvl.level}
                className={`p-2.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors ${
                  isCurrentTier
                    ? 'bg-amber-500/15 border-amber-400/60'
                    : isNextTier
                    ? 'bg-cyan-500/[0.06] border-cyan-400/35'
                    : 'bg-black/40 border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-2.5 shrink-0">
                  <span
                    className={`min-w-[44px] text-center font-mono tabular-nums font-bold text-[11px] px-2 py-1 rounded-lg border ${
                      isCurrentTier
                        ? 'bg-amber-500 text-black border-amber-300'
                        : isNextTier
                        ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40'
                        : 'bg-white/5 text-white/75 border-white/10'
                    }`}
                  >
                    Nv {lvl.level}
                  </span>
                  <div className="flex flex-col">
                    <span className="font-mono tabular-nums text-[11px] font-bold text-white/85">
                      Máx {lvl.max}
                    </span>
                    {isNextTier && (
                      <span className="text-[9px] uppercase tracking-wider font-bold text-cyan-300 flex items-center gap-0.5">
                        <ArrowUpRight size={10} />
                        Próximo nível
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {lvl.options.map((opt) => {
                    const isSelectedDice = opt.dice.toLowerCase() === currentDice;
                    return (
                      <button
                        key={opt.dice}
                        type="button"
                        onClick={() => handlePickDice(opt.dice)}
                        className={`min-h-[36px] px-2.5 py-1 rounded-lg border flex items-center gap-2 transition-all cursor-pointer ${
                          isSelectedDice
                            ? 'bg-amber-500 border-amber-300 text-black font-black shadow-[0_0_12px_rgba(245,158,11,0.45)]'
                            : 'bg-white/[0.04] hover:bg-amber-500/20 border-white/15 hover:border-amber-400/50 text-white/90'
                        }`}
                      >
                        <span className="font-mono font-bold text-xs">{opt.dice}</span>
                        <span
                          className={`text-[10px] font-mono tabular-nums ${
                            isSelectedDice ? 'text-black/80' : 'text-white/50'
                          }`}
                        >
                          méd {opt.mean} · {formatMaxProbability(opt.probabilityOfMax)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {filteredLevels.length === 0 && (
            <div className="p-6 text-center text-white/45 text-xs">
              Nenhum nível encontrado para &quot;{searchQuery}&quot;.
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};
