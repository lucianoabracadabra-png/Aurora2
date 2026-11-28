import React, { useState, useEffect, useMemo, useRef } from 'react';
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
  Undo2,
  X,
  Crown,
  Heart,
  Lock,
  Dices,
  Zap,
  ShieldAlert,
  BookOpen,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  UserPlus,
  Compass,
} from 'lucide-react';
import { BentoBox } from './BentoBox';
import {
  CombatEntity,
  CombatEntityType,
  CombatStep,
  BodyHealth,
  DamageType,
  CharacterData,
} from '../types';
import { HealthTracker } from './HealthTracker';
import { StorageApi } from '../services/storageApi';
import { realtimeSync } from '../services/realtimeSync';
import { ConfirmModal } from './ui/ConfirmModal';
import { NumericInput } from './ui/NumericInput';
import { smoothScrollToElement } from '../utils/smoothScroll';
import {
  rollDiceFormula,
  rollInitiativeCheck,
  rollUniversalSkillCheck,
  InitiativeRollResult,
  UniversalSkillCheckResult,
} from '../utils/diceEngine';
import {
  BRUXO_COMBAT_REFERENCE,
  TACTICAL_CONDITION_PRESETS,
  extractCombatProfile,
  getDefenseCostWithPenalty,
  getEquippedWeapons,
  summarizeBodyHealth,
} from '../utils/combatTrackerHelpers';

interface BattleTrackerEnvironmentProps {
  characterName?: string;
  characterAvatar?: string;
  isGmView?: boolean;
  activeCharacterData?: CharacterData;
  loggedUsername?: string;
  currentRole?: 'gamemaster' | 'player' | 'guest';
  onSwitchToSheet?: () => void;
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

const DEFAULT_BODY_HEALTH: BodyHealth = {
  head: Array(8).fill('none'),
  torso: Array(20).fill('none'),
  leftArm: Array(12).fill('none'),
  rightArm: Array(12).fill('none'),
  leftLeg: Array(16).fill('none'),
  rightLeg: Array(16).fill('none'),
};

interface LocalBattleState {
  currentTick: number;
  previousTick: number;
  minTimespan: number;
  entities: CombatEntity[];
}

interface AttackRollFeedback {
  weaponName: string;
  mode: 'Estocada' | 'Balanço';
  apCost: number;
  skillLabel: string;
  attributeLabel: string;
  check: UniversalSkillCheckResult;
  damageFormula: string;
  damageTotal: number | null;
  damageRolls: number[];
}

function normalizeHandle(raw?: string): string {
  return (raw || '').toLowerCase().trim().replace(/[^a-z0-9_-]/g, '');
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
  isGmView = false,
  activeCharacterData,
  loggedUsername,
  onSwitchToSheet,
}) => {
  const [state, setState] = useState<LocalBattleState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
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

  const [customDelay, setCustomDelay] = useState<number>(3);
  const [showCustomDelay, setShowCustomDelay] = useState<boolean>(false);

  const [isAddingEntity, setIsAddingEntity] = useState(false);
  const [newEntityName, setNewEntityName] = useState('');
  const [newEntityType, setNewEntityType] = useState<CombatEntityType>('inimigo');
  const [newEntityTick, setNewEntityTick] = useState(0);
  const [newEntityHp, setNewEntityHp] = useState<number | undefined>(15);
  const [peersCount, setPeersCount] = useState<number>(0);

  // Player Tactical States
  const [attackSkillKey, setAttackSkillKey] = useState<'melee' | 'combat' | 'marksmanship' | 'brawl'>('melee');
  const [attackAttrKey, setAttackAttrKey] = useState<'dexterity' | 'strength'>('dexterity');
  const [attackDifficulty, setAttackDifficulty] = useState<number>(10);
  const [targetCoverage, setTargetCoverage] = useState<number | null>(null);
  const [lastInitRoll, setLastInitRoll] = useState<InitiativeRollResult | null>(null);
  const [lastAttackFeedback, setLastAttackFeedback] = useState<AttackRollFeedback | null>(null);
  const [isRulesOpen, setIsRulesOpen] = useState<boolean>(false);

  // Modals
  const [healthModalEntityId, setHealthModalEntityId] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<
    | { type: 'reset' }
    | { type: 'deleteEntity'; entityId: string; entityName: string }
    | null
  >(null);

  const chartScrollContainerRef = useRef<HTMLDivElement>(null);
  const currentTickLineRef = useRef<HTMLDivElement>(null);
  const lastSavedJsonRef = useRef<string>(JSON.stringify(state));
  const isSyncingFromServerRef = useRef<boolean>(false);
  const saveTimeoutRef = useRef<any>(null);
  const lastModifiedLocalTimeRef = useRef<number>(0);
  const healthDebounceTimeoutRef = useRef<any>(null);
  const [activeBtAnchorId, setActiveBtAnchorId] = useState<string>('bt-timeline');
  const programmaticBtScrollUntilRef = useRef<number>(0);

  const combatProfile = useMemo(
    () => extractCombatProfile(activeCharacterData),
    [activeCharacterData]
  );

  const equippedWeapons = useMemo(
    () => getEquippedWeapons(activeCharacterData),
    [activeCharacterData]
  );

  const isEntityOwnedByLoggedUser = (entity: CombatEntity | null): boolean => {
    if (!entity) return false;
    if (isGmView) return true;
    const activeUser = normalizeHandle(loggedUsername || characterName);
    const charNorm = normalizeHandle(characterName);
    const entityName = normalizeHandle(entity.name);
    const entityId = normalizeHandle(entity.id);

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
    const userNorm = normalizeHandle(loggedUsername);
    const charNorm = normalizeHandle(characterName);
    return (
      state.entities.find((entity) => {
        const eName = normalizeHandle(entity.name);
        const eId = normalizeHandle(entity.id);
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

  const mergeIncomingBattle = (remoteBattle: any) => {
    if (!remoteBattle || !Array.isArray(remoteBattle.entities)) return;
    const remoteJson = JSON.stringify(remoteBattle);
    if (remoteJson === lastSavedJsonRef.current) return;

    setState((prev) => {
      const activeEditingEntityId =
        healthModalEntityId && Date.now() - lastModifiedLocalTimeRef.current < 2500
          ? healthModalEntityId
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

      isSyncingFromServerRef.current = true;
      lastSavedJsonRef.current = JSON.stringify({
        ...remoteBattle,
        entities: mergedEntities,
      });

      setTimeout(() => {
        isSyncingFromServerRef.current = false;
      }, 200);

      return {
        currentTick:
          typeof remoteBattle.currentTick === 'number' ? remoteBattle.currentTick : prev.currentTick,
        previousTick:
          typeof remoteBattle.previousTick === 'number'
            ? remoteBattle.previousTick
            : prev.previousTick,
        minTimespan: Math.max(15, remoteBattle.minTimespan || prev.minTimespan || 15),
        entities: mergedEntities,
      };
    });
  };

  useEffect(() => {
    const unsubBattle = realtimeSync.onBattleUpdate((remoteBattle) => {
      mergeIncomingBattle(remoteBattle);
    });

    const unsubHealth = realtimeSync.onEntityHealthUpdate((msg) => {
      if (!msg || !msg.entityId || !msg.health) return;
      if (healthModalEntityId === msg.entityId && Date.now() - lastModifiedLocalTimeRef.current < 800) {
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
      unsubHealth();
      unsubPeers();
    };
  }, [healthModalEntityId]);

  const syncFromServer = async () => {
    try {
      const serverBattle = await StorageApi.getBattleState();
      if (serverBattle && Array.isArray(serverBattle.entities)) {
        mergeIncomingBattle(serverBattle);
      }
    } catch (e) {
      console.warn('Battle sync warning:', e);
    }
  };

  useEffect(() => {
    syncFromServer();
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

    if (isSyncingFromServerRef.current) return;

    const currentJson = JSON.stringify(state);
    if (currentJson === lastSavedJsonRef.current) return;

    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(async () => {
      try {
        await StorageApi.saveBattleState(state, loggedUsername, isGmView);
        lastSavedJsonRef.current = currentJson;
      } catch (err) {
        console.error('Failed to sync battle state to Supabase/server:', err);
      }
    }, 500);

    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [state, loggedUsername, isGmView]);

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
    return state.entities.find((e) => e.id === healthModalEntityId) || null;
  }, [state.entities, healthModalEntityId]);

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
    const handle = normalizeHandle(loggedUsername || characterName) || 'default';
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

  const handleRollInitiative = () => {
    const res = rollInitiativeCheck({
      agility: combatProfile.agility,
      expression: combatProfile.expression,
      reasoning: combatProfile.reasoning,
      alertness: combatProfile.alertness,
    });
    setLastInitRoll(res);

    if (playerEntity) {
      updateEntityPatch(playerEntity.id, { initiative: res.totalInitiative });
      setSelectedEntityId(playerEntity.id);
    }
  };

  const handleWeaponAttackAndRoll = (
    targetEntity: CombatEntity,
    weaponName: string,
    mode: 'Estocada' | 'Balanço',
    apCost: number,
    damageFormula: string,
    basePrecision: number
  ) => {
    const skillMap = {
      melee: { label: 'Armas Brancas', value: combatProfile.melee },
      combat: { label: 'Combate', value: combatProfile.combat },
      marksmanship: { label: 'Pontaria', value: combatProfile.marksmanship },
      brawl: { label: 'Briga', value: combatProfile.brawl },
    };
    const attrMap = {
      dexterity: { label: 'Destreza', value: combatProfile.dexterity },
      strength: { label: 'Força', value: combatProfile.strength },
    };

    const chosenSkill = skillMap[attackSkillKey];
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
  };

  const updateCombatantHealth = (
    entityId: string,
    part: keyof BodyHealth,
    index: number,
    value: DamageType
  ) => {
    const target = state.entities.find((e) => e.id === entityId);
    if (!target) return;

    if (!isGmView && !isEntityOwnedByLoggedUser(target)) {
      return;
    }

    lastModifiedLocalTimeRef.current = Date.now();

    let updatedTargetHealth: BodyHealth = DEFAULT_BODY_HEALTH;
    setState((prev) => {
      const updatedEntities = prev.entities.map((e) => {
        if (e.id !== entityId) return e;
        const currentHealth = e.health || DEFAULT_BODY_HEALTH;
        const updatedPart = [...currentHealth[part]];
        updatedPart[index] = value;
        updatedTargetHealth = { ...currentHealth, [part]: updatedPart };
        return { ...e, health: updatedTargetHealth };
      });
      return { ...prev, entities: updatedEntities };
    });

    if (healthDebounceTimeoutRef.current) {
      clearTimeout(healthDebounceTimeoutRef.current);
    }
    healthDebounceTimeoutRef.current = setTimeout(() => {
      realtimeSync.broadcastEntityHealth({
        entityId,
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

  const btAnchors = useMemo(
    () => [
      { id: 'bt-timeline', label: 'Timeline' },
      { id: 'bt-queue', label: 'Fila' },
      { id: 'bt-player-deck', label: 'Ações Táticas' },
      { id: 'bt-combatants', label: 'Combatentes' },
      ...(isGmView ? [{ id: 'bt-gm', label: 'Mestre' }] : []),
      { id: 'bt-rules', label: 'Regras' },
    ],
    [isGmView]
  );

  useEffect(() => {
    const getDocTop = (el: HTMLElement | null) =>
      el ? el.getBoundingClientRect().top + window.scrollY : Infinity;

    const handleBtScroll = () => {
      if (Date.now() < programmaticBtScrollUntilRef.current) return;
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
      const docScrollHeight = document.documentElement.scrollHeight;
      const isNearBottom = window.scrollY + viewportHeight >= docScrollHeight - 48;
      const scrollPosition = window.scrollY + Math.min(viewportHeight / 3, 240);

      let matched = btAnchors[0]?.id || 'bt-timeline';
      if (isNearBottom) {
        matched = btAnchors[btAnchors.length - 1]?.id || 'bt-rules';
      } else {
        for (const anchor of btAnchors) {
          const el = document.getElementById(anchor.id);
          if (el && getDocTop(el) <= scrollPosition + 48) {
            matched = anchor.id;
          }
        }
      }
      setActiveBtAnchorId((prev) => (prev === matched ? prev : matched));
    };

    window.addEventListener('scroll', handleBtScroll, { passive: true });
    handleBtScroll();
    return () => window.removeEventListener('scroll', handleBtScroll);
  }, [btAnchors]);

  const handleSelectBtAnchor = (anchorId: string) => {
    setActiveBtAnchorId(anchorId);
    programmaticBtScrollUntilRef.current = Date.now() + 850;
    smoothScrollToElement(anchorId, {
      offset: 132,
      highlight: true,
      highlightDelayMs: 500,
    });
  };

  const controlledConsecDef = tacticalControlEntity?.consecutiveDefenses ?? 0;
  const dodgeCostAp = getDefenseCostWithPenalty(2, controlledConsecDef);
  const blockCostAp = getDefenseCostWithPenalty(2, controlledConsecDef);

  return (
    <main className="p-3 sm:p-5 flex flex-col gap-5 max-w-6xl mx-auto relative z-0 text-xs pb-20">
      {/* Sticky Top Header + Live Sync Status + Smooth Section Anchors (Mobile & Tablet/PC) */}
      <div className="sticky top-[53px] sm:top-[57px] z-30 -mx-3 sm:-mx-5 px-3 sm:px-5 pt-2 pb-2.5 bg-[#02000c]/88 backdrop-blur-xl border-b border-white/10 rounded-b-2xl shadow-[0_8px_24px_rgba(0,0,0,0.45)] flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-400/30 flex items-center justify-center shadow-[0_0_12px_rgba(245,158,11,0.25)] shrink-0">
              <Swords size={16} className="text-amber-400" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xs sm:text-sm tracking-[0.22em] font-bold uppercase text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-200 to-amber-400 truncate">
                Battle Tracker
              </h1>
              <p className="text-[10px] text-white/45 font-mono tabular-nums truncate">
                Tick Atual #{state.currentTick.toString().padStart(2, '0')} · {state.entities.length} combatentes
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onSwitchToSheet && (
              <button
                type="button"
                onClick={onSwitchToSheet}
                className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/75 hover:text-white text-[10px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
              >
                <ArrowLeft size={12} />
                <span className="hidden sm:inline">Voltar à Ficha</span>
                <span className="sm:hidden">Ficha</span>
              </button>
            )}
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-400/25 text-[10px] text-emerald-300 font-medium whitespace-nowrap"
              title="Battle Tracker sincronizado em tempo real"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
              <span>Tempo Real</span>
              {peersCount > 0 && (
                <span className="font-mono tabular-nums text-[9px] text-emerald-200/80">
                  +{peersCount}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Anchor Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5 px-1">
          <Compass size={12} className="text-amber-400/70 shrink-0 mr-0.5" />
          {btAnchors.map((anchor) => {
            const isActive = activeBtAnchorId === anchor.id;
            return (
              <button
                key={anchor.id}
                type="button"
                onClick={() => handleSelectBtAnchor(anchor.id)}
                className={`px-2.5 py-1 rounded-lg border text-[10px] font-semibold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-amber-500/20 border-amber-400/60 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                    : 'bg-white/[0.03] hover:bg-amber-500/15 border-white/10 hover:border-amber-400/45 text-white/60 hover:text-amber-200'
                }`}
              >
                {anchor.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop Floating Anchor Rail (mirrors Sheet Anchor Rail) */}
      <aside
        aria-label="Índice lateral de âncoras do Battle Tracker"
        className="hidden xl:flex fixed right-4 top-1/2 -translate-y-1/2 z-40 flex-col gap-1 bg-[#050313]/85 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-[0_12px_35px_rgba(0,0,0,0.65)]"
      >
        <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-amber-300/60 px-2 pt-0.5 pb-1 border-b border-white/10">
          Combate
        </span>
        {btAnchors.map((anchor) => {
          const isActive = activeBtAnchorId === anchor.id;
          return (
            <button
              key={anchor.id}
              type="button"
              onClick={() => handleSelectBtAnchor(anchor.id)}
              className={`px-2 py-1 rounded-lg text-[10px] text-left transition-all cursor-pointer border whitespace-nowrap flex items-center gap-1.5 ${
                isActive
                  ? 'border-amber-400/50 text-amber-200 bg-amber-500/10 font-bold shadow-[0_0_12px_rgba(245,158,11,0.18)]'
                  : 'border-transparent text-white/45 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 transition-all ${
                  isActive ? 'bg-amber-300 scale-110' : 'bg-transparent'
                }`}
                aria-hidden="true"
              />
              <span>{anchor.label}</span>
            </button>
          );
        })}
      </aside>

      {/* Main 2-Column Tactical Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (Timeline + Turn Queue) */}
        <div className="lg:col-span-7 flex flex-col gap-5 min-w-0">
          {/* 1. TIMELINE */}
          <div id="bt-timeline" className="scroll-mt-32 snap-start">
            <BentoBox
              title="Timeline de AP"
              titleClassName="text-amber-400"
              rightContent={
                <button
                  type="button"
                  onClick={scrollToCurrentTick}
                  className="text-[10px] font-mono font-semibold text-amber-400/80 hover:text-amber-300 transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap"
                >
                  <Clock size={11} />
                  <span>Focar #{state.currentTick.toString().padStart(2, '0')}</span>
                </button>
              }
            >
              <div className="bg-[#03010b]/85 border border-white/10 rounded-xl overflow-hidden flex flex-col relative shadow-inner">
                {/* Synchronized Horizontal Scroll Container for Header + Tick Rows */}
                <div className="overflow-x-auto custom-scrollbar">
                  <div className="min-w-full w-max">
                    {/* Sticky Entities Header */}
                    <div className="bg-black/75 border-b border-white/10 px-2 py-2 flex items-center sticky top-0 z-20 backdrop-blur-md">
                      <div className="text-[9px] font-mono font-bold text-white/40 w-10 shrink-0 text-center">
                        AP
                      </div>
                      <div className="flex-1 flex items-center gap-1 px-1">
                        {state.entities.map((entity) => {
                          const isSelected = selectedEntity?.id === entity.id;
                          return (
                            <button
                              key={entity.id}
                              type="button"
                              onClick={() => setSelectedEntityId(entity.id)}
                              className={`flex-1 min-w-[76px] flex items-center justify-center gap-1 px-2 py-1 rounded-lg border transition-all cursor-pointer shrink-0 ${
                                isSelected
                                  ? 'bg-white/20 border-white/45 text-white shadow-sm'
                                  : 'bg-white/5 border-white/10 text-white/65 hover:text-white'
                              }`}
                            >
                              <span
                                className="w-1.5 h-1.5 rounded-full shrink-0"
                                style={{ backgroundColor: entity.color }}
                              />
                              <span className="text-[10px] font-bold truncate max-w-[66px]">
                                {entity.name}
                              </span>
                              <span className="text-[9px] font-mono tabular-nums text-amber-300 font-bold shrink-0">
                                #{entity.currentTick}
                              </span>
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

                            <div className="flex-1 flex items-center gap-1 h-full relative z-10 px-1">
                              {state.entities.map((entity) => {
                                const isCurrent = entity.currentTick === tick;
                                const trailInfo = !isCurrent ? getStepForTick(entity, tick) : null;
                                const isSelected = selectedEntity?.id === entity.id;

                                return (
                                  <div
                                    key={`${entity.id}-${tick}`}
                                    className="flex-1 min-w-[76px] flex items-center justify-center h-full relative cursor-pointer"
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
          <div id="bt-queue" className="scroll-mt-32 snap-start">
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

        {/* RIGHT COLUMN (Player Tactical Action Deck + Combatentes + GM Controls) */}
        <div className="lg:col-span-5 flex flex-col gap-5 min-w-0">
          {/* 3. PAINEL TÁTICO DO JOGADOR */}
          <div id="bt-player-deck" className="scroll-mt-32 snap-start">
            <BentoBox
              title="Painel Tático do Jogador"
              titleClassName="text-violet-300"
              icon={<Zap size={13} className="text-violet-400" />}
              rightContent={
                <span className="font-mono tabular-nums text-[10px] text-white/50">
                  Vel {combatProfile.velocidade} · Ini Base {combatProfile.baseInitiative}
                </span>
              }
            >
              <div className="flex flex-col gap-3.5">
                {/* Join / Initiative Row */}
                {!playerEntity && !isGmView ? (
                  <div className="p-3 rounded-xl bg-violet-500/10 border border-violet-400/30 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-violet-200 truncate">
                        {characterName} não está na timeline
                      </p>
                      <p className="text-[10px] text-white/55">
                        Entre na cena para gastar AP, rolar ataques e marcar ferimentos.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={joinBattleAsPlayer}
                      className="px-3 py-1.5 rounded-xl bg-violet-500 hover:bg-violet-400 text-black font-bold text-[11px] flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <UserPlus size={13} />
                      <span>Entrar</span>
                    </button>
                  </div>
                ) : null}

                {/* Speed / Initiative Telemetry + 1-Click Roll */}
                <div className="grid grid-cols-3 gap-2 bg-black/45 border border-white/10 rounded-xl p-2.5 items-center">
                  <div className="flex flex-col">
                    <span className="text-[9px] text-white/45 uppercase">Velocidade</span>
                    <span className="font-mono tabular-nums font-bold text-xs text-cyan-300">
                      {combatProfile.velocidade}
                      <span className="text-[9px] text-white/40 font-normal ml-1">
                        ({combatProfile.agility}+{combatProfile.expression}+{combatProfile.reasoning})
                      </span>
                    </span>
                  </div>
                  <div className="flex flex-col border-l border-white/10 pl-2">
                    <span className="text-[9px] text-white/45 uppercase">Iniciativa</span>
                    <span className="font-mono tabular-nums font-bold text-xs text-amber-300">
                      {playerEntity?.initiative ?? combatProfile.baseInitiative}
                      <span className="text-[9px] text-white/40 font-normal ml-1">
                        (Base {combatProfile.baseInitiative})
                      </span>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRollInitiative}
                    className="py-1.5 px-2.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/35 text-cyan-200 font-bold text-[10px] flex items-center justify-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                    title="Rolar ⌊Velocidade/3⌋ + 2×sucessos(Prontidão d10 ≥ 7)"
                  >
                    <Dices size={12} />
                    <span>Iniciativa</span>
                  </button>
                </div>

                {lastInitRoll && (
                  <div className="px-3 py-2 rounded-xl bg-cyan-500/10 border border-cyan-400/25 flex items-center justify-between gap-2 text-[10px]">
                    <span className="text-cyan-200">
                      Iniciativa rolada: base <strong>{lastInitRoll.baseInit}</strong> + 2×
                      <strong>{lastInitRoll.netSuccesses}</strong> suc. (Prontidão)
                    </span>
                    <span className="font-mono tabular-nums font-black text-sm text-cyan-300 shrink-0">
                      {lastInitRoll.totalInitiative}
                    </span>
                  </div>
                )}

                {/* Controlled Entity Action Panel */}
                {tacticalControlEntity ? (
                  <>
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: tacticalControlEntity.color }}
                        />
                        <span className="font-bold text-white truncate">
                          {tacticalControlEntity.name}
                        </span>
                        <span className="font-mono tabular-nums text-[10px] text-amber-300 font-bold">
                          #{tacticalControlEntity.currentTick.toString().padStart(2, '0')}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {controlledConsecDef > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateEntityPatch(tacticalControlEntity.id, { consecutiveDefenses: 0 })
                            }
                            className="px-2 py-0.5 rounded bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-rose-200 text-[9px] font-mono cursor-pointer transition-colors"
                            title="Zerar penalidade acumulada de defesas consecutivas"
                          >
                            +{controlledConsecDef} Def (Zerar)
                          </button>
                        )}
                        {((tacticalControlEntity.steps && tacticalControlEntity.steps.length > 0) ||
                          (tacticalControlEntity.history && tacticalControlEntity.history.length > 0)) && (
                          <button
                            type="button"
                            onClick={() => undoEntityStep(tacticalControlEntity.id)}
                            className="px-2 py-0.5 rounded bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-400/40 text-white/70 hover:text-rose-200 text-[10px] flex items-center gap-1 cursor-pointer transition-colors"
                            title="Desfazer último gasto de AP"
                          >
                            <Undo2 size={11} />
                            <span>Desfazer</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Equipped Weapons Quick Attack Grid */}
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300/85">
                          Armas Equipadas (Ataque & AP)
                        </span>
                        <div className="flex items-center gap-1 text-[9px]">
                          <select
                            value={attackSkillKey}
                            onChange={(e) => setAttackSkillKey(e.target.value as any)}
                            className="bg-black/60 border border-white/10 rounded px-1.5 py-0.5 text-white/80 cursor-pointer focus:outline-none"
                            aria-label="Perícia de ataque"
                          >
                            <option value="melee">Armas Brancas ({combatProfile.melee})</option>
                            <option value="combat">Combate ({combatProfile.combat})</option>
                            <option value="marksmanship">Pontaria ({combatProfile.marksmanship})</option>
                            <option value="brawl">Briga ({combatProfile.brawl})</option>
                          </select>
                          <select
                            value={attackAttrKey}
                            onChange={(e) => setAttackAttrKey(e.target.value as any)}
                            className="bg-black/60 border border-white/10 rounded px-1.5 py-0.5 text-white/80 cursor-pointer focus:outline-none"
                            aria-label="Atributo de ataque"
                          >
                            <option value="dexterity">DES ({combatProfile.dexterity})</option>
                            <option value="strength">FOR ({combatProfile.strength})</option>
                          </select>
                        </div>
                      </div>

                      {/* Target Coverage & Difficulty Mini Calibration */}
                      <div className="flex items-center justify-between gap-2 bg-black/35 border border-white/10 rounded-lg px-2.5 py-1.5 text-[10px]">
                        <div className="flex items-center gap-1.5">
                          <span className="text-white/50 uppercase">Dif:</span>
                          <NumericInput
                            min={1}
                            max={30}
                            fallbackValue={10}
                            value={attackDifficulty}
                            onChange={(val) => setAttackDifficulty(Math.max(1, val))}
                            className="w-10 bg-black/70 border border-white/15 rounded px-1 py-0.5 text-center font-mono text-white"
                          />
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-white/50 uppercase">Cobertura Alvo:</span>
                          <select
                            value={targetCoverage === null ? '' : String(targetCoverage)}
                            onChange={(e) =>
                              setTargetCoverage(e.target.value === '' ? null : Number(e.target.value))
                            }
                            className="bg-black/70 border border-white/15 rounded px-1.5 py-0.5 text-white font-mono cursor-pointer focus:outline-none"
                          >
                            <option value="">Sem alvo</option>
                            <option value="0">0 (Nua)</option>
                            <option value="1">1</option>
                            <option value="2">2 (Acolchoada)</option>
                            <option value="3">3</option>
                            <option value="4">4 (Malha)</option>
                            <option value="5">5 (Placas)</option>
                          </select>
                        </div>
                      </div>

                      {equippedWeapons.length > 0 ? (
                        <div className="flex flex-col gap-2">
                          {equippedWeapons.map((weapon) => (
                            <div
                              key={weapon.id}
                              className="p-2.5 rounded-xl bg-black/45 border border-amber-500/20 flex flex-col gap-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-amber-200 text-[11px] truncate">
                                  {weapon.name}
                                </span>
                                <span className="text-[9px] font-mono text-white/45 shrink-0">
                                  Alcance {weapon.reach || '—'}
                                </span>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                {/* Estocada */}
                                <div className="bg-white/[0.03] border border-white/10 rounded-lg p-2 flex flex-col gap-1.5">
                                  <div className="flex items-center justify-between text-[10px]">
                                    <span className="font-bold text-cyan-300 uppercase">Estocada</span>
                                    <span className="font-mono tabular-nums text-white">
                                      {weapon.thrust.damage} · Prec{' '}
                                      {weapon.thrust.precision >= 0
                                        ? `+${weapon.thrust.precision}`
                                        : weapon.thrust.precision}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        advanceEntityAction(
                                          tacticalControlEntity.id,
                                          Math.max(1, weapon.thrust.ap),
                                          { resetDefenseChain: true }
                                        )
                                      }
                                      className="flex-1 py-1 rounded bg-white/10 hover:bg-white/20 text-white font-mono tabular-nums font-bold text-[10px] cursor-pointer transition-colors whitespace-nowrap"
                                    >
                                      +{weapon.thrust.ap} AP
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleWeaponAttackAndRoll(
                                          tacticalControlEntity,
                                          weapon.name,
                                          'Estocada',
                                          weapon.thrust.ap,
                                          weapon.thrust.damage,
                                          weapon.thrust.precision
                                        )
                                      }
                                      className="flex-1 py-1 rounded bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 font-bold text-[10px] flex items-center justify-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                                    >
                                      <Dices size={11} />
                                      <span>Rolar</span>
                                    </button>
                                  </div>
                                </div>

                                {/* Balanço */}
                                <div className="bg-white/[0.03] border border-white/10 rounded-lg p-2 flex flex-col gap-1.5">
                                  <div className="flex items-center justify-between text-[10px]">
                                    <span className="font-bold text-amber-300 uppercase">Balanço</span>
                                    <span className="font-mono tabular-nums text-white">
                                      {weapon.swing.damage} · Prec{' '}
                                      {weapon.swing.precision >= 0
                                        ? `+${weapon.swing.precision}`
                                        : weapon.swing.precision}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        advanceEntityAction(
                                          tacticalControlEntity.id,
                                          Math.max(1, weapon.swing.ap),
                                          { resetDefenseChain: true }
                                        )
                                      }
                                      className="flex-1 py-1 rounded bg-white/10 hover:bg-white/20 text-white font-mono tabular-nums font-bold text-[10px] cursor-pointer transition-colors whitespace-nowrap"
                                    >
                                      +{weapon.swing.ap} AP
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleWeaponAttackAndRoll(
                                          tacticalControlEntity,
                                          weapon.name,
                                          'Balanço',
                                          weapon.swing.ap,
                                          weapon.swing.damage,
                                          weapon.swing.precision
                                        )
                                      }
                                      className="flex-1 py-1 rounded bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 font-bold text-[10px] flex items-center justify-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                                    >
                                      <Dices size={11} />
                                      <span>Rolar</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-2.5 rounded-xl bg-black/35 border border-white/10 text-[10px] text-white/55">
                          Nenhuma arma equipada nos slots da ficha — use os atalhos de AP ou equipe uma arma no inventário.
                        </div>
                      )}

                      {lastAttackFeedback && (
                        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/35 flex flex-col gap-1 text-[10px]">
                          <div className="flex items-center justify-between gap-2 font-bold text-amber-200">
                            <span>
                              {lastAttackFeedback.weaponName} · {lastAttackFeedback.mode} (+
                              {lastAttackFeedback.apCost} AP)
                            </span>
                            <span className="font-mono tabular-nums">
                              {lastAttackFeedback.check.outcomeLabel}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-white/75 font-mono tabular-nums">
                            <span>
                              {lastAttackFeedback.skillLabel} + {lastAttackFeedback.attributeLabel}
                            </span>
                            <span>· Precisão {lastAttackFeedback.check.totalPrecision}</span>
                            {lastAttackFeedback.check.openedGuard !== null && (
                              <span
                                className={
                                  lastAttackFeedback.check.openedGuard
                                    ? 'text-emerald-300 font-bold'
                                    : 'text-rose-300'
                                }
                              >
                                ·{' '}
                                {lastAttackFeedback.check.openedGuard
                                  ? 'Rompeu Cobertura'
                                  : 'Acertou Armadura'}
                              </span>
                            )}
                            {lastAttackFeedback.damageTotal !== null && (
                              <span className="text-amber-300 font-bold">
                                · Dano {lastAttackFeedback.damageTotal} ({lastAttackFeedback.damageFormula})
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Defense Reactions + Standard AP Buttons */}
                    <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-rose-300/85">
                          Reações Defensivas (+1 AP por defesa seguida)
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            advanceEntityAction(tacticalControlEntity.id, dodgeCostAp, {
                              isDefense: true,
                            })
                          }
                          className="py-1.5 px-2.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-200 font-semibold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                        >
                          <ShieldAlert size={12} />
                          <span>Esquiva +{dodgeCostAp} AP</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            advanceEntityAction(tacticalControlEntity.id, blockCostAp, {
                              isDefense: true,
                            })
                          }
                          className="py-1.5 px-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-200 font-semibold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                        >
                          <Shield size={12} />
                          <span>Bloqueio +{blockCostAp} AP</span>
                        </button>
                      </div>

                      <span className="text-[10px] font-bold uppercase tracking-wider text-white/50 mt-1">
                        Gasto Manual de AP
                      </span>
                      <div className="grid grid-cols-5 gap-1">
                        {[1, 2, 3, 5].map((ap) => (
                          <button
                            key={ap}
                            type="button"
                            onClick={() =>
                              advanceEntityAction(tacticalControlEntity.id, ap, {
                                resetDefenseChain: true,
                              })
                            }
                            className="py-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-white font-mono tabular-nums font-bold text-[11px] cursor-pointer transition-colors"
                          >
                            +{ap}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => setShowCustomDelay((v) => !v)}
                          className="py-1.5 rounded-lg bg-violet-500/15 hover:bg-violet-500/25 border border-violet-400/35 text-violet-200 font-bold text-[11px] cursor-pointer transition-colors"
                        >
                          +X
                        </button>
                      </div>

                      {showCustomDelay && (
                        <div className="p-2 bg-black/60 border border-amber-400/30 rounded-lg flex items-center justify-between gap-2 text-[11px]">
                          <span>Avançar quantos AP?</span>
                          <div className="flex items-center gap-1.5">
                            <NumericInput
                              min={1}
                              max={50}
                              fallbackValue={1}
                              value={customDelay}
                              onChange={(val) => setCustomDelay(Math.max(1, Math.min(50, val)))}
                              className="w-12 px-1.5 py-0.5 bg-white/10 border border-white/20 rounded text-center font-mono font-bold text-white focus:outline-none focus:border-amber-400 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                advanceEntityAction(tacticalControlEntity.id, customDelay, {
                                  resetDefenseChain: true,
                                });
                                setShowCustomDelay(false);
                              }}
                              className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded text-[10px] cursor-pointer"
                            >
                              Aplicar
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Conditions & Short Note */}
                    <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-white/50">
                        Condições & Estado Tático
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {TACTICAL_CONDITION_PRESETS.map((cond) => {
                          const isActive = (tacticalControlEntity.conditions || []).includes(cond.label);
                          return (
                            <button
                              key={cond.id}
                              type="button"
                              onClick={() =>
                                toggleConditionOnEntity(tacticalControlEntity.id, cond.label)
                              }
                              className={`px-2 py-0.5 rounded-lg border text-[10px] font-semibold transition-all cursor-pointer ${
                                isActive
                                  ? cond.tone
                                  : 'bg-white/[0.02] border-white/10 text-white/45 hover:text-white'
                              }`}
                            >
                              {cond.label}
                            </button>
                          );
                        })}
                      </div>
                      <input
                        type="text"
                        value={tacticalControlEntity.notes || ''}
                        onChange={(e) =>
                          updateEntityPatch(tacticalControlEntity.id, { notes: e.target.value })
                        }
                        placeholder="Nota tática curta (ex: concentrando, cobertura parcial...)"
                        className="bg-black/45 border border-white/10 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-200 placeholder:text-white/30 focus:outline-none focus:border-violet-400/50"
                      />
                    </div>
                  </>
                ) : (
                  <p className="text-[11px] text-white/50 italic">
                    Selecione ou entre como combatente para usar os controles táticos.
                  </p>
                )}
              </div>
            </BentoBox>
          </div>

          {/* 4. COMBATENTES (Com resumo de ferimentos e botão HP) */}
          <div id="bt-combatants" className="scroll-mt-32 snap-start">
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
                            setHealthModalEntityId(entity.id);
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
            <div id="bt-gm" className="scroll-mt-32 snap-start">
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
                      className="w-full py-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-white/80 text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors mt-0.5"
                    >
                      <Plus size={12} />
                      <span>Personalizado...</span>
                    </button>
                  </div>
                </div>
              </BentoBox>
            </div>
          )}
        </div>
      </div>

      {/* 6. REFERÊNCIA RÁPIDA DE REGRAS (COLAPSÁVEL) */}
      <div id="bt-rules" className="scroll-mt-32 snap-start">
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

      {/* Modal para exibir a Ficha de HP Corporal do Combatente */}
      {healthModalEntity && (() => {
        const canEditHealth = isEntityOwnedByLoggedUser(healthModalEntity);

        return (
          <div
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
            onClick={() => setHealthModalEntityId(null)}
          >
            <div
              className="bg-[#050508] border border-white/15 rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-[0_25px_60px_rgba(0,0,0,0.9)] flex flex-col gap-4 animate-in zoom-in-95 duration-200 relative max-h-[90vh] overflow-y-auto custom-scrollbar"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 rounded-full border border-white/30 flex items-center justify-center text-white text-xs font-bold shadow-md"
                    style={{ backgroundColor: healthModalEntity.color }}
                  >
                    {healthModalEntity.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
                      <span>{healthModalEntity.name}</span>
                      {isGmView ? (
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
                      )}
                    </h3>
                    <span className="text-[10px] text-white/50 uppercase tracking-widest">
                      Painel de Pontos de Vida (HP Corporal)
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setHealthModalEntityId(null)}
                  className="w-7 h-7 rounded-full bg-white/5 hover:bg-white/15 text-white/60 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              {!canEditHealth && (
                <div className="bg-amber-500/10 border border-amber-400/30 rounded-xl px-3.5 py-2.5 text-[11px] text-amber-200 flex items-center gap-2.5">
                  <Lock size={15} className="text-amber-400 shrink-0" />
                  <span>
                    <strong>Proteção de Permissão:</strong> Apenas o Game Master ou o próprio jogador podem alterar o HP de <em>{healthModalEntity.name}</em>.
                  </span>
                </div>
              )}

              <div className="py-2">
                <HealthTracker
                  data={healthModalEntity.health || DEFAULT_BODY_HEALTH}
                  update={(part, index, value) =>
                    updateCombatantHealth(healthModalEntity.id, part, index, value)
                  }
                  readonly={!canEditHealth}
                  isGmView={isGmView}
                  isEditing={canEditHealth}
                />
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setHealthModalEntityId(null)}
                  className="px-4 py-2 rounded-xl bg-violet-500 hover:bg-violet-400 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Modal for adding custom entity */}
      {isAddingEntity && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#080514] border border-amber-400/40 rounded-2xl max-w-sm w-full p-4 shadow-2xl flex flex-col gap-3 animate-in zoom-in-95 duration-150 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <span className="font-bold text-white flex items-center gap-1.5 text-xs">
                <Plus size={14} className="text-amber-400" />
                Novo Combatente
              </span>
              <button
                type="button"
                onClick={() => setIsAddingEntity(false)}
                className="text-white/40 hover:text-white transition-colors cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSaveEntity} className="flex flex-col gap-2.5">
              <div>
                <label className="text-white/70 block mb-1 font-semibold text-[11px]">Nome</label>
                <input
                  type="text"
                  required
                  placeholder="Nome do personagem ou criatura"
                  value={newEntityName}
                  onChange={(e) => setNewEntityName(e.target.value)}
                  className="w-full px-2.5 py-1 bg-white/5 border border-white/15 rounded-lg text-white focus:outline-none focus:border-amber-400 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-white/70 block mb-1 font-semibold text-[11px]">Tipo</label>
                  <select
                    value={newEntityType}
                    onChange={(e) => setNewEntityType(e.target.value as CombatEntityType)}
                    className="w-full px-2 py-1 bg-[#120e24] border border-white/15 rounded-lg text-white focus:outline-none focus:border-amber-400 cursor-pointer text-xs"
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
                    className="w-full px-2.5 py-1 bg-white/5 border border-white/15 rounded-lg text-white font-mono focus:outline-none focus:border-amber-400 text-xs"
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
                  className="w-full px-2.5 py-1 bg-white/5 border border-white/15 rounded-lg text-white font-mono focus:outline-none focus:border-amber-400 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10 mt-1">
                <button
                  type="button"
                  onClick={() => setIsAddingEntity(false)}
                  className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 text-[11px] transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-[11px] shadow-md transition-colors cursor-pointer"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
    </main>
  );
};
