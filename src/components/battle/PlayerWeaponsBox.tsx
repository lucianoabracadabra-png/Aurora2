import React, { useMemo, useState } from 'react';
import { Swords, Dices, Minus, Plus, SlidersHorizontal, RotateCcw, Check } from 'lucide-react';
import { BentoBox } from '../BentoBox';
import { CombatEntity, WeaponItem } from '../../types';
import {
  CombatVelocityProfile,
  DEFAULT_ATTACK_SKILL_KIT,
  SkillCatalogGroup,
  SkillCatalogOption,
  formatDamageTypeShort,
  getWeaponDefaultSkill,
} from '../../utils/combatTrackerHelpers';
import { UniversalSkillCheckResult } from '../../utils/diceEngine';
import { computeHitDifficulty } from '../../utils/bruxoCombatEngine';

export interface AttackRollFeedback {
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

export type AttackSkillKey = string;
export type AttackAttrKey = 'dexterity' | 'strength';

interface PlayerWeaponsBoxProps {
  equippedWeapons: WeaponItem[];
  combatProfile: CombatVelocityProfile;
  controlledEntity: CombatEntity | null;
  skillCatalog: SkillCatalogOption[];
  skillKitKeys: string[];
  onChangeSkillKit: (keys: string[]) => void;
  attackSkillKey: AttackSkillKey;
  onChangeSkillKey: (key: AttackSkillKey) => void;
  attackAttrKey: AttackAttrKey;
  onChangeAttrKey: (key: AttackAttrKey) => void;
  attackDifficulty: number;
  onChangeDifficulty: (dif: number) => void;
  targetCoverage: number | null;
  onChangeTargetCoverage: (cov: number | null) => void;
  lastAttackFeedback: AttackRollFeedback | null;
  onAdvanceAction: (
    entityId: string,
    delay: number,
    options?: { resetDefenseChain?: boolean }
  ) => void;
  onRollWeaponAttack: (
    targetEntity: CombatEntity,
    weaponName: string,
    mode: 'Estocada' | 'Balanço',
    apCost: number,
    damageFormula: string,
    basePrecision: number,
    skillOverride?: AttackSkillKey
  ) => void;
}

const COVERAGE_PRESETS: { value: number | null; label: string; hint: string }[] = [
  { value: null, label: 'Livre', hint: 'Sem teste de cobertura' },
  { value: 0, label: '0', hint: 'Sem armadura (Nua)' },
  { value: 1, label: '1', hint: 'Couro leve' },
  { value: 2, label: '2', hint: 'Acolchoada' },
  { value: 3, label: '3', hint: 'Brigantina / Couro batido' },
  { value: 4, label: '4', hint: 'Cota de Malha' },
  { value: 5, label: '5', hint: 'Armadura de Placas' },
];

const SKILL_GROUPS_ORDER: SkillCatalogGroup[] = ['Físicas', 'Mentais', 'Sociais', 'Custom'];

export const PlayerWeaponsBox: React.FC<PlayerWeaponsBoxProps> = ({
  equippedWeapons,
  combatProfile,
  controlledEntity,
  skillCatalog,
  skillKitKeys,
  onChangeSkillKit,
  attackSkillKey,
  onChangeSkillKey,
  attackAttrKey,
  onChangeAttrKey,
  attackDifficulty,
  onChangeDifficulty,
  targetCoverage,
  onChangeTargetCoverage,
  lastAttackFeedback,
  onAdvanceAction,
  onRollWeaponAttack,
}) => {
  const [showKitConfig, setShowKitConfig] = useState(false);
  const [showV5TargetCalc, setShowV5TargetCalc] = useState(false);
  const [targetVel, setTargetVel] = useState(4);
  const [targetCombat, setTargetCombat] = useState(4);
  const [sizeAdj, setSizeAdj] = useState(0);
  const [sceneAdj, setSceneAdj] = useState(0);

  const v5HitDif = useMemo(
    () =>
      computeHitDifficulty({
        targetVelocidade: targetVel,
        targetCombat,
        sizeAdjustment: sizeAdj,
        sceneAdjustment: sceneAdj,
      }),
    [sceneAdj, sizeAdj, targetCombat, targetVel],
  );

  const kitSkillOptions = useMemo(() => {
    const validKeys = skillKitKeys.length > 0 ? skillKitKeys : [...DEFAULT_ATTACK_SKILL_KIT];
    const resolved = validKeys
      .map((k) => skillCatalog.find((opt) => opt.key === k))
      .filter((opt): opt is SkillCatalogOption => Boolean(opt));
    if (resolved.length > 0) return resolved;
    return skillCatalog.filter((opt) =>
      (DEFAULT_ATTACK_SKILL_KIT as readonly string[]).includes(opt.key)
    );
  }, [skillCatalog, skillKitKeys]);

  const groupedCatalog = useMemo(() => {
    return SKILL_GROUPS_ORDER.map((group) => ({
      group,
      items: skillCatalog.filter((item) => item.group === group),
    })).filter((entry) => entry.items.length > 0);
  }, [skillCatalog]);

  const handleToggleKitSkill = (key: string) => {
    const exists = skillKitKeys.includes(key);
    if (exists) {
      if (skillKitKeys.length <= 1) return; // Keep at least 1 skill in the kit
      const next = skillKitKeys.filter((k) => k !== key);
      onChangeSkillKit(next);
      if (attackSkillKey === key) {
        onChangeSkillKey(next[0]);
      }
      return;
    }
    onChangeSkillKit([...skillKitKeys, key]);
  };

  const handleRestoreDefaultKit = () => {
    const defaults = [...DEFAULT_ATTACK_SKILL_KIT];
    onChangeSkillKit(defaults);
    if (!defaults.includes(attackSkillKey as (typeof DEFAULT_ATTACK_SKILL_KIT)[number])) {
      onChangeSkillKey(defaults[0]);
    }
  };

  const activeCoverageHint =
    COVERAGE_PRESETS.find((c) => c.value === targetCoverage)?.hint || '';

  return (
    <div id="bt-weapons" className="scroll-mt-20 snap-start">
      <BentoBox
        title="Armas"
        titleClassName="text-amber-400"
        icon={<Swords size={14} className="text-amber-400" />}
        rightContent={
          <span className="font-mono tabular-nums text-[11px] text-white/55 whitespace-nowrap">
            {equippedWeapons.length} {equippedWeapons.length === 1 ? 'equipada' : 'equipadas'}
          </span>
        }
      >
        <div className="flex flex-col gap-4">
          {/* 1. Touch-First Combat Calibration (Skill Kit, Attribute, Difficulty, Target Coverage) */}
          <details open={equippedWeapons.length > 0}>
            <summary className="cursor-pointer text-sm font-medium text-amber-200 py-2">Ajustar ataque</summary>
          <div className="flex flex-col gap-3 p-3.5 rounded-2xl bg-black/45 border border-white/10">
            {/* Skill Segmented Grid + Configurable Kit */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-white/60">
                  Perícia do Golpe
                </span>
                <button
                  type="button"
                  onClick={() => setShowKitConfig((prev) => !prev)}
                  className={`min-h-[36px] px-2.5 rounded-lg border text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                    showKitConfig
                      ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                      : 'bg-white/[0.04] hover:bg-white/10 border-white/10 text-white/70 hover:text-white'
                  }`}
                >
                  <SlidersHorizontal size={12} />
                  <span>{showKitConfig ? 'Fechar Kit' : 'Configurar Kit'}</span>
                </button>
              </div>

              {showKitConfig && (
                <div className="p-3 rounded-xl bg-[#070411]/90 border border-amber-400/30 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-amber-300">
                      Kit de Perícias Rápidas ({kitSkillOptions.length})
                    </span>
                    <button
                      type="button"
                      onClick={handleRestoreDefaultKit}
                      className="min-h-[32px] px-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-semibold text-white/75 flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <RotateCcw size={11} />
                      <span>Restaurar Padrão</span>
                    </button>
                  </div>

                  <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1 custom-scrollbar">
                    {groupedCatalog.map(({ group, items }) => (
                      <div key={group} className="flex flex-col gap-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-white/40">
                          {group}
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1">
                          {items.map((item) => {
                            const selected = skillKitKeys.includes(item.key);
                            return (
                              <button
                                key={item.key}
                                type="button"
                                onClick={() => handleToggleKitSkill(item.key)}
                                className={`min-h-[36px] px-2 rounded-lg border text-[11px] font-medium flex items-center justify-between gap-1.5 cursor-pointer transition-colors ${
                                  selected
                                    ? 'bg-amber-500/18 border-amber-400/55 text-amber-200'
                                    : 'bg-white/[0.02] border-white/10 text-white/55 hover:text-white'
                                }`}
                              >
                                <span className="flex items-center gap-1 truncate">
                                  {selected && <Check size={11} className="text-amber-300 shrink-0" />}
                                  <span className="truncate">{item.shortLabel}</span>
                                </span>
                                <span className="font-mono tabular-nums text-[10px] font-bold shrink-0">
                                  {item.value}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {kitSkillOptions.map((opt) => {
                  const isActive = attackSkillKey === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => onChangeSkillKey(opt.key)}
                      className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                          : 'bg-white/[0.03] border-white/10 text-white/65 hover:text-white'
                      }`}
                    >
                      <span className="truncate">{opt.shortLabel}</span>
                      <span className="font-mono tabular-nums font-bold shrink-0">
                        {opt.value}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Attribute + Difficulty Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-white/10">
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-semibold text-white/60">Atributo Base</span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onChangeAttrKey('dexterity')}
                    className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                      attackAttrKey === 'dexterity'
                        ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                        : 'bg-white/[0.03] border-white/10 text-white/65 hover:text-white'
                    }`}
                  >
                    <span>Destreza</span>
                    <span className="font-mono tabular-nums font-bold">
                      +{combatProfile.dexterity}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeAttrKey('strength')}
                    className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                      attackAttrKey === 'strength'
                        ? 'bg-rose-500/20 border-rose-400/60 text-rose-200'
                        : 'bg-white/[0.03] border-white/10 text-white/65 hover:text-white'
                    }`}
                  >
                    <span>Força</span>
                    <span className="font-mono tabular-nums font-bold">
                      +{combatProfile.strength}
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-white/60">
                    Dificuldade do Teste
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowV5TargetCalc((v) => !v)}
                    className={`min-h-[28px] px-2 rounded-lg border text-[10px] font-semibold cursor-pointer transition-colors ${
                      showV5TargetCalc
                        ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                        : 'bg-white/[0.04] hover:bg-white/10 border-white/10 text-white/65 hover:text-white'
                    }`}
                  >
                    Calc. Alvo V5
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2 bg-white/[0.03] border border-white/10 rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => onChangeDifficulty(Math.max(1, attackDifficulty - 1))}
                    className="min-w-[44px] min-h-[36px] rounded-lg bg-white/5 hover:bg-white/15 text-white flex items-center justify-center cursor-pointer transition-colors"
                    aria-label="Diminuir dificuldade"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="font-mono tabular-nums font-bold text-sm text-white">
                    {attackDifficulty}
                  </span>
                  <button
                    type="button"
                    onClick={() => onChangeDifficulty(Math.min(30, attackDifficulty + 1))}
                    className="min-w-[44px] min-h-[36px] rounded-lg bg-white/5 hover:bg-white/15 text-white flex items-center justify-center cursor-pointer transition-colors"
                    aria-label="Aumentar dificuldade"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                {showV5TargetCalc && (
                  <div className="p-2.5 rounded-xl bg-[#070411]/90 border border-cyan-400/30 flex flex-col gap-2">
                    <div className="text-[10px] text-cyan-200/85 font-mono">
                      DIF V5 = Vel alvo + Combate alvo + Porte + M
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      <label className="flex flex-col gap-0.5 text-[10px] text-white/60">
                        <span>Vel alvo</span>
                        <input
                          type="number"
                          value={targetVel}
                          onChange={(e) => setTargetVel(Number(e.target.value) || 0)}
                          className="w-full rounded-lg bg-black/55 border border-white/15 px-2 py-1 text-xs font-mono text-white"
                        />
                      </label>
                      <label className="flex flex-col gap-0.5 text-[10px] text-white/60">
                        <span>Combate</span>
                        <input
                          type="number"
                          value={targetCombat}
                          onChange={(e) => setTargetCombat(Number(e.target.value) || 0)}
                          className="w-full rounded-lg bg-black/55 border border-white/15 px-2 py-1 text-xs font-mono text-white"
                        />
                      </label>
                      <label className="flex flex-col gap-0.5 text-[10px] text-white/60">
                        <span>Porte</span>
                        <input
                          type="number"
                          value={sizeAdj}
                          onChange={(e) => setSizeAdj(Number(e.target.value) || 0)}
                          className="w-full rounded-lg bg-black/55 border border-white/15 px-2 py-1 text-xs font-mono text-white"
                        />
                      </label>
                      <label className="flex flex-col gap-0.5 text-[10px] text-white/60">
                        <span>Cena M</span>
                        <input
                          type="number"
                          value={sceneAdj}
                          onChange={(e) => setSceneAdj(Number(e.target.value) || 0)}
                          className="w-full rounded-lg bg-black/55 border border-white/15 px-2 py-1 text-xs font-mono text-white"
                        />
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() => onChangeDifficulty(v5HitDif)}
                      className="min-h-[36px] w-full rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/45 text-cyan-100 text-xs font-bold font-mono cursor-pointer transition-colors"
                    >
                      Aplicar DIF {v5HitDif}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Target Coverage Segmented Bar */}
            <div className="flex flex-col gap-1.5 pt-2 border-t border-white/10">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-white/60">
                  Cobertura do Alvo
                </span>
                <span className="text-[11px] text-white/45 truncate">{activeCoverageHint}</span>
              </div>
              <div className="grid grid-cols-7 gap-1">
                {COVERAGE_PRESETS.map((preset) => {
                  const isActive = targetCoverage === preset.value;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => onChangeTargetCoverage(preset.value)}
                      className={`min-h-[44px] rounded-xl border font-mono tabular-nums text-xs font-bold flex items-center justify-center cursor-pointer transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-violet-500/25 border-violet-400/60 text-violet-200'
                          : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white'
                      }`}
                      title={preset.hint}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          </details>
          {/* 2. Equipped Weapons Cards */}
          {equippedWeapons.length > 0 ? (
            <div className="flex flex-col gap-3">
              {equippedWeapons.map((weapon) => {
                const suggestedSkill = getWeaponDefaultSkill(weapon);
                const durabilityText =
                  typeof weapon.durabilityCurrent === 'number' &&
                  typeof weapon.durabilityMax === 'number'
                    ? `Dur ${weapon.durabilityCurrent}/${weapon.durabilityMax}`
                    : null;

                const thrustType = formatDamageTypeShort(weapon.thrust.type);
                const swingType = formatDamageTypeShort(weapon.swing.type);

                return (
                  <div
                    key={weapon.id}
                    className="p-3.5 rounded-2xl bg-black/45 border border-amber-500/25 flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
                      <div className="min-w-0">
                        <h3 className="font-bold text-amber-200 text-sm truncate">
                          {weapon.name}
                        </h3>
                        <p className="text-[11px] text-white/50 font-mono tabular-nums truncate">
                          Alcance {weapon.reach || '—'}
                          {durabilityText ? ` · ${durabilityText}` : ''}
                        </p>
                      </div>
                      {suggestedSkill !== attackSkillKey && (
                        <button
                          type="button"
                          onClick={() => onChangeSkillKey(suggestedSkill)}
                          className="min-h-[36px] px-2.5 rounded-lg bg-white/5 hover:bg-amber-500/15 border border-white/10 text-[11px] text-amber-300 font-semibold cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Usar {suggestedSkill === 'marksmanship' ? 'Pontaria' : suggestedSkill === 'brawl' ? 'Briga' : 'Brancas'}
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {/* Estocada */}
                      <div className="bg-white/[0.03] border border-white/10 rounded-xl p-3 flex flex-col gap-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[11px] text-cyan-300 uppercase tracking-wider">
                            Estocada
                          </span>
                          <span className="font-mono tabular-nums text-[11px] font-bold text-cyan-200/90">
                            {weapon.thrust.ap} AP
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5 text-center bg-black/35 rounded-lg p-1.5 border border-white/5">
                          <div>
                            <div className="text-[9px] uppercase text-white/40">Dano</div>
                            <div className="font-mono tabular-nums text-xs font-bold text-white">
                              {weapon.thrust.damage || '—'}
                            </div>
                          </div>
                          <div>
                            <div className="text-[9px] uppercase text-white/40">Tipo</div>
                            <div className="font-mono text-xs font-bold text-cyan-200">
                              {thrustType}
                            </div>
                          </div>
                          <div>
                            <div className="text-[9px] uppercase text-white/40">Prec</div>
                            <div className="font-mono tabular-nums text-xs font-bold text-white">
                              {weapon.thrust.precision >= 0
                                ? `+${weapon.thrust.precision}`
                                : weapon.thrust.precision}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={!controlledEntity}
                            onClick={() =>
                              controlledEntity &&
                              onAdvanceAction(
                                controlledEntity.id,
                                Math.max(1, weapon.thrust.ap),
                                { resetDefenseChain: true }
                              )
                            }
                            className="min-h-[44px] flex-1 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white font-mono tabular-nums font-bold text-xs cursor-pointer transition-colors whitespace-nowrap"
                          >
                            +{weapon.thrust.ap} AP
                          </button>
                          <button
                            type="button"
                            disabled={!controlledEntity}
                            onClick={() =>
                              controlledEntity &&
                              onRollWeaponAttack(
                                controlledEntity,
                                weapon.name,
                                'Estocada',
                                weapon.thrust.ap,
                                weapon.thrust.damage,
                                weapon.thrust.precision
                              )
                            }
                            className="min-h-[44px] flex-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 disabled:opacity-40 border border-amber-400/45 text-amber-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                          >
                            <Dices size={14} />
                            <span>Atacar</span>
                          </button>
                        </div>
                      </div>

                      {/* Balanço */}
                      <div className="bg-white/[0.03] border border-white/10 rounded-xl p-3 flex flex-col gap-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[11px] text-amber-300 uppercase tracking-wider">
                            Balanço
                          </span>
                          <span className="font-mono tabular-nums text-[11px] font-bold text-amber-200/90">
                            {weapon.swing.ap} AP
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5 text-center bg-black/35 rounded-lg p-1.5 border border-white/5">
                          <div>
                            <div className="text-[9px] uppercase text-white/40">Dano</div>
                            <div className="font-mono tabular-nums text-xs font-bold text-white">
                              {weapon.swing.damage || '—'}
                            </div>
                          </div>
                          <div>
                            <div className="text-[9px] uppercase text-white/40">Tipo</div>
                            <div className="font-mono text-xs font-bold text-amber-200">
                              {swingType}
                            </div>
                          </div>
                          <div>
                            <div className="text-[9px] uppercase text-white/40">Prec</div>
                            <div className="font-mono tabular-nums text-xs font-bold text-white">
                              {weapon.swing.precision >= 0
                                ? `+${weapon.swing.precision}`
                                : weapon.swing.precision}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={!controlledEntity}
                            onClick={() =>
                              controlledEntity &&
                              onAdvanceAction(
                                controlledEntity.id,
                                Math.max(1, weapon.swing.ap),
                                { resetDefenseChain: true }
                              )
                            }
                            className="min-h-[44px] flex-1 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white font-mono tabular-nums font-bold text-xs cursor-pointer transition-colors whitespace-nowrap"
                          >
                            +{weapon.swing.ap} AP
                          </button>
                          <button
                            type="button"
                            disabled={!controlledEntity}
                            onClick={() =>
                              controlledEntity &&
                              onRollWeaponAttack(
                                controlledEntity,
                                weapon.name,
                                'Balanço',
                                weapon.swing.ap,
                                weapon.swing.damage,
                                weapon.swing.precision
                              )
                            }
                            className="min-h-[44px] flex-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 disabled:opacity-40 border border-amber-400/45 text-amber-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                          >
                            <Dices size={14} />
                            <span>Atacar</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-black/35 border border-white/10 text-xs text-white/55">
              Equipe uma arma no inventário para atacar.
            </div>
          )}

          {/* 3. Last Attack Feedback */}
          {lastAttackFeedback && (
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/35 flex flex-col gap-1.5 text-xs">
              <div className="flex items-center justify-between gap-2 font-bold text-amber-200">
                <span className="truncate">
                  {lastAttackFeedback.weaponName} · {lastAttackFeedback.mode} (+
                  {lastAttackFeedback.apCost} AP)
                </span>
                <span className="font-mono tabular-nums shrink-0">
                  {lastAttackFeedback.check.outcomeLabel}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-white/80 font-mono tabular-nums text-[11px]">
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
      </BentoBox>
    </div>
  );
};
