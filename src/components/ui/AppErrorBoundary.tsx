import React from 'react';
import {FeedbackState} from './FeedbackState';
type Props={children:React.ReactNode};
export class AppErrorBoundary extends React.Component<Props,{failed:boolean;message:string}>{
 state={failed:false,message:''};
 static getDerivedStateFromError(error:Error){return {failed:true,message:error?.message||''}}
 componentDidCatch(error:Error,info:React.ErrorInfo){console.error('Aurora: render failure',error.name,error.message,info.componentStack)}
 render(){
  if(!this.state.failed)return this.props.children;
  return (
   <main className="min-h-[100dvh] bg-[#050508] text-slate-100 flex items-center justify-center p-4">
    <section className="w-full max-w-md cosmic-dialog-panel border rounded-2xl flex flex-col">
     <FeedbackState
      kind="error"
      title="Não foi possível exibir o Aurora."
      detail="Recarregar a página pode descartar alterações ainda não salvas. Nenhum dado do servidor será apagado por esta ação."
      retryLabel="Recarregar página"
      onRetry={()=>window.location.reload()}
     />
     <div className="px-5 pb-4 flex items-center justify-center">
      <button
       type="button"
       onClick={()=>{
        try{
         localStorage.removeItem('arcana_auth_session');
         localStorage.removeItem('arcana_is_gm_view');
         localStorage.removeItem('arcana_active_character_id');
         localStorage.removeItem('arcana_campaign_workspace_v1');
        }catch{}
        window.location.reload();
       }}
       className="text-[11px] text-white/50 hover:text-white/85 underline underline-offset-4 cursor-pointer transition-colors"
      >
       Limpar sessão local e reabrir
      </button>
     </div>
    </section>
   </main>
  );
 }
}

