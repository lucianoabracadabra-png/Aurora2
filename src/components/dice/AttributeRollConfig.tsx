import React from 'react';
import {Dices,Plus} from 'lucide-react';
import type {DiceRollRequest,RollModifier} from '../DiceRollerModal';
import type {RollTheme,FocusStyle} from './rollPresentationTypes';
type DieType='d4'|'d6'|'d8'|'d10'|'d12'|'d20';
type Props={rollModifier:RollModifier;
setRollModifier:(v:RollModifier)=>void;
numericModifier:number;
setNumericModifier:React.Dispatch<React.SetStateAction<number>>;
isRolling:boolean;
themeColors:RollTheme;
onRoll:()=>void;
request:Extract<DiceRollRequest,{type:'attribute'}>;
selectedDie:DieType;
setSelectedDie:(v:DieType)=>void;};
export function AttributeRollConfig({rollModifier,setRollModifier,numericModifier,setNumericModifier,isRolling,themeColors,onRoll,request,selectedDie,setSelectedDie}:Props){return (
                <>
                  {/* Condição: Normal | Vantagem | Desvantagem */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">
                      Condição do Teste
                    </span>
                    <div className="grid grid-cols-3 gap-1.5 p-1 bg-black/40 border border-white/10 rounded-xl">
                      <button
                        type="button"
                        onClick={() => setRollModifier('normal')}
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
                        onClick={() => setRollModifier('vantagem')}
                        className={`min-h-[38px] py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${
                          rollModifier === 'vantagem'
                            ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.3)]'
                            : 'text-white/50 hover:text-emerald-300 hover:bg-emerald-500/5'
                        }`}
                        title="Rola 2 dados e descarta o menor"
                      >
                        Vantagem
                      </button>
                      <button
                        type="button"
                        onClick={() => setRollModifier('desvantagem')}
                        className={`min-h-[38px] py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${
                          rollModifier === 'desvantagem'
                            ? 'bg-rose-500/20 border border-rose-500/40 text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.3)]'
                            : 'text-white/50 hover:text-rose-300 hover:bg-rose-500/5'
                        }`}
                        title="Rola 2 dados e descarta o maior"
                      >
                        Desvantagem
                      </button>
                    </div>
                  </div>

                  {/* Modificador Numérico */}
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">
                        Modificador
                      </span>
                      <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-lg border ${
                        numericModifier === 0
                          ? 'bg-white/5 border-white/10 text-white/50'
                          : numericModifier > 0
                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                            : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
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

                  {/* Dificuldade: todos os 6 dados na mesma linha */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">
                      Dificuldade
                    </span>
                    <div className="grid grid-cols-6 gap-1.5">
                      {(['d4', 'd6', 'd8', 'd10', 'd12', 'd20'] as DieType[]).map((die) => (
                        <button
                          key={die}
                          type="button"
                          disabled={isRolling}
                          onClick={() => setSelectedDie(die)}
                          className={`min-h-[40px] flex items-center justify-center py-2 px-1 rounded-xl border transition-all cursor-pointer ${
                            selectedDie === die
                              ? `${themeColors.bgGlow} ${themeColors.border} ${themeColors.text} ${themeColors.glow}`
                              : 'bg-white/[0.02] border-white/5 text-white/60 hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          <span className="font-bold text-xs sm:text-sm uppercase font-mono">{die}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Resumo de Configuração */}
                  {(() => {
                    const gmBonus = ('gmBonus' in request && request.gmBonus) || 0;
                    return (
                      <div className="flex flex-col items-center justify-center py-3 px-4 bg-white/[0.015] border border-white/5 rounded-2xl gap-1.5">
                        <div className="flex flex-wrap items-center justify-center gap-2 font-mono">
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
                            Mod {numericModifier > 0 ? `+${numericModifier}` : numericModifier}
                          </span>
                          {gmBonus !== 0 && (
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                              gmBonus > 0 ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300' : 'bg-rose-500/20 border-rose-400 text-rose-300'
                            }`}>
                              GM {gmBonus > 0 ? `+${gmBonus}` : gmBonus}
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-white/60 font-medium">
                          Pronto para rolar {rollModifier !== 'normal' ? `2${selectedDie}` : `1${selectedDie}`}
                        </span>
                      </div>
                    );
                  })()}

                  <button
                    type="button"
                    disabled={isRolling}
                    onClick={onRoll}
                    className={`w-full min-h-[46px] py-3 rounded-xl border font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer ${themeColors.border} ${themeColors.bgGlow} ${themeColors.text} ${themeColors.glow} hover:brightness-125`}
                  >
                    <Dices size={15} />
                    <span>Girar Dados</span>
                  </button>
                </>
);}
