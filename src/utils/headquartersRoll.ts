import type {DiceRollRequest} from './diceRollRequest';
import {HQ_AXES,integrityPenalty,skillSources,type Headquarters,type HQAttribute,type HQSkill} from './headquarters';

export type HeadquartersRollContext = {
  name: string;
  integrity: number;
  groups: Array<{category:string;theme:'rose'|'cyan'|'emerald';items:Array<{code:string;name:string;value:number}>}>;
  unavailableReason?: string;
  preferredAssignmentId?: string;
  source?: string;
  sourceId?: string;
  sources?: Array<{id:string;name:string;value:number;specializations:string[];assignments:Array<{id:string;operator:string}>}>;
  specializations?: string[];
};

export function headquartersContext(q:Headquarters,inspect=false):HeadquartersRollContext|null {
  const integrity=integrityPenalty(q);
  if(integrity===null&&!inspect)return null;
  return {name:q.name,integrity:integrity??0,unavailableReason:integrity===null?'QG interditado pela integridade.':undefined,groups:HQ_AXES.map(axis=>({
    category:axis.name,theme:axis.theme,items:axis.attrs.map(key=>({code:key,name:key,value:q.attributes[key]}))
  }))};
}

export function headquartersSkillRequest(q:Headquarters,skill:HQSkill,facilityId?:string,actor?:{username:string;gm:boolean},inspect=false):DiceRollRequest|null {
  const context=headquartersContext(q,inspect);
  const sources=skillSources(q,skill);
  const source=facilityId?sources.find(s=>s.facility.id===facilityId):sources[0];
  const axis=HQ_AXES.find(a=>(a.skills as readonly string[]).includes(skill));
  if(!context||!axis||(!source&&!inspect))return null;
  if(!source)return {type:'skill',name:skill,dots:0,theme:axis.theme,headquarters:{...context,unavailableReason:context.unavailableReason??'Nenhuma infraestrutura funcional fornece esta perícia para o teste.',sources:[]}};
  return {type:'skill',name:skill,dots:source.value,theme:axis.theme,
    headquarters:{...context,source:source.facility.name,sourceId:source.facility.id,specializations:[...source.facility.specializations],sources:sources.map(s=>({id:s.facility.id,name:s.facility.name,value:s.value,specializations:[...s.facility.specializations],assignments:(q.assignments??[]).filter(a=>a.facilityId===s.facility.id&&!a.used&&actor&&(actor.gm||a.owner===actor.username)).map(a=>({id:a.id,operator:a.operator}))}))}};
}

export function headquartersAttributeRequest(q:Headquarters,key:HQAttribute,inspect=false):DiceRollRequest|null {
  const context=headquartersContext(q,inspect),axis=HQ_AXES.find(a=>(a.attrs as readonly string[]).includes(key));
  if(!context||!axis)return null;
  return {type:'attribute',name:key,value:q.attributes[key],theme:axis.theme,gmBonus:context.integrity,headquarters:context};
}
export const headquartersSupportBonus=(net:number)=>Math.min(3,Math.max(0,net));
