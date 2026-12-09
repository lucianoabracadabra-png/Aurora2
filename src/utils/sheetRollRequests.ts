import type {CharacterData} from '../types';
import type {DiceRollRequest} from './diceRollRequest';
type Theme=NonNullable<DiceRollRequest['theme']>;
type SkillType='skill'|'personality'|'domain'|'spiritus';
function modifiers(data:CharacterData,name:string){const mod=data.gmModifiers?.[name];return {gmBonus:mod?.bonus,gmCondition:mod?.condition,gmReason:mod?.reason}}
export function sheetAttributeRequest(data:CharacterData,name:string,value:number,theme:Theme):DiceRollRequest{return {type:'attribute',name,value,theme,...modifiers(data,name)}}
export function sheetSkillRequest(data:CharacterData,type:SkillType,name:string,dots:number,theme:Theme):DiceRollRequest{return {type,name,dots:type==='domain'?Math.max(1,dots):dots,theme,...modifiers(data,name)}}
export function sheetSpiritusRequest(data:CharacterData,name:'Fluxo'|'Patrono'):DiceRollRequest{const dots=name==='Fluxo'?(data.spiritus?.fluxo??data.flowAndPatron?.fluxo??2):(data.spiritus?.patrono??data.flowAndPatron?.patrono??3);return sheetSkillRequest(data,'spiritus',name,dots,'amber')}
export function sheetDamageRequest(name:string,actionName:string,formula:string,damageType:string,ap?:number,precision?:number):DiceRollRequest{return {type:'damage',name,actionName,formula,damageType,ap,precision,theme:'amber'}}
