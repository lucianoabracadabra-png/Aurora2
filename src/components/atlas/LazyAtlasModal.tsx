import React from 'react';
import type {AtlasModalProps} from './AtlasModal';
import {DeferredDialog} from '../ui/DeferredDialog';
import {lazyWithRetry} from '../../utils/lazyWithRetry';
const AtlasModal=lazyWithRetry(()=>import('./AtlasModal').then(module=>({default:module.AtlasModal})),'/src/components/atlas/AtlasModal.tsx','AtlasModal');
export function LazyAtlasModal(props:AtlasModalProps){
 return <DeferredDialog open={props.isOpen} onClose={props.onClose} title="Atlas" theme="amber"><AtlasModal {...props}/></DeferredDialog>
}
