import React from 'react';
export function SyncDraftBanner({message,onRestore,onDiscard,payload,blocked=false,filename='aurora-rascunho.json'}:{message:string;onRestore:()=>void;onDiscard?:()=>void;payload?:unknown;blocked?:boolean;filename?:string}){
 const exportDraft=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download=filename;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 return <section className="cosmic-sync-alert" role="status"><span>{message}</span><div className="cosmic-sync-actions"><button type="button" disabled={blocked} onClick={onRestore}>Restaurar / sincronizar</button>{payload!==undefined&&<button type="button" onClick={exportDraft}>Exportar rascunho</button>}{onDiscard&&<button type="button" disabled={blocked} onClick={onDiscard}>Descartar</button>}</div></section>
}
