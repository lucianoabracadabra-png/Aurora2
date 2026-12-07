import {useEnvironmentPosition} from './hooks/useEnvironmentPosition';
import {DeferredDialog} from './components/ui/DeferredDialog';
import {useLegacySession} from './hooks/useLegacySession';
import {canEditSheet,readLocal,writeLocal} from './services/sessionPolicy';
import {SnapshotReview} from './components/ui/SnapshotReview';
import {toSnapshot,type JsonValue} from './utils/snapshotDiff';
import type {Draft} from './services/saveQueue.mjs';
import type {SheetPayload} from './services/sheetPersistence';
import {getBattlePersistence} from './services/battlePersistence';
import {SyncDraftBanner} from './components/ui/SyncDraftBanner';
import {createSheetPersistence,type SyncNotice} from './services/sheetPersistence';
import {FeedbackState} from './components/ui/FeedbackState';
import React, { useState, useEffect, useLayoutEffect, useRef, useMemo, lazy, Suspense } from 'react';
import { initialCharacterData, createEmptyCharacterData } from './initialState';
import { normalizeCharacterData } from './utils/normalizeCharacterData';
import {
  CharacterData,
  Identity as IdentityType,
  Alignment as AlignmentType,
  Personality as PersonalityType,
  Attributes as AttributesType,
  Skills as SkillsType,
  Domains as DomainsType,
  Ability,
  Trait,
  Inventory,
  CampaignCharacter,
  GmModifier,
  CharacterNote,
  BodyHealth,
  CombatEntityType,
  InitiativePrompt,
  RollBucketEntry,
} from './types';
import {
  User,
  Heart,
  Info,
  Sparkles,
  Zap,
  Scale,
  Theater,
  Eye,
} from 'lucide-react';

import { BentoBox } from './components/BentoBox';
import { AnimatedSection } from './components/AnimatedSection';
import { Identity } from './components/Identity';
import { Alignment } from './components/Alignment';
import { Personality } from './components/Personality';
import { Domains } from './components/Domains';
import { NaturezaTracker } from './components/NaturezaTracker';
import { Abilities } from './components/Abilities';
import { Traits } from './components/Traits';
import { DotRating } from './components/DotRating';
import { HealthTracker } from './components/HealthTracker';
import { DiceRollerModal, DiceRollRequest } from './components/DiceRollerModal';
import { InventoryManager } from './components/InventoryManager';
import { GalaxyAuroraBackground } from './components/GalaxyAuroraBackground';
const UserGuideModal=lazy(()=>import('./components/UserGuideModal').then(m=>({default:m.UserGuideModal})));
const FocusExpModal=lazy(()=>import('./components/FocusExpModal').then(m=>({default:m.FocusExpModal})));
import { Spiritus } from './components/Spiritus';
import { AttributeInput } from './components/AttributeInput';
import { CustomSkillsSection } from './components/CustomSkillsSection';
import { StatIntersectionBox } from './components/StatIntersectionBox';
import { GmRosterBar } from './components/GmRosterBar';

import { AuthModal } from './components/AuthModal';
import { DeleteCharacterModal } from './components/DeleteCharacterModal';
const AuroraAssistant=lazy(()=>import('./components/AuroraAssistant').then(m=>({default:m.AuroraAssistant})));
import { GmModifierModal } from './components/GmModifierModal';
const NotesModal=lazy(()=>import('./components/NotesModal').then(m=>({default:m.NotesModal})));
import { ModifierDetailsModal } from './components/ModifierDetailsModal';
import { FloatingNotesWidget } from './components/FloatingNotesWidget';
const RestModal=lazy(()=>import('./components/RestModal').then(m=>({default:m.RestModal})));
const RollBucketModal=lazy(()=>import('./components/RollBucketModal').then(m=>({default:m.RollBucketModal})));
import {
  BottomNav,
  BottomNavSteps,
  BtNavTab,
  NavTab,
  SHEET_STOPS_BY_TAB,
  getBtStopsByTab,
} from './components/BottomNav';
import { InitiativePromptModal } from './components/InitiativePromptModal';
import {
  smoothScrollToElement,
  triggerAnchorHighlight,
  observeSnapArrivalHighlights,
  SnapHighlightObserverHandle,
} from './utils/smoothScroll';
import {
  createDefaultBodyHealth,
  extractCombatProfile,
  normalizeEntityHandle,
} from './utils/combatTrackerHelpers';
import { InitiativeRollResult } from './utils/diceEngine';
import { StorageApi, CharacterSummary, AuthSession } from './services/storageApi';
import { realtimeSync } from './services/realtimeSync';

const SHEET_MAJOR_BLOCKS = [
  'identidade',
  'vantagens',
  'personalidade',
  'dominios',
  'spiritus',
  'fisico',
  'mental',
  'social',
  'natureza',
  'hp',
  'equipamentos',
  'hab-especiais',
] as const;

const BattleTrackerEnvironment=lazy(()=>import('./components/BattleTrackerEnvironment').then(m=>({default:m.BattleTrackerEnvironment})));

export default function App() {
  const [isEditing, setIsEditing] = useState(false);
  const isEditingRef = useRef(isEditing);
  useEffect(() => {
    isEditingRef.current = isEditing;
  }, [isEditing]);

  const [isAuroraOpen, setIsAuroraOpen] = useState(false);
  const {authSession,setAuthSession,isGmView,setIsGmView}=useLegacySession();

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'player' | 'gm' | 'register'>('player');
  const [characterToDelete, setCharacterToDelete] = useState<CampaignCharacter | null>(null);
  const [availableCharacters, setAvailableCharacters] = useState<CharacterSummary[]>([]);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('saved');
  const [syncStatus, setSyncStatus] = useState<'conectado' | 'carregando' | 'salvando' | 'atualizando' | 'erro'>('conectado');

  const [campaignCharacters, setCampaignCharacters] = useState<CampaignCharacter[]>(() => {
    const saved = readLocal('arcana_campaign_characters');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // If previous cache only has old deleted characters, discard it
          const hasOldSeeds = parsed.some((c: any) => c.id === 'char-elias' || c.id === 'char-valerius');
          if (!hasOldSeeds) {
            return parsed.map((c: any) => ({
              ...c,
              data: normalizeCharacterData(c.data)
            }));
          }
        }
      } catch (e) {
        console.error('Error loading campaign characters:', e);
      }
    }

    return [
      {
        id: 'char-jose',
        username: 'jose',
        name: 'Jose',
        color: '#a855f7',
        data: createEmptyCharacterData('Jose', '#a855f7')
      },
      {
        id: 'char-breno',
        username: 'breno',
        name: 'Breno',
        color: '#06b6d4',
        data: createEmptyCharacterData('Breno', '#06b6d4')
      },
      {
        id: 'char-lucas',
        username: 'lucas',
        name: 'Lucas',
        color: '#10b981',
        data: createEmptyCharacterData('Lucas', '#10b981')
      },
      {
        id: 'char-gabo',
        username: 'gabo',
        name: 'Gabo',
        color: '#f59e0b',
        data: createEmptyCharacterData('Gabo', '#f59e0b')
      },
      {
        id: 'char-kami',
        username: 'kami',
        name: 'Kami',
        color: '#ec4899',
        data: createEmptyCharacterData('Kami', '#ec4899')
      }
    ];
  });

  const [activeCharacterId, setActiveCharacterId] = useState<string>(() => {
    if(authSession?.role==='player')return `char-${authSession.username}`;
    const saved = readLocal('arcana_active_character_id');
    if (saved && saved !== 'char-elias' && saved !== 'char-valerius' && saved !== 'char-kaelen') {
      return saved;
    }
    return 'char-jose';
  });

  const activeChar = campaignCharacters.find((c) => c.id === activeCharacterId) || campaignCharacters[0];
  const [data, setData] = useState<CharacterData>(() => activeChar?.data || initialCharacterData);

  const loadedCharacterIdRef = useRef<string>(activeCharacterId);
  const lastSavedJsonRef = useRef<string>(JSON.stringify(data));
  const isInitialMountRef = useRef<boolean>(true);
  const revisions=useRef(new Map<string,string>());
  const actorRef=useRef<string|null>(authSession?.username??null);
  const requestSeq=useRef(0);
  const rosterReadSeq=useRef(0);
  const mutationEpoch=useRef(0);
  const [switching,setSwitching]=useState(false);
  const [draftNotice,setDraftNotice]=useState<SyncNotice|null>(null);
  const persistenceRef=useRef<ReturnType<typeof createSheetPersistence>|null>(null);
  if(!persistenceRef.current)persistenceRef.current=createSheetPersistence(n=>{if(n.actor!==actorRef.current)return;if((n.status==='saved'||n.status==='cleanup')&&n.revision){revisions.current.set(n.entity,n.revision);mutationEpoch.current++}if(loadedCharacterIdRef.current!==`char-${n.entity}`)return;setDraftNotice(n);setSaveStatus(n.status==='saved'?'saved':n.status==='pending'||n.status==='saving'?'saving':'error');setSyncStatus(n.status==='saved'?'conectado':n.status==='saving'||n.status==='pending'?'salvando':'erro');});
  const persistence=persistenceRef.current;
  const battlePersistence=getBattlePersistence();
  const [,refreshJournal]=useState(0);
  useEffect(()=>{const onStorage=(e:StorageEvent)=>{if(e.key===null||e.key.startsWith('sheet:aurora_outbox_v1:'))refreshJournal(n=>n+1)};window.addEventListener('storage',onStorage);return()=>window.removeEventListener('storage',onStorage)},[]);
  useLayoutEffect(()=>{actorRef.current=authSession?.username??null;persistence.setActor(actorRef.current);battlePersistence.setActor(actorRef.current)},[authSession?.username,persistence,battlePersistence]);
  const hasDraft=(username:string)=>Boolean(actorRef.current&&persistence.pending(actorRef.current,username));

  // O Fetch Inicial: 1 única chamada REST para carregar o estado das fichas
  const loadCharactersFromFileSystem = async (silent = false) => {
    try {
      setSyncStatus('carregando');
      const loadSeq=requestSeq.current;
      const readSeq=++rosterReadSeq.current;
      const epoch=mutationEpoch.current;
      const loadActor=actorRef.current;
      const fullList = await StorageApi.getAllFullCharacters();
      if(loadSeq!==requestSeq.current||loadActor!==actorRef.current||readSeq!==rosterReadSeq.current||epoch!==mutationEpoch.current||!loadedCharacterIdRef.current)return;
      if (fullList.length > 0) {
        const fullCharacters: CampaignCharacter[] = fullList.map((item) => ({
          id: item.id || `char-${item.username}`,
          username: item.username,
          name: item.name,
          avatarUrl: item.avatarUrl,
          color: item.color,
          data: normalizeCharacterData(item.data)
        }));

        setCampaignCharacters(prev=>{const merged=fullCharacters.map(next=>hasDraft(next.username)?prev.find(p=>p.id===next.id)??next:next);return [...merged,...prev.filter(ch=>hasDraft(ch.username)&&!merged.some(n=>n.id===ch.id))]});
        setAvailableCharacters(fullCharacters.map((c) => ({
          id: c.id,
          username: c.username,
          name: c.name,
          avatarUrl: c.avatarUrl,
          color: c.color
        })));

        // Sincroniza a ficha ativa na tela sem disparar novos fetches
        const currentActiveUsername = loadedCharacterIdRef.current.replace(/^char-/, '');
        if(hasDraft(currentActiveUsername)){setSyncStatus('erro');return}
        const currentExists = fullCharacters.some((c) => c.username === currentActiveUsername);
        if (!currentExists && fullCharacters.length > 0) {
          const nextChar = fullCharacters.find(ch=>ch.username===actorRef.current)??fullCharacters[0];
          setActiveCharacterId(nextChar.id);
          loadedCharacterIdRef.current = nextChar.id;
          lastSavedJsonRef.current = JSON.stringify(nextChar.data);
          const source=fullList.find(item=>item.username===nextChar.username);if(source?.revision)revisions.current.set(source.username,source.revision);else if(nextChar.username)revisions.current.delete(nextChar.username);
          setData(nextChar.data);
        } else {
          const currentMatch = fullCharacters.find((c) => c.id === loadedCharacterIdRef.current || c.username === currentActiveUsername);
          if (currentMatch) {
            const serverJson = JSON.stringify(currentMatch.data);
            if (isInitialMountRef.current || !isEditingRef.current) {
              const source=fullList.find(item=>item.username===currentMatch.username);
              if(source?.revision)revisions.current.set(source.username,source.revision);else if(currentMatch.username)revisions.current.delete(currentMatch.username);
              if (serverJson !== lastSavedJsonRef.current) {
                lastSavedJsonRef.current = serverJson;
                setData(currentMatch.data);
              }
            }
          }
        }
      }
      setSyncStatus(fullList.some(item=>item.username===loadedCharacterIdRef.current.replace(/^char-/,'')&&item.revision)?'conectado':'erro');
    } catch (err) {
      if (!silent) {
        console.warn('Initial single REST fetch error, using local cache:', err);
      }
      setSyncStatus('erro');
    } finally {
      if (isInitialMountRef.current) {
        isInitialMountRef.current = false;
      }

    }
  };

  // Puxa e preenche com precisão a ficha do username selecionado diretamente do Supabase
  const selectAndLoadCharacter = async (username: string, preloadedData?: any) => {
    const cleanUser = username.toLowerCase().trim().replace(/[^a-z0-9_-]/g, '');
    if (!cleanUser) return;
    const charId = `char-${cleanUser}`;

    const sequence=++requestSeq.current;
    setDiceRollRequest(null);
    const actor=actorRef.current;
    if(actor)persistence.flushActor(actor);
    setSwitching(true);setDraftNotice(null);
    setActiveCharacterId(charId);
    loadedCharacterIdRef.current = '';
    try{localStorage.setItem('arcana_active_character_id', charId)}catch{}

    // Se recebemos dados pré-carregados (ex: payload do login), aplica imediatamente para resposta visual instantânea
    if (preloadedData) {
      const normalized = normalizeCharacterData(preloadedData);
      lastSavedJsonRef.current = JSON.stringify(normalized);
      setData(normalized);
    } else {
      const inMemoryMatch = campaignCharacters.find((c) => c.id === charId || c.username === cleanUser);
      if (inMemoryMatch && inMemoryMatch.data) {
        lastSavedJsonRef.current = JSON.stringify(inMemoryMatch.data);
        setData(inMemoryMatch.data);
      }
    }

    // SEMPRE puxa a versão autoritativa e fresca do servidor para o username selecionado
    try {
      setSaveStatus('idle');
      setSyncStatus('carregando');
      const res = await StorageApi.getCharacter(cleanUser, true);
      if(sequence!==requestSeq.current)return;
      if(res.revision&&!hasDraft(cleanUser))revisions.current.set(cleanUser,res.revision);else if(!hasDraft(cleanUser))revisions.current.delete(cleanUser);
      if (res && res.character) {
        const pending=actor&&persistence.active(actor,cleanUser)?persistence.pending(actor,cleanUser):null;
        const freshNormalized = normalizeCharacterData(pending?.payload.data??res.character);
        const freshJson = JSON.stringify(freshNormalized);

        loadedCharacterIdRef.current = charId;
        lastSavedJsonRef.current = freshJson;
        setData(freshNormalized);
        if(hasDraft(cleanUser))setSyncStatus('erro');

        setCampaignCharacters((prev) => {
          const idx = prev.findIndex((c) => c.id === charId || c.username === cleanUser);
          const updatedItem: CampaignCharacter = {
            id: charId,
            username: cleanUser,
            name: res.name || freshNormalized.identity?.name || cleanUser,
            color: res.color || '#a855f7',
            avatarUrl: freshNormalized.identity?.avatarUrl,
            data: freshNormalized
          };
          let nextList: CampaignCharacter[];
          if (idx >= 0) {
            nextList = [...prev];
            nextList[idx] = updatedItem;
          } else {
            nextList = [...prev, updatedItem];
          }
          try {
            localStorage.setItem('arcana_campaign_characters', JSON.stringify(nextList));
          } catch {}
          return nextList;
        });

        isInitialMountRef.current=false;
        setSyncStatus(hasDraft(cleanUser)||!res.revision?'erro':'conectado');
      }
    } catch (err) {
      if(sequence!==requestSeq.current)return;
      console.error(`[App:selectAndLoadCharacter:ERROR] Falha ao puxar ficha para "${cleanUser}":`, err);
      setSyncStatus('erro');
    } finally {if(sequence===requestSeq.current)setSwitching(false)}
  };

  // O Fetch Inicial (1 chamada REST) e Canal Realtime (1 conexão WebSocket permanente)
  useEffect(() => {
    loadCharactersFromFileSystem();
    realtimeSync.init();

    const unsubSheet=realtimeSync.onSheetUpdate(msg=>{
      const user=msg.username, actor=actorRef.current, seq=requestSeq.current, epoch=mutationEpoch.current;
      if(!actor||hasDraft(user))return;
      // Verify against database; never use peer data as authoritative revision.
      void StorageApi.getCharacter(user,true).then(res=>{
        if(actor!==actorRef.current||seq!==requestSeq.current||epoch!==mutationEpoch.current||hasDraft(user)||!res.revision)return;
        if(loadedCharacterIdRef.current===`char-${user}`&&isEditingRef.current)return;
        const fresh=normalizeCharacterData(res.character);
        revisions.current.set(user,res.revision);
        const item={id:`char-${user}`,username:user,name:res.name,color:res.color,avatarUrl:fresh.identity?.avatarUrl,data:fresh};
        setCampaignCharacters(prev=>prev.some(x=>x.id===item.id)?prev.map(x=>x.id===item.id?item:x):[...prev,item]);
        if(loadedCharacterIdRef.current===item.id){lastSavedJsonRef.current=JSON.stringify(fresh);setData(fresh);setSyncStatus('conectado')}
      }).catch(()=>{if(actor===actorRef.current)setSyncStatus('erro')});
    });

    const unsubHealth = realtimeSync.onEntityHealthUpdate((msg) => {
      if (!msg?.entityId || !msg?.health) return;
      if (activeEnvironmentRef.current !== 'sheet' || isEditingRef.current) return;
      const activeUser = normalizeEntityHandle(loadedCharacterIdRef.current.replace(/^char-/, ''));
      if (!activeUser||hasDraft(activeUser)) return;
      const normalizedEntityId = normalizeEntityHandle(msg.entityId);
      if (
        normalizedEntityId === `player-${activeUser}` ||
        normalizedEntityId === `player${activeUser}` ||
        normalizedEntityId === activeUser
      ) {
        const actor=actorRef.current,seq=requestSeq.current;void StorageApi.getBattleSnapshot().then(snapshot=>{
          if(!snapshot||actor!==actorRef.current||seq!==requestSeq.current||hasDraft(activeUser)||isEditingRef.current||activeEnvironmentRef.current!=='sheet')return;
          const entity=snapshot.state.entities.find(e=>e.id===msg.entityId);
          if(entity?.health&&JSON.stringify(entity.health)===JSON.stringify(msg.health))setData(prev=>({...prev,health:entity.health!}));
        });
      }
    });

    const unsubDelete = realtimeSync.onDeleteSheet(({ username }) => {
      setCampaignCharacters((prev) => prev.filter((c) => c.id !== `char-${username}`));
      setAvailableCharacters((prev) => prev.filter((c) => c.username !== username));
    });

    return () => {
      unsubSheet();
      unsubHealth();
      unsubDelete();
      realtimeSync.cleanup();
    };
  }, []);

  // Permissão RLS: Game Master pode editar qualquer ficha. Jogador só pode editar a sua própria!
  const currentEntity=activeCharacterId.replace(/^char-/,'');
  const sheetDrafts=authSession?persistence.list(authSession.username,currentEntity):[];
  const currentDraft=sheetDrafts[0]??null;
  const [reviewDraft,setReviewDraft]=useState<Draft<SheetPayload>|null>(null);
  const reviewActor=reviewDraft?.actor;
  const reviewEntity=reviewDraft?.entity;
  const requiresRecovery=Boolean(currentDraft&&authSession&&!persistence.active(authSession.username,currentEntity));
  const canAccessActiveCharacter = Boolean(
    !switching&&loadedCharacterIdRef.current===activeCharacterId&&canEditSheet(authSession,isGmView,activeChar?.username)
  );

  const canEditActiveCharacter=canAccessActiveCharacter&&!requiresRecovery&&!reviewDraft;
  useEffect(()=>{if(reviewDraft&&(reviewActor!==authSession?.username||reviewEntity!==currentEntity))setReviewDraft(null)},[reviewActor,reviewEntity,authSession?.username,currentEntity]);
  const reviewLocal=useMemo(()=>reviewDraft?toSnapshot({data:normalizeCharacterData(JSON.parse(JSON.stringify(reviewDraft.payload.data))),color:reviewDraft.payload.color??'#a855f7'}):null,[reviewDraft]);
  const readReviewRemote=async()=>{if(!reviewDraft||!canAccessActiveCharacter)throw Error('Ficha não autorizada.');const remote=await StorageApi.getCharacter(reviewDraft.entity,true);if(!remote.revision)throw Error('Revisão indisponível');return {payload:toSnapshot({data:normalizeCharacterData(remote.character),color:remote.color}),revision:remote.revision}};
  const applyReview=async(merged:JsonValue,revision:string)=>{
   if(!reviewDraft||!authSession||!canAccessActiveCharacter||actorRef.current!==reviewDraft.actor||loadedCharacterIdRef.current!==`char-${reviewDraft.entity}`)throw Error('A sessão ou ficha mudou. Abra a revisão novamente.');
   const result=merged as unknown as {data:CharacterData;color:string};
   const normalized=normalizeCharacterData(result.data);
   const next=persistence.reconcile(authSession.username,reviewDraft.entity,reviewDraft,{data:normalized,color:result.color,name:normalized.identity.name,isGm:authSession.role==='gamemaster'&&isGmView},revision);
   if(!next)throw Error('Rascunho alterado, gravação em curso ou armazenamento indisponível. Exporte o rascunho e tente novamente.');
   mutationEpoch.current++;lastSavedJsonRef.current=JSON.stringify(normalized);setData(normalized);setIsEditing(false);setReviewDraft(null);
   setCampaignCharacters(prev=>prev.map(ch=>ch.id===activeCharacterId?{...ch,data:normalized,name:normalized.identity.name,color:result.color,avatarUrl:normalized.identity.avatarUrl}:ch));
   await persistence.flush(authSession.username,reviewDraft.entity);
  };
  // Trava automaticamente o modo de edição se o usuário selecionar a ficha de outro jogador
  useEffect(() => {
    if (!canEditActiveCharacter && isEditing) {
      setIsEditing(false);
    }
  }, [activeCharacterId, canEditActiveCharacter]);

  // Durable per-character outbox: no timer cancellation on character switch.
  useLayoutEffect(()=>{
    if(isInitialMountRef.current||!canAccessActiveCharacter||!authSession||loadedCharacterIdRef.current!==activeCharacterId)return;
    const entity=activeCharacterId.replace(/^char-/,'');
    const json=JSON.stringify(data);
    if(json===lastSavedJsonRef.current)return;
    const ok=persistence.stage(authSession.username,entity,{data,color:activeChar?.color,name:data.identity?.name,isGm:authSession.role==='gamemaster'&&isGmView},revisions.current.get(entity)??null,true);
    if(!ok){setSyncStatus('erro');return;}
    mutationEpoch.current++;
    lastSavedJsonRef.current=json;
    setCampaignCharacters(prev=>prev.map(ch=>ch.id===activeCharacterId?{...ch,data,name:data.identity?.name||ch.name,avatarUrl:data.identity?.avatarUrl}:ch));
  },[data,activeCharacterId,canAccessActiveCharacter,authSession,isGmView,persistence]);
  useEffect(()=>{const guard=(event:BeforeUnloadEvent)=>{if(persistence.hasVolatile()||battlePersistence.hasVolatile()){event.preventDefault();event.returnValue=''}};window.addEventListener('beforeunload',guard);return()=>window.removeEventListener('beforeunload',guard)},[persistence,battlePersistence]);
  const restoreCurrentDraft=()=>{
    if(!authSession||!canAccessActiveCharacter)return;
    const entity=activeCharacterId.replace(/^char-/,'');const d=persistence.restore(authSession.username,entity,currentDraft?.id);
    if(!d)return;
    const restored=normalizeCharacterData(d.payload.data);lastSavedJsonRef.current=JSON.stringify(restored);setData(restored);setSyncStatus('erro');
    // Explicit retry retains the original revision and never silently rebases.
    void persistence.flush(authSession.username,entity);
  };
  const discardCurrentDraft=()=>{
    if(!authSession||!canAccessActiveCharacter||!window.confirm('Descartar o rascunho local? Esta ação não pode ser desfeita.'))return;
    if(persistence.discard(authSession.username,activeCharacterId.replace(/^char-/,''),currentDraft?.id))void selectAndLoadCharacter(activeCharacterId.replace(/^char-/,''));
  };

  // Handler for adding a new character directly to disk
  const handleAddCampaignCharacter = async (
    name: string,
    role?: string,
    color?: string,
    username?: string,
    password?: string
  ) => {
    const safeUser = username || name.toLowerCase().replace(/[^a-z0-9_-]/g, '') || `char_${Date.now()}`;
    const newId = `char-${safeUser}`;
    const emptyData = createEmptyCharacterData(name, color || '#06b6d4');

    try {
      setSaveStatus('saving');
      const res = await StorageApi.register({
        username: safeUser,
        password: password || '1',
        name,
        role: role || '',
        color: color || '#06b6d4',
        characterData: emptyData,
      });

      const newChar: CampaignCharacter = {
        id: newId,
        username: safeUser,
        name,
        color: color || '#06b6d4',
        data: normalizeCharacterData(res.character || emptyData)
      };

      setCampaignCharacters((prev) => [...prev.filter((c) => c.id !== newId), newChar]);
      setActiveCharacterId(newId);
      loadedCharacterIdRef.current = newId;
      lastSavedJsonRef.current = JSON.stringify(newChar.data);
      setData(newChar.data);
      setSaveStatus('saved');
      loadCharactersFromFileSystem();
    } catch (err: any) {
      console.warn('Fallback creating character:', err);
      const fallbackChar: CampaignCharacter = {
        id: newId,
        username: safeUser,
        name,
        color: color || '#06b6d4',
        data: emptyData
      };
      setCampaignCharacters((prev) => [...prev.filter((c) => c.id !== newId), fallbackChar]);
      setActiveCharacterId(newId);
      loadedCharacterIdRef.current = newId;
      lastSavedJsonRef.current = JSON.stringify(emptyData);
      setData(fallbackChar.data);
      setSaveStatus('saved');
    }
  };

  // Handler for deleting a character file with GM password 'saidaquiburro'
  const handleConfirmDeleteCharacter = async (username: string, gmPassword: string) => {
    await StorageApi.deleteCharacterByGm(username, gmPassword);
    const targetId = `char-${username}`;

    setCampaignCharacters((prev) => {
      const remaining = prev.filter((c) => c.id !== targetId);
      if (remaining.length > 0 && activeCharacterId === targetId) {
        setActiveCharacterId(remaining[0].id);
        setData(remaining[0].data);
      }
      return remaining;
    });

    loadCharactersFromFileSystem();
  };

  // Toggle GM View - prompts for password 'saidaquiburro' if not yet authenticated as GM
  const handleToggleGmView = () => {
    if (!isGmView) {
      if (authSession?.role !== 'gamemaster') {
        setAuthModalTab('gm');
        setIsAuthModalOpen(true);
        return;
      }
      setIsGmView(true);
    } else {
      setIsGmView(false);
    }
  };

  // Handle successful login from modal or initial screen
  const handleLoginSuccess = (
    newSession: { role: 'player' | 'gamemaster'; username: string; name: string; color?: string },
    characterData?: any
  ) => {
    revisions.current.clear();setIsEditing(false);setReviewDraft(null);
    actorRef.current=newSession.username;persistence.setActor(newSession.username);battlePersistence.setActor(newSession.username);
    setAuthSession(newSession);

    if (newSession.role === 'gamemaster') {
      setIsGmView(true);
      const currentUsername = activeCharacterId.replace(/^char-/, '') || 'jose';
      void selectAndLoadCharacter(currentUsername).then(()=>loadCharactersFromFileSystem());
    } else {
      setIsGmView(false);
      selectAndLoadCharacter(newSession.username, characterData);
    }
  };

  // Desconectar / Sair da conta (limpa o cache e volta para a tela inicial de login)
  const handleLogout = () => {
    if((persistence.hasVolatile()||battlePersistence.hasVolatile())&&!window.confirm('Há rascunhos sem confirmação local. Deseja sair mesmo assim?'))return;
    requestSeq.current++;persistence.setActor(null);battlePersistence.setActor(null);actorRef.current=null;setDraftNotice(null);setSwitching(false);
    revisions.current.clear();setIsEditing(false);setReviewDraft(null);setDiceRollRequest(null);writeLocal('arcana_auth_session',null);
    setAuthSession(null);
    setIsGmView(false);
    setIsAuthModalOpen(false);
  };
  const [isIdentityExpanded, setIsIdentityExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<NavTab>('profile');
  const [btActiveTab, setBtActiveTab] = useState<BtNavTab>('combat');
  const [navSubSteps, setNavSubSteps] = useState<BottomNavSteps>({
    profile: 0,
    stats: 0,
    inventory: 0,
    magic: 0,
    btCombat: 0,
    btTactical: 0,
  });
  const [navToast, setNavToast] = useState<{ label: string; badgeClass: string } | null>(null);
  const navToastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const programmaticScrollUntilRef = useRef<number>(0);
  const sheetSnapObserverRef = useRef<SnapHighlightObserverHandle | null>(null);
  const [diceRollRequest, setDiceRollRequest] = useState<DiceRollRequest | null>(null);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [guideInitialTab, setGuideInitialTab] = useState<'systemic' | 'mechanics' | 'crafting'>('systemic');
  const [isFocusExpModalOpen, setIsFocusExpModalOpen] = useState(false);
  const [showDamageBreakdownOverlay, setShowDamageBreakdownOverlay] = useState(false);
  const [activeEnvironment, setActiveEnvironment] = useState<'sheet' | 'battleTracker'>('sheet');
  const activeEnvironmentRef = useRef(activeEnvironment);
  const captureEnvironmentPosition=useEnvironmentPosition(authSession?.username,activeCharacterId,activeEnvironment,()=>{programmaticScrollUntilRef.current=Date.now()+950});
  useEffect(() => {
    activeEnvironmentRef.current = activeEnvironment;
  }, [activeEnvironment]);
  const [sheetInitPrompt, setSheetInitPrompt] = useState<InitiativePrompt | null>(null);
  const [dismissedSheetInitId, setDismissedSheetInitId] = useState<string | null>(null);
  const [gmModifierTarget, setGmModifierTarget] = useState<{
    name: string;
    type: string;
  } | null>(null);
  const [activeViewerModifier, setActiveViewerModifier] = useState<{
    name: string;
    type?: string;
    modifier: GmModifier;
  } | null>(null);
  const [isNotesModalOpen, setIsNotesModalOpen] = useState(false);
  const [modalInitialNoteId, setModalInitialNoteId] = useState<string | null>(null);
  const [isRestModalOpen, setIsRestModalOpen] = useState(false);
  const [isRollBucketOpen, setIsRollBucketOpen] = useState(false);
  useEffect(()=>{setIsGuideOpen(false);setIsFocusExpModalOpen(false);setIsAuroraOpen(false);setIsNotesModalOpen(false);setModalInitialNoteId(null);setIsRestModalOpen(false);setIsRollBucketOpen(false);setGmModifierTarget(null);setActiveViewerModifier(null)},[authSession?.username,activeCharacterId]);
  const [rollBucketEntries, setRollBucketEntries] = useState<RollBucketEntry[]>([]);
  const [rollBucketVisibleSheets, setRollBucketVisibleSheets] = useState<string[] | null>(null);

  useEffect(() => {
    let active = true;
    StorageApi.getRollBucket()
      .then((entries) => {
        if (active && Array.isArray(entries)) {
          setRollBucketEntries(entries.slice(0, 80));
        }
      })
      .catch(() => {});

    StorageApi.getRollBucketConfig()
      .then((keys) => {
        if (active) {
          setRollBucketVisibleSheets(keys);
        }
      })
      .catch(() => {});

    const appendRoll = (entry: RollBucketEntry) => {
      if (!active || !entry?.id) return;
      setRollBucketEntries((prev) =>
        [entry, ...prev.filter((r) => r.id !== entry.id)].slice(0, 80)
      );
    };

    const applyConfig = (keys: string[] | null) => {
      if (!active) return;
      setRollBucketVisibleSheets(keys);
    };

    const unsubAdded = realtimeSync.onRollAdded(appendRoll);
    const unsubConfig = realtimeSync.onRollConfigUpdate(applyConfig);
    const onLocalAdded = (ev: Event) => {
      const detail = (ev as CustomEvent<RollBucketEntry>).detail;
      if (detail) appendRoll(detail);
    };
    const onLocalConfig = (ev: Event) => {
      const detail = (ev as CustomEvent<string[] | null>).detail;
      applyConfig(detail ?? null);
    };

    window.addEventListener('aurora:roll-added', onLocalAdded as EventListener);
    window.addEventListener('aurora:roll-config-updated', onLocalConfig as EventListener);

    return () => {
      active = false;
      unsubAdded();
      unsubConfig();
      window.removeEventListener('aurora:roll-added', onLocalAdded as EventListener);
      window.removeEventListener('aurora:roll-config-updated', onLocalConfig as EventListener);
    };
  }, []);

  const rollBucketSheets = useMemo(
    () => [
      ...campaignCharacters.map((c) => ({
        key: c.username.toLowerCase(),
        label: c.data?.identity?.name || c.name || c.username,
        color: c.color,
      })),
      { key: '__gm__', label: 'Mestre', color: '#f59e0b' },
    ],
    [campaignCharacters]
  );

  const sheetCombatProfile = useMemo(() => extractCombatProfile(data), [data]);
  const sheetPlayerHandle = useMemo(
    () => normalizeEntityHandle(authSession?.username || data.identity?.name) || 'default',
    [authSession?.username, data.identity?.name]
  );
  const sheetPlayerEntityId = `player-${sheetPlayerHandle}`;

  const showSheetInitModal =
    authSession?.role==='player' &&
    activeEnvironment === 'sheet' &&
    !isGmView &&
    Boolean(sheetInitPrompt) &&
    !(sheetInitPrompt?.completedEntityIds || []).includes(sheetPlayerEntityId) &&
    dismissedSheetInitId !== sheetInitPrompt?.requestId;

  useEffect(() => {
    if (!authSession) return;
    let active = true;

    let readSequence=0;
    const refreshPrompt=async()=>{const seq=++readSequence;try{const snapshot=await StorageApi.getBattleSnapshot();if(active&&seq===readSequence&&snapshot)setSheetInitPrompt(snapshot.state.initiativePrompt??null)}catch{}};
    void refreshPrompt();
    const unsubInit=realtimeSync.onInitiativePrompt(()=>void refreshPrompt());
    const unsubBattle=realtimeSync.onBattleUpdate(()=>void refreshPrompt());

    const handleAuroraInitEvent = async (ev: Event) => {
      const prompt = (ev as CustomEvent<InitiativePrompt | null>).detail;
      if (activeEnvironmentRef.current === 'sheet') {
        try {
          if(!authSession?.username||authSession.role!=='gamemaster'||!isGmView)return;
          const snap=await StorageApi.getBattleSnapshot();if(!snap)throw new Error('Revisão indisponível');
          const result=await StorageApi.saveBattleRevision({...snap.state,initiativePrompt:prompt},authSession.username,snap.revision);
          if(!result.success)throw new Error('Conflito ou falha na iniciativa');
          if(active)setSheetInitPrompt(prompt);
        } catch (err) {
          console.error('Failed to persist sheet-side initiative prompt:', err);
        }
      }
    };

    window.addEventListener('aurora:request-initiative', handleAuroraInitEvent as EventListener);

    return () => {
      active = false;
      unsubInit();
      unsubBattle();
      window.removeEventListener('aurora:request-initiative', handleAuroraInitEvent as EventListener);
    };
  }, [Boolean(authSession), authSession?.username, isGmView]);

  const handleSubmitSheetInitiativeRoll = async (result: InitiativeRollResult) => {
    try {
      if(!authSession?.username||authSession.role!=='player')throw new Error('Sessão de jogador necessária');
      const snap=await StorageApi.getBattleSnapshot();if(!snap)throw new Error('Revisão indisponível');
      const current=snap.state;
      if(!current.initiativePrompt||current.initiativePrompt.requestId!==sheetInitPrompt?.requestId)throw new Error('Chamado de iniciativa alterado');
      const baseEntities = Array.isArray(current?.entities) ? current.entities : [];
      const existingMatch = baseEntities.find(
        (e) =>
          e.id === sheetPlayerEntityId && e.type==='player'
      );
      const targetId = existingMatch?.id || sheetPlayerEntityId;
      if(!existingMatch&&baseEntities.some(e=>e.id===targetId))throw Error('Identificador de combatente em conflito');

      const updatedEntities = existingMatch
        ? baseEntities.map((e) =>
            e.id === targetId ? { ...e, initiative: result.totalInitiative } : e
          )
        : [
            ...baseEntities,
            {
              id: targetId,
              name: data.identity?.name || authSession?.username || 'Personagem',
              type: 'player' as CombatEntityType,
              color: '#a855f7',
              currentTick: current?.currentTick ?? 0,
              history: [],
              steps: [],
              hp: 20,
              maxHp: 20,
              defaultDelay: 3,
              initiative: result.totalInitiative,
              consecutiveDefenses: 0,
              conditions: [],
              health: data.health || createDefaultBodyHealth(),
            },
          ];

      const completed = Array.from(
        new Set([...(current.initiativePrompt?.completedEntityIds || []), targetId])
      );
      if(current.initiativePrompt.completedEntityIds?.includes(targetId))return;
      const nextPrompt={...current.initiativePrompt,completedEntityIds:completed};
      const committed=await StorageApi.saveBattleRevision({...current,entities:updatedEntities,initiativePrompt:nextPrompt},authSession.username,snap.revision);
      if(!committed.success)throw new Error('Conflito ou falha ao confirmar iniciativa');
      setSheetInitPrompt(nextPrompt);

      void StorageApi.addRollToBucket({
        rollerName: data.identity?.name || authSession?.name || authSession?.username || 'Personagem',
        rollerUsername: authSession?.username,
        rollerColor: activeChar?.color || '#a855f7',
        isGm: false,
        rollKind: 'initiative',
        testTitle: 'Iniciativa',
        formula: `Base ${result.baseInit} + ${result.initialCount}d10`,
        condition:
          result.advantageDice > 0
            ? 'vantagem'
            : result.advantageDice < 0
            ? 'desvantagem'
            : 'normal',
        diceFaces: [
          ...result.baseDice.map((d) => ({ val: d.val, isDiscarded: d.discarded })),
          ...result.explosionRolls.map((val) => ({ val, isExplosion: true })),
        ],
        totalValue: result.totalInitiative,
        netSuccesses: result.netSuccesses,
        outcomeLabel: `Init ${result.totalInitiative}`,
        outcomeTone: 'amber',
        details: `Vel ${result.velocidade} · ${result.netSuccesses} suc.`,
      });
    } catch (err) {
      setSyncStatus('erro');console.error('Failed to submit sheet initiative roll:', err);
    }
  };

  const [pinnedOnScreenNoteId, setPinnedOnScreenNoteId] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return readLocal('arcana_pinned_screen_note_id');
    }
    return null;
  });

  const handleTogglePinOnScreen = (noteId: string) => {
    setPinnedOnScreenNoteId((prev) => {
      const next = prev === noteId ? null : noteId;
      if (next) {
        localStorage.setItem('arcana_pinned_screen_note_id', next);
      } else {
        localStorage.removeItem('arcana_pinned_screen_note_id');
      }
      return next;
    });
  };

  const handleOpenModifierDetails = (name: string, type: string = 'Atributo') => {
    const mod = data.gmModifiers?.[name];
    if (mod) {
      setActiveViewerModifier({ name, type, modifier: mod });
    }
  };

  const handleApplyRest = (updates: {
    manaSpent: { physical: number; mental: number; social: number };
    health: BodyHealth;
  }) => {
    if(!canEditActiveCharacter)return;
    setData((prev) => ({
      ...prev,
      manaSpent: updates.manaSpent,
      health: updates.health,
    }));
  };

  const handleSaveGmModifier = (name: string, modifier: GmModifier | null) => {
    setData((prev) => {
      const nextModifiers = { ...(prev.gmModifiers || {}) };
      if (!modifier) {
        delete nextModifiers[name];
      } else {
        nextModifiers[name] = modifier;
      }
      return {
        ...prev,
        gmModifiers: nextModifiers,
      };
    });
  };

  const handleUpdateNotes = (notes: CharacterNote[]) => {
    if(!canEditActiveCharacter)return;
    setData((prev) => ({
      ...prev,
      notes,
    }));
  };

  // Cálculos automáticos de Regen de Mana e HP para exibição nas respectivas caixas da ficha
  const manaRegenTotal = useMemo(() => {
    const p = data.personality || { courage: 0, conviction: 0, serenity: 0 };
    const pSum = (p.courage || 0) + (p.conviction || 0) + (p.serenity || 0);
    const d = data.domains || { water: 0, air: 0, anima: 0, fire: 0, earth: 0 };
    const dSum = (d.water || 0) + (d.air || 0) + (d.anima || 0) + (d.fire || 0) + (d.earth || 0);
    const sp = data.spiritus || { fluxo: 2, patrono: 3, rachadura: [] };
    const rachaduras = (sp.rachadura || []).filter(Boolean).length;
    const activeFluxo = Math.max(0, (sp.fluxo ?? 2) - rachaduras);
    return pSum + dSum + activeFluxo;
  }, [data.personality, data.domains, data.spiritus]);

  const hpRegenTotal = useMemo(() => {
    const p = data.personality || { courage: 0, conviction: 0, serenity: 0 };
    const pSum = (p.courage || 0) + (p.conviction || 0) + (p.serenity || 0);
    const constBase = data.attributes?.physical?.constitution ?? 0;
    const gmBonus = data.gmModifiers?.['Constituição']?.bonus ?? 0;
    const constVal = constBase + gmBonus;
    const sp = data.spiritus || { fluxo: 2, patrono: 3, rachadura: [] };
    const rachaduras = (sp.rachadura || []).filter(Boolean).length;
    const activePatrono = Math.max(0, (sp.patrono ?? 3) - rachaduras);
    return pSum + constVal + activePatrono;
  }, [data.personality, data.attributes?.physical?.constitution, data.gmModifiers, data.spiritus]);

  const rollAttribute = (name: string, value: number, theme: 'rose' | 'cyan' | 'emerald' | 'amber') => {
    if (isEditing) return;
    const mod = data.gmModifiers ? data.gmModifiers[name] : undefined;
    setDiceRollRequest({
      type: 'attribute',
      name,
      value,
      theme,
      gmBonus: mod?.bonus,
      gmCondition: mod?.condition,
      gmReason: mod?.reason,
    });
  };

  const rollSkill = (name: string, dots: number, theme: 'rose' | 'cyan' | 'emerald') => {
    if (isEditing) return;
    const mod = data.gmModifiers ? data.gmModifiers[name] : undefined;
    setDiceRollRequest({
      type: 'skill',
      name,
      dots,
      theme,
      gmBonus: mod?.bonus,
      gmCondition: mod?.condition,
      gmReason: mod?.reason,
    });
  };

  const rollPersonality = (name: string, value: number) => {
    if (isEditing) return;
    const mod = data.gmModifiers ? data.gmModifiers[name] : undefined;
    setDiceRollRequest({
      type: 'personality',
      name,
      dots: value,
      theme: 'violet',
      gmBonus: mod?.bonus,
      gmCondition: mod?.condition,
      gmReason: mod?.reason,
    });
  };

  const rollDomain = (name: string, value: number, theme: 'blue' | 'cyan' | 'violet' | 'orange' | 'emerald') => {
    if (isEditing) return;
    const mod = data.gmModifiers ? data.gmModifiers[name] : undefined;
    setDiceRollRequest({
      type: 'domain',
      name,
      dots: Math.max(1, value),
      theme,
      gmBonus: mod?.bonus,
      gmCondition: mod?.condition,
      gmReason: mod?.reason,
    });
  };

  const rollFluxo = () => {
    if (isEditing) return;
    const mod = data.gmModifiers ? data.gmModifiers['Fluxo'] : undefined;
    const fluxoVal = data.spiritus?.fluxo ?? data.flowAndPatron?.fluxo ?? 2;
    setDiceRollRequest({
      type: 'spiritus',
      name: 'Fluxo',
      dots: fluxoVal,
      theme: 'amber',
      gmBonus: mod?.bonus,
      gmCondition: mod?.condition,
      gmReason: mod?.reason,
    });
  };

  const rollPatrono = () => {
    if (isEditing) return;
    const mod = data.gmModifiers ? data.gmModifiers['Patrono'] : undefined;
    const patronoVal = data.spiritus?.patrono ?? data.flowAndPatron?.patrono ?? 3;
    setDiceRollRequest({
      type: 'spiritus',
      name: 'Patrono',
      dots: patronoVal,
      theme: 'amber',
      gmBonus: mod?.bonus,
      gmCondition: mod?.condition,
      gmReason: mod?.reason,
    });
  };

  const rollDamage = (name: string, actionName: string, formula: string, damageType: string, ap?: number, precision?: number) => {
    if (isEditing) return;
    setDiceRollRequest({
      type: 'damage',
      name,
      actionName,
      formula,
      damageType,
      ap,
      precision,
      theme: 'amber',
    });
  };

  const updateInventory = (updater: (prev: Inventory) => Inventory) => {
    if(!canEditActiveCharacter)return;
    setData((prev) => ({
      ...prev,
      inventory: updater(prev.inventory || initialCharacterData.inventory),
    }));
  };

  // Save to local storage whenever data changes
  useEffect(() => {
    writeLocal('arcana_character_data',JSON.stringify(data));
  }, [data]);

  const updateIdentity = (field: keyof IdentityType, value: string | string[]) => {
    setData((prev) => ({ ...prev, identity: { ...prev.identity, [field]: value } }));
  };

  const updateAlignment = (field: keyof AlignmentType, value: number) => {
    setData((prev) => ({ ...prev, alignment: { ...prev.alignment, [field]: value } }));
  };

  const updatePersonality = (field: keyof PersonalityType, value: number) => {
    setData((prev) => ({ ...prev, personality: { ...prev.personality, [field]: value } }));
  };

  const updateAttributes = (category: keyof AttributesType, field: string, value: number) => {
    setData((prev) => ({
      ...prev,
      attributes: {
        ...prev.attributes,
        [category]: {
          ...prev.attributes[category],
          [field]: value,
        },
      },
    }));
  };

  const updateSkills = (category: keyof SkillsType, field: string, value: number) => {
    setData((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        [category]: {
          ...prev.skills[category],
          [field]: value,
        },
      },
    }));
  };

  const updateDomains = (field: keyof DomainsType, value: number) => {
    setData((prev) => ({ ...prev, domains: { ...prev.domains, [field]: value } }));
  };

  const addAbility = (ability: Omit<Ability, 'id'>) => {
    const newAbility = { ...ability, id: Math.random().toString(36).substring(7) };
    setData((prev) => ({ ...prev, abilities: [...prev.abilities, newAbility] }));
  };

  const updateAbility = (updatedAbility: Ability) => {
    setData((prev) => ({
      ...prev,
      abilities: prev.abilities.map((a) => (a.id === updatedAbility.id ? updatedAbility : a))
    }));
  };

  const removeAbility = (id: string) => {
    setData((prev) => ({ ...prev, abilities: prev.abilities.filter((a) => a.id !== id) }));
  };

  const toggleAbilitySelect = (id: string) => {
    setData((prev) => ({
      ...prev,
      abilities: prev.abilities.map((a) =>
        a.id === id ? { ...a, selected: !(a.selected ?? true) } : a
      ),
    }));
  };

  const addTrait = (trait: Omit<Trait, 'id'>) => {
    const newTrait = { ...trait, id: Math.random().toString(36).substring(7) };
    setData((prev) => ({ ...prev, traits: [...prev.traits, newTrait] }));
  };

  const updateTrait = (updatedTrait: Trait) => {
    setData((prev) => ({
      ...prev,
      traits: prev.traits.map((t) => (t.id === updatedTrait.id ? updatedTrait : t))
    }));
  };

  const removeTrait = (id: string) => {
    setData((prev) => ({ ...prev, traits: prev.traits.filter((t) => t.id !== id) }));
  };

  const addCustomSkill = (category: 'treinamentos' | 'ciencias' | 'artes', name: string) => {
    const newSkill = { id: Math.random().toString(36).substring(7), name, value: 0 };
    setData((prev) => ({
      ...prev,
      customSkills: {
        ...prev.customSkills,
        [category]: [...prev.customSkills[category], newSkill],
      }
    }));
  };

  const updateCustomSkill = (category: 'treinamentos' | 'ciencias' | 'artes', id: string, value: number) => {
    setData((prev) => ({
      ...prev,
      customSkills: {
        ...prev.customSkills,
        [category]: prev.customSkills[category].map(skill => skill.id === id ? { ...skill, value } : skill),
      }
    }));
  };

  const removeCustomSkill = (category: 'treinamentos' | 'ciencias' | 'artes', id: string) => {
    setData((prev) => ({
      ...prev,
      customSkills: {
        ...prev.customSkills,
        [category]: prev.customSkills[category].filter(skill => skill.id !== id),
      }
    }));
  };

  const updateSpiritusFluxo = (val: number) => {
    setData((prev) => ({
      ...prev,
      spiritus: {
        ...(prev.spiritus || initialCharacterData.spiritus),
        fluxo: val
      }
    }));
  };

  const updateSpiritusPatrono = (val: number) => {
    setData((prev) => ({
      ...prev,
      spiritus: {
        ...(prev.spiritus || initialCharacterData.spiritus),
        patrono: val
      }
    }));
  };

  const updateSpiritusRachadura = (index: number, val: boolean) => {
    setData((prev) => {
      const spiritus = prev.spiritus || initialCharacterData.spiritus;
      const rachadura = [...(spiritus.rachadura || Array(10).fill(false))];
      rachadura[index] = val;
      return {
        ...prev,
        spiritus: {
          ...spiritus,
          rachadura
        }
      };
    });
  };

  useEffect(() => {
    const getDocTop = (el: HTMLElement | null) =>
      el ? el.getBoundingClientRect().top + window.scrollY : Infinity;

    const handleScroll = () => {
      if (activeEnvironment !== 'sheet') return;
      if (Date.now() < programmaticScrollUntilRef.current) return;

      const identidade = document.getElementById('identidade');
      const vantagens = document.getElementById('vantagens');
      const personalidade = document.getElementById('personalidade');
      const dominios = document.getElementById('dominios');
      const spiritus = document.getElementById('spiritus');
      const fisico = document.getElementById('fisico');
      const mental = document.getElementById('mental');
      const social = document.getElementById('social');
      const natureza = document.getElementById('natureza');
      const hp = document.getElementById('hp');
      const equipamentos = document.getElementById('inv-equipamentos') || document.getElementById('equipamentos');
      const invRiquezas = document.getElementById('inv-riquezas');
      const invMochila = document.getElementById('inv-mochila');
      const habEspeciais = document.getElementById('hab-especiais');

      if (!identidade || !fisico || !equipamentos || !habEspeciais) return;

      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
      const docScrollHeight = document.documentElement.scrollHeight;
      const isNearBottom = window.scrollY + viewportHeight >= docScrollHeight - 48;
      const scrollPosition = window.scrollY + Math.min(viewportHeight / 3, 240);
      const fisicoTop = getDocTop(fisico);
      const equipamentosTop = getDocTop(equipamentos);
      const habEspeciaisTop = getDocTop(habEspeciais);

      if (isNearBottom || scrollPosition >= habEspeciaisTop - 140) {
        setActiveTab('magic');
        setNavSubSteps((prev) => (prev.magic === 0 ? prev : { ...prev, magic: 0 }));
      } else if (scrollPosition < fisicoTop) {
        setActiveTab('profile');
        let nextProfileStep = 0;
        if (spiritus && scrollPosition >= getDocTop(spiritus) - 60) {
          nextProfileStep = 4;
        } else if (dominios && scrollPosition >= getDocTop(dominios) - 60) {
          nextProfileStep = 3;
        } else if (personalidade && scrollPosition >= getDocTop(personalidade) - 60) {
          nextProfileStep = 2;
        } else if (vantagens && scrollPosition >= getDocTop(vantagens) - 60) {
          nextProfileStep = 1;
        }
        setNavSubSteps((prev) =>
          prev.profile === nextProfileStep ? prev : { ...prev, profile: nextProfileStep }
        );
      } else if (scrollPosition < equipamentosTop) {
        setActiveTab('stats');
        let nextStatsStep = 0;
        if (hp && scrollPosition >= getDocTop(hp) - 60) {
          nextStatsStep = 4;
        } else if (natureza && scrollPosition >= getDocTop(natureza) - 60) {
          nextStatsStep = 3;
        } else if (social && scrollPosition >= getDocTop(social) - 60) {
          nextStatsStep = 2;
        } else if (mental && scrollPosition >= getDocTop(mental) - 60) {
          nextStatsStep = 1;
        }
        setNavSubSteps((prev) =>
          prev.stats === nextStatsStep ? prev : { ...prev, stats: nextStatsStep }
        );
      } else {
        setActiveTab('inventory');
        let nextInventoryStep = 0;
        if (invMochila && scrollPosition >= getDocTop(invMochila) - 60) {
          nextInventoryStep = 2;
        } else if (invRiquezas && scrollPosition >= getDocTop(invRiquezas) - 60) {
          nextInventoryStep = 1;
        }
        setNavSubSteps((prev) =>
          prev.inventory === nextInventoryStep ? prev : { ...prev, inventory: nextInventoryStep }
        );
      }
    };

    const snapObserver =
      activeEnvironment === 'sheet' && Boolean(authSession)
        ? observeSnapArrivalHighlights({
            blockIds: SHEET_MAJOR_BLOCKS,
            expectedTopPx: 24,
            tolerancePx: 64,
            highlightDelayMs: 500,
            magneticSnap: true,
            shouldIgnore: () => Date.now() < programmaticScrollUntilRef.current,
          })
        : null;
    sheetSnapObserverRef.current = snapObserver;

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      snapObserver?.cleanup();
      if (sheetSnapObserverRef.current === snapObserver) {
        sheetSnapObserverRef.current = null;
      }
      if (navToastTimeoutRef.current) {
        clearTimeout(navToastTimeoutRef.current);
      }
    };
  }, [Boolean(authSession), activeEnvironment]);

  const scrollToSection = (id: string, fallbackId?: string, offset: number = 24) => {
    smoothScrollToElement(id, {
      fallbackId,
      offset,
      highlight: true,
      highlightDelayMs: 500,
    });
  };

  const handleToggleEnvironment = (nextEnv: 'sheet' | 'battleTracker') => {
    if(nextEnv===activeEnvironment)return;
    captureEnvironmentPosition(nextEnv);
    programmaticScrollUntilRef.current=Date.now()+950;
    setActiveEnvironment(nextEnv);
  };

  const handleSelectBottomTab = (tab: NavTab) => {
    const stops = SHEET_STOPS_BY_TAB[tab];
    const currentStep = navSubSteps[tab];
    const nextStep = activeTab === tab ? (currentStep + 1) % stops.length : 0;
    const target = stops[nextStep];

    setActiveTab(tab);
    setNavSubSteps((prev) => ({ ...prev, [tab]: nextStep }));

    setNavToast({ label: target.label, badgeClass: target.badgeClass });
    if (navToastTimeoutRef.current) {
      clearTimeout(navToastTimeoutRef.current);
    }
    navToastTimeoutRef.current = setTimeout(() => {
      setNavToast(null);
    }, 1500);

    programmaticScrollUntilRef.current = Date.now() + 800;
    const majorBlockId = target.id.startsWith('inv-')
      ? 'equipamentos'
      : target.id.startsWith('hab-')
      ? 'hab-especiais'
      : target.id;
    sheetSnapObserverRef.current?.markHandled(majorBlockId);
    scrollToSection(target.id, target.fallbackId, 24);
  };

  const handleSelectBtTab = (tab: BtNavTab) => {
    const stops = getBtStopsByTab(isGmView)[tab];
    const stepKey = tab === 'combat' ? 'btCombat' : 'btTactical';
    const currentStep = navSubSteps[stepKey];
    const nextStep = btActiveTab === tab ? (currentStep + 1) % stops.length : 0;
    const target = stops[nextStep];

    setBtActiveTab(tab);
    setNavSubSteps((prev) => ({ ...prev, [stepKey]: nextStep }));

    setNavToast({ label: target.label, badgeClass: target.badgeClass });
    if (navToastTimeoutRef.current) {
      clearTimeout(navToastTimeoutRef.current);
    }
    navToastTimeoutRef.current = setTimeout(() => {
      setNavToast(null);
    }, 1500);

    programmaticScrollUntilRef.current = Date.now() + 800;
    scrollToSection(target.id, target.fallbackId, 72);
  };

  if (!authSession) {
    return (
      <div className="min-h-screen bg-[#02000c] text-slate-100 flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans select-none">
        <GalaxyAuroraBackground />

        {/* Ambient Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-violet-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/3 w-80 h-80 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Brand Aurora Header */}
        <div className="relative z-10 flex flex-col items-center mb-6 text-center animate-in fade-in duration-300">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500/30 to-fuchsia-600/15 border border-violet-400/40 flex items-center justify-center text-violet-300 shadow-[0_0_25px_rgba(167,139,250,0.4)] mb-3">
            <Sparkles size={26} className="text-violet-300 drop-shadow-[0_0_10px_#a855f7]" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-200 via-white to-cyan-200 tracking-wider drop-shadow-sm uppercase">
            Aurora
          </h1>
          <p className="text-xs sm:text-sm text-violet-300/70 font-medium mt-1">
            Sistema Arcana & Gestão de Fichas
          </p>
        </div>

        {/* Central Auth Interface (Autenticação & Persistência) */}
        <div className="relative z-10 w-full max-w-md animate-in zoom-in-95 duration-200">
          <AuthModal
            isOpen={true}
            isInitialScreen={true}
            availableCharacters={availableCharacters}
            onLoginSuccess={handleLoginSuccess}
            defaultTab={authModalTab}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#02000c] text-slate-200 font-sans pb-24 selection:bg-violet-500/30 relative overflow-x-clip">
      {/* Dynamic Galaxy Aurora Background with 3 Parallax Star Layers */}
      <GalaxyAuroraBackground />

      {/* Campaign Characters Roster Bar (Visível estritamente para o Mestre: isGmView) */}
      {isGmView && (
        <GmRosterBar
          characters={campaignCharacters}
          activeCharacterId={activeCharacterId}
          onSelectCharacter={(id) => {
            const cleanUser = id.replace(/^char-/, '');
            selectAndLoadCharacter(cleanUser);
          }}
          onAddCharacter={handleAddCampaignCharacter}
          onRequestDeleteCharacter={(char) => setCharacterToDelete(char)}
          isEditing={isEditing}
          onToggleEdit={() => {if(canEditActiveCharacter)setIsEditing(v=>!v)}}
          isGmView={isGmView}
        />
      )}

      {currentDraft&&<div className="max-w-lg mx-auto relative z-10"><SyncDraftBanner message={(draftNotice?.status==='conflict'?'Conflito de revisão: rascunho protegido.':draftNotice?.status==='unverified'?'Revisão remota desconhecida: gravação bloqueada.':'Alterações pendentes para esta ficha.')+(draftNotice?.durable===false?' Cache indisponível: não feche a página.':'')} payload={currentDraft.payload} draftCount={sheetDrafts.length} blocked={!canAccessActiveCharacter||switching} onRestore={restoreCurrentDraft} onDiscard={discardCurrentDraft} onReview={()=>{if(currentDraft&&canAccessActiveCharacter){setIsEditing(false);setReviewDraft(JSON.parse(JSON.stringify(currentDraft)))}}}/></div>}
      {reviewDraft&&reviewLocal&&<SnapshotReview key={reviewDraft.id??'legacy'} isOpen local={reviewLocal} localRevision={reviewDraft.revision} loadRemote={readReviewRemote} onApply={applyReview} onClose={()=>setReviewDraft(null)}/>}
      {/* CONDITIONAL ENVIRONMENT RENDER */}
      {switching ? <main className="max-w-lg mx-auto p-4"><FeedbackState kind="loading" title="Carregando ficha selecionada" skeleton/></main> : loadedCharacterIdRef.current!==activeCharacterId ? <main className="max-w-lg mx-auto p-4"><FeedbackState kind="error" title="Ficha ainda não carregada" onRetry={()=>void selectAndLoadCharacter(activeCharacterId.replace(/^char-/,''))}/></main> : activeEnvironment === 'battleTracker' ? (
        <Suspense fallback={<main className="p-4 max-w-lg mx-auto"><FeedbackState kind="loading" title="Carregando ambiente de combate" skeleton/></main>}><BattleTrackerEnvironment key={authSession?.username??'guest'}
          characterName={data.identity.name}
          characterAvatar={data.identity.avatarUrl}
          isGmView={isGmView}
          activeCharacterData={data}
          onUpdateCharacterHealth={(nextHealth: BodyHealth) => {if(canEditActiveCharacter)setData(prev=>({...prev,health:nextHealth}))}}
          loggedUsername={authSession?.username}
          currentRole={authSession?.role || (isGmView ? 'gamemaster' : 'player')}
          onOpenRollBucket={() => setIsRollBucketOpen(true)}
          rollsCount={rollBucketEntries.length}
        /></Suspense>
      ) : (
        <main className="p-3 sm:p-5 max-w-lg mx-auto relative z-0 flex flex-col gap-6 pb-28">
          <AnimatedSection id="identidade" index={0}>
            <BentoBox 
              title="Identidade" 
              titleClassName="text-violet-400"
              icon={<User size={15} className="text-violet-400 drop-shadow-[0_0_8px_rgba(167,139,250,0.5)]" />}
              className="cursor-pointer group"
              onClick={(e) => {
                const target = e.target as HTMLElement;
                if (
                  target.closest('input') || 
                  target.closest('textarea') || 
                  target.closest('button') || 
                  target.closest('.language-selector-container') ||
                  target.closest('.alignment-container') ||
                  target.closest('.identity-image-container')
                ) {
                  return;
                }
                setIsIdentityExpanded(!isIdentityExpanded);
              }}
              rightContent={
                <div className="flex gap-1 transition-all duration-300">
                  {isIdentityExpanded ? (
                    <>
                      <div className="w-1 h-1 rounded-full bg-violet-400 shadow-[0_0_8px_currentColor]" />
                      <div className="w-1 h-1 rounded-full bg-violet-400 opacity-60" />
                      <div className="w-1 h-1 rounded-full bg-violet-400 opacity-30" />
                    </>
                  ) : (
                    <>
                      <div className="w-1 h-1 rounded-full bg-violet-400 opacity-30 group-hover:bg-violet-400 group-hover:opacity-50 transition-all duration-300" />
                      <div className="w-1 h-1 rounded-full bg-violet-400 opacity-30 group-hover:bg-violet-400 group-hover:opacity-50 transition-all duration-300" />
                      <div className="w-1 h-1 rounded-full bg-violet-400 opacity-30 group-hover:bg-violet-400 group-hover:opacity-50 transition-all duration-300" />
                    </>
                  )}
                </div>
              }
            >
              <Identity data={data.identity} update={updateIdentity} readonly={!isEditing} expanded={isIdentityExpanded} />
              
              <div 
                className={`grid transition-all duration-500 ease-in-out alignment-container ${
                  isIdentityExpanded ? 'grid-rows-[1fr] opacity-100 mt-6 pt-6 border-t border-white/5' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
                }`}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="overflow-hidden">
                  <h3 className="cosmic-section-b text-[10px] tracking-widest text-violet-300/90 uppercase font-medium mb-4">Alinhamento</h3>
                  <Alignment data={data.alignment} update={updateAlignment} readonly={!isEditing} expanded={isIdentityExpanded} />
                </div>
              </div>
            </BentoBox>
          </AnimatedSection>

          {/* 2. Vantagens & Desvantagens */}
          <AnimatedSection id="vantagens" index={1}>
            <BentoBox 
              title="Vantagens & Desvantagens" 
              titleClassName="text-violet-400"
              icon={<Scale size={15} className="text-violet-400 drop-shadow-[0_0_8px_rgba(167,139,250,0.5)]" />}
            >
              <Traits data={data.traits} add={addTrait} update={updateTrait} remove={removeTrait} readonly={!isEditing} />
            </BentoBox>
          </AnimatedSection>

          {/* 3. Personalidade */}
          <AnimatedSection id="personalidade" index={2}>
            <BentoBox 
              title="Personalidade" 
              titleClassName="text-violet-400"
              icon={<Theater size={15} className="text-violet-400 drop-shadow-[0_0_8px_rgba(167,139,250,0.5)]" />}
            >
              <Personality 
                data={data.personality} 
                update={updatePersonality} 
                readonly={!isEditing} 
                onRoll={rollPersonality}
                gmModifiers={data.gmModifiers}
                onConfigureGmModifier={(name) => setGmModifierTarget({ name, type: 'Personalidade' })}
                onViewModifierDetails={(name, mod) => setActiveViewerModifier({ name, type: 'Personalidade', modifier: mod })}
                isGmView={isGmView}
              />
            </BentoBox>
          </AnimatedSection>

          {/* 4. Domínios */}
          <AnimatedSection id="dominios" index={3}>
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2 text-fuchsia-400 font-bold text-[11px] tracking-[0.25em] uppercase">
                  <Eye size={15} className="text-fuchsia-400 drop-shadow-[0_0_8px_rgba(232,121,249,0.4)]" />
                  <span>Domínios Elementais</span>
                </div>
              </div>

              <Domains 
                data={data.domains} 
                update={updateDomains} 
                readonly={!isEditing} 
                onRoll={rollDomain}
                gmModifiers={data.gmModifiers}
                onConfigureGmModifier={(name) => setGmModifierTarget({ name, type: 'Domínio' })}
                onViewModifierDetails={(name, mod) => setActiveViewerModifier({ name, type: 'Domínio', modifier: mod })}
                isGmView={isGmView}
              />
            </div>
          </AnimatedSection>

          {/* 5. Spiritus */}
          <AnimatedSection id="spiritus" index={4}>
            <Spiritus 
              data={data.spiritus || initialCharacterData.spiritus!}
              updateFluxo={updateSpiritusFluxo}
              updatePatrono={updateSpiritusPatrono}
              updateRachadura={updateSpiritusRachadura}
              readonly={!isEditing}
              onRollFluxo={rollFluxo}
              onRollPatrono={rollPatrono}
              gmModifierFluxo={data.gmModifiers?.['Fluxo']}
              gmModifierPatrono={data.gmModifiers?.['Patrono']}
              onConfigureGmModifier={(name) => setGmModifierTarget({ name, type: 'Spiritus' })}
              onViewModifierDetails={(name, mod) => setActiveViewerModifier({ name, type: 'Spiritus', modifier: mod })}
              isGmView={isGmView}
            />
          </AnimatedSection>

          {/* 6. Atributos & Perícias Físicos */}
          <AnimatedSection id="fisico" index={5}>
            <StatIntersectionBox 
              title="Físico" 
              theme="rose"
              manaTotal={(Object.values(data.attributes.physical) as number[]).reduce((a, b) => a + b, 0)}
              manaSpent={data.manaSpent.physical}
              onManaChange={(v: number) => setData(prev => ({ ...prev, manaSpent: { ...prev.manaSpent, physical: v } }))}
              readonly={!isEditing}
              focusLevel={data.focusConfig?.physical}
              onOpenFocusModal={() => setIsFocusExpModalOpen(true)}
            >
              <div className="flex flex-col gap-6" tabIndex={0}>
                <div className="flex flex-col gap-3">
                  <h3 className="cosmic-section-b text-[10px] tracking-widest text-rose-300/90 uppercase font-medium mb-1 text-left">Atributos</h3>
                  <div className="grid grid-cols-4 gap-3">
                    <AttributeInput label="Força" value={data.attributes.physical.strength} onChange={(v: number) => updateAttributes('physical', 'strength', v)} theme="rose" readonly={!isEditing} onRoll={() => rollAttribute('Força', data.attributes.physical.strength, 'rose')} gmModifier={data.gmModifiers?.['Força']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Força', type: 'attribute' })} onViewModifierDetails={() => handleOpenModifierDetails('Força', 'Atributo')} isGmView={isGmView} />
                    <AttributeInput label="Destreza" value={data.attributes.physical.dexterity} onChange={(v: number) => updateAttributes('physical', 'dexterity', v)} theme="rose" readonly={!isEditing} onRoll={() => rollAttribute('Destreza', data.attributes.physical.dexterity, 'rose')} gmModifier={data.gmModifiers?.['Destreza']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Destreza', type: 'attribute' })} onViewModifierDetails={() => handleOpenModifierDetails('Destreza', 'Atributo')} isGmView={isGmView} />
                    <AttributeInput label="Agilidade" value={data.attributes.physical.agility} onChange={(v: number) => updateAttributes('physical', 'agility', v)} theme="rose" readonly={!isEditing} onRoll={() => rollAttribute('Agilidade', data.attributes.physical.agility, 'rose')} gmModifier={data.gmModifiers?.['Agilidade']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Agilidade', type: 'attribute' })} onViewModifierDetails={() => handleOpenModifierDetails('Agilidade', 'Atributo')} isGmView={isGmView} />
                    <AttributeInput label="Constituição" value={data.attributes.physical.constitution} onChange={(v: number) => updateAttributes('physical', 'constitution', v)} theme="rose" readonly={!isEditing} onRoll={() => rollAttribute('Constituição', data.attributes.physical.constitution, 'rose')} gmModifier={data.gmModifiers?.['Constituição']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Constituição', type: 'attribute' })} onViewModifierDetails={() => handleOpenModifierDetails('Constituição', 'Atributo')} isGmView={isGmView} />
                  </div>
                </div>
                
                <div className="h-px w-full bg-gradient-to-r from-transparent via-rose-500/20 to-transparent" />
                
                <div className="flex flex-col gap-4">
                  <h3 className="cosmic-section-b text-[10px] tracking-widest text-rose-300/90 uppercase font-medium text-left">Perícias</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <DotRating label="Armas Brancas" value={data.skills.physical.melee} onChange={(v) => updateSkills('physical', 'melee', v)} theme="rose" readonly={!isEditing} onRoll={() => rollSkill('Armas Brancas', data.skills.physical.melee, 'rose')} gmModifier={data.gmModifiers?.['Armas Brancas']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Armas Brancas', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Armas Brancas', 'Perícia')} isGmView={isGmView} />
                    <DotRating label="Atletismo" value={data.skills.physical.athletics} onChange={(v) => updateSkills('physical', 'athletics', v)} theme="rose" readonly={!isEditing} onRoll={() => rollSkill('Atletismo', data.skills.physical.athletics, 'rose')} gmModifier={data.gmModifiers?.['Atletismo']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Atletismo', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Atletismo', 'Perícia')} isGmView={isGmView} />
                    <DotRating label="Briga" value={data.skills.physical.brawl} onChange={(v) => updateSkills('physical', 'brawl', v)} theme="rose" readonly={!isEditing} onRoll={() => rollSkill('Briga', data.skills.physical.brawl, 'rose')} gmModifier={data.gmModifiers?.['Briga']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Briga', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Briga', 'Perícia')} isGmView={isGmView} />
                    <DotRating label="Combate" value={data.skills.physical.combat} onChange={(v) => updateSkills('physical', 'combat', v)} theme="rose" readonly={!isEditing} onRoll={() => rollSkill('Combate', data.skills.physical.combat, 'rose')} gmModifier={data.gmModifiers?.['Combate']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Combate', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Combate', 'Perícia')} isGmView={isGmView} />
                    <DotRating label="Condução" value={data.skills.physical.driving} onChange={(v) => updateSkills('physical', 'driving', v)} theme="rose" readonly={!isEditing} onRoll={() => rollSkill('Condução', data.skills.physical.driving, 'rose')} gmModifier={data.gmModifiers?.['Condução']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Condução', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Condução', 'Perícia')} isGmView={isGmView} />
                    <DotRating label="Furtividade" value={data.skills.physical.stealth} onChange={(v) => updateSkills('physical', 'stealth', v)} theme="rose" readonly={!isEditing} onRoll={() => rollSkill('Furtividade', data.skills.physical.stealth, 'rose')} gmModifier={data.gmModifiers?.['Furtividade']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Furtividade', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Furtividade', 'Perícia')} isGmView={isGmView} />
                    <DotRating label="Pontaria" value={data.skills.physical.marksmanship} onChange={(v) => updateSkills('physical', 'marksmanship', v)} theme="rose" readonly={!isEditing} onRoll={() => rollSkill('Pontaria', data.skills.physical.marksmanship, 'rose')} gmModifier={data.gmModifiers?.['Pontaria']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Pontaria', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Pontaria', 'Perícia')} isGmView={isGmView} />
                    <DotRating label="Prontidão" value={data.skills.physical.alertness} onChange={(v) => updateSkills('physical', 'alertness', v)} theme="rose" readonly={!isEditing} onRoll={() => rollSkill('Prontidão', data.skills.physical.alertness, 'rose')} gmModifier={data.gmModifiers?.['Prontidão']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Prontidão', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Prontidão', 'Perícia')} isGmView={isGmView} />
                  </div>
                </div>
                  
                <div className="h-px bg-gradient-to-r from-transparent via-rose-500/20 to-transparent w-full" />
                
                <CustomSkillsSection 
                  title="Técnicas" 
                  skills={data.customSkills.treinamentos} 
                  add={(name) => addCustomSkill('treinamentos', name)} 
                  update={(id, v) => updateCustomSkill('treinamentos', id, v)} 
                  remove={(id) => removeCustomSkill('treinamentos', id)} 
                  readonly={!isEditing} 
                  theme="rose" 
                  onRoll={(name, val) => rollSkill(name, val, 'rose')}
                  gmModifiers={data.gmModifiers}
                  onConfigureGmModifier={(name) => setGmModifierTarget({ name, type: 'skill' })}
                  onViewModifierDetails={(name, mod) => setActiveViewerModifier({ name, type: 'Perícia', modifier: mod })}
                  isGmView={isGmView}
                />
              </div>
            </StatIntersectionBox>
          </AnimatedSection>

          {/* 7. Mental */}
          <AnimatedSection id="mental" index={6}>
            <StatIntersectionBox 
              title="Mental" 
              theme="cyan"
              manaTotal={(Object.values(data.attributes.mental) as number[]).reduce((a, b) => a + b, 0)}
              manaSpent={data.manaSpent.mental}
              onManaChange={(v: number) => setData(prev => ({ ...prev, manaSpent: { ...prev.manaSpent, mental: v } }))}
              readonly={!isEditing}
              focusLevel={data.focusConfig?.mental}
              onOpenFocusModal={() => setIsFocusExpModalOpen(true)}
            >
              <div className="flex flex-col gap-6" tabIndex={0}>
                <div className="flex flex-col gap-3">
                  <h3 className="cosmic-section-b text-[10px] tracking-widest text-cyan-300/90 uppercase font-medium mb-1 text-left">Atributos</h3>
                  <div className="grid grid-cols-4 gap-3">
                    <AttributeInput label="Inteligência" value={data.attributes.mental.intelligence} onChange={(v: number) => updateAttributes('mental', 'intelligence', v)} theme="cyan" readonly={!isEditing} onRoll={() => rollAttribute('Inteligência', data.attributes.mental.intelligence, 'cyan')} gmModifier={data.gmModifiers?.['Inteligência']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Inteligência', type: 'attribute' })} onViewModifierDetails={() => handleOpenModifierDetails('Inteligência', 'Atributo')} isGmView={isGmView} />
                    <AttributeInput label="Percepção" value={data.attributes.mental.perception} onChange={(v: number) => updateAttributes('mental', 'perception', v)} theme="cyan" readonly={!isEditing} onRoll={() => rollAttribute('Percepção', data.attributes.mental.perception, 'cyan')} gmModifier={data.gmModifiers?.['Percepção']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Percepção', type: 'attribute' })} onViewModifierDetails={() => handleOpenModifierDetails('Percepção', 'Atributo')} isGmView={isGmView} />
                    <AttributeInput label="Raciocínio" value={data.attributes.mental.reasoning} onChange={(v: number) => updateAttributes('mental', 'reasoning', v)} theme="cyan" readonly={!isEditing} onRoll={() => rollAttribute('Raciocínio', data.attributes.mental.reasoning, 'cyan')} gmModifier={data.gmModifiers?.['Raciocínio']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Raciocínio', type: 'attribute' })} onViewModifierDetails={() => handleOpenModifierDetails('Raciocínio', 'Atributo')} isGmView={isGmView} />
                    <AttributeInput label="Sabedoria" value={data.attributes.mental.wisdom} onChange={(v: number) => updateAttributes('mental', 'wisdom', v)} theme="cyan" readonly={!isEditing} onRoll={() => rollAttribute('Sabedoria', data.attributes.mental.wisdom, 'cyan')} gmModifier={data.gmModifiers?.['Sabedoria']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Sabedoria', type: 'attribute' })} onViewModifierDetails={() => handleOpenModifierDetails('Sabedoria', 'Atributo')} isGmView={isGmView} />
                  </div>
                </div>
                
                <div className="h-px w-full bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent" />
                
                <div className="flex flex-col gap-4">
                  <h3 className="cosmic-section-b text-[10px] tracking-widest text-cyan-300/90 uppercase font-medium text-left">Perícias</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <DotRating label="Acadêmicos" value={data.skills.mental.academics} onChange={(v) => updateSkills('mental', 'academics', v)} theme="cyan" readonly={!isEditing} onRoll={() => rollSkill('Acadêmicos', data.skills.mental.academics, 'cyan')} gmModifier={data.gmModifiers?.['Acadêmicos']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Acadêmicos', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Acadêmicos', 'Perícia')} isGmView={isGmView} />
                    <DotRating label="Intuição" value={data.skills.mental.intuition} onChange={(v) => updateSkills('mental', 'intuition', v)} theme="cyan" readonly={!isEditing} onRoll={() => rollSkill('Intuição', data.skills.mental.intuition, 'cyan')} gmModifier={data.gmModifiers?.['Intuição']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Intuição', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Intuição', 'Perícia')} isGmView={isGmView} />
                    <DotRating label="Investigação" value={data.skills.mental.investigation} onChange={(v) => updateSkills('mental', 'investigation', v)} theme="cyan" readonly={!isEditing} onRoll={() => rollSkill('Investigação', data.skills.mental.investigation, 'cyan')} gmModifier={data.gmModifiers?.['Investigação']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Investigação', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Investigação', 'Perícia')} isGmView={isGmView} />
                    <DotRating label="Mecanismos" value={data.skills.mental.mechanisms} onChange={(v) => updateSkills('mental', 'mechanisms', v)} theme="cyan" readonly={!isEditing} onRoll={() => rollSkill('Mecanismos', data.skills.mental.mechanisms, 'cyan')} gmModifier={data.gmModifiers?.['Mecanismos']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Mecanismos', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Mecanismos', 'Perícia')} isGmView={isGmView} />
                    <DotRating label="Medicina" value={data.skills.mental.medicine} onChange={(v) => updateSkills('mental', 'medicine', v)} theme="cyan" readonly={!isEditing} onRoll={() => rollSkill('Medicina', data.skills.mental.medicine, 'cyan')} gmModifier={data.gmModifiers?.['Medicina']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Medicina', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Medicina', 'Perícia')} isGmView={isGmView} />
                    <DotRating label="Ocultismo" value={data.skills.mental.occultism} onChange={(v) => updateSkills('mental', 'occultism', v)} theme="cyan" readonly={!isEditing} onRoll={() => rollSkill('Ocultismo', data.skills.mental.occultism, 'cyan')} gmModifier={data.gmModifiers?.['Ocultismo']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Ocultismo', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Ocultismo', 'Perícia')} isGmView={isGmView} />
                    <DotRating label="Segurança" value={data.skills.mental.security} onChange={(v) => updateSkills('mental', 'security', v)} theme="cyan" readonly={!isEditing} onRoll={() => rollSkill('Segurança', data.skills.mental.security, 'cyan')} gmModifier={data.gmModifiers?.['Segurança']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Segurança', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Segurança', 'Perícia')} isGmView={isGmView} />
                    <DotRating label="Sobrevivência" value={data.skills.mental.survival} onChange={(v) => updateSkills('mental', 'survival', v)} theme="cyan" readonly={!isEditing} onRoll={() => rollSkill('Sobrevivência', data.skills.mental.survival, 'cyan')} gmModifier={data.gmModifiers?.['Sobrevivência']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Sobrevivência', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Sobrevivência', 'Perícia')} isGmView={isGmView} />
                  </div>
                </div>
                  
                <div className="h-px bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent w-full" />
                
                <CustomSkillsSection 
                  title="Conhecimentos" 
                  skills={data.customSkills.ciencias} 
                  add={(name) => addCustomSkill('ciencias', name)} 
                  update={(id, v) => updateCustomSkill('ciencias', id, v)} 
                  remove={(id) => removeCustomSkill('ciencias', id)} 
                  readonly={!isEditing} 
                  theme="cyan" 
                  onRoll={(name, val) => rollSkill(name, val, 'cyan')}
                  gmModifiers={data.gmModifiers}
                  onConfigureGmModifier={(name) => setGmModifierTarget({ name, type: 'skill' })}
                  onViewModifierDetails={(name, mod) => setActiveViewerModifier({ name, type: 'Perícia', modifier: mod })}
                  isGmView={isGmView}
                />
              </div>
            </StatIntersectionBox>
          </AnimatedSection>

          {/* 8. Social */}
          <AnimatedSection id="social" index={7}>
            <StatIntersectionBox 
              title="Social" 
              theme="emerald"
              manaTotal={(Object.values(data.attributes.social) as number[]).reduce((a, b) => a + b, 0)}
              manaSpent={data.manaSpent.social}
              onManaChange={(v: number) => setData(prev => ({ ...prev, manaSpent: { ...prev.manaSpent, social: v } }))}
              readonly={!isEditing}
              focusLevel={data.focusConfig?.social}
              onOpenFocusModal={() => setIsFocusExpModalOpen(true)}
            >
              <div className="flex flex-col gap-6" tabIndex={0}>
                <div className="flex flex-col gap-3">
                  <h3 className="cosmic-section-b text-[10px] tracking-widest text-emerald-300/90 uppercase font-medium mb-1 text-left">Atributos</h3>
                  <div className="grid grid-cols-4 gap-3">
                    <AttributeInput label="Empatia" value={data.attributes.social.empathy} onChange={(v: number) => updateAttributes('social', 'empathy', v)} theme="emerald" readonly={!isEditing} onRoll={() => rollAttribute('Empatia', data.attributes.social.empathy, 'emerald')} gmModifier={data.gmModifiers?.['Empatia']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Empatia', type: 'attribute' })} onViewModifierDetails={() => handleOpenModifierDetails('Empatia', 'Atributo')} isGmView={isGmView} />
                    <AttributeInput label="Manipulação" value={data.attributes.social.manipulation} onChange={(v: number) => updateAttributes('social', 'manipulation', v)} theme="emerald" readonly={!isEditing} onRoll={() => rollAttribute('Manipulação', data.attributes.social.manipulation, 'emerald')} gmModifier={data.gmModifiers?.['Manipulação']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Manipulação', type: 'attribute' })} onViewModifierDetails={() => handleOpenModifierDetails('Manipulação', 'Atributo')} isGmView={isGmView} />
                    <AttributeInput label="Expressão" value={data.attributes.social.expression} onChange={(v: number) => updateAttributes('social', 'expression', v)} theme="emerald" readonly={!isEditing} onRoll={() => rollAttribute('Expressão', data.attributes.social.expression, 'emerald')} gmModifier={data.gmModifiers?.['Expressão']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Expressão', type: 'attribute' })} onViewModifierDetails={() => handleOpenModifierDetails('Expressão', 'Atributo')} isGmView={isGmView} />
                    <AttributeInput label="Resiliência" value={data.attributes.social.resilience} onChange={(v: number) => updateAttributes('social', 'resilience', v)} theme="emerald" readonly={!isEditing} onRoll={() => rollAttribute('Resiliência', data.attributes.social.resilience, 'emerald')} gmModifier={data.gmModifiers?.['Resiliência']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Resiliência', type: 'attribute' })} onViewModifierDetails={() => handleOpenModifierDetails('Resiliência', 'Atributo')} isGmView={isGmView} />
                  </div>
                </div>
                
                <div className="h-px w-full bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
                
                <div className="flex flex-col gap-4">
                  <h3 className="cosmic-section-b text-[10px] tracking-widest text-emerald-300/90 uppercase font-medium text-left">Perícias</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <DotRating label="Adestramento" value={data.skills.social.taming} onChange={(v) => updateSkills('social', 'taming', v)} theme="emerald" readonly={!isEditing} onRoll={() => rollSkill('Adestramento', data.skills.social.taming, 'emerald')} gmModifier={data.gmModifiers?.['Adestramento']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Adestramento', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Adestramento', 'Perícia')} isGmView={isGmView} />
                    <DotRating label="Etiqueta" value={data.skills.social.etiquette} onChange={(v) => updateSkills('social', 'etiquette', v)} theme="emerald" readonly={!isEditing} onRoll={() => rollSkill('Etiqueta', data.skills.social.etiquette, 'emerald')} gmModifier={data.gmModifiers?.['Etiqueta']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Etiqueta', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Etiqueta', 'Perícia')} isGmView={isGmView} />
                    <DotRating label="Intimidação" value={data.skills.social.intimidation} onChange={(v) => updateSkills('social', 'intimidation', v)} theme="emerald" readonly={!isEditing} onRoll={() => rollSkill('Intimidação', data.skills.social.intimidation, 'emerald')} gmModifier={data.gmModifiers?.['Intimidação']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Intimidação', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Intimidação', 'Perícia')} isGmView={isGmView} />
                    <DotRating label="Liderança" value={data.skills.social.leadership} onChange={(v) => updateSkills('social', 'leadership', v)} theme="emerald" readonly={!isEditing} onRoll={() => rollSkill('Liderança', data.skills.social.leadership, 'emerald')} gmModifier={data.gmModifiers?.['Liderança']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Liderança', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Liderança', 'Perícia')} isGmView={isGmView} />
                    <DotRating label="Performance" value={data.skills.social.performance} onChange={(v) => updateSkills('social', 'performance', v)} theme="emerald" readonly={!isEditing} onRoll={() => rollSkill('Performance', data.skills.social.performance, 'emerald')} gmModifier={data.gmModifiers?.['Performance']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Performance', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Performance', 'Perícia')} isGmView={isGmView} />
                    <DotRating label="Persuasão" value={data.skills.social.persuasion} onChange={(v) => updateSkills('social', 'persuasion', v)} theme="emerald" readonly={!isEditing} onRoll={() => rollSkill('Persuasão', data.skills.social.persuasion, 'emerald')} gmModifier={data.gmModifiers?.['Persuasão']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Persuasão', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Persuasão', 'Perícia')} isGmView={isGmView} />
                    <DotRating label="Sagacidade" value={data.skills.social.sagacity} onChange={(v) => updateSkills('social', 'sagacity', v)} theme="emerald" readonly={!isEditing} onRoll={() => rollSkill('Sagacidade', data.skills.social.sagacity, 'emerald')} gmModifier={data.gmModifiers?.['Sagacidade']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Sagacidade', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Sagacidade', 'Perícia')} isGmView={isGmView} />
                    <DotRating label="Tradições" value={data.skills.social.traditions} onChange={(v) => updateSkills('social', 'traditions', v)} theme="emerald" readonly={!isEditing} onRoll={() => rollSkill('Tradições', data.skills.social.traditions, 'emerald')} gmModifier={data.gmModifiers?.['Tradições']} onConfigureGmModifier={() => setGmModifierTarget({ name: 'Tradições', type: 'skill' })} onViewModifierDetails={() => handleOpenModifierDetails('Tradições', 'Perícia')} isGmView={isGmView} />
                  </div>
                </div>
                  
                <div className="h-px bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent w-full" />
                
                <CustomSkillsSection 
                  title="Dinâmicas" 
                  skills={data.customSkills.artes} 
                  add={(name) => addCustomSkill('artes', name)} 
                  update={(id, v) => updateCustomSkill('artes', id, v)} 
                  remove={(id) => removeCustomSkill('artes', id)} 
                  readonly={!isEditing} 
                  theme="emerald" 
                  onRoll={(name, val) => rollSkill(name, val, 'emerald')}
                  gmModifiers={data.gmModifiers}
                  onConfigureGmModifier={(name) => setGmModifierTarget({ name, type: 'skill' })}
                  onViewModifierDetails={(name, mod) => setActiveViewerModifier({ name, type: 'Perícia', modifier: mod })}
                  isGmView={isGmView}
                />
              </div>
            </StatIntersectionBox>
          </AnimatedSection>

          {/* 9. Natureza */}
          <AnimatedSection id="natureza" index={8}>
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2 text-violet-400 font-bold text-[11px] tracking-[0.25em] uppercase">
                  <Sparkles size={15} className="text-violet-400 drop-shadow-[0_0_8px_rgba(167,139,250,0.4)]" />
                  <span>Natureza Elemental</span>
                </div>
              </div>

              <NaturezaTracker 
                domains={data.domains} 
                personalityTotal={(Object.values(data.personality) as number[]).reduce((a, b) => a + b, 0)}
                naturezaSpent={data.naturezaSpent}
                onNaturezaChange={(domain, v) => setData(prev => ({ ...prev, naturezaSpent: { ...prev.naturezaSpent, [domain]: v } }))}
                readonly={false}
              />
            </div>
          </AnimatedSection>

          {/* 10. Pontos de Vida (HP Tracker) */}
          <AnimatedSection id="hp" index={9}>
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2 text-rose-400 font-bold text-[11px] tracking-[0.25em] uppercase">
                  <Heart size={15} className="fill-rose-500/20 text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.4)]" />
                  <span>Pontos de Vida</span>
                </div>
                <div className="flex items-center gap-2.5 text-[9px] text-white/50 tracking-wider">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-[2px] bg-blue-500 shadow-[0_0_6px_rgba(59,130,246,0.5)]" /> Simples</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-[2px] bg-orange-500 shadow-[0_0_6px_rgba(249,115,22,0.5)]" /> Letal</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-[2px] bg-red-600 shadow-[0_0_6px_rgba(220,38,38,0.5)]" /> Agravado</span>
                  <button
                    type="button"
                    onClick={() => setShowDamageBreakdownOverlay(!showDamageBreakdownOverlay)}
                    className={`w-4 h-4 rounded-full flex items-center justify-center cursor-pointer transition-colors ml-0.5 ${
                      showDamageBreakdownOverlay 
                        ? 'bg-cyan-500/30 text-cyan-200 shadow-[0_0_8px_rgba(6,182,212,0.5)] ring-1 ring-cyan-400/50' 
                        : 'bg-white/5 hover:bg-white/15 text-white/40 hover:text-white'
                    }`}
                    title={showDamageBreakdownOverlay ? "Ocultar medição interna de dano nos membros" : "Abrir medição interna de dano nos membros"}
                  >
                    <Info size={11} />
                  </button>
                </div>
              </div>

              <HealthTracker 
                data={data.health} 
                update={(part, idx, val) => setData(prev => {
                  const newPart = [...prev.health[part]];
                  newPart[idx] = val;
                  return { ...prev, health: { ...prev.health, [part]: newPart } };
                })}
                readonly={false} 
                isGmView={isGmView}
                isEditing={isEditing}
                onResizePart={(part, delta) => setData(prev => {
                  const current = prev.health[part] || [];
                  if (delta > 0) {
                    if (current.length >= 16) return prev;
                    return { ...prev, health: { ...prev.health, [part]: [...current, 'none'] } };
                  } else {
                    if (current.length <= 1) return prev;
                    return { ...prev, health: { ...prev.health, [part]: current.slice(0, -1) } };
                  }
                })}
                showDamageOverlay={showDamageBreakdownOverlay}
                onCloseDamageOverlay={() => setShowDamageBreakdownOverlay(false)}
              />
            </div>
          </AnimatedSection>

          {/* 11. Equipamentos */}
          <AnimatedSection id="equipamentos" index={10}>
            <InventoryManager key={JSON.stringify([authSession?.username,activeCharacterId])}
              preferenceScope={JSON.stringify([authSession?.username,activeCharacterId])}
              inventory={data.inventory || initialCharacterData.inventory}
              onUpdateInventory={updateInventory}
              readonly={!canEditActiveCharacter}
              onRollDamage={rollDamage}
            />
          </AnimatedSection>

          {/* 12. Hab Especiais */}
          <AnimatedSection id="hab-especiais" index={11}>
            <BentoBox 
              title="Habilidades Especiais" 
              titleClassName="text-fuchsia-400"
              icon={<Zap size={15} className="text-fuchsia-400 drop-shadow-[0_0_8px_rgba(232,121,249,0.5)]" />}
            >
              <Abilities 
                data={data.abilities} 
                add={addAbility} 
                update={updateAbility}
                remove={removeAbility} 
                toggleSelect={toggleAbilitySelect}
                readonly={!isEditing} 
                characterData={data}
                isGamemaster={authSession?.role === 'gamemaster' || isGmView}
              />
            </BentoBox>
          </AnimatedSection>
        </main>
      )}



      {/* Dice Roller Tool */}
      <DiceRollerModal 
        request={diceRollRequest} 
        onClose={() => setDiceRollRequest(null)} 
        attributes={data.attributes}
        spiritus={data.spiritus}
        focusConfig={data.focusConfig}
        gmModifiers={data.gmModifiers}
        rollerIdentity={{
          name: data.identity?.name || authSession?.name || authSession?.username || 'Personagem',
          username: authSession?.username,
          color: activeChar?.color || '#a855f7',
          isGm: isGmView || authSession?.role === 'gamemaster',
        }}
      />

      {/* Guia de Ferramentas & Usabilidade (?) */}
      <DeferredDialog key={JSON.stringify(['isGuideOpen',authSession?.username,activeCharacterId])} open={isGuideOpen} title="Guia de ferramentas" onClose={()=>setIsGuideOpen(false)}>
      <UserGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        characterData={data}
        initialTab={guideInitialTab}
      /></DeferredDialog>

      {/* Focos & Calculadora de EXP */}
      <DeferredDialog key={JSON.stringify(['isFocusExpModalOpen',authSession?.username,activeCharacterId])} open={isFocusExpModalOpen} title="Focos e experiência" onClose={()=>setIsFocusExpModalOpen(false)}>
      <FocusExpModal
        isOpen={isFocusExpModalOpen}
        onClose={() => setIsFocusExpModalOpen(false)}
        characterData={data}
        onUpdateFocusConfig={(newConfig) => {
          if(!canEditActiveCharacter||!isEditing)return;
          setData((prev) => ({
            ...prev,
            focusConfig: newConfig
          }));
        }}
        onUpdateExpBudget={(newBudget) => {
          if(!canEditActiveCharacter||!isEditing)return;
          setData((prev) => ({
            ...prev,
            expBudget: newBudget
          }));
        }}
        readonly={!isEditing}
      /></DeferredDialog>

      {/* Autenticação & Troca de Conta / Ficha File-System */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        availableCharacters={availableCharacters}
        onLoginSuccess={handleLoginSuccess}
        defaultTab={authModalTab}
        currentSession={authSession}
        onLogout={handleLogout}
      />

      {/* Confirmação de Exclusão de Ficha pelo Game Master */}
      <DeleteCharacterModal
        isOpen={!!characterToDelete}
        onClose={() => setCharacterToDelete(null)}
        characterUsername={characterToDelete ? characterToDelete.id.replace(/^char-/, '') : ''}
        characterName={characterToDelete ? characterToDelete.name : ''}
        onConfirmDelete={handleConfirmDeleteCharacter}
      />

      {/* Aurora: Auxiliar Semi-Inteligente da Ficha (Zero Custos de IA / Regras Determinísticas) */}
      <DeferredDialog key={JSON.stringify(['isAuroraOpen',authSession?.username,activeCharacterId])} open={isAuroraOpen} title="Aurora" onClose={()=>setIsAuroraOpen(false)}>
      <AuroraAssistant
        isOpen={isAuroraOpen}
        onClose={() => setIsAuroraOpen(false)}
        characterData={data}
        onUpdateCharacterData={(updater) => {
          if(canEditActiveCharacter)setData(updater);
        }}
        accentColor={activeChar?.color || '#a855f7'}
      /></DeferredDialog>

      {/* Modal de Modificador do GM (Bônus & Vantagem/Desvantagem) */}
      <GmModifierModal
        isOpen={!!gmModifierTarget && isGmView}
        onClose={() => setGmModifierTarget(null)}
        targetName={gmModifierTarget?.name || ''}
        targetType={gmModifierTarget?.type || 'attribute'}
        currentModifier={gmModifierTarget ? data.gmModifiers?.[gmModifierTarget.name] : undefined}
        onSaveModifier={handleSaveGmModifier}
        isGmView={isGmView}
      />

      {/* Modal de Anotações Dinâmicas (Caderno de Notas) */}
      <DeferredDialog key={JSON.stringify(['isNotesModalOpen',authSession?.username,activeCharacterId])} open={isNotesModalOpen} title="Anotações" onClose={()=>setIsNotesModalOpen(false)}>
      <NotesModal
        isOpen={isNotesModalOpen}
        onClose={() => {
          setIsNotesModalOpen(false);
          setModalInitialNoteId(null);
        }}
        notes={data.notes || []}
        onUpdateNotes={handleUpdateNotes}
        readonly={!canEditActiveCharacter}
        pinnedOnScreenNoteId={pinnedOnScreenNoteId}
        onTogglePinOnScreen={handleTogglePinOnScreen}
        initialNoteId={modalInitialNoteId}
      /></DeferredDialog>

      {/* Modal de Detalhes de Modificador (Visualização para Jogador e Mestre) */}
      <ModifierDetailsModal
        isOpen={!!activeViewerModifier}
        onClose={() => setActiveViewerModifier(null)}
        targetName={activeViewerModifier?.name || ''}
        targetType={activeViewerModifier?.type}
        modifier={activeViewerModifier?.modifier}
        isGmView={isGmView}
        onOpenGmEditor={() => {
          if (activeViewerModifier) {
            setGmModifierTarget({
              name: activeViewerModifier.name,
              type: (activeViewerModifier.type || 'attribute').toLowerCase() as any,
            });
          }
        }}
      />

      {/* Modal de Descanso Parcial / Total (0 a 10) */}
      <DeferredDialog key={JSON.stringify(['isRestModalOpen',authSession?.username,activeCharacterId])} open={isRestModalOpen} title="Descanso" onClose={()=>setIsRestModalOpen(false)}>
      <RestModal
        isOpen={isRestModalOpen}
        onClose={() => setIsRestModalOpen(false)}
        characterData={data}
        onApplyRest={handleApplyRest}
        readonly={!canEditActiveCharacter}
      /></DeferredDialog>

      {/* Pop-up global de chamada de Iniciativa única solicitada pelo Mestre */}
      <InitiativePromptModal
        isOpen={showSheetInitModal}
        prompt={sheetInitPrompt}
        characterName={data.identity?.name || authSession?.username || 'Personagem'}
        combatProfile={sheetCombatProfile}
        onSubmitRoll={handleSubmitSheetInitiativeRoll}
        onDismiss={() => setDismissedSheetInitId(sheetInitPrompt?.requestId || null)}
      />

      {/* Balde de Rolagem Compartilhado da Mesa */}
      <DeferredDialog key={JSON.stringify(['isRollBucketOpen',authSession?.username,activeCharacterId])} open={isRollBucketOpen} title="Balde de rolagens" onClose={()=>setIsRollBucketOpen(false)}>
      <RollBucketModal
        isOpen={isRollBucketOpen}
        onClose={() => setIsRollBucketOpen(false)}
        rolls={rollBucketEntries}
        availableSheets={rollBucketSheets}
        isGmView={isGmView}
        visibleSheetKeys={rollBucketVisibleSheets}
        onUpdateVisibleSheetKeys={(next) => {
          setRollBucketVisibleSheets(next);
          void StorageApi.saveRollBucketConfig(next);
        }}
      /></DeferredDialog>

      {/* Floating Bottom Navigation & Main Menu Drawer */}
      <BottomNav
        activeEnvironment={activeEnvironment}
        onToggleEnvironment={handleToggleEnvironment}
        activeTab={activeTab}
        btActiveTab={btActiveTab}
        subSteps={navSubSteps}
        onSelectTab={handleSelectBottomTab}
        onSelectBtTab={handleSelectBtTab}
        activeToast={navToast}
        notesCount={data.notes?.length || 0}
        onOpenNotes={() => setIsNotesModalOpen(true)}
        syncStatus={syncStatus}
        onRefreshSync={() => {if(actorRef.current)persistence.flushActor(actorRef.current);if(!currentDraft)void loadCharactersFromFileSystem(false)}}
        authSession={authSession}
        onOpenAuth={() => {
          setAuthModalTab('player');
          setIsAuthModalOpen(true);
        }}
        onLogout={handleLogout}
        characterName={data.identity?.name || ''}
        activeCharUsername={activeChar?.username || ''}
        canEdit={canEditActiveCharacter}
        isEditing={isEditing}
        onToggleEdit={() => {
          if (!canEditActiveCharacter) {
            return;
          }
          setIsEditing(!isEditing);
        }}
        onOpenRest={() => setIsRestModalOpen(true)}
        onOpenFocusExp={() => setIsFocusExpModalOpen(true)}
        onOpenGuide={() => setIsGuideOpen(true)}
        isAuroraOpen={isAuroraOpen}
        onToggleAurora={() => setIsAuroraOpen(!isAuroraOpen)}
        isGmView={isGmView}
        onToggleGmView={handleToggleGmView}
        rollsCount={rollBucketEntries.length}
        onOpenRollBucket={() => setIsRollBucketOpen(true)}
      />
    </div>
  );
}

