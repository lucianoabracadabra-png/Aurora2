import {MEREEN_TRADE_ROUTES,MEREEN_POSITION_PROPOSALS} from '../../data/mereenCycle06';
import React, {useId} from 'react';
import {ATLAS_REGIONAL_GEOMETRY} from '../../data/atlasRegionalGeometry';
import {MEREEN_MAP_AREAS,MEREEN_MAP_ANCHORS,MEREEN_OCCUPATION_LABEL,type MereenOccupation} from '../../data/mereenCartography';
const geo=ATLAS_REGIONAL_GEOMETRY.mereen_arikaue;
const land=geo.regions.filter(r=>r.zoneId!=='4');
const primordial=geo.regions.filter(r=>r.zoneId==='4');
const colors:Record<MereenOccupation,string>={ativa:'#264e3a',reocupada:'#195a80',ruina:'#a33e37',abandonada:'#79593c',referencia:'#695b8d'};
export function MereenRegionalMap({zoom,showRegions,showPlaces,showNames,occupation,onPlace,onAri,artistic=false,showTrade=false,showProposals=false}:{showTrade?:boolean;showProposals?:boolean;artistic?:boolean;zoom:number;showRegions:boolean;showPlaces:boolean;showNames:boolean;occupation:'todos'|MereenOccupation;onPlace:(id:string)=>void;onAri:()=>void}){
 const clipId=useId().replace(/:/g,'');
 return <svg viewBox={`0 0 ${geo.width} ${geo.height}`} className="absolute inset-0 w-full h-full select-none" role="group" aria-label={artistic?"Mereen, carta artística vetorial":"Mereen, mapa de ocupação pós-Tormenta, base aprovada"}>
 <defs><clipPath id={clipId}>{land.map(r=><path key={r.zoneId} d={r.path} clipRule="evenodd"/>)}</clipPath></defs>
 {artistic?<image href="/assets/atlas/mereen-artistic-base-v1.svg" width={geo.width} height={geo.height}/>:<><rect width={geo.width} height={geo.height} fill="#273d49"/>
 <g fill="#e4d6b4">{land.map(r=><path key={r.zoneId} d={r.path} fillRule="evenodd"/>)}</g></>}
 {showRegions&&<g clipPath={`url(#${clipId})`}>{MEREEN_MAP_AREAS.flatMap(a=>a.paths.map((d,i)=><path key={a.id+'-'+i} d={d} fill={a.color} fillOpacity={artistic ? .24 : 1} stroke="#eee1bc" strokeWidth={2}><title>{a.name} · limite indicativo</title></path>))}</g>}
 {primordial.map(r=><path key={r.zoneId} d={r.path} fill={artistic?"transparent":"#a5aa98"} stroke={artistic?"transparent":"#d9d7bd"} strokeWidth={1.5} fillRule="evenodd" role="button" tabIndex={0} aria-label="Consultar Ari-Ka-Uè" className="cursor-pointer" onClick={onAri} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onAri()}}}/>)}
 {!artistic&&<><text x={640} y={380} textAnchor="middle" fill="#263d3a" fontFamily="Georgia,serif" fontSize={21} pointerEvents="none">Ari-Ka-Uè</text>
 <text x={650} y={440} fontSize={17} fill="#e1e6d8" opacity={.8} textAnchor="middle" pointerEvents="none">Mar Interior</text></>}
 {showTrade&&<g pointerEvents="none">{MEREEN_TRADE_ROUTES.map(r=>{const points=r.placeIds.map(id=>MEREEN_MAP_ANCHORS.find(p=>p.id===id)).filter(Boolean).map(p=>`${p!.x},${p!.y}`).join(' ');return <polyline key={r.id} points={points} fill="none" stroke={r.mode==='marítimo'?'#36c7e4':r.mode==='terrestre'?'#a65320':'#a37be2'} strokeWidth={3} strokeDasharray="8 6" opacity={.8}><title>{r.name} · ligação esquemática</title></polyline>})}</g>}
 {showProposals&&MEREEN_POSITION_PROPOSALS.map(p=><g key={p.id} role="button" tabIndex={0} aria-label={p.id+' · posição proposta'} className="cursor-pointer" onClick={()=>onPlace(p.id)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onPlace(p.id)}}}><title>{p.rationale}</title><circle cx={p.x} cy={p.y} r={16} fill="transparent"/><circle cx={p.x} cy={p.y} r={10} fill="#2c1b45" stroke="#f5ceff" strokeWidth={2} strokeDasharray="3 2"/><text x={p.x} y={p.y+4} textAnchor="middle" fill="white" fontSize={12}>?</text></g>)}
 {showPlaces&&MEREEN_MAP_ANCHORS.filter(p=>occupation==='todos'||p.status===occupation).map(p=><g key={p.id} role="button" tabIndex={0} aria-label={p.name+' · '+MEREEN_OCCUPATION_LABEL[p.status]+' (base aprovada)'} className="cursor-pointer" onClick={()=>onPlace(p.id)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onPlace(p.id)}}}>
 <title>{p.name} · {MEREEN_OCCUPATION_LABEL[p.status]} · base aprovada</title>
 <circle cx={p.x} cy={p.y} r={15} fill="transparent"/>
 {p.status==='ruina'?<path d={`M${p.x-6} ${p.y-6}l12 12m-12 0l12 -12`} fill="none" stroke={colors[p.status]} strokeWidth={4}/>:p.status==='referencia'?<rect x={p.x-5} y={p.y-5} width={10} height={10} rx={1} fill={colors[p.status]} stroke="#fff3d4" strokeWidth={1.5}/>:<circle cx={p.x} cy={p.y} r={6} fill={colors[p.status]} stroke="#fff3d4" strokeWidth={1.8}/>}
 {showNames&&(zoom>=2||p.featured)&&<text x={p.x+9} y={p.y-9} fontFamily="Georgia,serif" fontSize={15} fontWeight={700} fill="#17212a" stroke="#fff1cc" strokeWidth={3} paintOrder="stroke" pointerEvents="none">{p.name}</text>}
 </g>)}
 {!artistic&&<g pointerEvents="none" fontFamily="Georgia,serif"><rect x={24} y={24} width={300} height={65} rx={8} fill="#e3d5ae"/><text x={40} y={52} fontSize={25} fontWeight={700} fill="#263c43">MEREEN</text><text x={40} y={73} fontSize={13} fill="#4a5554">Ocupação pós-Tormenta · V2</text></g>}
 </svg>
}
export function MereenMapLegend(){return <div className="atlas-layer-panel">{MEREEN_MAP_AREAS.map(a=><span key={a.id} className="inline-flex items-center gap-1.5"><i className="w-3 h-3 rounded-sm" style={{backgroundColor:a.color}}/>{a.name}</span>)}{Object.entries(colors).map(([k,c])=><span key={k} className="inline-flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-full" style={{backgroundColor:c}}/>{MEREEN_OCCUPATION_LABEL[k as MereenOccupation]}</span>)}</div>}
