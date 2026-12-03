import React,{useState} from 'react';
import {MEREEN_TRANSPORT_SEGMENTS,MEREEN_PORT_CANDIDATES,MEREEN_TRAVEL_ASSUMPTIONS,estimateTravel} from '../../data/mereenTransport06';
import {atlasPlaces} from '../../data/atlasTerritories';
const placeName=(id:string)=>atlasPlaces.find(p=>p.id===id)?.name??id;
export function MereenTransportPanel(){
 const value=MEREEN_TRAVEL_ASSUMPTIONS.kmPerPixel;
 const [kind,setKind]=useState('all'),[query,setQuery]=useState('');
 const valid=Number.isFinite(value)&&value>0;
 const rows=MEREEN_TRANSPORT_SEGMENTS.filter(s=>(kind==='all'||(kind==='secondary'?s.kind==='caminho-secundario':kind==='sea'?s.legs.some(l=>l.mode==='maritimo'):s.kind!=='caminho-secundario'&&!s.legs.some(l=>l.mode==='maritimo')))&&`${placeName(s.from)} ${placeName(s.to)}`.toLocaleLowerCase('pt-BR').includes(query.trim().toLocaleLowerCase('pt-BR')));
 return <div><p className="atlas-meta">Estimativa de deslocamento com registro cartográfico fixo de Mereen: 1 km/unidade nativa. Escala editorial, não levantamento geodésico.</p><div className="chronology-controls"><label>Tipo de ligação<select value={kind} onChange={e=>setKind(e.target.value)}><option value="all">Todas</option><option value="road">Estradas</option><option value="sea">Com travessia marítima</option><option value="secondary">Caminhos secundários</option></select></label><label>Localidade<input value={query} onChange={e=>setQuery(e.target.value)}/></label></div>
 {!valid&&<p role="status">Informe uma escala positiva.</p>}<p className="atlas-meta">{rows.length} ligações · {MEREEN_PORT_CANDIDATES.length} acessos portuários candidatos.</p>
 {rows.map(s=>{const est=valid?estimateTravel(s,value):null;return <details key={s.id} className="atlas-editorial"><summary>{placeName(s.from)} ↔ {placeName(s.to)} · {s.legs.some(l=>l.mode==='maritimo')?'travessia com acessos':s.kind}</summary><p>{est?`${est.km} km simulados · ${est.minDays}–${est.maxDays} dias · risco ${s.risk}/7`:!valid?'Escala inválida':'Trajeto contínuo não estabelecido'}</p><p>{s.riskReason}</p><p className="atlas-meta">Acessos às âncoras: {s.endpointOffsets.from??'—'} / {s.endpointOffsets.to??'—'} px, excluídos da estimativa.</p></details>})}
 {!rows.length&&<p role="status">Nenhuma ligação encontrada.</p>}<details className="atlas-editorial"><summary>Premissas dos deslocamentos</summary><p>Estrada: 20–35 km/dia; trilha: 12–22; mar: 60–120. Transbordo: 0,5–1,5 dia por acesso. Risco 1–7 é editorial, não probabilidade de encontro.</p></details></div>
}
