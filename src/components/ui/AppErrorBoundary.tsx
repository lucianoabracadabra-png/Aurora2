import React from 'react';
import {FeedbackState} from './FeedbackState';
type Props={children:React.ReactNode};
export class AppErrorBoundary extends React.Component<Props,{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(error:Error){console.error('Aurora: render failure',error.name)}
 render(){return this.state.failed?<main className="min-h-[100dvh] bg-[#050508] text-slate-100 flex items-center justify-center p-4"><section className="w-full max-w-md cosmic-dialog-panel border rounded-2xl"><FeedbackState kind="error" title="Não foi possível exibir o Aurora." detail="Recarregar a página pode descartar alterações ainda não salvas. Nenhum dado será apagado por esta ação." retryLabel="Recarregar página" onRetry={()=>window.location.reload()}/></section></main>:this.props.children}
}
