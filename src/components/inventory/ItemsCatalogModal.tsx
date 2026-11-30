import React, {useEffect,useMemo,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {ArrowLeft, BookOpen, Bookmark, Check, ChevronRight, Grid, Hammer, Library, List, Scale, Search, Shield, Sword, Table2, X, Package, FlaskConical, Database} from 'lucide-react';
import {useModalLayer} from '../../utils/modalStack';
import {EXCEL_SHEETS, type CatalogPresetAction, type ExcelSheetData} from '../../data/arsenalSpreadsheetData';
import {entries, byId, concepts, conflicts, entryForRow, getValue, matches, normalize, related, SECTIONS, SHEET_SECTIONS, type Entry, type Section} from '../../data/arsenalEditorialIndex';
import {RESTORED_SHEETS, PA_MANUAL, PA_SOURCE} from '../../data/arsenalRecoveredDocs';
import {SOURCE_RECORDS,SOURCE_META} from '../../data/arsenalSourceRecords';
import './arsenalEditorial.css';
export interface ItemsCatalogModalProps {
  isOpen:boolean; onClose:()=>void; readonly?:boolean; onUseCatalogEntry:(action:CatalogPresetAction)=>void;
}
type View='Lista'|'Galeria'|'Tabela'|'Ficha';
const sectionIcons={Equipamentos:Sword,Forja:Hammer,Regras:BookOpen,Laboratório:FlaskConical,Documentação:Database};
const docSections:Record<string,Section>={'Visao Geral':'Documentação','Auditoria':'Laboratório','Forja Exemplo':'Forja','Simulador':'Laboratório','Fontes':'Documentação','Questões Abertas':'Documentação','Forja do Zero':'Forja'};
const storageKey='aurora.arsenal.editorial.v2';
function loadPrefs(){try{return JSON.parse(localStorage.getItem(storageKey)||'{}')}catch{return {}}}
const asText=(x:unknown):string=>x==null?'Não informado':typeof x==='boolean'?(x?'Sim':'Não'):String(x);
const pretty=(s:string)=>s.replace(/_/g,' ').replace(/\bpa\b/gi,'PA').replace(/\bap\b/gi,'AP').replace(/^./,x=>x.toUpperCase());
const isUrl=(s:string)=>/^https?:\/\//i.test(s);
function Glyph({category}:{category:string}){const I=category==='Armas'?Sword:category==='Armaduras'||category==='Escudos'?Shield:category==='Traços'||category==='Compêndio'?BookOpen:category==='Materiais e extras'?Hammer:Package;return <I size={30} strokeWidth={1.2} aria-hidden="true"/>}
function Status({value}:{value:string}){return <span className="ars-status" data-status={/pendente|a definir/i.test(value)?'pending':/proposta|provis|legad/i.test(value)?'draft':/aprovado|confirmado|definida/i.test(value)?'approved':'reference'}>{value}</span>}
function Value({value}:{value:string}){return isUrl(value)?<a href={value} target="_blank" rel="noreferrer">{value}</a>:<>{value||'—'}</>}
function RichValue({value,onConcept}:{value:string;onConcept:(id:string)=>void}){
  if(isUrl(value))return <Value value={value}/>;
  const lookup=concepts.filter(c=>c.name.length>3).sort((a,b)=>b.name.length-a.name.length);
  const parts=value.split(/(;\s*| · |\n)/);
  return <>{parts.map((p,i)=>{
    const exact=lookup.find(c=>normalize(c.name)===normalize(p));
    return exact?<button className="ars-link" key={i} onClick={()=>onConcept(exact.id)}>{p}</button>:<React.Fragment key={i}>{p}</React.Fragment>
  })}</>;
}
function Fields({data,onConcept}:{data:Record<string,unknown>;onConcept:(id:string)=>void}){
  return <dl className="ars-fields">{Object.entries(data).map(([k,v])=><div key={k}><dt>{pretty(k)}</dt><dd>{Array.isArray(v)?v.length?v.map((x,i)=><div key={i}>{typeof x==='object'&&x!==null?<Fields data={x as Record<string,unknown>} onConcept={onConcept}/>:<RichValue value={asText(x)} onConcept={onConcept}/>}</div>):'—':typeof v==='object'&&v!==null?<Fields data={v as Record<string,unknown>} onConcept={onConcept}/>:<RichValue value={asText(v)} onConcept={onConcept}/>}</dd></div>)}</dl>;
}
function SourceTable({sheet,query,onEntry,onUse,readonly}:{sheet:ExcelSheetData;query:string;onEntry:(id:string)=>void;onUse:(a:CatalogPresetAction)=>void;readonly:boolean}){
  const [hidden,setHidden]=useState<string[]>([]);
  const [sort,setSort]=useState<{idx:number;asc:boolean}|null>(null);
  const [showColumns,setShowColumns]=useState(false);
  const cols=sheet.columns.map((c,i)=>({...c,i})).filter(c=>c.i===0||!hidden.includes(c.key));
  const rows=useMemo(()=>{const list=sheet.rows.filter(r=>matches(r.cells.join(' '),query));if(!sort)return list;return [...list].sort((a,b)=>{const x=a.cells[sort.idx]||'',y=b.cells[sort.idx]||'';const nx=Number(x.replace(',','.')),ny=Number(y.replace(',','.'));return (x&&y&&Number.isFinite(nx)&&Number.isFinite(ny)?nx-ny:x.localeCompare(y,'pt-BR',{numeric:true}))*(sort.asc?1:-1)})},[sheet,query,sort]);
  const group=(label:string)=>/^(Swing|Thrust)/i.exec(label)?.[0]||(/Resistência|Durabilidade/i.test(label)?'Integridade':/Peso|Mãos|Família|Treino/i.test(label)?'Identidade':'');
  let groups:{label:string;span:number}[]=[];for(const c of cols){const g=group(c.label);if(groups.at(-1)?.label===g)groups[groups.length-1].span++;else groups.push({label:g,span:1})}
  return <section className="ars-table-section"><div className="ars-toolbar"><span>{rows.length} registros · {sheet.label}</span><button onClick={()=>setShowColumns(v=>!v)} aria-expanded={showColumns}>Colunas</button></div>
    {showColumns&&<div className="ars-column-picker">{sheet.columns.slice(1).map(c=><label key={c.key}><input type="checkbox" checked={!hidden.includes(c.key)} onChange={()=>setHidden(h=>h.includes(c.key)?h.filter(x=>x!==c.key):[...h,c.key])}/>{c.label}</label>)}</div>}
    <div className="ars-table-scroll" tabIndex={0} aria-label={'Tabela '+sheet.label}><table><thead><tr className="ars-group-head">{groups.map((g,i)=><th key={i} colSpan={g.span}>{g.label}</th>)}{!readonly&&<th/>}</tr><tr>{cols.map(c=><th key={c.key} scope="col" aria-sort={sort?.idx===c.i?(sort.asc?'ascending':'descending'):'none'}><button onClick={()=>setSort(s=>({idx:c.i,asc:s?.idx===c.i?!s.asc:true}))}>{c.label}{sort?.idx===c.i?(sort.asc?' ↑':' ↓'):''}</button></th>)}{!readonly&&<th>Ação</th>}</tr></thead><tbody>{rows.map(r=><tr key={r.id}>{cols.map(c=><td key={c.key} className={c.mono?'ars-number':''}>{c.i===0?<button className="ars-link" onClick={()=>{const e=entryForRow(sheet.id,r.id);if(e)onEntry(e.id)}}>{r.cells[c.i]||'—'}</button>:<Value value={r.cells[c.i]||''}/>}</td>)}{!readonly&&<td>{r.presetAction&&<button onClick={()=>onUse(r.presetAction!)}>Usar</button>}</td>}</tr>)}</tbody></table></div>{!rows.length&&<p className="ars-empty">Nenhum registro corresponde à pesquisa.</p>}</section>
}
function RawDoc({name}:{name:string}){const doc=RESTORED_SHEETS.find(d=>d.name===name);return doc?<article className="ars-paper"><h2>{name==='Visao Geral'?'Visão Geral':name}</h2><p className="ars-muted">Transcrição do CSV original · valores e exemplos documentados, não executáveis.</p><div className="ars-table-scroll"><table><tbody>{doc.rows.map(r=><tr key={r.line}><th scope="row">{r.line}</th>{r.cells.length?r.cells.map((v,i)=><td key={i}><Value value={v}/></td>):<td> </td>}</tr>)}</tbody></table></div></article>:null}
function Manual({onConcept}:{onConcept:(id:string)=>void}){return <article className="ars-paper"><h2>Manual de PA · V2.0</h2><p className="ars-muted">Documentação de referência. A calculadora existente não foi alterada.</p>{PA_MANUAL.split('\n').map((line,i)=>line.startsWith('#')?<h3 key={i}>{line.replace(/^#+\s*/,'')}</h3>:line.trim()?<p key={i} className={line.startsWith('|')?'ars-manual-row':''}>{line.replace(/\*\*/g,'').replace(/\x60/g,'')}</p>:null)}<details><summary>Gerador V2 — parâmetros e exemplos integrais</summary><Fields data={PA_SOURCE as Record<string,unknown>} onConcept={onConcept}/></details></article>}
function Inspector({entry,onConcept,onUse,readonly,favorite,onFavorite,compare,onCompare}:{entry:Entry;onConcept:(id:string)=>void;onUse:(a:CatalogPresetAction)=>void;readonly:boolean;favorite:boolean;onFavorite:()=>void;compare:boolean;onCompare:()=>void}){
  const sourceId=entry.records[0]?.row.id.slice((entry.records[0]?.sheet.id.length||0)+1).replace(/_\d+$/,'');
  const source=SOURCE_RECORDS.find(s=>s.id===sourceId)||SOURCE_RECORDS.find(s=>normalize(String(s.nome||''))===normalize(entry.name)&&entry.section==='Equipamentos');
  const rel=useMemo(()=>related(entry),[entry]);
  const action=entry.records.find(r=>r.row.presetAction)?.row.presetAction;
  const status=getValue(entry,'Status')||getValue(entry,'Estado')||String(source?.status||'');
  const description=String(source?.funcao_no_bruxo||source?.adaptacao_bruxo||getValue(entry,'Descrição mecânica')||getValue(entry,'Função')||getValue(entry,'Uso')||getValue(entry,'Efeito indicativo')||'');
  const srcImage=source?.imageUrl||source?.image_url;
  return <article className="ars-inspector"><header className="ars-item-head"><div className="ars-art">{typeof srcImage==='string'&&isUrl(srcImage)?<img src={srcImage} alt={entry.name} loading="lazy"/>:<Glyph category={entry.category}/>}</div><div className="ars-item-identity"><p className="ars-eyebrow">{entry.section} / {entry.category}</p><h2>{entry.name}</h2>{status&&<Status value={status}/>}<p>{description||'Registro de referência. Descrição editorial ou imagem ainda não documentada.'}</p></div><div className="ars-item-tools"><button aria-pressed={favorite} onClick={onFavorite} title="Favorito"><Bookmark fill={favorite?'currentColor':'none'} size={19}/></button><button aria-pressed={compare} onClick={onCompare} title="Comparar"><Scale size={19}/></button></div></header>
    <div className="ars-metrics">{['Qualidade ★','PA-base','Peso (kg)','Peso kg','Massa kg','Resistência','Resistência V2','Durabilidade','Cobertura'].map(label=>{const v=getValue(entry,label);return v?<div key={label}><span>{label}</span><strong>{v}</strong></div>:null})}</div>
    {entry.ruleText&&<section className="ars-paper"><h3>Regra · Compêndio Aurora</h3>{entry.ruleText.split('\n').map((l,i)=><p key={i}>{l.replace(/\*\*/g,'')}</p>)}</section>}
    {entry.records.map(({sheet,row})=><section className="ars-paper" key={row.id}><div className="ars-section-head"><h3>{sheet.label}{sheet.id==='perfis_cac'?' · '+row.cells[2]:sheet.id==='protecao_regional'?' · '+row.cells[2]:''}</h3><small>CSV V2</small></div><dl className="ars-fields">{sheet.columns.map((col,i)=><div key={col.key}><dt>{col.label}</dt><dd className={col.mono?'ars-number':''}><RichValue value={row.cells[i]||'—'} onConcept={onConcept}/>{/precis|cobertura|rompimento|penetração|\bAP\b/i.test(col.label)&&<span className="ars-context-links">{concepts.filter(c=>(/precis|cobertura/i.test(col.label)?c.id==='rule:cobertura_precisao':/romp|penetração/i.test(col.label)?normalize(c.name)=== ( /romp/i.test(col.label)?'rompimento':'penetracao'):/AP/i.test(col.label)?c.id==='rule:iniciativa_ap':c.id==='rule:armaduras')).map(c=><button key={c.id} className="ars-link" onClick={()=>onConcept(c.id)}>Regra ↗</button>)}</span>}</dd></div>)}</dl></section>)}
    {source&&<details className="ars-paper"><summary>Registro original completo · JSON V2</summary><Fields data={source} onConcept={onConcept}/></details>}
    {rel.length>0&&<section className="ars-paper"><h3>Relações documentais</h3><p className="ars-muted">Correspondências por termos presentes nas fontes; não implicam aplicação automática de efeitos.</p><div className="ars-related">{rel.map(r=><button key={r.id} onClick={()=>onConcept(r.id)}>{r.name}<small>{r.category}</small><ChevronRight size={14}/></button>)}</div></section>}
    {!readonly&&action&&<footer className="ars-inspector-footer"><button className="ars-primary" onClick={()=>onUse(action)}>Usar como arquétipo <ChevronRight size={18}/></button><small>Importação usa o preset original; campos exclusivamente referenciais continuam consultáveis aqui.</small></footer>}
  </article>
}
export const ItemsCatalogModal:React.FC<ItemsCatalogModalProps>=({isOpen,onClose,readonly=false,onUseCatalogEntry})=>{
  const [prefs]=useState(loadPrefs);
  const [section,setSection]=useState<Section>(SECTIONS.includes(prefs.section)?prefs.section:'Equipamentos');
  const [view,setView]=useState<View>(['Lista','Galeria','Tabela','Ficha'].includes(prefs.view)?prefs.view:'Lista');
  const [query,setQuery]=useState<string>(typeof prefs.query==='string'?prefs.query:'');
  const [category,setCategory]=useState<string>(typeof prefs.category==='string'?prefs.category:'Todos');
  const [filter,setFilter]=useState<string>(typeof prefs.filter==='string'?prefs.filter:'Todos');
  const [attribute,setAttribute]=useState<string>(typeof prefs.attribute==='string'?prefs.attribute:'');
  const [attributeValue,setAttributeValue]=useState<string>(typeof prefs.attributeValue==='string'?prefs.attributeValue:'');
  const [sheetId,setSheetId]=useState(typeof prefs.sheetId==='string'?prefs.sheetId:'cac_resumo');
  const [doc,setDoc]=useState('');
  const [selected,setSelected]=useState<string>(byId.has(prefs.selected)?prefs.selected:'');
  const [history,setHistory]=useState<string[]>([]);
  const [favorites,setFavorites]=useState<string[]>(Array.isArray(prefs.favorites)?prefs.favorites:[]);
  const [recent,setRecent]=useState<string[]>(Array.isArray(prefs.recent)?prefs.recent:[]);
  const [compare,setCompare]=useState<string[]>(Array.isArray(prefs.compare)?prefs.compare.filter((id:string)=>byId.has(id)).slice(0,4):[]);
  const [compareOpen,setCompareOpen]=useState(false);
  const [scope,setScope]=useState(['Todos','Favoritos','Recentes'].includes(prefs.scope)?prefs.scope:'Todos');
  const [mobileDetail,setMobileDetail]=useState(false);
  const listRef=useRef<HTMLElement>(null);
  const listScroll=useRef(0);
  const detailRef=useRef<HTMLElement>(null);
  const closeRef=useRef<HTMLButtonElement>(null);
  const {zIndex,isTopLayer}=useModalLayer(isOpen,90);
  useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify({section,view,query,favorites,recent,category,filter,attribute,attributeValue,sheetId,selected,compare,scope}))}catch{}},[section,view,query,favorites,recent,category,filter,attribute,attributeValue,sheetId,selected,compare,scope]);
  useEffect(()=>{if(!isOpen)return;const previous=document.activeElement as HTMLElement|null;closeRef.current?.focus();const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&isTopLayer()){e.stopPropagation();onClose()}if(e.key==='Tab'&&isTopLayer()){const root=closeRef.current?.closest('[role=dialog]');const nodes=Array.from(root?.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),summary,[tabindex="0"]')||[]).filter(n=>n.getClientRects().length);if(!nodes.length)return;const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};document.addEventListener('keydown',key);return()=>{document.removeEventListener('keydown',key);previous?.focus()}},[isOpen]);
  const visible=useMemo(()=>entries.filter(e=>(query.trim()||e.section===section)&&(category==='Todos'||e.category===category)&&(scope==='Todos'||(scope==='Favoritos'?favorites.includes(e.id):recent.includes(e.id)))&&(!filter||filter==='Todos'||matches(e.text,filter))&&(!attribute||!attributeValue||matches(getValue(e,attribute),attributeValue))&&matches(e.name+' '+e.text,query)),[section,query,category,scope,favorites,recent,filter,attribute,attributeValue]);
  const categories=useMemo(()=>['Todos',...new Set(entries.filter(e=>query.trim()||e.section===section).map(e=>e.category))],[section,query]);
  const docs=RESTORED_SHEETS.filter(d=>docSections[d.name]===section||query.trim()&&matches(d.rows.map(r=>r.cells.join(' ')).join(' '),query));
  const sheets=EXCEL_SHEETS.filter(s=>SHEET_SECTIONS[s.id]===section||query.trim());
  const sheet=sheets.find(s=>s.id===sheetId)||sheets[0];
  const current=byId.get(selected);
  const open=(id:string)=>{if(!mobileDetail&&listRef.current)listScroll.current=listRef.current.scrollTop;if(selected&&selected!==id)setHistory(h=>[...h,selected]);setSelected(id);setRecent(r=>[id,...r.filter(x=>x!==id)].slice(0,40));setMobileDetail(true);setDoc('');setCompareOpen(false);detailRef.current?.scrollTo(0,0)};
  const back=()=>{if(history.length){setSelected(history[history.length-1]);setHistory(h=>h.slice(0,-1));detailRef.current?.scrollTo(0,0)}else {setMobileDetail(false);requestAnimationFrame(()=>{if(listRef.current)listRef.current.scrollTop=listScroll.current})}};
  const toggleCompare=(id:string)=>setCompare(c=>c.includes(id)?c.filter(x=>x!==id):c.length<4?[...c,id]:c);
  const switchSection=(s:Section)=>{setSection(s);setCategory('Todos');setFilter('Todos');setAttribute('');setAttributeValue('');setQuery('');setDoc('');setMobileDetail(false);setCompareOpen(false)};
  const openDoc=(name:string)=>{if(!mobileDetail&&listRef.current)listScroll.current=listRef.current.scrollTop;setDoc(name);setMobileDetail(true);setCompareOpen(false);detailRef.current?.scrollTo(0,0)};
  if(!isOpen||typeof document==='undefined')return null;
  return createPortal(<div className="ars-overlay" style={{zIndex}}><div className="ars-workspace" role="dialog" aria-modal="true" aria-labelledby="ars-title" title="Catálogo de Itens">
    <header className="ars-header"><div className="ars-brand"><Library size={23}/><div><span className="ars-eyebrow">Aurora · Bruxo</span><h1 id="ars-title">Arsenal <small>V2</small></h1></div></div><div className="ars-header-tools"><button onClick={()=>{setCompareOpen(true);setMobileDetail(true);setDoc('')}} disabled={!compare.length}><Scale size={18}/> <span>{compare.length}/4</span></button><button ref={closeRef} onClick={onClose} aria-label="Fechar catálogo"><X size={22}/></button></div></header>
    <nav className="ars-nav" aria-label="Áreas do arsenal">{SECTIONS.map(s=>{const I=sectionIcons[s];return <button key={s} aria-current={section===s?'page':undefined} onClick={()=>switchSection(s)}><I size={17}/>{s}</button>})}</nav>
    <div className={'ars-layout '+(mobileDetail?'ars-detail-open':'')}>
      <aside className="ars-sidebar" ref={listRef}>
        <div className="ars-search"><Search size={19}/><input aria-label="Busca global" placeholder="Buscar itens, regras, materiais..." value={query} onChange={e=>{setQuery(e.target.value);setCategory('Todos');setDoc('');setMobileDetail(false)}}/>{query&&<button aria-label="Limpar busca" onClick={()=>setQuery('')}><X size={16}/></button>}</div>
        <div className="ars-filters"><select aria-label="Categoria" value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select><select aria-label="Coleção" value={scope} onChange={e=>setScope(e.target.value)}>{['Todos','Favoritos','Recentes'].map(x=><option key={x}>{x}</option>)}</select></div>
        <details className="ars-advanced"><summary>Filtros técnicos</summary><div className="ars-filters"><select aria-label="Estado documental" value={filter} onChange={e=>setFilter(e.target.value)}>{['Todos','Aprovado','Proposta','Pendente','Legado','Confirmado'].map(x=><option key={x}>{x}</option>)}</select><select aria-label="Atributo mecânico" value={attribute} onChange={e=>setAttribute(e.target.value)}><option value="">Atributo</option>{['Família','Treino','Qualidade ★','Cobertura','Resistência','Swing AP','Thrust AP','Swing precisão','Thrust precisão','Tipo de dano','Classe'].map(x=><option key={x}>{x}</option>)}</select><input aria-label="Valor do atributo" placeholder="Valor" value={attributeValue} onChange={e=>setAttributeValue(e.target.value)}/></div></details>
        <div className="ars-view" aria-label="Visualização">{(['Lista','Galeria','Tabela','Ficha'] as View[]).map((v,i)=>{const I=[List,Grid,Table2,BookOpen][i];return <button key={v} aria-pressed={view===v} onClick={()=>{setView(v);setMobileDetail(v==='Tabela');setDoc('');setCompareOpen(false)}}><I size={16}/><span>{v}</span></button>})}</div>
        <div className="ars-count">{visible.length} verbetes {query?'· busca global':''}</div>
        {docs.length>0&&<div className="ars-doc-links">{docs.map(d=><button key={d.name} onClick={()=>openDoc(d.name)}><BookOpen size={16}/>{d.name==='Visao Geral'?'Visão Geral':d.name}<ChevronRight size={15}/></button>)}</div>}
        {section==='Forja'&&<button className="ars-doc-button" onClick={()=>openDoc('manual')}>Manual completo de PA <ChevronRight size={15}/></button>}
        {section==='Documentação'&&<button className="ars-doc-button" onClick={()=>openDoc('conflicts')}>Divergências e precedência <ChevronRight size={15}/></button>}
        {view==='Tabela'&&<div className="ars-doc-links">{sheets.map(s=><button key={s.id} onClick={()=>{setSheetId(s.id);setDoc('');setMobileDetail(true);setCompareOpen(false)}}>{s.label}<ChevronRight size={14}/></button>)}</div>}
        <div className={'ars-entries '+(view==='Galeria'?'ars-gallery':'')}>{visible.map(e=><button key={e.id} className="ars-entry" aria-current={selected===e.id?'true':undefined} onClick={()=>{if(view==='Tabela')setView('Ficha');open(e.id)}}>{view==='Galeria'&&<span className="ars-thumb"><Glyph category={e.category}/></span>}<span><strong>{e.name}</strong><small>{e.category}{getValue(e,'Qualidade ★')?' · '+getValue(e,'Qualidade ★')+'★':''}</small>{view==='Ficha'&&<small>{getValue(e,'Função e restrições')||getValue(e,'Descrição mecânica')||getValue(e,'Regra')}</small>}</span>{favorites.includes(e.id)&&<Bookmark size={14}/>}<ChevronRight size={15}/></button>)}</div>
        {!visible.length&&!docs.length&&<div className="ars-empty"><Search size={24}/><p>Nenhum resultado.</p><button onClick={()=>{setQuery('');setCategory('Todos');setFilter('Todos');setScope('Todos');setAttribute('');setAttributeValue('')}}>Limpar filtros</button></div>}
      </aside>
      <main className="ars-detail" ref={detailRef}>
        <div className="ars-detail-nav"><button onClick={back}><ArrowLeft size={17}/> {history.length?'Voltar ao verbete':'Voltar à lista'}</button>{compareOpen&&<button onClick={()=>setCompareOpen(false)}>Fechar comparação</button>}</div>
        {compareOpen?<section className="ars-paper"><h2>Comparação de referência</h2><p className="ars-muted">Valores documentados, sem avaliação automática de superioridade.</p><div className="ars-table-scroll"><table><thead><tr><th>Atributo</th>{compare.map(id=><th key={id}>{byId.get(id)?.name}<button aria-label="Remover da comparação" onClick={()=>toggleCompare(id)}><X size={15}/></button></th>)}</tr></thead><tbody>{[...new Set(compare.flatMap(id=>byId.get(id)?.records.flatMap(r=>r.sheet.columns.map(c=>c.label))||[]))].map(label=><tr key={label}><th>{label}</th>{compare.map(id=><td key={id}>{byId.get(id)?getValue(byId.get(id)!,label)||'—':'—'}</td>)}</tr>)}</tbody></table></div></section>:doc==='manual'?<Manual onConcept={open}/>:doc==='conflicts'?<article className="ars-paper"><h2>Divergências documentais</h2><p>As fontes são mantidas em paralelo. Nenhuma precedência mecânica foi imposta.</p>{conflicts.map(c=><section key={c.topic} className="ars-conflict"><h3>{c.topic}</h3><p>{c.a}</p><p>{c.b}</p><Status value={c.note}/></section>)}<details><summary>Metadados da fonte Arsenal V2</summary><Fields data={SOURCE_META} onConcept={open}/></details></article>:doc?<RawDoc name={doc}/>:view==='Tabela'&&sheet?<SourceTable key={sheet.id} sheet={sheet} query={query} onEntry={id=>{setView('Ficha');open(id)}} onUse={onUseCatalogEntry} readonly={readonly}/>:current?<Inspector entry={current} onConcept={open} onUse={onUseCatalogEntry} readonly={readonly} favorite={favorites.includes(current.id)} onFavorite={()=>setFavorites(f=>f.includes(current.id)?f.filter(x=>x!==current.id):[...f,current.id])} compare={compare.includes(current.id)} onCompare={()=>toggleCompare(current.id)}/>:<article className="ars-welcome"><Library size={46} strokeWidth={1}/><p className="ars-eyebrow">Biblioteca de equipamentos</p><h2>Conhecimento antes da construção.</h2><p>Explore arquétipos, perfis de ação, materiais, regras e decisões do Bruxo. Selecione um verbete para ver todas as suas fontes.</p><button className="ars-primary" onClick={()=>openDoc('Visao Geral')}>Visão geral <ChevronRight size={18}/></button></article>}
      </main>
    </div>
  </div></div>,document.body)
};
