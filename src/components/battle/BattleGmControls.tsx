import React from 'react';
import {Crown,Plus,FastForward,RotateCcw,Shield,User,Skull,BellRing,Dices} from 'lucide-react';
import {BentoBox} from '../BentoBox';
import type {CombatEntityType,InitiativePrompt} from '../../types';
type Props={advanceCurrentTick:(amount:number)=>void;jumpToNextAction:()=>void;stretchTimespan:(amount:number)=>void;resetBattle:()=>void;addQuickPreset:(type:CombatEntityType,name:string,hp:number)=>void;setIsAddingEntity:(v:boolean)=>void;initiativePrompt:InitiativePrompt|null|undefined;completedPlayersCount:number;playerEntitiesTotal:number;initPromptNote:string;setInitPromptNote:(v:string)=>void;handleGmRequestInitiative:()=>void;handleGmRollNpcInitiatives:()=>void;handleGmCloseInitiativePrompt:()=>void};
export function BattleGmControls({advanceCurrentTick,jumpToNextAction,stretchTimespan,resetBattle,addQuickPreset,setIsAddingEntity,initiativePrompt,completedPlayersCount,playerEntitiesTotal,initPromptNote,setInitPromptNote,handleGmRequestInitiative,handleGmRollNpcInitiatives,handleGmCloseInitiativePrompt}:Props){
 return (<div id="bt-gm" className="scroll-mt-20 snap-start">
              <BentoBox
                title="Controle do Mestre"
                titleClassName="text-amber-400"
                icon={<Crown size={13} className="text-amber-400" />}
              >
                <div className="flex flex-col gap-4 text-xs">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[9px] uppercase font-bold text-white/40 tracking-wider">
                      Avanço Temporal Global:
                    </span>
                    <div className="flex items-center gap-1 flex-wrap">
                      <button
                        type="button"
                        onClick={() => advanceCurrentTick(1)}
                        className="min-h-[44px] px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 text-[11px] font-bold flex items-center gap-1 transition-all active:scale-95 shadow-sm cursor-pointer"
                      >
                        <Plus size={12} />
                        <span>+1 Tick</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => advanceCurrentTick(3)}
                        className="min-h-[44px] px-2 py-1 rounded-lg bg-white/5 hover:bg-white/15 text-white text-[11px] font-semibold cursor-pointer border border-white/10"
                      >
                        +3 Ticks
                      </button>
                      <button
                        type="button"
                        onClick={jumpToNextAction}
                        className="min-h-[44px] px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/30 text-cyan-200 text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer"
                      >
                        <FastForward size={12} />
                        <span>Próxima Ação</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => stretchTimespan(5)}
                        className="min-h-[44px] px-2 py-1 rounded-lg bg-white/5 hover:bg-white/15 text-white/70 text-[11px] border border-white/10 cursor-pointer"
                      >
                        +5 Slots
                      </button>
                      <button
                        type="button"
                        onClick={resetBattle}
                        className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 cursor-pointer ml-auto transition-colors"
                        title="Reiniciar Combate"
                      >
                        <RotateCcw size={13} />
                      </button>
                    </div>
                  </div>

                  {/* Quick Spawner */}
                  <div className="flex flex-col gap-1.5 pt-1 border-t border-white/10">
                    <span className="text-[9px] uppercase font-bold text-white/40 tracking-wider">
                      Invocação Rápida (Aliado, Neutro, Inimigo):
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => addQuickPreset('aliado', 'Aliado', 12)}
                        className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-300 text-[10px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      >
                        <Shield size={11} />
                        <span>Aliado</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => addQuickPreset('neutro', 'Neutro', 10)}
                        className="p-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 text-blue-300 text-[10px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      >
                        <User size={11} />
                        <span>Neutro</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => addQuickPreset('inimigo', 'Inimigo', 10)}
                        className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-300 text-[10px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      >
                        <Skull size={11} />
                        <span>Inimigo</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsAddingEntity(true)}
                      className="w-full min-h-[44px] py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-white/80 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors mt-0.5"
                    >
                      <Plus size={13} />
                      <span>Personalizado...</span>
                    </button>
                  </div>

                  {/* GM Initiative Request Tool (1-Time Popup Call) */}
                  <div className="flex flex-col gap-2 pt-3 border-t border-white/10">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-cyan-300 flex items-center gap-1.5">
                        <BellRing size={13} />
                        <span>Chamada de Iniciativa (Única Vez)</span>
                      </span>
                      {initiativePrompt && (
                        <span className="font-mono tabular-nums text-[11px] text-emerald-300">
                          {completedPlayersCount}/{Math.max(1, playerEntitiesTotal)} rolaram
                        </span>
                      )}
                    </div>

                    <input
                      type="text"
                      aria-label="Contexto da iniciativa" value={initPromptNote}
                      onChange={(e) => setInitPromptNote(e.target.value)}
                      placeholder="Contexto opcional (ex: Emboscada na praça)"
                      className="min-h-[40px] px-3 bg-black/45 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-cyan-400/50"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={handleGmRequestInitiative}
                        className="min-h-[44px] px-3 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-cyan-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                      >
                        <Dices size={14} />
                        <span>Solicitar Iniciativa</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleGmRollNpcInitiatives}
                        className="min-h-[44px] px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-200 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                      >
                        <Dices size={14} />
                        <span>Rolar NPCs</span>
                      </button>
                    </div>

                    {initiativePrompt && (
                      <button
                        type="button"
                        onClick={handleGmCloseInitiativePrompt}
                        className="min-h-[38px] px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 hover:text-white text-[11px] font-medium cursor-pointer transition-colors"
                      >
                        Encerrar Chamada Atual
                      </button>
                    )}
                  </div>
                </div>
              </BentoBox>
            </div>);
}
