import React from 'react';
import {BentoBox} from '../BentoBox';
import {FeedbackState} from '../ui/FeedbackState';
import type {CombatEntity} from '../../types';
type Props={sortedTurnQueue:CombatEntity[];currentTick:number;selectedEntity:CombatEntity|null;setSelectedEntityId:(id:string)=>void;isEntityOwnedByLoggedUser:(entity:CombatEntity)=>boolean;isGmView:boolean};
export function BattleTurnQueue({sortedTurnQueue,currentTick,selectedEntity,setSelectedEntityId,isEntityOwnedByLoggedUser,isGmView}:Props){
 return (
<div id="bt-queue" className="scroll-mt-20 snap-start">
            <BentoBox
              title="Ordem na Linha do Tempo"
              titleClassName="text-cyan-300"
              rightContent={
                <span className="text-[10px] font-mono text-white/45">
                  Tick Ascendente · Desempate Iniciativa
                </span>
              }
            >
              <div className="flex flex-col gap-1.5">
                {sortedTurnQueue.length===0&&<FeedbackState kind="empty" title="Nenhum combatente na fila" detail="Os participantes aparecerão aqui ao entrar no combate."/>}
                {sortedTurnQueue.map((entity, idx) => {
                  const deltaAp = Math.max(0, entity.currentTick - currentTick);
                  const isNow = entity.currentTick <= currentTick;
                  const isSelected = selectedEntity?.id === entity.id;
                  const isOwned = isEntityOwnedByLoggedUser(entity);

                  return (
                    <button
                      key={entity.id}
                      type="button"
                      onClick={() => setSelectedEntityId(entity.id)} aria-pressed={isSelected}
                      className={`w-full min-h-[44px] px-3 py-2 rounded-xl border flex items-center justify-between gap-2 text-left transition-all cursor-pointer ${
                        isNow
                          ? 'bg-amber-500/12 border-amber-400/50 text-white'
                          : isSelected
                          ? 'bg-white/[0.06] border-white/30 text-white'
                          : 'bg-white/[0.02] border-white/10 text-white/75 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono tabular-nums text-[10px] font-bold text-white/45 w-5 shrink-0">
                          {idx + 1}º
                        </span>
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: entity.color }}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-[11px] truncate">{entity.name}</span>
                            {isOwned && !isGmView && (
                              <span className="text-[9px] text-violet-300 font-semibold uppercase">
                                · Você
                              </span>
                            )}
                            {typeof entity.initiative === 'number' && (
                              <span className="text-[9px] font-mono tabular-nums text-cyan-300/80">
                                · Ini {entity.initiative}
                              </span>
                            )}
                            {(entity.consecutiveDefenses ?? 0) > 0 && (
                              <span className="text-[9px] font-mono tabular-nums text-rose-300/85">
                                · +{entity.consecutiveDefenses} Def
                              </span>
                            )}
                          </div>
                          {((entity.conditions && entity.conditions.length > 0) || entity.notes) && (
                            <div className="text-[10px] text-white/50 truncate mt-0.5">
                              {[...(entity.conditions || []), entity.notes].filter(Boolean).join(' · ')}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
                        <span className="text-[10px] text-white/45">
                          #{entity.currentTick.toString().padStart(2, '0')}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                            isNow
                              ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                              : 'bg-black/40 border-white/10 text-white/65'
                          }`}
                        >
                          {isNow ? 'AGORA' : `+${deltaAp} AP`}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </BentoBox>
          </div>
 );
}
