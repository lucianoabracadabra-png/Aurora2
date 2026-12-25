import type {CampaignWorkspaceState} from '../types';
import {
 createHeadquarters,validateHeadquarters,normalizeHeadquarters,availableStation,stations,facilitySkill,integrityPenalty,recordHQ,moveHeadquartersMoney,
 HQ_PROJECT_KINDS,HQ_PROJECT_RARITIES,HQ_DEDICATION_VALUES,
 type HQSkill,type HQProject,type HQProjectKind,type HQProjectRarity,type HQDedication,type HQProjectParticipant,type HQProjectEvaluation,type HQDedicationChangeEntry,type Headquarters
} from './headquarters';
import {
 DEFAULT_PROJECT_RARITY,buildSuggestedEvaluations,buildProjectCompletionReport,formatExpValue,round2,type CompleteProjectInput
} from './headquartersProjects';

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
 |{kind:'occupy';facilityId:string;slot:number;activity:string;operator?:string;operatorUsername?:string;operatorKind?:'player'|'recurring-npc'|'random-npc';projectId?:string;startedDay?:number}
 |{kind:'edit';facilityId:string;slot:number;activity:string;operator?:string;operatorUsername?:string;operatorKind?:'player'|'recurring-npc'|'random-npc';projectId?:string;startedDay?:number}
 |{kind:'release';facilityId:string;slot:number}
 |{kind:'consume';facilityId:string;assignmentId:string;skill:HQSkill};

function syncStationReleaseToProjects(projects:HQProject[],assignmentId:string,actorLabel:string,updatedAt:string,currentDay?:number):HQProject[]{
 return projects.map(p=>{
  const parts=p.participants??[];
  const idx=parts.findIndex(part=>part.stationAssignmentId===assignmentId);
  if(idx===-1)return p;
  const target=parts[idx];
  const nextParts=parts.map((part,i)=>i===idx?{...part,active:false,stationAssignmentId:undefined,stationFacilityId:undefined,leftDay:currentDay??part.leftDay}:part);
  return {...p,participants:nextParts,dedicationHistory:[...(p.dedicationHistory??[]),{id:crypto.randomUUID(),participantId:target.id,participantName:target.name,dedication:target.dedication,changedAtDay:currentDay,changedAtIso:updatedAt,changedBy:actorLabel,action:'paused' as const}].slice(-400)};
 });
}

function syncStationLinkToProjects(
 projects:HQProject[],
 assignment:{id:string;facilityId:string;operator:string;operatorUsername?:string;startedDay?:number},
 operatorKind:'player'|'recurring-npc'|'random-npc',
 projectId:string|undefined,
 actorLabel:string,
 updatedAt:string,
 fallbackDay?:number
):HQProject[]{
 // Primeiro desvincula esta estação de qualquer projeto que não seja o selecionado.
 let next=projects.map(p=>{
  if(p.id===projectId)return p;
  const parts=p.participants??[];
  const idx=parts.findIndex(part=>part.stationAssignmentId===assignment.id);
  if(idx===-1)return p;
  const target=parts[idx];
  return {
   ...p,
   participants:parts.map((part,i)=>i===idx?{...part,active:false,stationAssignmentId:undefined,stationFacilityId:undefined,leftDay:fallbackDay??part.leftDay}:part),
   dedicationHistory:[...(p.dedicationHistory??[]),{id:crypto.randomUUID(),participantId:target.id,participantName:target.name,dedication:target.dedication,changedAtDay:fallbackDay,changedAtIso:updatedAt,changedBy:actorLabel,action:'paused' as const}].slice(-400),
  };
 });
 if(!projectId)return next;
 const targetIdx=next.findIndex(p=>p.id===projectId);
 if(targetIdx===-1)throw Error('Projeto vinculado não encontrado.');
 const targetProj=next[targetIdx];
 if(targetProj.status==='concluído')throw Error('Não é possível vincular nova estação a um projeto já concluído.');
 const parts=[...(targetProj.participants??[])];
 const opNorm=assignment.operator.trim().toLocaleLowerCase('pt-BR');
 const existingIdx=parts.findIndex(part=>
  part.stationAssignmentId===assignment.id
  ||(assignment.operatorUsername&&part.username===assignment.operatorUsername)
  ||part.name.trim().toLocaleLowerCase('pt-BR')===opNorm
 );
 const joinedDay=assignment.startedDay??fallbackDay;
 if(existingIdx>=0){
  const existing=parts[existingIdx];
  const updatedPart:HQProjectParticipant={
   ...existing,
   name:assignment.operator,
   ...(assignment.operatorUsername?{username:assignment.operatorUsername}:{}),
   kind:operatorKind,
   active:true,
   leftDay:undefined,
   joinedDay:existing.joinedDay??joinedDay,
   stationAssignmentId:assignment.id,
   stationFacilityId:assignment.facilityId,
  };
  parts[existingIdx]=updatedPart;
  const hist:HQDedicationChangeEntry[]=existing.active
   ?(targetProj.dedicationHistory??[])
   :[...(targetProj.dedicationHistory??[]),{id:crypto.randomUUID(),participantId:existing.id,participantName:assignment.operator,dedication:existing.dedication,changedAtDay:joinedDay,changedAtIso:updatedAt,changedBy:actorLabel,action:'resumed' as const}].slice(-400);
  next[targetIdx]={...targetProj,participants:parts,dedicationHistory:hist};
 }else{
  const newPart:HQProjectParticipant={
   id:crypto.randomUUID(),
   name:assignment.operator,
   ...(assignment.operatorUsername?{username:assignment.operatorUsername}:{}),
   kind:operatorKind,
   dedication:1,
   active:true,
   ...(joinedDay!==undefined?{joinedDay}:{}),
   stationAssignmentId:assignment.id,
   stationFacilityId:assignment.facilityId,
   accumulatedJE:0,
   activeDays:0,
   personDays:0,
  };
  const addedEntry:HQDedicationChangeEntry={id:crypto.randomUUID(),participantId:newPart.id,participantName:newPart.name,dedication:1,changedAtDay:joinedDay,changedAtIso:updatedAt,changedBy:actorLabel,action:'added'};
  next[targetIdx]={
   ...targetProj,
   participants:[...parts,newPart],
   dedicationHistory:[...(targetProj.dedicationHistory??[]),addedEntry].slice(-400),
  };
 }
 return next;
}

export function prepareHeadquartersStationChange(workspace:CampaignWorkspaceState,campaignId:string,actor:HQActor,gmView:boolean,action:HQStationAction,expectedRevision:number,updatedAt:string){
 const current=resolveHeadquarters(workspace,campaignId,actor);
 const q=current.headquarters,gm=actor.role==='gamemaster'&&gmView;
 if((!current.persisted&&action.kind!=='occupy')||q.revision!==expectedRevision)throw Error('QG desatualizado ou não ativado. Recarregue.');
 if(actor.role==='gamemaster'&&!gm)throw Error('Use o modo mestre para administrar estações.');
 const f=q.facilities.find(f=>f.id===action.facilityId);if(!f)throw Error('Instalação inexistente.');
 let assignments=[...(q.assignments??[])],projects=[...(q.projects??[])],description='';
 const actorLabel=actor.name||actor.username;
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
  const assignmentId=crypto.randomUUID();
  assignments.push({id:assignmentId,facilityId:f.id,slot:action.slot,operator,owner,operatorUsername,activity,used:false,projectId,startedDay,startedAt});
  if(projectId){
   const opKind=action.operatorKind??(operatorUsername?'player':'random-npc');
   projects=syncStationLinkToProjects(projects,{id:assignmentId,facilityId:f.id,operator,operatorUsername,startedDay},opKind,projectId,actorLabel,updatedAt,q.lastClockDay);
  }
  description=operator+' ocupou '+f.name+' — '+activity+' · por '+actorLabel;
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
  const opKind=action.operatorKind??(operatorUsername?'player':'random-npc');
  projects=syncStationLinkToProjects(projects,{id:existing.id,facilityId:f.id,operator,operatorUsername,startedDay},opKind,projectId,actorLabel,updatedAt,q.lastClockDay);
  description=operator+' atualizou '+f.name+' — '+activity+' · por '+actorLabel;
 }else{
  const a=assignments.find(a=>a.facilityId===f.id&&(action.kind==='release'?a.slot===action.slot:a.id===action.assignmentId));
  if(!a||action.kind==='consume'&&!gm&&a.owner!==actor.username)throw Error('Estação não pertence a este operador.');
  if(action.kind==='consume'){
   if(a.used||integrityPenalty(q)===null||facilitySkill(f,action.skill)<=0)throw Error('Apoio indisponível ou já utilizado nesta ocupação.');
   assignments=assignments.map(x=>x.id===a.id?{...x,used:true}:x);description=a.operator+' utilizou apoio de '+f.name+' · '+action.skill;
  }else{
   assignments=assignments.filter(x=>x.id!==a.id);
   projects=syncStationReleaseToProjects(projects,a.id,actorLabel,updatedAt,q.lastClockDay);
   description=a.operator+' liberou '+f.name+' · por '+actorLabel;
  }
 }
 const headquarters=recordHQ({...q,assignments,projects,revision:q.revision+1},description);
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
  if(typeof action.amount!=='number'||!Number.isFinite(action.amount)||action.amount<=0||!Number.isFinite((q.xp??0)+action.amount))throw Error('EXP inválido.');
  const nextXp=round2((q.xp??0)+action.amount);
  next=recordHQ({...q,xp:nextXp},'EXP concedido por '+(actor.name||actor.username)+(reason?' — '+reason:''),round2(action.amount));
 }
 const headquarters={...next,revision:q.revision+1};
 if(!validateHeadquarters(headquarters))throw Error('Recursos inválidos.');
 return {headquarters,workspace:{...workspace,updatedAt,headquarters:{...workspace.headquarters,[campaignId]:headquarters}}};
}

export type HQProjectAction=
 |{
   kind:'create';
   name:string;
   status?:HQProject['status'];
   projectKind?:HQProjectKind;
   rarity?:HQProjectRarity;
   objective?:string;
   facilityId?:string;
   targetDays?:number;
   targetJE?:number;
   createdDay?:number;
   startedDay?:number;
   plannedCost?:string;
   plannedCostCopper?:number;
   notes?:string;
   autoSuggestEvaluations?:boolean;
  }
 |{
   kind:'update';
   id:string;
   name?:string;
   status?:HQProject['status'];
   projectKind?:HQProjectKind;
   rarity?:HQProjectRarity;
   objective?:string|null;
   facilityId?:string|null;
   targetDays?:number|null;
   targetJE?:number|null;
   startedDay?:number|null;
   plannedCost?:string|null;
   actualCost?:string|null;
   plannedCostCopper?:number|null;
   actualCostCopper?:number|null;
   notes?:string;
  }
 |{kind:'remove';id:string}
 |{kind:'toggleStatus';id:string;currentDay?:number}
 |{
   kind:'manageParticipant';
   id:string;
   op:'add'|'update'|'remove';
   participantId?:string;
   name?:string;
   username?:string;
   participantKind?:'player'|'recurring-npc'|'random-npc';
   dedication?:HQDedication;
   active?:boolean;
   currentDay?:number;
   reason?:string;
  }
 |{
   kind:'manageEvaluation';
   id:string;
   op:'add'|'record'|'void'|'remove'|'resuggest';
   evaluationId?:string;
   title?:string;
   milestonePercent?:number;
   critical?:boolean;
   attributeName?:string;
   skillName?:string;
   difficulty?:number;
   formula?:string;
   rollModifier?:'normal'|'vantagem'|'desvantagem';
   netSuccesses?:number;
   grossHits?:number;
   baseOnes?:number;
   characterName?:string;
   characterUsername?:string;
   facilityId?:string;
   stationSlot?:number;
   executedDay?:number;
   executedDateLabel?:string;
   notes?:string;
   mechanicalConsequence?:string;
   narrativeConsequence?:string;
   reason?:string;
   manualEntry?:boolean;
   replaceWithNew?:boolean;
  }
 |{
   kind:'complete';
   id:string;
   input:Omit<CompleteProjectInput,'completedAtIso'|'completedBy'>;
  }
 |{kind:'acknowledgeRollback';id:string}
 |{kind:'updateSettings';expDivisor:number};

export function prepareHeadquartersProjectChange(workspace:CampaignWorkspaceState,campaignId:string,actor:HQActor,gmView:boolean,action:HQProjectAction,expectedRevision:number,updatedAt:string){
 const current=resolveHeadquarters(workspace,campaignId,actor);
 const q=current.headquarters,gm=actor.role==='gamemaster'&&gmView;
 if(q.revision!==expectedRevision)throw Error('O QG mudou; recarregue antes de confirmar.');
 if(actor.role==='gamemaster'&&!gm)throw Error('Use o modo mestre para administrar projetos.');
 const actorLabel=actor.name||actor.username;
 let projects=[...(q.projects??[])],assignments=[...(q.assignments??[])],projectSettings=q.projectSettings,xp=q.xp,xpGrant=0,description='';

 if(action.kind==='updateSettings'){
  if(!gm)throw Error('Apenas o mestre em modo GM pode alterar o divisor de EXP dos projetos.');
  if(typeof action.expDivisor!=='number'||!Number.isFinite(action.expDivisor)||action.expDivisor<1||action.expDivisor>1000){
   throw Error('Divisor de EXP deve ser um número entre 1 e 1000.');
  }
  projectSettings={expDivisor:round2(action.expDivisor)};
  description='Divisor de EXP de projetos ajustado para '+projectSettings.expDivisor+' · por '+actorLabel;
 }else if(action.kind==='create'){
  const name=action.name.trim();
  if(!name||name.length>120)throw Error('Informe um nome válido para o projeto.');
  const facilityId=action.facilityId?.trim()||undefined;
  if(facilityId&&!q.facilities.some(f=>f.id===facilityId))throw Error('Instalação inexistente.');
  const projectKind=action.projectKind&&HQ_PROJECT_KINDS.includes(action.projectKind)?action.projectKind:undefined;
  const rarity=action.rarity&&HQ_PROJECT_RARITIES.includes(action.rarity)?action.rarity:DEFAULT_PROJECT_RARITY;
  const targetDays=action.targetDays!==undefined?(Number.isSafeInteger(action.targetDays)&&action.targetDays>=1&&action.targetDays<=10000?action.targetDays:(() => {throw Error('Prazo em dias inválido.')})()):undefined;
  const targetJE=action.targetJE!==undefined?(typeof action.targetJE==='number'&&Number.isFinite(action.targetJE)&&action.targetJE>=0.5&&action.targetJE<=1000000?round2(action.targetJE):(() => {throw Error('Jornadas Efetivas alvo inválidas.')})()):undefined;
  const startedDay=action.startedDay!==undefined?(Number.isSafeInteger(action.startedDay)&&action.startedDay>=0?action.startedDay:(() => {throw Error('Dia de início inválido.')})()):undefined;
  const createdDay=action.createdDay!==undefined&&Number.isSafeInteger(action.createdDay)?action.createdDay:q.lastClockDay;
  const objective=action.objective?.trim()||undefined;
  if(objective&&objective.length>600)throw Error('Objetivo muito longo.');
  const plannedCost=action.plannedCost?.trim()||undefined;
  if(plannedCost&&plannedCost.length>200)throw Error('Custo previsto muito longo.');
  const notes=action.notes?.trim()||undefined;
  if(notes&&notes.length>800)throw Error('Observação muito longa.');
  const status=action.status==='concluído'?'em andamento':(action.status??'em andamento');
  const shouldSuggest=action.autoSuggestEvaluations===true||(action.autoSuggestEvaluations!==false&&(action.rarity!==undefined||targetDays!==undefined||targetJE!==undefined));
  const evaluations=shouldSuggest?buildSuggestedEvaluations(rarity,targetDays??(targetJE?Math.ceil(targetJE):undefined),facilityId):undefined;
  const clockCursor=status==='em andamento'?(q.lastClockDay??startedDay):undefined;
  const entry:HQProject={
   id:crypto.randomUUID(),
   name,
   status,
   rarity,
   ...(projectKind?{kind:projectKind}:{}),
   ...(objective?{objective}:{}),
   ...(facilityId?{facilityId}:{}),
   ...(targetDays!==undefined?{targetDays}:{}),
   ...(targetJE!==undefined?{targetJE}:{}),
   ...(createdDay!==undefined?{createdDay}:{}),
   ...(startedDay!==undefined?{startedDay}:{}),
   ...(clockCursor!==undefined?{lastProcessedDay:clockCursor}:{}),
   ...(plannedCost?{plannedCost}:{}),
   ...(action.plannedCostCopper!==undefined?{plannedCostCopper:action.plannedCostCopper}:{}),
   ...(notes?{notes}:{}),
   ...(evaluations?{evaluations}:{}),
  };
  projects=[...projects,entry];
  description='Projeto criado: '+name+' (Raridade '+rarity+') · por '+actorLabel;
 }else if(action.kind==='update'){
  const existing=projects.find(p=>p.id===action.id);
  if(!existing)throw Error('Projeto não encontrado.');
  if(existing.status==='concluído'||existing.completionReport?.credited)throw Error('Projetos concluídos são imutáveis.');
  const name=(action.name??existing.name).trim();
  if(!name||name.length>120)throw Error('Nome de projeto inválido.');
  const facilityId=action.facilityId===null?undefined:action.facilityId!==undefined?(action.facilityId.trim()||undefined):existing.facilityId;
  if(facilityId&&!q.facilities.some(f=>f.id===facilityId))throw Error('Instalação inexistente.');
  const targetDays=action.targetDays===null?undefined:action.targetDays!==undefined?action.targetDays:existing.targetDays;
  if(targetDays!==undefined&&(!Number.isSafeInteger(targetDays)||targetDays<1||targetDays>10000))throw Error('Prazo em dias inválido.');
  const targetJE=action.targetJE===null?undefined:action.targetJE!==undefined?round2(action.targetJE):existing.targetJE;
  if(targetJE!==undefined&&(typeof targetJE!=='number'||!Number.isFinite(targetJE)||targetJE<0.5||targetJE>1000000))throw Error('Jornadas Efetivas alvo inválidas.');
  const startedDay=action.startedDay===null?undefined:action.startedDay!==undefined?action.startedDay:existing.startedDay;
  if(startedDay!==undefined&&(!Number.isSafeInteger(startedDay)||startedDay<0))throw Error('Dia de início inválido.');
  const objective=action.objective===null?undefined:action.objective!==undefined?(action.objective.trim()||undefined):existing.objective;
  if(objective&&objective.length>600)throw Error('Objetivo muito longo.');
  const plannedCost=action.plannedCost===null?undefined:action.plannedCost!==undefined?(action.plannedCost.trim()||undefined):existing.plannedCost;
  const actualCost=action.actualCost===null?undefined:action.actualCost!==undefined?(action.actualCost.trim()||undefined):existing.actualCost;
  const plannedCostCopper=action.plannedCostCopper===null?undefined:action.plannedCostCopper!==undefined?action.plannedCostCopper:existing.plannedCostCopper;
  const actualCostCopper=action.actualCostCopper===null?undefined:action.actualCostCopper!==undefined?action.actualCostCopper:existing.actualCostCopper;
  const notes=action.notes!==undefined?(action.notes.trim()||undefined):existing.notes;
  if(notes&&notes.length>800)throw Error('Observação muito longa.');
  const projectKind=action.projectKind??existing.kind;
  const rarity=action.rarity&&HQ_PROJECT_RARITIES.includes(action.rarity)?action.rarity:existing.rarity;
  const status=action.status??existing.status;
  const nextEntry:HQProject={
   ...existing,
   name,
   status,
   kind:projectKind,
   rarity,
   objective,
   facilityId,
   targetDays,
   targetJE,
   startedDay,
   plannedCost,
   actualCost,
   plannedCostCopper,
   actualCostCopper,
   notes,
  };
  projects=projects.map(p=>p.id===existing.id?nextEntry:p);
  description='Projeto atualizado: '+name+' ('+status+') · por '+actorLabel;
 }else if(action.kind==='toggleStatus'){
  const existing=projects.find(p=>p.id===action.id);
  if(!existing)throw Error('Projeto não encontrado.');
  if(existing.status==='concluído'||existing.completionReport?.credited)throw Error('Projetos concluídos não podem ser reabertos por este controle.');
  const nextStatus:HQProject['status']=existing.status==='em andamento'?'pausado':'em andamento';
  const refDay=action.currentDay??q.lastClockDay;
  const nextEntry:HQProject={
   ...existing,
   status:nextStatus,
   ...(nextStatus==='em andamento'?{
    startedDay:existing.startedDay??refDay,
    ...(refDay!==undefined?{lastProcessedDay:refDay}:{}),
   }:{}),
  };
  projects=projects.map(p=>p.id===existing.id?nextEntry:p);
  description=(nextStatus==='pausado'?'Projeto pausado: ':'Projeto em andamento: ')+existing.name+' · por '+actorLabel;
 }else if(action.kind==='manageParticipant'){
  const existing=projects.find(p=>p.id===action.id);
  if(!existing)throw Error('Projeto não encontrado.');
  if(existing.status==='concluído'||existing.completionReport?.credited)throw Error('Projetos concluídos são imutáveis.');
  let parts:HQProjectParticipant[]=[...(existing.participants??[])];
  let hist:HQDedicationChangeEntry[]=[...(existing.dedicationHistory??[])];
  const refDay=action.currentDay??q.lastClockDay;
  if(action.op==='add'){
   const name=(action.name??'').trim();
   if(!name||name.length>80)throw Error('Informe um nome válido para o participante.');
   const ded:HQDedication=action.dedication??1;
   if(!HQ_DEDICATION_VALUES.includes(ded))throw Error('Dedicação inválida.');
   if((ded===3||ded===5)&&!gm)throw Error('Dedicações 3× (Excepcional) e 5× (Extraordinária) são exclusivas do mestre.');
   const norm=name.toLocaleLowerCase('pt-BR');
   if(parts.some(p=>p.name.trim().toLocaleLowerCase('pt-BR')===norm||(action.username&&p.username===action.username)))throw Error('Participante já vinculado a este projeto.');
   const newPart:HQProjectParticipant={
    id:crypto.randomUUID(),
    name,
    ...(action.username?{username:action.username}:{}),
    kind:action.participantKind??(action.username?'player':'random-npc'),
    dedication:ded,
    active:true,
    ...(refDay!==undefined?{joinedDay:refDay}:{}),
    accumulatedJE:0,
    activeDays:0,
    personDays:0,
   };
   parts=[...parts,newPart];
   hist=[...hist,{id:crypto.randomUUID(),participantId:newPart.id,participantName:name,dedication:ded,changedAtDay:refDay,changedAtIso:updatedAt,changedBy:actorLabel,action:'added' as const,reason:action.reason?.trim()||undefined}].slice(-400);
   description=name+' adicionado ao projeto '+existing.name+' ('+ded+'×) · por '+actorLabel;
  }else if(action.op==='update'){
   const pIdx=parts.findIndex(p=>p.id===action.participantId);
   if(pIdx===-1)throw Error('Participante não encontrado no projeto.');
   const target=parts[pIdx];
   const nextDed=action.dedication??target.dedication;
   if(!HQ_DEDICATION_VALUES.includes(nextDed))throw Error('Dedicação inválida.');
   if((nextDed===3||nextDed===5)&&nextDed!==target.dedication&&!gm)throw Error('Dedicações 3× (Excepcional) e 5× (Extraordinária) são exclusivas do mestre.');
   const nextActive=action.active!==undefined?action.active:target.active;
   if(nextDed!==target.dedication){
    hist=[...hist,{id:crypto.randomUUID(),participantId:target.id,participantName:target.name,previousDedication:target.dedication,dedication:nextDed,changedAtDay:refDay,changedAtIso:updatedAt,changedBy:actorLabel,action:'changed' as const,reason:action.reason?.trim()||undefined}].slice(-400);
   }
   if(nextActive!==target.active){
    const toggleAction:HQDedicationChangeEntry['action']=nextActive?'resumed':'paused';
    hist=[...hist,{id:crypto.randomUUID(),participantId:target.id,participantName:target.name,dedication:nextDed,changedAtDay:refDay,changedAtIso:updatedAt,changedBy:actorLabel,action:toggleAction,reason:action.reason?.trim()||undefined}].slice(-400);
   }
   parts[pIdx]={
    ...target,
    dedication:nextDed,
    active:nextActive,
    ...(nextActive?{leftDay:undefined,joinedDay:target.joinedDay??refDay}:{leftDay:refDay??target.leftDay}),
   };
   description='Dedicação de '+target.name+' em '+existing.name+' atualizada para '+nextDed+'×'+(nextActive?'':' (pausado)')+' · por '+actorLabel;
  }else{
   const target=parts.find(p=>p.id===action.participantId);
   if(!target)throw Error('Participante não encontrado.');
   if(target.accumulatedJE>0||target.activeDays>0){
    parts=parts.map(p=>p.id===target.id?{...p,active:false,stationAssignmentId:undefined,stationFacilityId:undefined,leftDay:refDay??p.leftDay}:p);
    hist=[...hist,{id:crypto.randomUUID(),participantId:target.id,participantName:target.name,dedication:target.dedication,changedAtDay:refDay,changedAtIso:updatedAt,changedBy:actorLabel,action:'removed' as const,reason:action.reason?.trim()||'Inativado preservando JE histórico'}].slice(-400);
    description=target.name+' encerrado em '+existing.name+' (JE preservado) · por '+actorLabel;
   }else{
    parts=parts.filter(p=>p.id!==target.id);
    hist=[...hist,{id:crypto.randomUUID(),participantId:target.id,participantName:target.name,dedication:target.dedication,changedAtDay:refDay,changedAtIso:updatedAt,changedBy:actorLabel,action:'removed' as const,reason:action.reason?.trim()||undefined}].slice(-400);
    description=target.name+' removido de '+existing.name+' · por '+actorLabel;
   }
  }
  projects=projects.map(p=>p.id===existing.id?{...existing,participants:parts,dedicationHistory:hist}:p);
 }else if(action.kind==='manageEvaluation'){
  const existing=projects.find(p=>p.id===action.id);
  if(!existing)throw Error('Projeto não encontrado.');
  if(existing.status==='concluído'||existing.completionReport?.credited)throw Error('Avaliações de projetos concluídos são imutáveis.');
  let evals=[...(existing.evaluations??[])];
  if(action.op==='add'){
   const title=(action.title??'').trim();
   if(!title||title.length>140)throw Error('Informe um título válido para a avaliação.');
   if(action.difficulty!==undefined&&(!Number.isSafeInteger(action.difficulty)||action.difficulty<1||action.difficulty>50))throw Error('Dificuldade deve estar entre 1 e 50.');
   const entry:HQProjectEvaluation={
    id:crypto.randomUUID(),
    title,
    status:'pendente',
    origin:'manual',
    ...(action.milestonePercent!==undefined?{milestonePercent:action.milestonePercent}:{}),
    ...(action.critical!==undefined?{critical:action.critical}:{}),
    ...(action.attributeName?.trim()?{attributeName:action.attributeName.trim()}:{}),
    ...(action.skillName?.trim()?{skillName:action.skillName.trim()}:{}),
    difficulty:action.difficulty??10,
    ...(action.facilityId?{facilityId:action.facilityId}:{}),
    ...(action.notes?.trim()?{notes:action.notes.trim()}:{}),
   };
   evals=[...evals,entry];
   description='Avaliação adicionada a '+existing.name+': '+title;
  }else if(action.op==='record'){
   const idx=evals.findIndex(e=>e.id===action.evaluationId);
   if(idx===-1)throw Error('Avaliação não encontrada.');
   const target=evals[idx];
   if(target.status==='anulado'||target.status==='substituido')throw Error('Esta avaliação foi anulada ou substituída.');
   if(action.manualEntry&&!gm)throw Error('Registro manual de resultado sem rolagem é exclusivo do mestre.');
   if(typeof action.netSuccesses!=='number'||!Number.isFinite(action.netSuccesses)||action.netSuccesses<-50||action.netSuccesses>100)throw Error('Saldo de sucessos inválido.');
   evals[idx]={
    ...target,
    status:'realizado',
    netSuccesses:action.netSuccesses,
    ...(action.attributeName?.trim()?{attributeName:action.attributeName.trim()}:{}),
    ...(action.skillName?.trim()?{skillName:action.skillName.trim()}:{}),
    ...(action.difficulty!==undefined?{difficulty:action.difficulty}:{}),
    ...(action.formula?{formula:action.formula}:{}),
    ...(action.rollModifier?{rollModifier:action.rollModifier}:{}),
    ...(action.grossHits!==undefined?{grossHits:action.grossHits}:{}),
    ...(action.baseOnes!==undefined?{baseOnes:action.baseOnes}:{}),
    ...(action.characterName?.trim()?{characterName:action.characterName.trim()}:{}),
    ...(action.characterUsername?{characterUsername:action.characterUsername}:{}),
    ...(action.facilityId?{facilityId:action.facilityId}:{}),
    ...(action.stationSlot!==undefined?{stationSlot:action.stationSlot}:{}),
    executedDay:action.executedDay??q.lastClockDay,
    ...(action.executedDateLabel?{executedDateLabel:action.executedDateLabel}:{}),
    executedAt:updatedAt,
    ...(action.notes?.trim()?{notes:action.notes.trim()}:{}),
    ...(action.mechanicalConsequence?.trim()?{mechanicalConsequence:action.mechanicalConsequence.trim()}:{}),
    ...(action.narrativeConsequence?.trim()?{narrativeConsequence:action.narrativeConsequence.trim()}:{}),
   };
   description='Avaliação registrada em '+existing.name+': '+target.title+' ('+(action.netSuccesses>=0?'+':'')+action.netSuccesses+' sucessos)';
  }else if(action.op==='void'){
   if(!gm)throw Error('Apenas o mestre em modo GM pode anular ou substituir testes.');
   const reason=(action.reason??'').trim();
   if(!reason)throw Error('Informe o motivo ao anular ou substituir um teste.');
   const idx=evals.findIndex(e=>e.id===action.evaluationId);
   if(idx===-1)throw Error('Avaliação não encontrada.');
   const target=evals[idx];
   if(target.status==='anulado'||target.status==='substituido')throw Error('Esta avaliação já foi anulada ou substituída.');
   if(action.replaceWithNew){
    const replacementId=crypto.randomUUID();
    evals[idx]={...target,status:'substituido',supersededById:replacementId,voidReason:reason,voidedBy:actorLabel};
    evals.push({
     id:replacementId,
     title:target.title,
     ...(target.milestonePercent!==undefined?{milestonePercent:target.milestonePercent}:{}),
     status:'pendente',
     origin:target.origin,
     ...(target.facilityId?{facilityId:target.facilityId}:{}),
     ...(target.skillName?{skillName:target.skillName}:{}),
     ...(target.attributeName?{attributeName:target.attributeName}:{}),
     ...(target.difficulty!==undefined?{difficulty:target.difficulty}:{}),
    });
    description='Avaliação substituída em '+existing.name+': '+target.title+' — '+reason;
   }else{
    evals[idx]={...target,status:'anulado',voidReason:reason,voidedBy:actorLabel};
    description='Avaliação anulada em '+existing.name+': '+target.title+' — '+reason;
   }
  }else if(action.op==='remove'){
   if(!gm)throw Error('Apenas o mestre em modo GM pode remover avaliações.');
   const target=evals.find(e=>e.id===action.evaluationId);
   if(!target)throw Error('Avaliação não encontrada.');
   if(target.status!=='pendente')throw Error('Testes já realizados devem ser anulados ou substituídos para preservar a auditoria.');
   evals=evals.filter(e=>e.id!==target.id);
   description='Avaliação pendente removida de '+existing.name+': '+target.title;
  }else{
   if(!gm)throw Error('Apenas o mestre em modo GM pode recalcular testes sugeridos.');
   const preserved=evals.filter(e=>e.status!=='pendente'||e.origin!=='sugerido');
   const fresh=buildSuggestedEvaluations(existing.rarity??DEFAULT_PROJECT_RARITY,existing.targetDays??(existing.targetJE?Math.ceil(existing.targetJE):undefined),existing.facilityId);
   const existingMilestones=new Set(preserved.filter(e=>e.status==='realizado'&&e.milestonePercent!==undefined).map(e=>e.milestonePercent));
   const merged=fresh.filter(e=>e.milestonePercent===undefined||!existingMilestones.has(e.milestonePercent));
   evals=[...preserved,...merged];
   description='Marcos de avaliação recalculados em '+existing.name;
  }
  projects=projects.map(p=>p.id===existing.id?{...existing,evaluations:evals}:p);
 }else if(action.kind==='complete'){
  if(!gm)throw Error('Apenas o mestre em modo GM pode confirmar a conclusão de projetos e creditar EXP.');
  const existing=projects.find(p=>p.id===action.id);
  if(!existing)throw Error('Projeto não encontrado.');
  const {completedProject,creditedExp}=buildProjectCompletionReport(existing,q,{
   ...action.input,
   completedDay:action.input.completedDay??q.lastClockDay,
   completedAtIso:updatedAt,
   completedBy:actorLabel,
  });
  projects=projects.map(p=>p.id===existing.id?completedProject:p);
  assignments=assignments.map(a=>a.projectId===existing.id?{...a,projectId:undefined}:a);
  xp=round2((xp??0)+creditedExp);
  xpGrant=creditedExp;
  description='Projeto concluído: '+existing.name+' ('+completedProject.completionReport!.confirmedQuality+') · +'+formatExpValue(creditedExp)+' EXP · por '+actorLabel;
 }else if(action.kind==='acknowledgeRollback'){
  if(!gm)throw Error('Apenas o mestre em modo GM pode reconhecer alertas de retrocesso de calendário.');
  const existing=projects.find(p=>p.id===action.id);
  if(!existing?.rollbackNotice)throw Error('Sem alerta de retrocesso pendente neste projeto.');
  projects=projects.map(p=>p.id===existing.id?{...existing,rollbackNotice:{...existing.rollbackNotice!,acknowledged:true}}:p);
  description='Alerta de data oficial revisado em '+existing.name+' · por '+actorLabel;
 }else{
  const existing=projects.find(p=>p.id===action.id);
  if(!existing)throw Error('Projeto não encontrado.');
  if(existing.completionReport?.credited||(existing.status==='concluído'&&!gm))throw Error('Projetos concluídos não podem ser removidos.');
  projects=projects.filter(p=>p.id!==action.id);
  assignments=assignments.map(a=>a.projectId===action.id?{...a,projectId:undefined}:a);
  description='Projeto removido: '+existing.name+' · por '+actorLabel;
 }

 const headquarters=recordHQ({...q,xp,projects,assignments,...(projectSettings?{projectSettings}:{}),revision:q.revision+1},description,xpGrant);
 if(!validateHeadquarters(headquarters))throw Error('Projeto inválido.');
 return {headquarters,workspace:{...workspace,updatedAt,headquarters:{...workspace.headquarters,[campaignId]:headquarters}}};
}

