import {useState} from 'react';
import {ChevronDown,ArrowLeftRight} from 'lucide-react';
import {calendarSystem,formatGameDate,translateCalendarDate,type CampaignClock,type GameDate} from '../../utils/campaignClock';

export function CalendarCorrespondences({clock,fromId,date,gm=false}:{clock?:CampaignClock;fromId:string;date:GameDate|null;gm?:boolean}){
 const [open,setOpen]=useState(false);
 if(!clock||!date||!clock.calendars.find(c=>c.id===fromId)?.anchor)return null;
 const items=clock.calendars.filter(c=>c.id!==fromId&&c.anchor&&(gm||c.visible)).map(cal=>({cal,date:translateCalendarDate(clock,fromId,date,cal.id)})).filter(row=>row.date!==null);
 if(!items.length)return null;
 return <section className="rounded-2xl border border-white/10 overflow-hidden bg-black/20">
  <button type="button" aria-expanded={open} onClick={()=>setOpen(v=>!v)} className="w-full min-h-12 p-3 flex items-center gap-2 text-sm text-slate-200 font-medium"><ArrowLeftRight size={16} className="shrink-0 text-slate-400"/> Correspondências <ChevronDown size={16} className={'ml-auto transition-transform '+(open?'rotate-180':'')}/></button>
  {open&&<div className="border-t border-white/10 p-3 space-y-2" aria-label="Datas correspondentes">{items.map(({cal,date:d})=><div className="flex justify-between items-start gap-2 text-xs" key={cal.id}><span className="text-slate-400">{cal.name}</span><span className="text-right font-medium text-slate-100">{cal.provisional||clock.calendars.find(c=>c.id===fromId)?.provisional?'≈ ':''}{formatGameDate(d!,calendarSystem(cal.id))}</span></div>)}</div>}
 </section>;
}
