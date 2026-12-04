import type {ModifierCondition} from '../types';
export type AttributeDieRoll={val:number;isDiscarded:boolean};
export type SkillDieRoll={id:string;val:number;isExplosion:boolean;chainIndex:number;isDiscarded?:boolean;discardReason?:string};
export const dieFace=(sides:number,rng:()=>number=Math.random)=>Math.floor(rng()*sides)+1;
export function rollAttributeDice(sides:number,modifier:ModifierCondition,rng:()=>number=Math.random){
 const first=dieFace(sides,rng);
 if(modifier==='normal')return {kept:first,rolls:[{val:first,isDiscarded:false}]};
 const second=dieFace(sides,rng),discard=modifier==='vantagem'?(first<second?0:1):(first>second?0:1);
 return {kept:discard===0?second:first,rolls:[{val:first,isDiscarded:discard===0},{val:second,isDiscarded:discard===1}]};
}
export function rollSkillDice(baseCount:number,modifier:ModifierCondition,rng:()=>number=Math.random):SkillDieRoll[]{
 if(!Number.isInteger(baseCount)||baseCount<1||baseCount>100)return [];
 const count=baseCount+(modifier==='normal'?0:1);
 const base:SkillDieRoll[]=Array.from({length:count},(_,i)=>({id:'base-'+i,val:dieFace(10,rng),isExplosion:false,chainIndex:0}));
 if(modifier!=='normal'){
  let chosen=0;for(let i=1;i<count;i++)if(modifier==='vantagem'?base[i].val<base[chosen].val:base[i].val>base[chosen].val)chosen=i;
  base[chosen].isDiscarded=true;base[chosen].discardReason=modifier==='vantagem'?'Menor descartado (Vantagem)':'Maior descartado (Desvantagem)';
 }
 const final=[...base],queue=base.filter(d=>!d.isDiscarded&&d.val===10).map(d=>({id:d.id,chainIndex:1}));
 for(let i=0;i<50&&queue.length;i++){
  const item=queue.shift()!,val=dieFace(10,rng),id='exp-'+item.id+'-'+item.chainIndex;
  final.push({id,val,isExplosion:true,chainIndex:item.chainIndex,isDiscarded:false});
  if(val===10)queue.push({id:item.id,chainIndex:item.chainIndex+1});
 }
 return final;
}
export function countSkillSuccesses(rolls:SkillDieRoll[],modifier:number,difficulty:number){
 const active=rolls.filter(d=>!d.isDiscarded),grossHits=active.filter(d=>d.val+modifier>=difficulty).length,baseOnes=active.filter(d=>!d.isExplosion&&d.val===1).length;
 return {grossHits,baseOnes,netSuccesses:grossHits-baseOnes};
}
