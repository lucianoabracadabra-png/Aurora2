import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  SkipForward,
  Sparkles,
  X,
} from 'lucide-react';
import {
  Ability,
  Alignment as AlignmentType,
  Attributes as AttributesType,
  CharacterData,
  Domains as DomainsType,
  FocusConfig,
  Identity as IdentityType,
  Personality as PersonalityType,
  Skills as SkillsType,
  Trait,
} from '../../types';
import { GalaxyAuroraBackground } from '../GalaxyAuroraBackground';
import { LazyAtlasModal } from '../atlas/LazyAtlasModal';
import { getDetailedSheetExpBreakdown } from '../../utils/expCalculations';
import { useModalLayer } from '../../utils/modalStack';
import { useDialogFocus } from '../../utils/useDialogFocus';
import {
  SuggestedAbilityItem,
  SuggestedKitItem,
  SuggestedTraitItem,
  generateCreationKitItems,
} from '../../utils/creationAtlasContext';
import {
  WizardStepAlignmentBackground,
  WizardStepCoreStats,
  WizardStepFocusStyle,
  WizardStepIdentity,
  WizardStepThreeFocuses,
  getMissingIdentityFields,
} from './WizardStepsBasic';
import {
  WizardStepAbilitiesAi,
  WizardStepKitsFinal,
  WizardStepTraitsAi,
} from './WizardStepsAi';

interface WizardStepMeta {
  id: string;
  title: string;
  subtitle: string;
}

const WIZARD_STEPS: WizardStepMeta[] = [
  { id: 'identity', title: 'Identidade', subtitle: 'Traços básicos, idiomas e origem oficial no Atlas' },
  { id: 'alignment', title: 'Alinhamento & História', subtitle: 'Eixos filosóficos e background do personagem' },
  { id: 'personality', title: 'Personalidade', subtitle: 'Coragem, Convicção e Serenidade' },
  { id: 'domains', title: 'Domínios Elementais', subtitle: 'Afinidade elemental inicial' },
  { id: 'spiritus', title: 'Spiritus', subtitle: 'Ressonância de Fluxo e Patrono' },
  { id: 'focus-style', title: 'Estilo de Eixos', subtitle: 'Escolha uma das 3 combinações de foco' },
  { id: 'three-focuses', title: 'Os 3 Focos', subtitle: 'Distribua Atributos e Perícias em Físico, Mental e Social' },
  { id: 'traits', title: 'Vantagens & Desvantagens', subtitle: 'Sugestões Merits & Flaws + Atlas (opcional)' },
  { id: 'abilities', title: 'Habilidades Especiais', subtitle: 'Até 5 habilidades forjadas a partir da ficha completa' },
  { id: 'kits', title: 'Kits & Equipamentos', subtitle: 'Escolha seu kit inicial Comum (3★ / 0 PA)' },
];

interface CharacterCreationWizardProps {
  isOpen: boolean;
  initialData: CharacterData;
  onSaveProgress?: (draft: CharacterData) => Promise<void> | void;
  onComplete: (finalData: CharacterData) => Promise<void> | void;
  onExitToSheet: (draft: CharacterData) => void;
}

export const CharacterCreationWizard: React.FC<CharacterCreationWizardProps> = ({
  isOpen,
  initialData,
  onSaveProgress,
  onComplete,
  onExitToSheet,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [draft, setDraft] = useState<CharacterData>(() => structuredClone(initialData));
  const [showIdentityValidation, setShowIdentityValidation] = useState(false);

  // Atlas overlay inside wizard
  const [isAtlasOpen, setIsAtlasOpen] = useState(false);
  const [atlasZoneId, setAtlasZoneId] = useState('3');

  // Cached AI suggestions during this wizard session
  const [traitsReading, setTraitsReading] = useState('');
  const [suggestedTraits, setSuggestedTraits] = useState<SuggestedTraitItem[]>([]);
  const [abilitiesReading, setAbilitiesReading] = useState('');
  const [suggestedAbilities, setSuggestedAbilities] = useState<SuggestedAbilityItem[]>([]);
  const [kitsConcept, setKitsConcept] = useState('');
  const [suggestedKits, setSuggestedKits] = useState<SuggestedKitItem[]>([]);
  const [selectedKitIds, setSelectedKitIds] = useState<string[]>([]);
  const [skipKits, setSkipKits] = useState(false);
  const [isGeneratingItems, setIsGeneratingItems] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [isCompleting, setIsCompleting] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { zIndex, isTopLayer } = useModalLayer(isOpen, 45);
  useDialogFocus(isOpen, dialogRef, isTopLayer);

  useEffect(() => {
    if (isOpen) {
      setDraft(structuredClone(initialData));
      setStepIndex(0);
      setShowIdentityValidation(false);
      setTraitsReading('');
      setSuggestedTraits([]);
      setAbilitiesReading('');
      setSuggestedAbilities([]);
      setKitsConcept('');
      setSuggestedKits([]);
      setSelectedKitIds([]);
      setSkipKits(false);
      setGenerationError(null);
      setIsGeneratingItems(false);
      setIsCompleting(false);
    }
  }, [isOpen, initialData]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [stepIndex]);

  const expSummary = useMemo(() => {
    const breakdown = getDetailedSheetExpBreakdown(draft);
    const budgetTotal =
      (draft.expBudget?.initial ?? 1100) + (draft.expBudget?.campaign ?? 0);
    return {
      totalSpent: breakdown.totalSpent,
      budgetTotal,
      remainingExp: budgetTotal - breakdown.totalSpent,
    };
  }, [draft]);
  const missingIdentity = useMemo(() => getMissingIdentityFields(draft.identity), [draft.identity]);

  // Mutation helpers on draft
  const updateIdentity = useCallback((field: keyof IdentityType, value: string | string[]) => {
    setDraft((prev) => ({
      ...prev,
      identity: { ...prev.identity, [field]: value },
    }));
  }, []);

  const updateAlignment = useCallback((field: keyof AlignmentType, value: number) => {
    setDraft((prev) => ({
      ...prev,
      alignment: { ...prev.alignment, [field]: value },
    }));
  }, []);

  const updatePersonality = useCallback((field: keyof PersonalityType, value: number) => {
    setDraft((prev) => ({
      ...prev,
      personality: { ...prev.personality, [field]: value },
    }));
  }, []);

  const updateDomains = useCallback((field: keyof DomainsType, value: number) => {
    setDraft((prev) => ({
      ...prev,
      domains: { ...prev.domains, [field]: value },
    }));
  }, []);

  const updateSpiritusFluxo = useCallback((value: number) => {
    setDraft((prev) => ({
      ...prev,
      spiritus: { ...(prev.spiritus || { fluxo: 1, patrono: 1, rachadura: Array(10).fill(false) }), fluxo: value },
    }));
  }, []);

  const updateSpiritusPatrono = useCallback((value: number) => {
    setDraft((prev) => ({
      ...prev,
      spiritus: { ...(prev.spiritus || { fluxo: 1, patrono: 1, rachadura: Array(10).fill(false) }), patrono: value },
    }));
  }, []);

  const updateSpiritusRachadura = useCallback((index: number, value: boolean) => {
    setDraft((prev) => {
      const current = prev.spiritus || { fluxo: 1, patrono: 1, rachadura: Array(10).fill(false) };
      const nextRach = [...(current.rachadura || Array(10).fill(false))];
      nextRach[index] = value;
      return {
        ...prev,
        spiritus: { ...current, rachadura: nextRach },
      };
    });
  }, []);

  const updateFocusConfig = useCallback((nextConfig: FocusConfig) => {
    setDraft((prev) => ({
      ...prev,
      focusConfig: nextConfig,
    }));
  }, []);

  const updateAttributes = useCallback((group: keyof AttributesType, key: string, value: number) => {
    setDraft((prev) => ({
      ...prev,
      attributes: {
        ...prev.attributes,
        [group]: { ...prev.attributes[group], [key]: value },
      },
    }));
  }, []);

  const updateSkills = useCallback((group: keyof SkillsType, key: string, value: number) => {
    setDraft((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        [group]: { ...prev.skills[group], [key]: value },
      },
    }));
  }, []);

  const updateManaSpent = useCallback((group: 'physical' | 'mental' | 'social', val: number) => {
    setDraft((prev) => ({
      ...prev,
      manaSpent: {
        ...prev.manaSpent,
        [group]: val,
      },
    }));
  }, []);

  const addCustomSkill = useCallback((category: keyof CharacterData['customSkills'], name: string) => {
    const clean = name.trim();
    if (!clean) return;
    setDraft((prev) => ({
      ...prev,
      customSkills: {
        ...prev.customSkills,
        [category]: [
          ...(prev.customSkills?.[category] || []),
          { id: `cs_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, name: clean, value: 0 },
        ],
      },
    }));
  }, []);

  const updateCustomSkill = useCallback(
    (category: keyof CharacterData['customSkills'], id: string, value: number) => {
      setDraft((prev) => ({
        ...prev,
        customSkills: {
          ...prev.customSkills,
          [category]: (prev.customSkills?.[category] || []).map((c) =>
            c.id === id ? { ...c, value } : c
          ),
        },
      }));
    },
    []
  );

  const removeCustomSkill = useCallback((category: keyof CharacterData['customSkills'], id: string) => {
    setDraft((prev) => ({
      ...prev,
      customSkills: {
        ...prev.customSkills,
        [category]: (prev.customSkills?.[category] || []).filter((c) => c.id !== id),
      },
    }));
  }, []);

  const addTrait = useCallback((trait: Omit<Trait, 'id'>) => {
    setDraft((prev) => ({
      ...prev,
      traits: [
        ...prev.traits,
        { ...trait, id: `tr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` },
      ],
    }));
  }, []);

  const updateTrait = useCallback((trait: Trait) => {
    setDraft((prev) => ({
      ...prev,
      traits: prev.traits.map((t) => (t.id === trait.id ? trait : t)),
    }));
  }, []);

  const removeTrait = useCallback((id: string) => {
    setDraft((prev) => ({
      ...prev,
      traits: prev.traits.filter((t) => t.id !== id),
    }));
  }, []);

  const addAbility = useCallback((ability: Omit<Ability, 'id'>, id?: string) => {
    setDraft((prev) => ({
      ...prev,
      abilities: [
        ...prev.abilities,
        { ...ability, id: id || `ab_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` },
      ],
    }));
  }, []);

  const updateAbility = useCallback((ability: Ability) => {
    setDraft((prev) => ({
      ...prev,
      abilities: prev.abilities.map((a) => (a.id === ability.id ? ability : a)),
    }));
  }, []);

  const removeAbility = useCallback((id: string) => {
    setDraft((prev) => ({
      ...prev,
      abilities: prev.abilities.filter((a) => a.id !== id),
    }));
  }, []);

  const toggleAbilitySelect = useCallback((id: string) => {
    setDraft((prev) => ({
      ...prev,
      abilities: prev.abilities.map((a) => (a.id === id ? { ...a, selected: !a.selected } : a)),
    }));
  }, []);

  const handleNext = () => {
    if (stepIndex === 0 && missingIdentity.length > 0) {
      setShowIdentityValidation(true);
      scrollAreaRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setShowIdentityValidation(false);
    void onSaveProgress?.(draft);
    setStepIndex((i) => Math.min(WIZARD_STEPS.length - 1, i + 1));
  };

  const handleBack = () => {
    setStepIndex((i) => Math.max(0, i - 1));
  };

  const handleToggleKitId = useCallback((kitId: string) => {
    setGenerationError(null);
    setSelectedKitIds((prev) =>
      prev.includes(kitId) ? prev.filter((id) => id !== kitId) : [...prev, kitId]
    );
  }, []);

  const handleFinishWizard = async () => {
    if (isGeneratingItems || isCompleting) return;
    setGenerationError(null);

    let finalData = draft;
    const chosenKits = suggestedKits.filter((k) => selectedKitIds.includes(k.id));

    if (!skipKits && chosenKits.length > 0) {
      setIsGeneratingItems(true);
      try {
        const res = await generateCreationKitItems(draft, chosenKits);
        finalData = {
          ...draft,
          inventory: {
            ...draft.inventory,
            weapons: [...(draft.inventory?.weapons || []), ...res.inventory.weapons],
            armors: [...(draft.inventory?.armors || []), ...res.inventory.armors],
            projectiles: [...(draft.inventory?.projectiles || []), ...res.inventory.projectiles],
            accessories: [...(draft.inventory?.accessories || []), ...res.inventory.accessories],
            generalItems: [...(draft.inventory?.generalItems || []), ...res.inventory.generalItems],
          },
        };
      } catch (err: any) {
        setGenerationError(
          err?.message ||
            'Falha ao materializar os itens do kit. Tente novamente ou marque para começar sem kit.'
        );
        setIsGeneratingItems(false);
        return;
      }
      setIsGeneratingItems(false);
    }

    setIsCompleting(true);
    try {
      await onComplete(finalData);
    } finally {
      setIsCompleting(false);
    }
  };

  if (!isOpen || typeof document === 'undefined') return null;

  const currentStep = WIZARD_STEPS[stepIndex];
  const isLastStep = stepIndex === WIZARD_STEPS.length - 1;
  const remainingColor =
    expSummary.remainingExp < 0
      ? 'text-rose-300 border-rose-500/45 bg-rose-500/12'
      : expSummary.remainingExp === 0
      ? 'text-amber-300 border-amber-500/45 bg-amber-500/12'
      : 'text-emerald-300 border-emerald-500/40 bg-emerald-500/12';

  return (
    <>
      {createPortal(
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Assistente de Criação de Nova Ficha"
          style={{ zIndex }}
          className="fixed inset-0 flex flex-col bg-[#02000c] overflow-hidden"
        >
          <GalaxyAuroraBackground />
          <div className="fixed top-1/4 left-1/4 w-[28rem] h-[28rem] bg-violet-600/12 rounded-full blur-3xl pointer-events-none" />
          <div className="fixed bottom-1/5 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Barra Superior Flutuante sobre o Céu Estrelado */}
          <header className="relative z-10 w-full max-w-6xl mx-auto px-3 sm:px-6 pt-3 sm:pt-4 shrink-0">
            <div className="rounded-3xl bg-[#070415]/88 backdrop-blur-xl border border-violet-500/30 px-4 py-3 sm:px-6 sm:py-3.5 shadow-[0_12px_40px_rgba(0,0,0,0.65)] flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase tracking-widest text-cyan-300/85">
                    Nova Ficha · Etapa {stepIndex + 1} de {WIZARD_STEPS.length}
                  </div>
                  <div className="flex items-baseline gap-2.5 min-w-0">
                    <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight truncate">
                      {currentStep.title}
                    </h2>
                    <span className="text-xs text-white/50 truncate hidden md:inline">
                      — {currentStep.subtitle}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div
                    className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold tabular-nums ${remainingColor}`}
                    title={`Gasto atual: ${expSummary.totalSpent} EXP de ${expSummary.budgetTotal} EXP`}
                  >
                    EXP Restante: {expSummary.remainingExp}
                  </div>

                  <button
                    type="button"
                    onClick={() => onExitToSheet(draft)}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/12 border border-white/10 text-white/60 hover:text-white transition-colors cursor-pointer"
                    title="Salvar rascunho e abrir ficha"
                    aria-label="Salvar rascunho e abrir ficha"
                  >
                    <X size={17} />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-thin">
                {WIZARD_STEPS.map((st, idx) => {
                  const isActive = idx === stepIndex;
                  const isCompleted = idx < stepIndex;
                  const canJump =
                    idx === 0 || missingIdentity.length === 0 || idx <= stepIndex;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      disabled={!canJump}
                      onClick={() => canJump && setStepIndex(idx)}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                        isActive
                          ? 'bg-violet-500/25 border border-violet-400/60 text-white shadow-[0_0_12px_rgba(168,85,247,0.3)]'
                          : isCompleted
                          ? 'bg-emerald-500/12 border border-emerald-500/30 text-emerald-200 hover:bg-emerald-500/20'
                          : 'bg-white/5 border border-white/8 text-white/55 hover:text-white'
                      }`}
                    >
                      <span className="font-mono text-[10px]">
                        {isCompleted ? <Check size={11} className="inline" /> : `${idx + 1}.`}
                      </span>
                      <span>{st.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </header>

          {/* Palco Central: Modais/Cards Reais da Ficha (+ Modal Extra Anexo quando aplicável) */}
          <main
            ref={scrollAreaRef}
            className="relative z-10 flex-1 overflow-y-auto px-3 sm:px-6 py-4 sm:py-6 flex flex-col justify-start"
          >
            {stepIndex === 0 && (
              <WizardStepIdentity
                identity={draft.identity}
                updateIdentity={updateIdentity}
                onOpenAtlasAt={(zoneId) => {
                  setAtlasZoneId(zoneId || '3');
                  setIsAtlasOpen(true);
                }}
                showValidationErrors={showIdentityValidation}
              />
            )}

            {stepIndex === 1 && (
              <WizardStepAlignmentBackground
                alignment={draft.alignment}
                updateAlignment={updateAlignment}
                identity={draft.identity}
                updateIdentity={updateIdentity}
              />
            )}

            {stepIndex === 2 && (
              <WizardStepCoreStats
                mode="personality"
                data={draft}
                updatePersonality={updatePersonality}
                updateDomains={updateDomains}
                updateSpiritusFluxo={updateSpiritusFluxo}
                updateSpiritusPatrono={updateSpiritusPatrono}
                updateSpiritusRachadura={updateSpiritusRachadura}
              />
            )}

            {stepIndex === 3 && (
              <WizardStepCoreStats
                mode="domains"
                data={draft}
                updatePersonality={updatePersonality}
                updateDomains={updateDomains}
                updateSpiritusFluxo={updateSpiritusFluxo}
                updateSpiritusPatrono={updateSpiritusPatrono}
                updateSpiritusRachadura={updateSpiritusRachadura}
              />
            )}

            {stepIndex === 4 && (
              <WizardStepCoreStats
                mode="spiritus"
                data={draft}
                updatePersonality={updatePersonality}
                updateDomains={updateDomains}
                updateSpiritusFluxo={updateSpiritusFluxo}
                updateSpiritusPatrono={updateSpiritusPatrono}
                updateSpiritusRachadura={updateSpiritusRachadura}
              />
            )}

            {stepIndex === 5 && (
              <WizardStepFocusStyle
                focusConfig={draft.focusConfig!}
                onUpdateFocusConfig={updateFocusConfig}
              />
            )}

            {stepIndex === 6 && (
              <WizardStepThreeFocuses
                data={draft}
                updateAttributes={updateAttributes}
                updateSkills={updateSkills}
                addCustomSkill={addCustomSkill}
                updateCustomSkill={updateCustomSkill}
                removeCustomSkill={removeCustomSkill}
                onUpdateManaSpent={updateManaSpent}
              />
            )}

            {stepIndex === 7 && (
              <WizardStepTraitsAi
                data={draft}
                addTrait={addTrait}
                updateTrait={updateTrait}
                removeTrait={removeTrait}
                cachedReading={traitsReading}
                cachedSuggestions={suggestedTraits}
                onCacheResults={(reading, items) => {
                  setTraitsReading(reading);
                  setSuggestedTraits(items);
                }}
              />
            )}

            {stepIndex === 8 && (
              <WizardStepAbilitiesAi
                data={draft}
                addAbility={addAbility}
                updateAbility={updateAbility}
                removeAbility={removeAbility}
                toggleAbilitySelect={toggleAbilitySelect}
                cachedReading={abilitiesReading}
                cachedSuggestions={suggestedAbilities}
                onCacheResults={(reading, items) => {
                  setAbilitiesReading(reading);
                  setSuggestedAbilities(items);
                }}
              />
            )}

            {stepIndex === 9 && (
              <WizardStepKitsFinal
                data={draft}
                cachedConcept={kitsConcept}
                cachedKits={suggestedKits}
                onCacheKits={(concept, kits) => {
                  setKitsConcept(concept);
                  setSuggestedKits(kits);
                }}
                selectedKitIds={selectedKitIds}
                onToggleKitId={handleToggleKitId}
                skipKits={skipKits}
                onSetSkipKits={setSkipKits}
                generationError={generationError}
                isGeneratingItems={isGeneratingItems}
              />
            )}
          </main>

          {/* Barra Inferior Flutuante de Navegação */}
          <footer className="relative z-10 w-full max-w-6xl mx-auto px-3 sm:px-6 pb-3 sm:pb-4 shrink-0">
            <div className="rounded-3xl bg-[#070415]/90 backdrop-blur-xl border border-white/12 px-4 py-3 sm:px-6 flex items-center justify-between gap-3 shadow-[0_-10px_40px_rgba(0,0,0,0.6)]">
              <div className="flex items-center gap-2">
                {stepIndex > 0 ? (
                  <button
                    type="button"
                    disabled={isGeneratingItems || isCompleting}
                    onClick={handleBack}
                    className="px-4 py-2 rounded-xl bg-white/6 hover:bg-white/12 border border-white/12 text-white/80 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <ArrowLeft size={14} />
                    <span>Voltar</span>
                  </button>
                ) : (
                  <span className="text-xs text-white/45 hidden sm:inline">
                    Preencha a identidade diretamente no card da ficha para avançar
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                {stepIndex === 7 && (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-4 py-2 rounded-xl bg-white/6 hover:bg-white/12 border border-white/15 text-white/80 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <SkipForward size={14} />
                    <span>Pular</span>
                  </button>
                )}

                {!isLastStep ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white text-xs font-bold shadow-lg shadow-violet-600/25 flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <span>Avançar</span>
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={
                      isGeneratingItems ||
                      isCompleting ||
                      (!skipKits && selectedKitIds.length === 0)
                    }
                    onClick={() => void handleFinishWizard()}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-black font-extrabold text-xs shadow-lg shadow-amber-500/25 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    {isGeneratingItems || isCompleting ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Sparkles size={15} />
                    )}
                    <span>
                      {skipKits
                        ? 'Concluir & Abrir Ficha'
                        : 'Finalizar & Gerar Equipamentos'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </footer>
        </div>,
        document.body
      )}

      {isAtlasOpen && (
        <LazyAtlasModal
          isOpen={isAtlasOpen}
          onClose={() => setIsAtlasOpen(false)}
          selectedLanguages={draft.identity.languages || []}
          onToggleLanguage={(lang) => {
            const curr = Array.isArray(draft.identity.languages) ? draft.identity.languages : [];
            updateIdentity(
              'languages',
              curr.includes(lang) ? curr.filter((l) => l !== lang) : [...curr, lang]
            );
          }}
          readonly={false}
          initialZoneId={atlasZoneId}
        />
      )}
    </>
  );
};
