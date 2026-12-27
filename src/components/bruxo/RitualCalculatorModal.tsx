import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Crown,
  Dices,
  Flame,
  Package,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { Modal } from '../ui/Modal';
import type { DiceRollerIdentity } from '../DiceRollerModal';
import { readHeadquarters, saveHeadquarters } from '../../services/headquartersApi';
import { StorageApi, type AuthSession } from '../../services/storageApi';
import type { Campaign, CharacterData, ModifierCondition } from '../../types';
import { getBruxoConfig } from '../../utils/bruxoConfig';
import { getCharacterSkillCatalog } from '../../utils/combatTrackerHelpers';
import type { Headquarters } from '../../utils/headquarters';
import { getAllPoolSnapshots, type ManaPoolKey } from '../../utils/manaPools';
import {
  SPELL_ATTRIBUTE_OPTIONS,
  SPELL_DOMAIN_OPTIONS,
  ARQUITETO_DURATION_OPTIONS,
  ARQUITETO_NATURE_OPTIONS,
  ARQUITETO_POTENCY_OPTIONS,
  ARQUITETO_RANGE_OPTIONS,
  ARQUITETO_TARGETS_OPTIONS,
  calculateComplexityPoints,
  formatPendingNumber,
  importAbilityToSpellConfig,
  type SpellConfig,
} from '../../utils/spellCalculator';
import {
  applyManualParticipantSuccesses,
  buildHqInfrastructureSelection,
  componentFromCharacterItem,
  componentFromHqItem,
  createDefaultRitualDraft,
  createRitualParticipant,
  deleteSavedRitual,
  loadSavedRituals,
  rollParticipantPreparation,
  rollRitualConduction,
  saveRitualLocally,
  summarizeRitual,
  type RitualComponentItem,
  type RitualDraft,
  type RitualParticipant,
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
  onSpendMana?: (poolKey: ManaPoolKey, amount: number) => { ok: boolean; error?: string };
  onConsumeCharacterItem?: (itemId: string, quantity: number) => { ok: boolean; error?: string };
  onOpenSpellCalculator?: (spellSeed?: SpellConfig) => void;
}

const fieldClass =
  'cosmic-field w-full min-w-0 bg-black/55 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400';

function NullableNumberInput({
  label,
  value,
  onChange,
  placeholder = 'Pendente',
  allowNegative = false,
}: {
  label: string;
  value: number | null;
  onChange: (next: number | null) => void;
  placeholder?: string;
  allowNegative?: boolean;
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
            onChange(allowNegative ? parsed : Math.max(0, Math.trunc(parsed)));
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
  canEditCharacter = true,
  initialSpellSeed,
  rollerIdentity,
  authSession,
  isGmView = false,
  campaigns = [],
  preferredCampaignId,
  onSpendMana,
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
  const spendingLockRef = useRef(false);

  const cfg = getBruxoConfig();

  useEffect(() => {
    if (!isOpen) return;
    setSavedRituals(loadSavedRituals());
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

  const pools = useMemo(
    () => (characterData ? getAllPoolSnapshots(characterData) : []),
    [characterData],
  );
  const skillCatalog = useMemo(
    () => getCharacterSkillCatalog(characterData),
    [characterData],
  );
  const summary = useMemo(() => summarizeRitual(draft), [draft]);
  const complexity = useMemo(() => calculateComplexityPoints(draft.spell), [draft.spell]);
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
      targetValue: rolled.difficulty ?? cfg.defaultCastDifficulty,
      diceFaces: (rolled.rollSummary?.rolls || []).map((r) => ({
        val: r.val,
        isDiscarded: r.isDiscarded,
        isExplosion: r.isExplosion,
      })),
      netSuccesses: rolled.netSuccesses ?? 0,
      outcomeLabel: `${rolled.rollSummary?.outcomeLabel || ''} (×${rolled.multiplier} = +${rolled.bonusProduced})`,
      outcomeTone: (rolled.netSuccesses ?? 0) >= 1 ? 'emerald' : (rolled.netSuccesses ?? 0) === 0 ? 'slate' : 'rose',
      details: `Tabela 29/10/2026 · Perícia Nível ${rolled.skillLevel} (×${rolled.multiplier})`,
    });

    setStatusNotice(
      `Preparo de "${target.characterName || target.role}" registrado: ${rolled.netSuccesses} sucesso(s) × ${rolled.multiplier} = +${rolled.bonusProduced}.`,
    );
  };

  const handleDeductParticipantMana = (participantId: string) => {
    if (spendingLockRef.current) return;
    const target = draft.participants.find((p) => p.id === participantId);
    if (!target) return;
    if (target.manaDeducted) {
      setStatusNotice('A Mana deste participante já foi descontada e não será cobrada novamente.');
      return;
    }
    const amount = Math.max(0, Math.trunc(target.manaInvested || 0));
    if (amount <= 0) {
      setErrorNotice('Informe uma quantidade positiva de Mana antes de descontar.');
      return;
    }
    if (!canEditCharacter) {
      setErrorNotice('Sem permissão para editar e descontar reservas da ficha ativa.');
      return;
    }
    if (!onSpendMana) {
      setErrorNotice('Integração de reserva da ficha indisponível.');
      return;
    }
    spendingLockRef.current = true;
    try {
      const res = onSpendMana(target.manaPoolKey, amount);
      if (!res.ok) {
        setErrorNotice(res.error || 'Falha ao descontar Mana.');
        return;
      }
      updateDraft((prev) => ({
        ...prev,
        participants: prev.participants.map((p) =>
          p.id === participantId ? { ...p, manaDeducted: true } : p,
        ),
      }));
      const poolLabel = pools.find((p) => p.key === target.manaPoolKey)?.shortLabel || target.manaPoolKey;
      setStatusNotice(`${amount} de ${poolLabel} descontado da ficha ativa e travado contra recobrança.`);
    } finally {
      setTimeout(() => {
        spendingLockRef.current = false;
      }, 250);
    }
  };

  const handleSaveRitual = (markConcluded = false) => {
    const cleanTitle = draft.title.trim() || `Ritual: ${draft.spell.name || 'Sem nome'}`;
    const toSave: RitualDraft = {
      ...draft,
      title: cleanTitle,
      status: markConcluded ? 'concluido' : draft.status,
    };
    const nextList = saveRitualLocally(toSave);
    setDraft(toSave);
    setSavedRituals(nextList);
    setStatusNotice(
      markConcluded
        ? `Ritual "${cleanTitle}" concluído e salvo localmente.`
        : `Ritual "${cleanTitle}" salvo em preparação (${nextList.length} salvo(s) no dispositivo).`,
    );
  };

  const handleResumeSavedRitual = (id: string) => {
    const found = savedRituals.find((r) => r.id === id);
    if (!found) return;
    setDraft(found);
    setErrorNotice('');
    setStatusNotice(
      `Ritual "${found.title}" retomado no ponto exato: preparos gravados e recursos descontados foram preservados sem repetir rolagens ou cobranças.`,
    );
  };

  const handleAddComponentFromCharacter = (itemId: string) => {
    const item = (characterData?.inventory?.generalItems || []).find((i) => i.id === itemId);
    if (!item) return;
    const comp = componentFromCharacterItem(item);
    updateDraft((prev) => ({ ...prev, components: [...prev.components, comp] }));
    setStatusNotice(`Componente "${item.name}" vinculado ao inventário pessoal.`);
  };

  const handleAddComponentFromHq = (itemId: string) => {
    if (!hqState.headquarters) return;
    const item = (hqState.headquarters.inventory || []).find((i) => i.id === itemId);
    if (!item) return;
    const comp = componentFromHqItem(item, hqState.headquarters.name);
    updateDraft((prev) => ({ ...prev, components: [...prev.components, comp] }));
    setStatusNotice(`Componente "${item.name}" vinculado ao estoque de ${hqState.headquarters.name}.`);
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
    setStatusNotice(`Componente "${comp.name}" marcado como consumido neste ritual.`);
  };

  const handleConductRitual = () => {
    const cond = rollRitualConduction(draft);
    updateDraft((prev) => ({ ...prev, conduction: cond }));
    const conductor = draft.participants.find((p) => p.isConductor) || draft.participants[0];
    if (conductor && cond.executed) {
      void StorageApi.addRollToBucket({
        rollerName: conductor.characterName || rollerIdentity?.name || 'Condutor',
        rollerUsername: rollerIdentity?.username,
        rollerColor: rollerIdentity?.color || '#f59e0b',
        isGm: Boolean(rollerIdentity?.isGm),
        rollKind: 'skill',
        testTitle: `${draft.title || 'Ritual'} · Condução Final`,
        formula: `${Math.max(1, conductor.skillLevel)}d10`,
        condition: conductor.rollCondition,
        modifier: conductor.attributeValue + (conductor.circumstantialModifier || 0),
        targetValue: draft.finalDifficulty ?? draft.originalDifficulty ?? cfg.defaultCastDifficulty,
        diceFaces: cond.rolls.map((r) => ({
          val: r.val,
          isDiscarded: r.isDiscarded,
          isExplosion: r.isExplosion,
        })),
        netSuccesses: cond.netSuccesses ?? 0,
        outcomeLabel: cond.outcomeLabel,
        outcomeTone: (cond.netSuccesses ?? 0) >= 1 ? 'emerald' : (cond.netSuccesses ?? 0) === 0 ? 'slate' : 'rose',
        details: `Bônus bruto ${summary.grossPrepBonus} · Aplicado Mestre ${summary.appliedBonus ?? 'Pendente'}`,
      });
    }
    setStatusNotice(`Condução do ritual registrada: ${cond.outcomeLabel}.`);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      theme="amber"
      maxWidth="4xl"
      placement="center"
      title="Calculadora de Rituais"
      subtitle="Tabela de Preparo 29/10/2026, participantes, componentes, QG e retomada segura"
      icon={<Flame size={20} className="text-amber-300" />}
      anchors={[
        { id: 'ritual-saved', label: 'Rituais Salvos & PC' },
        { id: 'ritual-participants', label: 'Condutor & Preparo' },
        { id: 'ritual-components', label: 'Componentes & QG' },
        { id: 'ritual-execution', label: 'Condução & Resumo' },
      ]}
    >
      <div className="flex flex-col gap-5 text-xs">
        {/* Aviso de retomada & persistência */}
        <div className="rounded-xl border border-amber-400/30 bg-amber-950/20 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-100/85">
          <span>
            Rituais em andamento ficam salvos em <code className="font-mono">localStorage</code>. Retomar preserva preparos e gastos sem repetir rolagens ou descontos.
          </span>
          <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
            <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/35 text-emerald-200">
              Oficial 29/10/2026: ×0,5 / ×1 / ×2 / ×4
            </span>
            <span className="px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/35 text-cyan-200">
              Fração residual preservada
            </span>
          </div>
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

        {/* Seção 1: Rituais Salvos & Definição da Magia */}
        <section id="ritual-saved" className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-[11px] uppercase tracking-wider font-bold text-amber-300">
              1. Ritual, Definição Arcana & Retomada
            </h4>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleSaveRitual(false)}
                className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 text-amber-100 font-semibold flex items-center gap-1 cursor-pointer"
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
                className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-white/80 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw size={12} />
                <span>Novo Ritual</span>
              </button>
              {onOpenSpellCalculator && (
                <button
                  type="button"
                  onClick={() => onOpenSpellCalculator(draft.spell)}
                  className="px-2.5 py-1.5 rounded-lg bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/40 text-violet-200 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles size={12} />
                  <span>Editar na Calc. de Magias</span>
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
                      {r.title} ({r.status === 'concluido' ? 'Concluído' : 'Em preparação'} · Bruto {summarizeRitual(r).grossPrepBonus})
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
                    originalDifficulty: imported.difficulty,
                    finalDifficulty: imported.difficulty,
                  }));
                  setStatusNotice(`Definição de "${ab.name}" importada sem modificar a ficha.`);
                }}
                className={fieldClass}
              >
                <option value="">Escolher habilidade do Grimório...</option>
                {(characterData?.abilities || []).map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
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
                value={draft.title}
                onChange={(e) => updateDraft((p) => ({ ...p, title: e.target.value }))}
                className={fieldClass}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Domínio & Complexidade
              </label>
              <div className="flex items-center gap-2">
                <select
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
                      {d.label}
                    </option>
                  ))}
                </select>
                <span className="px-2.5 py-2 rounded-xl border border-cyan-400/40 bg-cyan-500/15 text-cyan-200 font-mono font-bold whitespace-nowrap">
                  {complexity.totalPc} PC
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
            <select
              aria-label="Potência ritual"
              value={draft.spell.potency}
              onChange={(e) =>
                updateDraft((p) => ({ ...p, spell: { ...p.spell, potency: e.target.value as SpellConfig['potency'] } }))
              }
              className={fieldClass}
            >
              {ARQUITETO_POTENCY_OPTIONS.map((o) => (
                <option key={o.key} value={o.key}>{o.label} (+{o.pc})</option>
              ))}
            </select>
            <select
              aria-label="Alvos ritual"
              value={draft.spell.targetsArea}
              onChange={(e) =>
                updateDraft((p) => ({ ...p, spell: { ...p.spell, targetsArea: e.target.value as SpellConfig['targetsArea'] } }))
              }
              className={fieldClass}
            >
              {ARQUITETO_TARGETS_OPTIONS.map((o) => (
                <option key={o.key} value={o.key}>{o.label} (+{o.pc})</option>
              ))}
            </select>
            <select
              aria-label="Duração ritual"
              value={draft.spell.duration}
              onChange={(e) =>
                updateDraft((p) => ({ ...p, spell: { ...p.spell, duration: e.target.value as SpellConfig['duration'] } }))
              }
              className={fieldClass}
            >
              {ARQUITETO_DURATION_OPTIONS.map((o) => (
                <option key={o.key} value={o.key}>{o.label} (+{o.pc})</option>
              ))}
            </select>
            <select
              aria-label="Alcance ritual"
              value={draft.spell.range}
              onChange={(e) =>
                updateDraft((p) => ({ ...p, spell: { ...p.spell, range: e.target.value as SpellConfig['range'] } }))
              }
              className={fieldClass}
            >
              {ARQUITETO_RANGE_OPTIONS.map((o) => (
                <option key={o.key} value={o.key}>{o.label} (+{o.pc})</option>
              ))}
            </select>
            <select
              aria-label="Natureza ritual"
              value={draft.spell.nature}
              onChange={(e) =>
                updateDraft((p) => ({ ...p, spell: { ...p.spell, nature: e.target.value as SpellConfig['nature'] } }))
              }
              className={fieldClass}
            >
              {ARQUITETO_NATURE_OPTIONS.map((o) => (
                <option key={o.key} value={o.key}>{o.label} (+{o.pc})</option>
              ))}
            </select>
            <input
              type="number"
              aria-label="Ajuste Mestre PC no ritual"
              placeholder="Ajuste GM PC"
              value={draft.spell.gmPcAdjustment}
              onChange={(e) =>
                updateDraft((p) => ({
                  ...p,
                  spell: { ...p.spell, gmPcAdjustment: Math.trunc(Number(e.target.value) || 0) },
                }))
              }
              className={`${fieldClass} font-mono text-amber-200`}
            />
          </div>
        </section>

        {/* Seção 2: Condutor, Participantes & Tabela 29/10/2026 */}
        <section id="ritual-participants" className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-[11px] uppercase tracking-wider font-bold text-cyan-300 flex items-center gap-1.5">
                <Users size={14} />
                <span>2. Condutor & Participantes (Tabela 29/10/2026)</span>
              </h4>
              <p className="text-[11px] text-white/55">
                Nível 1–3 (×0,5) · Nível 4–5 (×1) · Nível 6 (×2) · Nível 7 (×4).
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
              className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/45 text-cyan-100 font-bold flex items-center gap-1 cursor-pointer"
            >
              <Plus size={13} />
              <span>Adicionar Participante</span>
            </button>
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
                  <div className="flex items-center gap-2">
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
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-black/50 border border-white/10 text-cyan-200">
                      Mult: ×{p.multiplier} · Bônus: +{p.bonusProduced}
                    </span>
                    {p.netSuccessesSource !== 'pending' && (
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

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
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
                          updateParticipant(p.id, { attributeValue: Math.max(0, Math.trunc(Number(e.target.value) || 0)) })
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

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-end">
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

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase tracking-wider text-white/55 font-semibold">
                      Mana Investida
                    </label>
                    <div className="flex gap-1">
                      <select
                        disabled={p.manaDeducted}
                        value={p.manaPoolKey}
                        onChange={(e) =>
                          updateParticipant(p.id, { manaPoolKey: e.target.value as ManaPoolKey })
                        }
                        className={fieldClass}
                      >
                        {pools.map((pool) => (
                          <option key={pool.key} value={pool.key}>
                            {pool.shortLabel} ({pool.current})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={0}
                        disabled={p.manaDeducted}
                        value={p.manaInvested}
                        onChange={(e) =>
                          updateParticipant(p.id, {
                            manaInvested: Math.max(0, Math.trunc(Number(e.target.value) || 0)),
                          })
                        }
                        className="w-14 bg-black/55 border border-white/15 rounded-xl px-2 py-2 font-mono text-xs text-center text-white disabled:opacity-60"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => handleRollParticipant(p.id)}
                      className="px-2.5 py-2 rounded-xl border border-amber-400/50 bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Dices size={12} />
                      <span>{p.netSuccessesSource === 'pending' ? 'Rolar Preparo' : 'Rolar Novamente'}</span>
                    </button>
                    {p.manaInvested > 0 && (
                      <button
                        type="button"
                        disabled={p.manaDeducted}
                        onClick={() => handleDeductParticipantMana(p.id)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${
                          p.manaDeducted
                            ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200 cursor-default'
                            : 'border-violet-400/45 bg-violet-500/20 hover:bg-violet-500/30 text-violet-100 cursor-pointer'
                        }`}
                      >
                        {p.manaDeducted ? 'Mana Descontada' : 'Descontar da Ficha'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Bônus Bruto Acumulado vs Bônus Aplicado Manualmente (Mestre) */}
          <div className="rounded-xl border border-amber-400/35 bg-black/45 p-3.5 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-white/50 block">
                  Total Bruto Acumulado (exato, sem conversão automática)
                </span>
                <strong className="text-lg font-mono tabular-nums text-amber-300">
                  +{summary.grossPrepBonus}
                </strong>
                {summary.usesFractionPreserved && (
                  <span className="ml-2 text-[11px] text-cyan-300 font-mono">
                    (Fração preservada · RESIDUAL_DISCOUNT_RATIO = 0)
                  </span>
                )}
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/35 text-amber-200 text-[10px] font-bold uppercase">
                Ajuste Manual do Mestre (separado do bruto)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <NullableNumberInput
                label="Bônus Aplicado (Mestre)"
                value={draft.gmAppliedBonus.amountApplied}
                allowNegative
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
                  placeholder="Ex: Redução de Dif, +Sucessos, Escopo"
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
                  placeholder="Ex: 0,5 guardado ou descartado pelo GM"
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

        {/* Seção 3: Componentes & Assistência Institucional do QG */}
        <section id="ritual-components" className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-[11px] uppercase tracking-wider font-bold text-emerald-300 flex items-center gap-1.5">
              <Package size={14} />
              <span>3. Componentes, Catalisadores & Infraestrutura do QG</span>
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
                      name: 'Novo Componente',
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
              className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-100 font-bold flex items-center gap-1 cursor-pointer"
            >
              <Plus size={13} />
              <span>Componente Manual</span>
            </button>
          </div>

          {/* Importar do Inventário do Personagem ou do QG */}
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

          {/* Lista de Componentes */}
          {draft.components.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 p-4 text-center text-white/45">
              Nenhum componente ou catalisador adicionado ainda.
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
                      <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-mono uppercase">
                        {comp.sourceType === 'character'
                          ? 'Inventário Pessoal'
                          : comp.sourceType === 'hq'
                          ? 'Estoque do QG'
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
                          Liberar Reserva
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
                      placeholder="Raridade / Origem"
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
                      placeholder="Modificador (ex: +1d / -1 Dif)"
                      value={comp.modifier}
                      onChange={(e) => handleUpdateComponent(comp.id, { modifier: e.target.value })}
                      className={fieldClass}
                    />
                    <input
                      type="text"
                      placeholder="Efeito mecânico"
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

          {/* Assistência Institucional do QG (regra separada) */}
          <div className="rounded-xl border border-amber-400/25 bg-black/45 p-3.5 flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-amber-200 font-bold text-xs">
                <Building2 size={14} />
                <span>Assistência Institucional do QG (Regra própria — sem multiplicador ritual)</span>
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
                    {draft.hqInfrastructure.activeTraits.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {draft.hqInfrastructure.activeTraits.map((t) => (
                          <span
                            key={t.id}
                            className="px-2 py-0.5 rounded bg-black/50 border border-white/15 text-[10px]"
                          >
                            [{t.kind}] {t.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Seção 4: Condução Final & Resumo Completo */}
        <section id="ritual-execution" className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 flex flex-col gap-3">
          <h4 className="text-[11px] uppercase tracking-wider font-bold text-fuchsia-300">
            4. Execução / Condução & Resumo Consolidado
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <NullableNumberInput
              label="Dif Original"
              value={draft.originalDifficulty}
              onChange={(v) => updateDraft((p) => ({ ...p, originalDifficulty: v }))}
            />
            <NullableNumberInput
              label="Dif Final"
              value={draft.finalDifficulty}
              onChange={(v) => updateDraft((p) => ({ ...p, finalDifficulty: v }))}
            />
            <NullableNumberInput
              label="Sucessos Nec."
              value={draft.requiredSuccesses}
              onChange={(v) => updateDraft((p) => ({ ...p, requiredSuccesses: v }))}
            />
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/55 font-semibold">
                Tempo Preparo
              </label>
              <input
                type="text"
                value={draft.prepTime}
                onChange={(e) => updateDraft((p) => ({ ...p, prepTime: e.target.value }))}
                className={fieldClass}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/55 font-semibold">
                Tempo Execução
              </label>
              <input
                type="text"
                value={draft.executionTime}
                onChange={(e) => updateDraft((p) => ({ ...p, executionTime: e.target.value }))}
                className={fieldClass}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleConductRitual}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-amber-400/60 bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
            >
              <Dices size={14} />
              <span>Conduzir Ritual (Rolador)</span>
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
                      executed: val !== null,
                      source: 'gm_manual',
                      netSuccesses: val,
                      outcomeLabel:
                        val === null ? 'Aguardando condução' : `${val} Sucesso(s) (Mestre)`,
                      rolls: prev.conduction.rolls,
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
              <span className="text-[10px] text-white/45 block uppercase">Magia & Complexidade</span>
              <strong className="text-white">{draft.spell.name || draft.title || 'Sem nome'} · {summary.totalPc} PC</strong>
            </div>
            <div>
              <span className="text-[10px] text-white/45 block uppercase">Bônus Bruto / Aplicado</span>
              <strong className="text-amber-300">
                +{summary.grossPrepBonus} / {summary.appliedBonus !== null ? `+${summary.appliedBonus}` : 'Pendente'}
              </strong>
            </div>
            <div>
              <span className="text-[10px] text-white/45 block uppercase">Mana (Invest. / Desc.)</span>
              <strong className="text-violet-200">
                {summary.totalManaInvested} / {summary.totalManaDeducted}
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
                {formatPendingNumber(draft.originalDifficulty)} / {formatPendingNumber(draft.finalDifficulty)} / {formatPendingNumber(draft.requiredSuccesses)}
              </strong>
            </div>
            <div>
              <span className="text-[10px] text-white/45 block uppercase">Preparo / Execução</span>
              <strong className="text-white">
                {draft.prepTime || 'Pendente'} / {draft.executionTime || 'Pendente'}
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
              <span className="text-[10px] text-white/45 block uppercase">Resultado da Condução</span>
              <strong className="text-amber-200">{draft.conduction.outcomeLabel}</strong>
            </div>
          </div>
        </section>
      </div>
    </Modal>
  );
};
