// Explicit staging-only adapter: does not instantiate or reuse the legacy production client.
import {createClient,type SupabaseClient} from '@supabase/supabase-js';
import type {BodyHealth,CharacterData,BattleTrackerState} from '../types';
export type VerifiedProfile={userId:string;campaignId:string;username:string;role:'player'|'gamemaster'};
export function createStagingAuth(config:{enabled:boolean;url:string;anonKey:string}){
 if(!config.enabled||!config.url||!config.anonKey)throw new Error('Ambiente de homologação não configurado.');
 const endpoint=new URL(config.url);
 if(endpoint.username||endpoint.password||endpoint.search||endpoint.hash||(!['https:','http:'].includes(endpoint.protocol))||(endpoint.protocol==='http:'&&!['localhost','127.0.0.1'].includes(endpoint.hostname)))throw new Error('Endpoint de homologação inválido.');
 if(endpoint.hostname===new URL("https://urofgdfhpvjcnwmdjvsp.supabase.co").hostname)throw new Error('O endpoint legado de produção é proibido neste adaptador.');
 const client:SupabaseClient=createClient(endpoint.href,config.anonKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 async function getVerifiedProfile():Promise<VerifiedProfile|null>{
  const {data:{user},error}=await client.auth.getUser();if(error||!user)return null;
  const {data,error:membershipError}=await client.from('aurora_memberships').select('user_id,campaign_id,username,role').eq('user_id',user.id).eq('campaign_id','main').maybeSingle();
  if(membershipError||!data||!['player','gamemaster'].includes(data.role))return null;
  return {userId:user.id,campaignId:data.campaign_id,username:data.username,role:data.role};
 }
 async function signInVerified(email:string,password:string){
  const {error}=await client.auth.signInWithPassword({email,password});
  if(error)throw new Error('Autenticação não confirmada.');
  const profile=await getVerifiedProfile();if(!profile){await client.auth.signOut();throw new Error('Conta sem vínculo autorizado com a mesa.')}return profile;
 }
 async function signOutVerified(){await client.auth.signOut()}
 async function patchVerifiedHealth(target:string,expected:string,health:BodyHealth){
  if(!await getVerifiedProfile())throw new Error('Sessão não verificada.');
  const {data,error}=await client.rpc('aurora_patch_health',{target,expected,health});if(error)throw new Error('Alteração de saúde não autorizada ou inválida.');return data as {success:boolean;conflict?:boolean;revision?:string;version?:number};
 }
 async function submitVerifiedInitiative(target:string,expected:string,requestId:string,initiative:number){
  if(!await getVerifiedProfile())throw new Error('Sessão não verificada.');
  const {data,error}=await client.rpc('aurora_submit_initiative',{target,expected,request_id:requestId,initiative});if(error)throw new Error('Iniciativa não autorizada ou inválida.');return data as {success:boolean;conflict?:boolean;revision?:string;version?:number};
 }
 async function readSheet(target:string){
  if(!await getVerifiedProfile())throw Error('Sessão não verificada.');
  const {data,error}=await client.from('characters').select('username,name,color,character,updated_at').eq('username',target).single();
  if(error||!data?.updated_at)throw Error('Ficha indisponível.');return {payload:data.character as CharacterData,revision:data.updated_at as string,name:data.name as string,color:data.color as string};
 }
 async function saveSheet(target:string,expected:string,sheet:CharacterData,displayName:string,displayColor:string){
  if(!await getVerifiedProfile())throw Error('Sessão não verificada.');
  const {data,error}=await client.rpc('aurora_save_sheet',{target,expected,sheet,display_name:displayName,display_color:displayColor});if(error)throw Error('Ficha não autorizada ou inválida.');return data as {success:boolean;conflict?:boolean;revision?:string};
 }
 async function saveBattle(expected:string,snapshot:BattleTrackerState){
  if((await getVerifiedProfile())?.role!=='gamemaster')throw Error('Sessão de mestre necessária.');
  const {data,error}=await client.rpc('aurora_save_battle',{expected,snapshot});if(error)throw Error('Combate não autorizado ou inválido.');return data as {success:boolean;conflict?:boolean;revision?:string;version?:number};
 }
 async function saveGm(expected:string,displayName:string,connected:string[],notes:string){
  if((await getVerifiedProfile())?.role!=='gamemaster')throw Error('Sessão de mestre necessária.');
  const {data,error}=await client.rpc('aurora_save_gm',{expected,display_name:displayName,connected,notes});if(error)throw Error('Notas de mestre não autorizadas ou inválidas.');return data as {success:boolean;conflict?:boolean;revision?:string};
 }
 async function combatAction(target:string,expected:string,action:{operation:'advance'|'undo'|'condition';delay?:number;defense?:boolean;resetChain?:boolean;condition?:string}){
  if(!await getVerifiedProfile())throw Error('Sessão não verificada.');
  const {data,error}=await client.rpc('aurora_combat_action',{target,expected,operation:action.operation,delay_ap:action.delay??null,defense:action.defense??false,reset_chain:action.resetChain??false,condition_label:action.condition??null});if(error)throw Error('Ação não autorizada ou inválida.');return data as {success:boolean;conflict?:boolean;revision?:string;version?:number};
 }
 async function readCampaignContext(){
  const profile=await getVerifiedProfile();if(!profile)throw Error('Sessão não verificada.');
  const {data,error}=await client.rpc('aurora_read_campaign_context',{campaign:profile.campaignId});
  if(error)throw Error('Campanha indisponível.');return data;
 }
 async function recordRoll(entry:import('../types').RollBucketEntry){
  const profile=await getVerifiedProfile();if(!profile)throw Error('Sessão não verificada.');
  const {data,error}=await client.rpc('aurora_record_roll',{campaign:profile.campaignId,event_id:entry.id,entry});
  if(error)throw Error('Rolagem não confirmada no banco.');return data as import('../types').RollBucketEntry;
 }
 async function readRecentRolls(){
  const profile=await getVerifiedProfile();if(!profile)throw Error('Sessão não verificada.');
  const {data,error}=await client.from('aurora_roll_events').select('payload').eq('campaign_id',profile.campaignId).order('created_at',{ascending:false}).limit(80);
  if(error)throw Error('Histórico de rolagens indisponível.');return (data??[]).map(row=>row.payload as import('../types').RollBucketEntry);
 }
 async function setRollConfig(keys:string[]|null){
  const profile=await getVerifiedProfile();if(profile?.role!=='gamemaster')throw Error('Sessão de mestre necessária.');
  const {error}=await client.rpc('aurora_set_roll_config',{campaign:profile.campaignId,keys});
  if(error)throw Error('Configuração não confirmada.');
 }
 async function depositHq(expectedHq:number,expectedSheet:string,amount:number,reason:string,requestId:string){
  const profile=await getVerifiedProfile();if(profile?.role!=='player')throw Error('Sessão de jogador necessária.');
  const {data,error}=await client.rpc('aurora_deposit_hq',{campaign:profile.campaignId,target:profile.username,expected_hq:expectedHq,expected_sheet:expectedSheet,amount_copper:amount,reason_text:reason,request_id:requestId});
  if(error)throw Error('Transferência não confirmada.');return data;
 }
 return {getVerifiedProfile,signInVerified,signOutVerified,readSheet,saveSheet,saveBattle,saveGm,patchVerifiedHealth,submitVerifiedInitiative,combatAction,readCampaignContext,recordRoll,readRecentRolls,setRollConfig,depositHq};
}
