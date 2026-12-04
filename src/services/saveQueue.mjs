// Immutable snapshots: only remove the exact snapshot acknowledged or explicitly discarded.
export const draftKey=(actor,entity)=>'aurora_outbox_v1:'+encodeURIComponent(actor)+':'+encodeURIComponent(entity);
const snapshotKey=d=>draftKey(d.actor,d.entity)+(d.id?':'+d.id:'');
const newId=()=>globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'-'+Math.random().toString(36).slice(2);
const valid=(x,a,e)=>x?.actor===a&&x?.entity===e&&(x.revision===null||typeof x.revision==='string')&&typeof x.payload==='object'&&x.payload!==null;
export function listDrafts(storage,actor,entity){
 const base=draftKey(actor,entity),keys=new Set([base]),out=[];
 try{for(let i=0;i<(storage?.length??0);i++){const k=storage.key(i);if(k?.startsWith(base+':'))keys.add(k)}}catch{}
 for(const k of keys)try{const raw=storage?.getItem(k);if(!raw)continue;const d=JSON.parse(raw);if(valid(d,actor,entity)&&snapshotKey(d)===k)out.push(d)}catch{}
 return out.sort((a,b)=>(b.createdAt??0)-(a.createdAt??0)||String(b.id??'').localeCompare(String(a.id??'')));
}
export function readDraft(storage,actor,entity){return listDrafts(storage,actor,entity)[0]??null}
export function writeDraft(storage,draft){try{if(!storage)return false;storage.setItem(snapshotKey(draft),JSON.stringify(draft));return true}catch{return false}}
export function removeDraft(storage,actor,entity){try{storage?.removeItem(draftKey(actor,entity));return true}catch{return false}}
function removeExact(storage,draft){
 if(!storage||!draft)return true;
 try{const k=snapshotKey(draft);const raw=storage.getItem(k);if(!raw)return true;const d=JSON.parse(raw);
 // Legacy clients can still rewrite the old key; do not remove an altered legacy payload.
 if(!draft.id&&JSON.stringify(d)!==JSON.stringify(draft))return false;
 storage.removeItem(k);return true}catch{return false}
}
export function createSaveQueue({storage,write,notify=(_notice)=>{},delay=500,namespace='default'}){
 if(storage&&namespace!=='default'){
  const raw=storage,prefix=namespace+':';
  storage={get length(){return raw.length??0},key:i=>{const k=raw.key?.(i);return k?.startsWith(prefix)?k.slice(prefix.length):null},getItem:k=>raw.getItem(prefix+k),setItem:(k,v)=>raw.setItem(prefix+k,v),removeItem:k=>raw.removeItem(prefix+k)};
 }
 const entries=new Map();let actor=null,serial=0;
 const key=(a,e)=>draftKey(a,e);
 function report(x){notify({actor:x.actor,entity:x.entity,status:x.status,durable:x.durable,revision:x.revision})}
 function setActor(next){if(actor===next)return;actor=next;for(const x of entries.values())if(x.actor!==next){clearTimeout(x.timer);x.timer=null;x.parked=true}}
 function active(a,e){const x=entries.get(key(a,e));return Boolean(x&&!x.parked)}
 function hasVolatile(){return [...entries.values()].some(x=>!x.durable)}
 function list(a,e){const x=entries.get(key(a,e));const stored=listDrafts(storage,a,e);if(x?.draft)return [x.draft,...stored.filter(d=>d.id!==x.draft.id&&!x.superseded.some(s=>s.id===d.id))];return stored}
 function pending(a,e){return list(a,e)[0]??null}
 function entry(a,e,revision){return {actor:a,entity:e,draft:null,revision,status:'pending',timer:null,running:false,durable:false,superseded:[]}}
 function update(x,payload,revision){
  const prior=x.draft;
  const d={id:newId(),actor:x.actor,entity:x.entity,payload:JSON.parse(JSON.stringify(payload)),revision:revision??null,sequence:++serial,createdAt:Date.now()};
  if(prior)x.superseded.push(prior);
  x.draft=d;x.durable=writeDraft(storage,d);
  // Persist replacement before removing earlier copies. Keep older durable copies on quota failure.
  if(x.durable)x.superseded=x.superseded.filter(s=>x.protected?.has(s.id)||!removeExact(storage,s));
 }
 function stage(a,e,payload,revision,allowFork=false){
  if(!a||a!==actor)return false;
  const k=key(a,e);let x=entries.get(k);
  if(!x){if(!allowFork&&readDraft(storage,a,e))return false;x=entry(a,e,revision);entries.set(k,x)}
  if(x.parked)return false;
  update(x,payload,x.revision);
  if(x.status!=='conflict'){x.status='pending';clearTimeout(x.timer);x.timer=setTimeout(()=>void flush(a,e),delay)}
  report(x);return true;
 }
 async function flush(a,e){
  const k=key(a,e),x=entries.get(k);
  if(!x||a!==actor||x.parked||x.running||x.status==='conflict')return false;
  clearTimeout(x.timer);x.timer=null;
  if(!x.revision){x.status='unverified';report(x);return false}
  const sent=x.draft;x.running=true;x.status='saving';report(x);
  try{
   const result=await write(sent,x.revision);
   if(!result?.success||!result.revision){x.status=result?.conflict?'conflict':'error';report(x);return false}
   x.revision=result.revision;
   if(x.draft.id===sent.id&&x.draft.sequence===sent.sequence){
    const cleaned=[...x.superseded,sent].map(d=>removeExact(storage,d)).every(Boolean);
    x.status=cleaned?'saved':'cleanup';entries.delete(k);report(x);return true
   }
   update(x,x.draft.payload,x.revision);x.status='pending';report(x);
  }catch{x.status='error';report(x);return false}
  finally{x.running=false;if(x.status==='pending'&&actor===a&&!x.parked){clearTimeout(x.timer);x.timer=setTimeout(()=>void flush(a,e),0)}}
  return true;
 }
 function restore(a,e,id){
  if(a!==actor)return null;const k=key(a,e),existing=entries.get(k);
  if(existing){if(id!==undefined&&existing.draft.id!==id)return null;existing.parked=false;report(existing);return existing.draft}
  const d=id===undefined?readDraft(storage,a,e):listDrafts(storage,a,e).find(x=>x.id===id);if(!d)return null;
  const x=entry(a,e,d.revision);x.draft=d;x.durable=true;entries.set(k,x);report(x);return x.draft
 }
 function discard(a,e,id){
  if(a!==actor)return false;const k=key(a,e),x=entries.get(k);if(x?.running)return false;
  if(x&&id!==undefined&&x.draft.id!==id)return false;
  const d=x?.draft??(id===undefined?readDraft(storage,a,e):listDrafts(storage,a,e).find(d=>d.id===id));if(!d)return true;
  const ok=[...(x?.superseded??[]),d].map(d=>removeExact(storage,d)).every(Boolean);
  if(ok){clearTimeout(x?.timer);entries.delete(k)}return ok
 }
 function reconcile(a,e,expected,payload,revision){
  if(a!==actor||!revision||!expected||expected.actor!==a||expected.entity!==e)return null;
  const k=key(a,e),existing=entries.get(k);if(existing?.running||existing?.parked)return null;
  const previous=existing?.draft??listDrafts(storage,a,e).find(d=>d.id===expected.id);
  if(!previous||JSON.stringify(previous)!==JSON.stringify(expected))return null;
  const replacement={id:newId(),actor:a,entity:e,payload:JSON.parse(JSON.stringify(payload)),revision,sequence:++serial,createdAt:Date.now()};
  // Explicit reconciliation is accepted only when the new snapshot is durable.
  if(!writeDraft(storage,replacement))return null;
  const x=existing??entry(a,e,revision);clearTimeout(x.timer);x.timer=null;
  x.superseded.push(previous);(x.protected??=new Set()).add(previous.id);x.draft=replacement;x.revision=revision;x.durable=true;x.status='pending';
  // Keep previous version until the new CAS is acknowledged, including on network failure.
  entries.set(k,x);report(x);return replacement;
 }
 function flushActor(a){if(a!==actor)return;for(const x of entries.values())if(x.actor===a&&x.status!=='conflict')void flush(a,x.entity)}
 return {setActor,pending,list,active,hasVolatile,stage,flush,restore,discard,reconcile,flushActor};
}
