import {useEffect,useState} from 'react';
import {ShieldCheck} from 'lucide-react';
import {Modal} from './ui/Modal';
import {readAccountLink,signInAccount,registerAccount,signOutAccount,requestAccountLink,decideAccountLink,type AccountLink} from '../services/accountOnboarding';
type Props={open:boolean;onClose:()=>void;characters:{username:string;name:string}[]};
const field='w-full rounded-xl border border-white/15 bg-black/30 px-3 py-2 text-sm text-white';
const action='min-h-10 rounded-xl border border-violet-400/30 bg-violet-500/15 px-3 py-2 text-sm font-semibold text-violet-100 disabled:opacity-40';
export function AccountOnboardingModal({open,onClose,characters}:Props){
 const [account,setAccount]=useState<AccountLink|null>(null);
 const [mode,setMode]=useState<'signin'|'signup'>('signin');
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [target,setTarget]=useState('');
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [info,setInfo]=useState('');
 useEffect(()=>{
  if(!open)return;
  let active=true;setBusy(true);setError('');setInfo('');
  readAccountLink().then(value=>{if(active)setAccount(value)}).catch(e=>{if(active)setError(e instanceof Error?e.message:'Não foi possível consultar a conta.')}).finally(()=>{if(active)setBusy(false)});
  return()=>{active=false;setPassword('')};
 },[open]);
 useEffect(()=>{
  if(!open||!account||busy)return;
  let active=true,reading=false;
  const refresh=async()=>{if(reading||document.visibilityState!=='visible')return;reading=true;try{const value=await readAccountLink();if(active)setAccount(value)}catch{/* keep last confirmed state during transient outages */}finally{reading=false}};
  const interval=window.setInterval(()=>void refresh(),12000);
  window.addEventListener('focus',refresh);
  return()=>{active=false;clearInterval(interval);window.removeEventListener('focus',refresh)};
 },[open,account?.email,busy]);
 async function perform(task:()=>Promise<void>){
  setBusy(true);setError('');setInfo('');
  try{await task()}catch(e){setError(e instanceof Error?e.message:'Operação indisponível.')}finally{setBusy(false)}
 }
 return <Modal isOpen={open} onClose={onClose} maxWidth="sm" title="Conta segura" theme="violet" icon={<ShieldCheck size={18}/>}>
  <div className="flex flex-col gap-3 text-sm text-white/85">
   {!account?<>
    <p className="text-xs text-white/65">Prepare seu acesso com e-mail e senha exclusivos. O login atual da ficha continua funcionando até a migração.</p>
    <div className="grid grid-cols-2 gap-2">
     <button type="button" disabled={busy} aria-pressed={mode==='signin'} className={action+(mode==='signin'?' ring-1 ring-violet-400':'')} onClick={()=>{setMode('signin');setPassword('')}}>Entrar</button>
     <button type="button" disabled={busy} aria-pressed={mode==='signup'} className={action+(mode==='signup'?' ring-1 ring-violet-400':'')} onClick={()=>{setMode('signup');setPassword('')}}>Criar conta</button>
    </div>
    <form className="flex flex-col gap-3" onSubmit={e=>{e.preventDefault();void perform(async()=>{
     if(mode==='signup'){await registerAccount(email,password);setInfo('Se o cadastro estiver disponível, você receberá um e-mail de confirmação. Depois entre novamente.');setMode('signin')}
     else setAccount(await signInAccount(email,password));
     setPassword('');
    })}}>
     <label className="flex flex-col gap-1">E-mail<input className={field} type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
     <label className="flex flex-col gap-1">Senha<input className={field} type="password" autoComplete={mode==='signup'?'new-password':'current-password'} required minLength={mode==='signup'?12:undefined} value={password} onChange={e=>setPassword(e.target.value)}/></label>
     <button className={action} disabled={busy} type="submit">{mode==='signup'?'Cadastrar':'Entrar'}</button>
    </form>
    <button type="button" disabled={busy} className="text-xs text-white/60 underline self-end" onClick={()=>void perform(async()=>{await signOutAccount();setAccount(null);setPassword('');setInfo('Sessão segura encerrada.')})}>Limpar sessão segura</button>
   </>:<>
    <div className="rounded-xl border border-white/10 p-3 break-words">{account.email}</div>
    {account.membership?<div className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-3">Vínculo confirmado: {account.membership.role==='gamemaster'?'Mestre':account.membership.username}. A ficha continuará com o acesso atual até a migração.</div>:
    <form className="flex flex-col gap-2" onSubmit={e=>{e.preventDefault();void perform(async()=>setAccount(await requestAccountLink(target)))}}>
     {account.request&&<p role="status" className="text-xs">{account.request.username}: {account.request.status==='pending'?'aguardando aprovação do mestre':account.request.status==='rejected'?'solicitação recusada':'vínculo confirmado'}</p>}
     {account.request?.status==='pending'&&<p className="text-xs text-white/75">Envie ao mestre por um canal conhecido o código <strong className="font-mono text-violet-200">{account.request.request_id.slice(0,8).toUpperCase()}</strong> para ele verificar o vínculo.</p>}
     <label className="flex flex-col gap-1">Login da ficha{characters.length?<select required className={field} value={target} onChange={e=>setTarget(e.target.value)}><option className="bg-slate-900" value="">Selecione a ficha</option>{characters.filter(c=>c.username&&c.username!=='gm').map(c=><option className="bg-slate-900" key={c.username} value={c.username}>{c.name}</option>)}</select>:<input className={field} required value={target} onChange={e=>setTarget(e.target.value.toLowerCase().trim())} placeholder="Login que você utiliza na ficha" autoComplete="off"/>}</label>
     <p className="text-xs text-white/60">Mestre: não solicite vínculo a uma ficha. O administrador atribuirá seu acesso após a confirmação da conta.</p>
     <button type="submit" className={action} disabled={busy||!target}>Solicitar vínculo</button>
    </form>}
    {account.membership?.role==='gamemaster'&&<section className="flex flex-col gap-2">
      <h3 className="font-semibold">Vínculos pendentes</h3><p className="text-xs text-white/65">Confira o código com o jogador antes de aprovar.</p>
      {!account.pending.length&&<p className="text-white/60 text-xs">Nenhuma solicitação.</p>}
      {account.pending.map(r=><div key={r.request_id} className="rounded-xl border border-white/10 p-3 flex flex-col gap-2">
       <span className="font-semibold break-words">{r.username}</span><span className="text-xs break-words text-white/60">Código: {r.request_id.slice(0,8).toUpperCase()}</span>
       <div className="grid grid-cols-2 gap-2"><button className={action} disabled={busy} onClick={()=>void perform(async()=>setAccount(await decideAccountLink(r,true)))}>Aprovar</button><button className={action} disabled={busy} onClick={()=>void perform(async()=>setAccount(await decideAccountLink(r,false)))}>Recusar</button></div>
      </div>)}
    </section>}
    <div className="flex justify-between gap-2">

     <button className="text-xs text-white/70 underline" disabled={busy} onClick={()=>void perform(async()=>{await signOutAccount();setAccount(null);setPassword('')})}>Sair da conta</button>
    </div>
   </>}
   {busy&&<p role="status" className="text-white/60 text-xs">Aguarde…</p>}
   {error&&<p role="alert" className="text-rose-300 text-xs">{error}</p>}
   {info&&<p role="status" className="text-emerald-300 text-xs">{info}</p>}
  </div>
 </Modal>;
}
