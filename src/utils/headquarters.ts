import type {CurrencyTransaction} from '../types';
import {validCopper} from './currency';
// QG / Base Building V1.0 — rules independent of character XP and inventories.
export const HQ_AXES = [
  {name:'Físico',theme:'rose',attrs:['Robustez','Ergonomia','Logística','Autonomia'],skills:['Manufatura','Manutenção','Subsistência','Armazenamento','Defesa','Recuperação','Treinamento','Contenção']},
  {name:'Mental',theme:'cyan',attrs:['Repertório','Instrumentação','Organização','Isolamento'],skills:['Pesquisa','Documentação','Experimentação','Análise','Observação','Cartografia','Ritualística','Ancoragem']},
  {name:'Social',theme:'emerald',attrs:['Distinção','Acolhimento','Privacidade','Acessibilidade'],skills:['Hospitalidade','Mercantilismo','Negociação','Assembleia','Comunicação','Recrutamento','Exposição','Sigilo']},
] as const;
export const HQ_ATTRIBUTES = HQ_AXES.flatMap(a=>[...a.attrs]);
export const HQ_SKILLS = HQ_AXES.flatMap(a=>[...a.skills]);
export type HQAttribute = typeof HQ_ATTRIBUTES[number];
export type HQSkill = typeof HQ_SKILLS[number];
export type Profile = 'compacta'|'padrão'|'pesada'|'monumental';
export type FacilityStatus = 'operacional'|'restrito'|'interditado'|'em obras';
export const CORE_NAMES=['','Improvisado','Elementar','Adequado','Aprimorado','Especializado','Excepcional','Magistral'];
export const CORE_LIMITS=[0,3,5,7,10,14,20,28];
export const PROFILE_RULES: Record<Profile,{areas:number[];cost:number}> = {
  compacta:{areas:[0,1,1,2,2,3,4,5],cost:2},
  padrão:{areas:[0,1,2,3,4,5,6,8],cost:4},
  pesada:{areas:[0,2,3,5,6,8,10,12],cost:6},
  monumental:{areas:[0,3,5,7,10,13,16,20],cost:8},
};
type CatalogEntry={id:string;name:string;primary:HQSkill;secondary:HQSkill;profile:Profile;extra:1|2};
const entries: [string,string,HQSkill,HQSkill,Profile,1|2][] = [
 ['forge','Forja','Manufatura','Manutenção','pesada',2],['carpentry','Marcenaria','Manufatura','Manutenção','padrão',1],
 ['mechanical','Oficina mecânica','Manutenção','Manufatura','pesada',2],['sewing','Costuraria','Manufatura','Manutenção','compacta',1],
 ['kitchen','Cozinha','Subsistência','Hospitalidade','padrão',1],['garden','Horta protegida','Subsistência','Análise','pesada',2],
 ['pantry','Despensa','Armazenamento','Subsistência','compacta',1],['warehouse','Armazém','Armazenamento','Mercantilismo','pesada',2],
 ['vault','Cofre','Armazenamento','Sigilo','compacta',1],['guard','Guarita','Defesa','Observação','compacta',1],
 ['armory','Sala de armas','Defesa','Manutenção','padrão',1],['infirmary','Enfermaria','Recuperação','Análise','padrão',1],
 ['apothecary','Boticário','Recuperação','Manufatura','compacta',1],['training','Sala de treinamento','Treinamento','Defesa','pesada',2],
 ['containment','Câmara de contenção','Contenção','Ancoragem','pesada',2],['stable','Estábulo','Subsistência','Armazenamento','pesada',2],
 ['library','Biblioteca','Pesquisa','Documentação','padrão',1],['archive','Arquivo','Documentação','Pesquisa','compacta',1],
 ['lab','Laboratório','Experimentação','Análise','padrão',1],['analysis','Sala de análise','Análise','Experimentação','compacta',1],
 ['observatory','Observatório','Observação','Cartografia','pesada',2],['maps','Cartoteca','Cartografia','Pesquisa','compacta',1],
 ['ritual','Câmara ritualística','Ritualística','Ancoragem','monumental',2],['anchor','Sala de ancoragem','Ancoragem','Contenção','pesada',2],
 ['study','Escritório de estudos','Pesquisa','Análise','compacta',1],['cartography','Escritório cartográfico','Cartografia','Documentação','padrão',1],
 ['tower','Torre de vigia','Observação','Defesa','pesada',2],['translation','Gabinete de tradução','Documentação','Pesquisa','compacta',1],
 ['lodging','Alojamento','Hospitalidade','Recuperação','padrão',1],['reception','Salão de recepção','Hospitalidade','Negociação','padrão',1],
 ['shop','Loja','Mercantilismo','Exposição','padrão',1],['trade','Entreposto','Mercantilismo','Armazenamento','pesada',2],
 ['negotiation','Gabinete de negociação','Negociação','Sigilo','compacta',1],['council','Sala de conselho','Assembleia','Negociação','padrão',1],
 ['auditorium','Auditório','Assembleia','Exposição','monumental',2],['messages','Estação de mensagens','Comunicação','Sigilo','compacta',1],
 ['admissions','Escritório de admissões','Recrutamento','Documentação','compacta',1],['gallery','Galeria','Exposição','Hospitalidade','padrão',1],
 ['private','Sala reservada','Sigilo','Negociação','compacta',1],['press','Sala de imprensa/escrivania','Comunicação','Documentação','padrão',1],
 ['dining','Refeitório','Hospitalidade','Subsistência','padrão',1],['events','Pátio de eventos','Exposição','Assembleia','monumental',2],
];
export const HQ_CATALOG:CatalogEntry[]=entries.map(([id,name,primary,secondary,profile,extra])=>({id,name,primary,secondary,profile,extra}));
export interface HQFacility {id:string;type:string;name:string;quality:number;area:number;status:FacilityStatus;condition:string;availableSkills:HQSkill[];specializations:string[]}
export interface HQIdentity {history:string;purpose:string;owners:string;portrait:string;plan:string}
export interface HQAssignment {id:string;facilityId:string;slot:number;owner:string;operator:string;activity:string;used:boolean;operatorUsername?:string;startedDay?:number;startedAt?:string;projectId?:string}
export interface HQInventoryItem {id:string;name:string;quantity:number;unit:string}
import {
 HQ_PROJECT_KINDS,HQ_PROJECT_STATUSES,HQ_PROJECT_RARITIES,HQ_DEDICATION_VALUES,HQ_PROJECT_QUALITIES,HQ_PROJECT_OUTCOMES,
 round2,
 type HQProject,type HQProjectKind,type HQProjectStatus,type HQProjectRarity,type HQDedication,
 type HQProjectQuality,type HQProjectOutcome,type HQProjectParticipant,type HQDedicationChangeEntry,
 type HQProjectWorkPeriod,type HQProjectEvaluation,type HQProjectReport,type HQProjectSystemSettings,
} from './headquartersProjects';
export {
 HQ_PROJECT_KINDS,HQ_PROJECT_STATUSES,HQ_PROJECT_RARITIES,HQ_DEDICATION_VALUES,HQ_PROJECT_QUALITIES,HQ_PROJECT_OUTCOMES,
 type HQProject,type HQProjectKind,type HQProjectStatus,type HQProjectRarity,type HQDedication,
 type HQProjectQuality,type HQProjectOutcome,type HQProjectParticipant,type HQDedicationChangeEntry,
 type HQProjectWorkPeriod,type HQProjectEvaluation,type HQProjectReport,type HQProjectSystemSettings,
};
export interface HQRecord {id:string;name:string;description:string;kind:'qualidade'|'defeito'|'habilidade';facilityId?:string;active:boolean;minQuality?:number;source?:string;skill?:HQSkill;cost?:string;tags?:string[];lore?:string}
export interface HQLog {id:string;at:string;description:string;xp:number;gold:number}
export const HQ_DAMAGE_STATES=['danificada','interditada','destruída','restrita','em obras','recuperada'] as const;
export type HQDamageState=typeof HQ_DAMAGE_STATES[number];
export interface HQDamagedStructure {
 id:string;name:string;originalArea:number;status:HQDamageState;condition:string;
 /** Area reclaimed by a specific construction. Optional for existing saved sheets. */
 recovery?:{facilityId:string;area:number}[];
}
export const recoveredDamageArea=(d:HQDamagedStructure)=>(d.recovery??[]).reduce((sum,r)=>sum+r.area,0);
export const remainingDamageArea=(d:HQDamagedStructure)=>Math.max(0,d.originalArea-recoveredDamageArea(d));
export const unassignedReservedArea=(q:Headquarters)=>Math.max(0,q.reservedArea-(q.damagedStructures??[]).reduce((sum,d)=>sum+remainingDamageArea(d),0));
const INITIAL_DAMAGED_STRUCTURES:HQDamagedStructure[]=[
 {id:'old-workshop',name:'Oficina antiga',originalArea:2,status:'destruída',condition:'Interditada, qualidade 0. Não oferece Manufatura nem Manutenção.'},
 {id:'old-storage',name:'Depósito antigo',originalArea:1,status:'interditada',condition:'Depósito interditado, qualidade 0.'},
 {id:'study-rooms',name:'Salas de estudo',originalArea:1,status:'restrita',condition:'Salas danificadas e com acesso restrito; sem instalação funcional.'},
 {id:'old-archive',name:'Arquivo antigo e reservas',originalArea:2,status:'restrita',condition:'Áreas restritas no porão, qualidade 0. Não correspondem à Biblioteca operacional.'},
 {id:'basement-collapse',name:'Área colapsada do porão',originalArea:1,status:'interditada',condition:'Acesso interditado devido ao colapso, qualidade 0.'},
];
export const initialDamagedStructures=(campaignId:string):HQDamagedStructure[]=>campaignId==='main'?INITIAL_DAMAGED_STRUCTURES.map(s=>({...s})):[];
export interface Headquarters {
  schemaVersion:1; revision:number; playtestSetup?:2; name:string; location:string; core:number; size:number; geography:number; reservedArea:number;
  attributes:Record<HQAttribute,number>; facilities:HQFacility[]; integrity:{wear:number;compromise:number;rupture:number};
  xp:number|null; gold:number|null; treasuryRemainder?:number; treasuryHistory?:CurrencyTransaction[]; notes:string; staff:string; traits:HQRecord[]; log:HQLog[]; identity?:HQIdentity; assignments?:HQAssignment[]; inventory?:HQInventoryItem[]; projects?:HQProject[]; damagedStructures?:HQDamagedStructure[]; projectSettings?:HQProjectSystemSettings; lastClockDay?:number;
}
export function headquartersIdentity(campaignId:string):HQIdentity {
 return campaignId==='main'?{history:'Reconstruída parcialmente ao longo de três anos, a Casa abriga o antigo laboratório de Adamastor.',purpose:'Residência e centro de pesquisa anímica do Tear.',owners:'',portrait:'/assets/images/qg-casa-do-tear.webp',plan:'/assets/images/qg-planta-casa-tear.webp'}:{history:'',purpose:'',owners:'',portrait:'',plan:''};
}
/** The authored initial playtest profile is usable now; do not overwrite explicit GM changes. */
const INITIAL_TRAITS:HQRecord[]=[
 {id:'foundation',name:'Fundação reforçada',description:'Absorve 1 Desgaste estrutural por evento compatível.',kind:'qualidade',active:true,source:'Core · fundação recuperada',minQuality:2},
 {id:'catalogue',name:'Catálogo indexado',description:'+1 em Documentação para localizar registro conhecido, se o acervo contiver o registro.',kind:'qualidade',facilityId:'library',active:true,source:'Biblioteca · acervo organizado',minQuality:3,skill:'Documentação'},
 {id:'roof',name:'Telhado restaurado',description:'+1 em conservação contra infiltração pelo telhado quando pertinente, sem duplicar a fundação.',kind:'qualidade',active:true,source:'Core · cobertura restaurada',minQuality:3},
 {id:'humidity',name:'Umidade residual',description:'−1 na conservação quando a umidade for relevante.',kind:'defeito',active:true,source:'Áreas não tratadas',minQuality:1},
 {id:'cross',name:'Consulta cruzada',description:'Teste de apoio de Pesquisa com catálogo e acervo pertinente; ocupa uma estação.',kind:'habilidade',facilityId:'library',active:true,source:'Biblioteca · catálogo e acervo',minQuality:3,skill:'Pesquisa'},
 {id:'meal',name:'Refeição coletiva preparada',description:'+1 em teste pessoal pertinente de resistência à fadiga/privação, após preparo e consumo real.',kind:'habilidade',facilityId:'kitchen',active:true,source:'Cozinha · alimentos e preparo',minQuality:3,skill:'Subsistência'},
 {id:'rest',name:'Repouso protegido',description:'+1 em teste pessoal pertinente de repouso/convalescença, com leito disponível.',kind:'habilidade',facilityId:'lodging',active:true,source:'Dormitórios · leito disponível',minQuality:3,skill:'Recuperação'},
];
export function normalizeHeadquarters(q:Headquarters,campaignId:string):Headquarters{
 const traits=campaignId==='main'&&q.playtestSetup!==2?q.traits.map(t=>{
  const seed=INITIAL_TRAITS.find(x=>x.id===t.id&&x.name===t.name&&x.facilityId===t.facilityId);
  // Only untouched legacy proposals (or exact residual humidity) are adopted as playtest.
  if(seed&&t.minQuality===undefined&&t.source===undefined&&(t.description.startsWith('Proposta:')||t.id==='humidity'&&t.description===seed.description))return {...seed};
  return t;
 }):q.traits;
 return {...q,traits,playtestSetup:2,identity:q.identity??headquartersIdentity(campaignId),assignments:q.assignments??[],inventory:q.inventory??[],projects:q.projects??[],damagedStructures:q.damagedStructures??initialDamagedStructures(campaignId)};
}
export const traitsForSource=(q:Headquarters,facilityId?:string)=>q.traits.filter(t=>t.facilityId===facilityId);
export const availableStation=(f:HQFacility)=>f.status==='operacional'||(f.status==='restrito'&&f.availableSkills.length>0);
export const traitAvailable=(q:Headquarters,t:HQRecord)=>{
 const f=t.facilityId?q.facilities.find(x=>x.id===t.facilityId):undefined;
 return t.active&&(t.kind==='defeito'||((!t.facilityId||!!f&&availableStation(f)&&(!t.skill||facilitySkill(f,t.skill)>0))&&(f?.quality??q.core)>=(t.minQuality??1)&&integrityPenalty(q)!==null));
};
const attrBase=(values:number[])=>Object.fromEntries(HQ_ATTRIBUTES.map((key,i)=>[key,values[i]??1])) as Headquarters['attributes'];
export const facilityType=(f:HQFacility)=>HQ_CATALOG.find(c=>c.id===f.type)!;
export const minArea=(f:HQFacility)=>PROFILE_RULES[facilityType(f).profile].areas[f.quality];
export const stations=(f:HQFacility)=>1+Math.floor((f.area-minArea(f))/facilityType(f).extra);
export const specializationSlots=(f:HQFacility)=>Math.floor((f.quality-1)/2);
export const maxAttribute=(q:Headquarters)=>2*q.core+1;
export const attributeBudget=(q:Headquarters)=>12*(q.core+1);
export const usedAttributes=(q:Headquarters)=>Object.values(q.attributes).reduce((a,b)=>a+b,0);
export const usedArea=(q:Headquarters)=>q.core+2+q.reservedArea+q.facilities.reduce((s,f)=>s+f.area,0);
export const freeArea=(q:Headquarters)=>q.size-usedArea(q);
export const integrityCapacity=(q:Headquarters)=>q.core+q.attributes.Robustez;
export function integrityPenalty(q:Headquarters):number|null {
 const h=integrityCapacity(q);return q.integrity.rupture>=h?null:q.integrity.compromise>=h?-2:q.integrity.wear>=h?-1:0;
}
function facility(id:string,type:string,name:string,quality:number,area:number):HQFacility{
 return {id,type,name,quality,area,status:'operacional',condition:'',availableSkills:[],specializations:[]};
}
export function createHeadquarters(campaignId:string):Headquarters {
 const main=campaignId==='main';
 return {schemaVersion:1,revision:0,name:main?'Casa do Tear':'Quartel-general',location:main?'Passo do Estilhaço · Spiritus':'',core:main?3:1,size:main?36:3,geography:main?36:3,reservedArea:main?7:0,
 attributes:attrBase(main?[5,4,3,4,4,4,3,2,3,4,2,3]:[]),
 facilities:main?[facility('lodging','lodging','Dormitórios',3,4),facility('garden','garden','Jardim cultivado',3,7),facility('kitchen','kitchen','Cozinha / refeitório',3,4),facility('pantry','pantry','Despensa',2,1),facility('lab','lab','Laboratório de Adamastor',3,3),facility('library','library','Biblioteca',3,3)]:[],
 integrity:main?{wear:2,compromise:2,rupture:1}:{wear:0,compromise:0,rupture:0},xp:null,gold:null,
 notes:main?'Ano 3. Espaço e integridade são valores de playtest. Confirmar condições do laboratório após o confronto. Área não recuperada: antiga oficina, depósito, salas de estudo, arquivo e porão.':'',
 staff:main?'Ariana: administração e representação. Teso: comunicação. Odran: estrutura. Saren: pesquisa supervisionada. Mara: trabalho anímico; remuneração pendente.':'',
 traits:main?INITIAL_TRAITS.map(t=>({...t})):[],playtestSetup:2,log:[],identity:headquartersIdentity(campaignId),assignments:[],inventory:[],projects:[],damagedStructures:initialDamagedStructures(campaignId)};
}
export const facilitySkill=(f:HQFacility,s:HQSkill)=>{
 const c=facilityType(f);if(f.status!=='operacional'&&(f.status!=='restrito'||!f.availableSkills.includes(s)))return 0;
 return c.primary===s?f.quality:c.secondary===s?Math.ceil(f.quality/2):0;
};
export function skillSources(q:Headquarters,s:HQSkill){return q.facilities.map(f=>({facility:f,value:facilitySkill(f,s)})).filter(x=>x.value>0).sort((a,b)=>b.value-a.value)}
export function skillLevel(q:Headquarters,s:HQSkill){return skillSources(q,s)[0]?.value??0}
const whole=(n:unknown,min=0,max=Number.MAX_SAFE_INTEGER):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=min&&n<=max;
const finiteNum=(n:unknown,min=0,max=Number.MAX_SAFE_INTEGER):n is number=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
function validProject(p:unknown,facilityIds:Set<string>):boolean{
 if(!p||typeof p!=='object')return false;
 const x=p as HQProject;
 if(typeof x.id!=='string'||!x.id||typeof x.name!=='string'||!x.name.trim()||x.name.length>120||!HQ_PROJECT_STATUSES.includes(x.status))return false;
 if(x.kind!==undefined&&!HQ_PROJECT_KINDS.includes(x.kind))return false;
 if(x.rarity!==undefined&&!HQ_PROJECT_RARITIES.includes(x.rarity))return false;
 if(x.objective!==undefined&&(typeof x.objective!=='string'||x.objective.length>600))return false;
 if(x.facilityId!==undefined&&!facilityIds.has(x.facilityId))return false;
 if(x.targetDays!==undefined&&!whole(x.targetDays,1,10000))return false;
 if(x.targetJE!==undefined&&!finiteNum(x.targetJE,0.5,1000000))return false;
 if(x.createdDay!==undefined&&!whole(x.createdDay,-7_400_000_000_000,7_400_000_000_000))return false;
 if(x.startedDay!==undefined&&!whole(x.startedDay,0,7_400_000_000_000))return false;
 if(x.completedDay!==undefined&&!whole(x.completedDay,-7_400_000_000_000,7_400_000_000_000))return false;
 if(x.lastProcessedDay!==undefined&&!whole(x.lastProcessedDay,-7_400_000_000_000,7_400_000_000_000))return false;
 if(x.accumulatedJE!==undefined&&!finiteNum(x.accumulatedJE,0,10000000))return false;
 if(x.activeDays!==undefined&&!whole(x.activeDays,0,1000000))return false;
 if(x.personDays!==undefined&&!whole(x.personDays,0,10000000))return false;
 if(x.plannedCost!==undefined&&(typeof x.plannedCost!=='string'||x.plannedCost.length>200))return false;
 if(x.actualCost!==undefined&&(typeof x.actualCost!=='string'||x.actualCost.length>200))return false;
 if(x.plannedCostCopper!==undefined&&!whole(x.plannedCostCopper,0,Number.MAX_SAFE_INTEGER))return false;
 if(x.actualCostCopper!==undefined&&!whole(x.actualCostCopper,0,Number.MAX_SAFE_INTEGER))return false;
 if(x.notes!==undefined&&(typeof x.notes!=='string'||x.notes.length>800))return false;
 if(x.participants!==undefined){
  if(!Array.isArray(x.participants)||x.participants.length>100)return false;
  const pIds=new Set<string>();
  for(const part of x.participants){
   if(!part||typeof part.id!=='string'||!part.id||pIds.has(part.id)||typeof part.name!=='string'||!part.name.trim()||part.name.length>80||!['player','recurring-npc','random-npc'].includes(part.kind)||!HQ_DEDICATION_VALUES.includes(part.dedication)||typeof part.active!=='boolean'||!finiteNum(part.accumulatedJE,0,10000000)||!whole(part.activeDays,0,1000000)||!whole(part.personDays,0,1000000))return false;
   if(part.stationFacilityId!==undefined&&!facilityIds.has(part.stationFacilityId))return false;
   pIds.add(part.id);
  }
 }
 if(x.dedicationHistory!==undefined&&(!Array.isArray(x.dedicationHistory)||x.dedicationHistory.length>400))return false;
 if(x.workHistory!==undefined&&(!Array.isArray(x.workHistory)||x.workHistory.length>300))return false;
 if(x.evaluations!==undefined){
  if(!Array.isArray(x.evaluations)||x.evaluations.length>100)return false;
  const eIds=new Set<string>();
  for(const ev of x.evaluations){
   if(!ev||typeof ev.id!=='string'||!ev.id||eIds.has(ev.id)||typeof ev.title!=='string'||!ev.title.trim()||ev.title.length>140||!['pendente','realizado','anulado','substituido'].includes(ev.status)||!['sugerido','manual'].includes(ev.origin))return false;
   if(ev.milestonePercent!==undefined&&!finiteNum(ev.milestonePercent,1,1000))return false;
   if(ev.difficulty!==undefined&&!whole(ev.difficulty,1,50))return false;
   if(ev.netSuccesses!==undefined&&(typeof ev.netSuccesses!=='number'||!Number.isFinite(ev.netSuccesses)||ev.netSuccesses<-50||ev.netSuccesses>100))return false;
   eIds.add(ev.id);
  }
 }
 if(x.completionReport!==undefined){
  const r=x.completionReport;
  if(!r||r.version!==1||r.projectId!==x.id||!HQ_PROJECT_OUTCOMES.includes(r.outcome)||!HQ_PROJECT_QUALITIES.includes(r.confirmedQuality)||!finiteNum(r.creditedExp,0,10000000)||typeof r.credited!=='boolean')return false;
 }
 return true;
}
export function validateHeadquarters(q:unknown):q is Headquarters {
 if(!q||typeof q!=='object')return false;
 const x=q as Headquarters;
 if(x.schemaVersion!==1||!whole(x.revision)||typeof x.name!=='string'||!x.name.trim()||typeof x.location!=='string'||!whole(x.core,1,7)||!whole(x.size,3,100000)||!whole(x.geography,x.size,100000)||!whole(x.reservedArea,0,x.size)||!x.attributes||!x.integrity||!Array.isArray(x.facilities)||x.facilities.length>CORE_LIMITS[x.core]||!Array.isArray(x.traits)||!Array.isArray(x.log)||typeof x.notes!=='string'||typeof x.staff!=='string'||(x.xp!==null&&!finiteNum(x.xp,0,Number.MAX_SAFE_INTEGER))||(x.gold!==null&&!whole(x.gold,0,Math.floor(Number.MAX_SAFE_INTEGER/10000))))return false;
 if(x.projectSettings!==undefined&&(!x.projectSettings||!finiteNum(x.projectSettings.expDivisor,1,1000)))return false;
 if(x.lastClockDay!==undefined&&!whole(x.lastClockDay,-7_400_000_000_000,7_400_000_000_000))return false;
 if(Object.keys(x.attributes).length!==HQ_ATTRIBUTES.length||!HQ_ATTRIBUTES.every(k=>whole(x.attributes[k],1,maxAttribute(x)))||usedAttributes(x)>attributeBudget(x))return false;
 if(!['wear','compromise','rupture'].every(k=>whole(x.integrity[k as keyof Headquarters['integrity']],0,integrityCapacity(x))))return false;
 const ids=new Set<string>();
 for(const f of x.facilities){
  if(!f||typeof f.id!=='string'||!f.id||ids.has(f.id)||typeof f.name!=='string'||!f.name.trim()||!HQ_CATALOG.some(c=>c.id===f.type)||!whole(f.quality,1,x.core)||!whole(f.area,minArea(f),x.size)||!['operacional','restrito','interditado','em obras'].includes(f.status)||typeof f.condition!=='string'||!Array.isArray(f.availableSkills)||!f.availableSkills.every(s=>[facilityType(f).primary,facilityType(f).secondary].includes(s))||!Array.isArray(f.specializations)||f.specializations.length>specializationSlots(f)||!f.specializations.every(s=>typeof s==='string'&&s.trim()))return false;
  ids.add(f.id);
 }
 const validMedia=(v:string)=>!v||/^https:\/\//i.test(v)||/^\/assets\/[\w./-]+$/.test(v);
 if(x.identity!==undefined&&(!x.identity||!['history','purpose','owners','portrait','plan'].every(k=>typeof x.identity![k as keyof HQIdentity]==='string')||!validMedia(x.identity.portrait)||!validMedia(x.identity.plan)))return false;
 if(x.treasuryRemainder!==undefined&&(!whole(x.treasuryRemainder,0,9999)||x.gold===null&&x.treasuryRemainder!==0))return false;
 if(!validCopper(headquartersCopper(x)))return false;
 if(x.treasuryHistory!==undefined&&(!Array.isArray(x.treasuryHistory)||!x.treasuryHistory.every(t=>t&&typeof t.id==='string'&&['income','expense'].includes(t.type)&&whole(t.actualCopper,1)&&whole(t.amount,1)&&t.coin==='copper'&&whole(t.timestamp)&&typeof t.reason==='string'&&(t.actorName===undefined||typeof t.actorName==='string')&&(t.actorUsername===undefined||typeof t.actorUsername==='string'))))return false;
 const occupied=new Set<string>(),operators=new Set<string>(),assignmentIds=new Set<string>();
 if(x.assignments!==undefined&&(!Array.isArray(x.assignments)||!x.assignments.every(a=>{
  const f=a&&x.facilities.find(f=>f.id===a.facilityId);
  if(!f||!whole(a.slot,1,stations(f))||typeof a.id!=='string'||!a.id||assignmentIds.has(a.id)||typeof a.owner!=='string'||!a.owner||typeof a.operator!=='string'||!a.operator.trim()||typeof a.activity!=='string'||!a.activity.trim()||typeof a.used!=='boolean'||(a.operatorUsername!==undefined&&(typeof a.operatorUsername!=='string'||!a.operatorUsername||a.owner!==a.operatorUsername))||(a.startedDay!==undefined&&!whole(a.startedDay,0,7_400_000_000_000))||(a.startedAt!==undefined&&(typeof a.startedAt!=='string'||!Number.isFinite(Date.parse(a.startedAt))))||(a.projectId!==undefined&&(typeof a.projectId!=='string'||!a.projectId.trim())))return false;
  const key=a.facilityId+':'+a.slot,operator=a.operator.trim().toLocaleLowerCase('pt-BR');
  if(occupied.has(key)||operators.has(operator))return false;occupied.add(key);operators.add(operator);assignmentIds.add(a.id);return true;
 })))return false;
 if(x.inventory!==undefined&&(!Array.isArray(x.inventory)||!x.inventory.every(i=>i&&typeof i.id==='string'&&typeof i.name==='string'&&i.name.trim()&&whole(i.quantity)&&typeof i.unit==='string')))return false;
 if(x.projects!==undefined&&(!Array.isArray(x.projects)||x.projects.length>200||!x.projects.every(p=>validProject(p,ids))))return false;
 const damageIds=new Set<string>(),recoveredFacilityIds=new Set<string>();
 if(x.damagedStructures!==undefined&&(!Array.isArray(x.damagedStructures)||!x.damagedStructures.every(d=>{
  if(!d||typeof d.id!=='string'||!d.id||damageIds.has(d.id)||typeof d.name!=='string'||!d.name.trim()||!whole(d.originalArea,1,100000)||!HQ_DAMAGE_STATES.includes(d.status)||typeof d.condition!=='string')return false;
  if(d.recovery!==undefined&&(!Array.isArray(d.recovery)||!d.recovery.every(r=>{
   const f=r&&x.facilities.find(f=>f.id===r.facilityId);
   if(!f||recoveredFacilityIds.has(r.facilityId)||!whole(r.area,1,f.area))return false;
   recoveredFacilityIds.add(r.facilityId);return true;
  })||recoveredDamageArea(d)>d.originalArea))return false;
  if(d.recovery?.length&&remainingDamageArea(d)===0&&d.status!=='recuperada')return false;
  damageIds.add(d.id);return true;
 })))return false;
 return freeArea(x)>=0&&x.traits.every(t=>t&&typeof t.id==='string'&&typeof t.name==='string'&&typeof t.description==='string'&&['qualidade','defeito','habilidade'].includes(t.kind)&&typeof t.active==='boolean'&&(t.minQuality===undefined||whole(t.minQuality,1,7))&&(t.source===undefined||typeof t.source==='string')&&(t.skill===undefined||HQ_SKILLS.includes(t.skill))&&(t.facilityId===undefined||ids.has(t.facilityId))&&(t.cost===undefined||typeof t.cost==='string')&&(t.lore===undefined||typeof t.lore==='string')&&(t.tags===undefined||(Array.isArray(t.tags)&&t.tags.every(g=>typeof g==='string'))))&&x.log.every(l=>l&&typeof l.id==='string'&&typeof l.at==='string'&&typeof l.description==='string'&&typeof l.xp==='number'&&Number.isFinite(l.xp)&&Math.abs(l.xp)<=Number.MAX_SAFE_INTEGER&&Number.isSafeInteger(l.gold));
}
export type Upgrade = {kind:'core'}|{kind:'attribute';key:HQAttribute}|{kind:'facility';id:string}|{kind:'station';id:string}|{kind:'build';type:string;reclaim?:boolean;damagedStructureId?:string}|{kind:'specialization';id:string;name:string}|{kind:'space';amount:number};
export type UpgradePreview={ok:true;next:Headquarters;xp:number;gold:number;description:string}|{ok:false;error:string};
export function previewUpgrade(q:Headquarters,u:Upgrade):UpgradePreview {
 const next=structuredClone(q);let xp=0,gold=0,description='';
 const reject=(error:string):UpgradePreview=>({ok:false,error});
 if(integrityPenalty(q)===null)return reject('QG interditado: restaure a segurança primeiro.');
 if(u.kind==='core'){
  if(q.core>=7)return reject('Core máximo.');
  next.core++;xp=4*next.core;gold=40*next.core+10;description='Core '+q.core+' → '+next.core;
 }else if(u.kind==='attribute'){
  const n=q.attributes[u.key]+1;
  if(n>maxAttribute(q)||usedAttributes(q)>=attributeBudget(q))return reject('Limite de atributos do Core.');
  next.attributes[u.key]=n;xp=Math.ceil(n/2);gold=10*n;description=u.key+' '+(n-1)+' → '+n;
 }else if(u.kind==='build'){
  const c=HQ_CATALOG.find(x=>x.id===u.type);if(!c)return reject('Instalação inválida.');
  if(q.facilities.length>=CORE_LIMITS[q.core])return reject('Limite de instalações do Core.');
  const area=PROFILE_RULES[c.profile].areas[1];
  const built=facility('f-'+crypto.randomUUID(),c.id,c.name,1,area);
  let recoveredFrom:string|undefined;
  if(u.damagedStructureId){
   if(!u.reclaim)return reject('Selecione a recuperação da área.');
   const damaged=next.damagedStructures?.find(d=>d.id===u.damagedStructureId);
   if(!damaged)return reject('Estrutura danificada não encontrada.');
   if(area>remainingDamageArea(damaged)||area>next.reservedArea)return reject('A instalação não cabe na área em reserva desta estrutura.');
   damaged.recovery=[...(damaged.recovery??[]),{facilityId:built.id,area}];
   if(remainingDamageArea(damaged)===0)damaged.status='recuperada';
   next.reservedArea-=area;
   recoveredFrom=damaged.name;
  }else if(u.reclaim){
   if(unassignedReservedArea(next)<area)return reject('Selecione uma estrutura específica com área em reserva suficiente.');
   next.reservedArea-=area;
  }
  next.facilities.push(built);
  xp=2;gold=PROFILE_RULES[c.profile].cost*10+area*10;description='Construir '+c.name+' I'+(recoveredFrom?' · recuperar '+recoveredFrom: u.reclaim?' · recuperar área em reserva':'');
 }else if(u.kind==='space'){
  if(!whole(u.amount,1,100)||q.size+u.amount>q.geography)return reject('Limite geográfico excedido.');
  next.size+=u.amount;gold=10*u.amount;description='Expandir '+u.amount+' UE';
 }else{
  const f=next.facilities.find(x=>x.id===u.id);if(!f)return reject('Instalação não encontrada.');
  const c=facilityType(f),b=PROFILE_RULES[c.profile].cost;
  if(f.status!=='operacional')return reject('Instalação não operacional. Resolva sua condição primeiro.');
  if(u.kind==='facility'){
   if(f.quality>=q.core)return reject('Aprimore o Core primeiro.');
   f.quality++;const added=Math.max(0,minArea(f)-f.area);f.area+=added;
   xp=2*f.quality;gold=10*b*f.quality+10*added;description=f.name+' '+(f.quality-1)+' → '+f.quality;
  }else if(u.kind==='station'){
   f.area+=c.extra;gold=10*b+10*c.extra;description='Estação adicional: '+f.name;
  }else{
   const name=u.name.trim();if(!name||f.specializations.includes(name)||f.specializations.length>=specializationSlots(f))return reject('Sem vaga ou especialização inválida.');
   f.specializations.push(name);xp=f.quality;gold=10*f.quality;description='Especialização: '+name+' · '+f.name;
  }
 }
 if(freeArea(next)<0)return reject('Espaço livre insuficiente.');
 if(!validateHeadquarters(next))return reject('A melhoria conflita com a estrutura ou com estações ocupadas.');
 return {ok:true,next,xp,gold,description};
}
 export function applyUpgrade(q:Headquarters,u:Upgrade,justification:string):Headquarters {
  const p=previewUpgrade(q,u);if(p.ok===false)throw Error(p.error);
  if(!justification.trim())throw Error('Registre a obra, material ou conhecimento adquirido.');
  if((p.xp>0&&(q.xp===null||q.xp<p.xp))||(p.gold>0&&(q.gold===null||q.gold<p.gold)))throw Error('Confirme recursos suficientes antes de executar a melhoria.');
  return recordHQ({...p.next,xp:q.xp===null?null:round2(q.xp-p.xp),gold:q.gold===null?null:q.gold-p.gold},p.description+' — '+justification.trim(),-p.xp,-p.gold);
 }
 export const headquartersCopper=(q:Headquarters)=>(q.gold??0)*10000+(q.treasuryRemainder??0);
 function treasuryEntry(q:Headquarters,delta:number,reason:string,actorName?:string,actorUsername?:string):Headquarters{
  if(!delta)return q;
  const id=crypto.randomUUID(),timestamp=Date.now(),amount=Math.abs(delta);
  const tx:CurrencyTransaction={id,timestamp,type:delta>0?'income':'expense',coin:'copper',amount,actualCopper:amount,requestedCopper:amount,reason,actorName,actorUsername};
  return {...q,treasuryHistory:[tx,...(q.treasuryHistory??[])]};
 }
 /** The legacy whole-gold field stays authoritative for construction costs; smaller coins are retained. */
 export function moveHeadquartersMoney(q:Headquarters,delta:number,reason:string,actorName:string,actorUsername:string):Headquarters{
  const total=headquartersCopper(q)+delta;
  if(!Number.isSafeInteger(delta)||!delta||!validCopper(total)||!actorName.trim()||actorName.length>80||reason.length>200)throw Error('Valor inválido ou saldo insuficiente.');
  return treasuryEntry({...q,gold:Math.floor(total/10000),treasuryRemainder:total%10000},delta,reason,actorName,actorUsername);
 }
 export function recordHQ(q:Headquarters,description:string,xp=0,gold=0):Headquarters{
  return treasuryEntry({...q,log:[{id:crypto.randomUUID(),at:new Date().toISOString(),description,xp:round2(xp),gold},...q.log].slice(0,200)},gold*10000,description);
 }
export function damageHQ(q:Headquarters,track:keyof Headquarters['integrity']):Headquarters{
 const next=structuredClone(q),keys=['wear','compromise','rupture'] as const,h=integrityCapacity(q);
 for(let i=keys.indexOf(track);i<keys.length;i++)if(next.integrity[keys[i]]<h){next.integrity[keys[i]]++;return next}
 return q;
}
