import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookPlus,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Coins,
  Flame,
  Play,
  Plus,
  RotateCcw,
  Save,
  Shield,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { Modal } from '../ui/Modal';
import type { DiceRollerIdentity } from '../DiceRollerModal';
import { StorageApi } from '../../services/storageApi';
import type { Ability, CharacterData, ModifierCondition } from '../../types';
import { computeHitDifficulty, type HitAttackMode } from '../../utils/bruxoCombatEngine';
import { getBruxoConfig } from '../../utils/bruxoConfig';
import { getCharacterSkillCatalog } from '../../utils/combatTrackerHelpers';
import type { DiceRollRequest } from '../../utils/diceRollRequest';
import { getAllPoolSnapshots, type ManaPoolKey } from '../../utils/manaPools';
import { ExtraManaLookupButton } from './ExtraManaReferenceModal';
import { SpellStepEditor } from './SpellStepEditor';
import {
  ARQUITETO_DURATION_OPTIONS,
  ARQUITETO_NATURE_OPTIONS,
  ARQUITETO_POTENCY_OPTIONS,
  ARQUITETO_RANGE_OPTIONS,
  ARQUITETO_TARGETS_OPTIONS,
  FAILURE_CONSEQUENCE_GUIDANCE,
  SPELL_ATTRIBUTE_OPTIONS,
  SPELL_DOMAIN_OPTIONS,
  buildCleanSpellDamageHandoffRequest,
  buildGrimoireCopyFromSpell,
  calculateComplexityPoints,
  classifyStepFailurePosition,
  computeSpellStepEstimate,
  createDefaultSpellConfig,
  deleteSavedSpellConfig,
  formatPendingNumber,
  importAbilityToSpellConfig,
  loadSavedSpellConfigs,
  resolveSpellExecution,
  saveSpellConfigLocally,
  type SpellAuxPrepFocus,
  type SpellConfig,
  type SpellResolutionMode,
  type SpellResolutionResult,
  type SpellSkillCheckResult,
} from '../../utils/spellCalculator';

type SpendableAtmaPoolKey = Exclude<ManaPoolKey, 'alma'>;

interface Props {
  isOpen: boolean;
  onClose: () => void;
  characterData?: CharacterData;
  canEditCharacter?: boolean;
  initialAbility?: Ability | null;
  initialSpellSeed?: SpellConfig;
  rollerIdentity?: DiceRollerIdentity;
  onOpenDamageRoller?: (request: DiceRollRequest) => void;
  onSendToRitual?: (config: SpellConfig) => void;
  onSaveAbilityToGrimoire?: (ability: Omit<Ability, 'id'>) => void;
  onSpendAtma?: (
    allocations: Partial<Record<SpendableAtmaPoolKey, number>>,
    actionExecutionId: string,
  ) => { ok: boolean; error?: string };
  onRecoverAlma?: (
    almaAmount: number,
    distribution: Partial<Record<SpendableAtmaPoolKey, number>>,
  ) => { ok: boolean; error?: string };
}

const RESOLUTION_MODES: Array<{ key: SpellResolutionMode; label: string; hint: string }> = [
  { key: 'direct_effect', label: 'Efeito Direto', hint: 'Sem rolagem de teste' },
  { key: 'cast', label: 'Execução Única', hint: 'Domínio d10 + Fluxo' },
  { key: 'hit', label: 'Acerto Separado', hint: 'Atributo + Perícia de ataque' },
  { key: 'resisted', label: 'Teste Resistido', hint: 'Execução vs resistência' },
  { key: 'cast_and_hit', label: 'Execução + Acerto', hint: 'Dois testes independentes' },
  { key: 'direct_damage', label: 'Dano Direto', hint: 'Encaminha ao rolador de dano' },
];

const PARADIGM_PERSONALITY_SKILLS = [
  { key: 'courage', label: 'Coragem' },
  { key: 'conviction', label: 'Convicção' },
  { key: 'serenity', label: 'Serenidade' },
] as const;

const fieldClass =
  'cosmic-field w-full min-w-0 bg-black/55 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-400';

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
            Marcar Pendente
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
          const num = parseInt(raw, 10);
          if (!Number.isNaN(num)) {
            onChange(allowNegative ? num : Math.max(0, num));
          }
        }}
        className={`${fieldClass} font-mono tabular-nums`}
      />
    </div>
  );
}

function StepResultCard({ result }: { result: SpellSkillCheckResult }) {
  const tone =
    result.netSuccesses >= 1
      ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
      : result.netSuccesses === 0
      ? 'border-white/15 bg-white/5 text-white/80'
      : 'border-rose-400/35 bg-rose-500/10 text-rose-200';
  return (
    <div className={`rounded-xl border p-3 flex flex-col gap-1.5 text-xs ${tone}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold uppercase tracking-wider">{result.stepLabel}</span>
        <span className="font-mono font-bold text-sm">{result.outcomeLabel}</span>
      </div>
      <div className="text-[11px] opacity-85 font-mono tabular-nums">
        {result.skillLabel} ({result.diceCount}d10) + {result.modifierLabel} ({result.modifierValue})
        {result.totalModifier !== result.modifierValue
          ? ` ${result.totalModifier - result.modifierValue > 0 ? '+' : ''}${result.totalModifier - result.modifierValue}`
          : ''}{' '}
        · Dif {result.difficulty}
        {result.difficultyWasPending ? ' (padrão provisório)' : ''}
      </div>
      <div className="flex flex-wrap gap-1 pt-0.5">
        {result.rolls.map((r) => (
          <span
            key={r.id}
            className={`px-1.5 py-0.5 rounded font-mono text-[11px] border ${
              r.isDiscarded
                ? 'line-through opacity-45 border-rose-400/30'
                : r.isExplosion
                ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                : 'border-white/15 bg-black/30'
            }`}
          >
            {r.val}
          </span>
        ))}
      </div>
    </div>
  );
}

export const SpellCalculatorModal: React.FC<Props> = ({
  isOpen,
  onClose,
  characterData,
  canEditCharacter = true,
  initialAbility,
  initialSpellSeed,
  rollerIdentity,
  onOpenDamageRoller,
  onSendToRitual,
  onSaveAbilityToGrimoire,
  onSpendAtma,
  onRecoverAlma,
}) => {
  const [config, setConfig] = useState<SpellConfig>(() => createDefaultSpellConfig(characterData));
  const [savedConfigs, setSavedConfigs] = useState<SpellConfig[]>(() => loadSavedSpellConfigs());
  const [selectedAbilityId, setSelectedAbilityId] = useState<string>('');
  const [result, setResult] = useState<SpellResolutionResult | null>(null);
  const [compromisedStepIndex, setCompromisedStepIndex] = useState<number | null>(null);
  const [showHistoricalPc, setShowHistoricalPc] = useState(false);
  const [showAtmaPanel, setShowAtmaPanel] = useState(false);
  const [showSustainedPanel, setShowSustainedPanel] = useState(false);
  const [atmaAllocations, setAtmaAllocations] = useState<Partial<Record<SpendableAtmaPoolKey, number>>>({});
  const [almaSpendAmount, setAlmaSpendAmount] = useState<number>(1);
  const [almaDistribution, setAlmaDistribution] = useState<Partial<Record<SpendableAtmaPoolKey, number>>>({});
  const [targetVel, setTargetVel] = useState<number>(config.targetDefense?.targetVelocidade ?? 6);
  const [targetCombat, setTargetCombat] = useState<number>(config.targetDefense?.targetCombat ?? 2);
  const [targetSizeAdj, setTargetSizeAdj] = useState<number>(config.targetDefense?.sizeAdjustment ?? 0);
  const [targetSceneAdj, setTargetSceneAdj] = useState<number>(config.targetDefense?.sceneAdjustment ?? 0);
  const [executionError, setExecutionError] = useState('');
  const [statusNotice, setStatusNotice] = useState('');
  const executingRef = useRef(false);

  const cfg = getBruxoConfig();

  useEffect(() => {
    if (!isOpen) return;
    setSavedConfigs(loadSavedSpellConfigs());
    setExecutionError('');
    setStatusNotice('');
    setCompromisedStepIndex(null);
    if (initialAbility) {
      setConfig(importAbilityToSpellConfig(initialAbility, characterData));
      setSelectedAbilityId(initialAbility.id);
      setResult(null);
    } else if (initialSpellSeed) {
      setConfig({
        ...createDefaultSpellConfig(characterData),
        ...initialSpellSeed,
        steps: initialSpellSeed.steps || [],
      });
      setSelectedAbilityId(initialSpellSeed.sourceAbilityId || '');
      setResult(null);
    }
  }, [isOpen, initialAbility?.id, initialSpellSeed?.id]);

  const skillCatalog = useMemo(
    () => getCharacterSkillCatalog(characterData),
    [characterData],
  );
  const abilities = characterData?.abilities || [];

  const estimate = useMemo(
    () => computeSpellStepEstimate(config, characterData),
    [config, characterData],
  );
  const complexity = useMemo(() => calculateComplexityPoints(config), [config]);
  const poolSnapshots = useMemo(
    () => (characterData ? getAllPoolSnapshots(characterData) : []),
    [characterData],
  );

  const computedV5HitDif = useMemo(
    () =>
      computeHitDifficulty({
        targetVelocidade: targetVel,
        targetCombat,
        sizeAdjustment: targetSizeAdj,
        sceneAdjustment: targetSceneAdj,
      }),
    [targetVel, targetCombat, targetSizeAdj, targetSceneAdj],
  );

  const updateConfig = (patch: Partial<SpellConfig>) => {
    setExecutionError('');
    setStatusNotice('');
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleLoadAbility = (abilityId: string) => {
    setSelectedAbilityId(abilityId);
    const found = abilities.find((a) => a.id === abilityId);
    if (!found) return;
    setConfig(importAbilityToSpellConfig(found, characterData));
    setResult(null);
    setCompromisedStepIndex(null);
    setStatusNotice(
      `Habilidade "${found.name}" carregada sem sobrescrever a original na ficha.`,
    );
  };

  const handleReset = () => {
    setConfig(createDefaultSpellConfig(characterData));
    setSelectedAbilityId('');
    setResult(null);
    setCompromisedStepIndex(null);
    setExecutionError('');
    setStatusNotice('Campos limpos para nova sequência de magia.');
  };

  const handleSaveConfig = () => {
    const cleanName = config.name.trim() || 'Magia sem nome';
    const nextList = saveSpellConfigLocally({
      ...config,
      name: cleanName,
      isLegacyPcDraft: false,
      legacyNotice: '',
    });
    setSavedConfigs(nextList);
    setConfig((prev) => ({ ...prev, name: cleanName, isLegacyPcDraft: false, legacyNotice: '' }));
    setStatusNotice(`Sequência "${cleanName}" salva localmente neste navegador.`);
  };

  const handleSaveCopyToGrimoire = () => {
    if (!onSaveAbilityToGrimoire || !canEditCharacter) {
      setExecutionError('Sem permissão para salvar uma cópia no Grimório desta ficha.');
      return;
    }
    const copy = buildGrimoireCopyFromSpell(config, estimate);
    onSaveAbilityToGrimoire(copy);
    setStatusNotice(
      `Cópia "${copy.name}" salva no Grimório da ficha sem sobrescrever habilidades anteriores.`,
    );
  };

  const publishSkillStepToBucket = (check: SpellSkillCheckResult) => {
    const rollerName =
      rollerIdentity?.name || characterData?.identity?.name || config.casterName || 'Personagem';
    void StorageApi.addRollToBucket({
      rollerName,
      rollerUsername: rollerIdentity?.username,
      rollerColor: rollerIdentity?.color || '#a855f7',
      isGm: Boolean(rollerIdentity?.isGm),
      rollKind: 'skill',
      testTitle: `${config.name || 'Magia por Passos'} · ${check.stepLabel}`,
      formula: `${check.diceCount}d10`,
      condition: check.condition,
      modifier: check.totalModifier,
      targetValue: check.difficulty,
      diceFaces: check.rolls.map((r) => ({
        val: r.val,
        isDiscarded: r.isDiscarded,
        isExplosion: r.isExplosion,
      })),
      netSuccesses: check.netSuccesses,
      outcomeLabel: check.outcomeLabel,
      outcomeTone: check.netSuccesses >= 1 ? 'emerald' : check.netSuccesses === 0 ? 'slate' : 'rose',
      details: `${check.skillLabel} + ${check.modifierLabel} · Dif ${check.difficulty} · P=${estimate.validatedStepsCount}`,
    });
  };

  const handleSimulate = () => {
    setExecutionError('');
    setStatusNotice('');
    setCompromisedStepIndex(null);
    const sim = resolveSpellExecution({
      config,
      characterData,
      simulated: true,
    });
    setResult(sim);
    setStatusNotice('Simulação concluída: nenhum recurso foi debitado e nada foi publicado.');
  };

  const handleExecuteReal = () => {
    if (executingRef.current) return;
    setExecutionError('');
    setStatusNotice('');
    setCompromisedStepIndex(null);
    executingRef.current = true;
    try {
      const execResult = resolveSpellExecution({
        config,
        characterData,
        simulated: false,
      });
      setResult(execResult);
      if (execResult.executionSucceeded) {
        updateConfig({
          efficiencyOriginal: execResult.efficiencyOriginal,
          efficiencyCurrent: execResult.efficiencyCurrent,
        });
      }

      if (execResult.castCheck) publishSkillStepToBucket(execResult.castCheck);
      if (execResult.hitCheck) publishSkillStepToBucket(execResult.hitCheck);
      if (execResult.resistedCheck) publishSkillStepToBucket(execResult.resistedCheck);

      setStatusNotice(
        execResult.executionSucceeded
          ? `Execução registrada (Eficiência inicial ${execResult.efficiencyOriginal}). Nenhum recurso foi debitado sem sua confirmação explícita.`
          : 'Execução falhou e foi registrada: testes posteriores e dano automático não ocorreram.',
      );
    } finally {
      setTimeout(() => {
        executingRef.current = false;
      }, 250);
    }
  };

  const handleConfirmAtmaSpend = () => {
    if (!onSpendAtma || !canEditCharacter) {
      setExecutionError('Edição da ficha bloqueada ou callback de Atma indisponível.');
      return;
    }
    const actionExecutionId = `spell-atma-${config.id}-${crypto.randomUUID()}`;
    const res = onSpendAtma(atmaAllocations, actionExecutionId);
    if (!res.ok) {
      setExecutionError(res.error || 'Falha ao debitar Atma.');
      return;
    }
    const spentSum = Object.values(atmaAllocations).reduce((acc, v) => acc + Math.max(0, v || 0), 0);
    updateConfig({
      executedActionIds: [...(config.executedActionIds || []), actionExecutionId],
      atmaAllocation: Object.fromEntries(
        Object.entries(atmaAllocations).map(([k, v]) => [k, v || 0]),
      ),
    });
    setStatusNotice(`Débito explícito confirmado (${spentSum} Atma).`);
  };

  const handleConvertAlmaToAtma = () => {
    if (!onRecoverAlma || !canEditCharacter) {
      setExecutionError('Edição da ficha bloqueada ou callback de Alma indisponível.');
      return;
    }
    const res = onRecoverAlma(almaSpendAmount, almaDistribution);
    if (!res.ok) {
      setExecutionError(res.error || 'Falha ao converter Alma em Atma.');
      return;
    }
    setStatusNotice(
      `Conversão concluída: ${almaSpendAmount} Alma → ${almaSpendAmount * cfg.almaToAtmaRatio} Atma recuperados dentro do teto de cada pool.`,
    );
  };

  const handleHandoffToDamage = () => {
    if (!onOpenDamageRoller) return;
    const formulaOverride =
      result?.executionSucceeded && result.resolvedDamageFormula
        ? result.resolvedDamageFormula
        : undefined;
    const req = buildCleanSpellDamageHandoffRequest(config, estimate, formulaOverride);
    if (!req) return;
    onOpenDamageRoller(req);
  };

  const hasAnyFailure = Boolean(
    result &&
      ((result.castCheck && result.castCheck.netSuccesses < 1) ||
        (result.hitCheck && result.hitCheck.netSuccesses < 1) ||
        (result.resistedCheck && result.resistedCheck.netSuccesses < 1)),
  );

  const selectedFailurePhase =
    compromisedStepIndex !== null
      ? classifyStepFailurePosition(compromisedStepIndex, config.steps.length)
      : null;

  const damageButtonFormula =
    (result?.executionSucceeded && result.resolvedDamageFormula) ||
    config.damageFormula.trim() ||
    estimate.baseOffensiveDamageFormula;

  const preHitRefinementStages = Math.floor(
    Math.max(0, config.refinements?.damageSuccesses || 0) / 2,
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      theme="violet"
      maxWidth="4xl"
      placement="center"
      title="Calculadora de Magia por Passos (V5)"
      subtitle="Intenção, editor de ordens sobre o Fluxo, Atma/Alma, refinamentos e execução única"
      icon={<Wand2 size={20} className="text-fuchsia-300" />}
      anchors={[
        { id: 'spell-calc-origin', label: 'Identificação & Escopo' },
        { id: 'spell-calc-steps', label: 'Editor de Passos' },
        { id: 'spell-calc-balance', label: 'V5, Atma & Custos' },
        { id: 'spell-calc-resolution', label: 'Execução, Acerto & Dano' },
      ]}
    >
      <div className="flex flex-col gap-5 text-xs">
        {/* Barra superior de contexto + consulta passiva de Mana extra */}
        <div className="rounded-xl border border-violet-400/25 bg-violet-950/20 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-violet-200/90">
          <span>
            Rascunhos locais em <code className="font-mono">localStorage</code>. Nenhum débito de Atma ou alteração automática de dano acontece sem ação explícita.
          </span>
          <ExtraManaLookupButton defaultUseFilter="Magia/Passos" />
        </div>

        {config.isLegacyPcDraft && (
          <div className="rounded-xl border border-amber-400/45 bg-amber-950/30 px-3.5 py-2.5 flex items-start gap-2 text-[11px] text-amber-100">
            <AlertTriangle size={14} className="shrink-0 mt-0.5 text-amber-300" />
            <span>
              {config.legacyNotice ||
                'Rascunho legado sem passos estruturados: revise os passos V5 e confirme a sequência antes de conjurar.'}
            </span>
          </div>
        )}

        {/* Seção 1: Identificação, Intenção & Escopo */}
        <section id="spell-calc-origin" className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-[11px] uppercase tracking-wider font-bold text-fuchsia-300">
              1. Origem, Intenção & Escopo
            </h4>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleSaveConfig}
                className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/40 text-violet-200 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Save size={12} />
                <span>Salvar local</span>
              </button>
              {onSaveAbilityToGrimoire && (
                <button
                  type="button"
                  onClick={handleSaveCopyToGrimoire}
                  disabled={!canEditCharacter}
                  className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 disabled:opacity-45 border border-emerald-400/40 text-emerald-100 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <BookPlus size={12} />
                  <span>Salvar cópia no Grimório</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-white/75 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw size={12} />
                <span>Limpar</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Carregar habilidade da ficha (não sobrescreve a original)
              </label>
              <select
                aria-label="Selecionar habilidade cadastrada"
                value={selectedAbilityId}
                onChange={(e) => handleLoadAbility(e.target.value)}
                className={fieldClass}
              >
                <option value="">— Sequência improvisada —</option>
                {abilities.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}{a.cost ? ` (${a.cost})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Sequências salvas localmente ({savedConfigs.length})
              </label>
              <div className="flex items-center gap-1.5">
                <select
                  aria-label="Selecionar configuração salva"
                  value=""
                  onChange={(e) => {
                    const found = savedConfigs.find((c) => c.id === e.target.value);
                    if (found) {
                      setConfig({
                        ...createDefaultSpellConfig(characterData),
                        ...found,
                        steps: found.steps || [],
                      });
                      setResult(null);
                      setCompromisedStepIndex(null);
                      setStatusNotice(`Sequência "${found.name}" carregada.`);
                    }
                  }}
                  className={fieldClass}
                >
                  <option value="">Abrir sequência salva...</option>
                  {savedConfigs.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} · {(c.steps || []).length} passo(s)
                    </option>
                  ))}
                </select>
                {savedConfigs.some((c) => c.id === config.id) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSavedConfigs(deleteSavedSpellConfig(config.id));
                      setStatusNotice('Sequência removida da lista local.');
                    }}
                    title="Excluir configuração salva"
                    className="size-9 shrink-0 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/35 text-rose-300 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Nome da magia
              </label>
              <input
                type="text"
                placeholder="Ex: Lança de gelo"
                value={config.name}
                onChange={(e) => updateConfig({ name: e.target.value })}
                className={fieldClass}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Conjurador
              </label>
              <input
                type="text"
                placeholder="Nome do conjurador"
                value={config.casterName}
                onChange={(e) => updateConfig({ casterName: e.target.value })}
                className={fieldClass}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Paradigma ou Tradição
              </label>
              <input
                type="text"
                placeholder="Ex: Arcanismo Geométrico"
                value={config.paradigm}
                onChange={(e) => updateConfig({ paradigm: e.target.value })}
                className={fieldClass}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Domínio & Fluxo
              </label>
              <div className="flex items-center gap-1.5">
                <select
                  aria-label="Domínio utilizado"
                  value={config.domainKey}
                  onChange={(e) =>
                    updateConfig({ domainKey: e.target.value as SpellConfig['domainKey'] })
                  }
                  className={fieldClass}
                >
                  {SPELL_DOMAIN_OPTIONS.map((d) => (
                    <option key={d.key} value={d.key}>
                      {d.label} ({characterData?.domains?.[d.key] ?? 0})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  aria-label="Fluxo para execução"
                  title="Fluxo (deixe vazio para usar o Fluxo da ficha)"
                  placeholder={`F:${characterData?.spiritus?.fluxo ?? 0}`}
                  value={config.fluxoOverride ?? ''}
                  onChange={(e) => {
                    const raw = e.target.value.trim();
                    updateConfig({
                      fluxoOverride: raw === '' ? null : Math.trunc(Number(raw) || 0),
                    });
                  }}
                  className="w-16 bg-black/55 border border-white/15 rounded-xl px-2 py-2 font-mono text-xs text-center text-cyan-200"
                />
              </div>
            </div>
          </div>

          {/* Substituição de Domínio por Paradigma + Manifestação Ofensiva */}
          <div className="rounded-xl border border-white/10 bg-black/35 p-3 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
            <label className="sm:col-span-4 inline-flex items-center gap-2 text-[11px] text-fuchsia-200 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(config.paradigmSubstitution?.active)}
                onChange={(e) =>
                  updateConfig({
                    paradigmSubstitution: {
                      skillKey: config.paradigmSubstitution?.skillKey || 'courage',
                      label: config.paradigmSubstitution?.label || 'Coragem',
                      justification: config.paradigmSubstitution?.justification || '',
                      active: e.target.checked,
                    },
                  })
                }
                className="size-4 accent-fuchsia-400"
              />
              <span>Substituir Domínio por Paradigma</span>
            </label>

            {config.paradigmSubstitution?.active ? (
              <>
                <select
                  aria-label="Personalidade de paradigma"
                  value={config.paradigmSubstitution.skillKey}
                  onChange={(e) => {
                    const found = PARADIGM_PERSONALITY_SKILLS.find((s) => s.key === e.target.value);
                    updateConfig({
                      paradigmSubstitution: {
                        ...config.paradigmSubstitution!,
                        skillKey: e.target.value,
                        label: found?.label || e.target.value,
                      },
                    });
                  }}
                  className={`${fieldClass} sm:col-span-3`}
                >
                  {PARADIGM_PERSONALITY_SKILLS.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Justificativa narrativa/doutrinária obrigatória"
                  value={config.paradigmSubstitution.justification}
                  onChange={(e) =>
                    updateConfig({
                      paradigmSubstitution: {
                        ...config.paradigmSubstitution!,
                        justification: e.target.value,
                      },
                    })
                  }
                  className={`${fieldClass} sm:col-span-5`}
                />
              </>
            ) : (
              <label className="sm:col-span-8 inline-flex items-center gap-2 text-[11px] text-amber-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(config.isOffensiveManifestation)}
                  onChange={(e) => updateConfig({ isOffensiveManifestation: e.target.checked })}
                  className="size-4 accent-amber-400"
                />
                <span>
                  Manifestação ofensiva convencional (referência <code className="font-mono">1d6</code> em P ≥ 3 estrutural quando sem dano próprio)
                </span>
              </label>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Intenção do jogador
              </label>
              <textarea
                rows={2}
                placeholder="O que a magia pretende realizar na cena..."
                value={config.intention}
                onChange={(e) => updateConfig({ intention: e.target.value })}
                className={`${fieldClass} resize-y`}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Como o personagem compreende o fenômeno
              </label>
              <textarea
                rows={2}
                placeholder="Explicação técnica, simbólica ou elemental do fenômeno..."
                value={config.comprehensionExplanation}
                onChange={(e) => updateConfig({ comprehensionExplanation: e.target.value })}
                className={`${fieldClass} resize-y`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Fonte do recurso / energia
              </label>
              <input
                type="text"
                placeholder="Ex: Foco pessoal, água do rio, vela consagrada"
                value={config.energySourceDescription}
                onChange={(e) => updateConfig({ energySourceDescription: e.target.value })}
                className={fieldClass}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Alcance (metros / distância)
              </label>
              <input
                type="text"
                placeholder="Ex: Curto (12 m)"
                value={config.rangeMeters}
                onChange={(e) => updateConfig({ rangeMeters: e.target.value })}
                className={fieldClass}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Área ou Alvos
              </label>
              <input
                type="text"
                placeholder="Ex: 1 alvo, cone de 4 m"
                value={config.targetsDescription}
                onChange={(e) => updateConfig({ targetsDescription: e.target.value })}
                className={fieldClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Duração
              </label>
              <input
                type="text"
                placeholder="Ex: Instantânea, 3 turnos, Cena"
                value={config.durationDescription}
                onChange={(e) => updateConfig({ durationDescription: e.target.value })}
                className={fieldClass}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Magnitude / Escala (independente dos passos)
              </label>
              <input
                type="text"
                placeholder="Ex: Pedra pequena vs montanha (arbitragem)"
                value={config.magnitude}
                onChange={(e) => updateConfig({ magnitude: e.target.value })}
                className={fieldClass}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Condições do ambiente
              </label>
              <input
                type="text"
                placeholder="Ex: Chuva forte, câmara seca, ventania"
                value={config.environmentConditions}
                onChange={(e) => updateConfig({ environmentConditions: e.target.value })}
                className={fieldClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Limitações
              </label>
              <input
                type="text"
                placeholder="Ex: Exige linha de visão e água pré-existente"
                value={config.limitations}
                onChange={(e) => updateConfig({ limitations: e.target.value })}
                className={fieldClass}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Efeito esperado (quando não for apenas dano)
              </label>
              <input
                type="text"
                placeholder="Descrição do efeito mecânico/narrativo"
                value={config.effectDescription}
                onChange={(e) => updateConfig({ effectDescription: e.target.value })}
                className={fieldClass}
              />
            </div>
          </div>
        </section>

        {/* Seção 2: Editor de Passos */}
        <section id="spell-calc-steps" className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-[11px] uppercase tracking-wider font-bold text-cyan-300">
                2. Editor de Passos (Ordens sobre o Fluxo)
              </h4>
              <p className="text-[11px] text-white/55">
                Operações inatas dispensadas reduzem P pago mas preservam a estrutura declarada. Escala/magnitude é julgada separadamente.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 font-mono tabular-nums text-xs">
              <span className="font-bold text-cyan-200 border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 rounded-xl">
                P pago = {estimate.validatedStepsCount}
              </span>
              {estimate.innateDispensedCount > 0 && (
                <span className="text-emerald-200 border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-1 rounded-xl">
                  P estrutural = {estimate.structuralStepsCount} ({estimate.innateDispensedCount} inata)
                </span>
              )}
            </div>
          </div>

          <SpellStepEditor
            steps={config.steps}
            onChange={(steps) => updateConfig({ steps })}
            accent="violet"
            showCompoundOverride
            masterCompoundCountOverride={config.masterCompoundCountOverride}
            compoundTechniqueJustification={config.compoundTechniqueJustification}
            compoundOverrideNeedsJustification={estimate.compoundOverrideNeedsJustification}
            onChangeCompoundOverride={(count, justification) =>
              updateConfig({
                masterCompoundCountOverride: count,
                compoundTechniqueJustification: justification,
              })
            }
            compromisedStepIndex={compromisedStepIndex}
            onSelectCompromisedStep={setCompromisedStepIndex}
          />

          {estimate.pendingConditions.length > 0 && (
            <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-100 flex items-start gap-2">
              <AlertTriangle size={14} className="shrink-0 mt-0.5 text-amber-300" />
              <div>
                <strong>Condição necessária pendente em {estimate.pendingConditions.length} passo(s):</strong>{' '}
                o conjurador precisa satisfazer o requisito no ambiente antes de validar.
              </div>
            </div>
          )}

          {estimate.hasThrowVerb && estimate.hasSeparateHitResolution && (
            <div className="rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-100">
              Aviso de mesa: há um passo de lançamento/arremesso e um teste de Acerto separado ativo. Não duplique o passo &quot;arremessar&quot; se ele já estiver representado no teste de acerto.
            </div>
          )}
        </section>

        {/* Seção 3: Leis V5, Perícias Auxiliares & Atma/Alma */}
        <section id="spell-calc-balance" className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-[11px] uppercase tracking-wider font-bold text-amber-300">
                3. Cálculo V5, Perícias Auxiliares & Custos de Atma
              </h4>
              <p className="text-[11px] text-white/55">
                DIF = 3 + 2P + M · Tempo = 3 + P AP · Atma = P livres + {estimate.suggestedSpecificAtmaTotal} específico(s) · Execução = Domínio d10 + Fluxo.
              </p>
            </div>
            <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded border border-emerald-400/35 bg-emerald-500/10 text-emerald-200">
              Regra V5 Consolidada
            </span>
          </div>

          {estimate.allDispensedNeedsGmArbitration ? (
            <div className="rounded-xl border border-amber-400/35 bg-amber-950/20 px-3 py-2.5 text-xs text-amber-200">
              Todos os passos estão dispensados por operação inata (P pago = 0). Arbitre manualmente DIF/AP/Atma reais ou reabilite ao menos 1 operação paga.
            </div>
          ) : estimate.incomplete ? (
            <div className="rounded-xl border border-amber-400/35 bg-amber-950/20 px-3 py-2.5 text-xs text-amber-200">
              Montagem incompleta: adicione ao menos 1 passo no editor acima para calcular DIF, AP e Atma sugeridos.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-black/45 border border-white/10 rounded-xl p-3 font-mono tabular-nums">
              <div>
                <span className="text-[10px] text-white/45 block uppercase">DIF Sugerida</span>
                <strong className="text-base text-amber-200">
                  {estimate.suggestedDifficulty}
                </strong>
                <span className="text-[10px] text-white/50 block">
                  3 + 2 × {estimate.validatedStepsCount} {estimate.difficultyAdjustment >= 0 ? '+' : ''}
                  {estimate.difficultyAdjustment}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-white/45 block uppercase">Tempo Sugerido</span>
                <strong className="text-base text-cyan-200">{estimate.suggestedAp} AP</strong>
                <span className="text-[10px] text-white/50 block">
                  3 + {estimate.validatedStepsCount}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-white/45 block uppercase">Atma Sugerido</span>
                <strong className="text-base text-fuchsia-200">{estimate.suggestedMana}</strong>
                <span className="text-[10px] text-white/50 block">
                  {estimate.suggestedFreeAtma} livre + {estimate.suggestedSpecificAtmaTotal} esp.
                </span>
              </div>
              <div>
                <span className="text-[10px] text-white/45 block uppercase">Execução</span>
                <strong className="text-base text-emerald-200">
                  {estimate.executionDiceCount}d10 + {estimate.fluxoValue}
                </strong>
                <span className="text-[10px] text-white/50 block">
                  {estimate.domainLabel} ({estimate.domainValue}) + Fluxo
                </span>
              </div>
            </div>
          )}

          {/* Perícias Auxiliares de Preparo (Magia = +1 específico cada) */}
          <div className="rounded-xl border border-white/10 bg-black/35 p-3 flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10px] uppercase tracking-wider font-bold text-cyan-200">
                Perícias Auxiliares de Preparo (+1 Atma específico cada em Magia)
              </span>
              <button
                type="button"
                onClick={() =>
                  updateConfig({
                    auxPrepSkills: [
                      ...(config.auxPrepSkills || []),
                      {
                        id: `aux-${crypto.randomUUID()}`,
                        label: '',
                        focus: 'foco',
                        applied: true,
                      },
                    ],
                  })
                }
                className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-100 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Plus size={12} />
                <span>Adicionar Perícia Auxiliar</span>
              </button>
            </div>
            {(config.auxPrepSkills || []).length === 0 ? (
              <p className="text-[11px] text-white/50">
                Nenhuma perícia auxiliar adicional aplicada (Foco / Vigor / Graça).
              </p>
            ) : (
              <div className="flex flex-col gap-1.5">
                {(config.auxPrepSkills || []).map((aux) => (
                  <div key={aux.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Ex: Geometria Sagrada, Alquimia..."
                      value={aux.label}
                      onChange={(e) =>
                        updateConfig({
                          auxPrepSkills: (config.auxPrepSkills || []).map((item) =>
                            item.id === aux.id ? { ...item, label: e.target.value } : item,
                          ),
                        })
                      }
                      className={`${fieldClass} sm:col-span-6`}
                    />
                    <select
                      value={aux.focus}
                      onChange={(e) =>
                        updateConfig({
                          auxPrepSkills: (config.auxPrepSkills || []).map((item) =>
                            item.id === aux.id
                              ? { ...item, focus: e.target.value as SpellAuxPrepFocus }
                              : item,
                          ),
                        })
                      }
                      className={`${fieldClass} sm:col-span-3`}
                    >
                      <option value="foco">Mental → +1 Foco</option>
                      <option value="vigor">Físico → +1 Vigor</option>
                      <option value="graca">Social → +1 Graça</option>
                    </select>
                    <label className="sm:col-span-2 inline-flex items-center gap-1.5 text-[11px] text-white/80 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={aux.applied}
                        onChange={(e) =>
                          updateConfig({
                            auxPrepSkills: (config.auxPrepSkills || []).map((item) =>
                              item.id === aux.id ? { ...item, applied: e.target.checked } : item,
                            ),
                          })
                        }
                        className="size-4 accent-cyan-400"
                      />
                      <span>Aplicar</span>
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        updateConfig({
                          auxPrepSkills: (config.auxPrepSkills || []).filter((x) => x.id !== aux.id),
                        })
                      }
                      className="sm:col-span-1 px-2 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 text-[10px] cursor-pointer"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Comparação com habilidade cadastrada na ficha */}
          {(config.sourceAbilityId || config.registeredAbilityCost) && (
            <div className="rounded-xl border border-emerald-400/25 bg-emerald-950/15 p-3 flex flex-col gap-1 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-emerald-200">
                  Custo original preservado da ficha
                </span>
                <span className="font-mono text-emerald-100">
                  {config.registeredAbilityCost || 'Sem custo textual'}
                  {config.registeredAbilityDifficulty !== null &&
                  config.registeredAbilityDifficulty !== undefined
                    ? ` · Dif ${config.registeredAbilityDifficulty}`
                    : ''}
                </span>
              </div>
              {!estimate.incomplete && (
                <div className="text-[11px] font-mono tabular-nums text-white/75 flex flex-wrap gap-3">
                  {estimate.diffVsRegistered.manaDelta !== null && (
                    <span>
                      Diferença Atma (estimativa − ficha):{' '}
                      {estimate.diffVsRegistered.manaDelta >= 0 ? '+' : ''}
                      {estimate.diffVsRegistered.manaDelta}
                    </span>
                  )}
                  {estimate.diffVsRegistered.apDelta !== null && (
                    <span>
                      Diferença AP: {estimate.diffVsRegistered.apDelta >= 0 ? '+' : ''}
                      {estimate.diffVsRegistered.apDelta}
                    </span>
                  )}
                  {estimate.diffVsRegistered.difficultyDelta !== null && (
                    <span>
                      Diferença DIF: {estimate.diffVsRegistered.difficultyDelta >= 0 ? '+' : ''}
                      {estimate.diffVsRegistered.difficultyDelta}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Valores reais editáveis + M */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-amber-300 font-semibold">
                Ajuste DIF do Mestre (M)
              </label>
              <input
                type="number"
                value={config.difficultyAdjustment}
                onChange={(e) =>
                  updateConfig({ difficultyAdjustment: Math.trunc(Number(e.target.value) || 0) })
                }
                className={`${fieldClass} font-mono tabular-nums`}
              />
            </div>
            <NullableNumberInput
              label="DIF Real (editável)"
              value={config.realDifficulty}
              onChange={(v) => updateConfig({ realDifficulty: v })}
              placeholder={
                estimate.suggestedDifficulty !== null
                  ? `Sug. ${estimate.suggestedDifficulty}`
                  : 'Pendente'
              }
            />
            <NullableNumberInput
              label="Tempo Real (AP)"
              value={config.realApCost}
              onChange={(v) => updateConfig({ realApCost: v })}
              placeholder={
                estimate.suggestedAp !== null ? `Sug. ${estimate.suggestedAp}` : 'Pendente'
              }
            />
            <NullableNumberInput
              label="Atma Real (referência)"
              value={config.realManaCost}
              onChange={(v) => updateConfig({ realManaCost: v })}
              placeholder={
                estimate.suggestedMana !== null ? `Sug. ${estimate.suggestedMana}` : 'Pendente'
              }
            />
          </div>

          {/* Painel colapsável de Gasto Explícito de Atma & Conversão Alma -> Atma (1:3) */}
          {characterData && (
            <div className="rounded-xl border border-fuchsia-400/25 bg-black/40">
              <button
                type="button"
                onClick={() => setShowAtmaPanel((v) => !v)}
                className="w-full px-3 py-2.5 flex items-center justify-between text-[11px] font-bold text-fuchsia-200 hover:text-white cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <Coins size={13} />
                  <span>Gasto Explícito de Atma & Conversão Alma → Atma (1 Alma = 3 Atma)</span>
                </span>
                {showAtmaPanel ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
              {showAtmaPanel && (
                <div className="px-3 pb-3 pt-2 border-t border-white/10 flex flex-col gap-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2">
                    {poolSnapshots
                      .filter((s) => s.key !== 'alma')
                      .map((snap) => (
                        <div key={snap.key} className="rounded-lg border border-white/10 bg-black/45 p-2 flex flex-col gap-1">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="font-semibold text-white/80">{snap.shortLabel}</span>
                            <span className="font-mono text-cyan-200">
                              {snap.current}/{snap.max}
                            </span>
                          </div>
                          <input
                            type="number"
                            min={0}
                            max={snap.current}
                            value={atmaAllocations[snap.key as SpendableAtmaPoolKey] ?? 0}
                            onChange={(e) =>
                              setAtmaAllocations((prev) => ({
                                ...prev,
                                [snap.key]: Math.max(0, Math.trunc(Number(e.target.value) || 0)),
                              }))
                            }
                            aria-label={`Gastar ${snap.shortLabel}`}
                            className="w-full bg-black/60 border border-white/15 rounded px-2 py-1 font-mono text-xs text-white"
                          />
                        </div>
                      ))}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-white/60 font-mono">
                      Meta V5: {estimate.suggestedFreeAtma ?? 0} livre(s) + Foco({estimate.auxPrepSpecificCosts.foco}) / Vigor({estimate.auxPrepSpecificCosts.vigor}) / Graça({estimate.auxPrepSpecificCosts.graca})
                    </span>
                    <button
                      type="button"
                      disabled={!canEditCharacter || !onSpendAtma}
                      onClick={handleConfirmAtmaSpend}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-500/30 disabled:opacity-40 border border-fuchsia-400/45 text-fuchsia-100 font-bold text-xs cursor-pointer"
                    >
                      Confirmar Gasto de Atma (Idempotente)
                    </button>
                  </div>

                  {/* Conversão Alma -> Atma */}
                  <div className="border-t border-white/10 pt-2.5 flex flex-col gap-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-amber-200">
                        Conversão Alma → Atma (1 Alma = {cfg.almaToAtmaRatio} Atma, nunca multiplica gasto da ação)
                      </span>
                      <span className="font-mono text-[11px] text-amber-300">
                        Alma atual: {poolSnapshots.find((s) => s.key === 'alma')?.current ?? 0}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-end">
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-white/55">Qtd Alma</label>
                        <input
                          type="number"
                          min={1}
                          value={almaSpendAmount}
                          onChange={(e) => setAlmaSpendAmount(Math.max(1, Math.trunc(Number(e.target.value) || 1)))}
                          className={`${fieldClass} font-mono`}
                        />
                      </div>
                      {(['foco', 'vigor', 'graca', 'fogo'] as SpendableAtmaPoolKey[]).map((k) => {
                        const snap = poolSnapshots.find((s) => s.key === k);
                        return (
                          <div key={k} className="flex flex-col gap-1">
                            <label className="text-[10px] text-white/55">
                              +{snap?.shortLabel || k} (gasto {snap?.spent ?? 0})
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={almaDistribution[k] ?? 0}
                              onChange={(e) =>
                                setAlmaDistribution((prev) => ({
                                  ...prev,
                                  [k]: Math.max(0, Math.trunc(Number(e.target.value) || 0)),
                                }))
                              }
                              className={`${fieldClass} font-mono`}
                            />
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={!canEditCharacter || !onRecoverAlma}
                        onClick={handleConvertAlmaToAtma}
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-40 border border-amber-400/45 text-amber-100 font-bold text-xs cursor-pointer"
                      >
                        Converter {almaSpendAmount} Alma em até {almaSpendAmount * cfg.almaToAtmaRatio} Atma
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Referência histórica opcional: Pontos de Complexidade */}
          <div className="rounded-xl border border-white/10 bg-black/35">
            <button
              type="button"
              onClick={() => setShowHistoricalPc((v) => !v)}
              className="w-full px-3 py-2 flex items-center justify-between text-[11px] font-semibold text-white/75 hover:text-white cursor-pointer"
            >
              <span>
                Referência histórica opcional: Pontos de Complexidade ({complexity.totalPc} PC — sem conversão automática)
              </span>
              {showHistoricalPc ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            {showHistoricalPc && (
              <div className="px-3 pb-3 pt-1 border-t border-white/10 grid grid-cols-2 sm:grid-cols-3 gap-2">
                <select
                  aria-label="Potência PC"
                  value={config.potency}
                  onChange={(e) => updateConfig({ potency: e.target.value as SpellConfig['potency'] })}
                  className={fieldClass}
                >
                  {ARQUITETO_POTENCY_OPTIONS.map((o) => (
                    <option key={o.key} value={o.key}>{o.label} (+{o.pc} PC)</option>
                  ))}
                </select>
                <select
                  aria-label="Alvos PC"
                  value={config.targetsArea}
                  onChange={(e) =>
                    updateConfig({ targetsArea: e.target.value as SpellConfig['targetsArea'] })
                  }
                  className={fieldClass}
                >
                  {ARQUITETO_TARGETS_OPTIONS.map((o) => (
                    <option key={o.key} value={o.key}>{o.label} (+{o.pc} PC)</option>
                  ))}
                </select>
                <select
                  aria-label="Duração PC"
                  value={config.duration}
                  onChange={(e) =>
                    updateConfig({ duration: e.target.value as SpellConfig['duration'] })
                  }
                  className={fieldClass}
                >
                  {ARQUITETO_DURATION_OPTIONS.map((o) => (
                    <option key={o.key} value={o.key}>{o.label} (+{o.pc} PC)</option>
                  ))}
                </select>
                <select
                  aria-label="Alcance PC"
                  value={config.range}
                  onChange={(e) => updateConfig({ range: e.target.value as SpellConfig['range'] })}
                  className={fieldClass}
                >
                  {ARQUITETO_RANGE_OPTIONS.map((o) => (
                    <option key={o.key} value={o.key}>{o.label} (+{o.pc} PC)</option>
                  ))}
                </select>
                <select
                  aria-label="Natureza PC"
                  value={config.nature}
                  onChange={(e) => updateConfig({ nature: e.target.value as SpellConfig['nature'] })}
                  className={fieldClass}
                >
                  {ARQUITETO_NATURE_OPTIONS.map((o) => (
                    <option key={o.key} value={o.key}>{o.label} (+{o.pc} PC)</option>
                  ))}
                </select>
                <input
                  type="number"
                  aria-label="Ajuste GM PC"
                  value={config.gmPcAdjustment}
                  onChange={(e) =>
                    updateConfig({ gmPcAdjustment: Math.trunc(Number(e.target.value) || 0) })
                  }
                  className={`${fieldClass} font-mono text-amber-200`}
                />
              </div>
            )}
          </div>
        </section>

        {/* Seção 4: Execução Única, Refinamentos, Acerto/Deflexão & Dano */}
        <section id="spell-calc-resolution" className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-[11px] uppercase tracking-wider font-bold text-emerald-300">
              4. Execução, Refinamentos, Deflexão & Dano
            </h4>
            <ExtraManaLookupButton defaultUseFilter="Magia/Passos" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {RESOLUTION_MODES.map((m) => {
              const active = config.resolutionMode === m.key;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => updateConfig({ resolutionMode: m.key })}
                  aria-pressed={active}
                  className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-fuchsia-400/60 bg-fuchsia-500/20 text-fuchsia-100'
                      : 'border-white/10 bg-white/[0.03] text-white/70 hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="font-bold text-xs">{m.label}</div>
                  <div className="text-[10px] opacity-70">{m.hint}</div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-black/35 border border-white/10 rounded-xl p-3">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/55 font-semibold">
                Modificador circunstancial
              </label>
              <input
                type="number"
                value={config.circumstantialModifier}
                onChange={(e) =>
                  updateConfig({
                    circumstantialModifier: Math.trunc(Number(e.target.value) || 0),
                  })
                }
                className={`${fieldClass} font-mono tabular-nums`}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/55 font-semibold">
                Condição de Rolagem
              </label>
              <select
                value={config.rollCondition}
                onChange={(e) =>
                  updateConfig({ rollCondition: e.target.value as ModifierCondition })
                }
                className={fieldClass}
              >
                <option value="normal">Normal</option>
                <option value="vantagem">Vantagem (+1d descarta menor)</option>
                <option value="desvantagem">Desvantagem (+1d descarta maior)</option>
              </select>
            </div>

            <div className="flex flex-col justify-center font-mono text-[11px] text-white/75 px-1">
              <span>
                Execução única: <strong>{estimate.executionDiceCount}d10</strong> ({estimate.domainLabel}) +{' '}
                <strong>Fluxo {estimate.fluxoValue}</strong>
              </span>
              <span className="text-white/50">
                Alvo: DIF {formatPendingNumber(config.realDifficulty ?? estimate.suggestedDifficulty)}
              </span>
            </div>
          </div>

          {/* Refinamentos declarados ANTES do acerto */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-black/35 border border-violet-400/20 rounded-xl p-3">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-violet-200 font-semibold">
                Sucessos alocados em Refinar Dano (2:1)
              </label>
              <input
                type="number"
                min={0}
                value={config.refinements?.damageSuccesses ?? 0}
                onChange={(e) =>
                  updateConfig({
                    refinements: {
                      damageSuccesses: Math.max(0, Math.trunc(Number(e.target.value) || 0)),
                      selectedDiceOption: config.refinements?.selectedDiceOption,
                      notes: config.refinements?.notes || [],
                    },
                  })
                }
                className={`${fieldClass} font-mono tabular-nums`}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-violet-200 font-semibold">
                Dado escolhido em equivalência (ex.: 4d6 / 2d12)
              </label>
              <input
                type="text"
                placeholder="Opcional (ex.: 4d6, 2d12)"
                value={config.refinements?.selectedDiceOption ?? ''}
                onChange={(e) =>
                  updateConfig({
                    refinements: {
                      damageSuccesses: config.refinements?.damageSuccesses ?? 0,
                      selectedDiceOption: e.target.value,
                      notes: config.refinements?.notes || [],
                    },
                  })
                }
                className={`${fieldClass} font-mono`}
              />
            </div>
            <div className="flex flex-col justify-center font-mono text-[11px] text-white/75 px-1">
              <span>Refino pré-acerto: +{preHitRefinementStages} estágio(s)</span>
              <span className="text-amber-300">Amplificar: +{estimate.amplificarCount} estágio(s)</span>
            </div>
          </div>

          {(config.resolutionMode === 'hit' || config.resolutionMode === 'cast_and_hit') && (
            <div className="flex flex-col gap-2.5 bg-black/35 border border-white/10 rounded-xl p-3">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                    Atributo (Acerto)
                  </label>
                  <select
                    value={config.hitAttributeKey}
                    onChange={(e) => updateConfig({ hitAttributeKey: e.target.value })}
                    className={fieldClass}
                  >
                    {SPELL_ATTRIBUTE_OPTIONS.map((a) => (
                      <option key={a.key} value={a.key}>{a.label}</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                    Perícia (Acerto)
                  </label>
                  <select
                    value={config.hitSkillKey}
                    onChange={(e) => updateConfig({ hitSkillKey: e.target.value })}
                    className={fieldClass}
                  >
                    {skillCatalog.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label} ({s.value})
                      </option>
                    ))}
                  </select>
                </div>
                <NullableNumberInput
                  label="DIF do Acerto"
                  value={config.hitDifficulty}
                  onChange={(v) => updateConfig({ hitDifficulty: v })}
                />
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                    Acertos Defletidos (Esquiva/Aparo)
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="number"
                      min={0}
                      value={config.deflectionCancelledHits ?? 0}
                      onChange={(e) =>
                        updateConfig({
                          deflectionCancelledHits: Math.max(0, Math.trunc(Number(e.target.value) || 0)),
                        })
                      }
                      className={`${fieldClass} font-mono tabular-nums`}
                    />
                    <select
                      aria-label="Tipo de ataque na faixa 1"
                      value={config.hitAttackMode ?? 'magic'}
                      onChange={(e) => updateConfig({ hitAttackMode: e.target.value as HitAttackMode })}
                      className={fieldClass}
                    >
                      <option value="magic">Mágico</option>
                      <option value="physical">Físico</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Calculadora rápida DIF de acerto V5 */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2 border-t border-white/10 items-end">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-white/50">Vel_alvo</label>
                  <input
                    type="number"
                    value={targetVel}
                    onChange={(e) => setTargetVel(Math.trunc(Number(e.target.value) || 0))}
                    className={`${fieldClass} font-mono`}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-white/50">Combate_alvo</label>
                  <input
                    type="number"
                    value={targetCombat}
                    onChange={(e) => setTargetCombat(Math.trunc(Number(e.target.value) || 0))}
                    className={`${fieldClass} font-mono`}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-white/50">Porte (Atac − Alvo)</label>
                  <input
                    type="number"
                    value={targetSizeAdj}
                    onChange={(e) => setTargetSizeAdj(Math.trunc(Number(e.target.value) || 0))}
                    className={`${fieldClass} font-mono`}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-white/50">Cena (M)</label>
                  <input
                    type="number"
                    value={targetSceneAdj}
                    onChange={(e) => setTargetSceneAdj(Math.trunc(Number(e.target.value) || 0))}
                    className={`${fieldClass} font-mono`}
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateConfig({
                      hitDifficulty: computedV5HitDif,
                      targetDefense: {
                        targetVelocidade: targetVel,
                        targetCombat,
                        sizeAdjustment: targetSizeAdj,
                        sceneAdjustment: targetSceneAdj,
                      },
                    })
                  }
                  className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-100 font-bold text-[11px] cursor-pointer"
                >
                  Aplicar DIF {computedV5HitDif}
                </button>
              </div>
            </div>
          )}

          {config.resolutionMode === 'resisted' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-black/35 border border-white/10 rounded-xl p-3">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                  Resistência / Alvo
                </label>
                <input
                  type="text"
                  value={config.resistedLabel}
                  onChange={(e) => updateConfig({ resistedLabel: e.target.value })}
                  className={fieldClass}
                />
              </div>
              <NullableNumberInput
                label="DIF de Resistência (opcional)"
                value={config.resistedDifficulty}
                onChange={(v) => updateConfig({ resistedDifficulty: v })}
              />
            </div>
          )}

          {/* Fórmula de dano + Tipo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-black/35 border border-amber-400/25 rounded-xl p-3">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/55 font-semibold">
                Fórmula de Dano Base (cadastrada ou inata)
              </label>
              <input
                type="text"
                placeholder={
                  estimate.baseOffensiveDamageFormula
                    ? `Padrão V5: ${estimate.baseOffensiveDamageFormula}`
                    : 'Ex: 1d10+2 (opcional)'
                }
                value={config.damageFormula}
                onChange={(e) => updateConfig({ damageFormula: e.target.value })}
                className={`${fieldClass} font-mono`}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/55 font-semibold">
                Tipo de Dano
              </label>
              <input
                type="text"
                placeholder="Ex: gelo / fogo / arcano"
                value={config.damageType}
                onChange={(e) => updateConfig({ damageType: e.target.value })}
                className={fieldClass}
              />
            </div>
          </div>

          {/* Sustentação & Armazenamento */}
          <div className="rounded-xl border border-white/10 bg-black/35">
            <button
              type="button"
              onClick={() => setShowSustainedPanel((v) => !v)}
              className="w-full px-3 py-2 flex items-center justify-between text-[11px] font-semibold text-white/75 hover:text-white cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Shield size={13} className="text-cyan-300" />
                <span>
                  Ciclo, Sustentação & Armazenamento ({config.lifecycleStatus || 'rascunho'}
                  {config.efficiencyCurrent !== null && config.efficiencyCurrent !== undefined
                    ? ` · Eficiência atual ${config.efficiencyCurrent}`
                    : ''})
                </span>
              </span>
              {showSustainedPanel ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            {showSustainedPanel && (
              <div className="px-3 pb-3 pt-2 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={config.lifecycleStatus || 'rascunho'}
                  onChange={(e) =>
                    updateConfig({
                      lifecycleStatus: e.target.value as SpellConfig['lifecycleStatus'],
                    })
                  }
                  className={fieldClass}
                >
                  <option value="rascunho">Rascunho</option>
                  <option value="aprendida">Aprendida</option>
                  <option value="armazenada">Armazenada</option>
                  <option value="sustentada">Sustentada</option>
                  <option value="encerrada">Encerrada</option>
                </select>
                <input
                  type="text"
                  placeholder="Gatilho / Condição de disparo"
                  value={config.sustainedState?.trigger || ''}
                  onChange={(e) =>
                    updateConfig({
                      sustainedState: {
                        active: true,
                        validUntil: config.sustainedState?.validUntil || '',
                        trigger: e.target.value,
                        containerOwner: config.sustainedState?.containerOwner || '',
                        thirdPartyAuth: config.sustainedState?.thirdPartyAuth || '',
                        source: config.sustainedState?.source || '',
                        endCondition: config.sustainedState?.endCondition || '',
                        ruptureEffect: config.sustainedState?.ruptureEffect || '',
                      },
                    })
                  }
                  className={fieldClass}
                />
                <input
                  type="text"
                  placeholder="Validade / Fim"
                  value={config.sustainedState?.validUntil || ''}
                  onChange={(e) =>
                    updateConfig({
                      sustainedState: {
                        active: true,
                        validUntil: e.target.value,
                        trigger: config.sustainedState?.trigger || '',
                        containerOwner: config.sustainedState?.containerOwner || '',
                        thirdPartyAuth: config.sustainedState?.thirdPartyAuth || '',
                        source: config.sustainedState?.source || '',
                        endCondition: config.sustainedState?.endCondition || '',
                        ruptureEffect: config.sustainedState?.ruptureEffect || '',
                      },
                    })
                  }
                  className={fieldClass}
                />
              </div>
            )}
          </div>
        </section>

        {executionError && (
          <div role="alert" className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
            {executionError}
          </div>
        )}
        {statusNotice && (
          <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200 flex items-center gap-2">
            <CheckCircle2 size={14} className="shrink-0" />
            <span>{statusNotice}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSimulate}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-cyan-400/45 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles size={14} />
            <span>Simular</span>
          </button>

          <button
            type="button"
            onClick={handleExecuteReal}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-fuchsia-400/60 bg-fuchsia-500/20 hover:bg-fuchsia-500/30 text-fuchsia-100 font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
          >
            <Play size={14} />
            <span>Executar & Registrar</span>
          </button>

          {damageButtonFormula && onOpenDamageRoller && (!result || result.executionSucceeded) && (
            <button
              type="button"
              onClick={handleHandoffToDamage}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-amber-400/60 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
            >
              <Flame size={14} />
              <span>Encaminhar Dano ({damageButtonFormula})</span>
            </button>
          )}

          {onSendToRitual && (
            <button
              type="button"
              onClick={() => onSendToRitual(config)}
              className="min-h-[44px] px-3 py-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-white/85 font-semibold flex items-center gap-1.5 cursor-pointer ml-auto"
            >
              <Bookmark size={14} />
              <span>Abrir em Rituais</span>
            </button>
          )}
        </div>

        {/* Resultados e orientação de falha */}
        {result && (
          <div className="rounded-2xl border border-white/15 bg-black/50 p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold uppercase tracking-wider text-white">
                {result.simulated ? 'Resultado da Simulação (não publicado)' : 'Resultado Registrado'}
              </span>
              <span className="font-mono text-amber-300">
                {result.executionSucceeded && result.resolvedDamageFormula
                  ? `Dano V5: ${result.resolvedDamageFormula} (${result.finalDamageStages} estágio[s] · Mana extra: +${result.extraManaConsultiveStages})`
                  : result.preservedDamageFormula
                  ? `Base cadastrada: ${result.preservedDamageFormula}`
                  : ''}
              </span>
            </div>
            {result.executionSucceeded && result.efficiencyOriginal > 0 && (
              <div className="rounded-xl border border-cyan-400/25 bg-cyan-950/15 px-3 py-2 text-[11px] font-mono text-cyan-100 flex flex-wrap gap-3">
                <span>Eficiência inicial: {result.efficiencyOriginal}</span>
                <span>Eficiência atual: {result.efficiencyCurrent}</span>
                {result.postDeflectionHits !== null && (
                  <span>Acertos pós-deflexão: {result.postDeflectionHits}</span>
                )}
              </div>
            )}
            {result.hitTier && (
              <div className="rounded-xl border border-amber-400/30 bg-amber-950/20 px-3 py-2 text-xs text-amber-100">
                <strong>Faixa de Acerto:</strong> {result.hitTier.label}
              </div>
            )}
            {result.directEffectNote && (
              <p className="text-xs text-white/75">{result.directEffectNote}</p>
            )}
            {result.castCheck && <StepResultCard result={result.castCheck} />}
            {result.hitCheck && <StepResultCard result={result.hitCheck} />}
            {result.resistedCheck && <StepResultCard result={result.resistedCheck} />}

            {/* Painel de arbitragem de falha por etapa */}
            {(hasAnyFailure || selectedFailurePhase) && config.steps.length > 0 && (
              <div className="rounded-xl border border-rose-400/35 bg-rose-950/20 p-3 flex flex-col gap-2">
                <span className="text-[11px] uppercase tracking-wider font-bold text-rose-200">
                  Arbitragem de Falha por Etapa (sem dano ou condição automática)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {config.steps.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() =>
                        setCompromisedStepIndex(compromisedStepIndex === idx ? null : idx)
                      }
                      className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-xs cursor-pointer ${
                        compromisedStepIndex === idx
                          ? 'border-rose-400 bg-rose-500/30 text-rose-100 font-bold'
                          : 'border-white/15 bg-black/40 text-white/75 hover:bg-white/10'
                      }`}
                    >
                      #{idx + 1} {s.verb || 'Passo'}
                    </button>
                  ))}
                </div>
                {selectedFailurePhase && (
                  <div className="rounded-lg border border-white/10 bg-black/45 p-2.5 text-xs text-white/85 flex flex-col gap-1">
                    <strong className="text-rose-200">
                      {FAILURE_CONSEQUENCE_GUIDANCE[selectedFailurePhase].label}:{' '}
                      {FAILURE_CONSEQUENCE_GUIDANCE[selectedFailurePhase].summary}
                    </strong>
                    <span className="text-[11px] text-white/65">
                      {FAILURE_CONSEQUENCE_GUIDANCE[selectedFailurePhase].arbitrationNote}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};
