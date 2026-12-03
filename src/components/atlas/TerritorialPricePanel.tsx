import React,{useState} from 'react';
import {priceQuote} from '../../data/territorialPrice';
import {SYSTEM_TIER_LABELS,type SystemTier} from '../../data/worldScale';
export function TerritorialPricePanel(){
 const [base,setBase]=useState('100'),[r,setR]=useState<SystemTier>(4),[c,setC]=useState<SystemTier>(4),[s,setS]=useState<SystemTier>(4);
 const result=base.trim()===''?null:priceQuote(Number(base),{region:r,city:c,structure:s});
 const field=(label:string,v:SystemTier,set:(n:SystemTier)=>void)=><label>{label}<select value={v} onChange={e=>set(Number(e.target.value) as SystemTier)}>{Object.keys(SYSTEM_TIER_LABELS).map(k=><option key={k} value={k}>{k} · {Number(k)===4?'neutro':Number(k)<4?'mais barato':'mais caro'}</option>)}</select></label>;
 return <div><h3>Simulação de preço territorial</h3><p className="atlas-meta">Modelo aditivo proposto, por produto: 4 neutro; cada ponto equivale a 10%. Capacidade e pressão de preço são eixos distintos.</p><div className="chronology-controls"><label>Preço-base<input type="number" min="0" step="0.01" value={base} onChange={e=>setBase(e.target.value)}/></label>{field('Pressão regional',r,setR)}{field('Pressão urbana adicional',c,setC)}{field('Pressão da estrutura adicional',s,setS)}</div><output className="chronology-result" aria-live="polite">{result?`${result.price.toLocaleString('pt-BR',{maximumFractionDigits:2})} · variação ${result.totalPercent}%`:'Informe um preço-base válido.'}</output></div>
}
