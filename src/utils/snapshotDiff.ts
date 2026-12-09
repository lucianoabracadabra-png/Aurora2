// Compare JSON snapshots without mutating them. Arrays stay atomic (order and identity matter).
export type JsonValue=null|boolean|number|string|JsonValue[]|{[key:string]:JsonValue};
export type Difference={id:string;path:string[];local:JsonValue|undefined;remote:JsonValue|undefined};
export type Choice='local'|'remote';
const own=(x:object,k:string)=>Object.prototype.hasOwnProperty.call(x,k);
const record=(x:unknown):x is Record<string,JsonValue>=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function canonical(x:JsonValue|undefined):string{
 if(x===undefined)return 'undefined';
 if(Array.isArray(x))return '['+x.map(canonical).join(',')+']';
 if(record(x))return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';
 return JSON.stringify(x);
}
export function diffSnapshots(local:JsonValue,remote:JsonValue):Difference[]{
 const result:Difference[]=[];
 function walk(a:JsonValue|undefined,b:JsonValue|undefined,path:string[]){
  if(canonical(a)===canonical(b))return;
  // Bound recursion; choose whole complex values rather than partially rewriting collections.
  if(path.length<4&&record(a)&&record(b)){
   for(const k of [...new Set([...Object.keys(a),...Object.keys(b)])].sort())walk(own(a,k)?a[k]:undefined,own(b,k)?b[k]:undefined,[...path,k]);
  }else result.push({id:JSON.stringify(path),path,local:a,remote:b});
 }
 walk(local,remote,[]);return result;
}
export function resolveSnapshots(local:JsonValue,remote:JsonValue,choices:Record<string,Choice>):JsonValue{
 const diffs=diffSnapshots(local,remote);const byId=new Map(diffs.map(d=>[d.id,d]));
 for(const d of diffs)if(!own(choices,d.id)||!['local','remote'].includes(choices[d.id]))throw new Error('Escolha uma versão para cada divergência.');
 function walk(a:JsonValue|undefined,b:JsonValue|undefined,path:string[]):JsonValue|undefined{
  const id=JSON.stringify(path);
  if(byId.has(id))return choices[id]==='local'?a:b;
  if(record(a)&&record(b)&&path.length<4){
   const pairs:[string,JsonValue][]=[];
   for(const k of [...new Set([...Object.keys(a),...Object.keys(b)])].sort()){
    const value=walk(own(a,k)?a[k]:undefined,own(b,k)?b[k]:undefined,[...path,k]);
    if(value!==undefined)pairs.push([k,value]);
   }return Object.fromEntries(pairs);
  }return b;
 }
 const merged=walk(local,remote,[]);if(merged===undefined)throw new Error('Snapshot inválido.');
 return JSON.parse(JSON.stringify(merged));
}
export function toSnapshot(value:unknown):JsonValue{return JSON.parse(JSON.stringify(value))}
