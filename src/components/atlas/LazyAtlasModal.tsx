import React,{lazy} from 'react';
import type {AtlasModalProps} from './AtlasModal';
import {DeferredDialog} from '../ui/DeferredDialog';
const AtlasModal=lazy(()=>import('./AtlasModal').then(module=>({default:module.AtlasModal})));
export function LazyAtlasModal(props:AtlasModalProps){
 return <DeferredDialog open={props.isOpen} onClose={props.onClose} title="Atlas" theme="amber"><AtlasModal {...props}/></DeferredDialog>
}
