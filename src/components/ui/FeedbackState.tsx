import React from 'react';
import {Button} from './Button';
type Props={kind:'loading'|'empty'|'error';title:string;detail?:string;onRetry?:()=>void;retryLabel?:string;skeleton?:boolean};
export function FeedbackState({kind,title,detail,onRetry,retryLabel='Tentar novamente',skeleton=false}:Props){
 return <div className={`cosmic-feedback ${kind==='error'?'cosmic-feedback-error':''}`} role={kind==='error'?'alert':'status'} aria-busy={kind==='loading'||undefined}>
 {kind==='loading'&&<><span className="cosmic-spinner" aria-hidden="true"/>{skeleton&&<div className="w-full max-w-sm flex flex-col gap-2" aria-hidden="true"><span className="cosmic-skeleton w-full"/><span className="cosmic-skeleton w-4/5"/><span className="cosmic-skeleton w-3/5"/></div>}</>}
 <strong>{title}</strong>{detail&&<p>{detail}</p>}{onRetry&&<Button onClick={onRetry} variant="secondary">{retryLabel}</Button>}</div>
}
