export type Environment='sheet'|'battleTracker'|'headquarters';
export type Position={anchor:string;offset:number};
export function navigationScope(actor:string|null|undefined,character:string,environment:Environment){return JSON.stringify([actor??null,environment,environment==='sheet'?character:null])}
export function pickPosition(anchors:{id:string;top:number}[],fallback:string):Position{
 const valid=anchors.filter(a=>Number.isFinite(a.top)).sort((a,b)=>a.top-b.top);
 const chosen=valid.filter(a=>a.top<=100).at(-1)??valid[0];
 return chosen?{anchor:chosen.id,offset:chosen.top}:{anchor:fallback,offset:0};
}

