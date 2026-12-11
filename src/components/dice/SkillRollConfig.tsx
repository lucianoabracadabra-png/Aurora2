import {RollConditionControl,NumericRollModifier} from './RollConfigControls';
import React from 'react';
import {Dices,Plus,Zap,X} from 'lucide-react';
import type {DiceRollRequest,RollModifier,ExtraManaAdvantage} from '../DiceRollerModal';
import type {RollTheme,FocusStyle} from './rollPresentationTypes';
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
manaAdvantage:ExtraManaAdvantage|null;
manaAdvantageStyle:FocusStyle|null;
onClearManaAdvantage:()=>void;
difficultyTarget:number;
setDifficultyTarget:React.Dispatch<React.SetStateAction<number>>;
onPickAttribute:()=>void;};
export function SkillRollConfig({rollModifier,setRollModifier,numericModifier,setNumericModifier,isRolling,themeColors,onRoll,request,skillDiceCount,setSkillDiceCount,selectedAttribute,activeFocusStyle,currentSelectedValue,manaAdvantage,manaAdvantageStyle,onClearManaAdvantage,difficultyTarget,setDifficultyTarget,onPickAttribute}:Props){return (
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
                    <RollConditionControl skill rollModifier={rollModifier} setRollModifier={setRollModifier}/>
                  </div>

                  {/* Modificador Numérico: 7 botões (-5, -3, -1, 0, +1, +3, +5) */}
                  <NumericRollModifier skill numericModifier={numericModifier} setNumericModifier={setNumericModifier}/>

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
                  <div className="flex flex-col gap-2 bg-white/[0.02] border border-white/5 rounded-xl p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={onPickAttribute}
                        className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold tracking-wider uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
                          selectedAttribute && activeFocusStyle
                            ? activeFocusStyle.btnActive
                            : 'bg-white/5 border-white/10 hover:bg-white/10 text-white/85 hover:text-white hover:border-white/20'
                        }`}
                        title={selectedAttribute ? `Atributo: ${selectedAttribute.name} (+${currentSelectedValue}). Clique para trocar ou ativar gasto extra de mana` : 'Escolher um atributo ou ativar gasto extra de mana (Vigor/Foco/Graça/Alma)'}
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

                    {manaAdvantage && manaAdvantageStyle && (
                      <div className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border transition-all animate-in fade-in duration-150 ${manaAdvantageStyle.btnActive}`}>
                        <button
                          type="button"
                          onClick={onPickAttribute}
                          className="flex items-center gap-2 text-left min-w-0 cursor-pointer flex-1"
                          title="Clique para alterar a esfera de gasto extra de mana"
                        >
                          <Zap size={14} className={`shrink-0 ${manaAdvantageStyle.plusIcon}`} />
                          <div className="min-w-0">
                            <span className="text-[11px] font-bold uppercase tracking-wider block truncate">
                              Vantagem: Gasto Extra ({manaAdvantage.pool})
                            </span>
                            <span className="text-[10px] opacity-80 block truncate">
                              Mana {manaAdvantage.pool} ativada para esta rolagem
                            </span>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={onClearManaAdvantage}
                          className="w-6 h-6 rounded-lg bg-black/30 hover:bg-black/50 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                          title="Remover vantagem de gasto extra de mana"
                          aria-label="Remover vantagem de mana"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* CTA Girar Dados -> vai para Etapa Rolar */}
                  {(() => {
                    const totalRollDice = skillDiceCount + (rollModifier !== 'normal' ? 1 : 0);
                    const modTag = rollModifier === 'vantagem' ? ' • Vantagem' : rollModifier === 'desvantagem' ? ' • Desvantagem' : '';
                    const numModTag = numericModifier !== 0 ? ` [${numericModifier > 0 ? `+${numericModifier}` : numericModifier}]` : '';
                    const manaTag = manaAdvantage ? ` • +${manaAdvantage.pool}` : '';
                    return (
                      <button
                        type="button"
                        disabled={isRolling}
                        onClick={onRoll}
                        className={`w-full min-h-[46px] py-3.5 rounded-xl border font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer ${themeColors.border} ${themeColors.bgGlow} ${themeColors.text} ${themeColors.glow} hover:brightness-125`}
                      >
                        <Dices size={15} />
                        <span>Girar Dados ({totalRollDice}d10{modTag}{numModTag}{manaTag})</span>
                      </button>
                    );
                  })()}
                </>
);}
