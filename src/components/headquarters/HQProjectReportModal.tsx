import React from 'react';
import {
  FileText,
  Users,
  Dices,
  Coins,
  Sparkles,
  Award,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import { Modal } from '../ui/Modal';
import { HQOperatorBadge } from './HQTags';
import {
  PROJECT_OUTCOME_LABELS,
  getRaritySpec,
  getQualitySpec,
  formatExpValue,
  formatJEValue,
  type HQProjectReport,
  type HQProject,
} from '../../utils/headquartersProjects';

function SectionTitle({
  icon: Icon,
  title,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
}) {
  return (
    <div className="flex items-center gap-1.5 border-b border-white/10 pb-1.5 mb-2">
      <Icon size={13} className="text-amber-300 shrink-0" />
      <h4 className="text-[10px] uppercase tracking-widest font-semibold text-amber-200/90">
        {title}
      </h4>
    </div>
  );
}

const dotClassForKind = (kind: 'player' | 'recurring-npc' | 'random-npc') =>
  kind === 'player'
    ? 'bg-amber-400 shadow-[0_0_5px_rgba(251,191,36,0.75)]'
    : kind === 'recurring-npc'
      ? 'bg-emerald-400 shadow-[0_0_5px_rgba(52,211,153,0.75)]'
      : 'bg-white/90';

export function HQProjectReportContent({ report }: { report: HQProjectReport }) {
  const raritySpec = getRaritySpec(report.rarity);
  const qualitySpec = getQualitySpec(report.confirmedQuality);
  const calcQualitySpec = getQualitySpec(report.calculatedQuality);

  return (
    <div className="space-y-4 text-xs text-slate-200">
      {/* 1. Identificação */}
      <section className="relative rounded-xl border border-white/10 bg-white/[.025] p-3 overflow-hidden pl-4">
        <span className={`absolute inset-y-0 left-0 w-1 ${raritySpec.stripeClass}`} aria-hidden="true" />
        <SectionTitle icon={FileText} title="1. Identificação" />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-white">{report.projectName}</h3>
            <p className="text-[11px] text-slate-400">
              {report.projectKind === 'reforma'
                ? 'Reforma'
                : report.projectKind === 'evolucao'
                  ? 'Evolução'
                  : 'Projeto'}
              {report.facilityName ? ` · ${report.facilityName}` : ' · Geral / QG'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`inline-flex items-center rounded border px-2 py-0.5 text-[10px] font-medium ${raritySpec.badgeClass}`}>
              Raridade {report.rarity} · {report.rarityLabel} ({report.rarityFibonacci}×)
            </span>
            <span className="inline-flex items-center rounded border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-200">
              {PROJECT_OUTCOME_LABELS[report.outcome]}
            </span>
          </div>
        </div>
        {report.objective && <p className="mt-2 text-slate-300 leading-relaxed">{report.objective}</p>}
      </section>

      {/* 2. Trabalho realizado */}
      <section className="rounded-xl border border-white/10 bg-white/[.025] p-3">
        <SectionTitle icon={Users} title="2. Trabalho realizado" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
          <div className="rounded-lg bg-black/25 p-2">
            <span className="block text-[10px] text-white/45">JE Elegível / Acumulado</span>
            <span className="font-mono text-sm text-amber-200">
              {formatJEValue(report.eligibleJE)} / {formatJEValue(report.accumulatedJE)}
              {report.targetJE !== undefined ? ` (meta ${formatJEValue(report.targetJE)})` : ''}
            </span>
          </div>
          <div className="rounded-lg bg-black/25 p-2">
            <span className="block text-[10px] text-white/45">Dedicação média pond.</span>
            <span className="font-mono text-sm text-slate-100">
              {report.weightedAverageDedication.toLocaleString('pt-BR')}×
            </span>
          </div>
          <div className="rounded-lg bg-black/25 p-2">
            <span className="block text-[10px] text-white/45">Dias ativos / Pessoa-dia</span>
            <span className="font-mono text-sm text-slate-100">
              {report.activeDays}d · {report.personDays} p·d
            </span>
          </div>
          <div className="rounded-lg bg-black/25 p-2">
            <span className="block text-[10px] text-white/45">Início → Conclusão</span>
            <span className="font-mono text-sm text-slate-100">
              {report.startedDay !== undefined ? `Dia ${report.startedDay}` : '—'} →{' '}
              {report.completedDay !== undefined ? `Dia ${report.completedDay}` : '—'}
              {report.elapsedDays !== undefined ? ` (${report.elapsedDays}d)` : ''}
            </span>
          </div>
        </div>

        {report.participants.length > 0 ? (
          <div className="space-y-1.5">
            {report.participants.map((p) => (
              <div key={p.id} className="rounded-lg border border-white/5 bg-black/20 p-2 space-y-1">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <HQOperatorBadge dotClass={dotClassForKind(p.kind)} name={p.name} title={p.name} />
                    <span className="text-[11px] font-mono text-slate-400">
                      {p.dedication.toLocaleString('pt-BR')}× · {p.activeDays}d
                    </span>
                  </div>
                  <div className="font-mono text-xs text-amber-200">
                    {formatJEValue(p.accumulatedJE)} JE ({p.sharePct.toLocaleString('pt-BR')}%)
                  </div>
                </div>
                <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-amber-400/75"
                    style={{ width: `${Math.min(100, Math.max(0, p.sharePct))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-white/45">Sem contribuições individuais registradas.</p>
        )}
      </section>

      {/* 3. Avaliações */}
      <section className="rounded-xl border border-white/10 bg-white/[.025] p-3">
        <SectionTitle icon={Dices} title="3. Avaliações e qualidade" />
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium ${qualitySpec.toneClass}`}>
              Qualidade Confirmada: {qualitySpec.label} ({report.qualityMultiplier}×)
            </span>
            {report.calculatedQuality !== report.confirmedQuality && (
              <span className="text-[11px] text-white/60">
                Calculada: {calcQualitySpec.label}
              </span>
            )}
          </div>
          <span className="font-mono text-[11px] text-slate-300">
            Média: {report.averageNetSuccesses !== null ? report.averageNetSuccesses.toLocaleString('pt-BR') : '—'} ·{' '}
            {report.completedTestsCount}/{report.totalTestsPlanned} concluído(s)
            {report.voidedTestsCount > 0 ? ` · ${report.voidedTestsCount} anulado(s)` : ''}
          </span>
        </div>
        {report.qualityOverrideReason && (
          <p className="text-[11px] text-amber-200/90 mb-2">
            Ajuste manual de qualidade: {report.qualityOverrideReason}
          </p>
        )}
        {report.evaluations.length > 0 ? (
          <div className="space-y-1.5">
            {report.evaluations.map((ev) => (
              <div
                key={ev.id}
                className={
                  'rounded-lg border border-white/5 bg-black/20 p-2 ' +
                  (ev.status === 'anulado' || ev.status === 'substituido' ? 'opacity-60' : '')
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-200">{ev.title}</span>
                  <span className="font-mono text-[11px]">
                    {ev.status === 'realizado'
                      ? `${(ev.netSuccesses ?? 0) >= 0 ? '+' : ''}${ev.netSuccesses} suc.`
                      : ev.status}
                  </span>
                </div>
                {(ev.formula || ev.skillName || ev.characterName) && (
                  <div className="text-[10px] text-white/50 mt-0.5">
                    {[ev.characterName, ev.skillName, ev.attributeName, ev.formula, ev.difficulty ? `Dif ${ev.difficulty}` : undefined]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                )}
                {ev.voidReason && <div className="text-[10px] text-rose-300 mt-0.5">Motivo: {ev.voidReason}</div>}
                {(ev.mechanicalConsequence || ev.narrativeConsequence) && (
                  <div className="text-[11px] text-slate-300 mt-1">
                    {[ev.mechanicalConsequence, ev.narrativeConsequence].filter(Boolean).join(' — ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-white/45">Nenhuma avaliação registrada.</p>
        )}
      </section>

      {/* 4. Economia */}
      <section className="rounded-xl border border-white/10 bg-white/[.025] p-3">
        <SectionTitle icon={Coins} title="4. Economia" />
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-black/25 p-2">
            <span className="block text-[10px] text-white/45">Custo Previsto</span>
            <span className="text-slate-200">{report.plannedCost || 'Não especificado'}</span>
          </div>
          <div className="rounded-lg bg-black/25 p-2">
            <span className="block text-[10px] text-white/45">Custo Real</span>
            <span className="text-slate-200">{report.actualCost || 'Não especificado'}</span>
          </div>
        </div>
      </section>

      {/* 5. Resultados e legado */}
      <section className="rounded-xl border border-white/10 bg-white/[.025] p-3 space-y-2">
        <SectionTitle icon={Award} title="5. Resultados e legado" />
        <div>
          <span className="text-[10px] uppercase text-white/45">Resultado narrativo: </span>
          <span className="text-slate-200">{report.narrativeResult || 'Sem registro narrativo adicional.'}</span>
        </div>
        {report.mechanicalEffect && (
          <div>
            <span className="text-[10px] uppercase text-white/45">Efeito mecânico: </span>
            <span className="text-emerald-200">{report.mechanicalEffect}</span>
          </div>
        )}
        {report.generatedLegacy && (
          <div>
            <span className="text-[10px] uppercase text-white/45">Legado gerado: </span>
            <span className="text-amber-200">{report.generatedLegacy}</span>
          </div>
        )}
      </section>

      {/* 6. Progressão coletiva */}
      <section className="rounded-xl border border-violet-400/25 bg-violet-500/10 p-3">
        <SectionTitle icon={Sparkles} title="6. Progressão coletiva (EXP do QG)" />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <div className="font-mono text-xs text-violet-200">
              ({formatJEValue(report.eligibleJE)} JE × {report.rarityFibonacci} × {report.qualityMultiplier}×) /{' '}
              {report.expDivisor} = {formatExpValue(report.calculatedExp)} EXP
            </div>
            <div className="text-[11px] text-violet-300/80">
              Saldo do QG: {formatExpValue(report.hqXpBefore)} →{' '}
              <strong className="text-white">{formatExpValue(report.hqXpAfter)} EXP</strong>
            </div>
          </div>
          <div className="font-mono text-xl text-violet-100 tabular-nums">
            +{formatExpValue(report.creditedExp)} EXP
          </div>
        </div>
      </section>

      {/* 7. Validação */}
      <section className="rounded-xl border border-white/10 bg-white/[.025] p-3 space-y-1.5">
        <SectionTitle icon={ShieldCheck} title="7. Validação" />
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
          <span>
            Confirmado por: <strong className="text-white">{report.completedBy}</strong>
          </span>
          <span className="font-mono text-white/60">
            {new Date(report.completedAtIso).toLocaleString('pt-BR')}
          </span>
        </div>
        {report.warnings.length > 0 && (
          <ul className="list-disc list-inside text-[11px] text-amber-200 space-y-0.5">
            {report.warnings.map((w, idx) => (
              <li key={idx}>{w}</li>
            ))}
          </ul>
        )}
        {report.insufficientWorkJustification && (
          <p className="text-[11px] text-slate-300">
            Justificativa (JE): {report.insufficientWorkJustification}
          </p>
        )}
        {report.pendingTestsJustification && (
          <p className="text-[11px] text-slate-300">
            Justificativa (Testes): {report.pendingTestsJustification}
          </p>
        )}
      </section>
    </div>
  );
}

export function HQProjectReportModal({
  isOpen,
  onClose,
  report,
}: {
  isOpen: boolean;
  onClose: () => void;
  report: HQProjectReport | null;
}) {
  return (
    <Modal
      isOpen={isOpen && Boolean(report)}
      onClose={onClose}
      title="Relatório Institucional de Projeto"
      subtitle={report?.projectName}
      icon={<FileText size={18} />}
      theme="amber"
      maxWidth="2xl"
    >
      {report && <HQProjectReportContent report={report} />}
    </Modal>
  );
}

export function HQCompletedProjectsArchiveModal({
  isOpen,
  onClose,
  projects,
  onSelectReport,
}: {
  isOpen: boolean;
  onClose: () => void;
  projects: HQProject[];
  onSelectReport: (report: HQProjectReport) => void;
}) {
  const completed = projects.filter((p) => p.status === 'concluído');
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Histórico de Projetos Concluídos"
      icon={<Clock size={18} />}
      theme="amber"
      maxWidth="lg"
    >
      <div className="space-y-2">
        {completed.length ? (
          completed.map((p) => {
            const spec = getRaritySpec(p.rarity);
            const rep = p.completionReport;
            return (
              <div
                key={p.id}
                className="relative rounded-xl border border-white/10 bg-white/[.025] p-3 pl-4 flex items-center justify-between gap-2 overflow-hidden"
              >
                <span className={`absolute inset-y-0 left-0 w-1 ${spec.stripeClass}`} aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-100 truncate">{p.name}</div>
                  <div className="text-[11px] text-slate-400">
                    {rep
                      ? `${getQualitySpec(rep.confirmedQuality).label} · +${formatExpValue(rep.creditedExp)} EXP · ${formatJEValue(rep.eligibleJE)} JE`
                      : 'Concluído (registro legado)'}
                  </div>
                </div>
                {rep ? (
                  <button
                    type="button"
                    onClick={() => onSelectReport(rep)}
                    className="rounded-lg border border-amber-400/35 bg-amber-500/15 px-2.5 py-1.5 text-xs text-amber-200 hover:bg-amber-500/25 shrink-0 cursor-pointer"
                  >
                    Ver relatório
                  </button>
                ) : (
                  <span className="text-[10px] text-white/40 shrink-0">Sem relatório</span>
                )}
              </div>
            );
          })
        ) : (
          <p className="text-xs text-white/45">Nenhum projeto concluído registrado ainda.</p>
        )}
      </div>
    </Modal>
  );
}
