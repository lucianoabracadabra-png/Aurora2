import React from 'react';
import { Sparkles } from 'lucide-react';
import { Modal } from './Modal';
import '../../styles/login-motion.css';

type Theme = 'violet' | 'rose' | 'cyan' | 'emerald' | 'amber';
export function Skeleton({className = ''}: {className?: string}) {
  return <div className={'aurora-skeleton-block ' + className} aria-hidden="true"/>;
}
function Lines({count=3}: {count?:number}) {
  return <div className="flex flex-col gap-2 min-w-0 flex-1">{Array.from({length:count},(_,i)=><Skeleton key={i} className={i===0?'w-3/5 h-3':i%2===0?'w-4/5 h-2':'w-full h-2'}/>)}</div>;
}
function Surface({children}: {children:React.ReactNode}) {
  return <div className="aurora-skeleton-surface">{children}</div>;
}
export function LoginCampaignSkeleton() {
  return <div role="status" aria-label="Carregando campanhas" aria-busy="true" className="aurora-login-campaigns w-full max-w-4xl flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
    {[0,1].map(i=><div key={i} className="aurora-skeleton-surface flex items-center gap-3 py-2.5! w-[min(270px,85vw)]"><Skeleton className="w-7 h-7 rounded-full! shrink-0"/><Lines count={2}/><Skeleton className="w-7 h-6 shrink-0"/></div>)}
  </div>;
}
export function LoginCardsSkeleton() {
  return <div role="status" aria-label="Carregando personagens" aria-busy="true" className="aurora-login-cards flex flex-col items-center w-full min-w-0">
    <Skeleton className="w-48 h-3"/>
    <div className="aurora-login-carousel-viewport overflow-hidden! cursor-default! flex justify-center">
      <div className="flex shrink-0 gap-[var(--carousel-gap)]">
        {Array.from({length:9},(_,i)=><div key={i} className="aurora-login-carousel-card aurora-skeleton-surface aspect-[3/4] rounded-[1.75rem]! flex flex-col justify-end items-center gap-2 relative overflow-hidden"><Skeleton className="absolute inset-0 rounded-[inherit]!"/><div className="relative flex flex-col items-center gap-2 w-full pb-3"><Skeleton className="w-3/4 h-4"/><Skeleton className="w-1/2 h-2.5"/></div></div>)}
      </div>
    </div>
  </div>;
}
export function LoginPageSkeleton() {
  return <div className="aurora-loading-entry min-h-screen text-slate-100 font-sans overflow-x-clip">
    <main className="aurora-login-main flex flex-col items-center w-full min-w-0">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 flex flex-col items-center">
        <div className="aurora-login-brand flex flex-col justify-center items-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-violet-500/15 border border-violet-400/40 flex items-center justify-center text-violet-200 mb-3"><Sparkles size={26}/></div>
          <h1 className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-200 via-white to-cyan-200 tracking-[0.18em] uppercase">Aurora</h1>
          <p className="text-sm sm:text-base text-violet-200/80 font-semibold tracking-wider mt-1.5">Magnum Opus - O bruxo</p>
        </div>
        <LoginCampaignSkeleton/>
      </div>
      <LoginCardsSkeleton/>
    </main>
  </div>;
}
export function WorkspaceSkeleton({variant='sheet', title, accentColor}: {variant?:'sheet'|'battle';title?:string;accentColor?:string}) {
  return <main data-aurora-loading={variant} role="status" aria-busy="true" aria-label={title || (variant==='sheet'?'Carregando ficha':'Carregando combate')} className="w-full max-w-lg mx-auto p-3 sm:p-5 flex flex-col gap-5 relative pb-28" style={accentColor?{ '--aurora-skeleton-accent':accentColor } as React.CSSProperties:undefined}>
    <Surface>
      <div className="flex items-center gap-2 mb-4"><Skeleton className="w-6 h-6 shrink-0"/><Skeleton className="h-3 w-28"/><Skeleton className="ml-auto w-6 h-3"/></div>
      {variant==='sheet'?<div className="flex gap-4 items-center"><Skeleton className="w-14 sm:w-16 aspect-[9/16] shrink-0 rounded-2xl!"/><Lines count={4}/></div>:<div className="grid grid-cols-3 gap-3">{Array.from({length:3},(_,i)=><Skeleton key={i} className="h-16"/>)}</div>}
    </Surface>
    <Surface>
      <Skeleton className="w-32 h-3 mb-4"/>
      {variant==='sheet'?<div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{Array.from({length:6},(_,i)=><div className="aurora-skeleton-inset flex flex-col items-center gap-3" key={i}><Skeleton className="w-16 max-w-full h-3"/><Skeleton className="w-10 h-9"/></div>)}</div>:<div className="flex flex-col gap-3">{Array.from({length:4},(_,i)=><div className="aurora-skeleton-inset flex gap-3 items-center" key={i}><Skeleton className="w-12 h-12 shrink-0 rounded-xl!"/><Lines count={2}/><Skeleton className="w-12 h-7 shrink-0"/></div>)}</div>}
    </Surface>
    <Surface><Skeleton className="w-28 h-3 mb-4"/><div className="grid grid-cols-2 gap-3">{Array.from({length:4},(_,i)=><Skeleton key={i} className="h-12"/>)}</div></Surface>
  </main>;
}
export function ToolSkeleton({title='Carregando ferramenta'}: {title?:string}) {
  const map=/atlas|região|origem|cartograf/i.test(title);
  const form=/senha|registro|conta|login|excluir|renome|criação|adicionar/i.test(title);
  return <div data-aurora-loading="tool" role="status" aria-busy="true" aria-label={title} className="flex flex-col gap-3 w-full py-1">
    {map?<><Skeleton className="h-10 w-full"/><Skeleton className="w-full aspect-[4/3] rounded-2xl!"/><Lines count={2}/></>:form?<><Surface><Lines count={2}/></Surface>{[0,1].map(i=><div key={i} className="flex flex-col gap-2"><Skeleton className="w-28 h-3"/><Skeleton className="w-full h-11"/></div>)}<Skeleton className="w-full h-11 mt-2"/></>:<>
      <div className="grid grid-cols-2 gap-2"><Skeleton className="h-10"/><Skeleton className="h-10"/></div>
      {Array.from({length:3},(_,i)=><Surface key={i}><div className="flex gap-3 items-center"><Skeleton className="w-10 h-10 shrink-0"/><Lines count={2}/><Skeleton className="w-9 h-7 shrink-0"/></div></Surface>)}
    </>}
  </div>;
}
export function DialogLoading({title,onClose,theme='violet',accentColor}: {title:string;onClose:()=>void;theme?:Theme;accentColor?:string}) {
  return <Modal isOpen onClose={onClose} title={title} theme={theme} accentColor={accentColor}><ToolSkeleton title={'Carregando '+title.toLowerCase()}/></Modal>;
}
