import type {DraftStatus} from '../../utils/formDraftJournal';
export function FormDraftNotice({status,onExport}:{status:DraftStatus;onExport:()=>void}){
 if(!status.count&&!status.unreadable)return null;
 return <div className="text-xs text-amber-200 bg-amber-500/5 border border-amber-500/20 rounded-lg p-2 flex flex-wrap items-center gap-2" role={status.durable&&!status.unreadable?'status':'alert'}>
 <span>{status.durable?'Rascunho salvo neste navegador.':'Rascunho apenas em memória: exporte antes de fechar ou recarregar.'}{status.count>1?' '+status.count+' versões locais preservadas; exporte para comparar.':''}{status.unreadable?' Há registros locais inválidos ou inacessíveis; não foram removidos.':''}</span>
 {status.count>0&&<button type="button" className="underline text-amber-300" onClick={onExport}>Exportar rascunhos</button>}
 </div>
}
