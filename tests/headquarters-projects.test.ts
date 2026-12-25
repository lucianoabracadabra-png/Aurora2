import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  PROJECT_RARITIES,
  PROJECT_TEST_MATRIX,
  DEDICATION_LEVELS,
  PROJECT_QUALITY_TIERS,
  DEFAULT_PROJECT_EXP_DIVISOR,
  round2,
  formatExpValue,
  formatJEValue,
  formatShortPersonName,
  suggestedEvaluationCount,
  buildSuggestedEvaluations,
  qualityForNetSuccessMean,
  calculateProjectExp,
  summarizeProjectMetrics,
  advanceHeadquartersProjectsForClock,
  type HQProject,
  type HQProjectEvaluation,
} from '../src/utils/headquartersProjects';
import { createHeadquarters, integrityCapacity, type Headquarters } from '../src/utils/headquarters';
import { createDefaultCampaignWorkspace } from '../src/utils/campaignWorkspace';
import {
  prepareHeadquartersSave,
  prepareHeadquartersStationChange,
  prepareHeadquartersProjectChange,
} from '../src/utils/headquartersWorkspace';
import {
  createCampaignClock,
  advanceCalendarDays,
  goToCalendarDate,
  prepareClockSave,
} from '../src/utils/campaignClock';
import { HQOperatorBadge } from '../src/components/headquarters/HQTags';
import { Projects } from '../src/components/headquarters/HeadquartersDetails';
import { HQProjectReportContent } from '../src/components/headquarters/HQProjectReportModal';
import { HeadquartersTraits as HQTraits } from '../src/components/headquarters/HeadquartersTraits';

const gm = { role: 'gamemaster', username: 'gm', name: 'Mestre' } as const;
const alice = { role: 'player', username: 'alice', name: 'Ariana Vance' } as const;
const bob = { role: 'player', username: 'bob', name: 'Teso Chartreuse' } as const;
const fundedHQ = () => ({ ...createHeadquarters('main'), xp: 10, gold: 1000 });

test('formatShortPersonName abrevia o sobrenome para [Nome S.] e preserva nomes curtos', () => {
  assert.equal(formatShortPersonName('Adamastor Valença'), 'Adamastor V.');
  assert.equal(formatShortPersonName('Mara'), 'Mara');
  assert.equal(formatShortPersonName('Teso de Chartreuse'), 'Teso C.');
  assert.equal(formatShortPersonName(''), '');
});

test('raridades (I–VII Fibonacci), matriz 7x5 e sugestão de marcos seguem as tabelas', () => {
  assert.deepEqual(
    PROJECT_RARITIES.map((r) => [r.id, r.fibonacci]),
    [
      ['I', 1],
      ['II', 1],
      ['III', 2],
      ['IV', 3],
      ['V', 5],
      ['VI', 8],
      ['VII', 13],
    ]
  );
  assert.equal(suggestedEvaluationCount('I', 5), 1);
  assert.equal(suggestedEvaluationCount('IV', 30), 2);
  assert.equal(suggestedEvaluationCount('V', 60), 4);
  assert.equal(suggestedEvaluationCount('VI', 120), 6);
  assert.equal(suggestedEvaluationCount('VII', 500), 10);
  assert.equal(Object.keys(PROJECT_TEST_MATRIX).length, 7);

  const suggested = buildSuggestedEvaluations('IV', 45, 'library');
  assert.equal(suggested.length, 3);
  assert.deepEqual(
    suggested.map((e) => e.milestonePercent),
    [33, 67, 100]
  );
  assert.equal(suggested[2].difficulty, 10);
  assert.ok(suggested.every((e) => e.status === 'pendente' && e.origin === 'sugerido' && e.facilityId === 'library'));
});

test('faixas de qualidade e fórmula de EXP coletivo com frações e divisor global', () => {
  assert.equal(qualityForNetSuccessMean(null), 'nao_avaliada');
  assert.equal(qualityForNetSuccessMean(0), 'fracassado');
  assert.equal(qualityForNetSuccessMean(-1), 'fracassado');
  assert.equal(qualityForNetSuccessMean(0.25), 'deficiente');
  assert.equal(qualityForNetSuccessMean(0.5), 'imperfeito');
  assert.equal(qualityForNetSuccessMean(1.2), 'satisfatorio');
  assert.equal(qualityForNetSuccessMean(1.5), 'superior');
  assert.equal(qualityForNetSuccessMean(2.5), 'excepcional');
  assert.equal(qualityForNetSuccessMean(3), 'primoroso');
  assert.equal(PROJECT_QUALITY_TIERS.length, 8);

  // EXP = round2((JE_elegível × mult_raridade × mult_qualidade) / divisor)
  // Raridade IV (3) × Superior (1.25) × 10 JE / divisor 10 = 3.75 EXP
  assert.equal(calculateProjectExp(10, 'IV', 1.25, 10), 3.75);
  // Raridade VII (13) × Primoroso (2) × 5.5 JE / divisor 10 = 14.3 EXP
  assert.equal(calculateProjectExp(5.5, 'VII', 2, 10), 14.3);
  // Divisor customizado (ex: 5) dobra o EXP resultante
  assert.equal(calculateProjectExp(10, 'III', 1, 5), 4);
  assert.equal(DEFAULT_PROJECT_EXP_DIVISOR, 10);
  assert.equal(formatExpValue(3.75), '3,75');
  assert.equal(formatJEValue(12.5), '12,5');
});

test('avanço do calendário oficial via prepareClockSave acumula JE com idempotência e preserva prazos excedidos', () => {
  let ws = createDefaultCampaignWorkspace(['alice', 'bob']);
  const initClock = createCampaignClock('main');
  ws = { ...ws, clocks: { main: initClock } };
  ws = prepareHeadquartersSave(ws, 'main', gm, true, fundedHQ(), 0, '2026-12-20T10:00:00.000Z').workspace;

  // Cria projeto Raridade IV com meta de 20 dias / 20 JE vinculado à Biblioteca
  const created = prepareHeadquartersProjectChange(
    ws,
    'main',
    alice,
    false,
    {
      kind: 'create',
      name: 'Mapeamento Estelar',
      rarity: 'IV',
      facilityId: 'library',
      targetDays: 20,
      targetJE: 20,
      createdDay: 0,
      startedDay: 0,
    },
    1,
    '2026-12-20T10:05:00.000Z'
  );
  const projectId = created.headquarters.projects![0].id;
  ws = created.workspace;

  // Ocupar estação vinculando Ariana (1x padrão) e depois promover Teso direto (2x)
  const occ1 = prepareHeadquartersStationChange(
    ws,
    'main',
    alice,
    false,
    {
      kind: 'occupy',
      facilityId: 'library',
      slot: 1,
      activity: 'Cartografia',
      operator: 'Ariana Vance',
      operatorUsername: 'alice',
      operatorKind: 'player',
      projectId,
      startedDay: 0,
    },
    2,
    '2026-12-20T10:06:00.000Z'
  );
  ws = occ1.workspace;
  const occ2 = prepareHeadquartersProjectChange(
    ws,
    'main',
    bob,
    false,
    {
      kind: 'manageParticipant',
      id: projectId,
      op: 'add',
      name: 'Teso Chartreuse',
      username: 'bob',
      participantKind: 'player',
      dedication: 2,
    },
    3,
    '2026-12-20T10:07:00.000Z'
  );
  ws = occ2.workspace;

  // Avança +6 dias -> Ariana (1x * 6 = 6 JE) + Teso (2x * 6 = 12 JE) = 18 JE
  let clock = advanceCalendarDays(initClock, 6);
  let savedClock = prepareClockSave(ws, 'main', gm, true, clock, 0, '2026-12-21T10:00:00.000Z');
  ws = savedClock.workspace;
  let proj = (ws.headquarters!.main as Headquarters).projects![0];
  assert.equal(proj.accumulatedJE, 18);
  assert.equal(proj.activeDays, 6);
  assert.equal(proj.personDays, 12);
  assert.equal(proj.lastProcessedDay, 6);
  const evalCountAfterStart = proj.evaluations!.length;

  // Salvar o mesmo elapsedDay novamente (mesmo dia) é estritamente idempotente
  const noopClock = prepareClockSave(ws, 'main', gm, true, savedClock.clock, savedClock.clock.revision, '2026-12-21T10:01:00.000Z');
  ws = noopClock.workspace;
  proj = (ws.headquarters!.main as Headquarters).projects![0];
  assert.equal(proj.accumulatedJE, 18);

  // Avança +30 dias via goToCalendarDate (ultrapassa prazo de 20d/20JE, não cria testes extras!)
  clock = advanceCalendarDays(noopClock.clock, 30);
  const jumpTarget = { year: 537, month: 2, day: 1 };
  const jumped = goToCalendarDate(clock, 'tormenta', jumpTarget);
  savedClock = prepareClockSave(ws, 'main', gm, true, jumped, noopClock.clock.revision, '2026-12-22T10:00:00.000Z');
  ws = savedClock.workspace;
  proj = (ws.headquarters!.main as Headquarters).projects![0];
  const deltaDays = jumped.elapsedDay - 6;
  assert.equal(proj.accumulatedJE, round2(18 + deltaDays * 3));
  assert.equal(proj.evaluations!.length, evalCountAfterStart);

  // Retrocesso de data não apaga trabalho nem trava, e gera rollbackNotice para revisão do mestre
  const backClock = advanceCalendarDays(savedClock.clock, -5);
  const rolledBack = prepareClockSave(ws, 'main', gm, true, backClock, savedClock.clock.revision, '2026-12-23T10:00:00.000Z');
  const projAfterRollback = (rolledBack.workspace.headquarters!.main as Headquarters).projects![0];
  assert.equal(projAfterRollback.accumulatedJE, round2(18 + deltaDays * 3));
  assert.ok(projAfterRollback.rollbackNotice);
  assert.equal(projAfterRollback.rollbackNotice?.acknowledged, false);
});

test('projeto pausado, sem participantes, com instalação interditada ou QG em ruptura não acumula JE', () => {
  const hq = fundedHQ();
  const baseProject: HQProject = {
    id: 'p-1',
    name: 'Obra',
    status: 'em andamento',
    rarity: 'III',
    facilityId: 'library',
    lastProcessedDay: 0,
    participants: [
      { id: 'u1', name: 'Mara', kind: 'recurring-npc', dedication: 1, active: true, accumulatedJE: 0, activeDays: 0, personDays: 0 },
    ],
  };

  // Pausado
  const pausedRes = advanceHeadquartersProjectsForClock({ ...hq, projects: [{ ...baseProject, status: 'pausado' }] }, 0, 5, 'now');
  assert.equal(pausedRes.projects![0].accumulatedJE, undefined);

  // Sem participantes
  const emptyRes = advanceHeadquartersProjectsForClock({ ...hq, projects: [{ ...baseProject, participants: [] }] }, 0, 5, 'now');
  assert.equal(emptyRes.projects![0].accumulatedJE, undefined);
  assert.equal(emptyRes.projects![0].lastProcessedDay, 5);

  // Instalação interditada
  const interdictedHQ = {
    ...hq,
    facilities: hq.facilities.map((f) => (f.id === 'library' ? { ...f, status: 'interditado' as const } : f)),
    projects: [baseProject],
  };
  const blockedRes = advanceHeadquartersProjectsForClock(interdictedHQ, 0, 5, 'now');
  assert.equal(blockedRes.projects![0].accumulatedJE, undefined);
  assert.ok(blockedRes.projects![0].workHistory?.[0].blockedReason?.includes('interditado'));

  // QG com ruptura máxima
  const rupturedHQ = {
    ...hq,
    integrity: { ...hq.integrity, rupture: integrityCapacity(hq) },
    projects: [baseProject],
  };
  const rupRes = advanceHeadquartersProjectsForClock(rupturedHQ, 0, 5, 'now');
  assert.ok(rupRes.projects![0].workHistory?.[0].blockedReason?.includes('ruptura'));
});

test('dedicações 3x e 5x são exclusivas do mestre, histórico preserva JE anterior e média ponderada é exata', () => {
  let ws = createDefaultCampaignWorkspace(['alice', 'bob']);
  ws = prepareHeadquartersSave(ws, 'main', gm, true, fundedHQ(), 0, 'now').workspace;
  const created = prepareHeadquartersProjectChange(ws, 'main', alice, false, { kind: 'create', name: 'Forja Arcana', rarity: 'V', targetDays: 10 }, 1, 'now');
  const projId = created.headquarters.projects![0].id;
  ws = created.workspace;

  assert.equal(DEDICATION_LEVELS.filter((d) => d.gmOnly).length, 2);

  // Jogador NÃO pode definir 3x nem 5x
  assert.throws(() =>
    prepareHeadquartersProjectChange(ws, 'main', alice, false, { kind: 'manageParticipant', id: projId, op: 'add', name: 'Mara', participantKind: 'recurring-npc', dedication: 3 }, 2, 'now')
  );
  assert.throws(() =>
    prepareHeadquartersProjectChange(ws, 'main', alice, false, { kind: 'manageParticipant', id: projId, op: 'add', name: 'Mara', participantKind: 'recurring-npc', dedication: 5 }, 2, 'now')
  );

  // Jogador pode definir 2x; Mestre pode promover a 5x
  const addPlayer = prepareHeadquartersProjectChange(ws, 'main', alice, false, { kind: 'manageParticipant', id: projId, op: 'add', name: 'Ariana Vance', username: 'alice', participantKind: 'player', dedication: 2 }, 2, 'now');
  ws = addPlayer.workspace;
  const partId = addPlayer.headquarters.projects![0].participants![0].id;

  // Avança 4 dias com dedicação 2x -> 8 JE / 4 dias-pessoa
  const clock0 = createCampaignClock('main');
  ws = { ...ws, clocks: { main: clock0 } };
  const s1 = prepareClockSave(ws, 'main', gm, true, advanceCalendarDays(clock0, 4), 0, '2026-12-21T10:00:00.000Z');
  ws = s1.workspace;

  // Mestre promove para 5x sem alterar os 8 JE já ganhos
  const promote = prepareHeadquartersProjectChange(
    ws,
    'main',
    gm,
    true,
    { kind: 'manageParticipant', id: projId, op: 'update', participantId: partId, dedication: 5, reason: 'Catalisador arcano' },
    (s1.workspace.headquarters!.main as Headquarters).revision,
    '2026-12-21T11:00:00.000Z'
  );
  ws = promote.workspace;
  const s2 = prepareClockSave(ws, 'main', gm, true, advanceCalendarDays(s1.clock, 2), s1.clock.revision, '2026-12-22T10:00:00.000Z');
  const p = (s2.workspace.headquarters!.main as Headquarters).projects![0];

  // Total: 8 JE + 10 JE = 18 JE em 6 dias-pessoa -> dedicação média ponderada = 3.00x
  const summary = summarizeProjectMetrics(p, fundedHQ(), 6);
  assert.equal(summary.accumulatedJE, 18);
  assert.equal(summary.personDays, 6);
  assert.equal(summary.weightedAverageDedication, 3);

  // Liberar estação vinculada preserva JE acumulado e marca participante como inativo
  const occ = prepareHeadquartersProjectChange(
    s2.workspace,
    'main',
    alice,
    false,
    { kind: 'create', name: 'Projeto B', rarity: 'II' },
    (s2.workspace.headquarters!.main as { revision: number }).revision,
    'd6'
  );
  const pbId = occ.headquarters.projects![1].id;
  const stOcc = prepareHeadquartersStationChange(
    occ.workspace,
    'main',
    alice,
    false,
    { kind: 'occupy', facilityId: 'library', slot: 1, activity: 'Estudo', operator: 'Teso', operatorUsername: 'bob', operatorKind: 'player', projectId: pbId },
    occ.headquarters.revision,
    'd6'
  );
  const rel = prepareHeadquartersStationChange(
    stOcc.workspace,
    'main',
    alice,
    false,
    { kind: 'release', facilityId: 'library', slot: 1 },
    stOcc.headquarters.revision,
    'd6'
  );
  const pbPart = rel.headquarters.projects![1].participants![0];
  assert.equal(pbPart.active, false);
  assert.equal(pbPart.name, 'Teso');
});

test('avaliações, anulação GM-only, divisor de EXP e conclusão idempotente imutável', () => {
  let ws = createDefaultCampaignWorkspace(['alice']);
  ws = prepareHeadquartersSave(ws, 'main', gm, true, fundedHQ(), 0, 't0').workspace;
  const created = prepareHeadquartersProjectChange(
    ws,
    'main',
    alice,
    false,
    { kind: 'create', name: 'Alambique Etéreo', rarity: 'IV', facilityId: 'lab', targetDays: 10, targetJE: 10, objective: 'Refinar essências', plannedCost: '40 PO' },
    1,
    't1'
  );
  const projId = created.headquarters.projects![0].id;
  ws = created.workspace;
  const eval1Id = created.headquarters.projects![0].evaluations![0].id;
  const eval2Id = created.headquarters.projects![0].evaluations![1].id;

  // Jogador NÃO pode registrar manualmente sem rolagem nem anular teste
  assert.throws(() =>
    prepareHeadquartersProjectChange(ws, 'main', alice, false, { kind: 'manageEvaluation', id: projId, op: 'record', evaluationId: eval1Id, netSuccesses: 3, manualEntry: true }, 2, 't2')
  );
  assert.throws(() =>
    prepareHeadquartersProjectChange(ws, 'main', alice, false, { kind: 'manageEvaluation', id: projId, op: 'void', evaluationId: eval1Id, reason: 'Erro' }, 2, 't2')
  );

  // Registro de rolagem via rolador universal funciona para jogadores
  const rec1 = prepareHeadquartersProjectChange(
    ws,
    'main',
    alice,
    false,
    { kind: 'manageEvaluation', id: projId, op: 'record', evaluationId: eval1Id, netSuccesses: 2, grossHits: 2, baseOnes: 0, formula: '5d10', rollModifier: 'normal', difficulty: 10, attributeName: 'Inteligência', skillName: 'Experimentação', characterName: 'Ariana Vance', characterUsername: 'alice' },
    2,
    't2'
  );
  ws = rec1.workspace;

  // Mestre anula eval1 com substituição obrigatória por motivo e cria eval3 pendente
  const voided = prepareHeadquartersProjectChange(
    ws,
    'main',
    gm,
    true,
    { kind: 'manageEvaluation', id: projId, op: 'void', evaluationId: eval1Id, reason: 'Rolagem feita com atributo incorreto', replaceWithNew: true },
    3,
    't3'
  );
  ws = voided.workspace;
  const evalsAfterVoid = voided.headquarters.projects![0].evaluations!;
  assert.equal(evalsAfterVoid.length, 3);
  const replacementId = evalsAfterVoid[2].id;

  // Registra eval2 (+1) e replacement (+2) -> média = 1.5 -> Superior (1.25x)
  ws = prepareHeadquartersProjectChange(ws, 'main', alice, false, { kind: 'manageEvaluation', id: projId, op: 'record', evaluationId: eval2Id, netSuccesses: 1 }, 4, 't4').workspace;
  ws = prepareHeadquartersProjectChange(ws, 'main', alice, false, { kind: 'manageEvaluation', id: projId, op: 'record', evaluationId: replacementId, netSuccesses: 2 }, 5, 't5').workspace;

  // Aloca participante e avança 10 dias -> 10 JE acumulados
  ws = prepareHeadquartersProjectChange(ws, 'main', alice, false, { kind: 'manageParticipant', id: projId, op: 'add', name: 'Ariana Vance', username: 'alice', participantKind: 'player', dedication: 1 }, 6, '2026-12-20T16:00:00.000Z').workspace;
  const clock0 = createCampaignClock('main');
  ws = { ...ws, clocks: { main: clock0 } };
  ws = prepareClockSave(ws, 'main', gm, true, advanceCalendarDays(clock0, 10), 0, '2026-12-21T10:00:00.000Z').workspace;

  // Somente mestre pode concluir projeto; calcula 10 * 3 * 1.25 / 10 = 3.75 EXP -> q.xp = 13.75
  const revBeforeComplete = (ws.headquarters!.main as { revision: number }).revision;
  assert.throws(() =>
    prepareHeadquartersProjectChange(
      ws,
      'main',
      alice,
      false,
      { kind: 'complete', id: projId, input: { outcome: 'bem-sucedido', confirmedQuality: 'superior' } },
      revBeforeComplete,
      't8'
    )
  );

  const completed = prepareHeadquartersProjectChange(
    ws,
    'main',
    gm,
    true,
    {
      kind: 'complete',
      id: projId,
      input: {
        outcome: 'bem-sucedido',
        confirmedQuality: 'superior',
        actualCost: '35 PO',
        narrativeResult: 'Alambique calibrado e pronto.',
        mechanicalEffect: '+1 em Experimentação para destilados.',
        generatedLegacy: 'Protocolo Etéreo arquivado.',
      },
    },
    revBeforeComplete,
    't8'
  );
  assert.equal(completed.headquarters.xp, 13.75);
  assert.equal(completed.headquarters.log[0].xp, 3.75);
  const doneProj = completed.headquarters.projects![0];
  assert.equal(doneProj.status, 'concluído');
  assert.equal(doneProj.completionReport?.creditedExp, 3.75);
  assert.equal(doneProj.completionReport?.voidedTestsCount, 1);

  // Não pode ser concluído nem editado novamente
  assert.throws(() =>
    prepareHeadquartersProjectChange(
      completed.workspace,
      'main',
      gm,
      true,
      { kind: 'complete', id: projId, input: { outcome: 'bem-sucedido', confirmedQuality: 'primoroso' } },
      completed.headquarters.revision,
      't9'
    )
  );
  assert.throws(() =>
    prepareHeadquartersProjectChange(completed.workspace, 'main', gm, true, { kind: 'update', id: projId, name: 'Tentativa' }, completed.headquarters.revision, 't9')
  );

  // Mudar divisor global de EXP (exclusivo GM) não altera relatório imutável já concluído
  const changedDiv = prepareHeadquartersProjectChange(completed.workspace, 'main', gm, true, { kind: 'updateSettings', expDivisor: 2 }, completed.headquarters.revision, 't10');
  assert.equal(changedDiv.headquarters.projectSettings?.expDivisor, 2);
  assert.equal(changedDiv.headquarters.projects![0].completionReport?.expDivisor, 10);
  assert.equal(changedDiv.headquarters.projects![0].completionReport?.creditedExp, 3.75);
});

test('SSR smoke tests dos novos componentes do QG (badges, cards de projeto, relatório e traços com lore)', () => {
  const badgeHtml = renderToStaticMarkup(createElement(HQOperatorBadge, { dotClass: 'bg-amber-400', name: 'Adamastor Valença' }));
  assert.match(badgeHtml, /Adamastor V\./);

  const q = fundedHQ();
  q.traits.push({
    id: 'hq-ab-1',
    name: 'Forno Etérico',
    kind: 'habilidade',
    source: 'Casa do Tear',
    description: 'Reduz o consumo em processos alquímicos.',
    cost: '2 PO / ciclo',
    tags: ['Alquimia', 'Forja'],
    lore: 'Construído pelos mestres vidreiros do Quarto Círculo.',
    active: true,
  });
  const traitsHtml = renderToStaticMarkup(createElement(HQTraits, { q, editing: false, change: () => {} }));
  assert.match(traitsHtml, /Forno Etérico/);

  q.projects = [
    {
      id: 'proj-ssr',
      name: 'Observatório Solar',
      status: 'em andamento',
      kind: 'projeto',
      rarity: 'V',
      objective: 'Medir desvios solares',
      targetJE: 15,
      accumulatedJE: 7.5,
      evaluations: buildSuggestedEvaluations('V', 15),
    },
  ];
  const gmHtml = renderToStaticMarkup(
    createElement(Projects, {
      q,
      editing: false,
      change: () => {},
      projectChange: async () => {},
      canManageProjects: true,
      gm: true,
      actor: gm,
    })
  );
  assert.match(gmHtml, /Observatório Solar/);
  assert.match(gmHtml, /Raridade V/);
  assert.match(gmHtml, /Confirmar conclusão de Observatório Solar/);
  assert.doesNotMatch(gmHtml, />\s*Projeto\s*<\/span>/);

  const playerHtml = renderToStaticMarkup(
    createElement(Projects, {
      q,
      editing: false,
      change: () => {},
      canManageProjects: true,
      gm: false,
      actor: alice,
    })
  );
  assert.doesNotMatch(playerHtml, /Confirmar conclusão de Observatório Solar/);

  const reportHtml = renderToStaticMarkup(
    createElement(HQProjectReportContent, {
      report: {
        version: 1,
        projectId: 'proj-ssr',
        projectName: 'Observatório Solar',
        projectKind: 'projeto',
        rarity: 'V',
        rarityLabel: 'Épico',
        rarityFibonacci: 5,
        objective: 'Medir desvios solares',
        outcome: 'bem-sucedido',
        activeDays: 12,
        personDays: 24,
        completedAtIso: '2026-12-25T10:00:00.000Z',
        completedBy: 'Mestre',
        targetJE: 15,
        accumulatedJE: 15,
        eligibleJE: 15,
        weightedAverageDedication: 1.5,
        participants: [{ id: 'p1', name: 'Ariana Vance', kind: 'player', dedication: 1, activeDays: 12, personDays: 12, accumulatedJE: 15, sharePct: 100 }],
        totalTestsPlanned: 3,
        completedTestsCount: 3,
        pendingTestsCount: 0,
        voidedTestsCount: 0,
        averageNetSuccesses: 2,
        calculatedQuality: 'excepcional',
        confirmedQuality: 'excepcional',
        qualityMultiplier: 1.5,
        evaluations: [],
        expDivisor: 10,
        calculatedExp: 11.25,
        creditedExp: 11.25,
        hqXpBefore: 10,
        hqXpAfter: 21.25,
        credited: true,
        warnings: [],
      },
    })
  );
  assert.match(reportHtml, /1\. Identificação/);
  assert.match(reportHtml, /2\. Trabalho realizado/);
  assert.match(reportHtml, /3\. Avaliações e qualidade/);
  assert.match(reportHtml, /4\. Economia/);
  assert.match(reportHtml, /5\. Resultados e legado/);
  assert.match(reportHtml, /6\. Progressão coletiva \(EXP do QG\)/);
  assert.match(reportHtml, /7\. Validação/);
});
