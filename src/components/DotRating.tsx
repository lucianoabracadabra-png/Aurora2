import React from 'react';
import { GmModifier } from '../types';
import { Wand2, ArrowUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export type DotRatingProps = {
  label: string;
  value: number;
  max?: number;
  onChange: (value: number) => void;
  theme?: 'rose' | 'cyan' | 'emerald' | 'violet';
  readonly?: boolean;
  onRoll?: () => void;
  gmModifier?: GmModifier;
  onConfigureGmModifier?: () => void;
  onViewModifierDetails?: () => void;
  isGmView?: boolean;
  levelUpMode?: boolean;
  canLevelUp?: boolean;
  levelUpCost?: number;
  onLevelUp?: () => void;
  allowDirectStatEdit?: boolean;
};

const themeMap = {
  rose: 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)] border-rose-500',
  cyan: 'bg-cyan-500 shadow-[0_0_8px_rgba(34,211,238,0.6)] border-cyan-500',
  emerald: 'bg-emerald-500 shadow-[0_0_8px_rgba(52,211,153,0.6)] border-emerald-500',
  violet: 'bg-violet-500 shadow-[0_0_8px_rgba(167,139,250,0.6)] border-violet-500'
};

const valueColorMap = {
  rose: 'text-rose-400',
  cyan: 'text-cyan-400',
  emerald: 'text-emerald-400',
  violet: 'text-violet-400'
};

export const DotRating: React.FC<DotRatingProps> = ({
  label,
  value,
  max = 7,
  onChange,
  theme = 'rose',
  readonly = false,
  onRoll,
  gmModifier,
  onConfigureGmModifier,
  onViewModifierDetails,
  isGmView = false,
  levelUpMode = false,
  canLevelUp = false,
  levelUpCost,
  onLevelUp,
  allowDirectStatEdit = false,
}) => {
  const bonus = gmModifier?.bonus ?? 0;
  const condition = gmModifier?.condition ?? 'normal';
  const hasModifier = bonus !== 0 || condition !== 'normal';
  const isLevelUpReady = Boolean(levelUpMode && canLevelUp);
  const canDirectEdit = Boolean(!readonly && allowDirectStatEdit);

  // Determine pulse animation level for the level buttons/dots
  const getDotPulseClass = () => {
    if (value === 5) {
      return `animate-pulse-5-${theme}`;
    }
    if (value === 6) {
      return `animate-pulse-6-${theme}`;
    }
    if (value >= 7) {
      return 'animate-pulse-7-white bg-white';
    }
    return '';
  };

  const getContainerGlowClass = () => {
    if (isLevelUpReady) {
      return 'border-amber-400/65 bg-amber-950/20 animate-levelup-glow';
    }
    if (condition === 'vantagem') {
      return 'ring-1 ring-emerald-400/80 border-emerald-400/60 bg-emerald-950/20 shadow-[0_0_8px_rgba(52,211,153,0.2)]';
    }
    if (condition === 'desvantagem') {
      return 'ring-1 ring-rose-400/80 border-rose-400/60 bg-rose-950/20 shadow-[0_0_8px_rgba(244,63,94,0.2)]';
    }
    if (value === 5) {
      return 'border-white/20 bg-white/[0.03] shadow-[0_0_12px_rgba(255,255,255,0.05)]';
    }
    if (value === 6) {
      return 'border-white/40 bg-white/[0.05] shadow-[0_0_16px_rgba(255,255,255,0.15)]';
    }
    if (value >= 7) {
      return 'border-white/70 bg-white/[0.08] shadow-[0_0_24px_rgba(255,255,255,0.25)]';
    }
    return 'border-white/5 bg-white/[0.015]';
  };

  const dotPulseClass = getDotPulseClass();
  const containerGlowClass = getContainerGlowClass();

  const tooltipText = isLevelUpReady
    ? `Clique para evoluir ${label} (+1 nível por ${levelUpCost ?? 0} EXP)`
    : hasModifier
    ? `${label} (Pontos: ${value}${bonus !== 0 ? `, Bônus GM: ${bonus > 0 ? `+${bonus}` : bonus}` : ''}${condition !== 'normal' ? `, ${condition.toUpperCase()}` : ''})`
    : undefined;

  const handleModifierClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isGmView && onConfigureGmModifier) {
      onConfigureGmModifier();
    } else if (onViewModifierDetails) {
      onViewModifierDetails();
    }
  };

  return (
    <div 
      onClick={() => {
        if (isLevelUpReady && onLevelUp) {
          onLevelUp();
        } else if (!canDirectEdit && !levelUpMode && onRoll) {
          onRoll();
        }
      }}
      title={tooltipText}
      className={`relative flex flex-col justify-between gap-2 p-2.5 rounded-xl border transition-all duration-300 group/skill ${containerGlowClass} ${
        isLevelUpReady
          ? 'cursor-pointer hover:bg-amber-950/35 hover:border-amber-300 active:scale-[0.99]'
          : !canDirectEdit && onRoll
          ? 'cursor-pointer hover:bg-white/[0.08] hover:border-white/30 active:scale-[0.99]'
          : ''
      }`}
    >
      {/* Display de Level Up na parte superior da caixa */}
      {isLevelUpReady && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onLevelUp?.();
          }}
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 w-5 h-5 flex items-center justify-center rounded-md border border-amber-400 bg-[#0b0816] text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.65)] hover:scale-110 active:scale-95 transition-all cursor-pointer shrink-0"
          title={`Evoluir ${label} (${levelUpCost ?? 0} EXP)`}
          aria-label={`Evoluir ${label}`}
        >
          <ArrowUp size={12} className="stroke-[2.75] text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.9)]" />
        </button>
      )}

      {/* Botão de Configuração do GM: EXCLUSIVO E RESTRITO AO GM (isGmView === true) */}
      {isGmView && onConfigureGmModifier && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onConfigureGmModifier();
          }}
          className={`absolute top-2 right-2 p-1 rounded-md transition-all cursor-pointer z-20 ${
            hasModifier
              ? 'opacity-100 bg-amber-500/25 text-amber-300 border border-amber-500/40 shadow-[0_0_6px_rgba(245,158,11,0.3)]'
              : 'opacity-0 focus-visible:opacity-100 group-hover/skill:opacity-90 hover:!opacity-100 bg-white/10 text-white/50 hover:text-amber-300 hover:bg-white/20'
          }`}
          title="Configurar Bônus e Vantagem/Desvantagem (Acesso Restrito ao GM)" aria-label={`Configurar modificador de ${label}`}
        >
          <Wand2 size={11} />
        </button>
      )}

      {/* Linha de Cabeçalho: Nome + Vantagem + Bônus à esquerda, Nível à direita */}
      <div className={`flex items-center justify-between gap-1.5 ${isGmView ? 'pr-4' : ''}`}>
        <div className="flex items-center gap-1.5 min-w-0 flex-1 overflow-visible">
          {isLevelUpReady && onLevelUp ? (
            <button type="button" aria-label={`Evoluir ${label}`} onClick={e=>{e.stopPropagation();onLevelUp()}} className="text-white/70 text-[10px] tracking-widest uppercase font-medium group-hover/skill:text-white transition-colors select-none truncate text-left cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">{label}</button>
          ) : !canDirectEdit && !levelUpMode && onRoll ? (
            <button type="button" aria-label={`Rolar ${label}`} onClick={e=>{e.stopPropagation();onRoll()}} className="text-white/70 text-[10px] tracking-widest uppercase font-medium group-hover/skill:text-white transition-colors select-none truncate text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">{label}</button>
          ) : (
            <span className="text-white/70 text-[10px] tracking-widest uppercase font-medium group-hover/skill:text-white transition-colors select-none truncate">{label}</span>
          )}

          {/* Badges Internas Separadas: Caixinha Vantagem/Desvantagem + Caixinha Bônus com mesma altura h-5 */}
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

        {/* Nível da Perícia (Valor Numérico à Direita) */}
        <span className={`text-[10px] font-mono tabular-nums font-bold transition-all select-none shrink-0 ${
          value >= 7
            ? 'text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]'
            : value === 6
              ? 'text-white/90 drop-shadow-[0_0_6px_rgba(255,255,255,0.6)]'
              : value === 5
                ? `${valueColorMap[theme]} drop-shadow-[0_0_6px_currentColor]`
                : 'text-white/40 group-hover/skill:text-white/70'
        }`}>
          {value}
        </span>
      </div>

      {/* Pontos / Dots da Perícia */}
      <div className="flex gap-1.5 w-full items-center">
        {Array.from({ length: max }).map((_, i) => {
          const rating = i + 1;
          const isActive = rating <= value;
          
          return (
            <button
              key={i}
              type="button"
              disabled={!canDirectEdit}
              aria-label={`${label}: ${rating} pontos`}
              aria-pressed={isActive}
              onClick={(e) => {
                e.stopPropagation();
                if (!canDirectEdit) return;
                onChange(value === rating ? rating - 1 : rating);
              }}
              className={`h-2 flex-1 rounded-sm transition-all duration-300 ${
                isActive
                  ? rating >= 7
                    ? 'bg-white shadow-[0_0_12px_rgba(255,255,255,0.9)] border-white'
                    : rating === 6
                      ? 'bg-white/90 shadow-[0_0_10px_rgba(255,255,255,0.6)] border-white/90'
                      : rating === 5
                        ? `${themeMap[theme]} border`
                        : `${themeMap[theme]} border`
                  : 'bg-white/5 border border-white/5 hover:border-white/20'
              } ${!canDirectEdit ? 'pointer-events-none cursor-default' : 'cursor-pointer'} ${isActive ? dotPulseClass : ''}`}
            />
          );
        })}
      </div>
    </div>
  );
};
