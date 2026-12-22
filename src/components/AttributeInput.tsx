import React from 'react';
import { GmModifier } from '../types';
import { Wand2, ArrowUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export interface AttributeInputProps {
  label: string;
  fullLabel?: boolean;
  value: number;
  onChange: (v: number) => void;
  theme: 'rose' | 'cyan' | 'emerald';
  readonly: boolean;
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
}

export const AttributeInput: React.FC<AttributeInputProps> = ({
  label,
  fullLabel = false,
  value,
  onChange,
  theme,
  readonly,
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
  const themeColors = {
    rose: 'border-rose-500/20 text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.3)]',
    cyan: 'border-cyan-500/20 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.3)]',
    emerald: 'border-emerald-500/20 text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]'
  };

  const displayLabel = !fullLabel && label.length > 5 ? label.slice(0, 5) : label;
  const bonus = gmModifier?.bonus ?? 0;
  const condition = gmModifier?.condition ?? 'normal';
  const hasModifier = bonus !== 0 || condition !== 'normal';
  const isLevelUpReady = Boolean(levelUpMode && canLevelUp);
  const canDirectEdit = Boolean(!readonly && allowDirectStatEdit);

  // Classes de borda e efeito para Level Up ou Vantagem/Desvantagem
  let conditionBorderClass = '';
  if (isLevelUpReady) {
    conditionBorderClass = 'border-amber-400/65 bg-amber-950/20 animate-levelup-glow';
  } else if (condition === 'vantagem') {
    conditionBorderClass = 'ring-1 ring-emerald-400/80 border-emerald-400/60 shadow-[0_0_10px_rgba(52,211,153,0.25)] bg-emerald-950/20';
  } else if (condition === 'desvantagem') {
    conditionBorderClass = 'ring-1 ring-rose-400/80 border-rose-400/60 shadow-[0_0_10px_rgba(244,63,94,0.25)] bg-rose-950/20';
  }

  const tooltipText = isLevelUpReady
    ? `Clique para evoluir ${label} (+1 nível por ${levelUpCost ?? 0} EXP)`
    : hasModifier
    ? `${label} (Base: ${value}${bonus !== 0 ? `, Bônus GM: ${bonus > 0 ? `+${bonus}` : bonus} = Total ${value + bonus}` : ''}${condition !== 'normal' ? `, ${condition.toUpperCase()}` : ''})`
    : !canDirectEdit ? (onRoll && !levelUpMode ? `Clique para rolar teste de ${label} (${value})` : label) : label;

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
      className={`relative group/attr flex flex-col flex-1 items-center justify-center p-2 sm:p-2.5 rounded-xl border bg-white/[0.015] transition-all select-none ${
        conditionBorderClass || themeColors[theme].split(' ')[0]
      } ${
        isLevelUpReady
          ? 'cursor-pointer hover:bg-amber-950/35 hover:border-amber-300 active:scale-[0.98]'
          : !canDirectEdit && onRoll
          ? 'cursor-pointer hover:bg-white/[0.05] hover:border-white/20 active:scale-[0.98]'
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
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center w-5 h-5 rounded-md bg-[#0b0816] border border-amber-400 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.65)] hover:scale-110 transition-transform shrink-0 cursor-pointer"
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
          className={`absolute top-1 right-1 p-1 rounded-md transition-all cursor-pointer z-20 ${
            hasModifier
              ? 'opacity-100 bg-amber-500/25 text-amber-300 border border-amber-500/40 shadow-[0_0_6px_rgba(245,158,11,0.3)]'
              : 'opacity-0 focus-visible:opacity-100 group-hover/attr:opacity-90 hover:!opacity-100 bg-white/10 text-white/50 hover:text-amber-300 hover:bg-white/20'
          }`}
          title="Configurar Bônus e Vantagem/Desvantagem (Acesso Restrito ao GM)" aria-label={`Configurar modificador de ${label}`}
        >
          <Wand2 size={11} />
        </button>
      )}

      {/* Rótulo do Atributo */}
      <span
        title={label}
        className={'text-[9px] uppercase tracking-widest text-white/50 mb-1 font-bold group-hover/attr:text-white/80 transition-colors text-center w-full '+(fullLabel?'break-words':'truncate')}
      >
        {displayLabel}
      </span>

      {/* Número do Atributo: PERFEITAMENTE CENTRALIZADO */}
      <div className="flex items-center justify-center gap-1 sm:gap-1.5 my-auto w-full">
        {canDirectEdit && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange(Math.max(0, value - 1));
            }}
            className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white/10 hover:bg-white/20 text-white/70 flex items-center justify-center text-[10px] sm:text-xs transition-colors cursor-pointer shrink-0"
            title="Diminuir" aria-label={`Diminuir ${label}`}
          >
            -
          </button>
        )}

        {/* Valor Base Centralizado */}
        {!canDirectEdit ? (
          isLevelUpReady && onLevelUp ? (
            <button
              type="button"
              aria-label={`Evoluir ${label}`}
              onClick={(e) => {
                e.stopPropagation();
                onLevelUp();
              }}
              className={`text-2xl sm:text-3xl font-light font-mono tabular-nums leading-none text-center cursor-pointer hover:scale-105 transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${themeColors[theme].split(' ').slice(1).join(' ')}`}
            >
              {value}
            </button>
          ) : !levelUpMode && onRoll ? (
            <button type="button" aria-label={`Rolar ${label}`} onClick={e=>{e.stopPropagation();onRoll()}} className={`text-2xl sm:text-3xl font-light font-mono tabular-nums leading-none text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${themeColors[theme].split(' ').slice(1).join(' ')}`}>{value}</button>
          ) : (
            <span className={`text-2xl sm:text-3xl font-light font-mono tabular-nums leading-none text-center ${themeColors[theme].split(' ').slice(1).join(' ')}`}>{value}</span>
          )
        ) : (
          <span
            onClick={(e) => {
              e.stopPropagation();
              onChange(value + 1);
            }}
            className={`text-2xl sm:text-3xl font-light font-mono tabular-nums leading-none text-center cursor-pointer hover:scale-105 transition-transform ${themeColors[theme].split(' ').slice(1).join(' ')}`}
            title="Clique para aumentar (+1)"
          >
            {value}
          </span>
        )}

        {canDirectEdit && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange(value + 1);
            }}
            className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white/10 hover:bg-white/20 text-white/70 flex items-center justify-center text-[10px] sm:text-xs transition-colors cursor-pointer shrink-0"
            title="Aumentar" aria-label={`Aumentar ${label}`}
          >
            +
          </button>
        )}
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
              title={`Bônus GM: ${bonus > 0 ? `+${bonus}` : bonus} (Base: ${value} + ${bonus} = ${value + bonus})`}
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
};

