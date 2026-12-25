import React from 'react';
import {Coins,Plus,List} from 'lucide-react';
import {COINS,type CurrencyParts} from '../../utils/currency';
export function CurrencyAmounts({amount,compact=false}:{amount:CurrencyParts;compact?:boolean}){
 return <div className={'grid grid-cols-3 gap-2 w-full '+(compact?'':'sm:gap-3')} aria-label="Valores em ouro, prata e cobre">
  {COINS.map(c=><div key={c.key} title={c.label} aria-label={amount[c.key]+' '+c.label} className={'flex items-center justify-center gap-1.5 bg-black/55 rounded-xl border shadow-inner min-w-0 '+c.border+' '+(compact?'px-1.5 py-1.5':'px-2.5 py-2.5 min-h-10')}>
    <span aria-hidden="true" className={'size-2.5 rounded-full shrink-0 '+c.dot}/><span className={'font-mono font-bold tabular-nums break-all text-xs sm:text-sm '+c.text}>{amount[c.key]}</span>
  </div>)}
 </div>
}
type Props={normalizedCurrency:CurrencyParts;readonly:boolean;onMove?:()=>void;onHistory?:()=>void;title?:string;id?:string;moveLabel?:string};
export function CurrencyPanel({normalizedCurrency,readonly,onMove,onHistory,title='Bolsa de Riquezas',id='inv-riquezas',moveLabel='Movimentar Moedas (Incrementar / Decrementar)'}:Props){
 const action='w-10 h-10 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center border cursor-pointer shrink-0 transition-colors';
 return <div id={id} className="cosmic-section-e scroll-mt-6 snap-start relative overflow-hidden bg-[#050508]/40 backdrop-blur-xl bg-gradient-to-r from-amber-500/10 via-yellow-500/5 to-amber-600/10 border border-amber-500/30 rounded-[2rem] px-5 sm:px-6 py-5 shadow-[0_8px_32px_rgba(0,0,0,0.35)] flex flex-col gap-4 w-full">
  <div className="flex items-center justify-between gap-2">
   <div className="flex items-center gap-2.5 min-w-0"><Coins size={16} className="text-amber-400 shrink-0 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]"/><span className="cosmic-section-title text-[10px] font-bold tracking-[0.3em] uppercase text-amber-300 truncate">{title}</span></div>
   {(onHistory||(!readonly&&onMove))&&<div className="flex items-center gap-2">
    {onHistory&&<button type="button" onClick={onHistory} className={action+' bg-black/60 text-amber-300/80 border-white/15 hover:border-amber-500/50'} title={`Histórico de Transações · ${title}`} aria-label={`Histórico de transações · ${title}`}><List size={14}/></button>}
    {!readonly&&onMove&&<button type="button" onClick={onMove} className={action+' bg-amber-500/20 text-amber-300 border-amber-500/45 hover:bg-amber-500/35'} title={moveLabel} aria-label={moveLabel}><Plus size={15}/></button>}
   </div>}
  </div>
  <CurrencyAmounts amount={normalizedCurrency}/>
 </div>
}
