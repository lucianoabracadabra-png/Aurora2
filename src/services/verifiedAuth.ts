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
