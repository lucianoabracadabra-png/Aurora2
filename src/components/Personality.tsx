import React from 'react';
import { Personality as PersonalityType, GmModifier } from '../types';
import { Wand2, ArrowUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import type { LevelUpCandidate } from '../utils/expCalculations';

type Props = {
  data: PersonalityType;
  update: (field: keyof PersonalityType, value: number) => void;
  readonly?: boolean;
  onRoll?: (name: string, value: number) => void;
  gmModifiers?: Record<string, GmModifier>;
  onConfigureGmModifier?: (name: string) => void;
  onViewModifierDetails?: (name: string, mod: GmModifier) => void;
  isGmView?: boolean;
  levelUpMode?: boolean;
  levelUpCandidates?: Record<string, LevelUpCandidate>;
  onLevelUp?: (candidate: LevelUpCandidate) => void;
  allowDirectStatEdit?: boolean;
};

const TRAITS: { key: keyof PersonalityType; label: string }[] = [
  { key: 'courage', label: 'Coragem' },
  { key: 'conviction', label: 'Convicção' },
  { key: 'serenity', label: 'Serenidade' },
];

export const Personality: React.FC<Props> = ({ 
  data, 
  update, 
  readonly = false, 
  onRoll,
  gmModifiers,
  onConfigureGmModifier,
  onViewModifierDetails,
  isGmView = false,
  levelUpMode = false,
  levelUpCandidates,
  onLevelUp,
  allowDirectStatEdit = false,
}) => {
  const cycleValue = (current: number) => (current >= 5 ? 1 : current + 1);

  const canDirectEdit = Boolean(!readonly && allowDirectStatEdit);

  return (
    <div className="grid grid-cols-3 divide-x divide-white/10 bg-white/[0.01] rounded-2xl overflow-visible border border-white/5">
      {TRAITS.map(t => {
        const val = data[t.key];
        const modifier = gmModifiers?.[t.label] || gmModifiers?.[t.key];
        const bonus = modifier?.bonus ?? 0;
        const condition = modifier?.condition ?? 'normal';
        const hasMod = bonus !== 0 || condition !== 'normal';

        const levelCandidate = levelUpCandidates?.[t.key];
        const isLevelUpReady = Boolean(levelUpMode && levelCandidate?.canAfford);

        const handleModifierClick = (e: React.MouseEvent) => {
          e.stopPropagation();
          if (isGmView && onConfigureGmModifier) {
            onConfigureGmModifier(t.label);
          } else if (onViewModifierDetails && modifier) {
            onViewModifierDetails(t.label, modifier);
          }
        };

        return (
          <div
            key={t.key}
            onClick={() => {
              if (isLevelUpReady && levelCandidate && onLevelUp) {
                onLevelUp(levelCandidate);
                return;
              }
              if (!canDirectEdit && onRoll) onRoll(t.label, val);
            }}
            title={
              levelUpMode
                ? isLevelUpReady
                  ? `Clique para evoluir ${t.label} (+1 nível por ${levelCandidate?.cost ?? 0} EXP)`
                  : `${t.label}: Nível ${val}/5`
                : !canDirectEdit && onRoll
                ? `Clique para rolar teste de ${t.label} (${val}d10)`
                : undefined
            }
            className={`relative first:rounded-l-2xl last:rounded-r-2xl flex flex-col items-center justify-center p-4 transition-all duration-200 group select-none ${
              isLevelUpReady
                ? 'border border-amber-400/65 bg-amber-950/20 animate-levelup-glow cursor-pointer hover:bg-amber-950/30 active:scale-95 z-10'
                : !canDirectEdit && onRoll
                ? 'cursor-pointer hover:bg-violet-500/[0.06] active:scale-95'
                : ''
            }`}
          >
            {/* Display de Level Up na parte superior da caixa */}
            {isLevelUpReady && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (levelCandidate && onLevelUp) onLevelUp(levelCandidate);
                }}
                className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 w-5 h-5 flex items-center justify-center rounded-md border border-amber-400 bg-[#0b0816] text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.65)] hover:scale-110 active:scale-95 transition-all cursor-pointer shrink-0"
                title={`Evoluir ${t.label} (${levelCandidate?.cost ?? 0} EXP)`}
                aria-label={`Evoluir ${t.label}`}
              >
                <ArrowUp size={12} className="stroke-[2.75] text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.9)]" />
              </button>
            )}
            {/* Varinha GM */}
            {isGmView && onConfigureGmModifier && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onConfigureGmModifier(t.label);
                }}
                className={`absolute top-1.5 right-1.5 p-1 rounded-md transition-all cursor-pointer z-10 ${
                  hasMod
                    ? 'opacity-100 bg-amber-500/25 text-amber-300 border border-amber-500/40'
                    : 'opacity-0 group-hover:opacity-90 hover:!opacity-100 bg-white/10 text-white/50 hover:text-amber-300'
                }`}
                title={`Configurar Modificador de ${t.label} (GM)`}
              >
                <Wand2 size={11} />
              </button>
            )}

            {/* Número Valor (Primeiro) */}
            <div className="flex items-center gap-2 mb-1">
              {canDirectEdit && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    update(t.key, Math.max(1, val - 1));
                  }}
                  className="w-5 h-5 rounded-full bg-white/10 hover:bg-white/20 text-white/70 flex items-center justify-center text-xs transition-colors cursor-pointer"
                  title="Diminuir"
                >
                  -
                </button>
              )}

              <span
                onClick={(e) => {
                  if (canDirectEdit) {
                    e.stopPropagation();
                    update(t.key, cycleValue(val));
                  }
                }}
                className={`text-4xl font-light font-mono tabular-nums text-white leading-none drop-shadow-[0_0_15px_rgba(255,255,255,0.5)] group-hover:text-violet-200 transition-colors ${
                  canDirectEdit ? 'cursor-pointer hover:scale-105' : ''
                }`}
                title={canDirectEdit ? 'Clique para alternar (1-5)' : undefined}
              >
                {val}
              </span>

              {canDirectEdit && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    update(t.key, Math.min(5, val + 1));
                  }}
                  className="w-5 h-5 rounded-full bg-white/10 hover:bg-white/20 text-white/70 flex items-center justify-center text-xs transition-colors cursor-pointer"
                  title="Aumentar"
                >
                  +
                </button>
              )}
            </div>

            {/* Título do Atributo (Segundo) */}
            <span className="text-[10px] tracking-widest uppercase font-medium text-violet-400 group-hover:text-violet-300 transition-colors drop-shadow-[0_0_8px_currentColor] mb-1">
              {t.label}
            </span>

            {/* Badges Internas Separadas: Caixinha Vantagem/Desvantagem + Caixinha Bônus com mesma altura h-5 */}
            {(condition !== 'normal' || bonus !== 0) && (
              <div className="flex items-center gap-1 select-none mt-0.5 shrink-0">
                {condition === 'vantagem' && (
                  <button
                    type="button"
                    onClick={handleModifierClick}
                    className="w-5 h-5 flex items-center justify-center rounded-md border border-emerald-400/40 bg-emerald-500/15 text-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.25)] hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0"
                    title={isGmView ? "Vantagem (Clique para editar)" : "Vantagem (Clique para ver motivo)"}
                  >
                    <ArrowUpRight size={11} className="stroke-[3] text-emerald-400" />
                  </button>
                )}
                {condition === 'desvantagem' && (
                  <button
                    type="button"
                    onClick={handleModifierClick}
                    className="w-5 h-5 flex items-center justify-center rounded-md border border-rose-400/40 bg-rose-500/15 text-rose-300 shadow-[0_0_8px_rgba(244,63,94,0.25)] hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0"
                    title={isGmView ? "Desvantagem (Clique para editar)" : "Desvantagem (Clique para ver motivo)"}
                  >
                    <ArrowDownRight size={11} className="stroke-[3] text-rose-400" />
                  </button>
                )}
                {bonus !== 0 && (
                  <button
                    type="button"
                    onClick={handleModifierClick}
                    className={`h-5 min-w-[20px] px-1 flex items-center justify-center rounded-md border text-[9px] font-mono font-bold leading-none select-none transition-all hover:scale-105 active:scale-95 cursor-pointer shrink-0 ${
                      bonus > 0
                        ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.25)]'
                        : 'border-rose-400/40 bg-rose-500/15 text-rose-300 shadow-[0_0_8px_rgba(244,63,94,0.25)]'
                    }`}
                    title={isGmView ? `Bônus: ${bonus > 0 ? `+${bonus}` : bonus} (Clique para editar)` : `Bônus: ${bonus > 0 ? `+${bonus}` : bonus} (Clique para ver motivo)`}
                  >
                    <span className="tabular-nums tracking-tight leading-none">
                      {bonus > 0 ? `+${bonus}` : bonus}
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
