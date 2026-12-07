import {useState,useEffect,useLayoutEffect,useRef} from 'react';
import type {CombatEntity,CombatStep,InitiativePrompt} from '../types';
import {DEFAULT_BODY_HEALTH} from '../utils/combatTrackerHelpers';
import type {LocalBattleState} from '../utils/battleOperations';
import {StorageApi} from '../services/storageApi';
import {realtimeSync} from '../services/realtimeSync';
import {getBattlePersistence,subscribeBattlePersistence} from '../services/battlePersistence';
const STORAGE_KEY = 'arcana_battle_tracker_state';
function normalizeEntity(e: any): CombatEntity {
  const history = Array.isArray(e.history) ? e.history.slice(0, 2) : [];
  let steps: CombatStep[] = [];
  if (Array.isArray(e.steps) && e.steps.length > 0) {
    steps = e.steps.slice(0, 2);
  } else if (history.length > 0) {
    steps = [{ fromTick: history[0], toTick: e.currentTick ?? 0 }];
  }
  return {
    ...e,
    history,
    steps,
    health: e.health || DEFAULT_BODY_HEALTH,
    initiative: typeof e.initiative === 'number' ? e.initiative : undefined,
    consecutiveDefenses: typeof e.consecutiveDefenses === 'number' ? e.consecutiveDefenses : 0,
    conditions: Array.isArray(e.conditions) ? e.conditions : [],
    notes: typeof e.notes === 'string' ? e.notes : '',
  };
}
/** Owns combat snapshot hydration, queue, invalidation and recoverable draft actions. */
export function useBattleSync(characterName:string,loggedUsername:string|undefined,isGmView:boolean){
  const [state, setState] = useState<LocalBattleState>(() => {
    let saved:string|null=null;try{saved=localStorage.getItem(STORAGE_KEY)}catch{}
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (typeof parsed.currentTick === 'number' && Array.isArray(parsed.entities)) {
          return {
            currentTick: parsed.currentTick,
            previousTick:
              typeof parsed.previousTick === 'number'
                ? parsed.previousTick
                : Math.max(0, parsed.currentTick - 1),
            minTimespan: Math.max(15, parsed.minTimespan || 15),
            entities: parsed.entities.map(normalizeEntity),
            initiativePrompt: parsed.initiativePrompt ?? null,
          };
        }
      } catch (err) {
        console.error('Error loading battle tracker:', err);
      }
    }
    return {
      currentTick: 0,
      previousTick: 0,
      minTimespan: 15,
      entities: [
        {
          id: 'player-default',
          name: characterName || 'Personagem',
          type: 'player',
          color: '#a855f7',
          currentTick: 0,
          history: [],
          steps: [],
          hp: 20,
          maxHp: 20,
          defaultDelay: 3,
          health: DEFAULT_BODY_HEALTH,
          consecutiveDefenses: 0,
          conditions: [],
        },
        {
          id: 'enemy-sample',
          name: 'Assassino Sombrio',
          type: 'inimigo',
          color: '#f43f5e',
          currentTick: 2,
          history: [0],
          steps: [{ fromTick: 0, toTick: 2 }],
          hp: 14,
          maxHp: 14,
          defaultDelay: 3,
          health: DEFAULT_BODY_HEALTH,
          consecutiveDefenses: 0,
          conditions: [],
        },
      ],
    };
  });
  const [peersCount, setPeersCount] = useState<number>(0);
  const lastSavedJsonRef = useRef<string>(JSON.stringify(state));
  const battleRevision=useRef<string|null>(null);
  const battleActor=loggedUsername??null;
  const actorRef=useRef(battleActor);
  const [battleSaveError,setBattleSaveError]=useState(false);
  const [battleNotice,setBattleNotice]=useState('');
  const [readyActor,setReadyActor]=useState<string|null>(null);
  const ready=Boolean(battleActor&&readyActor===battleActor);
  const remoteRequest=useRef(0);
  const mutationEpoch=useRef(0);
  const battleQueue=getBattlePersistence();
  useLayoutEffect(()=>subscribeBattlePersistence(n=>{if(n.actor!==actorRef.current)return;if((n.status==='saved'||n.status==='cleanup')&&n.revision){battleRevision.current=n.revision;mutationEpoch.current++}setBattleNotice(n.status);setBattleSaveError(['conflict','error','unverified','cleanup'].includes(n.status)||!n.durable&&n.status!=='saved')}),[battleQueue]);
  const [,refreshJournal]=useState(0);
  useEffect(()=>{const onStorage=(e:StorageEvent)=>{if(e.key===null||e.key.startsWith('battle:aurora_outbox_v1:'))refreshJournal(n=>n+1)};window.addEventListener('storage',onStorage);return()=>window.removeEventListener('storage',onStorage)},[]);
  useLayoutEffect(()=>{actorRef.current=battleActor;},[battleActor]);
  const mergeIncomingBattle=(remoteBattle:any)=>{
    if(!remoteBattle||!Array.isArray(remoteBattle.entities))return;
    if(actorRef.current&&battleQueue.pending(actorRef.current,'battle'))return;
    const next:LocalBattleState={currentTick:typeof remoteBattle.currentTick==='number'?remoteBattle.currentTick:0,previousTick:typeof remoteBattle.previousTick==='number'?remoteBattle.previousTick:0,minTimespan:Math.max(15,remoteBattle.minTimespan||15),entities:remoteBattle.entities.map(normalizeEntity),initiativePrompt:remoteBattle.initiativePrompt??null};
    lastSavedJsonRef.current=JSON.stringify(next);setState(next);
  };
  useEffect(()=>{
    const invalidate=()=>{void syncFromServer()};
    const unsubBattle=realtimeSync.onBattleUpdate(invalidate);
    const unsubPrompt=realtimeSync.onInitiativePrompt(invalidate);
    const unsubHealth=realtimeSync.onEntityHealthUpdate(invalidate);
    const handleAuroraPrompt=(ev:Event)=>{
      if(!isGmView||!actorRef.current)return;
      const prompt=(ev as CustomEvent<InitiativePrompt|null>).detail;
      if(prompt===null||prompt?.requestId)setState(prev=>({...prev,initiativePrompt:prompt}));
    };
    window.addEventListener('aurora:request-initiative',handleAuroraPrompt);
    const unsubPeers=realtimeSync.onPeerCountChange(setPeersCount);
    return()=>{unsubBattle();unsubPrompt();unsubHealth();unsubPeers();window.removeEventListener('aurora:request-initiative',handleAuroraPrompt)};
  },[isGmView,battleActor]);

  const syncFromServer=async()=>{
    const actor=actorRef.current;const seq=++remoteRequest.current,epoch=mutationEpoch.current;const snapshot=await StorageApi.getBattleSnapshot();
    if(seq!==remoteRequest.current||epoch!==mutationEpoch.current||actor!==actorRef.current||!actor)return;
    if(!snapshot){setBattleSaveError(true);setReadyActor(actor);return}
    if(battleQueue.pending(actor,'battle')){const draft=battleQueue.active(actor,'battle')?battleQueue.pending(actor,'battle'):null;if(draft){const restored=draft.payload as LocalBattleState;lastSavedJsonRef.current=JSON.stringify(restored);setState(restored)}setBattleSaveError(true);setReadyActor(actor);return}
    battleRevision.current=snapshot.revision;mergeIncomingBattle(snapshot.state);setBattleSaveError(false);setReadyActor(actor);
  };
  useEffect(()=>{setReadyActor(null);battleRevision.current=null;void syncFromServer();return()=>{remoteRequest.current++}},[battleActor,battleQueue]);
  useLayoutEffect(()=>{
    if(!ready||!battleActor)return;
    const json=JSON.stringify(state);if(json===lastSavedJsonRef.current)return;
    if(battleQueue.stage(battleActor,'battle',state,battleRevision.current,true)){mutationEpoch.current++;lastSavedJsonRef.current=json;try{localStorage.setItem(STORAGE_KEY,json)}catch{setBattleSaveError(true)}}
    else setBattleSaveError(true);
  },[state,ready,battleActor,battleQueue]);
  const battleDrafts=battleActor?battleQueue.list(battleActor,'battle'):[];
  const battleDraft=battleDrafts[0]??null;
  useEffect(()=>{const guard=(e:BeforeUnloadEvent)=>{if(battleQueue.hasVolatile()){e.preventDefault();e.returnValue=''}};window.addEventListener('beforeunload',guard);return()=>window.removeEventListener('beforeunload',guard)},[battleQueue]);
  const retryBattle=()=>{
    if(!battleActor)return;
    const draft=battleQueue.restore(battleActor,'battle',battleDraft?.id);
    if(!draft){void syncFromServer();return}
    const restored=draft.payload as LocalBattleState;lastSavedJsonRef.current=JSON.stringify(restored);setState(restored);void battleQueue.flush(battleActor,'battle');
  };
  const discardBattle=()=>{
    if(battleActor&&window.confirm('Descartar o rascunho local do combate?')&&battleQueue.discard(battleActor,'battle',battleDraft?.id)){setBattleSaveError(false);setBattleNotice('');void syncFromServer()}
  };
return {state,setState,peersCount,battleActor,battleSaveError,reportBattleError:()=>setBattleSaveError(true),battleNotice,ready,battleDraft,battleDrafts,battleDraftActive:Boolean(battleActor&&battleQueue.active(battleActor,'battle')),retryBattle,discardBattle};
}
