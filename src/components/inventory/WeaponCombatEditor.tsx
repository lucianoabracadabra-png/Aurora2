import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { parseDamageFormula, stepFormulaDie, stepFormulaFlat, stepReachString } from '../../utils/itemPaBuilder';
import { CosmicSlider } from '../ui/CosmicControls';

export const DAMAGE_TYPE_OPTIONS: { value: 'cor' | 'per' | 'esm'; label: string }[] = [
  { value: 'cor', label: 'Cortante' },
  { value: 'per', label: 'Perfurante' },
  { value: 'esm', label: 'Esmagamento' },
];

export const DamageTypeSwitch: React.FC<{
  value: string;
  onChange: (nextType: 'cor' | 'per' | 'esm') => void;
  ariaLabel?: string;
  onHoverChange?: (fullName: string | null) => void;
  showLabel?: boolean;
}> = ({ value, onChange, ariaLabel = 'Tipo de dano', onHoverChange, showLabel = false }) => {
  const normalized = (value || 'cor').toLowerCase().slice(0, 3);
  const [internalHovered, setInternalHovered] = React.useState<string | null>(null);
  const activeLabel =
    DAMAGE_TYPE_OPTIONS.find((opt) => opt.value === normalized)?.label || 'Cortante';
  const displayedLabel = internalHovered || activeLabel;

  const switchElement = (
    <div
      className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/55 border border-white/10"
      role="group"
      aria-label={ariaLabel}
    >
      {DAMAGE_TYPE_OPTIONS.map((opt) => {
        const isActive = normalized === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            title={opt.label}
            aria-pressed={isActive}
            onClick={() => {
              onChange(opt.value);
              setInternalHovered(opt.label);
              onHoverChange?.(opt.label);
            }}
            onMouseEnter={() => {
              setInternalHovered(opt.label);
              onHoverChange?.(opt.label);
            }}
            onMouseLeave={() => {
              setInternalHovered(null);
              onHoverChange?.(null);
            }}
            className={`min-h-[34px] px-1.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap truncate ${
              isActive
                ? 'bg-amber-500/25 border border-amber-400/60 text-amber-200 shadow-sm'
                : 'border border-transparent text-white/55 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            {opt.value.toUpperCase()}
          </button>
        );
      })}
    </div>
  );

  if (!showLabel) return switchElement;

  return (
    <div className="flex flex-col gap-1 pt-1">
      <div className="flex items-center justify-between gap-2 px-0.5">
        <span className="text-[9px] text-white/50 uppercase font-semibold">
          Tipo de Dano
        </span>
        <span className="text-[10px] font-semibold text-amber-200/85">
          {displayedLabel}
        </span>
      </div>
      {switchElement}
    </div>
  );
};

interface AttackColumnProps {
  title: string;
  accentClass: string;
  containerClass: string;
  damage: string;
  damageType: string;
  ap: number;
  precision: number;
  onChangeDamage: (next: string) => void;
  onChangeType: (next: string) => void;
  onChangeAP: (next: number) => void;
  onChangePrecision: (next: number) => void;
  onOpenDiceGrowth: () => void;
}

const WeaponAttackColumn: React.FC<AttackColumnProps> = ({
  title,
  accentClass,
  containerClass,
  damage,
  damageType,
  ap,
  precision,
  onChangeDamage,
  onChangeType,
  onChangeAP,
  onChangePrecision,
  onOpenDiceGrowth,
}) => {
  const parsed = parseDamageFormula(damage);
  const [hoveredDamageTypeLabel, setHoveredDamageTypeLabel] = React.useState<string | null>(null);
  const activeDamageTypeLabel =
    DAMAGE_TYPE_OPTIONS.find((opt) => opt.value === (damageType || 'cor').toLowerCase().slice(0, 3))
      ?.label || 'Cortante';
  const displayedDamageTypeLabel = hoveredDamageTypeLabel || activeDamageTypeLabel;

  return (
    <div className={`p-3 rounded-xl border flex flex-col gap-2.5 ${containerClass}`}>
      <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
        <span className={`text-[10px] font-black uppercase tracking-widest ${accentClass}`}>
          {title}
        </span>
        <span className="text-[10px] font-mono text-white/45">
          Nv {parsed.growthLevelIndex + 1}
        </span>
      </div>

      {/* Minor-Tweaks-style 2x2 Stepper Grid */}
      <div className="grid grid-cols-2 gap-2">
        {/* Dano (clickable para Crescimento de Dado + steppers não-lineares) */}
        <div className="flex flex-col items-center gap-1 bg-black/45 p-2 rounded-xl border border-white/10">
          <div className="flex items-center justify-center gap-1 w-full">
            <button
              type="button"
              onClick={() => onChangeDamage(stepFormulaDie(damage, -1))}
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center cursor-pointer transition-colors shrink-0"
              aria-label={`Diminuir dado de ${title}`}
            >
              <Minus size={12} />
            </button>
            <button
              type="button"
              onClick={onOpenDiceGrowth}
              className="flex-1 min-h-[28px] px-1 rounded-lg bg-transparent border border-transparent hover:bg-white/10 font-mono font-bold text-amber-300 hover:text-amber-200 text-xs flex items-center justify-center cursor-pointer transition-colors"
              title="Abrir Crescimento de Dado"
            >
              <span className="truncate">{parsed.dieLabel}</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeDamage(stepFormulaDie(damage, 1))}
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center cursor-pointer transition-colors shrink-0"
              aria-label={`Aumentar dado de ${title}`}
            >
              <Plus size={12} />
            </button>
          </div>
          <span className="text-[9px] text-white/50 uppercase font-semibold leading-none">
            Dano
          </span>
        </div>

        {/* Fixo */}
        <div className="flex flex-col items-center gap-1 bg-black/45 p-2 rounded-xl border border-white/10">
          <div className="flex items-center justify-center gap-1.5 w-full">
            <button
              type="button"
              onClick={() => onChangeDamage(stepFormulaFlat(damage, -1))}
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center cursor-pointer transition-colors shrink-0"
              aria-label={`Diminuir bônus fixo de ${title}`}
            >
              <Minus size={12} />
            </button>
            <span className="font-mono font-bold text-amber-300 flex-1 text-center tabular-nums">
              {parsed.flatBonus >= 0 ? `+${parsed.flatBonus}` : parsed.flatBonus}
            </span>
            <button
              type="button"
              onClick={() => onChangeDamage(stepFormulaFlat(damage, 1))}
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center cursor-pointer transition-colors shrink-0"
              aria-label={`Aumentar bônus fixo de ${title}`}
            >
              <Plus size={12} />
            </button>
          </div>
          <span className="text-[9px] text-white/50 uppercase font-semibold leading-none">
            Fixo
          </span>
        </div>

        {/* AP */}
        <div className="flex flex-col items-center gap-1 bg-black/45 p-2 rounded-xl border border-white/10">
          <div className="flex items-center justify-center gap-1.5 w-full">
            <button
              type="button"
              onClick={() => onChangeAP(Math.max(1, ap - 1))}
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center cursor-pointer transition-colors shrink-0"
              aria-label={`Diminuir AP de ${title}`}
            >
              <Minus size={12} />
            </button>
            <span className="font-mono font-bold text-cyan-300 flex-1 text-center tabular-nums">
              {ap}
            </span>
            <button
              type="button"
              onClick={() => onChangeAP(Math.min(20, ap + 1))}
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center cursor-pointer transition-colors shrink-0"
              aria-label={`Aumentar AP de ${title}`}
            >
              <Plus size={12} />
            </button>
          </div>
          <span className="text-[9px] text-white/50 uppercase font-semibold leading-none">
            Custo (AP)
          </span>
        </div>

        {/* Precisão */}
        <div className="flex flex-col items-center gap-1 bg-black/45 p-2 rounded-xl border border-white/10">
          <div className="flex items-center justify-center gap-1.5 w-full">
            <button
              type="button"
              onClick={() => onChangePrecision(Math.max(-10, precision - 1))}
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center cursor-pointer transition-colors shrink-0"
              aria-label={`Diminuir precisão de ${title}`}
            >
              <Minus size={12} />
            </button>
            <span className="font-mono font-bold text-emerald-300 flex-1 text-center tabular-nums">
              {precision >= 0 ? `+${precision}` : precision}
            </span>
            <button
              type="button"
              onClick={() => onChangePrecision(Math.min(20, precision + 1))}
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center cursor-pointer transition-colors shrink-0"
              aria-label={`Aumentar precisão de ${title}`}
            >
              <Plus size={12} />
            </button>
          </div>
          <span className="text-[9px] text-white/50 uppercase font-semibold leading-none">
            Precisão
          </span>
        </div>
      </div>

      {/* Switch de 3 Tipos de Dano abaixo da seção */}
      <div className="flex flex-col gap-1 pt-1">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <span className="text-[9px] text-white/50 uppercase font-semibold">
            Tipo de Dano
          </span>
          <span className="text-[10px] font-semibold text-amber-200/85">
            {displayedDamageTypeLabel}
          </span>
        </div>
        <DamageTypeSwitch
          value={damageType}
          onChange={onChangeType}
          onHoverChange={setHoveredDamageTypeLabel}
          ariaLabel={`Tipo de dano para ${title}`}
        />
      </div>
    </div>
  );
};

interface WeaponCombatEditorProps {
  swingDmg: string;
  swingType: string;
  swingAP: number;
  swingPre: number;
  onChangeSwingDmg: (next: string) => void;
  onChangeSwingType: (next: string) => void;
  onChangeSwingAP: (next: number) => void;
  onChangeSwingPre: (next: number) => void;
  thrustDmg: string;
  thrustType: string;
  thrustAP: number;
  thrustPre: number;
  onChangeThrustDmg: (next: string) => void;
  onChangeThrustType: (next: string) => void;
  onChangeThrustAP: (next: number) => void;
  onChangeThrustPre: (next: number) => void;
  reach: string;
  onChangeReach: (next: string) => void;
  resistance: number;
  onChangeResistance: (next: number) => void;
  durabilityMax: number;
  onChangeDurabilityMax: (next: number) => void;
  durabilityCurrent?: number;
  onChangeDurabilityCurrent?: (next: number) => void;
  onOpenDiceGrowth: (attackKind: 'swing' | 'thrust') => void;
}

export const WeaponCombatEditor: React.FC<WeaponCombatEditorProps> = ({
  swingDmg,
  swingType,
  swingAP,
  swingPre,
  onChangeSwingDmg,
  onChangeSwingType,
  onChangeSwingAP,
  onChangeSwingPre,
  thrustDmg,
  thrustType,
  thrustAP,
  thrustPre,
  onChangeThrustDmg,
  onChangeThrustType,
  onChangeThrustAP,
  onChangeThrustPre,
  reach,
  onChangeReach,
  resistance,
  onChangeResistance,
  durabilityMax,
  onChangeDurabilityMax,
  durabilityCurrent,
  onChangeDurabilityCurrent,
  onOpenDiceGrowth,
}) => {
  return (
    <div className="flex flex-col gap-3 bg-amber-500/[0.04] border border-amber-500/20 rounded-xl p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
          Atributos de Combate da Arma
        </span>
      </div>

      {/* 2 Colunas: Balanço | Estocada */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <WeaponAttackColumn
          title="Balanço"
          accentClass="text-amber-300"
          containerClass="bg-amber-500/[0.04] border-amber-500/20"
          damage={swingDmg}
          damageType={swingType}
          ap={swingAP}
          precision={swingPre}
          onChangeDamage={onChangeSwingDmg}
          onChangeType={onChangeSwingType}
          onChangeAP={onChangeSwingAP}
          onChangePrecision={onChangeSwingPre}
          onOpenDiceGrowth={() => onOpenDiceGrowth('swing')}
        />

        <WeaponAttackColumn
          title="Estocada"
          accentClass="text-cyan-300"
          containerClass="bg-cyan-500/[0.04] border-cyan-500/20"
          damage={thrustDmg}
          damageType={thrustType}
          ap={thrustAP}
          precision={thrustPre}
          onChangeDamage={onChangeThrustDmg}
          onChangeType={onChangeThrustType}
          onChangeAP={onChangeThrustAP}
          onChangePrecision={onChangeThrustPre}
          onOpenDiceGrowth={() => onOpenDiceGrowth('thrust')}
        />
      </div>

      {/* Propriedades Gerais no estilo Minor Tweaks (+/-) */}
      <div
        className={`grid grid-cols-1 ${
          onChangeDurabilityCurrent ? 'sm:grid-cols-4' : 'sm:grid-cols-3'
        } gap-2 pt-2 border-t border-amber-500/15`}
      >
        {/* Alcance */}
        <div className="flex flex-col items-center gap-1 bg-black/45 p-2 rounded-xl border border-white/10">
          <div className="flex items-center justify-center gap-1.5 w-full">
            <button
              type="button"
              onClick={() => onChangeReach(stepReachString(reach || '1', -1))}
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center cursor-pointer transition-colors shrink-0"
              aria-label="Diminuir alcance"
            >
              <Minus size={12} />
            </button>
            <input
              type="text"
              value={reach}
              onChange={(e) => onChangeReach(e.target.value)}
              placeholder="2"
              className="w-12 bg-transparent border-b border-white/15 focus:border-amber-400 text-center font-mono font-bold text-amber-300 text-xs focus:outline-none"
            />
            <button
              type="button"
              onClick={() => onChangeReach(stepReachString(reach || '1', 1))}
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center cursor-pointer transition-colors shrink-0"
              aria-label="Aumentar alcance"
            >
              <Plus size={12} />
            </button>
          </div>
          <span className="text-[9px] text-white/50 uppercase font-semibold leading-none">
            Alcance
          </span>
        </div>

        {/* Resistência */}
        <div className="flex flex-col items-center gap-1 bg-black/45 p-2 rounded-xl border border-white/10">
          <div className="flex items-center justify-center gap-1.5 w-full">
            <button
              type="button"
              onClick={() => onChangeResistance(Math.max(0, resistance - 1))}
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center cursor-pointer transition-colors shrink-0"
              aria-label="Diminuir resistência"
            >
              <Minus size={12} />
            </button>
            <span className="font-mono font-bold text-emerald-300 flex-1 text-center tabular-nums">
              {resistance}
            </span>
            <button
              type="button"
              onClick={() => onChangeResistance(resistance + 1)}
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center cursor-pointer transition-colors shrink-0"
              aria-label="Aumentar resistência"
            >
              <Plus size={12} />
            </button>
          </div>
          <span className="text-[9px] text-white/50 uppercase font-semibold leading-none">
            Resistência
          </span>
        </div>

        {/* Durabilidade Máx */}
        <div className="flex flex-col items-center gap-1 bg-black/45 p-2 rounded-xl border border-white/10">
          <div className="flex items-center justify-center gap-1 w-full">
            <button
              type="button"
              onClick={() => onChangeDurabilityMax(Math.max(0, durabilityMax - 2))}
              className="px-1.5 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-mono text-[11px] font-bold flex items-center justify-center cursor-pointer transition-colors shrink-0"
              aria-label="Diminuir durabilidade máxima em 2"
            >
              -2
            </button>
            <span className="font-mono font-bold text-cyan-300 flex-1 text-center tabular-nums">
              {durabilityMax}
            </span>
            <button
              type="button"
              onClick={() => onChangeDurabilityMax(durabilityMax + 2)}
              className="px-1.5 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-mono text-[11px] font-bold flex items-center justify-center cursor-pointer transition-colors shrink-0"
              aria-label="Aumentar durabilidade máxima em 2"
            >
              +2
            </button>
          </div>
          <span className="text-[9px] text-white/50 uppercase font-semibold leading-none">
            Durab. Máx
          </span>
        </div>

        {/* Durabilidade Atual (quando em edição) */}
        {onChangeDurabilityCurrent && typeof durabilityCurrent === 'number' && (
          <div className="flex flex-col items-center gap-1 bg-black/45 p-2 rounded-xl border border-white/10">
            <div className="flex items-center justify-center gap-1.5 w-full">
              <button
                type="button"
                onClick={() => onChangeDurabilityCurrent(Math.max(0, durabilityCurrent - 1))}
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center cursor-pointer transition-colors shrink-0"
                aria-label="Diminuir durabilidade atual"
              >
                <Minus size={12} />
              </button>
              <span className="font-mono font-bold text-sky-300 flex-1 text-center tabular-nums">
                {durabilityCurrent}
              </span>
              <button
                type="button"
                onClick={() =>
                  onChangeDurabilityCurrent(Math.min(durabilityMax, durabilityCurrent + 1))
                }
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center cursor-pointer transition-colors shrink-0"
                aria-label="Aumentar durabilidade atual"
              >
                <Plus size={12} />
              </button>
            </div>
            <span className="text-[9px] text-white/50 uppercase font-semibold leading-none">
              Durab. Atual
            </span>
          </div>
        )}
      </div>

      {onChangeDurabilityCurrent && typeof durabilityCurrent === 'number' && (
        <div className="pt-1.5 border-t border-white/5 flex flex-col gap-1">
          <div className="flex items-center justify-between text-[10px]">
            <span className="text-white/55 uppercase font-semibold">Ajuste Rápido de Durabilidade</span>
            <span className="font-mono font-bold text-cyan-300">
              {durabilityCurrent} / {durabilityMax}
            </span>
          </div>
          <CosmicSlider
            theme="durability"
            min={0}
            max={Math.max(1, durabilityMax)}
            value={durabilityCurrent}
            onChange={onChangeDurabilityCurrent}
            ariaLabel="Durabilidade da Arma"
          />
        </div>
      )}
    </div>
  );
};
