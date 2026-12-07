import React from 'react';
import {RotateCcw} from 'lucide-react';
import type {DiceRollRequest} from '../DiceRollerModal';
type Props={request:Extract<DiceRollRequest,{type:'damage'}>;rollError:string;damageResults:{dieIndex:number;sides:number;val:number}[];landedAnimationKey:number;isRolling:boolean;damageModifier:number;executeDamageRoll:(formula:string)=>void;themeColors:{border:string;bgGlow:string;text:string;glow:string}};
export function DamageRollPanel({request,rollError,damageResults,landedAnimationKey,isRolling,damageModifier,executeDamageRoll,themeColors}:Props){
 return (

            <div className="flex flex-col gap-5">
              {/* Formula and type badge */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-white/[0.02] border border-white/5 rounded-xl p-3 text-xs">
                <span className="text-white/60">Fórmula do Ataque:</span>
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-amber-400 font-bold text-sm bg-amber-500/10 px-2.5 py-0.5 rounded border border-amber-500/20">
                    {request.formula}
                  </span>
                  <span className="text-white/50 uppercase text-[10px] font-semibold">
                    {request.damageType === 'cor' ? 'Cortante' : request.damageType === 'per' ? 'Perfurante' : request.damageType === 'esm' ? 'Esmagamento' : request.damageType}
                  </span>
                </div>
              </div>

              {/* Main Result Display */}
              <div className="bg-black/30 border border-white/5 rounded-2xl p-6 flex flex-col items-center justify-center min-h-[160px] relative overflow-hidden">
                <div className="absolute inset-0 bg-radial from-amber-500/10 via-transparent to-transparent pointer-events-none" />
                
                {rollError ? <p role="alert" className="text-sm text-rose-300 break-words">{rollError}</p> : damageResults.length === 0 ? (
                  <div className="text-center py-4">
                    <span className="text-xs uppercase tracking-widest text-white/40 block mb-1">Aguardando golpe</span>
                    <span className="text-xl font-mono text-white/60 font-bold">Rolar Dano</span>
                  </div>
                ) : (
                  <div 
                    key={landedAnimationKey || 'dmg-res'}
                    className={`flex flex-col items-center gap-3 relative z-10 ${!isRolling && landedAnimationKey > 0 ? 'animate-shake-impact' : ''}`}
                  >
                    <div className="flex items-center justify-center">
                      <span className={`text-6xl font-black tracking-tight font-mono ${isRolling ? 'scale-110 opacity-70 blur-xs' : 'scale-100'} text-amber-400 drop-shadow-[0_0_25px_rgba(245,158,11,0.6)]`}>
                        {damageResults.reduce((acc, d) => acc + d.val, damageModifier)}
                      </span>
                    </div>

                    {/* Individual dice if more than 1 */}
                    {damageResults.length > 1 && (
                      <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-white/60">
                        <span>Faces:</span>
                        {damageResults.map((d, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-white font-bold">
                            {d.val}
                          </span>
                        ))}
                      </div>
                    )}

                    {damageModifier!==0&&<span className="text-xs text-amber-300">Modificador fixo: {damageModifier>0?'+':''}{damageModifier}</span>}
                    {/* Combat Properties Badges: AP & Precision */}
                    <div className="flex items-center gap-3 pt-2">
                      <div className="flex items-center gap-1.5 text-xs bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 px-3 py-1 rounded-full">
                        <span className="text-[10px] uppercase tracking-wider font-bold">AP:</span>
                        <span className="font-mono font-bold">{request.ap ?? 0}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-3 py-1 rounded-full">
                        <span className="text-[10px] uppercase tracking-wider font-bold">Precisão:</span>
                        <span className="font-mono font-bold">+{request.precision ?? 0}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Button */}
              <button
                type="button"
                disabled={isRolling}
                onClick={() => executeDamageRoll(request.formula)}
                className={`w-full min-h-[46px] py-3.5 rounded-xl border font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  isRolling 
                    ? 'opacity-50 cursor-not-allowed border-white/10 text-white/40' 
                    : damageResults.length === 0
                      ? `${themeColors.border} ${themeColors.bgGlow} ${themeColors.text} ${themeColors.glow} hover:brightness-125`
                      : 'bg-white/5 border-white/10 hover:bg-white/10 text-white hover:border-white/20'
                }`}
              >
                <RotateCcw size={15} className={isRolling ? 'animate-spin' : ''} />
                {damageResults.length === 0 ? `Rolar Dano (${request.formula})` : `Rolar Novamente (${request.formula})`}
              </button>
            </div>
 );
}
