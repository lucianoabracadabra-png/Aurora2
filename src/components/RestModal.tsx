import React, { useState, useEffect, useMemo } from 'react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { NumericStepper } from './ui/NumericStepper';
import { 
  X, 
  Moon, 
  Sparkles, 
  Heart, 
  Lock, 
  Unlock, 
  Check, 
  RotateCcw, 
  Shield, 
  Zap, 
  ChevronDown,
  Flame,
  Info
} from 'lucide-react';
import { CharacterData, BodyHealth, DamageType } from '../types';
import { CosmicSlider } from './ui/CosmicControls';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  characterData: CharacterData;
  onApplyRest: (updates: {
    manaSpent: { physical: number; mental: number; social: number };
    health: BodyHealth;
  }) => void;
  readonly?: boolean;
}

export const RestModal: React.FC<Props> = ({
  isOpen,
  onClose,
  characterData,
  onApplyRest,
  readonly = false,
}) => {
  // Slider de Descanso Parcial: 0 a 10 (Default: 10 = Descanso Completo)
  const [breakdown, setBreakdown] = useState<'Mana' | 'HP' | null>(null);
  useEffect(() => { if (!isOpen) setBreakdown(null); }, [isOpen]);
  const [restLevel, setRestLevel] = useState<number>(10);

  // Estados de bloqueio (Travar) dos sliders de mana
  const [locked, setLocked] = useState<{ physical: boolean; mental: boolean; social: boolean }>({
    physical: false,
    mental: false,
    social: false,
  });

  // Distribuição de Mana Regenerada
  const [manaDist, setManaDist] = useState<{ physical: number; mental: number; social: number }>({
    physical: 0,
    mental: 0,
    social: 0,
  });

  // 1. CÁLCULO DOS VALORES DE BASE
  // REGEN MANAS = Personalidade + Domínio + Fluxo ativo (Fluxo - Rachaduras)
  const personalityTotal = useMemo(() => {
    const p = characterData.personality || { courage: 0, conviction: 0, serenity: 0 };
    return (p.courage || 0) + (p.conviction || 0) + (p.serenity || 0);
  }, [characterData.personality]);

  const domainsTotal = useMemo(() => {
    const d = characterData.domains || { water: 0, air: 0, anima: 0, fire: 0, earth: 0 };
    return (d.water || 0) + (d.air || 0) + (d.anima || 0) + (d.fire || 0) + (d.earth || 0);
  }, [characterData.domains]);

  const activeFluxo = useMemo(() => {
    const spiritus = characterData.spiritus || characterData.flowAndPatron || { fluxo: 2, patrono: 3, rachadura: [] };
    const rachaduras = (spiritus.rachadura || []).filter(Boolean).length;
    return Math.max(0, (spiritus.fluxo ?? 2) - rachaduras);
  }, [characterData.spiritus, characterData.flowAndPatron]);

  const rawManaPool = personalityTotal + domainsTotal + activeFluxo;

  // REGEN HP = Personalidade + Constituição + Patrono (Patrono - Rachaduras)
  const constitutionVal = useMemo(() => {
    const constBase = characterData.attributes?.physical?.constitution ?? 0;
    const gmBonus = characterData.gmModifiers?.['Constituição']?.bonus ?? 0;
    return constBase + gmBonus;
  }, [characterData.attributes, characterData.gmModifiers]);

  const activePatrono = useMemo(() => {
    const spiritus = characterData.spiritus || characterData.flowAndPatron || { fluxo: 2, patrono: 3, rachadura: [] };
    const rachaduras = (spiritus.rachadura || []).filter(Boolean).length;
    return Math.max(0, (spiritus.patrono ?? 3) - rachaduras);
  }, [characterData.spiritus, characterData.flowAndPatron]);

  const rawHpPool = personalityTotal + constitutionVal + activePatrono;

  // Aplicação do descanso parcial (arredondado para cima)
  const totalManaRegen = Math.ceil(rawManaPool * (restLevel / 10));
  const totalHpRegen = Math.ceil(rawHpPool * (restLevel / 10));

  // Inicializa a distribuição de mana sempre que abre ou o total muda
  useEffect(() => {
    if (isOpen) {
      setLocked({physical:false,mental:false,social:false});
      const curSpent = characterData.manaSpent || { physical: 0, mental: 0, social: 0 };
      const totalSpent = (curSpent.physical || 0) + (curSpent.mental || 0) + (curSpent.social || 0);

      if (totalManaRegen <= 0) {
        setManaDist({ physical: 0, mental: 0, social: 0 });
      } else if (totalSpent > 0) {
        // Distribui proporcionalmente ao gasto atual
        let p = Math.min(curSpent.physical, Math.round((curSpent.physical / totalSpent) * totalManaRegen));
        let m = Math.min(curSpent.mental, Math.round((curSpent.mental / totalSpent) * totalManaRegen));
        let s = totalManaRegen - p - m;

        if (s < 0) {
          s = 0;
          if (p + m > totalManaRegen) {
            m = totalManaRegen - p;
          }
        }
        setManaDist({ physical: p, mental: m, social: s });
      } else {
        // Divide por 3
        const third = Math.floor(totalManaRegen / 3);
        const rem = totalManaRegen - third * 2;
        setManaDist({ physical: third, mental: third, social: rem });
      }
    }
  }, [isOpen, totalManaRegen]);

  // Manipulador de ajuste de slider de mana inteligente (respeita travas e o teto de 100%)
  const handleManaSliderChange = (sphere: 'physical' | 'mental' | 'social', newValue: number) => {
    if (locked[sphere]) return;

    const otherSpheres = (['physical', 'mental', 'social'] as const).filter((s) => s !== sphere);
    const lockedSum = otherSpheres.reduce((sum, s) => (locked[s] ? sum + manaDist[s] : sum), 0);
    const maxAllowed = Math.max(0, totalManaRegen - lockedSum);
    const clampedNew = Math.min(maxAllowed, Math.max(0, Math.round(newValue)));

    const remainingToDistribute = totalManaRegen - clampedNew - lockedSum;
    const unlockedOthers = otherSpheres.filter((s) => !locked[s]);

    const newDist = { ...manaDist, [sphere]: clampedNew };

    if (unlockedOthers.length === 1) {
      newDist[unlockedOthers[0]] = Math.max(0, remainingToDistribute);
    } else if (unlockedOthers.length === 2) {
      const currentOthersTotal = manaDist[unlockedOthers[0]] + manaDist[unlockedOthers[1]];
      if (currentOthersTotal > 0) {
        const ratio0 = manaDist[unlockedOthers[0]] / currentOthersTotal;
        const v0 = Math.round(remainingToDistribute * ratio0);
        const v1 = remainingToDistribute - v0;
        newDist[unlockedOthers[0]] = Math.max(0, v0);
        newDist[unlockedOthers[1]] = Math.max(0, v1);
      } else {
        const half = Math.floor(remainingToDistribute / 2);
        newDist[unlockedOthers[0]] = Math.max(0, half);
        newDist[unlockedOthers[1]] = Math.max(0, remainingToDistribute - half);
      }
    }

    setManaDist(newDist);
  };

  // Modo de Cura de HP: 'auto' | 'manual'
  const [hpMode, setHpMode] = useState<'auto' | 'manual'>('auto');

  // Estado da Cura Manual (cópia interativa do corpo)
  const [manualHealth, setManualHealth] = useState<BodyHealth>(() => ({
    head: [...(characterData.health?.head || [])],
    torso: [...(characterData.health?.torso || [])],
    leftArm: [...(characterData.health?.leftArm || [])],
    rightArm: [...(characterData.health?.rightArm || [])],
    leftLeg: [...(characterData.health?.leftLeg || [])],
    rightLeg: [...(characterData.health?.rightLeg || [])],
  }));

  // Sincroniza manualHealth ao abrir o modal
  useEffect(() => {
    if (isOpen) {
      setManualHealth({
        head: [...(characterData.health?.head || [])],
        torso: [...(characterData.health?.torso || [])],
        leftArm: [...(characterData.health?.leftArm || [])],
        rightArm: [...(characterData.health?.rightArm || [])],
        leftLeg: [...(characterData.health?.leftLeg || [])],
        rightLeg: [...(characterData.health?.rightLeg || [])],
      });
    }
  }, [isOpen, characterData.health]);

  // CÁLCULO DA CURA DE HP SEGUINDO A HIERARQUIA DETERMINÍSTICA DO SISTEMA:
  // Dano Simples: 1 ponto para curar (simple -> none)
  // Dano Letal: 2 pontos para curar (ou 1 ponto para regredir para simple)
  // Dano Agravado: 4 pontos para curar (ou 2 para regredir para lethal, 3 para simple)
  const healthHealingSimulation = useMemo(() => {
    const originalHealth = characterData.health || {
      head: [],
      torso: [],
      leftArm: [],
      rightArm: [],
      leftLeg: [],
      rightLeg: [],
    };

    const nextHealth: BodyHealth = {
      head: [...(originalHealth.head || [])],
      torso: [...(originalHealth.torso || [])],
      leftArm: [...(originalHealth.leftArm || [])],
      rightArm: [...(originalHealth.rightArm || [])],
      leftLeg: [...(originalHealth.leftLeg || [])],
      rightLeg: [...(originalHealth.rightLeg || [])],
    };

    let healingBudget = totalHpRegen;
    let simpleHealed = 0;
    let lethalHealed = 0;
    let aggravatedHealed = 0;

    const partsOrder: (keyof BodyHealth)[] = ['torso', 'head', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg'];

    // 1. Passo: Curar Danos Simples primeiro (Custo: 1 ponto por caixa)
    for (const part of partsOrder) {
      const slots = nextHealth[part];
      for (let i = 0; i < slots.length; i++) {
        if (healingBudget <= 0) break;
        if (slots[i] === 'simple') {
          slots[i] = 'none';
          healingBudget -= 1;
          simpleHealed++;
        }
      }
    }

    // 2. Passo: Reduzir ou Curar Danos Letais (Custo: 1 ponto regride lethal -> simple, 2 pontos curam lethal -> none)
    if (healingBudget > 0) {
      for (const part of partsOrder) {
        const slots = nextHealth[part];
        for (let i = 0; i < slots.length; i++) {
          if (healingBudget <= 0) break;
          if (slots[i] === 'lethal') {
            if (healingBudget >= 2) {
              slots[i] = 'none';
              healingBudget -= 2;
              lethalHealed++;
            } else if (healingBudget === 1) {
              slots[i] = 'simple';
              healingBudget -= 1;
              lethalHealed++;
            }
          }
        }
      }
    }

    // 3. Passo: Reduzir Danos Agravados se ainda restar orçamento
    if (healingBudget > 0) {
      for (const part of partsOrder) {
        const slots = nextHealth[part];
        for (let i = 0; i < slots.length; i++) {
          if (healingBudget <= 0) break;
          if (slots[i] === 'aggravated') {
            if (healingBudget >= 4) {
              slots[i] = 'none';
              healingBudget -= 4;
              aggravatedHealed++;
            } else if (healingBudget >= 2) {
              slots[i] = 'lethal';
              healingBudget -= 2;
              aggravatedHealed++;
            } else if (healingBudget === 1) {
              // 1 ponto suaviza o dano agravado
              slots[i] = 'lethal';
              healingBudget -= 1;
              aggravatedHealed++;
            }
          }
        }
      }
    }

    // Contagem de caixas feridas antes vs depois
    const countWounds = (h: BodyHealth) => {
      let count = 0;
      Object.values(h).forEach((slots) => {
        slots.forEach((s) => {
          if (s !== 'none') count++;
        });
      });
      return count;
    };

    const woundsBefore = countWounds(originalHealth);
    const woundsAfter = countWounds(nextHealth);

    return {
      nextHealth,
      simpleHealed,
      lethalHealed,
      aggravatedHealed,
      woundsBefore,
      woundsAfter,
      remainingHealing: healingBudget,
    };
  }, [characterData.health, totalHpRegen]);

  // Cálculo dos pontos gastos na cura manual
  const manualPointsSpent = useMemo(() => {
    const orig = characterData.health || { head: [], torso: [], leftArm: [], rightArm: [], leftLeg: [], rightLeg: [] };
    let spent = 0;
    const parts: (keyof BodyHealth)[] = ['head', 'torso', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg'];
    for (const p of parts) {
      const oSlots = orig[p] || [];
      const mSlots = manualHealth[p] || [];
      for (let i = 0; i < mSlots.length; i++) {
        const from = oSlots[i] || 'none';
        const to = mSlots[i] || 'none';
        if (from === to) continue;
        if (from === 'simple' && to === 'none') spent += 1;
        else if (from === 'lethal' && to === 'simple') spent += 1;
        else if (from === 'lethal' && to === 'none') spent += 2;
        else if (from === 'aggravated' && to === 'lethal') spent += 2;
        else if (from === 'aggravated' && to === 'simple') spent += 3;
        else if (from === 'aggravated' && to === 'none') spent += 4;
      }
    }
    return spent;
  }, [characterData.health, manualHealth]);

  const manualPointsRemaining = Math.max(0, totalHpRegen - manualPointsSpent);

  // Clique interativo na caixa de dano manual
  const handleManualBoxClick = (part: keyof BodyHealth, index: number) => {
    const orig = (characterData.health?.[part] || [])[index] || 'none';
    const current = manualHealth[part]?.[index] || 'none';

    if (orig === 'none') return; // Caixa sem dano original

    const newHealth: BodyHealth = {
      ...manualHealth,
      [part]: [...manualHealth[part]],
    };

    if (orig === 'simple') {
      if (current === 'simple') {
        if (manualPointsRemaining >= 1) {
          newHealth[part][index] = 'none';
        }
      } else {
        newHealth[part][index] = 'simple'; // desfaz cura
      }
    } else if (orig === 'lethal') {
      if (current === 'lethal') {
        if (manualPointsRemaining >= 1) {
          newHealth[part][index] = 'simple';
        }
      } else if (current === 'simple') {
        if (manualPointsRemaining >= 1) {
          newHealth[part][index] = 'none';
        } else {
          newHealth[part][index] = 'lethal'; // desfaz para o dano original
        }
      } else {
        newHealth[part][index] = 'lethal'; // desfaz para o dano original
      }
    } else if (orig === 'aggravated') {
      if (current === 'aggravated') {
        if (manualPointsRemaining >= 2) {
          newHealth[part][index] = 'lethal';
        }
      } else if (current === 'lethal') {
        if (manualPointsRemaining >= 1) {
          newHealth[part][index] = 'simple';
        } else {
          newHealth[part][index] = 'aggravated';
        }
      } else if (current === 'simple') {
        if (manualPointsRemaining >= 1) {
          newHealth[part][index] = 'none';
        } else {
          newHealth[part][index] = 'aggravated';
        }
      } else {
        newHealth[part][index] = 'aggravated';
      }
    }

    setManualHealth(newHealth);
  };



  const currentManaSpent = characterData.manaSpent || { physical: 0, mental: 0, social: 0 };

  const handleConfirm = () => {
    if (readonly || (hpMode === 'manual' && manualPointsSpent > totalHpRegen)) return;
    const updatedManaSpent = {
      physical: Math.max(0, (currentManaSpent.physical || 0) - manaDist.physical),
      mental: Math.max(0, (currentManaSpent.mental || 0) - manaDist.mental),
      social: Math.max(0, (currentManaSpent.social || 0) - manaDist.social),
    };

    const finalHealth = hpMode === 'manual' ? manualHealth : healthHealingSimulation.nextHealth;

    onApplyRest({
      manaSpent: updatedManaSpent,
      health: finalHealth,
    });
    onClose();
  };

  return <Modal isOpen={isOpen} onClose={onClose} title="Descanso" icon={<Moon size={19}/>} theme="cyan" maxWidth="2xl"
    bodyClassName="flex flex-col gap-3 sm:gap-4"
    footer={<div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 w-full">
      <Button variant="ghost" size="sm" theme="cyan" onClick={onClose}>Cancelar</Button>
      <Button size="sm" theme="cyan" icon={<Check size={16}/>} className="w-full" disabled={readonly || (hpMode === 'manual' && manualPointsSpent > totalHpRegen)} onClick={handleConfirm}>Confirmar</Button>
    </div>}>
          <div className="rounded-2xl border border-white/10 bg-black/25 p-3 sm:p-4 flex flex-col gap-3">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
              <span className="text-sm font-semibold text-white/85">Intensidade <span className="block text-xs text-cyan-300">{restLevel*10}%</span></span>
              <NumericStepper label="Intensidade do descanso" value={restLevel} max={10} onChange={setRestLevel}/>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-white/55">0</span>
              <CosmicSlider theme="cyan" min={0} max={10} step={1} value={restLevel} onChange={setRestLevel} ariaLabel="Deslizar intensidade do descanso"/>
              <span className="text-xs font-mono text-cyan-300">10</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(['Mana','HP'] as const).map(key => {
                const mana = key === 'Mana';
                const open = breakdown === key;
                const Icon = mana ? Zap : Heart;
                return <button type="button" key={key} aria-expanded={open} aria-controls="rest-breakdown"
                  onClick={() => setBreakdown(open ? null : key)}
                  className={`rounded-xl border p-3 text-left cursor-pointer transition-colors ${mana ? 'text-cyan-300 border-cyan-400/25 bg-cyan-400/5' : 'text-rose-300 border-rose-400/25 bg-rose-400/5'} ${open ? 'ring-1 ring-current' : 'hover:brightness-125'}`}>
                  <span className="flex items-center gap-1.5 text-xs font-semibold"><Icon size={15}/>{key}<ChevronDown size={16} className={`ml-auto transition-transform ${open ? 'rotate-180' : ''}`}/></span>
                  <strong className="block mt-1 font-mono text-xl tabular-nums">+{mana ? totalManaRegen : totalHpRegen}</strong>
                </button>;
              })}
            </div>
            <div id="rest-breakdown" hidden={!breakdown}>
              {breakdown && (() => {
                const mana = breakdown === 'Mana';
                const base = mana ? rawManaPool : rawHpPool;
                const total = mana ? totalManaRegen : totalHpRegen;
                const spirit = characterData.spiritus || characterData.flowAndPatron;
                const cracks = spirit?.rachadura?.filter(Boolean).length || 0;
                const bonus = characterData.gmModifiers?.['Constituição']?.bonus || 0;
                const terms = [
                  {label:'Personalidade', hint:'Coragem, Convicção e Serenidade', value:personalityTotal},
                  mana ? {label:'Domínios',hint:'Soma dos cinco elementos',value:domainsTotal}
                    : {label:'Constituição',hint:bonus ? `Base ${constitutionVal-bonus} · Mestre ${bonus>0?'+':''}${bonus}` : '',value:constitutionVal},
                  {label:mana ? 'Fluxo ativo' : 'Patrono ativo',hint:cracks ? `Desconto de ${cracks} por rachaduras` : 'Sem rachaduras',value:mana ? activeFluxo : activePatrono},
                ];
                return <div className="rounded-xl bg-black/30 border border-white/10 p-3 text-sm">
                  {terms.map(term => <div key={term.label} className="flex justify-between items-baseline gap-2 pb-2">
                    <div>{term.label}{term.hint && <span className="block text-xs text-white/55">{term.hint}</span>}</div>
                    <strong className="font-mono text-white/90">{term.value}</strong>
                  </div>)}
                  <div className="flex flex-wrap gap-2 justify-between border-t border-white/10 pt-2">
                    <span className="text-white/70">Base × intensidade</span>
                    <strong className={mana ? 'text-cyan-300' : 'text-rose-300'}>{base} × {restLevel*10}% = {total} {breakdown}</strong>
                  </div>
                  {base*restLevel%10!==0 && <p className="text-xs text-white/55 mt-1">Arredondado para cima.</p>}
                </div>;
              })()}
            </div>
          </div>

          {/* 2. REGENERAÇÃO E DISTRIBUIÇÃO DE MANA */}
          <div className="bg-gradient-to-br from-cyan-950/20 via-black/40 to-black/60 border border-cyan-500/30 rounded-2xl p-3 sm:p-4 flex flex-col gap-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-cyan-200 flex items-center gap-1.5"><Zap size={16} className="text-cyan-400"/> Regenerar mana</span>
              <span className="font-mono text-xs text-cyan-300 whitespace-nowrap">{manaDist.physical + manaDist.mental + manaDist.social}/{totalManaRegen} distribuídos</span>
            </div>
            {/* Sliders das 3 Manas (Física, Mental, Social) */}
            <div className="flex flex-col gap-3 pt-1">
              {[
                { key: 'physical' as const, label: 'Física (Vigor)', color: 'rose', spent: currentManaSpent.physical || 0, barColor: 'accent-rose-500', text: 'text-rose-400', border: 'border-rose-500/30' },
                { key: 'mental' as const, label: 'Mental (Foco)', color: 'cyan', spent: currentManaSpent.mental || 0, barColor: 'accent-cyan-400', text: 'text-cyan-400', border: 'border-cyan-500/30' },
                { key: 'social' as const, label: 'Social (Graça)', color: 'emerald', spent: currentManaSpent.social || 0, barColor: 'accent-emerald-400', text: 'text-emerald-400', border: 'border-emerald-500/30' },
              ].map((sphere) => {
                const assigned = manaDist[sphere.key];
                const isLocked = locked[sphere.key];
                const newSpent = Math.max(0, sphere.spent - assigned);

                return (
                  <div
                    key={sphere.key}
                    className={`p-3 rounded-xl border bg-black/40 flex flex-col gap-2 transition-all ${
                      isLocked ? 'border-white/20 opacity-90' : sphere.border
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className={`font-semibold text-sm ${sphere.text}`}>{sphere.label}</span>
                        <span className="block text-xs text-white/55 font-mono">Gasto {sphere.spent} → <strong className="text-white/85">{newSpent}</strong></span>
                      </div>
                      <button type="button" onClick={() => setLocked(prev => ({...prev,[sphere.key]:!prev[sphere.key]}))}
                        aria-label={`${isLocked ? 'Destravar' : 'Travar'} ${sphere.label}`} aria-pressed={isLocked}
                        className={`size-10 flex items-center justify-center rounded-lg border shrink-0 cursor-pointer ${isLocked ? 'bg-amber-500/20 border-amber-500/40 text-amber-300' : 'bg-white/5 border-white/10 text-white/60'}`}>
                        {isLocked ? <Lock size={16}/> : <Unlock size={16}/>}
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs text-white/65">Recuperação</span>
                      <NumericStepper label={`Regeneração de ${sphere.label}`} value={assigned}
                        max={Math.max(0,totalManaRegen - (['physical','mental','social'] as const).filter(key => key !== sphere.key && locked[key]).reduce((sum,key) => sum+manaDist[key],0))}
                        disabled={isLocked || totalManaRegen <= 0} onChange={v => handleManaSliderChange(sphere.key,v)}/>
                    </div>
                    <CosmicSlider
                      theme={sphere.color as 'rose' | 'cyan' | 'emerald'}
                      min={0}
                      max={Math.max(1, totalManaRegen)}
                      disabled={isLocked || totalManaRegen <= 0}
                      value={assigned}
                      onChange={(val) => handleManaSliderChange(sphere.key, val)}
                      ariaLabel={`Deslizar regeneração de ${sphere.label}`}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. REGENERAÇÃO DE HP & CURA DE FERIMENTOS */}
          <div className="bg-gradient-to-br from-rose-950/20 via-black/40 to-black/60 border border-rose-500/30 rounded-2xl p-3 sm:p-4 flex flex-col gap-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Heart size={16} className="text-rose-400 fill-rose-400/20" />
                <span className="text-xs font-bold uppercase tracking-wider text-rose-200">
                  Curar ferimentos
                </span>
              </div>
              <div className="flex items-center gap-2">
                {/* Alternador Automático / Manual */}
                <div className="flex items-center gap-1 p-0.5 bg-black/60 border border-white/10 rounded-xl text-[11px]">
                  <button
                    type="button"
                    onClick={() => setHpMode('auto')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                      hpMode === 'auto'
                        ? 'bg-rose-500 text-white shadow-[0_0_10px_rgba(244,63,94,0.4)]'
                        : 'text-white/50 hover:text-white'
                    }`}
                  >
                    Automático
                  </button>
                  <button
                    type="button"
                    onClick={() => setHpMode('manual')}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                      hpMode === 'manual'
                        ? 'bg-rose-500 text-white shadow-[0_0_10px_rgba(244,63,94,0.4)]'
                        : 'text-white/50 hover:text-white'
                    }`}
                  >
                    Manual
                  </button>
                </div>

                <div className="flex items-center gap-1.5 font-mono text-xs">
                  <span className="text-white/50">Disponível:</span>
                  <span className="font-bold text-rose-300 bg-rose-500/20 px-2 py-0.5 rounded border border-rose-500/40">
                    {hpMode === 'manual' ? `${manualPointsRemaining} / ${totalHpRegen}` : `${totalHpRegen}`} HP
                  </span>
                </div>
              </div>
            </div>

            {hpMode === 'auto' ? (
              <>


                {/* Resumo da Simulação de Cura Automática */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-[10px] font-mono">
                  <div className="bg-black/40 border border-white/10 rounded-xl p-2.5">
                    <span className="text-white/40 block">Ferimentos Antes</span>
                    <strong className="text-rose-300 text-sm">{healthHealingSimulation.woundsBefore}</strong>
                  </div>
                  <div className="bg-black/40 border border-white/10 rounded-xl p-2.5">
                    <span className="text-white/40 block">Ferimentos Depois</span>
                    <strong className="text-emerald-300 text-sm">{healthHealingSimulation.woundsAfter}</strong>
                  </div>
                  <div className="bg-black/40 border border-white/10 rounded-xl p-2.5">
                    <span className="text-white/40 block">Simples Curados</span>
                    <strong className="text-blue-400 text-sm">+{healthHealingSimulation.simpleHealed}</strong>
                  </div>
                  <div className="bg-black/40 border border-white/10 rounded-xl p-2.5">
                    <span className="text-white/40 block">Letal/Agravado</span>
                    <strong className="text-amber-400 text-sm">+{healthHealingSimulation.lethalHealed + healthHealingSimulation.aggravatedHealed}</strong>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-2 text-xs text-white/60 bg-black/40 p-2.5 rounded-xl border border-white/5">
                  <span>Toque em um ferimento para curar.</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setManualHealth(healthHealingSimulation.nextHealth)}
                      className="min-h-10 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-cyan-300 border border-cyan-400/30 text-[10px] cursor-pointer transition-colors"
                      title="Copiar a distribuição ótima do modo automático"
                    >
                      Copiar Automático
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setManualHealth({
                          head: [...(characterData.health?.head || [])],
                          torso: [...(characterData.health?.torso || [])],
                          leftArm: [...(characterData.health?.leftArm || [])],
                          rightArm: [...(characterData.health?.rightArm || [])],
                          leftLeg: [...(characterData.health?.leftLeg || [])],
                          rightLeg: [...(characterData.health?.rightLeg || [])],
                        });
                      }}
                      className="min-h-10 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-rose-300 border border-rose-400/30 text-[10px] cursor-pointer transition-colors"
                      title="Resetar para os ferimentos originais"
                    >
                      Restaurar
                    </button>
                  </div>
                </div>

                {/* Grade Interativa do Corpo (6 Membros) */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    { key: 'head' as const, label: 'Cabeça' },
                    { key: 'torso' as const, label: 'Torso' },
                    { key: 'leftArm' as const, label: 'Braço Esquerdo' },
                    { key: 'rightArm' as const, label: 'Braço Direito' },
                    { key: 'leftLeg' as const, label: 'Perna Esquerda' },
                    { key: 'rightLeg' as const, label: 'Perna Direita' },
                  ].map((part) => {
                    const origSlots = characterData.health?.[part.key] || [];
                    const slots = manualHealth[part.key] || [];

                    return (
                      <div
                        key={part.key}
                        className="bg-black/50 border border-white/10 rounded-xl p-2.5 flex flex-col gap-1.5"
                      >
                        <div className="flex items-center justify-between text-[10px] font-bold text-white/70 uppercase">
                          <span>{part.label}</span>
                          <span className="font-mono text-white/40 text-[9px]">
                            {slots.filter(s => s !== 'none').length} / {slots.length}
                          </span>
                        </div>

                        <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 pt-0.5">
                          {slots.map((val, idx) => {
                            const origVal = origSlots[idx] || 'none';
                            const isHealed = origVal !== 'none' && val !== origVal;

                            const boxStyle = val === 'simple'
                              ? 'bg-blue-500 border-blue-300 shadow-[0_0_8px_rgba(59,130,246,0.6)]'
                              : val === 'lethal'
                                ? 'bg-orange-500 border-orange-300 shadow-[0_0_8px_rgba(249,115,22,0.6)]'
                                : val === 'aggravated'
                                  ? 'bg-red-600 border-red-400 shadow-[0_0_8px_rgba(220,38,38,0.6)]'
                                  : isHealed
                                    ? 'bg-emerald-950/40 border-emerald-400/60 shadow-[0_0_8px_rgba(52,211,153,0.3)]'
                                    : 'bg-white/[0.03] border-white/15 hover:border-white/40';

                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => handleManualBoxClick(part.key, idx)}
                                className={`min-h-10 rounded border transition-all cursor-pointer flex items-center justify-center text-[9px] font-bold ${boxStyle}`}
                                title={`Original: ${origVal.toUpperCase()} • Atual: ${val.toUpperCase()} (Clique para alternar cura)`}
                              >
                                {isHealed && val === 'none' && (
                                  <span className="text-emerald-400 text-[10px]">✓</span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          {hpMode === 'manual' && manualPointsSpent > totalHpRegen && <p role="alert" className="text-sm text-rose-300">Cura acima do limite. Aumente a intensidade ou restaure a distribuição.</p>}
  </Modal>;
};
