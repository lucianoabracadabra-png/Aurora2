/** Local-only, versioned form drafts. One writer key per page instance: tabs never overwrite one another. */
export const FORM_DRAFT_PREFIX='aurora_form_draft_v1:';
export type DraftStorage=Pick<Storage,'getItem'|'setItem'|'removeItem'|'key'|'length'>;
export type FormDraftRecord<T>={version:1;updatedAt:number;value:T};
export type DraftStatus={count:number;durable:boolean;unreadable:number};
export type ScopedDraftExport={slot:string;key:string;updatedAt:number|null;durable:boolean;raw:string};
type Entry<T>={key:string;raw:string;record:FormDraftRecord<T>;durable:boolean};
export function validDraftScope(scope:string|undefined):scope is string{
 if(!scope)return false;try{const v=JSON.parse(scope);return Array.isArray(v)&&v.length===2&&v.every(x=>typeof x==='string'&&x.trim().length>0&&x.length<=256)}catch{return false}
}
const local=()=>{try{return typeof window==='undefined'?undefined:window.localStorage}catch{return undefined}};
const identifier=()=>typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
export function createFormDraftJournal(storage:()=>DraftStorage|undefined=local,writer=identifier()){
 const volatile=new Map<string,string>();
 const selected=new Map<string,Map<string,string>>();
 const prefix=(scope:string,slot:string)=>FORM_DRAFT_PREFIX+encodeURIComponent(JSON.stringify([JSON.parse(scope),slot]))+':';
 const parse=<T>(raw:string,validate:(value:unknown)=>value is T):FormDraftRecord<T>|null=>{
  try{const x=JSON.parse(raw);return x?.version===1&&Number.isFinite(x.updatedAt)&&validate(x.value)?x:null}catch{return null}
 };
 function scan<T>(scope:string|undefined,slot:string,validate:(value:unknown)=>value is T){
  const entries:Entry<T>[]= [];let unreadable=0;
  if(!validDraftScope(scope))return {entries,unreadable};
  const p=prefix(scope,slot),values=new Map<string,{raw:string;durable:boolean}>();
  try{const st=storage();if(st)for(let i=0;i<st.length;i++){const key=st.key(i);if(key?.startsWith(p)){const raw=st.getItem(key);if(raw!==null)values.set(key,{raw,durable:true})}}}catch{unreadable++}
  for(const [key,raw] of volatile)if(key.startsWith(p))values.set(key,{raw,durable:false});
  for(const [key,{raw,durable}] of values){const record=parse(raw,validate);if(record)entries.push({key,raw,record,durable});else unreadable++}
  entries.sort((a,b)=>b.record.updatedAt-a.record.updatedAt||a.key.localeCompare(b.key));
  return {entries,unreadable};
 }
 return {
  hasVolatile:()=>volatile.size>0,
  listScope(scope:string|undefined):ScopedDraftExport[]{
   if(!validDraftScope(scope))return [];
   const values=new Map<string,{raw:string;durable:boolean}>();
   const match=(key:string)=>{if(!key.startsWith(FORM_DRAFT_PREFIX))return null;try{const encoded=key.slice(FORM_DRAFT_PREFIX.length).split(':')[0];const parsed=JSON.parse(decodeURIComponent(encoded));return Array.isArray(parsed)&&JSON.stringify(parsed[0])===JSON.stringify(JSON.parse(scope))&&typeof parsed[1]==='string'?parsed[1]:null}catch{return null}};
   try{const st=storage();if(st)for(let i=0;i<st.length;i++){const key=st.key(i);if(key&&match(key)){const raw=st.getItem(key);if(raw!==null)values.set(key,{raw,durable:true})}}}catch{}
   for(const [key,raw] of volatile)if(match(key))values.set(key,{raw,durable:false});
   return [...values].map(([key,{raw,durable}])=>{let updatedAt:number|null=null;try{const parsed=JSON.parse(raw);if(parsed?.version===1&&Number.isFinite(parsed.updatedAt))updatedAt=parsed.updatedAt}catch{}return {slot:match(key)!,key,updatedAt,durable,raw}}).sort((a,b)=>(b.updatedAt??0)-(a.updatedAt??0));
  },
  read<T>(scope:string|undefined,slot:string,validate:(value:unknown)=>value is T):T|null{
   if(!validDraftScope(scope))return null;
   const p=prefix(scope,slot),{entries}=scan(scope,slot,validate);
   const observed=selected.get(p);
   const entry=entries.find(e=>e.key===p+writer)??entries.find(e=>observed?.get(e.key)===e.raw)??entries[0];
   if(!entry)return null;
   if(!observed)selected.set(p,new Map([[entry.key,entry.raw]]));else observed.set(entry.key,entry.raw);
   return structuredClone(entry.record.value);
  },
  write<T>(scope:string|undefined,slot:string,value:T):boolean{
   if(!validDraftScope(scope))return false;
   const p=prefix(scope,slot),key=p+writer,raw=JSON.stringify({version:1,updatedAt:Date.now(),value});
   let observed=selected.get(p);if(!observed){observed=new Map();selected.set(p,observed)}
   observed.set(key,raw);
   try{const st=storage();if(!st||raw.length>512000)throw Error('draft storage unavailable or limit');st.setItem(key,raw);volatile.delete(key);return true}catch{volatile.set(key,raw);return false}
  },
  clear(scope:string|undefined,slot:string):boolean{
   if(!validDraftScope(scope))return false;
   const p=prefix(scope,slot),observed=selected.get(p);if(!observed)return true;
   let ok=true;
   for(const [key,raw] of observed){
    if(volatile.get(key)===raw)volatile.delete(key);
    try{const st=storage();if(st&&(key===p+writer||st.getItem(key)===raw))st.removeItem(key);}catch{ok=false}
   }
   if(ok)selected.delete(p);return ok;
  },
  status<T>(scope:string|undefined,slot:string,validate:(value:unknown)=>value is T):DraftStatus{
   const {entries,unreadable}=scan(scope,slot,validate);return {count:entries.length,durable:entries.every(e=>e.durable),unreadable};
  },
  versions<T>(scope:string|undefined,slot:string,validate:(value:unknown)=>value is T){return scan(scope,slot,validate).entries.map(e=>({updatedAt:e.record.updatedAt,durable:e.durable,value:structuredClone(e.record.value)}))},
 };
}
export const formDraftJournal=createFormDraftJournal();
export function downloadFormDraft(value:unknown,filename:string){
 const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
