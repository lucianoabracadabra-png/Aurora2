import React from 'react';
import { SpiritusData, GmModifier } from '../types';
import { Card } from './ui/Card';
import { Sparkles, Wand2, ArrowUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import type { LevelUpCandidate } from '../utils/expCalculations';

type Props = {
  data: SpiritusData;
  updateFluxo: (value: number) => void;
  updatePatrono: (value: number) => void;
  updateRachadura: (index: number, value: boolean) => void;
  readonly: boolean;
  onRollFluxo?: () => void;
  onRollPatrono?: () => void;
  gmModifierFluxo?: GmModifier;
  gmModifierPatrono?: GmModifier;
  onConfigureGmModifier?: (name: string) => void;
  onViewModifierDetails?: (name: string, mod: GmModifier) => void;
  isGmView?: boolean;
  levelUpMode?: boolean;
  fluxoCandidate?: LevelUpCandidate;
  patronoCandidate?: LevelUpCandidate;
  onLevelUp?: (candidate: LevelUpCandidate) => void;
  allowDirectStatEdit?: boolean;
};

export const Spiritus: React.FC<Props> = ({
  data,
  updateFluxo,
  updatePatrono,
  updateRachadura,
  readonly,
  onRollFluxo,
  onRollPatrono,
  gmModifierFluxo,
  gmModifierPatrono,
  onConfigureGmModifier,
  onViewModifierDetails,
  isGmView = false,
  levelUpMode = false,
  fluxoCandidate,
  patronoCandidate,
  onLevelUp,
  allowDirectStatEdit = false,
}) => {
  const fluxoVal = Math.max(0, data?.fluxo ?? 2);
  const patronoVal = Math.max(0, data?.patrono ?? 3);
  const rachaduraBoxes = data?.rachadura ?? Array(10).fill(false);

  const isFluxoLevelUpReady = Boolean(levelUpMode && fluxoCandidate?.canAfford);
  const isPatronoLevelUpReady = Boolean(levelUpMode && patronoCandidate?.canAfford);
  const canDirectEdit = Boolean(!readonly && allowDirectStatEdit);

  const renderModifierControls = (
    name: 'Fluxo' | 'Patrono',
    modifier?: GmModifier,
    levelCandidate?: LevelUpCandidate,
    isLevelUpReady?: boolean
  ) => {
    const bonus = modifier?.bonus ?? 0;
    const condition = modifier?.condition ?? 'normal';
    const hasMod = bonus !== 0 || condition !== 'normal';

    const handleClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (isGmView && onConfigureGmModifier) {
        onConfigureGmModifier(name);
      } else if (onViewModifierDetails && modifier) {
        onViewModifierDetails(name, modifier);
      }
    };

    return (
      <>
        {/* Display de Level Up na parte superior da caixa */}
        {isLevelUpReady && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (levelCandidate && onLevelUp) onLevelUp(levelCandidate);
            }}
            className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center w-5 h-5 rounded-md bg-[#0b0816] border border-amber-400 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.65)] hover:scale-110 transition-transform shrink-0 cursor-pointer"
            title={`Evoluir ${name} (${levelCandidate?.cost ?? 0} EXP)`}
            aria-label={`Evoluir ${name}`}
          >
            <ArrowUp size={12} className="stroke-[2.75] text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.9)]" />
          </button>
        )}

        {/* Botão de Varinha exclusivo para GM */}
        {isGmView && onConfigureGmModifier && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onConfigureGmModifier(name);
            }}
            className={`absolute top-2 right-2 p-1 rounded-md transition-all cursor-pointer z-20 ${
              hasMod
                ? 'opacity-100 bg-amber-500/25 text-amber-300 border border-amber-500/40 shadow-[0_0_6px_rgba(245,158,11,0.3)]'
                : 'opacity-0 group-hover:opacity-90 hover:!opacity-100 bg-white/10 text-white/50 hover:text-amber-300 hover:bg-white/20'
            }`}
            title={`Configurar Modificador de ${name} (GM)`}
          >
            <Wand2 size={11} />
          </button>
        )}

        {/* Tags de Condição e Bônus na Borda Inferior */}
        {(condition !== 'normal' || bonus !== 0) && (
          <div
            onClick={handleClick}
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
      </>
    );
  };

  const fluxoBorderGlow = isFluxoLevelUpReady
    ? 'border-amber-400/65 bg-amber-950/20 animate-levelup-glow'
    : gmModifierFluxo?.condition === 'vantagem'
    ? 'ring-1 ring-emerald-400/80 border-emerald-400/60 bg-emerald-950/20 shadow-[0_0_10px_rgba(52,211,153,0.25)]'
    : gmModifierFluxo?.condition === 'desvantagem'
      ? 'ring-1 ring-rose-400/80 border-rose-400/60 bg-rose-950/20 shadow-[0_0_10px_rgba(244,63,94,0.25)]'
      : 'border-amber-500/30 hover:border-amber-400/50';

  const patronoBorderGlow = isPatronoLevelUpReady
    ? 'border-amber-400/65 bg-amber-950/20 animate-levelup-glow'
    : gmModifierPatrono?.condition === 'vantagem'
    ? 'ring-1 ring-emerald-400/80 border-emerald-400/60 bg-emerald-950/20 shadow-[0_0_10px_rgba(52,211,153,0.25)]'
    : gmModifierPatrono?.condition === 'desvantagem'
      ? 'ring-1 ring-rose-400/80 border-rose-400/60 bg-rose-950/20 shadow-[0_0_10px_rgba(244,63,94,0.25)]'
      : 'border-amber-500/30 hover:border-amber-400/50';

  return (
    <Card title="Spiritus" titleClassName="text-amber-400" icon={<Sparkles size={16} />}>
      <div className="flex flex-col gap-5">
        {/* Atributos: Fluxo e Patrono */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {/* Fluxo */}
          <div
            onClick={() => {
              if (isFluxoLevelUpReady && fluxoCandidate && onLevelUp) {
                onLevelUp(fluxoCandidate);
                return;
              }
              if (!canDirectEdit && onRollFluxo) onRollFluxo();
            }}
            title={
              isFluxoLevelUpReady
                ? `Clique para evoluir Fluxo (+1 nível por ${fluxoCandidate?.cost ?? 0} EXP)`
                : !canDirectEdit
                ? onRollFluxo
                  ? 'Clique para rolar teste de Fluxo'
                  : 'Fluxo'
                : 'Fluxo'
            }
            className={`relative group flex flex-col items-center justify-center p-4 rounded-2xl border bg-black/40 transition-all select-none shadow-inner ${fluxoBorderGlow} ${
              isFluxoLevelUpReady
                ? 'cursor-pointer hover:bg-amber-950/35 hover:border-amber-300 active:scale-[0.98]'
                : !canDirectEdit && onRollFluxo
                ? 'cursor-pointer hover:bg-white/[0.04] active:scale-[0.98]'
                : ''
            }`}
          >
            {renderModifierControls('Fluxo', gmModifierFluxo, fluxoCandidate, isFluxoLevelUpReady)}

            <div className="absolute -top-6 -right-6 w-20 h-20 rounded-full bg-amber-500/10 blur-xl pointer-events-none" />
            <div className="flex items-center gap-1.5 mb-2 text-amber-400">
              <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-amber-300/90">
                Fluxo
              </span>
            </div>

            <div className="flex items-center justify-center gap-2">
              {canDirectEdit && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    updateFluxo(Math.max(0, fluxoVal - 1));
                  }}
                  className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 flex items-center justify-center text-xs transition-colors cursor-pointer shrink-0 active:scale-95"
                  title="Diminuir Fluxo"
                >
                  -
                </button>
              )}

              <span className="text-3xl sm:text-4xl font-light font-mono tabular-nums text-amber-300 drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]">
                {fluxoVal}
              </span>

              {canDirectEdit && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    updateFluxo(fluxoVal + 1);
                  }}
                  className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 flex items-center justify-center text-xs transition-colors cursor-pointer shrink-0 active:scale-95"
                  title="Aumentar Fluxo"
                >
                  +
                </button>
              )}
            </div>
          </div>

          {/* Patrono */}
          <div
            onClick={() => {
              if (isPatronoLevelUpReady && patronoCandidate && onLevelUp) {
                onLevelUp(patronoCandidate);
                return;
              }
              if (!canDirectEdit && onRollPatrono) onRollPatrono();
            }}
            title={
              isPatronoLevelUpReady
                ? `Clique para evoluir Patrono (+1 nível por ${patronoCandidate?.cost ?? 0} EXP)`
                : !canDirectEdit
                ? onRollPatrono
                  ? 'Clique para rolar teste de Patrono'
                  : 'Patrono'
                : 'Patrono'
            }
            className={`relative group flex flex-col items-center justify-center p-4 rounded-2xl border bg-black/40 transition-all select-none shadow-inner ${patronoBorderGlow} ${
              isPatronoLevelUpReady
                ? 'cursor-pointer hover:bg-amber-950/35 hover:border-amber-300 active:scale-[0.98]'
                : !canDirectEdit && onRollPatrono
                ? 'cursor-pointer hover:bg-white/[0.04] active:scale-[0.98]'
                : ''
            }`}
          >
            {renderModifierControls('Patrono', gmModifierPatrono, patronoCandidate, isPatronoLevelUpReady)}

            <div className="absolute -top-6 -right-6 w-20 h-20 rounded-full bg-amber-500/10 blur-xl pointer-events-none" />
            <div className="flex items-center gap-1.5 mb-2 text-amber-400">
              <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-amber-300/90">
                Patrono
              </span>
            </div>

            <div className="flex items-center justify-center gap-2">
              {canDirectEdit && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    updatePatrono(Math.max(0, patronoVal - 1));
                  }}
                  className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 flex items-center justify-center text-xs transition-colors cursor-pointer shrink-0 active:scale-95"
                  title="Diminuir Patrono"
                >
                  -
                </button>
              )}

              <span className="text-3xl sm:text-4xl font-light font-mono tabular-nums text-amber-300 drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]">
                {patronoVal}
              </span>

              {canDirectEdit && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    updatePatrono(patronoVal + 1);
                  }}
                  className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 flex items-center justify-center text-xs transition-colors cursor-pointer shrink-0 active:scale-95"
                  title="Aumentar Patrono"
                >
                  +
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Rachadura (Caixas de toggle como o HP do fluxo) */}
        <div className="flex flex-col gap-2.5 bg-black/40 border border-amber-500/20 rounded-2xl p-3.5 shadow-inner">
          <div className="flex items-center justify-between px-0.5">
            <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-amber-400/80">
              Rachadura
            </span>
            <span className="text-[9px] font-mono text-white/40">
              {rachaduraBoxes.filter(Boolean).length} / {rachaduraBoxes.length} ativas
            </span>
          </div>

          <div className="grid grid-cols-10 gap-1.5 w-full">
            {rachaduraBoxes.map((isActive, idx) => (
              <button
                key={idx}
                type="button"
                disabled={false}
                onClick={() => updateRachadura(idx, !isActive)}
                className={`w-full aspect-square rounded-lg border transition-all duration-150 select-none cursor-pointer ${
                  isActive
                    ? 'bg-amber-400 border-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.7)]'
                    : 'bg-white/[0.03] border-white/15 hover:border-amber-400/40 hover:bg-white/[0.08]'
                } active:scale-90`}
                title={`Rachadura ${idx + 1} (Clique para alternar)`}
              />
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
};
