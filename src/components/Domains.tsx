import React from 'react';
import { Domains as DomainsType, GmModifier } from '../types';
import { Droplets, Wind, Sparkles, Flame, Mountain, Wand2, ArrowUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import type { LevelUpCandidate } from '../utils/expCalculations';

type Props = {
  data: DomainsType;
  update: (field: keyof DomainsType, value: number) => void;
  readonly?: boolean;
  onRoll?: (name: string, value: number, theme: 'blue' | 'cyan' | 'violet' | 'orange' | 'emerald') => void;
  gmModifiers?: Record<string, GmModifier>;
  onConfigureGmModifier?: (name: string) => void;
  onViewModifierDetails?: (name: string, mod: GmModifier) => void;
  isGmView?: boolean;
  levelUpMode?: boolean;
  levelUpCandidates?: Record<string, LevelUpCandidate>;
  onLevelUp?: (candidate: LevelUpCandidate) => void;
  allowDirectStatEdit?: boolean;
};

interface ElementDomainConfig {
  id: keyof DomainsType;
  label: string;
  theme: 'blue' | 'cyan' | 'violet' | 'orange' | 'emerald';
  icon: React.ElementType;
  colorClass: string;
  glowClass: string;
  borderClass: string;
  bgGlow: string;
}

const DOMAIN_ELEMENTS: ElementDomainConfig[] = [
  {
    id: 'water',
    label: 'Água',
    theme: 'blue',
    icon: Droplets,
    colorClass: 'text-blue-400',
    glowClass: 'drop-shadow-[0_0_10px_rgba(96,165,250,0.8)]',
    borderClass: 'border-blue-500/50',
    bgGlow: 'bg-blue-500/10'
  },
  {
    id: 'air',
    label: 'Ar',
    theme: 'cyan',
    icon: Wind,
    colorClass: 'text-cyan-300',
    glowClass: 'drop-shadow-[0_0_10px_rgba(103,232,249,0.8)]',
    borderClass: 'border-cyan-300/50',
    bgGlow: 'bg-cyan-300/10'
  },
  {
    id: 'anima',
    label: 'Anima',
    theme: 'violet',
    icon: Sparkles,
    colorClass: 'text-violet-400',
    glowClass: 'drop-shadow-[0_0_10px_rgba(167,139,250,0.8)]',
    borderClass: 'border-violet-500/50',
    bgGlow: 'bg-violet-500/10'
  },
  {
    id: 'fire',
    label: 'Fogo',
    theme: 'orange',
    icon: Flame,
    colorClass: 'text-orange-500',
    glowClass: 'drop-shadow-[0_0_10px_rgba(249,115,22,0.8)]',
    borderClass: 'border-orange-500/50',
    bgGlow: 'bg-orange-500/10'
  },
  {
    id: 'earth',
    label: 'Terra',
    theme: 'emerald',
    icon: Mountain,
    colorClass: 'text-emerald-400',
    glowClass: 'drop-shadow-[0_0_10px_rgba(52,211,153,0.8)]',
    borderClass: 'border-emerald-500/50',
    bgGlow: 'bg-emerald-500/10'
  }
];

export const Domains: React.FC<Props> = ({ 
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
  return (
    <div className="grid grid-cols-5 gap-2 sm:gap-3.5 w-full">
      {DOMAIN_ELEMENTS.map(elem => {
        const value = data[elem.id] || 0;
        const isActive = value > 0;
        const Icon = elem.icon;

        const modifier = gmModifiers?.[elem.label] || gmModifiers?.[elem.id];
        const bonus = modifier?.bonus ?? 0;
        const condition = modifier?.condition ?? 'normal';
        const hasMod = bonus !== 0 || condition !== 'normal';

        const levelCandidate = levelUpCandidates?.[elem.id];
        const isLevelUpReady = Boolean(levelUpMode && levelCandidate?.canAfford);
        const canDirectEdit = Boolean(!readonly && allowDirectStatEdit);

        const handleModifierClick = (e: React.MouseEvent) => {
          e.stopPropagation();
          if (isGmView && onConfigureGmModifier) {
            onConfigureGmModifier(elem.label);
          } else if (onViewModifierDetails && modifier) {
            onViewModifierDetails(elem.label, modifier);
          }
        };

        const handleCardClick = () => {
          if (isLevelUpReady && levelCandidate && onLevelUp) {
            onLevelUp(levelCandidate);
            return;
          }
          if (!canDirectEdit) {
            if (!levelUpMode && onRoll) {
              onRoll(elem.label, value, elem.theme);
            }
          } else {
            update(elem.id, value >= 5 ? 0 : value + 1);
          }
        };

        return (
          <div
            key={elem.id}
            data-glow-card="true"
            onClick={handleCardClick}
            title={
              levelUpMode
                ? isLevelUpReady
                  ? `Clique para evoluir ${elem.label} (+1 nível por ${levelCandidate?.cost ?? 0} EXP)`
                  : `${elem.label}: Nível ${value}/5`
                : !canDirectEdit
                ? onRoll
                  ? `Clique para rolar teste de Domínio: ${elem.label} (${value}d10)`
                  : `${elem.label}: Nível ${value}`
                : `Clique para alterar nível de ${elem.label} (${value}/5)`
            }
            className={`relative group flex flex-col items-center justify-between p-2.5 sm:p-4 rounded-2xl border transition-all duration-300 select-none h-28 sm:h-36 shadow-[0_4px_24px_rgba(0,0,0,0.35)] ${
              isLevelUpReady
                ? 'border-amber-400/65 bg-amber-950/20 backdrop-blur-xl opacity-100 cursor-pointer active:scale-95 hover:bg-amber-950/30 hover:border-amber-300 animate-levelup-glow'
                : `${
                    isActive
                      ? `${elem.borderClass} bg-[#050508]/60 backdrop-blur-xl hover:border-white/40 hover:shadow-[0_0_20px_rgba(255,255,255,0.1)]`
                      : 'border-white/10 bg-[#050508]/40 backdrop-blur-xl opacity-60 hover:opacity-90 hover:border-white/20'
                  } ${canDirectEdit || (!levelUpMode && onRoll) ? 'cursor-pointer active:scale-95 hover:bg-white/[0.04]' : 'cursor-default'}`
            }`}>
            {/* Display de Level Up na parte superior da caixa */}
            {isLevelUpReady && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (levelCandidate && onLevelUp) onLevelUp(levelCandidate);
                }}
                className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center w-5 h-5 rounded-md bg-[#0b0816] border border-amber-400 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.65)] hover:scale-110 transition-transform shrink-0 cursor-pointer"
                title={`Evoluir ${elem.label} (${levelCandidate?.cost ?? 0} EXP)`}
                aria-label={`Evoluir ${elem.label}`}
              >
                <ArrowUp size={12} className="stroke-[2.75] text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.9)]" />
              </button>
            )}

            {/* Background ambient element tint */}
            {isActive && (
              <div className={`absolute inset-0 rounded-2xl overflow-hidden ${elem.bgGlow} opacity-30 pointer-events-none`} />
            )}

            {/* Varinha GM */}
            {isGmView && onConfigureGmModifier && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onConfigureGmModifier(elem.label);
                }}
                className={`absolute top-1.5 right-1.5 p-1 rounded-md transition-all cursor-pointer z-20 ${
                  hasMod
                    ? 'opacity-100 bg-amber-500/25 text-amber-300 border border-amber-500/40'
                    : 'opacity-0 group-hover:opacity-90 hover:!opacity-100 bg-white/10 text-white/50 hover:text-amber-300'
                }`}
                title={`Configurar Modificador de ${elem.label} (GM)`}
              >
                <Wand2 size={11} />
              </button>
            )}

            {/* Icon */}
            <div className="relative z-10 pt-0.5">
              <Icon
                size={22}
                className={`transition-all duration-300 ${
                  isActive
                    ? `${elem.colorClass} ${elem.glowClass} scale-110`
                    : 'text-slate-500'
                }`}
              />
            </div>

            {/* Level value */}
            <div className="relative z-10 flex items-center justify-center gap-1 sm:gap-1.5 my-auto">
              {canDirectEdit && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    update(elem.id, Math.max(0, value - 1));
                  }}
                  className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white/10 hover:bg-white/20 text-white/70 flex items-center justify-center text-[10px] sm:text-xs transition-colors cursor-pointer shrink-0"
                  title="Diminuir"
                >
                  -
                </button>
              )}

              <span
                onClick={(e) => {
                  if (canDirectEdit) {
                    e.stopPropagation();
                    update(elem.id, value >= 5 ? 0 : value + 1);
                  }
                }}
                className={`text-2xl sm:text-3xl font-light font-mono tabular-nums leading-none tracking-tight transition-all duration-300 ${
                  canDirectEdit ? 'cursor-pointer hover:scale-105' : ''
                } ${
                  isActive
                    ? 'text-white drop-shadow-[0_0_12px_rgba(255,255,255,0.45)]'
                    : 'text-white/20'
                }`}
                title={canDirectEdit ? 'Clique para alternar (0-5)' : undefined}
              >
                {value}
              </span>

              {canDirectEdit && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    update(elem.id, Math.min(5, value + 1));
                  }}
                  className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white/10 hover:bg-white/20 text-white/70 flex items-center justify-center text-[10px] sm:text-xs transition-colors cursor-pointer shrink-0"
                  title="Aumentar"
                >
                  +
                </button>
              )}
            </div>

            {/* Name label */}
            <div className="relative z-10 w-full flex items-center justify-center gap-1 pb-0.5">
              <span
                className={`text-[9px] sm:text-[10px] uppercase tracking-widest font-bold transition-all duration-300 ${
                  isActive ? elem.colorClass : 'text-slate-400'
                }`}
              >
                {elem.label}
              </span>
            </div>

            {/* Tags de Condição e Bônus na Borda Inferior */}
            {(condition !== 'normal' || bonus !== 0) && (
              <div
                onClick={handleModifierClick}
                className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1 z-20 select-none cursor-pointer"
              >
                {condition === 'vantagem' && (
                  <span
                    className="flex items-center justify-center w-5 h-5 rounded-md bg-[#0b0816] border border-emerald-400 text-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.4)] hover:scale-110 transition-transform shrink-0"
                    title={isGmView ? "Vantagem (Clique para editar)" : "Vantagem (Clique para ver motivo)"}
                  >
                    <ArrowUpRight size={11} className="stroke-[3] text-emerald-400" />
                  </span>
                )}
                {condition === 'desvantagem' && (
                  <span
                    className="flex items-center justify-center w-5 h-5 rounded-md bg-[#0b0816] border border-rose-400 text-rose-300 shadow-[0_0_8px_rgba(244,63,94,0.4)] hover:scale-110 transition-transform shrink-0"
                    title={isGmView ? "Desvantagem (Clique para editar)" : "Desvantagem (Clique para ver motivo)"}
                  >
                    <ArrowDownRight size={11} className="stroke-[3] text-rose-400" />
                  </span>
                )}
                {bonus !== 0 && (
                  <span
                    className={`h-5 min-w-[20px] px-1 flex items-center justify-center rounded-md border text-[9px] font-mono font-bold leading-none shadow-md shrink-0 select-none hover:scale-110 transition-transform ${
                      bonus > 0
                        ? 'bg-[#0b0816] border-emerald-400 text-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.3)]'
                        : 'bg-[#0b0816] border-rose-400 text-rose-300 shadow-[0_0_8px_rgba(244,63,94,0.3)]'
                    }`}
                    title={`Bônus GM: ${bonus > 0 ? `+${bonus}` : bonus}`}
                  >
                    <span className="tabular-nums tracking-tight leading-none">
                      {bonus > 0 ? `+${bonus}` : bonus}
                    </span>
                  </span>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
