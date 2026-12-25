import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHeadquarters,validateHeadquarters,freeArea,stations,skillLevel,skillSources,usedAttributes,attributeBudget,integrityCapacity,integrityPenalty,damageHQ,previewUpgrade,applyUpgrade,HQ_CATALOG} from '../src/utils/headquarters';
import {createDefaultCampaignWorkspace,normalizeCampaignWorkspace,parseCampaignNotesEnvelope,serializeCampaignNotesEnvelope} from '../src/utils/campaignWorkspace';
import {prepareHeadquartersSave,prepareHeadquartersProjectChange,resolveHeadquarters} from '../src/utils/headquartersWorkspace';
import {projectTiming} from '../src/components/headquarters/HeadquartersDetails';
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
 const forge=applyUpgrade(q,{kind:'build',type:'forge',reclaim:true,damagedStructureId:'old-workshop'},'Recuperação da oficina');assert.equal(forge.reservedArea,5);assert.equal(freeArea(forge),2);assert.equal(skillLevel(forge,'Manufatura'),1);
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
 const library=q.facilities.find(f=>f.id==='library')!;
 library.status='restrito';library.availableSkills=['Pesquisa'];
 assert.equal(traitAvailable(q,q.traits.find(t=>t.id==='catalogue')!),false);
 assert.equal(traitAvailable(q,q.traits.find(t=>t.id==='cross')!),true);
 library.status='interditado';assert.equal(headquartersSkillRequest(q,'Pesquisa'),null);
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

import {prepareHeadquartersStationChange} from '../src/utils/headquartersWorkspace';
test('stations are shared, exclusive, revision-guarded and support is consumed once',()=>{
 const ws=createDefaultCampaignWorkspace(['alice','bob']),gm={role:'gamemaster',username:'gm'} as const,alice={role:'player',username:'alice',name:'Ariana'} as const,bob={role:'player',username:'bob',name:'Teso'} as const;
 const created=prepareHeadquartersSave(ws,'main',gm,true,funded(),0,'now');
 const occupy={kind:'occupy',facilityId:'library',slot:1,activity:'Pesquisa',operator:'Ariana',operatorUsername:'alice'} as const;
 const occupied=prepareHeadquartersStationChange(created.workspace,'main',alice,false,occupy,1,'later');
 const a=occupied.headquarters.assignments![0];assert.equal(a.operator,'Ariana');assert.equal(a.owner,'alice');
 assert.throws(()=>prepareHeadquartersStationChange(occupied.workspace,'main',bob,false,occupy,2,'later'));
 assert.throws(()=>prepareHeadquartersStationChange(occupied.workspace,'main',alice,false,{...occupy,facilityId:'kitchen'},2,'later'));
 assert.throws(()=>prepareHeadquartersStationChange(occupied.workspace,'main',{role:'player',username:'intruso'},false,{kind:'release',facilityId:'library',slot:1},2,'later'));
 assert.throws(()=>prepareHeadquartersStationChange(occupied.workspace,'main',alice,false,{kind:'release',facilityId:'library',slot:1},1,'later'));
 assert.equal(headquartersSkillRequest(occupied.headquarters,'Pesquisa',undefined,{username:'alice',gm:false})?.headquarters?.sources?.[0].assignments[0].id,a.id);
 assert.equal(headquartersSkillRequest(occupied.headquarters,'Pesquisa',undefined,{username:'bob',gm:false})?.headquarters?.sources?.[0].assignments.length,0);
 const use={kind:'consume',facilityId:'library',assignmentId:a.id,skill:'Pesquisa'} as const;
 const consumed=prepareHeadquartersStationChange(occupied.workspace,'main',alice,false,use,2,'now');
 assert.equal(consumed.headquarters.assignments![0].used,true);
 assert.throws(()=>prepareHeadquartersStationChange(consumed.workspace,'main',alice,false,use,3,'now'));
 const released=prepareHeadquartersStationChange(consumed.workspace,'main',alice,false,{kind:'release',facilityId:'library',slot:1},3,'now');assert.equal(released.headquarters.assignments!.length,0);
});
test('legacy HQ receives defaults without replacing existing canonical data',()=>{
 const q=funded();delete q.identity;delete q.assignments;delete q.inventory;delete q.projects;
 const ws=createDefaultCampaignWorkspace(['alice']);ws.headquarters={main:q};
 const restored=resolveHeadquarters(ws,'main',{role:'player',username:'alice'}).headquarters;
 assert.ok(restored.identity?.portrait.includes('qg-casa-do-tear'));assert.deepEqual(restored.assignments,[]);assert.equal(restored.xp,100);
});

import {traitsForSource,traitAvailable,normalizeHeadquarters,remainingDamageArea,unassignedReservedArea} from '../src/utils/headquarters';
test('initial playtest traits are displayed by their source, and no specializations are acquired automatically',()=>{
 const q=createHeadquarters('main');
 assert.deepEqual(traitsForSource(q).map(t=>t.id),['foundation','roof','humidity']);
 assert.deepEqual(traitsForSource(q,'library').map(t=>t.id),['catalogue','cross']);
 assert.ok(traitsForSource(q,'library').every(t=>traitAvailable(q,t)));
 const library=q.facilities.find(f=>f.id==='library')!;
 library.status='restrito';library.availableSkills=['Pesquisa'];
 assert.equal(traitAvailable(q,q.traits.find(t=>t.id==='catalogue')!),false);
 assert.equal(traitAvailable(q,q.traits.find(t=>t.id==='cross')!),true);
 library.status='interditado';
 assert.ok(traitsForSource(q,'library').every(t=>!traitAvailable(q,t)));
 assert.ok(q.facilities.every(f=>!f.specializations.length));
 const legacy=createHeadquarters('main');delete legacy.playtestSetup;
 const catalogue=legacy.traits.find(t=>t.id==='catalogue')!;catalogue.active=false;delete catalogue.source;delete catalogue.minQuality;catalogue.description='Proposta: +1 em Documentação para localizar registro conhecido.';
 const changed=legacy.traits.find(t=>t.id==='foundation')!;changed.active=false;changed.source='Override do mestre';
 const next=normalizeHeadquarters(legacy,'main');assert.equal(next.traits.find(t=>t.id==='catalogue')!.active,true);assert.equal(next.traits.find(t=>t.id==='foundation')!.active,false);
 assert.equal(normalizeHeadquarters(next,'main').traits.find(t=>t.id==='foundation')!.active,false);
});
test('the first occupation can initialize the shared sheet, and GM presets grant the selected player ownership',()=>{
 const ws=createDefaultCampaignWorkspace(['alice','bob']),gm={role:'gamemaster',username:'gm'} as const;
 const first=prepareHeadquartersStationChange(ws,'main',gm,true,{kind:'occupy',facilityId:'library',slot:1,activity:'Pesquisa',operator:'Ariana',operatorUsername:'alice'},0,'now');
 assert.equal(first.headquarters.assignments![0].owner,'alice');
 assert.ok(resolveHeadquarters(first.workspace,'main',{role:'player',username:'alice'}).persisted);
 assert.equal(headquartersSkillRequest(first.headquarters,'Pesquisa',undefined,{username:'alice',gm:false})?.headquarters?.sources?.[0].assignments.length,1);
 assert.throws(()=>prepareHeadquartersStationChange(first.workspace,'main',gm,true,{kind:'occupy',facilityId:'lab',slot:1,activity:'Experimento',operator:'Ariana',operatorUsername:'alice'},1,'later'));
 assert.throws(()=>prepareHeadquartersStationChange(first.workspace,'main',gm,true,{kind:'occupy',facilityId:'lab',slot:1,activity:'Experimento',operator:'Intruso',operatorUsername:'other'},1,'later'));
});
test('readonly initial HQ uses native dice requests; unavailable skills can open a blocked native dialog without allowing a roll',()=>{
 const q=createHeadquarters('main');assert.equal(headquartersAttributeRequest(q,'Robustez',true)?.headquarters?.unavailableReason,undefined);
 assert.equal(headquartersSkillRequest(q,'Pesquisa',undefined,undefined,true)?.type,'skill');
 const unavailable=headquartersSkillRequest(q,'Defesa',undefined,undefined,true);
 assert.equal(unavailable?.type,'skill');assert.ok(unavailable?.headquarters?.unavailableReason);
 q.integrity.rupture=integrityCapacity(q);
 assert.ok(headquartersAttributeRequest(q,'Robustez',true)?.headquarters?.unavailableReason);
});


test('SQL seed matches the canonical initial profile and persisted values are authoritative',()=>{
 const json=JSON.parse(readFileSync(new URL('../docs/supabase/casa-do-tear.json',import.meta.url),'utf8'));
 const sql=readFileSync(new URL('../docs/supabase/seed-casa-do-tear.sql',import.meta.url),'utf8');
 const embedded=sql.match(/\$casa\$([\s\S]*?)\$casa\$/);
 assert.ok(embedded);assert.deepEqual(JSON.parse(embedded[1]),json);
 assert.deepEqual(json,{...createHeadquarters('main'),revision:1});
 assert.ok(validateHeadquarters(json));
 const ws=createDefaultCampaignWorkspace(['alice','bob']);
 const before=resolveHeadquarters(ws,'main',{role:'player',username:'alice'});
 assert.equal(before.persisted,false);
 const stored={...json,name:'Casa do Tear reformada',revision:7,attributes:{...json.attributes,Robustez:6},xp:18};
 ws.headquarters={main:stored};ws.clocks={main:{opaque:'preserve'}};
 const envelope=serializeCampaignNotesEnvelope('Anotações originais',ws);
 const after=parseCampaignNotesEnvelope(envelope);
 const snapshot=resolveHeadquarters(after.workspace,'main',{role:'player',username:'alice'});
 assert.equal(snapshot.persisted,true);assert.deepEqual(snapshot.headquarters,stored);
 assert.equal(after.notesText,'Anotações originais');
 assert.deepEqual(after.workspace.clocks,ws.clocks);
 assert.throws(()=>prepareHeadquartersSave(after.workspace,'main',{role:'gamemaster',username:'gm'},true,before.headquarters,0,'now'));
});

test('unrecovered areas describe the canonical seven UE without granting capacity or skills',()=>{
 const q=createHeadquarters('main');
 assert.deepEqual(q.damagedStructures?.map(s=>[s.name,s.originalArea]),[
  ['Oficina antiga',2],['Depósito antigo',1],['Salas de estudo',1],['Arquivo antigo e reservas',2],['Área colapsada do porão',1]
 ]);
 assert.equal(q.damagedStructures?.reduce((sum,s)=>sum+s.originalArea,0),q.reservedArea);
 assert.equal(q.facilities.length,6);
 assert.equal(freeArea(q),2);
 assert.equal(skillLevel(q,'Manufatura'),0);
 assert.equal(skillLevel(q,'Manutenção'),0);
 assert.equal(skillLevel(q,'Documentação'),2);
 const legacy={...q};delete legacy.damagedStructures;
 assert.deepEqual(normalizeHeadquarters(legacy,'main').damagedStructures,q.damagedStructures);
 q.damagedStructures![0].status='em obras';
 assert.equal(normalizeHeadquarters(q,'main').damagedStructures![0].status,'em obras');
 assert.equal(normalizeHeadquarters({...q,damagedStructures:[]},'main').damagedStructures!.length,0);
 assert.deepEqual(createHeadquarters('other').damagedStructures,[]);
 assert.equal(validateHeadquarters({...q,damagedStructures:[q.damagedStructures![0],q.damagedStructures![0]]}),false);
});

test('Hospitalidade selects highest source first while explicit station requests retain the station source',()=>{
 const q=createHeadquarters('main');
 const best=headquartersSkillRequest(q,'Hospitalidade',undefined,undefined,true);
 assert.equal(best?.headquarters?.sourceId,'lodging');
 assert.deepEqual(best?.headquarters?.sources?.map(s=>[s.id,s.value]),[['lodging',3],['kitchen',2]]);
 const explicit=headquartersSkillRequest(q,'Hospitalidade','kitchen',undefined,true);
 assert.equal(explicit?.headquarters?.sourceId,'kitchen');
 assert.equal(explicit?.type==='skill'&&explicit.dots,2);
});


test('named recovery atomically consumes reserve, links a facility and closes the original damaged area',()=>{
 const q=funded();
 const choice={kind:'build',type:'forge',reclaim:true,damagedStructureId:'old-workshop'} as const;
 const preview=previewUpgrade(q,choice);assert.equal(preview.ok,true);
 if(!preview.ok)throw Error('Expected valid preview');
 assert.equal(preview.xp,2);assert.equal(preview.gold,80); // unchanged costs
 assert.equal(q.damagedStructures![0].status,'destruída');
 const result=applyUpgrade(q,choice,'Reabertura da oficina');
 const d=result.damagedStructures![0],f=result.facilities.at(-1)!;
 assert.equal(d.status,'recuperada');assert.equal(remainingDamageArea(d),0);
 assert.deepEqual(d.recovery,[{facilityId:f.id,area:2}]);
 assert.equal(result.reservedArea,5);assert.equal(freeArea(result),2);assert.equal(skillLevel(result,'Manufatura'),1);
 assert.match(result.log[0].description,/Oficina antiga/);
 assert.ok(validateHeadquarters(result));
 const after=applyUpgrade(result,{kind:'core'},'Expansão do Core');
 assert.equal(previewUpgrade(after,choice).ok,false);
 assert.deepEqual(normalizeHeadquarters(result,'main').damagedStructures,result.damagedStructures);
 const invalid=structuredClone(result);invalid.damagedStructures![0].recovery![0].facilityId='missing';
 assert.equal(validateHeadquarters(invalid),false);
});

test('partial recovery is tracked and remaining capacity cannot be used twice',()=>{
 const q=funded();
 const partial=applyUpgrade(q,{kind:'build',type:'carpentry',reclaim:true,damagedStructureId:'old-workshop'},'Recuperar parte da oficina');
 const d=partial.damagedStructures![0];
 assert.equal(d.status,'destruída');assert.equal(remainingDamageArea(d),1);assert.equal(partial.reservedArea,6);
 assert.equal(unassignedReservedArea(partial),0);
 const after=applyUpgrade(partial,{kind:'core'},'Aumentar capacidade');
 assert.equal(previewUpgrade(after,{kind:'build',type:'forge',reclaim:true,damagedStructureId:'old-workshop'}).ok,false);
 const complete=applyUpgrade(after,{kind:'build',type:'guard',reclaim:true,damagedStructureId:'old-workshop'},'Aproveitar área restante');
 assert.equal(complete.damagedStructures![0].status,'recuperada');assert.equal(remainingDamageArea(complete.damagedStructures![0]),0);
 assert.equal(complete.damagedStructures![0].recovery!.length,2);assert.equal(complete.reservedArea,5);
 assert.equal(previewUpgrade(q,{kind:'build',type:'guard',reclaim:true}).ok,false);
 assert.equal(previewUpgrade(q,{kind:'build',type:'guard',reclaim:true,damagedStructureId:'inexistente'}).ok,false);
 // Existing campaigns with unattributed reserve are still able to reclaim it.
 const generic={...q,damagedStructures:[]};assert.equal(unassignedReservedArea(generic),7);
 assert.equal(previewUpgrade(generic,{kind:'build',type:'guard',reclaim:true}).ok,true);
});

import {prepareHeadquartersResourceChange} from '../src/utils/headquartersWorkspace';
import {headquartersCopper} from '../src/utils/headquarters';
test('shared coffer preserves lower coins, author, resource history and GM-only EXP',()=>{
 const ws=createDefaultCampaignWorkspace(['alice','bob']),gm={role:'gamemaster',username:'gm'} as const,alice={role:'player',username:'alice'} as const;
 const created=prepareHeadquartersSave(ws,'main',gm,true,funded(),0,'now');
 const action={kind:'money',delta:342523,reason:'Aporte de Mara',name:'Mara'} as const;
 assert.throws(()=>prepareHeadquartersResourceChange(created.workspace,'main',alice,false,action,1,'later'));
 const received=prepareHeadquartersResourceChange(created.workspace,'main',gm,true,action,1,'later');
 assert.equal(headquartersCopper(received.headquarters),10342523);assert.equal(received.headquarters.treasuryHistory![0].actorName,'Mara');
 const spent=prepareHeadquartersResourceChange(received.workspace,'main',gm,true,{kind:'money',delta:-125,reason:'Compra'},2,'later');
 assert.equal(headquartersCopper(spent.headquarters),10342398);
 assert.throws(()=>prepareHeadquartersResourceChange(spent.workspace,'main',gm,true,{kind:'money',delta:-10342399,reason:''},3,'later'));
 assert.throws(()=>prepareHeadquartersResourceChange(spent.workspace,'main',alice,false,{kind:'xp',amount:15,reason:''},3,'later'));
 const xp=prepareHeadquartersResourceChange(spent.workspace,'main',gm,true,{kind:'xp',amount:15,reason:'Sessão'},3,'later');
 assert.equal(xp.headquarters.xp,115);assert.equal(xp.headquarters.log[0].xp,15);
 assert.throws(()=>prepareHeadquartersResourceChange(xp.workspace,'main',gm,true,action,3,'later'));
 const upgraded=applyUpgrade(xp.headquarters,{kind:'core'},'Obra');
 assert.equal(upgraded.treasuryRemainder,2398);assert.equal(upgraded.treasuryHistory![0].actualCopper,1700000);
 assert.ok(validateHeadquarters(upgraded));
});
test('campaign members organize other PCs and NPCs, but cannot consume another PC support',()=>{
 const ws=createDefaultCampaignWorkspace(['alice','bob']),alice={role:'player',username:'alice',name:'Ariana'} as const,bob={role:'player',username:'bob'} as const;
 const first=prepareHeadquartersStationChange(ws,'main',alice,false,{kind:'occupy',facilityId:'library',slot:1,operator:'Bob',operatorUsername:'bob',activity:'Pesquisa'},0,'now');
 assert.equal(first.headquarters.assignments![0].owner,'bob');
 assert.throws(()=>prepareHeadquartersStationChange(first.workspace,'main',alice,false,{kind:'consume',facilityId:'library',assignmentId:first.headquarters.assignments![0].id,skill:'Pesquisa'},1,'now'));
 const npc=prepareHeadquartersStationChange(first.workspace,'main',alice,false,{kind:'occupy',facilityId:'kitchen',slot:1,operator:'Mara',activity:'Cozinhar'},1,'now');
 assert.equal(npc.headquarters.assignments!.length,2);
 const released=prepareHeadquartersStationChange(npc.workspace,'main',bob,false,{kind:'release',facilityId:'kitchen',slot:1},2,'now');
 assert.equal(released.headquarters.assignments!.length,1);
 assert.throws(()=>prepareHeadquartersStationChange(released.workspace,'main',alice,false,{kind:'occupy',facilityId:'kitchen',slot:1,operator:'Intruso',operatorUsername:'intruso',activity:'Cozinhar'},3,'now'));
});

test('stations support project tracking, elapsed start day, edit updates and field validation',()=>{
 const ws=createDefaultCampaignWorkspace(['alice','bob']),gm={role:'gamemaster',username:'gm'} as const,alice={role:'player',username:'alice',name:'Ariana'} as const;
 const base=funded();
 base.projects=[{id:'proj-1',name:'Catálogo Astral',status:'em andamento'}];
 const saved=prepareHeadquartersSave(ws,'main',gm,true,base,0,'2026-12-23T15:00:00.000Z');
 const occupied=prepareHeadquartersStationChange(saved.workspace,'main',alice,false,{kind:'occupy',facilityId:'library',slot:1,activity:'Catalogar estrelas',operator:'Ariana',operatorUsername:'alice',projectId:'proj-1',startedDay:4},1,'2026-12-24T10:00:00.000Z');
 const a=occupied.headquarters.assignments![0];
 assert.equal(a.projectId,'proj-1');
 assert.equal(a.startedDay,4);
 assert.equal(a.startedAt,'2026-12-24T10:00:00.000Z');
 const consumed=prepareHeadquartersStationChange(occupied.workspace,'main',alice,false,{kind:'consume',facilityId:'library',assignmentId:a.id,skill:'Pesquisa'},2,'2026-12-24T11:00:00.000Z');
 assert.equal(consumed.headquarters.assignments![0].used,true);
 // Editing same operator keeps startedAt and used state while updating activity/project/day.
 const editedSame=prepareHeadquartersStationChange(consumed.workspace,'main',alice,false,{kind:'edit',facilityId:'library',slot:1,activity:'Revisar atlas',operator:'Ariana',operatorUsername:'alice',projectId:'proj-1',startedDay:2},3,'2026-12-24T12:00:00.000Z');
 assert.equal(editedSame.headquarters.assignments![0].activity,'Revisar atlas');
 assert.equal(editedSame.headquarters.assignments![0].startedDay,2);
 assert.equal(editedSame.headquarters.assignments![0].startedAt,'2026-12-24T10:00:00.000Z');
 assert.equal(editedSame.headquarters.assignments![0].used,true);
 // Editing to another operator resets used and records new startedAt.
 const editedOther=prepareHeadquartersStationChange(editedSame.workspace,'main',alice,false,{kind:'edit',facilityId:'library',slot:1,activity:'Organizar estantes',operator:'Mara'},4,'2026-12-24T13:00:00.000Z');
 assert.equal(editedOther.headquarters.assignments![0].operator,'Mara');
 assert.equal(editedOther.headquarters.assignments![0].used,false);
 assert.equal(editedOther.headquarters.assignments![0].startedAt,'2026-12-24T13:00:00.000Z');
 // Invalid startedDay, startedAt or empty projectId fail validation.
 assert.equal(validateHeadquarters({...editedOther.headquarters,assignments:[{...editedOther.headquarters.assignments![0],startedDay:-1}]}),false);
 assert.equal(validateHeadquarters({...editedOther.headquarters,assignments:[{...editedOther.headquarters.assignments![0],startedAt:'not-a-date'}]}),false);
 assert.equal(validateHeadquarters({...editedOther.headquarters,assignments:[{...editedOther.headquarters.assignments![0],projectId:''}]}),false);
});

test('facility projects support players/GM, reform/upgrade timelines, station clock rollup and cleanup on removal',()=>{
 const ws=createDefaultCampaignWorkspace(['alice','bob']),gm={role:'gamemaster',username:'gm'} as const,alice={role:'player',username:'alice',name:'Ariana'} as const;
 const saved=prepareHeadquartersSave(ws,'main',gm,true,funded(),0,'2026-12-23T15:00:00.000Z');
 const created=prepareHeadquartersProjectChange(saved.workspace,'main',alice,false,{kind:'create',name:'Reforma da Ala Norte',projectKind:'reforma',facilityId:'library',targetDays:10,startedDay:5,notes:'Trocar vigas e prateleiras'},1,'2026-12-24T10:00:00.000Z');
 const proj=created.headquarters.projects![0];
 assert.equal(proj.kind,'reforma');
 assert.equal(proj.facilityId,'library');
 assert.equal(proj.targetDays,10);
 assert.equal(proj.startedDay,5);
 assert.equal(validateHeadquarters(created.headquarters),true);
 const occupied=prepareHeadquartersStationChange(created.workspace,'main',alice,false,{kind:'occupy',facilityId:'library',slot:1,activity:'Reforçar estantes',operator:'Ariana',operatorUsername:'alice',projectId:proj.id,startedDay:6},2,'2026-12-24T11:00:00.000Z');
 const timing=projectTiming(proj,occupied.headquarters.assignments!,9);
 assert.equal(timing.startDay,5);
 assert.equal(timing.elapsedDays,4);
 assert.equal(timing.progressPct,40);
 const updated=prepareHeadquartersProjectChange(occupied.workspace,'main',gm,true,{kind:'update',id:proj.id,status:'concluído',projectKind:'evolucao'},3,'2026-12-24T12:00:00.000Z');
 assert.equal(updated.headquarters.projects![0].status,'concluído');
 assert.equal(updated.headquarters.projects![0].kind,'evolucao');
 const removed=prepareHeadquartersProjectChange(updated.workspace,'main',gm,true,{kind:'remove',id:proj.id},4,'2026-12-24T13:00:00.000Z');
 assert.equal(removed.headquarters.projects!.length,0);
 assert.equal(removed.headquarters.assignments![0].projectId,undefined);
 assert.throws(()=>prepareHeadquartersProjectChange(removed.workspace,'main',alice,false,{kind:'create',name:'X',facilityId:'inexistente'},5,'later'));
 assert.throws(()=>prepareHeadquartersProjectChange(removed.workspace,'main',alice,false,{kind:'create',name:'X',targetDays:0},5,'later'));
});
