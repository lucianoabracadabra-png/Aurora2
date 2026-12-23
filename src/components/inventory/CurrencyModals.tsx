import {useDialogFocus} from '../../utils/useDialogFocus';
import React,{useEffect,useRef,useId} from 'react';
import {createPortal} from 'react-dom';
import {Coins,History,Minus,Plus,X} from 'lucide-react';
import type {CurrencyTransaction} from '../../types';
import {useModalLayer} from '../../utils/modalStack';
import {COINS,copperValue,splitCopper,transactionCopper,validCopper,type CurrencyParts} from '../../utils/currency';
import {CurrencyAmounts} from './CurrencyPanel';

export interface CurrencyMoveModalProps {
 isOpen:boolean;onClose:()=>void;normalizedCurrency:CurrencyParts;
 moveOpType:'income'|'expense';onToggleOpType:()=>void;
 moveGold:number|'';setMoveGold:(v:number|'')=>void;
 moveSilver:number|'';setMoveSilver:(v:number|'')=>void;
 moveCopper:number|'';setMoveCopper:(v:number|'')=>void;
 moveReason:string;setMoveReason:(v:string)=>void;onConfirm:()=>void;
 title?:string;balanceLabel?:string;incomeOnly?:boolean;extra?:React.ReactNode;
 busy?:boolean;error?:string;confirmDisabled?:boolean;maxAmount?:number;
}
export function CurrencyMoveModal({isOpen,onClose,normalizedCurrency,moveOpType,onToggleOpType,moveGold,setMoveGold,moveSilver,setMoveSilver,moveCopper,setMoveCopper,moveReason,setMoveReason,onConfirm,title='Movimentar Moedas',balanceLabel='Saldo atual',incomeOnly=false,extra,busy=false,error,confirmDisabled=false,maxAmount}:CurrencyMoveModalProps){
 const modalLayer=useModalLayer(isOpen,80), dialogRef=useRef<HTMLDivElement>(null),coinId=useId();
 useDialogFocus(isOpen,dialogRef,modalLayer.isTopLayer);
 useEffect(()=>{if(!isOpen)return;const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&modalLayer.isTopLayer()&&!busy){e.stopPropagation();onClose()}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[isOpen,onClose,modalLayer,busy]);
 if(!isOpen||typeof document==='undefined')return null;
 const values={gold:moveGold,silver:moveSilver,copper:moveCopper},setters={gold:setMoveGold,silver:setMoveSilver,copper:setMoveCopper};
 const total=copperValue({gold:moveGold||0,silver:moveSilver||0,copper:moveCopper||0});
 const valid=validCopper(total)&&total>0&&(maxAmount===undefined||total<=maxAmount);
 const active=moveOpType==='income';
 const step='min-h-8 rounded-lg border border-white/10 bg-white/5 text-[10px] font-semibold hover:bg-white/10 disabled:opacity-40';
 return createPortal(<div ref={dialogRef} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} data-cosmic-theme="amber" className="cosmic-overlay fixed inset-0 flex items-center justify-center p-3 sm:p-5" style={{zIndex:modalLayer.zIndex}} onClick={e=>{e.stopPropagation();if(e.target===e.currentTarget&&modalLayer.isTopLayer()&&!busy)onClose()}}>
  <div className="cosmic-dialog-panel border max-w-lg w-full max-h-[92dvh] flex flex-col overflow-hidden" onClick={e=>e.stopPropagation()}>
   <div className="cosmic-dialog-header flex items-center justify-between shrink-0"><div className="flex items-center gap-2"><div className="cosmic-dialog-icon cosmic-theme-icon border flex items-center justify-center"><Coins size={18}/></div><h3 className="cosmic-dialog-title">{title}</h3></div><button type="button" disabled={busy} onClick={onClose} aria-label="Fechar movimentação" className="cosmic-close"><X size={18}/></button></div>
   <div className="cosmic-dialog-body cosmic-dialog-body-standard flex flex-col gap-4 overflow-y-auto min-h-0">
    <div className="space-y-2"><span className="text-xs text-white/60">{balanceLabel}</span><CurrencyAmounts amount={normalizedCurrency}/></div>
    <div className="grid grid-cols-3 gap-2 items-start">
     {COINS.map(c=>{const value=values[c.key],set=setters[c.key];const update=(n:number)=>{if(validCopper(n)&&validCopper(total-(Number(value)||0)*c.factor+n*c.factor))set(n)};return <div className="min-w-0 space-y-1.5" key={c.key}>
      <div className={'rounded-xl bg-black/45 border p-1.5 space-y-1 '+c.border}>
       <label className={'flex justify-center items-center gap-1 text-xs font-semibold '+c.text} htmlFor={coinId+'-'+c.key}><span className={'size-2 rounded-full '+c.dot}/>{c.label}</label>
       <div className="flex items-center min-w-0"><button type="button" disabled={busy} aria-label={'Diminuir '+c.label} className="size-7 shrink-0 rounded-lg bg-white/5 flex justify-center items-center" onClick={()=>update(Math.max(0,(value||0)-1))}><Minus size={13}/></button>
        <input id={coinId+'-'+c.key} aria-label={c.label} type="number" min={0} step={1} inputMode="numeric" placeholder="0" value={value} disabled={busy} onChange={ev=>{const raw=ev.target.value;if(raw==='')set('');else update(Number(raw))}} className={'w-full min-w-0 text-center font-mono text-base font-bold bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none '+c.text}/>
        <button type="button" disabled={busy} aria-label={'Aumentar '+c.label} className="size-7 shrink-0 rounded-lg bg-white/5 flex justify-center items-center" onClick={()=>update((value||0)+1)}><Plus size={13}/></button></div>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-1">{[-25,-5,0,5,25].map(n=><button key={n} type="button" disabled={busy} className={step} aria-label={c.label+' '+(n>0?'+'+n:n)} onClick={()=>update(n===0?0:Math.max(0,(value||0)+n))}>{n>0?'+'+n:n}</button>)}</div>
     </div>})}
    </div>
    <label className="flex flex-col gap-1 text-xs text-white/60">Valor total (em cobre)
     <input aria-label="Valor total em cobre" inputMode="numeric" type="number" min={0} step={1} placeholder="0" disabled={busy} value={total||''} onChange={ev=>{const n=ev.target.value===''?0:Number(ev.target.value);if(!validCopper(n))return;const parts=splitCopper(n);setMoveGold(parts.gold||'');setMoveSilver(parts.silver||'');setMoveCopper(parts.copper||'')}} className="rounded-xl bg-black/40 border border-white/10 p-2.5 font-mono text-lg text-slate-100 w-full"/>
    </label>
    {!incomeOnly&&<div role="group" aria-label="Movimentação" className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-black/40 border border-white/10">
     <button type="button" disabled={busy} aria-pressed={active} onClick={()=>{if(!active)onToggleOpType()}} className={'min-h-10 rounded-lg flex items-center justify-center gap-1.5 font-semibold text-sm '+(active?'bg-emerald-500/20 text-emerald-300':'text-slate-400')}><Plus size={15}/>Receber</button>
     <button type="button" disabled={busy} aria-pressed={!active} onClick={()=>{if(active)onToggleOpType()}} className={'min-h-10 rounded-lg flex items-center justify-center gap-1.5 font-semibold text-sm '+(!active?'bg-rose-500/20 text-rose-300':'text-slate-400')}><Minus size={15}/>Gastar</button>
    </div>}
    {extra}
    <label className="flex flex-col gap-1 text-xs text-white/60">Motivo
     <input disabled={busy} placeholder="Opcional" maxLength={200} value={moveReason} onChange={e=>setMoveReason(e.target.value)} className="bg-black/40 border border-white/10 rounded-xl p-2.5 text-slate-200"/>
    </label>
    {!valid&&total>0&&<p className="text-xs text-rose-300">Valor fora do limite disponível.</p>}
    {!active&&maxAmount===undefined&&total>copperValue(normalizedCurrency)&&<p className="text-xs text-amber-300">Saldo insuficiente: apenas o saldo disponível será debitado.</p>}
    {error&&<p role="alert" className="text-xs text-rose-300">{error}</p>}
   </div>
   <div className="cosmic-dialog-footer flex gap-2 justify-end shrink-0"><button type="button" disabled={busy} onClick={onClose} className="px-4 py-2 rounded-xl bg-white/5 text-slate-300">Cancelar</button><button type="button" disabled={!valid||busy||confirmDisabled} onClick={onConfirm} className={'px-5 py-2 rounded-xl font-bold disabled:opacity-40 '+(active?'bg-emerald-500 text-black':'bg-rose-500 text-white')}>{busy?'Aguarde…':'Confirmar'}</button></div>
  </div></div>,document.body);
}
export interface CurrencyHistoryModalProps {isOpen:boolean;onClose:()=>void;history?:CurrencyTransaction[]}
export function CurrencyHistoryModal({isOpen,onClose,history}:CurrencyHistoryModalProps){
 const modalLayer=useModalLayer(isOpen,80),dialogRef=useRef<HTMLDivElement>(null);useDialogFocus(isOpen,dialogRef,modalLayer.isTopLayer);
 useEffect(()=>{if(!isOpen)return;const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&modalLayer.isTopLayer()){e.stopPropagation();onClose()}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[isOpen,onClose,modalLayer]);
 if(!isOpen||typeof document==='undefined')return null;
 return createPortal(<div ref={dialogRef} role="dialog" aria-modal="true" aria-label="Histórico de transações" tabIndex={-1} data-cosmic-theme="amber" className="cosmic-overlay fixed inset-0 flex items-center justify-center p-3 sm:p-5" style={{zIndex:modalLayer.zIndex}} onClick={e=>{e.stopPropagation();if(e.target===e.currentTarget&&modalLayer.isTopLayer())onClose()}}>
  <div className="cosmic-dialog-panel border max-w-md w-full max-h-[90dvh] flex flex-col overflow-hidden">
   <div className="cosmic-dialog-header flex items-center justify-between shrink-0"><div className="flex items-center gap-2"><History size={18} className="text-amber-300"/><h3 className="cosmic-dialog-title">Histórico de transações</h3></div><button type="button" aria-label="Fechar histórico" onClick={onClose} className="cosmic-close"><X size={18}/></button></div>
   <div className="cosmic-dialog-body cosmic-dialog-body-standard overflow-y-auto min-h-0 space-y-2">
    {!history?.length?<p className="py-8 text-center text-xs text-white/45">Nenhuma transação registrada.</p>:history.map(tx=>{const income=tx.type==='income',total=transactionCopper(tx);return <article key={tx.id} className="rounded-xl border border-white/10 bg-white/[.025] p-3 space-y-2">
     <CurrencyAmounts amount={splitCopper(total)} compact/>
     <div className="flex items-center justify-between gap-2 flex-wrap"><span className={'font-mono text-xs font-semibold '+(income?'text-emerald-300':'text-rose-300')}>{income?'+':'−'}{total} · {income?'Recebido':'Gasto'}</span><time className="text-[10px] text-white/50">{new Date(tx.timestamp).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}</time></div>
     {(tx.actorName||tx.reason)&&<div className="text-xs text-slate-300 break-words">{tx.actorName&&<strong className="text-amber-200">{tx.actorName}{tx.reason?' · ':''}</strong>}{tx.reason}</div>}
     {tx.requestedCopper!==undefined&&tx.actualCopper!==undefined&&tx.actualCopper!==tx.requestedCopper&&<p className="text-[10px] text-amber-300">Solicitado: {tx.requestedCopper} cobre</p>}
    </article>})}
   </div>
  </div></div>,document.body);
}
