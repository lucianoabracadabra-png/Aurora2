import React,{useCallback,useEffect,useRef,useState} from 'react';
import {Castle,Building2,Dices,HeartPulse,BookOpen,Coins,Save,RefreshCw,ArrowUp,ScrollText,Plus,Shield,Users,Lock} from 'lucide-react';
import {BentoBox} from '../BentoBox';
import {DotRating} from '../DotRating';
import {Modal} from '../ui/Modal';
import {FeedbackState} from '../ui/FeedbackState';
import type {Campaign} from '../../types';
import type {AuthSession} from '../../services/storageApi';
import {readHeadquarters,saveHeadquarters,type HeadquartersSnapshot} from '../../services/headquartersApi';
import {realtimeSync} from '../../services/realtimeSync';
import {rollUniversalSkillCheck,type UniversalSkillCheckResult} from '../../utils/diceEngine';
import {HQ_AXES,HQ_ATTRIBUTES,HQ_SKILLS,HQ_CATALOG,CORE_NAMES,CORE_LIMITS,attributeBudget,usedAttributes,freeArea,usedArea,maxAttribute,integrityCapacity,integrityPenalty,skillLevel,skillSources,facilityType,stations,specializationSlots,previewUpgrade,applyUpgrade,damageHQ,recordHQ,validateHeadquarters,type Headquarters,type HQFacility,type HQSkill,type HQAttribute,type Upgrade,type FacilityStatus,type HQRecord} from '../../utils/headquarters';

const accent='#b89258';
const input='w-full min-w-0 rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-400/60';
const btn='min-h-10 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed';
const primary=btn+' !border-amber-400/35 !bg-amber-500/15 !text-amber-100';
const label='block text-[10px] uppercase tracking-widest text-slate-400 mb-1';
const format=(n:number|null)=>n===null?'—':n.toLocaleString('pt-BR');
const errorText=(e:unknown)=>e instanceof Error?e.message:'Não foi possível concluir a operação.';
type Tab='sheet'|'facilities'|'roll'|'growth';
const tabs: [Tab,string,React.ElementType][]=[['sheet','Ficha',ScrollText],['facilities','Instalações',Building2],['roll','Testes',Dices],['growth','Evolução',ArrowUp]];
const tracks=[['wear','Desgaste','bg-amber-400'],['compromise','Comprometimento','bg-orange-500'],['rupture','Ruptura','bg-rose-500']] as const;
const statuses:FacilityStatus[]=['operacional','restrito','interditado','em obras'];
const statusTone:Record<FacilityStatus,string>={'operacional':'text-emerald-300','restrito':'text-amber-300','interditado':'text-rose-300','em obras':'text-cyan-300'};
const noop=()=>{};

export function HeadquartersModal({campaigns,preferredCampaignId,actor,isGmView,onClose}:{
 campaigns:Campaign[];preferredCampaignId?:string;actor:AuthSession;isGmView:boolean;onClose:()=>void;
}){
 const [selected,setSelected]=useState(preferredCampaignId||campaigns[0]?.id||'');
 const campaign=campaigns.find(c=>c.id===selected)||campaigns[0];
 const [busy,setBusy]=useState(false);
 const [dirty,setDirty]=useState(false);
 const canEdit=actor.role==='gamemaster'&&isGmView;
 const confirmLeave=()=>!busy&&(!dirty||window.confirm('Descartar alterações não gravadas do QG?'));
 return <Modal isOpen onClose={()=>{if(confirmLeave())onClose()}} title="Quartel-general" subtitle={campaign?.name||'Campanha compartilhada'} icon={<Castle size={22}/>} theme="amber" accentColor={accent} maxWidth="lg" placement="top">
  <div className="space-y-3" data-qg-app="">
   {campaigns.length>1&&<label className="block"><span className={label}>Campanha</span><select className={input} value={campaign?.id||''} disabled={busy} onChange={e=>{if(confirmLeave()){setDirty(false);setSelected(e.target.value)}}}>{campaigns.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>}
   {campaign?<HeadquartersContent key={actor.username+':'+campaign.id} campaignId={campaign.id} actor={actor} canEdit={canEdit} onBusy={setBusy} onDirty={setDirty}/>:<FeedbackState kind="empty" title="Sem campanha vinculada" detail="Peça ao mestre para vincular seu personagem a uma campanha."/>}
  </div>
 </Modal>;
}

function HeadquartersContent({campaignId,actor,canEdit,onBusy,onDirty}:{campaignId:string;actor:AuthSession;canEdit:boolean;onBusy:(v:boolean)=>void;onDirty:(v:boolean)=>void}){
 const [snapshot,setSnapshot]=useState<HeadquartersSnapshot|null>(null);
 const [draft,setDraft]=useState<Headquarters|null>(null);
 const [error,setError]=useState('');
 const [stale,setStale]=useState(false);
 const [saving,setSaving]=useState(false);
 const [tab,setTab]=useState<Tab>('sheet');
 const [rollSkill,setRollSkill]=useState<HQSkill>('Pesquisa');
 const [rollSource,setRollSource]=useState('');
 const [upgrade,setUpgrade]=useState<Upgrade>({kind:'core'});
 const mounted=useRef(true),readSeq=useRef(0),savingRef=useRef(false),draftRef=useRef<Headquarters|null>(null);
 const snapshotRef=useRef<HeadquartersSnapshot|null>(null),actorRef=useRef(actor);actorRef.current=actor;
 const canEditRef=useRef(canEdit);canEditRef.current=canEdit;
 const refresh=useCallback(async(force=false)=>{
  const seq=++readSeq.current;
  try{
   const remote=await readHeadquarters(campaignId,actorRef.current);
   if(!mounted.current||seq!==readSeq.current||savingRef.current)return;
   if(draftRef.current&&!force){
    if(remote.headquarters.revision!==snapshotRef.current?.headquarters.revision)setStale(true);
    else {setStale(false);setError('')}
    return;
   }
   snapshotRef.current=remote;setSnapshot(remote);setError('');setStale(false);
   if(force){draftRef.current=null;setDraft(null);onDirty(false)}
  }catch(e){if(mounted.current&&seq===readSeq.current&&!savingRef.current){setError(errorText(e));setStale(true)}}
 },[campaignId,onDirty]);
 useEffect(()=>{
  mounted.current=true;void refresh();
  const unsubscribe=realtimeSync.onCampaignWorkspaceUpdate(()=>void refresh());
  const timer=window.setInterval(()=>void refresh(),12000);
  const focus=()=>void refresh();window.addEventListener('focus',focus);
  return ()=>{mounted.current=false;readSeq.current++;window.clearInterval(timer);unsubscribe();window.removeEventListener('focus',focus)}
 },[refresh]);
 useEffect(()=>{if(!canEdit){draftRef.current=null;setDraft(null);onDirty(false)}},[canEdit,onDirty]);
 const q=draft||snapshot?.headquarters;
 const change=(next:Headquarters)=>{if(!canEditRef.current||!draftRef.current||savingRef.current)return;draftRef.current=next;setDraft(next);onDirty(true)};
 function startEdit(){if(!snapshot||!canEdit||stale||saving)return;const next=structuredClone(snapshot.headquarters);draftRef.current=next;setDraft(next);onDirty(true)}
 async function save(){
  if(!draftRef.current||!snapshotRef.current||!canEditRef.current||savingRef.current||stale)return;
  const value=draftRef.current,expected=snapshotRef.current.headquarters.revision;
  if(!validateHeadquarters(value)){setError('Verifique o nome, os limites de espaço, atributos e recursos.');return}
  savingRef.current=true;setSaving(true);onBusy(true);setError('');readSeq.current++;
  try{
   const next=await saveHeadquarters(campaignId,actorRef.current,canEditRef.current,value,expected);
   if(!mounted.current)return;snapshotRef.current=next;setSnapshot(next);draftRef.current=null;setDraft(null);setStale(false);onDirty(false);
  }catch(e){if(mounted.current){setError(errorText(e));setStale(true)}}
  finally{savingRef.current=false;if(mounted.current){setSaving(false);onBusy(false)}}
 }
 if(!q)return <FeedbackState kind={error?'error':'loading'} title={error?'QG indisponível':'Carregando ficha compartilhada'} detail={error||undefined} onRetry={error?()=>void refresh():undefined} skeleton/>;
 const editing=Boolean(draft)&&canEdit;
 const beginRoll=(skill:HQSkill,sourceId='')=>{setRollSkill(skill);setRollSource(sourceId);setTab('roll')};
 const beginUpgrade=(u:Upgrade)=>{setUpgrade(u);setTab('growth')};
 return <div className="space-y-3">
  <div className="flex flex-wrap items-center gap-2 text-xs">
   <span className={snapshot?.persisted?'text-emerald-300':'text-amber-300'}>{snapshot?.persisted?'Ficha compartilhada · rev. '+snapshot.headquarters.revision:'Configuração inicial de playtest · não gravada'}</span>
   <div className="ml-auto flex gap-2">
    <button type="button" className={btn+' !min-h-8 !px-2 !py-1'} disabled={saving} onClick={()=>{if(!draft||window.confirm('Descartar o rascunho e recarregar?'))void refresh(true)}} aria-label="Recarregar QG"><RefreshCw size={15}/></button>
    {canEdit&&!editing&&<button className={primary+' !min-h-8 !py-1'} disabled={stale} onClick={startEdit}>{snapshot?.persisted?'Editar':'Ativar ficha'}</button>}
    {editing&&<button className={primary+' !min-h-8 !py-1 flex items-center gap-2'} onClick={()=>void save()} disabled={saving||stale}><Save size={15}/>{saving?'Salvando…':'Salvar'}</button>}
    {!canEdit&&<span className="flex gap-1 items-center text-slate-400"><Lock size={12}/> Leitura</span>}
   </div>
  </div>
  {(error||stale)&&<div role="alert" className="rounded-xl border border-amber-400/35 bg-amber-500/10 text-amber-200 p-3 text-sm">{error||'O QG foi alterado em outra sessão. Recarregue antes de salvar.'}</div>}
  <header className="border border-amber-400/25 bg-gradient-to-br from-amber-500/10 via-white/[.025] to-transparent rounded-[1.6rem] p-4">
   {editing?<div className="grid gap-2"><label><span className={label}>Nome</span><input className={input} value={q.name} onChange={e=>change({...q,name:e.target.value})}/></label><label><span className={label}>Localização</span><input className={input} value={q.location} onChange={e=>change({...q,location:e.target.value})}/></label></div>:<div className="flex items-center gap-3"><div className="size-14 shrink-0 rounded-2xl border border-amber-300/25 text-amber-200 bg-amber-500/10 flex items-center justify-center"><Castle size={32}/></div><div className="min-w-0"><h1 className="text-2xl font-light text-amber-100 break-words">{q.name}</h1><p className="text-xs text-slate-400">{q.location||'Localização não definida'}</p></div></div>}
   <div className="grid grid-cols-3 gap-2 mt-4">
    {[[CORE_NAMES[q.core],q.core,'Core'],[q.facilities.length+' / '+CORE_LIMITS[q.core],null,'Instalações'],[freeArea(q)+' / '+q.size,null,'UE livre']].map(([value,num,title])=><div key={String(title)} className="border border-white/10 rounded-xl bg-black/20 text-center px-1 py-2"><p className="text-[10px] tracking-widest text-slate-400 uppercase">{title}</p><p className="font-mono text-xl text-amber-100">{num??value}</p>{num!==null&&<p className="text-[10px] text-slate-400">{value}</p>}</div>)}
   </div>
   <div className="grid grid-cols-2 gap-2 mt-2">
    <div className="rounded-xl bg-violet-500/10 p-2 text-center"><p className="text-[10px] text-violet-300 uppercase tracking-wider">EXP coletiva</p><span className="text-xl font-mono text-violet-100">{format(q.xp)}</span></div>
    <div className="rounded-xl bg-amber-500/10 p-2 text-center"><p className="text-[10px] text-amber-300 uppercase tracking-wider">Ouro</p><span className="text-xl font-mono text-amber-100">{format(q.gold)}</span></div>
   </div>
  </header>
  <nav aria-label="Seções do QG" className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-black/30 border border-white/10">
   {tabs.map(([key,name,Icon])=><button key={key} type="button" aria-current={tab===key?'page':undefined} className={'min-h-12 flex flex-col items-center justify-center gap-1 rounded-xl text-[10px] '+(tab===key?'bg-amber-500/15 text-amber-200 border border-amber-400/20':'text-slate-400 hover:bg-white/5')} onClick={()=>setTab(key)}><Icon size={16}/>{name}</button>)}
  </nav>
  <fieldset disabled={saving} className="min-w-0 space-y-3">
   {tab==='sheet'&&<>
    <IntegrityPanel q={q} editing={editing} change={change}/>
    {HQ_AXES.map(axis=><BentoBox key={axis.name} title={axis.name} titleClassName={axis.theme==='rose'?'text-rose-300':axis.theme==='cyan'?'text-cyan-300':'text-emerald-300'} icon={<Shield size={16}/>} padding="compact">
     <div className="text-[10px] uppercase tracking-widest text-slate-400 mb-2">Atributos</div>
     <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {axis.attrs.map(key=><div key={key} className="border border-white/8 rounded-xl p-2 text-center bg-white/[.02]"><div className="text-[10px] uppercase tracking-wide text-slate-400 break-words">{key}</div><div className={'font-mono text-2xl '+(axis.theme==='rose'?'text-rose-300':axis.theme==='cyan'?'text-cyan-300':'text-emerald-300')}>{q.attributes[key]}</div>{editing&&<button type="button" className="mt-1 text-[11px] text-amber-200 underline" onClick={()=>beginUpgrade({kind:'attribute',key})}>Evoluir</button>}</div>)}
     </div>
     <div className="text-[10px] uppercase tracking-widest text-slate-400 my-3">Perícias · derivadas das instalações</div>
     <div className="grid grid-cols-2 gap-2">{axis.skills.map(key=><DotRating key={key} label={key} value={skillLevel(q,key)} readonly onChange={noop} theme={axis.theme} onRoll={skillLevel(q,key)>0&&integrityPenalty(q)!==null?()=>beginRoll(key):undefined}/>)}</div>
    </BentoBox>)}
    <BentoBox title="Responsáveis e anotações" icon={<Users size={16}/>} accentColor={accent} padding="compact">
     {editing?<div className="space-y-3"><label><span className={label}>Responsáveis / operadores</span><textarea className={input} rows={3} value={q.staff} onChange={e=>change({...q,staff:e.target.value})}/></label><label><span className={label}>Anotações</span><textarea className={input} rows={4} value={q.notes} onChange={e=>change({...q,notes:e.target.value})}/></label></div>:<div className="space-y-3 whitespace-pre-wrap text-sm text-slate-300"><p>{q.staff||'Nenhum responsável registrado.'}</p><p className="text-slate-400">{q.notes||'Sem anotações.'}</p></div>}
    </BentoBox>
    <TraitsPanel q={q} editing={editing} change={change}/>
   </>}
   {tab==='facilities'&&<>
    <BentoBox title="Espaço físico" icon={<Building2 size={16}/>} accentColor={accent} padding="compact">
     <div className="grid grid-cols-2 gap-2 text-sm">{[['Core / serviços',q.core+2],['Instalações',q.facilities.reduce((s,f)=>s+f.area,0)],['Área não recuperada',q.reservedArea],['Livre',freeArea(q)]].map(([name,n])=><div key={name} className="flex justify-between gap-2 border border-white/5 rounded-xl p-2"><span className="text-slate-400">{name}</span><span className="font-mono">{n}</span></div>)}</div>
     <div className="flex h-2 rounded-full overflow-hidden mt-3 bg-white/5">{[q.core+2,q.facilities.reduce((s,f)=>s+f.area,0),q.reservedArea,Math.max(0,freeArea(q))].map((n,i)=><div key={i} style={{width:100*n/q.size+'%',background:['#64748b','#b89258','#9b6952','#33313b'][i]}}/>)}</div>
     <p className="mt-2 text-xs text-slate-400">{usedArea(q)} UE ocupadas · {q.size} UE construídas · limite geográfico {q.geography}</p>
     {editing&&<div className="mt-3 grid grid-cols-3 gap-2">{([['size','Área construída'],['geography','Limite geográfico'],['reservedArea','Área não recuperada']] as const).map(([key,name])=><label key={key}><span className={label}>{name}</span><input type="number" min={0} max={100000} className={input} value={q[key]} onChange={e=>change({...q,[key]:Number(e.target.value)})}/></label>)}</div>}
    </BentoBox>
    {q.facilities.map(f=><FacilityCard key={f.id} f={f} q={q} editing={editing} change={change} roll={beginRoll} grow={beginUpgrade}/>)}
    {editing&&<button type="button" className={primary+' w-full flex items-center justify-center gap-2'} onClick={()=>beginUpgrade({kind:'build',type:'guard'})}><Plus size={16}/> Nova instalação</button>}
    {!q.facilities.length&&!editing&&<FeedbackState kind="empty" title="Nenhuma instalação funcional"/>}
   </>}
   {tab==='roll'&&<RollPanel key={q.revision+':'+rollSkill+':'+rollSource} q={q} initialSkill={rollSkill} initialSource={rollSource} onSkill={s=>{setRollSkill(s);setRollSource('')}} disabled={!snapshot?.persisted||editing||stale}/>}
   {tab==='growth'&&<GrowthPanel q={q} editing={editing} upgrade={upgrade} select={setUpgrade} change={change} startEdit={startEdit} canEdit={canEdit}/>}
  </fieldset>
  {editing&&<div className="sticky bottom-0 bg-[#100d19]/95 border border-amber-400/25 rounded-2xl p-2 flex gap-2"><button type="button" className={btn+' flex-1'} disabled={saving} onClick={()=>{if(window.confirm('Descartar o rascunho?')){draftRef.current=null;setDraft(null);onDirty(false);void refresh()}}}>Cancelar</button><button type="button" className={primary+' flex-1'} disabled={saving||stale} onClick={()=>void save()}>{saving?'Gravando…':'Confirmar alterações'}</button></div>}
 </div>
}
function IntegrityPanel({q,editing,change}:{q:Headquarters;editing:boolean;change:(q:Headquarters)=>void}){
 const h=integrityCapacity(q),pen=integrityPenalty(q);
 return <BentoBox title="Integridade" icon={<HeartPulse size={16}/>} accentColor={accent} padding="compact" rightContent={<span className={'text-xs '+(pen===0?'text-emerald-300':'text-rose-300')}>{pen===null?'Interditado':pen===0?'Estável':pen+' nos testes'}</span>}>
  {tracks.map(([key,title,color])=><div key={key} className="space-y-2 mb-3 last:mb-0"><div className="flex items-center gap-2"><span className="text-xs text-slate-300">{title}</span><span className="ml-auto font-mono text-xs">{q.integrity[key]} / {h}</span>{editing&&<button type="button" className={btn+' !min-h-7 !py-0.5'} aria-label={'Adicionar '+title} onClick={()=>change(recordHQ(damageHQ(q,key),'Dano registrado: '+title))}>+</button>}{editing&&<button type="button" disabled={!q.integrity[key]} className={btn+' !min-h-7 !py-0.5'} aria-label={'Reparar '+title} onClick={()=>{
    const raw=window.prompt('Custo real do reparo em ouro (0 se não houver custo):');if(raw===null||!raw.trim())return;
    const cost=Number(raw);if(!Number.isSafeInteger(cost)||cost<0||(cost>0&&(q.gold===null||q.gold<cost))){window.alert('Custo inválido ou saldo insuficiente.');return}
    const reason=window.prompt('Intervenção realizada:');if(!reason?.trim())return;
    change(recordHQ({...q,integrity:{...q.integrity,[key]:q.integrity[key]-1},gold:q.gold===null?null:q.gold-cost},'Reparo de '+title+' — '+reason,0,-cost))
   }}>−</button>}</div><div className="flex gap-1">{Array.from({length:h},(_,i)=><span key={i} className={'flex-1 h-3 rounded-sm '+(i<q.integrity[key]?color:'bg-white/5 border border-white/10')}/>)}</div></div>)}
 </BentoBox>
}
function FacilityCard({f,q,editing,change,roll,grow}:{f:HQFacility;q:Headquarters;editing:boolean;change:(q:Headquarters)=>void;roll:(s:HQSkill,id?:string)=>void;grow:(u:Upgrade)=>void}){
 const c=facilityType(f);
 const patch=(next:Partial<HQFacility>)=>change({...q,facilities:q.facilities.map(x=>x.id===f.id?{...x,...next}:x)});
 return <BentoBox title={f.name} accentColor={accent} icon={<Building2 size={15}/>} padding="compact" rightContent={<span className="font-mono text-lg text-amber-100">{f.quality}</span>}>
  <div className="flex flex-wrap gap-2 text-xs text-slate-400"><span className={statusTone[f.status]}>{f.status}</span><span>· {c.profile}</span><span>· {f.area} UE</span><span>· {stations(f)} estação(ões)</span></div>
  <div className="grid grid-cols-2 gap-2 mt-3">
   {[c.primary,c.secondary].map((skill,i)=><button key={skill} type="button" className={btn+' !text-left'} onClick={()=>roll(skill,f.id)} disabled={integrityPenalty(q)===null||f.status==='interditado'||f.status==='em obras'||(f.status==='restrito'&&!f.availableSkills.includes(skill))}><span className="text-[10px] text-slate-400">{i?'Secundária':'Primária'}</span><span className="block text-xs">{skill} <b className="text-amber-200">{i?Math.ceil(f.quality/2):f.quality}</b></span></button>)}
  </div>
  <p className="text-xs mt-2 text-slate-400">Especializações: {f.specializations.length}/{specializationSlots(f)} {f.specializations.length?'· '+f.specializations.join(', '):''}</p>
  {editing?<div className="space-y-2 mt-3"><label><span className={label}>Nome da instalação</span><input className={input} value={f.name} onChange={e=>patch({name:e.target.value})}/></label><label><span className={label}>Condição</span><select className={input} value={f.status} onChange={e=>patch({status:e.target.value as FacilityStatus,availableSkills:[]})}>{statuses.map(s=><option key={s}>{s}</option>)}</select></label>
   {f.status==='restrito'&&<div className="text-xs text-slate-300">Usos autorizados{[c.primary,c.secondary].map(s=><label key={s} className="flex items-center gap-2 py-1"><input type="checkbox" checked={f.availableSkills.includes(s)} onChange={e=>patch({availableSkills:e.target.checked?[...f.availableSkills,s]:f.availableSkills.filter(x=>x!==s)})}/>{s}</label>)}</div>}
   <textarea rows={2} aria-label="Condição e observações" placeholder="Condição e observações" value={f.condition} className={input} onChange={e=>patch({condition:e.target.value})}/>
   <div className="grid grid-cols-2 gap-2"><button className={btn} type="button" onClick={()=>grow({kind:'facility',id:f.id})}>Aprimorar</button><button className={btn} type="button" onClick={()=>grow({kind:'station',id:f.id})}>+ Estação</button><button className={btn+' col-span-2'} type="button" onClick={()=>grow({kind:'specialization',id:f.id,name:''})}>Especialização</button></div>
  </div>:f.condition&&<p className="text-xs text-slate-300 whitespace-pre-wrap mt-2">{f.condition}</p>}
 </BentoBox>
}
function TraitsPanel({q,editing,change}:{q:Headquarters;editing:boolean;change:(q:Headquarters)=>void}){
 const [kind,setKind]=useState<HQRecord['kind']>('qualidade'),[name,setName]=useState(''),[desc,setDesc]=useState('');
 return <BentoBox title="Qualidades, defeitos e habilidades" icon={<BookOpen size={16}/>} accentColor={accent} padding="compact">
  {q.traits.map(t=><div key={t.id} className="py-2 border-b border-white/5"><div className="flex gap-2 items-center"><span className="text-sm font-medium">{t.name}</span><span className="ml-auto text-[10px] text-slate-400">{t.kind}</span>{editing&&<input type="checkbox" aria-label={'Ativar '+t.name} checked={t.active} onChange={e=>change({...q,traits:q.traits.map(x=>x.id===t.id?{...x,active:e.target.checked}:x)})}/>}</div><p className="text-xs text-slate-400">{t.description}</p><p className="text-[10px] mt-1 text-slate-400">{!t.active?'Não confirmado / inativo':t.facilityId&&q.facilities.find(f=>f.id===t.facilityId)?.status!=='operacional'?'Fonte não operacional: verificar efeito':'Ativo · aplicar quando pertinente'}</p></div>)}
  {editing&&<div className="space-y-2 mt-3"><select className={input} aria-label="Tipo do registro" value={kind} onChange={e=>setKind(e.target.value as HQRecord['kind'])}><option>qualidade</option><option>defeito</option><option>habilidade</option></select><input className={input} aria-label="Nome do registro" placeholder="Nome" value={name} onChange={e=>setName(e.target.value)}/><textarea className={input} aria-label="Efeito ou condição" placeholder="Efeito e condição de ativação" value={desc} onChange={e=>setDesc(e.target.value)}/><button type="button" className={btn+' w-full'} disabled={!name.trim()||!desc.trim()} onClick={()=>{change({...q,traits:[...q.traits,{id:crypto.randomUUID(),name:name.trim(),description:desc.trim(),kind,active:true}]});setName('');setDesc('')}}>Adicionar registro</button></div>}
 </BentoBox>
}
function RollPanel({q,initialSkill,initialSource,onSkill,disabled}:{q:Headquarters;initialSkill:HQSkill;initialSource:string;onSkill:(s:HQSkill)=>void;disabled:boolean}){
 const [attribute,setAttribute]=useState<HQAttribute>('Repertório'),[sourceId,setSourceId]=useState(initialSource),[difficulty,setDifficulty]=useState(10),[mode,setMode]=useState<'support'|'institution'>('support'),[required,setRequired]=useState(1),[special,setSpecial]=useState(''),[modifier,setModifier]=useState(0),[used,setUsed]=useState(false),[result,setResult]=useState<UniversalSkillCheckResult|null>(null);
 const sources=skillSources(q,initialSkill),source=sources.find(x=>x.facility.id===sourceId)||sources[0],pen=integrityPenalty(q);
 const bonus=source?.facility.specializations.includes(special)?1:0;
 const a=Math.max(1,q.attributes[attribute])+bonus+(pen??0)+modifier;
 return <BentoBox title="Teste universal" icon={<Dices size={16}/>} accentColor={accent} padding="compact">
  <div className="space-y-3"><div className="grid grid-cols-2 gap-2">
   <label><span className={label}>Perícia</span><select className={input} disabled={used} value={initialSkill} onChange={e=>onSkill(e.target.value as HQSkill)}>{HQ_SKILLS.map(s=><option key={s} disabled={!skillLevel(q,s)}>{s}</option>)}</select></label>
   <label><span className={label}>Atributo</span><select className={input} value={attribute} disabled={used} onChange={e=>setAttribute(e.target.value as HQAttribute)}>{HQ_ATTRIBUTES.map(k=><option key={k} value={k}>{k} {q.attributes[k]}</option>)}</select></label>
  </div><label><span className={label}>Instalação utilizada</span><select className={input} value={source?.facility.id||''} disabled={used} onChange={e=>{setSourceId(e.target.value);setSpecial('')}}>{sources.length?sources.map(s=><option key={s.facility.id} value={s.facility.id}>{s.facility.name} · {s.value}d10</option>):<option value="">Sem fonte qualificada</option>}</select></label>
  <div className="grid grid-cols-2 gap-2"><label><span className={label}>Dificuldade</span><select className={input} disabled={used} value={difficulty} onChange={e=>setDifficulty(Number(e.target.value))}>{[8,10,12,14,16].map(n=><option key={n}>{n}</option>)}</select></label><label><span className={label}>Modalidade</span><select className={input} disabled={used} value={mode} onChange={e=>setMode(e.target.value as typeof mode)}><option value="support">Apoio</option><option value="institution">Institucional</option></select></label></div>
  {mode==='institution'&&<label><span className={label}>Sucessos necessários</span><select className={input} disabled={used} value={required} onChange={e=>setRequired(Number(e.target.value))}>{[1,2,3].map(n=><option key={n}>{n}</option>)}</select></label>}
  <label><span className={label}>Especialização aplicável</span><select className={input} disabled={used} value={special} onChange={e=>setSpecial(e.target.value)}><option value="">Nenhuma</option>{source?.facility.specializations.map(s=><option key={s}>{s}</option>)}</select></label>
  <label><span className={label}>Modificador contextual autorizado pelo mestre</span><select className={input} disabled={used} value={modifier} onChange={e=>setModifier(Number(e.target.value))}>{[-2,-1,0,1,2].map(n=><option key={n} value={n}>{n>0?'+'+n:n}</option>)}</select></label>
  <div className="rounded-xl border border-amber-400/20 bg-amber-500/5 p-3 text-center"><p className="font-mono text-2xl text-amber-100">{source?.value??0}d10 {a>=0?'+ '+a:'− '+Math.abs(a)} · D{difficulty}</p><p className="text-xs text-slate-400">{pen===null?'QG interditado':pen?'Penalidade de integridade '+pen:'Sem penalidade de integridade'}{bonus?' · Especialização +1':''}</p></div>
  <p className="text-xs text-slate-400">{disabled?'Ative/grave a ficha e encerre a edição para testar.':'Confirme operador, estação, tempo e recursos. Uma rolagem de apoio por ação; não acumule outra modalidade de bônus do QG.'}</p>
  {!used?<button type="button" className={primary+' w-full flex items-center justify-center gap-2'} disabled={disabled||!source||pen===null} onClick={()=>{if(!source||pen===null||disabled)return;setResult(rollUniversalSkillCheck({skillValue:source.value,attributeValue:a,difficulty}));setUsed(true)}}><Dices size={18}/> Rolar teste do QG</button>:result&&<div className="rounded-2xl border border-white/10 p-3 space-y-3" role="status">
   <div className="flex flex-wrap gap-2">{result.baseDice.map((d,i)=><div key={i} className={'border rounded-xl p-2 min-w-12 text-center '+(d.isBaseOne?'border-rose-400/50 text-rose-300':d.isHit?'border-emerald-400/50 text-emerald-300':'border-white/10 text-slate-400')}><strong className="font-mono text-xl">{d.raw}</strong><div className="text-xs">{d.adjusted}</div></div>)}{result.explosionDice.map((d,i)=><div key={'x'+i} className="border border-amber-400/40 rounded-xl p-2 text-amber-200 text-center"><strong>{d.raw}</strong><div className="text-xs">+d10 · {d.adjusted}</div></div>)}</div>
   <div className="text-center"><p className="text-sm">{result.outcomeLabel}</p><p className="text-2xl font-mono text-amber-200">{mode==='support'?'+'+Math.min(3,Math.max(0,result.netSuccesses))+' ao teste pessoal':Math.max(0,result.netSuccesses)>=required?'Objetivo atingido':'Impacto potencial: '+Math.max(0,required-Math.max(0,result.netSuccesses))}</p></div>
   <button className={btn+' w-full'} type="button" onClick={()=>{setUsed(false);setResult(null)}}>Nova ação</button>
  </div>}</div>
 </BentoBox>
}
function GrowthPanel({q,editing,upgrade,select,change,startEdit,canEdit}:{q:Headquarters;editing:boolean;upgrade:Upgrade;select:(u:Upgrade)=>void;change:(q:Headquarters)=>void;startEdit:()=>void;canEdit:boolean}){
 const [reason,setReason]=useState('');const p=previewUpgrade(q,upgrade);
 const enough=p.ok&&(p.xp===0||(q.xp!==null&&q.xp>=p.xp))&&(p.gold===0||(q.gold!==null&&q.gold>=p.gold));
 const type=upgrade.kind;
 function choose(k:Upgrade['kind']){switch(k){case 'core':select({kind:k});break;case 'attribute':select({kind:k,key:'Instrumentação'});break;case 'build':select({kind:k,type:'guard'});break;case 'space':select({kind:k,amount:1});break;case 'specialization':select({kind:k,id:q.facilities[0]?.id||'',name:''});break;default:select({kind:k,id:q.facilities[0]?.id||''});}}
 function balance(key:'xp'|'gold',v:string){const n=v===''?null:Number(v);if(n!==null&&(!Number.isSafeInteger(n)||n<0))return;change({...q,[key]:n});}
 return <div className="space-y-3">
  <BentoBox title="Progressão coletiva" icon={<Coins size={16}/>} accentColor={accent} padding="compact">
   <div className="flex justify-between gap-2 text-xs text-slate-400"><span>Atributos {usedAttributes(q)}/{attributeBudget(q)}</span><span>Máx. {maxAttribute(q)}</span></div>
   {editing?<div className="grid grid-cols-2 gap-2 mt-3"><label><span className={label}>Saldo EXP coletiva</span><input aria-label="Saldo EXP coletiva" type="number" min={0} className={input} placeholder="A definir" value={q.xp??''} onChange={e=>balance('xp',e.target.value)}/></label><label><span className={label}>Saldo do caixa (ouro)</span><input aria-label="Saldo do caixa" type="number" min={0} className={input} placeholder="A definir" value={q.gold??''} onChange={e=>balance('gold',e.target.value)}/></label><p className="col-span-2 text-[11px] text-slate-400">Saldos separados das fichas individuais. Confirme receitas e pagamentos reais.</p></div>:<p className="mt-2 text-xs text-slate-400">{q.xp===null||q.gold===null?'Saldos ainda não definidos pelo mestre.':'Recursos coletivos · não debitam personagens.'}</p>}
  </BentoBox>
  <BentoBox title="Planejar melhoria" icon={<ArrowUp size={16}/>} accentColor={accent} padding="compact">
   <div className="space-y-3">
   <label><span className={label}>Tipo de melhoria</span><select className={input} value={type} onChange={e=>choose(e.target.value as Upgrade['kind'])}>{[['core','Core'],['attribute','Atributo'],['build','Nova instalação'],['facility','Nível da instalação'],['station','Estação adicional'],['specialization','Especialização'],['space','Expandir espaço']].map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label>
   {type==='attribute'&&<select className={input} aria-label="Atributo" value={upgrade.key} onChange={e=>select({kind:type,key:e.target.value as HQAttribute})}>{HQ_ATTRIBUTES.map(k=><option key={k} value={k}>{k} {q.attributes[k]}</option>)}</select>}
   {type==='build'&&<><select className={input} aria-label="Instalação do catálogo" value={upgrade.type} onChange={e=>select({...upgrade,type:e.target.value})}>{HQ_CATALOG.map(c=><option key={c.id} value={c.id}>{c.name} · {c.profile}</option>)}</select><label className="flex gap-2 items-center text-xs"><input type="checkbox" checked={!!upgrade.reclaim} onChange={e=>select({...upgrade,reclaim:e.target.checked})}/> Recuperar área existente em vez de ocupar espaço livre</label></>}
   {(type==='facility'||type==='station'||type==='specialization')&&<select className={input} aria-label="Instalação" value={upgrade.id} onChange={e=>select({...upgrade,id:e.target.value})}><option value="">Selecione a instalação</option>{q.facilities.map(f=><option key={f.id} value={f.id}>{f.name} · {f.quality}</option>)}</select>}
   {type==='specialization'&&<input className={input} aria-label="Tema da especialização" placeholder="Tema da especialização" value={upgrade.name} onChange={e=>select({...upgrade,name:e.target.value})}/>}
   {type==='space'&&<label><span className={label}>UE a construir</span><input className={input} type="number" min={1} max={100} value={upgrade.amount} onChange={e=>select({...upgrade,amount:Number(e.target.value)})}/></label>}
   {p.ok===true?<div className="rounded-xl border border-amber-400/20 bg-amber-500/5 p-3"><p className="font-medium text-amber-100">{p.description}</p><div className="grid grid-cols-2 gap-2 mt-2"><div><p className="text-[10px] text-slate-400">EXP</p><strong className="font-mono text-xl text-violet-200">{p.xp}</strong></div><div><p className="text-[10px] text-slate-400">OURO BASE</p><strong className="font-mono text-xl text-amber-200">{p.gold}</strong></div></div><p className="text-xs text-slate-400 mt-2">Espaço livre após: {freeArea(p.next)} UE · {p.next.facilities.length}/{CORE_LIMITS[p.next.core]} instalações</p>{!enough&&<p className="text-xs text-amber-300 mt-1">Recursos não definidos ou insuficientes.</p>}</div>:<p className="text-xs text-amber-300 border border-amber-400/20 rounded-xl p-3">{p.error}</p>}
   {editing?<><textarea rows={2} className={input} placeholder="Obra / materiais / conhecimento realmente obtidos" aria-label="Justificativa da melhoria" value={reason} onChange={e=>setReason(e.target.value)}/><button type="button" className={primary+' w-full'} disabled={!p.ok||!enough||!reason.trim()} onClick={()=>{try{change(applyUpgrade(q,upgrade,reason));setReason('')}catch(e){window.alert(errorText(e))}}}>Aplicar ao rascunho</button><p className="text-[11px] text-slate-400">Confirme a obra realizada. Os custos só entram na ficha compartilhada após Salvar.</p></>:canEdit?<button type="button" className={btn+' w-full'} onClick={startEdit}>Editar para aplicar melhorias</button>:<p className="text-xs text-slate-400">Planejamento em leitura. O mestre confirma construções e investimentos.</p>}
   </div>
  </BentoBox>
  <BentoBox title="Histórico de evolução" icon={<ScrollText size={16}/>} accentColor={accent} padding="compact">
   {q.log.length?q.log.map(l=><div key={l.id} className="border-b border-white/5 py-2 text-sm"><p>{l.description}</p><p className="text-[11px] text-slate-400">{new Date(l.at).toLocaleString('pt-BR')} · {l.xp} EXP · {l.gold} ouro</p></div>):<p className="text-xs text-slate-400">Sem investimentos registrados.</p>}
  </BentoBox>
 </div>
}
