import React,{useState} from 'react';
import {Bookmark,Plus,Send,Trash2,User,Users} from 'lucide-react';
import {calendarSystem,formatGameDate,remindersForDate,resolveReminderDate,type CalendarReminder,type CalendarReminderColor,type CampaignClock,type GameDate,type ScopedCalendarReminder} from '../../utils/campaignClock';

export const REMINDER_COLORS:Record<CalendarReminderColor,{dot:string;bg:string;border:string;label:string}>={
 amber:{dot:'bg-amber-400',bg:'bg-amber-500/10',border:'border-amber-400/30',label:'Âmbar'},
 cyan:{dot:'bg-cyan-400',bg:'bg-cyan-500/10',border:'border-cyan-400/30',label:'Ciano'},
 emerald:{dot:'bg-emerald-400',bg:'bg-emerald-500/10',border:'border-emerald-400/30',label:'Verde'},
 violet:{dot:'bg-violet-400',bg:'bg-violet-500/10',border:'border-violet-400/30',label:'Violeta'},
 rose:{dot:'bg-rose-400',bg:'bg-rose-500/10',border:'border-rose-400/30',label:'Rosa'},
};
const COLOR_KEYS:CalendarReminderColor[]=['amber','cyan','emerald','violet','rose'];

export type CalendarTargetCharacter={username:string;name:string};

type Props={
 clock?:CampaignClock;
 calendarId:string;
 date:GameDate;
 accent:string;
 gm?:boolean;
 onAddReminder?:(reminder:Omit<CalendarReminder,'id'|'createdBy'>)=>void;
 onRemoveReminder?:(id:string)=>void;
 personalReminders?:CalendarReminder[];
 onAddPersonalReminder?:(reminder:Omit<CalendarReminder,'id'|'createdBy'>)=>void;
 onRemovePersonalReminder?:(id:string)=>void;
 campaignCharacters?:CalendarTargetCharacter[];
 onDispatchToCharacters?:(reminder:Omit<CalendarReminder,'id'|'createdBy'>,usernames:string[])=>Promise<void>;
 onJumpToDate?:(date:GameDate)=>void;
};

export function CalendarRemindersPanel({clock,calendarId,date,accent,gm,onAddReminder,onRemoveReminder,personalReminders,onAddPersonalReminder,onRemovePersonalReminder,campaignCharacters=[],onDispatchToCharacters,onJumpToDate}:Props){
 const [openForm,setOpenForm]=useState(false);
 const [title,setTitle]=useState('');
 const [note,setNote]=useState('');
 const [color,setColor]=useState<CalendarReminderColor>('amber');
 const [targetMode,setTargetMode]=useState<'personal'|'campaign'|'dispatch'>(gm?'campaign':'personal');
 const [selectedUsers,setSelectedUsers]=useState<string[]>([]);
 const [dispatchBusy,setDispatchBusy]=useState(false);
 const [dispatchFeedback,setDispatchFeedback]=useState<{ok:boolean;msg:string}|null>(null);
 const [showAll,setShowAll]=useState(false);

 const system=calendarSystem(calendarId);
 const dayReminders=remindersForDate(clock,calendarId,date,personalReminders);

 const mappedAll:Array<{r:ScopedCalendarReminder;mapped:GameDate}>=[
  ...(clock?.reminders??[]).map((r):{r:ScopedCalendarReminder;mapped:GameDate|null}=>({r:{...r,scope:'campaign'},mapped:resolveReminderDate(clock,r,calendarId)})),
  ...(personalReminders??[]).map((r):{r:ScopedCalendarReminder;mapped:GameDate|null}=>({r:{...r,scope:'personal'},mapped:resolveReminderDate(clock,r,calendarId)})),
 ].filter((item):item is {r:ScopedCalendarReminder;mapped:GameDate}=>Boolean(item.mapped));

 if(!clock&&!onAddReminder&&!onAddPersonalReminder&&!(personalReminders?.length))return null;

 const canPlayerAdd=Boolean(!gm&&onAddPersonalReminder);
 const canGmAdd=Boolean(gm&&(onAddReminder||onAddPersonalReminder||onDispatchToCharacters));
 const canEdit=canPlayerAdd||canGmAdd;

 const toggleUser=(username:string)=>setSelectedUsers(prev=>prev.includes(username)?prev.filter(u=>u!==username):[...prev,username]);

 const openComposer=()=>{
  setDispatchFeedback(null);
  setTargetMode(gm?(onAddReminder?'campaign':'dispatch'):'personal');
  if(gm&&campaignCharacters.length&&selectedUsers.length===0){
   setSelectedUsers(campaignCharacters.map(c=>c.username));
  }
  setOpenForm(v=>!v);
 };

 const submit=async(e:React.FormEvent)=>{
  e.preventDefault();
  if(!title.trim()||dispatchBusy)return;
  const payload:Omit<CalendarReminder,'id'|'createdBy'>={calendarId,date:{...date},title:title.trim(),note:note.trim()||undefined,color};
  setDispatchFeedback(null);

  if(gm&&targetMode==='dispatch'&&onDispatchToCharacters){
   const targets=selectedUsers.length?selectedUsers:campaignCharacters.map(c=>c.username);
   if(!targets.length){setDispatchFeedback({ok:false,msg:'Selecione ao menos uma ficha.'});return}
   setDispatchBusy(true);
   try{
    await onDispatchToCharacters(payload,targets);
    setTitle('');setNote('');setOpenForm(false);
    setDispatchFeedback({ok:true,msg:`Lembrete enviado para ${targets.length} ficha(s).`});
   }catch(err){
    setDispatchFeedback({ok:false,msg:err instanceof Error?err.message:'Não foi possível enviar para as fichas.'});
   }finally{
    setDispatchBusy(false);
   }
   return;
  }

  if(gm&&targetMode==='campaign'&&onAddReminder){
   onAddReminder(payload);
  }else if(onAddPersonalReminder){
   onAddPersonalReminder(payload);
  }else if(gm&&onAddReminder){
   onAddReminder(payload);
  }
  setTitle('');setNote('');setOpenForm(false);
 };

 const canRemoveItem=(r:ScopedCalendarReminder)=>{
  if(r.scope==='personal')return Boolean(onRemovePersonalReminder);
  return Boolean(gm&&onRemoveReminder);
 };

 const removeItem=(r:ScopedCalendarReminder)=>{
  if(r.scope==='personal')onRemovePersonalReminder?.(r.id);
  else if(gm)onRemoveReminder?.(r.id);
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
    {canEdit&&<button type="button" onClick={openComposer} className="min-h-8 rounded-lg border border-white/15 bg-white/[.06] px-2.5 text-[11px] text-slate-100 hover:bg-white/15 flex items-center gap-1 cursor-pointer">
     <Plus size={12}/>{openForm?'Cancelar':'Marcar data'}
    </button>}
   </div>
  </div>

  {dispatchFeedback&&<p role={dispatchFeedback.ok?'status':'alert'} className={'text-xs rounded-lg border px-2.5 py-1.5 '+(dispatchFeedback.ok?'border-emerald-400/30 bg-emerald-500/10 text-emerald-200':'border-rose-400/30 bg-rose-500/10 text-rose-200')}>{dispatchFeedback.msg}</p>}

  {dayReminders.length>0?(
   <ul className="space-y-1.5">
    {dayReminders.map(r=>{
     const tone=REMINDER_COLORS[r.color??'amber'];
     return <li key={(r.scope??'campaign')+':'+r.id} className={'flex items-start gap-2.5 rounded-xl border px-3 py-2 text-xs '+tone.bg+' '+tone.border}>
      <span className={'mt-1 size-2 rounded-full shrink-0 '+tone.dot}/>
      <div className="min-w-0 flex-1">
       <div className="flex items-center gap-1.5 flex-wrap">
        <span className="font-medium text-slate-100 break-words">{r.title}</span>
        {r.scope==='personal'?<span className="inline-flex items-center gap-0.5 rounded border border-white/15 bg-black/30 px-1.5 py-0.5 text-[9px] text-slate-300"><User size={9}/>Ficha</span>:r.scope==='campaign'&&personalReminders?.length?<span className="inline-flex items-center gap-0.5 rounded border border-white/15 bg-black/30 px-1.5 py-0.5 text-[9px] text-slate-300"><Users size={9}/>Campanha</span>:null}
       </div>
       {r.note&&<p className="text-slate-300/85 mt-0.5 break-words">{r.note}</p>}
       {r.originName&&<p className="text-[10px] text-slate-400 mt-0.5">Marcado em {r.originName}</p>}
      </div>
      {canRemoveItem(r)&&<button type="button" aria-label={`Remover lembrete ${r.title}`} onClick={()=>removeItem(r)} className="p-1 text-slate-400 hover:text-rose-300 cursor-pointer"><Trash2 size={13}/></button>}
     </li>;
    })}
   </ul>
  ):!openForm&&<p className="text-xs text-slate-400">Nenhum lembrete marcado para este dia.</p>}

  {openForm&&canEdit&&<form onSubmit={e=>void submit(e)} className="space-y-2.5 rounded-xl border border-white/10 bg-black/30 p-2.5">
   {gm&&(onAddReminder||onDispatchToCharacters)&&<div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Destino do lembrete">
    {onAddReminder&&<button type="button" onClick={()=>setTargetMode('campaign')} aria-pressed={targetMode==='campaign'} className={'min-h-8 rounded-lg border px-2 text-[11px] flex items-center justify-center gap-1 cursor-pointer '+(targetMode==='campaign'?'border-amber-400/50 bg-amber-500/15 text-amber-200':'border-white/10 bg-white/[.03] text-slate-300')}><Users size={11}/>Campanha</button>}
    {onDispatchToCharacters&&campaignCharacters.length>0&&<button type="button" onClick={()=>setTargetMode('dispatch')} aria-pressed={targetMode==='dispatch'} className={'min-h-8 rounded-lg border px-2 text-[11px] flex items-center justify-center gap-1 cursor-pointer '+(targetMode==='dispatch'?'border-cyan-400/50 bg-cyan-500/15 text-cyan-200':'border-white/10 bg-white/[.03] text-slate-300')}><Send size={11}/>Enviar às fichas</button>}
   </div>}
   {gm&&targetMode==='dispatch'&&campaignCharacters.length>0&&<div className="rounded-lg border border-white/10 bg-black/25 p-2 space-y-1.5">
    <div className="flex items-center justify-between text-[10px] text-slate-400">
     <span>Fichas destinatárias</span>
     <button type="button" onClick={()=>setSelectedUsers(selectedUsers.length===campaignCharacters.length?[]:campaignCharacters.map(c=>c.username))} className="text-cyan-300 hover:underline cursor-pointer">{selectedUsers.length===campaignCharacters.length?'Limpar':'Todas'}</button>
    </div>
    <div className="flex flex-wrap gap-1.5">
     {campaignCharacters.map(ch=>{const checked=selectedUsers.includes(ch.username);return <button type="button" key={ch.username} aria-pressed={checked} onClick={()=>toggleUser(ch.username)} className={'rounded-lg border px-2 py-1 text-[11px] cursor-pointer '+(checked?'border-cyan-400/50 bg-cyan-500/15 text-cyan-100':'border-white/10 bg-white/[.03] text-slate-400')}>{ch.name}</button>})}
    </div>
   </div>}
   <input className="w-full min-h-9 rounded-lg border border-white/10 bg-black/40 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-white/30" placeholder="Título do lembrete (ex: Chegada da caravana)" maxLength={120} value={title} onChange={e=>setTitle(e.target.value)}/>
   <textarea rows={2} className="w-full rounded-lg border border-white/10 bg-black/40 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-white/30" placeholder="Observações opcionais" maxLength={500} value={note} onChange={e=>setNote(e.target.value)}/>
   <div className="flex items-center justify-between gap-2">
    <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Cor do lembrete">
     {COLOR_KEYS.map(c=><button key={c} type="button" aria-label={REMINDER_COLORS[c].label} aria-pressed={color===c} onClick={()=>setColor(c)} className={'size-6 rounded-full grid place-items-center border cursor-pointer '+(color===c?'border-white scale-110':'border-white/15 opacity-60 hover:opacity-100')}><span className={'size-3.5 rounded-full '+REMINDER_COLORS[c].dot}/></button>)}
    </div>
    <button type="submit" disabled={!title.trim()||dispatchBusy} className="min-h-8 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-medium text-white hover:bg-white/20 disabled:opacity-40 cursor-pointer">{dispatchBusy?'Enviando…':gm&&targetMode==='dispatch'?'Disparar para fichas':'Salvar marcação'}</button>
   </div>
  </form>}

  {showAll&&mappedAll.length>0&&<div className="border-t border-white/10 pt-2 space-y-1">
   <div className="text-[11px] text-slate-400">Todas as datas marcadas</div>
   <div className="max-h-40 overflow-y-auto space-y-1 pr-1">
    {mappedAll.map(({r,mapped})=>{
     const tone=REMINDER_COLORS[r.color??'amber'];
     return <div key={(r.scope??'campaign')+':'+r.id} className="flex items-center gap-2 rounded-lg border border-white/5 bg-white/[.025] px-2.5 py-1.5 text-xs">
      <span className={'size-2 rounded-full shrink-0 '+tone.dot}/>
      <button type="button" onClick={()=>onJumpToDate?.(mapped)} className="min-w-0 flex-1 text-left hover:underline cursor-pointer">
       <span className="font-medium text-slate-100 break-words">{r.title}</span>
       <span className="block text-[10px] text-slate-400">{formatGameDate(mapped,system)}{r.scope==='personal'?' · Ficha':''}</span>
      </button>
      {canRemoveItem(r)&&<button type="button" aria-label={`Remover ${r.title}`} onClick={()=>removeItem(r)} className="p-1 text-slate-400 hover:text-rose-300 cursor-pointer"><Trash2 size={12}/></button>}
     </div>;
    })}
   </div>
  </div>}
 </section>;
}
