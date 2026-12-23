import type {CalendarDefinition,CampaignClock} from './campaignClock';

// Folder entries are distinct apps; the underlying campaign time is shared.
export const CALENDAR_APPS=[
 {id:'tormenta',label:'Acordo',title:'Calendário do Acordo',theme:'cyan',accent:'#67e8f9',layout:'accord'},
 {id:'civil',label:'Corpus',title:'Calendário do Corpus',theme:'emerald',accent:'#6ee7b7',layout:'civil'},
 {id:'luz',label:'Luz',title:'Anos da Luz',theme:'amber',accent:'#fcd34d',layout:'solar'},
 {id:'lagrima',label:'Lágrimas',title:'Anos das Lágrimas',theme:'violet',accent:'#c4b5fd',layout:'lunar'},
 {id:'universal',label:'Universo',title:'Cronologia universal',theme:'violet',accent:'#93c5fd',layout:'cosmic'},
 {id:'terceiro-templo',label:'Templos',title:'Terceiro Templo',theme:'rose',accent:'#fda4af',layout:'eras'},
 {id:'almanaque-tormenta',label:'Tormenta',title:'Almanaque da Tormenta',theme:'amber',accent:'#d6b17c',layout:'storm'},
 {id:'ehim-erim',label:'Ehim Erim',title:'Calendário das Constelações',theme:'violet',accent:'#c4b5fd',layout:'stellar'},
 {id:'chronologies',label:'Outros',title:'Outras cronologias',theme:'violet',accent:'#a5b4fc',layout:'archive'},
] as const;
export type CalendarAppId=typeof CALENDAR_APPS[number]['id'];
export type CalendarLayout=typeof CALENDAR_APPS[number]['layout'];
export const calendarAppProfile=(id:CalendarAppId)=>CALENDAR_APPS.find(app=>app.id===id)??CALENDAR_APPS[0];
const primaryIds=new Set<string>(['tormenta','civil','luz','lagrima','almanaque-tormenta','ehim-erim']);
const referenceIds=new Set<string>(['universal','terceiro-templo']);
export const calendarAppForId=(id:string):CalendarAppId=>CALENDAR_APPS.find(app=>app.id===id)?.id??'chronologies';
export const calendarLauncherApps=(gm:boolean)=>CALENDAR_APPS.filter(app=>gm||!referenceIds.has(app.id));
export function calendarsForApp(clock:Pick<CampaignClock,'calendars'>,id:CalendarAppId,gm:boolean):CalendarDefinition[]{
 return clock.calendars.filter(cal=>(gm||cal.visible)&&(id==='chronologies'?!primaryIds.has(cal.id)&&(!gm||!referenceIds.has(cal.id)):cal.id===id));
}
