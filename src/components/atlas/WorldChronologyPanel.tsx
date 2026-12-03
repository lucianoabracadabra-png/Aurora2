import React, {useState} from 'react';
import { WORLD_CALENDARS, WORLD_EVENT_SCALE, THIRD_TEMPLE_END_CIVIL_YEAR, TORMENTA_CHRONOLOGY, convertCalendarYear } from '../../data/worldChronology';

export function WorldChronologyPanel(){
  const [era,setEra]=useState('all'),[kind,setKind]=useState('all'),[query,setQuery]=useState(''),[showScenario,setShowScenario]=useState(false);
  const [from,setFrom]=useState('tormenta'),[to,setTo]=useState('civil'),[year,setYear]=useState(String(TORMENTA_CHRONOLOGY.currentYear)),[a,setA]=useState(''),[b,setB]=useState('');
  const kinds=[...new Set(WORLD_EVENT_SCALE.events.map(e=>e.kind))];
  const filtered=WORLD_EVENT_SCALE.events.filter(e=>(era==='all'||e.era===era)&&(kind==='all'||e.kind===kind)&&`${e.title} ${e.description}`.toLocaleLowerCase('pt-BR').includes(query.trim().toLocaleLowerCase('pt-BR')));
  const name=(id:string)=>WORLD_CALENDARS.find(c=>c.id===id)?.name??id;
  const integer=(s:string)=>s.trim()!==''&&Number.isSafeInteger(Number(s));
  let result:number|null=null;
  if(integer(year)&&(from===to||(integer(a)&&integer(b))))try{result=from===to?Number(year):convertCalendarYear(Number(year),Number(a),Number(b))}catch{}
  return <article className="atlas-article chronology-panel">
    <h2>Cronologia universal</h2><p className="atlas-lead">Eventos, eras e calendários do mundo conhecido.</p>
    <p>Fim do Terceiro Templo: ano civil {THIRD_TEMPLE_END_CIVIL_YEAR}. Presente da campanha: Tormenta {TORMENTA_CHRONOLOGY.currentYear}. Não há sincronização homologada entre ambos.</p>
    <section className="atlas-article-section"><h3>Templos · limites e ruptura</h3><p className="atlas-meta">Regra ordinária: início inclusivo e fim exclusivo entre filtros. Exceção: T3 foi rompido sem término do filtro III. Civil 1537 abre a Era da Tormenta no Corpus; o calendário civil continua. O mistério cosmológico permanece.</p>{WORLD_EVENT_SCALE.templeIntervals.map(t=>{const start=WORLD_EVENT_SCALE.events.find(e=>e.id===t.startEventId);const end=WORLD_EVENT_SCALE.events.find(e=>e.id===t.endEventId);return <details key={t.id} className="atlas-editorial"><summary>{WORLD_EVENT_SCALE.eras.find(e=>e.id===t.id)?.name}</summary><p>{start?.title} → {end?.title}</p><p>{t.endFilterStatus}</p>{showScenario&&start?.scenarioYear!=null&&end?.scenarioYear!=null&&<p>Duração experimental: {(end.scenarioYear-start.scenarioYear).toLocaleString('pt-BR')} anos</p>}</details>})}<details className="atlas-editorial"><summary>Referências científicas e adaptação ficcional</summary>{WORLD_EVENT_SCALE.scientificReferences.map(s=><p key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.title} ↗</a> — {s.reference} {s.adaptation}</p>)}</details></section><section className="atlas-article-section"><h3>Calendários</h3>{WORLD_CALENDARS.map(c=><details key={c.id} className="atlas-editorial"><summary>{c.name}</summary><p>Época: {c.epoch}</p><p>{c.epochStatus}</p></details>)}</section>
    <section className="atlas-article-section"><h3>Linha do tempo · {filtered.length} eventos</h3>
      <div className="chronology-controls"><label>Busca<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Evento, entidade..."/></label><label>Era<select value={era} onChange={e=>setEra(e.target.value)}><option value="all">Todas</option>{WORLD_EVENT_SCALE.eras.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select></label><label>Categoria<select value={kind} onChange={e=>setKind(e.target.value)}><option value="all">Todas</option>{kinds.map(k=><option key={k}>{k}</option>)}</select></label></div>
      <label className="chronology-toggle"><input type="checkbox" checked={showScenario} onChange={e=>setShowScenario(e.target.checked)}/> Mostrar escala numérica experimental</label>
      {showScenario&&<p className="atlas-meta">{WORLD_EVENT_SCALE.note}</p>}
      <ol className="chronology-events">{filtered.map(e=><li key={e.id}><details><summary><span>{e.title}</span><small>{e.date}</small></summary><p>{e.description}</p><p className="atlas-meta">{e.status} · {WORLD_EVENT_SCALE.eras.find(x=>x.id===e.era)?.name}</p>{showScenario&&<p>U experimental: {e.scenarioYear===null?'sem âncora':e.scenarioYear.toLocaleString('pt-BR')}</p>}</details></li>)}</ol>
      {!filtered.length&&<p role="status">Nenhum evento corresponde aos filtros.</p>}
    </section>
    <section className="atlas-article-section"><h3>Conversor de calendários</h3><p className="atlas-meta">Conversão aritmética em anos inteiros. Para calendários diferentes, informe dois anos que representem o mesmo instante. Nenhum vínculo é preenchido automaticamente.</p>
      <div className="chronology-controls"><label>Origem<select value={from} onChange={e=>{setFrom(e.target.value);setA('');setB('')}}>{WORLD_CALENDARS.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Destino<select value={to} onChange={e=>{setTo(e.target.value);setA('');setB('')}}>{WORLD_CALENDARS.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Ano a converter<input type="number" step="1" value={year} onChange={e=>setYear(e.target.value)}/></label>{from!==to&&<><label>Âncora em {name(from)}<input type="number" step="1" value={a} onChange={e=>setA(e.target.value)}/></label><label>Âncora em {name(to)}<input type="number" step="1" value={b} onChange={e=>setB(e.target.value)}/></label></>}</div>
      <output aria-live="polite" className="chronology-result">{result===null?'Informe anos inteiros e âncoras correspondentes.':`${result.toLocaleString('pt-BR')} · ${name(to)}${from===to?'':' (simulação, não cânone)'}`}</output>
    </section>
  </article>
}
