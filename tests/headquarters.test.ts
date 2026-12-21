import test from 'node:test';
import assert from 'node:assert/strict';
import {createHeadquarters,validateHeadquarters,freeArea,stations,skillLevel,skillSources,usedAttributes,attributeBudget,integrityCapacity,integrityPenalty,damageHQ,previewUpgrade,applyUpgrade,HQ_CATALOG} from '../src/utils/headquarters';
import {createDefaultCampaignWorkspace,normalizeCampaignWorkspace,parseCampaignNotesEnvelope,serializeCampaignNotesEnvelope} from '../src/utils/campaignWorkspace';
import {prepareHeadquartersSave,resolveHeadquarters} from '../src/utils/headquartersWorkspace';
const funded=()=>({...createHeadquarters('main'),xp:100,gold:1000});
test('Casa do Tear Ano 3 follows the approved playtest profile, not fictional balances',()=>{
 const q=createHeadquarters('main');assert.ok(validateHeadquarters(q));assert.equal(q.core,3);assert.equal(q.facilities.length,6);assert.equal(freeArea(q),2);assert.equal(usedAttributes(q),41);assert.equal(attributeBudget(q),48);assert.equal(integrityCapacity(q),8);assert.equal(q.xp,null);assert.equal(q.gold,null);assert.equal(HQ_CATALOG.length,42);
 assert.deepEqual(q.facilities.map(stations),[2,2,2,1,1,1]);
});
test('perícia sources do not stack and actual facility quality matters',()=>{
 const q=funded();assert.equal(skillLevel(q,'Subsistência'),3);assert.deepEqual(skillSources(q,'Subsistência').map(s=>s.value),[3,3,1]);
 q.facilities.find(f=>f.id==='lab')!.status='interditado';assert.equal(skillLevel(q,'Experimentação'),0);
 const lib=q.facilities.find(f=>f.id==='library')!;lib.status='restrito';lib.availableSkills=['Documentação'];assert.equal(skillLevel(q,'Pesquisa'),0);assert.equal(skillLevel(q,'Documentação'),2);
});
test('core and facility progression consume exact incremental resources and space',()=>{
 const q=funded();assert.equal(previewUpgrade(q,{kind:'facility',id:'lab'}).ok,false);
 const next=applyUpgrade(q,{kind:'core'},'Infraestrutura adquirida');assert.equal(next.core,4);assert.equal(next.xp,84);assert.equal(next.gold,830);assert.equal(freeArea(next),1);assert.equal(q.core,3);
 const lab=applyUpgrade(next,{kind:'facility',id:'lab'},'Novo instrumental');assert.equal(lab.xp,76);assert.equal(lab.gold,660);assert.equal(freeArea(lab),0);assert.equal(skillLevel(lab,'Experimentação'),4);assert.ok(validateHeadquarters(lab));
});
test('construction and station limit, recovery of undeveloped area, and unconfirmed balances',()=>{
 const q=funded();assert.throws(()=>applyUpgrade(createHeadquarters('main'),{kind:'build',type:'guard'},'Construída'));
 const guard=applyUpgrade(q,{kind:'build',type:'guard'},'Posto de vigia');assert.equal(guard.facilities.length,7);assert.equal(guard.gold,970);assert.equal(guard.xp,98);assert.equal(skillLevel(guard,'Defesa'),1);assert.equal(previewUpgrade(guard,{kind:'build',type:'infirmary'}).ok,false);
 const forge=applyUpgrade(q,{kind:'build',type:'forge',reclaim:true},'Recuperação da oficina');assert.equal(forge.reservedArea,5);assert.equal(freeArea(forge),2);assert.equal(skillLevel(forge,'Manufatura'),1);
});
test('integrity overflows when full and suspends tests after rupture',()=>{
 const q=funded();q.integrity={wear:8,compromise:7,rupture:0};const d=damageHQ(q,'wear');assert.deepEqual(d.integrity,{wear:8,compromise:8,rupture:0});assert.equal(integrityPenalty(d),-2);const r=damageHQ(d,'compromise');assert.equal(r.integrity.rupture,1);r.integrity.rupture=8;assert.equal(integrityPenalty(r),null);
});
test('specialization and attribute progression enforce limits and require real justification',()=>{
 const q=funded();assert.throws(()=>applyUpgrade(q,{kind:'attribute',key:'Instrumentação'},''));
 const improved=applyUpgrade(q,{kind:'attribute',key:'Instrumentação'},'Equipamento instalado');assert.equal(improved.attributes.Instrumentação,5);assert.equal(improved.xp,97);assert.equal(improved.gold,950);
 const spec=applyUpgrade(q,{kind:'specialization',id:'library',name:'Cosmologia'},'Acervo temático');assert.equal(spec.facilities.find(f=>f.id==='library')!.specializations.length,1);assert.equal(previewUpgrade(spec,{kind:'specialization',id:'library',name:'História'}).ok,false);
});
test('campaign envelope preserves independent QGs, unknown versions and existing notes',()=>{
 const ws=createDefaultCampaignWorkspace(['alice','bob']);ws.campaigns.push({...ws.campaigns[0],id:'other',name:'Outra',isMain:false,characterUsernames:['charlie']});
 const main=createHeadquarters('main'),other={...createHeadquarters('other'),name:'Casa B'};
 ws.headquarters={main,other,future:{schemaVersion:2,value:'keep'}};
 const round=parseCampaignNotesEnvelope(serializeCampaignNotesEnvelope('notas',ws));assert.equal(round.notesText,'notas');assert.deepEqual(round.workspace.headquarters,ws.headquarters);
 assert.equal(resolveHeadquarters(round.workspace,'main',{username:'alice',role:'player'}).headquarters.name,'Casa do Tear');
 assert.throws(()=>resolveHeadquarters(round.workspace,'other',{username:'alice',role:'player'}));
 assert.equal(resolveHeadquarters(round.workspace,'other',{username:'charlie',role:'player'}).headquarters.name,'Casa B');
 const normalized=normalizeCampaignWorkspace(ws);assert.deepEqual(normalized.headquarters,ws.headquarters);
});
test('shared write is GM-only, scoped by campaign, and rejects stale revision and invalid data',()=>{
 const ws=createDefaultCampaignWorkspace(['alice','bob']);const gm={role:'gamemaster',username:'gm'} as const,player={role:'player',username:'alice'} as const;
 const q={...createHeadquarters('main'),name:'Casa compartilhada'};
 assert.throws(()=>prepareHeadquartersSave(ws,'main',player,true,q,0,'now'));assert.throws(()=>prepareHeadquartersSave(ws,'main',gm,false,q,0,'now'));
 const saved=prepareHeadquartersSave(ws,'main',gm,true,q,0,'now');assert.equal(saved.headquarters.revision,1);assert.equal(resolveHeadquarters(saved.workspace,'main',{role:'player',username:'bob'}).headquarters.name,'Casa compartilhada');
 assert.throws(()=>prepareHeadquartersSave(saved.workspace,'main',gm,true,q,0,'now'));assert.throws(()=>prepareHeadquartersSave(ws,'main',gm,true,{...q,core:8},0,'now'));
 assert.equal(ws.headquarters,undefined);
});

import {headquartersAttributeRequest,headquartersSkillRequest,headquartersSupportBonus} from '../src/utils/headquartersRoll';
import {HQ_STOPS} from '../src/utils/headquartersNavigation';
import {navigationScope} from '../src/utils/navigationContext';
test('QG reuses universal skill request with actual source, attributes and integrity, not character values',()=>{
 const q=funded();q.integrity.wear=integrityCapacity(q);
 q.facilities.find(f=>f.id==='library')!.specializations=['Cosmologia'];
 const roll=headquartersSkillRequest(q,'Pesquisa');
 assert.equal(roll?.type,'skill');assert.equal(roll?.type==='skill'?roll.dots:null,3);
 assert.equal(roll?.headquarters?.name,q.name);assert.equal(roll?.headquarters?.source,'Biblioteca');
 assert.equal(roll?.headquarters?.integrity,-1);
 assert.deepEqual(roll?.headquarters?.specializations,['Cosmologia']);
 assert.equal(roll?.headquarters?.groups.flatMap(g=>g.items).length,12);
 assert.equal(roll?.headquarters?.groups[0].items[0].value,q.attributes.Robustez);
 assert.equal(headquartersSkillRequest(q,'Subsistência','pantry')?.type,'skill');
 const pantry=headquartersSkillRequest(q,'Subsistência','pantry');
 assert.equal(pantry?.type==='skill'?pantry.dots:null,1);
 assert.equal(headquartersSkillRequest(q,'Pesquisa','pantry'),null);
 q.facilities.find(f=>f.id==='library')!.status='interditado';assert.equal(headquartersSkillRequest(q,'Pesquisa'),null);
 const attr=headquartersAttributeRequest(q,'Robustez');assert.equal(attr?.type,'attribute');assert.equal(attr?.type==='attribute'?attr.gmBonus:null,-1);
 q.integrity.rupture=integrityCapacity(q);assert.equal(headquartersSkillRequest(q,'Subsistência'),null);assert.equal(headquartersAttributeRequest(q,'Robustez'),null);
 assert.deepEqual([-2,0,1,2,3,4,8].map(headquartersSupportBonus),[0,0,1,2,3,3,3]);
});
test('headquarters is a dedicated navigation scope; QG dock has unique anchor targets',()=>{
 assert.notEqual(navigationScope('player','char-a','headquarters'),navigationScope('player','char-a','sheet'));
 assert.notEqual(navigationScope('player','char-a','headquarters'),navigationScope('player','char-a','battleTracker'));
 assert.equal(navigationScope('player','char-a','headquarters'),navigationScope('player','char-b','headquarters'));
 const ids=Object.values(HQ_STOPS).flat().map(s=>s.id);assert.equal(ids.length,new Set(ids).size);
});
