import React,{useState} from 'react';
import {Bookmark,Plus,Trash2} from 'lucide-react';
import {calendarSystem,formatGameDate,remindersForDate,resolveReminderDate,type CalendarReminder,type CalendarReminderColor,type CampaignClock,type GameDate} from '../../utils/campaignClock';

export const REMINDER_COLORS:Record<CalendarReminderColor,{dot:string;bg:string;border:string;label:string}>={
 amber:{dot:'bg-amber-400',bg:'bg-amber-500/10',border:'border-amber-400/30',label:'Âmbar'},
 cyan:{dot:'bg-cyan-400',bg:'bg-cyan-500/10',border:'border-cyan-400/30',label:'Ciano'},
 emerald:{dot:'bg-emerald-400',bg:'bg-emerald-500/10',border:'border-emerald-400/30',label:'Verde'},
 violet:{dot:'bg-violet-400',bg:'bg-violet-500/10',border:'border-violet-400/30',label:'Violeta'},
 rose:{dot:'bg-rose-400',bg:'bg-rose-500/10',border:'border-rose-400/30',label:'Rosa'},
};
const COLOR_KEYS:CalendarReminderColor[]=['amber','cyan','emerald','violet','rose'];

type Props={
 clock?:CampaignClock;
 calendarId:string;
 date:GameDate;
 accent:string;
 gm?:boolean;
 onAddReminder?:(reminder:Omit<CalendarReminder,'id'|'createdBy'>)=>void;
 onRemoveReminder?:(id:string)=>void;
 onJumpToDate?:(date:GameDate)=>void;
};

export function CalendarRemindersPanel({clock,calendarId,date,accent,gm,onAddReminder,onRemoveReminder,onJumpToDate}:Props){
 const [openForm,setOpenForm]=useState(false);
 const [title,setTitle]=useState('');
 const [note,setNote]=useState('');
 const [color,setColor]=useState<CalendarReminderColor>('amber');
 const [showAll,setShowAll]=useState(false);

 const system=calendarSystem(calendarId);
 const dayReminders=remindersForDate(clock,calendarId,date);
 const mappedAll=(clock?.reminders??[])
  .map(r=>({r,mapped:resolveReminderDate(clock,r,calendarId)}))
  .filter((item):item is {r:CalendarReminder;mapped:GameDate}=>Boolean(item.mapped));

 if(!clock&&!onAddReminder)return null;
 const canEdit=Boolean(gm&&onAddReminder);

 const submit=(e:React.FormEvent)=>{
  e.preventDefault();
  if(!onAddReminder||!title.trim())return;
  onAddReminder({calendarId,date:{...date},title:title.trim(),note:note.trim()||undefined,color});
  setTitle('');setNote('');setOpenForm(false);
 };

 return <section className="rounded-2xl border border-white/10 bg-black/20 p-3 sm:p-4 space-y-2.5">
  <div className="flex items-center justify-between gap-2">
   <div className="flex items-center gap-2 min-w-0">
    <Bookmark size={14} style={{color:accent}}/>
    <span className="text-xs font-semibold text-slate-200">Lembretes desta data</span>
    {dayReminders.length>0&&<span className="text-[11px] font-mono tabular-nums text-slate-400">{dayReminders.length}</span>}
   </div>
   <div className="flex items-center gap-1.5">
    {mappedAll.length>0&&<button type="button" onClick={()=>setShowAll(v=>!v)} className="min-h-8 rounded-lg border border-white/10 bg-white/[.04] px-2 text-[11px] text-slate-300 hover:bg-white/10 cursor-pointer">
     {showAll?'Ocultar lista':`Todos (${mappedAll.length})`}
    </button>}
    {canEdit&&<button type="button" onClick={()=>setOpenForm(v=>!v)} className="min-h-8 rounded-lg border border-white/15 bg-white/[.06] px-2.5 text-[11px] text-slate-100 hover:bg-white/15 flex items-center gap-1 cursor-pointer">
     <Plus size={12}/>{openForm?'Cancelar':'Marcar data'}
    </button>}
   </div>
  </div>

  {dayReminders.length>0?(
   <ul className="space-y-1.5">
    {dayReminders.map(r=>{
     const tone=REMINDER_COLORS[r.color??'amber'];
     return <li key={r.id} className={'flex items-start gap-2.5 rounded-xl border px-3 py-2 text-xs '+tone.bg+' '+tone.border}>
      <span className={'mt-1 size-2 rounded-full shrink-0 '+tone.dot}/>
      <div className="min-w-0 flex-1">
       <div className="font-medium text-slate-100 break-words">{r.title}</div>
       {r.note&&<p className="text-slate-300/85 mt-0.5 break-words">{r.note}</p>}
       {r.originName&&<p className="text-[10px] text-slate-400 mt-0.5">Marcado em {r.originName}</p>}
      </div>
      {gm&&onRemoveReminder&&<button type="button" aria-label={`Remover lembrete ${r.title}`} onClick={()=>onRemoveReminder(r.id)} className="p-1 text-slate-400 hover:text-rose-300 cursor-pointer"><Trash2 size={13}/></button>}
     </li>;
    })}
   </ul>
  ):!openForm&&<p className="text-xs text-slate-400">Nenhum lembrete marcado para este dia.</p>}

  {openForm&&canEdit&&<form onSubmit={submit} className="space-y-2 rounded-xl border border-white/10 bg-black/30 p-2.5">
   <input className="w-full min-h-9 rounded-lg border border-white/10 bg-black/40 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-white/30" placeholder="Título do lembrete (ex: Chegada da caravana)" maxLength={120} value={title} onChange={e=>setTitle(e.target.value)}/>
   <textarea rows={2} className="w-full rounded-lg border border-white/10 bg-black/40 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-white/30" placeholder="Observações opcionais" maxLength={500} value={note} onChange={e=>setNote(e.target.value)}/>
   <div className="flex items-center justify-between gap-2">
    <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Cor do lembrete">
     {COLOR_KEYS.map(c=><button key={c} type="button" aria-label={REMINDER_COLORS[c].label} aria-pressed={color===c} onClick={()=>setColor(c)} className={'size-6 rounded-full grid place-items-center border cursor-pointer '+(color===c?'border-white scale-110':'border-white/15 opacity-60 hover:opacity-100')}><span className={'size-3.5 rounded-full '+REMINDER_COLORS[c].dot}/></button>)}
    </div>
    <button type="submit" disabled={!title.trim()} className="min-h-8 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-medium text-white hover:bg-white/20 disabled:opacity-40 cursor-pointer">Salvar marcação</button>
   </div>
  </form>}

  {showAll&&mappedAll.length>0&&<div className="border-t border-white/10 pt-2 space-y-1">
   <div className="text-[11px] text-slate-400">Todas as datas marcadas</div>
   <div className="max-h-40 overflow-y-auto space-y-1 pr-1">
    {mappedAll.map(({r,mapped})=>{
     const tone=REMINDER_COLORS[r.color??'amber'];
     return <div key={r.id} className="flex items-center gap-2 rounded-lg border border-white/5 bg-white/[.025] px-2.5 py-1.5 text-xs">
      <span className={'size-2 rounded-full shrink-0 '+tone.dot}/>
      <button type="button" onClick={()=>onJumpToDate?.(mapped)} className="min-w-0 flex-1 text-left hover:underline cursor-pointer">
       <span className="font-medium text-slate-100 break-words">{r.title}</span>
       <span className="block text-[10px] text-slate-400">{formatGameDate(mapped,system)}</span>
      </button>
      {gm&&onRemoveReminder&&<button type="button" aria-label={`Remover ${r.title}`} onClick={()=>onRemoveReminder(r.id)} className="p-1 text-slate-400 hover:text-rose-300 cursor-pointer"><Trash2 size={12}/></button>}
     </div>;
    })}
   </div>
  </div>}
 </section>;
}
