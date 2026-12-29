import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Crown,
  Dices,
  Flame,
  Lock,
  Package,
  Plus,
  RotateCcw,
  Save,
  Settings2,
  ShieldAlert,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { Modal } from '../ui/Modal';
import type { DiceRollerIdentity } from '../DiceRollerModal';
import { readHeadquarters, saveHeadquarters } from '../../services/headquartersApi';
import { StorageApi, type AuthSession } from '../../services/storageApi';
import type { Campaign, CharacterData, ModifierCondition } from '../../types';
import {
  OFFICIAL_BRUXO_V5_RULES,
  getBruxoConfig,
  resetBruxoConfigOverrides,
  saveBruxoConfigOverrides,
  type BruxoExperimentalBalanceConfig,
} from '../../utils/bruxoConfig';
import { getCharacterSkillCatalog } from '../../utils/combatTrackerHelpers';
import type { Headquarters } from '../../utils/headquarters';
import { ExtraManaLookupButton } from './ExtraManaReferenceModal';
import { SpellStepEditor } from './SpellStepEditor';
import {
  SPELL_ATTRIBUTE_OPTIONS,
  SPELL_DOMAIN_OPTIONS,
  formatPendingNumber,
  importAbilityToSpellConfig,
  type SpellConfig,
} from '../../utils/spellCalculator';
import {
  RITUAL_FOUNDATION_RISK_DEFAULTS,
  activateStoredRitual,
  applyManualParticipantSuccesses,
  buildHqInfrastructureSelection,
  componentFromCharacterItem,
  componentFromHqItem,
  computeRitualPrepCapacity,
  computeRitualSabotageImpact,
  computeRitualStepEstimate,
  createDefaultRitualDraft,
  createRitualParticipant,
  deleteSavedRitual,
  getMissingFoundationsSummary,
  getMissingPreparationChecklist,
  getRitualFoundationDetail,
  loadSavedRituals,
  normalizeResumedRitualDraft,
  recordRitualAtmaPayment,
  resolveRitualConductionParameters,
  rollParticipantPreparation,
  rollRitualConduction,
  saveRitualLocally,
  summarizeRitual,
  type RitualComponentItem,
  type RitualDraft,
  type RitualFinalApproach,
  type RitualFoundationKey,
  type RitualFoundationStatus,
  type RitualParticipant,
  type RitualTimeUnit,
} from '../../utils/ritualCalculator';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  characterData?: CharacterData;
  canEditCharacter?: boolean;
  initialSpellSeed?: SpellConfig;
  rollerIdentity?: DiceRollerIdentity;
  authSession?: AuthSession | null;
  isGmView?: boolean;
  campaigns?: Campaign[];
  preferredCampaignId?: string;
  onConsumeCharacterItem?: (itemId: string, quantity: number) => { ok: boolean; error?: string };
  onOpenSpellCalculator?: (spellSeed?: SpellConfig) => void;
}

const TIME_UNITS: Array<{ value: RitualTimeUnit; label: string }> = [
  { value: 'minutos', label: 'Minutos' },
  { value: 'horas', label: 'Horas' },
  { value: 'dias', label: 'Dias' },
  { value: 'turnos', label: 'Turnos' },
  { value: 'unidades', label: 'Unidades' },
];

const APPROACH_OPTIONS: Array<{ value: RitualFinalApproach; label: string; hint: string }> = [
  { value: 'rituais', label: 'Rituais', hint: 'Perícia Rituais + Fluxo' },
  { value: 'ocultismo', label: 'Ocultismo', hint: 'Perícia Ocultismo + Fluxo' },
  { value: 'dominio', label: 'Domínio', hint: 'Domínio selecionado + Fluxo' },
];

const fieldClass =
  'cosmic-field w-full min-w-0 bg-black/55 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400';

function NullableNumberInput({
  label,
  value,
  onChange,
  placeholder = 'Pendente',
  allowNegative = false,
  allowDecimal = false,
}: {
  label: string;
  value: number | null;
  onChange: (next: number | null) => void;
  placeholder?: string;
  allowNegative?: boolean;
  allowDecimal?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-1">
        <label className="text-[10px] uppercase tracking-wider text-white/55 font-semibold">
          {label}
        </label>
        {value !== null ? (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-[10px] text-amber-300/80 hover:text-amber-200 underline cursor-pointer"
          >
            Pendente
          </button>
        ) : (
          <span className="text-[10px] font-mono text-amber-300">Pendente</span>
        )}
      </div>
      <input
        type="number"
        step={allowDecimal ? '0.5' : '1'}
        min={allowNegative ? undefined : 0}
        placeholder={placeholder}
        value={value === null ? '' : value}
        onChange={(e) => {
          const raw = e.target.value.trim();
          if (raw === '') {
            onChange(null);
            return;
          }
          const parsed = Number(raw);
          if (Number.isFinite(parsed)) {
            const next = allowDecimal ? parsed : Math.trunc(parsed);
            onChange(allowNegative ? next : Math.max(0, next));
          }
        }}
        className={`${fieldClass} font-mono tabular-nums`}
      />
    </div>
  );
}

export const RitualCalculatorModal: React.FC<Props> = ({
  isOpen,
  onClose,
  characterData,
  initialSpellSeed,
  rollerIdentity,
  authSession,
  isGmView = false,
  campaigns = [],
  preferredCampaignId,
  onConsumeCharacterItem,
  onOpenSpellCalculator,
}) => {
  const [draft, setDraft] = useState<RitualDraft>(() =>
    createDefaultRitualDraft(initialSpellSeed, characterData),
  );
  const [savedRituals, setSavedRituals] = useState<RitualDraft[]>(() => loadSavedRituals());
  const [statusNotice, setStatusNotice] = useState('');
  const [errorNotice, setErrorNotice] = useState('');
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>(
    preferredCampaignId || campaigns[0]?.id || 'main',
  );
  const [hqState, setHqState] = useState<{
    loading: boolean;
    error: string;
    headquarters: Headquarters | null;
    persisted: boolean;
  }>({ loading: false, error: '', headquarters: null, persisted: false });
  const [showStoragePanel, setShowStoragePanel] = useState(false);
  const [showTestConfigPanel, setShowTestConfigPanel] = useState(false);
  const [testConfig, setTestConfig] = useState<BruxoExperimentalBalanceConfig>(() => getBruxoConfig());
  const [configVersion, setConfigVersion] = useState(0);
  const [paymentAmount, setPaymentAmount] = useState(1);
  const [activationActor, setActivationActor] = useState(
    characterData?.identity?.name || rollerIdentity?.name || '',
  );
  const [activationDateIso, setActivationDateIso] = useState(
    () => new Date().toISOString().slice(0, 10),
  );

  useEffect(() => {
    if (!isOpen) return;
    setSavedRituals(loadSavedRituals());
    setTestConfig(getBruxoConfig());
    setStatusNotice('');
    setErrorNotice('');
    if (initialSpellSeed) {
      setDraft(createDefaultRitualDraft(initialSpellSeed, characterData));
    }
    const nextCampId = preferredCampaignId || campaigns[0]?.id || 'main';
    setSelectedCampaignId(nextCampId);
  }, [isOpen, initialSpellSeed?.id, preferredCampaignId]);

  useEffect(() => {
    if (!isOpen || !authSession || !selectedCampaignId) return;
    let active = true;
    setHqState((prev) => ({ ...prev, loading: true, error: '' }));
    void readHeadquarters(selectedCampaignId, authSession)
      .then((snap) => {
        if (!active) return;
        setHqState({
          loading: false,
          error: '',
          headquarters: snap.headquarters,
          persisted: snap.persisted,
        });
      })
      .catch((err) => {
        if (!active) return;
        setHqState({
          loading: false,
          error: err instanceof Error ? err.message : 'QG indisponível no momento.',
          headquarters: null,
          persisted: false,
        });
      });
    return () => {
      active = false;
    };
  }, [isOpen, authSession?.username, selectedCampaignId]);

  const skillCatalog = useMemo(
    () => getCharacterSkillCatalog(characterData),
    [characterData],
  );
  const summary = useMemo(() => summarizeRitual(draft), [draft, configVersion]);
  const estimate = useMemo(() => computeRitualStepEstimate(draft), [draft, configVersion]);
  const missingChecklist = useMemo(() => getMissingPreparationChecklist(draft), [draft, configVersion]);
  const missingFoundationsSummary = useMemo(
    () => getMissingFoundationsSummary(draft, Math.max(1, estimate.validatedStepsCount)),
    [draft, estimate.validatedStepsCount, configVersion],
  );
  const prepCapacity = useMemo(
    () => computeRitualPrepCapacity(draft, characterData),
    [draft, characterData, configVersion],
  );
  const sabotageImpact = useMemo(() => computeRitualSabotageImpact(draft), [draft]);
  const conductionParams = useMemo(
    () => resolveRitualConductionParameters(draft, characterData),
    [draft, characterData, configVersion],
  );

  const canPersistHq = Boolean(
    isGmView && authSession?.role === 'gamemaster' && hqState.persisted && hqState.headquarters,
  );

  const updateDraft = (updater: (prev: RitualDraft) => RitualDraft) => {
    setErrorNotice('');
    setStatusNotice('');
    setDraft((prev) => updater(prev));
  };

  const updateParticipant = (id: string, patch: Partial<RitualParticipant>) => {
    updateDraft((prev) => ({
      ...prev,
      participants: prev.participants.map((p) => {
        if (p.id !== id) return p;
        const merged = { ...p, ...patch };
        if (patch.skillLevel !== undefined || patch.netSuccesses !== undefined) {
          return applyManualParticipantSuccesses(merged, merged.netSuccesses);
        }
        return merged;
      }),
    }));
  };

  const handleSetConductor = (id: string) => {
    updateDraft((prev) => ({
      ...prev,
      participants: prev.participants.map((p) => ({
        ...p,
        isConductor: p.id === id,
        role: p.id === id ? 'Condutor' : p.role === 'Condutor' ? 'Assistente' : p.role,
      })),
    }));
  };

  const handleRollParticipant = (participantId: string) => {
    const target = draft.participants.find((p) => p.id === participantId);
    if (!target) return;

    const rolled = rollParticipantPreparation(target);
    updateDraft((prev) => ({
      ...prev,
      participants: prev.participants.map((p) => (p.id === participantId ? rolled : p)),
    }));

    const rollerName =
      target.characterName ||
      rollerIdentity?.name ||
      characterData?.identity?.name ||
      'Participante';
    void StorageApi.addRollToBucket({
      rollerName,
      rollerUsername: rollerIdentity?.username,
      rollerColor: rollerIdentity?.color || '#f59e0b',
      isGm: Boolean(rollerIdentity?.isGm),
      rollKind: 'skill',
      testTitle: `${draft.title || 'Ritual'} · Preparo (${target.role})`,
      formula: `${rolled.rollSummary?.diceCount || 1}d10`,
      condition: rolled.rollCondition,
      modifier: rolled.attributeValue + (rolled.circumstantialModifier || 0),
      targetValue: rolled.difficulty ?? conductionParams.difficulty,
      diceFaces: (rolled.rollSummary?.rolls || []).map((r) => ({
        val: r.val,
        isDiscarded: r.isDiscarded,
        isExplosion: r.isExplosion,
      })),
      netSuccesses: rolled.netSuccesses ?? 0,
      outcomeLabel: rolled.failed
        ? `${rolled.rollSummary?.outcomeLabel || 'Falha'} (registrada separadamente)`
        : `${rolled.rollSummary?.outcomeLabel || ''} (×${rolled.multiplier} = +${rolled.bonusProduced})`,
      outcomeTone: (rolled.netSuccesses ?? 0) >= 1 ? 'emerald' : (rolled.netSuccesses ?? 0) === 0 ? 'slate' : 'rose',
      details: `Tabela 29/10/2026 · Perícia Nível ${rolled.skillLevel} (×${rolled.multiplier})`,
    });

    setStatusNotice(
      rolled.failed
        ? `Preparo de "${target.characterName || target.role}" resultou em falha (${rolled.netSuccesses}) — registrada separadamente sem gerar bônus.`
        : `Preparo de "${target.characterName || target.role}": ${rolled.netSuccesses} sucesso(s) × ${rolled.multiplier} = +${rolled.bonusProduced}.`,
    );
  };

  const handleSaveRitual = (markConcluded = false) => {
    const cleanTitle = draft.title.trim() || `Ritual: ${draft.spell.name || 'Sem nome'}`;
    const toSave: RitualDraft = normalizeResumedRitualDraft({
      ...draft,
      title: cleanTitle,
      status: markConcluded ? 'concluido' : draft.status,
    });
    const nextList = saveRitualLocally(toSave);
    setDraft(toSave);
    setSavedRituals(nextList);
    setStatusNotice(
      markConcluded
        ? `Ritual "${cleanTitle}" concluído e salvo localmente.`
        : `Ritual "${cleanTitle}" salvo em preparação (${nextList.length} salvo(s) neste navegador).`,
    );
  };

  const handleResumeSavedRitual = (id: string) => {
    const found = savedRituals.find((r) => r.id === id);
    if (!found) return;
    setDraft(normalizeResumedRitualDraft(found));
    setErrorNotice('');
    setStatusNotice(
      `Ritual "${found.title}" retomado: preparos gravados foram preservados sem duplicação ou rerolagem.`,
    );
  };

  const handleAddComponentFromCharacter = (itemId: string) => {
    const item = (characterData?.inventory?.generalItems || []).find((i) => i.id === itemId);
    if (!item) return;
    const comp = componentFromCharacterItem(item);
    updateDraft((prev) => ({ ...prev, components: [...prev.components, comp] }));
    setStatusNotice(`Ingrediente "${item.name}" vinculado ao inventário pessoal.`);
  };

  const handleAddComponentFromHq = (itemId: string) => {
    if (!hqState.headquarters) return;
    const item = (hqState.headquarters.inventory || []).find((i) => i.id === itemId);
    if (!item) return;
    const comp = componentFromHqItem(item, hqState.headquarters.name);
    updateDraft((prev) => ({ ...prev, components: [...prev.components, comp] }));
    setStatusNotice(`Ingrediente "${item.name}" vinculado ao estoque de ${hqState.headquarters.name}.`);
  };

  const handleUpdateComponent = (compId: string, patch: Partial<RitualComponentItem>) => {
    updateDraft((prev) => ({
      ...prev,
      components: prev.components.map((c) => (c.id === compId ? { ...c, ...patch } : c)),
    }));
  };

  const handleConsumeComponent = async (comp: RitualComponentItem) => {
    setErrorNotice('');
    setStatusNotice('');
    if (comp.state === 'consumed') return;

    if (comp.sourceType === 'character' && comp.sourceItemId) {
      if (!onConsumeCharacterItem) {
        setErrorNotice('Integração de inventário da ficha indisponível.');
        return;
      }
      const res = onConsumeCharacterItem(comp.sourceItemId, Math.max(1, comp.quantity));
      if (!res.ok) {
        setErrorNotice(res.error || 'Não foi possível consumir o item da ficha.');
        return;
      }
      handleUpdateComponent(comp.id, { state: 'consumed' });
      setStatusNotice(`${comp.quantity}x "${comp.name}" consumido do inventário da ficha.`);
      return;
    }

    if (comp.sourceType === 'hq' && comp.sourceItemId) {
      if (canPersistHq && hqState.headquarters && authSession) {
        const hq = hqState.headquarters;
        const currentInv = hq.inventory || [];
        const targetItem = currentInv.find((i) => i.id === comp.sourceItemId);
        if (!targetItem || targetItem.quantity < comp.quantity) {
          setErrorNotice(`Quantidade insuficiente no QG para "${comp.name}".`);
          return;
        }
        const nextInv = currentInv
          .map((i) =>
            i.id === comp.sourceItemId ? { ...i, quantity: i.quantity - comp.quantity } : i,
          )
          .filter((i) => i.quantity > 0);
        try {
          const saved = await saveHeadquarters(
            selectedCampaignId,
            authSession,
            isGmView,
            { ...hq, inventory: nextInv },
            hq.revision,
          );
          setHqState((prev) => ({
            ...prev,
            headquarters: saved.headquarters,
            persisted: saved.persisted,
          }));
          handleUpdateComponent(comp.id, { state: 'consumed' });
          setStatusNotice(`${comp.quantity}x "${comp.name}" consumido do estoque do QG no servidor.`);
        } catch (err) {
          setErrorNotice(
            err instanceof Error ? err.message : 'Falha ao atualizar estoque remoto do QG.',
          );
        }
      } else {
        handleUpdateComponent(comp.id, { state: 'consumed' });
        setStatusNotice(
          `"${comp.name}" marcado como consumido no rascunho local (baixa remota no estoque do QG requer Modo Mestre ativo).`,
        );
      }
      return;
    }

    handleUpdateComponent(comp.id, { state: 'consumed' });
    setStatusNotice(`Ingrediente "${comp.name}" marcado como consumido neste ritual.`);
  };

  const handleConductRitual = () => {
    const cond = rollRitualConduction(draft, characterData);
    updateDraft((prev) => ({ ...prev, conduction: cond }));
    const conductor = draft.participants.find((p) => p.isConductor) || draft.participants[0];
    void StorageApi.addRollToBucket({
      rollerName: conductor?.characterName || rollerIdentity?.name || 'Condutor',
      rollerUsername: rollerIdentity?.username,
      rollerColor: rollerIdentity?.color || '#f59e0b',
      isGm: Boolean(rollerIdentity?.isGm),
      rollKind: 'skill',
      testTitle: `${draft.title || 'Ritual'} · Condução Final (${cond.approachLabel})`,
      formula: `${cond.baseDice}d10`,
      condition: draft.conductionCondition,
      modifier: cond.totalModifier,
      targetValue: cond.difficulty,
      diceFaces: cond.rolls.map((r) => ({
        val: r.val,
        isDiscarded: r.isDiscarded,
        isExplosion: r.isExplosion,
      })),
      netSuccesses: cond.netSuccesses ?? 0,
      outcomeLabel: cond.outcomeLabel,
      outcomeTone: (cond.netSuccesses ?? 0) >= 1 ? 'emerald' : (cond.netSuccesses ?? 0) === 0 ? 'slate' : 'rose',
      details: `${cond.approachLabel} + Fluxo (${cond.fluxoUsed}) + Bônus aprovado (${cond.approvedBonusUsed}) · Bruto ${summary.grossPrepBonus}`,
    });
    setStatusNotice(`Condução final registrada: ${cond.outcomeLabel}.`);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      theme="amber"
      maxWidth="4xl"
      placement="center"
      title="Calculadora de Rituais"
      subtitle="Quatro fundamentos, operações simultâneas, Tabela 29/10/2026 e condução final"
      icon={<Flame size={20} className="text-amber-300" />}
      anchors={[
        { id: 'ritual-saved', label: 'Fundamentos & Retomada' },
        { id: 'ritual-steps', label: 'Operações & Pendências' },
        { id: 'ritual-participants', label: 'Preparos (29/10/2026)' },
        { id: 'ritual-components', label: 'Ingredientes & QG' },
        { id: 'ritual-execution', label: 'Condução Final' },
      ]}
    >
      <div className="flex flex-col gap-5 text-xs">
        {/* Banner & Consulta passiva de Mana extra */}
        <div className="rounded-xl border border-amber-400/30 bg-amber-950/20 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-100/90">
          <span>
            Rituais salvos em <code className="font-mono">localStorage</code> preservam preparações sem repetir testes nem duplicar entradas. Nenhum débito automático de Mana é feito aqui.
          </span>
          <ExtraManaLookupButton defaultUseFilter="Ritual" />
        </div>

        {errorNotice && (
          <div role="alert" className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
            {errorNotice}
          </div>
        )}
        {statusNotice && (
          <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200 flex items-center gap-2">
            <CheckCircle2 size={14} className="shrink-0" />
            <span>{statusNotice}</span>
          </div>
        )}

        {/* Seção 1: Retomada & Os Quatro Fundamentos */}
        <section id="ritual-saved" className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-[11px] uppercase tracking-wider font-bold text-amber-300">
              1. Identificação, Retomada & Quatro Fundamentos do Bruxo
            </h4>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleSaveRitual(false)}
                className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 text-amber-100 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Save size={12} />
                <span>Salvar em Preparação</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraft(createDefaultRitualDraft(undefined, characterData));
                  setStatusNotice('Novo rascunho de ritual iniciado.');
                }}
                className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-white/80 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw size={12} />
                <span>Novo Ritual</span>
              </button>
              {onOpenSpellCalculator && (
                <button
                  type="button"
                  onClick={() => onOpenSpellCalculator(draft.spell)}
                  className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/40 text-violet-200 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles size={12} />
                  <span>Abrir na Calc. de Magias</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Retomar ritual salvo ({savedRituals.length})
              </label>
              <div className="flex items-center gap-1.5">
                <select
                  aria-label="Retomar ritual salvo"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) handleResumeSavedRitual(e.target.value);
                  }}
                  className={fieldClass}
                >
                  <option value="">Selecionar ritual salvo...</option>
                  {savedRituals.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title} ({r.status === 'concluido' ? 'Concluído' : 'Em preparação'} · Bruto +{summarizeRitual(r).grossPrepBonus})
                    </option>
                  ))}
                </select>
                {savedRituals.some((r) => r.id === draft.id) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSavedRituals(deleteSavedRitual(draft.id));
                      setStatusNotice('Ritual excluído da lista local.');
                    }}
                    title="Excluir ritual salvo"
                    className="size-9 shrink-0 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-rose-300 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Importar habilidade da ficha como base
              </label>
              <select
                aria-label="Importar habilidade para o ritual"
                value=""
                onChange={(e) => {
                  const ab = (characterData?.abilities || []).find((a) => a.id === e.target.value);
                  if (!ab) return;
                  const imported = importAbilityToSpellConfig(ab, characterData);
                  updateDraft((prev) => ({
                    ...prev,
                    title: `Ritual: ${ab.name}`,
                    spell: imported,
                    originalDifficulty: imported.realDifficulty,
                    finalDifficulty: imported.realDifficulty,
                  }));
                  setStatusNotice(`Definição de "${ab.name}" importada sem modificar a ficha.`);
                }}
                className={fieldClass}
              >
                <option value="">Escolher habilidade do Grimório...</option>
                {(characterData?.abilities || []).map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Nome / Título do Ritual
              </label>
              <input
                type="text"
                placeholder="Ex: Proteção da Casa do Tear"
                value={draft.title}
                onChange={(e) => updateDraft((p) => ({ ...p, title: e.target.value }))}
                className={fieldClass}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Domínio predominante
              </label>
              <select
                aria-label="Domínio do ritual"
                value={draft.spell.domainKey}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    spell: { ...p.spell, domainKey: e.target.value as SpellConfig['domainKey'] },
                  }))
                }
                className={fieldClass}
              >
                {SPELL_DOMAIN_OPTIONS.map((d) => (
                  <option key={d.key} value={d.key}>
                    {d.label} ({characterData?.domains?.[d.key] ?? 0})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quatro Fundamentos V5 (estado explícito/implícito/ausente, riscos, materiais, responsável) */}
          <div className="rounded-xl border border-amber-400/25 bg-black/40 p-3 flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-200">
                Quatro Fundamentos do Ritual (não somam a P; cada ausente soma +{missingFoundationsSummary.penaltyPerMissing} DIF)
              </span>
              <span className="text-[10px] font-mono text-amber-200">
                {missingFoundationsSummary.missingKeys.length} ausente(s) · Penalidade DIF: +{missingFoundationsSummary.totalPenalty}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(
                [
                  {
                    key: 'corpo',
                    title: 'Corpo — espaço físico, geometria, materiais, desenho e posições',
                    placeholder: 'Ex: Inscrições nas fundações e posições dos participantes',
                  },
                  {
                    key: 'espirito',
                    title: 'Espírito — origem, caminho, condução, canalizadores e destino',
                    placeholder: 'Ex: Circulação de Ânima através dos canalizadores',
                  },
                  {
                    key: 'alma',
                    title: 'Alma — intenção, beneficiários, vínculos, limites e finalidade',
                    placeholder: 'Ex: Reconhecimento dos moradores e limites da proteção',
                  },
                  {
                    key: 'troca',
                    title: 'Troca — oferta, condição, compromisso, contraparte e permanência',
                    placeholder: 'Ex: Energia da Casa autorizada pelos responsáveis',
                  },
                ] as Array<{ key: RitualFoundationKey; title: string; placeholder: string }>
              ).map(({ key, title, placeholder }) => {
                const detail = getRitualFoundationDetail(draft, key);
                const updateFoundation = (
                  text: string,
                  status: RitualFoundationStatus,
                  extra?: Partial<{ responsible: string; materials: string; risks: string }>,
                ) => {
                  updateDraft((p) => {
                    const prevDetail = getRitualFoundationDetail(p, key);
                    return {
                      ...p,
                      foundations: { ...p.foundations, [key]: text },
                      foundationDetails: {
                        ...(p.foundationDetails || {
                          corpo: getRitualFoundationDetail(p, 'corpo'),
                          espirito: getRitualFoundationDetail(p, 'espirito'),
                          alma: getRitualFoundationDetail(p, 'alma'),
                          troca: getRitualFoundationDetail(p, 'troca'),
                        }),
                        [key]: {
                          status,
                          text,
                          responsible: extra?.responsible ?? prevDetail.responsible,
                          materials: extra?.materials ?? prevDetail.materials,
                          risks:
                            extra?.risks ??
                            (prevDetail.risks || RITUAL_FOUNDATION_RISK_DEFAULTS[key]),
                        },
                      },
                    };
                  });
                };

                return (
                  <div
                    key={key}
                    className={`rounded-xl border p-2.5 flex flex-col gap-1.5 ${
                      detail.status === 'ausente'
                        ? 'border-rose-400/35 bg-rose-950/15'
                        : 'border-white/10 bg-black/35'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <label className="text-[10px] uppercase tracking-wider text-white/75 font-semibold">
                        {title}
                      </label>
                      <select
                        aria-label={`Estado do fundamento ${key}`}
                        value={detail.status}
                        onChange={(e) =>
                          updateFoundation(
                            draft.foundations[key],
                            e.target.value as RitualFoundationStatus,
                          )
                        }
                        className="bg-black/65 border border-white/15 rounded-lg px-2 py-0.5 text-[10px] font-semibold text-amber-200"
                      >
                        <option value="definido_explicito">Definido (explícito)</option>
                        <option value="resolvido_implicito">Resolvido (implícito)</option>
                        <option value="ausente">Ausente (+DIF e Risco)</option>
                      </select>
                    </div>
                    <textarea
                      rows={2}
                      placeholder={placeholder}
                      value={draft.foundations[key]}
                      onChange={(e) => {
                        const val = e.target.value;
                        const nextStatus: RitualFoundationStatus = val.trim()
                          ? detail.status === 'ausente'
                            ? 'definido_explicito'
                            : detail.status
                          : detail.status === 'resolvido_implicito'
                          ? 'resolvido_implicito'
                          : 'ausente';
                        updateFoundation(val, nextStatus);
                      }}
                      className={`${fieldClass} resize-y`}
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        placeholder="Responsável"
                        value={detail.responsible}
                        onChange={(e) =>
                          updateFoundation(draft.foundations[key], detail.status, {
                            responsible: e.target.value,
                          })
                        }
                        className={fieldClass}
                      />
                      <input
                        type="text"
                        placeholder="Materiais / Base"
                        value={detail.materials}
                        onChange={(e) =>
                          updateFoundation(draft.foundations[key], detail.status, {
                            materials: e.target.value,
                          })
                        }
                        className={fieldClass}
                      />
                    </div>
                    {detail.status === 'ausente' && (
                      <div className="text-[10px] text-rose-200 font-mono">
                        Risco ativo: {detail.risks || RITUAL_FOUNDATION_RISK_DEFAULTS[key]}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Seção 2: Editor de Operações & Balanceamento V5 + O que falta preparar */}
        <section id="ritual-steps" className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-[11px] uppercase tracking-wider font-bold text-cyan-300">
                2. Operações Mágicas do Ritual, Cadeia L & Estimativa V5
              </h4>
              <p className="text-[11px] text-white/55">
                DIF = 3 + P + faltas + M · Tempo = 3 + 2L · Atma = ⌈P/{testConfig.ritualCostDivisor}⌉ (&quot;em teste&quot;, sem taxa extra por perícia auxiliar).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums text-xs">
              <span className="px-2.5 py-1 rounded-xl border border-cyan-400/35 bg-cyan-500/10 text-cyan-200 font-bold">
                P = {estimate.validatedStepsCount}
              </span>
              <span className="px-2.5 py-1 rounded-xl border border-amber-400/35 bg-amber-500/10 text-amber-200 font-bold">
                L = {estimate.longestChainLength}
              </span>
              {estimate.simultaneousStepsCount > 0 && (
                <span className="px-2.5 py-1 rounded-xl border border-white/15 bg-black/40 text-white/80">
                  {estimate.simultaneousStepsCount} simultânea(s)
                </span>
              )}
            </div>
          </div>

          <SpellStepEditor
            steps={draft.spell.steps}
            isRitual
            accent="amber"
            onChange={(steps) =>
              updateDraft((p) => ({ ...p, spell: { ...p.spell, steps } }))
            }
          />

          {/* Ajuste justificado de P, M e Tempo + Unidade */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-1">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Ajuste de Operações (Mestre)
              </label>
              <input
                type="number"
                value={draft.stepsAdjustment}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    stepsAdjustment: Math.trunc(Number(e.target.value) || 0),
                  }))
                }
                className={`${fieldClass} font-mono tabular-nums`}
              />
            </div>
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Justificativa do ajuste de P
              </label>
              <input
                type="text"
                placeholder="Obrigatória para aplicar ajuste em P"
                value={draft.stepsAdjustmentReason}
                onChange={(e) =>
                  updateDraft((p) => ({ ...p, stepsAdjustmentReason: e.target.value }))
                }
                className={fieldClass}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-amber-300 font-semibold">
                Ajuste DIF do Mestre (M)
              </label>
              <input
                type="number"
                value={draft.difficultyAdjustment}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    difficultyAdjustment: Math.trunc(Number(e.target.value) || 0),
                  }))
                }
                className={`${fieldClass} font-mono tabular-nums`}
              />
            </div>
          </div>

          {estimate.stepsAdjustmentNeedsReason && (
            <p className="text-[11px] text-amber-300 flex items-center gap-1.5">
              <AlertTriangle size={13} />
              <span>Informe uma justificativa para aplicar o ajuste manual no número de operações.</span>
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-cyan-300 font-semibold">
                Executores disponíveis (paralelismo)
              </label>
              <input
                type="number"
                min={1}
                value={draft.availableExecutors ?? 1}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    availableExecutors: Math.max(1, Math.trunc(Number(e.target.value) || 1)),
                  }))
                }
                className={`${fieldClass} font-mono tabular-nums`}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Unidade de tempo (Mestre)
              </label>
              <select
                aria-label="Unidade de tempo"
                value={draft.timeUnit}
                onChange={(e) =>
                  updateDraft((p) => ({ ...p, timeUnit: e.target.value as RitualTimeUnit }))
                }
                className={fieldClass}
              >
                {TIME_UNITS.map((u) => (
                  <option key={u.value} value={u.value}>{u.label}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Redução por paralelismo / nota do Mestre
              </label>
              <input
                type="text"
                placeholder="Ex: 3 portas em paralelo com 3 executores reduzem L"
                value={draft.parallelismNote}
                onChange={(e) =>
                  updateDraft((p) => ({ ...p, parallelismNote: e.target.value }))
                }
                className={fieldClass}
              />
            </div>
          </div>

          {/* Quadro V5 do Ritual */}
          {estimate.incomplete ? (
            <div className="rounded-xl border border-amber-400/35 bg-amber-950/20 px-3 py-2 text-xs text-amber-200">
              Adicione ao menos 1 operação mágica para calcular DIF, Tempo e Atma sugeridos.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-black/45 border border-white/10 rounded-xl p-3 font-mono tabular-nums">
              <div>
                <span className="text-[10px] text-white/45 block uppercase">DIF Sugerida</span>
                <strong className="text-base text-amber-200">{estimate.suggestedDifficulty}</strong>
                <span className="text-[10px] text-white/50 block">
                  3 + {estimate.validatedStepsCount} + {estimate.missingFoundationsPenalty} (faltas){' '}
                  {estimate.difficultyAdjustment >= 0 ? '+' : ''}
                  {estimate.difficultyAdjustment}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-white/45 block uppercase">Tempo Sugerido</span>
                <strong className="text-base text-cyan-200">
                  {estimate.suggestedTime} {draft.timeUnit}
                </strong>
                <span className="text-[10px] text-white/50 block">
                  3 + 2 × {estimate.longestChainLength} (cadeia L)
                </span>
              </div>
              <div>
                <span className="text-[10px] text-white/45 block uppercase">Atma Base (&quot;em teste&quot;)</span>
                <strong className="text-base text-fuchsia-200">
                  {estimate.suggestedMana} + componentes
                </strong>
                <span className="text-[10px] text-white/50 block">
                  ⌈{estimate.validatedStepsCount}/{testConfig.ritualCostDivisor}⌉ (sem taxa de perícia auxiliar)
                </span>
              </div>
            </div>
          )}

          {/* O que falta preparar */}
          <div className="rounded-xl border border-white/12 bg-black/40 p-3 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-200 flex items-center gap-1.5">
                <ClipboardCheck size={14} />
                O que falta preparar ({missingChecklist.length})
              </span>
              {missingChecklist.length === 0 && (
                <span className="text-[11px] text-emerald-300 font-semibold">
                  Tudo pronto para condução!
                </span>
              )}
            </div>
            {missingChecklist.length > 0 && (
              <ul className="list-disc list-inside text-xs text-amber-100/85 flex flex-col gap-0.5">
                {missingChecklist.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Seção 3: Condutor, Participantes & Tabela 29/10/2026 */}
        <section id="ritual-participants" className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-[11px] uppercase tracking-wider font-bold text-cyan-300 flex items-center gap-1.5">
                <Users size={14} />
                <span>3. Condutor & Preparações Auxiliares (Tabela 29/10/2026)</span>
              </h4>
              <p className="text-[11px] text-white/55">
                Apenas sucessos líquidos positivos somam: 1–3 (×0,5) · 4–5 (×1) · 6 (×2) · 7 (×4). Falhas são registradas separadamente.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                updateDraft((prev) => ({
                  ...prev,
                  participants: [...prev.participants, createRitualParticipant()],
                }))
              }
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-cyan-100 font-bold flex items-center gap-1 cursor-pointer"
            >
              <Plus size={13} />
              <span>Adicionar Participante</span>
            </button>
          </div>

          {/* Barra de capacidade de preparo ("em teste") */}
          <div
            className={`rounded-xl border px-3 py-2 text-[11px] flex flex-wrap items-center justify-between gap-2 ${
              prepCapacity.exceedsCapacity || prepCapacity.duplicateProblems.length > 0
                ? 'border-amber-400/45 bg-amber-950/20 text-amber-100'
                : 'border-white/10 bg-black/40 text-white/75'
            }`}
          >
            <span>
              <strong>Capacidade de preparos (&quot;em teste&quot;):</strong>{' '}
              {prepCapacity.distinctProblemsCount} /{' '}
              {prepCapacity.maxCapacity === null
                ? 'Ilimitado'
                : `${prepCapacity.maxCapacity} (Condução ${prepCapacity.conductionSkillLevel} + Fluxo ${prepCapacity.fluxoValue})`}
            </span>
            {prepCapacity.duplicateProblems.length > 0 && (
              <span className="text-amber-300 font-mono">
                Mesmo problema repetido: {prepCapacity.duplicateProblems.join(', ')}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-3">
            {draft.participants.map((p, idx) => (
              <div
                key={p.id}
                className={`rounded-xl border p-3 flex flex-col gap-2.5 ${
                  p.isConductor
                    ? 'border-amber-400/45 bg-amber-950/15'
                    : 'border-white/10 bg-black/40'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSetConductor(p.id)}
                      className={`px-2 py-1 rounded-lg border text-[10px] font-bold uppercase flex items-center gap-1 cursor-pointer ${
                        p.isConductor
                          ? 'border-amber-400/60 bg-amber-500/25 text-amber-200'
                          : 'border-white/15 bg-white/5 text-white/60 hover:text-white'
                      }`}
                    >
                      <Crown size={11} />
                      <span>{p.isConductor ? 'Condutor' : `Participante #${idx + 1}`}</span>
                    </button>
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-black/50 border border-white/10 text-cyan-200 tabular-nums">
                      Mult: ×{p.multiplier} · Bônus: +{p.bonusProduced}
                    </span>
                    {p.failed && (
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-rose-500/15 border border-rose-400/35 text-rose-200">
                        Falha registrada ({p.netSuccesses})
                      </span>
                    )}
                    {p.netSuccessesSource !== 'pending' && !p.failed && (
                      <span className="text-[10px] font-mono text-emerald-300">
                        [{p.netSuccessesSource === 'roller' ? 'Rolado' : 'Mestre'}]
                      </span>
                    )}
                  </div>

                  {draft.participants.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((prev) => {
                          const remaining = prev.participants.filter((x) => x.id !== p.id);
                          if (!remaining.some((x) => x.isConductor) && remaining[0]) {
                            remaining[0] = { ...remaining[0], isConductor: true, role: 'Condutor' };
                          }
                          return { ...prev, participants: remaining };
                        })
                      }
                      className="px-2 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-[10px] cursor-pointer"
                    >
                      Remover
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-white/45 uppercase">Nome</label>
                    <input
                      type="text"
                      placeholder="Nome"
                      value={p.characterName}
                      onChange={(e) => updateParticipant(p.id, { characterName: e.target.value })}
                      className={fieldClass}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-white/45 uppercase">Função no Ritual</label>
                    <input
                      type="text"
                      placeholder="Condutor / Canalizador / Âncora"
                      value={p.role}
                      onChange={(e) => updateParticipant(p.id, { role: e.target.value })}
                      className={fieldClass}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-white/45 uppercase">Problema resolvido</label>
                    <input
                      type="text"
                      placeholder="Ex: geometria dos batentes"
                      value={p.problemSolved || ''}
                      onChange={(e) => updateParticipant(p.id, { problemSolved: e.target.value })}
                      className={fieldClass}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-white/45 uppercase">Atributo & Valor</label>
                    <div className="flex gap-1">
                      <select
                        value={p.attributeKey}
                        onChange={(e) => updateParticipant(p.id, { attributeKey: e.target.value })}
                        className={fieldClass}
                      >
                        {SPELL_ATTRIBUTE_OPTIONS.map((a) => (
                          <option key={a.key} value={a.key}>{a.label}</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={0}
                        max={15}
                        value={p.attributeValue}
                        onChange={(e) =>
                          updateParticipant(p.id, {
                            attributeValue: Math.max(0, Math.trunc(Number(e.target.value) || 0)),
                          })
                        }
                        className="w-14 bg-black/55 border border-white/15 rounded-xl px-2 py-2 font-mono text-xs text-center text-white"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-white/45 uppercase">Perícia & Nível (1–7)</label>
                    <div className="flex gap-1">
                      <select
                        value={p.skillKey}
                        onChange={(e) => {
                          const found = skillCatalog.find((s) => s.key === e.target.value);
                          updateParticipant(p.id, {
                            skillKey: e.target.value,
                            skillLabel: found?.label || e.target.value,
                          });
                        }}
                        className={fieldClass}
                      >
                        {skillCatalog.map((s) => (
                          <option key={s.key} value={s.key}>{s.label}</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={0}
                        max={7}
                        aria-label="Nível da perícia do participante"
                        value={p.skillLevel}
                        onChange={(e) =>
                          updateParticipant(p.id, {
                            skillLevel: Math.max(0, Math.min(7, Math.trunc(Number(e.target.value) || 0))),
                          })
                        }
                        className="w-14 bg-black/55 border border-white/15 rounded-xl px-2 py-2 font-mono text-xs text-center text-cyan-200 font-bold"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-end">
                  <NullableNumberInput
                    label="Dificuldade (Dif)"
                    value={p.difficulty}
                    onChange={(v) => updateParticipant(p.id, { difficulty: v })}
                  />
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase tracking-wider text-white/55 font-semibold">
                      Mod / Condição
                    </label>
                    <div className="flex gap-1">
                      <input
                        type="number"
                        value={p.circumstantialModifier}
                        onChange={(e) =>
                          updateParticipant(p.id, {
                            circumstantialModifier: Math.trunc(Number(e.target.value) || 0),
                          })
                        }
                        className="w-14 bg-black/55 border border-white/15 rounded-xl px-2 py-2 font-mono text-xs text-center text-white"
                      />
                      <select
                        value={p.rollCondition}
                        onChange={(e) =>
                          updateParticipant(p.id, {
                            rollCondition: e.target.value as ModifierCondition,
                          })
                        }
                        className={fieldClass}
                      >
                        <option value="normal">Normal</option>
                        <option value="vantagem">Vantagem</option>
                        <option value="desvantagem">Desvantagem</option>
                      </select>
                    </div>
                  </div>

                  <NullableNumberInput
                    label="Sucessos Líquidos (GM)"
                    value={p.netSuccesses}
                    allowNegative
                    onChange={(v) =>
                      updateDraft((prev) => ({
                        ...prev,
                        participants: prev.participants.map((x) =>
                          x.id === p.id ? applyManualParticipantSuccesses(x, v) : x,
                        ),
                      }))
                    }
                  />

                  <button
                    type="button"
                    onClick={() => handleRollParticipant(p.id)}
                    className="min-h-[38px] px-2.5 py-2 rounded-xl border border-amber-400/50 bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Dices size={12} />
                    <span>{p.netSuccessesSource === 'pending' ? 'Rolar Preparo' : 'Rolar Novamente'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Bônus Bruto Acumulado Integral V5 vs Bônus Efetivamente Autorizado */}
          <div className="rounded-xl border border-amber-400/35 bg-black/45 p-3.5 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-4">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-white/50 block">
                    Total Bruto Acumulado (fração preservada)
                  </span>
                  <strong className="text-lg font-mono tabular-nums text-amber-300">
                    +{summary.grossPrepBonus}
                  </strong>
                  {summary.failedPreparationsCount > 0 && (
                    <span className="ml-2 text-[11px] font-mono text-rose-300">
                      · {summary.failedPreparationsCount} falha(s) separada(s)
                    </span>
                  )}
                </div>

                <div className="border-l border-white/10 pl-4">
                  <span className="text-[10px] uppercase tracking-wider text-cyan-300/80 block">
                    Bônus Integral V5 na Condução (entra 1× sem ÷2 nem teto +3)
                  </span>
                  <div className="flex items-center gap-2">
                    <strong className="text-base font-mono tabular-nums text-cyan-200">
                      +{summary.suggestedInterfaceBonus}
                    </strong>
                    {summary.grossPrepBonus > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((prev) => ({
                            ...prev,
                            gmAppliedBonus: {
                              ...prev.gmAppliedBonus,
                              amountApplied: summary.grossPrepBonus,
                            },
                          }))
                        }
                        className="px-2 py-0.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-100 text-[10px] font-bold cursor-pointer"
                      >
                        Aplicar +{summary.grossPrepBonus}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <span className="text-[10px] font-mono text-white/55">
                Entra 1× no atributo (nunca subtrai da DIF)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <NullableNumberInput
                label="Bônus Efetivamente Autorizado (Mestre)"
                value={draft.gmAppliedBonus.amountApplied}
                allowNegative
                allowDecimal
                placeholder="Pendente"
                onChange={(v) =>
                  updateDraft((prev) => ({
                    ...prev,
                    gmAppliedBonus: { ...prev.gmAppliedBonus, amountApplied: v },
                  }))
                }
              />
              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-wider text-white/55 font-semibold">
                  Alvo / Aplicação do Bônus
                </label>
                <input
                  type="text"
                  placeholder="Ex: Modificador único na condução final"
                  value={draft.gmAppliedBonus.targetDescription}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      gmAppliedBonus: { ...prev.gmAppliedBonus, targetDescription: e.target.value },
                    }))
                  }
                  className={fieldClass}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-wider text-white/55 font-semibold">
                  Nota de fração / limite (Mestre)
                </label>
                <input
                  type="text"
                  placeholder="Ex: Bruto 5,5 → Mestre autorizou +2"
                  value={draft.gmAppliedBonus.roundingAndLimitNote}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      gmAppliedBonus: {
                        ...prev.gmAppliedBonus,
                        roundingAndLimitNote: e.target.value,
                      },
                    }))
                  }
                  className={fieldClass}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Seção 4: Ingredientes Consumíveis e Reutilizáveis & QG */}
        <section id="ritual-components" className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-[11px] uppercase tracking-wider font-bold text-emerald-300 flex items-center gap-1.5">
              <Package size={14} />
              <span>4. Ingredientes (Consumíveis / Reutilizáveis) & Instalação do QG</span>
            </h4>
            <button
              type="button"
              onClick={() =>
                updateDraft((prev) => ({
                  ...prev,
                  components: [
                    ...prev.components,
                    {
                      id: `comp-${crypto.randomUUID()}`,
                      name: 'Novo Ingrediente',
                      quantity: 1,
                      quality: 'Padrão',
                      rarity: 'Comum',
                      value: '',
                      origin: 'Manual',
                      mechanicalEffect: '',
                      modifier: '',
                      availability: 'Disponível',
                      consumable: true,
                      state: 'available',
                      sourceType: 'manual',
                    },
                  ],
                }))
              }
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-100 font-bold flex items-center gap-1 cursor-pointer"
            >
              <Plus size={13} />
              <span>Adicionar Ingrediente</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Vincular do Inventário da Ficha ({characterData?.inventory?.generalItems?.length || 0})
              </label>
              <select
                aria-label="Vincular item da ficha como componente"
                value=""
                onChange={(e) => {
                  if (e.target.value) handleAddComponentFromCharacter(e.target.value);
                }}
                className={fieldClass}
              >
                <option value="">Selecionar item pessoal...</option>
                {(characterData?.inventory?.generalItems || []).map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} (Qtd: {item.quantity})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Vincular do Depósito do QG ({hqState.headquarters?.inventory?.length || 0})
              </label>
              <select
                aria-label="Vincular item do QG como componente"
                value=""
                disabled={!hqState.headquarters}
                onChange={(e) => {
                  if (e.target.value) handleAddComponentFromHq(e.target.value);
                }}
                className={fieldClass}
              >
                <option value="">
                  {hqState.loading
                    ? 'Carregando estoque do QG...'
                    : hqState.headquarters
                    ? `Selecionar item de ${hqState.headquarters.name}...`
                    : 'QG indisponível'}
                </option>
                {(hqState.headquarters?.inventory || []).map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.quantity} {item.unit || 'un.'})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {draft.components.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 p-4 text-center text-white/45">
              Nenhum ingrediente ou catalisador adicionado ainda.
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {draft.components.map((comp) => (
                <div
                  key={comp.id}
                  className={`rounded-xl border p-3 flex flex-col gap-2 ${
                    comp.state === 'consumed'
                      ? 'border-rose-400/35 bg-rose-950/15'
                      : comp.state === 'reserved'
                      ? 'border-amber-400/40 bg-amber-950/15'
                      : 'border-white/10 bg-black/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] uppercase text-white/60">
                        {comp.sourceType === 'character'
                          ? 'Inventário Pessoal'
                          : comp.sourceType === 'hq'
                          ? 'Estoque QG'
                          : 'Manual'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          comp.state === 'consumed'
                            ? 'bg-rose-500/20 text-rose-200 border border-rose-400/40'
                            : comp.state === 'reserved'
                            ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                            : 'bg-emerald-500/15 text-emerald-200 border border-emerald-400/35'
                        }`}
                      >
                        {comp.state === 'consumed'
                          ? 'Consumido'
                          : comp.state === 'reserved'
                          ? 'Reservado'
                          : 'Disponível'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {comp.state !== 'reserved' && comp.state !== 'consumed' && (
                        <button
                          type="button"
                          onClick={() => handleUpdateComponent(comp.id, { state: 'reserved' })}
                          className="px-2 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-[10px] font-semibold cursor-pointer"
                        >
                          Reservar
                        </button>
                      )}
                      {comp.state !== 'consumed' && comp.consumable && (
                        <button
                          type="button"
                          onClick={() => void handleConsumeComponent(comp)}
                          className="px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-200 text-[10px] font-semibold cursor-pointer"
                        >
                          Consumir
                        </button>
                      )}
                      {comp.state === 'reserved' && (
                        <button
                          type="button"
                          onClick={() => handleUpdateComponent(comp.id, { state: 'available' })}
                          className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/75 text-[10px] cursor-pointer"
                        >
                          Liberar
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((p) => ({
                            ...p,
                            components: p.components.filter((x) => x.id !== comp.id),
                          }))
                        }
                        className="px-2 py-1 rounded-lg bg-white/5 hover:bg-rose-500/20 text-white/50 hover:text-rose-200 text-[10px] cursor-pointer"
                      >
                        Remover
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    <input
                      type="text"
                      placeholder="Nome"
                      value={comp.name}
                      onChange={(e) => handleUpdateComponent(comp.id, { name: e.target.value })}
                      className={`${fieldClass} sm:col-span-2`}
                    />
                    <input
                      type="number"
                      min={1}
                      placeholder="Qtd"
                      value={comp.quantity}
                      onChange={(e) =>
                        handleUpdateComponent(comp.id, {
                          quantity: Math.max(1, Math.trunc(Number(e.target.value) || 1)),
                        })
                      }
                      className={`${fieldClass} font-mono`}
                    />
                    <input
                      type="text"
                      placeholder="Qualidade"
                      value={comp.quality}
                      onChange={(e) => handleUpdateComponent(comp.id, { quality: e.target.value })}
                      className={fieldClass}
                    />
                    <input
                      type="text"
                      placeholder="Origem / Raridade"
                      value={comp.rarity}
                      onChange={(e) => handleUpdateComponent(comp.id, { rarity: e.target.value })}
                      className={fieldClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Valor"
                      value={comp.value}
                      onChange={(e) => handleUpdateComponent(comp.id, { value: e.target.value })}
                      className={fieldClass}
                    />
                    <input
                      type="text"
                      placeholder="Modificador"
                      value={comp.modifier}
                      onChange={(e) => handleUpdateComponent(comp.id, { modifier: e.target.value })}
                      className={fieldClass}
                    />
                    <input
                      type="text"
                      placeholder="Efeito"
                      value={comp.mechanicalEffect}
                      onChange={(e) =>
                        handleUpdateComponent(comp.id, { mechanicalEffect: e.target.value })
                      }
                      className={fieldClass}
                    />
                    <label className="inline-flex items-center gap-2 text-[11px] text-white/75 cursor-pointer px-1">
                      <input
                        type="checkbox"
                        checked={comp.consumable}
                        onChange={(e) =>
                          handleUpdateComponent(comp.id, { consumable: e.target.checked })
                        }
                        className="size-4 accent-amber-400"
                      />
                      <span>{comp.consumable ? 'Consumível' : 'Reutilizável'}</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Assistência Institucional do QG (isolada da tabela 29/10/2026) */}
          <div className="rounded-xl border border-amber-400/25 bg-black/45 p-3.5 flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-amber-200 font-bold text-xs">
                <Building2 size={14} />
                <span>Assistência Institucional do QG (separada da Tabela 29/10/2026)</span>
              </div>
              {campaigns.length > 0 && (
                <select
                  aria-label="Campanha do QG"
                  value={selectedCampaignId}
                  onChange={(e) => setSelectedCampaignId(e.target.value)}
                  className="bg-black/60 border border-white/15 rounded-lg px-2 py-1 text-[11px] text-white"
                >
                  {campaigns.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              )}
            </div>

            {hqState.error && (
              <p className="text-[11px] text-amber-300/80 flex items-center gap-1.5">
                <AlertTriangle size={13} />
                <span>{hqState.error}</span>
              </p>
            )}

            {hqState.headquarters && (
              <div className="flex flex-col gap-2">
                <select
                  aria-label="Instalação do QG"
                  value={draft.hqInfrastructure?.facilityId || ''}
                  onChange={(e) => {
                    const facId = e.target.value;
                    if (!facId) {
                      updateDraft((p) => ({ ...p, hqInfrastructure: null }));
                      return;
                    }
                    const sel = buildHqInfrastructureSelection(hqState.headquarters!, facId);
                    updateDraft((p) => ({ ...p, hqInfrastructure: sel }));
                  }}
                  className={fieldClass}
                >
                  <option value="">Sem assistência de instalação do QG...</option>
                  {hqState.headquarters.facilities.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} · Qualidade {f.quality} ({f.status})
                    </option>
                  ))}
                </select>

                {draft.hqInfrastructure && (
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-[11px] flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-amber-200">
                      <span>
                        {draft.hqInfrastructure.headquartersName} — {draft.hqInfrastructure.facilityName}
                      </span>
                      <span className="font-mono">
                        Qualidade {draft.hqInfrastructure.quality} · Status {draft.hqInfrastructure.status} · Perícia QG +{draft.hqInfrastructure.selectedSkillBonus}
                      </span>
                    </div>
                    <div className="text-white/65">
                      Condição: {draft.hqInfrastructure.condition}
                      {draft.hqInfrastructure.specializations.length > 0 &&
                        ` · Especializações: ${draft.hqInfrastructure.specializations.join(', ')}`}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Seção 5: Condução Final & Resumo Consolidado */}
        <section id="ritual-execution" className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-[11px] uppercase tracking-wider font-bold text-fuchsia-300">
              5. Condução Final (Rituais / Ocultismo / Domínio + Fluxo + Bônus Autorizado)
            </h4>
            <ExtraManaLookupButton defaultUseFilter="Ritual" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {APPROACH_OPTIONS.map((opt) => {
              const active = draft.finalApproach === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => updateDraft((p) => ({ ...p, finalApproach: opt.value }))}
                  aria-pressed={active}
                  className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-amber-400/60 bg-amber-500/20 text-amber-100'
                      : 'border-white/10 bg-white/[0.03] text-white/70 hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="font-bold text-xs">{opt.label}</div>
                  <div className="text-[10px] opacity-75">{opt.hint}</div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
            <NullableNumberInput
              label="Dif Original"
              value={draft.originalDifficulty}
              placeholder={
                estimate.suggestedDifficulty !== null ? `Sug. ${estimate.suggestedDifficulty}` : 'Pendente'
              }
              onChange={(v) => updateDraft((p) => ({ ...p, originalDifficulty: v }))}
            />
            <NullableNumberInput
              label="Dif Final"
              value={draft.finalDifficulty}
              placeholder={
                estimate.suggestedDifficulty !== null ? `Sug. ${estimate.suggestedDifficulty}` : 'Pendente'
              }
              onChange={(v) => updateDraft((p) => ({ ...p, finalDifficulty: v }))}
            />
            <NullableNumberInput
              label="Sucessos Nec."
              value={draft.requiredSuccesses}
              onChange={(v) => updateDraft((p) => ({ ...p, requiredSuccesses: v }))}
            />
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/55 font-semibold">
                Dados ({conductionParams.approachLabel})
              </label>
              <input
                type="number"
                min={0}
                placeholder={`Auto (${conductionParams.baseDice})`}
                value={draft.conductionDiceOverride ?? ''}
                onChange={(e) => {
                  const raw = e.target.value.trim();
                  updateDraft((p) => ({
                    ...p,
                    conductionDiceOverride:
                      raw === '' ? null : Math.max(0, Math.trunc(Number(e.target.value) || 0)),
                  }));
                }}
                className={`${fieldClass} font-mono tabular-nums`}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/55 font-semibold">
                Fluxo aplicado
              </label>
              <input
                type="number"
                placeholder={`Auto (${conductionParams.fluxoUsed})`}
                value={draft.conductionFluxoOverride ?? ''}
                onChange={(e) => {
                  const raw = e.target.value.trim();
                  updateDraft((p) => ({
                    ...p,
                    conductionFluxoOverride:
                      raw === '' ? null : Math.trunc(Number(e.target.value) || 0),
                  }));
                }}
                className={`${fieldClass} font-mono tabular-nums`}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/55 font-semibold">
                Condição
              </label>
              <select
                value={draft.conductionCondition}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    conductionCondition: e.target.value as ModifierCondition,
                  }))
                }
                className={fieldClass}
              >
                <option value="normal">Normal</option>
                <option value="vantagem">Vantagem</option>
                <option value="desvantagem">Desvantagem</option>
              </select>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 font-mono text-[11px] text-white/80 flex flex-wrap items-center justify-between gap-2">
            <span>
              Fórmula de condução: <strong>{conductionParams.baseDice}d10</strong> ({conductionParams.approachLabel}) +{' '}
              <strong>Fluxo {conductionParams.fluxoUsed}</strong> +{' '}
              <strong>Bônus aprovado {conductionParams.approvedBonusUsed}</strong>
              {conductionParams.circumstantial !== 0
                ? ` ${conductionParams.circumstantial >= 0 ? '+' : ''}${conductionParams.circumstantial}`
                : ''}{' '}
              = Modificador <strong>{conductionParams.totalModifier >= 0 ? '+' : ''}{conductionParams.totalModifier}</strong> vs DIF{' '}
              <strong>{conductionParams.difficulty}</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleConductRitual}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-amber-400/60 bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
            >
              <Dices size={14} />
              <span>Rolar Condução Final</span>
            </button>

            <div className="flex items-center gap-2">
              <label className="text-[10px] uppercase text-white/55 font-semibold">
                Override Condução (Mestre):
              </label>
              <input
                type="number"
                placeholder="Pendente"
                value={draft.conduction.netSuccesses === null ? '' : draft.conduction.netSuccesses}
                onChange={(e) => {
                  const raw = e.target.value.trim();
                  const val = raw === '' ? null : Math.trunc(Number(raw) || 0);
                  updateDraft((prev) => ({
                    ...prev,
                    conduction: {
                      ...prev.conduction,
                      executed: val !== null,
                      source: 'gm_manual',
                      netSuccesses: val,
                      outcomeLabel:
                        val === null ? 'Aguardando condução' : `${val} Sucesso(s) (Mestre)`,
                    },
                  }));
                }}
                className="w-24 bg-black/55 border border-white/15 rounded-xl px-2 py-2 font-mono text-xs text-center text-white"
              />
            </div>

            <button
              type="button"
              onClick={() => handleSaveRitual(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-emerald-400/50 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-100 font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ml-auto"
            >
              <CheckCircle2 size={14} />
              <span>Concluir & Salvar</span>
            </button>
          </div>

          {/* Resumo Consolidado Final */}
          <div className="rounded-xl border border-white/15 bg-black/55 p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono tabular-nums text-[11px]">
            <div>
              <span className="text-[10px] text-white/45 block uppercase">Ritual & Operações</span>
              <strong className="text-white">
                {draft.title || 'Sem nome'} · P={summary.validatedStepsCount}
              </strong>
            </div>
            <div>
              <span className="text-[10px] text-white/45 block uppercase">Bônus Bruto / Autorizado</span>
              <strong className="text-amber-300">
                +{summary.grossPrepBonus} /{' '}
                {summary.appliedBonus !== null ? `+${summary.appliedBonus}` : 'Pendente'}
              </strong>
            </div>
            <div>
              <span className="text-[10px] text-white/45 block uppercase">Componentes (Res. / Cons.)</span>
              <strong className="text-emerald-200">
                {summary.reservedComponentsCount} res. / {summary.consumedComponentsCount} cons.
              </strong>
            </div>
            <div>
              <span className="text-[10px] text-white/45 block uppercase">Dif Orig. / Final / Meta</span>
              <strong className="text-white">
                {formatPendingNumber(draft.originalDifficulty ?? estimate.suggestedDifficulty)} /{' '}
                {formatPendingNumber(draft.finalDifficulty ?? estimate.suggestedDifficulty)} /{' '}
                {formatPendingNumber(draft.requiredSuccesses)}
              </strong>
            </div>
            <div>
              <span className="text-[10px] text-white/45 block uppercase">Infraestrutura do QG</span>
              <strong className="text-cyan-200">
                {draft.hqInfrastructure
                  ? `${draft.hqInfrastructure.facilityName} (Q${draft.hqInfrastructure.quality})`
                  : 'Nenhuma'}
              </strong>
            </div>
            <div>
              <span className="text-[10px] text-white/45 block uppercase">Tempo Sugerido</span>
              <strong className="text-white">
                {estimate.suggestedTime !== null
                  ? `${estimate.suggestedTime} ${draft.timeUnit}`
                  : 'Pendente'}
              </strong>
            </div>
            <div className="sm:col-span-2">
              <span className="text-[10px] text-white/45 block uppercase">Resultado da Condução</span>
              <strong className="text-amber-200">{draft.conduction.outcomeLabel}</strong>
            </div>
          </div>

          {/* Armazenamento, Saldo Pago, Sabotagem & Ativação */}
          <div className="rounded-xl border border-amber-400/25 bg-black/40">
            <button
              type="button"
              onClick={() => setShowStoragePanel((v) => !v)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between text-[11px] font-bold text-amber-200 hover:text-white cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Lock size={13} />
                <span>
                  Armazenamento, Saldo Pago ({draft.storageState?.paidAtmaBalance || 0}/
                  {draft.storageState?.requiredAtmaTotal || draft.manaRealCost || estimate.suggestedMana || 0} Atma), Sabotagem & Ativação
                </span>
              </span>
              {showStoragePanel ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            {showStoragePanel && (
              <div className="px-3.5 pb-3.5 pt-2 border-t border-white/10 flex flex-col gap-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Recipiente / Inscrição"
                    value={draft.storageState?.containerOrInscription || ''}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        storageState: {
                          ...(p.storageState || {
                            storedPointLabel: '',
                            containerOrInscription: '',
                            containerOwner: '',
                            thirdPartyAuthorized: [],
                            triggerCondition: '',
                            validUntil: '',
                            maintenanceRule: '',
                            paidAtmaBalance: 0,
                            requiredAtmaTotal: p.manaRealCost ?? estimate.suggestedMana ?? 0,
                            paidEventIds: [],
                            sabotagedStepIds: [],
                          }),
                          containerOrInscription: e.target.value,
                        },
                      }))
                    }
                    className={fieldClass}
                  />
                  <input
                    type="text"
                    placeholder="Titular do recipiente"
                    value={draft.storageState?.containerOwner || ''}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        storageState: {
                          ...(p.storageState || {
                            storedPointLabel: '',
                            containerOrInscription: '',
                            containerOwner: '',
                            thirdPartyAuthorized: [],
                            triggerCondition: '',
                            validUntil: '',
                            maintenanceRule: '',
                            paidAtmaBalance: 0,
                            requiredAtmaTotal: p.manaRealCost ?? estimate.suggestedMana ?? 0,
                            paidEventIds: [],
                            sabotagedStepIds: [],
                          }),
                          containerOwner: e.target.value,
                        },
                      }))
                    }
                    className={fieldClass}
                  />
                  <input
                    type="text"
                    placeholder="Terceiros autorizados (vírgula)"
                    value={(draft.storageState?.thirdPartyAuthorized || []).join(', ')}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        storageState: {
                          ...(p.storageState || {
                            storedPointLabel: '',
                            containerOrInscription: '',
                            containerOwner: '',
                            thirdPartyAuthorized: [],
                            triggerCondition: '',
                            validUntil: '',
                            maintenanceRule: '',
                            paidAtmaBalance: 0,
                            requiredAtmaTotal: p.manaRealCost ?? estimate.suggestedMana ?? 0,
                            paidEventIds: [],
                            sabotagedStepIds: [],
                          }),
                          thirdPartyAuthorized: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      }))
                    }
                    className={fieldClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Gatilho de ativação"
                    value={draft.storageState?.triggerCondition || ''}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        storageState: {
                          ...(p.storageState || {
                            storedPointLabel: '',
                            containerOrInscription: '',
                            containerOwner: '',
                            thirdPartyAuthorized: [],
                            triggerCondition: '',
                            validUntil: '',
                            maintenanceRule: '',
                            paidAtmaBalance: 0,
                            requiredAtmaTotal: p.manaRealCost ?? estimate.suggestedMana ?? 0,
                            paidEventIds: [],
                            sabotagedStepIds: [],
                          }),
                          triggerCondition: e.target.value,
                        },
                      }))
                    }
                    className={fieldClass}
                  />
                  <input
                    type="date"
                    aria-label="Validade do rito armazenado"
                    value={draft.storageState?.validUntil || ''}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        storageState: {
                          ...(p.storageState || {
                            storedPointLabel: '',
                            containerOrInscription: '',
                            containerOwner: '',
                            thirdPartyAuthorized: [],
                            triggerCondition: '',
                            validUntil: '',
                            maintenanceRule: '',
                            paidAtmaBalance: 0,
                            requiredAtmaTotal: p.manaRealCost ?? estimate.suggestedMana ?? 0,
                            paidEventIds: [],
                            sabotagedStepIds: [],
                          }),
                          validUntil: e.target.value,
                        },
                      }))
                    }
                    className={fieldClass}
                  />
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={1}
                      value={paymentAmount}
                      onChange={(e) =>
                        setPaymentAmount(Math.max(1, Math.trunc(Number(e.target.value) || 1)))
                      }
                      className={`${fieldClass} font-mono w-20`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const res = recordRitualAtmaPayment(
                          draft,
                          paymentAmount,
                          `pay-${crypto.randomUUID()}`,
                        );
                        setDraft(res.draft);
                        setStatusNotice(
                          `Pagamento de +${res.chargedAmount} Atma registrado no saldo do rito.`,
                        );
                      }}
                      className="min-h-[36px] flex-1 px-2.5 py-1 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-500/30 border border-fuchsia-400/40 text-fuchsia-100 font-bold text-[11px] cursor-pointer"
                    >
                      Registrar +Atma
                    </button>
                  </div>
                </div>

                {/* Marcação de sabotagem por etapa */}
                {draft.spell.steps.length > 0 && (
                  <div className="rounded-xl border border-rose-400/25 bg-black/45 p-2.5 flex flex-col gap-1.5">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-rose-200 flex items-center gap-1">
                      <ShieldAlert size={12} />
                      Sabotagem por Etapa (invalida dependentes e preserva ramos independentes)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {draft.spell.steps.map((s, idx) => {
                        const sabotaged = (draft.storageState?.sabotagedStepIds || []).includes(s.id);
                        const invalidated = sabotageImpact.invalidatedStepIds.includes(s.id);
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() =>
                              updateDraft((p) => {
                                const current = p.storageState?.sabotagedStepIds || [];
                                const nextSab = current.includes(s.id)
                                  ? current.filter((x) => x !== s.id)
                                  : [...current, s.id];
                                return {
                                  ...p,
                                  storageState: {
                                    ...(p.storageState || {
                                      storedPointLabel: '',
                                      containerOrInscription: '',
                                      containerOwner: '',
                                      thirdPartyAuthorized: [],
                                      triggerCondition: '',
                                      validUntil: '',
                                      maintenanceRule: '',
                                      paidAtmaBalance: 0,
                                      requiredAtmaTotal:
                                        p.manaRealCost ?? estimate.suggestedMana ?? 0,
                                      paidEventIds: [],
                                      sabotagedStepIds: [],
                                    }),
                                    sabotagedStepIds: nextSab,
                                  },
                                };
                              })
                            }
                            className={`px-2 py-1 rounded-lg border text-[11px] cursor-pointer ${
                              sabotaged
                                ? 'border-rose-400 bg-rose-500/30 text-rose-100 font-bold'
                                : invalidated
                                ? 'border-amber-400/60 bg-amber-500/20 text-amber-100'
                                : 'border-white/15 bg-white/5 text-white/75'
                            }`}
                          >
                            #{idx + 1} {s.verb || 'Etapa'}{' '}
                            {sabotaged ? '(Sabotada)' : invalidated ? '(Invalidada)' : ''}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                  <input
                    type="text"
                    placeholder="Executor da ativação"
                    value={activationActor}
                    onChange={(e) => setActivationActor(e.target.value)}
                    className={fieldClass}
                  />
                  <input
                    type="date"
                    value={activationDateIso}
                    onChange={(e) => setActivationDateIso(e.target.value)}
                    className={fieldClass}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const check = activateStoredRitual({
                        draft,
                        actorName: activationActor,
                        currentIsoDate: activationDateIso,
                        activationEventId: `act-${draft.id}-${activationDateIso}`,
                      });
                      if (!check.allowed || !check.activatedDraft) {
                        setErrorNotice(check.reason);
                        return;
                      }
                      setDraft(check.activatedDraft);
                      setStatusNotice(
                        `${check.reason} Saldo restante quitado: ${check.remainingAtmaToPay} Atma.`,
                      );
                    }}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/45 text-emerald-100 font-bold text-xs cursor-pointer"
                  >
                    Disparar Rito Armazenado
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Inspetor / Editor de Parâmetros "em teste" (V5) */}
          <div className="rounded-xl border border-white/12 bg-black/40">
            <button
              type="button"
              onClick={() => setShowTestConfigPanel((v) => !v)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between text-[11px] font-semibold text-white/75 hover:text-white cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Settings2 size={13} className="text-cyan-300" />
                <span>Regras Consolidadas V5 & Parâmetros &quot;em teste&quot;</span>
              </span>
              {showTestConfigPanel ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            {showTestConfigPanel && (
              <div className="px-3.5 pb-3.5 pt-2 border-t border-white/10 flex flex-col gap-3">
                <div className="rounded-lg border border-emerald-400/25 bg-emerald-950/15 p-2.5 text-[11px] font-mono text-emerald-100/90 flex flex-col gap-1">
                  <strong>Leis Consolidadas V5 ({OFFICIAL_BRUXO_V5_RULES.version}) — imutáveis:</strong>
                  <span>Velocidade = {OFFICIAL_BRUXO_V5_RULES.velocityFormula}</span>
                  <span>Iniciativa = {OFFICIAL_BRUXO_V5_RULES.initiativeFormula}</span>
                  <span>DIF Magia = 3 + 2P + M · DIF Ritual = 3 + P + faltas + M · Tempo Ritual = 3 + 2L</span>
                  <span>Alma → Atma = 1:{OFFICIAL_BRUXO_V5_RULES.almaToAtmaRatio} · Divisores = /{OFFICIAL_BRUXO_V5_RULES.armorDivisors.join(' → /')}</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-white/55">Divisor Atma Ritual (em teste)</label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={testConfig.ritualCostDivisor}
                      onChange={(e) => {
                        const saved = saveBruxoConfigOverrides({
                          ritualCostDivisor: Math.max(1, Math.trunc(Number(e.target.value) || 2)),
                        });
                        setTestConfig(saved);
                        setConfigVersion((v) => v + 1);
                      }}
                      className={`${fieldClass} font-mono`}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-white/55">Capacidade Preparos (em teste)</label>
                    <select
                      value={testConfig.ritualPrepCapacityMode}
                      onChange={(e) => {
                        const saved = saveBruxoConfigOverrides({
                          ritualPrepCapacityMode: e.target.value as 'skill_plus_fluxo' | 'unlimited',
                        });
                        setTestConfig(saved);
                        setConfigVersion((v) => v + 1);
                      }}
                      className={fieldClass}
                    >
                      <option value="skill_plus_fluxo">Condução + Fluxo</option>
                      <option value="unlimited">Sem teto</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-white/55">Base Falta Fundamento</label>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={testConfig.missingFoundationBasePenalty}
                      onChange={(e) => {
                        const saved = saveBruxoConfigOverrides({
                          missingFoundationBasePenalty: Math.max(
                            0,
                            Math.trunc(Number(e.target.value) || 0),
                          ),
                        });
                        setTestConfig(saved);
                        setConfigVersion((v) => v + 1);
                      }}
                      className={`${fieldClass} font-mono`}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-white/55">Piso Contramagia (em teste)</label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={testConfig.dissipationFloorDiff}
                      onChange={(e) => {
                        const saved = saveBruxoConfigOverrides({
                          dissipationFloorDiff: Math.max(
                            1,
                            Math.trunc(Number(e.target.value) || 7),
                          ),
                        });
                        setTestConfig(saved);
                        setConfigVersion((v) => v + 1);
                      }}
                      className={`${fieldClass} font-mono`}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-white/55">
                  <span>
                    Rascunhos e registros históricos já salvos permanecem intactos quando estes parâmetros são ajustados.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const reset = resetBruxoConfigOverrides();
                      setTestConfig(reset);
                      setConfigVersion((v) => v + 1);
                      setStatusNotice('Parâmetros "em teste" restaurados ao padrão V5.');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-white/80 font-semibold cursor-pointer"
                  >
                    Restaurar Padrão V5
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </Modal>
  );
};
