import type {BattleTrackerState,CombatEntity,CombatStep,BodyHealth,DamageType} from '../types';
export interface LocalBattleState extends BattleTrackerState{previousTick:number}
export function advanceBattleTick(s:LocalBattleState,amount:number):LocalBattleState{
 return Number.isFinite(amount)&&amount>0?{...s,previousTick:s.currentTick,currentTick:s.currentTick+amount}:s;
}
export function nextBattleEntity(s:LocalBattleState):CombatEntity|undefined{
 return s.entities.filter(e=>e.currentTick>s.currentTick).sort((a,b)=>a.currentTick-b.currentTick||(b.initiative??0)-(a.initiative??0))[0];
}
export function advanceCombatAction(s:LocalBattleState,id:string,delay:number,options?:{isDefense?:boolean;resetDefenseChain?:boolean}):LocalBattleState{
 if(!Number.isFinite(delay)||delay<=0)return s;
 return {...s,entities:s.entities.map(e=>{
  if(e.id!==id)return e;
  const baseTick=Math.max(e.currentTick,s.currentTick),newTick=baseTick+delay;
  const step:CombatStep={fromTick:baseTick,toTick:newTick};
  return {...e,currentTick:newTick,history:[e.currentTick,...(e.history||[])].slice(0,2),steps:[step,...(e.steps||[])].slice(0,2),consecutiveDefenses:options?.isDefense?(e.consecutiveDefenses??0)+1:options?.resetDefenseChain?0:e.consecutiveDefenses??0};
 })};
}
export function undoCombatAction(s:LocalBattleState,id:string):LocalBattleState{
 return {...s,entities:s.entities.map(e=>{if(e.id!==id||(!e.steps?.length&&!e.history?.length))return e;return {...e,currentTick:e.steps?.[0]?.fromTick??e.history?.[0]??e.currentTick,steps:(e.steps||[]).slice(1),history:(e.history||[]).slice(1)}})};
}
export function patchCombatEntity(s:LocalBattleState,id:string,patch:Partial<CombatEntity>):LocalBattleState{return {...s,entities:s.entities.map(e=>e.id===id?{...e,...patch,id:e.id}:e)}}
export function toggleCombatCondition(s:LocalBattleState,id:string,label:string):LocalBattleState{return {...s,entities:s.entities.map(e=>{if(e.id!==id)return e;const list=e.conditions||[];return {...e,conditions:list.includes(label)?list.filter(x=>x!==label):[...list,label]}})}}
export function resetBattleTimeline(s:LocalBattleState):LocalBattleState{return {...s,currentTick:0,previousTick:0,minTimespan:15,entities:s.entities.map(e=>({...e,currentTick:0,history:[],steps:[],consecutiveDefenses:0}))}}
export function patchHealthTrack(health:BodyHealth,part:keyof BodyHealth,index:number,value:DamageType):BodyHealth{
 const track=health[part];if(!Array.isArray(track)||!Number.isInteger(index)||index<0||index>=track.length)return health;
 return {...health,[part]:track.map((x,i)=>i===index?value:x)};
}

/** Stable username identity. Display names are never an authorization token. */
export function ownsCombatEntity(entity:CombatEntity|null|undefined,username:string|undefined,gm=false):boolean{
 if(!entity||!username)return false;
 if(gm)return true;
 const user=username.toLowerCase().trim();
 return /^[a-z0-9_-]+$/.test(user)&&entity.type==='player'&&entity.id==='player-'+user;
}
