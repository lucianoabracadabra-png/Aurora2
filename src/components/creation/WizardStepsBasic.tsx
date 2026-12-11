import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  Compass,
  Eye,
  Flame,
  Scale,
  Sparkles,
  Target,
  Theater,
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
import { BentoBox } from '../BentoBox';
import { Identity, IdentityBackgroundSection } from '../Identity';
import { Alignment } from '../Alignment';
import { Personality } from '../Personality';
import { Domains } from '../Domains';
import { Spiritus } from '../Spiritus';
import { StatIntersectionBox } from '../StatIntersectionBox';
import { AttributeInput } from '../AttributeInput';
import { DotRating } from '../DotRating';
import { CustomSkillsSection } from '../CustomSkillsSection';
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
  name: 'Nome',
  playerName: 'Jogador',
  archetype: 'Arquétipo',
  age: 'Idade',
  height: 'Altura',
  weight: 'Peso',
  hair: 'Cabelo',
  eyes: 'Olhos',
  skin: 'Pele',
  origin: 'Origem (Atlas)',
  languages: 'Idiomas (≥ 1)',
};

export function getMissingIdentityFields(identity: IdentityType): IdentityMissingKey[] {
  const missing: IdentityMissingKey[] = [];
  if (!identity.name?.trim()) missing.push('name');
  if (!identity.playerName?.trim()) missing.push('playerName');
  if (!identity.archetype?.trim()) missing.push('archetype');
  if (!identity.height?.trim()) missing.push('height');
  if (!identity.weight?.trim()) missing.push('weight');
  if (!identity.hair?.trim()) missing.push('hair');
  if (!identity.eyes?.trim()) missing.push('eyes');
  if (!identity.skin?.trim()) missing.push('skin');
  if (!identity.age?.trim()) missing.push('age');
  if (!identity.origin?.trim()) missing.push('origin');
  if (!Array.isArray(identity.languages) || identity.languages.length === 0) {
    missing.push('languages');
  }
  return missing;
}

// ============================================================================
// ETAPA 1 — IDENTIDADE (CARD REAL DA FICHA + MODAL EXTRA ANEXO DE VALIDAÇÃO)
// ============================================================================
export const WizardStepIdentity: React.FC<{
  identity: IdentityType;
  updateIdentity: (field: keyof IdentityType, value: string | string[]) => void;
  onOpenAtlasAt: (zoneId: string) => void;
  showValidationErrors: boolean;
}> = ({ identity, updateIdentity, onOpenAtlasAt, showValidationErrors }) => {
  const missingFields = useMemo(() => getMissingIdentityFields(identity), [identity]);
  const missingSet = useMemo(() => new Set<string>(missingFields), [missingFields]);

  const checklistOrder: IdentityMissingKey[] = [
    'name',
    'playerName',
    'archetype',
    'height',
    'weight',
    'hair',
    'eyes',
    'skin',
    'age',
    'origin',
    'languages',
  ];

  return (
    <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_330px] gap-5 items-start">
      {/* Card Real da Ficha: Identidade */}
      <BentoBox
        title="Identidade"
        titleClassName="text-violet-400"
        icon={<User size={15} className="text-violet-400 drop-shadow-[0_0_8px_rgba(167,139,250,0.5)]" />}
      >
        <Identity
          data={identity}
          update={updateIdentity}
          readonly={false}
          expanded={true}
          showBackground={false}
          showPlayerName={true}
          missingFields={missingFields}
          showValidationErrors={showValidationErrors}
          optionalIdealsHint={true}
          onOpenAtlas={(zoneId) => onOpenAtlasAt(zoneId || '3')}
        />
      </BentoBox>

      {/* Modal Extra Anexo: Requisitos de Identidade */}
      <aside className="rounded-[2rem] bg-[#06040f]/95 border border-violet-500/30 shadow-[0_20px_55px_rgba(0,0,0,0.8),0_0_24px_rgba(167,139,250,0.12)] overflow-hidden lg:sticky lg:top-2">
        <div className="px-5 py-4 border-b border-white/10 bg-white/[0.02] flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-violet-500/15 border border-violet-400/35 flex items-center justify-center text-violet-300 shrink-0">
            <Compass size={16} />
          </div>
          <div className="min-w-0">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-violet-200">
              Anexo · Identidade Obrigatória
            </h3>
            <p className="text-[11px] text-white/50 truncate">
              {missingFields.length === 0
                ? 'Tudo pronto para avançar!'
                : `Faltam ${missingFields.length} campo(s) obrigatório(s)`}
            </p>
          </div>
        </div>

        <div className="p-4 flex flex-col gap-3.5 text-xs">
          {showValidationErrors && missingFields.length > 0 && (
            <div className="rounded-xl border border-rose-500/45 bg-rose-500/12 p-3 text-rose-200 flex items-start gap-2 animate-in fade-in">
              <AlertCircle size={15} className="text-rose-400 shrink-0 mt-0.5" />
              <span>Preencha todos os itens destacados na ficha antes de avançar.</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-1.5">
            {checklistOrder.map((key) => {
              const isMissing = missingSet.has(key);
              return (
                <div
                  key={key}
                  className={`px-2.5 py-1.5 rounded-xl border text-[11px] flex items-center gap-1.5 transition-colors ${
                    !isMissing
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                      : showValidationErrors
                      ? 'bg-rose-500/12 border-rose-400/50 text-rose-200'
                      : 'bg-white/[0.02] border-white/10 text-white/60'
                  }`}
                >
                  <span
                    className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 ${
                      !isMissing ? 'bg-emerald-500/30 text-emerald-300' : 'bg-white/10 text-white/35'
                    }`}
                  >
                    {!isMissing ? <Check size={9} /> : <span className="text-[9px]">•</span>}
                  </span>
                  <span className="truncate font-medium">{IDENTITY_FIELD_LABELS[key]}</span>
                </div>
              );
            })}
          </div>

          <div className="pt-2.5 border-t border-white/10 flex flex-col gap-1.5 text-[11px] text-white/60 leading-relaxed">
            <p>
              • Clique em <strong className="text-amber-300">Origem</strong> para selecionar uma região oficial do Atlas; clicar na região escolhida abre o mapa diretamente nela.
            </p>
            <p>
              • <strong className="text-cyan-300">Ideais</strong> e retrato são opcionais;{' '}
              <strong className="text-violet-300">Background &amp; História</strong> aparece logo após Alinhamento.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
};

// ============================================================================
// ETAPA 2 — ALINHAMENTO + BACKGROUND & HISTÓRIA (REUSANDO CARD REAL)
// ============================================================================
export const WizardStepAlignmentBackground: React.FC<{
  alignment: AlignmentType;
  updateAlignment: (field: keyof AlignmentType, value: number) => void;
  identity: IdentityType;
  updateIdentity: (field: keyof IdentityType, value: string | string[]) => void;
}> = ({ alignment, updateAlignment, identity, updateIdentity }) => {
  return (
    <div className="w-full max-w-2xl mx-auto">
      <BentoBox
        title="Alinhamento & História"
        titleClassName="text-violet-400"
        icon={<BookOpen size={15} className="text-violet-400 drop-shadow-[0_0_8px_rgba(167,139,250,0.5)]" />}
      >
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h3 className="text-[10px] tracking-widest uppercase font-medium text-violet-300/90">
              Alinhamento (passe o mouse para ver o significado · clique para alternar)
            </h3>
          </div>

          <Alignment
            data={alignment}
            update={updateAlignment}
            readonly={false}
            expanded={true}
          />
        </div>

        <IdentityBackgroundSection
          data={identity}
          update={updateIdentity}
          readonly={false}
          expanded={true}
        />
      </BentoBox>
    </div>
  );
};

// ============================================================================
// ETAPAS 3, 4, 5 — PERSONALIDADE / DOMÍNIOS / SPIRITUS (CARDS REAIS)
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
  if (mode === 'personality') {
    return (
      <div className="w-full max-w-xl mx-auto">
        <BentoBox
          title="Personalidade"
          titleClassName="text-violet-400"
          icon={<Theater size={15} className="text-violet-400 drop-shadow-[0_0_8px_rgba(167,139,250,0.5)]" />}
        >
          <Personality
            data={data.personality}
            update={updatePersonality}
            readonly={false}
            allowDirectStatEdit={true}
          />
        </BentoBox>
      </div>
    );
  }

  if (mode === 'domains') {
    return (
      <div className="w-full max-w-2xl mx-auto">
        <BentoBox
          title="Domínios Elementais"
          titleClassName="text-fuchsia-400"
          icon={<Eye size={15} className="text-fuchsia-400 drop-shadow-[0_0_8px_rgba(232,121,249,0.5)]" />}
        >
          <Domains
            data={data.domains}
            update={updateDomains}
            readonly={false}
            allowDirectStatEdit={true}
          />
        </BentoBox>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl mx-auto">
      <Spiritus
        data={data.spiritus || { fluxo: 1, patrono: 1, rachadura: Array(10).fill(false) }}
        updateFluxo={(v) => updateSpiritusFluxo(Math.max(1, v))}
        updatePatrono={(v) => updateSpiritusPatrono(Math.max(1, v))}
        updateRachadura={updateSpiritusRachadura}
        readonly={false}
        allowDirectStatEdit={true}
      />
    </div>
  );
};

// ============================================================================
// ETAPA 6 — SELETOR DE ESTILO DE EIXOS (3 CARDS FLUTUANTES + ANEXO DE EIXOS)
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
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {FOCUS_PRESETS.map((preset) => {
          const isSelected = activeDist === preset.id;
          const style = presetStyles[preset.id];
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyDistributionPreset(preset.id)}
              className={`relative flex flex-col justify-between gap-4 p-5 rounded-[2rem] border text-left transition-all duration-300 cursor-pointer backdrop-blur-xl ${
                isSelected
                  ? `bg-gradient-to-b ${style.accent} -translate-y-1.5 ${style.ring}`
                  : 'bg-[#070412]/80 border-white/10 hover:border-white/25 hover:-translate-y-1 shadow-[0_12px_32px_rgba(0,0,0,0.55)]'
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

      {/* Modal/Card Anexo de Atribuição */}
      <BentoBox
        title="Distribuição nos 3 Eixos"
        titleClassName="text-cyan-300"
        icon={<Sparkles size={15} className="text-cyan-300" />}
        rightContent={
          <span className="text-[11px] text-white/55 hidden sm:inline">
            {activeDist === 'generalista'
              ? 'Todos os eixos em F2'
              : activeDist === 'especializada'
              ? 'Escolha o eixo FE'
              : 'Escolha o eixo F1 e o F2'}
          </span>
        }
      >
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
      </BentoBox>
    </div>
  );
};

// ============================================================================
// ETAPA 7 — OS 3 FOCOS (REUTILIZA StatIntersectionBox REAL + ANEXO DE FOCOS/EXP)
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
  onUpdateManaSpent: (group: 'physical' | 'mental' | 'social', val: number) => void;
}> = ({
  data,
  updateAttributes,
  updateSkills,
  addCustomSkill,
  updateCustomSkill,
  removeCustomSkill,
  onUpdateManaSpent,
}) => {
  const [activeAxis, setActiveAxis] = useState<'physical' | 'mental' | 'social'>('physical');
  const axisDef = SHEET_AXIS_DEFINITIONS[activeAxis];
  const theme = axisDef.theme;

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
  const manaTotal = Object.values(attributes).reduce((a, b) => a + b, 0);

  const classes = {
    rose: { heading: 'text-rose-300/90', divider: 'via-rose-500/20' },
    cyan: { heading: 'text-cyan-300/90', divider: 'via-cyan-500/20' },
    emerald: { heading: 'text-emerald-300/90', divider: 'via-emerald-500/20' },
  } as const;
  const style = classes[theme];

  return (
    <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-5 items-start">
      {/* Modal Extra Anexo: Seletor dos 3 Focos & EXP por Foco */}
      <aside className="rounded-[2rem] bg-[#06040f]/95 border border-violet-500/30 shadow-[0_20px_55px_rgba(0,0,0,0.8)] overflow-hidden lg:sticky lg:top-2">
        <div className="px-5 py-4 border-b border-white/10 bg-white/[0.02] flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-violet-500/15 border border-violet-400/35 flex items-center justify-center text-violet-300 shrink-0">
            <Scale size={16} />
          </div>
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-violet-200">
              Anexo · Os 3 Focos
            </h3>
            <p className="text-[11px] text-white/50">Alterne para distribuir + / -</p>
          </div>
        </div>

        <div className="p-3.5 flex flex-row lg:flex-col gap-2">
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
                className={`flex-1 p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col gap-1 ${
                  isActive
                    ? 'bg-violet-500/18 border-violet-400/65 shadow-[0_0_20px_rgba(168,85,247,0.22)]'
                    : 'bg-black/40 border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-extrabold text-white">{def.title}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded border text-[10px] font-mono font-bold ${badge.badgeBg}`}
                  >
                    {badge.label}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-white/60 tabular-nums">
                  {axisExpMap[grp]} EXP
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Card Real da Ficha: StatIntersectionBox (Atributos, Perícias & Custom) */}
      <div className="min-w-0">
        <StatIntersectionBox
          title={axisDef.title}
          theme={theme}
          manaTotal={manaTotal}
          manaSpent={data.manaSpent[activeAxis]}
          onManaChange={(v) => onUpdateManaSpent(activeAxis, v)}
          readonly={false}
          focusLevel={data.focusConfig?.[activeAxis]}
        >
          <div className="flex flex-col gap-6" tabIndex={0}>
            <div className="flex flex-col gap-3">
              <h3 className={`cosmic-section-b text-[10px] tracking-widest ${style.heading} uppercase font-medium mb-1 text-left`}>
                Atributos
              </h3>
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

            <div className={`h-px w-full bg-gradient-to-r from-transparent ${style.divider} to-transparent`} />

            <div className="flex flex-col gap-4">
              <h3 className={`cosmic-section-b text-[10px] tracking-widest ${style.heading} uppercase font-medium text-left`}>
                Perícias
              </h3>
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

            <div className={`h-px bg-gradient-to-r from-transparent ${style.divider} to-transparent w-full`} />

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
        </StatIntersectionBox>
      </div>
    </div>
  );
};
