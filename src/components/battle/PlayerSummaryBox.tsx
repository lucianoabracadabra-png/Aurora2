import React, { useState } from 'react';
import {
  User,
  UserPlus,
  Undo2,
  Shield,
  ShieldAlert,
  Heart,
  FileText,
  Dices,
} from 'lucide-react';
import { BentoBox } from '../BentoBox';
import { NumericInput } from '../ui/NumericInput';
import { CombatEntity, InitiativePrompt } from '../../types';
import {
  CombatVelocityProfile,
  TACTICAL_CONDITION_PRESETS,
  getDefenseCostWithPenalty,
  summarizeBodyHealth,
} from '../../utils/combatTrackerHelpers';

interface PlayerSummaryBoxProps {
  characterName: string;
  isGmView: boolean;
  combatProfile: CombatVelocityProfile;
  playerEntity: CombatEntity | null;
  controlledEntity: CombatEntity | null;
  activeInitiativePrompt: InitiativePrompt | null;
  hasCompletedInitiativePrompt: boolean;
  onOpenInitiativePrompt: () => void;
  onOpenMiniSheet: () => void;
  onJoinBattle: () => void;
  onOpenHealthModal: (entityId: string) => void;
  onAdvanceAction: (
    entityId: string,
    delay: number,
    options?: { isDefense?: boolean; resetDefenseChain?: boolean }
  ) => void;
  onUndoStep: (entityId: string) => void;
  onUpdateEntity: (entityId: string, patch: Partial<CombatEntity>) => void;
  onToggleCondition: (entityId: string, conditionLabel: string) => void;
}

export const PlayerSummaryBox: React.FC<PlayerSummaryBoxProps> = ({
  characterName,
  isGmView,
  combatProfile,
  playerEntity,
  controlledEntity,
  activeInitiativePrompt,
  hasCompletedInitiativePrompt,
  onOpenInitiativePrompt,
  onOpenMiniSheet,
  onJoinBattle,
  onOpenHealthModal,
  onAdvanceAction,
  onUndoStep,
  onUpdateEntity,
  onToggleCondition,
}) => {
  const [customDelay, setCustomDelay] = useState<number>(3);
  const [showCustomDelay, setShowCustomDelay] = useState<boolean>(false);

  const consecDef = controlledEntity?.consecutiveDefenses ?? 0;
  const dodgeCostAp = getDefenseCostWithPenalty(2, consecDef);
  const blockCostAp = getDefenseCostWithPenalty(2, consecDef);
  const wounds = summarizeBodyHealth(controlledEntity?.health);

  const displayInitiative = playerEntity?.initiative ?? combatProfile.baseInitiative;

  return (
    <div id="bt-summary" className="scroll-mt-20 snap-start">
      <BentoBox
        title="Turno & Reações"
        titleClassName="text-violet-300"
        icon={<User size={14} className="text-violet-400" />}
        rightContent={
          <div className="flex items-center gap-2">
            <span className="font-mono tabular-nums text-[11px] text-white/50 hidden sm:inline whitespace-nowrap">
              Vel {combatProfile.velocidade} · Ini {displayInitiative}
            </span>
            <button
              type="button"
              onClick={onOpenMiniSheet}
              className="min-h-[36px] px-3 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 border border-violet-400/40 text-violet-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileText size={13} className="text-violet-300" />
              <span>Resumo da Ficha</span>
            </button>
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          {/* Pending GM Initiative Call Banner (re-openable if dismissed) */}
          {activeInitiativePrompt && !hasCompletedInitiativePrompt && !isGmView && (
            <button
              type="button"
              onClick={onOpenInitiativePrompt}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/45 text-cyan-200 flex items-center justify-between gap-3 cursor-pointer transition-colors text-left"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Dices size={16} className="text-cyan-300 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-cyan-200 truncate">
                    Chamada de Iniciativa do Mestre
                  </div>
                  <div className="text-[11px] text-cyan-100/70 truncate">
                    Toque para rolar uma vez na cena
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider shrink-0 whitespace-nowrap">
                Rolar
              </span>
            </button>
          )}

          {/* Join prompt when active player is not on timeline yet */}
          {!playerEntity && !isGmView && (
            <div className="p-3.5 rounded-2xl bg-violet-500/10 border border-violet-400/30 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-violet-200 truncate">
                  {characterName} fora da timeline
                </p>
                <p className="text-[11px] text-white/55">
                  Entre na cena para gastar AP e acompanhar ferimentos.
                </p>
              </div>
              <button
                type="button"
                onClick={onJoinBattle}
                className="min-h-[44px] px-4 rounded-xl bg-violet-500 hover:bg-violet-400 text-black font-bold text-xs flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors whitespace-nowrap"
              >
                <UserPlus size={14} />
                <span>Entrar</span>
              </button>
            </div>
          )}

          {/* Active Combatant Tactical Controls */}
          {controlledEntity ? (
            <div className="flex flex-col gap-3.5">
              {/* Entity Identity + Health Header */}
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: controlledEntity.color }}
                  />
                  <span className="font-bold text-sm text-white truncate">
                    {controlledEntity.name}
                  </span>
                  <span className="font-mono tabular-nums text-xs text-amber-300 font-bold shrink-0">
                    #{controlledEntity.currentTick.toString().padStart(2, '0')}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenHealthModal(controlledEntity.id)}
                  className="min-h-[40px] px-3 rounded-xl bg-rose-500/12 hover:bg-rose-500/20 border border-rose-500/30 text-rose-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0"
                  title="Abrir painel corporal de HP"
                >
                  <Heart size={13} className="text-rose-400" />
                  <span className="font-mono tabular-nums">
                    {wounds.totalDamage > 0 ? `${wounds.totalDamage} dano` : 'Ileso'}
                  </span>
                </button>
              </div>

              {/* Defensive Reactions */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-rose-300/90">
                    Reações Defensivas · +1 AP por defesa seguida
                  </span>
                  {consecDef > 0 && (
                    <button
                      type="button"
                      onClick={() => onUpdateEntity(controlledEntity.id, { consecutiveDefenses: 0 })}
                      className="text-[11px] font-mono text-rose-300 hover:text-rose-200 underline cursor-pointer whitespace-nowrap"
                    >
                      Zerar (+{consecDef})
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onAdvanceAction(controlledEntity.id, dodgeCostAp, { isDefense: true })
                    }
                    className="min-h-[44px] px-3 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-200 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <ShieldAlert size={14} />
                    <span>Esquiva +{dodgeCostAp} AP</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onAdvanceAction(controlledEntity.id, blockCostAp, { isDefense: true })
                    }
                    className="min-h-[44px] px-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-200 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <Shield size={14} />
                    <span>Bloqueio +{blockCostAp} AP</span>
                  </button>
                </div>
              </div>

              {/* Manual AP Stepper */}
              <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-white/55">
                    Gasto Manual de AP (Movimento / Ação)
                  </span>
                  {((controlledEntity.steps && controlledEntity.steps.length > 0) ||
                    (controlledEntity.history && controlledEntity.history.length > 0)) && (
                    <button
                      type="button"
                      onClick={() => onUndoStep(controlledEntity.id)}
                      className="min-h-[34px] px-2.5 rounded-lg bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-400/40 text-white/75 hover:text-rose-200 text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap shrink-0"
                      title="Desfazer último gasto de AP"
                    >
                      <Undo2 size={12} />
                      <span>Desfazer</span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 5].map((ap) => (
                    <button
                      key={ap}
                      type="button"
                      onClick={() =>
                        onAdvanceAction(controlledEntity.id, ap, { resetDefenseChain: true })
                      }
                      className="min-h-[44px] rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-white font-mono tabular-nums font-bold text-xs cursor-pointer transition-colors"
                    >
                      +{ap}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setShowCustomDelay((v) => !v)}
                    className={`min-h-[44px] rounded-xl border font-bold text-xs cursor-pointer transition-colors ${
                      showCustomDelay
                        ? 'bg-violet-500/25 border-violet-400/50 text-violet-200'
                        : 'bg-violet-500/12 hover:bg-violet-500/20 border-violet-400/35 text-violet-200'
                    }`}
                  >
                    +X
                  </button>
                </div>

                {showCustomDelay && (
                  <div className="p-2.5 bg-black/55 border border-amber-400/30 rounded-xl flex items-center justify-between gap-2 text-xs">
                    <span className="text-white/80">Avançar AP:</span>
                    <div className="flex items-center gap-2">
                      <NumericInput
                        min={1}
                        max={50}
                        fallbackValue={1}
                        value={customDelay}
                        onChange={(val) => setCustomDelay(Math.max(1, Math.min(50, val)))}
                        className="w-14 min-h-[40px] px-2 bg-white/10 border border-white/20 rounded-lg text-center font-mono font-bold text-white focus:outline-none focus:border-amber-400 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          onAdvanceAction(controlledEntity.id, customDelay, {
                            resetDefenseChain: true,
                          });
                          setShowCustomDelay(false);
                        }}
                        className="min-h-[40px] px-3.5 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-lg text-xs cursor-pointer whitespace-nowrap"
                      >
                        Aplicar
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Tactical Conditions & Short Note */}
              <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
                <span className="text-[11px] font-semibold text-white/55">
                  Condições & Nota Tática
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {TACTICAL_CONDITION_PRESETS.map((cond) => {
                    const isActive = (controlledEntity.conditions || []).includes(cond.label);
                    return (
                      <button
                        key={cond.id}
                        type="button"
                        onClick={() => onToggleCondition(controlledEntity.id, cond.label)}
                        className={`min-h-[36px] px-3 py-1 rounded-xl border text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                          isActive
                            ? cond.tone
                            : 'bg-white/[0.02] border-white/10 text-white/55 hover:text-white'
                        }`}
                      >
                        {cond.label}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={controlledEntity.notes || ''}
                  onChange={(e) => onUpdateEntity(controlledEntity.id, { notes: e.target.value })}
                  placeholder="Nota tática curta (ex: concentrando, cobertura parcial...)"
                  className="min-h-[44px] bg-black/45 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder:text-white/30 focus:outline-none focus:border-violet-400/50"
                />
              </div>
            </div>
          ) : (
            <p className="text-xs text-white/55 italic">
              Selecione ou entre como combatente para usar os controles táticos.
            </p>
          )}
        </div>
      </BentoBox>
    </div>
  );
};
