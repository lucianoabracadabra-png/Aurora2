import type {AuthSession} from './storageApi';
import {supabase} from './storageApi';
import {realtimeSync} from './realtimeSync';
import {CAMPAIGN_WORKSPACE_MARKER,parseCampaignNotesEnvelope,serializeCampaignNotesEnvelope} from '../utils/campaignWorkspace';
import {validateHeadquarters,type Headquarters} from '../utils/headquarters';
import {resolveHeadquarters,prepareHeadquartersSave,prepareHeadquartersStationChange,prepareHeadquartersResourceChange,prepareHeadquartersProjectChange,type HQResourceAction,type HQStationAction,type HQProjectAction,type HeadquartersSnapshot} from '../utils/headquartersWorkspace';
export type {HeadquartersSnapshot} from '../utils/headquartersWorkspace';
async function loadRow(campaignId:string,actor:AuthSession){
 const {data,error}=await supabase.from('gamemaster').select('campaign_notes,connected_characters,updated_at').eq('id','gm').single();
 if(error||!data?.updated_at)throw Error('Não foi possível confirmar a campanha no servidor.');
 const parsed=parseCampaignNotesEnvelope(data.campaign_notes,data.connected_characters??[]);
 if(data.campaign_notes?.includes(CAMPAIGN_WORKSPACE_MARKER)&&!parsed.hasStoredWorkspace)throw Error('Registro de campanhas ilegível; nenhuma alteração foi realizada.');
 const snapshot=resolveHeadquarters(parsed.workspace,campaignId,actor);
 return {data,parsed,...snapshot};
}
export async function readHeadquarters(campaignId:string,actor:AuthSession):Promise<HeadquartersSnapshot>{
 const {headquarters,persisted}=await loadRow(campaignId,actor);return {headquarters,persisted};
}
export async function saveHeadquarters(campaignId:string,actor:AuthSession,gmView:boolean,draft:Headquarters,expectedRevision:number):Promise<HeadquartersSnapshot>{
 // UI capability only, consistent with legacy login. Verified Auth/RLS cutover remains separate.
 if(actor.role!=='gamemaster'||!gmView)throw Error('Apenas o mestre em modo GM pode editar a ficha.');
 if(!validateHeadquarters(draft)||draft.revision!==expectedRevision)throw Error('Ficha inválida.');
 const row=await loadRow(campaignId,actor);
 const updatedAt=new Date(Math.max(Date.now(),Date.parse(row.data.updated_at)+1)).toISOString();
 const {headquarters:next,workspace}=prepareHeadquartersSave(row.parsed.workspace,campaignId,actor,gmView,draft,expectedRevision,updatedAt);
 const envelope=serializeCampaignNotesEnvelope(row.parsed.notesText,workspace);
 const {data,error}=await supabase.from('gamemaster').update({campaign_notes:envelope,updated_at:updatedAt}).eq('id','gm').eq('updated_at',row.data.updated_at).select('updated_at').maybeSingle();
 if(error||!data)throw Error('Gravação não confirmada: a campanha mudou ou está indisponível. O rascunho permanece aberto.');
 try{realtimeSync.broadcastCampaignWorkspace(workspace)}catch{/* polling also re-reads the authoritative row */}
 return {headquarters:next,persisted:true};
}

export async function changeHeadquartersStation(campaignId:string,actor:AuthSession,gmView:boolean,action:HQStationAction,expectedRevision:number):Promise<HeadquartersSnapshot>{
 const row=await loadRow(campaignId,actor);
 const updatedAt=new Date(Math.max(Date.now(),Date.parse(row.data.updated_at)+1)).toISOString();
 const {headquarters,workspace}=prepareHeadquartersStationChange(row.parsed.workspace,campaignId,actor,gmView,action,expectedRevision,updatedAt);
 const envelope=serializeCampaignNotesEnvelope(row.parsed.notesText,workspace);
 const {data,error}=await supabase.from('gamemaster').update({campaign_notes:envelope,updated_at:updatedAt}).eq('id','gm').eq('updated_at',row.data.updated_at).select('updated_at').maybeSingle();
 if(error||!data)throw Error('Ocupação não confirmada: a campanha mudou. Recarregue.');
 try{realtimeSync.broadcastCampaignWorkspace(workspace)}catch{}
 return {headquarters,persisted:true};
}

export async function changeHeadquartersResources(campaignId:string,actor:AuthSession,gmView:boolean,action:HQResourceAction,expectedRevision:number):Promise<HeadquartersSnapshot>{
 const row=await loadRow(campaignId,actor);
 const updatedAt=new Date(Math.max(Date.now(),Date.parse(row.data.updated_at)+1)).toISOString();
 const {headquarters,workspace}=prepareHeadquartersResourceChange(row.parsed.workspace,campaignId,actor,gmView,action,expectedRevision,updatedAt);
 const envelope=serializeCampaignNotesEnvelope(row.parsed.notesText,workspace);
 const {data,error}=await supabase.from('gamemaster').update({campaign_notes:envelope,updated_at:updatedAt}).eq('id','gm').eq('updated_at',row.data.updated_at).select('updated_at').maybeSingle();
 if(error||!data)throw Error('Movimentação não confirmada; recarregue o QG.');
 try{realtimeSync.broadcastCampaignWorkspace(workspace)}catch{}
 return {headquarters,persisted:true};
}
export async function changeHeadquartersProject(campaignId:string,actor:AuthSession,gmView:boolean,action:HQProjectAction,expectedRevision:number):Promise<HeadquartersSnapshot>{
 const row=await loadRow(campaignId,actor);
 const updatedAt=new Date(Math.max(Date.now(),Date.parse(row.data.updated_at)+1)).toISOString();
 const {headquarters,workspace}=prepareHeadquartersProjectChange(row.parsed.workspace,campaignId,actor,gmView,action,expectedRevision,updatedAt);
 const envelope=serializeCampaignNotesEnvelope(row.parsed.notesText,workspace);
 const {data,error}=await supabase.from('gamemaster').update({campaign_notes:envelope,updated_at:updatedAt}).eq('id','gm').eq('updated_at',row.data.updated_at).select('updated_at').maybeSingle();
 if(error||!data)throw Error('Projeto não confirmado; recarregue o QG.');
 try{realtimeSync.broadcastCampaignWorkspace(workspace)}catch{}
 return {headquarters,persisted:true};
}
/** No two-request debit/credit fallback: the verified RPC must commit both or neither. */
export async function depositHeadquartersMoney(campaignId:string,actor:AuthSession,amount:number,reason:string,expectedRevision:number,requestId:string):Promise<HeadquartersSnapshot>{
 if(actor.role!=='player'||!Number.isSafeInteger(amount)||amount<=0)throw Error('Depósito inválido.');
 const {data:{user},error:authError}=await supabase.auth.getUser();
 if(authError||!user)throw Error('Depósitos reais requerem autenticação verificada e a transferência atômica habilitada. Nenhuma moeda foi movimentada.');
 const {data:sheet,error:readError}=await supabase.from('characters').select('updated_at').eq('username',actor.username).single();
 if(readError||!sheet?.updated_at)throw Error('Não foi possível confirmar a revisão da bolsa. Nenhuma moeda foi movimentada.');
 const {data,error}=await supabase.rpc('aurora_deposit_hq',{campaign:campaignId,target:actor.username,expected_hq:expectedRevision,expected_sheet:sheet.updated_at,amount_copper:amount,reason_text:reason,request_id:requestId});
 if(error)throw Error(error.code==='PGRST202'?'Transferência atômica ainda não habilitada no servidor. Nenhuma moeda foi movimentada.':error.message);
 if(!data?.success||!validateHeadquarters(data.headquarters))throw Error(data?.message||'Depósito não confirmado: confira o histórico antes de tentar novamente.');
 return {headquarters:data.headquarters,persisted:true};
}
