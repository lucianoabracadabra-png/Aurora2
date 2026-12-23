import React from 'react';
import {Coins,Plus,List} from 'lucide-react';
import {COINS,type CurrencyParts} from '../../utils/currency';
export function CurrencyAmounts({amount,compact=false}:{amount:CurrencyParts;compact?:boolean}){
 return <div className={'grid grid-cols-3 gap-2 w-full '+(compact?'':'sm:gap-3')} aria-label="Valores em ouro, prata e cobre">
  {COINS.map(c=><div key={c.key} title={c.label} aria-label={amount[c.key]+' '+c.label} className={'flex items-center justify-center gap-1.5 bg-black/60 rounded-xl border shadow-inner min-w-0 '+c.border+' '+(compact?'px-1.5 py-1.5':'px-2 py-2 min-h-10')}>
    <span aria-hidden="true" className={'size-2.5 rounded-full shrink-0 '+c.dot}/><span className={'font-mono font-bold tabular-nums break-all text-xs sm:text-sm '+c.text}>{amount[c.key]}</span>
  </div>)}
 </div>
}
type Props={normalizedCurrency:CurrencyParts;readonly:boolean;onMove:()=>void;onHistory:()=>void;title?:string;id?:string;moveLabel?:string};
export function CurrencyPanel({normalizedCurrency,readonly,onMove,onHistory,title='Bolsa de Riquezas',id='inv-riquezas',moveLabel='Movimentar Moedas (Incrementar / Decrementar)'}:Props){
 const action='w-11 h-11 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center border cursor-pointer shrink-0';
 return <div id={id} className="scroll-mt-6 snap-start bg-gradient-to-r from-amber-500/10 via-yellow-500/5 to-amber-600/10 border border-amber-500/25 rounded-3xl p-4 sm:p-5 shadow-lg flex flex-col gap-3.5 w-full">
  <div className="flex items-center justify-between gap-2">
   <div className="flex items-center gap-2 min-w-0"><Coins size={16} className="text-amber-400 shrink-0"/><span className="text-xs uppercase font-bold tracking-wider text-amber-300">{title}</span></div>
   <div className="flex items-center gap-2">
    <button type="button" onClick={onHistory} className={action+' bg-black/60 text-amber-300/80 border-white/15 hover:border-amber-500/50'} title="Histórico de Transações da Bolsa" aria-label="Histórico de transações"><List size={14}/></button>
    {!readonly&&<button type="button" onClick={onMove} className={action+' bg-amber-500/25 text-amber-300 border-amber-500/50 hover:bg-amber-500/40'} title={moveLabel} aria-label={moveLabel}><Plus size={15}/></button>}
   </div>
  </div>
  <CurrencyAmounts amount={normalizedCurrency}/>
 </div>
}
