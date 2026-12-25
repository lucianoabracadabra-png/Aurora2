import React,{useState} from 'react';
import {CurrencyPanel,CurrencyAmounts} from '../inventory/CurrencyPanel';
import {CurrencyMoveModal,CurrencyHistoryModal} from '../inventory/CurrencyModals';
import {Modal} from '../ui/Modal';
import {ArrowUp,Plus} from 'lucide-react';
import {headquartersCopper,type Headquarters} from '../../utils/headquarters';
import {formatExpValue} from '../../utils/headquartersProjects';
import {copperValue,splitCopper} from '../../utils/currency';
import type {HQResourceAction} from '../../utils/headquartersWorkspace';
import type {AuthSession} from '../../services/storageApi';
type Props={q:Headquarters;actor:AuthSession;gm:boolean;locked:boolean;persisted:boolean;wallet?:number;move:(action:HQResourceAction)=>Promise<void>;deposit:(amount:number,reason:string,id:string)=>Promise<void>};
export function HeadquartersTreasury({q,actor,gm,locked,persisted,wallet,move,deposit}:Props){
 const [open,setOpen]=useState(false),[history,setHistory]=useState(false),[type,setType]=useState<'income'|'expense'>('income');
 const [gold,setGold]=useState<number|''>(''),[silver,setSilver]=useState<number|''>(''),[copper,setCopper]=useState<number|''>('');
 const [reason,setReason]=useState(''),[name,setName]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false),[requestId,setRequestId]=useState('');
 const total=headquartersCopper(q),amount=copperValue({gold:gold||0,silver:silver||0,copper:copper||0});
 const begin=()=>{setType('income');setGold('');setSilver('');setCopper('');setReason('');setName('');setError('');setRequestId(crypto.randomUUID());setOpen(true)};
 const submit=async()=>{if(busy||locked)return;setBusy(true);setError('');try{if(gm)await move({kind:'money',delta:type==='income'?amount:-amount,reason,name:name.trim()||undefined});else await deposit(amount,reason,requestId);setOpen(false)}catch(ex){setError(ex instanceof Error?ex.message:'Movimentação não confirmada.')}finally{setBusy(false)}};
 return <>
  <CurrencyPanel id="hq-treasury" title="Cofre" normalizedCurrency={splitCopper(total)} readonly={locked||(!gm&&actor.role!=='player')} onMove={begin} onHistory={()=>setHistory(true)} moveLabel={gm?'Movimentar cofre':'Depositar no cofre'}/>
  <CurrencyMoveModal isOpen={open} onClose={()=>setOpen(false)} normalizedCurrency={splitCopper(total)} title={gm?'Movimentar cofre':'Depositar no cofre'} balanceLabel="Saldo atual do cofre" moveOpType={type} onToggleOpType={()=>setType(t=>t==='income'?'expense':'income')} moveGold={gold} setMoveGold={setGold} moveSilver={silver} setMoveSilver={setSilver} moveCopper={copper} setMoveCopper={setCopper} moveReason={reason} setMoveReason={setReason} incomeOnly={!gm} maxAmount={gm?(type==='expense'?total:undefined):wallet} busy={busy} error={error} confirmDisabled={locked||(!gm&&(!persisted||wallet===undefined))} onConfirm={()=>void submit()} extra={gm?<label className="flex flex-col gap-1 text-xs text-white/60">{type==='income'?'Quem depositou (aporte externo)':'Responsável pela despesa'}<input maxLength={80} disabled={busy} placeholder={actor.name||actor.username} value={name} onChange={e=>setName(e.target.value)} className="w-full rounded-xl border border-white/10 bg-black/40 p-2.5 text-slate-100"/><span className="text-[10px] text-white/40">Em branco: {actor.name||actor.username}. Ou informe um NPC.</span></label>:<div className="space-y-2"><p className="text-xs text-white/60">Da sua bolsa · {actor.name||actor.username}</p>{wallet!==undefined?<CurrencyAmounts amount={splitCopper(wallet)}/>:<p className="text-xs text-amber-300">Bolsa não confirmada.</p>}{!persisted&&<p className="text-xs text-amber-300">O mestre precisa ativar a ficha do QG antes do primeiro depósito.</p>}</div>}/>
  <CurrencyHistoryModal isOpen={history} onClose={()=>setHistory(false)} history={q.treasuryHistory}/>
 </>;
}
export function HQGrantExp({q,locked,grant}:{q:Headquarters;locked:boolean;grant:(action:HQResourceAction)=>Promise<void>}){
 const [open,setOpen]=useState(false),[amount,setAmount]=useState<number|''>(''),[reason,setReason]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const submit=async()=>{if(locked||busy||!amount)return;setBusy(true);setError('');try{await grant({kind:'xp',amount,reason});setOpen(false)}catch(e){setError(e instanceof Error?e.message:'EXP não confirmado.')}finally{setBusy(false)}};
 return <><button type="button" disabled={locked} className="min-h-10 rounded-xl border border-violet-400/30 bg-violet-500/10 text-violet-200 px-3 flex items-center justify-center gap-1 text-sm disabled:opacity-40 cursor-pointer" onClick={()=>{setAmount('');setReason('');setError('');setOpen(true)}}><Plus size={16}/> EXP</button>
 <Modal isOpen={open} onClose={()=>{if(!busy)setOpen(false)}} title="Conceder EXP ao QG" icon={<ArrowUp size={18}/>} theme="violet" footer={<button type="button" disabled={locked||busy||!amount||typeof amount!=='number'||!Number.isFinite(amount)||amount<=0} className="w-full min-h-11 rounded-xl bg-violet-500/25 border border-violet-400/40 text-violet-200 font-semibold disabled:opacity-40 cursor-pointer" onClick={()=>void submit()}>{busy?'Gravando…':'Confirmar EXP'}</button>}>
  <div className="space-y-3"><p className="text-sm text-violet-200">EXP atual: {formatExpValue(q.xp??0)}</p><label className="block text-xs text-white/65">EXP a conceder<input aria-label="EXP a conceder" type="number" step="0.01" min={0.01} placeholder="0" value={amount} disabled={busy} onChange={e=>setAmount(e.target.value===''?'':Number(e.target.value))} className="block w-full rounded-xl p-2 border border-white/10 bg-black/40 mt-1 text-base"/></label><label className="block text-xs text-white/65">Motivo<input maxLength={200} disabled={busy} value={reason} onChange={e=>setReason(e.target.value)} className="block w-full rounded-xl p-2 border border-white/10 bg-black/40 mt-1"/></label>{error&&<p role="alert" className="text-xs text-rose-300">{error}</p>}</div>
 </Modal></>;
}
