import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, Dices, RotateCcw, CheckCircle2, XCircle, Zap, Plus, Calculator, Shield, Brain, Crown, SlidersHorizontal, ChevronRight } from 'lucide-react';
import { Attributes, SpiritusData, FocusConfig, ModifierCondition, GmModifier } from '../types';
import { StorageApi } from '../services/storageApi';
import { useModalLayer } from '../utils/modalStack';

export type DiceRollRequest = 
  | {
      type: 'attribute';
      name: string;
      value: number;
      theme: 'rose' | 'cyan' | 'emerald' | 'violet' | 'amber' | 'blue' | 'orange';
      gmBonus?: number;
      gmCondition?: ModifierCondition;
      gmReason?: string;
    }
  | {
      type: 'skill' | 'personality' | 'domain' | 'spiritus';
      name: string;
      dots: number;
      theme: 'rose' | 'cyan' | 'emerald' | 'violet' | 'amber' | 'blue' | 'orange';
      gmBonus?: number;
      gmCondition?: ModifierCondition;
      gmReason?: string;
    }
  | {
      type: 'damage';
      name: string;
      actionName?: string;
      formula: string;
      damageType: string;
      ap?: number;
      precision?: number;
      theme?: 'rose' | 'cyan' | 'emerald' | 'violet' | 'amber' | 'blue' | 'orange';
    };

type Props = {
  request: DiceRollRequest | null;
  onClose: () => void;
  attributes?: Attributes;
  spiritus?: SpiritusData;
  focusConfig?: FocusConfig;
  gmModifiers?: Record<string, GmModifier>;
  rollerIdentity?: {
    name: string;
    username?: string;
    color?: string;
    isGm?: boolean;
  };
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

export type RollModifier = 'normal' | 'vantagem' | 'desvantagem';

export const DiceRollerModal: React.FC<Props> = ({ request, onClose, attributes, spiritus, focusConfig, gmModifiers, rollerIdentity }) => {
  const [selectedDie, setSelectedDie] = useState<DieType>('d8');
  const [rollModifier, setRollModifier] = useState<RollModifier>('normal');
  const [numericModifier, setNumericModifier] = useState<number>(0);
  const [difficultyTarget, setDifficultyTarget] = useState<number>(10);
  const [isRolling, setIsRolling] = useState(false);
  const [landedAnimationKey, setLandedAnimationKey] = useState<number>(0);
  const [rollStage, setRollStage] = useState<'config' | 'roll'>('config');
  
  // Attribute Roll State
  type AttributeDieRoll = {
    val: number;
    isDiscarded: boolean;
  };
  const [attributeResult, setAttributeResult] = useState<number | null>(null);
  const [attributeRolls, setAttributeRolls] = useState<AttributeDieRoll[]>([]);

  // Skill Roll State
  type SkillDieRoll = {
    id: string;
    val: number;
    isExplosion: boolean;
    chainIndex: number;
    isDiscarded?: boolean;
    discardReason?: string;
  };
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
  const [showAttributePicker, setShowAttributePicker] = useState(false);

  const mainLayer = useModalLayer(Boolean(request), 65);
  const attrPickerLayer = useModalLayer(Boolean(request) && showAttributePicker, 75);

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

  // Initialize states when request changes (starts on Configuração stage; damage rolls immediately)
  useEffect(() => {
    if (!request) return;
    setSelectedAttribute(null);
    setShowAttributePicker(false);
    setAttributeResult(null);
    setAttributeRolls([]);
    setSkillResults([]);
    setNumericModifier(0);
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
      executeDamageRoll(request.formula);
    } else {
      const count = Math.max(1, request.dots);
      setSkillDiceCount(count);
    }
  }, [request]);

  // Helper to dynamically get current attribute value from the character sheet attributes (+ bônus GM)
  const getAttrValue = (category: string, code: string, defaultValue: number) => {
    if (!attributes && !spiritus) return defaultValue;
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

  const attributeGroups = [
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

  const currentSelectedValue = selectedAttribute 
    ? getAttrValue(selectedAttribute.category, selectedAttribute.code, selectedAttribute.value)
    : 0;

  const latestNumericModRef = useRef(numericModifier);
  latestNumericModRef.current = numericModifier;
  const latestDifficultyRef = useRef(difficultyTarget);
  latestDifficultyRef.current = difficultyTarget;
  const latestSelectedValueRef = useRef(currentSelectedValue);
  latestSelectedValueRef.current = currentSelectedValue;
  const latestSelectedAttrRef = useRef(selectedAttribute);
  latestSelectedAttrRef.current = selectedAttribute;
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
    setIsRolling(true);
    setAttributeResult(null);
    setAttributeRolls([]);

    const sides = DIE_SIDES[die];
    let counter = 0;
    const maxIterations = 14;

    const interval = setInterval(() => {
      setAttributeResult(Math.floor(Math.random() * sides) + 1);
      counter++;
      if (counter >= maxIterations) {
        clearInterval(interval);
        let keptVal = 1;
        let finalAttributeRolls: AttributeDieRoll[] = [];
        if (modifier === 'normal') {
          const finalVal = Math.floor(Math.random() * sides) + 1;
          keptVal = finalVal;
          finalAttributeRolls = [{ val: finalVal, isDiscarded: false }];
        } else {
          const val1 = Math.floor(Math.random() * sides) + 1;
          const val2 = Math.floor(Math.random() * sides) + 1;

          let discardedIndex: number;
          if (modifier === 'vantagem') {
            if (val1 < val2) {
              discardedIndex = 0;
              keptVal = val2;
            } else {
              discardedIndex = 1;
              keptVal = val1;
            }
          } else {
            if (val1 > val2) {
              discardedIndex = 0;
              keptVal = val2;
            } else {
              discardedIndex = 1;
              keptVal = val1;
            }
          }
          finalAttributeRolls = [
            { val: val1, isDiscarded: discardedIndex === 0 },
            { val: val2, isDiscarded: discardedIndex === 1 },
          ];
        }
        setAttributeResult(keptVal);
        setAttributeRolls(finalAttributeRolls);
        setIsRolling(false);
        setLandedAnimationKey(Date.now());

        if (request && request.type === 'attribute') {
          const gmBonus = ('gmBonus' in request && request.gmBonus) || 0;
          const numMod = latestNumericModRef.current;
          const totalMod = gmBonus + numMod;
          const effectiveTarget = request.value + totalMod;
          const isSuccess = keptVal <= effectiveTarget;
          const sumTotal = keptVal + effectiveTarget;
          void StorageApi.addRollToBucket({
            ...getRollerMeta(),
            rollKind: 'attribute',
            testTitle: request.name,
            formula: `${modifier === 'normal' ? '1' : '2'}${die}`,
            condition: modifier,
            modifier: totalMod,
            diceFaces: finalAttributeRolls.map((r) => ({ val: r.val, isDiscarded: r.isDiscarded })),
            totalValue: sumTotal,
            targetValue: effectiveTarget,
            outcomeLabel: isSuccess ? `Sucesso (${keptVal} ≤ ${effectiveTarget})` : `Falha (${keptVal} > ${effectiveTarget})`,
            outcomeTone: isSuccess ? 'emerald' : 'rose',
            details: `Soma ${sumTotal}`,
          });
        }
      }
    }, 30);
  };

  const executeSkillRoll = (baseCount: number, modifier: RollModifier = rollModifier) => {
    setIsRolling(true);
    setSkillResults([]);

    const hasExtraDie = modifier !== 'normal';
    const initialDiceCount = baseCount + (hasExtraDie ? 1 : 0);

    let counter = 0;
    const maxIterations = 15;

    const interval = setInterval(() => {
      // Efeito Slot Reel: troca rápida de números no mesmo lugar
      const fakeDice: SkillDieRoll[] = Array.from({ length: initialDiceCount }).map((_, i) => ({
        id: `slot-${i}`,
        val: Math.floor(Math.random() * 10) + 1,
        isExplosion: false,
        chainIndex: 0
      }));
      setSkillResults(fakeDice);
      counter++;

      if (counter >= maxIterations) {
        clearInterval(interval);

        // 1. Rola dados base
        const baseRolls: SkillDieRoll[] = [];
        for (let i = 0; i < initialDiceCount; i++) {
          baseRolls.push({
            id: `base-${i}`,
            val: Math.floor(Math.random() * 10) + 1,
            isExplosion: false,
            chainIndex: 0
          });
        }

        // 2. Aplica descarte se houver Vantagem ou Desvantagem
        if (modifier === 'vantagem') {
          // Descarta o menor dado
          let minVal = 11;
          let minIdx = -1;
          baseRolls.forEach((r, idx) => {
            if (r.val < minVal) {
              minVal = r.val;
              minIdx = idx;
            }
          });
          if (minIdx !== -1) {
            baseRolls[minIdx].isDiscarded = true;
            baseRolls[minIdx].discardReason = 'Menor descartado (Vantagem)';
          }
        } else if (modifier === 'desvantagem') {
          // Descarta o maior dado
          let maxVal = -1;
          let maxIdx = -1;
          baseRolls.forEach((r, idx) => {
            if (r.val > maxVal) {
              maxVal = r.val;
              maxIdx = idx;
            }
          });
          if (maxIdx !== -1) {
            baseRolls[maxIdx].isDiscarded = true;
            baseRolls[maxIdx].discardReason = 'Maior descartado (Desvantagem)';
          }
        }

        // 3. Explosão de 10 apenas para dados válidos (não descartados)
        const finalRolls: SkillDieRoll[] = [...baseRolls];
        const queue: { id: string; chainIndex: number }[] = [];

        baseRolls.forEach((die) => {
          if (!die.isDiscarded && die.val === 10) {
            queue.push({
              id: `exp-${die.id}-${Math.random().toString(36).substring(7)}`,
              chainIndex: 1
            });
          }
        });

        let totalExplosions = 0;
        const MAX_SAFETY = 50;

        while (queue.length > 0 && totalExplosions < MAX_SAFETY) {
          const item = queue.shift()!;
          totalExplosions++;
          const val = Math.floor(Math.random() * 10) + 1;
          finalRolls.push({
            id: item.id,
            val,
            isExplosion: true,
            chainIndex: item.chainIndex,
            isDiscarded: false
          });

          // 10 Explodes ad infinitum!
          if (val === 10) {
            queue.push({
              id: `exp-${item.id}-${Math.random().toString(36).substring(7)}`,
              chainIndex: item.chainIndex + 1
            });
          }
        }

        setSkillResults(finalRolls);
        setIsRolling(false);
        setLandedAnimationKey(Date.now());

        if (request && request.type !== 'attribute' && request.type !== 'damage') {
          const attrSum = latestSelectedValueRef.current;
          const attrInfo = latestSelectedAttrRef.current;
          const numMod = latestNumericModRef.current;
          const totalModifier = attrSum + numMod;
          const diffTarget = latestDifficultyRef.current;
          const activeDice = finalRolls.filter((d) => !d.isDiscarded);
          const grossHits = activeDice.filter((d) => d.val + totalModifier >= diffTarget).length;
          const baseOnes = activeDice.filter((d) => !d.isExplosion && d.val === 1).length;
          const netSuccesses = grossHits - baseOnes;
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
            ...getRollerMeta(),
            rollKind: request.type,
            testTitle: attrInfo ? `${request.name} + ${attrInfo.code}` : request.name,
            formula: `${initialDiceCount}d10`,
            condition: modifier,
            modifier: totalModifier,
            diceFaces: finalRolls.map((d) => ({
              val: d.val,
              isDiscarded: d.isDiscarded,
              isExplosion: d.isExplosion,
            })),
            netSuccesses,
            targetValue: diffTarget,
            outcomeLabel,
            outcomeTone,
            details: `Dif ${diffTarget}`,
          });
        }
      }
    }, 30);
  };

  const executeDamageRoll = (formula: string) => {
    setIsRolling(true);
    setDamageResults([]);

    const match = formula.toLowerCase().match(/(\d+)?d(\d+)/);
    const count = match && match[1] ? parseInt(match[1], 10) : 1;
    const sides = match && match[2] ? parseInt(match[2], 10) : 6;

    let counter = 0;
    const maxIterations = 15;

    const interval = setInterval(() => {
      // Efeito Slot Reel para Dano
      const fakeRolls: DamageDieResult[] = [];
      for (let i = 0; i < count; i++) {
        fakeRolls.push({
          dieIndex: i,
          sides,
          val: Math.floor(Math.random() * sides) + 1
        });
      }
      setDamageResults(fakeRolls);
      counter++;

      if (counter >= maxIterations) {
        clearInterval(interval);

        const rolls: DamageDieResult[] = [];
        for (let i = 0; i < count; i++) {
          rolls.push({
            dieIndex: i,
            sides,
            val: Math.floor(Math.random() * sides) + 1
          });
        }
        setDamageResults(rolls);
        setIsRolling(false);
        setLandedAnimationKey(Date.now());

        if (request && request.type === 'damage') {
          const totalDmg = rolls.reduce((acc, d) => acc + d.val, 0);
          void StorageApi.addRollToBucket({
            ...getRollerMeta(),
            rollKind: 'damage',
            testTitle: `${request.name}${request.actionName ? ` · ${request.actionName}` : ''}`,
            formula,
            diceFaces: rolls.map((r) => ({ val: r.val })),
            totalValue: totalDmg,
            outcomeLabel: `${totalDmg} Dano`,
            outcomeTone: 'amber',
            details: request.damageType?.toUpperCase(),
          });
        }
      }
    }, 30);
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
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200"
      style={{ zIndex: mainLayer.zIndex }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) handleBackdropDismiss();
      }}
      onMouseDown={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) handleBackdropDismiss();
      }}
    >
      <div 
        className={`bg-[#050508] border border-white/10 rounded-[2rem] w-full max-w-lg max-h-[90dvh] shadow-[0_20px_60px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col relative transition-all duration-200 animate-in fade-in zoom-in-95 duration-200 ease-out ${
          showAttributePicker ? 'min-h-[540px]' : ''
        }`}
        onClick={e => e.stopPropagation()}
        onMouseDown={e => e.stopPropagation()}
      >
        {/* Pop-up Resumo dos Atributos (camada superior interna) */}
        {showAttributePicker && (
          <div className="absolute inset-0 z-40 bg-[#050508]/95 backdrop-blur-2xl p-5 sm:p-6 flex flex-col justify-between overflow-y-auto overscroll-contain animate-in fade-in zoom-in-95 duration-200 custom-scrollbar">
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
                    <p className="text-[11px] text-white/50">Selecione o atributo para somar a cada face rolada</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAttributePicker(false)}
                  className="w-7 h-7 rounded-full bg-white/5 hover:bg-white/15 text-white/60 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Pop-up Attributes Grid (Igual aos atributos da ficha por foco) */}
              <div className="flex flex-col gap-3">
                {attributeGroups.map(group => {
                  const FocusIcon = group.icon;
                  return (
                    <div 
                      key={group.category} 
                      className={`p-3 rounded-2xl border bg-gradient-to-r ${group.containerStyle} flex flex-col gap-2 transition-all`}
                    >
                      {/* Focus Header with Aesthetic Branding */}
                      <div className="flex items-center justify-between px-0.5">
                        <div className="flex items-center gap-2">
                          <div className={`w-5 h-5 rounded-lg border flex items-center justify-center ${group.badgeStyle}`}>
                            <FocusIcon size={12} />
                          </div>
                          <span className={`text-[11px] font-black uppercase tracking-wider ${group.titleColor}`}>
                            {group.focusName}
                          </span>
                          {'focusBadge' in group && (
                            <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-white/10 text-white/80 border border-white/10">
                              {(group as any).focusBadge}
                            </span>
                          )}
                        </div>
                        <span className={`text-[9px] uppercase tracking-widest font-mono px-2 py-0.5 rounded-full border ${group.tagStyle}`}>
                          {group.tag}
                        </span>
                      </div>

                      {/* Linha única com os 4 atributos do foco */}
                      <div className="grid grid-cols-4 gap-2">
                        {group.items.map(item => {
                          const isSelected = selectedAttribute?.code === item.code;
                          return (
                            <button
                              key={item.code}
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
                              title={`${item.name} (${item.code}): ${item.value}`}
                            >
                              <span className="text-[11px] font-black tracking-wider uppercase">
                                {item.code}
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
              {selectedAttribute ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAttribute(null);
                    setShowAttributePicker(false);
                  }}
                  className="text-xs text-rose-400 hover:text-rose-300 font-medium px-3 py-1.5 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  Remover Atributo
                </button>
              ) : <div />}

              <button
                type="button"
                onClick={() => setShowAttributePicker(false)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        )}

        {/* Header */}
        <div className={`px-5 py-3.5 border-b border-white/5 bg-gradient-to-r ${themeColors.bgGlow} to-transparent relative flex items-center justify-between shrink-0`}>
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl border ${themeColors.border} ${themeColors.bgGlow} flex items-center justify-center ${themeColors.glow}`}>
              <Dices size={18} className={themeColors.text} />
            </div>
            <div>
              <span className="text-[10px] tracking-widest uppercase font-semibold text-white/50 block">
                {request.type === 'attribute' 
                  ? 'Atributo' 
                  : request.type === 'personality' 
                    ? 'Personalidade' 
                    : request.type === 'domain'
                      ? 'Domínio Elemental'
                      : request.type === 'damage'
                        ? `Dano • ${request.actionName || 'Balanço'}`
                        : 'Perícia'}
              </span>
              <h3 className={`font-bold text-base sm:text-lg text-white flex items-center gap-2 ${themeColors.text} drop-shadow-[0_0_8px_currentColor]`}>
                {request.name}
              </h3>
            </div>
          </div>

          <button 
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Barra de Etapas: Configuração > Rolar (para Atributo e Perícia/Domínio/Personalidade/Spiritus) */}
        {request.type !== 'damage' && (
          <div className="px-4 sm:px-5 py-2 border-b border-white/10 bg-black/45 flex items-center gap-2 shrink-0 text-[11px]">
            <button
              type="button"
              onClick={() => setRollStage('config')}
              className={`min-h-[34px] px-3 py-1 rounded-xl border font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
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
              onClick={() => setRollStage('roll')}
              className={`min-h-[34px] px-3 py-1 rounded-xl border font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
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
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar p-4 sm:p-5 flex flex-col gap-4">
          {request.type === 'attribute' ? (
            /* ATRIBUTO ROLL UI (2 ETAPAS: CONFIGURAÇÃO > ROLAR) */
            <div className="flex flex-col gap-3.5">
              {rollStage === 'config' && (
                <>
                  {/* Condição: Normal | Vantagem | Desvantagem */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">
                      Condição do Teste
                    </span>
                    <div className="grid grid-cols-3 gap-1.5 p-1 bg-black/40 border border-white/10 rounded-xl">
                      <button
                        type="button"
                        onClick={() => setRollModifier('normal')}
                        className={`min-h-[38px] py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          rollModifier === 'normal'
                            ? 'bg-white/15 text-white shadow-xs'
                            : 'text-white/50 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        Normal
                      </button>
                      <button
                        type="button"
                        onClick={() => setRollModifier('vantagem')}
                        className={`min-h-[38px] py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${
                          rollModifier === 'vantagem'
                            ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.3)]'
                            : 'text-white/50 hover:text-emerald-300 hover:bg-emerald-500/5'
                        }`}
                        title="Rola 2 dados e descarta o menor"
                      >
                        Vantagem
                      </button>
                      <button
                        type="button"
                        onClick={() => setRollModifier('desvantagem')}
                        className={`min-h-[38px] py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${
                          rollModifier === 'desvantagem'
                            ? 'bg-rose-500/20 border border-rose-500/40 text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.3)]'
                            : 'text-white/50 hover:text-rose-300 hover:bg-rose-500/5'
                        }`}
                        title="Rola 2 dados e descarta o maior"
                      >
                        Desvantagem
                      </button>
                    </div>
                  </div>

                  {/* Modificador Numérico */}
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">
                        Modificador
                      </span>
                      <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-lg border ${
                        numericModifier === 0
                          ? 'bg-white/5 border-white/10 text-white/50'
                          : numericModifier > 0
                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                            : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                      }`}>
                        {numericModifier > 0 ? `+${numericModifier}` : numericModifier}
                      </span>
                    </div>
                    <div className="grid grid-cols-7 gap-1 p-1 bg-black/40 border border-white/10 rounded-xl">
                      {[-5, -3, -1, 0, 1, 3, 5].map((mod) => (
                        <button
                          key={mod}
                          type="button"
                          onClick={() => setNumericModifier(prev => mod === 0 ? 0 : prev + mod)}
                          className={`min-h-[36px] py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center active:scale-95 border ${
                            mod === 0
                              ? 'bg-white/5 border-white/10 text-white/60 hover:text-white hover:bg-white/15 hover:border-white/20'
                              : mod > 0
                                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300 hover:bg-emerald-500/25 hover:border-emerald-500/50 hover:text-white'
                                : 'bg-rose-500/10 border-rose-500/25 text-rose-300 hover:bg-rose-500/25 hover:border-rose-500/50 hover:text-white'
                          }`}
                          title={mod === 0 ? 'Zerar modificador' : `Somar ${mod > 0 ? `+${mod}` : mod} ao modificador`}
                        >
                          {mod > 0 ? `+${mod}` : mod}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dificuldade: todos os 6 dados na mesma linha */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">
                      Dificuldade
                    </span>
                    <div className="grid grid-cols-6 gap-1.5">
                      {(['d4', 'd6', 'd8', 'd10', 'd12', 'd20'] as DieType[]).map((die) => (
                        <button
                          key={die}
                          type="button"
                          disabled={isRolling}
                          onClick={() => setSelectedDie(die)}
                          className={`min-h-[40px] flex items-center justify-center py-2 px-1 rounded-xl border transition-all cursor-pointer ${
                            selectedDie === die
                              ? `${themeColors.bgGlow} ${themeColors.border} ${themeColors.text} ${themeColors.glow}`
                              : 'bg-white/[0.02] border-white/5 text-white/60 hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          <span className="font-bold text-xs sm:text-sm uppercase font-mono">{die}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Resumo de Configuração */}
                  {(() => {
                    const gmBonus = ('gmBonus' in request && request.gmBonus) || 0;
                    return (
                      <div className="flex flex-col items-center justify-center py-3 px-4 bg-white/[0.015] border border-white/5 rounded-2xl gap-1.5">
                        <div className="flex flex-wrap items-center justify-center gap-2 font-mono">
                          <span className="text-[10px] tracking-widest uppercase text-white/55 font-semibold">
                            {selectedDie.toUpperCase()} ·{' '}
                            <span
                              className={
                                rollModifier === 'vantagem'
                                  ? 'text-emerald-300 font-bold'
                                  : rollModifier === 'desvantagem'
                                  ? 'text-rose-300 font-bold'
                                  : 'text-white/75'
                              }
                            >
                              {rollModifier === 'vantagem'
                                ? 'Vantagem'
                                : rollModifier === 'desvantagem'
                                ? 'Desvantagem'
                                : 'Normal'}
                            </span>
                          </span>
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                              numericModifier === 0
                                ? 'bg-white/5 border-white/10 text-white/50'
                                : numericModifier > 0
                                ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                                : 'bg-rose-500/15 border-rose-400/50 text-rose-300'
                            }`}
                          >
                            Mod {numericModifier > 0 ? `+${numericModifier}` : numericModifier}
                          </span>
                          {gmBonus !== 0 && (
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                              gmBonus > 0 ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300' : 'bg-rose-500/20 border-rose-400 text-rose-300'
                            }`}>
                              GM {gmBonus > 0 ? `+${gmBonus}` : gmBonus}
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-white/60 font-medium">
                          Pronto para rolar {rollModifier !== 'normal' ? `2${selectedDie}` : `1${selectedDie}`}
                        </span>
                      </div>
                    );
                  })()}

                  <button
                    type="button"
                    disabled={isRolling}
                    onClick={() => {
                      setRollStage('roll');
                      executeAttributeRoll(selectedDie);
                    }}
                    className={`w-full min-h-[46px] py-3 rounded-xl border font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer ${themeColors.border} ${themeColors.bgGlow} ${themeColors.text} ${themeColors.glow} hover:brightness-125`}
                  >
                    <Dices size={15} />
                    <span>Girar Dados</span>
                  </button>
                </>
              )}

              {rollStage === 'roll' && (() => {
                const gmBonus = ('gmBonus' in request && request.gmBonus) || 0;
                const effectiveTarget = request.value + gmBonus + numericModifier;
                const isSuccess = attributeResult !== null && attributeResult <= effectiveTarget;
                const sumTotal = attributeResult !== null ? (attributeResult + request.value + gmBonus + numericModifier) : 0;

                return (
                  <>
                    <div className="flex flex-col items-center justify-center py-4 px-4 bg-white/[0.015] border border-white/5 rounded-2xl relative overflow-hidden min-h-[190px]">
                      <div className="flex flex-wrap items-center justify-center gap-2 mb-2 font-mono">
                        <span className="text-[10px] tracking-widest uppercase text-white/55 font-semibold">
                          {selectedDie.toUpperCase()} ·{' '}
                          <span
                            className={
                              rollModifier === 'vantagem'
                                ? 'text-emerald-300 font-bold'
                                : rollModifier === 'desvantagem'
                                ? 'text-rose-300 font-bold'
                                : 'text-white/75'
                            }
                          >
                            {rollModifier === 'vantagem'
                              ? 'Vantagem'
                              : rollModifier === 'desvantagem'
                              ? 'Desvantagem'
                              : 'Normal'}
                          </span>
                        </span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                            numericModifier === 0
                              ? 'bg-white/5 border-white/10 text-white/50'
                              : numericModifier > 0
                              ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                              : 'bg-rose-500/15 border-rose-400/50 text-rose-300'
                          }`}
                        >
                          Mod {numericModifier > 0 ? `+${numericModifier}` : numericModifier}
                        </span>
                        {gmBonus !== 0 && (
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                            gmBonus > 0 ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300' : 'bg-rose-500/20 border-rose-400 text-rose-300'
                          }`}>
                            GM {gmBonus > 0 ? `+${gmBonus}` : gmBonus}
                          </span>
                        )}
                      </div>

                      {attributeResult === null && !isRolling ? (
                        <div className="flex items-center justify-center py-3 gap-3 text-center">
                          <div className={`w-10 h-10 rounded-xl border ${themeColors.border} ${themeColors.bgGlow} flex items-center justify-center shrink-0`}>
                            <Dices size={20} className={themeColors.text} />
                          </div>
                          <span className="text-xs text-white/60 font-medium">
                            Pronto para rolar {rollModifier !== 'normal' ? `2${selectedDie}` : `1${selectedDie}`}
                          </span>
                        </div>
                      ) : (
                        <>
                          {!isRolling && attributeRolls.length > 1 && (
                            <div className="flex items-center gap-2 mb-1.5 bg-black/30 px-2.5 py-1 rounded-xl border border-white/5">
                              <span className="text-[10px] uppercase font-bold text-white/40">Dados:</span>
                              {attributeRolls.map((d, i) => (
                                <span
                                  key={i}
                                  className={`px-2 py-0.5 rounded-lg border text-xs font-mono font-bold ${
                                    d.isDiscarded
                                      ? 'line-through opacity-40 bg-rose-950/40 border-rose-500/30 text-rose-300'
                                      : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                                  }`}
                                >
                                  {d.val}
                                </span>
                              ))}
                            </div>
                          )}

                          <div 
                            key={landedAnimationKey || 'attr-res'}
                            className={`relative flex items-center justify-center my-1 ${!isRolling && landedAnimationKey > 0 ? 'animate-shake-impact' : ''}`}
                          >
                            <div className={`text-5xl font-light font-mono tabular-nums tracking-tight transition-transform ${isRolling ? 'scale-110 opacity-70 blur-xs font-bold' : 'scale-100'} ${
                              isSuccess
                                ? 'text-emerald-400 drop-shadow-[0_0_20px_rgba(52,211,153,0.6)] font-normal' 
                                : 'text-rose-400 drop-shadow-[0_0_20px_rgba(244,63,94,0.6)] font-normal'
                            }`}>
                              {attributeResult !== null ? attributeResult : '-'}
                            </div>
                          </div>

                          {!isRolling && attributeResult !== null && (
                            <div className="mt-1.5 flex flex-col items-center gap-1.5 animate-in zoom-in-95 duration-200 w-full max-w-sm">
                              <div className="w-full bg-black/50 border border-white/10 rounded-xl px-3 py-1.5 flex items-center justify-center gap-1.5 font-mono tabular-nums text-xs font-bold text-white flex-wrap">
                                <span className="text-white/80">{attributeResult}</span>
                                <span className="text-white/40">+</span>
                                <span className={themeColors.text}>{request.value} ({request.name})</span>
                                {gmBonus !== 0 && (
                                  <>
                                    <span className="text-white/40">+</span>
                                    <span className={gmBonus > 0 ? 'text-emerald-300' : 'text-rose-300'}>
                                      {gmBonus > 0 ? `+${gmBonus}` : gmBonus}
                                    </span>
                                  </>
                                )}
                                {numericModifier !== 0 && (
                                  <>
                                    <span className="text-white/40">+</span>
                                    <span className={numericModifier > 0 ? 'text-emerald-300' : 'text-rose-300'}>
                                      {numericModifier > 0 ? `+${numericModifier}` : numericModifier}
                                    </span>
                                  </>
                                )}
                                <span className="text-white/40">=</span>
                                <span className="text-sm px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-400 text-amber-300">
                                  {sumTotal}
                                </span>
                              </div>

                              {isSuccess ? (
                                <div className="flex items-center gap-1.5 text-emerald-400 font-bold uppercase tracking-wider text-[11px] bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
                                  <CheckCircle2 size={13} />
                                  Sucesso ({attributeResult} ≤ {effectiveTarget})
                                </div>
                              ) : (
                                <div className="flex items-center gap-1.5 text-rose-400 font-bold uppercase tracking-wider text-[11px] bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/30">
                                  <XCircle size={13} />
                                  Falha ({attributeResult} &gt; {effectiveTarget})
                                </div>
                              )}
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={isRolling}
                        onClick={() => setRollStage('config')}
                        className="min-h-[44px] py-3 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/10 text-white/80 font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <SlidersHorizontal size={14} />
                        <span>Configuração</span>
                      </button>

                      <button
                        type="button"
                        disabled={isRolling}
                        onClick={() => executeAttributeRoll(selectedDie)}
                        className={`min-h-[44px] py-3 rounded-xl border font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer ${
                          isRolling 
                            ? 'opacity-50 cursor-not-allowed border-white/10 text-white/40' 
                            : `${themeColors.border} ${themeColors.bgGlow} ${themeColors.text} ${themeColors.glow} hover:brightness-125`
                        }`}
                      >
                        <RotateCcw size={14} className={isRolling ? 'animate-spin' : ''} />
                        <span>Girar Dados</span>
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          ) : request.type === 'damage' ? (
            /* DAMAGE ROLL UI */
            <div className="flex flex-col gap-5">
              {/* Formula and type badge */}
              <div className="flex items-center justify-between bg-white/[0.02] border border-white/5 rounded-xl p-3 text-xs">
                <span className="text-white/60">Fórmula do Ataque:</span>
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-amber-400 font-bold text-sm bg-amber-500/10 px-2.5 py-0.5 rounded border border-amber-500/20">
                    {request.formula}
                  </span>
                  <span className="text-white/50 uppercase text-[10px] font-semibold">
                    {request.damageType === 'cor' ? 'Cortante' : request.damageType === 'per' ? 'Perfurante' : request.damageType === 'esm' ? 'Esmagamento' : request.damageType}
                  </span>
                </div>
              </div>

              {/* Main Result Display */}
              <div className="bg-black/30 border border-white/5 rounded-2xl p-6 flex flex-col items-center justify-center min-h-[160px] relative overflow-hidden">
                <div className="absolute inset-0 bg-radial from-amber-500/10 via-transparent to-transparent pointer-events-none" />
                
                {damageResults.length === 0 ? (
                  <div className="text-center py-4">
                    <span className="text-xs uppercase tracking-widest text-white/40 block mb-1">Aguardando golpe</span>
                    <span className="text-xl font-mono text-white/60 font-bold">Rolar Dano</span>
                  </div>
                ) : (
                  <div 
                    key={landedAnimationKey || 'dmg-res'}
                    className={`flex flex-col items-center gap-3 relative z-10 ${!isRolling && landedAnimationKey > 0 ? 'animate-shake-impact' : ''}`}
                  >
                    <div className="flex items-center justify-center">
                      <span className={`text-6xl font-black tracking-tight font-mono ${isRolling ? 'scale-110 opacity-70 blur-xs' : 'scale-100'} text-amber-400 drop-shadow-[0_0_25px_rgba(245,158,11,0.6)]`}>
                        {damageResults.reduce((acc, d) => acc + d.val, 0)}
                      </span>
                    </div>

                    {/* Individual dice if more than 1 */}
                    {damageResults.length > 1 && (
                      <div className="flex items-center gap-2 text-xs font-mono text-white/60">
                        <span>Faces:</span>
                        {damageResults.map((d, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-white font-bold">
                            {d.val}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Combat Properties Badges: AP & Precision */}
                    <div className="flex items-center gap-3 pt-2">
                      <div className="flex items-center gap-1.5 text-xs bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 px-3 py-1 rounded-full">
                        <span className="text-[10px] uppercase tracking-wider font-bold">AP:</span>
                        <span className="font-mono font-bold">{request.ap ?? 0}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-3 py-1 rounded-full">
                        <span className="text-[10px] uppercase tracking-wider font-bold">Precisão:</span>
                        <span className="font-mono font-bold">+{request.precision ?? 0}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Button */}
              <button
                type="button"
                disabled={isRolling}
                onClick={() => executeDamageRoll(request.formula)}
                className={`w-full min-h-[46px] py-3.5 rounded-xl border font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  isRolling 
                    ? 'opacity-50 cursor-not-allowed border-white/10 text-white/40' 
                    : damageResults.length === 0
                      ? `${themeColors.border} ${themeColors.bgGlow} ${themeColors.text} ${themeColors.glow} hover:brightness-125`
                      : 'bg-white/5 border-white/10 hover:bg-white/10 text-white hover:border-white/20'
                }`}
              >
                <RotateCcw size={15} className={isRolling ? 'animate-spin' : ''} />
                {damageResults.length === 0 ? `Rolar Dano (${request.formula})` : `Rolar Novamente (${request.formula})`}
              </button>
            </div>
          ) : (
            /* PERÍCIA ROLL UI (2 ETAPAS: CONFIGURAÇÃO > ROLAR) */
            <div className="flex flex-col gap-4">
              {rollStage === 'config' && (
                <>
                  {/* Seletor de Condição: Normal, Vantagem, Desvantagem (sem auto-rolagem) */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">
                        Condição do Teste:
                      </span>
                      {request.type === 'skill' && request.dots === 0 && (
                        <span className="text-[10px] font-bold text-rose-400 bg-rose-500/10 border border-rose-500/25 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <span>Perícia 0</span>
                          <span className="text-rose-300/80 font-normal">➔ Auto Desvantagem</span>
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 p-1 bg-black/40 border border-white/10 rounded-xl">
                      <button
                        type="button"
                        onClick={() => setRollModifier('normal')}
                        className={`min-h-[38px] py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          rollModifier === 'normal'
                            ? 'bg-white/15 text-white shadow-xs'
                            : 'text-white/50 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        Normal
                      </button>
                      <button
                        type="button"
                        onClick={() => setRollModifier('vantagem')}
                        className={`min-h-[38px] py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${
                          rollModifier === 'vantagem'
                            ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.3)]'
                            : 'text-white/50 hover:text-emerald-300 hover:bg-emerald-500/5'
                        }`}
                        title="Rola +1 dado e descarta o menor resultado"
                      >
                        Vantagem
                      </button>
                      <button
                        type="button"
                        onClick={() => setRollModifier('desvantagem')}
                        className={`min-h-[38px] py-1.5 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center ${
                          rollModifier === 'desvantagem'
                            ? 'bg-rose-500/20 border border-rose-500/40 text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.3)]'
                            : 'text-white/50 hover:text-rose-300 hover:bg-rose-500/5'
                        }`}
                        title="Rola +1 dado e descarta o maior resultado"
                      >
                        Desvantagem
                      </button>
                    </div>
                  </div>

                  {/* Modificador Numérico: 7 botões (-5, -3, -1, 0, +1, +3, +5) */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">
                        Modificador:
                      </span>
                      <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-lg border ${
                        numericModifier === 0
                          ? 'bg-white/5 border-white/10 text-white/50'
                          : numericModifier > 0
                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.2)]'
                            : 'bg-rose-500/15 border-rose-500/30 text-rose-300 shadow-[0_0_8px_rgba(244,63,94,0.2)]'
                      }`}>
                        {numericModifier > 0 ? `+${numericModifier}` : numericModifier}
                      </span>
                    </div>
                    <div className="grid grid-cols-7 gap-1 p-1 bg-black/40 border border-white/10 rounded-xl">
                      {[-5, -3, -1, 0, 1, 3, 5].map((mod) => (
                        <button
                          key={mod}
                          type="button"
                          onClick={() => setNumericModifier(prev => mod === 0 ? 0 : prev + mod)}
                          className={`min-h-[36px] py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center justify-center active:scale-95 border ${
                            mod === 0
                              ? 'bg-white/5 border-white/10 text-white/60 hover:text-white hover:bg-white/15 hover:border-white/20'
                              : mod > 0
                                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300 hover:bg-emerald-500/25 hover:border-emerald-500/50 hover:text-white'
                                : 'bg-rose-500/10 border-rose-500/25 text-rose-300 hover:bg-rose-500/25 hover:border-rose-500/50 hover:text-white'
                          }`}
                          title={mod === 0 ? 'Zerar modificador' : `Somar ${mod > 0 ? `+${mod}` : mod} ao modificador`}
                        >
                          {mod > 0 ? `+${mod}` : mod}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Total a rolar (sem Quantidade de Dados Base e sem auto-rolar) */}
                  <div className="flex items-center justify-between gap-2 bg-white/[0.02] border border-white/5 rounded-xl p-3 text-xs">
                    <div className="text-[11px] text-white/65 font-medium min-w-0">
                      Total a rolar:{' '}
                      <strong className="text-white font-mono">
                        {skillDiceCount + (rollModifier !== 'normal' ? 1 : 0)}d10
                      </strong>
                      {rollModifier !== 'normal' && (
                        <span className="text-[10px] text-white/45 ml-1">
                          ({skillDiceCount}d10 + 1d10 {rollModifier === 'vantagem' ? 'Vantagem' : 'Desvantagem'})
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSkillDiceCount(prev => Math.max(1, prev - 1))}
                        className="w-7 h-7 rounded-md bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/70 cursor-pointer"
                      >
                        -
                      </button>
                      <span className={`text-sm font-bold font-mono ${themeColors.text} px-1.5`}>
                        {skillDiceCount}d10
                      </span>
                      <button
                        type="button"
                        onClick={() => setSkillDiceCount(prev => prev + 1)}
                        className="w-7 h-7 rounded-md bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/70 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* + ATRIBUTO & Dificuldade */}
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-white/[0.02] border border-white/5 rounded-xl p-3">
                    <button
                      type="button"
                      onClick={() => setShowAttributePicker(true)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold tracking-wider uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
                        selectedAttribute && activeFocusStyle
                          ? activeFocusStyle.btnActive
                          : 'bg-white/5 border-white/10 hover:bg-white/10 text-white/85 hover:text-white hover:border-white/20'
                      }`}
                      title={selectedAttribute ? `Atributo: ${selectedAttribute.name} (+${currentSelectedValue}). Clique para trocar` : 'Escolher um atributo para somar às faces'}
                    >
                      <Plus size={13} className={selectedAttribute && activeFocusStyle ? activeFocusStyle.plusIcon : 'text-white/70'} />
                      <span>{selectedAttribute ? `${selectedAttribute.name} (+${currentSelectedValue})` : 'ATRIBUTO'}</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] uppercase tracking-wider text-white/50 font-bold">Dif:</span>
                      <div className="flex items-center gap-1 bg-black/40 border border-white/10 rounded-lg px-1.5 py-1">
                        <button
                          type="button"
                          onClick={() => setDifficultyTarget(d => Math.max(2, d - 1))}
                          className="w-5 h-5 rounded hover:bg-white/10 text-white/70 text-xs font-bold leading-none cursor-pointer"
                        >
                          -
                        </button>
                        <span className="text-xs font-mono font-bold text-amber-300 w-6 text-center">{difficultyTarget}</span>
                        <button
                          type="button"
                          onClick={() => setDifficultyTarget(d => Math.min(30, d + 1))}
                          className="w-5 h-5 rounded hover:bg-white/10 text-white/70 text-xs font-bold leading-none cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* CTA Girar Dados -> vai para Etapa Rolar */}
                  {(() => {
                    const totalRollDice = skillDiceCount + (rollModifier !== 'normal' ? 1 : 0);
                    const modTag = rollModifier === 'vantagem' ? ' • Vantagem' : rollModifier === 'desvantagem' ? ' • Desvantagem' : '';
                    const numModTag = numericModifier !== 0 ? ` [${numericModifier > 0 ? `+${numericModifier}` : numericModifier}]` : '';
                    return (
                      <button
                        type="button"
                        disabled={isRolling}
                        onClick={() => {
                          setRollStage('roll');
                          executeSkillRoll(skillDiceCount);
                        }}
                        className={`w-full min-h-[46px] py-3.5 rounded-xl border font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer ${themeColors.border} ${themeColors.bgGlow} ${themeColors.text} ${themeColors.glow} hover:brightness-125`}
                      >
                        <Dices size={15} />
                        <span>Girar Dados ({totalRollDice}d10{modTag}{numModTag})</span>
                      </button>
                    );
                  })()}
                </>
              )}

              {rollStage === 'roll' && (
                <>
                  {/* Cabeçalho rápido do Resultado + + ATRIBUTO */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">
                        Resultado dos dados
                      </span>
                      <span className="text-[11px] font-mono text-white/60">
                        Total a rolar: <strong className="text-white">{skillDiceCount + (rollModifier !== 'normal' ? 1 : 0)}d10</strong>
                        {rollModifier !== 'normal' ? ` (${rollModifier === 'vantagem' ? 'Vantagem' : 'Desvantagem'})` : ''}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowAttributePicker(true)}
                      className={`min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl border text-[11px] sm:text-xs font-bold tracking-wider uppercase transition-all flex items-center gap-1.5 cursor-pointer ${
                        selectedAttribute && activeFocusStyle
                          ? activeFocusStyle.btnActive
                          : 'bg-white/5 border-white/10 hover:bg-white/10 text-white/80 hover:text-white hover:border-white/20'
                      }`}
                      title={selectedAttribute ? `Atributo: ${selectedAttribute.name} (+${currentSelectedValue}). Clique para trocar` : 'Escolher um atributo para somar às faces'}
                    >
                      <Plus size={13} className={selectedAttribute && activeFocusStyle ? activeFocusStyle.plusIcon : 'text-white/60'} />
                      <span>{selectedAttribute ? `${selectedAttribute.name} (+${currentSelectedValue})` : 'ATRIBUTO'}</span>
                    </button>
                  </div>

                  {/* Rolled Dice Faces or Empty Waiting State */}
                  {skillResults.length === 0 && !isRolling ? (
                    <div className="p-8 bg-white/[0.01] border border-white/5 border-dashed rounded-2xl flex flex-col items-center justify-center gap-2.5 text-center">
                      <div className={`w-12 h-12 rounded-2xl border ${themeColors.border} ${themeColors.bgGlow} flex items-center justify-center ${themeColors.text}`}>
                        <Dices size={24} />
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-white/70 block">Aguardando Rolagem</span>
                        <span className="text-[10px] text-white/40">
                          Clique em "Girar Dados" abaixo para rolar {skillDiceCount + (rollModifier !== 'normal' ? 1 : 0)}d10
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div 
                      key={landedAnimationKey || 'skill-res'}
                      className={`p-4 bg-white/[0.01] border border-white/5 rounded-2xl max-h-48 overflow-y-auto flex flex-wrap gap-2 items-center justify-start custom-scrollbar ${!isRolling && landedAnimationKey > 0 ? 'animate-shake-impact' : ''}`}
                    >
                      {isRolling ? (
                        <div className="w-full py-8 text-center text-white/40 text-xs tracking-widest uppercase animate-pulse">
                          Rolando dados com explosão...
                        </div>
                      ) : skillResults.map((die, idx) => (
                        <div
                          key={die.id + idx}
                          className={`relative px-3 py-2 rounded-xl border flex flex-col items-center justify-center gap-0.5 transition-all ${
                            die.isDiscarded
                              ? 'opacity-40 border-dashed border-rose-500/50 bg-rose-950/20 text-rose-300'
                              : die.val === 10
                                ? 'bg-amber-500/20 border-amber-400/80 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.5)] font-bold'
                                : die.isExplosion
                                  ? 'bg-white/10 border-white/20 text-white font-medium'
                                  : 'bg-white/[0.03] border-white/10 text-slate-300 font-light'
                          }`}
                        >
                          <div className="flex items-center gap-1">
                            <span className={`text-base ${die.isDiscarded ? 'line-through' : ''}`}>{die.val}</span>
                            {!die.isDiscarded && die.val === 10 && (
                              <Zap size={12} className="text-amber-400 animate-bounce" />
                            )}
                            {!die.isDiscarded && die.isExplosion && die.val !== 10 && (
                              <span className="text-[8px] uppercase tracking-tighter text-white/40">+d10</span>
                            )}
                          </div>
                          {die.isDiscarded && (
                            <span className="text-[8px] uppercase tracking-tight text-rose-400 font-semibold no-underline">
                              {rollModifier === 'vantagem' ? 'menor desc.' : 'maior desc.'}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Nova Linha: Resultado da soma de cada face separadamente + contagem de sucessos */}
                  {skillResults.length > 0 && !isRolling && (() => {
                    const totalModifier = currentSelectedValue + numericModifier;
                    const skillThemeStyle = focusColorStyles[currentTheme] || focusColorStyles.violet;
                    const displayStyle = skillThemeStyle;
                    const activeDice = skillResults.filter(die => !die.isDiscarded);
                    const grossHits = activeDice.filter(d => (d.val + totalModifier) >= difficultyTarget).length;
                    const baseOnes = activeDice.filter(d => !d.isExplosion && d.val === 1).length;
                    const netSuccesses = grossHits - baseOnes;
                    const precisionBonus =
                      netSuccesses <= 3 ? 0 : netSuccesses === 4 ? 1 : netSuccesses === 5 ? 2 : netSuccesses === 6 ? 3 : 3 + (netSuccesses - 6);

                    let labelText = '';
                    if (selectedAttribute && numericModifier !== 0) {
                      labelText = `Faces + ${selectedAttribute.name} (+${currentSelectedValue}) ${numericModifier > 0 ? `+ Mod (+${numericModifier})` : `- Mod (${Math.abs(numericModifier)})`} (= ${totalModifier >= 0 ? `+${totalModifier}` : totalModifier}):`;
                    } else if (selectedAttribute) {
                      labelText = `Faces + ${selectedAttribute.name} (+${currentSelectedValue}):`;
                    } else if (numericModifier !== 0) {
                      labelText = `Faces + Modificador (${numericModifier > 0 ? `+${numericModifier}` : numericModifier}):`;
                    } else {
                      labelText = `Faces vs Dificuldade ${difficultyTarget}:`;
                    }

                    return (
                      <div className={`flex flex-col gap-2 p-3.5 border rounded-2xl animate-in fade-in-50 slide-in-from-top-1 duration-200 ${displayStyle.sumBox}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className={`text-[10px] uppercase tracking-widest font-bold flex items-center gap-1 ${displayStyle.sumTitle}`}>
                            <Plus size={12} />
                            {labelText}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[9px] uppercase tracking-wider text-white/45 font-bold">Dif:</span>
                            <div className="flex items-center gap-1 bg-black/40 border border-white/10 rounded-lg px-1 py-0.5">
                              <button
                                type="button"
                                onClick={() => setDifficultyTarget(d => Math.max(2, d - 1))}
                                className="w-5 h-5 rounded hover:bg-white/10 text-white/70 text-xs font-bold leading-none cursor-pointer"
                              >
                                -
                              </button>
                              <span className="text-xs font-mono font-bold text-amber-300 w-5 text-center">{difficultyTarget}</span>
                              <button
                                type="button"
                                onClick={() => setDifficultyTarget(d => Math.min(30, d + 1))}
                                className="w-5 h-5 rounded hover:bg-white/10 text-white/70 text-xs font-bold leading-none cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                            {(selectedAttribute || numericModifier !== 0) && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedAttribute(null);
                                  setNumericModifier(0);
                                }}
                                className="text-[10px] text-white/40 hover:text-rose-300 transition-colors cursor-pointer px-1.5 py-0.5 rounded hover:bg-white/5"
                                title="Remover soma e modificador"
                              >
                                Limpar
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="p-2.5 bg-black/20 border border-white/5 rounded-xl min-h-[56px] max-h-48 overflow-y-auto flex flex-wrap gap-2 items-center justify-start custom-scrollbar">
                          {activeDice.map((die, idx) => {
                            const sumVal = die.val + totalModifier;
                            const isHit = sumVal >= difficultyTarget;
                            const isBaseError = !die.isExplosion && die.val === 1;
                            return (
                              <div
                                key={`sum-${die.id}-${idx}`}
                                className={`relative px-3 py-1.5 rounded-xl border flex flex-col items-center justify-center min-w-[48px] transition-all ${
                                  die.val === 10
                                    ? 'bg-amber-500/20 border-amber-400/70 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.4)]'
                                    : isBaseError
                                      ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                                      : isHit
                                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                                        : displayStyle.dieCard
                                }`}
                              >
                                <span className="text-base font-bold leading-tight">
                                  {sumVal}
                                </span>
                                <span className={`text-[8px] font-mono leading-none mt-0.5 ${die.val === 10 ? 'text-amber-200/60' : displayStyle.dieSubtext}`}>
                                  {die.val}{totalModifier !== 0 ? (totalModifier > 0 ? `+${totalModifier}` : `${totalModifier}`) : ''}
                                  {isBaseError ? ' ✖' : isHit ? ' ✓' : ''}
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Resumo de Sucessos Líquidos */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-mono">
                          <div className="flex items-center gap-2">
                            <span className={`px-2.5 py-0.5 rounded-lg border font-bold ${
                              netSuccesses >= 1
                                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                                : netSuccesses === 0
                                  ? 'bg-slate-500/20 border-white/15 text-slate-300'
                                  : 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                            }`}>
                              {netSuccesses >= 1
                                ? `${netSuccesses} Sucesso(s)`
                                : netSuccesses === 0
                                  ? 'Falha Normal (0)'
                                  : netSuccesses === -1
                                    ? 'Erro Crítico (-1)'
                                    : `Falha Agravada (${netSuccesses})`}
                            </span>
                            {baseOnes > 0 && (
                              <span className="text-[10px] text-rose-300/80">
                                ({grossHits} acerto{grossHits === 1 ? '' : 's'} − {baseOnes} erro{baseOnes === 1 ? '' : 's'} base)
                              </span>
                            )}
                          </div>
                          {precisionBonus > 0 && (
                            <span className="text-[10px] px-2 py-0.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold">
                              Precisão +{precisionBonus}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Botões de Ação Etapa Rolar */}
                  {(() => {
                    const totalRollDice = skillDiceCount + (rollModifier !== 'normal' ? 1 : 0);
                    return (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={isRolling}
                          onClick={() => setRollStage('config')}
                          className="min-h-[44px] py-3 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/10 text-white/80 font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <SlidersHorizontal size={14} />
                          <span>Configuração</span>
                        </button>

                        <button
                          type="button"
                          disabled={isRolling}
                          onClick={() => executeSkillRoll(skillDiceCount)}
                          className={`min-h-[44px] py-3 rounded-xl border font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 cursor-pointer ${
                            isRolling 
                              ? 'opacity-50 cursor-not-allowed border-white/10 text-white/40' 
                              : `${themeColors.border} ${themeColors.bgGlow} ${themeColors.text} ${themeColors.glow} hover:brightness-125`
                          }`}
                        >
                          <RotateCcw size={14} className={isRolling ? 'animate-spin' : ''} />
                          <span>{skillResults.length === 0 ? `Girar (${totalRollDice}d10)` : `Rolar (${totalRollDice}d10)`}</span>
                        </button>
                      </div>
                    );
                  })()}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : null;
};
