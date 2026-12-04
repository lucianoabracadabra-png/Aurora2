import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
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
  Activity,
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
    const clampedNew = Math.min(maxAllowed, Math.max(0, newValue));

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
        } else if (manualPointsRemaining === 1) {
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

  if (!isOpen || typeof document === 'undefined') return null;

  const currentManaSpent = characterData.manaSpent || { physical: 0, mental: 0, social: 0 };

  const handleConfirm = () => {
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

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 cosmic-overlay cosmic-legacy-dialog"
      onClick={onClose}
    >
      <div
        className="bg-[#0b0816] border border-cyan-500/40 rounded-3xl max-w-2xl w-full max-h-[90vh] shadow-2xl flex flex-col overflow-hidden text-xs animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header do Descanso */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5 bg-white/[0.02] shrink-0">
          <div className="flex items-center gap-2.5 text-cyan-400 font-bold text-sm">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.3)]">
              <Moon size={18} className="fill-cyan-400/20" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="uppercase tracking-wider">Acampamento & Descanso</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  {restLevel === 10 ? 'Descanso Pleno (100%)' : `Parcial (${restLevel}/10)`}
                </span>
              </div>
              <p className="text-[10px] text-white/50 font-normal">
                Regeneração de Mana & Recuperação de Ferimentos
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cosmic-close text-white/40 hover:text-white p-1 rounded-lg cursor-pointer transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body com Scroll */}
        <div className="p-4 sm:p-6 overflow-y-auto custom-scrollbar flex flex-col gap-5">
          {/* 1. SLIDER DE DESCANSO PARCIAL */}
          <div className="bg-black/50 border border-white/10 rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                <Activity size={15} className="text-cyan-400" />
                <span>Intensidade do Descanso:</span>
              </span>
              <span className="text-sm font-mono font-bold text-cyan-300 bg-cyan-500/20 px-2.5 py-0.5 rounded-lg border border-cyan-500/30">
                {restLevel} / 10
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[10px] font-mono text-white/40">0</span>
              <CosmicSlider
                theme="cyan"
                min={0}
                max={10}
                step={1}
                value={restLevel}
                onChange={setRestLevel}
                ariaLabel="Intensidade do Descanso"
              />
              <span className="text-[10px] font-mono text-cyan-300 font-bold">10</span>
            </div>

            <div className="flex items-center justify-between text-[10px] font-mono text-white/50 pt-1 border-t border-white/5">
              <span>Fórmula Mana: ({personalityTotal} + {domainsTotal} + {activeFluxo}) × {restLevel / 10} = <strong className="text-cyan-300">{totalManaRegen} Mana</strong></span>
              <span>Fórmula HP: ({personalityTotal} + {constitutionVal} + {activePatrono}) × {restLevel / 10} = <strong className="text-rose-300">{totalHpRegen} HP</strong></span>
            </div>
          </div>

          {/* 2. REGENERAÇÃO E DISTRIBUIÇÃO DE MANA */}
          <div className="bg-gradient-to-br from-cyan-950/20 via-black/40 to-black/60 border border-cyan-500/30 rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap size={16} className="text-cyan-400 fill-cyan-400/20" />
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-200">
                  Distribuição de Regeneração de Mana
                </span>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-xs">
                <span className="text-white/50">Disponível:</span>
                <span className="font-bold text-cyan-300 bg-cyan-500/20 px-2 py-0.5 rounded border border-cyan-500/40">
                  {manaDist.physical + manaDist.mental + manaDist.social} / {totalManaRegen}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-white/60 leading-relaxed">
              Distribua os pontos de mana recuperados como desejar. Puxe o slider para transferir mana entre as esferas ou use o botão <strong>Travar</strong> para manter o valor fixo.
            </p>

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
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`font-bold text-xs ${sphere.text}`}>{sphere.label}</span>
                        <span className="text-[10px] font-mono text-white/40">
                          (Gasto: {sphere.spent} → Novo Gasto: <strong className={newSpent === 0 ? "text-emerald-300" : "text-amber-300"}>{newSpent}</strong>)
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-white">
                          +{assigned} regen
                        </span>
                        <button
                          type="button"
                          onClick={() => setLocked((prev) => ({ ...prev, [sphere.key]: !prev[sphere.key] }))}
                          className={`p-1.5 rounded-lg border transition-all cursor-pointer flex items-center gap-1 text-[10px] font-mono ${
                            isLocked
                              ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                              : 'bg-white/5 border-white/10 text-white/40 hover:text-white'
                          }`}
                          title={isLocked ? 'Destravar esfera' : 'Travar valor desta esfera'}
                        >
                          {isLocked ? <Lock size={12} className="text-amber-400" /> : <Unlock size={12} />}
                          <span className="hidden sm:inline">{isLocked ? 'Travado' : 'Travar'}</span>
                        </button>
                      </div>
                    </div>

                    <CosmicSlider
                      theme={sphere.color as 'rose' | 'cyan' | 'emerald'}
                      min={0}
                      max={Math.max(1, totalManaRegen)}
                      disabled={isLocked || totalManaRegen <= 0}
                      value={assigned}
                      onChange={(val) => handleManaSliderChange(sphere.key, val)}
                      ariaLabel={`Regeneração de ${sphere.label}`}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. REGENERAÇÃO DE HP & CURA DE FERIMENTOS */}
          <div className="bg-gradient-to-br from-rose-950/20 via-black/40 to-black/60 border border-rose-500/30 rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Heart size={16} className="text-rose-400 fill-rose-400/20" />
                <span className="text-xs font-bold uppercase tracking-wider text-rose-200">
                  Regeneração de HP & Cura de Ferimentos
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
                <p className="text-[11px] text-white/60 leading-relaxed">
                  O sistema cura automaticamente os ferimentos pela hierarquia médica (Simples primeiro, depois Letal, depois Agravado), otimizando sua recuperação de vida.
                </p>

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
                <div className="flex items-center justify-between text-[11px] text-white/60 bg-black/40 p-2.5 rounded-xl border border-white/5">
                  <span>Clique nas caixas feridas para gastar pontos de cura e fechar ferimentos:</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setManualHealth(healthHealingSimulation.nextHealth)}
                      className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-cyan-300 border border-cyan-400/30 text-[10px] cursor-pointer transition-colors"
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
                      className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-rose-300 border border-rose-400/30 text-[10px] cursor-pointer transition-colors"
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
                                className={`h-6 rounded border transition-all cursor-pointer flex items-center justify-center text-[9px] font-bold ${boxStyle}`}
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
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-white/10 bg-black/40 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer text-xs"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-black font-bold transition-all shadow-[0_0_15px_rgba(34,211,238,0.3)] cursor-pointer flex items-center gap-1.5 text-xs"
          >
            <Check size={16} />
            <span>Confirmar Descanso</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
