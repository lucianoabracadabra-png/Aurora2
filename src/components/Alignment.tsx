import React from 'react';
import { Alignment as AlignmentType } from '../types';

type Props = {
  data: AlignmentType;
  update: (field: keyof AlignmentType, value: number) => void;
  readonly?: boolean;
  expanded?: boolean;
};

interface TogglePairProps {
  axisName: string;
  topLabel: string;
  bottomLabel: string;
  value: number; // 0 for top, 100 for bottom
  onChange: (v: number) => void;
  readonly?: boolean;
  expanded?: boolean;
}

const TogglePair: React.FC<TogglePairProps> = ({
  axisName,
  topLabel,
  bottomLabel,
  value,
  onChange,
  readonly = false,
  expanded = true,
}) => {
  const isTopActive = (value ?? 0) === 0;

  if (!expanded) {
    return (
      <div 
        className={`flex flex-col items-center justify-center py-2 px-1 text-center select-none ${readonly ? 'cursor-default' : 'cursor-pointer hover:bg-white/[0.02]'}`}
        onClick={(e) => {
          if (!readonly) {
            e.stopPropagation();
            onChange(isTopActive ? 100 : 0);
          }
        }}
        title={`${axisName}: ${isTopActive ? topLabel : bottomLabel} (Clique para alternar)`}
      >
        <span className="text-[7.5px] sm:text-[8px] uppercase tracking-wider text-white/35 font-medium leading-none mb-0.5">
          {axisName}
        </span>
        <span className={`text-[9px] sm:text-[10px] uppercase tracking-wider font-bold truncate max-w-full leading-tight ${isTopActive ? 'text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.8)]' : 'text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]'}`}>
          {isTopActive ? topLabel : bottomLabel}
        </span>
      </div>
    );
  }

  return (
    <div 
      className={`flex flex-col items-center justify-center gap-2 py-3 sm:py-4 px-1 sm:px-2 text-center select-none ${readonly ? 'cursor-default' : 'cursor-pointer'} group transition-colors hover:bg-white/[0.02]`}
      onClick={(e) => {
        if (!readonly) {
          e.stopPropagation();
          onChange(isTopActive ? 100 : 0);
        }
      }}
      title={`Eixo ${axisName}: clique para alternar entre ${topLabel} e ${bottomLabel}`}
    >
      <span className="text-[8.5px] sm:text-[9px] uppercase tracking-widest font-mono text-white/40 group-hover:text-white/70 transition-colors">
        {axisName}
      </span>
      <span className={`text-[9px] sm:text-[10.5px] uppercase tracking-wider transition-all duration-300 truncate max-w-full ${isTopActive ? 'text-rose-400 font-bold drop-shadow-[0_0_10px_rgba(244,63,94,0.8)] scale-105' : 'text-slate-500 group-hover:text-slate-400'}`}>
        {topLabel}
      </span>
      <div className={`w-px h-5 sm:h-7 transition-colors duration-300 ${isTopActive ? 'bg-gradient-to-b from-rose-400/80 to-transparent shadow-[0_0_10px_rgba(244,63,94,1)]' : 'bg-gradient-to-t from-cyan-400/80 to-transparent shadow-[0_0_10px_rgba(34,211,238,1)]'}`} />
      <span className={`text-[9px] sm:text-[10.5px] uppercase tracking-wider transition-all duration-300 truncate max-w-full ${!isTopActive ? 'text-cyan-400 font-bold drop-shadow-[0_0_10px_rgba(34,211,238,0.8)] scale-105' : 'text-slate-500 group-hover:text-slate-400'}`}>
        {bottomLabel}
      </span>
    </div>
  );
};

export const Alignment: React.FC<Props> = ({ data, update, readonly = false, expanded = true }) => {
  const alignmentAxes: {
    key: keyof AlignmentType;
    axisName: string;
    topLabel: string;
    bottomLabel: string;
    fallbackKey?: keyof AlignmentType;
  }[] = [
    { key: 'social', axisName: 'Social', topLabel: 'Individualismo', bottomLabel: 'Altruísmo', fallbackKey: 'altruism' },
    { key: 'rational', axisName: 'Racional', topLabel: 'Emoção', bottomLabel: 'Lógica', fallbackKey: 'logic' },
    { key: 'moral', axisName: 'Moral', topLabel: 'Resultados', bottomLabel: 'Princípios', fallbackKey: 'integrity' },
    { key: 'order', axisName: 'Ordem', topLabel: 'Autonomia', bottomLabel: 'Hierarquia' },
    { key: 'belief', axisName: 'Crença', topLabel: 'Ceticismo', bottomLabel: 'Fé' },
    { key: 'change', axisName: 'Mudança', topLabel: 'Transformação', bottomLabel: 'Preservação' },
  ];

  return (
    <div 
      onClick={(e) => { if (!readonly) e.stopPropagation(); }}
      className={`grid grid-cols-3 border border-white/10 overflow-hidden bg-white/[0.01] ${expanded ? 'rounded-2xl' : 'rounded-xl'}`}
    >
      {alignmentAxes.map((axis, index) => {
        const val = data[axis.key] !== undefined 
          ? (data[axis.key] as number) 
          : axis.fallbackKey && data[axis.fallbackKey] !== undefined 
            ? (data[axis.fallbackKey] as number) 
            : 0;

        const isLastInRow = (index % 3) === 2;
        const isInFirstRow = index < 3;

        return (
          <div
            key={axis.key}
            className={`flex flex-col min-w-0 ${!isLastInRow ? 'border-r border-white/10' : ''} ${isInFirstRow ? 'border-b border-white/10' : ''}`}
          >
            <TogglePair
              axisName={axis.axisName}
              topLabel={axis.topLabel}
              bottomLabel={axis.bottomLabel}
              value={val}
              onChange={(v) => {
                update(axis.key, v);
                if (axis.fallbackKey) {
                  update(axis.fallbackKey, v);
                }
              }}
              readonly={readonly}
              expanded={expanded}
            />
          </div>
        );
      })}
    </div>
  );
};
