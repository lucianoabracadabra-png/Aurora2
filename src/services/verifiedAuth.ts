// Staging adapter; NOT wired into the legacy login. Activate only with approved RLS migration.
import {supabase} from './storageApi';
export type VerifiedProfile={userId:string;campaignId:string;username:string;role:'player'|'gamemaster'};
export async function getVerifiedProfile():Promise<VerifiedProfile|null>{
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)return null;
 const {data,error:membershipError}=await supabase.from('aurora_memberships').select('user_id,campaign_id,username,role').eq('user_id',user.id).eq('campaign_id','main').maybeSingle();
 if(membershipError||!data||!['player','gamemaster'].includes(data.role))return null;
 return {userId:user.id,campaignId:data.campaign_id,username:data.username,role:data.role};
}
export async function signInVerified(email:string,password:string){
 const {error}=await supabase.auth.signInWithPassword({email,password});
 if(error)throw new Error('Autenticação não confirmada.');
 const profile=await getVerifiedProfile();if(!profile){await supabase.auth.signOut();throw new Error('Conta sem vínculo autorizado com a mesa.')}
 return profile;
}
export async function signOutVerified(){await supabase.auth.signOut()}

// Staging-only RPC adapters. Do not call from legacy session; server verifies auth.uid().
export async function patchVerifiedHealth(target:string,expected:string,health:import('../types').BodyHealth){
 const profile=await getVerifiedProfile();if(!profile)throw new Error('Sessão não verificada.');
 const {data,error}=await supabase.rpc('aurora_patch_health',{target,expected,health});if(error)throw new Error('Alteração de saúde não autorizada ou inválida.');return data as {success:boolean;conflict?:boolean;revision?:string;version?:number};
}
export async function submitVerifiedInitiative(target:string,expected:string,requestId:string,initiative:number){
 const profile=await getVerifiedProfile();if(!profile)throw new Error('Sessão não verificada.');
 const {data,error}=await supabase.rpc('aurora_submit_initiative',{target,expected,request_id:requestId,initiative});if(error)throw new Error('Iniciativa não autorizada ou inválida.');return data as {success:boolean;conflict?:boolean;revision?:string;version?:number};
}
