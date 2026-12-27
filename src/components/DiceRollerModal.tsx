import {DockBackButton} from './ui/DockReturn';
import {Button} from './ui/Button';
import {AttributeRollConfig} from './dice/AttributeRollConfig';
import {SkillRollConfig} from './dice/SkillRollConfig';
import {AttributeRollResults} from './dice/AttributeRollResults';
import {SkillRollResults} from './dice/SkillRollResults';
import {DamageRollPanel, type DamageRollConfirmPayload} from './dice/DamageRollPanel';
import {GenericRollPanel} from './dice/GenericRollPanel';
import {useRollAnimation} from '../hooks/useRollAnimation';
import {rollAttributeDice,rollSkillDice,countSkillSuccesses,dieFace,type AttributeDieRoll,type SkillDieRoll} from '../utils/diceRollOperations';
import {parseDiceFormula,rollDiceFormula} from '../utils/diceEngine';
import {useDialogFocus} from '../utils/useDialogFocus';
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { List, X, Dices, RotateCcw, CheckCircle2, XCircle, Zap, Plus, Calculator, Shield, Brain, Crown, SlidersHorizontal, ChevronRight, Sparkles } from 'lucide-react';
import { Attributes, SpiritusData, FocusConfig, ModifierCondition, GmModifier, CharacterData } from '../types';
import type { ManaPoolKey } from '../utils/manaPools';
import { StorageApi } from '../services/storageApi';
import { useModalLayer } from '../utils/modalStack';

import type {DiceRollRequest,RollModifier} from '../utils/diceRollRequest';
import type {HQSkill} from '../utils/headquarters';
import {headquartersSupportBonus} from '../utils/headquartersRoll';
export type {DiceRollRequest,RollModifier} from '../utils/diceRollRequest';

export type ExtraManaPool = 'Vigor' | 'Foco' | 'Graça' | 'Alma';
export type ExtraManaAdvantage = {
  pool: ExtraManaPool;
  category: string;
  theme: 'rose' | 'cyan' | 'emerald' | 'amber';
};

export type DiceRollerIdentity = { name: string; username?: string; color?: string; isGm?: boolean };
type Props = {
  request: DiceRollRequest | null;
  onClose: () => void;
  attributes?: Attributes;
  spiritus?: SpiritusData;
  focusConfig?: FocusConfig;
  gmModifiers?: Record<string, GmModifier>;
  characterData?: CharacterData;
  canEditCharacter?: boolean;
  onSpendCharacterMana?: (poolKey: ManaPoolKey, amount: number) => { ok: boolean; error?: string };
  rollerIdentity?: DiceRollerIdentity;
  onPrepareHQSupport?:(facilityId:string,assignmentId:string,skill:HQSkill)=>Promise<void>;
  freeRoll?: { onChangeKind: (kind: 'skill' | 'attribute' | 'generic') => void; history: React.ReactNode };
};

type DieType = 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20';

const DIE_SIDES: Record<DieType, number> = {
  d4: 4,
  d6: 6,
  d8: 8,
  d10: 10,
  d12: 12,
  d20: 20
};



export const DiceRollerModal: React.FC<Props> = ({ request, onClose, attributes, spiritus, focusConfig, gmModifiers, characterData, canEditCharacter = true, onSpendCharacterMana, rollerIdentity, freeRoll,onPrepareHQSupport }) => {
  const hq=request?.headquarters;
  const [hqMode,setHqMode]=useState<'institution'|'support'>('institution');
  const [hqSpecial,setHqSpecial]=useState('');
  const [hqSourceId,setHqSourceId]=useState('');
  const [hqAssignmentId,setHqAssignmentId]=useState('');
  const supportBusy=useRef(false);
  const [usedSupport,setUsedSupport]=useState<string[]>([]);
  const hqSource=hq?.sources?.find(s=>s.id===hqSourceId)??hq?.sources?.find(s=>s.id===hq?.sourceId);
  const hqSpecs=hqSource?.specializations??hq?.specializations??[];
  const hqAssignments=(hqSource?.assignments??[]).filter(a=>!usedSupport.includes(a.id));
  const hqAssignment=hqAssignments.find(a=>a.id===hqAssignmentId)??hqAssignments[0];
  const [selectedDie, setSelectedDie] = useState<DieType>('d8');
  const [rollModifier, setRollModifier] = useState<RollModifier>('normal');
  const [numericModifier, setNumericModifier] = useState<number>(0);
  const [difficultyTarget, setDifficultyTarget] = useState<number>(10);
  const [isRolling, setIsRolling] = useState(false);
  const [rollError,setRollError]=useState('');
  const [damageModifier,setDamageModifier]=useState(0);
  const animation=useRollAnimation(request,rollerIdentity?.username);
  const mainDialogRef=useRef<HTMLDivElement>(null),pickerDialogRef=useRef<HTMLDivElement>(null);
  const [landedAnimationKey, setLandedAnimationKey] = useState<number>(0);
  const [bucketTab, setBucketTab] = useState<'roll' | 'history'>('roll');
  const [freeTarget, setFreeTarget] = useState<number | null>(null);
  useEffect(() => { if (!request) setBucketTab('roll'); }, [request]);
  const [rollStage, setRollStage] = useState<'config' | 'roll'>('config');
  
  // Attribute Roll State
  const [attributeResult, setAttributeResult] = useState<number | null>(null);
  const [attributeRolls, setAttributeRolls] = useState<AttributeDieRoll[]>([]);

  // Skill Roll State
  const [skillResults, setSkillResults] = useState<SkillDieRoll[]>([]);
  const [skillDiceCount, setSkillDiceCount] = useState<number>(1);

  // Damage Roll State
  type DamageDieResult = {
    dieIndex: number;
    sides: number;
    val: number;
  };
  const [damageResults, setDamageResults] = useState<DamageDieResult[]>([]);

  // Attribute summing state
  type SelectedAttrInfo = {
    code: string;
    name: string;
    value: number;
    category: string;
    theme: 'rose' | 'cyan' | 'emerald' | 'violet' | 'amber' | 'blue' | 'orange';
  };
  const [selectedAttribute, setSelectedAttribute] = useState<SelectedAttrInfo | null>(null);
  const [manaAdvantage, setManaAdvantage] = useState<ExtraManaAdvantage | null>(null);
  const [showAttributePicker, setShowAttributePicker] = useState(false);

  const mainLayer = useModalLayer(Boolean(request), 65);
  const attrPickerLayer = useModalLayer(Boolean(request) && showAttributePicker, 75);
  useDialogFocus(Boolean(request),mainDialogRef,mainLayer.isTopLayer);
  useDialogFocus(Boolean(request)&&showAttributePicker,pickerDialogRef,attrPickerLayer.isTopLayer);

  useEffect(() => {
    if (!request) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (showAttributePicker && attrPickerLayer.isTopLayer()) {
        e.stopPropagation();
        setShowAttributePicker(false);
      } else if (mainLayer.isTopLayer()) {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [request, showAttributePicker, attrPickerLayer, mainLayer, onClose]);

  // Focus-specific styles for summing attributes
  const focusColorStyles = {
    rose: {
      btnActive: 'bg-rose-500/20 border-rose-400/60 text-rose-200 shadow-[0_0_12px_rgba(244,63,94,0.35)]',
      plusIcon: 'text-rose-400',
      sumBox: 'border-rose-500/30 bg-rose-950/20',
      sumTitle: 'text-rose-400',
      dieCard: 'bg-rose-500/10 border-rose-500/30 text-rose-200 shadow-[0_0_8px_rgba(244,63,94,0.15)]',
      dieSubtext: 'text-rose-300/60',
    },
    cyan: {
      btnActive: 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.35)]',
      plusIcon: 'text-cyan-400',
      sumBox: 'border-cyan-500/30 bg-cyan-950/20',
      sumTitle: 'text-cyan-400',
      dieCard: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-200 shadow-[0_0_8px_rgba(34,211,238,0.15)]',
      dieSubtext: 'text-cyan-300/60',
    },
    emerald: {
      btnActive: 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200 shadow-[0_0_12px_rgba(52,211,153,0.35)]',
      plusIcon: 'text-emerald-400',
      sumBox: 'border-emerald-500/30 bg-emerald-950/20',
      sumTitle: 'text-emerald-400',
      dieCard: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200 shadow-[0_0_8px_rgba(52,211,153,0.15)]',
      dieSubtext: 'text-emerald-300/60',
    },
    violet: {
      btnActive: 'bg-violet-500/20 border-violet-400/60 text-violet-200 shadow-[0_0_12px_rgba(139,92,246,0.35)]',
      plusIcon: 'text-violet-400',
      sumBox: 'border-violet-500/30 bg-violet-950/20',
      sumTitle: 'text-violet-400',
      dieCard: 'bg-violet-500/10 border-violet-500/30 text-violet-200 shadow-[0_0_8px_rgba(139,92,246,0.15)]',
      dieSubtext: 'text-violet-300/60',
    },
    amber: {
      btnActive: 'bg-amber-500/20 border-amber-400/60 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.35)]',
      plusIcon: 'text-amber-400',
      sumBox: 'border-amber-500/30 bg-amber-950/20',
      sumTitle: 'text-amber-400',
      dieCard: 'bg-amber-500/10 border-amber-500/30 text-amber-200 shadow-[0_0_8px_rgba(245,158,11,0.15)]',
      dieSubtext: 'text-amber-300/60',
    },
    blue: {
      btnActive: 'bg-blue-500/20 border-blue-400/60 text-blue-200 shadow-[0_0_12px_rgba(96,165,250,0.35)]',
      plusIcon: 'text-blue-400',
      sumBox: 'border-blue-500/30 bg-blue-950/20',
      sumTitle: 'text-blue-400',
      dieCard: 'bg-blue-500/10 border-blue-500/30 text-blue-200 shadow-[0_0_8px_rgba(96,165,250,0.15)]',
      dieSubtext: 'text-blue-300/60',
    },
    orange: {
      btnActive: 'bg-orange-500/20 border-orange-400/60 text-orange-200 shadow-[0_0_12px_rgba(249,115,22,0.35)]',
      plusIcon: 'text-orange-400',
      sumBox: 'border-orange-500/30 bg-orange-950/20',
      sumTitle: 'text-orange-400',
      dieCard: 'bg-orange-500/10 border-orange-500/30 text-orange-200 shadow-[0_0_8px_rgba(249,115,22,0.15)]',
      dieSubtext: 'text-orange-300/60',
    }
  };

  const activeFocusStyle = selectedAttribute ? focusColorStyles[selectedAttribute.theme] : null;
  const manaAdvantageStyle = manaAdvantage ? focusColorStyles[manaAdvantage.theme] : null;

  // Initialize states when request changes (starts on Configuração stage; damage rolls immediately)
  useEffect(() => {
    if (!request) return;
    setRollError('');setDamageResults([]);setDamageModifier(0);setHqMode(request.headquarters?.preferredAssignmentId?'support':'institution');setHqSpecial('');setHqSourceId(request.headquarters?.sourceId??'');setHqAssignmentId(request.headquarters?.preferredAssignmentId??'');setUsedSupport([]);
    setSelectedAttribute(null);
    setManaAdvantage(null);
    setShowAttributePicker(false);
    setAttributeResult(null);
    setAttributeRolls([]);
    setSkillResults([]);
    setNumericModifier(0);
    setFreeTarget(null);
    setDifficultyTarget(10);
    setIsRolling(false);
    setRollStage(request.type === 'damage' ? 'roll' : 'config');

    // Prioriza condição de GM configurada, depois fallback de dots === 0
    if ('gmCondition' in request && request.gmCondition && request.gmCondition !== 'normal') {
      setRollModifier(request.gmCondition);
    } else if (request.type === 'skill' && request.dots === 0) {
      setRollModifier('desvantagem');
    } else {
      setRollModifier('normal');
    }

    if (request.type === 'attribute') {
      setSelectedDie('d8');
    } else if (request.type === 'damage') {
      // Dano aguarda decisão pré-rolagem do jogador (Rolar Rápido vs Investir Mana Extra)
      animation.cancel();
    } else if (request.type !== 'generic') {
      const count = Math.max(1, request.dots);
      setSkillDiceCount(count);
    }
  }, [request]);
  useEffect(()=>{setIsRolling(false)},[rollerIdentity?.username]);

  // Helper to dynamically get current attribute value from the character sheet attributes (+ bônus GM)
  const getAttrValue = (category: string, code: string, defaultValue: number) => {
    if (hq || (!attributes && !spiritus)) return defaultValue;
    let base = defaultValue;
    let attrName = '';

    if (category === 'Físico' && attributes) {
      if (code === 'FOR') { base = attributes.physical?.strength ?? 0; attrName = 'Força'; }
      if (code === 'DES') { base = attributes.physical?.dexterity ?? 0; attrName = 'Destreza'; }
      if (code === 'AGI') { base = attributes.physical?.agility ?? 0; attrName = 'Agilidade'; }
      if (code === 'CON') { base = attributes.physical?.constitution ?? 0; attrName = 'Constituição'; }
    } else if (category === 'Mental' && attributes) {
      if (code === 'INT') { base = attributes.mental?.intelligence ?? 0; attrName = 'Inteligência'; }
      if (code === 'PER') { base = attributes.mental?.perception ?? 0; attrName = 'Percepção'; }
      if (code === 'RAC') { base = attributes.mental?.reasoning ?? 0; attrName = 'Raciocínio'; }
      if (code === 'SAB') { base = attributes.mental?.wisdom ?? 0; attrName = 'Sabedoria'; }
    } else if (category === 'Social' && attributes) {
      if (code === 'EMP') { base = attributes.social?.empathy ?? 0; attrName = 'Empatia'; }
      if (code === 'MAN') { base = attributes.social?.manipulation ?? 0; attrName = 'Manipulação'; }
      if (code === 'EXP') { base = attributes.social?.expression ?? 0; attrName = 'Expressão'; }
      if (code === 'RES') { base = attributes.social?.resilience ?? 0; attrName = 'Resiliência'; }
    } else if (category === 'Spiritus') {
      if (code === 'FLUX') base = spiritus?.fluxo ?? defaultValue;
      if (code === 'PATR') base = spiritus?.patrono ?? defaultValue;
    }

    const gmBonus = (attrName && gmModifiers && gmModifiers[attrName]?.bonus) || 0;
    return base + gmBonus;
  };

  const characterAttributeGroups = [
    {
      category: 'Físico',
      focusName: 'Físico',
      focusBadge: focusConfig?.physical || 'F1',
      tag: 'Vigor',
      theme: 'rose' as const,
      icon: Shield,
      containerStyle: 'from-rose-950/40 via-rose-900/10 to-transparent border-rose-500/25 shadow-[inset_0_1px_10px_rgba(244,63,94,0.08)]',
      badgeStyle: 'bg-rose-500/20 border-rose-500/40 text-rose-300 shadow-[0_0_10px_rgba(244,63,94,0.3)]',
      tagStyle: 'text-rose-400/80 bg-rose-500/10 border-rose-500/20',
      titleColor: 'text-rose-400',
      activeBorder: 'border-rose-400 bg-rose-500/25 text-rose-100 shadow-[0_0_16px_rgba(244,63,94,0.45)] ring-1 ring-rose-400/60',
      idleClass: 'bg-rose-500/[0.04] border-rose-500/20 hover:border-rose-400/60 hover:bg-rose-500/15 text-rose-200/90',
      items: [
        { code: 'FOR', name: 'Força', value: attributes?.physical?.strength ?? 0 },
        { code: 'DES', name: 'Destreza', value: attributes?.physical?.dexterity ?? 0 },
        { code: 'AGI', name: 'Agilidade', value: attributes?.physical?.agility ?? 0 },
        { code: 'CON', name: 'Constituição', value: attributes?.physical?.constitution ?? 0 },
      ]
    },
    {
      category: 'Mental',
      focusName: 'Mental',
      focusBadge: focusConfig?.mental || 'F2',
      tag: 'Foco',
      theme: 'cyan' as const,
      icon: Brain,
      containerStyle: 'from-cyan-950/40 via-cyan-900/10 to-transparent border-cyan-500/25 shadow-[inset_0_1px_10px_rgba(34,211,238,0.08)]',
      badgeStyle: 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.3)]',
      tagStyle: 'text-cyan-400/80 bg-cyan-500/10 border-cyan-500/20',
      titleColor: 'text-cyan-400',
      activeBorder: 'border-cyan-400 bg-cyan-500/25 text-cyan-100 shadow-[0_0_16px_rgba(34,211,238,0.45)] ring-1 ring-cyan-400/60',
      idleClass: 'bg-cyan-500/[0.04] border-cyan-500/20 hover:border-cyan-400/60 hover:bg-cyan-500/15 text-cyan-200/90',
      items: [
        { code: 'INT', name: 'Inteligência', value: attributes?.mental?.intelligence ?? 0 },
        { code: 'PER', name: 'Percepção', value: attributes?.mental?.perception ?? 0 },
        { code: 'RAC', name: 'Raciocínio', value: attributes?.mental?.reasoning ?? 0 },
        { code: 'SAB', name: 'Sabedoria', value: attributes?.mental?.wisdom ?? 0 },
      ]
    },
    {
      category: 'Social',
      focusName: 'Social',
      focusBadge: focusConfig?.social || 'SF',
      tag: 'Graça',
      theme: 'emerald' as const,
      icon: Crown,
      containerStyle: 'from-emerald-950/40 via-emerald-900/10 to-transparent border-emerald-500/25 shadow-[inset_0_1px_10px_rgba(52,211,153,0.08)]',
      badgeStyle: 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 shadow-[0_0_10px_rgba(52,211,153,0.3)]',
      tagStyle: 'text-emerald-400/80 bg-emerald-500/10 border-emerald-500/20',
      titleColor: 'text-emerald-400',
      activeBorder: 'border-emerald-400 bg-emerald-500/25 text-emerald-100 shadow-[0_0_16px_rgba(52,211,153,0.45)] ring-1 ring-emerald-400/60',
      idleClass: 'bg-emerald-500/[0.04] border-emerald-500/20 hover:border-emerald-400/60 hover:bg-emerald-500/15 text-emerald-200/90',
      items: [
        { code: 'EMP', name: 'Empatia', value: attributes?.social?.empathy ?? 0 },
        { code: 'MAN', name: 'Manipulação', value: attributes?.social?.manipulation ?? 0 },
        { code: 'EXP', name: 'Expressão', value: attributes?.social?.expression ?? 0 },
        { code: 'RES', name: 'Resiliência', value: attributes?.social?.resilience ?? 0 },
      ]
    },
    {
      category: 'Spiritus',
      focusName: 'Spiritus / Fluxo',
      tag: 'Alma',
      theme: 'amber' as const,
      icon: Zap,
      containerStyle: 'from-amber-950/40 via-amber-900/10 to-transparent border-amber-500/25 shadow-[inset_0_1px_10px_rgba(245,158,11,0.08)]',
      badgeStyle: 'bg-amber-500/20 border-amber-500/40 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.3)]',
      tagStyle: 'text-amber-400/80 bg-amber-500/10 border-amber-500/20',
      titleColor: 'text-amber-400',
      activeBorder: 'border-amber-400 bg-amber-500/25 text-amber-100 shadow-[0_0_16px_rgba(245,158,11,0.45)] ring-1 ring-amber-400/60',
      idleClass: 'bg-amber-500/[0.04] border-amber-500/20 hover:border-amber-400/60 hover:bg-amber-500/15 text-amber-200/90',
      items: [
        { code: 'FLUX', name: 'Fluxo', value: spiritus?.fluxo ?? 1 },
        { code: 'PATR', name: 'Patrono', value: spiritus?.patrono ?? 1 },
      ]
    },
  ];

  const attributeGroups = hq ? characterAttributeGroups.slice(0,3).map((group,index)=>({
    ...group,focusName:hq.groups[index].category,items:hq.groups[index].items,focusBadge:undefined
  })) : characterAttributeGroups;
  const fixedHQModifier=request?.type==='skill'&&hq ? hq.integrity+(hqSpecs.includes(hqSpecial)?1:0):0;
  const currentSelectedValue = selectedAttribute 
    ? getAttrValue(selectedAttribute.category, selectedAttribute.code, selectedAttribute.value)
    : 0;

  const latestNumericModRef = useRef(numericModifier);
  latestNumericModRef.current = numericModifier + fixedHQModifier;
  const latestDifficultyRef = useRef(difficultyTarget);
  latestDifficultyRef.current = difficultyTarget;
  const latestSelectedValueRef = useRef(currentSelectedValue);
  latestSelectedValueRef.current = currentSelectedValue;
  const latestSelectedAttrRef = useRef(selectedAttribute);
  latestSelectedAttrRef.current = selectedAttribute;
  const latestManaAdvantageRef = useRef(manaAdvantage);
  latestManaAdvantageRef.current = manaAdvantage;
  const latestRollerRef = useRef(rollerIdentity);
  latestRollerRef.current = rollerIdentity;

  const getRollerMeta = () => {
    const roller = latestRollerRef.current;
    return {
      rollerName: roller?.name || (roller?.isGm ? 'Mestre' : 'Personagem'),
      rollerUsername: roller?.username,
      rollerColor: roller?.color || (roller?.isGm ? '#f59e0b' : '#a855f7'),
      isGm: Boolean(roller?.isGm),
    };
  };

  const executeAttributeRoll = (die: DieType, modifier: RollModifier = rollModifier) => {
    if(hq?.unavailableReason){setRollError(hq.unavailableReason);setRollStage('config');return;}
    const sides=DIE_SIDES[die],numericAtStart=latestNumericModRef.current,rollerAtStart=getRollerMeta();
    setRollError('');setIsRolling(true);setAttributeResult(null);setAttributeRolls([]);
    animation.run(14,()=>setAttributeResult(dieFace(sides)),()=>{
      const {kept:keptVal,rolls:finalAttributeRolls}=rollAttributeDice(sides,modifier);
      setAttributeResult(keptVal);setAttributeRolls(finalAttributeRolls);setIsRolling(false);setLandedAnimationKey(Date.now());
        if (request && request.type === 'attribute') {
          const gmBonus = ('gmBonus' in request && request.gmBonus) || 0;
          const numMod = numericAtStart;
          const totalMod = gmBonus + numMod;
          const raw = Boolean(freeRoll) && freeTarget === null;
          const effectiveTarget = (freeRoll ? freeTarget ?? 0 : request.value) + totalMod;
          const isSuccess = keptVal <= effectiveTarget;
          const sumTotal = keptVal + effectiveTarget;
          void StorageApi.addRollToBucket({
            ...rollerAtStart,
            rollKind: 'attribute',
            testTitle: hq?hq.name+' · '+request.name:request.name,
            formula: `${modifier === 'normal' ? '1' : '2'}${die}`,
            condition: modifier,
            modifier: raw ? 0 : totalMod,
            diceFaces: finalAttributeRolls.map((r) => ({ val: r.val, isDiscarded: r.isDiscarded })),
            totalValue: raw ? keptVal : sumTotal,
            targetValue: raw ? undefined : effectiveTarget,
            outcomeLabel: raw ? `Resultado ${keptVal}` : isSuccess ? `Sucesso (${keptVal} ≤ ${effectiveTarget})` : `Falha (${keptVal} > ${effectiveTarget})`,
            outcomeTone: raw ? 'amber' : isSuccess ? 'emerald' : 'rose',
            details: raw ? undefined : `Soma ${sumTotal}`,
          });
        }

    });
  };

  const executeSkillRoll = async (baseCount: number, modifier: RollModifier = rollModifier) => {
    if(supportBusy.current||isRolling)return;
    if(hq?.unavailableReason){setRollError(hq.unavailableReason);setRollStage('config');return;}
    if(hq&&!latestSelectedAttrRef.current){setRollError('Escolha o atributo do QG.');setRollStage('config');setShowAttributePicker(true);return;}
    if(hq&&hqMode==='support'){
      if(!hqAssignment||!hqSource||!onPrepareHQSupport||request?.type!=='skill'){setRollError('Ocupe uma estação disponível nesta instalação antes do teste de apoio.');setRollStage('config');return;}
      supportBusy.current=true;setIsRolling(true);
      try{await onPrepareHQSupport(hqSource.id,hqAssignment.id,request.name as HQSkill);setUsedSupport(ids=>[...ids,hqAssignment.id]);}
      catch(e){setRollError(e instanceof Error?e.message:'Apoio não confirmado.');setIsRolling(false);setRollStage('config');return;}
      finally{supportBusy.current=false;}
    }
    if(!Number.isInteger(baseCount)||baseCount<1||baseCount>100){setRollError('Quantidade de dados inválida.');return}
    const initialDiceCount=baseCount+(modifier==='normal'?0:1);
    const modeAtStart=hqMode,specialAtStart=hqSpecial;
    const selectedAtStart=latestSelectedValueRef.current,attrAtStart=latestSelectedAttrRef.current,manaAdvAtStart=latestManaAdvantageRef.current,numericAtStart=latestNumericModRef.current,difficultyAtStart=latestDifficultyRef.current,rollerAtStart=getRollerMeta();
    setRollError('');setIsRolling(true);setSkillResults([]);
    animation.run(15,()=>setSkillResults(Array.from({length:initialDiceCount},(_,i)=>({id:'slot-'+i,val:dieFace(10),isExplosion:false,chainIndex:0}))),()=>{
      const finalRolls=rollSkillDice(baseCount,modifier);setSkillResults(finalRolls);setIsRolling(false);setLandedAnimationKey(Date.now());
          if (request && request.type !== 'attribute' && request.type !== 'damage' && request.type !== 'generic') {
          const attrSum = selectedAtStart;
          const attrInfo = attrAtStart;
          const numMod = numericAtStart;
          const totalModifier = attrSum + numMod;
          const diffTarget = difficultyAtStart;
          const {netSuccesses}=countSkillSuccesses(finalRolls,totalModifier,diffTarget);
          const outcomeLabel =
            netSuccesses >= 1
              ? `${netSuccesses} Sucesso(s)`
              : netSuccesses === 0
              ? 'Falha (0)'
              : netSuccesses === -1
              ? 'Erro Crítico (-1)'
              : `Falha Agravada (${netSuccesses})`;
          const outcomeTone = netSuccesses >= 1 ? 'emerald' : netSuccesses === 0 ? 'slate' : 'rose';
          void StorageApi.addRollToBucket({
            ...rollerAtStart,
            rollKind: request.type,
            testTitle: (hq ? hq.name+' · ' : '')+(attrInfo ? request.name+' + '+attrInfo.code : request.name),
            formula: `${initialDiceCount}d10`,
            condition: modifier,
            modifier: totalModifier,
            diceFaces: finalRolls.map((d) => ({
              val: d.val,
              isDiscarded: d.isDiscarded,
              isExplosion: d.isExplosion,
            })),
            manaAdvantageSpent: manaAdvAtStart ? { pool: manaAdvAtStart.pool, amount: 1 } : undefined,
            netSuccesses,
            targetValue: diffTarget,
            outcomeLabel,
            outcomeTone,
            details: hq ? [`Dif ${diffTarget}`,(hqSource?.name??hq.source),modeAtStart==='support'?'Apoio '+(hqAssignment?.operator??'')+' +'+headquartersSupportBonus(netSuccesses):'Casa',hq.integrity?'Integridade '+hq.integrity:'',specialAtStart].filter(Boolean).join(' · ') : manaAdvAtStart ? `Dif ${diffTarget} · Vantagem +Mana: ${manaAdvAtStart.pool}` : `Dif ${diffTarget}`,
          });
        }

    });
  };

  const executeDamageRoll=(formula:string, growthMeta?: DamageRollConfirmPayload)=>{
    const parsed=parseDiceFormula(formula);animation.cancel();setDamageResults([]);
    if(parsed.ok===false){setRollError(parsed.error);setIsRolling(false);return}
    const {count,sides,modifier}=parsed,rollerAtStart=getRollerMeta();
    setRollError('');setIsRolling(true);setDamageModifier(modifier);
    animation.run(15,()=>setDamageResults(Array.from({length:count},(_,i)=>({dieIndex:i,sides,val:dieFace(sides)}))),()=>{
      const result=rollDiceFormula(formula);if(result.ok===false){setRollError(result.error);setIsRolling(false);return}
      const rolls=result.rolls.map((val,i)=>({dieIndex:i,sides,val}));setDamageResults(rolls);setIsRolling(false);setLandedAnimationKey(Date.now());
      const hasGrowth = Boolean(growthMeta && growthMeta.extraMana > 0);
      const baseDetails = request?.type === 'damage' ? request.damageType?.toUpperCase() : undefined;
      const growthDetails = hasGrowth && growthMeta
        ? `+${growthMeta.extraMana} Mana (${growthMeta.poolLabel}: ${growthMeta.baseFormula} → ${growthMeta.formulaToRoll})`
        : undefined;
      if(request?.type==='damage')void StorageApi.addRollToBucket({
        ...rollerAtStart,
        rollKind:'damage',
        testTitle:`${request.name}${request.actionName?' · '+request.actionName:''}`,
        formula,
        diceFaces:rolls.map(r=>({val:r.val, sides: r.sides, dieType: `d${r.sides}`})),
        modifier,
        totalValue:result.total,
        outcomeLabel:`${result.total} Dano`,
        outcomeTone:'amber',
        manaDamageGrowthSpent: hasGrowth && growthMeta ? {
          pool: growthMeta.poolLabel,
          amount: growthMeta.extraMana,
          baseFormula: growthMeta.baseFormula,
          finalFormula: growthMeta.formulaToRoll,
          baseStage: growthMeta.baseStage,
          finalStage: growthMeta.finalStage,
        } : undefined,
        details:[baseDetails, growthDetails].filter(Boolean).join(' · ') || undefined,
      });
    });
  };

  if (!request) return null;

  const currentTheme = request.theme || (request.type === 'damage' ? 'amber' : 'rose');

  const themeColors = {
    rose: {
      text: 'text-rose-400',
      border: 'border-rose-500/40',
      glow: 'shadow-[0_0_20px_rgba(244,63,94,0.3)]',
      bgGlow: 'bg-rose-500/10'
    },
    cyan: {
      text: 'text-cyan-400',
      border: 'border-cyan-500/40',
      glow: 'shadow-[0_0_20px_rgba(34,211,238,0.3)]',
      bgGlow: 'bg-cyan-500/10'
    },
    emerald: {
      text: 'text-emerald-400',
      border: 'border-emerald-500/40',
      glow: 'shadow-[0_0_20px_rgba(52,211,153,0.3)]',
      bgGlow: 'bg-emerald-500/10'
    },
    violet: {
      text: 'text-violet-400',
      border: 'border-violet-500/40',
      glow: 'shadow-[0_0_20px_rgba(167,139,250,0.3)]',
      bgGlow: 'bg-violet-500/10'
    },
    amber: {
      text: 'text-amber-400',
      border: 'border-amber-500/40',
      glow: 'shadow-[0_0_20px_rgba(245,158,11,0.3)]',
      bgGlow: 'bg-amber-500/10'
    },
    blue: {
      text: 'text-blue-400',
      border: 'border-blue-500/40',
      glow: 'shadow-[0_0_20px_rgba(96,165,250,0.3)]',
      bgGlow: 'bg-blue-500/10'
    },
    orange: {
      text: 'text-orange-400',
      border: 'border-orange-500/40',
      glow: 'shadow-[0_0_20px_rgba(249,115,22,0.3)]',
      bgGlow: 'bg-orange-500/10'
    }
  }[currentTheme];

  const handleBackdropDismiss = () => {
    if (showAttributePicker && attrPickerLayer.isTopLayer()) {
      setShowAttributePicker(false);
      return;
    }
    if (mainLayer.isTopLayer()) {
      onClose();
    }
  };

  const modalContent = (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 cosmic-overlay aurora-roller"
      data-cosmic-theme={currentTheme}
      ref={mainDialogRef} tabIndex={-1} role="dialog" aria-label={freeRoll ? "Balde de Rolagem" : "Rolador de dados"} aria-modal="true"
      style={{ zIndex: mainLayer.zIndex }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) handleBackdropDismiss();
      }}
    >
      <div 
        className={`cosmic-dialog-panel border w-full max-w-lg max-h-[90dvh] overflow-hidden flex flex-col relative transition-[min-height] duration-200 ${
          showAttributePicker ? 'min-h-[min(540px,85dvh)]' : ''
        }`}
        onClick={e => e.stopPropagation()}
      >
        {/* Pop-up Resumo dos Atributos (camada superior interna) */}
        {showAttributePicker && (
          <div ref={pickerDialogRef} tabIndex={-1} role="dialog" aria-label="Somar atributo" aria-modal="true" className="absolute inset-0 z-40 bg-[#050508]/95 backdrop-blur-2xl p-5 sm:p-6 flex flex-col justify-between overflow-y-auto overscroll-contain animate-in fade-in zoom-in-95 duration-200 custom-scrollbar">
            <div className="flex flex-col gap-4">
              {/* Pop-up Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-colors ${
                    activeFocusStyle 
                      ? `${activeFocusStyle.dieCard} ${activeFocusStyle.plusIcon}` 
                      : 'bg-white/10 border-white/20 text-white/80'
                  }`}>
                    <Calculator size={16} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white tracking-wide">Somar Atributo</h4>
                    <p className="text-[11px] text-white/50">{hq?hq.name:"Escolha o atributo ou clique em Vigor/Foco/Graça/Alma para gasto extra de mana"}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAttributePicker(false)}
                  className="cosmic-close cursor-pointer" aria-label="Fechar seleção de atributo"
                >
                  <X size={15} />
                </button>
              </div>

              {manaAdvantage && manaAdvantageStyle && (
                <div className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-[11px] animate-in fade-in duration-150 ${manaAdvantageStyle.btnActive}`}>
                  <div className="flex items-center gap-2 min-w-0">
                    <Sparkles size={13} className={`shrink-0 ${manaAdvantageStyle.plusIcon}`} />
                    <span className="font-bold truncate">
                      Vantagem de Gasto Extra de Mana: {manaAdvantage.pool}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setManaAdvantage(null)}
                    className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-lg bg-black/30 hover:bg-black/50 cursor-pointer shrink-0"
                  >
                    Desativar
                  </button>
                </div>
              )}

              {/* Pop-up Attributes Grid (Igual aos atributos da ficha por foco) */}
              <div className="flex flex-col gap-3">
                {attributeGroups.map(group => {
                  const FocusIcon = group.icon;
                  const isManaBoostActive = manaAdvantage?.pool === group.tag;
                  return (
                    <div 
                      key={group.category} 
                      className={`p-3 rounded-2xl border bg-gradient-to-r ${group.containerStyle} flex flex-col gap-2 transition-all ${
                        isManaBoostActive ? 'ring-1 ring-white/30' : ''
                      }`}
                    >
                      {/* Focus Header with Aesthetic Branding & Interactive Extra Mana Button */}
                      <div className="flex items-center justify-between gap-2 px-0.5">
                        <div className="flex items-center gap-2">
                          <div className={`w-5 h-5 rounded-lg border flex items-center justify-center ${group.badgeStyle}`}>
                            <FocusIcon size={12} />
                          </div>
                          <span className={`text-[11px] font-black uppercase tracking-wider ${group.titleColor}`}>
                            {group.focusName}
                          </span>
                          {!hq && 'focusBadge' in group && (
                            <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-white/10 text-white/80 border border-white/10">
                              {(group as any).focusBadge}
                            </span>
                          )}
                        </div>
                        {!hq && <button
                          type="button"
                          aria-pressed={isManaBoostActive}
                          onClick={() => {
                            setManaAdvantage(prev =>
                              prev?.pool === group.tag
                                ? null
                                : {
                                    pool: group.tag as ExtraManaPool,
                                    category: group.category,
                                    theme: group.theme,
                                  }
                            );
                          }}
                          className={`text-[9px] uppercase tracking-widest font-mono font-bold px-2.5 py-1 rounded-full border inline-flex items-center gap-1 transition-all cursor-pointer active:scale-95 ${
                            isManaBoostActive
                              ? `${group.activeBorder} scale-[1.03]`
                              : `${group.tagStyle} hover:brightness-125 hover:border-white/40`
                          }`}
                          title={isManaBoostActive ? `Desativar vantagem de gasto extra de mana (${group.tag})` : `Ativar vantagem de gasto extra de mana em ${group.tag}`}
                        >
                          <Zap size={10} className={isManaBoostActive ? 'fill-current' : ''} />
                          <span>{group.tag}</span>
                          {isManaBoostActive && <span className="text-[8px] opacity-90">• +Mana</span>}
                        </button>}
                      </div>

                      {/* Linha única com os 4 atributos do foco */}
                      <div className={hq?"grid grid-cols-2 gap-2":"grid grid-cols-4 gap-2"}>
                        {group.items.map(item => {
                          const isSelected = selectedAttribute?.code === item.code;
                          return (
                            <button
                              key={hq?item.name:item.code}
                              type="button"
                              onClick={() => {
                                setSelectedAttribute({
                                  code: item.code,
                                  name: item.name,
                                  value: item.value,
                                  category: group.category,
                                  theme: group.theme
                                });
                                setShowAttributePicker(false);
                              }}
                              className={`py-2 px-1 rounded-xl border flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                                isSelected 
                                  ? group.activeBorder 
                                  : group.idleClass
                              }`}
                              aria-label={`${item.name} ${item.value}`} title={`${item.name} (${item.code}): ${item.value}`}
                            >
                              <span className="text-[11px] font-black tracking-wider uppercase">
                                {hq?item.name:item.code}
                              </span>
                              <span className="text-base font-extrabold font-mono leading-none">
                                {item.value}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pop-up Footer */}
            <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3 mt-4">
              {selectedAttribute || manaAdvantage ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAttribute(null);
                    setManaAdvantage(null);
                    setShowAttributePicker(false);
                  }}
                  className="text-xs text-rose-400 hover:text-rose-300 font-medium px-3 py-1.5 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  Limpar Seleção
                </button>
              ) : <div />}

              <button
                type="button"
                onClick={() => setShowAttributePicker(false)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer"
              >
                {selectedAttribute || manaAdvantage ? 'Aplicar' : 'Fechar'}
              </button>
            </div>
          </div>
        )}

        {/* Header */}
        <div className={`cosmic-dialog-header bg-gradient-to-r ${themeColors.bgGlow} to-transparent relative flex items-center justify-between shrink-0`}>
          <div className="flex items-center min-w-0 gap-2">
            {freeRoll&&<DockBackButton onClose={onClose}/>}
            <div className={`cosmic-dialog-icon border ${themeColors.border} ${themeColors.bgGlow} flex items-center justify-center`}>
              <Dices size={18} className={themeColors.text} />
            </div>
            <div>
              <span className={freeRoll ? "hidden" : "cosmic-dialog-meta uppercase font-semibold block"}>
                {freeRoll ? null : hq ? [hq.name,hqSource?.name??hq.source].filter(Boolean).join(' · ') : request.type === 'attribute' 
                  ? 'Atributo' 
                  : request.type === 'personality' 
                    ? 'Personalidade' 
                    : request.type === 'domain'
                      ? 'Domínio Elemental'
                      : request.type === 'damage'
                        ? `Dano • ${request.actionName || 'Balanço'}`
                        : request.type === 'generic'
                          ? 'Rolador Genérico'
                          : 'Perícia'}
              </span>
              <h3 className={`cosmic-dialog-title flex items-center gap-2 ${themeColors.text}`}>
                {freeRoll ? bucketTab === 'history' ? 'Histórico' : 'Balde de Rolagem' : request.name}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
          {freeRoll && <button type="button" className="cosmic-close cursor-pointer" disabled={isRolling}
            aria-label={bucketTab === 'roll' ? 'Histórico' : 'Voltar aos dados'} title={bucketTab === 'roll' ? 'Histórico' : 'Voltar aos dados'}
            onClick={() => setBucketTab(bucketTab === 'roll' ? 'history' : 'roll')}>
            {bucketTab === 'roll' ? <List size={19}/> : <Dices size={19}/>}
          </button>}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="cosmic-close cursor-pointer" aria-label="Fechar"
          >
            <X size={18} />
          </button>
          </div>
        </div>

        {/* Barra de Etapas: Configuração > Rolar (para Atributo e Perícia/Domínio/Personalidade/Spiritus) */}
        {freeRoll && bucketTab === 'roll' && <div className="px-4 pt-3 shrink-0">
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="Tipo de teste">
            {(['skill','attribute','generic'] as const).map(kind => (
              <button key={kind} type="button" disabled={isRolling} aria-pressed={request.type === kind} onClick={() => freeRoll.onChangeKind(kind)} className={`rounded-xl min-h-11 border text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${request.type === kind ? 'border-amber-400/60 bg-amber-500/10 text-amber-300' : 'border-white/10 bg-white/5 text-white/65'}`}>
                <span>{kind === 'skill' ? 'Perícia' : kind === 'attribute' ? 'Atributo' : 'Genérico'}</span>
                <span className="font-mono text-[11px] opacity-75">{kind === 'skill' ? 'Xd10' : kind === 'attribute' ? '1dX' : 'Livre'}</span>
              </button>
            ))}
          </div>
        </div>}
        {!freeRoll && request.type !== 'damage' && request.type !== 'generic' && (
          <div className="px-4 sm:px-5 py-2 border-b border-white/10 bg-black/45 flex items-center gap-2 shrink-0 text-[11px]">
            <button
              type="button"
              onClick={() => setRollStage('config')}
              className={`cosmic-dialog-choice px-3 py-1 border flex items-center gap-1.5 cursor-pointer ${
                rollStage === 'config'
                  ? `${themeColors.bgGlow} ${themeColors.border} ${themeColors.text}`
                  : 'bg-white/[0.03] border-white/10 text-white/55 hover:text-white'
              }`}
            >
              <SlidersHorizontal size={12} />
              <span>Configuração</span>
            </button>
            <ChevronRight size={14} className="text-white/30 shrink-0" />
            <button
              type="button"
              disabled={Boolean(hq?.unavailableReason)} onClick={() => setRollStage('roll')}
              className={`cosmic-dialog-choice px-3 py-1 border flex items-center gap-1.5 cursor-pointer ${
                rollStage === 'roll'
                  ? `${themeColors.bgGlow} ${themeColors.border} ${themeColors.text}`
                  : 'bg-white/[0.03] border-white/10 text-white/55 hover:text-white'
              }`}
            >
              <Dices size={12} />
              <span>Rolar</span>
            </button>
          </div>
        )}

        {/* Content Body (sempre rolável no mobile/desktop) */}
        <div className="cosmic-dialog-body flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar p-4 sm:p-5 flex flex-col gap-4">
          {hq?.unavailableReason&&<div role="alert" className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs text-amber-200">{hq.unavailableReason}</div>}
          {freeRoll && <div hidden={bucketTab !== 'history'}>{freeRoll.history}</div>}
          {hq?.unavailableReason ? null : freeRoll && bucketTab === 'history' ? null : request.type === 'attribute' ? (
            /* ATRIBUTO ROLL UI (2 ETAPAS: CONFIGURAÇÃO > ROLAR) */
            <div className="flex flex-col gap-3.5">
              {rollStage === 'config' && (
<AttributeRollConfig rollModifier={rollModifier} setRollModifier={setRollModifier} numericModifier={numericModifier} setNumericModifier={setNumericModifier} isRolling={isRolling} themeColors={themeColors} onRoll={()=>{setRollStage('roll');executeAttributeRoll(selectedDie)}} request={request} selectedDie={selectedDie} setSelectedDie={setSelectedDie} freeTarget={freeRoll ? freeTarget : undefined} setFreeTarget={freeRoll ? setFreeTarget : undefined} hideRollButton={Boolean(freeRoll)||Boolean(hq?.unavailableReason)}/>
              )}

              {rollStage === 'roll' && <AttributeRollResults request={request} attributeResult={attributeResult} attributeRolls={attributeRolls} selectedDie={selectedDie} rollModifier={rollModifier} numericModifier={numericModifier} isRolling={isRolling} landedAnimationKey={landedAnimationKey} themeColors={themeColors} onConfigure={()=>setRollStage('config')} onRoll={()=>executeAttributeRoll(selectedDie)} freeTarget={freeRoll ? freeTarget : undefined}/>} 
            </div>
          ) : request.type === 'damage' ? (
            <DamageRollPanel request={request} rollError={rollError} damageResults={damageResults} landedAnimationKey={landedAnimationKey} isRolling={isRolling} damageModifier={damageModifier} executeDamageRoll={executeDamageRoll} themeColors={themeColors} characterData={characterData} canEditCharacter={canEditCharacter} onSpendMana={onSpendCharacterMana}/>
          ) : request.type === 'generic' ? (
            <GenericRollPanel
              initialFormula={request.initialFormula}
              onRecordRoll={({ rollName, formula, result }) => {
                const rollerAtStart = getRollerMeta();
                void StorageApi.addRollToBucket({
                  ...rollerAtStart,
                  rollKind: 'generic',
                  testTitle: rollName,
                  formula,
                  modifier: result.modifier,
                  diceFaces: result.flatFaces.map((f) => ({
                    val: f.val,
                    sides: f.sides,
                    dieType: f.dieType,
                    isNaturalMin: f.isNaturalMin,
                    isNaturalMax: f.isNaturalMax,
                  })),
                  dieGroups: result.groups.map((g) => ({
                    sides: g.sides,
                    dieType: g.dieType,
                    count: g.count,
                    subtotal: g.subtotal,
                  })),
                  totalValue: result.grandTotal,
                  outcomeLabel: `Total ${result.grandTotal}`,
                  outcomeTone: 'amber',
                  details: `${result.stats.totalDice} dado(s) · Mín ${result.stats.min} / Méd ${result.stats.mean} / Máx ${result.stats.max}`,
                });
              }}
            />
          ) : (
            /* PERÍCIA ROLL UI (2 ETAPAS: CONFIGURAÇÃO > ROLAR) */
            <div className="flex flex-col gap-4">
              {rollError&&<p role="alert" className="text-xs text-rose-300">{rollError}</p>}
              {rollStage === 'config' && hq && <div className="space-y-2">
                <div className="grid grid-cols-2 gap-1.5" aria-label="Tipo de teste do QG" role="group">
                  {(['institution','support'] as const).map(mode=><button key={mode} type="button" disabled={isRolling} aria-pressed={hqMode===mode} onClick={()=>setHqMode(mode)} className={'cosmic-dialog-choice min-h-10 border text-xs cursor-pointer '+(hqMode===mode?'bg-amber-500/15 text-amber-200 border-amber-400/40':'bg-white/5 text-white/50 border-white/10')}>{mode==='institution'?'Casa':'Apoio'}</button>)}
                </div>
                {!!hq.sources?.length&&<div role="group" aria-label="Instalação de origem" className={'grid gap-1.5 '+(hq.sources.length===1?'grid-cols-1':'grid-cols-2')}>
                  {hq.sources.map(source=><button key={source.id} type="button" disabled={isRolling} aria-pressed={hqSource?.id===source.id} onClick={()=>{setHqSourceId(source.id);setSkillDiceCount(source.value);setHqSpecial('');setHqAssignmentId('')}} className={'cosmic-dialog-choice min-h-11 border px-2 py-2 text-xs min-w-0 flex flex-col items-center justify-center gap-0.5 cursor-pointer '+(hqSource?.id===source.id?'bg-amber-500/15 text-amber-200 border-amber-400/40':'bg-white/5 text-white/60 border-white/10')}><span className="text-center break-words max-w-full">{source.name}</span><span className="font-mono font-semibold">{source.value}d10</span></button>)}
                </div>}
                {hqMode==='support'&&(hqAssignment?<select aria-label="Operador da estação" disabled={isRolling} className="w-full bg-[#100d19] border border-white/10 rounded-xl min-h-10 px-2 text-xs" value={hqAssignment.id} onChange={e=>setHqAssignmentId(e.target.value)}>{hqAssignments.map(a=><option key={a.id} value={a.id}>{a.operator}</option>)}</select>:<p className="text-xs text-amber-300">Ocupe uma estação desta instalação para realizar apoio.</p>)}
                {!!hqSpecs.length&&<select aria-label="Especialização" className="w-full bg-[#100d19] border border-white/10 rounded-xl min-h-10 px-2 text-xs" disabled={isRolling} value={hqSpecial} onChange={e=>setHqSpecial(e.target.value)}><option value="">Especialização —</option>{hqSpecs.map(x=><option key={x} value={x}>{x} (+1)</option>)}</select>}
                {hq.integrity!==0&&<div className="text-xs text-rose-300">Integridade {hq.integrity}</div>}
              </div>}
              {rollStage === 'config' && (
<SkillRollConfig rollModifier={rollModifier} setRollModifier={setRollModifier} numericModifier={numericModifier} setNumericModifier={setNumericModifier} isRolling={isRolling} themeColors={themeColors} onRoll={()=>{setRollStage('roll');executeSkillRoll(skillDiceCount)}} request={request} skillDiceCount={skillDiceCount} setSkillDiceCount={setSkillDiceCount} selectedAttribute={selectedAttribute} activeFocusStyle={activeFocusStyle} currentSelectedValue={currentSelectedValue} manaAdvantage={manaAdvantage} manaAdvantageStyle={manaAdvantageStyle} onClearManaAdvantage={()=>setManaAdvantage(null)} difficultyTarget={difficultyTarget} setDifficultyTarget={setDifficultyTarget} onPickAttribute={()=>setShowAttributePicker(true)} hideRollButton={Boolean(freeRoll)||Boolean(hq?.unavailableReason)}/>
              )}

              {rollStage === 'roll' && <SkillRollResults skillDiceCount={skillDiceCount} rollModifier={rollModifier} selectedAttribute={selectedAttribute} activeFocusStyle={activeFocusStyle} currentSelectedValue={currentSelectedValue} manaAdvantage={manaAdvantage} manaAdvantageStyle={manaAdvantageStyle} onClearManaAdvantage={()=>setManaAdvantage(null)} skillResults={skillResults} isRolling={isRolling} landedAnimationKey={landedAnimationKey} themeColors={themeColors} skillThemeStyle={focusColorStyles[currentTheme] || focusColorStyles.violet} numericModifier={numericModifier+fixedHQModifier} headquartersMode={hq?hqMode:undefined} difficultyTarget={difficultyTarget} setDifficultyTarget={setDifficultyTarget} onPickAttribute={()=>setShowAttributePicker(true)} onClearModifiers={()=>{setSelectedAttribute(null);setManaAdvantage(null);setNumericModifier(0)}} onConfigure={()=>setRollStage('config')} onRoll={()=>executeSkillRoll(skillDiceCount)}/>} 
            </div>
          )}
        </div>
        {freeRoll && bucketTab === 'roll' && rollStage === 'config' && request.type !== 'generic' && <div className="cosmic-dialog-footer shrink-0">
          <Button theme="amber" className="w-full" icon={<Dices size={16}/>} disabled={isRolling}
            onClick={() => { setRollStage('roll'); if(request.type === 'attribute') executeAttributeRoll(selectedDie); else executeSkillRoll(skillDiceCount); }}>Girar Dados</Button>
        </div>}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : null;
};


