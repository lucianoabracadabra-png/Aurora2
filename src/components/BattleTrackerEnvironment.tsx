import {SyncDraftBanner} from './ui/SyncDraftBanner';
import {FeedbackState} from './ui/FeedbackState';
import {createBattlePersistence} from '../services/battlePersistence';
import React, { useState, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import {
  Swords,
  Plus,
  RotateCcw,
  Clock,
  Shield,
  Skull,
  User,
  Trash2,
  FastForward,
  Crown,
  Heart,
  Lock,
  Dices,
  BookOpen,
  ChevronDown,
  ChevronUp,
  FileText,
  BellRing,
} from 'lucide-react';
import { BentoBox } from '../components/BentoBox';
import {
  CombatEntity,
  CombatEntityType,
  CombatStep,
  BodyHealth,
  DamageType,
  CharacterData,
  InitiativePrompt,
} from '../types';
import { HealthTracker } from './HealthTracker';
import { StorageApi } from '../services/storageApi';
import { realtimeSync } from '../services/realtimeSync';
import { ConfirmModal } from './ui/ConfirmModal';
import { Modal } from './ui/Modal';
import { NumericInput } from './ui/NumericInput';
import { InitiativePromptModal } from './InitiativePromptModal';
import { PlayerSummaryBox } from './battle/PlayerSummaryBox';
import {
  AttackAttrKey,
  AttackRollFeedback,
  AttackSkillKey,
  PlayerWeaponsBox,
} from './battle/PlayerWeaponsBox';
import { PlayerEquipmentBox } from './battle/PlayerEquipmentBox';
import { MiniCharacterSheetModal } from './battle/MiniCharacterSheetModal';
import { observeSnapArrivalHighlights } from '../utils/smoothScroll';
import {
  rollDiceFormula,
  rollInitiativeCheck,
  rollUniversalSkillCheck,
  InitiativeRollResult,
} from '../utils/diceEngine';
import {
  BRUXO_COMBAT_REFERENCE,
  DEFAULT_ATTACK_SKILL_KIT,
  DEFAULT_BODY_HEALTH,
  createInitiativePrompt,
  extractCombatProfile,
  getCharacterSkillCatalog,
  getEquippedWeapons,
  getWeaponDefaultSkill,
  normalizeEntityHandle,
  summarizeBodyHealth,
} from '../utils/combatTrackerHelpers';

interface BattleTrackerEnvironmentProps {
  characterName?: string;
  characterAvatar?: string;
  isGmView?: boolean;
  activeCharacterData?: CharacterData;
  onUpdateCharacterHealth?: (health: BodyHealth) => void;
  loggedUsername?: string;
  currentRole?: 'gamemaster' | 'player' | 'guest';
  onOpenRollBucket?: () => void;
  rollsCount?: number;
}

const STORAGE_KEY = 'arcana_battle_tracker_state';

const TYPE_CONFIG: Record<string, { label: string; color: string }> = {
  player: { label: 'Jogador', color: '#a855f7' },
  aliado: { label: 'Aliado', color: '#34d399' },
  neutro: { label: 'Neutro', color: '#60a5fa' },
  inimigo: { label: 'Inimigo', color: '#f43f5e' },
  chefe: { label: 'Chefe', color: '#f59e0b' },
  ally: { label: 'Aliado', color: '#34d399' },
  enemy: { label: 'Inimigo', color: '#f43f5e' },
  boss: { label: 'Chefe', color: '#f59e0b' },
};

interface LocalBattleState {
  currentTick: number;
  previousTick: number;
  minTimespan: number;
  entities: CombatEntity[];
  initiativePrompt?: InitiativePrompt | null;
}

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

export const BattleTrackerEnvironment: React.FC<BattleTrackerEnvironmentProps> = ({
  characterName = 'Personagem',
  characterAvatar,
  isGmView = false,
  activeCharacterData,
  onUpdateCharacterHealth,
  loggedUsername,
  onOpenRollBucket,
  rollsCount = 0,
}) => {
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

  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(() => {
    return state.entities[0]?.id || null;
  });

  const [isAddingEntity, setIsAddingEntity] = useState(false);
  const [newEntityName, setNewEntityName] = useState('');
  const [newEntityType, setNewEntityType] = useState<CombatEntityType>('inimigo');
  const [newEntityTick, setNewEntityTick] = useState(0);
  const [newEntityHp, setNewEntityHp] = useState<number | undefined>(15);
  const [peersCount, setPeersCount] = useState<number>(0);
  const [initPromptNote, setInitPromptNote] = useState<string>('');
  const [dismissedInitRequestId, setDismissedInitRequestId] = useState<string | null>(null);
  const [forceOpenInitModal, setForceOpenInitModal] = useState<boolean>(false);

  // Player Tactical States
  const [attackSkillKey, setAttackSkillKey] = useState<AttackSkillKey>('melee');
  const [attackAttrKey, setAttackAttrKey] = useState<AttackAttrKey>('dexterity');
  const [attackDifficulty, setAttackDifficulty] = useState<number>(10);
  const [targetCoverage, setTargetCoverage] = useState<number | null>(null);
  const [lastAttackFeedback, setLastAttackFeedback] = useState<AttackRollFeedback | null>(null);
  const [isRulesOpen, setIsRulesOpen] = useState<boolean>(false);

  // Modals
  const [isMiniSheetOpen, setIsMiniSheetOpen] = useState(false);
  const [healthModalTarget, setHealthModalTarget] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<
    | { type: 'reset' }
    | { type: 'deleteEntity'; entityId: string; entityName: string }
    | null
  >(null);

  const chartScrollContainerRef = useRef<HTMLDivElement>(null);
  const currentTickLineRef = useRef<HTMLDivElement>(null);
  const lastSavedJsonRef = useRef<string>(JSON.stringify(state));
  const battleRevision=useRef<string|null>(null);
  const battleActor=loggedUsername??null;
  const actorRef=useRef(battleActor);
  const [battleSaveError,setBattleSaveError]=useState(false);
  const [battleNotice,setBattleNotice]=useState('');
  const [ready,setReady]=useState(false);
  const remoteRequest=useRef(0);
  const battleQueueRef=useRef<ReturnType<typeof createBattlePersistence>|null>(null);
  if(!battleQueueRef.current)battleQueueRef.current=createBattlePersistence(n=>{if(n.actor!==actorRef.current)return;if(n.status==='saved'&&n.revision)battleRevision.current=n.revision;setBattleNotice(n.status);setBattleSaveError(['conflict','error','unverified'].includes(n.status)||!n.durable&&n.status!=='saved')});
  const battleQueue=battleQueueRef.current;
  useEffect(()=>{actorRef.current=battleActor;battleQueue.setActor(battleActor);},[battleActor,battleQueue]);
  const lastModifiedLocalTimeRef = useRef<number>(0);
  const healthDebounceTimeoutRef = useRef<any>(null);

  const activeSkillKitHandle = useMemo(
    () => normalizeEntityHandle(loggedUsername || characterName) || 'default',
    [loggedUsername, characterName]
  );

  const [skillKitKeys, setSkillKitKeys] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(`arcana_bt_skill_kit_${activeSkillKitHandle}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage failure
    }
    return [...DEFAULT_ATTACK_SKILL_KIT];
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`arcana_bt_skill_kit_${activeSkillKitHandle}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSkillKitKeys(parsed);
          return;
        }
      }
    } catch {
      // ignore storage failure
    }
    setSkillKitKeys([...DEFAULT_ATTACK_SKILL_KIT]);
  }, [activeSkillKitHandle]);

  const handleUpdateSkillKit = (nextKeys: string[]) => {
    const cleanKeys = nextKeys.length > 0 ? nextKeys : [...DEFAULT_ATTACK_SKILL_KIT];
    setSkillKitKeys(cleanKeys);
    try {
      localStorage.setItem(
        `arcana_bt_skill_kit_${activeSkillKitHandle}`,
        JSON.stringify(cleanKeys)
      );
    } catch {
      // ignore storage failure
    }
  };

  const combatProfile = useMemo(
    () => extractCombatProfile(activeCharacterData),
    [activeCharacterData]
  );

  const skillCatalog = useMemo(
    () => getCharacterSkillCatalog(activeCharacterData),
    [activeCharacterData]
  );

  const equippedWeapons = useMemo(
    () => getEquippedWeapons(activeCharacterData),
    [activeCharacterData]
  );

  useEffect(() => {
    if (equippedWeapons.length > 0) {
      setAttackSkillKey(getWeaponDefaultSkill(equippedWeapons[0]));
    }
  }, [equippedWeapons[0]?.id]);

  const isEntityOwnedByLoggedUser = (entity: CombatEntity | null): boolean => {
    if (!entity) return false;
    if (isGmView) return true;
    const activeUser = normalizeEntityHandle(loggedUsername || characterName);
    const charNorm = normalizeEntityHandle(characterName);
    const entityName = normalizeEntityHandle(entity.name);
    const entityId = normalizeEntityHandle(entity.id);

    const candidates = [activeUser, charNorm].filter(Boolean);
    if (candidates.length === 0) return false;

    return candidates.some(
      (c) =>
        entityName === c ||
        entityId === `player${c}` ||
        entityId === `player-${c}` ||
        entityId === `char${c}` ||
        entityId === `char-${c}`
    );
  };

  // Match the current character / logged player entity in combat
  const playerEntity = useMemo(() => {
    const userNorm = normalizeEntityHandle(loggedUsername);
    const charNorm = normalizeEntityHandle(characterName);
    return (
      state.entities.find((entity) => {
        const eName = normalizeEntityHandle(entity.name);
        const eId = normalizeEntityHandle(entity.id);
        if (charNorm && (eName === charNorm || eId === `player-${charNorm}` || eId === `player${charNorm}`)) {
          return true;
        }
        if (userNorm && (eName === userNorm || eId === `player-${userNorm}` || eId === `player${userNorm}`)) {
          return true;
        }
        return false;
      }) || null
    );
  }, [state.entities, loggedUsername, characterName]);

  useEffect(() => {
    if (!activeCharacterData?.health || !playerEntity) return;
    if (Date.now() - lastModifiedLocalTimeRef.current < 1500) return;
    const sheetHealthJson = JSON.stringify(activeCharacterData.health);
    const entityHealthJson = JSON.stringify(playerEntity.health);
    if (sheetHealthJson === entityHealthJson) return;

    setState((prev) => ({
      ...prev,
      entities: prev.entities.map((e) =>
        e.id === playerEntity.id ? { ...e, health: activeCharacterData.health } : e
      ),
    }));
  }, [activeCharacterData?.health, playerEntity?.id]);

  const mergeIncomingBattle = (remoteBattle: any) => {
    if (!remoteBattle || !Array.isArray(remoteBattle.entities)) return;
    if(actorRef.current&&battleQueue.pending(actorRef.current,'battle'))return;
    const remoteJson = JSON.stringify(remoteBattle);
    if (remoteJson === lastSavedJsonRef.current) return;

    setState((prev) => {
      const activeEditingEntityId =
        healthModalTarget &&
        healthModalTarget !== 'sheet' &&
        Date.now() - lastModifiedLocalTimeRef.current < 2500
          ? healthModalTarget
          : null;

      const mergedEntities = remoteBattle.entities.map((remoteEnt: any) => {
        const normalized = normalizeEntity(remoteEnt);
        if (activeEditingEntityId && remoteEnt.id === activeEditingEntityId) {
          const localCurrent = prev.entities.find((e) => e.id === activeEditingEntityId);
          if (localCurrent && localCurrent.health) {
            return { ...normalized, health: localCurrent.health };
          }
        }
        return normalized;
      });

      lastSavedJsonRef.current = JSON.stringify({currentTick:typeof remoteBattle.currentTick==='number'?remoteBattle.currentTick:prev.currentTick,previousTick:typeof remoteBattle.previousTick==='number'?remoteBattle.previousTick:prev.previousTick,minTimespan:Math.max(15,remoteBattle.minTimespan||prev.minTimespan||15),entities:mergedEntities,initiativePrompt:remoteBattle.initiativePrompt!==undefined?remoteBattle.initiativePrompt:prev.initiativePrompt??null});


      return {
        currentTick:
          typeof remoteBattle.currentTick === 'number' ? remoteBattle.currentTick : prev.currentTick,
        previousTick:
          typeof remoteBattle.previousTick === 'number'
            ? remoteBattle.previousTick
            : prev.previousTick,
        minTimespan: Math.max(15, remoteBattle.minTimespan || prev.minTimespan || 15),
        entities: mergedEntities,
        initiativePrompt:
          remoteBattle.initiativePrompt !== undefined
            ? remoteBattle.initiativePrompt
            : prev.initiativePrompt ?? null,
      };
    });
  };

  useEffect(() => {
    const unsubBattle = realtimeSync.onBattleUpdate(()=>{void syncFromServer()});

    const unsubPrompt = realtimeSync.onInitiativePrompt((prompt) => {
      if(actorRef.current&&battleQueue.pending(actorRef.current,'battle'))return;
      setState((prev) => ({
        ...prev,
        initiativePrompt: prompt,
      }));
      if (prompt) {
        setDismissedInitRequestId(null);
        setForceOpenInitModal(false);
      }
    });

    const handleAuroraPrompt = (ev: Event) => {
      const prompt = (ev as CustomEvent<InitiativePrompt>).detail;
      if (prompt && prompt.requestId) {
        setState((prev) => ({
          ...prev,
          initiativePrompt: prompt,
        }));
      }
    };
    window.addEventListener('aurora:request-initiative', handleAuroraPrompt);

    const unsubHealth = realtimeSync.onEntityHealthUpdate((msg) => {
      if(actorRef.current&&battleQueue.pending(actorRef.current,'battle'))return;
      if (!msg || !msg.entityId || !msg.health) return;
      if (healthModalTarget === msg.entityId && Date.now() - lastModifiedLocalTimeRef.current < 800) {
        return;
      }
      setState((prev) => ({
        ...prev,
        entities: prev.entities.map((e) =>
          e.id === msg.entityId ? { ...e, health: msg.health } : e
        ),
      }));
    });

    const unsubPeers = realtimeSync.onPeerCountChange((count) => {
      setPeersCount(count);
    });

    return () => {
      unsubBattle();
      unsubPrompt();
      window.removeEventListener('aurora:request-initiative', handleAuroraPrompt);
      unsubHealth();
      unsubPeers();
    };
  }, [healthModalTarget]);

  const syncFromServer=async()=>{
    const actor=actorRef.current;const seq=++remoteRequest.current;const snapshot=await StorageApi.getBattleSnapshot();
    if(seq!==remoteRequest.current||actor!==actorRef.current||!actor)return;
    if(!snapshot){setBattleSaveError(true);setReady(true);return}
    if(battleQueue.pending(actor,'battle')){setBattleSaveError(true);setReady(true);return}
    battleRevision.current=snapshot.revision;mergeIncomingBattle(snapshot.state);setReady(true);
  };
  useEffect(()=>{setReady(false);battleRevision.current=null;void syncFromServer();return()=>{remoteRequest.current++;battleQueue.setActor(null)}},[battleActor,battleQueue]);
  useLayoutEffect(()=>{
    if(!ready||!battleActor)return;
    const json=JSON.stringify(state);if(json===lastSavedJsonRef.current)return;
    if(battleQueue.stage(battleActor,'battle',state,battleRevision.current)){lastSavedJsonRef.current=json;try{localStorage.setItem(STORAGE_KEY,json)}catch{setBattleSaveError(true)}}
    else setBattleSaveError(true);
  },[state,ready,battleActor,battleQueue]);
  const battleDraft=battleActor?battleQueue.pending(battleActor,'battle'):null;
  useEffect(()=>{const guard=(e:BeforeUnloadEvent)=>{if(battleQueue.hasVolatile()){e.preventDefault();e.returnValue=''}};window.addEventListener('beforeunload',guard);return()=>window.removeEventListener('beforeunload',guard)},[battleQueue]);
  const retryBattle=()=>{
    if(!battleActor)return;
    const draft=battleQueue.restore(battleActor,'battle');
    if(!draft){void syncFromServer();return}
    const restored=draft.payload as LocalBattleState;lastSavedJsonRef.current=JSON.stringify(restored);setState(restored);void battleQueue.flush(battleActor,'battle');
  };
  const discardBattle=()=>{
    if(battleActor&&window.confirm('Descartar o rascunho local do combate?')&&battleQueue.discard(battleActor,'battle')){setBattleSaveError(false);setBattleNotice('');void syncFromServer()}
  };
  const scrollInternalTimelineToTick = (behavior: ScrollBehavior = 'smooth') => {
    const container = chartScrollContainerRef.current;
    const lineEl = currentTickLineRef.current;
    if (!container || !lineEl) return;

    const containerRect = container.getBoundingClientRect();
    const lineRect = lineEl.getBoundingClientRect();
    const targetTop = Math.max(
      0,
      container.scrollTop +
        (lineRect.top - containerRect.top) -
        container.clientHeight / 2 +
        lineEl.clientHeight / 2
    );

    container.scrollTo({ top: targetTop, behavior });
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      // Only scroll the inner timeline box without shifting window scroll
      scrollInternalTimelineToTick('auto');
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  const totalTimespanLength = useMemo(() => {
    let maxFoundTick = Math.max(state.currentTick, state.previousTick);
    for (const ent of state.entities) {
      if (ent.currentTick > maxFoundTick) maxFoundTick = ent.currentTick;
      for (const h of ent.history || []) {
        if (h > maxFoundTick) maxFoundTick = h;
      }
      for (const s of ent.steps || []) {
        if (s.toTick > maxFoundTick) maxFoundTick = s.toTick;
      }
    }
    return Math.max(state.minTimespan, 15, maxFoundTick + 2);
  }, [state.currentTick, state.previousTick, state.minTimespan, state.entities]);

  const ticksDescending = useMemo(() => {
    const list: number[] = [];
    for (let t = totalTimespanLength - 1; t >= 0; t--) {
      list.push(t);
    }
    return list;
  }, [totalTimespanLength]);

  const sortedTurnQueue = useMemo(() => {
    return [...state.entities].sort((a, b) => {
      if (a.currentTick !== b.currentTick) return a.currentTick - b.currentTick;
      const initDiff = (b.initiative ?? 0) - (a.initiative ?? 0);
      if (initDiff !== 0) return initDiff;
      return a.name.localeCompare(b.name);
    });
  }, [state.entities]);

  const selectedEntity = useMemo(() => {
    return state.entities.find((e) => e.id === selectedEntityId) || state.entities[0] || null;
  }, [state.entities, selectedEntityId]);

  const tacticalControlEntity = useMemo(() => {
    if (selectedEntity && isEntityOwnedByLoggedUser(selectedEntity)) {
      return selectedEntity;
    }
    return playerEntity;
  }, [selectedEntity, playerEntity, isGmView, loggedUsername, characterName]);

  const healthModalEntity = useMemo(() => {
    if (!healthModalTarget || healthModalTarget === 'sheet') return null;
    return state.entities.find((e) => e.id === healthModalTarget) || null;
  }, [state.entities, healthModalTarget]);

  const advanceCurrentTick = (amount: number = 1) => {
    setState((prev) => ({
      ...prev,
      previousTick: prev.currentTick,
      currentTick: prev.currentTick + amount,
    }));
  };

  const jumpToNextAction = () => {
    const futureEntities = state.entities
      .filter((e) => e.currentTick > state.currentTick)
      .sort((a, b) => {
        if (a.currentTick !== b.currentTick) return a.currentTick - b.currentTick;
        return (b.initiative ?? 0) - (a.initiative ?? 0);
      });

    if (futureEntities.length > 0) {
      const nextEntity = futureEntities[0];
      setSelectedEntityId(nextEntity.id);
      setState((prev) => ({
        ...prev,
        previousTick: prev.currentTick,
        currentTick: nextEntity.currentTick,
      }));
    } else {
      advanceCurrentTick(1);
    }
  };

  const advanceEntityAction = (
    entityId: string,
    delay: number,
    options?: { isDefense?: boolean; resetDefenseChain?: boolean }
  ) => {
    if (delay <= 0) return;

    setState((prev) => {
      const updatedEntities = prev.entities.map((entity) => {
        if (entity.id !== entityId) return entity;

        const oldTick = entity.currentTick;
        const baseTick = Math.max(entity.currentTick, prev.currentTick);
        const newTick = baseTick + delay;

        const newStep: CombatStep = { fromTick: baseTick, toTick: newTick };
        const existingSteps = entity.steps || [];
        const updatedSteps = [newStep, ...existingSteps].slice(0, 2);
        const newHistory = [oldTick, ...(entity.history || [])].slice(0, 2);

        let nextConsecDef = entity.consecutiveDefenses ?? 0;
        if (options?.isDefense) {
          nextConsecDef += 1;
        } else if (options?.resetDefenseChain) {
          nextConsecDef = 0;
        }

        return {
          ...entity,
          currentTick: newTick,
          history: newHistory,
          steps: updatedSteps,
          consecutiveDefenses: nextConsecDef,
        };
      });

      return { ...prev, entities: updatedEntities };
    });
  };

  const undoEntityStep = (entityId: string) => {
    setState((prev) => {
      const updatedEntities = prev.entities.map((entity) => {
        if (entity.id !== entityId) return entity;
        const steps = entity.steps || [];
        if (steps.length === 0 && (!entity.history || entity.history.length === 0)) return entity;

        const lastStep = steps[0];
        const prevTick = lastStep
          ? lastStep.fromTick
          : entity.history?.[0] ?? entity.currentTick;
        const remainingSteps = steps.slice(1);
        const remainingHistory = (entity.history || []).slice(1);

        return {
          ...entity,
          currentTick: prevTick,
          history: remainingHistory,
          steps: remainingSteps,
        };
      });
      return { ...prev, entities: updatedEntities };
    });
  };

  const updateEntityPatch = (entityId: string, patch: Partial<CombatEntity>) => {
    setState((prev) => ({
      ...prev,
      entities: prev.entities.map((e) => (e.id === entityId ? { ...e, ...patch } : e)),
    }));
  };

  const toggleConditionOnEntity = (entityId: string, conditionLabel: string) => {
    setState((prev) => ({
      ...prev,
      entities: prev.entities.map((e) => {
        if (e.id !== entityId) return e;
        const current = Array.isArray(e.conditions) ? e.conditions : [];
        const next = current.includes(conditionLabel)
          ? current.filter((c) => c !== conditionLabel)
          : [...current, conditionLabel];
        return { ...e, conditions: next };
      }),
    }));
  };

  const joinBattleAsPlayer = () => {
    if (playerEntity) {
      setSelectedEntityId(playerEntity.id);
      return;
    }
    const handle = normalizeEntityHandle(loggedUsername || characterName) || 'default';
    const newId = `player-${handle}`;
    const spawned: CombatEntity = {
      id: newId,
      name: characterName || loggedUsername || 'Personagem',
      type: 'player',
      color: '#a855f7',
      currentTick: state.currentTick,
      history: [],
      steps: [],
      hp: 20,
      maxHp: 20,
      defaultDelay: 3,
      initiative: combatProfile.baseInitiative,
      consecutiveDefenses: 0,
      conditions: [],
      health: activeCharacterData?.health || DEFAULT_BODY_HEALTH,
    };

    setState((prev) => ({
      ...prev,
      entities: [...prev.entities, spawned],
    }));
    setSelectedEntityId(newId);
  };

  const handleGmRequestInitiative = () => {
    const prompt = createInitiativePrompt(loggedUsername || 'Mestre', initPromptNote);
    setState((prev) => ({
      ...prev,
      initiativePrompt: prompt,
    }));
    realtimeSync.broadcastInitiativePrompt(prompt);
    setInitPromptNote('');
  };

  const handleGmRollNpcInitiatives = () => {
    const rolledEntries: Array<{ entity: CombatEntity; roll: InitiativeRollResult }> = [];
    const completed = new Set(state.initiativePrompt?.completedEntityIds || []);

    state.entities.forEach((entity) => {
      if (entity.type === 'player') return;
      const roll = rollInitiativeCheck({
        agility: 2,
        expression: 2,
        reasoning: 2,
        alertness: 2,
      });
      completed.add(entity.id);
      rolledEntries.push({ entity, roll });
    });

    const rollMap = new Map(rolledEntries.map((r) => [r.entity.id, r.roll.totalInitiative]));

    setState((prev) => ({
      ...prev,
      entities: prev.entities.map((entity) =>
        rollMap.has(entity.id)
          ? { ...entity, initiative: rollMap.get(entity.id)! }
          : entity
      ),
      initiativePrompt: prev.initiativePrompt
        ? { ...prev.initiativePrompt, completedEntityIds: Array.from(completed) }
        : prev.initiativePrompt,
    }));

    rolledEntries.forEach(({ entity, roll }) => {
      void StorageApi.addRollToBucket({
        rollerName: entity.name,
        rollerUsername: loggedUsername,
        rollerColor: entity.color || '#f59e0b',
        isGm: true,
        rollKind: 'initiative',
        testTitle: 'Iniciativa (NPC)',
        formula: `Base ${roll.baseInit} + ${roll.initialCount}d10`,
        condition:
          roll.advantageDice > 0
            ? 'vantagem'
            : roll.advantageDice < 0
            ? 'desvantagem'
            : 'normal',
        diceFaces: [
          ...roll.baseDice.map((d) => ({ val: d.val, isDiscarded: d.discarded })),
          ...roll.explosionRolls.map((val) => ({ val, isExplosion: true })),
        ],
        totalValue: roll.totalInitiative,
        netSuccesses: roll.netSuccesses,
        outcomeLabel: `Init ${roll.totalInitiative}`,
        outcomeTone: 'amber',
        details: `${roll.netSuccesses} suc.`,
      });
    });
  };

  const handleGmCloseInitiativePrompt = () => {
    setState((prev) => ({
      ...prev,
      initiativePrompt: null,
    }));
    realtimeSync.broadcastInitiativePrompt(null);
  };

  const handleSubmitPlayerInitiative = (result: InitiativeRollResult) => {
    const handle = normalizeEntityHandle(loggedUsername || characterName) || 'default';
    const targetId = playerEntity?.id || `player-${handle}`;

    setState((prev) => {
      const exists = prev.entities.some((e) => e.id === targetId);
      const updatedEntities = exists
        ? prev.entities.map((e) =>
            e.id === targetId ? { ...e, initiative: result.totalInitiative } : e
          )
        : [
            ...prev.entities,
            {
              id: targetId,
              name: characterName || loggedUsername || 'Personagem',
              type: 'player' as CombatEntityType,
              color: '#a855f7',
              currentTick: prev.currentTick,
              history: [],
              steps: [],
              hp: 20,
              maxHp: 20,
              defaultDelay: 3,
              initiative: result.totalInitiative,
              consecutiveDefenses: 0,
              conditions: [],
              health: activeCharacterData?.health || DEFAULT_BODY_HEALTH,
            },
          ];

      const completed = Array.from(
        new Set([...(prev.initiativePrompt?.completedEntityIds || []), targetId])
      );

      return {
        ...prev,
        entities: updatedEntities,
        initiativePrompt: prev.initiativePrompt
          ? { ...prev.initiativePrompt, completedEntityIds: completed }
          : null,
      };
    });
    setSelectedEntityId(targetId);

    void StorageApi.addRollToBucket({
      rollerName: characterName || loggedUsername || 'Personagem',
      rollerUsername: loggedUsername,
      rollerColor: playerEntity?.color || '#a855f7',
      isGm: isGmView,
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
  };

  const handleWeaponAttackAndRoll = (
    targetEntity: CombatEntity,
    weaponName: string,
    mode: 'Estocada' | 'Balanço',
    apCost: number,
    damageFormula: string,
    basePrecision: number,
    skillOverride?: AttackSkillKey
  ) => {
    const targetKey = skillOverride || attackSkillKey;
    const chosenSkill = skillCatalog.find((opt) => opt.key === targetKey) || {
      key: targetKey,
      label: 'Armas Brancas',
      shortLabel: 'Brancas',
      group: 'Físicas' as const,
      value: combatProfile.melee,
    };
    const attrMap = {
      dexterity: { label: 'Destreza', value: combatProfile.dexterity },
      strength: { label: 'Força', value: combatProfile.strength },
    };

    const chosenAttr = attrMap[attackAttrKey];

    const check = rollUniversalSkillCheck({
      skillValue: chosenSkill.value,
      attributeValue: chosenAttr.value,
      difficulty: attackDifficulty,
      basePrecision,
      targetCoverage,
    });

    const dmgRoll = damageFormula ? rollDiceFormula(damageFormula) : null;
    setLastAttackFeedback({
      weaponName,
      mode,
      apCost,
      skillLabel: chosenSkill.label,
      attributeLabel: chosenAttr.label,
      check,
      damageFormula: damageFormula || '—',
      damageTotal: dmgRoll && dmgRoll.ok ? dmgRoll.total : null,
      damageRolls: dmgRoll && dmgRoll.ok ? dmgRoll.rolls : [],
    });

    advanceEntityAction(targetEntity.id, Math.max(1, apCost), { resetDefenseChain: true });

    void StorageApi.addRollToBucket({
      rollerName: targetEntity.name,
      rollerUsername: loggedUsername,
      rollerColor: targetEntity.color || '#a855f7',
      isGm: targetEntity.type !== 'player' || isGmView,
      rollKind: 'attack',
      testTitle: `${weaponName} (${mode})`,
      formula: `${chosenSkill.label} + ${chosenAttr.label}${damageFormula ? ` · ${damageFormula}` : ''}`,
      condition:
        check.advantageDice > 0
          ? 'vantagem'
          : check.advantageDice < 0
          ? 'desvantagem'
          : 'normal',
      modifier: chosenAttr.value,
      targetValue: attackDifficulty,
      diceFaces: [
        ...check.baseDice.map((d) => ({ val: d.raw, isDiscarded: d.discarded })),
        ...check.explosionDice.map((d) => ({ val: d.raw, isExplosion: true })),
      ],
      totalValue: dmgRoll && dmgRoll.ok ? dmgRoll.total : check.netSuccesses,
      netSuccesses: check.netSuccesses,
      outcomeLabel:
        dmgRoll && dmgRoll.ok
          ? `${check.outcomeLabel} · Dano ${dmgRoll.total}`
          : check.outcomeLabel,
      outcomeTone: check.netSuccesses > 0 ? 'emerald' : check.netSuccesses < 0 ? 'rose' : 'slate',
      details:
        dmgRoll && dmgRoll.ok
          ? `Dano [${dmgRoll.rolls.join(', ')}]${dmgRoll.spacedModifierStr} · Prec ${check.totalPrecision} · ${apCost} AP`
          : `Prec ${check.totalPrecision} · ${apCost} AP`,
    });
  };

  const updateCombatantHealth = (
    targetId: string,
    part: keyof BodyHealth,
    index: number,
    value: DamageType
  ) => {
    if (targetId === 'sheet') {
      if (!activeCharacterData && !isGmView) return;
      lastModifiedLocalTimeRef.current = Date.now();
      const baseHealth = activeCharacterData?.health || DEFAULT_BODY_HEALTH;
      const updatedPart = [...baseHealth[part]];
      updatedPart[index] = value;
      const nextHealth: BodyHealth = { ...baseHealth, [part]: updatedPart };
      onUpdateCharacterHealth?.(nextHealth);
      return;
    }

    const target = state.entities.find((e) => e.id === targetId);
    if (!target) return;

    if (!isGmView && !isEntityOwnedByLoggedUser(target)) {
      return;
    }

    lastModifiedLocalTimeRef.current = Date.now();

    const baseTargetHealth = target.health || DEFAULT_BODY_HEALTH;
    const updatedPart = [...baseTargetHealth[part]];
    updatedPart[index] = value;
    const updatedTargetHealth: BodyHealth = { ...baseTargetHealth, [part]: updatedPart };

    setState((prev) => ({
      ...prev,
      entities: prev.entities.map((e) =>
        e.id === targetId ? { ...e, health: updatedTargetHealth } : e
      ),
    }));

    if (playerEntity?.id === targetId) {
      onUpdateCharacterHealth?.(updatedTargetHealth);
    }

    if (healthDebounceTimeoutRef.current) {
      clearTimeout(healthDebounceTimeoutRef.current);
    }
    healthDebounceTimeoutRef.current = setTimeout(() => {
      realtimeSync.broadcastEntityHealth({
        entityId: targetId,
        health: updatedTargetHealth,
        updatedAt: new Date().toISOString(),
        updater: loggedUsername || 'player',
      });
    }, 500);
  };

  const stretchTimespan = (amount: number = 5) => {
    setState((prev) => ({
      ...prev,
      minTimespan: prev.minTimespan + amount,
    }));
  };

  const performResetBattle = () => {
    setState((prev) => ({
      ...prev,
      currentTick: 0,
      previousTick: 0,
      minTimespan: 15,
      entities: prev.entities.map((e) => ({
        ...e,
        currentTick: 0,
        history: [],
        steps: [],
        consecutiveDefenses: 0,
      })),
    }));
  };

  const resetBattle = () => {
    setConfirmDialog({ type: 'reset' });
  };

  const handleSaveEntity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntityName.trim()) return;

    const config = TYPE_CONFIG[newEntityType] || TYPE_CONFIG.inimigo;
    const newEntity: CombatEntity = {
      id: `entity-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: newEntityName.trim(),
      type: newEntityType,
      color: config.color,
      currentTick: Math.max(0, newEntityTick),
      history: [],
      steps: [],
      hp: newEntityHp,
      maxHp: newEntityHp,
      defaultDelay: 3,
      consecutiveDefenses: 0,
      conditions: [],
      health: DEFAULT_BODY_HEALTH,
    };

    setState((prev) => ({
      ...prev,
      entities: [...prev.entities, newEntity],
    }));

    setSelectedEntityId(newEntity.id);
    setIsAddingEntity(false);
    setNewEntityName('');
  };

  const deleteEntity = (entityId: string) => {
    setState((prev) => ({
      ...prev,
      entities: prev.entities.filter((e) => e.id !== entityId),
    }));
    if (selectedEntityId === entityId) {
      setSelectedEntityId(null);
    }
  };

  const addQuickPreset = (type: CombatEntityType, name: string, hp: number) => {
    const config = TYPE_CONFIG[type] || TYPE_CONFIG.inimigo;
    const newEntity: CombatEntity = {
      id: `entity-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name,
      type,
      color: config.color,
      currentTick: state.currentTick,
      history: [],
      steps: [],
      hp,
      maxHp: hp,
      defaultDelay: 3,
      consecutiveDefenses: 0,
      conditions: [],
      health: DEFAULT_BODY_HEALTH,
    };
    setState((prev) => ({
      ...prev,
      entities: [...prev.entities, newEntity],
    }));
    setSelectedEntityId(newEntity.id);
  };

  const scrollToCurrentTick = () => {
    scrollInternalTimelineToTick('smooth');
  };

  const getStepForTick = (
    entity: CombatEntity,
    tick: number
  ): { stepIndex: number; opacity: number } | null => {
    const steps = entity.steps || [];
    for (let i = 0; i < Math.min(steps.length, 2); i++) {
      const step = steps[i];
      const minT = Math.min(step.fromTick, step.toTick);
      const maxT = Math.max(step.fromTick, step.toTick);
      if (tick >= minT && tick < maxT) {
        const opacities = [0.6, 0.3];
        return { stepIndex: i, opacity: opacities[i] };
      }
    }
    const history = entity.history || [];
    if (history[0] === tick) return { stepIndex: 0, opacity: 0.6 };
    if (history[1] === tick) return { stepIndex: 1, opacity: 0.3 };

    return null;
  };

  const btBlockIds = useMemo(
    () => [
      'bt-timeline',
      'bt-queue',
      'bt-summary',
      'bt-weapons',
      'bt-equipment',
      'bt-combatants',
      ...(isGmView ? ['bt-gm'] : []),
      'bt-rules',
    ],
    [isGmView]
  );

  useEffect(() => {
    const observer = observeSnapArrivalHighlights({
      blockIds: btBlockIds,
      expectedTopPx: 68,
      tolerancePx: 64,
      highlightDelayMs: 500,
    });
    return () => {
      observer.cleanup();
    };
  }, [btBlockIds]);

  const activePlayerKey =
    playerEntity?.id || `player-${normalizeEntityHandle(loggedUsername || characterName) || 'default'}`;
  const hasCompletedInitiativePrompt = Boolean(
    state.initiativePrompt &&
      state.initiativePrompt.completedEntityIds?.includes(activePlayerKey)
  );
  const shouldShowInitiativeModal = Boolean(
    !isGmView &&
      state.initiativePrompt &&
      !hasCompletedInitiativePrompt &&
      (forceOpenInitModal || dismissedInitRequestId !== state.initiativePrompt.requestId)
  );

  const playerEntitiesTotal = useMemo(
    () => state.entities.filter((e) => e.type === 'player').length,
    [state.entities]
  );
  const completedPlayersCount = useMemo(() => {
    if (!state.initiativePrompt) return 0;
    const done = new Set(state.initiativePrompt.completedEntityIds || []);
    return state.entities.filter((e) => e.type === 'player' && done.has(e.id)).length;
  }, [state.entities, state.initiativePrompt]);

  if(!ready)return <main className="max-w-lg mx-auto p-4"><FeedbackState kind="loading" title="Verificando revisão do combate" skeleton/></main>;
  if(battleDraft&&battleActor&&!battleQueue.active(battleActor,'battle'))return <main className="max-w-lg mx-auto p-4"><SyncDraftBanner message="Rascunho recuperável encontrado. Restaure ou exporte antes de editar." payload={battleDraft.payload} filename="aurora-combate-rascunho.json" onRestore={retryBattle} onDiscard={discardBattle}/></main>;
  return (
    <main className="p-3 sm:p-5 flex flex-col gap-5 max-w-6xl mx-auto relative z-0 text-xs pb-28">
      {(battleSaveError||battleDraft)&&<SyncDraftBanner message={battleNotice==='conflict'?'Conflito de revisão: alterações locais protegidas.':'Sincronização do combate não confirmada.'} payload={battleDraft?.payload} filename="aurora-combate-rascunho.json" onRestore={retryBattle} onDiscard={battleDraft?discardBattle:undefined}/>} 
      {/* Slim Sticky Title Bar (Environment Title + Mini Ficha Trigger) */}
      <div className="sticky top-0 z-30 -mx-3 sm:-mx-5 px-3 sm:px-5 py-2 bg-[#02000c]/90 backdrop-blur-xl border-b border-white/10 shadow-[0_8px_24px_rgba(0,0,0,0.45)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-400/30 flex items-center justify-center shrink-0">
            <Swords size={15} className="text-amber-400" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xs sm:text-sm tracking-[0.18em] font-bold uppercase text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-200 to-amber-400 truncate">
              Battle Tracker
            </h1>
            <p className="text-[11px] text-white/50 font-mono tabular-nums truncate">
              Tick #{state.currentTick.toString().padStart(2, '0')} · {state.entities.length} comb.
              {peersCount > 0 ? ` · +${peersCount} online` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onOpenRollBucket && (
            <button
              type="button"
              onClick={onOpenRollBucket}
              className="min-h-[44px] px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Abrir Balde de Rolagem da mesa"
            >
              <Dices size={14} className="text-amber-300" />
              <span>Balde</span>
              {rollsCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-500/30 text-amber-100 font-mono text-[10px] font-bold tabular-nums">
                  {rollsCount}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsMiniSheetOpen(true)}
            className="min-h-[44px] px-3 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 border border-violet-400/40 text-violet-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Abrir mini ficha do personagem"
          >
            <FileText size={13} className="text-violet-300" />
            <span>Resumo da Ficha</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Tactical Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (Timeline + Turn Queue) */}
        <div className="lg:col-span-7 flex flex-col gap-5 min-w-0">
          {/* 1. TIMELINE */}
          <div id="bt-timeline" className="scroll-mt-20 snap-start">
            <BentoBox
              title="Timeline de AP"
              titleClassName="text-amber-400"
              rightContent={
                <button
                  type="button"
                  onClick={scrollToCurrentTick}
                  className="min-h-[36px] px-2 text-xs font-mono font-semibold text-amber-400/85 hover:text-amber-300 transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
                >
                  <Clock size={12} />
                  <span>Focar #{state.currentTick.toString().padStart(2, '0')}</span>
                </button>
              }
            >
              <div className="bg-[#03010b]/85 border border-white/10 rounded-xl overflow-hidden flex flex-col relative shadow-inner">
                {/* Synchronized Horizontal Scroll Container for Header + Tick Rows */}
                <div className="overflow-x-auto custom-scrollbar">
                  <div className="min-w-full w-max">
                    {/* Compact 90° Vertical Entities Header (narrow columns, bottom-to-top reading) */}
                    <div className="bg-black/80 border-b border-white/10 flex items-stretch sticky top-0 z-20 backdrop-blur-md h-24 sm:h-28">
                      <div className="text-[10px] font-mono font-bold text-white/45 w-10 shrink-0 flex items-end justify-center pb-2 border-r border-white/10">
                        AP
                      </div>
                      <div className="flex items-stretch gap-1 px-1.5 py-1.5">
                        {state.entities.map((entity) => {
                          const isSelected = selectedEntity?.id === entity.id;
                          return (
                            <button
                              key={entity.id}
                              type="button"
                              onClick={() => setSelectedEntityId(entity.id)}
                              title={`${entity.name} (#${entity.currentTick})`}
                              className={`w-8 sm:w-9 shrink-0 flex flex-col items-center justify-between py-1 px-0.5 rounded-lg border transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-white/18 border-white/45 text-white shadow-sm'
                                  : 'bg-white/[0.04] border-white/10 text-white/70 hover:text-white'
                              }`}
                            >
                              <span className="text-[9px] font-mono tabular-nums text-amber-300 font-bold leading-none shrink-0">
                                #{entity.currentTick}
                              </span>
                              <span className="flex-1 w-full flex items-center justify-center overflow-hidden py-0.5">
                                <span className="[writing-mode:vertical-rl] rotate-180 whitespace-nowrap truncate max-h-[54px] sm:max-h-[66px] text-[10px] font-bold tracking-wide leading-none">
                                  {entity.name}
                                </span>
                              </span>
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: entity.color }}
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Vertical Scrollable Tick Chart */}
                    <div
                      ref={chartScrollContainerRef}
                      className="max-h-[340px] overflow-y-auto overflow-x-hidden [scrollbar-gutter:stable] scrollbar-thin scrollbar-thumb-white/20 flex flex-col relative select-none"
                    >
                      {ticksDescending.map((tick) => {
                        const isCurrentTick = tick === state.currentTick;
                        const isPast = tick < state.currentTick;

                        return (
                          <div
                            key={tick}
                            ref={isCurrentTick ? currentTickLineRef : undefined}
                            className={`flex items-center h-7 min-h-[28px] max-h-[28px] border-b relative transition-colors ${
                              isCurrentTick
                                ? 'bg-amber-500/15 border-amber-400/60 shadow-[inset_0_0_12px_rgba(245,158,11,0.2)] z-10'
                                : isPast
                                ? 'border-white/[0.03] bg-white/[0.005]'
                                : 'border-white/[0.06] hover:bg-white/[0.02]'
                            }`}
                          >
                            <div
                              className={`w-10 h-full flex items-center justify-center font-mono tabular-nums text-[9px] font-bold border-r shrink-0 ${
                                isCurrentTick
                                  ? 'bg-amber-500 text-black font-black border-amber-400'
                                  : isPast
                                  ? 'text-white/30 border-white/5'
                                  : 'text-white/60 border-white/10'
                              }`}
                            >
                              #{tick.toString().padStart(2, '0')}
                            </div>

                            {isCurrentTick && (
                              <div className="absolute left-10 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-amber-400/80 via-amber-300/60 to-transparent pointer-events-none z-0" />
                            )}

                            <div className="flex items-center gap-1 h-full relative z-10 px-1.5">
                              {state.entities.map((entity) => {
                                const isCurrent = entity.currentTick === tick;
                                const trailInfo = !isCurrent ? getStepForTick(entity, tick) : null;
                                const isSelected = selectedEntity?.id === entity.id;

                                return (
                                  <div
                                    key={`${entity.id}-${tick}`}
                                    className="w-8 sm:w-9 shrink-0 flex items-center justify-center h-full relative cursor-pointer"
                                    onClick={() => setSelectedEntityId(entity.id)}
                                  >
                                    <div
                                      className={`absolute top-0 bottom-0 pointer-events-none transition-all ${
                                        trailInfo
                                          ? 'w-1'
                                          : isSelected
                                          ? 'w-[1px] bg-white/20'
                                          : 'w-[1px] bg-white/5'
                                      }`}
                                      style={
                                        trailInfo
                                          ? { backgroundColor: entity.color, opacity: trailInfo.opacity }
                                          : undefined
                                      }
                                    />

                                    {isCurrent && (
                                      <div className="relative z-20 flex items-center justify-center">
                                        <div
                                          className={`w-5 h-5 rounded-full border-2 border-white flex items-center justify-center text-white text-[9px] font-black shadow-md transition-transform ${
                                            isCurrentTick
                                              ? 'ring-2 ring-amber-400 ring-offset-1 ring-offset-[#03010b]'
                                              : ''
                                          }`}
                                          style={{
                                            backgroundColor: entity.color,
                                            boxShadow: `0 0 10px ${entity.color}`,
                                          }}
                                        >
                                          {entity.name.slice(0, 1).toUpperCase()}
                                        </div>
                                      </div>
                                    )}

                                    {trailInfo && (
                                      <div className="relative z-10 flex items-center justify-center">
                                        <div
                                          className="w-2.5 h-2.5 rounded-full border border-white/40 shadow-sm flex items-center justify-center"
                                          style={{
                                            backgroundColor: entity.color,
                                            opacity: trailInfo.opacity,
                                          }}
                                        />
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                      <div className="h-3 shrink-0 bg-transparent pointer-events-none" />
                    </div>
                  </div>
                </div>
              </div>
            </BentoBox>
          </div>

          {/* 2. FILA NA LINHA DO TEMPO (Ordem Imediata de Ação) */}
          <div id="bt-queue" className="scroll-mt-20 snap-start">
            <BentoBox
              title="Ordem na Linha do Tempo"
              titleClassName="text-cyan-300"
              rightContent={
                <span className="text-[10px] font-mono text-white/45">
                  Tick Ascendente · Desempate Iniciativa
                </span>
              }
            >
              <div className="flex flex-col gap-1.5">
                {sortedTurnQueue.map((entity, idx) => {
                  const deltaAp = Math.max(0, entity.currentTick - state.currentTick);
                  const isNow = entity.currentTick <= state.currentTick;
                  const isSelected = selectedEntity?.id === entity.id;
                  const isOwned = isEntityOwnedByLoggedUser(entity);

                  return (
                    <button
                      key={entity.id}
                      type="button"
                      onClick={() => setSelectedEntityId(entity.id)}
                      className={`w-full px-3 py-2 rounded-xl border flex items-center justify-between gap-2 text-left transition-all cursor-pointer ${
                        isNow
                          ? 'bg-amber-500/12 border-amber-400/50 text-white'
                          : isSelected
                          ? 'bg-white/[0.06] border-white/30 text-white'
                          : 'bg-white/[0.02] border-white/10 text-white/75 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono tabular-nums text-[10px] font-bold text-white/45 w-5 shrink-0">
                          {idx + 1}º
                        </span>
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: entity.color }}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-[11px] truncate">{entity.name}</span>
                            {isOwned && !isGmView && (
                              <span className="text-[9px] text-violet-300 font-semibold uppercase">
                                · Você
                              </span>
                            )}
                            {typeof entity.initiative === 'number' && (
                              <span className="text-[9px] font-mono tabular-nums text-cyan-300/80">
                                · Ini {entity.initiative}
                              </span>
                            )}
                            {(entity.consecutiveDefenses ?? 0) > 0 && (
                              <span className="text-[9px] font-mono tabular-nums text-rose-300/85">
                                · +{entity.consecutiveDefenses} Def
                              </span>
                            )}
                          </div>
                          {((entity.conditions && entity.conditions.length > 0) || entity.notes) && (
                            <div className="text-[10px] text-white/50 truncate mt-0.5">
                              {[...(entity.conditions || []), entity.notes].filter(Boolean).join(' · ')}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
                        <span className="text-[10px] text-white/45">
                          #{entity.currentTick.toString().padStart(2, '0')}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                            isNow
                              ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                              : 'bg-black/40 border-white/10 text-white/65'
                          }`}
                        >
                          {isNow ? 'AGORA' : `+${deltaAp} AP`}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </BentoBox>
          </div>
        </div>

        {/* RIGHT COLUMN (Resumo da Ficha + Resumo das Armas + Resumo dos Equipamentos + Combatentes + GM Controls) */}
        <div className="lg:col-span-5 flex flex-col gap-5 min-w-0">
          {/* 3A. RESUMO DA FICHA */}
          <PlayerSummaryBox
            characterName={characterName}
            isGmView={isGmView}
            combatProfile={combatProfile}
            playerEntity={playerEntity}
            controlledEntity={tacticalControlEntity}
            activeInitiativePrompt={state.initiativePrompt ?? null}
            hasCompletedInitiativePrompt={hasCompletedInitiativePrompt}
            onOpenInitiativePrompt={() => {
              setDismissedInitRequestId(null);
              setForceOpenInitModal(true);
            }}
            onOpenMiniSheet={() => setIsMiniSheetOpen(true)}
            onJoinBattle={joinBattleAsPlayer}
            onOpenHealthModal={(id) => setHealthModalTarget(id)}
            onAdvanceAction={advanceEntityAction}
            onUndoStep={undoEntityStep}
            onUpdateEntity={updateEntityPatch}
            onToggleCondition={toggleConditionOnEntity}
          />

          {/* 3B. RESUMO DAS ARMAS */}
          <PlayerWeaponsBox
            equippedWeapons={equippedWeapons}
            combatProfile={combatProfile}
            controlledEntity={tacticalControlEntity}
            skillCatalog={skillCatalog}
            skillKitKeys={skillKitKeys}
            onChangeSkillKit={handleUpdateSkillKit}
            attackSkillKey={attackSkillKey}
            onChangeSkillKey={setAttackSkillKey}
            attackAttrKey={attackAttrKey}
            onChangeAttrKey={setAttackAttrKey}
            attackDifficulty={attackDifficulty}
            onChangeDifficulty={setAttackDifficulty}
            targetCoverage={targetCoverage}
            onChangeTargetCoverage={setTargetCoverage}
            lastAttackFeedback={lastAttackFeedback}
            onAdvanceAction={advanceEntityAction}
            onRollWeaponAttack={handleWeaponAttackAndRoll}
          />

          {/* 3C. RESUMO DOS EQUIPAMENTOS */}
          <PlayerEquipmentBox characterData={activeCharacterData} />

          {/* 4. COMBATENTES (Com resumo de ferimentos e botão HP) */}
          <div id="bt-combatants" className="scroll-mt-20 snap-start">
            <BentoBox
              title="Combatentes"
              titleClassName="text-amber-400"
              rightContent={
                <span className="text-[10px] font-mono tabular-nums text-white/50">
                  {state.entities.length} participantes
                </span>
              }
            >
              <div className="flex flex-col gap-1.5">
                {state.entities.map((entity) => {
                  const isSelected = selectedEntity?.id === entity.id;
                  const isCurrentTurn = entity.currentTick === state.currentTick;
                  const wounds = summarizeBodyHealth(entity.health);
                  const canEditEntity = isEntityOwnedByLoggedUser(entity);

                  return (
                    <div
                      key={entity.id}
                      onClick={() => setSelectedEntityId(entity.id)}
                      className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 transition-all cursor-pointer ${
                        isSelected
                          ? 'border-amber-400/60 bg-amber-500/10 shadow-[0_0_12px_rgba(245,158,11,0.15)]'
                          : 'border-white/10 bg-white/[0.02] hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="w-6 h-6 rounded-full border border-white/30 flex items-center justify-center text-white text-[10px] font-bold shrink-0 shadow-sm"
                          style={{ backgroundColor: entity.color }}
                        >
                          {entity.name.slice(0, 1).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-bold text-white truncate">
                              {entity.name}
                            </span>
                            <span className="text-[9px] text-white/45 uppercase tracking-wider font-medium shrink-0">
                              {TYPE_CONFIG[entity.type]?.label || entity.type}
                            </span>
                          </div>
                          <div className="text-[9px] font-mono tabular-nums text-white/50 flex flex-wrap items-center gap-x-1.5">
                            <span>
                              AP <strong className="text-amber-300">#{entity.currentTick.toString().padStart(2, '0')}</strong>
                            </span>
                            {isCurrentTurn && (
                              <span className="text-amber-400 font-bold uppercase">● VEZ</span>
                            )}
                            {wounds.totalDamage > 0 ? (
                              <span className="text-rose-300">
                                · {wounds.simple > 0 ? `S:${wounds.simple} ` : ''}
                                {wounds.lethal > 0 ? `L:${wounds.lethal} ` : ''}
                                {wounds.aggravated > 0 ? `A:${wounds.aggravated}` : ''}
                              </span>
                            ) : (
                              <span className="text-emerald-300/75">· Ileso</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setHealthModalTarget(entity.id);
                          }}
                          className={`px-2 py-1 rounded-lg border text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer shadow-sm ${
                            canEditEntity
                              ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border-rose-500/30'
                              : 'bg-white/5 hover:bg-white/10 text-white/50 border-white/10'
                          }`}
                          title={
                            isGmView
                              ? `Editar HP de ${entity.name} (Modo Mestre)`
                              : canEditEntity
                              ? `Editar seu HP (${entity.name})`
                              : `Ver HP de ${entity.name} (Somente Leitura)`
                          }
                        >
                          <Heart
                            size={12}
                            className={canEditEntity ? 'text-rose-400 fill-rose-400/30' : 'text-white/40'}
                          />
                          <span>HP</span>
                          {!canEditEntity && <Lock size={10} className="text-amber-400/80" />}
                        </button>

                        {isGmView && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmDialog({
                                type: 'deleteEntity',
                                entityId: entity.id,
                                entityName: entity.name,
                              });
                            }}
                            className="text-white/20 hover:text-rose-400 p-1 transition-colors cursor-pointer"
                            title="Remover Combatente"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </BentoBox>
          </div>

          {/* 5. CONTROLE DO MESTRE */}
          {isGmView && (
            <div id="bt-gm" className="scroll-mt-20 snap-start">
              <BentoBox
                title="Controle do Mestre"
                titleClassName="text-amber-400"
                icon={<Crown size={13} className="text-amber-400" />}
              >
                <div className="flex flex-col gap-4 text-xs">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[9px] uppercase font-bold text-white/40 tracking-wider">
                      Avanço Temporal Global:
                    </span>
                    <div className="flex items-center gap-1 flex-wrap">
                      <button
                        type="button"
                        onClick={() => advanceCurrentTick(1)}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 text-[11px] font-bold flex items-center gap-1 transition-all active:scale-95 shadow-sm cursor-pointer"
                      >
                        <Plus size={12} />
                        <span>+1 Tick</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => advanceCurrentTick(3)}
                        className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/15 text-white text-[11px] font-semibold cursor-pointer border border-white/10"
                      >
                        +3 Ticks
                      </button>
                      <button
                        type="button"
                        onClick={jumpToNextAction}
                        className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/30 text-cyan-200 text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer"
                      >
                        <FastForward size={12} />
                        <span>Próxima Ação</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => stretchTimespan(5)}
                        className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/15 text-white/70 text-[11px] border border-white/10 cursor-pointer"
                      >
                        +5 Slots
                      </button>
                      <button
                        type="button"
                        onClick={resetBattle}
                        className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 cursor-pointer ml-auto transition-colors"
                        title="Reiniciar Combate"
                      >
                        <RotateCcw size={13} />
                      </button>
                    </div>
                  </div>

                  {/* Quick Spawner */}
                  <div className="flex flex-col gap-1.5 pt-1 border-t border-white/10">
                    <span className="text-[9px] uppercase font-bold text-white/40 tracking-wider">
                      Invocação Rápida (Aliado, Neutro, Inimigo):
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() => addQuickPreset('aliado', 'Aliado', 12)}
                        className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-300 text-[10px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      >
                        <Shield size={11} />
                        <span>Aliado</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => addQuickPreset('neutro', 'Neutro', 10)}
                        className="p-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 text-blue-300 text-[10px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      >
                        <User size={11} />
                        <span>Neutro</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => addQuickPreset('inimigo', 'Inimigo', 10)}
                        className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-300 text-[10px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      >
                        <Skull size={11} />
                        <span>Inimigo</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsAddingEntity(true)}
                      className="w-full min-h-[44px] py-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-white/80 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors mt-0.5"
                    >
                      <Plus size={13} />
                      <span>Personalizado...</span>
                    </button>
                  </div>

                  {/* GM Initiative Request Tool (1-Time Popup Call) */}
                  <div className="flex flex-col gap-2 pt-3 border-t border-white/10">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-cyan-300 flex items-center gap-1.5">
                        <BellRing size={13} />
                        <span>Chamada de Iniciativa (Única Vez)</span>
                      </span>
                      {state.initiativePrompt && (
                        <span className="font-mono tabular-nums text-[11px] text-emerald-300">
                          {completedPlayersCount}/{Math.max(1, playerEntitiesTotal)} rolaram
                        </span>
                      )}
                    </div>

                    <input
                      type="text"
                      value={initPromptNote}
                      onChange={(e) => setInitPromptNote(e.target.value)}
                      placeholder="Contexto opcional (ex: Emboscada na praça)"
                      className="min-h-[40px] px-3 bg-black/45 border border-white/10 rounded-xl text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-cyan-400/50"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={handleGmRequestInitiative}
                        className="min-h-[44px] px-3 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-cyan-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                      >
                        <Dices size={14} />
                        <span>Solicitar Iniciativa</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleGmRollNpcInitiatives}
                        className="min-h-[44px] px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-200 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                      >
                        <Dices size={14} />
                        <span>Rolar NPCs</span>
                      </button>
                    </div>

                    {state.initiativePrompt && (
                      <button
                        type="button"
                        onClick={handleGmCloseInitiativePrompt}
                        className="min-h-[38px] px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 hover:text-white text-[11px] font-medium cursor-pointer transition-colors"
                      >
                        Encerrar Chamada Atual
                      </button>
                    )}
                  </div>
                </div>
              </BentoBox>
            </div>
          )}
        </div>
      </div>

      {/* 6. REFERÊNCIA RÁPIDA DE REGRAS (COLAPSÁVEL) */}
      <div id="bt-rules" className="scroll-mt-20 snap-start">
        <BentoBox
          title="Referência de Combate · RPG Bruxo"
          titleClassName="text-cyan-300"
          icon={<BookOpen size={13} className="text-cyan-400" />}
          rightContent={
            <button
              type="button"
              onClick={() => setIsRulesOpen((v) => !v)}
              className="text-[10px] font-semibold text-cyan-300 hover:text-cyan-200 flex items-center gap-1 cursor-pointer"
            >
              <span>{isRulesOpen ? 'Ocultar' : 'Abrir Regras'}</span>
              {isRulesOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          }
        >
          {isRulesOpen ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {BRUXO_COMBAT_REFERENCE.map((item) => (
                <div
                  key={item.title}
                  className={`p-3 rounded-xl border flex flex-col gap-1 ${
                    item.status === 'pendente'
                      ? 'bg-amber-500/[0.04] border-amber-500/25'
                      : 'bg-white/[0.02] border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[11px] text-white">{item.title}</span>
                    {item.status === 'pendente' && (
                      <span className="text-[9px] font-mono uppercase text-amber-300">
                        Pendente no Livro
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-white/65 leading-relaxed">{item.rule}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[10px] text-white/55 leading-relaxed">
              Timeline em AP contínuos, Velocidade (AGI+EXP+RAC), Iniciativa, Precisão vs Cobertura e penalidade acumulativa de +1 AP em defesas seguidas. Clique em <strong className="text-cyan-300">Abrir Regras</strong> para consultar os detalhes.
            </p>
          )}
        </BentoBox>
      </div>

      {/* Modal unificado (Portal + Centralizado) para exibir o HP Corporal */}
      {(() => {
        const isSheetTarget = healthModalTarget === 'sheet';
        const isOpenHealthModal = Boolean(isSheetTarget || healthModalEntity);
        const targetId = isSheetTarget ? 'sheet' : healthModalEntity?.id || '';
        const targetName = isSheetTarget
          ? characterName || 'Personagem'
          : healthModalEntity?.name || '';
        const targetColor = isSheetTarget
          ? playerEntity?.color || '#a855f7'
          : healthModalEntity?.color || '#f43f5e';
        const targetHealth = isSheetTarget
          ? activeCharacterData?.health || DEFAULT_BODY_HEALTH
          : healthModalEntity?.health || DEFAULT_BODY_HEALTH;
        const canEditHealth = isSheetTarget
          ? Boolean(isGmView || activeCharacterData)
          : isEntityOwnedByLoggedUser(healthModalEntity);

        const badgeNode = isGmView ? (
          <span className="text-[9px] uppercase font-bold text-amber-300 bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 rounded-lg">
            GM (Controle Total)
          </span>
        ) : canEditHealth ? (
          <span className="text-[9px] uppercase font-bold text-emerald-300 bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 rounded-lg">
            Sua Ficha
          </span>
        ) : (
          <span className="text-[9px] uppercase font-bold text-amber-300/90 bg-amber-500/10 border border-amber-400/30 px-2 py-0.5 rounded-lg flex items-center gap-1">
            <Lock size={9} />
            Somente Leitura
          </span>
        );

        return (
          <Modal
            isOpen={isOpenHealthModal}
            onClose={() => setHealthModalTarget(null)}
            theme="rose"
            maxWidth="lg"
            placement="center"
            title={
              <span className="flex items-center gap-2 flex-wrap">
                <span>{targetName}</span>
                {badgeNode}
              </span>
            }
            subtitle="Painel de Pontos de Vida (HP Corporal)"
            icon={
              <span
                className="w-full h-full rounded-[10px] border border-white/25 flex items-center justify-center text-white text-xs font-bold"
                style={{ backgroundColor: targetColor }}
              >
                {targetName.slice(0, 1).toUpperCase()}
              </span>
            }
            footer={
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setHealthModalTarget(null)}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            }
          >
            {!canEditHealth && (
              <div className="mb-3 bg-amber-500/10 border border-amber-400/30 rounded-xl px-3.5 py-2.5 text-[11px] text-amber-200 flex items-center gap-2.5">
                <Lock size={15} className="text-amber-400 shrink-0" />
                <span>
                  <strong>Proteção de Permissão:</strong> Apenas o Game Master ou o próprio jogador podem alterar o HP de <em>{targetName}</em>.
                </span>
              </div>
            )}

            <HealthTracker
              data={targetHealth}
              update={(part, index, value) => updateCombatantHealth(targetId, part, index, value)}
              readonly={!canEditHealth}
              isGmView={isGmView}
              isEditing={canEditHealth}
            />
          </Modal>
        );
      })()}

      {/* Modal para adicionar combatente personalizado */}
      <Modal
        isOpen={isAddingEntity}
        onClose={() => setIsAddingEntity(false)}
        theme="amber"
        maxWidth="sm"
        placement="center"
        title="Novo Combatente"
        subtitle="Adicionar à linha do tempo"
        icon={<Plus size={16} />}
      >
        <form onSubmit={handleSaveEntity} className="flex flex-col gap-3 text-xs">
          <div>
            <label className="text-white/70 block mb-1 font-semibold text-[11px]">Nome</label>
            <input
              type="text"
              required
              placeholder="Nome do personagem ou criatura"
              value={newEntityName}
              onChange={(e) => setNewEntityName(e.target.value)}
              className="w-full min-h-[40px] px-3 py-1.5 bg-white/5 border border-white/15 rounded-xl text-white focus:outline-none focus:border-amber-400 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-white/70 block mb-1 font-semibold text-[11px]">Tipo</label>
              <select
                value={newEntityType}
                onChange={(e) => setNewEntityType(e.target.value as CombatEntityType)}
                className="w-full min-h-[40px] px-2.5 py-1.5 bg-[#120e24] border border-white/15 rounded-xl text-white focus:outline-none focus:border-amber-400 cursor-pointer text-xs"
              >
                <option value="aliado">Aliado</option>
                <option value="neutro">Neutro</option>
                <option value="inimigo">Inimigo</option>
                <option value="player">Jogador</option>
              </select>
            </div>

            <div>
              <label className="text-white/70 block mb-1 font-semibold text-[11px]">Tick Inicial</label>
              <NumericInput
                min={0}
                fallbackValue={0}
                value={newEntityTick}
                onChange={(val) => setNewEntityTick(Math.max(0, val))}
                className="w-full min-h-[40px] px-3 py-1.5 bg-white/5 border border-white/15 rounded-xl text-white font-mono focus:outline-none focus:border-amber-400 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="text-white/70 block mb-1 font-semibold text-[11px]">HP Inicial</label>
            <NumericInput
              min={1}
              fallbackValue={15}
              value={newEntityHp}
              onChange={(val) => setNewEntityHp(Math.max(1, val))}
              className="w-full min-h-[40px] px-3 py-1.5 bg-white/5 border border-white/15 rounded-xl text-white font-mono focus:outline-none focus:border-amber-400 text-xs"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10 mt-1">
            <button
              type="button"
              onClick={() => setIsAddingEntity(false)}
              className="min-h-[44px] px-4 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/75 text-xs font-semibold transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shadow-md transition-colors cursor-pointer"
            >
              Salvar
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={!!confirmDialog}
        onClose={() => setConfirmDialog(null)}
        onConfirm={() => {
          if (!confirmDialog) return;
          if (confirmDialog.type === 'reset') {
            performResetBattle();
          } else {
            deleteEntity(confirmDialog.entityId);
          }
          setConfirmDialog(null);
        }}
        tone={confirmDialog?.type === 'reset' ? 'warning' : 'danger'}
        title={confirmDialog?.type === 'reset' ? 'Reiniciar Batalha' : 'Remover Combatente'}
        itemName={confirmDialog?.type === 'deleteEntity' ? confirmDialog.entityName : undefined}
        message={
          confirmDialog?.type === 'reset'
            ? 'Deseja reiniciar a batalha? Todas as bolinhas voltarão para o Tick 0.'
            : 'Tem certeza que deseja remover este combatente da linha do tempo?'
        }
        confirmLabel={confirmDialog?.type === 'reset' ? 'Reiniciar' : 'Remover'}
      />

      <InitiativePromptModal
        isOpen={shouldShowInitiativeModal}
        prompt={state.initiativePrompt ?? null}
        characterName={characterName}
        combatProfile={combatProfile}
        onSubmitRoll={handleSubmitPlayerInitiative}
        onDismiss={() => {
          setForceOpenInitModal(false);
          if (state.initiativePrompt) {
            setDismissedInitRequestId(state.initiativePrompt.requestId);
          }
        }}
      />
      <MiniCharacterSheetModal
        isOpen={isMiniSheetOpen}
        onClose={() => setIsMiniSheetOpen(false)}
        onOpenHealthModal={() => {
          setIsMiniSheetOpen(false);
          setHealthModalTarget(playerEntity ? playerEntity.id : 'sheet');
        }}
        characterData={activeCharacterData}
        characterName={characterName}
        characterAvatar={characterAvatar}
        combatProfile={combatProfile}
        playerEntity={playerEntity}
      />
    </main>
  );
};
