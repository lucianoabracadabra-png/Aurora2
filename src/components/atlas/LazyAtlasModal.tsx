import React,{lazy,Suspense,useEffect,useState} from 'react';
import type {AtlasModalProps} from './AtlasModal';
import {Modal} from '../ui/Modal';
import {FeedbackState} from '../ui/FeedbackState';
const AtlasModal=lazy(()=>import('./AtlasModal').then(module=>({default:module.AtlasModal})));
export function LazyAtlasModal(props:AtlasModalProps){
 const [visited,setVisited]=useState(props.isOpen);
 useEffect(()=>{if(props.isOpen)setVisited(true)},[props.isOpen]);
 if(!visited&&!props.isOpen)return null;
 return <Suspense fallback={props.isOpen?<Modal isOpen onClose={props.onClose} title="Atlas" theme="amber"><FeedbackState kind="loading" title="Carregando cartografia" skeleton onRetry={props.onClose} retryLabel="Cancelar"/></Modal>:null}><AtlasModal {...props}/></Suspense>
}
