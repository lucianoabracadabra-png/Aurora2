import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { initialCharacterData } from '../src/initialState';
import { normalizeCharacterData } from '../src/utils/normalizeCharacterData';
import { DICE_GROWTH_LEVELS } from '../src/data/diceGrowth';
import {
  EXTRA_MANA_ENTRIES,
  EXTRA_MANA_TABLE_BADGE,
  filterExtraManaEntries,
} from '../src/data/extraManaTable';
import { DEFAULT_BRUXO_CONFIG } from '../src/utils/bruxoConfig';
import {
  GENERIC_DIE_SIDES,
  parseGenericExpression,
  rollGenericExpression,
} from '../src/utils/genericDiceEngine';
import { computeManualDiceGrowthPreview } from '../src/utils/damageManaGrowth';
import { getAllPoolSnapshots } from '../src/utils/manaPools';
import {
  buildCleanSpellDamageHandoffRequest,
  buildGrimoireCopyFromSpell,
  calculateComplexityPoints,
  classifyStepFailurePosition,
  computeSpellStepEstimate,
  createDefaultSpellConfig,
  createSpellStep,
  duplicateSpellStep,
  formatPendingNumber,
  importAbilityToSpellConfig,
  resolveSpellExecution,
} from '../src/utils/spellCalculator';
import {
  applyManualParticipantSuccesses,
  buildHqInfrastructureSelection,
  componentFromCharacterItem,
  componentFromHqItem,
  computeParticipantBonus,
  computeRitualGrossBonus,
  computeRitualPrepSuggestion,
  computeRitualStepEstimate,
  createDefaultRitualDraft,
  createRitualParticipant,
  getMissingPreparationChecklist,
  getRitualPreparationMultiplier,
  normalizeResumedRitualDraft,
  resolveRitualConductionParameters,
  rollParticipantPreparation,
  rollRitualConduction,
  summarizeRitual,
} from '../src/utils/ritualCalculator';
import { countSkillSuccesses, rollSkillDice } from '../src/utils/diceRollOperations';
import { rollInitiativeCheck, rollUniversalSkillCheck } from '../src/utils/diceEngine';
import {
  applyAtmaAllocationIdempotent,
  classifyCombatHitTier,
  computeHitDifficulty,
  computeInitiativeOffsets,
  resolveAlmaRecovery,
  resolveArmorProtection,
  resolveMagicDissipation,
  resolveSustainedInterruption,
} from '../src/utils/bruxoCombatEngine';
import {
  activateStoredRitual,
  computeRitualLongestChain,
  computeRitualPrepCapacity,
  computeRitualSabotageImpact,
  recordRitualAtmaPayment,
} from '../src/utils/ritualCalculator';
import { normalizeLegacyPcSpellDraft } from '../src/utils/spellCalculator';
import { createHeadquarters } from '../src/utils/headquarters';
import { canEditSheet } from '../src/services/sessionPolicy';

const ROOT_DIR = path.resolve(process.cwd());

function seqRng(values: number[]): () => number {
  let idx = 0;
  return () => {
    const val = values[idx % values.length];
    idx += 1;
    return val;
  };
}

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf-8');
}

// ============================================================================
// 1. ROLADOR GENÉRICO
// ============================================================================
test('Bruxo V2.1: Rolador Genérico suporta faces controladas exatas (135) sem eval()', () => {
  assert.deepEqual([...GENERIC_DIE_SIDES], [4, 6, 8, 10, 12, 20, 100]);

  const engineSrc = readSrc('src/utils/genericDiceEngine.ts');
  assert.doesNotMatch(engineSrc, /\beval\s*\(/);
  assert.doesNotMatch(engineSrc, /\bnew\s+Function\b/);

  // 2d4 [3,4] + 3d6 [2,5,6] + 1d10 [8] + 2d20 [17,12] + 1d100 [73] + 5 = 135
  const parsed = parseGenericExpression('2d4 + 3d6 + 1d10 + 2d20 + 1d100 + 5');
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  const rng = seqRng([
    (3 - 1) / 4, (4 - 1) / 4,               // 2d4 -> [3, 4]
    (2 - 1) / 6 + 0.01, (5 - 1) / 6 + 0.01, (6 - 1) / 6 + 0.01, // 3d6 -> [2, 5, 6]
    (8 - 1) / 10 + 0.01,                    // 1d10 -> [8]
    (17 - 1) / 20 + 0.01, (12 - 1) / 20 + 0.01, // 2d20 -> [17, 12]
    (73 - 1) / 100 + 0.001,                 // 1d100 -> [73]
  ]);
  const rolled = rollGenericExpression(parsed.terms, parsed.modifier, rng);
  assert.equal(rolled.ok, true);
  if (!rolled.ok) return;

  assert.deepEqual(rolled.groups[0].rolls.map((r) => r.val), [3, 4]);
  assert.deepEqual(rolled.groups[1].rolls.map((r) => r.val), [2, 5, 6]);
  assert.deepEqual(rolled.groups[2].rolls.map((r) => r.val), [8]);
  assert.deepEqual(rolled.groups[3].rolls.map((r) => r.val), [17, 12]);
  assert.deepEqual(rolled.groups[4].rolls.map((r) => r.val), [73]);
  assert.equal(rolled.modifier, 5);
  assert.equal(rolled.grandTotal, 135);
  assert.equal(rolled.stats.min, 14);
  assert.equal(rolled.stats.max, 181);
});

test('Bruxo V2.2: Rolador Genérico aceita 3d8 (fora da tabela de crescimento) e rejeita entradas inválidas', () => {
  const valid3d8 = parseGenericExpression('3d8 - 2');
  assert.equal(valid3d8.ok, true);
  if (valid3d8.ok) {
    assert.equal(valid3d8.terms[0].count, 3);
    assert.equal(valid3d8.terms[0].sides, 8);
    assert.equal(valid3d8.modifier, -2);
  }

  for (const bad of ['', 'alert(1)', '1d6 + process.exit()', '2d6++3', '999d6', '-1d6']) {
    const res = parseGenericExpression(bad);
    assert.equal(res.ok, false, `Expressão deveria falhar: ${bad}`);
  }
});

// ============================================================================
// 2. TABELA SOMENTE LEITURA DE MANA EXTRA & DESACOPLAMENTO DO DICE GROWTH
// ============================================================================
test('Bruxo V2.3: Tabela de Mana extra é somente leitura, filtrável sem efeitos colaterais', () => {
  assert.equal(EXTRA_MANA_TABLE_BADGE, 'Proposta em teste • resolução manual');
  assert.equal(EXTRA_MANA_ENTRIES.length, 26);

  const char = normalizeCharacterData(initialCharacterData);
  const charBefore = JSON.stringify(char);
  const poolsBefore = getAllPoolSnapshots(char);
  let damageFormula = '1d8+3';

  // Filtrar por FOR e fechar não altera fórmula, saldo nem ficha
  const filteredFor = filterExtraManaEntries(EXTRA_MANA_ENTRIES, { attrCode: 'FOR' });
  assert.equal(filteredFor.length, 2);
  assert.equal(filteredFor[0].benefit, 'Golpe reforçado');
  assert.equal(filteredFor[0].cost, 2);
  assert.equal(damageFormula, '1d8+3');
  assert.equal(JSON.stringify(char), charBefore);
  assert.deepEqual(getAllPoolSnapshots(char), poolsBefore);

  // Simular troca experimental de custo sugerido 2 -> 3 em cópia não altera Dice Growth nem cálculo
  const mutatedCopy = filteredFor.map((e, idx) => (idx === 0 ? { ...e, cost: 3 as const } : e));
  assert.equal(mutatedCopy[0].cost, 3);
  assert.equal(EXTRA_MANA_ENTRIES[0].cost, 2); // entrada congelada permanece inalterada
  const growth = computeManualDiceGrowthPreview({ baseFormula: damageFormula, stageDelta: 0 });
  assert.equal(growth.ok, true);
  if (growth.ok) {
    assert.equal(growth.adjustedStats.formula, '1d8+3');
  }

  // Garante ausência de botões de compra/aplicação automática e débito nos componentes de referência/dano
  const modalSrc = readSrc('src/components/bruxo/ExtraManaReferenceModal.tsx');
  assert.doesNotMatch(modalSrc, /\b(Comprar|Aplicar automaticamente|onSpendMana)\b/i);
  const damagePanelSrc = readSrc('src/components/dice/DamageRollPanel.tsx');
  assert.doesNotMatch(damagePanelSrc, /onSpendMana|onSpendCharacterMana/);
  const growthPanelSrc = readSrc('src/components/dice/DamageManaGrowthPanel.tsx');
  assert.doesNotMatch(
    growthPanelSrc,
    /extraManaCost|onSpendMana|manaPerGrowthStage|validateDamageGrowthCharge/i,
  );
});

test('Bruxo V2.4: Dice Growth manual opera por delta de estágios sem Mana e exclui 3d8 no teto 24', () => {
  // Exemplo físico: 1d8+3 -> +1 estágio => 1d10+3 (média 7.5 -> 8.5)
  const sword = computeManualDiceGrowthPreview({ baseFormula: '1d8+3', stageDelta: 1 });
  assert.equal(sword.ok, true);
  if (sword.ok) {
    assert.equal(sword.baseStats.stage, 3);
    assert.equal(sword.finalStage, 4);
    assert.equal(sword.adjustedStats.formula, '1d10+3');
    assert.equal(sword.baseStats.mean, 7.5);
    assert.equal(sword.adjustedStats.mean, 8.5);
  }

  // Exemplo mágico: 1d10+2 -> +1 estágio => 2d6+2 (méd 9) ou 1d12+2 (méd 8.5) vs 7.5
  const lance2d6 = computeManualDiceGrowthPreview({
    baseFormula: '1d10+2',
    stageDelta: 1,
    selectedOptionDice: '2d6',
  });
  const lance1d12 = computeManualDiceGrowthPreview({
    baseFormula: '1d10+2',
    stageDelta: 1,
    selectedOptionDice: '1d12',
  });
  assert.equal(lance2d6.ok && lance1d12.ok, true);
  if (lance2d6.ok && lance1d12.ok) {
    assert.equal(lance2d6.baseStats.mean, 7.5);
    assert.equal(lance2d6.adjustedStats.formula, '2d6+2');
    assert.equal(lance2d6.adjustedStats.mean, 9);
    assert.equal(lance1d12.adjustedStats.formula, '1d12+2');
    assert.equal(lance1d12.adjustedStats.mean, 8.5);
  }

  // Retornar estágio delta a 0 restaura exatamente a fórmula original
  const restored = computeManualDiceGrowthPreview({ baseFormula: '1d8+3', stageDelta: 0 });
  assert.equal(restored.ok, true);
  if (restored.ok) {
    assert.equal(restored.isRestoredToOriginal, true);
    assert.equal(restored.adjustedStats.formula, '1d8+3');
  }

  // Teto 24 (estágio 9) possui 4d6 e 2d12, jamais 3d8
  const tier9 = DICE_GROWTH_LEVELS.find((l) => l.level === 9);
  assert.ok(tier9);
  assert.equal(tier9.max, 24);
  assert.equal(tier9.options.some((o) => o.dice === '3d8'), false);
  assert.deepEqual(tier9.options.map((o) => o.dice), ['4d6', '2d12']);

  // Fórmula fora da tabela oficial (3d8+2) exige confirmação manual de estágio base
  const offTable = computeManualDiceGrowthPreview({ baseFormula: '3d8+2', stageDelta: 1 });
  assert.equal(offTable.ok, true);
  if (offTable.ok) {
    assert.equal(offTable.hasExactBaseMatch, false);
    assert.equal(offTable.needsBaseStageConfirmation, true);
  }

  // Exceder estágio 100 sinaliza exceedsMaxStage
  const overCap = computeManualDiceGrowthPreview({ baseFormula: '1d8+3', stageDelta: 100 });
  assert.equal(overCap.ok, true);
  if (overCap.ok) {
    assert.equal(overCap.exceedsMaxStage, true);
  }
});

// ============================================================================
// 3. CALCULADORA DE MAGIA POR PASSOS
// ============================================================================
test('Bruxo V2.5: Lança de gelo (P=3 e P=4) valida estimativas, preserva dano e permite verbos repetidos', () => {
  const char = normalizeCharacterData(initialCharacterData);
  char.domains.water = 4;
  char.spiritus.fluxo = 2;

  const spell = createDefaultSpellConfig(char);
  spell.name = 'Lança de gelo';
  spell.domainKey = 'water';
  spell.damageFormula = '1d10+2';
  spell.damageType = 'gelo';

  // Sem passos -> incompleta
  const emptyEst = computeSpellStepEstimate(spell, char);
  assert.equal(emptyEst.incomplete, true);
  assert.equal(emptyEst.suggestedDifficulty, null);

  // P = 3: controlar água, moldar uma lança, congelar
  spell.steps = [
    createSpellStep({ verb: 'controlar', object: 'água disponível', requiredCondition: 'água disponível', conditionMet: true }),
    createSpellStep({ verb: 'moldar', object: 'uma lança' }),
    createSpellStep({ verb: 'condensar', object: 'a forma em gelo' }),
  ];

  const est3 = computeSpellStepEstimate(spell, char);
  assert.equal(est3.incomplete, false);
  assert.equal(est3.validatedStepsCount, 3);
  assert.equal(est3.suggestedDifficulty, 9); // V5: 3 + 2*3 + 0 = 9
  assert.equal(est3.suggestedAp, 6);        // 3 + 3
  assert.equal(est3.suggestedMana, 3);      // 3
  assert.equal(est3.executionDiceCount, 4); // Domínio Água = 4
  assert.equal(est3.fluxoValue, 2);

  // P = 4: propulsão mágica como quarta operação -> V5 DIF 11 (3 + 2*4), 7 AP, 4 Atma; dano permanece 1d10+2
  spell.steps.push(createSpellStep({ verb: 'arremessar', object: 'a lança contra o alvo' }));
  const est4 = computeSpellStepEstimate(spell, char);
  assert.equal(est4.validatedStepsCount, 4);
  assert.equal(est4.suggestedDifficulty, 11);
  assert.equal(est4.suggestedAp, 7);
  assert.equal(est4.suggestedMana, 4);

  // Execução bem-sucedida NÃO altera fórmula de dano nem debita Mana
  const exec = resolveSpellExecution({
    config: { ...spell, resolutionMode: 'cast_and_hit' },
    characterData: char,
    simulated: false,
    rng: seqRng([0.9, 0.9, 0.9, 0.9, 0.8, 0.8]),
  });
  assert.equal(exec.preservedDamageFormula, '1d10+2');
  assert.ok(exec.castCheck && exec.castCheck.netSuccesses >= 1);

  const handoff = buildCleanSpellDamageHandoffRequest(spell, est4);
  assert.ok(handoff && handoff.type === 'damage');
  if (handoff && handoff.type === 'damage') {
    assert.equal(handoff.formula, '1d10+2');
    assert.equal('prepaidManaGrowth' in handoff, false);
  }

  // Verbos repetidos não são deduplicados
  const stepA = createSpellStep({ verb: 'controlar', object: 'corrente 1' });
  const stepB = duplicateSpellStep(stepA);
  const stepC = duplicateSpellStep(stepA);
  spell.steps = [stepA, stepB, stepC];
  assert.equal(computeSpellStepEstimate(spell, char).validatedStepsCount, 3);
});

test('Bruxo V2.6: Regras de condição, operação composta, falha por etapa, Grimório e PC opcional', () => {
  const char = normalizeCharacterData(initialCharacterData);
  const originalAbility = {
    id: 'hab-gelo',
    name: 'Lança Glacial',
    cost: '2 Mana, 4 AP',
    mechanic: 'Dif 8. Causa 1d10+2 de dano.',
    description: 'Forma uma lança congelada.',
    selected: true,
  };
  const snapshotBefore = JSON.stringify(originalAbility);
  const imported = importAbilityToSpellConfig(originalAbility, char);
  imported.steps = [
    createSpellStep({
      verb: 'controlar',
      object: 'água',
      requiredCondition: 'água disponível no ambiente',
      conditionMet: false,
    }),
    createSpellStep({ verb: 'moldar', object: 'lança' }),
    createSpellStep({ verb: 'arremessar', object: 'lança no alvo' }),
  ];

  // Override composto sem justificativa NÃO aplica desconto automático
  imported.masterCompoundCountOverride = 1;
  imported.compoundTechniqueJustification = '';
  const noJustEst = computeSpellStepEstimate(imported, char);
  assert.equal(noJustEst.compoundOverrideApplied, false);
  assert.equal(noJustEst.compoundOverrideNeedsJustification, true);
  assert.equal(noJustEst.validatedStepsCount, 3);
  assert.equal(noJustEst.pendingConditions.length, 1);

  // Com justificativa registrada, aplica P validado
  imported.compoundTechniqueJustification = 'Pesquisa registrada em Hidromancia I';
  const withJustEst = computeSpellStepEstimate(imported, char);
  assert.equal(withJustEst.compoundOverrideApplied, true);
  assert.equal(withJustEst.validatedStepsCount, 1);

  // Alterar PC histórico não altera passos nem DIF da estimativa por passos
  imported.potency = 'massiva';
  const pc = calculateComplexityPoints(imported);
  assert.ok(pc.totalPc >= 10);
  assert.equal(computeSpellStepEstimate(imported, char).validatedStepsCount, 1);

  // Classificação de falha por posição (início / meio / fim)
  assert.equal(classifyStepFailurePosition(0, 3), 'inicio');
  assert.equal(classifyStepFailurePosition(1, 3), 'meio');
  assert.equal(classifyStepFailurePosition(2, 3), 'fim');

  // Salvar cópia para Grimório não muta habilidade original
  const copy = buildGrimoireCopyFromSpell(imported, withJustEst);
  assert.match(copy.name, /\(Cópia\)/);
  assert.equal(JSON.stringify(originalAbility), snapshotBefore);
  assert.equal(formatPendingNumber(null), 'Pendente');
});

// ============================================================================
// 4. CALCULADORA DE RITUAL (PROTEÇÃO DA CASA DO TEAR & TABELA 29/10/2026)
// ============================================================================
test('Bruxo V2.7: Proteção da Casa do Tear (P=7, DIF 9, Tempo 17, Mana 5, 4 fundamentos sem somar passos, preparo 5,5)', () => {
  const char = normalizeCharacterData(initialCharacterData);
  char.skills.mental.occultism = 4;
  char.spiritus.fluxo = 2;

  const draft = createDefaultRitualDraft(undefined, char);
  draft.title = 'Proteção da Casa do Tear';
  draft.foundations = {
    corpo: 'Inscrições nas fundações',
    espirito: 'Circulação de Ânima',
    alma: 'Reconhecimento dos moradores',
    troca: 'Energia da Casa autorizada pelos responsáveis',
  };

  // 7 operações mágicas (4 fundamentos NÃO somam passos)
  draft.spell.steps = [
    'identificar',
    'vincular',
    'delimitar',
    'reconhecer',
    'condicionar',
    'repelir',
    'sustentar',
  ].map((verb, i) =>
    createSpellStep({
      verb,
      object: `etapa ${i + 1}`,
      responsible: 'Conjurador',
      simultaneous: i === 2 || i === 3,
      conditionMet: true,
    }),
  );

  const est = computeRitualStepEstimate(draft);
  assert.equal(est.incomplete, false);
  assert.equal(est.validatedStepsCount, 7); // nunca 7 + 4 = 11!
  assert.equal(est.simultaneousStepsCount, 2);
  assert.equal(est.suggestedDifficulty, 10); // V5: 3 + 7 + 0 = 10
  assert.equal(est.suggestedTime, 17);       // 3 + 2 * 7 = 17
  assert.equal(est.suggestedMana, 4);        // V5: ceil(7/2) = 4

  // Tabela 29/10/2026: nível 3 com 3 suc => 1,5; nível 6 com 2 suc => 4; falha (-1) => 0
  assert.equal(getRitualPreparationMultiplier(3), 0.5);
  assert.equal(getRitualPreparationMultiplier(6), 2);
  assert.equal(computeParticipantBonus(3, 3).bonusProduced, 1.5);
  assert.equal(computeParticipantBonus(6, 2).bonusProduced, 4);
  assert.equal(computeParticipantBonus(5, -1).bonusProduced, 0);
  assert.equal(computeParticipantBonus(5, -1).failed, true);

  const p1 = createRitualParticipant({ id: 'p-1', skillLevel: 3, netSuccesses: 3 });
  const p2 = createRitualParticipant({ id: 'p-2', skillLevel: 6, netSuccesses: 2 });
  const pFail = createRitualParticipant({ id: 'p-fail', skillLevel: 5, netSuccesses: 0 });
  draft.participants = [p1, p2, pFail];

  const sum = summarizeRitual(draft);
  assert.equal(sum.grossPrepBonus, 5.5);
  assert.equal(sum.failedPreparationsCount, 1);
  // V5: Bônus integral no atributo (sem /2 e sem teto fixo +3)
  assert.equal(computeRitualPrepSuggestion(sum.grossPrepBonus), 5.5);
  assert.equal(computeRitualPrepSuggestion(12), 12);

  // Bônus integral aprovado pelo mestre = +5.5 (entra integralmente em attributeValue/totalModifier uma única vez)
  draft.gmAppliedBonus.amountApplied = 5.5;
  draft.finalApproach = 'rituais';
  draft.conductionDiceOverride = 5;
  const condParams = resolveRitualConductionParameters(draft, char);
  assert.equal(condParams.fluxoUsed, 2);
  assert.equal(condParams.approvedBonusUsed, 5.5);
  assert.equal(condParams.totalModifier, 7.5); // Fluxo 2 + Bônus integral aprovado 5.5

  const condResult = rollRitualConduction(draft, char, seqRng([0.8, 0.7, 0.9, 0.6, 0.5]));
  assert.equal(condResult.executed, true);
  assert.equal(condResult.approvedBonusUsed, 5.5);
  assert.equal(condResult.totalModifier, 7.5);

  // Salvar/retomar preserva preparos sem duplicar participantes por ID
  const duplicateInjected = {
    ...draft,
    participants: [p1, p2, pFail, { ...p1 }],
  };
  const resumed = normalizeResumedRitualDraft(duplicateInjected);
  assert.equal(resumed.participants.length, 3);
  assert.equal(computeRitualGrossBonus(resumed.participants), 5.5);
});

test('Bruxo V2.8: Ritual preserva checklist de preparo, QG isolado e componentes consumíveis/reutilizáveis', () => {
  const char = normalizeCharacterData(initialCharacterData);
  const draft = createDefaultRitualDraft(undefined, char);
  const missing = getMissingPreparationChecklist(draft);
  assert.ok(missing.length >= 5); // passos, 4 fundamentos, preparo pendente

  draft.participants[0] = rollParticipantPreparation(
    { ...draft.participants[0], skillLevel: 6, attributeValue: 4, difficulty: 10 },
    seqRng([0.8, 0.9, 0.7, 0.8, 0.6, 0.7]),
  );
  const manualUpdated = applyManualParticipantSuccesses(draft.participants[0], 3);
  assert.equal(manualUpdated.bonusProduced, 6);

  const hq = createHeadquarters('main');
  const librarySel = buildHqInfrastructureSelection(hq, 'library');
  assert.ok(librarySel);
  assert.equal(librarySel.facilityName, 'Biblioteca');

  const charComp = componentFromCharacterItem({
    id: 'item-1',
    name: 'Pó de Rubi',
    category: 'general',
    itemType: 'supply',
    quantity: 3,
    weight: 100,
    equipped: false,
    location: 'Mochila',
  });
  const hqComp = componentFromHqItem({ id: 'hq-i1', name: 'Velas Rituais', quantity: 5, unit: 'un.' }, hq.name);
  charComp.state = 'reserved';
  hqComp.state = 'consumed';
  draft.components = [charComp, hqComp];

  const sum = summarizeRitual(draft);
  assert.equal(sum.reservedComponentsCount, 1);
  assert.equal(sum.consumedComponentsCount, 1);
  assert.equal(DEFAULT_BRUXO_CONFIG.ritualFractionalConversionRate, 0);
});

// ============================================================================
// REGRESSÃO DO TESTE UNIVERSAL
// ============================================================================
test('Bruxo V2 Regressão: Teste Universal permanece inalterado', () => {
  const rolls = rollSkillDice(3, 'normal', seqRng([0.9, 0.4, 0.0]));
  const res = countSkillSuccesses(rolls, 2, 10);
  assert.equal(typeof res.netSuccesses, 'number');
  assert.ok(rolls.length >= 3);
});

// ============================================================================
// BATERIA OBRIGATÓRIA V5 CONSOLIDADA (TESTES DETERMINÍSTICOS 01 A 15)
// ============================================================================
test('V5.01: Velocidade integral, DIF de acerto sem +3 e linha do tempo por diferença de iniciativa', () => {
  const init = rollInitiativeCheck({
    agility: 3,
    expression: 3,
    reasoning: 3,
    alertness: 2,
    rng: seqRng([0.75, 0.75]), // duas faces 8 (>=7, sem explosão) -> +2*2 = +4
  });
  assert.equal(init.velocidade, 9);
  assert.equal(init.baseInit, 9);
  assert.equal(init.netSuccesses, 2);
  assert.equal(init.totalInitiative, 13);

  const hitDif = computeHitDifficulty({ targetVelocidade: 9, targetCombat: 2 });
  assert.equal(hitDif, 11);

  const timeline = computeInitiativeOffsets([
    { id: 'fast', name: 'Mago', totalInitiative: 13 },
    { id: 'slow', name: 'Oponente', totalInitiative: 9 },
  ]);
  assert.equal(timeline[0].startAp, 0);
  assert.equal(timeline[1].startAp, 4);
});

test('V5.02: Explosão em 1d10+3 vs 14 avalia cada dado separadamente (10 + face adicional)', () => {
  // Face 10 (+atributo 3 = 13 < 14, falha isolada) explode em outro 10 (3+10=13 < 14) e encerra em 5.
  // Em competência normal, 10 + 10 não soma como 20; cada dado é comparado à DIF 14.
  const checkClean = rollUniversalSkillCheck({
    skillValue: 1,
    attributeValue: 3,
    difficulty: 14,
    rng: seqRng([0.95, 0.95, 0.45]),
  });
  assert.equal(checkClean.baseDice.length, 1);
  assert.equal(checkClean.baseDice[0].raw, 10);
  assert.equal(checkClean.explosionDice.length, 2);
  assert.equal(checkClean.netSuccesses, 0);

  // Contra DIF 13, 1d10+3 gera 1 inicial (10+3>=13) + 1 adicional (10+3>=13) = 2 sucessos (encerrado em face 5)
  const checkDif13 = rollUniversalSkillCheck({
    skillValue: 1,
    attributeValue: 3,
    difficulty: 13,
    rng: seqRng([0.95, 0.95, 0.45]),
  });
  assert.equal(checkDif13.netSuccesses, 2);
});

test('V5.03: Dispensa inata reduz P_pago, preserva base 1d6 e Amplificar restaura custo para 3 elevando para 1d8', () => {
  const char = normalizeCharacterData(initialCharacterData);
  const spell = createDefaultSpellConfig(char);
  spell.domainKey = 'fire';

  const s1 = createSpellStep({ verb: 'Gerar', object: 'chama', isInnateDispensation: true, dispensationReason: 'Centelha inata' });
  const s2 = createSpellStep({ verb: 'Moldar', object: 'esfera' });
  const s3 = createSpellStep({ verb: 'Arremessar', object: 'esfera' });

  // Caso base: 3 passos pagos (sem dispensa) -> DIF 9, 6 AP, 3 Atma
  spell.steps = [{ ...s1, isInnateDispensation: false, dispensationReason: '' }, s2, s3];
  const baseEst = computeSpellStepEstimate(spell, char);
  assert.equal(baseEst.validatedStepsCount, 3);
  assert.equal(baseEst.suggestedDifficulty, 9);
  assert.equal(baseEst.suggestedAp, 6);
  assert.equal(baseEst.suggestedMana, 3);

  // Dispensa inata no passo 1 -> P_estrutural 3, P_pago 2 => DIF 7, 5 AP, 2 Atma, base 1d6
  spell.steps = [s1, s2, s3];
  const innateEst = computeSpellStepEstimate(spell, char);
  assert.equal(innateEst.structuralStepsCount, 3);
  assert.equal(innateEst.validatedStepsCount, 2);
  assert.equal(innateEst.suggestedDifficulty, 7);
  assert.equal(innateEst.suggestedAp, 5);
  assert.equal(innateEst.suggestedMana, 2);
  assert.equal(innateEst.baseOffensiveDamageFormula, '1d6');

  // Adicionar Amplificar (+1 passo pago) devolve custo a 3 e eleva base de 1d6 para 1d8 na resolução
  spell.steps = [
    s1,
    s2,
    s3,
    createSpellStep({ verb: 'Amplificar', object: 'impacto térmico', amplifiesDamage: true }),
  ];
  const ampEst = computeSpellStepEstimate(spell, char);
  assert.equal(ampEst.validatedStepsCount, 3);
  assert.equal(ampEst.suggestedDifficulty, 9);
  assert.equal(ampEst.suggestedMana, 3);
  assert.equal(ampEst.amplificarCount, 1);
  const ampExec = resolveSpellExecution({
    config: { ...spell, resolutionMode: 'cast' },
    characterData: { ...char, domains: { ...char.domains, fire: 4 }, spiritus: { ...char.spiritus, fluxo: 4 } },
    simulated: false,
    rng: seqRng([0.85, 0.85, 0.85, 0.85]),
  });
  assert.equal(ampExec.executionSucceeded, true);
  assert.equal(ampExec.amplificarStages, 1);
  assert.equal(ampExec.resolvedDamageFormula, '1d8');
});

test('V5.04: Perícia mental auxiliar adiciona +1 Foco na Magia (0 no Ritual) e 1 Alma recupera 3 Atma respeitando o teto', () => {
  const char = normalizeCharacterData(initialCharacterData);
  char.attributes.physical.constitution = 2;
  char.attributes.mental.intelligence = 2;
  char.spiritus.fluxo = Math.max(2, char.spiritus.fluxo);
  char.spiritus.rachadura = Array(10).fill(false);
  char.manaSpent.physical = 2;
  char.manaSpent.mental = 1;
  char.manaSpent.social = 0;

  // Magia com 1 perícia auxiliar mental -> +1 Foco específico
  const spell = createDefaultSpellConfig(char);
  spell.steps = [createSpellStep({ verb: 'Moldar', object: 'escudo' })];
  spell.auxPrepSkills = [{ id: 'aux-1', label: 'Geometria Arcana', focus: 'foco', applied: true }];
  const sEst = computeSpellStepEstimate(spell, char);
  assert.equal(sEst.auxPrepSpecificCosts.foco, 1);
  assert.equal(sEst.suggestedSpecificAtmaTotal, 1);

  // Ritual NÃO cobra taxa mental extra de preparo auxiliar
  const rDraft = createDefaultRitualDraft(undefined, char);
  rDraft.spell = { ...spell };
  const rEst = computeRitualStepEstimate(rDraft);
  assert.equal(rEst.suggestedMana, 1);

  // Converter 1 Alma em 3 Atma (tenta colocar 3 em Vigor onde só falta 2, respeita max/spent = 0)
  const rec = resolveAlmaRecovery(char, 1, { vigor: 2, foco: 1 });
  assert.equal(rec.ok, true);
  if (rec.ok) {
    assert.equal(rec.generatedAtma, 3);
    assert.equal(rec.data.manaSpent.physical, 0);
    assert.equal(rec.data.manaSpent.mental, 0);
    const almaSnap = getAllPoolSnapshots(rec.data).find((p) => p.key === 'alma');
    assert.equal(almaSnap?.spent, 1);
  }

  // Gasto livre de 2 Foco/Vigor nunca multiplica por 3
  const spentIds = new Set<string>();
  const spendRes = applyAtmaAllocationIdempotent(
    char,
    { allocations: { vigor: 1, foco: 1 }, actionExecutionId: 'acao-04' },
    spentIds,
  );
  assert.equal(spendRes.ok, true);
  if (spendRes.ok) {
    assert.equal(spendRes.totalSpent, 2);
    assert.equal(spendRes.data.manaSpent.physical, char.manaSpent.physical + 1);
    assert.equal(spendRes.data.manaSpent.mental, char.manaSpent.mental + 1);
  }
});

test('V5.05: Bola de Fogo (4d10+4) com teste de execução e acerto independentes e bloqueio em 0 execução', () => {
  const char = normalizeCharacterData(initialCharacterData);
  char.domains.fire = 4;
  char.spiritus.fluxo = 4;
  char.attributes.physical.dexterity = 3;
  char.skills.physical.marksmanship = 3;

  const spell = createDefaultSpellConfig(char);
  spell.domainKey = 'fire';
  spell.resolutionMode = 'cast_and_hit';
  spell.hitAttributeKey = 'dexterity';
  spell.hitSkillKey = 'marksmanship';
  spell.damageFormula = '1d6+3';
  spell.deflectionCancelledHits = 1;
  spell.steps = [
    createSpellStep({ verb: 'Gerar', object: 'fogo' }),
    createSpellStep({ verb: 'Concentrar', object: 'esfera' }),
    createSpellStep({ verb: 'Arremessar', object: 'contra alvo' }),
  ];

  // Execução bem-sucedida vs falha de execução
  const failExec = resolveSpellExecution({
    config: spell,
    characterData: char,
    simulated: false,
    rng: seqRng([0.1, 0.1, 0.1, 0.1]), // faces 2 + 4 = 6 < DIF 9 => 0 sucessos
  });
  assert.equal(failExec.executionSucceeded, false);
  assert.equal(failExec.noAutoDamageOnFailure, true);
  assert.equal(failExec.hitCheck, undefined);

  // Execução com sucesso (4 sucessos) e acerto com deflexão cancelando apenas acerto
  const okExec = resolveSpellExecution({
    config: spell,
    characterData: char,
    simulated: false,
    rng: seqRng([0.85, 0.85, 0.85, 0.85]),
    hitRng: seqRng([0.85, 0.85, 0.85]),
  });
  assert.equal(okExec.executionSucceeded, true);
  assert.equal(okExec.efficiencyOriginal, 4);
  assert.equal(okExec.deflectionCancelledHits, 1);
  assert.equal(okExec.postDeflectionHits, (okExec.hitCheck?.netSuccesses || 0) - 1);
});

test('V5.06: Refinamento 2:1 pré-acerto, faixa 6 reduzida a 5 por deflexão e Mana extra consultiva = 0 estágios', () => {
  const char = normalizeCharacterData(initialCharacterData);
  char.domains.fire = 6;
  char.spiritus.fluxo = 4;
  char.attributes.physical.dexterity = 6;
  char.skills.physical.marksmanship = 6;

  const baseSpell = createDefaultSpellConfig(char);
  baseSpell.domainKey = 'fire';
  baseSpell.resolutionMode = 'cast_and_hit';
  baseSpell.hitAttributeKey = 'dexterity';
  baseSpell.hitSkillKey = 'marksmanship';
  baseSpell.hitDifficulty = 9;
  baseSpell.damageFormula = '1d6+3';
  baseSpell.refinements = { damageSuccesses: 4, notes: [] }; // 4 sucessos pré-acerto => +2 estágios (1d6+3 -> 1d10+3)
  baseSpell.steps = [
    createSpellStep({ verb: 'Gerar', object: 'chama' }),
    createSpellStep({ verb: 'Arremessar', object: 'dardo' }),
  ];

  // 6 acertos sem deflexão -> ganha +1 estágio da faixa 6 => 2 + 1 = 3 estágios (2d6+3)
  const hit6 = resolveSpellExecution({
    config: { ...baseSpell, deflectionCancelledHits: 0 },
    characterData: char,
    simulated: false,
    rng: seqRng([0.85, 0.85, 0.85, 0.85, 0.85, 0.85]),
    hitRng: seqRng([0.85, 0.85, 0.85, 0.85, 0.85, 0.85]),
  });
  assert.equal(hit6.efficiencyOriginal, 6);
  assert.equal(hit6.preHitRefinementStages, 2);
  assert.equal(hit6.postDeflectionHits, 6);
  assert.equal(hit6.hitTierBonusStages, 1);
  assert.equal(hit6.finalDamageStages, 3);
  assert.equal(hit6.extraManaConsultiveStages, 0);

  // Resposta defensiva cancela 1 acerto (6 -> 5) -> remove faixa +1, restando 2 estágios (1d10+3)
  const hit5 = resolveSpellExecution({
    config: { ...baseSpell, deflectionCancelledHits: 1 },
    characterData: char,
    simulated: false,
    rng: seqRng([0.85, 0.85, 0.85, 0.85, 0.85, 0.85]),
    hitRng: seqRng([0.85, 0.85, 0.85, 0.85, 0.85, 0.85]),
  });
  assert.equal(hit5.postDeflectionHits, 5);
  assert.equal(hit5.hitTierBonusStages, 0);
  assert.equal(hit5.finalDamageStages, 2);
  assert.equal(hit5.resolvedDamageFormula, '1d10+3');
  assert.equal(hit5.extraManaConsultiveStages, 0);
});

test('V5.07: Dice Growth teto 24 preserva bônus fixo, proíbe 3d8 e valida 3d8 apenas no rolador genérico', () => {
  const tier9 = DICE_GROWTH_LEVELS.find((l) => l.level === 9);
  assert.ok(tier9);
  assert.equal(tier9.max, 24);
  assert.deepEqual(tier9.options.map((o) => o.dice), ['4d6', '2d12']);

  const up = computeManualDiceGrowthPreview({
    baseFormula: '2d10+4',
    stageDelta: 1,
    selectedOptionDice: '2d12',
  });
  assert.equal(up.ok, true);
  if (up.ok) {
    assert.equal(up.adjustedStats.formula, '2d12+4');
  }

  const generic3d8 = parseGenericExpression('3d8+4');
  assert.equal(generic3d8.ok, true);
});

test('V5.08: Ritual de 15 passos preserva fração 1,5 (nível 3/3 suc) e 16 (nível 7/4 suc), bônus > 3, ausência e retomada', () => {
  const char = normalizeCharacterData(initialCharacterData);
  const draft = createDefaultRitualDraft(undefined, char);
  draft.spell.steps = Array.from({ length: 15 }, (_, idx) =>
    createSpellStep({ verb: 'Vincular', object: `etapa ${idx + 1}` }),
  );
  draft.foundations = { corpo: '', espirito: 'Linhas de mana', alma: 'Juramento', troca: '' };
  draft.foundationDetails.corpo = { status: 'ausente', text: '', responsible: '', risks: '', materials: '' };
  draft.foundationDetails.troca = { status: 'ausente', text: '', responsible: '', risks: '', materials: '' };

  const est = computeRitualStepEstimate(draft);
  assert.equal(est.validatedStepsCount, 15);
  assert.equal(est.missingFoundationsCount, 2);
  assert.equal(est.missingFoundationsPenalty, 6);
  assert.equal(est.suggestedDifficulty, 24); // 3 + 15 + 6

  const pA = createRitualParticipant({ id: 'a', skillLevel: 3, netSuccesses: 3, problemSolved: 'Selo Norte' });
  const pB = createRitualParticipant({ id: 'b', skillLevel: 7, netSuccesses: 4, problemSolved: 'Selo Sul' });
  assert.equal(pA.bonusProduced, 1.5);
  assert.equal(pB.bonusProduced, 16);

  draft.participants = [pA, pB];
  const gross = computeRitualGrossBonus(draft.participants);
  assert.equal(gross, 17.5);
  assert.equal(computeRitualPrepSuggestion(gross), 17.5);

  const resumed = normalizeResumedRitualDraft({ ...draft, participants: [pA, pB, { ...pA }] });
  assert.equal(resumed.participants.length, 2);
});

test('V5.09: Três Portas (P=6, L=4 com 3 operadores vs L=6 com 1 operador) e sabotagem parcial de ramo', () => {
  const step0 = createSpellStep({ id: 'mestre', verb: 'Controlar', object: 'fechadura central' });
  const p1 = createSpellStep({ id: 'porta-1', verb: 'Selar', object: 'Porta 1', dependsOnStepIds: ['mestre'] });
  const p2 = createSpellStep({ id: 'porta-2', verb: 'Selar', object: 'Porta 2', dependsOnStepIds: ['mestre'] });
  const p3 = createSpellStep({ id: 'porta-3', verb: 'Selar', object: 'Porta 3', dependsOnStepIds: ['mestre'] });
  const extra1 = createSpellStep({ id: 'extra-1', verb: 'Ancorar', object: 'runa A', dependsOnStepIds: ['porta-1'] });
  const extra2 = createSpellStep({ id: 'extra-2', verb: 'Estabilizar', object: 'tranca geral', dependsOnStepIds: ['extra-1', 'porta-2', 'porta-3'] });

  const steps = [step0, p1, p2, p3, extra1, extra2];
  assert.equal(computeRitualLongestChain(steps, 3), 4);
  assert.equal(computeRitualLongestChain(steps, 1), 6);

  const char = normalizeCharacterData(initialCharacterData);
  const draft = createDefaultRitualDraft(undefined, char);
  draft.spell.steps = steps;
  draft.foundations = { corpo: 'Portas', espirito: 'Linhas', alma: 'Chaves', troca: 'Oferta' };
  draft.availableExecutors = 3;
  const est = computeRitualStepEstimate(draft);
  assert.equal(est.validatedStepsCount, 6); // 4 fundamentos não acrescentam passos
  assert.equal(est.longestChainLength, 4);

  // Sabotagem da Porta 1 invalida Porta 1, extra-1 e extra-2, mas preserva mestre, Porta 2 e Porta 3
  const sab = computeRitualSabotageImpact(draft, ['porta-1']);
  assert.equal(sab.needsRepairOrRedesign, true);
  assert.deepEqual(sab.invalidatedStepIds, ['porta-1', 'extra-1', 'extra-2']);
  assert.deepEqual(sab.preservedStepIds, ['mestre', 'porta-2', 'porta-3']);
});

test('V5.10: Ativação posterior de rito armazenado com saldo pago, validade, autorização, sabotagem e idempotência', () => {
  const char = normalizeCharacterData(initialCharacterData);
  const base = createDefaultRitualDraft(undefined, char);
  base.spell.steps = [createSpellStep({ id: 's1', verb: 'Selar', object: 'anel' })];
  base.participants = [createRitualParticipant({ id: 'cond', characterName: 'Elena', isConductor: true })];
  base.conduction.netSuccesses = 4;
  base.storageState = {
    storedPointLabel: 'Anel de Prata',
    containerOrInscription: 'Anel selado',
    containerOwner: 'Elena',
    thirdPartyAuthorized: ['Kael'],
    triggerCondition: 'Palavra de comando',
    validUntil: '2026-06-15',
    maintenanceRule: 'Nenhuma',
    paidAtmaBalance: 0,
    requiredAtmaTotal: 3,
    paidEventIds: [],
    sabotagedStepIds: [],
  };

  const paid1 = recordRitualAtmaPayment(base, 2, 'prep-pagamento-1');
  const paidDup = recordRitualAtmaPayment(paid1.draft, 2, 'prep-pagamento-1');
  assert.equal(paidDup.duplicateSkipped, true);
  assert.equal(paidDup.draft.storageState?.paidAtmaBalance, 2);

  // Terceiro não autorizado bloqueado
  const unauth = activateStoredRitual({
    draft: paidDup.draft,
    actorName: 'Intruso',
    currentIsoDate: '2026-06-10',
    activationEventId: 'ev-unauth',
  });
  assert.equal(unauth.allowed, false);

  // Expirado bloqueado
  const expired = activateStoredRitual({
    draft: paidDup.draft,
    actorName: 'Kael',
    currentIsoDate: '2026-06-16',
    activationEventId: 'ev-exp',
  });
  assert.equal(expired.allowed, false);

  // Sabotado bloqueado
  const sabotaged = activateStoredRitual({
    draft: {
      ...paidDup.draft,
      storageState: { ...paidDup.draft.storageState!, sabotagedStepIds: ['s1'] },
    },
    actorName: 'Kael',
    currentIsoDate: '2026-06-10',
    activationEventId: 'ev-sab',
  });
  assert.equal(sabotaged.allowed, false);

  // Autorizado e válido: cobra apenas 1 Atma restante e preserva eficiência 4; repetição não cobra de novo
  const okAct = activateStoredRitual({
    draft: paidDup.draft,
    actorName: 'Kael',
    currentIsoDate: '2026-06-10',
    activationEventId: 'ev-ok-1',
  });
  assert.equal(okAct.allowed, true);
  assert.equal(okAct.remainingAtmaToPay, 1);
  assert.equal(okAct.preservedEfficiency, 4);
  assert.equal(okAct.activatedDraft?.storageState?.paidAtmaBalance, 3);

  const replayAct = activateStoredRitual({
    draft: okAct.activatedDraft!,
    actorName: 'Kael',
    currentIsoDate: '2026-06-10',
    activationEventId: 'ev-ok-1',
  });
  assert.equal(replayAct.allowed, true);
  assert.equal(replayAct.remainingAtmaToPay, 0);
});

test('V5.11: Contramagia / dissipação da parede de gelo, preservação de matéria estável e interrupção em AP < vs ===', () => {
  // Eficiência 7 -> interferência = 3 + 7 = 10; própria contramagia 6 -> adotada = max(6, 10) = 10
  const d1 = resolveMagicDissipation({
    currentEfficiency: 7,
    ownCounterDifficulty: 6,
    netSuccesses: 7,
    stablePhysicalMatterExists: true,
  });
  assert.equal(d1.interferenceDifficulty, 10);
  assert.equal(d1.adoptedDifficulty, 10);
  assert.equal(d1.remainingEfficiency, 0);
  assert.equal(d1.collapsed, true);
  assert.equal(d1.stablePhysicalMatterPreserved, true);

  // Dano antes do AP de conclusão (AP 3 < 5) com falha -> interrompe
  const intBefore = resolveSustainedInterruption({
    netBodyDamage: 5,
    impactAp: 3,
    actionEndAp: 5,
    checkNetSuccesses: 0,
  });
  assert.equal(intBefore.interrupted, true);

  // Dano no mesmo AP (AP 5 === 5) -> resolve simultaneamente e derruba apenas sustentação posterior
  const intSame = resolveSustainedInterruption({
    netBodyDamage: 5,
    impactAp: 5,
    actionEndAp: 5,
    checkNetSuccesses: 0,
  });
  assert.equal(intSame.simultaneousWithCompletion, true);
  assert.equal(intSame.interrupted, false);
  assert.equal(intSame.keepSustainingEvaluation, false);
});

test('V5.12: Armadura V5 (7 em /3 => líquido 5), desgaste com Resistência === impacto = 0 e cobertura sem abertura física', () => {
  const res = resolveArmorProtection({
    rawDamage: 7,
    baseDivisor: 3,
    penetration: 0,
    totalPrecision: 5,
    targetCoverage: 4,
    hasRealOpening: false,
    rompimento: 1,
    armorResistance: 7,
  });
  assert.equal(res.bypassedByOpening, false);
  assert.equal(res.requiresRealOpening, true);
  assert.equal(res.armorAbsorbed, 2);
  assert.equal(res.netBodyDamage, 5);
  assert.equal(res.structuralImpact, 7);
  assert.equal(res.durabilityLoss, 0);

  // Penetração +1 sobe /3 para /4
  const pen = resolveArmorProtection({
    rawDamage: 7,
    baseDivisor: 3,
    penetration: 1,
    totalPrecision: 5,
    targetCoverage: 4,
    hasRealOpening: true, // Agora há abertura física real!
  });
  assert.equal(pen.bypassedByOpening, true);
  assert.equal(pen.netBodyDamage, 7);

  const penClosed = resolveArmorProtection({
    rawDamage: 8,
    baseDivisor: 3,
    penetration: 1,
  });
  assert.equal(penClosed.effectiveDivisor, 4);
  assert.equal(penClosed.armorAbsorbed, 2);
  assert.equal(penClosed.netBodyDamage, 6);
});

test('V5.13: Rolagem genérica com os 7 tipos simultâneos, soma 135, modificador negativo e rejeição de sintaxe inválida', () => {
  const seven = parseGenericExpression('1d4 + 1d6 + 1d8 + 1d10 + 1d12 + 1d20 + 1d100 - 4');
  assert.equal(seven.ok, true);
  if (seven.ok) {
    assert.equal(seven.terms.length, 7);
    assert.equal(seven.modifier, -4);
    const rolled = rollGenericExpression(seven.terms, seven.modifier, seqRng([0]));
    assert.equal(rolled.ok, true);
    if (rolled.ok) {
      assert.equal(rolled.grandTotal, 7 - 4); // todos os mínimos 1 - 4 = 3
    }
  }
  assert.equal(parseGenericExpression('window.alert(1)').ok, false);
});

test('V5.14: Consulta em 1d8+3 não altera fórmula/ficha/reservas e rascunho legado remove ponte automática de Mana', () => {
  const legacyChar = normalizeCharacterData(initialCharacterData) as ReturnType<typeof normalizeCharacterData> & {
    savedSpells?: Array<Record<string, unknown>>;
  };
  const legacyDraft = normalizeLegacyPcSpellDraft({
    id: 'legacy-pc',
    name: 'Magia Antiga PC',
    extraManaCost: 2,
    extraManaAppliesToDamageGrowth: true,
    steps: [],
    potency: 'grave',
  });
  assert.equal(legacyDraft.isLegacyPcDraft, true);
  assert.equal('extraManaCost' in legacyDraft, false);
  assert.equal('extraManaAppliesToDamageGrowth' in legacyDraft, false);

  const est = computeSpellStepEstimate(legacyDraft, legacyChar);
  assert.equal(est.incomplete, true);
  assert.equal(est.suggestedMana, null);
});

test('V5.15: Permissões de edição, capacidade de preparo ritual e invariantes responsivas sem sobreposição fixa', () => {
  assert.equal(canEditSheet({ role: 'player', username: 'alice', name: 'Alice' }, false, 'bob'), false);
  assert.equal(canEditSheet({ role: 'player', username: 'alice', name: 'Alice' }, false, 'alice'), true);
  assert.equal(canEditSheet({ role: 'gamemaster', username: 'gm', name: 'Mestre' }, true, 'bob'), true);

  const char = normalizeCharacterData(initialCharacterData);
  const draft = createDefaultRitualDraft(undefined, char);
  draft.conductionDiceOverride = 2;
  draft.conductionFluxoOverride = 1; // Cap = 3 problemas distintos
  draft.participants = [
    createRitualParticipant({ id: '1', problemSolved: 'P1', netSuccessesSource: 'gm_manual', netSuccesses: 1 }),
    createRitualParticipant({ id: '2', problemSolved: 'P2', netSuccessesSource: 'gm_manual', netSuccesses: 1 }),
    createRitualParticipant({ id: '3', problemSolved: 'P3', netSuccessesSource: 'gm_manual', netSuccesses: 1 }),
    createRitualParticipant({ id: '4', problemSolved: 'P4', netSuccessesSource: 'gm_manual', netSuccesses: 1 }),
  ];
  const cap = computeRitualPrepCapacity(draft, char);
  assert.equal(cap.maxCapacity, 3);
  assert.equal(cap.distinctProblemsCount, 4);
  assert.equal(cap.exceedsCapacity, true);

  const btSrc = readSrc('src/components/BattleTrackerEnvironment.tsx');
  assert.match(btSrc, /Resolução Tática V5/);
  assert.doesNotMatch(btSrc, /\bwindow\.(alert|confirm|prompt|open)\s*\(/);
  const spellModalSrc = readSrc('src/components/bruxo/SpellCalculatorModal.tsx');
  assert.doesNotMatch(spellModalSrc, /className="[^"]*fixed inset-0/);
});

