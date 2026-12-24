import type {CampaignWorkspaceState} from '../types';
import {createHeadquarters,validateHeadquarters,normalizeHeadquarters,availableStation,stations,facilitySkill,integrityPenalty,recordHQ,moveHeadquartersMoney,type HQSkill,type Headquarters} from './headquarters';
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

export type HQStationAction=
 |{kind:'occupy';facilityId:string;slot:number;activity:string;operator?:string;operatorUsername?:string;projectId?:string;startedDay?:number}
 |{kind:'edit';facilityId:string;slot:number;activity:string;operator?:string;operatorUsername?:string;projectId?:string;startedDay?:number}
 |{kind:'release';facilityId:string;slot:number}
 |{kind:'consume';facilityId:string;assignmentId:string;skill:HQSkill};
export function prepareHeadquartersStationChange(workspace:CampaignWorkspaceState,campaignId:string,actor:HQActor,gmView:boolean,action:HQStationAction,expectedRevision:number,updatedAt:string){
 const current=resolveHeadquarters(workspace,campaignId,actor);
 const q=current.headquarters,gm=actor.role==='gamemaster'&&gmView;
 if((!current.persisted&&action.kind!=='occupy')||q.revision!==expectedRevision)throw Error('QG desatualizado ou não ativado. Recarregue.');
 if(actor.role==='gamemaster'&&!gm)throw Error('Use o modo mestre para administrar estações.');
 const f=q.facilities.find(f=>f.id===action.facilityId);if(!f)throw Error('Instalação inexistente.');
 let assignments=[...(q.assignments??[])],description='';
 if(action.kind==='occupy'){
  if(integrityPenalty(q)===null||!availableStation(f)||!Number.isInteger(action.slot)||action.slot<1||action.slot>stations(f))throw Error('Estação indisponível.');
  const operator=(action.operator?.trim()||actor.name||actor.username).trim(),activity=action.activity.trim();
  const operatorUsername=action.operatorUsername??(!action.operator?.trim()&&actor.role==='player'?actor.username:undefined);
  const owner=operatorUsername||actor.username;
  if(action.operatorUsername&&!workspace.campaigns.find(c=>c.id===campaignId)?.characterUsernames.includes(action.operatorUsername))throw Error('Personagem não pertence a esta campanha.');
  if(!activity||activity.length>150||operator.length>80)throw Error('Informe uma atividade e um operador válidos.');
  if(assignments.some(a=>a.facilityId===f.id&&a.slot===action.slot||a.operator.toLowerCase()===operator.toLowerCase()||!!operatorUsername&&a.operatorUsername===operatorUsername))throw Error('Estação ou operador já ocupado.');
  const projectId=action.projectId?.trim()||undefined;
  const startedDay=typeof action.startedDay==='number'&&Number.isSafeInteger(action.startedDay)?action.startedDay:undefined;
  const startedAt=Number.isFinite(Date.parse(updatedAt))?updatedAt:undefined;
  assignments.push({id:crypto.randomUUID(),facilityId:f.id,slot:action.slot,operator,owner,operatorUsername,activity,used:false,projectId,startedDay,startedAt});
  description=operator+' ocupou '+f.name+' — '+activity+' · por '+(actor.name||actor.username);
 }else if(action.kind==='edit'){
  const existing=assignments.find(a=>a.facilityId===f.id&&a.slot===action.slot);
  if(!existing)throw Error('Estação não está ocupada.');
  const operator=(action.operator?.trim()||existing.operator).trim(),activity=action.activity.trim();
  const operatorUsername=action.operatorUsername;
  const owner=operatorUsername||(operator.toLowerCase()===existing.operator.toLowerCase()?existing.owner:actor.username);
  if(operatorUsername&&!workspace.campaigns.find(c=>c.id===campaignId)?.characterUsernames.includes(operatorUsername))throw Error('Personagem não pertence a esta campanha.');
  if(!activity||activity.length>150||operator.length>80)throw Error('Informe uma atividade e um operador válidos.');
  if(assignments.some(a=>a.id!==existing.id&&(a.operator.toLowerCase()===operator.toLowerCase()||!!operatorUsername&&a.operatorUsername===operatorUsername)))throw Error('Operador já ocupado em outra estação.');
  const sameOperator=operator.toLowerCase()===existing.operator.toLowerCase()&&operatorUsername===existing.operatorUsername;
  const projectId=action.projectId?.trim()||undefined;
  const startedDay=action.startedDay!==undefined&&Number.isSafeInteger(action.startedDay)?action.startedDay:existing.startedDay;
  const startedAt=sameOperator?existing.startedAt:(Number.isFinite(Date.parse(updatedAt))?updatedAt:existing.startedAt);
  assignments=assignments.map(x=>x.id===existing.id?{...x,operator,owner,operatorUsername,activity,used:sameOperator?x.used:false,projectId,startedDay,startedAt}:x);
  description=operator+' atualizou '+f.name+' — '+activity+' · por '+(actor.name||actor.username);
 }else{
  const a=assignments.find(a=>a.facilityId===f.id&&(action.kind==='release'?a.slot===action.slot:a.id===action.assignmentId));
  if(!a||action.kind==='consume'&&!gm&&a.owner!==actor.username)throw Error('Estação não pertence a este operador.');
  if(action.kind==='consume'){
   if(a.used||integrityPenalty(q)===null||facilitySkill(f,action.skill)<=0)throw Error('Apoio indisponível ou já utilizado nesta ocupação.');
   assignments=assignments.map(x=>x.id===a.id?{...x,used:true}:x);description=a.operator+' utilizou apoio de '+f.name+' · '+action.skill;
  }else{assignments=assignments.filter(x=>x.id!==a.id);description=a.operator+' liberou '+f.name+' · por '+(actor.name||actor.username);}
 }
 const headquarters=recordHQ({...q,assignments,revision:q.revision+1},description);
 if(!validateHeadquarters(headquarters))throw Error('Ocupação inválida.');
 return {headquarters,workspace:{...workspace,updatedAt,headquarters:{...workspace.headquarters,[campaignId]:headquarters}}};
}

export type HQResourceAction={kind:'money';delta:number;reason:string;name?:string}|{kind:'xp';amount:number;reason:string};
export function prepareHeadquartersResourceChange(workspace:CampaignWorkspaceState,campaignId:string,actor:HQActor,gmView:boolean,action:HQResourceAction,expectedRevision:number,updatedAt:string){
 if(actor.role!=='gamemaster'||!gmView)throw Error('Apenas o mestre pode realizar esta operação.');
 const current=resolveHeadquarters(workspace,campaignId,actor),q=current.headquarters;
 if(q.revision!==expectedRevision)throw Error('O QG mudou; recarregue antes de confirmar.');
 const reason=action.reason.trim();
 if(reason.length>200)throw Error('Motivo muito longo.');
 let next:Headquarters;
 if(action.kind==='money'){
  const name=(action.name?.trim()||actor.name||actor.username);
  next=moveHeadquartersMoney(q,action.delta,reason||(action.delta>0?'Entrada externa':'Despesa do QG'),name,actor.username);
 }else{
  if(!Number.isSafeInteger(action.amount)||action.amount<=0||!Number.isSafeInteger((q.xp??0)+action.amount))throw Error('EXP inválido.');
  next=recordHQ({...q,xp:(q.xp??0)+action.amount},'EXP concedido por '+(actor.name||actor.username)+(reason?' — '+reason:''),action.amount);
 }
 const headquarters={...next,revision:q.revision+1};
 if(!validateHeadquarters(headquarters))throw Error('Recursos inválidos.');
 return {headquarters,workspace:{...workspace,updatedAt,headquarters:{...workspace.headquarters,[campaignId]:headquarters}}};
}
