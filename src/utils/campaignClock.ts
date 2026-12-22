// A clock is diegetic, campaign-scoped, and independent of real-world time.
// Same elapsed days/minutes in every calendar; each calendar has its own epoch anchor.
import type {CampaignWorkspaceState} from '../types';
export type GameDate={year:number;month:number;day:number};
export type CalendarDefinition={id:string;name:string;visible:boolean;anchor:{date:GameDate;elapsedDay:number}|null;provisional:boolean};
export type CampaignClock={schemaVersion:1;revision:number;elapsedDay:number;minute:number;calendars:CalendarDefinition[]};
export type ClockActor={role:'gamemaster'|'player'|'guest';username:string};
export const MONTHS=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
export const MAX_YEAR=20_000_000_000;
const whole=(n:unknown,lo:number,hi:number):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=lo&&n<=hi;
export const leapYear=(y:number)=>y%4===0&&(y%100!==0||y%400===0);
export const daysInMonth=(y:number,m:number)=>[31,leapYear(y)?29:28,31,30,31,30,31,31,30,31,30,31][m-1]??0;
export function validGameDate(d:unknown):d is GameDate{
 const x=d as GameDate;return !!x&&whole(x.year,0,MAX_YEAR)&&whole(x.month,1,12)&&whole(x.day,1,daysInMonth(x.year,x.month));
}
// Day zero is 1 January year 0; formula handles the leap year zero without Date's year-0 quirks.
const yearStart=(year:number)=>365*year+Math.floor((year+3)/4)-Math.floor((year+99)/100)+Math.floor((year+399)/400);
export function dayNumber(date:GameDate):number{
 if(!validGameDate(date))throw Error('Data inválida.');
 let n=yearStart(date.year)+date.day-1;for(let m=1;m<date.month;m++)n+=daysInMonth(date.year,m);return n;
}
export function dateFromDay(n:number):GameDate{
 if(!whole(n,0,yearStart(MAX_YEAR+1)-1))throw Error('Data fora dos limites do calendário.');
 let lo=0,hi=MAX_YEAR+1;while(lo+1<hi){const mid=Math.floor((lo+hi)/2);if(yearStart(mid)<=n)lo=mid;else hi=mid}
 let remainder=n-yearStart(lo),month=1;while(remainder>=daysInMonth(lo,month)){remainder-=daysInMonth(lo,month);month++}
 return {year:lo,month,day:remainder+1};
}
export function calendarDate(clock:CampaignClock,calendar:CalendarDefinition):GameDate|null{
 if(!calendar.anchor)return null;
 return dateFromDay(dayNumber(calendar.anchor.date)+clock.elapsedDay-calendar.anchor.elapsedDay);
}
export function createCampaignClock(campaignId:string):CampaignClock{
 const main=campaignId==='main';
 const labels=[['tormenta','Tormenta'],['civil','Civil / Corpus'],['universal','Datação universal do universo'],['luz','Anos da Luz'],['lagrima','Anos de Lágrima'],['terceiro-templo','Terceiro Templo']];
 return {schemaVersion:1,revision:0,elapsedDay:0,minute:480,calendars:labels.map(([id,name])=>({id,name,visible:!['universal','terceiro-templo'].includes(id),anchor:main&&id==='tormenta'?{date:{year:537,month:1,day:1},elapsedDay:0}:null,provisional:true}))};
}
export function validateCampaignClock(value:unknown):value is CampaignClock{
 const c=value as CampaignClock;
 if(!c||c.schemaVersion!==1||!whole(c.revision,0,Number.MAX_SAFE_INTEGER-1)||!whole(c.elapsedDay,-7_400_000_000_000,7_400_000_000_000)||!whole(c.minute,0,1439)||!Array.isArray(c.calendars)||!c.calendars.length||c.calendars.length>24)return false;
 const ids=new Set<string>();
 try{for(const cal of c.calendars){if(!cal||typeof cal.id!=='string'||!cal.id||ids.has(cal.id)||typeof cal.name!=='string'||!cal.name.trim()||cal.name.length>100||typeof cal.visible!=='boolean'||typeof cal.provisional!=='boolean'||(cal.anchor!==null&&(!cal.anchor||!validGameDate(cal.anchor.date)||!whole(cal.anchor.elapsedDay,-7_400_000_000_000,7_400_000_000_000))))return false;ids.add(cal.id);calendarDate(c,cal)}return true}catch{return false}
}
export function advanceClock(clock:CampaignClock,minutes:number):CampaignClock{
 if(!whole(minutes,-525600000,525600000))throw Error('Intervalo inválido.');
 const total=clock.minute+minutes;
 const next={...clock,elapsedDay:clock.elapsedDay+Math.floor(total/1440),minute:((total%1440)+1440)%1440};
 if(!validateCampaignClock(next))throw Error('Avanço ultrapassa a datação de um calendário.');return next;
}
export function setCalendarDate(clock:CampaignClock,id:string,date:GameDate,provisional:boolean):CampaignClock{
 if(!validGameDate(date)||!clock.calendars.some(c=>c.id===id))throw Error('Data ou calendário inválido.');
 return {...clock,calendars:clock.calendars.map(c=>c.id===id?{...c,anchor:{date,elapsedDay:clock.elapsedDay},provisional}:c)};
}
export const formatGameTime=(minute:number)=>String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');
export const formatGameDate=(d:GameDate)=>d.day+' de '+MONTHS[d.month-1]+' de '+d.year.toLocaleString('pt-BR',{useGrouping:false});
export function resolveCampaignClock(workspace:CampaignWorkspaceState,campaignId:string,actor:ClockActor){
 const campaign=workspace.campaigns.find(c=>c.id===campaignId);
 if(!campaign||actor.role==='guest'||actor.role==='player'&&!campaign.characterUsernames.includes(actor.username))throw Error('Calendário não pertence à sua campanha.');
 const existing=workspace.clocks&&Object.hasOwn(workspace.clocks,campaignId)?workspace.clocks[campaignId]:undefined;
 if(existing!==undefined&&!validateCampaignClock(existing))throw Error('Calendário incompatível. Registro preservado.');
 return {clock:existing===undefined?createCampaignClock(campaignId):existing as CampaignClock,persisted:existing!==undefined};
}
export function prepareClockSave(workspace:CampaignWorkspaceState,campaignId:string,actor:ClockActor,gmView:boolean,clock:CampaignClock,expectedRevision:number,updatedAt:string){
 if(actor.role!=='gamemaster'||!gmView)throw Error('Somente o mestre altera o tempo.');
 const current=resolveCampaignClock(workspace,campaignId,actor);
 if(current.clock.revision!==expectedRevision||clock.revision!==expectedRevision)throw Error('O tempo foi alterado por outra sessão. Recarregue antes de salvar.');
 if(!validateCampaignClock(clock))throw Error('Datação inválida.');
 const next={...clock,revision:expectedRevision+1};
 return {clock:next,workspace:{...workspace,updatedAt,clocks:{...workspace.clocks,[campaignId]:next}}};
}
