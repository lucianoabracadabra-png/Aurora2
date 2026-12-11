import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Alignment as AlignmentType } from '../types';

type Props = {
  data: AlignmentType;
  update: (field: keyof AlignmentType, value: number) => void;
  readonly?: boolean;
  expanded?: boolean;
};

interface AlignmentAxisConfig {
  key: keyof AlignmentType;
  axisName: string;
  topLabel: string;
  topDescription: string;
  bottomLabel: string;
  bottomDescription: string;
  fallbackKey?: keyof AlignmentType;
}

const ALIGNMENT_AXES: AlignmentAxisConfig[] = [
  {
    key: 'social',
    axisName: 'Social',
    topLabel: 'Individualismo',
    topDescription:
      'Prioriza a própria autonomia, metas pessoais e autopreservação antes de deveres coletivos ou sacrifícios pelo grupo.',
    bottomLabel: 'Altruísmo',
    bottomDescription:
      'Coloca o bem-estar coletivo, a empatia ativa e o auxílio aos outros acima dos próprios interesses e conveniências.',
    fallbackKey: 'altruism',
  },
  {
    key: 'rational',
    axisName: 'Racional',
    topLabel: 'Emoção',
    topDescription:
      'Decide pelo instinto, paixão, laços viscerais e intensidade do momento antes da frieza analítica.',
    bottomLabel: 'Lógica',
    bottomDescription:
      'Age por análise racional, método, coerência e planejamento objetivo acima de impulsos sentimentais.',
    fallbackKey: 'logic',
  },
  {
    key: 'moral',
    axisName: 'Moral',
    topLabel: 'Resultados',
    topDescription:
      'Foca no desfecho prático e na eficácia concreta, aceitando meios pragmáticos ou duros para atingir o objetivo.',
    bottomLabel: 'Princípios',
    bottomDescription:
      'Sustenta um código ético firme e limites inegociáveis sobre o que é justo, mesmo quando isso custa vantagem.',
    fallbackKey: 'integrity',
  },
  {
    key: 'order',
    axisName: 'Ordem',
    topLabel: 'Autonomia',
    topDescription:
      'Rejeita amarras rígidas e autoridades impostas, valorizando liberdade individual, improviso e independência.',
    bottomLabel: 'Hierarquia',
    bottomDescription:
      'Respeita cadeias de comando, leis, instituições e papéis definidos como pilares da estabilidade.',
  },
  {
    key: 'belief',
    axisName: 'Crença',
    topLabel: 'Ceticismo',
    topDescription:
      'Exige evidências tangíveis e questiona dogmas, presságios místicos ou verdades aceitas apenas por tradição.',
    bottomLabel: 'Fé',
    bottomDescription:
      'Confia em forças espirituais, propósitos maiores, ritos sagrados ou convicções que transcendem o visível.',
  },
  {
    key: 'change',
    axisName: 'Mudança',
    topLabel: 'Transformação',
    topDescription:
      'Impulsiona ruptura, inovação e evolução constante, desafiando tradições estagnadas em busca do novo.',
    bottomLabel: 'Preservação',
    bottomDescription:
      'Protege raízes, costumes, legado e equilíbrio vigente, resistindo a mudanças bruscas ou arriscadas.',
  },
];

interface AlignmentTooltipState {
  axisName: string;
  poleLabel: string;
  description: string;
  oppositeLabel?: string;
  tone: 'rose' | 'cyan';
  isActive: boolean;
  rect: { top: number; bottom: number; left: number; width: number };
}

const AlignmentFloatingTooltip: React.FC<{ anchor: AlignmentTooltipState | null }> = ({ anchor }) => {
  if (!anchor || typeof document === 'undefined' || typeof window === 'undefined') return null;

  const tooltipWidth = Math.min(310, window.innerWidth - 24);
  const centerX = anchor.rect.left + anchor.rect.width / 2;
  const clampedLeft = Math.max(
    12,
    Math.min(window.innerWidth - tooltipWidth - 12, centerX - tooltipWidth / 2)
  );
  const showBelow = anchor.rect.top < 175;
  const topPosition = showBelow ? anchor.rect.bottom + 8 : Math.max(12, anchor.rect.top - 8);
  const accentText = anchor.tone === 'rose' ? 'text-rose-300' : 'text-cyan-300';
  const accentBorder =
    anchor.tone === 'rose' ? 'border-rose-400/40' : 'border-cyan-400/40';

  return createPortal(
    <div
      role="tooltip"
      style={{
        left: `${clampedLeft}px`,
        top: `${topPosition}px`,
        width: `${tooltipWidth}px`,
        transform: showBelow ? 'translateY(0)' : 'translateY(-100%)',
      }}
      className={`fixed z-[120] pointer-events-none rounded-2xl border ${accentBorder} bg-[#090617]/96 backdrop-blur-xl p-3 shadow-[0_18px_48px_rgba(0,0,0,0.92)] text-left animate-in fade-in duration-100`}
    >
      <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-white/10">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              anchor.tone === 'rose' ? 'bg-rose-400' : 'bg-cyan-400'
            }`}
          />
          <span className={`text-xs font-bold uppercase tracking-wider truncate ${accentText}`}>
            {anchor.poleLabel}
          </span>
        </div>
        <span className="text-[10px] font-mono uppercase tracking-wider text-white/55 shrink-0">
          {anchor.axisName} · {anchor.isActive ? 'Ativo' : 'Oposto'}
        </span>
      </div>

      <p className="mt-2 text-[11px] text-slate-200 leading-relaxed">
        {anchor.description}
      </p>

      {anchor.oppositeLabel && (
        <div className="mt-2 pt-1.5 border-t border-white/8 text-[10px] text-white/50">
          Polo oposto neste eixo: <span className="text-white/75 font-semibold">{anchor.oppositeLabel}</span>
        </div>
      )}
    </div>,
    document.body
  );
};

interface TogglePairProps {
  axis: AlignmentAxisConfig;
  value: number; // 0 for top, 100 for bottom
  onChange: (v: number) => void;
  readonly?: boolean;
  expanded?: boolean;
  onShowTooltip: (state: AlignmentTooltipState) => void;
  onHideTooltip: () => void;
}

const TogglePair: React.FC<TogglePairProps> = ({
  axis,
  value,
  onChange,
  readonly = false,
  expanded = true,
  onShowTooltip,
  onHideTooltip,
}) => {
  const isTopActive = (value ?? 0) === 0;

  const triggerTooltip = (
    el: HTMLElement | null,
    pole: 'top' | 'bottom',
    includeOpposite: boolean
  ) => {
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const isTop = pole === 'top';
    onShowTooltip({
      axisName: axis.axisName,
      poleLabel: isTop ? axis.topLabel : axis.bottomLabel,
      description: isTop ? axis.topDescription : axis.bottomDescription,
      oppositeLabel: includeOpposite ? (isTop ? axis.bottomLabel : axis.topLabel) : undefined,
      tone: isTop ? 'rose' : 'cyan',
      isActive: isTop ? isTopActive : !isTopActive,
      rect: {
        top: rect.top,
        bottom: rect.bottom,
        left: rect.left,
        width: rect.width,
      },
    });
  };

  if (!expanded) {
    return (
      <div
        className={`flex flex-col items-center justify-center py-2 px-1 text-center select-none transition-colors ${
          readonly ? 'cursor-help hover:bg-white/[0.02]' : 'cursor-pointer hover:bg-white/[0.02]'
        }`}
        onMouseEnter={(e) =>
          triggerTooltip(e.currentTarget, isTopActive ? 'top' : 'bottom', true)
        }
        onMouseLeave={onHideTooltip}
        onClick={(e) => {
          if (!readonly) {
            e.stopPropagation();
            onChange(isTopActive ? 100 : 0);
          }
        }}
      >
        <span className="text-[7.5px] sm:text-[8px] uppercase tracking-wider text-white/35 font-medium leading-none mb-0.5">
          {axis.axisName}
        </span>
        <span
          className={`text-[9px] sm:text-[10px] uppercase tracking-wider font-bold truncate max-w-full leading-tight ${
            isTopActive
              ? 'text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.8)]'
              : 'text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]'
          }`}
        >
          {isTopActive ? axis.topLabel : axis.bottomLabel}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center gap-2 py-3 sm:py-4 px-1 sm:px-2 text-center select-none ${
        readonly ? 'cursor-default' : 'cursor-pointer'
      } group transition-colors hover:bg-white/[0.02]`}
      onClick={(e) => {
        if (!readonly) {
          e.stopPropagation();
          onChange(isTopActive ? 100 : 0);
        }
      }}
    >
      <span className="text-[8.5px] sm:text-[9px] uppercase tracking-widest font-mono text-white/40 group-hover:text-white/70 transition-colors">
        {axis.axisName}
      </span>

      <span
        onMouseEnter={(e) => triggerTooltip(e.currentTarget, 'top', false)}
        onMouseLeave={onHideTooltip}
        className={`text-[9px] sm:text-[10.5px] uppercase tracking-wider transition-all duration-300 truncate max-w-full px-1 py-0.5 rounded-md ${
          isTopActive
            ? 'text-rose-400 font-bold drop-shadow-[0_0_10px_rgba(244,63,94,0.8)] scale-105'
            : 'text-slate-500 group-hover:text-slate-300'
        } ${readonly ? 'cursor-help' : 'cursor-pointer hover:bg-rose-500/10'}`}
      >
        {axis.topLabel}
      </span>

      <div
        className={`w-px h-5 sm:h-7 transition-colors duration-300 ${
          isTopActive
            ? 'bg-gradient-to-b from-rose-400/80 to-transparent shadow-[0_0_10px_rgba(244,63,94,1)]'
            : 'bg-gradient-to-t from-cyan-400/80 to-transparent shadow-[0_0_10px_rgba(34,211,238,1)]'
        }`}
      />

      <span
        onMouseEnter={(e) => triggerTooltip(e.currentTarget, 'bottom', false)}
        onMouseLeave={onHideTooltip}
        className={`text-[9px] sm:text-[10.5px] uppercase tracking-wider transition-all duration-300 truncate max-w-full px-1 py-0.5 rounded-md ${
          !isTopActive
            ? 'text-cyan-400 font-bold drop-shadow-[0_0_10px_rgba(34,211,238,0.8)] scale-105'
            : 'text-slate-500 group-hover:text-slate-300'
        } ${readonly ? 'cursor-help' : 'cursor-pointer hover:bg-cyan-500/10'}`}
      >
        {axis.bottomLabel}
      </span>
    </div>
  );
};

export const Alignment: React.FC<Props> = ({ data, update, readonly = false, expanded = true }) => {
  const [tooltipAnchor, setTooltipAnchor] = useState<AlignmentTooltipState | null>(null);

  const handleHideTooltip = useCallback(() => {
    setTooltipAnchor(null);
  }, []);

  useEffect(() => {
    const clear = () => setTooltipAnchor(null);
    window.addEventListener('scroll', clear, true);
    return () => window.removeEventListener('scroll', clear, true);
  }, []);

  return (
    <>
      <div
        onClick={(e) => {
          if (!readonly) e.stopPropagation();
        }}
        className={`grid grid-cols-3 border border-white/10 overflow-hidden bg-white/[0.01] ${
          expanded ? 'rounded-2xl' : 'rounded-xl'
        }`}
      >
        {ALIGNMENT_AXES.map((axis, index) => {
          const val =
            data[axis.key] !== undefined
              ? (data[axis.key] as number)
              : axis.fallbackKey && data[axis.fallbackKey] !== undefined
              ? (data[axis.fallbackKey] as number)
              : 0;

          const isLastInRow = index % 3 === 2;
          const isInFirstRow = index < 3;

          return (
            <div
              key={axis.key}
              className={`flex flex-col min-w-0 ${
                !isLastInRow ? 'border-r border-white/10' : ''
              } ${isInFirstRow ? 'border-b border-white/10' : ''}`}
            >
              <TogglePair
                axis={axis}
                value={val}
                onChange={(v) => {
                  update(axis.key, v);
                  if (axis.fallbackKey) {
                    update(axis.fallbackKey, v);
                  }
                }}
                readonly={readonly}
                expanded={expanded}
                onShowTooltip={setTooltipAnchor}
                onHideTooltip={handleHideTooltip}
              />
            </div>
          );
        })}
      </div>

      <AlignmentFloatingTooltip anchor={tooltipAnchor} />
    </>
  );
};
