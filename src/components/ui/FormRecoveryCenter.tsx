import {useEffect,useState} from 'react';
import {Modal} from './Modal';
import {downloadFormDraft,formDraftJournal,FORM_DRAFT_PREFIX,type ScopedDraftExport} from '../../utils/formDraftJournal';
const label=(slot:string)=>slot==='inventory:create'?'Criação de item':slot==='ability:create'?'Criação de habilidade':slot.startsWith('inventory:edit:')?'Edição de item':slot.startsWith('ability:edit:')?'Edição de habilidade':slot;
function summary(record:ScopedDraftExport){try{const x=JSON.parse(record.raw)?.value;return String(x?.newItemName??x?.item?.name??x?.fields?.name??'').slice(0,160)}catch{return 'Registro não interpretável'}}
export function FormRecoveryCenter({open,onClose,scope}:{open:boolean;onClose:()=>void;scope:string|undefined}){
 const [entries,setEntries]=useState<ScopedDraftExport[]>([]);
 useEffect(()=>{if(!open)return;const refresh=()=>setEntries(formDraftJournal.listScope(scope));refresh();const onStorage=(e:StorageEvent)=>{if(e.key===null||e.key.startsWith(FORM_DRAFT_PREFIX))refresh()};window.addEventListener('storage',onStorage);return()=>window.removeEventListener('storage',onStorage)},[open,scope]);
 return <Modal isOpen={open} onClose={onClose} title="Central de recuperação local" subtitle="Rascunhos de formulários desta conta e ficha" theme="amber">
 <div className="flex flex-col gap-3 text-xs">
 <p className="text-slate-300">Nenhum registro desta lista é aplicado automaticamente à ficha. Os arquivos exportados são cópias locais para revisão, inclusive de itens ou habilidades que deixaram de existir.</p>
 <button type="button" className="rounded-lg border border-white/15 px-3 py-2 text-amber-200" onClick={()=>setEntries(formDraftJournal.listScope(scope))}>Atualizar lista</button>
 {entries.length===0?<p role="status" className="text-slate-400">Nenhum rascunho local encontrado para esta ficha.</p>:<>
 <button type="button" className="rounded-lg border border-amber-500/30 px-3 py-2 text-amber-200" onClick={()=>downloadFormDraft({version:1,records:entries},'aurora-formularios-recuperacao.json')}>Exportar todos os rascunhos</button>
 {entries.map(e=><article key={e.key} className="rounded-xl border border-white/10 p-3 flex flex-col gap-1">
 <strong className="text-amber-200">{label(e.slot)}{summary(e)?' — '+summary(e):''}</strong>
 <span className="text-slate-400">{e.updatedAt?new Date(e.updatedAt).toLocaleString('pt-BR'):'Data não confirmada'} · {e.durable?'Salvo localmente':'Somente em memória'}</span>
 <button type="button" className="self-start underline text-amber-300" onClick={()=>downloadFormDraft({version:1,records:[e]},'aurora-formulario-recuperacao.json')}>Exportar versão</button>
 </article>)}</>}
 </div></Modal>
}
