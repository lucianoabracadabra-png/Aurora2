import React from 'react';
import {headquartersSupportBonus} from '../../utils/headquartersRoll';
import {Dices,Plus,Zap,RotateCcw,SlidersHorizontal,X} from 'lucide-react';
import type {RollModifier,ExtraManaAdvantage} from '../DiceRollerModal';
import type {SkillDieRoll} from '../../utils/diceRollOperations';
import type {RollTheme,FocusStyle} from './rollPresentationTypes';
type Props={skillDiceCount:number;rollModifier:RollModifier;selectedAttribute:{name:string}|null;activeFocusStyle:FocusStyle|null;currentSelectedValue:number;manaAdvantage:ExtraManaAdvantage|null;manaAdvantageStyle:FocusStyle|null;onClearManaAdvantage:()=>void;skillResults:SkillDieRoll[];isRolling:boolean;landedAnimationKey:number;themeColors:RollTheme;skillThemeStyle:FocusStyle;numericModifier:number;difficultyTarget:number;setDifficultyTarget:React.Dispatch<React.SetStateAction<number>>;onPickAttribute:()=>void;onClearModifiers:()=>void;onConfigure:()=>void;onRoll:()=>void;headquartersMode?:'institution'|'support'};
export function SkillRollResults({skillDiceCount,rollModifier,selectedAttribute,activeFocusStyle,currentSelectedValue,manaAdvantage,manaAdvantageStyle,onClearManaAdvantage,skillResults,isRolling,landedAnimationKey,themeColors,skillThemeStyle,numericModifier,difficultyTarget,setDifficultyTarget,onPickAttribute,onClearModifiers,onConfigure,onRoll,headquartersMode}:Props){
return (

                <>
                  {/* Cabeçalho rápido do Resultado + + ATRIBUTO */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">
                          Resultado dos dados
                        </span>
                        <span className="text-[11px] font-mono text-white/60">
                          Total a rolar: <strong className="text-white">{skillDiceCount + (rollModifier !== 'normal' ? 1 : 0)}d10</strong>
                          {rollModifier !== 'normal' ? ` (${rollModifier === 'vantagem' ? 'Vantagem' : 'Desvantagem'})` : ''}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={onPickAttribute}
                        className={`min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl border text-[11px] sm:text-xs font-bold tracking-wider uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
                          selectedAttribute && activeFocusStyle
                            ? activeFocusStyle.btnActive
                            : 'bg-white/5 border-white/10 hover:bg-white/10 text-white/80 hover:text-white hover:border-white/20'
                        }`}
                        title={selectedAttribute ? `Atributo: ${selectedAttribute.name} (+${currentSelectedValue}). Clique para trocar ou ativar gasto extra de mana` : 'Escolher um atributo ou ativar gasto extra de mana'}
                      >
                        <Plus size={13} className={selectedAttribute && activeFocusStyle ? activeFocusStyle.plusIcon : 'text-white/60'} />
                        <span>{selectedAttribute ? `${selectedAttribute.name} (+${currentSelectedValue})` : 'ATRIBUTO'}</span>
                      </button>
                    </div>

                    {manaAdvantage && manaAdvantageStyle && (
                      <div className={`flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl border text-[11px] ${manaAdvantageStyle.btnActive}`}>
                        <button
                          type="button"
                          onClick={onPickAttribute}
                          className="flex items-center gap-1.5 font-bold uppercase tracking-wider cursor-pointer min-w-0 truncate"
                          title="Clique para alterar vantagem de gasto extra de mana"
                        >
                          <Zap size={12} className={`shrink-0 ${manaAdvantageStyle.plusIcon}`} />
                          <span className="truncate">Gasto Extra de Mana: {manaAdvantage.pool}</span>
                        </button>
                        <button
                          type="button"
                          onClick={onClearManaAdvantage}
                          className="w-5 h-5 rounded-md bg-black/30 hover:bg-black/50 flex items-center justify-center shrink-0 cursor-pointer"
                          title="Remover vantagem de gasto extra de mana"
                          aria-label="Remover vantagem de mana"
                        >
                          <X size={11} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Rolled Dice Faces or Empty Waiting State */}
                  {skillResults.length === 0 && !isRolling ? (
                    <div className="p-8 bg-white/[0.01] border border-white/5 border-dashed rounded-2xl flex flex-col items-center justify-center gap-2.5 text-center">
                      <div className={`w-12 h-12 rounded-2xl border ${themeColors.border} ${themeColors.bgGlow} flex items-center justify-center ${themeColors.text}`}>
                        <Dices size={24} />
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-white/70 block">Aguardando Rolagem</span>
                        <span className="text-[10px] text-white/40">
                          Clique em "Girar Dados" abaixo para rolar {skillDiceCount + (rollModifier !== 'normal' ? 1 : 0)}d10
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div 
                      key={landedAnimationKey || 'skill-res'}
                      className={`p-4 bg-white/[0.01] border border-white/5 rounded-2xl max-h-48 overflow-y-auto flex flex-wrap gap-2 items-center justify-start custom-scrollbar ${!isRolling && landedAnimationKey > 0 ? 'animate-shake-impact' : ''}`}
                    >
                      {isRolling ? (
                        <div className="w-full py-8 text-center text-white/40 text-xs tracking-widest uppercase animate-pulse">
                          Rolando dados com explosão...
                        </div>
                      ) : skillResults.map((die, idx) => (
                        <div
                          key={die.id + idx}
                          className={`relative px-3 py-2 rounded-xl border flex flex-col items-center justify-center gap-0.5 transition-all ${
                            die.isDiscarded
                              ? 'opacity-40 border-dashed border-rose-500/50 bg-rose-950/20 text-rose-300'
                              : die.val === 10
                                ? 'bg-amber-500/20 border-amber-400/80 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.5)] font-bold'
                                : die.isExplosion
                                  ? 'bg-white/10 border-white/20 text-white font-medium'
                                  : 'bg-white/[0.03] border-white/10 text-slate-300 font-light'
                          }`}
                        >
                          <div className="flex items-center gap-1">
                            <span className={`text-base ${die.isDiscarded ? 'line-through' : ''}`}>{die.val}</span>
                            {!die.isDiscarded && die.val === 10 && (
                              <Zap size={12} className="text-amber-400 animate-bounce" />
                            )}
                            {!die.isDiscarded && die.isExplosion && die.val !== 10 && (
                              <span className="text-[8px] uppercase tracking-tighter text-white/40">+d10</span>
                            )}
                          </div>
                          {die.isDiscarded && (
                            <span className="text-[8px] uppercase tracking-tight text-rose-400 font-semibold no-underline">
                              {rollModifier === 'vantagem' ? 'menor desc.' : 'maior desc.'}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Nova Linha: Resultado da soma de cada face separadamente + contagem de sucessos */}
                  {skillResults.length > 0 && !isRolling && (() => {
                    const totalModifier = currentSelectedValue + numericModifier;
                    
                    const displayStyle = skillThemeStyle;
                    const activeDice = skillResults.filter(die => !die.isDiscarded);
                    const grossHits = activeDice.filter(d => (d.val + totalModifier) >= difficultyTarget).length;
                    const baseOnes = activeDice.filter(d => !d.isExplosion && d.val === 1).length;
                    const netSuccesses = grossHits - baseOnes;
                    const precisionBonus =
                      netSuccesses <= 3 ? 0 : netSuccesses === 4 ? 1 : netSuccesses === 5 ? 2 : netSuccesses === 6 ? 3 : 3 + (netSuccesses - 6);

                    let labelText = '';
                    if (selectedAttribute && numericModifier !== 0) {
                      labelText = `Faces + ${selectedAttribute.name} (+${currentSelectedValue}) ${numericModifier > 0 ? `+ Mod (+${numericModifier})` : `- Mod (${Math.abs(numericModifier)})`} (= ${totalModifier >= 0 ? `+${totalModifier}` : totalModifier}):`;
                    } else if (selectedAttribute) {
                      labelText = `Faces + ${selectedAttribute.name} (+${currentSelectedValue}):`;
                    } else if (numericModifier !== 0) {
                      labelText = `Faces + Modificador (${numericModifier > 0 ? `+${numericModifier}` : numericModifier}):`;
                    } else {
                      labelText = `Faces vs Dificuldade ${difficultyTarget}:`;
                    }

                    return (
                      <div className={`flex flex-col gap-2 p-3.5 border rounded-2xl animate-in fade-in-50 slide-in-from-top-1 duration-200 ${displayStyle.sumBox}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className={`text-[10px] uppercase tracking-widest font-bold flex items-center gap-1 ${displayStyle.sumTitle}`}>
                            <Plus size={12} />
                            {labelText}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[9px] uppercase tracking-wider text-white/45 font-bold">Dif:</span>
                            <div className="flex items-center gap-1 bg-black/40 border border-white/10 rounded-lg px-1 py-0.5">
                              <button
                                type="button"
                                onClick={() => setDifficultyTarget(d => Math.max(2, d - 1))}
                                className="w-5 h-5 rounded hover:bg-white/10 text-white/70 text-xs font-bold leading-none cursor-pointer"
                              >
                                -
                              </button>
                              <span className="text-xs font-mono font-bold text-amber-300 w-5 text-center">{difficultyTarget}</span>
                              <button
                                type="button"
                                onClick={() => setDifficultyTarget(d => Math.min(30, d + 1))}
                                className="w-5 h-5 rounded hover:bg-white/10 text-white/70 text-xs font-bold leading-none cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                            {(selectedAttribute || numericModifier !== 0 || manaAdvantage) && (
                              <button
                                type="button"
                                onClick={onClearModifiers}
                                className="text-[10px] text-white/40 hover:text-rose-300 transition-colors cursor-pointer px-1.5 py-0.5 rounded hover:bg-white/5"
                                title="Remover soma, modificador e vantagem de mana"
                              >
                                Limpar
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="p-2.5 bg-black/20 border border-white/5 rounded-xl min-h-[56px] max-h-48 overflow-y-auto flex flex-wrap gap-2 items-center justify-start custom-scrollbar">
                          {activeDice.map((die, idx) => {
                            const sumVal = die.val + totalModifier;
                            const isHit = sumVal >= difficultyTarget;
                            const isBaseError = !die.isExplosion && die.val === 1;
                            return (
                              <div
                                key={`sum-${die.id}-${idx}`}
                                className={`relative px-3 py-1.5 rounded-xl border flex flex-col items-center justify-center min-w-[48px] transition-all ${
                                  die.val === 10
                                    ? 'bg-amber-500/20 border-amber-400/70 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.4)]'
                                    : isBaseError
                                      ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                                      : isHit
                                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                                        : displayStyle.dieCard
                                }`}
                              >
                                <span className="text-base font-bold leading-tight">
                                  {sumVal}
                                </span>
                                <span className={`text-[8px] font-mono leading-none mt-0.5 ${die.val === 10 ? 'text-amber-200/60' : displayStyle.dieSubtext}`}>
                                  {die.val}{totalModifier !== 0 ? (totalModifier > 0 ? `+${totalModifier}` : `${totalModifier}`) : ''}
                                  {isBaseError ? ' ✖' : isHit ? ' ✓' : ''}
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Resumo de Sucessos Líquidos */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-mono">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`px-2.5 py-0.5 rounded-lg border font-bold ${
                              netSuccesses >= 1
                                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                                : netSuccesses === 0
                                  ? 'bg-slate-500/20 border-white/15 text-slate-300'
                                  : 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                            }`}>
                              {netSuccesses >= 1
                                ? `${netSuccesses} Sucesso(s)`
                                : netSuccesses === 0
                                  ? 'Falha Normal (0)'
                                  : netSuccesses === -1
                                    ? 'Erro Crítico (-1)'
                                    : `Falha Agravada (${netSuccesses})`}
                            </span>
                            {manaAdvantage && manaAdvantageStyle && (
                              <span className={`text-[10px] px-2 py-0.5 rounded-lg border font-bold inline-flex items-center gap-1 ${manaAdvantageStyle.btnActive}`}>
                                <Zap size={10} />
                                <span>Gasto Extra: {manaAdvantage.pool}</span>
                              </span>
                            )}
                            {baseOnes > 0 && (
                              <span className="text-[10px] text-rose-300/80">
                                ({grossHits} acerto{grossHits === 1 ? '' : 's'} − {baseOnes} erro{baseOnes === 1 ? '' : 's'} base)
                              </span>
                            )}
                          </div>
                          {headquartersMode==='support'&&<span className="text-xs px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold">Apoio +{headquartersSupportBonus(netSuccesses)}</span>}
                          {!headquartersMode && precisionBonus > 0 && (
                            <span className="text-[10px] px-2 py-0.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold">
                              Precisão +{precisionBonus}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Botões de Ação Etapa Rolar */}
                  {(() => {
                    const totalRollDice = skillDiceCount + (rollModifier !== 'normal' ? 1 : 0);
                    return (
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
                          <span>{skillResults.length === 0 ? `Girar Dados (${totalRollDice}d10)` : `Girar Novamente (${totalRollDice}d10)`}</span>
                        </button>
                      </div>
                    );
                  })()}
                </>
);
}

