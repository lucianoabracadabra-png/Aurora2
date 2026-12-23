// The campaign clock tracks elapsed days/minutes, independently of every calendar's epoch.
// Calendar IDs remain stable: "tormenta" is the persisted ID of the Calendário do Acordo.
import type {CampaignWorkspaceState} from '../types';
import {LIGHT_ARCS,LIGHT_PHASES,TEAR_MONTHS,TEAR_SUNSET_MINUTE,lightBoundary,tearBoundary,tearIntercalary,celestialPhase} from './celestialCalendar';
export type GameDate={year:number;month:number;day:number};
type Anchor={date:GameDate;elapsedDay:number};
export type CalendarDefinition={id:string;name:string;visible:boolean;anchor:Anchor|null;provisional:boolean;legacyAnchor?:Anchor};
/** Game chronology is measured in elapsed days; minute remains solely for legacy compatibility. */
export type ClockPublication={revision:number;recordedAt:string;actor:string;previousElapsedDay:number;elapsedDay:number;dates:Record<string,GameDate|null>};
export type CampaignClock={schemaVersion:3;revision:number;elapsedDay:number;minute:number;calendars:CalendarDefinition[];history?:ClockPublication[]};
type LegacyClock=Omit<CampaignClock,'schemaVersion'>&{schemaVersion:1|2};
export type ClockActor={role:'gamemaster'|'player'|'guest';username:string};
export type CalendarSystem='gregorian'|'accord'|'light'|'tears';
export const ACCORD_NAME='Calendário do Acordo';
export const MONTHS=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
export const ACCORD_MONTHS=['Aren','Doven','Tiren','Khalen','Varen','Suren','Zayen','Eshen','Naven','Othren'];
export const ACCORD_WEEKDAYS=['Aq','Tem','Khem','Rem','Zem','Sham'];
export const ACCORD_SETTLEMENT_DAYS=[
 {name:'Balanço',description:'Inventários e registros'},
 {name:'Quitação',description:'Obrigações financeiras'},
 {name:'Memória',description:'Nascimentos, mortos e heranças'},
 {name:'Pactos',description:'Contratos e juramentos'},
 {name:'Passagem',description:'Encerramento do ano'},
 {name:'Volta',description:'Correção calendárica'},
];
export const MAX_YEAR=20_000_000_000;
const whole=(n:unknown,lo:number,hi:number):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=lo&&n<=hi;
export const calendarSystem=(id?:string):CalendarSystem=>id==='tormenta'?'accord':id==='luz'?'light':id==='lagrima'?'tears':'gregorian';
const gregorianLeap=(y:number)=>y%4===0&&(y%100!==0||y%400===0);
export const leapYear=(y:number,system:CalendarSystem='gregorian')=>system==='accord'
 ? y>0&&y%4===0&&y%128!==0
 : system==='light'?lightBoundary(y+1,1)-lightBoundary(y,1)===366
 : system==='tears'?tearIntercalary(y):gregorianLeap(y);
export const calendarPeriods=(system:CalendarSystem='gregorian',year=1)=>system==='accord'?[1,2,3,4,5,6,7,8,9,10,0]:Array.from({length:system==='light'?8:system==='tears'&&tearIntercalary(year)?13:12},(_,i)=>i+1);
export const periodName=(m:number,system:CalendarSystem='gregorian')=>system==='accord'?(m===0?'Dias de Acerto':ACCORD_MONTHS[m-1]):system==='light'?LIGHT_ARCS[m-1]?.name:system==='tears'?TEAR_MONTHS[m-1]:MONTHS[m-1];
// month=0 is a complementary period for Accord only.
export function daysInMonth(y:number,m:number,system:CalendarSystem='gregorian'):number{
 if(!whole(y,0,MAX_YEAR)||!whole(m,0,13))return 0;
 if(system==='accord')return m===0?(leapYear(y,system)?6:5):whole(m,1,10)?36:0;
 if(system==='light')return whole(m,1,8)?lightBoundary(y,m+1)-lightBoundary(y,m):0;
 if(system==='tears')return whole(m,1,tearIntercalary(y)?13:12)?tearBoundary(y,m+1)-tearBoundary(y,m):0;
 return [31,gregorianLeap(y)?29:28,31,30,31,30,31,31,30,31,30,31][m-1]??0;
}
export function validGameDate(d:unknown,system:CalendarSystem='gregorian'):d is GameDate{
 const x=d as GameDate;
 return !!x&&whole(x.year,0,MAX_YEAR)&&calendarPeriods(system,x.year).includes(x.month)&&whole(x.day,1,daysInMonth(x.year,x.month,system));
}
// Year zero is retained for software compatibility, not a new canonical date.
const yearStart=(y:number,system:CalendarSystem)=>system==='accord'
 ? 365*y+(y===0?0:Math.floor((y-1)/4)-Math.floor((y-1)/128))
 : system==='light'?lightBoundary(y,1):system==='tears'?tearBoundary(y,1)
 : 365*y+Math.floor((y+3)/4)-Math.floor((y+99)/100)+Math.floor((y+399)/400);
export function dayNumber(date:GameDate,system:CalendarSystem='gregorian'):number{
 if(!validGameDate(date,system))throw Error('Data inválida.');
 let n=yearStart(date.year,system)+date.day-1;
 for(const m of calendarPeriods(system,date.year)){if(m===date.month)break;n+=daysInMonth(date.year,m,system)}
 return n;
}
export function dateFromDay(n:number,system:CalendarSystem='gregorian'):GameDate{
 if(!whole(n,0,yearStart(MAX_YEAR+1,system)-1))throw Error('Data fora dos limites do calendário.');
 let lo=0,hi=MAX_YEAR+1;
 while(lo+1<hi){const mid=Math.floor((lo+hi)/2);if(yearStart(mid,system)<=n)lo=mid;else hi=mid}
 let remainder=n-yearStart(lo,system);
 for(const month of calendarPeriods(system,lo)){const length=daysInMonth(lo,month,system);if(remainder<length)return {year:lo,month,day:remainder+1};remainder-=length}
 throw Error('Data fora dos limites do calendário.');
}
export function weekdayIndex(date:GameDate,system:CalendarSystem='gregorian'):number|null{
 if(!validGameDate(date,system))throw Error('Data inválida.');
 if(system==='accord')return date.month===0?null:(date.day-1)%6;
 if(system==='light'||system==='tears')return null;
 return dayNumber(date)%7; // retain the previous generic calendar's weekday convention
}
export function shiftCalendarPeriod(date:Pick<GameDate,'month'|'year'>,delta:-1|1,system:CalendarSystem='gregorian'):Pick<GameDate,'month'|'year'>|null{
 const periods=calendarPeriods(system,date.year);let index=periods.indexOf(date.month)+delta,year=date.year;
 if(!periods.includes(date.month))return null;
 if(index<0){year--;if(year<0)return null;index=calendarPeriods(system,year).length-1}
 else if(index>=periods.length){year++;index=0}
 return whole(year,0,MAX_YEAR)?{year,month:calendarPeriods(system,year)[index]}:null;
}
type ClockInstant=Pick<CampaignClock,'elapsedDay'|'minute'>;
const calendarElapsed=(clock:ClockInstant,system:CalendarSystem)=>clock.elapsedDay+(system==='tears'&&clock.minute>=TEAR_SUNSET_MINUTE?1:0);
function dateAtElapsed(clock:ClockInstant,calendar:CalendarDefinition,system:CalendarSystem,legacyMidnight=false):GameDate|null{
 if(!calendar.anchor)return null;
 return dateFromDay(dayNumber(calendar.anchor.date,system)+(legacyMidnight?clock.elapsedDay:calendarElapsed(clock,system))-calendar.anchor.elapsedDay,system);
}
export function calendarDate(clock:CampaignClock,calendar:CalendarDefinition):GameDate|null{
 return dateAtElapsed(clock,calendar,calendarSystem(calendar.id));
}
/** Translate through the common elapsed-day index, never assume an unpublished epoch. */
export function translateCalendarDate(clock:CampaignClock,fromId:string,date:GameDate,toId:string):GameDate|null{
 const from=clock.calendars.find(c=>c.id===fromId),to=clock.calendars.find(c=>c.id===toId);
 if(!from?.anchor||!to?.anchor)return null;
 const system=calendarSystem(from.id),offset=calendarElapsed(clock,system)-clock.elapsedDay;
 const elapsedDay=from.anchor.elapsedDay+dayNumber(date,system)-dayNumber(from.anchor.date,system)-offset;
 return calendarDate({...clock,elapsedDay},to);
}
export function accordDate(clock:CampaignClock):GameDate|null{
 const accord=clock.calendars.find(c=>c.id==='tormenta');return accord?calendarDate(clock,accord):null;
}
export function createCampaignClock(campaignId:string):CampaignClock{
 const main=campaignId==='main';
 const labels=[['tormenta',ACCORD_NAME],['civil','Civil / Corpus'],['universal','Datação universal do universo'],['luz','Anos da Luz'],['lagrima','Anos das Lágrimas'],['terceiro-templo','Terceiro Templo']];
 return {schemaVersion:3,revision:0,elapsedDay:0,minute:480,calendars:labels.map(([id,name])=>({id,name,visible:!['universal','terceiro-templo'].includes(id),anchor:main&&id==='tormenta'?{date:{year:537,month:1,day:1},elapsedDay:0}:null,provisional:true}))};
}
const validAnchor=(a:unknown,system:CalendarSystem):a is Anchor=>{const x=a as Anchor;return !!x&&validGameDate(x.date,system)&&whole(x.elapsedDay,-7_400_000_000_000,7_400_000_000_000)};
function validateClock(value:unknown,version:1|2|3):value is CampaignClock|LegacyClock{
 const c=value as CampaignClock|LegacyClock;
 if(!c||c.schemaVersion!==version||!whole(c.revision,0,Number.MAX_SAFE_INTEGER-1)||!whole(c.elapsedDay,-7_400_000_000_000,7_400_000_000_000)||!whole(c.minute,0,1439)||!Array.isArray(c.calendars)||!c.calendars.length||c.calendars.length>24)return false;
 const ids=new Set<string>();
 try{
  for(const cal of c.calendars){
   if(!cal||typeof cal.id!=='string'||!cal.id||ids.has(cal.id)||typeof cal.name!=='string'||!cal.name.trim()||cal.name.length>100||typeof cal.visible!=='boolean'||typeof cal.provisional!=='boolean')return false;
   const system=version===1?'gregorian':version===2?(cal.id==='tormenta'?'accord':'gregorian'):calendarSystem(cal.id);
   if(cal.anchor!==null&&!validAnchor(cal.anchor,system))return false;
   if(cal.legacyAnchor!==undefined&&!validAnchor(cal.legacyAnchor,'gregorian'))return false;
   ids.add(cal.id);dateAtElapsed(c,cal,system,version<3);
  }
  if(c.history!==undefined&&(!Array.isArray(c.history)||!c.history.every((event,i)=>event&&whole(event.revision,1,c.revision)&&(!i||event.revision>c.history![i-1].revision)&&typeof event.actor==='string'&&typeof event.recordedAt==='string'&&Number.isFinite(Date.parse(event.recordedAt))&&whole(event.previousElapsedDay,-7_400_000_000_000,7_400_000_000_000)&&whole(event.elapsedDay,-7_400_000_000_000,7_400_000_000_000)&&event.dates&&typeof event.dates==='object'&&!Array.isArray(event.dates)&&Object.entries(event.dates).every(([id,d])=>d===null||validGameDate(d,calendarSystem(id))))))return false;
  return true;
 }catch{return false}
}
export function validateCampaignClock(value:unknown):value is CampaignClock{return validateClock(value,3)}
// V1 Accord and V1/V2 celestial placeholders migrate without writing to storage.
// Preserve the original anchor, elapsed instant, revision and all other calendars.
// Celestial migration keeps the *current* old year ordinal; unlike an epoch
// calibration this is only a reversible administrative estimate.
export function migrateCampaignClock(value:unknown):CampaignClock{
 if(validateCampaignClock(value))return value;
 if(!validateClock(value,2)&&!validateClock(value,1))throw Error('Calendário incompatível. Registro preservado.');
 const legacy=value as LegacyClock;
 const next:CampaignClock={...legacy,schemaVersion:3,calendars:legacy.calendars.map(cal=>{
  if(cal.id==='tormenta'&&legacy.schemaVersion===1){
   if(!cal.anchor)return {...cal,name:ACCORD_NAME};
   const old=cal.anchor,ordinal=dayNumber(old.date)-yearStart(old.date.year,'gregorian');
   const date=dateFromDay(yearStart(old.date.year,'accord')+ordinal,'accord');
   return {...cal,name:ACCORD_NAME,anchor:{date,elapsedDay:old.elapsedDay},legacyAnchor:old,provisional:true};
  }
  const system=calendarSystem(cal.id);
  if((system==='light'||system==='tears')&&cal.anchor){
   const old=cal.anchor,oldCurrent=dateAtElapsed(legacy,cal,'gregorian',true)!;
   const ordinal=dayNumber(oldCurrent)-yearStart(oldCurrent.year,'gregorian');
   const date=dateFromDay(yearStart(oldCurrent.year,system)+ordinal,system);
   return {...cal,anchor:{date,elapsedDay:calendarElapsed(legacy,system)},legacyAnchor:old,provisional:true};
  }
  return cal;
 })};
 if(!validateCampaignClock(next))throw Error('Migração ultrapassa os limites do calendário. Registro preservado.');
 return next;
}
export function advanceClock(clock:CampaignClock,minutes:number):CampaignClock{
 if(!whole(minutes,-525600000,525600000))throw Error('Intervalo inválido.');
 const total=clock.minute+minutes;
 const next={...clock,elapsedDay:clock.elapsedDay+Math.floor(total/1440),minute:((total%1440)+1440)%1440};
 if(!validateCampaignClock(next))throw Error('Avanço ultrapassa a datação de um calendário.');return next;
}
export function setCalendarDate(clock:CampaignClock,id:string,date:GameDate,provisional:boolean):CampaignClock{
 const system=calendarSystem(id);
 if(!validGameDate(date,system)||!clock.calendars.some(c=>c.id===id))throw Error('Data ou calendário inválido.');
 if(system==='accord'&&date.year===0&&!provisional)throw Error('O ano zero do Acordo ainda não está definido.');
 return {...clock,calendars:clock.calendars.map(c=>c.id===id?{...c,anchor:{date,elapsedDay:calendarElapsed(clock,system)},provisional}:c)};
}
export const formatGameTime=(minute:number)=>String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');
export function formatGameDate(d:GameDate,system:CalendarSystem='gregorian'):string{
 const year=d.year.toLocaleString('pt-BR',{useGrouping:false});
 if(system==='accord'){
  if(d.month===0)return ACCORD_SETTLEMENT_DAYS[d.day-1].name+' · '+year+' do Acordo';
  return d.day+' '+periodName(d.month,system)+', '+year+' do Acordo';
 }
 if(system==='light')return d.day+' '+periodName(d.month,system)+' · '+LIGHT_PHASES[celestialPhase(d.year,d.month,d.day,'light')].name+' · '+d.year.toLocaleString('pt-BR')+' da Luz';
 if(system==='tears')return d.day+' de '+periodName(d.month,system)+' · '+year+' das Lágrimas';
 return d.day+' de '+periodName(d.month,system)+' de '+year;
}
export function resolveCampaignClock(workspace:CampaignWorkspaceState,campaignId:string,actor:ClockActor){
 const campaign=workspace.campaigns.find(c=>c.id===campaignId);
 if(!campaign||actor.role==='guest'||actor.role==='player'&&!campaign.characterUsernames.includes(actor.username))throw Error('Calendário não pertence à sua campanha.');
 const existing=workspace.clocks&&Object.hasOwn(workspace.clocks,campaignId)?workspace.clocks[campaignId]:undefined;
 const clock=existing===undefined?createCampaignClock(campaignId):migrateCampaignClock(existing);
 return {clock,persisted:existing!==undefined,needsMigration:existing!==undefined&&!validateCampaignClock(existing)};
}
export function prepareClockSave(workspace:CampaignWorkspaceState,campaignId:string,actor:ClockActor,gmView:boolean,clock:CampaignClock,expectedRevision:number,updatedAt:string){
 if(actor.role!=='gamemaster'||!gmView)throw Error('Somente o mestre altera o tempo.');
 const current=resolveCampaignClock(workspace,campaignId,actor);
 if(current.clock.revision!==expectedRevision||clock.revision!==expectedRevision)throw Error('O tempo foi alterado por outra sessão. Recarregue antes de salvar.');
 if(!validateCampaignClock(clock))throw Error('Datação inválida.');
 if(!Number.isFinite(Date.parse(updatedAt)))throw Error('Data real de publicação inválida.');
 const next:CampaignClock={...clock,revision:expectedRevision+1,history:[...(current.clock.history??[]),{revision:expectedRevision+1,recordedAt:updatedAt,actor:actor.username,previousElapsedDay:current.clock.elapsedDay,elapsedDay:clock.elapsedDay,dates:Object.fromEntries(clock.calendars.map(c=>[c.id,calendarDate(clock,c)]))}]};
 return {clock:next,workspace:{...workspace,updatedAt,clocks:{...workspace.clocks,[campaignId]:next}}};
}
