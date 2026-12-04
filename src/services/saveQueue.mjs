// Per-entity serialized outbox. Journal contains game data only, never passwords/tokens.
export const draftKey=(actor,entity)=>'aurora_outbox_v1:'+encodeURIComponent(actor)+':'+encodeURIComponent(entity);
export function readDraft(storage,actor,entity){
 try{const raw=storage?.getItem(draftKey(actor,entity));if(!raw)return null;const x=JSON.parse(raw);return x?.actor===actor&&x?.entity===entity&&(x.revision===null||typeof x.revision==='string')&&typeof x.payload==='object'&&x.payload!==null?x:null}catch{return null}
}
export function writeDraft(storage,draft){try{if(!storage)return false;storage.setItem(draftKey(draft.actor,draft.entity),JSON.stringify(draft));return true}catch{return false}}
export function removeDraft(storage,actor,entity){try{storage?.removeItem(draftKey(actor,entity));return true}catch{return false}}
export function createSaveQueue({storage,write,notify=(_notice)=>{},delay=500,namespace='default'}){
 if(storage&&namespace!=='default'){const raw=storage;const prefix=namespace+':';storage={getItem:k=>raw.getItem(prefix+k),setItem:(k,v)=>raw.setItem(prefix+k,v),removeItem:k=>raw.removeItem(prefix+k)}}
 const entries=new Map();let actor=null,serial=0;
 const key=(a,e)=>draftKey(a,e);
 function report(x){notify({actor:x.actor,entity:x.entity,status:x.status,durable:x.durable,revision:x.revision})}
 function setActor(next){if(actor===next)return;actor=next;for(const x of entries.values()){if(x.actor!==next){clearTimeout(x.timer);x.timer=null;x.parked=true}}}
 function active(a,e){const x=entries.get(key(a,e));return Boolean(x&&!x.parked)}
 function hasVolatile(){return [...entries.values()].some(x=>!x.durable)}
 function pending(a,e){return entries.get(key(a,e))?.draft??readDraft(storage,a,e)}
 function stage(a,e,payload,revision){
  if(!a||a!==actor)return false;
  const k=key(a,e);let x=entries.get(k);
  if(!x){const existing=readDraft(storage,a,e);if(existing)return false;x={actor:a,entity:e,draft:null,revision,status:'pending',timer:null,running:false,durable:false};entries.set(k,x)}
  if(x.parked)return false;
  const copy=JSON.parse(JSON.stringify(payload));
  x.draft={actor:a,entity:e,payload:copy,revision:x.revision??null,sequence:++serial,createdAt:Date.now()};
  x.durable=writeDraft(storage,x.draft);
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
   if(x.draft.sequence===sent.sequence){
    x.status='saved';removeDraft(storage,a,e);entries.delete(k);report(x);return true
   }
   x.draft={...x.draft,revision:x.revision};x.durable=writeDraft(storage,x.draft);x.status='pending';report(x);
  }catch{x.status='error';report(x);return false}
  finally{x.running=false;if(x.status==='pending'&&actor===a&&!x.parked){clearTimeout(x.timer);x.timer=setTimeout(()=>void flush(a,e),0)}}
  return true;
 }
 function restore(a,e){if(a!==actor)return null;const k=key(a,e);const existing=entries.get(k);if(existing){existing.parked=false;report(existing);return existing.draft}const d=readDraft(storage,a,e);if(!d)return null;const x={actor:a,entity:e,draft:{...d,sequence:++serial},revision:d.revision,status:'pending',timer:null,running:false,durable:true};entries.set(k,x);report(x);return x.draft}
 function discard(a,e){if(a!==actor)return false;const k=key(a,e),x=entries.get(k);if(x?.running)return false;clearTimeout(x?.timer);entries.delete(k);return removeDraft(storage,a,e)}
 function flushActor(a){if(a!==actor)return;for(const x of entries.values())if(x.actor===a&&x.status!=='conflict')void flush(a,x.entity)}
 return {setActor,pending,active,hasVolatile,stage,flush,restore,discard,flushActor};
}
