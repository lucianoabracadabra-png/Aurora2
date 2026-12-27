import {WorkspaceSkeleton} from './ui/LoadingSkeletons';
import {timelineWindow} from '../utils/timelineWindow';
import {BattleTimeline} from './battle/BattleTimeline';
import {BattleTurnQueue} from './battle/BattleTurnQueue';
import {BattleGmControls} from './battle/BattleGmControls';
import {advanceBattleTick,nextBattleEntity,advanceCombatAction,undoCombatAction,patchCombatEntity,toggleCombatCondition,resetBattleTimeline,patchHealthTrack,ownsCombatEntity,type LocalBattleState} from '../utils/battleOperations';
import {SyncDraftBanner} from './ui/SyncDraftBanner';
import {FeedbackState} from './ui/FeedbackState';
import {useBattleSync} from '../hooks/useBattleSync';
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
import { BodyHealthModal } from './BodyHealthModal';
import { StorageApi } from '../services/storageApi';

import { ConfirmModal } from './ui/ConfirmModal';
import { Modal } from './ui/Modal';
import { NumericInput } from './ui/NumericInput';
import { InitiativePromptModal } from './InitiativePromptModal';
import { DamageManaGrowthPanel } from './dice/DamageManaGrowthPanel';
import { computeDamageManaGrowthPreview, validateDamageGrowthCharge } from '../utils/damageManaGrowth';
import { getPoolSnapshot, type ManaPoolKey } from '../utils/manaPools';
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
  onUpdateSkillKit?: (keys:string[])=>void;
  characterHandle?:string;
  onUpdateCharacterHealth?: (health: BodyHealth) => void;
  canEditCharacter?: boolean;
  onSpendCharacterMana?: (poolKey: ManaPoolKey, amount: number) => { ok: boolean; error?: string };
  loggedUsername?: string;
  currentRole?: 'gamemaster' | 'player' | 'guest';
  onOpenRollBucket?: () => void;
  rollsCount?: number;
  quickPanel?: 'sheet'|'equipment'|'allies'|null;
  onCloseQuickPanel?: () => void;
}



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



export const BattleTrackerEnvironment: React.FC<BattleTrackerEnvironmentProps> = ({
  characterName = 'Personagem',
  characterAvatar,
  isGmView:requestedGmView = false,
  currentRole,
  activeCharacterData,
  onUpdateSkillKit,characterHandle,
  onUpdateCharacterHealth,
  canEditCharacter = true,
  onSpendCharacterMana,
  loggedUsername,
  onOpenRollBucket,
  rollsCount = 0, quickPanel, onCloseQuickPanel,
}) => {
  const isGmView=requestedGmView&&currentRole==='gamemaster';
  const {state,setState,peersCount,battleActor,readError,refreshBattle,battleSaveError,reportBattleError,battleNotice,ready,battleDraft,battleDrafts,battleDraftActive,retryBattle,discardBattle}=useBattleSync(characterName,loggedUsername,isGmView);

  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(() => {
    return state.entities[0]?.id || null;
  });

  const [isAddingEntity, setIsAddingEntity] = useState(false);
  const [newEntityName, setNewEntityName] = useState('');
  const [newEntityType, setNewEntityType] = useState<CombatEntityType>('inimigo');
  const [newEntityTick, setNewEntityTick] = useState(0);
  const [newEntityHp, setNewEntityHp] = useState<number | undefined>(15);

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
  const [pendingAttack, setPendingAttack] = useState<{
    targetEntity: CombatEntity;
    weaponName: string;
    mode: 'Estocada' | 'Balanço';
    apCost: number;
    damageFormula: string;
    basePrecision: number;
    skillOverride?: AttackSkillKey;
    extraMana: number;
    poolKey: ManaPoolKey;
    otherAdjustments: number;
    selectedOptionDice: string;
    confirmedBaseStage: number | null;
    error: string;
  } | null>(null);
  const confirmingAttackRef = useRef(false);

  const chartScrollContainerRef = useRef<HTMLDivElement>(null);
  const currentTickLineRef = useRef<HTMLDivElement>(null);

  const lastModifiedLocalTimeRef = useRef<number>(0);

  const skillKitKeys=useMemo(()=>{
    const saved=activeCharacterData?.combatSkillKit;
    if(Array.isArray(saved)&&saved.length&&saved.every(k=>typeof k==='string'))return saved;
    // Old keys belonged to the login, so do not import another character's configuration.
    if(characterHandle&&normalizeEntityHandle(characterHandle)===normalizeEntityHandle(loggedUsername||'')){
      try{const local=JSON.parse(localStorage.getItem('arcana_bt_skill_kit_'+normalizeEntityHandle(characterHandle))||'null');if(Array.isArray(local)&&local.length&&local.every(k=>typeof k==='string'))return local as string[]}catch{}
    }
    return [...DEFAULT_ATTACK_SKILL_KIT];
  },[activeCharacterData?.combatSkillKit,characterHandle,loggedUsername]);
  const handleUpdateSkillKit=(nextKeys:string[])=>{
    onUpdateSkillKit?.(nextKeys.length?Array.from(new Set(nextKeys)):[...DEFAULT_ATTACK_SKILL_KIT]);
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

  const isEntityOwnedByLoggedUser=(entity:CombatEntity|null)=>ownsCombatEntity(entity,loggedUsername,isGmView);
  // Names are not identity. Ambiguous legacy combatants require explicit GM mapping.
  const playerEntity=useMemo(()=>state.entities.find(e=>ownsCombatEntity(e,loggedUsername,false))??null,[state.entities,loggedUsername]);
  // Do not promote cached sheet HP into a server snapshot when the view opens.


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

  const [timelineFocus,setTimelineFocus]=useState<number|null>(null);
  useEffect(()=>setTimelineFocus(null),[state.currentTick]);
  const tickWindow=useMemo(()=>timelineWindow(totalTimespanLength,timelineFocus??state.currentTick),[totalTimespanLength,timelineFocus,state.currentTick]);
  const ticksDescending=tickWindow.ticks;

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

  const canActOn=(entityId:string)=>Boolean(battleActor&&isEntityOwnedByLoggedUser(state.entities.find(e=>e.id===entityId)??null));
  const advanceCurrentTick=(amount=1)=>{if(isGmView)setState(prev=>advanceBattleTick(prev,amount))};
  const jumpToNextAction=()=>{
    if(!isGmView)return;
    const next=nextBattleEntity(state);
    if(next)setSelectedEntityId(next.id);
    setState(prev=>{const entity=nextBattleEntity(prev);return advanceBattleTick(prev,entity?entity.currentTick-prev.currentTick:1)});
  };
  const advanceEntityAction=(entityId:string,delay:number,options?:{isDefense?:boolean;resetDefenseChain?:boolean})=>{
    if(canActOn(entityId))setState(prev=>advanceCombatAction(prev,entityId,delay,options));
  };
  const undoEntityStep=(entityId:string)=>{if(canActOn(entityId))setState(prev=>undoCombatAction(prev,entityId))};
  const updateEntityPatch=(entityId:string,patch:Partial<CombatEntity>)=>{if(canActOn(entityId))setState(prev=>patchCombatEntity(prev,entityId,patch))};
  const toggleConditionOnEntity=(entityId:string,label:string)=>{if(canActOn(entityId))setState(prev=>toggleCombatCondition(prev,entityId,label))};

  const joinBattleAsPlayer = () => {
    if(!battleActor||currentRole!=='player')return;
    if (playerEntity) {
      setSelectedEntityId(playerEntity.id);
      return;
    }
    const handle = normalizeEntityHandle(loggedUsername);
    if(!handle)return;
    const newId = `player-${handle}`;
    if(state.entities.some(e=>e.id===newId)){reportBattleError();return}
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
    if(!isGmView)return;
    const prompt = createInitiativePrompt(loggedUsername || 'Mestre', initPromptNote);
    setState((prev) => ({
      ...prev,
      initiativePrompt: prompt,
    }));
    setInitPromptNote('');
  };

  const handleGmRollNpcInitiatives = () => {
    if(!isGmView)return;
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
    if(!isGmView)return;
    setState((prev) => ({
      ...prev,
      initiativePrompt: null,
    }));
  };

  const handleSubmitPlayerInitiative = (result: InitiativeRollResult) => {
    if(!battleActor||currentRole!=='player'||!state.initiativePrompt)return;
    const handle = normalizeEntityHandle(loggedUsername);if(!handle)return;
    const targetId = playerEntity?.id || `player-${handle}`;
    if(state.initiativePrompt.completedEntityIds?.includes(targetId))return;
    if(state.entities.some(e=>e.id===targetId&&!ownsCombatEntity(e,loggedUsername)))return;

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

  const executeResolvedWeaponAttack = (
    params: {
      targetEntity: CombatEntity;
      weaponName: string;
      mode: 'Estocada' | 'Balanço';
      apCost: number;
      damageFormula: string;
      basePrecision: number;
      skillOverride?: AttackSkillKey;
    },
    growthMeta?: {
      empoweredFormula: string;
      extraMana: number;
      poolLabel: string;
      baseFormula: string;
      baseStage: number;
      finalStage: number;
    }
  ) => {
    const { targetEntity, weaponName, mode, apCost, damageFormula, basePrecision, skillOverride } = params;
    if (!canActOn(targetEntity.id)) return;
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
    const finalDamageFormula = growthMeta ? growthMeta.empoweredFormula : damageFormula;

    const check = rollUniversalSkillCheck({
      skillValue: chosenSkill.value,
      attributeValue: chosenAttr.value,
      difficulty: attackDifficulty,
      basePrecision,
      targetCoverage,
    });

    const dmgRoll = finalDamageFormula ? rollDiceFormula(finalDamageFormula) : null;
    setLastAttackFeedback({
      weaponName,
      mode,
      apCost,
      skillLabel: chosenSkill.label,
      attributeLabel: chosenAttr.label,
      check,
      damageFormula: finalDamageFormula || '—',
      damageTotal: dmgRoll && dmgRoll.ok ? dmgRoll.total : null,
      damageRolls: dmgRoll && dmgRoll.ok ? dmgRoll.rolls : [],
    });

    advanceEntityAction(targetEntity.id, Math.max(1, apCost), { resetDefenseChain: true });

    const hasManaGrowth = Boolean(growthMeta && growthMeta.extraMana > 0);
    const manaSuffix = hasManaGrowth && growthMeta
      ? ` · +${growthMeta.extraMana} Mana (${growthMeta.poolLabel}: ${growthMeta.baseFormula} → ${growthMeta.empoweredFormula})`
      : '';

    void StorageApi.addRollToBucket({
      rollerName: targetEntity.name,
      rollerUsername: loggedUsername,
      rollerColor: targetEntity.color || '#a855f7',
      isGm: targetEntity.type !== 'player' || isGmView,
      rollKind: 'attack',
      testTitle: `${weaponName} (${mode})`,
      formula: `${chosenSkill.label} + ${chosenAttr.label}${finalDamageFormula ? ` · ${finalDamageFormula}` : ''}`,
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
      manaDamageGrowthSpent: hasManaGrowth && growthMeta ? {
        pool: growthMeta.poolLabel,
        amount: growthMeta.extraMana,
        baseFormula: growthMeta.baseFormula,
        finalFormula: growthMeta.empoweredFormula,
        baseStage: growthMeta.baseStage,
        finalStage: growthMeta.finalStage,
      } : undefined,
      outcomeLabel:
        dmgRoll && dmgRoll.ok
          ? `${check.outcomeLabel} · Dano ${dmgRoll.total}`
          : check.outcomeLabel,
      outcomeTone: check.netSuccesses > 0 ? 'emerald' : check.netSuccesses < 0 ? 'rose' : 'slate',
      details:
        dmgRoll && dmgRoll.ok
          ? `Dano [${dmgRoll.rolls.join(', ')}]${dmgRoll.spacedModifierStr} · Prec ${check.totalPrecision} · ${apCost} AP${manaSuffix}`
          : `Prec ${check.totalPrecision} · ${apCost} AP${manaSuffix}`,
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
    if(!canActOn(targetEntity.id))return;
    if (!damageFormula || !damageFormula.trim()) {
      executeResolvedWeaponAttack({
        targetEntity,
        weaponName,
        mode,
        apCost,
        damageFormula,
        basePrecision,
        skillOverride,
      });
      return;
    }
    setPendingAttack({
      targetEntity,
      weaponName,
      mode,
      apCost,
      damageFormula: damageFormula.trim(),
      basePrecision,
      skillOverride,
      extraMana: 0,
      poolKey: 'vigor',
      otherAdjustments: 0,
      selectedOptionDice: '',
      confirmedBaseStage: null,
      error: '',
    });
  };

  const handleConfirmPendingAttack = () => {
    if (!pendingAttack || confirmingAttackRef.current) return;
    const preview = computeDamageManaGrowthPreview({
      baseFormula: pendingAttack.damageFormula,
      extraMana: pendingAttack.extraMana,
      otherStageAdjustments: pendingAttack.otherAdjustments,
      selectedOptionDice: pendingAttack.selectedOptionDice,
      confirmedBaseStage: pendingAttack.confirmedBaseStage,
    });
    if (!preview.ok) {
      setPendingAttack((prev) =>
        prev ? { ...prev, error: (preview as { error?: string }).error || 'Fórmula inválida.' } : null
      );
      return;
    }

    const poolSnap = activeCharacterData
      ? getPoolSnapshot(activeCharacterData, pendingAttack.poolKey)
      : null;

    const validation = validateDamageGrowthCharge({
      preview,
      poolBalance: poolSnap?.current ?? 0,
      canEditCharacter,
    });

    if (!validation.ok) {
      setPendingAttack((prev) =>
        prev
          ? { ...prev, error: (validation as { error?: string }).error || 'Falha na validação.' }
          : null
      );
      return;
    }

    confirmingAttackRef.current = true;
    try {
      if (pendingAttack.extraMana > 0) {
        if (!onSpendCharacterMana) {
          setPendingAttack((prev) =>
            prev
              ? { ...prev, error: 'Integração de reserva da ficha indisponível neste combate.' }
              : null
          );
          confirmingAttackRef.current = false;
          return;
        }
        const spendRes = onSpendCharacterMana(pendingAttack.poolKey, pendingAttack.extraMana);
        if (!spendRes.ok) {
          setPendingAttack((prev) =>
            prev ? { ...prev, error: spendRes.error || 'Falha ao descontar Mana da ficha.' } : null
          );
          confirmingAttackRef.current = false;
          return;
        }
      }

      const snapshot = pendingAttack;
      setPendingAttack(null);
      executeResolvedWeaponAttack(snapshot, {
        empoweredFormula: preview.empoweredStats.formula,
        extraMana: snapshot.extraMana,
        poolLabel: poolSnap?.shortLabel || snapshot.poolKey,
        baseFormula: snapshot.damageFormula,
        baseStage: preview.baseStage,
        finalStage: preview.finalStage,
      });
    } finally {
      setTimeout(() => {
        confirmingAttackRef.current = false;
      }, 250);
    }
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
      const nextHealth=patchHealthTrack(baseHealth,part,index,value);
      if(nextHealth===baseHealth)return;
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
    const updatedTargetHealth=patchHealthTrack(baseTargetHealth,part,index,value);
    if(updatedTargetHealth===baseTargetHealth)return;

    setState((prev) => ({
      ...prev,
      entities: prev.entities.map((e) =>
        e.id === targetId ? { ...e, health: updatedTargetHealth } : e
      ),
    }));

    if (playerEntity?.id === targetId) {
      onUpdateCharacterHealth?.(updatedTargetHealth);
    }

    // Health broadcasts are emitted by the persistence service after confirmed CAS.
  };

  const stretchTimespan = (amount: number = 5) => {
    if(!isGmView||!Number.isFinite(amount)||amount<=0)return;
    setState((prev) => ({
      ...prev,
      minTimespan: prev.minTimespan + amount,
    }));
  };

  const performResetBattle=()=>{if(isGmView)setState(resetBattleTimeline)};

  const resetBattle = () => {
    if(!isGmView)return;
    setConfirmDialog({ type: 'reset' });
  };

  const handleSaveEntity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isGmView||!newEntityName.trim()) return;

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
    if(!isGmView)return;
    setState((prev) => ({
      ...prev,
      entities: prev.entities.filter((e) => e.id !== entityId),
    }));
    if (selectedEntityId === entityId) {
      setSelectedEntityId(null);
    }
  };

  const addQuickPreset = (type: CombatEntityType, name: string, hp: number) => {
    if(!isGmView)return;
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
    setTimelineFocus(null);
    requestAnimationFrame(()=>scrollInternalTimelineToTick('smooth'));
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

  if(!ready)return <div className="max-w-lg mx-auto">{readError?<FeedbackState kind="error" title="Combate não carregado" detail="O servidor não confirmou a revisão. Nenhum combatente fictício será exibido." onRetry={()=>void refreshBattle()}/>:<WorkspaceSkeleton variant="battle" title="Verificando revisão do combate"/>}{battleDraft&&<SyncDraftBanner message="Rascunho local preservado. Exporte ou tente recuperar a conexão antes de editar." payload={battleDraft.payload} draftCount={battleDrafts.length} filename="aurora-combate-rascunho.json" blocked onRestore={retryBattle} onDiscard={discardBattle}/>}</div>;
  if(battleDraft&&battleActor&&!battleDraftActive)return <main className="max-w-lg mx-auto p-4"><SyncDraftBanner message="Rascunho recuperável encontrado. Restaure ou exporte antes de editar." payload={battleDraft.payload} draftCount={battleDrafts.length} filename="aurora-combate-rascunho.json" onRestore={retryBattle} onDiscard={discardBattle}/></main>;
  return (
    <main className="aurora-battle p-3 sm:p-5 flex flex-col gap-3 max-w-6xl mx-auto relative z-0 text-xs pb-28">
      {(battleSaveError||battleDraft)&&<SyncDraftBanner message={battleNotice==='conflict'?'Conflito de revisão: alterações locais protegidas.':'Sincronização do combate não confirmada.'} payload={battleDraft?.payload} draftCount={battleDrafts.length} filename="aurora-combate-rascunho.json" onRestore={retryBattle} onDiscard={battleDraft?discardBattle:undefined}/>} 
      <div className="flex items-center gap-2 text-sm px-1">
        <Swords size={18} className="text-amber-300"/><h1 className="font-semibold">Combate</h1>
        <span className="text-white/55 text-xs">{state.entities.length} em cena{peersCount > 0 ? ` · ${peersCount} online` : ''}</span>
        <span className="ml-auto font-mono text-amber-300">AP #{state.currentTick}</span>
      </div>
      {/* Main 2-Column Tactical Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (Timeline + Turn Queue) */}
        <div className="lg:col-span-7 flex flex-col gap-5 min-w-0">
          {/* 1. TIMELINE */}
          <BattleTimeline state={state} selectedEntity={selectedEntity} setSelectedEntityId={setSelectedEntityId} scrollToCurrentTick={scrollToCurrentTick} chartScrollContainerRef={chartScrollContainerRef} currentTickLineRef={currentTickLineRef} ticksDescending={ticksDescending} tickWindow={tickWindow} onShiftWindow={direction=>setTimelineFocus(Math.max(0,Math.min(tickWindow.total-1,(timelineFocus??state.currentTick)+direction*120)))} getStepForTick={getStepForTick}/>
          {/* 2. FILA NA LINHA DO TEMPO (Ordem Imediata de Ação) */}
          <BattleTurnQueue sortedTurnQueue={sortedTurnQueue} currentTick={state.currentTick} selectedEntity={selectedEntity} setSelectedEntityId={setSelectedEntityId} isEntityOwnedByLoggedUser={isEntityOwnedByLoggedUser} isGmView={isGmView}/>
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
            <BattleGmControls advanceCurrentTick={advanceCurrentTick} jumpToNextAction={jumpToNextAction} stretchTimespan={stretchTimespan} resetBattle={resetBattle} addQuickPreset={addQuickPreset} setIsAddingEntity={setIsAddingEntity} initiativePrompt={state.initiativePrompt} completedPlayersCount={completedPlayersCount} playerEntitiesTotal={playerEntitiesTotal} initPromptNote={initPromptNote} setInitPromptNote={setInitPromptNote} handleGmRequestInitiative={handleGmRequestInitiative} handleGmRollNpcInitiatives={handleGmRollNpcInitiatives} handleGmCloseInitiativePrompt={handleGmCloseInitiativePrompt}/>
          )}
        </div>
      </div>

      {/* 6. REFERÊNCIA RÁPIDA DE REGRAS (COLAPSÁVEL) */}
      <div id="bt-rules" className="scroll-mt-20 snap-start">
        <BentoBox
          title="Regras de combate"
          titleClassName="text-cyan-300"
          icon={<BookOpen size={13} className="text-cyan-400" />}
          rightContent={
            <button
              type="button"
              onClick={() => setIsRulesOpen((v) => !v)}
              className="text-[10px] font-semibold text-cyan-300 hover:text-cyan-200 flex items-center gap-1 cursor-pointer"
            >
              <span>{isRulesOpen ? 'Ocultar' : 'Abrir'}</span>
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
          ) : null}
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

        return (
          <BodyHealthModal isOpen={isOpenHealthModal} onClose={() => setHealthModalTarget(null)}
            targetName={targetName} targetColor={targetColor} targetHealth={targetHealth}
            canEditHealth={canEditHealth} isGmView={isGmView}
            onUpdate={(part,index,value)=>updateCombatantHealth(targetId,part,index,value)}/>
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
      <Modal isOpen={quickPanel === 'equipment'} onClose={() => onCloseQuickPanel?.()} title="Equipamento em uso" icon={<Shield size={18}/>} theme="cyan">
        {quickPanel === 'equipment' && <>
          {equippedWeapons.length > 0 && <div className="mb-3 flex flex-wrap gap-2">
            {equippedWeapons.map(weapon => <span key={weapon.id} className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm break-words">
              {weapon.name}
            </span>)}
          </div>}
          <PlayerEquipmentBox characterData={activeCharacterData} compact/>
        </>}
      </Modal>
      <Modal isOpen={quickPanel === 'allies'} onClose={() => onCloseQuickPanel?.()} title="Saúde do grupo" theme="rose">
        <div className="flex flex-col gap-2">
          {state.entities.filter(e => ['player','ally','aliado'].includes(e.type)).map(entity => {
            const w = summarizeBodyHealth(entity.health);
            return <button key={entity.id} type="button" className="text-left flex items-center gap-3 rounded-xl p-3 border border-white/10 bg-white/5 cursor-pointer"
              onClick={() => {onCloseQuickPanel?.();setHealthModalTarget(entity.id)}}>
              <span className="size-2 shrink-0 rounded-full" style={{backgroundColor:entity.color}}/>
              <span className="flex-1 min-w-0 break-words font-semibold text-sm">{entity.name}</span>
              <span className="flex flex-col text-right text-xs text-rose-300">
                {!entity.health ? <span className="text-white/60">Sem registro</span> : w.totalDamage ? <>
                  {w.simple > 0 && <span>{w.simple} simples</span>}
                  {w.lethal > 0 && <span>{w.lethal} {w.lethal === 1 ? 'letal' : 'letais'}</span>}
                  {w.aggravated > 0 && <span>{w.aggravated} {w.aggravated === 1 ? 'agravado' : 'agravados'}</span>}
                </> : <span className="text-emerald-300">Ileso</span>}
              </span>
            </button>;
          })}
          {!state.entities.some(e => ['player','ally','aliado'].includes(e.type)) && <p className="text-white/60 text-sm">Nenhum aliado em combate.</p>}
        </div>
      </Modal>
      <MiniCharacterSheetModal
        isOpen={isMiniSheetOpen || quickPanel === 'sheet'}
        onClose={() => {setIsMiniSheetOpen(false);onCloseQuickPanel?.()}}
        onOpenHealthModal={() => {
          setIsMiniSheetOpen(false);onCloseQuickPanel?.();
          setHealthModalTarget(playerEntity ? playerEntity.id : 'sheet');
        }}
        characterData={activeCharacterData}
        characterName={characterName}
        characterAvatar={characterAvatar}
        combatProfile={combatProfile}
        playerEntity={playerEntity}
      />

      {/* Pré-rolagem de ataque com opção rápida ou investimento de Mana Extra (Dice Growth) */}
      <Modal
        isOpen={Boolean(pendingAttack)}
        onClose={() => setPendingAttack(null)}
        theme="amber"
        maxWidth="lg"
        placement="center"
        title={pendingAttack ? `${pendingAttack.weaponName} · ${pendingAttack.mode}` : 'Ataque'}
        subtitle={pendingAttack ? `Base ${pendingAttack.damageFormula} · ${pendingAttack.apCost} AP · Dif ${attackDifficulty}` : undefined}
        icon={<Swords size={18} className="text-amber-300" />}
      >
        {pendingAttack && (
          <div className="flex flex-col gap-3 text-xs">
            <button
              type="button"
              onClick={() => {
                const snap = pendingAttack;
                setPendingAttack(null);
                executeResolvedWeaponAttack(snap);
              }}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-amber-400/50 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
            >
              <Dices size={15} />
              <span>Rolagem rápida (sem Mana · {pendingAttack.damageFormula})</span>
            </button>

            <DamageManaGrowthPanel
              baseFormula={pendingAttack.damageFormula}
              characterData={activeCharacterData}
              canEditCharacter={canEditCharacter}
              extraMana={pendingAttack.extraMana}
              onChangeExtraMana={(next) =>
                setPendingAttack((prev) => (prev ? { ...prev, extraMana: next, error: '' } : null))
              }
              poolKey={pendingAttack.poolKey}
              onChangePoolKey={(next) =>
                setPendingAttack((prev) => (prev ? { ...prev, poolKey: next, error: '' } : null))
              }
              otherAdjustments={pendingAttack.otherAdjustments}
              onChangeOtherAdjustments={(next) =>
                setPendingAttack((prev) =>
                  prev ? { ...prev, otherAdjustments: next, error: '' } : null
                )
              }
              selectedOptionDice={pendingAttack.selectedOptionDice}
              onChangeSelectedOptionDice={(next) =>
                setPendingAttack((prev) => (prev ? { ...prev, selectedOptionDice: next } : null))
              }
              confirmedBaseStage={pendingAttack.confirmedBaseStage}
              onChangeConfirmedBaseStage={(next) =>
                setPendingAttack((prev) =>
                  prev ? { ...prev, confirmedBaseStage: next, error: '' } : null
                )
              }
            />

            {pendingAttack.error && (
              <p role="alert" className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
                {pendingAttack.error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setPendingAttack(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/75 text-xs font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmPendingAttack}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wider cursor-pointer"
              >
                {pendingAttack.extraMana > 0
                  ? `Confirmar Gasto (-${pendingAttack.extraMana} Mana) & Atacar`
                  : 'Confirmar & Atacar'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </main>
  );
};
