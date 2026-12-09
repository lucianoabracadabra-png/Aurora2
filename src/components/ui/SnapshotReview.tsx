import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Modal} from './Modal';
import {FeedbackState} from './FeedbackState';
import {diffSnapshots,resolveSnapshots,type JsonValue,type Choice} from '../../utils/snapshotDiff';
export type ReviewRemote={payload:JsonValue;revision:string};
type Props={isOpen:boolean;onClose:()=>void;local:JsonValue;localRevision:string|null;loadRemote:()=>Promise<ReviewRemote>;onApply:(payload:JsonValue,revision:string)=>Promise<void>|void};
const format=(x:JsonValue|undefined)=>x===undefined?'Campo ausente':JSON.stringify(x,null,2);
export function SnapshotReview({isOpen,onClose,local,localRevision,loadRemote,onApply}:Props){
 const [remote,setRemote]=useState<ReviewRemote|null>(null),[choices,setChoices]=useState<Record<string,Choice>>({}),[error,setError]=useState(''),[busy,setBusy]=useState(false),[attempt,setAttempt]=useState(0);
 const loader=useRef(loadRemote);loader.current=loadRemote;
 useEffect(()=>{if(!isOpen)return;let current=true;setRemote(null);setChoices({});setError('');loader.current().then(r=>{if(current)setRemote(r)}).catch(()=>{if(current)setError('Não foi possível confirmar a versão remota. Nenhuma alteração foi enviada.')});return()=>{current=false}},[isOpen,attempt]);
 const diffs=useMemo(()=>remote?diffSnapshots(local,remote.payload):[],[local,remote]);
 const remaining=diffs.filter(d=>!choices[d.id]).length;
 const apply=async()=>{if(!remote||remaining||busy)return;setBusy(true);setError('');try{await onApply(resolveSnapshots(local,remote.payload,choices),remote.revision)}catch(e){setError(e instanceof Error?e.message:'A reconciliação não foi confirmada.')}finally{setBusy(false)}};
 return <Modal isOpen={isOpen} onClose={()=>{if(!busy)onClose()}} title="Revisar divergências" subtitle="Nenhuma escolha é automática. Arrays são tratados como um conjunto." theme="amber" maxWidth="3xl" footer={<div className="flex flex-wrap w-full gap-2 items-center"><button type="button" className="cosmic-review-button" disabled={busy} onClick={onClose}>Cancelar</button><span className="flex-1 text-xs text-slate-300" role="status">{remote?remaining+' escolhas pendentes':'Aguardando leitura remota'}</span><button type="button" className="cosmic-review-button cosmic-review-primary" disabled={!remote||remaining>0||busy} onClick={()=>void apply()}>Confirmar reconciliação</button></div>}>
  {error&&<FeedbackState kind="error" title={error} onRetry={()=>setAttempt(n=>n+1)}/>}
  {!remote&&!error&&<FeedbackState kind="loading" title="Consultando versão remota" skeleton/>}
  {remote&&<div className="space-y-3 min-w-0">
   <p className="text-xs text-slate-300">Rascunho: {localRevision??'sem revisão'} · Remoto: {remote.revision}. A confirmação usa esta revisão e será recusada se o servidor mudar novamente.</p>
   {diffs.length===0&&<FeedbackState kind="empty" title="Nenhuma divergência de conteúdo"/>}
   {diffs.map(d=><fieldset key={d.id} className="cosmic-review-field"><legend className="px-2 break-all text-xs font-semibold text-amber-200">{d.path.join(' › ')||'Snapshot completo'}</legend><div className="grid grid-cols-1 sm:grid-cols-2 gap-2 min-w-0">{(['local','remote'] as const).map(side=><label key={side} className={'cosmic-review-choice '+(choices[d.id]===side?'cosmic-review-selected':'')}><span className="flex items-center gap-2"><input type="radio" name={'diff-'+d.id} checked={choices[d.id]===side} onChange={()=>setChoices(prev=>({...prev,[d.id]:side}))}/>{side==='local'?'Usar local':'Usar remoto'}</span><pre tabIndex={0} className="cosmic-review-value">{format(d[side])}</pre></label>)}</div></fieldset>)}
  </div>}
 </Modal>
}
