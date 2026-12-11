import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  Compass,
  Flame,
  MapPin,
  Sparkles,
  Target,
  User,
} from 'lucide-react';
import {
  Alignment as AlignmentType,
  Attributes as AttributesType,
  CharacterData,
  Domains as DomainsType,
  FocusConfig,
  FocusDistributionType,
  FocusLevel,
  Identity as IdentityType,
  Personality as PersonalityType,
  Skills as SkillsType,
} from '../../types';
import { Alignment } from '../Alignment';
import { Personality } from '../Personality';
import { Domains } from '../Domains';
import { Spiritus } from '../Spiritus';
import { AttributeInput } from '../AttributeInput';
import { DotRating } from '../DotRating';
import { CustomSkillsSection } from '../CustomSkillsSection';
import { AutoGrowTextarea } from '../ui/AutoGrowTextarea';
import { LanguageSelector } from '../atlas/LanguageSelector';
import {
  AtlasRegionPickerModal,
  resolveOriginZoneId,
} from '../atlas/AtlasRegionPickerModal';
import { SHEET_AXIS_DEFINITIONS } from '../../data/sheetAxisDefinitions';
import {
  FOCUS_LABELS,
  FOCUS_PRESETS,
  getAttributeCost,
  getSkillCost,
  normalizeFocusLevel,
} from '../../utils/expCalculations';

export type IdentityMissingKey =
  | 'name'
  | 'playerName'
  | 'archetype'
  | 'age'
  | 'height'
  | 'weight'
  | 'hair'
  | 'eyes'
  | 'skin'
  | 'origin'
  | 'languages';

const IDENTITY_FIELD_LABELS: Record<IdentityMissingKey, string> = {
  name: 'Nome do Personagem',
  playerName: 'Nome do Jogador',
  archetype: 'Arquétipo',
  age: 'Idade',
  height: 'Altura',
  weight: 'Peso',
  hair: 'Cabelo',
  eyes: 'Olhos',
  skin: 'Pele',
  origin: 'Origem (Região do Atlas)',
  languages: 'Idiomas (ao menos 1)',
};

export function getMissingIdentityFields(identity: IdentityType): IdentityMissingKey[] {
  const missing: IdentityMissingKey[] = [];
  if (!identity.name?.trim()) missing.push('name');
  if (!identity.playerName?.trim()) missing.push('playerName');
  if (!identity.archetype?.trim()) missing.push('archetype');
  if (!identity.age?.trim()) missing.push('age');
  if (!identity.height?.trim()) missing.push('height');
  if (!identity.weight?.trim()) missing.push('weight');
  if (!identity.hair?.trim()) missing.push('hair');
  if (!identity.eyes?.trim()) missing.push('eyes');
  if (!identity.skin?.trim()) missing.push('skin');
  if (!identity.origin?.trim()) missing.push('origin');
  if (!Array.isArray(identity.languages) || identity.languages.length === 0) {
    missing.push('languages');
  }
  return missing;
}

const WizardField: React.FC<{
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
  required?: boolean;
  invalid?: boolean;
  fullWidth?: boolean;
}> = ({
  label,
  value,
  onChange,
  placeholder,
  required = true,
  invalid = false,
  fullWidth = false,
}) => (
  <div className={`flex flex-col gap-1.5 ${fullWidth ? 'col-span-full' : ''}`}>
    <label className="text-[11px] font-semibold uppercase tracking-wider text-violet-300/80 flex items-center gap-1">
      <span>{label}</span>
      {required && <span className="text-amber-400">*</span>}
    </label>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full px-3.5 py-2.5 rounded-xl bg-black/50 border text-sm text-slate-100 placeholder:text-white/25 outline-none transition-colors ${
        invalid
          ? 'border-rose-400/75 focus:border-rose-400 bg-rose-950/15'
          : 'border-white/12 focus:border-violet-400'
      }`}
    />
  </div>
);

// ============================================================================
// ETAPA 1 — IDENTIDADE DO PERSONAGEM
// ============================================================================
export const WizardStepIdentity: React.FC<{
  identity: IdentityType;
  updateIdentity: (field: keyof IdentityType, value: string | string[]) => void;
  onOpenAtlasAt: (zoneId: string) => void;
  showValidationErrors: boolean;
}> = ({ identity, updateIdentity, onOpenAtlasAt, showValidationErrors }) => {
  const [isRegionPickerOpen, setIsRegionPickerOpen] = useState(false);

  const missingFields = useMemo(() => getMissingIdentityFields(identity), [identity]);
  const missingSet = useMemo(() => new Set(missingFields), [missingFields]);
  const resolvedZoneId = useMemo(
    () => resolveOriginZoneId(identity.origin, identity.originZoneId),
    [identity.origin, identity.originZoneId]
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-2xl border border-violet-500/20 bg-white/[0.02] p-4 flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-400/30 flex items-center justify-center text-violet-300 shrink-0">
          <User size={18} />
        </div>
        <div className="text-xs text-white/75 leading-relaxed">
          Defina todos os traços essenciais da identidade para prosseguir.{' '}
          <span className="text-cyan-300 font-medium">Ideais</span> é opcional nesta etapa, e{' '}
          <span className="text-violet-300 font-medium">Background &amp; História</span> aparecerá logo após o Alinhamento.
        </div>
      </div>

      {showValidationErrors && missingFields.length > 0 && (
        <div className="rounded-2xl border border-rose-500/45 bg-rose-500/12 p-3.5 text-xs text-rose-200 flex items-start gap-2.5 animate-in fade-in">
          <AlertCircle size={16} className="text-rose-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-rose-100 mb-0.5">
              Preencha os campos obrigatórios antes de avançar:
            </p>
            <p className="text-rose-200/85">
              {missingFields.map((k) => IDENTITY_FIELD_LABELS[k]).join(', ')}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <WizardField
          label="Nome do Personagem"
          value={identity.name || ''}
          onChange={(v) => updateIdentity('name', v)}
          placeholder="Ex: Kaelen Vance"
          invalid={showValidationErrors && missingSet.has('name')}
        />
        <WizardField
          label="Nome do Jogador"
          value={identity.playerName || ''}
          onChange={(v) => updateIdentity('playerName', v)}
          placeholder="Seu nome na campanha"
          invalid={showValidationErrors && missingSet.has('playerName')}
        />
        <WizardField
          label="Arquétipo"
          value={identity.archetype || ''}
          onChange={(v) => updateIdentity('archetype', v)}
          placeholder="Ex: Batedor, Erudito, Guardião"
          invalid={showValidationErrors && missingSet.has('archetype')}
        />

        <WizardField
          label="Idade"
          value={identity.age || ''}
          onChange={(v) => updateIdentity('age', v)}
          placeholder="Ex: 24 anos"
          invalid={showValidationErrors && missingSet.has('age')}
        />
        <WizardField
          label="Altura"
          value={identity.height || ''}
          onChange={(v) => updateIdentity('height', v)}
          placeholder="Ex: 1,78m"
          invalid={showValidationErrors && missingSet.has('height')}
        />
        <WizardField
          label="Peso"
          value={identity.weight || ''}
          onChange={(v) => updateIdentity('weight', v)}
          placeholder="Ex: 72kg"
          invalid={showValidationErrors && missingSet.has('weight')}
        />

        <WizardField
          label="Cabelo"
          value={identity.hair || ''}
          onChange={(v) => updateIdentity('hair', v)}
          placeholder="Ex: Castanho longo"
          invalid={showValidationErrors && missingSet.has('hair')}
        />
        <WizardField
          label="Olhos"
          value={identity.eyes || ''}
          onChange={(v) => updateIdentity('eyes', v)}
          placeholder="Ex: Âmbar"
          invalid={showValidationErrors && missingSet.has('eyes')}
        />
        <WizardField
          label="Pele"
          value={identity.skin || ''}
          onChange={(v) => updateIdentity('skin', v)}
          placeholder="Ex: Oliva"
          invalid={showValidationErrors && missingSet.has('skin')}
        />

        {/* Origem Interativa com Atlas */}
        <div className="col-span-full flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-violet-300/80 flex items-center gap-1">
              <Compass size={13} className="text-amber-400" />
              <span>Origem</span>
              <span className="text-amber-400">*</span>
            </label>
            <button
              type="button"
              onClick={() => setIsRegionPickerOpen(true)}
              className="text-xs font-semibold text-amber-300 hover:text-amber-200 px-3 py-1 rounded-lg bg-amber-500/12 hover:bg-amber-500/20 border border-amber-400/35 transition-colors cursor-pointer"
            >
              {identity.origin ? 'Trocar Região no Atlas' : 'Escolher Região do Atlas'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {identity.origin ? (
              <button
                type="button"
                onClick={() => onOpenAtlasAt(resolvedZoneId || '3')}
                className="flex-1 min-w-[220px] flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-amber-400/40 bg-amber-500/10 hover:bg-amber-500/18 text-left transition-all cursor-pointer group"
                title="Clique para abrir o Atlas diretamente nesta região"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <MapPin size={15} className="text-amber-400 shrink-0" />
                  <span className="text-sm font-semibold text-amber-100 truncate">
                    {identity.origin}
                  </span>
                </span>
                <span className="text-[11px] font-semibold text-amber-300/90 group-hover:text-amber-200 shrink-0">
                  Abrir Mapa →
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsRegionPickerOpen(true)}
                className={`flex-1 min-w-[220px] flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  showValidationErrors && missingSet.has('origin')
                    ? 'border-rose-400/75 bg-rose-950/15 text-rose-200'
                    : 'border-white/15 bg-black/50 hover:border-amber-400/50 text-white/45 hover:text-white/80'
                }`}
              >
                <span className="text-sm italic">
                  Clique aqui para escolher a região de origem no Atlas...
                </span>
                <Compass size={16} className="text-amber-400 shrink-0" />
              </button>
            )}
          </div>
        </div>

        {/* Idiomas (mínimo 1) */}
        <div
          className={`col-span-full p-3.5 rounded-2xl border transition-colors ${
            showValidationErrors && missingSet.has('languages')
              ? 'border-rose-400/70 bg-rose-950/15'
              : 'border-white/10 bg-black/30'
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-violet-300/80">
              Idiomas Falados <span className="text-amber-400">*</span>
            </span>
            <span className="text-[11px] text-white/50">
              Escolha ao menos 1 idioma da ficha
            </span>
          </div>
          <LanguageSelector
            selectedLanguages={identity.languages || []}
            onChange={(langs) => updateIdentity('languages', langs)}
            readonly={false}
            showAtlasShortcut={true}
            onOpenAtlas={onOpenAtlasAt}
          />
        </div>

        {/* Ideais (Opcional) */}
        <div className="col-span-full flex flex-col gap-1.5">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-violet-300/80 flex items-center gap-1.5">
            <span>Ideais</span>
            <span className="text-[10px] font-normal lowercase text-white/45">(opcional)</span>
          </label>
          <AutoGrowTextarea
            value={identity.ideals || ''}
            onChange={(e) => updateIdentity('ideals', e.target.value)}
            placeholder="Princípios, ambições ou juramentos que movem o personagem..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/12 focus:border-violet-400 text-sm text-slate-100 placeholder:text-white/25 outline-none min-h-[58px]"
          />
        </div>
      </div>

      <AtlasRegionPickerModal
        isOpen={isRegionPickerOpen}
        onClose={() => setIsRegionPickerOpen(false)}
        selectedZoneId={identity.originZoneId}
        currentOriginText={identity.origin}
        onSelectRegion={({ originText, originZoneId, suggestedLanguages }) => {
          updateIdentity('origin', originText);
          updateIdentity('originZoneId', originZoneId);
          if (suggestedLanguages && suggestedLanguages.length > 0) {
            const current = Array.isArray(identity.languages) ? identity.languages : [];
            const merged = Array.from(new Set([...current, ...suggestedLanguages.slice(0, 2)]));
            updateIdentity('languages', merged);
          }
        }}
        onOpenAtlasAt={(zoneId) => onOpenAtlasAt(zoneId)}
      />
    </div>
  );
};

// ============================================================================
// ETAPA 2 — ALINHAMENTO + BACKGROUND & HISTÓRIA (EM SEGUIDA)
// ============================================================================
export const WizardStepAlignmentBackground: React.FC<{
  alignment: AlignmentType;
  updateAlignment: (field: keyof AlignmentType, value: number) => void;
  identity: IdentityType;
  updateIdentity: (field: keyof IdentityType, value: string | string[]) => void;
}> = ({ alignment, updateAlignment, identity, updateIdentity }) => {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-widest text-violet-300">
            Alinhamento Moral &amp; Filosófico
          </h3>
          <span className="text-xs text-white/50">
            Clique em cada eixo para alternar os polos
          </span>
        </div>
        <Alignment data={alignment} update={updateAlignment} readonly={false} expanded={true} />
      </div>

      <div className="pt-5 border-t border-white/10 flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-widest text-violet-300 flex items-center gap-2">
            <BookOpen size={14} className="text-violet-400" />
            <span>Background &amp; História</span>
          </label>
          <span className="text-xs text-white/45">Opcional — alimenta as sugestões da IA</span>
        </div>
        <AutoGrowTextarea
          value={identity.background || ''}
          onChange={(e) => updateIdentity('background', e.target.value)}
          placeholder="Escreva a trajetória, vínculos, traumas ou memórias marcantes do personagem..."
          className="w-full px-4 py-3 rounded-2xl bg-black/50 border border-white/12 focus:border-violet-400 text-sm text-slate-100 placeholder:text-white/25 outline-none min-h-[150px] leading-relaxed"
        />
      </div>
    </div>
  );
};

// ============================================================================
// ETAPAS 3, 4, 5 — PERSONALIDADE / DOMÍNIOS / SPIRITUS
// ============================================================================
export const WizardStepCoreStats: React.FC<{
  mode: 'personality' | 'domains' | 'spiritus';
  data: CharacterData;
  updatePersonality: (field: keyof PersonalityType, value: number) => void;
  updateDomains: (field: keyof DomainsType, value: number) => void;
  updateSpiritusFluxo: (value: number) => void;
  updateSpiritusPatrono: (value: number) => void;
  updateSpiritusRachadura: (index: number, value: boolean) => void;
}> = ({
  mode,
  data,
  updatePersonality,
  updateDomains,
  updateSpiritusFluxo,
  updateSpiritusPatrono,
  updateSpiritusRachadura,
}) => {
  return (
    <div className="flex flex-col gap-5">
      {mode === 'personality' && (
        <>
          <div className="rounded-2xl border border-violet-500/20 bg-white/[0.02] p-4 text-xs text-white/75 leading-relaxed">
            Ajuste <strong className="text-white">Coragem</strong>,{' '}
            <strong className="text-white">Convicção</strong> e{' '}
            <strong className="text-white">Serenidade</strong> entre 1 e 5 usando os botões{' '}
            <span className="font-mono text-violet-300">+ / -</span> ou clicando no número.
          </div>
          <Personality
            data={data.personality}
            update={updatePersonality}
            readonly={false}
            allowDirectStatEdit={true}
          />
        </>
      )}

      {mode === 'domains' && (
        <>
          <div className="rounded-2xl border border-fuchsia-500/20 bg-white/[0.02] p-4 text-xs text-white/75 leading-relaxed">
            Distribua os níveis nos <strong className="text-fuchsia-300">Domínios Elementais</strong>{' '}
            (0 a 5) com os controles <span className="font-mono text-fuchsia-300">+ / -</span>. Personagens não-conjuradores podem manter 0.
          </div>
          <Domains
            data={data.domains}
            update={updateDomains}
            readonly={false}
            allowDirectStatEdit={true}
          />
        </>
      )}

      {mode === 'spiritus' && (
        <>
          <div className="rounded-2xl border border-amber-500/25 bg-white/[0.02] p-4 text-xs text-white/75 leading-relaxed">
            Defina a ressonância espiritual do personagem em <strong className="text-amber-300">Fluxo</strong> e{' '}
            <strong className="text-amber-300">Patrono</strong> usando{' '}
            <span className="font-mono text-amber-300">+ / -</span>.
          </div>
          <Spiritus
            data={data.spiritus || { fluxo: 1, patrono: 1, rachadura: Array(10).fill(false) }}
            updateFluxo={(v) => updateSpiritusFluxo(Math.max(1, v))}
            updatePatrono={(v) => updateSpiritusPatrono(Math.max(1, v))}
            updateRachadura={updateSpiritusRachadura}
            readonly={false}
            allowDirectStatEdit={true}
          />
        </>
      )}
    </div>
  );
};

// ============================================================================
// ETAPA 6 — SELETOR DE ESTILO DE EIXOS (3 CARDS FLUTUANTES)
// ============================================================================
const AXIS_LIST: { id: 'physical' | 'mental' | 'social'; label: string }[] = [
  { id: 'physical', label: 'Físico' },
  { id: 'mental', label: 'Mental' },
  { id: 'social', label: 'Social' },
];

export const WizardStepFocusStyle: React.FC<{
  focusConfig: FocusConfig;
  onUpdateFocusConfig: (next: FocusConfig) => void;
}> = ({ focusConfig, onUpdateFocusConfig }) => {
  const activeDist = focusConfig.distribution || 'padrao';

  const applyDistributionPreset = (dist: FocusDistributionType) => {
    if (dist === 'generalista') {
      onUpdateFocusConfig({
        distribution: 'generalista',
        physical: 'F2',
        mental: 'F2',
        social: 'F2',
      });
      return;
    }
    if (dist === 'especializada') {
      const currentFe =
        AXIS_LIST.find((a) => focusConfig[a.id] === 'FE')?.id || 'physical';
      onUpdateFocusConfig({
        distribution: 'especializada',
        physical: currentFe === 'physical' ? 'FE' : 'SF',
        mental: currentFe === 'mental' ? 'FE' : 'SF',
        social: currentFe === 'social' ? 'FE' : 'SF',
      });
      return;
    }
    // padrao: keep primary if F1/FE, secondary if F2
    const primary =
      AXIS_LIST.find((a) => focusConfig[a.id] === 'F1' || focusConfig[a.id] === 'FE')?.id ||
      'physical';
    const remaining = AXIS_LIST.filter((a) => a.id !== primary);
    const secondary =
      remaining.find((a) => focusConfig[a.id] === 'F2')?.id || remaining[0].id;
    onUpdateFocusConfig({
      distribution: 'padrao',
      physical: primary === 'physical' ? 'F1' : secondary === 'physical' ? 'F2' : 'SF',
      mental: primary === 'mental' ? 'F1' : secondary === 'mental' ? 'F2' : 'SF',
      social: primary === 'social' ? 'F1' : secondary === 'social' ? 'F2' : 'SF',
    });
  };

  const assignPrimaryAxis = (axis: 'physical' | 'mental' | 'social') => {
    if (activeDist === 'especializada') {
      onUpdateFocusConfig({
        distribution: 'especializada',
        physical: axis === 'physical' ? 'FE' : 'SF',
        mental: axis === 'mental' ? 'FE' : 'SF',
        social: axis === 'social' ? 'FE' : 'SF',
      });
      return;
    }
    if (activeDist === 'padrao') {
      const others = AXIS_LIST.filter((a) => a.id !== axis);
      const secondary =
        others.find((o) => focusConfig[o.id] === 'F2')?.id || others[0].id;
      onUpdateFocusConfig({
        distribution: 'padrao',
        physical: axis === 'physical' ? 'F1' : secondary === 'physical' ? 'F2' : 'SF',
        mental: axis === 'mental' ? 'F1' : secondary === 'mental' ? 'F2' : 'SF',
        social: axis === 'social' ? 'F1' : secondary === 'social' ? 'F2' : 'SF',
      });
    }
  };

  const assignSecondaryPadrao = (axis: 'physical' | 'mental' | 'social') => {
    const primary =
      AXIS_LIST.find((a) => focusConfig[a.id] === 'F1')?.id || 'physical';
    if (axis === primary) return;
    onUpdateFocusConfig({
      distribution: 'padrao',
      physical: primary === 'physical' ? 'F1' : axis === 'physical' ? 'F2' : 'SF',
      mental: primary === 'mental' ? 'F1' : axis === 'mental' ? 'F2' : 'SF',
      social: primary === 'social' ? 'F1' : axis === 'social' ? 'F2' : 'SF',
    });
  };

  const presetStyles: Record<FocusDistributionType, { accent: string; ring: string; icon: React.ReactNode }> = {
    padrao: {
      accent: 'from-emerald-500/20 via-cyan-500/10 to-transparent border-emerald-400/50',
      ring: 'shadow-[0_14px_40px_rgba(16,185,129,0.22)]',
      icon: <Target size={20} className="text-emerald-300" />,
    },
    especializada: {
      accent: 'from-amber-500/20 via-orange-500/10 to-transparent border-amber-400/55',
      ring: 'shadow-[0_14px_40px_rgba(245,158,11,0.24)]',
      icon: <Flame size={20} className="text-amber-300" />,
    },
    generalista: {
      accent: 'from-cyan-500/20 via-violet-500/10 to-transparent border-cyan-400/50',
      ring: 'shadow-[0_14px_40px_rgba(6,182,212,0.22)]',
      icon: <Compass size={20} className="text-cyan-300" />,
    },
  };

  const primaryAxis = AXIS_LIST.find(
    (a) => focusConfig[a.id] === 'F1' || focusConfig[a.id] === 'FE'
  )?.id;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
        {FOCUS_PRESETS.map((preset) => {
          const isSelected = activeDist === preset.id;
          const style = presetStyles[preset.id];
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyDistributionPreset(preset.id)}
              className={`relative flex flex-col justify-between gap-4 p-5 rounded-3xl border text-left transition-all duration-300 cursor-pointer backdrop-blur-xl ${
                isSelected
                  ? `bg-gradient-to-b ${style.accent} -translate-y-1.5 ${style.ring}`
                  : 'bg-[#0b0718]/75 border-white/10 hover:border-white/25 hover:-translate-y-1 shadow-[0_10px_30px_rgba(0,0,0,0.45)]'
              }`}
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-2xl bg-black/45 border border-white/15 flex items-center justify-center">
                    {style.icon}
                  </div>
                  <span className="font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg bg-black/50 border border-white/12 text-white/90">
                    {preset.pattern}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-white tracking-tight">
                    {preset.title}
                  </h3>
                  <p className="text-xs text-violet-300/80 font-medium">
                    {preset.subtitle}
                  </p>
                </div>

                <p className="text-xs text-white/70 leading-relaxed">
                  {preset.description}
                </p>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-bold">
                <span className={isSelected ? 'text-white' : 'text-white/45'}>
                  {isSelected ? 'Estilo Selecionado' : 'Selecionar Estilo'}
                </span>
                {isSelected && <Check size={16} className="text-emerald-300" />}
              </div>
            </button>
          );
        })}
      </div>

      {/* Distribuição por Eixo */}
      <div className="rounded-2xl border border-white/10 bg-black/35 p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-white/85">
            Atribuição nos Eixos (Físico, Mental, Social)
          </span>
          <span className="text-xs text-white/55">
            {activeDist === 'generalista'
              ? 'Todos os eixos recebem Foco Secundário (F2)'
              : activeDist === 'especializada'
              ? 'Escolha qual eixo recebe o Foco Exclusivo (FE)'
              : 'Escolha o eixo Primário (F1) e o Secundário (F2)'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {AXIS_LIST.map((axis) => {
            const level = normalizeFocusLevel(focusConfig[axis.id]);
            const badge = FOCUS_LABELS[level];
            return (
              <div
                key={axis.id}
                className="p-3.5 rounded-2xl border border-white/10 bg-white/[0.02] flex flex-col gap-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white">{axis.label}</span>
                  <span
                    className={`px-2 py-0.5 rounded-md border text-[11px] font-mono font-bold ${badge.badgeBg}`}
                  >
                    {badge.label}
                  </span>
                </div>

                {activeDist !== 'generalista' && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => assignPrimaryAxis(axis.id)}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                        level === 'F1' || level === 'FE'
                          ? 'bg-amber-500/25 border-amber-400/60 text-amber-200'
                          : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
                      }`}
                    >
                      {activeDist === 'especializada' ? 'Definir FE' : 'Primário F1'}
                    </button>

                    {activeDist === 'padrao' && axis.id !== primaryAxis && (
                      <button
                        type="button"
                        onClick={() => assignSecondaryPadrao(axis.id)}
                        className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                          level === 'F2'
                            ? 'bg-cyan-500/25 border-cyan-400/60 text-cyan-200'
                            : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
                        }`}
                      >
                        Secund. F2
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/8 text-[11px] text-white/65">
          <div>
            <strong className="text-amber-300">FE:</strong> Menor custo de EXP
          </div>
          <div>
            <strong className="text-emerald-300">F1:</strong> Custo baixo
          </div>
          <div>
            <strong className="text-cyan-300">F2:</strong> Custo equilibrado
          </div>
          <div>
            <strong className="text-slate-300">SF:</strong> Maior custo
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// ETAPA 7 — OS 3 FOCOS (FÍSICO, MENTAL, SOCIAL) COM + / -
// ============================================================================
export const WizardStepThreeFocuses: React.FC<{
  data: CharacterData;
  updateAttributes: (group: keyof AttributesType, key: string, value: number) => void;
  updateSkills: (group: keyof SkillsType, key: string, value: number) => void;
  addCustomSkill: (category: keyof CharacterData['customSkills'], name: string) => void;
  updateCustomSkill: (
    category: keyof CharacterData['customSkills'],
    id: string,
    value: number
  ) => void;
  removeCustomSkill: (category: keyof CharacterData['customSkills'], id: string) => void;
}> = ({
  data,
  updateAttributes,
  updateSkills,
  addCustomSkill,
  updateCustomSkill,
  removeCustomSkill,
}) => {
  const [activeAxis, setActiveAxis] = useState<'physical' | 'mental' | 'social'>('physical');
  const axisDef = SHEET_AXIS_DEFINITIONS[activeAxis];
  const focusLevel: FocusLevel = normalizeFocusLevel(data.focusConfig?.[activeAxis] || 'F2');
  const focusBadge = FOCUS_LABELS[focusLevel];

  const axisExpMap = useMemo(() => {
    const out: Record<'physical' | 'mental' | 'social', number> = {
      physical: 0,
      mental: 0,
      social: 0,
    };
    (['physical', 'mental', 'social'] as const).forEach((grp) => {
      const def = SHEET_AXIS_DEFINITIONS[grp];
      const fLvl = normalizeFocusLevel(data.focusConfig?.[grp] || 'F2');
      let sum = 0;
      for (const [k] of def.attr) {
        sum += getAttributeCost((data.attributes[grp] as Record<string, number>)[k] ?? 1, fLvl);
      }
      for (const [k] of def.skills) {
        sum += getSkillCost((data.skills[grp] as Record<string, number>)[k] ?? 0, fLvl);
      }
      for (const c of data.customSkills?.[def.category] || []) {
        sum += getSkillCost(c.value ?? 0, fLvl);
      }
      out[grp] = sum;
    });
    return out;
  }, [data.attributes, data.skills, data.customSkills, data.focusConfig]);

  const attributes = data.attributes[activeAxis] as Record<string, number>;
  const skills = data.skills[activeAxis] as Record<string, number>;
  const theme = axisDef.theme;

  return (
    <div className="flex flex-col gap-5">
      {/* Abas dos 3 Focos */}
      <div className="grid grid-cols-3 gap-2.5">
        {(['physical', 'mental', 'social'] as const).map((grp) => {
          const def = SHEET_AXIS_DEFINITIONS[grp];
          const fLvl = normalizeFocusLevel(data.focusConfig?.[grp] || 'F2');
          const badge = FOCUS_LABELS[fLvl];
          const isActive = activeAxis === grp;

          return (
            <button
              key={grp}
              type="button"
              onClick={() => setActiveAxis(grp)}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col gap-1 ${
                isActive
                  ? 'bg-violet-500/18 border-violet-400/65 shadow-[0_0_24px_rgba(168,85,247,0.22)]'
                  : 'bg-black/40 border-white/10 hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-white">{def.title}</span>
                <span
                  className={`px-1.5 py-0.5 rounded border text-[10px] font-mono font-bold ${badge.badgeBg}`}
                >
                  {badge.label}
                </span>
              </div>
              <span className="text-[11px] font-mono text-white/60 tabular-nums">
                {axisExpMap[grp]} EXP neste foco
              </span>
            </button>
          );
        })}
      </div>

      {/* Painel do Foco Selecionado */}
      <div className="rounded-3xl border border-white/10 bg-[#080514]/80 p-4 sm:p-5 flex flex-col gap-5">
        <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Sparkles size={15} className="text-violet-300" />
            <span className="text-sm font-bold text-white">
              Foco {axisDef.title}
            </span>
            <span className={`px-2 py-0.5 rounded border text-[10px] font-mono font-bold ${focusBadge.badgeBg}`}>
              {focusBadge.label} · {focusBadge.name}
            </span>
          </div>
          <span className="text-xs text-white/55">
            Use + / - para distribuir Atributos e clique nos pontos das Perícias
          </span>
        </div>

        {/* Atributos */}
        <div className="flex flex-col gap-2.5">
          <h4 className="text-[11px] font-bold uppercase tracking-widest text-violet-300/90">
            Atributos de {axisDef.title}
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {axisDef.attr.map(([key, label]) => (
              <AttributeInput
                key={key}
                label={label}
                value={attributes[key] ?? 1}
                onChange={(v) => updateAttributes(activeAxis, key, v)}
                theme={theme}
                readonly={false}
                allowDirectStatEdit={true}
              />
            ))}
          </div>
        </div>

        {/* Perícias */}
        <div className="flex flex-col gap-3 pt-3 border-t border-white/8">
          <h4 className="text-[11px] font-bold uppercase tracking-widest text-violet-300/90">
            Perícias de {axisDef.title}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {axisDef.skills.map(([key, label]) => (
              <DotRating
                key={key}
                label={label}
                value={skills[key] ?? 0}
                onChange={(v) => updateSkills(activeAxis, key, v)}
                theme={theme}
                readonly={false}
                allowDirectStatEdit={true}
              />
            ))}
          </div>
        </div>

        {/* Perícias Customizadas */}
        <div className="pt-3 border-t border-white/8">
          <CustomSkillsSection
            title={axisDef.customTitle}
            skills={data.customSkills[axisDef.category]}
            add={(name) => addCustomSkill(axisDef.category, name)}
            update={(id, v) => updateCustomSkill(axisDef.category, id, v)}
            remove={(id) => removeCustomSkill(axisDef.category, id)}
            readonly={false}
            allowDirectStatEdit={true}
            theme={theme}
          />
        </div>
      </div>
    </div>
  );
};
