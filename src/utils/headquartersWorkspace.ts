import type {CampaignWorkspaceState} from '../types';
import {createHeadquarters,validateHeadquarters,normalizeHeadquarters,availableStation,stations,facilitySkill,integrityPenalty,recordHQ,type HQSkill,type Headquarters} from './headquarters';
export type HQActor={role:'gamemaster'|'player'|'guest';username:string;name?:string};
export interface HeadquartersSnapshot {headquarters:Headquarters; persisted:boolean}
export function resolveHeadquarters(workspace:CampaignWorkspaceState,campaignId:string,actor:HQActor):HeadquartersSnapshot{
 const campaign=workspace.campaigns.find(c=>c.id===campaignId);
 if(!campaign||(actor.role!=='gamemaster'&&(actor.role!=='player'||!campaign.characterUsernames.includes(actor.username))))throw Error('Esta sessão não pertence à campanha selecionada.');
 const stored=workspace.headquarters&&Object.hasOwn(workspace.headquarters,campaignId)?workspace.headquarters[campaignId]:undefined;
 if(stored!==undefined&&!validateHeadquarters(stored))throw Error('Ficha de QG incompatível ou inválida. A versão existente foi preservada.');
 return {headquarters:stored===undefined?createHeadquarters(campaignId):normalizeHeadquarters(stored as Headquarters,campaignId),persisted:stored!==undefined};
}
export function prepareHeadquartersSave(workspace:CampaignWorkspaceState,campaignId:string,actor:HQActor,gmView:boolean,draft:Headquarters,expectedRevision:number,updatedAt:string){
 if(actor.role!=='gamemaster'||!gmView)throw Error('Apenas o mestre em modo GM pode editar a ficha.');
 if(!validateHeadquarters(draft)||draft.revision!==expectedRevision)throw Error('Ficha inválida.');
 const current=resolveHeadquarters(workspace,campaignId,actor);
 if(current.headquarters.revision!==expectedRevision)throw Error('Conflito: outro mestre atualizou este QG. Recarregue antes de confirmar.');
 const headquarters={...draft,assignments:current.headquarters.assignments??[],revision:expectedRevision+1};
 if(!validateHeadquarters(headquarters))throw Error('A edição conflita com estações ocupadas.');
 return {headquarters,workspace:{...workspace,updatedAt,headquarters:{...workspace.headquarters,[campaignId]:headquarters}}};
}

export type HQStationAction={kind:'occupy';facilityId:string;slot:number;activity:string;operator?:string;operatorUsername?:string}|{kind:'release';facilityId:string;slot:number}|{kind:'consume';facilityId:string;assignmentId:string;skill:HQSkill};
export function prepareHeadquartersStationChange(workspace:CampaignWorkspaceState,campaignId:string,actor:HQActor,gmView:boolean,action:HQStationAction,expectedRevision:number,updatedAt:string){
 const current=resolveHeadquarters(workspace,campaignId,actor);
 const q=current.headquarters,gm=actor.role==='gamemaster'&&gmView;
 if((!current.persisted&&action.kind!=='occupy')||q.revision!==expectedRevision)throw Error('QG desatualizado ou não ativado. Recarregue.');
 if(actor.role==='gamemaster'&&!gm)throw Error('Use o modo mestre para administrar estações.');
 const f=q.facilities.find(f=>f.id===action.facilityId);if(!f)throw Error('Instalação inexistente.');
 let assignments=[...(q.assignments??[])],description='';
 if(action.kind==='occupy'){
  if(integrityPenalty(q)===null||!availableStation(f)||!Number.isInteger(action.slot)||action.slot<1||action.slot>stations(f))throw Error('Estação indisponível.');
  const operator=(gm&&action.operator?.trim()||actor.name||actor.username).trim(),activity=action.activity.trim();
  const owner=gm&&action.operatorUsername?action.operatorUsername:actor.username;
  if(gm&&action.operatorUsername&&!workspace.campaigns.find(c=>c.id===campaignId)?.characterUsernames.includes(action.operatorUsername))throw Error('Personagem não pertence a esta campanha.');
  if(!activity||activity.length>150||operator.length>80)throw Error('Informe uma atividade e um operador válidos.');
  if(assignments.some(a=>a.facilityId===f.id&&a.slot===action.slot||a.operator.toLowerCase()===operator.toLowerCase()||(!gm||!!action.operatorUsername)&&a.owner===owner))throw Error('Estação ou operador já ocupado.');
  assignments.push({id:crypto.randomUUID(),facilityId:f.id,slot:action.slot,operator,owner,operatorUsername:gm?action.operatorUsername:actor.username,activity,used:false});description=operator+' ocupou '+f.name+' — '+activity;
 }else{
  const a=assignments.find(a=>a.facilityId===f.id&&(action.kind==='release'?a.slot===action.slot:a.id===action.assignmentId));
  if(!a||!gm&&a.owner!==actor.username)throw Error('Estação não pertence a este operador.');
  if(action.kind==='consume'){
   if(a.used||integrityPenalty(q)===null||facilitySkill(f,action.skill)<=0)throw Error('Apoio indisponível ou já utilizado nesta ocupação.');
   assignments=assignments.map(x=>x.id===a.id?{...x,used:true}:x);description=a.operator+' utilizou apoio de '+f.name+' · '+action.skill;
  }else{assignments=assignments.filter(x=>x.id!==a.id);description=a.operator+' liberou '+f.name;}
 }
 const headquarters=recordHQ({...q,assignments,revision:q.revision+1},description);
 if(!validateHeadquarters(headquarters))throw Error('Ocupação inválida.');
 return {headquarters,workspace:{...workspace,updatedAt,headquarters:{...workspace.headquarters,[campaignId]:headquarters}}};
}
