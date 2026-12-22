import React, {useState} from 'react';
import type {Ability,Trait} from '../../types';
import {Traits as CharacterTraits} from '../Traits';
import {AbilityProfileCard,AbilityDetailModal,NewAbilityButton,AbilityEditorModal,AbilityNameField,AbilityMechanicField} from '../abilities/AbilityPresentation';
import {Button} from '../ui/Button';
import {ConfirmModal} from '../ui/ConfirmModal';
import {HQ_TRAIT_CATALOG} from '../../utils/headquartersCatalog';
import {facilityType,traitAvailable,traitsForSource,type Headquarters,type HQRecord,type HQSkill} from '../../utils/headquarters';

type Props={q:Headquarters;editing:boolean;change:(q:Headquarters)=>void;facilityId?:string;only?:'traits'|'abilities'};
type Metadata=Pick<HQRecord,'facilityId'|'active'|'source'|'minQuality'|'skill'>;
const field='cosmic-dialog-field bg-black/50 border border-white/10 p-2.5 text-slate-100 text-xs focus:outline-none focus:border-violet-500/60 w-full min-w-0';
const caption='cosmic-dialog-label uppercase tracking-wider';
const kindFor=(type:Trait['type']):HQRecord['kind']=>type==='advantage'?'qualidade':'defeito';
const catalogEntry=(t:HQRecord)=>HQ_TRAIT_CATALOG.find(c=>c.name===t.name);
const availability=(q:Headquarters,t:HQRecord)=>!t.active?'Inativa':!traitAvailable(q,t)?'Fonte indisponível':undefined;
const metadata=(t:HQRecord|undefined,facilityId?:string):Metadata=>t?{
 facilityId:t.facilityId,active:t.active,source:t.source??catalogEntry(t)?.source??'',minQuality:t.minQuality??catalogEntry(t)?.minQuality??1,skill:t.skill
}:{facilityId,active:true,source:'',minQuality:1};
const asTrait=(t:HQRecord):Trait=>({id:t.id,name:t.name,description:t.description,type:t.kind==='qualidade'?'advantage':'disadvantage',value:0});
const asAbility=(t:HQRecord):Ability=>({id:t.id,name:t.name,mechanic:t.description,description:'',cost:''});

function RecordDetails({q,t}:{q:Headquarters;t:HQRecord}){
 return <div className="cosmic-section-c border p-3 space-y-1.5 text-xs">
   <div className="flex justify-between gap-2"><span className="text-white/50">Estado</span><span className={traitAvailable(q,t)?'text-emerald-300':'text-amber-300'}>{availability(q,t)??'Ativa'}</span></div>
   <div className="flex justify-between gap-2"><span className="text-white/50">Vínculo</span><span className="text-right break-words">{q.facilities.find(f=>f.id===t.facilityId)?.name??'Core / estrutura'}</span></div>
   <div className="flex justify-between gap-2"><span className="text-white/50">Qualidade mínima</span><span>{t.minQuality??catalogEntry(t)?.minQuality??1}</span></div>
   {t.skill&&<div className="flex justify-between gap-2"><span className="text-white/50">Perícia</span><span>{t.skill}</span></div>}
   {(t.source||catalogEntry(t)?.source)&&<div className="pt-1"><span className="text-white/50">Origem / condição</span><p className="mt-1 text-white/75 break-words">{t.source||catalogEntry(t)?.source}</p></div>}
 </div>;
}

function RecordEditor({q,value,setValue,kind,id,fill}:{q:Headquarters;value:Metadata;setValue:(v:Metadata)=>void;kind:HQRecord['kind'];id?:string;fill:(name:string,description:string)=>void}){
 const f=q.facilities.find(f=>f.id===value.facilityId);
 const options=f?[facilityType(f).primary,facilityType(f).secondary]:[];
 const catalog=HQ_TRAIT_CATALOG.filter(c=>c.kind===kind&&!q.traits.some(t=>t.id!==id&&t.name.toLocaleLowerCase()===c.name.toLocaleLowerCase()));
 return <div className="space-y-3">
   <label className="flex flex-col gap-1"><span className={caption}>Catálogo</span><select className={field} aria-label="Catálogo de características" value="" onChange={e=>{const c=catalog.find(c=>c.name===e.target.value);if(c){setValue({...value,source:c.source,minQuality:c.minQuality,skill:undefined});fill(c.name,c.description);}}}><option value="">Personalizada / selecionar do catálogo</option>{catalog.map(c=><option key={c.name}>{c.name}</option>)}</select></label>
   <div className="grid grid-cols-2 gap-2">
    <label className="flex flex-col gap-1 min-w-0"><span className={caption}>Vínculo</span><select className={field} aria-label="Vínculo" value={value.facilityId??''} onChange={e=>setValue({...value,facilityId:e.target.value||undefined,skill:undefined})}><option value="">Core / estrutura</option>{q.facilities.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select></label>
    <label className="flex flex-col gap-1 min-w-0"><span className={caption}>Qualidade mínima</span><input className={field} type="number" min={1} max={7} value={value.minQuality??1} onChange={e=>setValue({...value,minQuality:Math.max(1,Math.min(7,Math.floor(Number(e.target.value)||1)))})}/></label>
   </div>
   {f&&<label className="flex flex-col gap-1"><span className={caption}>Perícia vinculada</span><select className={field} aria-label="Perícia vinculada" value={value.skill??''} onChange={e=>setValue({...value,skill:(e.target.value||undefined) as HQSkill|undefined})}><option value="">Sem vínculo com perícia</option>{options.map(s=><option key={s}>{s}</option>)}</select></label>}
   <label className="flex flex-col gap-1"><span className={caption}>Origem / condição</span><input className={field} value={value.source??''} onChange={e=>setValue({...value,source:e.target.value})}/></label>
   <label className="flex items-center gap-2 text-xs text-white/75"><input type="checkbox" checked={value.active} onChange={e=>setValue({...value,active:e.target.checked})}/> Ativa</label>
 </div>;
}

export function HeadquartersTraits({q,editing,change,facilityId,only}:Props){
 const records=(only?q.traits:traitsForSource(q,facilityId)).filter(t=>!only||(t.kind==='habilidade')===(only==='abilities'));
 const traits=records.filter(t=>t.kind!=='habilidade');
 const abilities=records.filter(t=>t.kind==='habilidade');
 const [traitDraft,setTraitDraft]=useState<Metadata>(()=>metadata(undefined,facilityId));
 const [abilityDraft,setAbilityDraft]=useState<(Metadata&{id?:string;name:string;description:string})|null>(null);
 const [selected,setSelected]=useState<string|null>(null);
 const [confirm,setConfirm]=useState(false);
 const current=q.traits.find(t=>t.id===selected);
 const valid=(name:string,desc:string,id?:string)=>!!name.trim()&&!!desc.trim()&&!q.traits.some(t=>t.id!==id&&t.name.trim().toLocaleLowerCase()===name.trim().toLocaleLowerCase());
 const save=(t:HQRecord)=>change({...q,traits:q.traits.some(x=>x.id===t.id)?q.traits.map(x=>x.id===t.id?t:x):[...q.traits,t]});
 const remove=(id:string)=>change({...q,traits:q.traits.filter(t=>t.id!==id)});
 const saveTrait=(t:Omit<Trait,'id'>,id?:string)=>save({id:id??crypto.randomUUID(),name:t.name,description:t.description,kind:kindFor(t.type),...traitDraft});
 const openAbility=(t?:HQRecord)=>{
   setSelected(t?.id??null);
   setAbilityDraft(editing?{id:t?.id,name:t?.name??'',description:t?.description??'',...metadata(t,facilityId)}:null);
 };
 const close=()=>{setSelected(null);setAbilityDraft(null);setConfirm(false)};
 const abilityEditor=editing&&abilityDraft?<div className="flex flex-col gap-3">
   <RecordEditor q={q} value={abilityDraft} setValue={v=>setAbilityDraft(prev=>prev?{...prev,facilityId:v.facilityId,active:v.active,source:v.source,minQuality:v.minQuality,skill:v.skill}:prev)} kind="habilidade" id={abilityDraft.id} fill={(name,description)=>setAbilityDraft(prev=>prev?{...prev,name,description}:prev)}/>
   <AbilityNameField value={abilityDraft.name} onChange={name=>setAbilityDraft({...abilityDraft,name})}/>
   <AbilityMechanicField value={abilityDraft.description} onChange={description=>setAbilityDraft({...abilityDraft,description})}/>
 </div>:undefined;
 if(!records.length&&!editing)return null;
 return <div className="space-y-3 min-w-0">
   {only!=='abilities'&&(traits.length>0||editing)&&<CharacterTraits data={traits.map(asTrait)} readonly={!editing} add={t=>saveTrait(t)} update={t=>saveTrait(t,t.id)} remove={remove}
    headquarters={{
      onOpen:t=>setTraitDraft(metadata(t?q.traits.find(r=>r.id===t.id):undefined,facilityId)),
      status:t=>{const r=q.traits.find(x=>x.id===t.id);return r?availability(q,r):undefined},
      details:t=>{const r=q.traits.find(x=>x.id===t.id);return r?<RecordDetails q={q} t={r}/>:null},
      editor:({id,type,setTitle,setDescription})=><RecordEditor q={q} value={traitDraft} setValue={setTraitDraft} kind={kindFor(type)} id={id} fill={(n,d)=>{setTitle(n);setDescription(d)}}/>,
      valid,
    }}/>}
   {only!=='traits'&&(abilities.length>0||editing)&&<div className="flex flex-col gap-3">
    <div className="flex items-center justify-between gap-2 flex-wrap">{!only&&<h3 className="text-[10px] uppercase tracking-widest font-bold text-fuchsia-400">Habilidades especiais</h3>}{editing&&<NewAbilityButton onClick={()=>openAbility()}/>}</div>
    {abilities.map(t=><AbilityProfileCard key={t.id} ability={asAbility(t)} status={availability(q,t)} muted={!traitAvailable(q,t)} editable={editing} onOpen={()=>openAbility(t)}/>)}
   </div>}
   <AbilityDetailModal ability={!editing&&current?asAbility(current):null} status={current?availability(q,current):undefined} onClose={close} details={current?<RecordDetails q={q} t={current}/>:undefined}/>
   <AbilityEditorModal isOpen={!!abilityEditor} onClose={close} title={current?'Editar: '+current.name:'Nova Habilidade Especial'}
    footer={abilityEditor&&abilityDraft?<div className="cosmic-dialog-actions justify-between w-full">
      {current&&<Button type="button" size="sm" theme="rose" variant="secondary" onClick={()=>setConfirm(true)}>Excluir</Button>}
      <div className="cosmic-dialog-actions ml-auto"><Button type="button" size="sm" variant="ghost" onClick={close}>Cancelar</Button>
      <Button type="button" size="sm" disabled={!valid(abilityDraft.name,abilityDraft.description,abilityDraft.id)} onClick={()=>{const {id,name,description,...meta}=abilityDraft;save({id:id??crypto.randomUUID(),name:name.trim(),description:description.trim(),kind:'habilidade',...meta});close()}}>Salvar</Button></div>
    </div>:undefined}>{abilityEditor}</AbilityEditorModal>
   <ConfirmModal isOpen={confirm&&!!current} onClose={()=>setConfirm(false)} onConfirm={()=>{if(current)remove(current.id);close()}} title="Excluir habilidade" itemName={current?.name} message="Tem certeza que deseja excluir esta habilidade do QG?" confirmLabel="Excluir"/>
 </div>;
}
