import {ProgressiveMedia} from '../ui/ProgressiveMedia';
import React from 'react';
import {
  Droplets,
  Wind,
  Sparkles,
  Flame,
  Mountain,
  Heart,
  Zap,
  Scale,
  Theater,
  ChevronRight,
} from 'lucide-react';
import { CharacterData, CombatEntity, Domains } from '../../types';
import {
  CombatVelocityProfile,
  abbreviateSkillName3,
  getEffectiveStatValue,
  summarizeBodyHealth,
} from '../../utils/combatTrackerHelpers';
import { Modal } from '../ui/Modal';

interface MiniCharacterSheetModalProps {
  selector?: React.ReactNode;
  isOpen: boolean;
  onClose: () => void;
  onOpenHealthModal?: () => void;
  characterData?: CharacterData;
  characterName: string;
  characterAvatar?: string;
  combatProfile: CombatVelocityProfile;
  playerEntity: CombatEntity | null;
}

const DOMAIN_MINI_LIST: {
  id: keyof Domains;
  label: string;
  icon: React.ElementType;
  textClass: string;
  borderClass: string;
  bgClass: string;
}[] = [
  {
    id: 'water',
    label: 'Água',
    icon: Droplets,
    textClass: 'text-blue-300',
    borderClass: 'border-blue-500/30',
    bgClass: 'bg-blue-500/[0.07]',
  },
  {
    id: 'air',
    label: 'Ar',
    icon: Wind,
    textClass: 'text-cyan-300',
    borderClass: 'border-cyan-400/30',
    bgClass: 'bg-cyan-400/[0.07]',
  },
  {
    id: 'anima',
    label: 'Anima',
    icon: Sparkles,
    textClass: 'text-violet-300',
    borderClass: 'border-violet-500/30',
    bgClass: 'bg-violet-500/[0.07]',
  },
  {
    id: 'fire',
    label: 'Fogo',
    icon: Flame,
    textClass: 'text-orange-300',
    borderClass: 'border-orange-500/30',
    bgClass: 'bg-orange-500/[0.07]',
  },
  {
    id: 'earth',
    label: 'Terra',
    icon: Mountain,
    textClass: 'text-emerald-300',
    borderClass: 'border-emerald-500/30',
    bgClass: 'bg-emerald-500/[0.07]',
  },
];

export const MiniCharacterSheetModal: React.FC<MiniCharacterSheetModalProps> = ({
  isOpen,
  onClose,
  onOpenHealthModal,
  characterData,
  characterName,
  characterAvatar,
  combatProfile,
  playerEntity, selector,
}) => {
  if (!isOpen || !characterData) return null;

  const mods = characterData.gmModifiers;
  const attrs = characterData.attributes;
  const skills = characterData.skills;
  const domains = characterData.domains || { water: 0, air: 0, anima: 0, fire: 0, earth: 0 };
  const personality = characterData.personality || { courage: 0, conviction: 0, serenity: 0 };
  const personalityTotal =
    (personality.courage || 0) + (personality.conviction || 0) + (personality.serenity || 0);
  const naturezaSpent = characterData.naturezaSpent || {
    water: 0,
    air: 0,
    anima: 0,
    fire: 0,
    earth: 0,
  };
  const spiritus = characterData.spiritus || { fluxo: 2, patrono: 3, rachadura: [] };
  const rachaduras = (spiritus.rachadura || []).filter(Boolean).length;
  const activeFluxo = Math.max(0, (spiritus.fluxo ?? 2) - rachaduras);
  const activePatrono = Math.max(0, (spiritus.patrono ?? 3) - rachaduras);

  const wounds = summarizeBodyHealth(playerEntity?.health || characterData.health);
  const displayInit = playerEntity?.initiative ?? combatProfile.baseInitiative;

  const manaTotalPhys =
    (attrs.physical.strength || 0) +
    (attrs.physical.dexterity || 0) +
    (attrs.physical.agility || 0) +
    (attrs.physical.constitution || 0);
  const manaTotalMent =
    (attrs.mental.intelligence || 0) +
    (attrs.mental.perception || 0) +
    (attrs.mental.reasoning || 0) +
    (attrs.mental.wisdom || 0);
  const manaTotalSoc =
    (attrs.social.empathy || 0) +
    (attrs.social.manipulation || 0) +
    (attrs.social.expression || 0) +
    (attrs.social.resilience || 0);

  const manaRemPhys = Math.max(0, manaTotalPhys - (characterData.manaSpent?.physical || 0));
  const manaRemMent = Math.max(0, manaTotalMent - (characterData.manaSpent?.mental || 0));
  const manaRemSoc = Math.max(0, manaTotalSoc - (characterData.manaSpent?.social || 0));

  const triads = [
    {
      key: 'physical',
      title: 'Físico',
      manaRem: manaRemPhys,
      manaTot: manaTotalPhys,
      surfaceClass: 'bg-rose-500/[0.06] border-rose-500/25',
      titleClass: 'text-rose-300',
      numClass: 'text-rose-200',
      dividerClass: 'border-rose-500/15',
      attributes: [
        { initial: 'F', full: 'Força', value: getEffectiveStatValue(attrs.physical.strength, 'Força', mods) },
        { initial: 'D', full: 'Destreza', value: getEffectiveStatValue(attrs.physical.dexterity, 'Destreza', mods) },
        { initial: 'A', full: 'Agilidade', value: getEffectiveStatValue(attrs.physical.agility, 'Agilidade', mods) },
        { initial: 'C', full: 'Constituição', value: getEffectiveStatValue(attrs.physical.constitution, 'Constituição', mods) },
      ],
      skills: [
        { name: 'Armas Brancas', value: getEffectiveStatValue(skills.physical.melee, 'Armas Brancas', mods) },
        { name: 'Atletismo', value: getEffectiveStatValue(skills.physical.athletics, 'Atletismo', mods) },
        { name: 'Briga', value: getEffectiveStatValue(skills.physical.brawl, 'Briga', mods) },
        { name: 'Combate', value: getEffectiveStatValue(skills.physical.combat, 'Combate', mods) },
        { name: 'Condução', value: getEffectiveStatValue(skills.physical.driving, 'Condução', mods) },
        { name: 'Furtividade', value: getEffectiveStatValue(skills.physical.stealth, 'Furtividade', mods) },
        { name: 'Pontaria', value: getEffectiveStatValue(skills.physical.marksmanship, 'Pontaria', mods) },
        { name: 'Prontidão', value: getEffectiveStatValue(skills.physical.alertness, 'Prontidão', mods) },
        ...(characterData.customSkills?.treinamentos || []).map((s) => ({
          name: s.name,
          value: getEffectiveStatValue(s.value, s.name, mods),
        })),
      ],
    },
    {
      key: 'mental',
      title: 'Mental',
      manaRem: manaRemMent,
      manaTot: manaTotalMent,
      surfaceClass: 'bg-cyan-500/[0.06] border-cyan-500/25',
      titleClass: 'text-cyan-300',
      numClass: 'text-cyan-200',
      dividerClass: 'border-cyan-500/15',
      attributes: [
        { initial: 'I', full: 'Inteligência', value: getEffectiveStatValue(attrs.mental.intelligence, 'Inteligência', mods) },
        { initial: 'P', full: 'Percepção', value: getEffectiveStatValue(attrs.mental.perception, 'Percepção', mods) },
        { initial: 'R', full: 'Raciocínio', value: getEffectiveStatValue(attrs.mental.reasoning, 'Raciocínio', mods) },
        { initial: 'S', full: 'Sabedoria', value: getEffectiveStatValue(attrs.mental.wisdom, 'Sabedoria', mods) },
      ],
      skills: [
        { name: 'Acadêmicos', value: getEffectiveStatValue(skills.mental.academics, 'Acadêmicos', mods) },
        { name: 'Intuição', value: getEffectiveStatValue(skills.mental.intuition, 'Intuição', mods) },
        { name: 'Investigação', value: getEffectiveStatValue(skills.mental.investigation, 'Investigação', mods) },
        { name: 'Mecanismos', value: getEffectiveStatValue(skills.mental.mechanisms, 'Mecanismos', mods) },
        { name: 'Medicina', value: getEffectiveStatValue(skills.mental.medicine, 'Medicina', mods) },
        { name: 'Ocultismo', value: getEffectiveStatValue(skills.mental.occultism, 'Ocultismo', mods) },
        { name: 'Segurança', value: getEffectiveStatValue(skills.mental.security, 'Segurança', mods) },
        { name: 'Sobrevivência', value: getEffectiveStatValue(skills.mental.survival, 'Sobrevivência', mods) },
        ...(characterData.customSkills?.ciencias || []).map((s) => ({
          name: s.name,
          value: getEffectiveStatValue(s.value, s.name, mods),
        })),
      ],
    },
    {
      key: 'social',
      title: 'Social',
      manaRem: manaRemSoc,
      manaTot: manaTotalSoc,
      surfaceClass: 'bg-emerald-500/[0.06] border-emerald-500/25',
      titleClass: 'text-emerald-300',
      numClass: 'text-emerald-200',
      dividerClass: 'border-emerald-500/15',
      attributes: [
        { initial: 'E', full: 'Empatia', value: getEffectiveStatValue(attrs.social.empathy, 'Empatia', mods) },
        { initial: 'M', full: 'Manipulação', value: getEffectiveStatValue(attrs.social.manipulation, 'Manipulação', mods) },
        { initial: 'E', full: 'Expressão', value: getEffectiveStatValue(attrs.social.expression, 'Expressão', mods) },
        { initial: 'R', full: 'Resiliência', value: getEffectiveStatValue(attrs.social.resilience, 'Resiliência', mods) },
      ],
      skills: [
        { name: 'Adestramento', value: getEffectiveStatValue(skills.social.taming, 'Adestramento', mods) },
        { name: 'Etiqueta', value: getEffectiveStatValue(skills.social.etiquette, 'Etiqueta', mods) },
        { name: 'Intimidação', value: getEffectiveStatValue(skills.social.intimidation, 'Intimidação', mods) },
        { name: 'Liderança', value: getEffectiveStatValue(skills.social.leadership, 'Liderança', mods) },
        { name: 'Performance', value: getEffectiveStatValue(skills.social.performance, 'Performance', mods) },
        { name: 'Persuasão', value: getEffectiveStatValue(skills.social.persuasion, 'Persuasão', mods) },
        { name: 'Sagacidade', value: getEffectiveStatValue(skills.social.sagacity, 'Sagacidade', mods) },
        { name: 'Tradições', value: getEffectiveStatValue(skills.social.traditions, 'Tradições', mods) },
        ...(characterData.customSkills?.artes || []).map((s) => ({
          name: s.name,
          value: getEffectiveStatValue(s.value, s.name, mods),
        })),
      ],
    },
  ];

  const personalityItems = [
    { label: 'COR', full: 'Coragem', value: personality.courage || 0 },
    { label: 'CON', full: 'Convicção', value: personality.conviction || 0 },
    { label: 'SER', full: 'Serenidade', value: personality.serenity || 0 },
  ];

  const traits = characterData.traits || [];
  const subtitleText =
    [characterData.identity?.archetype, characterData.identity?.origin]
      .filter(Boolean)
      .join(' · ') || 'Mini Ficha de Combate';

  const avatarIcon = characterAvatar ? (
    <div className="relative w-full h-full rounded-[10px] overflow-hidden"><ProgressiveMedia src={characterAvatar} alt={characterName} lazy={false} className="w-full h-full object-cover"/></div>
  ) : (
    <span className="font-bold text-sm">
      {(characterName || 'P').slice(0, 1).toUpperCase()}
    </span>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      theme="violet"
      maxWidth="xl"
      placement="center"
      title={characterName || 'Personagem'}
      subtitle={subtitleText}
      icon={avatarIcon}
    >
      <div className="flex flex-col gap-3">
        {selector}
        {/* 1. PRIORIDADE MAXIMA: Sinais Vitais, Saúde Interativa & Velocidade */}
        <div className="grid grid-cols-4 gap-1.5 p-2 rounded-2xl bg-black/50 border border-white/10 text-center items-stretch">
          <div className="flex flex-col items-center justify-center py-1">
            <span className="text-[9px] uppercase tracking-wider text-white/45">Veloc.</span>
            <span className="font-mono tabular-nums font-bold text-sm text-cyan-300">
              {combatProfile.velocidade}
            </span>
          </div>
          <div className="flex flex-col items-center justify-center py-1 border-l border-white/10">
            <span className="text-[9px] uppercase tracking-wider text-white/45">Inic.</span>
            <span className="font-mono tabular-nums font-bold text-sm text-amber-300">
              {displayInit}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onOpenHealthModal?.()}
            disabled={!onOpenHealthModal}
            className="min-h-[44px] px-1.5 py-1 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 active:scale-95 border border-rose-500/35 hover:border-rose-400/60 flex flex-col items-center justify-center transition-all cursor-pointer disabled:opacity-70 disabled:cursor-default group"
            title={
              wounds.totalDamage > 0
                ? `Abrir painel corporal de HP (Simples: ${wounds.simple} · Letal: ${wounds.lethal} · Agravado: ${wounds.aggravated})`
                : 'Abrir painel corporal de HP para marcar ferimentos'
            }
          >
            <span className="text-[9px] uppercase tracking-wider text-rose-200/85 flex items-center justify-center gap-0.5 leading-none">
              <Heart size={9} className="text-rose-400 fill-rose-400/30" />
              <span>Saúde</span>
              {onOpenHealthModal && (
                <ChevronRight
                  size={10}
                  className="text-rose-300/80 group-hover:translate-x-0.5 transition-transform"
                />
              )}
            </span>
            <span
              className={`font-mono tabular-nums font-bold text-xs leading-tight mt-0.5 ${
                wounds.totalDamage > 0 ? 'text-rose-300' : 'text-emerald-300'
              }`}
            >
              {wounds.totalDamage > 0
                ? `${wounds.simple}/${wounds.lethal}/${wounds.aggravated}`
                : 'Ileso'}
            </span>
          </button>
          <div className="flex flex-col items-center justify-center py-1 border-l border-white/10">
            <span className="text-[9px] uppercase tracking-wider text-white/45 flex items-center justify-center gap-0.5">
              <Zap size={9} className="text-fuchsia-400" />
              <span>Spiritus</span>
            </span>
            <span
              className="font-mono tabular-nums font-bold text-xs leading-5 text-fuchsia-300"
              title={`Fluxo ${activeFluxo} · Patrono ${activePatrono}${rachaduras > 0 ? ` · Rachaduras ${rachaduras}` : ''}`}
            >
              F{activeFluxo} · P{activePatrono}
            </span>
          </div>
        </div>

        {/* 2. ATRIBUTOS (Letra Inicial + Valor) & PERICIAS (3 Primeiras Letras Maiúsculas + Nível) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {triads.map((triad) => (
            <div
              key={triad.key}
              className={`p-2.5 rounded-2xl border flex flex-col gap-2 ${triad.surfaceClass}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${triad.titleClass}`}>
                  {triad.title}
                </span>
                <span
                  className="font-mono tabular-nums text-[10px] text-white/60"
                  title={`Mana ${triad.title}: ${triad.manaRem} de ${triad.manaTot}`}
                >
                  M {triad.manaRem}/{triad.manaTot}
                </span>
              </div>

              {/* Atributos: só inicial + valor */}
              <div className={`grid grid-cols-4 gap-1 pb-2 border-b ${triad.dividerClass}`}>
                {triad.attributes.map((attr, i) => (
                  <div
                    key={`${triad.key}-attr-${i}`}
                    title={`${attr.full}: ${attr.value}`}
                    className="flex items-baseline justify-center gap-0.5 py-1 rounded-lg bg-black/40 border border-white/[0.06]"
                  >
                    <span className={`text-[10px] font-bold ${triad.titleClass}`}>
                      {attr.initial}
                    </span>
                    <span className="font-mono tabular-nums text-xs font-extrabold text-white">
                      {attr.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Perícias: 3 primeiras letras maiúsculas + nível */}
              <div className="grid grid-cols-2 gap-x-2.5 gap-y-0.5">
                {triad.skills.map((skill, idx) => {
                  const isTrained = skill.value > 0;
                  return (
                    <div
                      key={`${triad.key}-sk-${idx}`}
                      title={`${skill.name}: ${skill.value}`}
                      className={`flex items-center justify-between text-[11px] leading-tight py-0.5 ${
                        isTrained ? 'text-white/90' : 'text-white/30'
                      }`}
                    >
                      <span className="font-mono font-bold tracking-wider">
                        {abbreviateSkillName3(skill.name)}
                      </span>
                      <span
                        className={`font-mono tabular-nums font-bold ml-1 ${
                          isTrained ? triad.numClass : 'text-white/25'
                        }`}
                      >
                        {skill.value}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* 3. DOMINIOS ELEMENTAIS & NATUREZA + PERSONALIDADE */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <div className="sm:col-span-8 p-2.5 rounded-2xl bg-black/45 border border-white/10 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-fuchsia-300">
                Domínios & Natureza
              </span>
              <span className="text-[10px] font-mono tabular-nums text-white/45">
                Base Pers. {personalityTotal}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {DOMAIN_MINI_LIST.map((elem) => {
                const Icon = elem.icon;
                const domVal = domains[elem.id] || 0;
                const maxNat = personalityTotal + domVal;
                const spent = naturezaSpent[elem.id] || 0;
                const curNat = Math.max(0, maxNat - spent);
                const active = domVal > 0;

                return (
                  <div
                    key={elem.id}
                    title={`${elem.label}: Domínio ${domVal} · Natureza ${curNat}/${maxNat}`}
                    className={`p-1.5 rounded-xl border flex flex-col items-center gap-0.5 text-center ${
                      active
                        ? `${elem.bgClass} ${elem.borderClass}`
                        : 'bg-white/[0.02] border-white/[0.07] opacity-60'
                    }`}
                  >
                    <Icon size={13} className={active ? elem.textClass : 'text-white/40'} />
                    <span className={`text-[9px] font-bold leading-none ${active ? elem.textClass : 'text-white/45'}`}>
                      {elem.label}
                    </span>
                    <span className="font-mono tabular-nums text-xs font-extrabold text-white leading-tight">
                      {domVal}
                    </span>
                    <span className="font-mono tabular-nums text-[9px] text-white/60 leading-none">
                      {curNat}/{maxNat}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="sm:col-span-4 p-2.5 rounded-2xl bg-violet-500/[0.05] border border-violet-500/20 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-violet-300 flex items-center gap-1">
                <Theater size={11} className="text-violet-400" />
                <span>Personalidade</span>
              </span>
              <span className="font-mono tabular-nums text-[10px] text-violet-200/75">
                Σ {personalityTotal}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5 my-auto">
              {personalityItems.map((p) => (
                <div
                  key={p.full}
                  title={`${p.full}: ${p.value}`}
                  className="py-1.5 px-1 rounded-xl bg-black/45 border border-violet-400/15 flex flex-col items-center"
                >
                  <span className="text-[9px] text-violet-200/75 font-semibold leading-none">
                    {p.label}
                  </span>
                  <span className="font-mono tabular-nums text-sm font-extrabold text-white mt-0.5 leading-none">
                    {p.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 4. VANTAGENS & DESVANTAGENS (Se houver) */}
        {traits.length > 0 && (
          <div className="p-2.5 rounded-2xl bg-black/40 border border-white/10 flex flex-col gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/55 flex items-center gap-1">
              <Scale size={11} className="text-violet-400" />
              <span>Vantagens & Desvantagens</span>
            </span>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
              {traits.map((t) => (
                <span
                  key={t.id}
                  className={`font-medium ${
                    t.type === 'advantage' ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {t.name}
                  {t.value ? (
                    <span className="font-mono tabular-nums text-white/60 ml-1">
                      ({t.value})
                    </span>
                  ) : null}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
