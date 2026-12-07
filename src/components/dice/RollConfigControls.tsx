import React from 'react';
import type {RollModifier} from '../DiceRollerModal';
export function RollConditionControl({rollModifier,setRollModifier,skill=false}:{rollModifier:RollModifier;setRollModifier:(v:RollModifier)=>void;skill?:boolean}){return (
                    <div className="grid grid-cols-3 gap-1.5 p-1 bg-black/40 border border-white/10 rounded-xl">
                      <button
                        type="button"
                        aria-pressed={rollModifier==='normal'} onClick={() => setRollModifier('normal')}
                        className={`min-h-[38px] py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          rollModifier === 'normal'
                            ? 'bg-white/15 text-white shadow-xs'
                            : 'text-white/50 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        Normal
                      </button>
                      <button
                        type="button"
                        aria-pressed={rollModifier==='vantagem'} onClick={() => setRollModifier('vantagem')}
                        className={`min-h-[38px] py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${
                          rollModifier === 'vantagem'
                            ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.3)]'
                            : 'text-white/50 hover:text-emerald-300 hover:bg-emerald-500/5'
                        }`}
                        title={skill?'Rola +1 dado e descarta o menor resultado':'Rola 2 dados e descarta o menor'}
                      >
                        Vantagem
                      </button>
                      <button
                        type="button"
                        aria-pressed={rollModifier==='desvantagem'} onClick={() => setRollModifier('desvantagem')}
                        className={`min-h-[38px] py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${
                          rollModifier === 'desvantagem'
                            ? 'bg-rose-500/20 border border-rose-500/40 text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.3)]'
                            : 'text-white/50 hover:text-rose-300 hover:bg-rose-500/5'
                        }`}
                        title={skill?'Rola +1 dado e descarta o maior resultado':'Rola 2 dados e descarta o maior'}
                      >
                        Desvantagem
                      </button>
                    </div>
);}
export function NumericRollModifier({numericModifier,setNumericModifier,skill=false}:{numericModifier:number;setNumericModifier:React.Dispatch<React.SetStateAction<number>>;skill?:boolean}){return (
                  <div className={skill?'flex flex-col gap-1.5':'flex flex-col gap-1'}>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">
                        {skill?'Modificador:':'Modificador'}
                      </span>
                      <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-lg border ${
                        numericModifier === 0
                          ? 'bg-white/5 border-white/10 text-white/50'
                          : numericModifier > 0
                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'+(skill?' shadow-[0_0_8px_rgba(52,211,153,0.2)]':'')
                            : 'bg-rose-500/15 border-rose-500/30 text-rose-300'+(skill?' shadow-[0_0_8px_rgba(244,63,94,0.2)]':'')
                      }`}>
                        {numericModifier > 0 ? `+${numericModifier}` : numericModifier}
                      </span>
                    </div>
                    <div className="grid grid-cols-7 gap-1 p-1 bg-black/40 border border-white/10 rounded-xl">
                      {[-5, -3, -1, 0, 1, 3, 5].map((mod) => (
                        <button
                          key={mod}
                          type="button"
                          onClick={() => setNumericModifier(prev => mod === 0 ? 0 : prev + mod)}
                          className={`min-h-[36px] py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center active:scale-95 border ${
                            mod === 0
                              ? 'bg-white/5 border-white/10 text-white/60 hover:text-white hover:bg-white/15 hover:border-white/20'
                              : mod > 0
                                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300 hover:bg-emerald-500/25 hover:border-emerald-500/50 hover:text-white'
                                : 'bg-rose-500/10 border-rose-500/25 text-rose-300 hover:bg-rose-500/25 hover:border-rose-500/50 hover:text-white'
                          }`}
                          title={mod === 0 ? 'Zerar modificador' : `Somar ${mod > 0 ? `+${mod}` : mod} ao modificador`}
                        >
                          {mod > 0 ? `+${mod}` : mod}
                        </button>
                      ))}
                    </div>
                  </div>
);}
