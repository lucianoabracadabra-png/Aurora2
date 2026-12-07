import type {Ability} from '../types';
import {formDraftJournal} from './formDraftJournal';
export type AbilityFormFields={name:string;description:string;mechanic:string;cost:string;inTraining:boolean;tags:string[]};
export type AbilityFormDraft={id:string;base:string|null;fields:AbilityFormFields;customTag:string};
export const emptyAbilityFields=():AbilityFormFields=>({name:'',description:'',mechanic:'',cost:'',inTraining:false,tags:[]});
export function abilityFingerprint(a:Ability):string{return JSON.stringify(a,(_key,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)}
export function currentAbility(list:Ability[],id:string):Ability|null{const found=list.filter(a=>a.id===id);return found.length===1?found[0]:null}
export function canEditAbility(list:Ability[],id:string,base:string){const item=currentAbility(list,id);return item!==null&&abilityFingerprint(item)===base}
export function abilityDraftSlot(id:string|null){return id?'ability:edit:'+id:'ability:create'}
export function validAbilityDraft(v:unknown):v is AbilityFormDraft{
 if(!v||typeof v!=='object'||Array.isArray(v))return false;
 const d=v as Partial<AbilityFormDraft>,f=d.fields;
 return typeof d.id==='string'&&d.id.length>0&&(d.base===null||typeof d.base==='string')&&typeof d.customTag==='string'&&!!f&&['name','description','mechanic','cost'].every(k=>typeof f[k as keyof AbilityFormFields]==='string')&&typeof f.inTraining==='boolean'&&Array.isArray(f.tags)&&f.tags.every(x=>typeof x==='string');
}
export const abilityDrafts={
 read:(scope:string|undefined,id:string|null)=>formDraftJournal.read(scope,abilityDraftSlot(id),validAbilityDraft),
 write:(scope:string|undefined,id:string|null,draft:AbilityFormDraft)=>formDraftJournal.write(scope,abilityDraftSlot(id),draft),
 clear:(scope:string|undefined,id:string|null)=>formDraftJournal.clear(scope,abilityDraftSlot(id)),
 status:(scope:string|undefined,id:string|null)=>formDraftJournal.status(scope,abilityDraftSlot(id),validAbilityDraft),
 versions:(scope:string|undefined,id:string|null)=>formDraftJournal.versions(scope,abilityDraftSlot(id),validAbilityDraft)
};
