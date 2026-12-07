import {Abilities} from '../../src/components/Abilities';
import {createSheetActions} from '../../src/utils/sheetActions';
import {useSheetSnapshotCommit} from '../../src/hooks/useSheetSnapshotCommit';
import {AtlasModal} from '../../src/components/atlas/AtlasModal';
import {useGuardedSheetMutation} from '../../src/hooks/useGuardedSheetMutation';
import {useRollAnimation} from '../../src/hooks/useRollAnimation';
import {DiceRollerModal,type DiceRollRequest} from '../../src/components/DiceRollerModal';
import {InventoryManager} from '../../src/components/InventoryManager';
import {createEmptyCharacterData} from '../../src/initialState';
import React,{useState,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {Modal} from '../../src/components/ui/Modal';
import {ConfirmModal} from '../../src/components/ui/ConfirmModal';
import {SyncDraftBanner} from '../../src/components/ui/SyncDraftBanner';
import {createSaveQueue} from '../../src/services/saveQueue.mjs';
import '../../src/index.css';

const queue=createSaveQueue<{hp:number}>({storage:localStorage,namespace:'fixture',delay:120000,write:async(d,revision)=>{
 const response=await fetch('/qa-write',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({payload:d.payload,revision})});return response.json();
}});
queue.setActor('fixture-player');
const entity='fixture-sheet';
Object.assign(window,{qa:{
 stage:(hp:number,revision:string|null='v1',fork=false)=>queue.stage('fixture-player',entity,{hp},revision,fork),
 flush:()=>queue.flush('fixture-player',entity),
 list:()=>queue.list('fixture-player',entity),
 restore:()=>queue.restore('fixture-player',entity),
 discard:()=>queue.discard('fixture-player',entity),
 active:()=>queue.active('fixture-player',entity)
}});
function Fixture(){
 const [atlasOpen,setAtlasOpen]=useState(false);
 const [showAbilityTools,setShowAbilityTools]=useState(false);
 const [showTools,setShowTools]=useState(false),[dice,setDice]=useState<DiceRollRequest|null>(null),[identity,setIdentity]=useState('alice');
 const [inventory,setInventory]=useState<import('../../src/types').Inventory>(()=>({...createEmptyCharacterData('Fixture').inventory,currency:{gold:1,silver:0,copper:0,history:[]}}));
 const [guardData,setGuardData]=useState(()=>createEmptyCharacterData('Guard fixture'));
 const [abilityData,setAbilityData]=useState(()=>createEmptyCharacterData('Ability fixture'));
 const abilityActions=createSheetActions(setAbilityData,false);
 const guardActor=useRef<string|null>(identity),guardCharacter=useRef('fixture-sheet');guardActor.current=identity;
 const guardApply=useGuardedSheetMutation(identity,'fixture-sheet',true,guardActor,guardCharacter,setGuardData);
 const retainedGuard=useRef<(()=>void)|null>(null);
 const [snapshot,setSnapshot]=useState(()=>createEmptyCharacterData('Snapshot base'));
 const [snapshotEnabled,setSnapshotEnabled]=useState(true);
 const [snapshotResult,setSnapshotResult]=useState('');
 const snapshotCommit=useSheetSnapshotCommit(snapshot,updater=>setSnapshot(updater),snapshotEnabled);
 const snapshotBase=useRef<typeof snapshot|null>(null);
 const [animationCount,setAnimationCount]=useState(0),[animationRequest,setAnimationRequest]=useState(0);
 const animation=useRollAnimation(animationRequest,identity);
 const [open,setOpen]=useState(false),[confirm,setConfirm]=useState(false),[confirmed,setConfirmed]=useState(false);
 return <main className="p-4 max-w-lg mx-auto text-slate-100" style={{position:"fixed",inset:0,overflowY:"auto",overflowX:"hidden",height:"100dvh"}}>
  <AtlasModal isOpen={atlasOpen} onClose={()=>setAtlasOpen(false)} selectedLanguages={[]} onToggleLanguage={()=>{}} readonly/><button type="button" onClick={()=>setAtlasOpen(true)}>Abrir Atlas sintético</button>
  <h1 className="text-xl mb-4">Homologação sintética Cosmic UI</h1>
  <button type="button" onClick={()=>setOpen(true)}>Abrir modal</button>
  <p role="status">{confirmed?'Confirmado':'Nenhuma alteração confirmada'}</p>
  <button type="button" onClick={()=>setShowTools(v=>!v)}>Ferramentas de teste</button>
  {showTools&&<><section className="grid grid-cols-2 gap-2 py-3" style={{flexShrink:0}}><button onClick={()=>{retainedGuard.current=()=>guardApply(prev=>({...prev,identity:{...prev.identity,name:'STALE'}}))}}>Reter edição antiga</button><button onClick={()=>retainedGuard.current?.()}>Executar edição antiga</button><button onClick={()=>guardApply(prev=>({...prev,identity:{...prev.identity,name:'CURRENT'}}))}>Editar contexto atual</button><output data-testid="guard-name">{guardData.identity.name}</output><button onClick={()=>{snapshotBase.current=structuredClone(snapshot)}}>Capturar snapshot</button><button onClick={()=>setSnapshot(prev=>({...prev,identity:{...prev.identity,name:'Manual'}}))}>Editar snapshot manualmente</button><button onClick={()=>{const base=snapshotBase.current;if(base){const next={...base,identity:{...base.identity,name:'IA'}};void snapshotCommit(base,next).then(ok=>setSnapshotResult(ok?'confirmado':'rejeitado'))}}}>Aplicar snapshot IA</button><button onClick={()=>setSnapshotEnabled(v=>!v)}>Alternar permissão snapshot</button><output data-testid="snapshot-name">{snapshot.identity.name}</output><output data-testid="snapshot-result">{snapshotResult}</output><button onClick={()=>animation.run(14,()=>{},()=>setAnimationCount(n=>n+1))}>Iniciar animação de teste</button><button onClick={()=>setAnimationRequest(n=>n+1)}>Trocar solicitação</button><button onClick={()=>setIdentity(x=>x==='alice'?'bob':'alice')}>Trocar identidade</button><output data-testid="fixture-account">{identity}</output><output data-testid="animation-count">{animationCount}</output><button onClick={()=>setDice({type:'attribute',name:'Força',value:3,theme:'rose'})}>Rolar atributo sintético</button><button onClick={()=>setDice({type:'skill',name:'Briga',dots:2,theme:'rose'})}>Rolar perícia sintética</button><button onClick={()=>setDice({type:'damage',name:'Fixture',formula:'1d2+10',damageType:'cor'})}>Rolar dano sintético</button><button onClick={()=>setDice({type:'damage',name:'Fixture',formula:'999999d2',damageType:'cor'})}>Rolar fórmula inválida</button></section><DiceRollerModal request={dice} onClose={()=>setDice(null)} rollerIdentity={{name:'Fixture',username:identity}}/><section data-testid="inventory-fixture"><InventoryManager key={identity} preferenceScope={JSON.stringify([identity,'fixture-sheet'])} inventory={inventory} readonly={false} onUpdateInventory={setInventory} onRollDamage={()=>{}}/><output data-testid="inventory-state">{JSON.stringify(inventory.generalItems)}</output><output data-testid="currency-state">{JSON.stringify(inventory.currency)}</output></section><button type="button" onClick={()=>setShowAbilityTools(v=>!v)}>Ferramentas de habilidade</button>{showAbilityTools&&<section data-testid="ability-fixture"><Abilities key={identity} preferenceScope={JSON.stringify([identity,'fixture-sheet'])} data={abilityData.abilities} add={abilityActions.addAbility} update={abilityActions.updateAbility} remove={abilityActions.removeAbility} toggleSelect={abilityActions.toggleAbilitySelect}/><output data-testid="ability-state">{JSON.stringify(abilityData.abilities)}</output></section>}</>}
  <SyncDraftBanner message="Rascunho sintético protegido" payload={{hp:4}} draftCount={2} onRestore={()=>{}} onDiscard={()=>{}}/>
  <Modal isOpen={open} onClose={()=>setOpen(false)} title="Modal de homologação com título longo e adaptável" theme="violet" footer={<button type="button" onClick={()=>setOpen(false)}>Encerrar</button>}>
    <label className="flex flex-col gap-2">Nome de teste<input className="border rounded p-2" defaultValue="Fixture"/></label>
    <button type="button" className="mt-4" onClick={()=>setConfirm(true)}>Abrir confirmação</button>
    {Array.from({length:12},(_,i)=><p key={i} className="py-3">Conteúdo sintético {i+1}</p>)}
  </Modal>
  <ConfirmModal isOpen={confirm} onClose={()=>setConfirm(false)} onConfirm={()=>setConfirmed(true)} title="Confirmação de teste" message="Apenas dados sintéticos."/>
 </main>
}
createRoot(document.getElementById('root')!).render(<Fixture/>);
