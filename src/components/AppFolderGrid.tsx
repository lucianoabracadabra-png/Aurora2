import React from 'react';
import {CalendarDays,Landmark,Sun,MoonStar,Orbit,Hourglass,LibraryBig,Sparkles,BrainCircuit,SlidersHorizontal} from 'lucide-react';
import {AppGrid} from './AppGrid';
import {calendarLauncherApps,type CalendarAppId} from '../utils/calendarApps';
const icons={tormenta:CalendarDays,civil:Landmark,luz:Sun,lagrima:MoonStar,universal:Orbit,'terceiro-templo':Hourglass,chronologies:LibraryBig,'almanaque-tormenta':Hourglass,'ehim-erim':MoonStar};
const colors={tormenta:'bg-cyan-500/15 border-cyan-400/35 text-cyan-200',civil:'bg-emerald-500/15 border-emerald-400/35 text-emerald-200',luz:'bg-amber-500/15 border-amber-400/35 text-amber-200',lagrima:'bg-violet-500/15 border-violet-400/35 text-violet-200',universal:'bg-blue-500/15 border-blue-400/35 text-blue-200','terceiro-templo':'bg-rose-500/15 border-rose-400/35 text-rose-200','almanaque-tormenta':'bg-amber-500/15 border-amber-400/35 text-amber-200','ehim-erim':'bg-violet-500/15 border-violet-400/35 text-violet-200',chronologies:'bg-indigo-500/15 border-indigo-400/35 text-indigo-200'};
export default function AppFolderGrid({folder,gm,username,onOpen,onOpenAurora,launch}:{folder:'aurora'|'calendars';gm:boolean;username?:string;onOpen?:(entry:CalendarAppId)=>void;onOpenAurora:(entry:'gemini'|'groq'|'nlp'|'config')=>void;launch:(action:()=>void)=>void}){
 if(folder==='aurora')return <AppGrid apps={[
  {id:'gemini',label:'Gemini',Icon:Sparkles,color:'bg-blue-500/15 border-blue-400/35 text-blue-300',run:()=>onOpenAurora('gemini')},
  {id:'groq',label:'Groq',Icon:Sparkles,color:'bg-amber-500/15 border-amber-400/35 text-amber-300',run:()=>onOpenAurora('groq')},
  {id:'nlp',label:'NLP',Icon:BrainCircuit,color:'bg-cyan-500/15 border-cyan-400/35 text-cyan-300',run:()=>onOpenAurora('nlp')},
  {id:'config',label:'Config',name:'Configurar Aurora',Icon:SlidersHorizontal,color:'bg-white/5 border-white/20 text-slate-200',run:()=>onOpenAurora('config')}
 ]} storageKey={'aurora.folder.v1.'+username} launch={launch}/>;
 const apps=calendarLauncherApps(gm).map(app=>({id:'calendar-'+app.id,label:app.label,name:app.title,Icon:icons[app.id],color:colors[app.id],run:()=>onOpen?.(app.id)}));
 return <AppGrid apps={apps} storageKey={'aurora.calendars.v1.'+username} launch={launch}/>;
}
