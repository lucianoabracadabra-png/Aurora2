import {DockReturnContext,type DockTool} from './components/ui/DockReturn';
import {LoginPageSkeleton, WorkspaceSkeleton, DialogLoading} from './components/ui/LoadingSkeletons';
const InterfaceSettings = lazyWithRetry(() => import('./components/InterfaceSettings').then(m=>({default:m.InterfaceSettings})), '/src/components/InterfaceSettings.tsx', 'InterfaceSettings');
import {createCoalescedTasks,isOlderRevision} from './utils/coalescedTasks';
import {FormRecoveryCenter} from './components/ui/FormRecoveryCenter';
import {formDraftJournal} from './utils/formDraftJournal';
import {SheetFocusSections} from './components/sheet/SheetFocusSections';
import {useRollBucket} from './hooks/useRollBucket';
import {useScopedNotePin} from './hooks/useScopedNotePin';
import {useGuardedSheetMutation} from './hooks/useGuardedSheetMutation';
import {createSheetActions} from './utils/sheetActions';
import {manaRegeneration,healthRegeneration} from './utils/sheetRegeneration';
import {sheetAttributeRequest,sheetSkillRequest,sheetSpiritusRequest,sheetDamageRequest} from './utils/sheetRollRequests';
import type {ManaPoolKey} from './utils/manaPools';
import {useEnvironmentPosition} from './hooks/useEnvironmentPosition';
import type {Environment} from './utils/navigationContext';
import type {CalendarAppId} from './utils/calendarApps';
import {HQ_STOPS,type HqNavTab} from './utils/headquartersNavigation';
import type {HeadquartersHandle,HqEditState} from './components/headquarters/HeadquartersEnvironment';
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
import { lazyWithRetry } from './utils/lazyWithRetry';
import React, { useState, useEffect, useLayoutEffect, useRef, useMemo, Suspense } from 'react';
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
  CampaignWorkspaceState,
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
  ArrowUp,
} from 'lucide-react';

import { BentoBox } from './components/BentoBox';
import { AnimatedSection } from './components/AnimatedSection';
import { Identity, IdentityBackgroundSection } from './components/Identity';
import { Alignment } from './components/Alignment';
import { Personality } from './components/Personality';
import { Domains } from './components/Domains';
import { NaturezaTracker } from './components/NaturezaTracker';
const Abilities = lazyWithRetry(() => import('./components/Abilities').then(m=>({default:m.Abilities})), '/src/components/Abilities.tsx', 'Abilities');
import { Traits } from './components/Traits';
import { HealthTracker } from './components/HealthTracker';
import type {DiceRollRequest} from './components/DiceRollerModal';
const DiceRollerModal = lazyWithRetry(
  () => import('./components/DiceRollerModal').then((m) => ({ default: m.DiceRollerModal })),
  '/src/components/DiceRollerModal.tsx',
  'DiceRollerModal'
);
import { InventoryManager } from './components/InventoryManager';
import { GalaxyAuroraBackground } from './components/GalaxyAuroraBackground';
const UserGuideModal = lazyWithRetry(
  () => import('./components/UserGuideModal').then((m) => ({ default: m.UserGuideModal })),
  '/src/components/UserGuideModal.tsx',
  'UserGuideModal'
);
const FocusExpModal = lazyWithRetry(
  () => import('./components/FocusExpModal').then((m) => ({ default: m.FocusExpModal })),
  '/src/components/FocusExpModal.tsx',
  'FocusExpModal'
);
import { Spiritus } from './components/Spiritus';
import { GmRosterBar } from './components/GmRosterBar';

const AuthModal = lazyWithRetry(
  () => import('./components/AuthModal').then((m) => ({ default: m.AuthModal })),
  '/src/components/AuthModal.tsx',
  'AuthModal'
);
const DeleteCharacterModal = lazyWithRetry(
  () => import('./components/DeleteCharacterModal').then((m) => ({ default: m.DeleteCharacterModal })),
  '/src/components/DeleteCharacterModal.tsx',
  'DeleteCharacterModal'
);
const AuroraAssistant = lazyWithRetry(
  () => import('./components/AuroraAssistant').then((m) => ({ default: m.AuroraAssistant })),
  '/src/components/AuroraAssistant.tsx',
  'AuroraAssistant'
);
const GmModifierModal = lazyWithRetry(() => import('./components/GmModifierModal').then(m=>({default:m.GmModifierModal})), '/src/components/GmModifierModal.tsx', 'GmModifierModal');
const NotesModal = lazyWithRetry(
  () => import('./components/NotesModal').then((m) => ({ default: m.NotesModal })),
  '/src/components/NotesModal.tsx',
  'NotesModal'
);
const ModifierDetailsModal = lazyWithRetry(() => import('./components/ModifierDetailsModal').then(m=>({default:m.ModifierDetailsModal})), '/src/components/ModifierDetailsModal.tsx', 'ModifierDetailsModal');
import { FloatingNotesWidget } from './components/FloatingNotesWidget';
const RestModal = lazyWithRetry(
  () => import('./components/RestModal').then((m) => ({ default: m.RestModal })),
  '/src/components/RestModal.tsx',
  'RestModal'
);
const RollBucketModal = lazyWithRetry(
  () => import('./components/RollBucketModal').then((m) => ({ default: m.RollBucketModal })),
  '/src/components/RollBucketModal.tsx',
  'RollBucketModal'
);
import {
  BottomNav,
  BottomNavSteps,
  BtNavTab,
  NavTab,
  SHEET_STOPS_BY_TAB,
  getBtStopsByTab,
} from './components/BottomNav';
import { InitiativePromptModal } from './components/InitiativePromptModal';
const ChangeCharacterPasswordModal = lazyWithRetry(
  () =>
    import('./components/ChangeCharacterPasswordModal').then((m) => ({
      default: m.ChangeCharacterPasswordModal,
    })),
  '/src/components/ChangeCharacterPasswordModal.tsx',
  'ChangeCharacterPasswordModal'
);
const ExpAddModal = lazyWithRetry(
  () => import('./components/ExpAddModal').then((m) => ({ default: m.ExpAddModal })),
  '/src/components/ExpAddModal.tsx',
  'ExpAddModal'
);
import { LevelUpConfirmModal } from './components/LevelUpConfirmModal';
import { LazyAtlasModal } from './components/atlas/LazyAtlasModal';
const CampaignLoginScreen = lazyWithRetry(
  () => import('./components/CampaignLoginScreen').then((m) => ({ default: m.CampaignLoginScreen })),
  '/src/components/CampaignLoginScreen.tsx',
  'CampaignLoginScreen'
);
import type { CampaignGmTab } from './components/CampaignGmModal';
const CampaignGmModal = lazyWithRetry(
  () => import('./components/CampaignGmModal').then((m) => ({ default: m.CampaignGmModal })),
  '/src/components/CampaignGmModal.tsx',
  'CampaignGmModal'
);
const RenameAccountModal = lazyWithRetry(
  () => import('./components/RenameAccountModal').then((m) => ({ default: m.RenameAccountModal })),
  '/src/components/RenameAccountModal.tsx',
  'RenameAccountModal'
);
const NotificationHistoryModal = lazyWithRetry(
  () =>
    import('./components/modals/NotificationHistoryModal').then((m) => ({
      default: m.NotificationHistoryModal,
    })),
  '/src/components/modals/NotificationHistoryModal.tsx',
  'NotificationHistoryModal'
);

const CampaignDateBadge=lazyWithRetry(()=>import('./components/calendars/CampaignDateBadge'),'/src/components/calendars/CampaignDateBadge.tsx','CampaignDateBadge');
const CampaignCalendarModal = lazyWithRetry(
  () => import('./components/CampaignCalendarModal').then(m=>({default:m.CampaignCalendarModal})),
  '/src/components/CampaignCalendarModal.tsx','CampaignCalendarModal'
);
const HeadquartersEnvironment = lazyWithRetry(
  () => import('./components/headquarters/HeadquartersEnvironment').then(m => ({default:m.HeadquartersEnvironment})),
  '/src/components/headquarters/HeadquartersEnvironment.tsx',
  'HeadquartersEnvironment'
);
const SpellCalculatorModal = lazyWithRetry(
  () => import('./components/bruxo/SpellCalculatorModal').then(m => ({default:m.SpellCalculatorModal})),
  '/src/components/bruxo/SpellCalculatorModal.tsx',
  'SpellCalculatorModal'
);
const RitualCalculatorModal = lazyWithRetry(
  () => import('./components/bruxo/RitualCalculatorModal').then(m => ({default:m.RitualCalculatorModal})),
  '/src/components/bruxo/RitualCalculatorModal.tsx',
  'RitualCalculatorModal'
);
import type { SpellConfig } from './utils/spellCalculator';
const CampaignPeerModal = lazyWithRetry(
  () => import('./components/CampaignPeerModal').then((m) => ({ default: m.CampaignPeerModal })),
  '/src/components/CampaignPeerModal.tsx',
  'CampaignPeerModal'
);
import {
  cleanCharacterHandle,
  createDefaultCampaignWorkspace,
  getCampaignPeersForCharacter,
} from './utils/campaignWorkspace';
const CharacterCreationWizard = lazyWithRetry(
  () =>
    import('./components/creation/CharacterCreationWizard').then((m) => ({
      default: m.CharacterCreationWizard,
    })),
  '/src/components/creation/CharacterCreationWizard.tsx',
  'CharacterCreationWizard'
);
import type { LevelUpCandidate } from './utils/expCalculations';
import { previewLevelUp } from './utils/levelUpDraft';
import {
  countUnreadNotifications,
  clearNotifications, markAllNotificationsRead, markNotificationRead, removeNotification,
  diffSheetNotifications,
  mergeSheetNotifications,
} from './utils/sheetNotifications';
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

const BattleTrackerEnvironment = lazyWithRetry(
  () => import('./components/BattleTrackerEnvironment').then((m) => ({ default: m.BattleTrackerEnvironment })),
  '/src/components/BattleTrackerEnvironment.tsx',
  'BattleTrackerEnvironment'
);

export default function App() {
  const [isEditing, setIsEditing] = useState(false);
  const isLevelUp = isEditing;
  const isEditingRef = useRef(isEditing);
  useEffect(() => {
    isEditingRef.current = isEditing;
  }, [isEditing]);

  const [auroraEntry,setAuroraEntry]=useState<'gemini'|'groq'|'nlp'|'config'>('gemini');
  const [settingsOpen,setSettingsOpen]=useState(false);
  const [alertsOpen,setAlertsOpen]=useState(false);
  const [isAuroraOpen, setIsAuroraOpen] = useState(false);
  const {authSession,setAuthSession,isGmView,setIsGmView}=useLegacySession();

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'player' | 'gm' | 'register'>('player');
  const [characterToDelete, setCharacterToDelete] = useState<CampaignCharacter | null>(null);
  const [characterToChangePassword, setCharacterToChangePassword] = useState<CampaignCharacter | null>(null);
  const [characterToRename, setCharacterToRename] = useState<CampaignCharacter | null>(null);
  const [availableCharacters, setAvailableCharacters] = useState<CharacterSummary[]>([]);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('saved');
  const [syncStatus, setSyncStatus] = useState<'conectado' | 'carregando' | 'salvando' | 'atualizando' | 'erro'>('conectado');

  // Never present bootstrap/demo characters as remote records.
  const [campaignCharacters,setCampaignCharacters]=useState<CampaignCharacter[]>([]);
  const [campaignWorkspace, setCampaignWorkspace] = useState<CampaignWorkspaceState>(() =>
    createDefaultCampaignWorkspace()
  );
  const [gmCampaignFilter, setGmCampaignFilter] = useState<string>('all');
  const [isCampaignGmModalOpen, setIsCampaignGmModalOpen] = useState(false);
  const [campaignGmInitialTab, setCampaignGmInitialTab] = useState<CampaignGmTab>('campaigns');
  const [isPeerViewerOpen, setIsPeerViewerOpen] = useState(false);
  const headquartersRef=useRef<HeadquartersHandle>(null);
  const [calendarOpen,setCalendarOpen]=useState(false);
  const [calendarEntry,setCalendarEntry]=useState<CalendarAppId>('tormenta');
  const [hqEditState,setHqEditState]=useState<HqEditState>({editing:false,canEdit:false});
  const [sheetReadError,setSheetReadError]=useState('');
  const [rosterLoading,setRosterLoading]=useState(true);

  const [activeCharacterId, setActiveCharacterId] = useState<string>(() => {
    if(authSession?.role==='player')return `char-${authSession.username}`;
    const saved = readLocal('arcana_active_character_id');
    if (saved && saved !== 'char-elias' && saved !== 'char-valerius' && saved !== 'char-kaelen') {
      return saved;
    }
    return 'char-jose';
  });

  const activeChar = campaignCharacters.find((c) => c.id === activeCharacterId);
  const [data, setData] = useState<CharacterData>(() => activeChar?.data || initialCharacterData);
  const latestDataRef = useRef<CharacterData>(data);
  latestDataRef.current = data;

  const loadedCharacterIdRef = useRef<string>('');
  const lastSavedJsonRef = useRef<string>(JSON.stringify(data));
  const isInitialMountRef = useRef<boolean>(true);
  const revisions=useRef(new Map<string,string>());
  const actorRef=useRef<string|null>(authSession?.username??null);
  const sessionRef=useRef(authSession);
  const gmViewRef=useRef(isGmView);
  useLayoutEffect(()=>{sessionRef.current=authSession;gmViewRef.current=isGmView},[authSession,isGmView]);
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
  const loadCharactersFromFileSystem = async (silent=false,session=authSession) => {
    const loadSeq=requestSeq.current,readSeq=++rosterReadSeq.current,epoch=mutationEpoch.current,actor=actorRef.current;
    const valid=()=>loadSeq===requestSeq.current&&actor===actorRef.current&&readSeq===rosterReadSeq.current&&epoch===mutationEpoch.current;
    setRosterLoading(true);setSyncStatus('carregando');setSheetReadError('');
    try{
      const list=await StorageApi.getAllFullCharacters();
      if(!valid())return;
      for(const item of list)if(!hasDraft(item.username)&&!(loadedCharacterIdRef.current===item.id&&isEditingRef.current))revisions.current.set(item.username,item.revision);
      const fullCharacters=list.map(item=>({id:item.id,username:item.username,name:item.name,avatarUrl:item.avatarUrl,color:item.color,data:normalizeCharacterData(structuredClone(item.data))}));
      const knownHandles=fullCharacters.map(c=>c.username);
      const workspace=StorageApi.getCampaignWorkspace(knownHandles);
      // On first entry, publish the roster and its campaign assignment together.
      if(!session){
        try{const ws=await workspace;if(!valid())return;setCampaignWorkspace(ws)}
        catch{if(!valid())return}
      }else void workspace.then(ws=>{if(valid())setCampaignWorkspace(ws)}).catch(()=>{});
      setCampaignCharacters(prev=>{const merged=fullCharacters.map(next=>hasDraft(next.username)?prev.find(p=>p.id===next.id)??next:next);return [...merged,...prev.filter(ch=>hasDraft(ch.username)&&!merged.some(n=>n.id===ch.id))]});
      setAvailableCharacters(fullCharacters.map(({id,username,name,avatarUrl,color})=>({id,username,name,avatarUrl,color})));
      if(!session){setSyncStatus('conectado');return}
      const requested=session.role==='player'?'char-'+session.username:(loadedCharacterIdRef.current||activeCharacterId);
      const target=fullCharacters.find(c=>c.id===requested)??(session.role==='gamemaster'?fullCharacters[0]:undefined);
      if(!target){loadedCharacterIdRef.current='';setSheetReadError('Nenhuma ficha disponível para esta sessão.');setSyncStatus('erro');return}
      const source=list.find(item=>item.username===target.username)!;
      if(hasDraft(target.username)&&loadedCharacterIdRef.current===target.id){setSyncStatus('erro');return}
      if(loadedCharacterIdRef.current===target.id&&isEditingRef.current){setSyncStatus('conectado');return}
      if(!hasDraft(target.username))revisions.current.set(target.username,source.revision);
      const pending=actor&&persistence.active(actor,target.username)?persistence.pending(actor,target.username):null;
      const fresh=pending?normalizeCharacterData(structuredClone(pending.payload.data)):target.data;
      loadedCharacterIdRef.current=target.id;lastSavedJsonRef.current=JSON.stringify(fresh);
      setActiveCharacterId(target.id);setData(fresh);
      writeLocal('arcana_active_character_id',target.id);
      setSyncStatus(hasDraft(target.username)?'erro':'conectado');
    }catch(err){
      if(!valid())return;
      if(!silent)console.warn('Falha de leitura da campanha:',err);
      setSheetReadError(err instanceof Error?err.message:'Falha ao consultar o servidor de fichas.');
      setSyncStatus('erro');
    }finally{
      if(loadSeq===requestSeq.current&&readSeq===rosterReadSeq.current&&actor===actorRef.current){isInitialMountRef.current=false;setRosterLoading(false)}
    }
  };

  // Puxa e preenche com precisão a ficha do username selecionado diretamente do Supabase
  const selectAndLoadCharacter = async (username: string, preloadedData?: any) => {
    const cleanUser = username.toLowerCase().trim().replace(/[^a-z0-9_-]/g, '');
    if (!cleanUser) return;
    const charId = `char-${cleanUser}`;

    const sequence=++requestSeq.current;
    setDiceRollRequest(null);
    setIsEditing(false);
    const actor=actorRef.current;
    if(actor)persistence.flushActor(actor);
    setSwitching(true);setDraftNotice(null);setRosterLoading(false);setSheetReadError('');
    setActiveCharacterId(charId);
    loadedCharacterIdRef.current = '';
    try{localStorage.setItem('arcana_active_character_id', charId)}catch{}

    // Do not render login/cache payloads before confirming the remote identity.
    // SEMPRE puxa a versão autoritativa e fresca do servidor para o username selecionado
    try {
      setSaveStatus('idle');
      setSyncStatus('carregando');
      const res = await StorageApi.getCharacter(cleanUser, true);
      if(sequence!==requestSeq.current||actor!==actorRef.current)return;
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
      console.error('Falha ao carregar ficha:',err);
      setSheetReadError(err instanceof Error?err.message:'Falha ao consultar a ficha.');setSyncStatus('erro');
    } finally {if(sequence===requestSeq.current)setSwitching(false)}
  };

  // O Fetch Inicial (1 chamada REST) e Canal Realtime (1 conexão WebSocket permanente)
  useEffect(() => {
    loadCharactersFromFileSystem();
    realtimeSync.init();

    let listening=true;
    const sheetReads=createCoalescedTasks<string,{actor:string;seq:number;epoch:number}>(async(user,scope)=>{
      const valid=()=>listening&&scope.actor===actorRef.current&&scope.seq===requestSeq.current&&scope.epoch===mutationEpoch.current&&!hasDraft(user);
      if(!valid())return;
      try{
        const res=await StorageApi.getCharacter(user,true);
        const prevRev = revisions.current.get(user);
        if(!valid()||!res.revision||isOlderRevision(res.revision,prevRev))return;
        if(loadedCharacterIdRef.current===`char-${user}`&&isEditingRef.current)return;
        let fresh=normalizeCharacterData(res.character);
        if (
          loadedCharacterIdRef.current === `char-${user}` &&
          sessionRef.current?.role === 'player' &&
          !gmViewRef.current &&
          prevRev &&
          res.revision !== prevRev
        ) {
          const prevSheet = latestDataRef.current;
          const prevNotifIds = new Set((prevSheet.notifications || []).map((n) => n.id));
          const hasRemoteNotif = (fresh.notifications || []).some((n) => !prevNotifIds.has(n.id));
          if (!hasRemoteNotif) {
            const detected = diffSheetNotifications(prevSheet, fresh, 'Interação Externa');
            if (detected.length > 0) {
              fresh = {
                ...fresh,
                notifications: mergeSheetNotifications(fresh.notifications, detected),
              };
            }
          }
        }
        revisions.current.set(user,res.revision);
        const item={id:`char-${user}`,username:user,name:res.name,color:res.color,avatarUrl:fresh.identity?.avatarUrl,data:fresh};
        setCampaignCharacters(prev=>prev.some(x=>x.id===item.id)?prev.map(x=>x.id===item.id?item:x):[...prev,item]);
        if(loadedCharacterIdRef.current===item.id){lastSavedJsonRef.current=JSON.stringify(fresh);setData(fresh);setSyncStatus('conectado')}
      }catch{if(valid())setSyncStatus('erro')}
    });
    const unsubSheet=realtimeSync.onSheetUpdate(msg=>{
      const user=msg?.username,actor=actorRef.current;
      if(!actor||typeof user!=='string'||!/^[a-z0-9_-]+$/.test(user)||hasDraft(user))return;
      sheetReads.push(user,{actor,seq:requestSeq.current,epoch:mutationEpoch.current});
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

    const unsubDelete = realtimeSync.onDeleteSheet(() => {
      void loadCharactersFromFileSystem(true,sessionRef.current);
    });

    const unsubWorkspace = realtimeSync.onCampaignWorkspaceUpdate((ws) => {
      if (listening) {
        setCampaignWorkspace(ws);
      }
    });

    const unsubRename = realtimeSync.onAccountRenamed((msg) => {
      if (!listening || !msg) return;
      const oldHandle = cleanCharacterHandle(msg.oldUsername);
      const newHandle = cleanCharacterHandle(msg.newUsername);
      if (!oldHandle || !newHandle) return;
      revisions.current.delete(oldHandle);

      const curSession = sessionRef.current;
      if (curSession && curSession.role === 'player' && cleanCharacterHandle(curSession.username) === oldHandle) {
        const updatedSession = {
          ...curSession,
          username: newHandle,
          name: msg.newName || curSession.name,
        };
        sessionRef.current = updatedSession;
        actorRef.current = newHandle;
        persistence.setActor(newHandle);
        battlePersistence.setActor(newHandle);
        setAuthSession(updatedSession);
        writeLocal('arcana_auth_session', JSON.stringify(updatedSession));
        void selectAndLoadCharacter(newHandle);
      } else if (loadedCharacterIdRef.current === `char-${oldHandle}`) {
        void selectAndLoadCharacter(newHandle);
      }
      void loadCharactersFromFileSystem(true, sessionRef.current);
    });

    const handleExternalNotificationsSaved = (ev: Event) => {
      if (!listening) return;
      const detail = (ev as CustomEvent<{ username?: string; notifications?: any[] }>).detail;
      const targetUser = cleanCharacterHandle(detail?.username);
      if (!targetUser || !Array.isArray(detail?.notifications)) return;
      if (loadedCharacterIdRef.current !== `char-${targetUser}` || hasDraft(targetUser)) return;
      const next = {
        ...latestDataRef.current,
        notifications: detail.notifications,
      };
      lastSavedJsonRef.current = JSON.stringify(next);
      setData(next);
      setCampaignCharacters((prev) =>
        prev.map((ch) => (ch.id === `char-${targetUser}` ? { ...ch, data: next } : ch))
      );
    };
    window.addEventListener('aurora:external-notifications-saved', handleExternalNotificationsSaved as EventListener);

    return () => {
      listening=false;sheetReads.close();unsubSheet();
      unsubHealth();
      unsubDelete();
      unsubWorkspace();
      unsubRename();
      window.removeEventListener('aurora:external-notifications-saved', handleExternalNotificationsSaved as EventListener);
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

  const canEditActiveCharacter=canAccessActiveCharacter&&!requiresRecovery&&!reviewDraft&&revisions.current.has(currentEntity);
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
  // Trava automaticamente o modo de edição/levelUp se o usuário selecionar a ficha de outro jogador
  useEffect(() => {
    if (!canEditActiveCharacter && isEditing) {
      setIsEditing(false);
    }
  }, [activeCharacterId, canEditActiveCharacter, isEditing]);

  // Durable per-character outbox: no timer cancellation on character switch.
  useLayoutEffect(()=>{
    if(isInitialMountRef.current||!canAccessActiveCharacter||!authSession||loadedCharacterIdRef.current!==activeCharacterId||!revisions.current.has(currentEntity))return;
    const entity=activeCharacterId.replace(/^char-/,'');
    const json=JSON.stringify(data);
    if(json===lastSavedJsonRef.current)return;
    const ok=persistence.stage(authSession.username,entity,{data,color:activeChar?.color,name:data.identity?.name,isGm:authSession.role==='gamemaster'&&isGmView},revisions.current.get(entity)??null,true);
    if(!ok){setSyncStatus('erro');return;}
    mutationEpoch.current++;
    lastSavedJsonRef.current=json;
    setCampaignCharacters(prev=>prev.map(ch=>ch.id===activeCharacterId?{...ch,data,name:data.identity?.name||ch.name,avatarUrl:data.identity?.avatarUrl}:ch));
  },[data,activeCharacterId,canAccessActiveCharacter,authSession,isGmView,persistence]);
  useEffect(()=>{const guard=(event:BeforeUnloadEvent)=>{if(persistence.hasVolatile()||battlePersistence.hasVolatile()||formDraftJournal.hasVolatile()){event.preventDefault();event.returnValue=''}};window.addEventListener('beforeunload',guard);return()=>window.removeEventListener('beforeunload',guard)},[persistence,battlePersistence]);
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
    const actor=actorRef.current,sequence=requestSeq.current;
    const authorized=()=>actor&&actor===actorRef.current&&sequence===requestSeq.current&&sessionRef.current?.role==='gamemaster'&&gmViewRef.current;
    if(!authorized())throw new Error('Apenas o mestre ativo pode criar fichas.');
    const safeUser=(username||name).toLowerCase().trim().replace(/[^a-z0-9_-]/g,'');
    if(!safeUser)throw new Error('Informe um login válido.');
    const emptyData=createEmptyCharacterData(name,color||'#06b6d4');
    setSaveStatus('saving');
    try{
      const result=await StorageApi.register({username:safeUser,password:password||'1',name,role,color:color||'#06b6d4',characterData:emptyData});
      if(!authorized())return;
      revisions.current.set(safeUser,result.revision);setSaveStatus('saved');
      await selectAndLoadCharacter(safeUser);
      if(actor===actorRef.current)await loadCharactersFromFileSystem(false,sessionRef.current);
    }catch(err){if(authorized()){setSaveStatus('error');setSyncStatus('erro')}throw err}
  };

  const handleConfirmDeleteCharacter=async(username:string,gmPassword:string)=>{
    const actor=actorRef.current,sequence=requestSeq.current;
    const authorized=()=>Boolean(actor&&actor===actorRef.current&&sequence===requestSeq.current&&sessionRef.current?.role==='gamemaster'&&gmViewRef.current&&!hasDraft(username));
    if(!authorized())throw new Error('Exclusão indisponível: confirme a sessão e resolva rascunhos pendentes.');
    const revision=revisions.current.get(username);
    await StorageApi.deleteCharacterByGm(username,gmPassword,revision,authorized);
    if(!authorized())return;
    revisions.current.delete(username);
    if(loadedCharacterIdRef.current==='char-'+username){loadedCharacterIdRef.current='';setIsEditing(false)}
    await loadCharactersFromFileSystem(false,sessionRef.current);
  };

  const handleConfirmChangeCharacterPassword = async (
    username: string,
    gmPassword: string,
    newPassword: string
  ) => {
    if (authSession?.role !== 'gamemaster' || !isGmView) {
      throw new Error('Apenas o Game Master ativo pode alterar a senha de outras fichas.');
    }
    const res = await StorageApi.changePassword({
      username,
      gmPassword,
      newPassword,
      isGm: false,
    });
    return res.message;
  };

  const handleConfirmRenameCharacter = async (params: {
    oldUsername: string;
    newUsername: string;
    newName: string;
    gmPassword: string;
  }) => {
    if (authSession?.role !== 'gamemaster' || !isGmView) {
      throw new Error('Apenas o Game Master ativo pode renomear contas.');
    }
    const oldHandle = cleanCharacterHandle(params.oldUsername);
    const res = await StorageApi.renameCharacterAccount(params);
    revisions.current.delete(oldHandle);
    if (loadedCharacterIdRef.current === `char-${oldHandle}`) {
      loadedCharacterIdRef.current = '';
      await selectAndLoadCharacter(res.newUsername);
    }
    await loadCharactersFromFileSystem(true, sessionRef.current);
    return res.message;
  };

  const handleSaveCampaignWorkspace = async (nextWorkspace: CampaignWorkspaceState) => {
    const saved = await StorageApi.saveCampaignWorkspace(nextWorkspace);
    setCampaignWorkspace(saved);
  };

  const handleDistributeExpByGm = async (params: {
    scope: 'campaign' | 'character';
    campaignId?: string;
    campaignName?: string;
    targetUsernames: string[];
    bucket: 'campaign' | 'initial';
    mode: 'delta' | 'set';
    amount: number;
    reason: string;
  }) => {
    const res = await StorageApi.distributeExpByGm({
      ...params,
      grantedBy: authSession?.name || authSession?.username || 'Game Master',
    });
    setCampaignWorkspace(res.workspace);
    await loadCharactersFromFileSystem(true, sessionRef.current);
    const activeHandle = cleanCharacterHandle(loadedCharacterIdRef.current.replace(/^char-/, ''));
    if (activeHandle && params.targetUsernames.some((u) => cleanCharacterHandle(u) === activeHandle)) {
      await selectAndLoadCharacter(activeHandle);
    }
  };

  const handleRevertExpEntry = async (entryId: string) => {
    const ws = await StorageApi.revertExpDistribution(entryId);
    setCampaignWorkspace(ws);
    await loadCharactersFromFileSystem(true, sessionRef.current);
    const activeHandle = cleanCharacterHandle(loadedCharacterIdRef.current.replace(/^char-/, ''));
    if (activeHandle) {
      await selectAndLoadCharacter(activeHandle);
    }
  };

  const handleDeleteExpEntry = async (entryId: string) => {
    const ws = await StorageApi.deleteExpHistoryEntry(entryId);
    setCampaignWorkspace(ws);
  };

  // Toggle GM View - prompts for password 'saidaquiburro' if not yet authenticated as GM
  const handleToggleGmView = async () => {
    if(activeEnvironmentRef.current==='headquarters'&&headquartersRef.current&&!(await headquartersRef.current.canLeave()))return;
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
    characterData?: any,
    options?: { startCreationWizard?: boolean; revision?: string }
  ) => {
    revisions.current.clear();setIsEditing(false);setReviewDraft(null);
    sessionRef.current=newSession;gmViewRef.current=newSession.role==='gamemaster';actorRef.current=newSession.username;persistence.setActor(newSession.username);battlePersistence.setActor(newSession.username);
    setAuthSession(newSession);

    if (newSession.role === 'gamemaster') {
      setIsGmView(true);
      requestSeq.current++;loadedCharacterIdRef.current='';setSwitching(false);
      void loadCharactersFromFileSystem(false,newSession);
    } else if (options?.startCreationWizard && characterData) {
      setIsGmView(false);
      const cleanUser = newSession.username.toLowerCase().trim().replace(/[^a-z0-9_-]/g, '');
      const charId = `char-${cleanUser}`;
      const normalizedSeed = normalizeCharacterData(structuredClone(characterData));
      if (options.revision) {
        revisions.current.set(cleanUser, options.revision);
      }
      requestSeq.current++;
      loadedCharacterIdRef.current = charId;
      lastSavedJsonRef.current = JSON.stringify(normalizedSeed);
      isInitialMountRef.current = false;
      setSwitching(false);
      setRosterLoading(false);
      setSheetReadError('');
      setActiveCharacterId(charId);
      setData(normalizedSeed);
      writeLocal('arcana_active_character_id', charId);
      setCampaignCharacters((prev) => {
        const entry: CampaignCharacter = {
          id: charId,
          username: cleanUser,
          name: normalizedSeed.identity?.name || newSession.name || cleanUser,
          color: newSession.color || '#a855f7',
          avatarUrl: normalizedSeed.identity?.avatarUrl,
          data: normalizedSeed,
        };
        const exists = prev.some((c) => c.id === charId);
        return exists ? prev.map((c) => (c.id === charId ? entry : c)) : [...prev, entry];
      });
      setAvailableCharacters((prev) => {
        const exists = prev.some((c) => c.username === cleanUser);
        const summary: CharacterSummary = {
          id: charId,
          username: cleanUser,
          name: normalizedSeed.identity?.name || newSession.name || cleanUser,
          color: newSession.color || '#a855f7',
          avatarUrl: normalizedSeed.identity?.avatarUrl,
        };
        return exists ? prev : [...prev, summary];
      });
      setCreationWizardSeed(normalizedSeed);
      setIsCreationWizardOpen(true);
      if (!options.revision) {
        void StorageApi.getCharacter(cleanUser, true)
          .then((res) => {
            if (res.revision && actorRef.current === newSession.username) {
              revisions.current.set(cleanUser, res.revision);
            }
          })
          .catch(() => {});
      }
    } else {
      setIsGmView(false);
      void selectAndLoadCharacter(newSession.username, characterData);
    }
  };

  // Desconectar / Sair da conta (limpa o cache e volta para a tela inicial de login)
  const handleLogout = async () => {
    if(activeEnvironmentRef.current==='headquarters'&&headquartersRef.current&&!(await headquartersRef.current.canLeave()))return;
    if((persistence.hasVolatile()||battlePersistence.hasVolatile()||formDraftJournal.hasVolatile())&&!window.confirm('Há rascunhos sem confirmação local. Deseja sair mesmo assim?'))return;
    setActiveEnvironment('sheet');
    requestSeq.current++;sessionRef.current=null;gmViewRef.current=false;persistence.setActor(null);battlePersistence.setActor(null);actorRef.current=null;setDraftNotice(null);setSwitching(false);
    revisions.current.clear();loadedCharacterIdRef.current='';setSheetReadError('');setRosterLoading(false);setIsEditing(false);setReviewDraft(null);setDiceRollRequest(null);setIsCreationWizardOpen(false);setCreationWizardSeed(null);writeLocal('arcana_auth_session',null);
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
  const [activeEnvironment, setActiveEnvironment] = useState<Environment>('sheet');
  const [hqNav,setHqNav]=useState<{tab:HqNavTab;step:number}>({tab:'overview',step:0});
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
  const [battleQuick,setBattleQuick] = useState<'sheet'|'equipment'|'allies'|null>(null);
  useEffect(() => setBattleQuick(null), [activeEnvironment,activeCharacterId,authSession?.username]);
  const [isRollBucketOpen, setIsRollBucketOpen] = useState(false);
  const [isFormRecoveryOpen,setIsFormRecoveryOpen]=useState(false);
  const [pendingLevelUps, setPendingLevelUps] = useState<LevelUpCandidate[]>([]);
  const [levelUpReviewOpen, setLevelUpReviewOpen] = useState(false);
  useEffect(() => { if (!isEditing) { setPendingLevelUps([]); setLevelUpReviewOpen(false); } }, [isEditing]);
  const [isExpAddModalOpen, setIsExpAddModalOpen] = useState(false);
  const [isAtlasOpen, setIsAtlasOpen] = useState(false);
  const [atlasInitialZone, setAtlasInitialZone] = useState('3');
  const [isCreationWizardOpen, setIsCreationWizardOpen] = useState(false);
  const [creationWizardSeed, setCreationWizardSeed] = useState<CharacterData | null>(null);
  const [isSpellCalcOpen, setIsSpellCalcOpen] = useState(false);
  const [spellCalcAbility, setSpellCalcAbility] = useState<Ability | null>(null);
  const [spellCalcSeed, setSpellCalcSeed] = useState<SpellConfig | undefined>(undefined);
  const [isRitualCalcOpen, setIsRitualCalcOpen] = useState(false);
  const [ritualSpellSeed, setRitualSpellSeed] = useState<SpellConfig | undefined>(undefined);
  const recoveryScope=authSession&&(isGmView||authSession.username===activeCharacterId.replace(/^char-/,''))?JSON.stringify([authSession.username,activeCharacterId]):undefined;
  useEffect(()=>{setIsGuideOpen(false);setIsFocusExpModalOpen(false);setIsExpAddModalOpen(false);setIsAtlasOpen(false);setPendingLevelUps([]);setLevelUpReviewOpen(false);setIsAuroraOpen(false);setSettingsOpen(false);setAlertsOpen(false);setIsNotesModalOpen(false);setModalInitialNoteId(null);setIsRestModalOpen(false);setIsRollBucketOpen(false);setDiceRollRequest(null);setIsFormRecoveryOpen(false);setGmModifierTarget(null);setActiveViewerModifier(null);setCharacterToDelete(null);setCharacterToChangePassword(null);setCharacterToRename(null);setIsCampaignGmModalOpen(false);setIsPeerViewerOpen(false);setCalendarOpen(false);setIsSpellCalcOpen(false);setSpellCalcAbility(null);setSpellCalcSeed(undefined);setIsRitualCalcOpen(false);setRitualSpellSeed(undefined)},[authSession?.username,activeCharacterId]);
  const [dockOrigin,setDockOrigin]=useState<{tool:DockTool;restore:()=>void}|null>(null);
  const dockOpen=dockOrigin&&({auth:isAuthModalOpen,exp:isFocusExpModalOpen,rest:isRestModalOpen,dice:isRollBucketOpen,party:isPeerViewerOpen,notes:isNotesModalOpen,atlas:isAtlasOpen,guide:isGuideOpen,notifications:alertsOpen,settings:settingsOpen,recovery:isFormRecoveryOpen,calendar:calendarOpen,aurora:isAuroraOpen,spells:isSpellCalcOpen,rituals:isRitualCalcOpen})[dockOrigin.tool];
  useEffect(()=>{if(dockOrigin&&!dockOpen)setDockOrigin(null)},[dockOrigin,dockOpen]);
  useEffect(()=>setDockOrigin(null),[authSession?.username,activeCharacterId,activeEnvironment]);
  const dockBack=(tool:DockTool)=>dockOrigin?.tool===tool&&dockOpen?()=>{const restore=dockOrigin.restore;setDockOrigin(null);restore()}:null;
  const {rollBucketEntries,rollBucketVisibleSheets,setRollBucketVisibleSheets}=useRollBucket(authSession?.username??null);

  const partyViewerInfo = useMemo(() => {
    if (isGmView) {
      const others = campaignCharacters.filter((c) => c.id !== activeCharacterId);
      return {
        sharedCampaigns: campaignWorkspace.campaigns,
        peers: others.length > 0 ? others : campaignCharacters,
      };
    }
    return getCampaignPeersForCharacter(
      authSession?.username,
      campaignCharacters,
      campaignWorkspace.campaigns
    );
  }, [isGmView, authSession?.username, activeCharacterId, campaignCharacters, campaignWorkspace.campaigns]);

  const rollBucketSheets = useMemo(
    () => [
      ...campaignCharacters.map((c) => ({
        key: (c.username || c.id.replace(/^char-/, '')).toLowerCase(),
        label: c.data?.identity?.name || c.name || c.username || c.id,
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
    setSheetInitPrompt(null);setDismissedSheetInitId(null);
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
          if(!active||actorRef.current!==authSession.username||activeEnvironmentRef.current!=='sheet')return;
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
    const actor=actorRef.current,sequence=requestSeq.current,character=loadedCharacterIdRef.current;
    const valid=()=>actor===actorRef.current&&sequence===requestSeq.current&&character===loadedCharacterIdRef.current;
    try {
      if(!authSession?.username||authSession.role!=='player')throw new Error('Sessão de jogador necessária');
      const snap=await StorageApi.getBattleSnapshot();if(!snap)throw new Error('Revisão indisponível');
      if(!valid())return;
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
      if(!valid())return;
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
      if(valid())setSyncStatus('erro');console.error('Failed to submit sheet initiative roll:', err);
    }
  };

  const {pinnedOnScreenNoteId,handleTogglePinOnScreen}=useScopedNotePin(authSession?.username??null,activeCharacterId);

  const handleOpenModifierDetails = (name: string, type: string = 'Atributo') => {
    const mod = data.gmModifiers?.[name];
    if (mod) {
      setActiveViewerModifier({ name, type, modifier: mod });
    }
  };

  const applySheetMutation=useGuardedSheetMutation(authSession?.username??null,activeCharacterId,canEditActiveCharacter,actorRef,loadedCharacterIdRef,setData,`${authSession?.role??''}:${isGmView}`);
  const {handleApplyRest,handleSaveGmModifier,handleUpdateNotes,handleUpdateNotifications,updateInventory,updateIdentity,updateAlignment,updatePersonality,updateAttributes,updateSkills,updateDomains,addAbility,updateAbility,removeAbility,toggleAbilitySelect,addTrait,updateTrait,removeTrait,addCustomSkill,updateCustomSkill,removeCustomSkill,updateSpiritusFluxo,updateSpiritusPatrono,updateSpiritusRachadura}=useMemo(()=>createSheetActions(applySheetMutation,authSession?.role==='gamemaster'&&isGmView),[applySheetMutation,authSession?.role,isGmView]);
  const unreadNotificationsCount = useMemo(() => countUnreadNotifications(data.notifications), [data.notifications]);
  const manaRegenTotal=useMemo(()=>manaRegeneration(data),[data.personality,data.domains,data.spiritus]);
  const hpRegenTotal=useMemo(()=>healthRegeneration(data),[data.personality,data.attributes?.physical?.constitution,data.gmModifiers,data.spiritus]);
  const levelUpPreview = useMemo(() => previewLevelUp(data, pendingLevelUps), [data, pendingLevelUps]);
  const levelUpStatus = levelUpPreview.status;
  const projectedData = isEditing && levelUpPreview.valid ? levelUpPreview.data : data;
  const queueLevelUp = (candidate: LevelUpCandidate) => {
    if (!isEditing || !canEditActiveCharacter) return;
    setPendingLevelUps(prev => {
      const next = [...prev, candidate];
      return previewLevelUp(data, next).valid ? next : prev;
    });
  };
  const finishEditing = () => {
    if (!canEditActiveCharacter) return;
    if (!isEditing) { setIsEditing(true); return; }
    if (pendingLevelUps.length) setLevelUpReviewOpen(true);
    else setIsEditing(false);
  };
  const handleConfirmLevelUp = () => {
    if (!canEditActiveCharacter || !isEditing || !pendingLevelUps.length || !levelUpPreview.valid) return;
    const selections = [...pendingLevelUps];
    const reviewedCost = levelUpPreview.cost;
    const reviewedBalance = levelUpPreview.before.remainingExp;
    applySheetMutation(prev => {
      const fresh = previewLevelUp(prev, selections);
      return fresh.valid && fresh.cost === reviewedCost && fresh.before.remainingExp === reviewedBalance ? fresh.data : prev;
    });
    setPendingLevelUps([]);
    setLevelUpReviewOpen(false);
    setIsEditing(false);
  };
  const rollAttribute=(name:string,value:number,theme:'rose'|'cyan'|'emerald'|'amber')=>{if(!isEditing)setDiceRollRequest(sheetAttributeRequest(data,name,value,theme))};
  const rollSkill=(name:string,dots:number,theme:'rose'|'cyan'|'emerald')=>{if(!isEditing)setDiceRollRequest(sheetSkillRequest(data,'skill',name,dots,theme))};
  const rollPersonality=(name:string,value:number)=>{if(!isEditing)setDiceRollRequest(sheetSkillRequest(data,'personality',name,value,'violet'))};
  const rollDomain=(name:string,value:number,theme:'blue'|'cyan'|'violet'|'orange'|'emerald')=>{if(!isEditing)setDiceRollRequest(sheetSkillRequest(data,'domain',name,value,theme))};
  const rollFluxo=()=>{if(!isEditing)setDiceRollRequest(sheetSpiritusRequest(data,'Fluxo'))};
  const rollPatrono=()=>{if(!isEditing)setDiceRollRequest(sheetSpiritusRequest(data,'Patrono'))};
  const rollDamage=(name:string,actionName:string,formula:string,damageType:string,ap?:number,precision?:number)=>{if(!isEditing)setDiceRollRequest(sheetDamageRequest(name,actionName,formula,damageType,ap,precision))};
  const consumeCharacterInventoryItem = (itemId: string, qtyToConsume: number): { ok: boolean; error?: string } => {
    const qty = Math.max(1, Math.trunc(qtyToConsume || 0));
    if (!canEditActiveCharacter) {
      return { ok: false, error: 'Você não possui permissão para consumir itens da ficha ativa.' };
    }
    const items = latestDataRef.current.inventory?.generalItems || [];
    const target = items.find((i) => i.id === itemId);
    if (!target) {
      return { ok: false, error: 'Item não encontrado no inventário pessoal da ficha.' };
    }
    if ((target.quantity || 0) < qty) {
      return {
        ok: false,
        error: `Quantidade insuficiente de "${target.name}" (disponível: ${target.quantity}, solicitado: ${qty}).`,
      };
    }
    applySheetMutation((prev) => {
      const currentItems = prev.inventory?.generalItems || [];
      const found = currentItems.find((i) => i.id === itemId);
      if (!found || (found.quantity || 0) < qty) return prev;
      const nextItems = currentItems
        .map((i) => (i.id === itemId ? { ...i, quantity: i.quantity - qty } : i))
        .filter((i) => i.quantity > 0);
      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          generalItems: nextItems,
        },
      };
    });
    return { ok: true };
  };
  const spellExecutedIdsRef = useRef<Set<string>>(new Set());
  const bruxoCombatEngineRef = useRef<typeof import('./utils/bruxoCombatEngine') | null>(null);
  useEffect(() => {
    if (!isSpellCalcOpen || bruxoCombatEngineRef.current) return;
    void import('./utils/bruxoCombatEngine').then((mod) => {
      bruxoCombatEngineRef.current = mod;
    });
  }, [isSpellCalcOpen]);
  const spendCharacterAtma = (
    allocations: Partial<Record<Exclude<ManaPoolKey, 'alma'>, number>>,
    actionExecutionId: string,
  ): { ok: boolean; error?: string } => {
    if (!canEditActiveCharacter) {
      return { ok: false, error: 'Você não possui permissão para debitar Atma da ficha ativa.' };
    }
    const engine = bruxoCombatEngineRef.current;
    if (!engine) {
      void import('./utils/bruxoCombatEngine').then((mod) => {
        bruxoCombatEngineRef.current = mod;
      });
      return { ok: false, error: 'Motor de gasto arcano carregando, tente confirmar novamente em instantes.' };
    }
    const dryCheck = engine.applyAtmaAllocationIdempotent(
      latestDataRef.current,
      { allocations, actionExecutionId },
      new Set(spellExecutedIdsRef.current),
    );
    if ('error' in dryCheck) {
      return { ok: false, error: dryCheck.error };
    }
    if (dryCheck.duplicateSkipped) {
      return { ok: true };
    }
    applySheetMutation((prev) => {
      const applied = engine.applyAtmaAllocationIdempotent(
        prev,
        { allocations, actionExecutionId },
        spellExecutedIdsRef.current,
      );
      return applied.ok ? applied.data : prev;
    });
    return { ok: true };
  };
  const recoverCharacterAlma = (
    almaAmount: number,
    distribution: Partial<Record<Exclude<ManaPoolKey, 'alma'>, number>>,
  ): { ok: boolean; error?: string } => {
    if (!canEditActiveCharacter) {
      return { ok: false, error: 'Você não possui permissão para converter Alma da ficha ativa.' };
    }
    const engine = bruxoCombatEngineRef.current;
    if (!engine) {
      void import('./utils/bruxoCombatEngine').then((mod) => {
        bruxoCombatEngineRef.current = mod;
      });
      return { ok: false, error: 'Motor de conversão Alma → Atma carregando, tente confirmar novamente em instantes.' };
    }
    const dryCheck = engine.resolveAlmaRecovery(latestDataRef.current, almaAmount, distribution);
    if ('error' in dryCheck) {
      return { ok: false, error: dryCheck.error };
    }
    applySheetMutation((prev) => {
      const applied = engine.resolveAlmaRecovery(prev, almaAmount, distribution);
      return applied.ok ? applied.data : prev;
    });
    return { ok: true };
  };
  // Save to local storage whenever data changes
  useEffect(() => {
    writeLocal('arcana_character_data',JSON.stringify(data));
  }, [data]);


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

    let scrollFrame=0;
    const onScroll=()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;handleScroll()})};
    window.addEventListener('scroll',onScroll,{passive:true});
    handleScroll();

    return () => {
      window.removeEventListener('scroll',onScroll);cancelAnimationFrame(scrollFrame);
      snapObserver?.cleanup();
      if (sheetSnapObserverRef.current === snapObserver) {
        sheetSnapObserverRef.current = null;
      }
      if (navToastTimeoutRef.current) {
        clearTimeout(navToastTimeoutRef.current);
      }
    };
  }, [Boolean(authSession), activeEnvironment]);

  useEffect(()=>{
    if(activeEnvironment!=='headquarters')return;
    let frame=0;
    const read=()=>{
      if(Date.now()<programmaticScrollUntilRef.current)return;
      const anchors=Object.entries(HQ_STOPS).flatMap(([tab,stops])=>stops.flatMap((stop,step)=>{
        const node=document.getElementById(stop.id);return node?[{tab:tab as HqNavTab,step,top:node.getBoundingClientRect().top}]:[];
      })).sort((a,b)=>a.top-b.top);
      const nearest=anchors.filter(a=>a.top<=100).at(-1)??anchors[0];
      if(nearest)setHqNav(prev=>prev.tab===nearest.tab&&prev.step===nearest.step?prev:{tab:nearest.tab,step:nearest.step});
    };
    const scroll=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;read()})};
    window.addEventListener('scroll',scroll,{passive:true});scroll();
    return()=>{window.removeEventListener('scroll',scroll);cancelAnimationFrame(frame)};
  },[activeEnvironment]);
  const handleSelectHqTab=(tab:HqNavTab)=>{
    const stops=HQ_STOPS[tab],step=hqNav.tab===tab?(hqNav.step+1)%stops.length:0;
    setHqNav({tab,step});programmaticScrollUntilRef.current=Date.now()+900;
    setNavToast({label:stops[step].label,badgeClass:'bg-[#171104]/95 border-amber-400/50 text-amber-200'});
    if(navToastTimeoutRef.current)clearTimeout(navToastTimeoutRef.current);
    navToastTimeoutRef.current=setTimeout(()=>setNavToast(null),1500);
    scrollToSection(stops[step].id,undefined,24);
  };

  const scrollToSection = (id: string, fallbackId?: string, offset: number = 24) => {
    smoothScrollToElement(id, {
      fallbackId,
      offset,
      highlight: true,
      highlightDelayMs: 500,
    });
  };

  const handleToggleEnvironment = async (nextEnv: Environment) => {
    if(nextEnv===activeEnvironment)return;
    if(activeEnvironment==='headquarters'&&headquartersRef.current&&!(await headquartersRef.current.canLeave()))return;
    setDiceRollRequest(null);setNavToast(null);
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
      <Suspense fallback={<LoginPageSkeleton/>}>
        <CampaignLoginScreen
          characters={campaignCharacters}
          campaigns={campaignWorkspace.campaigns}
          isLoading={rosterLoading}
          loadError={sheetReadError}
          onRetry={()=>void loadCharactersFromFileSystem(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen bg-[#02000c] text-slate-200 font-sans pb-24 selection:bg-violet-500/30 relative overflow-x-clip">
      {/* Dynamic Galaxy Aurora Background with 3 Parallax Star Layers */}
      <GalaxyAuroraBackground />

      <div id="page-start" aria-hidden="true" className="snap-start h-px" />
      {/* Campaign Characters Roster Bar (Visível estritamente para o Mestre: isGmView) */}
      {isGmView && activeEnvironment!=='headquarters' && (
        <GmRosterBar
          characters={campaignCharacters}
          activeCharacterId={activeCharacterId}
          onSelectCharacter={(id) => {
            const cleanUser = id.replace(/^char-/, '');
            selectAndLoadCharacter(cleanUser);
          }}
          onAddCharacter={handleAddCampaignCharacter}
          onRequestDeleteCharacter={(char) => setCharacterToDelete(char)}
          onRequestChangePassword={(char) => setCharacterToChangePassword(char)}
          onRequestRenameCharacter={(char) => setCharacterToRename(char)}
          campaigns={campaignWorkspace.campaigns}
          selectedCampaignFilter={gmCampaignFilter}
          onSelectCampaignFilter={setGmCampaignFilter}
          onOpenCampaignManager={(initialTab = 'campaigns') => {
            setCampaignGmInitialTab(initialTab);
            setIsCampaignGmModalOpen(true);
          }}
          isEditing={isEditing}
          onToggleEdit={finishEditing}
          isGmView={isGmView}
        />
      )}

      {activeEnvironment!=='headquarters'&&currentDraft&&<div className="max-w-lg mx-auto relative z-10"><SyncDraftBanner message={(draftNotice?.status==='conflict'?'Conflito de revisão: rascunho protegido.':draftNotice?.status==='unverified'?'Revisão remota desconhecida: gravação bloqueada.':'Alterações pendentes para esta ficha.')+(draftNotice?.durable===false?' Cache indisponível: não feche a página.':'')} payload={currentDraft.payload} draftCount={sheetDrafts.length} blocked={!canAccessActiveCharacter||switching} onRestore={restoreCurrentDraft} onDiscard={discardCurrentDraft} onReview={()=>{if(currentDraft&&canAccessActiveCharacter){setIsEditing(false);setReviewDraft(JSON.parse(JSON.stringify(currentDraft)))}}}/></div>}
      {reviewDraft&&reviewLocal&&<SnapshotReview key={reviewDraft.id??'legacy'} isOpen local={reviewLocal} localRevision={reviewDraft.revision} loadRemote={readReviewRemote} onApply={applyReview} onClose={()=>setReviewDraft(null)}/>}
      {/* CONDITIONAL ENVIRONMENT RENDER */}
      {activeEnvironment!=='headquarters'&&sheetReadError&&loadedCharacterIdRef.current===activeCharacterId&&<div className="max-w-lg mx-auto"><FeedbackState kind="error" title="Não foi possível atualizar a ficha" detail={sheetReadError} onRetry={()=>void loadCharactersFromFileSystem(false)}/></div>}
      {activeEnvironment==='headquarters' ? (
        <Suspense fallback={<WorkspaceSkeleton variant="sheet" title="Carregando QG" accentColor="#b89258"/>}>
          <HeadquartersEnvironment key={authSession.username} ref={headquartersRef}
            campaigns={authSession.role==='gamemaster' ? campaignWorkspace.campaigns : campaignWorkspace.campaigns.filter(c=>c.characterUsernames.includes(cleanCharacterHandle(authSession.username)))}
            preferredCampaignId={gmCampaignFilter!=='all'?gmCampaignFilter:campaignWorkspace.campaigns.find(c=>c.characterUsernames.includes(cleanCharacterHandle(activeChar?.username)))?.id}
            characters={campaignCharacters} actor={authSession} isGmView={isGmView} onRoll={setDiceRollRequest} onState={setHqEditState}
            canDeposit={()=>actorRef.current===authSession.username&&!isEditingRef.current&&!hasDraft(authSession.username)} onDeposited={()=>{void loadCharactersFromFileSystem(true,sessionRef.current)}}/>
        </Suspense>
      ) : switching || (rosterLoading&&!loadedCharacterIdRef.current) ? <WorkspaceSkeleton variant={activeEnvironment === 'battleTracker' ? 'battle' : 'sheet'} title="Carregando ficha selecionada" accentColor={activeChar?.color}/> : loadedCharacterIdRef.current!==activeCharacterId ? <main className="max-w-lg mx-auto p-4"><FeedbackState kind="error" title="Ficha ainda não carregada" detail={sheetReadError||'Aguarde a confirmação dos dados no servidor.'} onRetry={()=>void (isGmView?loadCharactersFromFileSystem(false):selectAndLoadCharacter(activeCharacterId.replace(/^char-/,'')))}/></main> : activeEnvironment === 'battleTracker' ? (
        <Suspense fallback={<WorkspaceSkeleton variant="battle" accentColor={activeChar?.color}/>}><BattleTrackerEnvironment key={authSession?.username??'guest'}
          characterName={data.identity.name}
          quickPanel={battleQuick} onCloseQuickPanel={() => setBattleQuick(null)}
          characterAvatar={data.identity.avatarUrl}
          isGmView={isGmView}
          activeCharacterData={data}
          characterHandle={activeCharacterId.replace(/^char-/,'')}
          onUpdateSkillKit={canEditActiveCharacter?keys=>applySheetMutation(prev=>({...prev,combatSkillKit:keys})):undefined}
          onUpdateCharacterHealth={(nextHealth: BodyHealth) => {if(canEditActiveCharacter)applySheetMutation(prev=>({...prev,health:nextHealth}))}}
          canEditCharacter={canEditActiveCharacter}
          loggedUsername={authSession?.username}
          currentRole={authSession?.role || (isGmView ? 'gamemaster' : 'player')}
          onOpenRollBucket={() => setIsRollBucketOpen(true)}
          rollsCount={rollBucketEntries.length}
        /></Suspense>
      ) : (
        <main className="p-3 sm:p-5 max-w-lg mx-auto relative z-0 flex flex-col gap-6 pb-28">
          {isEditing && (
            <div className="sticky top-3 z-30 rounded-2xl bg-[#090616]/95 backdrop-blur-xl border border-amber-400/50 p-3 shadow-[0_10px_28px_rgba(0,0,0,0.75)] flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-white/65"><ArrowUp size={15} className="text-amber-300"/> Saldo projetado</span>
                <span className={`font-mono font-bold text-sm ${levelUpStatus.remainingExp < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>{levelUpStatus.remainingExp} EXP</span>
              </div>
              {pendingLevelUps.length > 0 && <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-amber-300">{pendingLevelUps.length} ponto(s) · {levelUpPreview.valid ? `${levelUpPreview.cost} EXP` : 'revisar seleção'}</span>
                <button type="button" onClick={() => setPendingLevelUps(prev => prev.slice(0,-1))} className="min-h-9 px-2 rounded-lg bg-white/5 text-white/80 cursor-pointer">Desfazer</button>
              </div>}
              <div className="flex gap-2">
                {pendingLevelUps.length > 0 && <button type="button" onClick={() => setPendingLevelUps([])} className="min-h-10 px-3 rounded-xl border border-white/10 text-white/65 text-xs cursor-pointer">Limpar</button>}
                <button type="button" onClick={finishEditing} className="flex-1 min-h-10 px-3 rounded-xl border border-amber-400/40 bg-amber-500/15 text-amber-200 text-sm font-semibold cursor-pointer">{pendingLevelUps.length ? 'Revisar Level Up' : 'Encerrar edição'}</button>
              </div>
            </div>
          )}

          <AnimatedSection id="identidade" index={0}>
            {(() => {
              const characterAccent = activeChar?.color || '#a855f7';
              return (
                <BentoBox
                  title="Identidade"
                  accentColor={characterAccent}
                  icon={<User size={15} />}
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
                          <div
                            className="w-1 h-1 rounded-full"
                            style={{
                              backgroundColor: characterAccent,
                              boxShadow: `0 0 8px ${characterAccent}`,
                            }}
                          />
                          <div
                            className="w-1 h-1 rounded-full opacity-60"
                            style={{ backgroundColor: characterAccent }}
                          />
                          <div
                            className="w-1 h-1 rounded-full opacity-30"
                            style={{ backgroundColor: characterAccent }}
                          />
                        </>
                      ) : (
                        <>
                          <div
                            className="w-1 h-1 rounded-full opacity-30 group-hover:opacity-55 transition-all duration-300"
                            style={{ backgroundColor: characterAccent }}
                          />
                          <div
                            className="w-1 h-1 rounded-full opacity-30 group-hover:opacity-55 transition-all duration-300"
                            style={{ backgroundColor: characterAccent }}
                          />
                          <div
                            className="w-1 h-1 rounded-full opacity-30 group-hover:opacity-55 transition-all duration-300"
                            style={{ backgroundColor: characterAccent }}
                          />
                        </>
                      )}
                    </div>
                  }
                >

                  <Identity
                    data={data.identity}
                    update={updateIdentity}
                    readonly={!isEditing}
                    expanded={isIdentityExpanded}
                    showBackground={false}
                    accentColor={characterAccent}
                    onOpenAtlas={(zoneId) => {
                      setAtlasInitialZone(zoneId || '3');
                      setIsAtlasOpen(true);
                    }}
                  />

                  <div
                    className={`transition-all duration-500 ease-in-out alignment-container ${
                      isIdentityExpanded ? 'mt-6 pt-6 border-t border-white/5' : 'mt-3.5 pt-3.5 border-t border-white/5'
                    }`}
                    onClick={(e) => {
                      if (isEditing) e.stopPropagation();
                    }}
                  >
                    <h3
                      style={{
                        color: isIdentityExpanded ? `${characterAccent}ee` : `${characterAccent}99`,
                      }}
                      className={`cosmic-section-b tracking-widest uppercase font-medium transition-all ${
                        isIdentityExpanded ? 'text-[10px] mb-4' : 'text-[9px] mb-2'
                      }`}
                    >
                      Alinhamento
                    </h3>
                    <Alignment data={data.alignment} update={updateAlignment} readonly={!isEditing} expanded={isIdentityExpanded} />
                  </div>

                  <IdentityBackgroundSection
                    data={data.identity}
                    update={updateIdentity}
                    readonly={!isEditing}
                    expanded={isIdentityExpanded}
                    accentColor={characterAccent}
                  />
                </BentoBox>
              );
            })()}
          </AnimatedSection>

          {/* 2. Vantagens & Desvantagens */}
          <AnimatedSection id="vantagens" index={1}>
            <BentoBox 
              title="Vantagens & Desvantagens" 
              titleClassName="text-violet-400"
              icon={<Scale size={15} className="text-violet-400 drop-shadow-[0_0_8px_rgba(167,139,250,0.5)]" />}
            >
              <Traits key={JSON.stringify([authSession?.username,activeCharacterId])} data={data.traits} add={addTrait} update={updateTrait} remove={removeTrait} readonly={!isEditing} />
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
                data={projectedData.personality} 
                update={updatePersonality} 
                readonly={!isEditing} 
                onRoll={isLevelUp ? undefined : rollPersonality}
                gmModifiers={data.gmModifiers}
                onConfigureGmModifier={(name) => setGmModifierTarget({ name, type: 'Personalidade' })}
                onViewModifierDetails={(name, mod) => setActiveViewerModifier({ name, type: 'Personalidade', modifier: mod })}
                isGmView={isGmView}
                levelUpMode={isLevelUp}
                levelUpCandidates={levelUpStatus.personality}
                onLevelUp={queueLevelUp}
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
                data={projectedData.domains} 
                update={updateDomains} 
                readonly={!isEditing} 
                onRoll={isLevelUp ? undefined : rollDomain}
                gmModifiers={data.gmModifiers}
                onConfigureGmModifier={(name) => setGmModifierTarget({ name, type: 'Domínio' })}
                onViewModifierDetails={(name, mod) => setActiveViewerModifier({ name, type: 'Domínio', modifier: mod })}
                isGmView={isGmView}
                levelUpMode={isLevelUp}
                levelUpCandidates={levelUpStatus.domains}
                onLevelUp={queueLevelUp}
              />
            </div>
          </AnimatedSection>

          {/* 5. Spiritus */}
          <AnimatedSection id="spiritus" index={4}>
            <Spiritus 
              data={projectedData.spiritus || initialCharacterData.spiritus!}
              updateFluxo={updateSpiritusFluxo}
              updatePatrono={updateSpiritusPatrono}
              updateRachadura={updateSpiritusRachadura}
              readonly={!isEditing}
              onRollFluxo={isLevelUp ? undefined : rollFluxo}
              onRollPatrono={isLevelUp ? undefined : rollPatrono}
              gmModifierFluxo={data.gmModifiers?.['Fluxo']}
              gmModifierPatrono={data.gmModifiers?.['Patrono']}
              onConfigureGmModifier={(name) => setGmModifierTarget({ name, type: 'Spiritus' })}
              onViewModifierDetails={(name, mod) => setActiveViewerModifier({ name, type: 'Spiritus', modifier: mod })}
              isGmView={isGmView}
              levelUpMode={isLevelUp}
              fluxoCandidate={levelUpStatus.spiritus.fluxo}
              patronoCandidate={levelUpStatus.spiritus.patrono}
              onLevelUp={queueLevelUp}
            />
          </AnimatedSection>

          {/* 6. Atributos & Perícias Físicos */}
          <SheetFocusSections data={projectedData} isEditing={isEditing} isLevelUp={isLevelUp} levelUpStatus={levelUpStatus} onRequestLevelUp={queueLevelUp} isGmView={isGmView} applySheetMutation={applySheetMutation} onOpenFocusModal={()=>setIsFocusExpModalOpen(true)} actions={{updateAttributes,updateSkills,addCustomSkill,updateCustomSkill,removeCustomSkill}} rollAttribute={rollAttribute} rollSkill={rollSkill} setGmModifierTarget={setGmModifierTarget} handleOpenModifierDetails={handleOpenModifierDetails} setActiveViewerModifier={setActiveViewerModifier}/>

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
                onNaturezaChange={(domain, v) => applySheetMutation(prev => ({ ...prev, naturezaSpent: { ...prev.naturezaSpent, [domain]: v } }))}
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
                update={(part, idx, val) => applySheetMutation(prev => {
                  const newPart = [...prev.health[part]];
                  newPart[idx] = val;
                  return { ...prev, health: { ...prev.health, [part]: newPart } };
                })}
                readonly={!canEditActiveCharacter} 
                isGmView={isGmView}
                isEditing={isEditing}
                onResizePart={(part, delta) => applySheetMutation(prev => {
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
              <Suspense fallback={<div role="status" aria-label="Carregando habilidades" className="h-24 rounded-xl bg-white/5 animate-pulse"/>}><Abilities key={JSON.stringify([authSession?.username,activeCharacterId])} preferenceScope={JSON.stringify([authSession?.username,activeCharacterId])}
                data={data.abilities} 
                add={addAbility} 
                update={updateAbility}
                remove={removeAbility} 
                toggleSelect={toggleAbilitySelect}
                readonly={!isEditing} 
                characterData={data}
                isGamemaster={authSession?.role === 'gamemaster' || isGmView}
                onOpenSpellCalculator={(ab) => {
                  setSpellCalcAbility(ab ?? null);
                  setSpellCalcSeed(undefined);
                  setIsSpellCalcOpen(true);
                }}
                onOpenRitualCalculator={() => {
                  setRitualSpellSeed(undefined);
                  setIsRitualCalcOpen(true);
                }}
              /></Suspense>
            </BentoBox>
          </AnimatedSection>
        </main>
      )}



      {authSession&&<DockReturnContext.Provider value={dockBack('calendar')}><DeferredDialog key={'calendar:'+authSession.username+':'+calendarEntry} open={calendarOpen} title="Calendários" theme="cyan" onClose={()=>setCalendarOpen(false)}>
        <CampaignCalendarModal entry={calendarEntry} isOpen={calendarOpen} onClose={()=>setCalendarOpen(false)} actor={authSession} gm={authSession.role==='gamemaster'&&isGmView}
         campaigns={authSession.role==='gamemaster'?campaignWorkspace.campaigns:campaignWorkspace.campaigns.filter(c=>c.characterUsernames.includes(cleanCharacterHandle(authSession.username)))}
         preferredCampaignId={(activeEnvironment==='headquarters'?headquartersRef.current?.getCampaignId():undefined)??(gmCampaignFilter!=='all'?gmCampaignFilter:campaignWorkspace.campaigns.find(c=>c.characterUsernames.includes(cleanCharacterHandle(activeChar?.username)))?.id)}/>
      </DeferredDialog></DockReturnContext.Provider>}
      {/* Dice Roller Tool */}
      <DeferredDialog key={JSON.stringify(['dice',authSession?.username,activeCharacterId])} open={Boolean(diceRollRequest)} title="Rolador de dados" onClose={()=>setDiceRollRequest(null)}>
      <DiceRollerModal 
        request={diceRollRequest} 
        onPrepareHQSupport={async(f,id,skill)=>{if(!headquartersRef.current)throw Error('QG indisponível.');await headquartersRef.current.prepareSupport(f,id,skill)}}
        onClose={() => setDiceRollRequest(null)} 
        attributes={diceRollRequest?.headquarters?undefined:data.attributes}
        spiritus={diceRollRequest?.headquarters?undefined:data.spiritus}
        focusConfig={diceRollRequest?.headquarters?undefined:data.focusConfig}
        gmModifiers={diceRollRequest?.headquarters?undefined:data.gmModifiers}
        characterData={diceRollRequest?.headquarters?undefined:data}
        canEditCharacter={canEditActiveCharacter}
        rollerIdentity={{
          name: diceRollRequest?.headquarters?.name || data.identity?.name || authSession?.name || authSession?.username || 'Personagem',
          username: authSession?.username,
          color: diceRollRequest?.headquarters?'#b89258':activeChar?.color || '#a855f7',
          isGm: isGmView || authSession?.role === 'gamemaster',
        }}
      /></DeferredDialog>

      {/* Guia de Ferramentas & Usabilidade (?) */}
      <DockReturnContext.Provider value={dockBack('guide')}><DeferredDialog key={JSON.stringify(['isGuideOpen',authSession?.username,activeCharacterId])} open={isGuideOpen} title="Guia de ferramentas" onClose={()=>setIsGuideOpen(false)}>
      <UserGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        characterData={data}
        initialTab={guideInitialTab}
      /></DeferredDialog></DockReturnContext.Provider>

      {/* Focos & Calculadora de EXP */}
      <DockReturnContext.Provider value={dockBack('exp')}><DeferredDialog key={JSON.stringify(['isFocusExpModalOpen',authSession?.username,activeCharacterId])} open={isFocusExpModalOpen} title="Focos e experiência" onClose={()=>setIsFocusExpModalOpen(false)}>
      <FocusExpModal
        isOpen={isFocusExpModalOpen}
        onClose={() => setIsFocusExpModalOpen(false)}
        characterData={projectedData}
        onUpdateFocusConfig={(newConfig) => {
          if(!canEditActiveCharacter||!isEditing||pendingLevelUps.length)return;
          applySheetMutation((prev) => ({
            ...prev,
            focusConfig: newConfig
          }));
        }}
        onUpdateExpBudget={(newBudget) => {
          if(!canEditActiveCharacter)return;
          applySheetMutation((prev) => ({
            ...prev,
            expBudget: newBudget
          }));
        }}
        onOpenAddExp={() => setIsExpAddModalOpen(true)}
        readonly={!isEditing || pendingLevelUps.length > 0}
        expReadonly={!canEditActiveCharacter}
        isLevelUp={isEditing}
        onToggleLevelUp={finishEditing}
      /></DeferredDialog></DockReturnContext.Provider>

      {isExpAddModalOpen && (
        <Suspense fallback={<DialogLoading title="Adicionar EXP" onClose={()=>setIsExpAddModalOpen(false)} theme="amber"/>}>
          <ExpAddModal
            isOpen={true}
            onClose={() => setIsExpAddModalOpen(false)}
            expBudget={data.expBudget || { initial: 1100, campaign: 0 }}
            totalSpent={levelUpPreview.before.totalSpent}
            readonly={!canEditActiveCharacter}
            onApplyBudget={(newBudget) => {
              if (!canEditActiveCharacter) return;
              applySheetMutation((prev) => ({
                ...prev,
                expBudget: newBudget,
              }));
            }}
          />
        </Suspense>
      )}

      <LevelUpConfirmModal isOpen={levelUpReviewOpen} selections={pendingLevelUps}
        remainingExp={levelUpPreview.before.remainingExp} cost={levelUpPreview.cost} valid={levelUpPreview.valid}
        onClose={() => setLevelUpReviewOpen(false)} onConfirm={handleConfirmLevelUp}/>

      {/* Atlas */}
      <DockReturnContext.Provider value={dockBack('atlas')}><LazyAtlasModal
        isOpen={isAtlasOpen}
        onClose={() => setIsAtlasOpen(false)}
        initialZoneId={atlasInitialZone}
        selectedLanguages={data.identity.languages || []}
        readonly={!isEditing}
        onToggleLanguage={(lang) => {
          if (!isEditing) return;
          const current = data.identity.languages || [];
          updateIdentity(
            'languages',
            current.includes(lang) ? current.filter((x) => x !== lang) : [...current, lang]
          );
        }}
      /></DockReturnContext.Provider>

      {isCreationWizardOpen && creationWizardSeed && (
        <Suspense fallback={<DialogLoading title="Criação de ficha" onClose={()=>{setIsCreationWizardOpen(false);setCreationWizardSeed(null)}} accentColor={activeChar?.color}/>}>
          <CharacterCreationWizard
            isOpen={isCreationWizardOpen}
            initialData={creationWizardSeed}
            onSaveProgress={(draft) => {
              const cleanDraft = normalizeCharacterData(structuredClone(draft));
              setData(cleanDraft);
            }}
            onComplete={(finalData) => {
              const cleanFinal = normalizeCharacterData(structuredClone(finalData));
              setData(cleanFinal);
              setIsCreationWizardOpen(false);
              setCreationWizardSeed(null);
            }}
            onExitToSheet={(draft) => {
              const cleanDraft = normalizeCharacterData(structuredClone(draft));
              setData(cleanDraft);
              setIsCreationWizardOpen(false);
              setCreationWizardSeed(null);
            }}
          />
        </Suspense>
      )}

      {/* Autenticação & Troca de Conta / Ficha File-System */}
      {isAuthModalOpen && (
        <DockReturnContext.Provider value={dockBack('auth')}><Suspense fallback={<DialogLoading title="Conta" onClose={()=>setIsAuthModalOpen(false)} accentColor={activeChar?.color}/>}>
          <AuthModal
            isOpen={true}
            onClose={() => setIsAuthModalOpen(false)}
            availableCharacters={availableCharacters}
            onLoginSuccess={handleLoginSuccess}
            defaultTab={authModalTab}
            key={JSON.stringify([authSession?.username, activeCharacterId])}
            currentSession={authSession}
            sheetSettings={canEditActiveCharacter ? {
              name: data.identity.name, player: data.identity.playerName || '', login: activeChar?.username || currentEntity,
              color: activeChar?.color || authSession?.color || '#a855f7',
              save: (name, player) => applySheetMutation(prev => ({...prev, identity:{...prev.identity, name, playerName:player}})),
              rename: isGmView && authSession?.role === 'gamemaster' && activeChar && !currentDraft ? () => {
                setIsAuthModalOpen(false);
                setCharacterToRename(activeChar);
              } : undefined,
            } : undefined}
            onLogout={handleLogout}
          />
        </Suspense></DockReturnContext.Provider>
      )}

      {/* Confirmação de Exclusão de Ficha pelo Game Master */}
      {!!characterToDelete && (
        <Suspense fallback={<DialogLoading title="Excluir ficha" onClose={()=>setCharacterToDelete(null)} theme="rose"/>}>
          <DeleteCharacterModal
            isOpen={true}
            onClose={() => setCharacterToDelete(null)}
            characterUsername={characterToDelete.id.replace(/^char-/, '')}
            characterName={characterToDelete.name}
            onConfirmDelete={handleConfirmDeleteCharacter}
          />
        </Suspense>
      )}

      {/* Alteração de Senha de Ficha pelo Game Master */}
      {!!characterToChangePassword && isGmView && (
        <Suspense fallback={<DialogLoading title="Alterar senha" onClose={()=>setCharacterToChangePassword(null)} accentColor={activeChar?.color}/>}>
          <ChangeCharacterPasswordModal
            isOpen={true}
            onClose={() => setCharacterToChangePassword(null)}
            characterUsername={characterToChangePassword.username || characterToChangePassword.id.replace(/^char-/, '')}
            characterName={characterToChangePassword.name}
            onConfirmChangePassword={handleConfirmChangeCharacterPassword}
          />
        </Suspense>
      )}

      {/* Renomear Conta & Login pelo Game Master */}
      {!!characterToRename && isGmView && (
        <Suspense fallback={<DialogLoading title="Renomear conta" onClose={()=>setCharacterToRename(null)} accentColor={activeChar?.color}/>}>
          <RenameAccountModal
            isOpen={true}
            onClose={() => setCharacterToRename(null)}
            characterUsername={characterToRename.username || characterToRename.id.replace(/^char-/, '')}
            characterName={characterToRename.data?.identity?.name || characterToRename.name}
            onConfirmRename={handleConfirmRenameCharacter}
          />
        </Suspense>
      )}

      {/* Gerenciador de Campanhas & Distribuição de EXP (GM) */}
      {isCampaignGmModalOpen && isGmView && (
        <Suspense fallback={<DialogLoading title="Campanhas" onClose={()=>setIsCampaignGmModalOpen(false)} theme="amber"/>}>
          <CampaignGmModal
            isOpen={true}
            onClose={() => setIsCampaignGmModalOpen(false)}
            initialTab={campaignGmInitialTab}
            workspace={campaignWorkspace}
            characters={campaignCharacters}
            onSaveWorkspace={handleSaveCampaignWorkspace}
            onDistributeExp={handleDistributeExpByGm}
            onRevertExpEntry={handleRevertExpEntry}
            onDeleteExpEntry={handleDeleteExpEntry}
            onRequestRenameCharacter={(char) => setCharacterToRename(char)}
          />
        </Suspense>
      )}

      {/* Visualizador Reduzido de Companheiros da Campanha */}
      {isPeerViewerOpen && (
        <DockReturnContext.Provider value={dockBack('party')}><Suspense fallback={<DialogLoading title="Grupo" onClose={()=>setIsPeerViewerOpen(false)} accentColor={activeChar?.color}/>}>
          <CampaignPeerModal
            isOpen={true}
            onClose={() => setIsPeerViewerOpen(false)}
            peers={partyViewerInfo.peers}
          />
        </Suspense></DockReturnContext.Provider>
      )}

      <DockReturnContext.Provider value={dockBack('settings')}><DeferredDialog open={settingsOpen} title="Configurações" onClose={()=>setSettingsOpen(false)}>{settingsOpen && <InterfaceSettings onClose={()=>setSettingsOpen(false)}/>}</DeferredDialog></DockReturnContext.Provider>
      <DockReturnContext.Provider value={dockBack('notifications')}><DeferredDialog open={alertsOpen} title="Notificações" onClose={()=>setAlertsOpen(false)}>
        <NotificationHistoryModal isOpen={alertsOpen} onClose={()=>setAlertsOpen(false)}
          notifications={[...(data.notifications || [])].sort((a,b)=>b.createdAt-a.createdAt)}
          accentColor={activeChar?.color} readonly={!canEditActiveCharacter}
          onMarkAsRead={id=>handleUpdateNotifications(markNotificationRead(data.notifications || [],id))}
          onMarkAllAsRead={()=>handleUpdateNotifications(markAllNotificationsRead(data.notifications || []))}
          onDeleteNotification={id=>handleUpdateNotifications(removeNotification(data.notifications || [],id))}
          onClearAll={()=>handleUpdateNotifications(clearNotifications())}/>
      </DeferredDialog></DockReturnContext.Provider>
      <DockReturnContext.Provider value={dockBack('aurora')}><DeferredDialog key={JSON.stringify(['isAuroraOpen',authSession?.username,activeCharacterId])} open={isAuroraOpen} title="Aurora" onClose={()=>setIsAuroraOpen(false)}>
      <AuroraAssistant entry={auroraEntry} key={auroraEntry}
        preferenceScope={JSON.stringify([authSession?.username,activeCharacterId])}
        readonly={!canEditActiveCharacter}
        isOpen={isAuroraOpen}
        onClose={() => setIsAuroraOpen(false)}
        characterData={data}
        onUpdateCharacterData={(updater) => {
          if(canEditActiveCharacter)applySheetMutation(updater);
        }}
        accentColor={activeChar?.color || '#a855f7'}
      /></DeferredDialog></DockReturnContext.Provider>

      {/* Modal de Modificador do GM (Bônus & Vantagem/Desvantagem) */}
      <DeferredDialog open={!!gmModifierTarget && isGmView} title="Modificador do GM" theme="amber" onClose={()=>setGmModifierTarget(null)}><GmModifierModal
        isOpen={!!gmModifierTarget && isGmView}
        onClose={() => setGmModifierTarget(null)}
        targetName={gmModifierTarget?.name || ''}
        targetType={gmModifierTarget?.type || 'attribute'}
        currentModifier={gmModifierTarget ? data.gmModifiers?.[gmModifierTarget.name] : undefined}
        onSaveModifier={handleSaveGmModifier}
        isGmView={isGmView}
      /></DeferredDialog>

      {/* Modal de Anotações Dinâmicas (Caderno de Notas) */}
      <DockReturnContext.Provider value={dockBack('notes')}><DeferredDialog key={JSON.stringify(['isNotesModalOpen',authSession?.username,activeCharacterId])} open={isNotesModalOpen} title="Anotações" onClose={()=>setIsNotesModalOpen(false)}>
      <NotesModal
        isOpen={isNotesModalOpen}
        onClose={() => {
          setIsNotesModalOpen(false);
          setModalInitialNoteId(null);
        }}
        notes={data.notes || []}
        onUpdateNotes={handleUpdateNotes}
        accentColor={activeChar?.color}
        readonly={!canEditActiveCharacter}
        pinnedOnScreenNoteId={pinnedOnScreenNoteId}
        onTogglePinOnScreen={handleTogglePinOnScreen}
        initialNoteId={modalInitialNoteId}
      /></DeferredDialog></DockReturnContext.Provider>

      {/* Floating Pinned Notes Widget */}
      <FloatingNotesWidget
        notes={data.notes || []}
        onOpenNoteModal={(noteId) => {
          setModalInitialNoteId(noteId);
          setIsNotesModalOpen(true);
        }}
        readonly={!canEditActiveCharacter}
      />

      {/* Modal de Detalhes de Modificador (Visualização para Jogador e Mestre) */}
      <DeferredDialog open={!!activeViewerModifier} title="Modificadores" theme="amber" onClose={()=>setActiveViewerModifier(null)}><ModifierDetailsModal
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
      /></DeferredDialog>

      {/* Modal de Descanso Parcial / Total (0 a 10) */}
      <DockReturnContext.Provider value={dockBack('rest')}><DeferredDialog key={JSON.stringify(['isRestModalOpen',authSession?.username,activeCharacterId])} open={isRestModalOpen} title="Descanso" onClose={()=>setIsRestModalOpen(false)}>
      <RestModal
        isOpen={isRestModalOpen}
        onClose={() => setIsRestModalOpen(false)}
        characterData={data}
        onApplyRest={handleApplyRest}
        readonly={!canEditActiveCharacter}
      /></DeferredDialog></DockReturnContext.Provider>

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
      <DockReturnContext.Provider value={dockBack('dice')}><DeferredDialog key={JSON.stringify(['isRollBucketOpen',authSession?.username,activeCharacterId])} open={isRollBucketOpen} title="Balde de rolagens" onClose={()=>setIsRollBucketOpen(false)}>
      <RollBucketModal
        isOpen={isRollBucketOpen}
        onClose={() => setIsRollBucketOpen(false)}
        rolls={rollBucketEntries}
        availableSheets={rollBucketSheets}
        isGmView={isGmView}
        visibleSheetKeys={rollBucketVisibleSheets}
        attributes={data.attributes}
        spiritus={data.spiritus}
        focusConfig={data.focusConfig}
        gmModifiers={data.gmModifiers}
        rollerIdentity={{
          name: isGmView || authSession?.role === 'gamemaster' ? 'Mestre' : data.identity?.name || authSession?.name || authSession?.username || 'Personagem',
          username: authSession?.username,
          color: isGmView || authSession?.role === 'gamemaster' ? '#f59e0b' : activeChar?.color || '#a855f7',
          isGm: isGmView || authSession?.role === 'gamemaster',
        }}
        onUpdateVisibleSheetKeys={(next) => {
          if (authSession?.role !== 'gamemaster' || !isGmView) return;
          void StorageApi.saveRollBucketConfig(next,authSession.username).then(()=>setRollBucketVisibleSheets(next)).catch(()=>{setNavToast({label:'Configuração não confirmada',badgeClass:'bg-rose-950 border-rose-400/50 text-rose-200'});if(navToastTimeoutRef.current)clearTimeout(navToastTimeoutRef.current);navToastTimeoutRef.current=setTimeout(()=>setNavToast(null),3500)});
        }}
      /></DeferredDialog></DockReturnContext.Provider>

      {/* Calculadora de Magia por Passos (Editor de ordens, Grimório & Dano independente) */}
      <DockReturnContext.Provider value={dockBack('spells')}><DeferredDialog key={JSON.stringify(['isSpellCalcOpen',authSession?.username,activeCharacterId])} open={isSpellCalcOpen} title="Calculadora de Magia por Passos" theme="violet" onClose={()=>{setIsSpellCalcOpen(false);setSpellCalcAbility(null);setSpellCalcSeed(undefined)}}>
        <SpellCalculatorModal
          isOpen={isSpellCalcOpen}
          onClose={()=>{setIsSpellCalcOpen(false);setSpellCalcAbility(null);setSpellCalcSeed(undefined)}}
          characterData={data}
          canEditCharacter={canEditActiveCharacter}
          initialAbility={spellCalcAbility}
          initialSpellSeed={spellCalcSeed}
          rollerIdentity={{
            name: data.identity?.name || authSession?.name || authSession?.username || 'Personagem',
            username: authSession?.username,
            color: activeChar?.color || '#a855f7',
            isGm: isGmView || authSession?.role === 'gamemaster',
          }}
          onOpenDamageRoller={(req)=>setDiceRollRequest(req)}
          onSaveAbilityToGrimoire={addAbility}
          onSpendAtma={spendCharacterAtma}
          onRecoverAlma={recoverCharacterAlma}
          onSendToRitual={(cfg)=>{
            setIsSpellCalcOpen(false);
            setRitualSpellSeed(cfg);
            setIsRitualCalcOpen(true);
          }}
        />
      </DeferredDialog></DockReturnContext.Provider>

      {/* Calculadora de Rituais (4 Fundamentos + Tabela 29/10/2026 + Participantes + Componentes + QG) */}
      <DockReturnContext.Provider value={dockBack('rituals')}><DeferredDialog key={JSON.stringify(['isRitualCalcOpen',authSession?.username,activeCharacterId])} open={isRitualCalcOpen} title="Calculadora de Rituais" theme="amber" onClose={()=>{setIsRitualCalcOpen(false);setRitualSpellSeed(undefined)}}>
        <RitualCalculatorModal
          isOpen={isRitualCalcOpen}
          onClose={()=>{setIsRitualCalcOpen(false);setRitualSpellSeed(undefined)}}
          characterData={data}
          canEditCharacter={canEditActiveCharacter}
          initialSpellSeed={ritualSpellSeed}
          rollerIdentity={{
            name: data.identity?.name || authSession?.name || authSession?.username || 'Personagem',
            username: authSession?.username,
            color: activeChar?.color || '#f59e0b',
            isGm: isGmView || authSession?.role === 'gamemaster',
          }}
          authSession={authSession}
          isGmView={isGmView}
          campaigns={authSession.role==='gamemaster'?campaignWorkspace.campaigns:campaignWorkspace.campaigns.filter(c=>c.characterUsernames.includes(cleanCharacterHandle(authSession.username)))}
          preferredCampaignId={(activeEnvironment==='headquarters'?headquartersRef.current?.getCampaignId():undefined)??(gmCampaignFilter!=='all'?gmCampaignFilter:campaignWorkspace.campaigns.find(c=>c.characterUsernames.includes(cleanCharacterHandle(activeChar?.username)))?.id)??campaignWorkspace.campaigns[0]?.id}
          onConsumeCharacterItem={consumeCharacterInventoryItem}
          onOpenSpellCalculator={(seed)=>{
            setIsRitualCalcOpen(false);
            setSpellCalcAbility(null);
            setSpellCalcSeed(seed);
            setIsSpellCalcOpen(true);
          }}
        />
      </DeferredDialog></DockReturnContext.Provider>

      {/* Floating Bottom Navigation & Main Menu Drawer */}
      <DockReturnContext.Provider value={dockBack('recovery')}><FormRecoveryCenter key={recoveryScope??'unavailable'} open={isFormRecoveryOpen&&Boolean(recoveryScope)} onClose={()=>setIsFormRecoveryOpen(false)} scope={recoveryScope}/></DockReturnContext.Provider>
      <BottomNav
        activeEnvironment={activeEnvironment}
        hqNav={hqNav} onSelectHqTab={handleSelectHqTab}
        onToggleEnvironment={handleToggleEnvironment}
        activeTab={activeTab}
        btActiveTab={btActiveTab}
        subSteps={navSubSteps}
        onSelectTab={handleSelectBottomTab}
        onBattleQuick={setBattleQuick}
        onSelectBtTab={handleSelectBtTab}
        activeToast={navToast}
        notesCount={data.notes?.length || 0}
        unreadCount={unreadNotificationsCount}
        onDockLaunch={(tool,restore)=>setDockOrigin({tool,restore})}
        onOpenNotifications={()=>setAlertsOpen(true)}
        onOpenSettings={()=>setSettingsOpen(true)}
        onOpenNotes={() => setIsNotesModalOpen(true)}
        syncStatus={syncStatus}
        onRefreshSync={() => {if(activeEnvironment==='headquarters'){headquartersRef.current?.refresh();return}if(actorRef.current)persistence.flushActor(actorRef.current);if(!currentDraft)void loadCharactersFromFileSystem(false)}}
        onOpenFormRecovery={recoveryScope?()=>setIsFormRecoveryOpen(true):undefined}
        authSession={authSession}
        onOpenAuth={() => {
          setAuthModalTab('player');
          setIsAuthModalOpen(true);
        }}
        onLogout={handleLogout}
        characterName={activeEnvironment==='headquarters'?(authSession.name||authSession.username):data.identity?.name || ''}
        accentColor={activeEnvironment==='headquarters'?'#b89258':activeChar?.color || authSession?.color}
        activeCharUsername={activeChar?.username || ''}
        canEdit={activeEnvironment==='headquarters'?hqEditState.canEdit:canEditActiveCharacter}
        isEditing={activeEnvironment==='headquarters'?hqEditState.editing:isEditing}
        onToggleEdit={activeEnvironment==='headquarters'?()=>headquartersRef.current?.toggleEdit():finishEditing}
        onOpenRest={() => setIsRestModalOpen(true)}
        onOpenFocusExp={restore => activeEnvironment==='headquarters'?headquartersRef.current?.openExp(undefined,restore):setIsFocusExpModalOpen(true)}
        onOpenGuide={() => setIsGuideOpen(true)}
        onOpenAtlas={() => {
          setAtlasInitialZone('3');
          setIsAtlasOpen(true);
        }}
        onOpenPartyViewer={() => setIsPeerViewerOpen(true)}
        onOpenHeadquarters={() => handleToggleEnvironment('headquarters')}
        onOpenCalendar={entry=>{setCalendarEntry(entry);setCalendarOpen(true)}}
        onOpenAurora={entry=>{setAuroraEntry(entry);setIsAuroraOpen(true)}}
        isGmView={isGmView}
        onToggleGmView={handleToggleGmView}
        onOpenRollBucket={() => setIsRollBucketOpen(true)}
        onOpenSpellCalculator={() => {
          setSpellCalcAbility(null);
          setSpellCalcSeed(undefined);
          setIsSpellCalcOpen(true);
        }}
        onOpenRitualCalculator={() => {
          setRitualSpellSeed(undefined);
          setIsRitualCalcOpen(true);
        }}
      />
    </div>
  );
}



