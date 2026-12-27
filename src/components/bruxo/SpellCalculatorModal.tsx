import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Dices,
  Flame,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { Modal } from '../ui/Modal';
import type { DiceRollerIdentity } from '../DiceRollerModal';
import { StorageApi } from '../../services/storageApi';
import type { Ability, CharacterData, ModifierCondition } from '../../types';
import { DICE_GROWTH_LEVELS } from '../../data/diceGrowth';
import { getBruxoConfig } from '../../utils/bruxoConfig';
import { getCharacterSkillCatalog } from '../../utils/combatTrackerHelpers';
import type { DiceRollRequest } from '../../utils/diceRollRequest';
import { getAllPoolSnapshots, type ManaPoolKey } from '../../utils/manaPools';
import {
  ARQUITETO_DURATION_OPTIONS,
  ARQUITETO_NATURE_OPTIONS,
  ARQUITETO_POTENCY_OPTIONS,
  ARQUITETO_RANGE_OPTIONS,
  ARQUITETO_TARGETS_OPTIONS,
  SPELL_ATTRIBUTE_OPTIONS,
  SPELL_DOMAIN_OPTIONS,
  buildSpellDamageHandoffRequest,
  calculateComplexityPoints,
  computeSpellCostSummary,
  computeSpellDamagePreview,
  createDefaultSpellConfig,
  deleteSavedSpellConfig,
  formatPendingNumber,
  importAbilityToSpellConfig,
  loadSavedSpellConfigs,
  resolveSpellSteps,
  saveSpellConfigLocally,
  type SpellConfig,
  type SpellResolutionMode,
  type SpellResolutionResult,
  type SpellSkillCheckResult,
} from '../../utils/spellCalculator';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  characterData?: CharacterData;
  canEditCharacter?: boolean;
  initialAbility?: Ability | null;
  initialSpellSeed?: SpellConfig;
  rollerIdentity?: DiceRollerIdentity;
  onSpendMana?: (poolKey: ManaPoolKey, amount: number) => { ok: boolean; error?: string };
  onOpenDamageRoller?: (request: DiceRollRequest) => void;
  onSendToRitual?: (config: SpellConfig) => void;
}

const RESOLUTION_MODES: Array<{ key: SpellResolutionMode; label: string; hint: string }> = [
  { key: 'direct_effect', label: 'Efeito Direto', hint: 'Sem rolagem de teste' },
  { key: 'cast', label: 'Conjuração', hint: 'Apenas teste arcano' },
  { key: 'hit', label: 'Acerto', hint: 'Apenas teste de acerto' },
  { key: 'resisted', label: 'Teste Resistido', hint: 'Conjuração vs resistência' },
  { key: 'cast_and_hit', label: 'Conjuração + Acerto', hint: 'Dois testes separados' },
  { key: 'direct_damage', label: 'Dano Direto', hint: 'Encaminha ao rolador de dano' },
];

const fieldClass =
  'cosmic-field w-full min-w-0 bg-black/55 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-400';

function PendingNumberInput({
  label,
  value,
  onChange,
  placeholder = 'Pendente',
}: {
  label: string;
  value: number | null;
  onChange: (next: number | null) => void;
  placeholder?: string;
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
        min={0}
        placeholder={placeholder}
        value={value === null ? '' : value}
        onChange={(e) => {
          const raw = e.target.value.trim();
          if (raw === '') {
            onChange(null);
            return;
          }
          const num = parseInt(raw, 10);
          if (!Number.isNaN(num)) onChange(Math.max(0, num));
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
        {result.skillLabel} ({result.diceCount}d10) + {result.attributeLabel} ({result.attributeValue})
        {result.modifier !== 0 ? ` ${result.modifier > 0 ? '+' : ''}${result.modifier}` : ''} · Dif {result.difficulty}
        {result.difficultyWasPending ? ' (padrão provisório por Dif pendente)' : ''}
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
  onSpendMana,
  onOpenDamageRoller,
  onSendToRitual,
}) => {
  const [config, setConfig] = useState<SpellConfig>(() => createDefaultSpellConfig(characterData));
  const [savedConfigs, setSavedConfigs] = useState<SpellConfig[]>(() => loadSavedSpellConfigs());
  const [selectedAbilityId, setSelectedAbilityId] = useState<string>('');
  const [result, setResult] = useState<SpellResolutionResult | null>(null);
  const [executionError, setExecutionError] = useState<string>('');
  const [statusNotice, setStatusNotice] = useState<string>('');
  const [deductedManaRecord, setDeductedManaRecord] = useState<{
    amount: number;
    poolShortLabel: string;
    configSignature: string;
  } | null>(null);
  const executingRef = useRef(false);

  const cfg = getBruxoConfig();

  useEffect(() => {
    if (!isOpen) return;
    setSavedConfigs(loadSavedSpellConfigs());
    setExecutionError('');
    setStatusNotice('');
    if (initialAbility) {
      setConfig(importAbilityToSpellConfig(initialAbility, characterData));
      setSelectedAbilityId(initialAbility.id);
      setResult(null);
      setDeductedManaRecord(null);
    } else if (initialSpellSeed) {
      setConfig({ ...initialSpellSeed });
      setSelectedAbilityId(initialSpellSeed.sourceAbilityId || '');
      setResult(null);
      setDeductedManaRecord(null);
    }
  }, [isOpen, initialAbility?.id, initialSpellSeed?.id]);

  const pools = useMemo(
    () => (characterData ? getAllPoolSnapshots(characterData) : []),
    [characterData],
  );
  const skillCatalog = useMemo(
    () => getCharacterSkillCatalog(characterData),
    [characterData],
  );
  const abilities = characterData?.abilities || [];

  const complexity = useMemo(() => calculateComplexityPoints(config), [config]);
  const costSummary = useMemo(
    () => computeSpellCostSummary(config, characterData),
    [config, characterData],
  );
  const damagePreview = useMemo(() => computeSpellDamagePreview(config), [config]);

  const configSignature = useMemo(
    () =>
      JSON.stringify({
        name: config.name,
        manaPoolKey: config.manaPoolKey,
        baseManaCost: config.baseManaCost,
        extraManaCost: config.extraManaCost,
        damageFormula: config.damageFormula,
      }),
    [config.name, config.manaPoolKey, config.baseManaCost, config.extraManaCost, config.damageFormula],
  );

  const alreadyDeductedCurrent = Boolean(
    deductedManaRecord &&
      deductedManaRecord.amount > 0 &&
      deductedManaRecord.configSignature === configSignature,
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
    setDeductedManaRecord(null);
    setStatusNotice(
      `Habilidade "${found.name}" carregada em modo de simulação (a original na ficha permanece intacta).`,
    );
  };

  const handleReset = () => {
    setConfig(createDefaultSpellConfig(characterData));
    setSelectedAbilityId('');
    setResult(null);
    setDeductedManaRecord(null);
    setExecutionError('');
    setStatusNotice('Campos limpos para nova manifestação.');
  };

  const handleSaveConfig = () => {
    const cleanName = config.name.trim() || 'Magia sem nome';
    const nextList = saveSpellConfigLocally({ ...config, name: cleanName });
    setSavedConfigs(nextList);
    setConfig((prev) => ({ ...prev, name: cleanName }));
    setStatusNotice(`Configuração "${cleanName}" salva localmente no navegador.`);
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
      testTitle: `${config.name || 'Magia'} · ${check.stepLabel}`,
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
      details: `${check.skillLabel} + ${check.attributeLabel} · Dif ${check.difficulty} · ${complexity.totalPc} PC`,
    });
  };

  const handleSimulate = () => {
    setExecutionError('');
    setStatusNotice('');
    const sim = resolveSpellSteps({
      config,
      characterData,
      simulated: true,
      chargedMana: 0,
    });
    setResult(sim);
    setStatusNotice('Simulação concluída: nenhum recurso consumido e nenhuma rolagem publicada.');
  };

  const handleExecuteReal = () => {
    if (executingRef.current) return;
    setExecutionError('');
    setStatusNotice('');

    if (damagePreview && !damagePreview.ok) {
      setExecutionError((damagePreview as { error?: string }).error || 'Fórmula de dano inválida.');
      return;
    }
    if (damagePreview?.ok && damagePreview.needsBaseStageConfirmation) {
      setExecutionError(
        `Confirme o estágio-base da fórmula de dano (${damagePreview.parsedBase.dice}) antes de executar.`,
      );
      return;
    }
    if (damagePreview?.ok && damagePreview.exceedsMaxStage) {
      setExecutionError('O crescimento de dano excede o teto de 100 estágios da tabela Dice Growth.');
      return;
    }

    const totalMana = costSummary.totalManaNumeric;
    if (totalMana > 0 && !alreadyDeductedCurrent) {
      if (!canEditCharacter) {
        setExecutionError('Você não possui permissão para descontar reservas da ficha ativa.');
        return;
      }
      if (costSummary.insufficientBalance) {
        setExecutionError(
          `Saldo insuficiente em ${costSummary.manaPoolLabel}: disponível ${costSummary.currentPoolBalance}, necessário ${totalMana}.`,
        );
        return;
      }
      if (!onSpendMana) {
        setExecutionError('Integração de reserva da ficha indisponível neste contexto.');
        return;
      }
    }

    executingRef.current = true;
    try {
      let chargedNow = 0;
      const activePool = pools.find((p) => p.key === config.manaPoolKey);
      const poolShort = activePool?.shortLabel || config.manaPoolKey;

      if (totalMana > 0 && !alreadyDeductedCurrent && onSpendMana) {
        const res = onSpendMana(config.manaPoolKey, totalMana);
        if (!res.ok) {
          setExecutionError(res.error || 'Falha ao descontar Mana da ficha.');
          return;
        }
        chargedNow = totalMana;
        setDeductedManaRecord({
          amount: totalMana,
          poolShortLabel: poolShort,
          configSignature,
        });
      }

      const execResult = resolveSpellSteps({
        config,
        characterData,
        simulated: false,
        chargedMana: chargedNow || (alreadyDeductedCurrent ? deductedManaRecord?.amount || 0 : 0),
      });
      setResult(execResult);

      if (execResult.castCheck) publishSkillStepToBucket(execResult.castCheck);
      if (execResult.hitCheck) publishSkillStepToBucket(execResult.hitCheck);
      if (execResult.resistedCheck) publishSkillStepToBucket(execResult.resistedCheck);

      setStatusNotice(
        chargedNow > 0
          ? `Execução confirmada: ${chargedNow} descontado de ${poolShort} e testes registrados.`
          : 'Execução confirmada e registrada no histórico.',
      );
    } finally {
      setTimeout(() => {
        executingRef.current = false;
      }, 250);
    }
  };

  const handleHandoffToDamage = () => {
    if (!onOpenDamageRoller || !damagePreview || !damagePreview.ok) return;
    const activePool = pools.find((p) => p.key === config.manaPoolKey);
    const poolShort = activePool?.shortLabel || config.manaPoolKey;
    const req = buildSpellDamageHandoffRequest({
      config,
      damagePreview,
      alreadyDeducted: alreadyDeductedCurrent,
      poolShortLabel: poolShort,
    });
    if (!req) return;
    onOpenDamageRoller(req);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      theme="violet"
      maxWidth="4xl"
      placement="center"
      title="Calculadora de Magias"
      subtitle="Arquiteto Arcano, reservas reais da ficha e resolução seletiva"
      icon={<Wand2 size={20} className="text-fuchsia-300" />}
      anchors={[
        { id: 'spell-calc-origin', label: 'Magia & Entradas' },
        { id: 'spell-calc-pc', label: 'Arquiteto Arcano (PC)' },
        { id: 'spell-calc-costs', label: 'Custos & Margem' },
        { id: 'spell-calc-resolution', label: 'Resolução & Dano' },
      ]}
    >
      <div className="flex flex-col gap-5 text-xs">
        {/* Banner de Persistência & Rótulos de Regras */}
        <div className="rounded-xl border border-violet-400/25 bg-violet-950/20 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-violet-200/85">
          <span>
            Configurações salvas ficam apenas neste dispositivo (<code className="font-mono">localStorage</code>). Gastos reais atualizam a ficha.
          </span>
          <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
            <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/35 text-emerald-200">
              Oficial: Ficha / PC
            </span>
            <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/35 text-amber-200">
              Provisório: Taxa {cfg.manaPerGrowthStage}:1
            </span>
          </div>
        </div>

        {/* Seção 1: Carregar da Ficha / Salvos / Entradas */}
        <section id="spell-calc-origin" className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-[11px] uppercase tracking-wider font-bold text-fuchsia-300">
              1. Origem & Identificação
            </h4>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleSaveConfig}
                className="px-2.5 py-1.5 rounded-lg bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/40 text-violet-200 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Save size={12} />
                <span>Salvar local</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-white/75 font-semibold flex items-center gap-1 cursor-pointer"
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
                <option value="">— Manifestação improvisada —</option>
                {abilities.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}{a.cost ? ` (${a.cost})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Configurações salvas localmente ({savedConfigs.length})
              </label>
              <div className="flex items-center gap-1.5">
                <select
                  aria-label="Selecionar configuração salva"
                  value=""
                  onChange={(e) => {
                    const found = savedConfigs.find((c) => c.id === e.target.value);
                    if (found) {
                      setConfig(found);
                      setResult(null);
                      setDeductedManaRecord(null);
                      setStatusNotice(`Configuração "${found.name}" carregada.`);
                    }
                  }}
                  className={fieldClass}
                >
                  <option value="">Abrir configuração salva...</option>
                  {savedConfigs.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} · {calculateComplexityPoints(c).totalPc} PC
                    </option>
                  ))}
                </select>
                {savedConfigs.some((c) => c.id === config.id) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSavedConfigs(deleteSavedSpellConfig(config.id));
                      setStatusNotice('Configuração removida da lista local.');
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Nome da magia
              </label>
              <input
                type="text"
                placeholder="Ex: Explosão de Fogo"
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
                Domínio utilizado
              </label>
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
                    {d.label} (Nível {characterData?.domains?.[d.key] ?? 0})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
              Descrição & efeito esperado
            </label>
            <textarea
              rows={2}
              placeholder="Descreva a manifestação mágica, alvos, efeitos secundários..."
              value={config.description}
              onChange={(e) => updateConfig({ description: e.target.value })}
              className={`${fieldClass} resize-y`}
            />
          </div>
        </section>

        {/* Seção 2: Arquiteto Arcano (PC) */}
        <section id="spell-calc-pc" className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-[11px] uppercase tracking-wider font-bold text-cyan-300">
                2. Pontos de Complexidade (Arquiteto Arcano)
              </h4>
              <p className="text-[11px] text-white/50">
                Referência histórica editável. Ajuste do Mestre fica em linha separada.
              </p>
            </div>
            <div className="px-3 py-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 text-cyan-200 font-mono tabular-nums font-bold text-sm">
              Total: {complexity.totalPc} PC
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Potência
              </label>
              <select
                value={config.potency}
                onChange={(e) => updateConfig({ potency: e.target.value as SpellConfig['potency'] })}
                className={fieldClass}
              >
                {ARQUITETO_POTENCY_OPTIONS.map((o) => (
                  <option key={o.key} value={o.key}>
                    {o.label} (+{o.pc} PC)
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Alvos ou Área
              </label>
              <select
                value={config.targetsArea}
                onChange={(e) =>
                  updateConfig({ targetsArea: e.target.value as SpellConfig['targetsArea'] })
                }
                className={fieldClass}
              >
                {ARQUITETO_TARGETS_OPTIONS.map((o) => (
                  <option key={o.key} value={o.key}>
                    {o.label} (+{o.pc} PC)
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Duração
              </label>
              <select
                value={config.duration}
                onChange={(e) =>
                  updateConfig({ duration: e.target.value as SpellConfig['duration'] })
                }
                className={fieldClass}
              >
                {ARQUITETO_DURATION_OPTIONS.map((o) => (
                  <option key={o.key} value={o.key}>
                    {o.label} (+{o.pc} PC)
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Alcance
              </label>
              <select
                value={config.range}
                onChange={(e) => updateConfig({ range: e.target.value as SpellConfig['range'] })}
                className={fieldClass}
              >
                {ARQUITETO_RANGE_OPTIONS.map((o) => (
                  <option key={o.key} value={o.key}>
                    {o.label} (+{o.pc} PC)
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Alcance em metros (referência)
              </label>
              <input
                type="text"
                placeholder="Ex: 15 m"
                value={config.rangeMeters}
                onChange={(e) => updateConfig({ rangeMeters: e.target.value })}
                className={fieldClass}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Natureza do Efeito
              </label>
              <select
                value={config.nature}
                onChange={(e) => updateConfig({ nature: e.target.value as SpellConfig['nature'] })}
                className={fieldClass}
              >
                {ARQUITETO_NATURE_OPTIONS.map((o) => (
                  <option key={o.key} value={o.key}>
                    {o.label} (+{o.pc} PC)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
            <span className="font-mono text-[11px] text-white/75 tabular-nums">
              Discriminado: {complexity.potencyPc} (Pot) + {complexity.targetsAreaPc} (Alvos) +{' '}
              {complexity.durationPc} (Dur) + {complexity.rangePc} (Alc) + {complexity.naturePc} (Nat)
              {complexity.gmAdjustment !== 0
                ? ` ${complexity.gmAdjustment > 0 ? '+' : ''}${complexity.gmAdjustment} (Mestre)`
                : ''}{' '}
              = <strong className="text-cyan-300">{complexity.totalPc} PC</strong>
            </span>

            <div className="flex items-center gap-2">
              <label className="text-[10px] uppercase tracking-wider text-amber-300 font-semibold">
                Ajuste Manual do Mestre (PC):
              </label>
              <input
                type="number"
                aria-label="Ajuste manual do Mestre em PC"
                value={config.gmPcAdjustment}
                onChange={(e) =>
                  updateConfig({ gmPcAdjustment: Math.trunc(Number(e.target.value) || 0) })
                }
                className="w-20 bg-black/60 border border-amber-400/40 rounded-lg px-2 py-1 font-mono text-xs text-amber-200 text-center"
              />
            </div>
          </div>
        </section>

        {/* Seção 3: Custos Independentes, Reservas & Margem Segura */}
        <section id="spell-calc-costs" className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 flex flex-col gap-3">
          <h4 className="text-[11px] uppercase tracking-wider font-bold text-amber-300">
            3. Custos Independentes, Reservas & Margem Segura
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <PendingNumberInput
              label="Custo Base (Mana/Nat)"
              value={config.baseManaCost}
              onChange={(v) => updateConfig({ baseManaCost: v })}
            />
            <PendingNumberInput
              label="Dificuldade (Dif)"
              value={config.difficulty}
              onChange={(v) => updateConfig({ difficulty: v })}
            />
            <PendingNumberInput
              label="Tempo (Ticks)"
              value={config.ticks}
              onChange={(v) => updateConfig({ ticks: v })}
            />
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/55 font-semibold">
                Mana Adicional
              </label>
              <input
                type="number"
                min={0}
                value={config.extraManaCost}
                onChange={(e) =>
                  updateConfig({
                    extraManaCost: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                  })
                }
                className={`${fieldClass} font-mono tabular-nums`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/55 font-semibold">
                Reserva de Mana / Natureza
              </label>
              <select
                aria-label="Reserva de Mana da magia"
                value={config.manaPoolKey}
                onChange={(e) => updateConfig({ manaPoolKey: e.target.value as ManaPoolKey })}
                className={fieldClass}
              >
                {pools.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.label} — {p.current}/{p.max}
                  </option>
                ))}
              </select>
            </div>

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
          </div>

          {/* Quadro Resumo Oficial vs Provisório */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-black/45 border border-white/10 rounded-xl p-3 font-mono tabular-nums">
            <div>
              <span className="text-[10px] text-white/45 block uppercase">Custo Total</span>
              <span className="text-sm font-bold text-white">
                {costSummary.hasPendingCost && config.extraManaCost === 0
                  ? 'Pendente'
                  : `${costSummary.totalManaNumeric}${costSummary.hasPendingCost ? ' (+base pend.)' : ''}`}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-white/45 block uppercase">
                Saldo ({costSummary.manaPoolLabel})
              </span>
              <span
                className={`text-sm font-bold ${
                  costSummary.insufficientBalance ? 'text-rose-300' : 'text-emerald-300'
                }`}
              >
                {costSummary.currentPoolBalance} → {costSummary.projectedPoolBalance}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-white/45 block uppercase">Margem Segura</span>
              <span className="text-sm font-bold text-cyan-300">
                {costSummary.safeMargin ? costSummary.safeMargin.safeMargin : '—'}
              </span>
              {costSummary.safeMargin && (
                <span className="text-[10px] text-white/45 block">
                  Dom {costSummary.safeMargin.domainValue} + Fluxo {costSummary.safeMargin.activeFluxo}
                </span>
              )}
            </div>
            <div>
              <span className="text-[10px] text-white/45 block uppercase">Ticks / Regen</span>
              <span className="text-sm font-bold text-violet-200">
                {formatPendingNumber(config.ticks, 't')} · +{costSummary.sheetManaRegen}
              </span>
            </div>
          </div>

          {costSummary.exceedsSafeMarginBy > 0 && (
            <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200 flex items-center gap-2">
              <AlertTriangle size={14} className="shrink-0 text-amber-300" />
              <span>
                <strong>Excedente de Margem Segura: +{costSummary.exceedsSafeMarginBy}</strong>{' '}
                (Provisório — apenas aviso informativo, sem dano ou penalidade automática).
              </span>
            </div>
          )}
        </section>

        {/* Seção 4: Resolução Seletiva & Dano */}
        <section id="spell-calc-resolution" className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 flex flex-col gap-3">
          <h4 className="text-[11px] uppercase tracking-wider font-bold text-emerald-300">
            4. Etapa de Resolução & Dano
          </h4>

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

          {/* Testes de Conjuração / Acerto */}
          {(config.resolutionMode === 'cast' ||
            config.resolutionMode === 'cast_and_hit' ||
            config.resolutionMode === 'resisted') && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-black/35 border border-white/10 rounded-xl p-3">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                  Atributo (Conjuração)
                </label>
                <select
                  value={config.attributeKey}
                  onChange={(e) => updateConfig({ attributeKey: e.target.value })}
                  className={fieldClass}
                >
                  {SPELL_ATTRIBUTE_OPTIONS.map((a) => (
                    <option key={a.key} value={a.key}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                  Perícia (Conjuração)
                </label>
                <select
                  value={config.skillKey}
                  onChange={(e) => updateConfig({ skillKey: e.target.value })}
                  className={fieldClass}
                >
                  {skillCatalog.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label} ({s.value})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {(config.resolutionMode === 'hit' || config.resolutionMode === 'cast_and_hit') && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-black/35 border border-white/10 rounded-xl p-3">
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
                    <option key={a.key} value={a.key}>
                      {a.label}
                    </option>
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
              <PendingNumberInput
                label="Dif do Acerto"
                value={config.hitDifficulty}
                onChange={(v) => updateConfig({ hitDifficulty: v })}
              />
            </div>
          )}

          {/* Dano opcional */}
          <div className="rounded-xl border border-amber-400/25 bg-black/35 p-3 flex flex-col gap-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-wider text-white/55 font-semibold">
                  Fórmula de Dano (opcional)
                </label>
                <input
                  type="text"
                  placeholder="Ex: 1d8+3 (vazio = sem dano)"
                  value={config.damageFormula}
                  onChange={(e) =>
                    updateConfig({
                      damageFormula: e.target.value,
                      confirmedDamageBaseStage: null,
                      selectedDamageOptionDice: '',
                    })
                  }
                  className={`${fieldClass} font-mono`}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-wider text-white/55 font-semibold">
                  Tipo de Dano
                </label>
                <input
                  type="text"
                  placeholder="fogo / cortante / anímico"
                  value={config.damageType}
                  onChange={(e) => updateConfig({ damageType: e.target.value })}
                  className={fieldClass}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase tracking-wider text-white/55 font-semibold">
                  Outros ajustes de estágio
                </label>
                <input
                  type="number"
                  value={config.otherDamageStageAdjustments}
                  onChange={(e) =>
                    updateConfig({
                      otherDamageStageAdjustments: Math.trunc(Number(e.target.value) || 0),
                    })
                  }
                  className={`${fieldClass} font-mono`}
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-[11px] text-white/75 cursor-pointer">
              <input
                type="checkbox"
                checked={config.extraManaAppliesToDamageGrowth}
                onChange={(e) =>
                  updateConfig({ extraManaAppliesToDamageGrowth: e.target.checked })
                }
                className="size-4 accent-amber-400"
              />
              <span>
                Converter Mana adicional em Dice Growth do dano (provisório: 1 Mana = +
                {cfg.manaPerGrowthStage} estágio)
              </span>
            </label>

            {damagePreview && !damagePreview.ok && (
              <p role="alert" className="text-rose-300 text-xs">
                {(damagePreview as { error?: string }).error || 'Fórmula de dano inválida.'}
              </p>
            )}

            {damagePreview && damagePreview.ok && (
              <div className="flex flex-col gap-2">
                {!damagePreview.hasExactBaseMatch && (
                  <div className="rounded-lg border border-amber-400/40 bg-amber-500/10 p-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-100">
                    <span>
                      Fórmula base ({damagePreview.parsedBase.dice}) fora da tabela oficial. Sugerido: Estágio {damagePreview.suggestedBaseStage}.
                    </span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1}
                        max={DICE_GROWTH_LEVELS.length}
                        value={config.confirmedDamageBaseStage ?? damagePreview.suggestedBaseStage}
                        onChange={(e) =>
                          updateConfig({
                            confirmedDamageBaseStage: Math.max(
                              1,
                              Math.min(
                                DICE_GROWTH_LEVELS.length,
                                parseInt(e.target.value, 10) || damagePreview.suggestedBaseStage,
                              ),
                            ),
                          })
                        }
                        className="w-16 bg-black/60 border border-amber-400/40 rounded px-1.5 py-0.5 font-mono text-xs"
                      />
                      {damagePreview.needsBaseStageConfirmation && (
                        <button
                          type="button"
                          onClick={() =>
                            updateConfig({
                              confirmedDamageBaseStage: damagePreview.suggestedBaseStage,
                            })
                          }
                          className="px-2 py-0.5 rounded bg-amber-500/25 border border-amber-400/50 text-amber-100 cursor-pointer"
                        >
                          Confirmar
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {damagePreview.options.length > 1 && (
                  <div className="flex flex-wrap gap-1.5">
                    {damagePreview.options.map((opt) => (
                      <button
                        key={opt.dice}
                        type="button"
                        onClick={() => updateConfig({ selectedDamageOptionDice: opt.dice })}
                        className={`px-2 py-1 rounded-lg border font-mono text-[11px] cursor-pointer ${
                          opt.dice === damagePreview.selectedOption.dice
                            ? 'border-amber-400 bg-amber-500/20 text-amber-200 font-bold'
                            : 'border-white/10 bg-white/5 text-white/70'
                        }`}
                      >
                        {opt.dice}
                        {damagePreview.parsedBase.flatSuffix} (méd{' '}
                        {opt.mean + damagePreview.parsedBase.flatBonus})
                      </button>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono tabular-nums bg-black/45 border border-white/10 rounded-xl p-2.5">
                  <div>
                    <span className="text-white/50 block">Original · Estágio {damagePreview.baseStats.stage}</span>
                    <strong className="text-sm text-white">{damagePreview.baseStats.formula}</strong>{' '}
                    <span className="text-white/60">
                      (Mín {damagePreview.baseStats.min} · Méd {damagePreview.baseStats.mean} · Máx{' '}
                      {damagePreview.baseStats.max})
                    </span>
                  </div>
                  <div>
                    <span className="text-amber-300/85 block">
                      Final · Estágio {damagePreview.empoweredStats.stage}
                    </span>
                    <strong className="text-sm text-amber-300">
                      {damagePreview.empoweredStats.formula}
                    </strong>{' '}
                    <span className="text-amber-100/75">
                      (Mín {damagePreview.empoweredStats.min} · Méd{' '}
                      {damagePreview.empoweredStats.mean} · Máx {damagePreview.empoweredStats.max})
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Ações principais */}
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
            <span>Simular (sem gasto)</span>
          </button>

          <button
            type="button"
            onClick={handleExecuteReal}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-fuchsia-400/60 bg-fuchsia-500/20 hover:bg-fuchsia-500/30 text-fuchsia-100 font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
          >
            <Play size={14} />
            <span>
              {alreadyDeductedCurrent
                ? 'Executar Teste (Mana já paga)'
                : costSummary.totalManaNumeric > 0
                ? `Executar (-${costSummary.totalManaNumeric} Mana) & Registrar`
                : 'Executar & Registrar'}
            </span>
          </button>

          {damagePreview && damagePreview.ok && onOpenDamageRoller && (
            <button
              type="button"
              onClick={handleHandoffToDamage}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-amber-400/60 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
            >
              <Flame size={14} />
              <span>
                Encaminhar ao Dano ({damagePreview.empoweredStats.formula})
              </span>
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

        {/* Resultados discriminados */}
        {result && (
          <div className="rounded-2xl border border-white/15 bg-black/50 p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold uppercase tracking-wider text-white">
                {result.simulated ? 'Resultado da Simulação (sem gasto real)' : 'Resultado Registrado'}
              </span>
              {!result.simulated && result.chargedMana > 0 && (
                <span className="font-mono text-amber-300">
                  Descontado: {result.chargedMana} ({result.chargedPoolLabel})
                </span>
              )}
            </div>
            {result.directEffectNote && (
              <p className="text-xs text-white/75">{result.directEffectNote}</p>
            )}
            {result.castCheck && <StepResultCard result={result.castCheck} />}
            {result.hitCheck && <StepResultCard result={result.hitCheck} />}
            {result.resistedCheck && <StepResultCard result={result.resistedCheck} />}
          </div>
        )}
      </div>
    </Modal>
  );
};
