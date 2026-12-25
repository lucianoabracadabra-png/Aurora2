import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Dices,
  AlertTriangle,
  Settings,
  Ban,
  FolderKanban,
  Sparkles,
} from 'lucide-react';
import { Modal } from '../ui/Modal';
import {
  HQ_AXES,
  HQ_SKILLS,
  facilityType,
  type Headquarters,
  type HQProject,
  type HQProjectEvaluation,
  type HQProjectKind,
  type HQProjectOutcome,
  type HQProjectQuality,
  type HQProjectRarity,
  type HQSkill,
} from '../../utils/headquarters';
import {
  PROJECT_RARITIES,
  PROJECT_QUALITY_TIERS,
  PROJECT_OUTCOME_LABELS,
  HQ_PROJECT_OUTCOMES,
  DEFAULT_PROJECT_RARITY,
  suggestedEvaluationCount,
  calculateProjectExp,
  summarizeProjectMetrics,
  getQualitySpec,
  getProjectExpDivisor,
  formatExpValue,
  formatJEValue,
  round2,
} from '../../utils/headquartersProjects';
import type { HQProjectAction } from '../../utils/headquartersWorkspace';
import type { DiceRollRequest } from '../../utils/diceRollRequest';
import { headquartersSkillRequest } from '../../utils/headquartersRoll';

const input =
  'w-full min-w-0 rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-400/60';
const btn =
  'min-h-10 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200 hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer';
const primary = btn + ' !border-amber-400/35 !bg-amber-500/15 !text-amber-100';
const label = 'block text-[10px] uppercase tracking-wider text-white/45 mb-1';

export interface ProjectOperatorOption {
  name: string;
  username?: string;
  kind?: 'player' | 'recurring-npc';
}

export function HQProjectFormModal({
  isOpen,
  onClose,
  q,
  editingProj,
  presetFacilityId,
  campaignElapsedDay,
  editingSheet,
  onSaveSheet,
  projectChange,
}: {
  isOpen: boolean;
  onClose: () => void;
  q: Headquarters;
  editingProj: HQProject | null;
  presetFacilityId?: string;
  campaignElapsedDay?: number;
  editingSheet: boolean;
  onSaveSheet: (next: Headquarters) => void;
  projectChange?: (action: HQProjectAction) => Promise<void>;
}) {
  const [name, setName] = useState('');
  const [kind, setKind] = useState<HQProjectKind>('projeto');
  const [rarity, setRarity] = useState<HQProjectRarity>(DEFAULT_PROJECT_RARITY);
  const [status, setStatus] = useState<HQProject['status']>('em andamento');
  const [objective, setObjective] = useState('');
  const [facilityId, setFacilityId] = useState('');
  const [targetDaysDraft, setTargetDaysDraft] = useState('');
  const [targetJEDraft, setTargetJEDraft] = useState('');
  const [startedDayDraft, setStartedDayDraft] = useState('');
  const [plannedCost, setPlannedCost] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setName(editingProj?.name ?? '');
    setKind(editingProj?.kind ?? 'projeto');
    setRarity(editingProj?.rarity ?? DEFAULT_PROJECT_RARITY);
    setStatus(editingProj?.status === 'concluído' ? 'em andamento' : (editingProj?.status ?? 'em andamento'));
    setObjective(editingProj?.objective ?? '');
    setFacilityId(editingProj?.facilityId ?? presetFacilityId ?? '');
    setTargetDaysDraft(editingProj?.targetDays !== undefined ? String(editingProj.targetDays) : '');
    setTargetJEDraft(editingProj?.targetJE !== undefined ? String(editingProj.targetJE) : '');
    setStartedDayDraft(
      editingProj?.startedDay !== undefined
        ? String(editingProj.startedDay)
        : campaignElapsedDay !== undefined
          ? String(campaignElapsedDay)
          : ''
    );
    setPlannedCost(editingProj?.plannedCost ?? '');
    setNotes(editingProj?.notes ?? '');
    setError('');
  }, [isOpen, editingProj, presetFacilityId, campaignElapsedDay]);

  const parsedDays = targetDaysDraft.trim() !== '' ? Number(targetDaysDraft) : undefined;
  const validDays = parsedDays === undefined || (Number.isSafeInteger(parsedDays) && parsedDays >= 1 && parsedDays <= 10000);
  const suggestedTests = suggestedEvaluationCount(rarity, validDays ? parsedDays : undefined);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || busy) return;
    if (!validDays) {
      setError('Prazo inválido (entre 1 e 10.000 dias).');
      return;
    }
    const parsedJE = targetJEDraft.trim() !== '' ? Number(targetJEDraft.replace(',', '.')) : undefined;
    if (parsedJE !== undefined && (!Number.isFinite(parsedJE) || parsedJE < 0.5 || parsedJE > 1000000)) {
      setError('Jornadas Efetivas alvo inválidas (mínimo 0,5).');
      return;
    }
    const parsedStart = startedDayDraft.trim() !== '' ? Number(startedDayDraft) : undefined;
    if (parsedStart !== undefined && (!Number.isSafeInteger(parsedStart) || parsedStart < 0)) {
      setError('Dia de início inválido.');
      return;
    }
    setError('');

    if (editingSheet) {
      const nextEntry: HQProject = {
        ...(editingProj ?? {}),
        id: editingProj?.id ?? crypto.randomUUID(),
        name: name.trim(),
        status,
        kind,
        rarity,
        ...(objective.trim() ? { objective: objective.trim() } : { objective: undefined }),
        ...(facilityId ? { facilityId } : { facilityId: undefined }),
        ...(parsedDays !== undefined ? { targetDays: parsedDays } : { targetDays: undefined }),
        ...(parsedJE !== undefined ? { targetJE: round2(parsedJE) } : { targetJE: undefined }),
        ...(parsedStart !== undefined ? { startedDay: parsedStart } : { startedDay: undefined }),
        ...(plannedCost.trim() ? { plannedCost: plannedCost.trim() } : { plannedCost: undefined }),
        ...(notes.trim() ? { notes: notes.trim() } : { notes: undefined }),
      };
      const nextList = editingProj
        ? (q.projects ?? []).map((x) => (x.id === editingProj.id ? nextEntry : x))
        : [...(q.projects ?? []), nextEntry];
      onSaveSheet({ ...q, projects: nextList });
      onClose();
      return;
    }

    if (!projectChange) return;
    setBusy(true);
    try {
      if (editingProj) {
        await projectChange({
          kind: 'update',
          id: editingProj.id,
          name: name.trim(),
          projectKind: kind,
          rarity,
          status,
          objective: objective.trim() || null,
          facilityId: facilityId || null,
          targetDays: parsedDays ?? null,
          targetJE: parsedJE !== undefined ? round2(parsedJE) : null,
          startedDay: parsedStart ?? null,
          plannedCost: plannedCost.trim() || null,
          notes,
        });
      } else {
        await projectChange({
          kind: 'create',
          name: name.trim(),
          projectKind: kind,
          rarity,
          status,
          objective: objective.trim() || undefined,
          facilityId: facilityId || undefined,
          targetDays: parsedDays,
          targetJE: parsedJE !== undefined ? round2(parsedJE) : undefined,
          createdDay: campaignElapsedDay,
          startedDay: parsedStart,
          plannedCost: plannedCost.trim() || undefined,
          notes,
          autoSuggestEvaluations: true,
        });
      }
      onClose();
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : 'Não foi possível salvar o projeto.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!busy) onClose();
      }}
      title={editingProj ? 'Editar projeto' : 'Novo projeto'}
      icon={<FolderKanban size={18} />}
      theme="amber"
      maxWidth="lg"
    >
      <form onSubmit={(e) => void submit(e)} className="space-y-3">
        <label className="block">
          <span className={label}>Nome do projeto / reforma</span>
          <input
            className={input}
            placeholder="Ex: Restaurar forja antiga"
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className={label}>Natureza</span>
            <select className={input} value={kind} onChange={(e) => setKind(e.target.value as HQProjectKind)}>
              <option value="projeto">Projeto</option>
              <option value="reforma">Reforma / Reparo</option>
              <option value="evolucao">Evolução</option>
            </select>
          </label>
          <label className="block">
            <span className={label}>Raridade</span>
            <select className={input} value={rarity} onChange={(e) => setRarity(e.target.value as HQProjectRarity)}>
              {PROJECT_RARITIES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.id} — {r.label} ({r.fibonacci}×)
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className={label}>Instalação vinculada</span>
            <select className={input} value={facilityId} onChange={(e) => setFacilityId(e.target.value)}>
              <option value="">Geral / Todo o QG</option>
              {q.facilities.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={label}>Estado inicial</span>
            <select
              className={input}
              value={status}
              onChange={(e) => setStatus(e.target.value as HQProject['status'])}
            >
              <option value="planejado">Planejado</option>
              <option value="em andamento">Em andamento</option>
              <option value="pausado">Pausado</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <label className="block">
            <span className={label}>Prazo (dias)</span>
            <input
              className={input}
              type="number"
              min={1}
              max={10000}
              placeholder="Ex: 30"
              value={targetDaysDraft}
              onChange={(e) => setTargetDaysDraft(e.target.value)}
            />
          </label>
          <label className="block">
            <span className={label}>Meta (JE)</span>
            <input
              className={input}
              type="number"
              step="0.5"
              min={0.5}
              max={1000000}
              placeholder={targetDaysDraft || 'Ex: 30'}
              value={targetJEDraft}
              onChange={(e) => setTargetJEDraft(e.target.value)}
            />
          </label>
          <label className="block">
            <span className={label}>
              Início {campaignElapsedDay !== undefined ? `(dia ${campaignElapsedDay})` : ''}
            </span>
            <input
              className={input}
              type="number"
              min={0}
              placeholder="Dia"
              value={startedDayDraft}
              onChange={(e) => setStartedDayDraft(e.target.value)}
            />
          </label>
        </div>

        {!editingProj && (
          <div className="rounded-xl border border-white/10 bg-white/[.02] px-3 py-2 text-[11px] text-slate-300 flex items-center justify-between gap-2">
            <span>Testes sugeridos pela matriz (Raridade {rarity})</span>
            <span className="font-mono font-semibold text-amber-200">{suggestedTests} etapa(s)</span>
          </div>
        )}

        <label className="block">
          <span className={label}>Objetivo do projeto</span>
          <input
            className={input}
            maxLength={600}
            placeholder="O que este projeto busca construir, descobrir ou resolver"
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
          />
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className={label}>Custo previsto</span>
            <input
              className={input}
              maxLength={200}
              placeholder="Ex: 120 ouro e insumos"
              value={plannedCost}
              onChange={(e) => setPlannedCost(e.target.value)}
            />
          </label>
          <label className="block">
            <span className={label}>Observações</span>
            <input
              className={input}
              maxLength={800}
              placeholder="Notas opcionais"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
        </div>

        {error && (
          <p role="alert" className="text-xs text-rose-300">
            {error}
          </p>
        )}
        <button type="submit" disabled={!name.trim() || busy} className={primary + ' w-full'}>
          {busy ? 'Salvando…' : editingProj ? 'Salvar projeto' : 'Criar projeto'}
        </button>
      </form>
    </Modal>
  );
}

export function HQProjectRollLauncherModal({
  isOpen,
  onClose,
  q,
  project,
  evaluation,
  gm,
  actor,
  operators,
  campaignElapsedDay,
  onRoll,
  projectChange,
}: {
  isOpen: boolean;
  onClose: () => void;
  q: Headquarters;
  project: HQProject | null;
  evaluation: HQProjectEvaluation | null;
  gm: boolean;
  actor: { username: string; name?: string };
  operators: ProjectOperatorOption[];
  campaignElapsedDay?: number;
  onRoll?: (req: DiceRollRequest) => void;
  projectChange: (action: HQProjectAction) => Promise<void>;
}) {
  const facilityId = evaluation?.facilityId ?? project?.facilityId;
  const linkedFacility = facilityId ? q.facilities.find((f) => f.id === facilityId) : undefined;
  const defaultSkill = (evaluation?.skillName as HQSkill | undefined) ?? (linkedFacility ? facilityType(linkedFacility).primary : 'Pesquisa');

  const [mode, setMode] = useState<'dice' | 'manual'>('dice');
  const [skill, setSkill] = useState<HQSkill>(defaultSkill);
  const [difficulty, setDifficulty] = useState<number>(10);
  const [executorName, setExecutorName] = useState('');
  const [executorUsername, setExecutorUsername] = useState<string | undefined>();
  const [manualSuccesses, setManualSuccesses] = useState<number>(1);
  const [manualAttr, setManualAttr] = useState('');
  const [mechNote, setMechNote] = useState('');
  const [narrNote, setNarrNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || !project || !evaluation) return;
    setMode('dice');
    setSkill((evaluation.skillName as HQSkill | undefined) ?? (linkedFacility ? facilityType(linkedFacility).primary : 'Pesquisa'));
    setDifficulty(evaluation.difficulty ?? 10);
    const firstActive = project.participants?.find((p) => p.active);
    setExecutorName(evaluation.characterName ?? firstActive?.name ?? actor.name ?? actor.username);
    setExecutorUsername(evaluation.characterUsername ?? firstActive?.username);
    setManualSuccesses(1);
    setManualAttr(evaluation.attributeName ?? '');
    setMechNote(evaluation.mechanicalConsequence ?? '');
    setNarrNote(evaluation.narrativeConsequence ?? '');
    setError('');
  }, [isOpen, project, evaluation, linkedFacility, actor.name, actor.username]);

  if (!project || !evaluation) return null;

  const launchDice = () => {
    if (!onRoll) return;
    const req = headquartersSkillRequest(q, skill, facilityId, { username: actor.username, gm }, true);
    if (!req) {
      setError('Não foi possível preparar a rolagem para esta perícia.');
      return;
    }
    req.projectEvaluation = {
      projectId: project.id,
      projectName: project.name,
      evaluationId: evaluation.id,
      evaluationTitle: evaluation.title,
      suggestedDifficulty: difficulty,
      characterName: executorName.trim() || undefined,
      characterUsername: executorUsername,
      facilityId,
    };
    onClose();
    onRoll(req);
  };

  const submitManual = async () => {
    if (!gm || busy) return;
    setBusy(true);
    setError('');
    try {
      await projectChange({
        kind: 'manageEvaluation',
        id: project.id,
        op: 'record',
        evaluationId: evaluation.id,
        manualEntry: true,
        formula: 'Manual (Mestre)',
        skillName: skill,
        attributeName: manualAttr.trim() || undefined,
        difficulty,
        netSuccesses: manualSuccesses,
        characterName: executorName.trim() || undefined,
        characterUsername: executorUsername,
        facilityId,
        executedDay: campaignElapsedDay,
        mechanicalConsequence: mechNote.trim() || undefined,
        narrativeConsequence: narrNote.trim() || undefined,
      });
      onClose();
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : 'Não foi possível registrar o resultado.');
    } finally {
      setBusy(false);
    }
  };

  const participantChoices = project.participants ?? [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!busy) onClose();
      }}
      title={evaluation.title}
      subtitle={`Projeto: ${project.name}`}
      icon={<Dices size={18} />}
      theme="cyan"
    >
      <div className="space-y-3">
        {gm && (
          <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Modo de registro da avaliação">
            <button
              type="button"
              onClick={() => setMode('dice')}
              className={
                'rounded-xl border min-h-9 text-xs font-medium cursor-pointer ' +
                (mode === 'dice'
                  ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                  : 'border-white/10 bg-white/5 text-white/60')
              }
            >
              Rolar no Sistema
            </button>
            <button
              type="button"
              onClick={() => setMode('manual')}
              className={
                'rounded-xl border min-h-9 text-xs font-medium cursor-pointer ' +
                (mode === 'manual'
                  ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
                  : 'border-white/10 bg-white/5 text-white/60')
              }
            >
              Registro Manual (Mestre)
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className={label}>Perícia do QG</span>
            <select className={input} value={skill} onChange={(e) => setSkill(e.target.value as HQSkill)}>
              {HQ_AXES.map((axis) => (
                <optgroup key={axis.name} label={axis.name}>
                  {axis.skills.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={label}>Dificuldade</span>
            <input
              className={input}
              type="number"
              min={1}
              max={50}
              value={difficulty}
              onChange={(e) => setDifficulty(Math.max(1, Math.min(50, Math.floor(Number(e.target.value) || 10))))}
            />
          </label>
        </div>

        <label className="block">
          <span className={label}>Responsável pelo teste</span>
          <input
            className={input}
            list="hq-eval-executors"
            maxLength={80}
            value={executorName}
            onChange={(e) => {
              const val = e.target.value;
              setExecutorName(val);
              const matched =
                participantChoices.find((p) => p.name.toLowerCase() === val.trim().toLowerCase()) ??
                operators.find((o) => o.name.toLowerCase() === val.trim().toLowerCase());
              setExecutorUsername(matched?.username);
            }}
          />
          <datalist id="hq-eval-executors">
            {participantChoices.map((p) => (
              <option key={p.id} value={p.name} />
            ))}
            {operators.map((o) => (
              <option key={o.username ?? o.name} value={o.name} />
            ))}
          </datalist>
        </label>

        {mode === 'manual' && gm && (
          <div className="space-y-2.5 rounded-xl border border-amber-400/20 bg-amber-500/5 p-3">
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className={label}>Saldo de sucessos</span>
                <input
                  className={input}
                  type="number"
                  min={-20}
                  max={50}
                  value={manualSuccesses}
                  onChange={(e) => setManualSuccesses(Math.floor(Number(e.target.value) || 0))}
                />
              </label>
              <label className="block">
                <span className={label}>Atributo (opcional)</span>
                <input
                  className={input}
                  placeholder="Ex: Repertório"
                  value={manualAttr}
                  onChange={(e) => setManualAttr(e.target.value)}
                />
              </label>
            </div>
            <label className="block">
              <span className={label}>Consequência mecânica (opcional)</span>
              <input className={input} value={mechNote} onChange={(e) => setMechNote(e.target.value)} />
            </label>
            <label className="block">
              <span className={label}>Consequência narrativa (opcional)</span>
              <input className={input} value={narrNote} onChange={(e) => setNarrNote(e.target.value)} />
            </label>
          </div>
        )}

        {error && (
          <p role="alert" className="text-xs text-rose-300">
            {error}
          </p>
        )}

        {mode === 'dice' ? (
          <button type="button" onClick={launchDice} className={primary + ' w-full flex items-center justify-center gap-2'}>
            <Dices size={15} /> Abrir Rolador de Dados
          </button>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={() => void submitManual()}
            className={primary + ' w-full flex items-center justify-center gap-2'}
          >
            <CheckCircle2 size={15} /> {busy ? 'Registrando…' : 'Registrar Resultado Manual'}
          </button>
        )}
      </div>
    </Modal>
  );
}

export function HQProjectVoidModal({
  isOpen,
  onClose,
  project,
  evaluation,
  projectChange,
}: {
  isOpen: boolean;
  onClose: () => void;
  project: HQProject | null;
  evaluation: HQProjectEvaluation | null;
  projectChange: (action: HQProjectAction) => Promise<void>;
}) {
  const [reason, setReason] = useState('');
  const [replaceWithNew, setReplaceWithNew] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setReason('');
    setReplaceWithNew(true);
    setError('');
  }, [isOpen]);

  if (!project || !evaluation) return null;

  const confirm = async () => {
    if (!reason.trim() || busy) return;
    setBusy(true);
    setError('');
    try {
      await projectChange({
        kind: 'manageEvaluation',
        id: project.id,
        op: 'void',
        evaluationId: evaluation.id,
        reason: reason.trim(),
        replaceWithNew,
      });
      onClose();
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : 'Não foi possível anular o teste.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!busy) onClose();
      }}
      title="Anular ou substituir avaliação"
      subtitle={evaluation.title}
      icon={<Ban size={18} />}
      theme="rose"
    >
      <div className="space-y-3">
        <p className="text-xs text-slate-300">
          O registro anterior será preservado no histórico como auditado ({replaceWithNew ? 'Substituído' : 'Anulado'}) sem contar na média de sucessos.
        </p>
        <label className="block">
          <span className={label}>Motivo obrigatório (Mestre)</span>
          <textarea
            rows={2}
            className={input}
            placeholder="Ex: Rolagem feita sem o atributo correto / repetida por erro de regra"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </label>
        <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
          <input
            type="checkbox"
            checked={replaceWithNew}
            onChange={(e) => setReplaceWithNew(e.target.checked)}
          />
          Abrir nova avaliação pendente substituta para esta etapa
        </label>
        {error && (
          <p role="alert" className="text-xs text-rose-300">
            {error}
          </p>
        )}
        <button
          type="button"
          disabled={!reason.trim() || busy}
          onClick={() => void confirm()}
          className={
            btn +
            ' w-full !border-rose-400/40 !bg-rose-500/20 !text-rose-100 font-medium'
          }
        >
          {busy ? 'Processando…' : replaceWithNew ? 'Substituir Avaliação' : 'Anular Avaliação'}
        </button>
      </div>
    </Modal>
  );
}

export function HQProjectCompletionModal({
  isOpen,
  onClose,
  q,
  project,
  campaignElapsedDay,
  projectChange,
  onCompletedReport,
}: {
  isOpen: boolean;
  onClose: () => void;
  q: Headquarters;
  project: HQProject | null;
  campaignElapsedDay?: number;
  projectChange: (action: HQProjectAction) => Promise<void>;
  onCompletedReport?: (projectId: string) => void;
}) {
  const summary = project ? summarizeProjectMetrics(project, q, campaignElapsedDay) : null;
  const [outcome, setOutcome] = useState<HQProjectOutcome>('bem-sucedido');
  const [confirmedQuality, setConfirmedQuality] = useState<HQProjectQuality>('satisfatorio');
  const [qualityOverrideReason, setQualityOverrideReason] = useState('');
  const [approvedJEDraft, setApprovedJEDraft] = useState('');
  const [actualCost, setActualCost] = useState('');
  const [narrativeResult, setNarrativeResult] = useState('');
  const [mechanicalEffect, setMechanicalEffect] = useState('');
  const [generatedLegacy, setGeneratedLegacy] = useState('');
  const [insufficientWorkJustification, setInsufficientWorkJustification] = useState('');
  const [pendingTestsJustification, setPendingTestsJustification] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || !project || !summary) return;
    setOutcome('bem-sucedido');
    setConfirmedQuality(summary.calculatedQuality === 'nao_avaliada' ? 'satisfatorio' : summary.calculatedQuality);
    setQualityOverrideReason('');
    setApprovedJEDraft(String(summary.eligibleJE));
    setActualCost(project.actualCost ?? project.plannedCost ?? '');
    setNarrativeResult('');
    setMechanicalEffect('');
    setGeneratedLegacy('');
    setInsufficientWorkJustification('');
    setPendingTestsJustification('');
    setError('');
  }, [isOpen, project?.id]);

  if (!project || !summary) return null;

  const workShort = summary.targetJE !== undefined && summary.accumulatedJE < summary.targetJE;
  const hasPendingTests = summary.pendingTests.length > 0;
  const qualityOverridden = !summary.isUnassessed && confirmedQuality !== summary.calculatedQuality;
  const parsedApprovedJE = Number(approvedJEDraft.replace(',', '.'));
  const validApprovedJE = Number.isFinite(parsedApprovedJE) && parsedApprovedJE >= 0 ? round2(parsedApprovedJE) : summary.eligibleJE;
  const qualitySpec = getQualitySpec(confirmedQuality);
  const previewExp = calculateProjectExp(
    validApprovedJE,
    summary.rarity,
    qualitySpec.multiplier ?? 0,
    summary.expDivisor
  );

  const confirmCompletion = async () => {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await projectChange({
        kind: 'complete',
        id: project.id,
        input: {
          outcome,
          confirmedQuality,
          qualityOverrideReason: qualityOverrideReason.trim() || undefined,
          approvedEligibleJE: validApprovedJE,
          actualCost: actualCost.trim() || undefined,
          narrativeResult: narrativeResult.trim() || undefined,
          mechanicalEffect: mechanicalEffect.trim() || undefined,
          generatedLegacy: generatedLegacy.trim() || undefined,
          insufficientWorkJustification: insufficientWorkJustification.trim() || undefined,
          pendingTestsJustification: pendingTestsJustification.trim() || undefined,
          completedDay: campaignElapsedDay,
        },
      });
      onClose();
      onCompletedReport?.(project.id);
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : 'Não foi possível concluir o projeto.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!busy) onClose();
      }}
      title="Confirmar conclusão do projeto"
      subtitle={project.name}
      icon={<CheckCircle2 size={18} />}
      theme="emerald"
      maxWidth="lg"
    >
      <div className="space-y-3">
        <div className="rounded-xl border border-white/10 bg-white/[.03] p-3 grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-[10px] uppercase text-white/45">JE Elegível</div>
            <div className="font-mono text-base text-slate-100">
              {formatJEValue(summary.eligibleJE)}
              {summary.targetJE ? ` / ${formatJEValue(summary.targetJE)}` : ''}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-white/45">Raridade</div>
            <div className="font-mono text-base text-amber-200">
              {summary.rarity} ({summary.raritySpec.fibonacci}×)
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-white/45">Média Sucessos</div>
            <div className="font-mono text-base text-cyan-200">
              {summary.meanNetSuccesses !== null ? summary.meanNetSuccesses.toLocaleString('pt-BR') : '—'}
            </div>
          </div>
        </div>

        {(workShort || hasPendingTests || summary.isUnassessed) && (
          <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 p-3 space-y-2 text-xs text-amber-200">
            <div className="flex items-center gap-1.5 font-semibold">
              <AlertTriangle size={14} /> Pendências / Alertas antes do fechamento
            </div>
            {workShort && (
              <p>
                • Trabalho acumulado ({formatJEValue(summary.accumulatedJE)} JE) abaixo da meta (
                {formatJEValue(summary.targetJE)} JE).
              </p>
            )}
            {hasPendingTests && <p>• Existem {summary.pendingTests.length} avaliação(ões) pendente(s).</p>}
            {summary.isUnassessed && (
              <p>• Nenhum teste realizado (Não Avaliada). Selecione manualmente a qualidade final abaixo.</p>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className={label}>Desfecho</span>
            <select
              className={input}
              value={outcome}
              onChange={(e) => setOutcome(e.target.value as HQProjectOutcome)}
            >
              {HQ_PROJECT_OUTCOMES.map((o) => (
                <option key={o} value={o}>
                  {PROJECT_OUTCOME_LABELS[o]}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={label}>Qualidade Confirmada</span>
            <select
              className={input}
              value={confirmedQuality}
              onChange={(e) => setConfirmedQuality(e.target.value as HQProjectQuality)}
            >
              {PROJECT_QUALITY_TIERS.filter((t) => t.id !== 'nao_avaliada').map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label} ({t.multiplier}×)
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className={label}>JE Elegível Aprovado</span>
            <input
              className={input}
              type="number"
              step="0.25"
              min={0}
              max={Math.max(summary.accumulatedJE, summary.targetJE ?? 0)}
              value={approvedJEDraft}
              onChange={(e) => setApprovedJEDraft(e.target.value)}
            />
          </label>
          <label className="block">
            <span className={label}>Custo Real</span>
            <input
              className={input}
              placeholder="Ex: 110 ouro"
              value={actualCost}
              onChange={(e) => setActualCost(e.target.value)}
            />
          </label>
        </div>

        {workShort && (
          <label className="block">
            <span className={label}>Justificativa por JE insuficiente *</span>
            <input
              className={input}
              placeholder="Motivo para concluir antes da meta de trabalho"
              value={insufficientWorkJustification}
              onChange={(e) => setInsufficientWorkJustification(e.target.value)}
            />
          </label>
        )}

        {hasPendingTests && (
          <label className="block">
            <span className={label}>Justificativa por testes pendentes *</span>
            <input
              className={input}
              placeholder="Motivo para encerrar com etapas sem rolagem"
              value={pendingTestsJustification}
              onChange={(e) => setPendingTestsJustification(e.target.value)}
            />
          </label>
        )}

        {qualityOverridden && (
          <label className="block">
            <span className={label}>Justificativa da alteração de qualidade *</span>
            <input
              className={input}
              placeholder="Motivo para divergir da qualidade calculada"
              value={qualityOverrideReason}
              onChange={(e) => setQualityOverrideReason(e.target.value)}
            />
          </label>
        )}

        <label className="block">
          <span className={label}>Resultado narrativo</span>
          <textarea
            rows={2}
            className={input}
            placeholder="O que aconteceu na ficção ao finalizar este projeto"
            value={narrativeResult}
            onChange={(e) => setNarrativeResult(e.target.value)}
          />
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className={label}>Efeito mecânico</span>
            <input
              className={input}
              placeholder="Bônus, obra, item ou reforma"
              value={mechanicalEffect}
              onChange={(e) => setMechanicalEffect(e.target.value)}
            />
          </label>
          <label className="block">
            <span className={label}>Legado gerado</span>
            <input
              className={input}
              placeholder="Marcos permanentes para a Casa"
              value={generatedLegacy}
              onChange={(e) => setGeneratedLegacy(e.target.value)}
            />
          </label>
        </div>

        <div className="rounded-xl border border-violet-400/30 bg-violet-500/10 p-3 flex items-center justify-between gap-2">
          <div className="text-xs text-violet-200">
            <div className="font-semibold flex items-center gap-1.5">
              <Sparkles size={13} /> EXP Coletivo Calculado
            </div>
            <div className="text-[11px] text-violet-300/80 font-mono mt-0.5">
              ({formatJEValue(validApprovedJE)} × {summary.raritySpec.fibonacci} × {qualitySpec.multiplier ?? 0}) /{' '}
              {summary.expDivisor}
            </div>
          </div>
          <div className="font-mono text-2xl font-light text-violet-100 tabular-nums">
            +{formatExpValue(previewExp)}
          </div>
        </div>

        {error && (
          <p role="alert" className="text-xs text-rose-300">
            {error}
          </p>
        )}

        <button
          type="button"
          disabled={busy}
          onClick={() => void confirmCompletion()}
          className={
            btn +
            ' w-full !border-emerald-400/40 !bg-emerald-500/20 !text-emerald-100 font-semibold flex items-center justify-center gap-2'
          }
        >
          <CheckCircle2 size={15} /> {busy ? 'Creditando…' : 'Confirmar Conclusão e Creditar EXP'}
        </button>
      </div>
    </Modal>
  );
}

export function HQProjectSettingsModal({
  isOpen,
  onClose,
  q,
  projectChange,
}: {
  isOpen: boolean;
  onClose: () => void;
  q: Headquarters;
  projectChange: (action: HQProjectAction) => Promise<void>;
}) {
  const [divisor, setDivisor] = useState(String(getProjectExpDivisor(q)));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setDivisor(String(getProjectExpDivisor(q)));
      setError('');
    }
  }, [isOpen, q]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(divisor.replace(',', '.'));
    if (!Number.isFinite(num) || num < 1 || num > 1000) {
      setError('Informe um divisor válido entre 1 e 1000.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await projectChange({ kind: 'updateSettings', expDivisor: num });
      onClose();
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : 'Não foi possível salvar a configuração.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!busy) onClose();
      }}
      title="Fórmula de EXP dos Projetos"
      subtitle="Configuração exclusiva do Mestre"
      icon={<Settings size={18} />}
      theme="violet"
    >
      <form onSubmit={(e) => void save(e)} className="space-y-3">
        <p className="text-xs text-slate-300 leading-relaxed">
          Fórmula vigente: <span className="font-mono text-violet-200">(JE elegível × Raridade × Qualidade) / divisor</span>.
          Alterar o divisor atualiza projeções e novos encerramentos sem alterar relatórios históricos já concluídos.
        </p>
        <label className="block">
          <span className={label}>Divisor de EXP (padrão: 10)</span>
          <input
            className={input}
            type="number"
            step="0.5"
            min={1}
            max={1000}
            value={divisor}
            onChange={(e) => setDivisor(e.target.value)}
          />
        </label>
        {error && (
          <p role="alert" className="text-xs text-rose-300">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className={primary + ' w-full'}>
          {busy ? 'Salvando…' : 'Salvar divisor'}
        </button>
      </form>
    </Modal>
  );
}
