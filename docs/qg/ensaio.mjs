import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const p=JSON.parse(readFileSync(new URL('catalogo.json',import.meta.url),'utf8')).entries.filter(e=>e.type==='project')
for(const [core,staff,n,goal,cost] of [[2,2,2,3,12],[3,6,6,4,16],[5,12,12,6,24]]){
 const pool=p.filter(e=>e.minimumFacilityQuality<=core)
 const by=new Map()
 for(const x of pool){const k=x.facilityType;if(!by.has(k))by.set(k,[]);by.get(k).push(x)}
 const projects=[...by.values()].slice(0,n).map(g=>g.filter(e=>e.targetEffectiveDays<=30).sort((a,b)=>a.targetEffectiveDays-b.targetEffectiveDays||a.id.localeCompare(b.id))[0])
 assert.equal(new Set(projects.map(x=>x.facilityType)).size,staff)
 const je=projects.reduce((s,x)=>s+x.targetEffectiveDays,0),xp=projects.reduce((s,x)=>s+x.xpPreviewAtTarget.satisfatorio,0)
 console.log({core,staff,goal,cost,je,xp,ids:projects.map(x=>x.id)})
}
for(const divisor of [10,20,40]){
 const x=p.map(e=>Math.round(e.xpPreviewAtTarget.satisfatorio*10/divisor*100)/100).sort((a,b)=>a-b)
 console.log({divisor,mediana:(x[251]+x[252])/2,max:x[503],alcançam16:x.filter(v=>v>=16).length})
}
