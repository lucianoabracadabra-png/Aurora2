import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { initialCharacterData } from '../src/initialState';
import { normalizeCharacterData } from '../src/utils/normalizeCharacterData';
import { DICE_GROWTH_LEVELS } from '../src/data/diceGrowth';
import { DEFAULT_BRUXO_CONFIG } from '../src/utils/bruxoConfig';
import {
  GENERIC_DIE_SIDES,
  parseGenericExpression,
  rollGenericExpression,
} from '../src/utils/genericDiceEngine';
import {
  computeDamageManaGrowthPreview,
  validateDamageGrowthCharge,
} from '../src/utils/damageManaGrowth';
import {
  computeSafeMargin,
  getAllPoolSnapshots,
  trySpendManaFromCharacter,
} from '../src/utils/manaPools';
import {
  buildSpellDamageHandoffRequest,
  calculateComplexityPoints,
  computeSpellCostSummary,
  createDefaultSpellConfig,
  formatPendingNumber,
  importAbilityToSpellConfig,
  resolveSpellSteps,
} from '../src/utils/spellCalculator';
import {
  applyManualParticipantSuccesses,
  buildHqInfrastructureSelection,
  componentFromCharacterItem,
  componentFromHqItem,
  computeParticipantBonus,
  computeRitualGrossBonus,
  createDefaultRitualDraft,
  createRitualParticipant,
  getRitualPreparationMultiplier,
  rollParticipantPreparation,
  summarizeRitual,
} from '../src/utils/ritualCalculator';
import { countSkillSuccesses, rollSkillDice } from '../src/utils/diceRollOperations';
import { createHeadquarters } from '../src/utils/headquarters';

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
// FASE 1: ROLADOR GENÉRICO
// ============================================================================
test('Bruxo Fase 1.1: Rolador Genérico suporta todos os 7 dados independentes + soma exata sem eval()', () => {
  assert.deepEqual([...GENERIC_DIE_SIDES], [4, 6, 8, 10, 12, 20, 100]);

  // Verifica ausência de eval / new Function no parser/engine
  const engineSrc = readSrc('src/utils/genericDiceEngine.ts');
  assert.doesNotMatch(engineSrc, /\beval\s*\(/);
  assert.doesNotMatch(engineSrc, /\bnew\s+Function\b/);

  // 2d4 + 3d6 + 1d10 + 2d20 + 1d100 + 5 -> 7 + 13 + 8 + 29 + 73 + 5 = 135
  const parsed = parseGenericExpression('2d4 + 3d6 + 1d10 + 2d20 + 1d100 + 5');
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  // Para gerar exatamente:
  // d4: 3, 4 => rands (3-1)/4=0.5, (4-1)/4=0.75
  // d6: 4, 4, 5 => rands 0.5, 0.5, 0.7
  // d10: 8 => 0.7
  // d20: 14, 15 => 0.65, 0.70
  // d100: 73 => 0.72
  const rng = seqRng([0.5, 0.75, 0.5, 0.5, 0.7, 0.7, 0.65, 0.7, 0.72]);
  const rolled = rollGenericExpression(parsed.terms, parsed.modifier, rng);
  assert.equal(rolled.ok, true);
  if (!rolled.ok) return;

  assert.equal(rolled.groups.length, 5);
  assert.equal(rolled.groups[0].subtotal, 7);
  assert.equal(rolled.groups[1].subtotal, 13);
  assert.equal(rolled.groups[2].subtotal, 8);
  assert.equal(rolled.groups[3].subtotal, 29);
  assert.equal(rolled.groups[4].subtotal, 73);
  assert.equal(rolled.modifier, 5);
  assert.equal(rolled.grandTotal, 135);
  assert.equal(rolled.stats.min, 14);
  assert.equal(rolled.stats.max, 181);
});

test('Bruxo Fase 1.2: Rolador Genérico permite 3d8 (fora da tabela de dano) e rejeita fórmulas maliciosas', () => {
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
// FASE 2: RESOLUÇÃO DE DANO COM MANA EXTRA E DICE GROWTH
// ============================================================================
test('Bruxo Fase 2.1: 1d8+3 com Mana 0..5 segue tabela oficial DICE_GROWTH_LEVELS e restaura em 0', () => {
  const cases = [
    { mana: 0, opts: ['1d8+3'], min: [4], mean: [7.5], max: [11], stage: 3 },
    { mana: 1, opts: ['1d10+3'], min: [4], mean: [8.5], max: [13], stage: 4 },
    { mana: 2, opts: ['2d6+3', '1d12+3'], min: [5, 4], mean: [10, 9.5], max: [15, 15], stage: 5 },
    { mana: 3, opts: ['2d8+3'], min: [5], mean: [12], max: [19], stage: 6 },
    { mana: 4, opts: ['3d6+3'], min: [6], mean: [13.5], max: [21], stage: 7 },
    { mana: 5, opts: ['2d10+3', '1d20+3'], min: [5, 4], mean: [14, 13.5], max: [23, 23], stage: 8 },
  ];

  for (const c of cases) {
    for (let i = 0; i < c.opts.length; i++) {
      const dicePart = c.opts[i].split('+')[0];
      const preview = computeDamageManaGrowthPreview({
        baseFormula: '1d8+3',
        extraMana: c.mana,
        selectedOptionDice: dicePart,
      });
      assert.equal(preview.ok, true);
      if (!preview.ok) continue;
      assert.equal(preview.finalStage, c.stage);
      assert.equal(preview.empoweredStats.formula, c.opts[i]);
      assert.equal(preview.empoweredStats.min, c.min[i]);
      assert.equal(preview.empoweredStats.mean, c.mean[i]);
      assert.equal(preview.empoweredStats.max, c.max[i]);
    }
  }

  // Retornar para 0 Mana restaura exatamente 1d8+3
  const restored = computeDamageManaGrowthPreview({ baseFormula: '1d8+3', extraMana: 0 });
  assert.equal(restored.ok, true);
  if (restored.ok) {
    assert.equal(restored.isRestoredToOriginal, true);
    assert.equal(restored.empoweredStats.formula, '1d8+3');
  }
});

test('Bruxo Fase 2.2: Estágio 9 (teto 24) exclui 3d8 e valida saldo/teto 100/fórmula fora da tabela', () => {
  const tier9 = DICE_GROWTH_LEVELS.find((l) => l.level === 9);
  assert.ok(tier9);
  assert.equal(tier9.max, 24);
  assert.equal(tier9.options.some((o) => o.dice === '3d8'), false);
  assert.deepEqual(
    tier9.options.map((o) => o.dice),
    ['4d6', '2d12'],
  );

  // Teto 100 bloqueado
  const overCap = computeDamageManaGrowthPreview({
    baseFormula: '1d8+3',
    extraMana: 100,
  });
  assert.equal(overCap.ok, true);
  if (overCap.ok) {
    assert.equal(overCap.exceedsMaxStage, true);
    const val = validateDamageGrowthCharge({
      preview: overCap,
      poolBalance: 999,
      canEditCharacter: true,
    });
    assert.equal(val.ok, false);
  }

  // Saldo insuficiente bloqueado e ficha não mutada
  const char = normalizeCharacterData(initialCharacterData);
  const pools = getAllPoolSnapshots(char);
  const foco = pools.find((p) => p.key === 'foco')!;
  const tooExpensive = computeDamageManaGrowthPreview({
    baseFormula: '1d8+3',
    extraMana: foco.current + 1,
  });
  assert.equal(tooExpensive.ok, true);
  if (tooExpensive.ok) {
    const val = validateDamageGrowthCharge({
      preview: tooExpensive,
      poolBalance: foco.current,
      canEditCharacter: true,
    });
    assert.equal(val.ok, false);
  }

  // Cancelamento ou gasto real imutável
  const spendAttempt = trySpendManaFromCharacter(char, 'foco', foco.current + 1);
  assert.equal(spendAttempt.ok, false);

  // Fórmula fora da tabela oficial (3d8+2) exige confirmação de estágio-base
  const offTable = computeDamageManaGrowthPreview({
    baseFormula: '3d8+2',
    extraMana: 1,
  });
  assert.equal(offTable.ok, true);
  if (offTable.ok) {
    assert.equal(offTable.hasExactBaseMatch, false);
    assert.equal(offTable.needsBaseStageConfirmation, true);
    const checkNeedConfirm = validateDamageGrowthCharge({
      preview: offTable,
      poolBalance: 10,
      canEditCharacter: true,
    });
    assert.equal(checkNeedConfirm.ok, false);
  }
});

// ============================================================================
// FASE 3: CALCULADORA DE MAGIAS
// ============================================================================
test('Bruxo Fase 3.1: Arquiteto Arcano (3+3+0+1+0=7 PC), campos Pendente e Margem Segura sem penalidade', () => {
  const char = normalizeCharacterData(initialCharacterData);
  char.domains.fire = 3;
  char.spiritus.fluxo = 2;
  char.spiritus.rachadura = Array(10).fill(false);

  const cfg = createDefaultSpellConfig(char);
  cfg.potency = 'moderada'; // 3
  cfg.targetsArea = 'area_pequena'; // 3
  cfg.duration = 'instantanea'; // 0
  cfg.range = 'curto'; // 1
  cfg.nature = 'convencional'; // 0

  const pc = calculateComplexityPoints(cfg);
  assert.equal(pc.totalPc, 7);

  // Quando não definidos, Mana/Dificuldade/Ticks retornam "Pendente" (nunca 0 automático)
  assert.equal(formatPendingNumber(cfg.baseManaCost), 'Pendente');
  assert.equal(formatPendingNumber(cfg.difficulty), 'Pendente');
  assert.equal(formatPendingNumber(cfg.ticks), 'Pendente');

  const margin = computeSafeMargin(char, 'fire');
  assert.equal(margin.safeMargin, 5); // 3 + 2

  cfg.domainKey = 'fire';
  cfg.baseManaCost = 4;
  cfg.extraManaCost = 4; // total 8 > 5 -> excesso +3 apenas informativo
  const summary = computeSpellCostSummary(cfg, char);
  assert.equal(summary.totalManaNumeric, 8);
  assert.equal(summary.exceedsSafeMarginBy, 3);
});

test('Bruxo Fase 3.2: Importação não sobrescreve habilidade e handoff evita dupla cobrança/crescimento', () => {
  const char = normalizeCharacterData(initialCharacterData);
  const originalAbility = {
    id: 'hab-1',
    name: 'Explosão Ígnea',
    cost: '2 Foco, 3 Ticks',
    mechanic: 'Dif 12. Causa 1d8+3 de dano.',
    description: 'Chama concentrada.',
    selected: true,
  };
  const snapshotBefore = JSON.stringify(originalAbility);
  const imported = importAbilityToSpellConfig(originalAbility, char);
  imported.name = 'Explosão Alterada na Calculadora';
  imported.extraManaCost = 2;

  assert.equal(JSON.stringify(originalAbility), snapshotBefore);

  // Simulação nunca consome recursos
  const sim = resolveSpellSteps({
    config: imported,
    characterData: char,
    simulated: true,
    rng: seqRng([0.5, 0.6, 0.7]),
  });
  assert.equal(sim.simulated, true);
  assert.equal(sim.chargedMana, 0);

  // Handoff para rolador de dano preserva fórmula já potencializada + flag alreadyDeducted
  const preview = computeDamageManaGrowthPreview({
    baseFormula: imported.damageFormula,
    extraMana: imported.extraManaCost,
  });
  assert.equal(preview.ok, true);
  if (preview.ok) {
    const req = buildSpellDamageHandoffRequest({
      config: imported,
      damagePreview: preview,
      alreadyDeducted: true,
      poolShortLabel: 'Foco',
    });
    assert.ok(req && req.type === 'damage');
    if (req && req.type === 'damage') {
      assert.equal(req.formula, '2d6+3');
      assert.equal(req.prepaidManaGrowth?.alreadyDeducted, true);
      assert.equal(req.prepaidManaGrowth?.amount, 2);
      // Validação de cobrança no DamageRollPanel não exige novo saldo quando alreadyDeducted=true
      const recheck = validateDamageGrowthCharge({
        preview,
        poolBalance: 0,
        prepaidAlreadyDeducted: true,
        canEditCharacter: true,
      });
      assert.equal(recheck.ok, true);
    }
  }
});

// ============================================================================
// FASE 4: CALCULADORA DE RITUAIS (TABELA 29/10/2026)
// ============================================================================
test('Bruxo Fase 4.1: Tabela 29/10/2026 produz 20,5 exato sem conversão automática de frações residuais', () => {
  assert.equal(DEFAULT_BRUXO_CONFIG.ritualFractionalConversionRate, 0);
  assert.equal(getRitualPreparationMultiplier(1), 0.5);
  assert.equal(getRitualPreparationMultiplier(3), 0.5);
  assert.equal(getRitualPreparationMultiplier(4), 1);
  assert.equal(getRitualPreparationMultiplier(5), 1);
  assert.equal(getRitualPreparationMultiplier(6), 2);
  assert.equal(getRitualPreparationMultiplier(7), 4);

  const p1 = createRitualParticipant({ skillLevel: 4, netSuccesses: 3 }); // 3 * 1 = 3
  const p2 = createRitualParticipant({ skillLevel: 6, netSuccesses: 2 }); // 2 * 2 = 4
  const p3 = createRitualParticipant({ skillLevel: 2, netSuccesses: 3 }); // 3 * 0.5 = 1.5
  const p4 = createRitualParticipant({ skillLevel: 7, netSuccesses: 3 }); // 3 * 4 = 12

  assert.equal(computeParticipantBonus(4, 3).bonusProduced, 3);
  assert.equal(computeParticipantBonus(6, 2).bonusProduced, 4);
  assert.equal(computeParticipantBonus(2, 3).bonusProduced, 1.5);
  assert.equal(computeParticipantBonus(7, 3).bonusProduced, 12);

  const totalGross = computeRitualGrossBonus([p1, p2, p3, p4]);
  assert.equal(totalGross, 20.5);
});

test('Bruxo Fase 4.2: Salvar/retomar preserva preparos & gastos, e assistência do QG fica isolada', () => {
  const char = normalizeCharacterData(initialCharacterData);
  const draft = createDefaultRitualDraft(undefined, char);
  draft.participants[0] = rollParticipantPreparation(
    { ...draft.participants[0], skillLevel: 6, attributeValue: 4, difficulty: 10 },
    seqRng([0.8, 0.9, 0.7, 0.8, 0.6, 0.7]),
  );
  draft.participants[0].manaInvested = 2;
  draft.participants[0].manaDeducted = true;

  // Simula serialização / retomada em localStorage
  const serialized = JSON.stringify(draft);
  const resumed = JSON.parse(serialized) as typeof draft;
  assert.equal(resumed.participants[0].netSuccessesSource, 'roller');
  assert.equal(resumed.participants[0].manaDeducted, true);
  assert.equal(resumed.participants[0].bonusProduced, draft.participants[0].bonusProduced);

  // Override manual do Mestre separado do bruto
  const manualUpdated = applyManualParticipantSuccesses(resumed.participants[0], 3);
  assert.equal(manualUpdated.bonusProduced, 6);

  // QG separado dos multiplicadores rituais
  const hq = createHeadquarters('main');
  const librarySel = buildHqInfrastructureSelection(hq, 'library');
  assert.ok(librarySel);
  assert.equal(librarySel.facilityName, 'Biblioteca');
  assert.ok(librarySel.selectedSkillBonus >= 0);

  // Componentes de ficha e QG com estados reservado vs consumido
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
  resumed.components = [charComp, hqComp];

  const sum = summarizeRitual(resumed);
  assert.equal(sum.reservedComponentsCount, 1);
  assert.equal(sum.consumedComponentsCount, 1);
});

// ============================================================================
// TESTE UNIVERSAL INALTERADO
// ============================================================================
test('Bruxo Regressão: Teste Universal (rollSkillDice / countSkillSuccesses) permanece inalterado', () => {
  const rolls = rollSkillDice(3, 'normal', seqRng([0.9, 0.4, 0.0]));
  const res = countSkillSuccesses(rolls, 2, 10);
  assert.equal(typeof res.netSuccesses, 'number');
  assert.ok(rolls.length >= 3);
});
