import React,{useEffect,useMemo,useState} from 'react';
import {ChevronDown} from 'lucide-react';
import {HQ_CATALOG} from '../../utils/headquarters';
import {Modal} from '../ui/Modal';
import {priceQuote,type PricePressure} from '../../data/territorialPrice';
import {BASE_PRICES,DAILY_WAGE} from '../../data/precosBase';
import type {HQProjectAction} from '../../utils/headquartersWorkspace';

type Entry={id:string;type:string;name:string;facilityType:string;skill:string;rarity?:number;minimumFacilityQuality?:number;effect?:string;scope?:string;description?:string;condition?:string;activation?:string;limit?:string;resolution?:string;costReference?:string;requirements?:string[];deliverable?:string;risk?:string;budgetInputs?:string;targetEffectiveDays?:number;estimatedDays?:number;suggestedTests?:number};
type Book={facilities:Record<string,string>;entries:Entry[]};
type House={facilities:{id:string;type:string;quality:number}[];projects?:{name:string;status?:string}[]};

const TYPES:Record<string,string>={project:'Projetos',specialization:'Especializações',equipment:'Equipamentos',quality:'Qualidades',defect:'Defeitos',ability:'Habilidades',occupation:'Ocupações',evolution:'Evoluções'};
const RARITY=['Trivial','Comum','Incomum','Raro','Épico','Lendário','Transcendental'];
const COLORS=['#9e9688','#7d9597','#5fae6c','#5b95d1','#a878bd','#d68f3d','#d05560'];
const field='w-full min-w-0 rounded-xl border border-white/10 bg-black/35 px-3 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-amber-400/60';
const chip=(on:boolean)=>'shrink-0 min-h-9 rounded-full border px-3 text-xs cursor-pointer '+(on?'border-amber-400/50 bg-amber-500/15 text-amber-100':'border-white/10 bg-white/5 text-slate-300');
const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();

/** Catálogo de sugestões do QG. Somente leitura: nada aqui grava na ficha. */
export function LivroDaCasa({isOpen,onClose,house,facility='',storageKey,start}:{isOpen:boolean;onClose:()=>void;house:House;facility?:string;storageKey:string;start?:(a:HQProjectAction)=>Promise<void>}){
 const [note,setNote]=useState<{id:string;text:string}|null>(null),[sending,setSending]=useState(false);
 const [book,setBook]=useState<Book|null>(null),[failed,setFailed]=useState(false),[tab,setTab]=useState<'cat'|'market'>('cat');
 const [query,setQuery]=useState(''),[type,setType]=useState('project'),[room,setRoom]=useState(''),[rarity,setRarity]=useState(''),[mine,setMine]=useState(true);
 const [open,setOpen]=useState(''),[limit,setLimit]=useState(30);
 useEffect(()=>{if(!isOpen||book)return;setFailed(false);import('../../../docs/qg/catalogo.json').then(m=>{const d=m.default as unknown as {entries:Entry[];facilityArt:unknown};setBook({entries:d.entries,facilities:Object.fromEntries(HQ_CATALOG.map(c=>[c.id,c.name]))})}).catch(()=>setFailed(true))},[isOpen,book]);
 useEffect(()=>{if(isOpen){setRoom(facility);setMine(house.facilities.length>0);setTab('cat')}},[isOpen,facility]);
 useEffect(()=>{setLimit(30);setOpen('')},[query,type,room,rarity,mine]);
 const owned=useMemo(()=>{const m=new Map<string,number>();for(const f of house.facilities)m.set(f.type,Math.max(f.quality,m.get(f.type)??0));return m},[house]);
 const list=useMemo(()=>(book?.entries??[]).filter(e=>(!type||e.type===type)&&(room?e.facilityType===room:!mine||owned.has(e.facilityType))&&(!rarity||e.rarity===Number(rarity))&&norm([e.name,e.skill,book!.facilities[e.facilityType],e.deliverable].join(' ')).includes(norm(query))),[book,type,room,mine,owned,rarity,query]);
 async function begin(e:Entry){
  const room=house.facilities.filter(f=>f.type===e.facilityType&&f.quality>=(e.minimumFacilityQuality??0)).sort((a,b)=>b.quality-a.quality)[0];
  if(!start||!room||sending)return;
  setSending(true);setNote(null);
  try{
   await start({kind:'create',name:e.name,facilityId:room.id,projectKind:'projeto',rarity:(['I','II','III','IV','V','VI','VII'] as const)[(e.rarity??2)-1],targetJE:e.targetEffectiveDays,targetDays:e.estimatedDays,objective:e.deliverable,status:'planejado',notes:['Livro da Casa: '+e.id,'Requisitos: '+(e.requirements?.join('; ')??''),'Risco: '+(e.risk??'')].join('\n'),autoSuggestEvaluations:true});
   setNote({id:e.id,text:'Criado em Projetos, como planejado.'});
  }catch(err){setNote({id:e.id,text:err instanceof Error?err.message:'Não foi possível criar o projeto.'})}
  finally{setSending(false)}
 }
 return <Modal isOpen={isOpen} onClose={onClose} title="Livro da Casa" theme="amber" maxWidth="2xl">
  <div className="space-y-3">
   <div className="flex gap-2" role="group" aria-label="Seção"><button type="button" aria-pressed={tab==='cat'} className={chip(tab==='cat')} onClick={()=>setTab('cat')}>Catálogo</button><button type="button" aria-pressed={tab==='market'} className={chip(tab==='market')} onClick={()=>setTab('market')}>Mercado e caixa</button></div>
   {tab==='market'?<Market storageKey={storageKey}/>:!book?<p role="status" className="text-sm text-slate-400">{failed?'Não foi possível abrir o livro. Feche e abra de novo.':'Abrindo o livro…'}</p>:<>
    <input className={field} aria-label="Buscar no livro" placeholder="Nome ou perícia" value={query} onChange={e=>setQuery(e.target.value)}/>
    <div className="flex gap-1.5 overflow-x-auto pb-1">{[['','Tudo'],...Object.entries(TYPES)].map(([k,v])=><button type="button" key={k} aria-pressed={type===k} className={chip(type===k)} onClick={()=>{setType(k);if(k&&k!=='project')setRarity('')}}>{v}</button>)}</div>
    <div className="grid grid-cols-2 gap-2">
     <select className={field} aria-label="Instalação" value={room} onChange={e=>{setRoom(e.target.value);if(!e.target.value)setMine(false)}}><option value="">Todas as salas</option>{Object.entries(book.facilities).sort((a,b)=>a[1].localeCompare(b[1],'pt')).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
     <select className={field} aria-label="Raridade" value={rarity} onChange={e=>{setRarity(e.target.value);if(e.target.value)setType('project')}}><option value="">Toda raridade</option>{RARITY.map((n,i)=><option key={n} value={i+1}>{n}</option>)}</select>
    </div>
    <label className="flex items-center gap-2 text-xs text-slate-300"><input type="checkbox" checked={mine&&!room} onChange={e=>{setMine(e.target.checked);setRoom('')}}/>Só as salas que esta casa tem</label>
    <p className="text-[11px] text-slate-400">{list.length} sugestões, sujeitas à revisão do mestre</p>
    <ul className="space-y-2">{list.slice(0,limit).map(e=>{
     const q=owned.get(e.facilityType),min=e.minimumFacilityQuality??0,shown=open===e.id;
     const rows:[string,React.ReactNode][]=[['Perícia',e.skill],['Escopo',e.scope||e.description],['Condição',e.condition||e.activation],['Efeito',e.effect],['Limite',e.limit],['Resolução',e.resolution],['Custo',e.costReference],['Requisitos',e.requirements?.join(' · ')],['Entrega',e.deliverable],['Risco',e.risk],['Orçar',e.budgetInputs],['Meta',e.targetEffectiveDays&&e.targetEffectiveDays+' JE, cerca de '+e.estimatedDays+' dias'],['Avaliações',e.suggestedTests],['Piso de mão de obra',e.rarity&&e.targetEffectiveDays?(e.targetEffectiveDays*DAILY_WAGE[e.rarity-1]).toLocaleString('pt-BR')+' P, sem materiais':undefined]];
     const exists=house.projects?.some(p=>p.name===e.name&&p.status!=='concluído');
     return <li key={e.id} className="rounded-2xl border border-white/10 bg-white/[.025] overflow-hidden" style={{borderLeft:'3px solid '+(e.rarity?COLORS[e.rarity-1]:'#b89258')}}>
      <button type="button" aria-expanded={shown} className="flex w-full items-center gap-3 p-3 text-left cursor-pointer hover:bg-white/5" onClick={()=>setOpen(shown?'':e.id)}>
       <span className="flex-1 min-w-0"><span className="block text-sm font-semibold text-amber-100">{e.name}</span>
        <span className="block text-[11px] text-slate-400">{book.facilities[e.facilityType]}, {e.rarity?RARITY[e.rarity-1].toLowerCase():TYPES[e.type].toLowerCase()}</span>
        <span className={'block text-[11px] '+(q!==undefined&&q>=min?'text-emerald-300':'text-slate-500')}>{q===undefined?'Sala ainda não construída':q>=min?'Qualidade suficiente ('+q+' de '+min+')':'Pede qualidade '+min+', a sala tem '+q}</span></span>
       <ChevronDown size={16} className={'shrink-0 text-white/40 '+(shown?'rotate-180':'')}/>
      </button>
      {shown&&<dl className="border-t border-white/5 p-3 space-y-2 text-sm">{rows.filter(([,v])=>v).map(([k,v])=><div key={k}><dt className="text-[11px] text-amber-300/80">{k}</dt><dd className="text-slate-200">{v}</dd></div>)}
       {e.type==='project'&&start&&<div className="pt-1"><button type="button" disabled={sending||exists||q===undefined||q<min} className={chip(true)+' w-full disabled:opacity-40 disabled:cursor-not-allowed'} onClick={()=>void begin(e)}>{exists?'Já está em Projetos':sending?'Criando…':'Começar este projeto'}</button>{note?.id===e.id&&<p role="status" className="mt-1 text-xs text-amber-200">{note.text}</p>}</div>}
      </dl>}
     </li>})}</ul>
    {list.length>limit&&<button type="button" className={chip(false)+' w-full'} onClick={()=>setLimit(limit+30)}>Mostrar mais</button>}
    {!list.length&&<p className="text-sm text-slate-400">Nada com esses filtros. Desmarque as salas da casa ou escolha “Tudo”.</p>}
   </>}
  </div>
 </Modal>;
}

/* Busca simples: sem acento, sem plural, casando começo de palavra. */
const words=(s:string)=>norm(s).split(/[^a-z0-9]+/).filter(w=>w.length>1&&!['de','da','do','um','uma','para'].includes(w)).map(w=>w.replace(/s$/,''));
const score=(query:string[],text:string)=>{const t=words(text);return query.filter(w=>t.some(x=>x.startsWith(w)||(x.length>3&&w.startsWith(x)))).length};
type Bought={id:string;name:string;silver:number;at:string};
const silver=(n:number)=>n.toLocaleString('pt-BR',{maximumFractionDigits:2})+' P';
function Market({storageKey}:{storageKey:string}){
 const [query,setQuery]=useState(''),[p,setP]=useState<PricePressure>({region:4,city:4,structure:4});
 const [bought,setBought]=useState<Bought[]>(()=>{try{return JSON.parse(localStorage.getItem(storageKey)||'[]')}catch{return []}});
 const save=(next:Bought[])=>{setBought(next);try{localStorage.setItem(storageKey,JSON.stringify(next))}catch{/* sem armazenamento: vale só nesta visita */}};
 const terms=words(query);
 const found=BASE_PRICES.map(item=>({item,hits:score(terms,[item.name,...item.aliases??[]].join(' '))})).filter(x=>!terms.length||x.hits).sort((a,b)=>b.hits-a.hits);
 return <div className="space-y-3">
  <input className={field} aria-label="Pesquisar no mercado" placeholder="O que você quer comprar?" value={query} onChange={e=>setQuery(e.target.value)}/>
  <div className="grid grid-cols-3 gap-2">{([['region','Região'],['city','Cidade'],['structure','Loja']] as const).map(([k,n])=><label key={k} className="text-[11px] text-slate-400">{n}<select className={field+' mt-1'} value={p[k]} onChange={e=>setP({...p,[k]:Number(e.target.value) as PricePressure['city']})}>{[1,2,3,4,5,6,7].map(v=><option key={v} value={v}>{v}</option>)}</select></label>)}</div>
  <p className="text-[11px] text-slate-400">De 1 (barato) a 7 (caro). 4 é o neutro.</p>
  <ul className="space-y-2">{found.map(({item})=>{const price=priceQuote(item.silver,p)?.price??item.silver;return <li key={item.name} className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[.025] p-3"><span className="flex-1 min-w-0"><span className="block text-sm text-amber-100">{item.name}</span><span className="block text-[11px] text-slate-400">a partir de {silver(price)} por {item.unit}</span></span><button type="button" className={chip(false)} onClick={()=>save([{id:crypto.randomUUID(),name:item.name,silver:price,at:new Date().toISOString()},...bought])}>Comprei</button></li>})}</ul>
  {!found.length&&<p className="text-sm text-slate-400">Sem preço registrado. Peça ao mestre.</p>}
  {bought.length>0&&<div><h3 className="text-sm text-amber-200 mb-1">Comprados neste aparelho</h3>{bought.map(b=><div key={b.id} className="flex items-center gap-2 border-b border-white/5 py-1.5 text-xs text-slate-300"><span className="flex-1">{b.name}, {silver(b.silver)}</span><button type="button" className="min-h-9 px-2 text-slate-400 cursor-pointer" onClick={()=>save(bought.filter(x=>x.id!==b.id))}>Desfazer</button></div>)}</div>}
 </div>;
}
