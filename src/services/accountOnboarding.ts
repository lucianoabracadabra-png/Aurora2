import {createClient,type SupabaseClient} from '@supabase/supabase-js';
import {SUPABASE_URL,SUPABASE_ANON_KEY} from './storageApi';
export type LinkRequest={request_id:string;username:string;requested_at:string};
export type AccountLink={email:string;membership:{username:string;role:'player'|'gamemaster'}|null;request:{request_id:string;username:string;status:'pending'|'approved'|'rejected'}|null;pending:LinkRequest[]};
let client:SupabaseClient|undefined;
// Separate storage: signing in here must not change the legacy sheet session.
function authClient(){
 return client??=createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{auth:{storageKey:'aurora-verified-account-v2',flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
}
function failure(error:{code?:string;message?:string}|null){
 if(error?.code==='42P01'||error?.code==='PGRST205'||error?.code==='PGRST202')return Error('O vínculo seguro ainda não foi ativado no servidor.');
 if(error?.code==='23505')return Error('Esta conta ou ficha já tem vínculo. Fale com o mestre.');
 return Error('Não foi possível concluir. Verifique a conexão ou atualize seu acesso.');
}
export async function readAccountLink():Promise<AccountLink|null>{
 const api=authClient();
 const {data:{session},error:sessionError}=await api.auth.getSession();
 if(sessionError)throw failure(sessionError);
 if(!session)return null;
 const {data:{user},error}=await api.auth.getUser();
 if(error||!user?.email||!user.email_confirmed_at)throw Error('Confirme seu e-mail e entre novamente.');
 const [membership,claim]=await Promise.all([
  api.from('aurora_memberships').select('username,role').eq('user_id',user.id).eq('campaign_id','main').maybeSingle(),
  api.from('aurora_link_requests').select('request_id,username,status').eq('user_id',user.id).maybeSingle()
 ]);
 if(membership.error||claim.error)throw failure(membership.error??claim.error);
 const member=membership.data as AccountLink['membership'];
 const request=claim.data as AccountLink['request'];
 let pending:LinkRequest[]=[];
 if(member?.role==='gamemaster'){
  const {data,error}=await api.rpc('aurora_link_admin_list');
  if(error)throw failure(error);
  pending=(data??[]) as LinkRequest[];
 }
 return {email:user.email,membership:member,request,pending};
}
export async function signInAccount(email:string,password:string){
 const {error}=await authClient().auth.signInWithPassword({email:email.trim(),password});
 if(error)throw Error('Não foi possível entrar. Confirme seu e-mail e verifique sua senha.');
 return readAccountLink();
}
export async function registerAccount(email:string,password:string){
 const {error}=await authClient().auth.signUp({email:email.trim(),password,options:{emailRedirectTo:new URL('/conta-segura',window.location.origin).href}});
 if(error)throw Error('Não foi possível criar a conta. Confira o e-mail e use uma senha forte e exclusiva.');
}
export async function signOutAccount(){const {error}=await authClient().auth.signOut({scope:'local'});if(error)throw failure(error)}
export async function requestAccountLink(username:string){
 const {error}=await authClient().rpc('aurora_request_link',{target:username});
 if(error)throw failure(error);
 return readAccountLink();
}
export async function decideAccountLink(request:LinkRequest,approve:boolean){
 const {error}=await authClient().rpc('aurora_decide_link',{link_id:request.request_id,expected_username:request.username,expected_requested_at:request.requested_at,approve});
 if(error)throw failure(error);
 return readAccountLink();
}

/** Only the confirmed membership matching the on-screen actor may use the ledger. */
export async function getVerifiedRollClient(actor:string|null|undefined):Promise<{api:SupabaseClient;role:'player'|'gamemaster'}|null>{
 if(!actor)return null;
 const api=authClient();
 const {data:{session}}=await api.auth.getSession();if(!session)return null;
 const {data:{user},error}=await api.auth.getUser();if(error||!user?.email_confirmed_at)return null;
 const {data:member,error:membershipError}=await api.from('aurora_memberships').select('username,role').eq('user_id',user.id).eq('campaign_id','main').maybeSingle();
 if(membershipError||!member)return null;
 if(member.role==='gamemaster'&&actor==='gamemaster')return {api,role:'gamemaster'};
 if(member.role==='player'&&member.username===actor)return {api,role:'player'};
 return null;
}
