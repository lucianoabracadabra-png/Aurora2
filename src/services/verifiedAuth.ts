// Explicit staging-only adapter: does not instantiate or reuse the legacy production client.
import {createClient,type SupabaseClient} from '@supabase/supabase-js';
import type {BodyHealth} from '../types';
export type VerifiedProfile={userId:string;campaignId:string;username:string;role:'player'|'gamemaster'};
export function createStagingAuth(config:{enabled:boolean;url:string;anonKey:string}){
 if(!config.enabled||!config.url||!config.anonKey)throw new Error('Ambiente de homologação não configurado.');
 const endpoint=new URL(config.url);
 if(endpoint.protocol!=='https:'&&endpoint.hostname!=='localhost'&&endpoint.hostname!=='127.0.0.1')throw new Error('Endpoint de homologação inválido.');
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
 return {getVerifiedProfile,signInVerified,signOutVerified,patchVerifiedHealth,submitVerifiedInitiative};
}
