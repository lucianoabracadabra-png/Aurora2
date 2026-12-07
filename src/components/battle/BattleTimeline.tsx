import React from 'react';
import {Clock} from 'lucide-react';
import {BentoBox} from '../BentoBox';
import type {CombatEntity} from '../../types';
type Props={state:{currentTick:number;entities:CombatEntity[]};selectedEntity:CombatEntity|null;setSelectedEntityId:(id:string)=>void;scrollToCurrentTick:()=>void;chartScrollContainerRef:React.RefObject<HTMLDivElement|null>;currentTickLineRef:React.RefObject<HTMLDivElement|null>;ticksDescending:number[];tickWindow:{start:number;end:number;total:number;hasEarlier:boolean;hasLater:boolean};onShiftWindow:(direction:number)=>void;getStepForTick:(entity:CombatEntity,tick:number)=>{opacity:number}|null};
export function BattleTimeline({state,selectedEntity,setSelectedEntityId,scrollToCurrentTick,chartScrollContainerRef,currentTickLineRef,ticksDescending,tickWindow,onShiftWindow,getStepForTick}:Props){
 return (
<div id="bt-timeline" className="scroll-mt-20 snap-start">
            <BentoBox
              title="Timeline de AP"
              titleClassName="text-amber-400"
              rightContent={
                <button
                  type="button"
                  onClick={scrollToCurrentTick}
                  className="min-h-[36px] px-2 text-xs font-mono font-semibold text-amber-400/85 hover:text-amber-300 transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
                >
                  <Clock size={12} />
                  <span>Focar #{state.currentTick.toString().padStart(2, '0')}</span>
                </button>
              }
            >
              {tickWindow.total>120&&<nav aria-label="Janela de AP" className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs"><button type="button" disabled={!tickWindow.hasEarlier} onClick={()=>onShiftWindow(-1)} className="min-h-[44px] px-2 border border-white/10 rounded-lg disabled:opacity-30">Ticks anteriores</button><span>{tickWindow.start}–{tickWindow.end} / {tickWindow.total-1}</span><button type="button" disabled={!tickWindow.hasLater} onClick={()=>onShiftWindow(1)} className="min-h-[44px] px-2 border border-white/10 rounded-lg disabled:opacity-30">Ticks seguintes</button></nav>}
              <div className="bg-[#03010b]/85 border border-white/10 rounded-xl overflow-hidden flex flex-col relative shadow-inner">
                {/* Synchronized Horizontal Scroll Container for Header + Tick Rows */}
                <div role="region" aria-label="Linha do tempo de combate" tabIndex={0} className="overflow-x-auto custom-scrollbar">
                  <div className="min-w-full w-max">
                    {/* Compact 90° Vertical Entities Header (narrow columns, bottom-to-top reading) */}
                    <div className="bg-black/80 border-b border-white/10 flex items-stretch sticky top-0 z-20 backdrop-blur-md h-24 sm:h-28">
                      <div className="text-[10px] font-mono font-bold text-white/45 w-10 shrink-0 flex items-end justify-center pb-2 border-r border-white/10">
                        AP
                      </div>
                      <div className="flex items-stretch gap-1 px-1.5 py-1.5">
                        {state.entities.map((entity) => {
                          const isSelected = selectedEntity?.id === entity.id;
                          return (
                            <button
                              key={entity.id}
                              type="button"
                              onClick={() => setSelectedEntityId(entity.id)}
                              aria-pressed={isSelected} title={`${entity.name} (#${entity.currentTick})`}
                              className={`w-8 sm:w-9 shrink-0 flex flex-col items-center justify-between py-1 px-0.5 rounded-lg border transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-white/18 border-white/45 text-white shadow-sm'
                                  : 'bg-white/[0.04] border-white/10 text-white/70 hover:text-white'
                              }`}
                            >
                              <span className="text-[9px] font-mono tabular-nums text-amber-300 font-bold leading-none shrink-0">
                                #{entity.currentTick}
                              </span>
                              <span className="flex-1 w-full flex items-center justify-center overflow-hidden py-0.5">
                                <span className="[writing-mode:vertical-rl] rotate-180 whitespace-nowrap truncate max-h-[54px] sm:max-h-[66px] text-[10px] font-bold tracking-wide leading-none">
                                  {entity.name}
                                </span>
                              </span>
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: entity.color }}
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Vertical Scrollable Tick Chart */}
                    <div
                      ref={chartScrollContainerRef}
                      className="max-h-[340px] overflow-y-auto overflow-x-hidden [scrollbar-gutter:stable] scrollbar-thin scrollbar-thumb-white/20 flex flex-col relative select-none"
                    >
                      {ticksDescending.map((tick) => {
                        const isCurrentTick = tick === state.currentTick;
                        const isPast = tick < state.currentTick;

                        return (
                          <div
                            key={tick}
                            ref={isCurrentTick ? currentTickLineRef : undefined}
                            className={`flex items-center h-7 min-h-[28px] max-h-[28px] border-b relative transition-colors ${
                              isCurrentTick
                                ? 'bg-amber-500/15 border-amber-400/60 shadow-[inset_0_0_12px_rgba(245,158,11,0.2)] z-10'
                                : isPast
                                ? 'border-white/[0.03] bg-white/[0.005]'
                                : 'border-white/[0.06] hover:bg-white/[0.02]'
                            }`}
                          >
                            <div
                              className={`w-10 h-full flex items-center justify-center font-mono tabular-nums text-[9px] font-bold border-r shrink-0 ${
                                isCurrentTick
                                  ? 'bg-amber-500 text-black font-black border-amber-400'
                                  : isPast
                                  ? 'text-white/30 border-white/5'
                                  : 'text-white/60 border-white/10'
                              }`}
                            >
                              #{tick.toString().padStart(2, '0')}
                            </div>

                            {isCurrentTick && (
                              <div className="absolute left-10 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-amber-400/80 via-amber-300/60 to-transparent pointer-events-none z-0" />
                            )}

                            <div className="flex items-center gap-1 h-full relative z-10 px-1.5">
                              {state.entities.map((entity) => {
                                const isCurrent = entity.currentTick === tick;
                                const trailInfo = !isCurrent ? getStepForTick(entity, tick) : null;
                                const isSelected = selectedEntity?.id === entity.id;

                                return (
                                  <div
                                    key={`${entity.id}-${tick}`}
                                    className="w-8 sm:w-9 shrink-0 flex items-center justify-center h-full relative cursor-pointer"
                                    onClick={() => setSelectedEntityId(entity.id)}
                                  >
                                    <div
                                      className={`absolute top-0 bottom-0 pointer-events-none transition-all ${
                                        trailInfo
                                          ? 'w-1'
                                          : isSelected
                                          ? 'w-[1px] bg-white/20'
                                          : 'w-[1px] bg-white/5'
                                      }`}
                                      style={
                                        trailInfo
                                          ? { backgroundColor: entity.color, opacity: trailInfo.opacity }
                                          : undefined
                                      }
                                    />

                                    {isCurrent && (
                                      <div className="relative z-20 flex items-center justify-center">
                                        <div
                                          className={`w-5 h-5 rounded-full border-2 border-white flex items-center justify-center text-white text-[9px] font-black shadow-md transition-transform ${
                                            isCurrentTick
                                              ? 'ring-2 ring-amber-400 ring-offset-1 ring-offset-[#03010b]'
                                              : ''
                                          }`}
                                          style={{
                                            backgroundColor: entity.color,
                                            boxShadow: `0 0 10px ${entity.color}`,
                                          }}
                                        >
                                          {entity.name.slice(0, 1).toUpperCase()}
                                        </div>
                                      </div>
                                    )}

                                    {trailInfo && (
                                      <div className="relative z-10 flex items-center justify-center">
                                        <div
                                          className="w-2.5 h-2.5 rounded-full border border-white/40 shadow-sm flex items-center justify-center"
                                          style={{
                                            backgroundColor: entity.color,
                                            opacity: trailInfo.opacity,
                                          }}
                                        />
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                      <div className="h-3 shrink-0 bg-transparent pointer-events-none" />
                    </div>
                  </div>
                </div>
              </div>
            </BentoBox>
          </div>
 );
}
