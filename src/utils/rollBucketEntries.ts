import type {RollBucketEntry} from '../types';
export function mergeRollEntries(current:RollBucketEntry[],incoming:RollBucketEntry[]){
 const map=new Map<string,RollBucketEntry>();for(const e of [...incoming,...current])if(e?.id&&(map.get(e.id)?.persistence!=='confirmed'||e.persistence==='confirmed'))map.set(e.id,e);
 return [...map.values()].sort((a,b)=>(Date.parse(b.createdAt)||0)-(Date.parse(a.createdAt)||0)).slice(0,80);
}
