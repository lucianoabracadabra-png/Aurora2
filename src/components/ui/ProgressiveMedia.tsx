import React,{useLayoutEffect,useRef,useState} from 'react';
import {isWebmMedia} from '../../utils/imageUpload';

type Props={src:string;fallbackSrc?:string;alt:string;className?:string;lazy?:boolean;color?:string;videoAllowed?:boolean};

/** Preserve the existing media box while its contents decode; try a fallback only once. */
export function ProgressiveMedia(props:Props) {
  return <MediaAttempt key={props.src+'|'+(props.fallbackSrc||'')} {...props}/>;
}
function MediaAttempt({src,fallbackSrc,alt,className='',lazy=true,color,videoAllowed=true}:Props) {
  const [url,setUrl]=useState(src);
  const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading');
  const ref=useRef<HTMLImageElement|HTMLVideoElement|null>(null);
  const video=videoAllowed&&isWebmMedia(url);
  const fail=()=>{
    if(fallbackSrc&&url!==fallbackSrc){setStatus('loading');setUrl(fallbackSrc);}
    else setStatus('error');
  };
  useLayoutEffect(()=>{
    const el=ref.current;
    if(el instanceof HTMLImageElement&&el.complete&&el.naturalWidth>0)setStatus('ready');
    else if(el instanceof HTMLVideoElement&&el.readyState>=2)setStatus('ready');
  },[url]);
  const mediaClass=className+' aurora-media-image';
  const style={opacity:status==='ready'?1:0};
  return <>
    {status!=='ready'&&<div aria-hidden="true" data-media-placeholder={status} className={'aurora-media-loading rounded-[inherit] '+(status==='loading'?'aurora-skeleton-block':'flex items-center justify-center text-white/60')} style={status==='error'?{background:color?'color-mix(in srgb,'+color+' 15%,#0b0816)':'#151120'}:undefined}>{status==='error'&&<div className="font-bold text-lg">{alt.trim().slice(0,1).toUpperCase()}</div>}</div>}
    {video?<video key={url} ref={el=>{ref.current=el}} src={url} aria-label={alt} autoPlay loop muted playsInline onLoadedData={()=>setStatus('ready')} onError={fail} className={mediaClass} style={style}/>:<img key={url} ref={el=>{ref.current=el}} src={url} alt={alt} loading={lazy?'lazy':'eager'} decoding="async" referrerPolicy="no-referrer" onLoad={()=>setStatus('ready')} onError={fail} className={mediaClass} style={style}/>}
  </>;
}
