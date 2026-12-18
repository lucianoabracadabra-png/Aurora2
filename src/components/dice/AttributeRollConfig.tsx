import {RollConditionControl,NumericRollModifier} from './RollConfigControls';
import React from 'react';
import { NumericStepper } from '../ui/NumericStepper';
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
setSelectedDie:(v:DieType)=>void;freeTarget?:number|null;setFreeTarget?:(v:number|null)=>void;hideRollButton?:boolean;};
export function AttributeRollConfig({rollModifier,setRollModifier,numericModifier,setNumericModifier,isRolling,themeColors,onRoll,request,selectedDie,setSelectedDie,freeTarget,setFreeTarget,hideRollButton}:Props){return (
                <>
                  {/* Condição: Normal | Vantagem | Desvantagem */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">
                      Condição do Teste
                    </span>
                    <RollConditionControl rollModifier={rollModifier} setRollModifier={setRollModifier}/>
                  </div>

                  {/* Modificador Numérico */}
                   {setFreeTarget && <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs text-white/65">Valor de atributo</span>
                    <button type="button" aria-pressed={freeTarget !== null} className="cosmic-dialog-choice px-3 min-h-10 border border-white/10 bg-white/5 text-xs cursor-pointer" onClick={() => setFreeTarget(freeTarget === null ? 3 : null)}>{freeTarget === null ? 'Sem alvo' : 'Com alvo'}</button></div>
                    {freeTarget != null && <NumericStepper label="Valor de atributo" value={freeTarget} max={100} onChange={setFreeTarget}/>}
                  </div>}
                  {freeTarget !== null && <NumericRollModifier numericModifier={numericModifier} setNumericModifier={setNumericModifier}/>}

                  {/* Dificuldade: todos os 6 dados na mesma linha */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">
                      {setFreeTarget ? "Dado" : "Dificuldade"}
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
                            Mod {freeTarget === null ? 0 : numericModifier > 0 ? `+${numericModifier}` : numericModifier}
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

                  {!hideRollButton && (
                  <button
                    type="button"
                    disabled={isRolling}
                    onClick={onRoll}
                    className={`w-full min-h-[46px] py-3 rounded-xl border font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer ${themeColors.border} ${themeColors.bgGlow} ${themeColors.text} ${themeColors.glow} hover:brightness-125`}
                  >
                    <Dices size={15} />
                    <span>Girar Dados</span>
                  </button>
                  )}
                </>
);}

