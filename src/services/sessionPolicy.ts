// Legacy client UI policy only. Server authorization must be provided by verified Auth/RLS.
import type {AuthSession} from './storageApi';
export function parseLegacySession(raw:unknown):AuthSession|null{
 if(!raw||typeof raw!=='object')return null;
 const x=raw as Record<string,unknown>;
 if((x.role!=='player'&&x.role!=='gamemaster')||typeof x.username!=='string'||!x.username.trim()||typeof x.name!=='string')return null;
 const username=x.username.toLowerCase().trim();
 if(!/^[a-z0-9_-]+$/.test(username))return null;
 return {username,role:x.role,name:x.name,...(typeof x.color==='string'?{color:x.color}:{})};
}
export function canUseGmView(session:AuthSession|null,requested:boolean){return requested&&session?.role==='gamemaster'}
export function canEditSheet(session:AuthSession|null,gmView:boolean,username:string|undefined){return Boolean(session&&username&&(canUseGmView(session,gmView)||session.role==='player'&&session.username===username))}
export function readLocal(key:string):string|null{try{return localStorage.getItem(key)}catch{return null}}
export function writeLocal(key:string,value:string|null):boolean{try{if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value);return true}catch{return false}}
export function loadLegacySession(){try{return parseLegacySession(JSON.parse(readLocal('arcana_auth_session')??'null'))}catch{return null}}
