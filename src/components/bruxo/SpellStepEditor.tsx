import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Link2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react';
import {
  SPELL_SUGGESTED_VERBS,
  SPELL_VERB_FAMILIES,
  createSpellStep,
  duplicateSpellStep,
  formatSpellStepsAsPhrases,
  reorderSpellSteps,
  searchSpellVerbs,
  validateSpellStepGraph,
  type SpellOperationStep,
} from '../../utils/spellCalculator';

interface SpellStepEditorProps {
  steps: SpellOperationStep[];
  onChange: (nextSteps: SpellOperationStep[]) => void;
  isRitual?: boolean;
  accent?: 'violet' | 'amber';
  showCompoundOverride?: boolean;
  masterCompoundCountOverride?: number | null;
  compoundTechniqueJustification?: string;
  onChangeCompoundOverride?: (count: number | null, justification: string) => void;
  compoundOverrideNeedsJustification?: boolean;
  compromisedStepIndex?: number | null;
  onSelectCompromisedStep?: (index: number | null) => void;
}

export const SpellStepEditor: React.FC<SpellStepEditorProps> = ({
  steps,
  onChange,
  isRitual = false,
  accent = 'violet',
  showCompoundOverride = false,
  masterCompoundCountOverride = null,
  compoundTechniqueJustification = '',
  onChangeCompoundOverride,
  compoundOverrideNeedsJustification = false,
  compromisedStepIndex = null,
  onSelectCompromisedStep,
}) => {
  const [history, setHistory] = useState<SpellOperationStep[][]>([]);
  const [showVerbCatalog, setShowVerbCatalog] = useState(false);
  const [verbSearch, setVerbSearch] = useState('');
  const [expandedV5StepId, setExpandedV5StepId] = useState<string | null>(null);

  const borderFocus = accent === 'amber' ? 'focus:border-amber-400' : 'focus:border-violet-400';
  const fieldClass = `cosmic-field w-full min-w-0 bg-black/55 border border-white/15 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none ${borderFocus}`;
  const datalistId = isRitual ? 'ritual-verb-suggestions' : 'spell-verb-suggestions';
  const phrases = formatSpellStepsAsPhrases(steps);

  const graphValidation = useMemo(() => validateSpellStepGraph(steps), [steps]);
  const filteredCatalog = useMemo(() => searchSpellVerbs(verbSearch), [verbSearch]);

  const commitChange = (nextSteps: SpellOperationStep[]) => {
    setHistory((prev) => [...prev.slice(-24), steps.map((s) => ({ ...s }))]);
    onChange(nextSteps);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    onChange(prev);
  };

  const handleAddStep = (verb = '') => {
    commitChange([...steps, createSpellStep({ verb })]);
  };

  const handleUpdateStep = (id: string, patch: Partial<SpellOperationStep>) => {
    commitChange(steps.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const handleToggleDependency = (stepId: string, depId: string) => {
    const target = steps.find((s) => s.id === stepId);
    if (!target) return;
    const current = target.dependsOnStepIds || [];
    const nextDeps = current.includes(depId)
      ? current.filter((d) => d !== depId)
      : [...current, depId];
    handleUpdateStep(stepId, { dependsOnStepIds: nextDeps });
  };

  const handleDuplicateStep = (index: number) => {
    const target = steps[index];
    if (!target) return;
    const next = [...steps];
    next.splice(index + 1, 0, duplicateSpellStep(target));
    commitChange(next);
  };

  const handleRemoveStep = (id: string) => {
    commitChange(
      steps
        .filter((s) => s.id !== id)
        .map((s) => ({
          ...s,
          dependsOnStepIds: (s.dependsOnStepIds || []).filter((d) => d !== id),
        })),
    );
  };

  const handleReorder = (index: number, direction: 'up' | 'down') => {
    commitChange(reorderSpellSteps(steps, index, direction));
  };

  return (
    <div className="flex flex-col gap-3">
      <datalist id={datalistId}>
        {SPELL_VERB_FAMILIES.flatMap((fam) => fam.verbs).map((v) => (
          <option key={v} value={v} />
        ))}
      </datalist>

      {/* Sugestões rápidas de verbos + Catálogo 11 famílias + Desfazer + Adição */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] uppercase tracking-wider text-white/50 font-semibold mr-1">
            Sugestões:
          </span>
          {SPELL_SUGGESTED_VERBS.map((verb) => (
            <button
              key={verb}
              type="button"
              onClick={() => handleAddStep(verb)}
              className="min-h-[32px] px-2.5 py-1 rounded-lg border border-white/15 bg-white/[0.04] hover:bg-white/[0.1] text-[11px] font-medium text-white/85 capitalize cursor-pointer"
              title={`Adicionar passo "${verb}"`}
            >
              + {verb}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowVerbCatalog((v) => !v)}
            className="min-h-[36px] px-2.5 py-1 rounded-xl border border-cyan-400/35 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-200 font-semibold text-[11px] flex items-center gap-1.5 cursor-pointer"
          >
            <Search size={13} />
            <span>Catálogo (11 famílias)</span>
            {showVerbCatalog ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>

          <button
            type="button"
            disabled={history.length === 0}
            onClick={handleUndo}
            title="Desfazer última alteração nos passos"
            className="min-h-[36px] px-2.5 py-1 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 disabled:opacity-35 text-white/80 font-semibold text-[11px] flex items-center gap-1 cursor-pointer"
          >
            <Undo2 size={13} />
            <span>Desfazer</span>
          </button>

          <button
            type="button"
            onClick={() => handleAddStep('')}
            className={`min-h-[40px] px-3 py-1.5 rounded-xl border font-bold text-xs flex items-center gap-1.5 cursor-pointer ${
              accent === 'amber'
                ? 'border-amber-400/50 bg-amber-500/20 hover:bg-amber-500/30 text-amber-100'
                : 'border-fuchsia-400/50 bg-fuchsia-500/20 hover:bg-fuchsia-500/30 text-fuchsia-100'
            }`}
          >
            <Plus size={14} />
            <span>Adicionar Passo</span>
          </button>
        </div>
      </div>

      {/* Catálogo pesquisável das 11 famílias de verbos V5 */}
      {showVerbCatalog && (
        <div className="rounded-xl border border-cyan-400/30 bg-black/50 p-3 flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] uppercase tracking-wider font-bold text-cyan-200">
              Catálogo de Verbos (Seção 04 · {SPELL_VERB_FAMILIES.length} Famílias)
            </span>
            <input
              type="text"
              placeholder="Buscar verbo ou família..."
              value={verbSearch}
              onChange={(e) => setVerbSearch(e.target.value)}
              className="w-56 max-w-full bg-black/60 border border-white/15 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
          {verbSearch.trim() ? (
            <div className="flex flex-wrap gap-1.5">
              {filteredCatalog.length === 0 ? (
                <span className="text-[11px] text-white/50">
                  Nenhum verbo catalogado correspondente; você ainda pode digitar livremente no passo.
                </span>
              ) : (
                filteredCatalog.map((item) => (
                  <button
                    key={`${item.family}-${item.verb}`}
                    type="button"
                    onClick={() => handleAddStep(item.verb)}
                    className="min-h-[30px] px-2.5 py-1 rounded-lg border border-cyan-400/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-[11px] text-cyan-100 cursor-pointer"
                    title={item.family}
                  >
                    + {item.verb} <span className="opacity-60 text-[10px]">({item.family})</span>
                  </button>
                ))
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
              {SPELL_VERB_FAMILIES.map((fam) => (
                <div
                  key={fam.family}
                  className="rounded-lg border border-white/10 bg-white/[0.02] p-2 flex flex-col gap-1.5"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                    {fam.family}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {fam.verbs.map((verb) => (
                      <button
                        key={verb}
                        type="button"
                        onClick={() => handleAddStep(verb)}
                        className="px-2 py-0.5 rounded border border-white/12 bg-black/40 hover:bg-cyan-500/20 hover:border-cyan-400/40 text-[11px] text-white/85 cursor-pointer"
                      >
                        + {verb}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Alertas estruturais do grafo de dependências V5 */}
      {!graphValidation.valid && (
        <div className="rounded-xl border border-rose-400/40 bg-rose-950/25 px-3 py-2 text-[11px] text-rose-100 flex flex-col gap-1">
          {graphValidation.missingRepeatStopConditions.length > 0 && (
            <span>
              <strong>Repetir sem condição de término:</strong> informe a condição de parada nos passos de repetição.
            </span>
          )}
          {graphValidation.accidentalCycles.length > 0 && (
            <span>
              <strong>Ciclo acidental detectado:</strong> remova referências circulares entre dependências (exceto laços de <em>Repetir</em> com término definido).
            </span>
          )}
          {graphValidation.executorConflicts.length > 0 && (
            <span>
              <strong>Conflito de executor simultâneo:</strong>{' '}
              {graphValidation.executorConflicts
                .map((c) => `"${c.responsible}" em ${c.stepIds.length} etapas simultâneas`)
                .join('; ')}.
            </span>
          )}
          {graphValidation.brokenDependencies.length > 0 && (
            <span>
              <strong>Dependência quebrada:</strong> {graphValidation.brokenDependencies.length} referência(s) a passo removido.
            </span>
          )}
        </div>
      )}

      {/* Lista de passos editáveis */}
      {steps.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/15 bg-black/30 p-4 text-center text-xs text-white/55">
          Nenhum passo adicionado ainda. Sem operações validadas, a montagem permanece incompleta.
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {steps.map((step, idx) => {
            const hasPendingCond =
              step.requiredCondition.trim().length > 0 && !step.conditionMet;
            const isCompromised = compromisedStepIndex === idx;
            const isRepeat = /^repetir\b/i.test((step.verb || '').trim());
            const missingRepeatStop = isRepeat && !(step.repeatStopCondition || '').trim();
            const v5Expanded = expandedV5StepId === step.id;
            const depsCount = (step.dependsOnStepIds || []).length;

            return (
              <div
                key={step.id}
                className={`rounded-xl border p-3 flex flex-col gap-2.5 ${
                  isCompromised
                    ? 'border-rose-400/60 bg-rose-950/25'
                    : step.isInnateDispensation
                    ? 'border-emerald-400/40 bg-emerald-950/15'
                    : hasPendingCond || missingRepeatStop
                    ? 'border-amber-400/45 bg-amber-950/15'
                    : 'border-white/12 bg-black/40'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono tabular-nums text-xs font-bold text-white/90">
                      #{idx + 1}
                    </span>
                    {step.isInnateDispensation && (
                      <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-300 border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 rounded">
                        Inata dispensada (P pago = 0)
                      </span>
                    )}
                    {step.amplifiesDamage && (
                      <span className="font-mono text-[10px] uppercase tracking-wider text-amber-200 border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 rounded">
                        +1 estágio dano
                      </span>
                    )}
                    {step.simultaneous && (
                      <span className="font-mono text-[10px] uppercase tracking-wider text-cyan-300 border border-cyan-400/35 bg-cyan-500/10 px-2 py-0.5 rounded">
                        Simultânea
                      </span>
                    )}
                    {depsCount > 0 && (
                      <span className="font-mono text-[10px] text-white/70 border border-white/15 bg-white/5 px-2 py-0.5 rounded">
                        {depsCount} dep.
                      </span>
                    )}
                    {hasPendingCond && (
                      <span className="text-[11px] text-amber-300 flex items-center gap-1 font-medium">
                        <AlertTriangle size={12} />
                        Condição pendente: {step.requiredCondition}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setExpandedV5StepId(v5Expanded ? null : step.id)}
                      className={`min-h-[32px] px-2 py-1 rounded-lg border text-[10px] font-semibold flex items-center gap-1 cursor-pointer ${
                        v5Expanded
                          ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-100'
                          : 'border-white/12 bg-white/[0.04] hover:bg-white/10 text-white/75'
                      }`}
                    >
                      <Link2 size={11} />
                      <span>Deps / Inata</span>
                    </button>
                    {onSelectCompromisedStep && (
                      <button
                        type="button"
                        onClick={() => onSelectCompromisedStep(isCompromised ? null : idx)}
                        className={`min-h-[32px] px-2 py-1 rounded-lg border text-[10px] font-semibold cursor-pointer ${
                          isCompromised
                            ? 'border-rose-400 bg-rose-500/30 text-rose-100'
                            : 'border-white/12 bg-white/[0.04] hover:bg-rose-500/15 text-white/65 hover:text-rose-200'
                        }`}
                      >
                        {isCompromised ? 'Falha marcada' : 'Marcar falha'}
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleReorder(idx, 'up')}
                      title="Mover para cima"
                      aria-label={`Mover passo ${idx + 1} para cima`}
                      className="size-8 rounded-lg border border-white/12 bg-white/[0.04] hover:bg-white/10 disabled:opacity-30 flex items-center justify-center text-white/75 cursor-pointer"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === steps.length - 1}
                      onClick={() => handleReorder(idx, 'down')}
                      title="Mover para baixo"
                      aria-label={`Mover passo ${idx + 1} para baixo`}
                      className="size-8 rounded-lg border border-white/12 bg-white/[0.04] hover:bg-white/10 disabled:opacity-30 flex items-center justify-center text-white/75 cursor-pointer"
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicateStep(idx)}
                      title="Duplicar passo"
                      aria-label={`Duplicar passo ${idx + 1}`}
                      className="size-8 rounded-lg border border-white/12 bg-white/[0.04] hover:bg-white/10 flex items-center justify-center text-white/75 cursor-pointer"
                    >
                      <Copy size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveStep(step.id)}
                      title="Remover passo"
                      aria-label={`Remover passo ${idx + 1}`}
                      className="size-8 rounded-lg border border-rose-400/25 bg-rose-500/10 hover:bg-rose-500/25 flex items-center justify-center text-rose-300 cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                      Verbo (livre ou catálogo)
                    </label>
                    <input
                      type="text"
                      list={datalistId}
                      placeholder="Ex: controlar, moldar..."
                      value={step.verb}
                      onChange={(e) => {
                        const verb = e.target.value;
                        handleUpdateStep(step.id, {
                          verb,
                          amplifiesDamage:
                            step.amplifiesDamage || /^amplificar\b/i.test(verb.trim()),
                        });
                      }}
                      className={fieldClass}
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                      Objeto
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: água disponível, ferro..."
                      value={step.object}
                      onChange={(e) => handleUpdateStep(step.id, { object: e.target.value })}
                      className={fieldClass}
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                      Transformação pretendida
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: condensar em lança, congelar"
                      value={step.transformation}
                      onChange={(e) =>
                        handleUpdateStep(step.id, { transformation: e.target.value })
                      }
                      className={fieldClass}
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                      Domínio / Conhecimento
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Água / Hidrodinâmica"
                      value={step.domainOrKnowledge}
                      onChange={(e) =>
                        handleUpdateStep(step.id, { domainOrKnowledge: e.target.value })
                      }
                      className={fieldClass}
                    />
                  </div>
                </div>

                {isRepeat && (
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase tracking-wider text-amber-300 font-semibold">
                      Condição de término obrigatória (Repetir)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: até congelar toda a porta ou após 3 pulsos"
                      value={step.repeatStopCondition || ''}
                      onChange={(e) =>
                        handleUpdateStep(step.id, { repeatStopCondition: e.target.value })
                      }
                      className={fieldClass}
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
                  <div className={`flex flex-col gap-1 ${isRitual ? 'sm:col-span-5' : 'sm:col-span-6'}`}>
                    <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                      Condição necessária
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: água disponível no ambiente, giz ritual..."
                      value={step.requiredCondition}
                      onChange={(e) =>
                        handleUpdateStep(step.id, { requiredCondition: e.target.value })
                      }
                      className={fieldClass}
                    />
                  </div>

                  <div className={isRitual ? 'sm:col-span-3' : 'sm:col-span-3'}>
                    <label className="min-h-[36px] inline-flex items-center gap-2 text-[11px] text-white/80 cursor-pointer select-none px-1">
                      <input
                        type="checkbox"
                        checked={step.conditionMet}
                        onChange={(e) =>
                          handleUpdateStep(step.id, { conditionMet: e.target.checked })
                        }
                        className="size-4 accent-emerald-400"
                      />
                      <span className="flex items-center gap-1">
                        {step.conditionMet && <Check size={12} className="text-emerald-300" />}
                        Condição atendida
                      </span>
                    </label>
                  </div>

                  {!isRitual && (
                    <div className="sm:col-span-3">
                      <label className="min-h-[36px] inline-flex items-center gap-2 text-[11px] text-amber-200 cursor-pointer select-none px-1">
                        <input
                          type="checkbox"
                          checked={Boolean(step.amplifiesDamage)}
                          onChange={(e) =>
                            handleUpdateStep(step.id, { amplifiesDamage: e.target.checked })
                          }
                          className="size-4 accent-amber-400"
                        />
                        <span className="flex items-center gap-1">
                          <Sparkles size={11} />
                          Amplifica Dano (+1)
                        </span>
                      </label>
                    </div>
                  )}

                  {isRitual && (
                    <>
                      <div className="flex flex-col gap-1 sm:col-span-2">
                        <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                          Responsável
                        </label>
                        <input
                          type="text"
                          placeholder="Quem executa"
                          value={step.responsible || ''}
                          onChange={(e) =>
                            handleUpdateStep(step.id, { responsible: e.target.value })
                          }
                          className={fieldClass}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="min-h-[36px] inline-flex items-center gap-2 text-[11px] text-cyan-200 cursor-pointer select-none px-1">
                          <input
                            type="checkbox"
                            checked={Boolean(step.simultaneous)}
                            onChange={(e) =>
                              handleUpdateStep(step.id, { simultaneous: e.target.checked })
                            }
                            className="size-4 accent-cyan-400"
                          />
                          <span>Simultânea</span>
                        </label>
                      </div>
                    </>
                  )}
                </div>

                {/* Dependências + Dispensa por Operação Inata */}
                {v5Expanded && (
                  <div className="rounded-xl border border-white/10 bg-black/55 p-2.5 flex flex-col gap-2.5">
                    {steps.length > 1 && (
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] uppercase tracking-wider text-cyan-200 font-semibold">
                          Depende dos passos (para cálculo de cadeia L / DAG):
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {steps.map((other, oIdx) => {
                            if (other.id === step.id) return null;
                            const checked = (step.dependsOnStepIds || []).includes(other.id);
                            return (
                              <label
                                key={other.id}
                                className={`px-2 py-1 rounded-lg border text-[11px] cursor-pointer inline-flex items-center gap-1.5 ${
                                  checked
                                    ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-100'
                                    : 'border-white/12 bg-white/[0.03] text-white/70'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => handleToggleDependency(step.id, other.id)}
                                  className="size-3.5 accent-cyan-400"
                                />
                                <span>
                                  #{oIdx + 1} {other.verb || 'Passo'}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="border-t border-white/10 pt-2 flex flex-col gap-2">
                      <label className="inline-flex items-center gap-2 text-[11px] text-emerald-200 font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(step.isInnateDispensation)}
                          onChange={(e) =>
                            handleUpdateStep(step.id, { isInnateDispensation: e.target.checked })
                          }
                          className="size-4 accent-emerald-400"
                        />
                        <span>Dispensar pagamento por Operação Inata (reduz P pago; mantém estrutura)</span>
                      </label>

                      {step.isInnateDispensation && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                          <input
                            type="text"
                            placeholder="Justificativa / Técnica"
                            value={step.dispensationReason || ''}
                            onChange={(e) =>
                              handleUpdateStep(step.id, { dispensationReason: e.target.value })
                            }
                            className={fieldClass}
                          />
                          <input
                            type="text"
                            placeholder="Objeto inato"
                            value={step.innateObject || ''}
                            onChange={(e) =>
                              handleUpdateStep(step.id, { innateObject: e.target.value })
                            }
                            className={fieldClass}
                          />
                          <input
                            type="text"
                            placeholder="Domínio(s) / Condição"
                            value={step.innateDomains || ''}
                            onChange={(e) =>
                              handleUpdateStep(step.id, { innateDomains: e.target.value })
                            }
                            className={fieldClass}
                          />
                          <input
                            type="text"
                            placeholder="Limite / Escopo"
                            value={step.innateLimit || ''}
                            onChange={(e) =>
                              handleUpdateStep(step.id, { innateLimit: e.target.value })
                            }
                            className={fieldClass}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Frases numeradas da sequência */}
      {phrases.length > 0 && (
        <div className="rounded-xl border border-white/10 bg-black/50 p-3 flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-white/55">
            Sequência em frases numeradas ({phrases.length})
          </span>
          <ol className="flex flex-col gap-1 text-xs text-white/85 font-mono leading-relaxed">
            {phrases.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ol>
        </div>
      )}

      {/* Reconhecimento excepcional de operação composta pelo Mestre */}
      {showCompoundOverride && onChangeCompoundOverride && (
        <div className="rounded-xl border border-amber-400/25 bg-black/40 p-3 flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] uppercase tracking-wider font-bold text-amber-300">
              Operação Composta / Override de Passos Validados (Apenas Mestre)
            </span>
            <span className="text-[11px] text-white/55">
              Sem técnica estudada, especialização ou pesquisa registrada, não há desconto automático.
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Total P validado pelo Mestre
              </label>
              <input
                type="number"
                min={0}
                placeholder={`Automático (${steps.length})`}
                value={masterCompoundCountOverride ?? ''}
                onChange={(e) => {
                  const raw = e.target.value.trim();
                  onChangeCompoundOverride(
                    raw === '' ? null : Math.max(0, Math.trunc(Number(raw) || 0)),
                    compoundTechniqueJustification,
                  );
                }}
                className={`${fieldClass} font-mono tabular-nums`}
              />
            </div>
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className="text-[10px] uppercase tracking-wider text-white/50 font-semibold">
                Técnica estudada / Especialização / Pesquisa registrada
              </label>
              <input
                type="text"
                placeholder="Ex: Especialização em Hidromancia I — combina controlar+moldar"
                value={compoundTechniqueJustification}
                onChange={(e) =>
                  onChangeCompoundOverride(masterCompoundCountOverride, e.target.value)
                }
                className={fieldClass}
              />
            </div>
          </div>
          {compoundOverrideNeedsJustification && (
            <p className="text-[11px] text-amber-300 flex items-center gap-1.5">
              <AlertTriangle size={13} />
              <span>
                Informe técnica, especialização ou pesquisa para validar o ajuste composto; mantendo cálculo automático.
              </span>
            </p>
          )}
        </div>
      )}
    </div>
  );
};
