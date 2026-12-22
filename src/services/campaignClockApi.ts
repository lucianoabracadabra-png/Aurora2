import {supabase,type AuthSession} from './storageApi';
import {realtimeSync} from './realtimeSync';
import {CAMPAIGN_WORKSPACE_MARKER,parseCampaignNotesEnvelope,serializeCampaignNotesEnvelope} from '../utils/campaignWorkspace';
import {resolveCampaignClock,prepareClockSave,type CampaignClock} from '../utils/campaignClock';
async function load(campaignId:string,actor:AuthSession){
 const {data,error}=await supabase.from('gamemaster').select('campaign_notes,connected_characters,updated_at').eq('id','gm').single();
 if(error||!data?.updated_at)throw Error('Calendário indisponível.');
 const parsed=parseCampaignNotesEnvelope(data.campaign_notes,data.connected_characters??[]);
 if(data.campaign_notes?.includes(CAMPAIGN_WORKSPACE_MARKER)&&!parsed.hasStoredWorkspace)throw Error('Registro de campanha inválido.');
 return {data,parsed,...resolveCampaignClock(parsed.workspace,campaignId,actor)};
}
export async function readCampaignClock(campaignId:string,actor:AuthSession){
 const {clock,persisted,needsMigration}=await load(campaignId,actor);return {clock,persisted,needsMigration};
}
export async function saveCampaignClock(campaignId:string,actor:AuthSession,gmView:boolean,clock:CampaignClock,revision:number){
 const row=await load(campaignId,actor);
 const updatedAt=new Date(Math.max(Date.now(),Date.parse(row.data.updated_at)+1)).toISOString();
 const {clock:next,workspace}=prepareClockSave(row.parsed.workspace,campaignId,actor,gmView,clock,revision,updatedAt);
 const envelope=serializeCampaignNotesEnvelope(row.parsed.notesText,workspace);
 const {data,error}=await supabase.from('gamemaster').update({campaign_notes:envelope,updated_at:updatedAt}).eq('id','gm').eq('updated_at',row.data.updated_at).select('updated_at').maybeSingle();
 if(error||!data)throw Error('Gravação não confirmada. Recarregue o calendário antes de tentar novamente.');
 try{realtimeSync.broadcastCampaignWorkspace(workspace)}catch{}
 return {clock:next,persisted:true,needsMigration:false};
}
