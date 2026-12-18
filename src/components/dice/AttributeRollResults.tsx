import React from 'react';
import {Dices,RotateCcw,CheckCircle2,XCircle,SlidersHorizontal} from 'lucide-react';
import type {DiceRollRequest,RollModifier} from '../DiceRollerModal';
import type {AttributeDieRoll} from '../../utils/diceRollOperations';
import type {RollTheme} from './rollPresentationTypes';
type Props={request:Extract<DiceRollRequest,{type:'attribute'}>;attributeResult:number|null;attributeRolls:AttributeDieRoll[];selectedDie:string;rollModifier:RollModifier;numericModifier:number;isRolling:boolean;landedAnimationKey:number;themeColors:RollTheme;onConfigure:()=>void;onRoll:()=>void;freeTarget?:number|null};
export function AttributeRollResults({request,attributeResult,attributeRolls,selectedDie,rollModifier,numericModifier,isRolling,landedAnimationKey,themeColors,onConfigure,onRoll,freeTarget}:Props){

                const gmBonus = ('gmBonus' in request && request.gmBonus) || 0;
                const raw = freeTarget === null;
                const baseTarget = freeTarget ?? request.value;
                const effectiveTarget = baseTarget + gmBonus + numericModifier;
                const isSuccess = attributeResult !== null && attributeResult <= effectiveTarget;
                const sumTotal = attributeResult !== null ? (attributeResult + effectiveTarget) : 0;

                return (
                  <>
                    <div className="flex flex-col items-center justify-center py-4 px-4 bg-white/[0.015] border border-white/5 rounded-2xl relative overflow-hidden min-h-[190px]">
                      <div className="flex flex-wrap items-center justify-center gap-2 mb-2 font-mono">
                        <span className="text-[10px] tracking-widest uppercase text-white/55 font-semibold">
                          {selectedDie.toUpperCase()} ·{' '}
                          <span
                            className={
                              rollModifier === 'vantagem'
                                ? 'text-emerald-300 font-bold'
                                : rollModifier === 'desvantagem'
                                ? 'text-rose-300 font-bold'
                                : 'text-white/75'
                            }
                          >
                            {rollModifier === 'vantagem'
                              ? 'Vantagem'
                              : rollModifier === 'desvantagem'
                              ? 'Desvantagem'
                              : 'Normal'}
                          </span>
                        </span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                            numericModifier === 0
                              ? 'bg-white/5 border-white/10 text-white/50'
                              : numericModifier > 0
                              ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                              : 'bg-rose-500/15 border-rose-400/50 text-rose-300'
                          }`}
                        >
                          Mod {raw ? 0 : numericModifier > 0 ? `+${numericModifier}` : numericModifier}
                        </span>
                        {gmBonus !== 0 && (
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                            gmBonus > 0 ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300' : 'bg-rose-500/20 border-rose-400 text-rose-300'
                          }`}>
                            GM {gmBonus > 0 ? `+${gmBonus}` : gmBonus}
                          </span>
                        )}
                      </div>

                      {attributeResult === null && !isRolling ? (
                        <div className="flex items-center justify-center py-3 gap-3 text-center">
                          <div className={`w-10 h-10 rounded-xl border ${themeColors.border} ${themeColors.bgGlow} flex items-center justify-center shrink-0`}>
                            <Dices size={20} className={themeColors.text} />
                          </div>
                          <span className="text-xs text-white/60 font-medium">
                            Pronto para rolar {rollModifier !== 'normal' ? `2${selectedDie}` : `1${selectedDie}`}
                          </span>
                        </div>
                      ) : (
                        <>
                          {!isRolling && attributeRolls.length > 1 && (
                            <div className="flex items-center gap-2 mb-1.5 bg-black/30 px-2.5 py-1 rounded-xl border border-white/5">
                              <span className="text-[10px] uppercase font-bold text-white/40">Dados:</span>
                              {attributeRolls.map((d, i) => (
                                <span
                                  key={i}
                                  className={`px-2 py-0.5 rounded-lg border text-xs font-mono font-bold ${
                                    d.isDiscarded
                                      ? 'line-through opacity-40 bg-rose-950/40 border-rose-500/30 text-rose-300'
                                      : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                                  }`}
                                >
                                  {d.val}
                                </span>
                              ))}
                            </div>
                          )}

                          <div 
                            key={landedAnimationKey || 'attr-res'}
                            className={`relative flex items-center justify-center my-1 ${!isRolling && landedAnimationKey > 0 ? 'animate-shake-impact' : ''}`}
                          >
                            <div className={`text-5xl font-light font-mono tabular-nums tracking-tight transition-transform ${isRolling ? 'scale-110 opacity-70 blur-xs font-bold' : 'scale-100'} ${
                              raw ? themeColors.text : isSuccess
                                ? 'text-emerald-400 drop-shadow-[0_0_20px_rgba(52,211,153,0.6)] font-normal' 
                                : 'text-rose-400 drop-shadow-[0_0_20px_rgba(244,63,94,0.6)] font-normal'
                            }`}>
                              {attributeResult !== null ? attributeResult : '-'}
                            </div>
                          </div>

                          {!isRolling && attributeResult !== null && !raw && (
                            <div className="mt-1.5 flex flex-col items-center gap-1.5 animate-in zoom-in-95 duration-200 w-full max-w-sm">
                              <div className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-1.5 flex items-center justify-center gap-1.5 font-mono tabular-nums text-xs font-bold text-white flex-wrap">
                                <span className="text-white/80">{attributeResult}</span>
                                <span className="text-white/40">+</span>
                                <span className={themeColors.text}>{baseTarget} ({request.name})</span>
                                {gmBonus !== 0 && (
                                  <>
                                    <span className="text-white/40">+</span>
                                    <span className={gmBonus > 0 ? 'text-emerald-300' : 'text-rose-300'}>
                                      {gmBonus > 0 ? `+${gmBonus}` : gmBonus}
                                    </span>
                                  </>
                                )}
                                {numericModifier !== 0 && (
                                  <>
                                    <span className="text-white/40">+</span>
                                    <span className={numericModifier > 0 ? 'text-emerald-300' : 'text-rose-300'}>
                                      {numericModifier > 0 ? `+${numericModifier}` : numericModifier}
                                    </span>
                                  </>
                                )}
                                <span className="text-white/40">=</span>
                                <span className="text-sm px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-400 text-amber-300">
                                  {sumTotal}
                                </span>
                              </div>

                              {isSuccess ? (
                                <div className="flex items-center gap-1.5 text-emerald-400 font-bold uppercase tracking-wider text-[11px] bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
                                  <CheckCircle2 size={13} />
                                  Sucesso ({attributeResult} ≤ {effectiveTarget})
                                </div>
                              ) : (
                                <div className="flex items-center gap-1.5 text-rose-400 font-bold uppercase tracking-wider text-[11px] bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/30">
                                  <XCircle size={13} />
                                  Falha ({attributeResult} &gt; {effectiveTarget})
                                </div>
                              )}
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={isRolling}
                        onClick={onConfigure}
                        className="min-h-[44px] py-3 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/10 text-white/80 font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <SlidersHorizontal size={14} />
                        <span>Configuração</span>
                      </button>

                      <button
                        type="button"
                        disabled={isRolling}
                        onClick={onRoll}
                        className={`min-h-[44px] py-3 rounded-xl border font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer ${
                          isRolling 
                            ? 'opacity-50 cursor-not-allowed border-white/10 text-white/40' 
                            : `${themeColors.border} ${themeColors.bgGlow} ${themeColors.text} ${themeColors.glow} hover:brightness-125`
                        }`}
                      >
                        <RotateCcw size={14} className={isRolling ? 'animate-spin' : ''} />
                        <span>Girar Dados</span>
                      </button>
                    </div>
                  </>
                );
}

