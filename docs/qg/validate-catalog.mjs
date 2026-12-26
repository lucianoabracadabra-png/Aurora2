import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {testes,fib,trabalho,cotar,venda} from './regras.mjs'
const read=f=>JSON.parse(readFileSync(new URL(f+'.json',import.meta.url),'utf8'))
const a=read('catalogo'),core=read('core').entries,all=a.entries,art=read('manifesto-iconografico').facilities
const names=new Set(all.map(e=>e.id))
assert.equal(names.size,2940);assert.equal(all.length,2940);assert.equal(new Set(core.map(x=>x.id)).size,100)
assert.deepEqual(a.facilityArt,art);assert.equal(Object.keys(art).length,42)
let prior=[2,3,4,5].flatMap(i=>read('rodadas/0'+i).entries)
assert.deepEqual(all.map(e=>[e.id,e.name]),prior.map(e=>[e.id,e.name]))
for(const f of core.filter(e=>e.kind==='facility')){
 const arr=all.filter(e=>e.facilityType===f.facilityType)
 assert.ok(art[f.facilityType]);assert.equal(arr.length,70)
 for(const [t,n] of Object.entries({specialization:16,project:12,quality:8,defect:6,ability:8,occupation:6,equipment:10,evolution:4}))assert.equal(arr.filter(x=>x.type===t).length,n)
 for(const e of arr){assert.ok([f.primary,f.secondary].includes(e.skill)&&e.name.trim()&&e.editorialStatus==='proposal',e.id)
 if(e.type==='project'){
 assert.ok(e.requirements.length&&e.risk&&e.deliverable&&e.estimatedDays>0&&e.targetEffectiveDays>0&&Object.keys(e.qualityOutcomes).length===7&&e.minimumFacilityQuality>=1&&e.minimumFacilityQuality<=7,e.id)
 assert.equal(testes(e.rarity,e.estimatedDays),e.suggestedTests,e.id)
 assert.equal(e.targetEffectiveDays*fib[e.rarity-1]/10,e.xpPreviewAtTarget.satisfatorio,e.id)
 }}
}
for(const l of a.optionalRelations)assert.ok(names.has(l.from)&&names.has(l.to))
const source=new URL('../../src/utils/headquarters.ts',import.meta.url)
if(existsSync(source)){
 const code=readFileSync(source,'utf8')
 for(const f of core.filter(e=>e.kind==='facility'))assert.ok(code.includes("['"+[f.facilityType,f.name,f.primary,f.secondary,f.profile].join("','")+"',"+f.stationArea+"]"),'Catálogo do Aurora2 mudou. Rever '+f.name)
}
for(let i=1;i<=7;i++)for(let j=1;j<=7;j++)for(let k=1;k<=7;k++)assert.equal(cotar(100,1,i,j,k,1).cobres,(i+j+k-2)*10)
assert.equal(cotar(1,5,2,2,3,5).cobres,3)
assert.equal(cotar(100,4,4,4,4,2).pendente,2)
assert.throws(()=>cotar(100,4,null,4,4,2))
assert.deepEqual(venda(5,3,2,12,7,2,24,37),{lotes:2,receita:24,margem:8,caixa:-13,restam:3})
const x=['a','b',9,10,1]
assert.equal(trabalho([x],10,10,2,[1],1).je,1)
assert.equal(trabalho([],10,10,2,[],1).xp,null)
for(const y of [x,['a','d',8,11,1],['c','b',9,10,1]])assert.throws(()=>trabalho([x,y],11,10,2,[],1))
const r=trabalho([['a','s',0,2,.5],['a','s',3,5,2],['b','t',0,5,1]],5,8,3,[1,2],2)
assert.equal(r.je,10);assert.equal(r.elegivel,8);assert.equal(r.xp,2);assert.equal(r.pd,9)
assert.throws(()=>trabalho([x],8,10,2,[1],1))
assert.equal(trabalho([x],10,10,2,[0],1).xp,0)
console.log('OK | 42 instalações, 2.940 sugestões, 504 projetos, 100 referências do Core, 343 combinações territoriais e testes de jornada, caixa e conflitos.')
