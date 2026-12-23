import {useEffect,useState} from 'react';
import {CalendarDays} from 'lucide-react';
import {readCampaignClock} from '../../services/campaignClockApi';
import type {AuthSession} from '../../services/storageApi';
import {realtimeSync} from '../../services/realtimeSync';
import {calendarDate,formatGameDate} from '../../utils/campaignClock';
export default function CampaignDateBadge({campaignId,actor}:{campaignId:string;actor:AuthSession}){
 const [label,setLabel]=useState('');
 useEffect(()=>{
  let active=true,seq=0;
  setLabel('');
  const read=async()=>{const n=++seq;try{
   const {clock,persisted}=await readCampaignClock(campaignId,actor);
   if(!active||n!==seq)return;
   const accord=clock.calendars.find(c=>c.id==='tormenta'&&c.visible);
   const date=persisted&&accord?calendarDate(clock,accord):null;
   setLabel(date?formatGameDate(date,'accord'):'');
  }catch{if(active&&n===seq)setLabel('')}};
  void read();const off=realtimeSync.onCampaignWorkspaceUpdate(()=>void read());
  const timer=window.setInterval(read,12000);const focus=()=>void read();window.addEventListener('focus',focus);
  return()=>{active=false;off();window.clearInterval(timer);window.removeEventListener('focus',focus)};
 },[campaignId,actor.username,actor.role]);
 return label?<div className="mt-2 flex items-center gap-1.5 text-xs text-cyan-200/90"><CalendarDays size={13}/><span>{label}</span></div>:null;
}
