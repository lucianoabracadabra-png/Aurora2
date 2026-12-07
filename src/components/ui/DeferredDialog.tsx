import React,{Suspense,useEffect,useState} from 'react';
import {Modal} from './Modal';
import {FeedbackState} from './FeedbackState';
type Props={open:boolean;onClose:()=>void;title:string;children:React.ReactNode;theme?:'violet'|'rose'|'cyan'|'emerald'|'amber'};
class ChunkBoundary extends React.Component<{children:React.ReactNode;fallback:React.ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?this.props.fallback:this.props.children}
}
// Preserve local filters after the first visit; never mount a heavy tool before requested.
export function DeferredDialog({open,onClose,title,children,theme='violet'}:Props){
 const [visited,setVisited]=useState(open);
 useEffect(()=>{if(open)setVisited(true)},[open]);
 if(!visited&&!open)return null;
 return <ChunkBoundary fallback={open?<Modal isOpen onClose={onClose} title={title} theme={theme}><FeedbackState kind="error" title="Não foi possível carregar a ferramenta" detail="Feche a janela. Se o problema persistir, exporte eventuais rascunhos e recarregue a aplicação."/></Modal>:null}>
 <Suspense fallback={open?<Modal isOpen onClose={onClose} title={title} theme={theme}><FeedbackState kind="loading" title={'Carregando '+title.toLowerCase()} skeleton/></Modal>:null}>{children}</Suspense>
 </ChunkBoundary>
}

/** A chunk loaded inside an existing dialog, preserving the parent focus trap. */
export function DeferredContent({title,children}:{title:string;children:React.ReactNode}){
 return <ChunkBoundary fallback={<FeedbackState kind="error" title="Não foi possível carregar o formulário" detail="Seu rascunho permanece local. Feche o formulário, exporte o rascunho e recarregue a aplicação."/>}><Suspense fallback={<FeedbackState kind="loading" title={'Carregando '+title.toLowerCase()} skeleton/>}>{children}</Suspense></ChunkBoundary>
}
