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
request:Exclude<DiceRollRequest,{type:'attribute'}|{type:'damage'}>;
skillDiceCount:number;
setSkillDiceCount:React.Dispatch<React.SetStateAction<number>>;
selectedAttribute:{name:string}|null;
activeFocusStyle:FocusStyle|null;
currentSelectedValue:number;
difficultyTarget:number;
setDifficultyTarget:React.Dispatch<React.SetStateAction<number>>;
onPickAttribute:()=>void;};
export function SkillRollConfig({rollModifier,setRollModifier,numericModifier,setNumericModifier,isRolling,themeColors,onRoll,request,skillDiceCount,setSkillDiceCount,selectedAttribute,activeFocusStyle,currentSelectedValue,difficultyTarget,setDifficultyTarget,onPickAttribute}:Props){return (
                <>
                  {/* Seletor de Condição: Normal, Vantagem, Desvantagem (sem auto-rolagem) */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">
                        Condição do Teste:
                      </span>
                      {request.type === 'skill' && request.dots === 0 && (
                        <span className="text-[10px] font-bold text-rose-400 bg-rose-500/10 border border-rose-500/25 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <span>Perícia 0</span>
                          <span className="text-rose-300/80 font-normal">➔ Auto Desvantagem</span>
                        </span>
                      )}
                    </div>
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
                        title="Rola +1 dado e descarta o menor resultado"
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
                        title="Rola +1 dado e descarta o maior resultado"
                      >
                        Desvantagem
                      </button>
                    </div>
                  </div>

                  {/* Modificador Numérico: 7 botões (-5, -3, -1, 0, +1, +3, +5) */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">
                        Modificador:
                      </span>
                      <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-lg border ${
                        numericModifier === 0
                          ? 'bg-white/5 border-white/10 text-white/50'
                          : numericModifier > 0
                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.2)]'
                            : 'bg-rose-500/15 border-rose-500/30 text-rose-300 shadow-[0_0_8px_rgba(244,63,94,0.2)]'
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

                  {/* Total a rolar (sem Quantidade de Dados Base e sem auto-rolar) */}
                  <div className="flex items-center justify-between gap-2 bg-white/[0.02] border border-white/5 rounded-xl p-3 text-xs">
                    <div className="text-[11px] text-white/65 font-medium min-w-0">
                      Total a rolar:{' '}
                      <strong className="text-white font-mono">
                        {skillDiceCount + (rollModifier !== 'normal' ? 1 : 0)}d10
                      </strong>
                      {rollModifier !== 'normal' && (
                        <span className="text-[10px] text-white/45 ml-1">
                          ({skillDiceCount}d10 + 1d10 {rollModifier === 'vantagem' ? 'Vantagem' : 'Desvantagem'})
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSkillDiceCount(prev => Math.max(1, prev - 1))}
                        className="w-7 h-7 rounded-md bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/70 cursor-pointer"
                      >
                        -
                      </button>
                      <span className={`text-sm font-bold font-mono ${themeColors.text} px-1.5`}>
                        {skillDiceCount}d10
                      </span>
                      <button
                        type="button"
                        onClick={() => setSkillDiceCount(prev => prev + 1)}
                        className="w-7 h-7 rounded-md bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/70 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* + ATRIBUTO & Dificuldade */}
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-white/[0.02] border border-white/5 rounded-xl p-3">
                    <button
                      type="button"
                      onClick={onPickAttribute}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold tracking-wider uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
                        selectedAttribute && activeFocusStyle
                          ? activeFocusStyle.btnActive
                          : 'bg-white/5 border-white/10 hover:bg-white/10 text-white/85 hover:text-white hover:border-white/20'
                      }`}
                      title={selectedAttribute ? `Atributo: ${selectedAttribute.name} (+${currentSelectedValue}). Clique para trocar` : 'Escolher um atributo para somar às faces'}
                    >
                      <Plus size={13} className={selectedAttribute && activeFocusStyle ? activeFocusStyle.plusIcon : 'text-white/70'} />
                      <span>{selectedAttribute ? `${selectedAttribute.name} (+${currentSelectedValue})` : 'ATRIBUTO'}</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] uppercase tracking-wider text-white/50 font-bold">Dif:</span>
                      <div className="flex items-center gap-1 bg-black/40 border border-white/10 rounded-lg px-1.5 py-1">
                        <button
                          type="button"
                          onClick={() => setDifficultyTarget(d => Math.max(2, d - 1))}
                          className="w-5 h-5 rounded hover:bg-white/10 text-white/70 text-xs font-bold leading-none cursor-pointer"
                        >
                          -
                        </button>
                        <span className="text-xs font-mono font-bold text-amber-300 w-6 text-center">{difficultyTarget}</span>
                        <button
                          type="button"
                          onClick={() => setDifficultyTarget(d => Math.min(30, d + 1))}
                          className="w-5 h-5 rounded hover:bg-white/10 text-white/70 text-xs font-bold leading-none cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* CTA Girar Dados -> vai para Etapa Rolar */}
                  {(() => {
                    const totalRollDice = skillDiceCount + (rollModifier !== 'normal' ? 1 : 0);
                    const modTag = rollModifier === 'vantagem' ? ' • Vantagem' : rollModifier === 'desvantagem' ? ' • Desvantagem' : '';
                    const numModTag = numericModifier !== 0 ? ` [${numericModifier > 0 ? `+${numericModifier}` : numericModifier}]` : '';
                    return (
                      <button
                        type="button"
                        disabled={isRolling}
                        onClick={onRoll}
                        className={`w-full min-h-[46px] py-3.5 rounded-xl border font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer ${themeColors.border} ${themeColors.bgGlow} ${themeColors.text} ${themeColors.glow} hover:brightness-125`}
                      >
                        <Dices size={15} />
                        <span>Girar Dados ({totalRollDice}d10{modTag}{numModTag})</span>
                      </button>
                    );
                  })()}
                </>
);}
