import {ToolSkeleton} from './LoadingSkeletons';
import React from 'react';
import {Button} from './Button';
type Props={kind:'loading'|'empty'|'error';title:string;detail?:string;onRetry?:()=>void;retryLabel?:string;skeleton?:boolean};
export function FeedbackState({kind,title,detail,onRetry,retryLabel='Tentar novamente',skeleton=false}:Props){
 return <div className={`cosmic-feedback ${kind==='error'?'cosmic-feedback-error':''}`} role={kind==='error'?'alert':'status'} aria-busy={kind==='loading'||undefined}>
 {kind==='loading'&&(skeleton?<ToolSkeleton title={title}/>:<span className="cosmic-spinner" aria-hidden="true"/>)}
 <strong>{title}</strong>{detail&&<p>{detail}</p>}{onRetry&&<Button onClick={onRetry} variant="secondary">{retryLabel}</Button>}</div>
}
