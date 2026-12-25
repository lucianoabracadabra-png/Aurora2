import type { CurrencyTransaction } from '../types';

export const HQ_PROJECT_KINDS = ['projeto', 'reforma', 'evolucao'] as const;
export type HQProjectKind = typeof HQ_PROJECT_KINDS[number];

export const HQ_PROJECT_STATUSES = ['planejado', 'em andamento', 'pausado', 'concluído'] as const;
export type HQProjectStatus = typeof HQ_PROJECT_STATUSES[number];

export const HQ_PROJECT_RARITIES = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'] as const;
export type HQProjectRarity = typeof HQ_PROJECT_RARITIES[number];

export const HQ_DEDICATION_VALUES = [0.5, 1, 2, 3, 5] as const;
export type HQDedication = typeof HQ_DEDICATION_VALUES[number];

export const HQ_PROJECT_QUALITIES = [
  'nao_avaliada',
  'fracassado',
  'deficiente',
  'imperfeito',
  'satisfatorio',
  'superior',
  'excepcional',
  'primoroso',
] as const;
export type HQProjectQuality = typeof HQ_PROJECT_QUALITIES[number];

export const HQ_PROJECT_OUTCOMES = ['bem-sucedido', 'parcial', 'fracasso', 'abandono'] as const;
export type HQProjectOutcome = typeof HQ_PROJECT_OUTCOMES[number];

export const DEFAULT_PROJECT_EXP_DIVISOR = 10;
export const DEFAULT_PROJECT_RARITY: HQProjectRarity = 'II';

export interface ProjectRaritySpec {
  id: HQProjectRarity;
  level: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  label: string;
  fibonacci: number;
  colorHex: string;
  stripeClass: string;
  badgeClass: string;
}

export const PROJECT_RARITIES: readonly ProjectRaritySpec[] = [
  {
    id: 'I',
    level: 1,
    label: 'Trivial',
    fibonacci: 1,
    colorHex: '#94a3b8',
    stripeClass: 'bg-slate-400/80',
    badgeClass: 'border-slate-400/30 bg-slate-500/10 text-slate-300',
  },
  {
    id: 'II',
    level: 2,
    label: 'Comum',
    fibonacci: 1,
    colorHex: '#d4d4d8',
    stripeClass: 'bg-zinc-200/85',
    badgeClass: 'border-zinc-300/35 bg-zinc-400/10 text-zinc-200',
  },
  {
    id: 'III',
    level: 3,
    label: 'Incomum',
    fibonacci: 2,
    colorHex: '#34d399',
    stripeClass: 'bg-emerald-400/85',
    badgeClass: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300',
  },
  {
    id: 'IV',
    level: 4,
    label: 'Raro',
    fibonacci: 3,
    colorHex: '#60a5fa',
    stripeClass: 'bg-blue-400/85',
    badgeClass: 'border-blue-400/30 bg-blue-500/10 text-blue-300',
  },
  {
    id: 'V',
    level: 5,
    label: 'Épico',
    fibonacci: 5,
    colorHex: '#a78bfa',
    stripeClass: 'bg-violet-400/85',
    badgeClass: 'border-violet-400/30 bg-violet-500/10 text-violet-300',
  },
  {
    id: 'VI',
    level: 6,
    label: 'Lendário',
    fibonacci: 8,
    colorHex: '#fbbf24',
    stripeClass: 'bg-amber-400/90',
    badgeClass: 'border-amber-400/35 bg-amber-500/15 text-amber-300',
  },
  {
    id: 'VII',
    level: 7,
    label: 'Transcendental',
    fibonacci: 13,
    colorHex: '#f43f5e',
    stripeClass: 'bg-rose-500/90',
    badgeClass: 'border-rose-500/35 bg-rose-500/15 text-rose-300',
  },
] as const;

export interface DedicationSpec {
  value: HQDedication;
  code: string;
  label: string;
  gmOnly: boolean;
  description: string;
}

export const DEDICATION_LEVELS: readonly DedicationSpec[] = [
  { value: 0.5, code: '0,5×', label: 'Parcial', gmOnly: false, description: 'Tempo dividido ou apoio pontual' },
  { value: 1, code: '1×', label: 'Regular', gmOnly: false, description: 'Jornada padrão diária no projeto' },
  { value: 2, code: '2×', label: 'Integral', gmOnly: false, description: 'Dedicação máxima ordinária' },
  { value: 3, code: '3×', label: 'Excepcional', gmOnly: true, description: 'Ritmo extraordinário autorizado pelo mestre' },
  { value: 5, code: '5×', label: 'Extraordinária', gmOnly: true, description: 'Esforço extremo ou catalisado autorizado pelo mestre' },
] as const;

export interface QualityTierSpec {
  id: HQProjectQuality;
  label: string;
  multiplier: number | null;
  rangeLabel: string;
  toneClass: string;
}

export const PROJECT_QUALITY_TIERS: readonly QualityTierSpec[] = [
  {
    id: 'nao_avaliada',
    label: 'Não Avaliada',
    multiplier: null,
    rangeLabel: 'Sem testes concluídos',
    toneClass: 'border-slate-400/30 bg-slate-500/10 text-slate-300',
  },
  {
    id: 'fracassado',
    label: 'Fracassado',
    multiplier: 0,
    rangeLabel: 'Média ≤ 0',
    toneClass: 'border-rose-500/35 bg-rose-500/15 text-rose-300',
  },
  {
    id: 'deficiente',
    label: 'Deficiente',
    multiplier: 0.25,
    rangeLabel: 'Média > 0 e < 0,5',
    toneClass: 'border-orange-500/35 bg-orange-500/15 text-orange-300',
  },
  {
    id: 'imperfeito',
    label: 'Imperfeito',
    multiplier: 0.5,
    rangeLabel: 'Média 0,5 a < 1',
    toneClass: 'border-amber-400/35 bg-amber-500/15 text-amber-200',
  },
  {
    id: 'satisfatorio',
    label: 'Satisfatório',
    multiplier: 1,
    rangeLabel: 'Média 1 a < 1,5',
    toneClass: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300',
  },
  {
    id: 'superior',
    label: 'Superior',
    multiplier: 1.25,
    rangeLabel: 'Média 1,5 a < 2',
    toneClass: 'border-cyan-400/30 bg-cyan-500/10 text-cyan-300',
  },
  {
    id: 'excepcional',
    label: 'Excepcional',
    multiplier: 1.5,
    rangeLabel: 'Média 2 a < 3',
    toneClass: 'border-violet-400/35 bg-violet-500/15 text-violet-300',
  },
  {
    id: 'primoroso',
    label: 'Primoroso',
    multiplier: 2,
    rangeLabel: 'Média ≥ 3',
    toneClass: 'border-amber-300/45 bg-amber-400/20 text-amber-200',
  },
] as const;

export const DURATION_BUCKETS = ['1-7', '8-30', '31-90', '91-365', '366+'] as const;
export type ProjectDurationBucket = typeof DURATION_BUCKETS[number];

// Matriz 7 × 5: Raridade × Faixa de duração prevista (1–7, 8–30, 31–90, 91–365, 366+ dias)
export const PROJECT_TEST_MATRIX: Record<HQProjectRarity, Record<ProjectDurationBucket, number>> = {
  I: { '1-7': 1, '8-30': 1, '31-90': 1, '91-365': 2, '366+': 2 },
  II: { '1-7': 1, '8-30': 1, '31-90': 2, '91-365': 2, '366+': 3 },
  III: { '1-7': 1, '8-30': 2, '31-90': 2, '91-365': 3, '366+': 4 },
  IV: { '1-7': 2, '8-30': 2, '31-90': 3, '91-365': 4, '366+': 5 },
  V: { '1-7': 2, '8-30': 3, '31-90': 4, '91-365': 5, '366+': 6 },
  VI: { '1-7': 3, '8-30': 4, '31-90': 5, '91-365': 6, '366+': 8 },
  VII: { '1-7': 3, '8-30': 5, '31-90': 6, '91-365': 8, '366+': 10 },
};

export const PROJECT_OUTCOME_LABELS: Record<HQProjectOutcome, string> = {
  'bem-sucedido': 'Bem-sucedido',
  parcial: 'Parcial',
  fracasso: 'Fracasso',
  abandono: 'Abandono',
};

export interface HQProjectParticipant {
  id: string;
  name: string;
  username?: string;
  kind: 'player' | 'recurring-npc' | 'random-npc';
  dedication: HQDedication;
  active: boolean;
  joinedDay?: number;
  leftDay?: number;
  stationAssignmentId?: string;
  stationFacilityId?: string;
  accumulatedJE: number;
  activeDays: number;
  personDays: number;
  lastWorkedDay?: number;
}

export interface HQDedicationChangeEntry {
  id: string;
  participantId: string;
  participantName: string;
  previousDedication?: HQDedication;
  dedication: HQDedication;
  changedAtDay?: number;
  changedAtIso: string;
  changedBy: string;
  action: 'added' | 'changed' | 'paused' | 'resumed' | 'removed';
  reason?: string;
}

export interface HQProjectWorkPeriod {
  id: string;
  fromDay: number;
  toDay: number;
  days: number;
  totalJE: number;
  eligibleCount: number;
  blockedReason?: string;
  recordedAt: string;
  participants: Array<{
    participantId: string;
    name: string;
    dedication: HQDedication;
    je: number;
  }>;
}

export interface HQProjectEvaluation {
  id: string;
  title: string;
  milestonePercent?: number;
  status: 'pendente' | 'realizado' | 'anulado' | 'substituido';
  critical?: boolean;
  origin: 'sugerido' | 'manual';
  characterName?: string;
  characterUsername?: string;
  facilityId?: string;
  stationSlot?: number;
  attributeName?: string;
  skillName?: string;
  difficulty?: number;
  formula?: string;
  rollModifier?: 'normal' | 'vantagem' | 'desvantagem';
  netSuccesses?: number;
  grossHits?: number;
  baseOnes?: number;
  executedDay?: number;
  executedDateLabel?: string;
  executedAt?: string;
  notes?: string;
  mechanicalConsequence?: string;
  narrativeConsequence?: string;
  supersededById?: string;
  voidReason?: string;
  voidedBy?: string;
}

export interface HQProjectReportParticipant {
  id: string;
  name: string;
  kind: 'player' | 'recurring-npc' | 'random-npc';
  dedication: HQDedication;
  activeDays: number;
  personDays: number;
  accumulatedJE: number;
  sharePct: number;
}

export interface HQProjectReport {
  version: 1;
  projectId: string;
  projectName: string;
  projectKind: HQProjectKind;
  rarity: HQProjectRarity;
  rarityLabel: string;
  rarityFibonacci: number;
  facilityId?: string;
  facilityName?: string;
  objective?: string;
  outcome: HQProjectOutcome;
  createdDay?: number;
  startedDay?: number;
  targetDays?: number;
  elapsedDays?: number;
  activeDays: number;
  personDays: number;
  completedDay?: number;
  completedDateLabel?: string;
  completedAtIso: string;
  completedBy: string;
  targetJE?: number;
  accumulatedJE: number;
  eligibleJE: number;
  weightedAverageDedication: number;
  participants: HQProjectReportParticipant[];
  totalTestsPlanned: number;
  completedTestsCount: number;
  pendingTestsCount: number;
  voidedTestsCount: number;
  averageNetSuccesses: number | null;
  calculatedQuality: HQProjectQuality;
  confirmedQuality: HQProjectQuality;
  qualityMultiplier: number;
  qualityOverrideReason?: string;
  evaluations: HQProjectEvaluation[];
  plannedCost?: string;
  actualCost?: string;
  plannedCostCopper?: number;
  actualCostCopper?: number;
  narrativeResult?: string;
  mechanicalEffect?: string;
  generatedLegacy?: string;
  notes?: string;
  expDivisor: number;
  calculatedExp: number;
  creditedExp: number;
  hqXpBefore: number;
  hqXpAfter: number;
  credited: boolean;
  warnings: string[];
  insufficientWorkJustification?: string;
  pendingTestsJustification?: string;
}

export interface HQProjectRollbackNotice {
  previousDay: number;
  newDay: number;
  recordedAt: string;
  acknowledged?: boolean;
}

export interface HQProject {
  id: string;
  name: string;
  status: HQProjectStatus;
  kind?: HQProjectKind;
  rarity?: HQProjectRarity;
  objective?: string;
  facilityId?: string;
  targetDays?: number;
  targetJE?: number;
  createdDay?: number;
  startedDay?: number;
  completedDay?: number;
  lastProcessedDay?: number;
  accumulatedJE?: number;
  activeDays?: number;
  personDays?: number;
  plannedCost?: string;
  actualCost?: string;
  plannedCostCopper?: number;
  actualCostCopper?: number;
  notes?: string;
  participants?: HQProjectParticipant[];
  dedicationHistory?: HQDedicationChangeEntry[];
  workHistory?: HQProjectWorkPeriod[];
  evaluations?: HQProjectEvaluation[];
  rollbackNotice?: HQProjectRollbackNotice;
  completionReport?: HQProjectReport;
}

export interface HQProjectSystemSettings {
  expDivisor: number;
}

export interface HQFacilityLike {
  id: string;
  name: string;
  status: 'operacional' | 'restrito' | 'interditado' | 'em obras';
  availableSkills: string[];
}

export interface HQClockCheckLike {
  core: number;
  attributes: { Robustez: number };
  integrity: { wear: number; compromise: number; rupture: number };
  facilities: HQFacilityLike[];
  projects?: HQProject[];
  xp: number | null;
  projectSettings?: HQProjectSystemSettings;
  lastClockDay?: number;
  log?: Array<{ id: string; at: string; description: string; xp: number; gold: number }>;
  treasuryHistory?: CurrencyTransaction[];
}

export function round2(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatExpValue(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  const rounded = round2(value);
  return rounded.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}

export function formatJEValue(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '0';
  const rounded = round2(value);
  return rounded.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}

export function formatShortPersonName(name: string): string {
  const clean = name.trim().replace(/\s+/g, ' ');
  if (!clean) return '';
  const parts = clean.split(' ');
  if (parts.length <= 1) return clean;
  const last = parts[parts.length - 1];
  const initial = last.charAt(0).toLocaleUpperCase('pt-BR');
  return initial ? `${parts[0]} ${initial}.` : parts[0];
}

export function getRaritySpec(rarity?: HQProjectRarity): ProjectRaritySpec {
  return PROJECT_RARITIES.find((r) => r.id === rarity) ?? PROJECT_RARITIES[1];
}

export function getDedicationSpec(dedication?: number): DedicationSpec {
  return DEDICATION_LEVELS.find((d) => d.value === dedication) ?? DEDICATION_LEVELS[1];
}

export function getQualitySpec(quality?: HQProjectQuality): QualityTierSpec {
  return PROJECT_QUALITY_TIERS.find((q) => q.id === quality) ?? PROJECT_QUALITY_TIERS[0];
}

export function durationBucketForDays(days?: number): ProjectDurationBucket {
  if (!days || days <= 7) return '1-7';
  if (days <= 30) return '8-30';
  if (days <= 90) return '31-90';
  if (days <= 365) return '91-365';
  return '366+';
}

export function suggestedEvaluationCount(rarity: HQProjectRarity = DEFAULT_PROJECT_RARITY, targetDays?: number): number {
  const bucket = durationBucketForDays(targetDays);
  return PROJECT_TEST_MATRIX[rarity][bucket];
}

export function generateMilestonePercents(count: number): number[] {
  if (count <= 0) return [];
  const list: number[] = [];
  for (let i = 1; i <= count; i++) {
    list.push(Math.round((i / count) * 100));
  }
  return list;
}

export function buildSuggestedEvaluations(
  rarity: HQProjectRarity = DEFAULT_PROJECT_RARITY,
  targetDays?: number,
  facilityId?: string,
  makeId: () => string = () => crypto.randomUUID()
): HQProjectEvaluation[] {
  const count = suggestedEvaluationCount(rarity, targetDays);
  const percents = generateMilestonePercents(count);
  return percents.map((pct, index) => ({
    id: makeId(),
    title: count === 1 ? 'Avaliação final do projeto' : `Etapa ${index + 1} (${pct}%)`,
    milestonePercent: pct,
    status: 'pendente',
    origin: 'sugerido',
    difficulty: 10,
    ...(facilityId ? { facilityId } : {}),
  }));
}

export function qualityForNetSuccessMean(mean: number | null): HQProjectQuality {
  if (mean === null || !Number.isFinite(mean)) return 'nao_avaliada';
  if (mean <= 0) return 'fracassado';
  if (mean < 0.5) return 'deficiente';
  if (mean < 1) return 'imperfeito';
  if (mean < 1.5) return 'satisfatorio';
  if (mean < 2) return 'superior';
  if (mean < 3) return 'excepcional';
  return 'primoroso';
}

export function getProjectExpDivisor(hq?: { projectSettings?: HQProjectSystemSettings }): number {
  const raw = hq?.projectSettings?.expDivisor;
  return typeof raw === 'number' && Number.isFinite(raw) && raw >= 1 ? raw : DEFAULT_PROJECT_EXP_DIVISOR;
}

export function calculateProjectExp(
  eligibleJE: number,
  rarity: HQProjectRarity,
  qualityMultiplier: number,
  expDivisor: number = DEFAULT_PROJECT_EXP_DIVISOR
): number {
  const spec = getRaritySpec(rarity);
  const divisor = Math.max(1, Number.isFinite(expDivisor) ? expDivisor : DEFAULT_PROJECT_EXP_DIVISOR);
  const safeJE = Math.max(0, Number.isFinite(eligibleJE) ? eligibleJE : 0);
  const safeMult = Math.max(0, Number.isFinite(qualityMultiplier) ? qualityMultiplier : 0);
  return round2((safeJE * spec.fibonacci * safeMult) / divisor);
}

export function isFacilityOperationalForWork(facility: HQFacilityLike): boolean {
  return facility.status === 'operacional' || (facility.status === 'restrito' && facility.availableSkills.length > 0);
}

export function isHeadquartersOperationalForWork(hq: HQClockCheckLike): boolean {
  const cap = hq.core + hq.attributes.Robustez;
  return hq.integrity.rupture < cap;
}

export interface ProjectMetricsSummary {
  rarity: HQProjectRarity;
  raritySpec: ProjectRaritySpec;
  targetJE: number | undefined;
  accumulatedJE: number;
  eligibleJE: number;
  jeProgressPct: number | undefined;
  startDay: number | undefined;
  elapsedDays: number | undefined;
  activeDays: number;
  personDays: number;
  weightedAverageDedication: number;
  activeParticipantsCount: number;
  totalDailyJE: number;
  validCompletedTests: HQProjectEvaluation[];
  pendingTests: HQProjectEvaluation[];
  reachedPendingTests: HQProjectEvaluation[];
  voidedTests: HQProjectEvaluation[];
  meanNetSuccesses: number | null;
  calculatedQuality: HQProjectQuality;
  calculatedQualitySpec: QualityTierSpec;
  isUnassessed: boolean;
  projectionQualityMultiplier: number;
  projectedExp: number;
  targetProjectedExp: number | undefined;
  expDivisor: number;
  workTargetMet: boolean;
}

export function summarizeProjectMetrics(
  project: HQProject,
  hq?: Pick<HQClockCheckLike, 'projectSettings'>,
  campaignElapsedDay?: number,
  stationStartDays: number[] = []
): ProjectMetricsSummary {
  const rarity: HQProjectRarity = project.rarity ?? DEFAULT_PROJECT_RARITY;
  const raritySpec = getRaritySpec(rarity);
  const expDivisor = getProjectExpDivisor(hq);
  const targetJE = project.targetJE !== undefined && project.targetJE > 0 ? round2(project.targetJE) : undefined;
  const accumulatedJE = round2(project.accumulatedJE ?? 0);
  const eligibleJE = targetJE !== undefined ? round2(Math.min(accumulatedJE, targetJE)) : accumulatedJE;
  const jeProgressPct = targetJE !== undefined
    ? Math.min(100, Math.round((accumulatedJE / targetJE) * 100))
    : undefined;

  const participantStartDays = (project.participants ?? [])
    .map((p) => p.joinedDay)
    .filter((d): d is number => d !== undefined);
  const startDay = project.startedDay ?? (
    stationStartDays.length
      ? Math.min(...stationStartDays)
      : participantStartDays.length
        ? Math.min(...participantStartDays)
        : undefined
  );

  const endReferenceDay = project.status === 'concluído' && project.completedDay !== undefined
    ? project.completedDay
    : campaignElapsedDay;
  const elapsedDays = startDay !== undefined && endReferenceDay !== undefined
    ? Math.max(0, endReferenceDay - startDay)
    : undefined;

  const activeDays = project.activeDays ?? 0;
  const personDays = project.personDays ?? 0;
  const activeParticipants = (project.participants ?? []).filter((p) => p.active);
  const totalDailyJE = round2(activeParticipants.reduce((sum, p) => sum + p.dedication, 0));

  const weightedAverageDedication = personDays > 0
    ? round2(accumulatedJE / personDays)
    : activeParticipants.length > 0
      ? round2(totalDailyJE / activeParticipants.length)
      : 0;

  const evaluations = project.evaluations ?? [];
  const validCompletedTests = evaluations.filter(
    (e) => e.status === 'realizado' && !e.supersededById && typeof e.netSuccesses === 'number'
  );
  const pendingTests = evaluations.filter((e) => e.status === 'pendente');
  const voidedTests = evaluations.filter((e) => e.status === 'anulado' || e.status === 'substituido');

  const reachedPendingTests = pendingTests.filter((e) => {
    if (e.milestonePercent === undefined) return true;
    if (jeProgressPct !== undefined) return jeProgressPct >= e.milestonePercent;
    if (elapsedDays !== undefined && project.targetDays && project.targetDays > 0) {
      return Math.round((elapsedDays / project.targetDays) * 100) >= e.milestonePercent;
    }
    return false;
  });

  const meanNetSuccesses = validCompletedTests.length > 0
    ? round2(validCompletedTests.reduce((sum, t) => sum + (t.netSuccesses ?? 0), 0) / validCompletedTests.length)
    : null;

  const calculatedQuality = qualityForNetSuccessMean(meanNetSuccesses);
  const calculatedQualitySpec = getQualitySpec(calculatedQuality);
  const isUnassessed = validCompletedTests.length === 0;
  const projectionQualityMultiplier = isUnassessed ? 1 : (calculatedQualitySpec.multiplier ?? 0);
  const projectedExp = calculateProjectExp(eligibleJE, rarity, projectionQualityMultiplier, expDivisor);
  const targetProjectedExp = targetJE !== undefined
    ? calculateProjectExp(targetJE, rarity, projectionQualityMultiplier, expDivisor)
    : undefined;
  const workTargetMet = targetJE === undefined ? accumulatedJE > 0 : accumulatedJE >= targetJE;

  return {
    rarity,
    raritySpec,
    targetJE,
    accumulatedJE,
    eligibleJE,
    jeProgressPct,
    startDay,
    elapsedDays,
    activeDays,
    personDays,
    weightedAverageDedication,
    activeParticipantsCount: activeParticipants.length,
    totalDailyJE,
    validCompletedTests,
    pendingTests,
    reachedPendingTests,
    voidedTests,
    meanNetSuccesses,
    calculatedQuality,
    calculatedQualitySpec,
    isUnassessed,
    projectionQualityMultiplier,
    projectedExp,
    targetProjectedExp,
    expDivisor,
    workTargetMet,
  };
}

export function advanceHeadquartersProjectsForClock<T extends HQClockCheckLike>(
  hq: T,
  prevDay: number,
  nextDay: number,
  recordedAt: string,
  makeId: () => string = () => crypto.randomUUID()
): T {
  const projects = hq.projects ?? [];
  if (nextDay === prevDay) {
    return hq.lastClockDay === nextDay ? hq : { ...hq, lastClockDay: nextDay };
  }

  // Retrocesso manual da data oficial: preserva histórico sem recalcular/apagar, registrando alerta administrativo.
  if (nextDay < prevDay) {
    const nextProjects = projects.map((p) => {
      if (p.status === 'concluído') return p;
      const relevantLastDay = p.lastProcessedDay ?? p.startedDay;
      if (relevantLastDay !== undefined && relevantLastDay > nextDay) {
        return {
          ...p,
          rollbackNotice: {
            previousDay: prevDay,
            newDay: nextDay,
            recordedAt,
            acknowledged: false,
          },
        };
      }
      return p;
    });
    return {
      ...hq,
      lastClockDay: nextDay,
      projects: nextProjects,
    };
  }

  const hqOperational = isHeadquartersOperationalForWork(hq);
  const nextProjects = projects.map((project) => {
    if (project.status !== 'em andamento') return project;

    // Idempotência estrita: nunca reprocessar dias já computados.
    const cursor = project.lastProcessedDay !== undefined ? Math.max(prevDay, project.lastProcessedDay) : prevDay;
    const deltaDays = nextDay - cursor;
    if (deltaDays <= 0) return project;

    const projectFacility = project.facilityId ? hq.facilities.find((f) => f.id === project.facilityId) : undefined;
    const projectFacilityBlocked = !hqOperational || (project.facilityId !== undefined && (!projectFacility || !isFacilityOperationalForWork(projectFacility)));

    const currentParticipants = project.participants ?? [];
    if (currentParticipants.length === 0) {
      // Sem participantes alocados, não acumula trabalho, apenas avança o cursor sem inventar JE.
      return { ...project, lastProcessedDay: nextDay };
    }

    if (projectFacilityBlocked) {
      const reason = !hqOperational
        ? 'QG interditado por ruptura de integridade'
        : `${projectFacility?.name ?? 'Instalação vinculada'} indisponível (${projectFacility?.status ?? 'ausente'})`;
      const blockedPeriod: HQProjectWorkPeriod = {
        id: makeId(),
        fromDay: cursor,
        toDay: nextDay,
        days: deltaDays,
        totalJE: 0,
        eligibleCount: 0,
        blockedReason: reason,
        recordedAt,
        participants: [],
      };
      return {
        ...project,
        lastProcessedDay: nextDay,
        workHistory: [blockedPeriod, ...(project.workHistory ?? [])].slice(0, 100),
      };
    }

    const periodParticipants: HQProjectWorkPeriod['participants'] = [];
    let addedJE = 0;
    let eligibleCount = 0;

    const nextParticipants = currentParticipants.map((part) => {
      if (!part.active) return part;
      if (part.stationFacilityId) {
        const stFac = hq.facilities.find((f) => f.id === part.stationFacilityId);
        if (!stFac || !isFacilityOperationalForWork(stFac)) {
          return part;
        }
      }
      eligibleCount++;
      const gainedJE = round2(deltaDays * part.dedication);
      addedJE = round2(addedJE + gainedJE);
      periodParticipants.push({
        participantId: part.id,
        name: part.name,
        dedication: part.dedication,
        je: gainedJE,
      });
      return {
        ...part,
        accumulatedJE: round2(part.accumulatedJE + gainedJE),
        activeDays: part.activeDays + deltaDays,
        personDays: part.personDays + deltaDays,
        lastWorkedDay: nextDay,
      };
    });

    if (eligibleCount === 0) {
      return { ...project, lastProcessedDay: nextDay };
    }

    const period: HQProjectWorkPeriod = {
      id: makeId(),
      fromDay: cursor,
      toDay: nextDay,
      days: deltaDays,
      totalJE: addedJE,
      eligibleCount,
      recordedAt,
      participants: periodParticipants,
    };

    return {
      ...project,
      startedDay: project.startedDay ?? cursor,
      lastProcessedDay: nextDay,
      accumulatedJE: round2((project.accumulatedJE ?? 0) + addedJE),
      activeDays: (project.activeDays ?? 0) + deltaDays,
      personDays: (project.personDays ?? 0) + deltaDays * eligibleCount,
      participants: nextParticipants,
      workHistory: [period, ...(project.workHistory ?? [])].slice(0, 100),
    };
  });

  return {
    ...hq,
    lastClockDay: nextDay,
    projects: nextProjects,
  };
}

export interface CompleteProjectInput {
  outcome: HQProjectOutcome;
  confirmedQuality: HQProjectQuality;
  qualityOverrideReason?: string;
  approvedEligibleJE?: number;
  actualCost?: string;
  actualCostCopper?: number;
  narrativeResult?: string;
  mechanicalEffect?: string;
  generatedLegacy?: string;
  insufficientWorkJustification?: string;
  pendingTestsJustification?: string;
  completedDay?: number;
  completedDateLabel?: string;
  completedAtIso: string;
  completedBy: string;
}

export function buildProjectCompletionReport(
  project: HQProject,
  hq: Pick<HQClockCheckLike, 'facilities' | 'projectSettings' | 'xp'>,
  input: CompleteProjectInput
): { completedProject: HQProject; creditedExp: number; report: HQProjectReport } {
  if (project.status === 'concluído' || project.completionReport?.credited) {
    throw Error('Este projeto já foi concluído e creditado.');
  }
  if (input.confirmedQuality === 'nao_avaliada') {
    throw Error('Defina e confirme a qualidade final do resultado antes de concluir o projeto.');
  }

  const summary = summarizeProjectMetrics(project, hq, input.completedDay);
  const warnings: string[] = [];

  if (summary.targetJE !== undefined && summary.accumulatedJE < summary.targetJE) {
    if (!input.insufficientWorkJustification?.trim()) {
      throw Error('As Jornadas Efetivas acumuladas ainda estão abaixo da meta. Informe justificativa do mestre para concluir.');
    }
    warnings.push(`JE acumulado (${formatJEValue(summary.accumulatedJE)}) inferior à meta (${formatJEValue(summary.targetJE)}).`);
  }

  if (summary.pendingTests.length > 0) {
    if (!input.pendingTestsJustification?.trim()) {
      throw Error('Existem testes de avaliação pendentes. Realize-os, anule-os ou informe justificativa do mestre para concluir.');
    }
    warnings.push(`${summary.pendingTests.length} avaliação(ões) pendente(s) no encerramento.`);
  }

  if (!summary.isUnassessed && input.confirmedQuality !== summary.calculatedQuality) {
    if (!input.qualityOverrideReason?.trim()) {
      throw Error('Informe a justificativa ao alterar manualmente a qualidade calculada.');
    }
  }

  const qualitySpec = getQualitySpec(input.confirmedQuality);
  const qualityMultiplier = qualitySpec.multiplier ?? 0;

  let eligibleJE = summary.eligibleJE;
  if (input.approvedEligibleJE !== undefined) {
    if (!Number.isFinite(input.approvedEligibleJE) || input.approvedEligibleJE < 0 || input.approvedEligibleJE > Math.max(summary.accumulatedJE, summary.targetJE ?? 0)) {
      throw Error('Valor de JE elegível inválido.');
    }
    eligibleJE = round2(input.approvedEligibleJE);
  }

  // Projetos abandonados ou fracassados ainda calculam pela fórmula conforme qualidade (Fracassado = 0×), mas se for abandono sem sucesso garantido, respeita a qualidade selecionada.
  const calculatedExp = calculateProjectExp(eligibleJE, summary.rarity, qualityMultiplier, summary.expDivisor);
  const creditedExp = calculatedExp;
  const hqXpBefore = round2(hq.xp ?? 0);
  const hqXpAfter = round2(hqXpBefore + creditedExp);

  const facilityName = project.facilityId
    ? hq.facilities.find((f) => f.id === project.facilityId)?.name
    : undefined;

  const totalJE = summary.accumulatedJE;
  const participantsSnapshot: HQProjectReportParticipant[] = (project.participants ?? []).map((p) => ({
    id: p.id,
    name: p.name,
    kind: p.kind,
    dedication: p.dedication,
    activeDays: p.activeDays,
    personDays: p.personDays,
    accumulatedJE: round2(p.accumulatedJE),
    sharePct: totalJE > 0 ? round2((p.accumulatedJE / totalJE) * 100) : 0,
  }));

  const report: HQProjectReport = {
    version: 1,
    projectId: project.id,
    projectName: project.name,
    projectKind: project.kind ?? 'projeto',
    rarity: summary.rarity,
    rarityLabel: summary.raritySpec.label,
    rarityFibonacci: summary.raritySpec.fibonacci,
    ...(project.facilityId ? { facilityId: project.facilityId } : {}),
    ...(facilityName ? { facilityName } : {}),
    ...(project.objective ? { objective: project.objective } : {}),
    outcome: input.outcome,
    ...(project.createdDay !== undefined ? { createdDay: project.createdDay } : {}),
    ...(summary.startDay !== undefined ? { startedDay: summary.startDay } : {}),
    ...(project.targetDays !== undefined ? { targetDays: project.targetDays } : {}),
    ...(summary.elapsedDays !== undefined ? { elapsedDays: summary.elapsedDays } : {}),
    activeDays: summary.activeDays,
    personDays: summary.personDays,
    ...(input.completedDay !== undefined ? { completedDay: input.completedDay } : {}),
    ...(input.completedDateLabel ? { completedDateLabel: input.completedDateLabel } : {}),
    completedAtIso: input.completedAtIso,
    completedBy: input.completedBy,
    ...(summary.targetJE !== undefined ? { targetJE: summary.targetJE } : {}),
    accumulatedJE: summary.accumulatedJE,
    eligibleJE,
    weightedAverageDedication: summary.weightedAverageDedication,
    participants: participantsSnapshot,
    totalTestsPlanned: (project.evaluations ?? []).length - summary.voidedTests.length,
    completedTestsCount: summary.validCompletedTests.length,
    pendingTestsCount: summary.pendingTests.length,
    voidedTestsCount: summary.voidedTests.length,
    averageNetSuccesses: summary.meanNetSuccesses,
    calculatedQuality: summary.calculatedQuality,
    confirmedQuality: input.confirmedQuality,
    qualityMultiplier,
    ...(input.qualityOverrideReason?.trim() ? { qualityOverrideReason: input.qualityOverrideReason.trim() } : {}),
    evaluations: (project.evaluations ?? []).map((e) => ({ ...e })),
    ...(project.plannedCost ? { plannedCost: project.plannedCost } : {}),
    ...(input.actualCost?.trim() ? { actualCost: input.actualCost.trim() } : project.actualCost ? { actualCost: project.actualCost } : {}),
    ...(project.plannedCostCopper !== undefined ? { plannedCostCopper: project.plannedCostCopper } : {}),
    ...(input.actualCostCopper !== undefined ? { actualCostCopper: input.actualCostCopper } : project.actualCostCopper !== undefined ? { actualCostCopper: project.actualCostCopper } : {}),
    ...(input.narrativeResult?.trim() ? { narrativeResult: input.narrativeResult.trim() } : {}),
    ...(input.mechanicalEffect?.trim() ? { mechanicalEffect: input.mechanicalEffect.trim() } : {}),
    ...(input.generatedLegacy?.trim() ? { generatedLegacy: input.generatedLegacy.trim() } : {}),
    ...(project.notes ? { notes: project.notes } : {}),
    expDivisor: summary.expDivisor,
    calculatedExp,
    creditedExp,
    hqXpBefore,
    hqXpAfter,
    credited: true,
    warnings,
    ...(input.insufficientWorkJustification?.trim() ? { insufficientWorkJustification: input.insufficientWorkJustification.trim() } : {}),
    ...(input.pendingTestsJustification?.trim() ? { pendingTestsJustification: input.pendingTestsJustification.trim() } : {}),
  };

  const completedProject: HQProject = {
    ...project,
    status: 'concluído',
    completedDay: input.completedDay ?? project.completedDay,
    ...(input.actualCost?.trim() ? { actualCost: input.actualCost.trim() } : {}),
    ...(input.actualCostCopper !== undefined ? { actualCostCopper: input.actualCostCopper } : {}),
    completionReport: report,
  };

  return { completedProject, creditedExp, report };
}
