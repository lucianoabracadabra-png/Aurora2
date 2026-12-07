/** Coalesce event storms per key, serialize reads, retain one trailing invalidation. */
export function createCoalescedTasks<K,V>(run:(key:K,value:V)=>Promise<void>,delay=40){
 type Slot={timer:ReturnType<typeof setTimeout>|null;running:boolean;next:{value:V}|null};
 const slots=new Map<K,Slot>();let closed=false;
 function schedule(key:K,slot:Slot){
  if(closed||slot.running||slot.timer!==null||!slot.next)return;
  slot.timer=setTimeout(()=>{slot.timer=null;const task=slot.next;slot.next=null;if(closed||!task)return;slot.running=true;
   void Promise.resolve().then(()=>run(key,task.value)).catch(()=>{}).finally(()=>{slot.running=false;if(closed)return;if(slot.next)schedule(key,slot);else slots.delete(key)});
  },delay);
 }
 return {push(key:K,value:V){if(closed)return;let slot=slots.get(key);if(!slot){slot={timer:null,running:false,next:null};slots.set(key,slot)}slot.next={value};schedule(key,slot)},close(){closed=true;for(const slot of slots.values()){if(slot.timer!==null)clearTimeout(slot.timer);slot.next=null}slots.clear()}};
}
export function isOlderRevision(incoming:string,current:string|undefined){
 if(!current)return false;
 const next=Date.parse(incoming),prev=Date.parse(current);
 return Number.isFinite(next)&&Number.isFinite(prev)&&next<prev;
}
