import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { initialCharacterData, createEmptyCharacterData } from '../src/initialState';
import { normalizeCharacterData } from '../src/utils/normalizeCharacterData';
import {
  BODY_PART_LIMITS,
  DEFAULT_BODY_HEALTH,
  createDefaultBodyHealth,
  getBodyHealthStats,
} from '../src/utils/healthEvolution';
import {
  ARCANA_ATTRIBUTE_LOOKUP,
  ARCANA_SKILL_LOOKUP,
  normalizeArcanaKey,
  resolveArcanaAttribute,
  resolveArcanaSkill,
} from '../src/utils/arcanaLookup';
import {
  abbreviateSkillName3,
  extractCombatProfile,
  getEffectiveStatValue,
  normalizeEntityHandle,
  summarizeBodyHealth,
} from '../src/utils/combatTrackerHelpers';
import { rollInitiativeCheck, rollUniversalSkillCheck } from '../src/utils/diceEngine';
import { AURORA_TOOL_DEFINITIONS } from '../api/_auroraToolDefinitions';
import { executeAuroraTool } from '../src/utils/auroraTools';
import { parseAndExecuteAurora } from '../src/utils/auroraParser';

const ROOT_DIR = path.resolve(process.cwd());

function readWorkspaceFile(relPath: string): string {
  return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf-8');
}

function collectSourceFiles(dirRel: string, exts = ['.ts', '.tsx']): string[] {
  const results: string[] = [];
  const walk = (absDir: string) => {
    for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name === 'dist') continue;
      const full = path.join(absDir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (exts.some((ext) => entry.name.endsWith(ext))) {
        results.push(path.relative(ROOT_DIR, full));
      }
    }
  };
  walk(path.join(ROOT_DIR, dirRel));
  return results;
}

// ============================================================================
// 1. CONEXÃO DE DADOS: FICHA <-> MODAIS <-> BATTLE TRACKER
// ============================================================================
test('1.1 extractCombatProfile lê atributos, perícias e gmModifiers diretamente da ficha', () => {
  const char = normalizeCharacterData(initialCharacterData);
  char.attributes.physical.agility = 4;
  char.attributes.social.expression = 3;
  char.attributes.mental.reasoning = 5;
  char.skills.physical.alertness = 3;
  char.gmModifiers = {
    Agilidade: { bonus: 2, condition: 'normal', reason: 'Bênção do Vento' },
    Prontidão: { bonus: 1, condition: 'normal', reason: 'Sentidos Aguçados' },
    'Armas Brancas': { bonus: 2, condition: 'normal', reason: 'Maestria' },
  };

  const profile = extractCombatProfile(char);
  // Velocidade = AGI(4+2) + EXP(3) + RAC(5) = 14 -> floor(14/3) = 4
  assert.equal(profile.agility, 6);
  assert.equal(profile.expression, 3);
  assert.equal(profile.reasoning, 5);
  assert.equal(profile.velocidade, 14);
  assert.equal(profile.baseInitiative, 4);
  assert.equal(profile.alertness, 4); // 3 + 1 mod
  assert.equal(profile.melee, (char.skills.physical.melee || 0) + 2);
});

test('1.2 abreviação de 3 letras em maiúsculo para todas as perícias (ARM, BRI, CON...)', () => {
  assert.equal(abbreviateSkillName3('Armas Brancas'), 'ARM');
  assert.equal(abbreviateSkillName3('Briga'), 'BRI');
  assert.equal(abbreviateSkillName3('Condução'), 'CON');
  assert.equal(abbreviateSkillName3('Combate'), 'COM');
  assert.equal(abbreviateSkillName3('Ocultismo'), 'OCU');
  assert.equal(abbreviateSkillName3('Atletismo'), 'ATL');
  assert.equal(abbreviateSkillName3('Ar'), 'AR');
  assert.equal(abbreviateSkillName3('   Furtividade  '), 'FUR');
});

test('1.3 regras de Teste Universal e Iniciativa calculam corretamente', () => {
  const check = rollUniversalSkillCheck({
    skillValue: 5,
    attributeValue: 12,
    difficulty: 10,
    basePrecision: 2,
    targetCoverage: 1,
  });
  assert.equal(check.totalInitialDice, 5);
  assert.equal(check.totalPrecision, 2 + check.precisionBonus);
  assert.equal(check.openedGuard, check.netSuccesses > 0 ? check.totalPrecision >= 1 : false);

  const init = rollInitiativeCheck({
    agility: 3,
    expression: 3,
    reasoning: 3,
    alertness: 2,
  });
  assert.equal(init.velocidade, 9);
  assert.equal(init.baseInit, 3);
  assert.equal(init.totalInitiative, init.baseInit + 2 * init.netSuccesses);
});

test('1.4 MiniCharacterSheetModal usa identity.archetype, abbreviateSkillName3 e botão interativo de Saúde', () => {
  const hqSrc=readWorkspaceFile('src/components/headquarters/HeadquartersEnvironment.tsx');
  assert.doesNotMatch(hqSrc,/\bwindow\.(confirm|prompt)\s*\(/);
  assert.match(hqSrc,/<ConfirmModal[\s\S]*?title="Descartar alterações do QG\?"/);
  assert.match(hqSrc,/<Modal[\s\S]*?Registrar reparo/);
  const miniSrc = readWorkspaceFile('src/components/battle/MiniCharacterSheetModal.tsx');
  assert.match(miniSrc, /characterData\.identity\?\.archetype/);
  assert.doesNotMatch(miniSrc, /identity\?\.concept/);
  assert.match(miniSrc, /abbreviateSkillName3/);
  assert.doesNotMatch(miniSrc, /function short5/);
  assert.match(miniSrc, /onOpenHealthModal/);
  assert.match(miniSrc, /<button[\s\S]*onClick=\{\(\)\s*=>\s*onOpenHealthModal\?\.\(\)\}/);
  assert.match(miniSrc, /placement="center"/);
});

test('1.5 BattleTrackerEnvironment sincroniza HP da Mini Ficha bidirecionalmente com App', () => {
  const btSrc = readWorkspaceFile('src/components/BattleTrackerEnvironment.tsx');
  const appSrc = readWorkspaceFile('src/App.tsx');

  assert.match(btSrc, /onUpdateCharacterHealth\?:/);
  assert.match(btSrc, /setHealthModalTarget\(playerEntity \? playerEntity\.id : 'sheet'\)/);
  assert.match(btSrc, /if \(targetId === 'sheet'\)/);
  assert.match(btSrc, /if \(playerEntity\?\.id === targetId\) \{\s*onUpdateCharacterHealth\?\.\(updatedTargetHealth\);/);
  assert.match(appSrc, /onUpdateCharacterHealth=\{\(nextHealth: BodyHealth\)/);
  assert.match(appSrc, /onEntityHealthUpdate/);
});

// ============================================================================
// 2. UNICIDADE DE FUNÇÕES
// ============================================================================
test('2.1 createDefaultBodyHealth e summarizeBodyHealth compartilham healthEvolution.ts', () => {
  const emptyHealth = createDefaultBodyHealth();
  assert.deepEqual(emptyHealth, DEFAULT_BODY_HEALTH);
  for (const [part, limit] of Object.entries(BODY_PART_LIMITS)) {
    assert.equal(emptyHealth[part as keyof typeof emptyHealth].length, limit);
  }

  emptyHealth.torso[0] = 'simple';
  emptyHealth.torso[1] = 'lethal';
  emptyHealth.head[0] = 'aggravated';

  const stats = getBodyHealthStats(emptyHealth);
  const summary = summarizeBodyHealth(emptyHealth);
  assert.equal(summary.simple, stats.simpleCount);
  assert.equal(summary.lethal, stats.lethalCount);
  assert.equal(summary.aggravated, stats.aggravatedCount);
  assert.equal(summary.totalDamage, 3);
  assert.equal(summary.totalSlots, stats.totalSlots);
});

test('2.2 arcanaLookup resolve atributos, perícias e aliases legados sem divergência', () => {
  assert.equal(normalizeArcanaKey('  Destreza '), 'destreza');
  assert.equal(resolveArcanaAttribute('Inteligência')?.key, 'intelligence');
  assert.equal(resolveArcanaAttribute('intelecto')?.key, 'intelligence');
  assert.equal(resolveArcanaSkill('Armas Brancas')?.key, 'melee');
  assert.equal(resolveArcanaSkill('Arquearia')?.key, 'marksmanship');
  assert.equal(resolveArcanaSkill('Barganha')?.key, 'persuasion');
  assert.ok(Object.keys(ARCANA_ATTRIBUTE_LOOKUP).length >= 24);
  assert.ok(Object.keys(ARCANA_SKILL_LOOKUP).length >= 46);
});

test('2.3 auroraParser reutiliza ARCANA_ATTRIBUTE_LOOKUP e ARCANA_SKILL_LOOKUP para comandos naturais', () => {
  const baseChar = createEmptyCharacterData('Iris', '#06b6d4');
  const attrCmd = parseAndExecuteAurora('definir Destreza para 4', baseChar);
  assert.equal(attrCmd.success, true);
  assert.equal(attrCmd.updatedData?.attributes.physical.dexterity, 4);

  const skillCmd = parseAndExecuteAurora('coloque Armas Brancas em 3', attrCmd.updatedData!);
  assert.equal(skillCmd.success, true);
  assert.equal(skillCmd.updatedData?.skills.physical.melee, 3);
});

test('2.4 getEffectiveStatValue aplica bônus/penalidades do Mestre corretamente', () => {
  assert.equal(
    getEffectiveStatValue(3, 'Briga', {
      Briga: { bonus: -1, condition: 'normal', reason: 'Cansaço' },
    }),
    2
  );
  assert.equal(
    getEffectiveStatValue(1, 'Briga', {
      Briga: { bonus: -5, condition: 'desvantagem', reason: 'Exaustão' },
    }),
    -4
  );
});

// ============================================================================
// 3. UNICIDADE DE FERRAMENTAS (AURORA_TOOL_DEFINITIONS <-> executeAuroraTool)
// ============================================================================
test('3.1 todas as ferramentas têm nomes únicos, esquemas válidos e 100% de cobertura no executor', () => {
  const names = AURORA_TOOL_DEFINITIONS.map((t) => t.name);
  const uniqueNames = new Set(names);
  assert.equal(names.length, uniqueNames.size, 'Há ferramentas duplicadas em AURORA_TOOL_DEFINITIONS');
  assert.equal(names.length, 24);

  const toolsSrc = readWorkspaceFile('src/utils/auroraTools.ts');
  for (const def of AURORA_TOOL_DEFINITIONS) {
    assert.ok(def.description.length > 10, `Descrição curta em ${def.name}`);
    assert.equal(def.parameters.type, 'object', `Schema inválido em ${def.name}`);
    assert.match(
      toolsSrc,
      new RegExp(`case '${def.name}':`),
      `Handler ausente em auroraTools.ts para ${def.name}`
    );
  }
});

test('3.2 smoke tests de execução das ferramentas principais sobre CharacterData real', () => {
  const baseChar = createEmptyCharacterData('Kaelen', '#a855f7');

  const modAttr = executeAuroraTool('modify_attribute', {
    group: 'physical',
    name: 'agility',
    action: 'set',
    value: 5,
  }, baseChar);
  assert.equal(modAttr.success, true);
  assert.equal(modAttr.updatedData?.attributes.physical.agility, 5);

  const modSkill = executeAuroraTool('modify_skill', {
    group: 'physical',
    name: 'armas brancas',
    action: 'set',
    value: 4,
  }, modAttr.updatedData!);
  assert.equal(modSkill.success, true);
  assert.equal(modSkill.updatedData?.skills.physical.melee, 4);

  const dmgRes = executeAuroraTool('manage_health', {
    action: 'apply_damage',
    body_part: 'torso',
    damage_type: 'lethal',
    slots_count: 2,
  }, modSkill.updatedData!);
  assert.equal(dmgRes.success, true);
  assert.equal(getBodyHealthStats(dmgRes.updatedData!.health).lethalCount, 2);

  const initRoll = executeAuroraTool('roll_skill_check', {
    rollType: 'initiative',
  }, dmgRes.updatedData!);
  assert.equal(initRoll.success, true);
  assert.equal(initRoll.toolData?.rollType, 'initiative');
  assert.equal(typeof initRoll.toolData?.totalInitiative, 'number');

  const univRoll = executeAuroraTool('roll_skill_check', {
    rollType: 'universal',
    attribute: 'Destreza',
    skill: 'Armas Brancas',
    difficulty: 10,
  }, dmgRes.updatedData!);
  assert.equal(univRoll.success, true);
  assert.equal(univRoll.toolData?.skill, 'Armas Brancas');

  const queryRes = executeAuroraTool('query_character_sheet', {
    section: 'health',
  }, dmgRes.updatedData!);
  assert.equal(queryRes.success, true);
});

// ============================================================================
// 4. SEM DUPLICIDADE ESTRUTURAL NO CÓDIGO
// ============================================================================
test('4.1 zero definições duplicadas de saúde padrão, handles ou lookups inline', () => {
  const allSrcFiles = collectSourceFiles('src').filter((f) => !f.endsWith('.test.ts'));

  let defaultHealthDeclarations = 0;
  let normalizeHandleDeclarations = 0;

  for (const file of allSrcFiles) {
    const content = readWorkspaceFile(file);
    const healthMatches = content.match(/const\s+DEFAULT_[A-Z_]*BODY_HEALTH\s*[:=]/g) || [];
    defaultHealthDeclarations += healthMatches.length;

    const handleMatches = content.match(/function\s+normalize(?:Entity|Combat)?Handle\s*\(/g) || [];
    normalizeHandleDeclarations += handleMatches.length;

    assert.doesNotMatch(content, /rollResult\.rolls/, `Uso obsoleto rollResult.rolls em ${file}`);
    assert.doesNotMatch(content, /identity\?\.concept/, `Campo inexistente identity?.concept em ${file}`);
  }

  assert.equal(defaultHealthDeclarations, 1, 'DEFAULT_BODY_HEALTH deve existir apenas em healthEvolution.ts');
  assert.equal(normalizeHandleDeclarations, 1, 'normalizeEntityHandle deve existir apenas em combatTrackerHelpers.ts');

  const toolsSrc = readWorkspaceFile('src/utils/auroraTools.ts');
  assert.doesNotMatch(toolsSrc, /const normStr\s*=/);
  assert.doesNotMatch(toolsSrc, /const attrLookup:/);
  assert.doesNotMatch(toolsSrc, /const skillLookup:/);

  const parserSrc = readWorkspaceFile('src/utils/auroraParser.ts');
  assert.match(parserSrc, /ARCANA_ATTRIBUTE_LOOKUP/);
  assert.match(parserSrc, /ARCANA_SKILL_LOOKUP/);
});

// ============================================================================
// 5. REUSABILIDADE ESTÉTICA & PORTAL STACKING (MODAIS CENTRALIZADOS E BRILHO)
// ============================================================================
test('5.1 modais pop-up usam Portal centralizado no meio da tela e zero overlays inline soltos', () => {
  const modalSrc = readWorkspaceFile('src/components/ui/Modal.tsx');
  const confirmSrc = readWorkspaceFile('src/components/ui/ConfirmModal.tsx');
  const btSrc = readWorkspaceFile('src/components/BattleTrackerEnvironment.tsx');
  const miniSrc = readWorkspaceFile('src/components/battle/MiniCharacterSheetModal.tsx');
  const initSrc = readWorkspaceFile('src/components/InitiativePromptModal.tsx');
  const diceSrc = ['DiceRollerModal.tsx','dice/AttributeRollConfig.tsx','dice/SkillRollConfig.tsx','dice/RollConfigControls.tsx','dice/AttributeRollResults.tsx','dice/SkillRollResults.tsx'].map(path=>readWorkspaceFile('src/components/'+path)).join('\n');
  const invSrc = readWorkspaceFile('src/components/InventoryManager.tsx');
  const growthModalSrc = readWorkspaceFile('src/components/inventory/DiceGrowthModal.tsx');

  // Portal & Stacking acima do HeaderBar (z-40) com centralização padrão
  assert.match(modalSrc, /createPortal\(modalContent,\s*document\.body\)/);
  assert.match(modalSrc, /zIndexClass\s*=\s*'z-\[80\]'/);
  assert.match(modalSrc, /placement\s*=\s*'center'/);
  assert.match(modalSrc, /'items-center py-4'/);
  assert.match(confirmSrc, /createPortal\(/);
  assert.match(confirmSrc, /z-\[95\]/);
  assert.match(confirmSrc, /items-center justify-center p-4/);

  // Nenhum modal em src/components força placement="top", e componentes com <Modal> não usam fixed inset-0 inline
  for (const file of [btSrc, miniSrc, initSrc, growthModalSrc]) {
    assert.doesNotMatch(file, /placement="top"/);
    assert.doesNotMatch(file, /fixed inset-0/);
  }
  for (const portalSrc of [diceSrc, invSrc]) {
    assert.doesNotMatch(portalSrc, /placement="top"/);
    assert.match(portalSrc, /createPortal\(/);
    const fixedLines = portalSrc.match(/className="fixed inset-0[^"]*"/g) || [];
    assert.ok(fixedLines.length >= 1);
    for (const line of fixedLines) {
      assert.match(line, /items-center/);
      assert.match(line, /justify-center/);
    }
  }
});

test('5.2 brilho de chegada ilumina apenas os cards internos em Domínios, Natureza e Pontos de Vida', () => {
  const appSrc = readWorkspaceFile('src/App.tsx');
  const domainsSrc = readWorkspaceFile('src/components/Domains.tsx');
  const naturezaSrc = readWorkspaceFile('src/components/NaturezaTracker.tsx');
  const hpSrc = readWorkspaceFile('src/components/HealthTracker.tsx');
  const scrollSrc = readWorkspaceFile('src/utils/smoothScroll.ts');
  const cssSrc = readWorkspaceFile('src/index.css');

  // Sem wrapper p-2 -m-2 rounded-[2rem] nessas 3 seções
  assert.doesNotMatch(appSrc, /id="dominios"[\s\S]{0,120}p-2 -m-2/);
  assert.doesNotMatch(appSrc, /id="natureza"[\s\S]{0,120}p-2 -m-2/);
  assert.doesNotMatch(appSrc, /id="hp"[\s\S]{0,120}p-2 -m-2/);

  // Cards internos possuem data-glow-card="true"
  assert.match(domainsSrc, /data-glow-card="true"/);
  assert.match(naturezaSrc, /data-glow-card="true"/);
  assert.match(hpSrc, /data-glow-card="true"/);

  // Utilitário de scroll e CSS preservam border-radius individual dos cards
  assert.match(scrollSrc, /querySelectorAll<HTMLElement>\('\[data-glow-card="true"\]'\)/);
  assert.match(cssSrc, /section\.anchor-arrival-highlight\s*\{\s*border-radius:\s*2rem;/);
});

// ============================================================================
// 6. PADRÕES ESTÉTICOS INTERNOS & COERÊNCIA VISUAL
// ============================================================================
test('6.1 conformidade com diretrizes táteis e proibição de dialogs bloqueantes', () => {
  const allSrcFiles = collectSourceFiles('src').filter((f) => !f.endsWith('.test.ts'));
  for (const file of allSrcFiles) {
    const content = readWorkspaceFile(file);
    assert.doesNotMatch(content, /\bwindow\.alert\s*\(/, `window.alert proibido em ${file}`);
    assert.doesNotMatch(content, /\bwindow\.open\s*\(/, `window.open proibido em ${file}`);
  }

  const miniSrc = readWorkspaceFile('src/components/battle/MiniCharacterSheetModal.tsx');
  const initSrc = readWorkspaceFile('src/components/InitiativePromptModal.tsx');
  const btSrc = readWorkspaceFile('src/components/BattleTrackerEnvironment.tsx');

  assert.match(miniSrc, /min-h-\[44px\]/);
  assert.match(initSrc, /min-h-\[48px\]/);
  assert.match(btSrc, /min-h-\[44px\]/);
});

// ============================================================================
// 7. MENU INFERIOR, ROLAGEM DE DADOS, ARSENAL V2, DICE GROWTH & BATTLE TRACKER UX
// ============================================================================
test('7.1 BottomNav exclui Armazém/Grimório, exibe tira [conta][edit][Sair] e restringe Modo Mestre', () => {
  const navSrc = readWorkspaceFile('src/components/BottomNav.tsx');
  const appSrc = readWorkspaceFile('src/App.tsx');

  assert.doesNotMatch(navSrc, /inv-armazem/);
  assert.doesNotMatch(navSrc, /hab-grimorio/);
  assert.match(navSrc, /authSession\?\.role === 'gamemaster'/);
  assert.match(navSrc, /onLogout/);
  assert.match(navSrc, /Sair/);
  assert.match(appSrc, /onLogout=\{handleLogout\}/);
});

test('7.2 DiceRollerModal mantém layout compacto na mesma linha de dificuldade sem verbosidade', () => {
  const diceSrc = ['DiceRollerModal.tsx','dice/AttributeRollConfig.tsx','dice/SkillRollConfig.tsx','dice/RollConfigControls.tsx','dice/AttributeRollResults.tsx','dice/SkillRollResults.tsx'].map(path=>readWorkspaceFile('src/components/'+path)).join('\n');

  assert.match(diceSrc, /grid-cols-6/);
  assert.match(diceSrc, /Dificuldade/);
  assert.doesNotMatch(diceSrc, /\(\+1d\)/);
  assert.doesNotMatch(diceSrc, /Muito Fácil/);
  assert.doesNotMatch(diceSrc, /Difícil/);
  assert.doesNotMatch(diceSrc, /tamanho do dado/);
});

test('7.3 Dice Growth (100 níveis) e catálogo Arsenal V2 integrados ao construtor de PA', async () => {
  const {
    DICE_GROWTH_LEVELS,
    applyDiceGrowthSelection,
    stepDiceGrowthFormula,
  } = await import('../src/data/diceGrowth');
  const { ARSENAL_V2_PRESETS } = await import('../src/data/arsenalCatalogV2');
  const { EQUIPMENT_CATEGORIES } = await import('../src/utils/inventoryCatalog');

  assert.equal(DICE_GROWTH_LEVELS.length, 100);
  assert.equal(DICE_GROWTH_LEVELS[0].options[0].dice, '1d4');
  assert.equal(stepDiceGrowthFormula('1d4', 1), '1d6');
  assert.equal(stepDiceGrowthFormula('1d10', 1), '2d6');
  assert.equal(stepDiceGrowthFormula('2d6+2', 1), '2d8+2');
  assert.equal(applyDiceGrowthSelection('1d8+3', '2d6'), '2d6+3');

  assert.ok(Object.keys(ARSENAL_V2_PRESETS).length > 0);
  const totalV2Items = Object.values(ARSENAL_V2_PRESETS).reduce(
    (sum, list) => sum + (Array.isArray(list) ? list.length : 0),
    0
  );
  assert.ok(totalV2Items >= 40, 'Catálogo V2 deve fornecer dezenas de modelos pré-configurados');

  const arma1m = EQUIPMENT_CATEGORIES.find((c) => c.key === 'arma_1m');
  assert.ok(arma1m && arma1m.presetTemplates.length >= 10);
});

test('7.4 InventoryManager usa abas reais, categoria expansível, Local de Uso, DiceGrowthModal e touch gestures', () => {
  const invSrc = readWorkspaceFile('src/components/InventoryManager.tsx');
  const createSrc=readWorkspaceFile('src/components/inventory/CreateItemFormBody.tsx');
  const editSrc=readWorkspaceFile('src/components/inventory/EditItemFormBody.tsx');
  const bagSrc=readWorkspaceFile('src/components/inventory/BagPanel.tsx');
  const formsSrc=createSrc+'\n'+editSrc;
  const weaponEditorSrc = readWorkspaceFile('src/components/inventory/WeaponCombatEditor.tsx');
  const growthModalSrc = readWorkspaceFile('src/components/inventory/DiceGrowthModal.tsx');

  assert.match(invSrc, /showCategoryPicker/);
  assert.match(createSrc, /Local de Uso/);
  assert.match(editSrc, /Local de Uso/);
  assert.doesNotMatch(formsSrc, /Local de Uso \/ Slots/);
  assert.match(formsSrc, /Padrão/);
  assert.match(formsSrc, /Todos/);
  assert.match(bagSrc, /onDoubleClick=/);
  assert.match(bagSrc, /onPointerDown=/);
  assert.match(formsSrc, /<WeaponCombatEditor/);
  assert.match(invSrc, /<CreateItemFormBody/);
  assert.match(invSrc, /<EditItemFormBody/);
  assert.match(invSrc, /DiceGrowthModal/);

  assert.match(weaponEditorSrc, /DamageTypeSwitch/);
  assert.match(weaponEditorSrc, /Cortante|Cor/);
  assert.match(growthModalSrc, /Crescimento de Dado/);
});

test('7.5 Battle Tracker: Desfazer no bloco de AP e Kit de Perícias configurável em Resumo das Armas', async () => {
  const {
    DEFAULT_ATTACK_SKILL_KIT,
    getCharacterSkillCatalog,
  } = await import('../src/utils/combatTrackerHelpers');

  const char = normalizeCharacterData(initialCharacterData);
  char.gmModifiers = {
    Ocultismo: { bonus: 2, condition: 'normal', reason: 'Grimório' },
  };
  char.customSkills.artes = [{ id: 'esgrima', name: 'Esgrima Ritual', value: 3 }];

  const catalog = getCharacterSkillCatalog(char);
  assert.equal(DEFAULT_ATTACK_SKILL_KIT.length, 4);
  const occult = catalog.find((s) => s.key === 'occultism');
  const custom = catalog.find((s) => s.label === 'Esgrima Ritual');
  assert.equal(occult?.value, (char.skills.mental.occultism || 0) + 2);
  assert.equal(custom?.group, 'Custom');
  assert.equal(custom?.value, 3);

  const summarySrc = readWorkspaceFile('src/components/battle/PlayerSummaryBox.tsx');
  const weaponsSrc = readWorkspaceFile('src/components/battle/PlayerWeaponsBox.tsx');

  // Desfazer foi movido para a seção de Gasto Manual de AP
  assert.match(
    summarySrc,
    /Gasto Manual de AP[\s\S]*onUndoStep\(controlledEntity\.id\)[\s\S]*grid grid-cols-5/
  );
  assert.match(weaponsSrc, /Configurar Kit/);
  assert.match(weaponsSrc, /Restaurar Padrão/);
});

// ============================================================================
// 8. BALDE DE ROLAGEM, ARSENAL CSV INTEGRAL, RÉGUA ANIMADA & REFINO DE ITEM
// ============================================================================
test('8.1 CSV Materiais Extras (53 linhas) e catálogo integral Arsenal V2 (>= 330 presets)', async () => {
  const { ARSENAL_V2_MATERIALS_EXTRAS } = await import('../src/data/arsenalCatalogV2');
  const { EQUIPMENT_CATEGORIES, TOTAL_ARSENAL_PRESET_COUNT } = await import(
    '../src/utils/inventoryCatalog'
  );

  assert.equal(ARSENAL_V2_MATERIALS_EXTRAS.length, 53);
  assert.ok(ARSENAL_V2_MATERIALS_EXTRAS.some((m) => m.name === 'Aço rubi'));
  assert.ok(ARSENAL_V2_MATERIALS_EXTRAS.some((m) => m.category === 'Encantamento'));

  const computedTotal = EQUIPMENT_CATEGORIES.reduce(
    (sum, cat) => sum + cat.presetTemplates.length,
    0
  );
  assert.equal(TOTAL_ARSENAL_PRESET_COUNT, computedTotal);
  assert.ok(TOTAL_ARSENAL_PRESET_COUNT >= 330);
});

test('8.2 InventoryManager, ItemsCatalogModal, WeaponCombatEditor, ItemCustomValuesEditor e novo DiceGrowthModal em faixas', () => {
  const invSrc = readWorkspaceFile('src/components/InventoryManager.tsx');
  const createSrc=readWorkspaceFile('src/components/inventory/CreateItemFormBody.tsx');
  const editSrc=readWorkspaceFile('src/components/inventory/EditItemFormBody.tsx');
  const formsSrc=createSrc+'\n'+editSrc;
  const tabsSrc=readWorkspaceFile('src/components/inventory/ItemFormTabs.tsx');
  const itemsCatalogSrc = readWorkspaceFile('src/components/inventory/ItemsCatalogModal.tsx');
  const spreadsheetDataSrc = readWorkspaceFile('src/data/arsenalSpreadsheetData.ts');
  const weaponEditorSrc = readWorkspaceFile('src/components/inventory/WeaponCombatEditor.tsx');
  const customValsSrc = readWorkspaceFile('src/components/inventory/ItemCustomValuesEditor.tsx');
  const growthModalSrc = readWorkspaceFile('src/components/inventory/DiceGrowthModal.tsx');

  // Títulos limpos, abas BASE / STATS / PA / EXTRAS, Catálogo de Itens antes de Categoria (e fora da Mochila) e zero contagens
  assert.match(readWorkspaceFile('src/components/inventory/ItemFormDialog.tsx'), /'Novo Item'/);
  assert.match(readWorkspaceFile('src/components/inventory/ItemFormDialog.tsx'), /'Editar Item'/);
  assert.doesNotMatch(invSrc, />NOVO EQUIPAMENTO \/ ITEM</i);
  assert.match(tabsSrc, /label:\s*'BASE'/);
  assert.match(tabsSrc, /label:\s*'STATS'/);
  assert.match(tabsSrc, /label:\s*'PA'/);
  assert.match(tabsSrc, /label:\s*'EXTRAS'/);
  assert.doesNotMatch(createSrc, /id="create-stage-1"\s+className="[^"]*border-white\/10/);
  assert.doesNotMatch(editSrc, /id="edit-stage-1"\s+className="[^"]*border-white\/10/);
  assert.match(invSrc, /isOpen=\{showCategoryPicker\}/);
  assert.match(invSrc, /isOpen=\{showItemsCatalog\}/);
  assert.doesNotMatch(invSrc, /Catálogo de Armas/);
  const catalogBtnIdx = createSrc.indexOf('<span>Catálogo de Itens</span>');
  const categoryLabelIdx = createSrc.indexOf('Categoria\n                          </label>');
  assert.ok(catalogBtnIdx > 0 && categoryLabelIdx > catalogBtnIdx, 'Catálogo de Itens deve aparecer antes de Categoria em Novo Item');
  assert.match(itemsCatalogSrc, /title="Catálogo de Itens"/);
  assert.match(itemsCatalogSrc, /<table\b/);
  assert.match(itemsCatalogSrc, /EXCEL_SHEETS/);
  for (const sheetLabel of [
    'CAC Resumo',
    'Armaduras',
    'Escudos',
    'Munições',
    'Lançadores',
    'Perfis CAC',
    'Vestuário',
    'Esotéricos',
    'Ferramentas',
    'Consumíveis',
    'Catálogo Armas',
    'Mapa 15 Regiões',
    'Proteção Regional',
    'Traços',
    'PA Oficina',
    'Materiais Extras',
  ]) {
    assert.ok(spreadsheetDataSrc.includes(`label: ${JSON.stringify(sheetLabel)}`), `Folha ${sheetLabel} deve existir na planilha`);
  }
  assert.doesNotMatch(invSrc, /TOTAL_ARSENAL_PRESET_COUNT/);
  assert.match(formsSrc, /ARSENAL_V2_MATERIALS_EXTRAS/);
  assert.match(formsSrc, /MATERIAL_GROUP_ORDER/);
  assert.match(formsSrc, /paCost/);
  assert.match(formsSrc, /aria-pressed=/);
  assert.match(invSrc, /useModalLayer/);

  // Tipo de dano compacto (COR / PER / ESM + nome completo ao hover/click), seletor oculto e sem descrição verbosa em valores customizados
  assert.match(weaponEditorSrc, /bg-transparent border border-transparent hover:bg-white\/10/);
  assert.match(weaponEditorSrc, />\s*Tipo de Dano\s*</);
  assert.doesNotMatch(weaponEditorSrc, /Tipo de Dano ·/);
  assert.match(weaponEditorSrc, /value:\s*'cor',\s*label:\s*'Cortante'/);
  assert.match(weaponEditorSrc, /value:\s*'per',\s*label:\s*'Perfurante'/);
  assert.match(weaponEditorSrc, /value:\s*'esm',\s*label:\s*'Esmagamento'/);
  assert.match(formsSrc, /<DamageTypeSwitch[\s\S]*showLabel/);
  assert.match(editSrc, /editingItem\.category === 'accessory'[\s\S]*editingItem\.effect/);
  assert.doesNotMatch(customValsSrc, /Adicione atributos numéricos ou de estado extras/);

  // DiceGrowthModal redesenhado em faixas legíveis (1–20 ... 81–100) sem régua estreita
  assert.match(growthModalSrc, /LEVEL_BRACKETS/);
  assert.match(growthModalSrc, /1–20/);
  assert.match(growthModalSrc, /81–100/);
  assert.doesNotMatch(growthModalSrc, /NOTCH_STEP_PX/);
});

test('8.3 DiceRollerModal em duas etapas, camadas de modal e Balde de Rolagem por tags de fichas', () => {
  const diceSrc = ['DiceRollerModal.tsx','dice/AttributeRollConfig.tsx','dice/SkillRollConfig.tsx','dice/RollConfigControls.tsx','dice/AttributeRollResults.tsx','dice/SkillRollResults.tsx'].map(path=>readWorkspaceFile('src/components/'+path)).join('\n');
  const bucketSrc = readWorkspaceFile('src/components/RollBucketModal.tsx');
  const modalStackSrc = readWorkspaceFile('src/utils/modalStack.ts');
  const paTableSrc = readWorkspaceFile('src/components/inventory/PaQuickTableModal.tsx');
  const imgCfgSrc = readWorkspaceFile('src/components/inventory/ItemImageConfigModal.tsx');
  const cropSrc = readWorkspaceFile('src/components/ui/ImageCropModal.tsx');
  const currencySrc = readWorkspaceFile('src/components/inventory/CurrencyModals.tsx');
  const warehouseSrc = readWorkspaceFile('src/components/inventory/WarehouseModals.tsx');
  const notesSrc = readWorkspaceFile('src/components/NotesModal.tsx');
  const serverSrc = readWorkspaceFile('server.ts');
  const syncSrc = readWorkspaceFile('src/services/realtimeSync.ts');
  const storageSrc = readWorkspaceFile('src/services/storageApi.ts');
  const navSrc = readWorkspaceFile('src/components/BottomNav.tsx');
  const btSrc = readWorkspaceFile('src/components/BattleTrackerEnvironment.tsx');
  const appSrc = readWorkspaceFile('src/App.tsx');

  // Duas etapas (Configuração > Rolar), corpo rolável, "+ ATRIBUTO", "Total a rolar:" e zero auto-rolagem ao trocar condição
  assert.match(diceSrc, /rollStage === 'config'/);
  assert.match(diceSrc, /rollStage === 'roll'/);
  assert.match(diceSrc, /overflow-y-auto overscroll-contain/);
  assert.match(diceSrc, /Total a rolar:/);
  assert.doesNotMatch(diceSrc, /Quantidade de Dados Base:/);
  assert.match(diceSrc, /'ATRIBUTO'/);
  assert.match(diceSrc, /<span>Girar Dados<\/span>/);
  assert.match(diceSrc, /Mod \{(?:raw \? 0 : |freeTarget === null \? 0 : )?numericModifier > 0/);
  assert.match(diceSrc, /Pronto para rolar/);
  assert.match(diceSrc, /useModalLayer/);
  assert.doesNotMatch(diceSrc, /onMouseDown=\{\(e\)\s*=>\s*\{[\s\S]{0,120}handleBackdropDismiss/);
  assert.match(diceSrc, /StorageApi\.addRollToBucket/);

  // Camadas de modais: fechar apenas a camada do topo em todos os portais e sub-modais
  assert.match(modalStackSrc, /export function useModalLayer/);
  assert.match(modalStackSrc, /isTopLayer/);
  for (const layeredModalSrc of [paTableSrc, imgCfgSrc, cropSrc, currencySrc, warehouseSrc, notesSrc]) {
    assert.match(layeredModalSrc, /useModalLayer/);
    assert.match(layeredModalSrc, /isTopLayer\(\)/);
  }

  // Balde de Rolagem: lista simples por tags das fichas + configuração GM de visibilidade (sem Limpar Balde / Todas / Jogadores)
  assert.match(diceSrc, /aria-label=\{freeRoll \? "Balde de Rolagem"/);
  assert.match(bucketSrc, /<DiceRollerModal/);
  assert.match(bucketSrc, /freeRoll=\{\{/);
  assert.doesNotMatch(bucketSrc, /useRollAnimation|rollAttributeDice|rollSkillDice|makeGenericRoll/);
  assert.match(diceSrc, /freeRoll\.onChangeKind/);
  assert.match(bucketSrc, /availableSheets/);
  assert.match(bucketSrc, /visibleSheetKeys/);
  assert.match(bucketSrc, /showGmConfig/);
  assert.doesNotMatch(bucketSrc, /Limpar Balde/);
  assert.doesNotMatch(bucketSrc, /onClearRolls/);
  assert.match(serverSrc, /\/api\/rolls/);
  assert.match(serverSrc, /\/api\/rolls-config/);
  assert.match(syncSrc, /broadcastRollEntry/);
  assert.match(syncSrc, /broadcastRollConfig/);
  assert.match(storageSrc, /addRollToBucket/);
  assert.match(storageSrc, /getRollBucketConfig/);
  assert.match(storageSrc, /saveRollBucketConfig/);
  assert.match(navSrc, /Balde de Rolagem/);
  assert.doesNotMatch(navSrc, /title="Balde de Rolagem da Mesa"/);
  assert.match(btSrc, /onOpenRollBucket/);
  assert.match(btSrc, /addRollToBucket/);
  assert.match(appSrc, /<RollBucketModal/);
  assert.match(appSrc, /rollerIdentity=/);
});

test('8.4 Cabeçalho da Mochila em linha única e mapas detalhados de subdivisões no Atlas (ação explícita)', () => {
  const invSrc = readWorkspaceFile('src/components/inventory/BagPanel.tsx');
  const atlasDataSrc = readWorkspaceFile('src/data/atlasMereenData.ts');
  const atlasModalSrc = readWorkspaceFile('src/components/atlas/AtlasModal.tsx');

  // Mochila: título, Carga na Mochila e Novo Item na mesma linha horizontal
  assert.match(invSrc, /id="inv-mochila"[\s\S]*?<div className="flex items-center justify-between gap-2 sm:gap-3 border-b border-white\/10 pb-4">/);
  assert.doesNotMatch(invSrc, /id="inv-mochila"[\s\S]{0,260}flex-col sm:flex-row/);

  // 5 mapas regionais detalhados mapeados para regiões 2, 3, 4, 5, 6, 7, 8, 9
  for (const imgPath of [
    '/assets/aistudio/Atlas_Fant_stico_de_Kuzde_e_Mei-Huon_35737123.png',
    '/assets/aistudio/Atlas_Antigo_da_Regi_o_Ma_isha_38575e69.png',
    '/assets/aistudio/Atlas_Fant_stico_do_Arquip_lago_de_Tantum__612eec83.png',
    '/assets/aistudio/Mapa_Antigo_de_Mereen_e_Ari-Ka-U__373ccfa5.png',
    '/assets/aistudio/Mapa_Antigo_de_Tobokata_e_Abudonga_09ab8f0e.png',
  ]) {
    assert.ok(atlasDataSrc.includes(imgPath), `Mapa regional ${imgPath} deve estar registrado`);
  }
  assert.match(atlasDataSrc, /export function getDetailedMapForZone/);

  // AtlasModal: seleção simples e ação explícita para aprofundar
  assert.match(atlasModalSrc, /selectMapZone/);
  assert.match(atlasModalSrc, /openDetailedMapForZone/);
  assert.doesNotMatch(atlasModalSrc, /onDoubleClick=/);
  assert.match(atlasModalSrc, /Voltar ao Mapa-Múndi/);
  assert.match(atlasModalSrc, /useModalLayer/);
});

test('8.5 Atlas com esqueleto travado, pré-carregamento decodificado, zoom direcionado e zero blur/transition-all no palco do mapa', () => {
  const atlasModalSrc = readWorkspaceFile('src/components/atlas/AtlasModal.tsx');
  const animatedSectionSrc = readWorkspaceFile('src/components/AnimatedSection.tsx');
  const itemVisualsSrc = readWorkspaceFile('src/components/inventory/ItemVisuals.tsx');
  const identitySrc = readWorkspaceFile('src/components/Identity.tsx');
  const indexCssSrc = readWorkspaceFile('src/index.css');

  // Atlas: esqueleto travado por aspectRatio, shimmer, cache/decode e câmera direcionada ao pino da região
  assert.match(atlasModalSrc, /aspectRatio:\s*`\$\{ATLAS_MAP_WIDTH\} \/ \$\{ATLAS_MAP_HEIGHT\}`/);
  assert.match(atlasModalSrc, /preloadAndDecodeAtlasImage/);
  assert.match(atlasModalSrc, /DECODED_ATLAS_IMAGES/);
  assert.match(atlasModalSrc, /Carregando cartografia\.\.\./);
  assert.match(atlasModalSrc, /aurora-skeleton-block/);
  assert.match(atlasModalSrc, /cameraPhase === 'diving'/);
  assert.match(atlasModalSrc, /scale3d\(2\.15, 2\.15, 1\)/);
  assert.match(atlasModalSrc, /transformOrigin:/);
  assert.match(atlasModalSrc, /ATLAS_REGIONAL_GEOMETRY/);
  assert.match(atlasModalSrc, /showRegionalContours/);
  assert.doesNotMatch(atlasModalSrc, /transition-all/);

  // Demais carregamentos sem colapso nem filtro blur pesado no scroll
  assert.doesNotMatch(animatedSectionSrc, /filter:\s*['"]blur/);
  assert.match(itemVisualsSrc, /imgLoaded/);
  assert.match(itemVisualsSrc, /aurora-skeleton-block/);
  assert.match(identitySrc, /ProgressiveMedia/);
  const progressiveMedia = readWorkspaceFile('src/components/ui/ProgressiveMedia.tsx');
  assert.match(progressiveMedia, /naturalWidth/);
  assert.match(progressiveMedia, /aurora-skeleton-block/);
  assert.match(progressiveMedia, /fallbackSrc/);
  assert.match(readWorkspaceFile('src/styles/cosmic-ui.css'), /prefers-reduced-motion:reduce[^}]*aurora-skeleton-block/);
  assert.match(indexCssSrc, /prefers-reduced-motion/);
});






import {territories,macroTerritories,childrenOf,atlasPlaces,territoryById,searchTerritories,searchPlaces,languageEntities} from '../src/data/atlasTerritories';
import {ATLAS_ZONES,ATLAS_DETAILED_MAPS} from '../src/data/atlasMereenData';
test('Atlas territorial: hierarquia, fontes e pesquisa sem inventar coordenadas',()=>{
 assert.equal(territories.length,32);assert.equal(macroTerritories.length,10);assert.equal(territories.filter(t=>t.level==='regiao').length,22);
 assert.equal(childrenOf('7').length,5);assert.equal(territoryById.get('7.5')?.level,'regiao');
 assert.equal(new Set(territories.map(t=>t.id)).size,32);
 for(const t of territories){assert.ok(!t.parentId||territoryById.has(t.parentId));assert.equal(t.sourceZone.territorio,t.geography);assert.equal(t.sourceZone.kind,t.level)}
 for(const p of atlasPlaces){assert.equal(p.locationStatus,'sem-coordenadas');assert.ok(p.territoryIds.every(id=>territoryById.has(id)));assert.ok(p.sourceZoneIds.every(id=>territoryById.has(id)))}
 assert.equal(atlasPlaces.length,70);assert.ok(searchPlaces('Kana').some(p=>p.id==='kana'));assert.ok(searchTerritories('Nairobi').some(t=>t.id==='7.4'));
 assert.equal(languageEntities.filter(l=>l.kind==='dialeto').length,24);assert.equal(ATLAS_DETAILED_MAPS.length,5);assert.equal(ATLAS_ZONES.length,32);
});

import {MEREEN_HISTORICAL_CITIES,MEREEN_ADDITIONAL_PLACES,MEREEN_HISTORICAL_MAP} from '../src/data/mereenHistoricalData';
test('Mereen: importação histórica sem confundir mapas e cânone',()=>{assert.equal(MEREEN_HISTORICAL_CITIES.length,38);assert.equal(MEREEN_ADDITIONAL_PLACES.length,12);assert.equal(new Set(atlasPlaces.map(p=>p.id)).size,atlasPlaces.length);assert.equal(searchPlaces('Kanta').filter(p=>p.id==='kana').length,1);assert.equal(MEREEN_HISTORICAL_CITIES.find(p=>p.id==='kana')?.metrics.wealth,'4');assert.equal(MEREEN_HISTORICAL_CITIES.filter(r=>r.currentRegionId!==null).length,1);for(const r of MEREEN_HISTORICAL_CITIES){assert.equal(Object.keys(r.services).length,10);if(r.historicalAnchor){assert.ok(r.historicalAnchor.x>=0&&r.historicalAnchor.x<=MEREEN_HISTORICAL_MAP.width);assert.ok(r.historicalAnchor.y>=0&&r.historicalAnchor.y<=MEREEN_HISTORICAL_MAP.height)}}});

import {MEREEN_DECISIONS,MEREEN_PROPOSED_REGIONS,MEREEN_PRE_TORMENT_CITY_STATES,MEREEN_HOUSES,mereenProposedRegionFor} from '../src/data/mereenRegionalReview';
test('Mereen ciclo 02: decisões, regiões e identidade histórica',()=>{assert.equal(MEREEN_DECISIONS.length,9);assert.equal(MEREEN_HOUSES.length,12);assert.equal(MEREEN_PROPOSED_REGIONS.length,7);const ids=MEREEN_PROPOSED_REGIONS.flatMap(r=>r.placeIds);assert.equal(new Set(ids).size,ids.length);for(const id of [...ids,...MEREEN_PRE_TORMENT_CITY_STATES])assert.ok(atlasPlaces.some(p=>p.id===id));assert.equal(mereenProposedRegionFor('kana')?.id,'mereen-region-montanha-vermelha');assert.match(MEREEN_HISTORICAL_CITIES.find(r=>r.id==='kana')?.notes||'',/assassinato de Theodoro, o filho/);});

import {MEREEN_MAP_ANCHORS,MEREEN_MAP_AREAS,MEREEN_UNPLACED} from '../src/data/mereenCartography';
import {MEREEN_CYCLE03_DECISIONS} from '../src/data/mereenRegionalReview';
test('Mereen ciclo 03: 43 âncoras, sete regiões, identidades e estados propostos',()=>{assert.equal(MEREEN_CYCLE03_DECISIONS.length,9);assert.equal(MEREEN_MAP_AREAS.length,7);assert.equal(MEREEN_MAP_ANCHORS.length,43);assert.equal(MEREEN_UNPLACED.length,7);assert.equal(new Set(MEREEN_MAP_ANCHORS.map(p=>p.id)).size,43);for(const a of MEREEN_MAP_ANCHORS){assert.ok(atlasPlaces.some(p=>p.id===a.id));assert.ok(MEREEN_MAP_AREAS.some(r=>r.id===a.regionId));assert.ok(a.x>=0&&a.x<=1448&&a.y>=0&&a.y<=1086)}assert.ok(searchPlaces('Vigia Alta').some(p=>p.id==='mereen-pa-cima'));assert.equal(MEREEN_PROPOSED_REGIONS.find(r=>r.id==='mereen-region-tres-marias')?.name,'Três Estrelas');assert.match(MEREEN_HISTORICAL_CITIES.find(r=>r.id==='kana')?.notes||'',/Identidade com Theodoro Magistrus confirmada/);});

import {MEREEN_ERAS,MEREEN_APPROVED_RENAMES,MEREEN_RUIN_PROFILES,MEREEN_REGIONAL_COLLAPSE} from '../src/data/mereenCycle04';
test('Mereen ciclo 04: eras, aliases, ocupação e ruínas',()=>{assert.equal(MEREEN_ERAS.length,3);assert.equal(MEREEN_APPROVED_RENAMES.length,8);assert.equal(MEREEN_REGIONAL_COLLAPSE.length,7);assert.equal(MEREEN_RUIN_PROFILES.length,20);for(const n of MEREEN_APPROVED_RENAMES){assert.equal(atlasPlaces.find(p=>p.id===n.id)?.name,n.newName);assert.ok(searchPlaces(n.oldName).some(p=>p.id===n.id));assert.ok(searchPlaces(n.newName).some(p=>p.id===n.id));assert.equal(MEREEN_MAP_ANCHORS.find(p=>p.id===n.id)?.name,n.newName)}for(const r of MEREEN_RUIN_PROFILES)assert.ok(MEREEN_MAP_ANCHORS.some(a=>a.id===r.id&&(a.status==='ruina'||a.status==='abandonada')));assert.ok(searchPlaces('Jardins de Aran').some(p=>p.id==='mereen-jardins-aran'));assert.ok(MEREEN_HOUSES.every(h=>h.status==='modelo-de-poder-aprovado'));});

import {MEREEN_CLOSURE_CHRONOLOGY,MEREEN_SETTLEMENT_TYPES,MEREEN_LOCATION_GAPS,MEREEN_CONTACT_NETWORK} from '../src/data/mereenCycle05';
test('Mereen ciclo 05: fechamento documental sem inventar datas ou rotas',()=>{assert.equal(MEREEN_CLOSURE_CHRONOLOGY.lastDocumentedYear,537);assert.equal(MEREEN_SETTLEMENT_TYPES.length,17);assert.equal(MEREEN_LOCATION_GAPS.length,7);assert.equal(MEREEN_CONTACT_NETWORK.length,5);for(const g of MEREEN_LOCATION_GAPS){assert.ok(MEREEN_UNPLACED.includes(g.id as typeof MEREEN_UNPLACED[number]));assert.ok(atlasPlaces.some(p=>p.id===g.id))}for(const r of MEREEN_CONTACT_NETWORK)for(const id of r.placeIds)assert.ok(atlasPlaces.some(p=>p.id===id));});

import { TORMENTA_CHRONOLOGY, WORLD_CALENDARS, convertCalendarYear } from '../src/data/worldChronology';
test('Cronologia compartilhada: presente, chegada aproximada e calendário sem âncora civil inventada', () => {
  assert.equal(TORMENTA_CHRONOLOGY.currentYear, 537);
  assert.equal(TORMENTA_CHRONOLOGY.playerElapsedYears, 3);
  assert.equal(TORMENTA_CHRONOLOGY.playerArrivalYearApprox, 534);
  assert.equal(MEREEN_CLOSURE_CHRONOLOGY.currentYear, TORMENTA_CHRONOLOGY.currentYear);
  assert.equal(MEREEN_CLOSURE_CHRONOLOGY.status, 'confirmado');
  assert.equal(WORLD_CALENDARS.length, 5);
  assert.equal(new Set(WORLD_CALENDARS.map(c => c.id)).size, 5);
  assert.equal(convertCalendarYear(537, 537, 1537), 1537);
  assert.equal(convertCalendarYear(0, 537, 1537), 1000);
  assert.equal(convertCalendarYear(534, 537, 1537), 1534);
  assert.equal(convertCalendarYear(1534, 1537, 537), 534);
  assert.equal(convertCalendarYear(537, 534, 1537), 1540);
  assert.throws(() => convertCalendarYear(0.5, 537, 1537), RangeError);
  assert.throws(() => convertCalendarYear(Number.MAX_SAFE_INTEGER, 0, 1), RangeError);
});

import { MEREEN_LOCALITY_PROFILES, MEREEN_TRADE_ROUTES, MEREEN_POSITION_PROPOSALS } from '../src/data/mereenCycle06';
import { WORLD_EVENT_SCALE, THIRD_TEMPLE_END_CIVIL_YEAR } from '../src/data/worldChronology';
test('Ciclo 06: decisões, escala experimental, perfis e referências',()=>{
  assert.equal(THIRD_TEMPLE_END_CIVIL_YEAR,1537);
  assert.equal(WORLD_EVENT_SCALE.events.find(e=>e.id==='presente')?.scenarioYear,null);
  assert.equal(WORLD_EVENT_SCALE.events.find(e=>e.id==='fim-t3')?.date,'Civil 1537');
  assert.equal(new Set(WORLD_EVENT_SCALE.events.map(e=>e.id)).size,WORLD_EVENT_SCALE.events.length);
  assert.equal(MEREEN_LOCALITY_PROFILES.length,50);
  assert.equal(new Set(MEREEN_LOCALITY_PROFILES.map(p=>p.id)).size,50);
  assert.ok(MEREEN_LOCALITY_PROFILES.every(p=>p.currentSize===null));
  assert.equal(MEREEN_POSITION_PROPOSALS.length,7);
  assert.deepEqual([...MEREEN_POSITION_PROPOSALS.map(p=>p.id)].sort(),[...MEREEN_UNPLACED].sort());
  for(const p of MEREEN_POSITION_PROPOSALS){assert.ok(p.x>=0&&p.x<=1448&&p.y>=0&&p.y<=1086);assert.ok(!MEREEN_MAP_ANCHORS.some(a=>a.id===p.id))}
  for(const r of MEREEN_TRADE_ROUTES){assert.ok(r.placeIds.length>=2);for(const id of r.placeIds)assert.ok(MEREEN_MAP_ANCHORS.some(a=>a.id===id))}
  for(const p of MEREEN_LOCALITY_PROFILES)assert.ok(atlasPlaces.some(a=>a.id===p.id));
});

test('Conversão de anos extremos não perde precisão intermediária',()=>{assert.equal(convertCalendarYear(Number.MAX_SAFE_INTEGER,-1,-2),Number.MAX_SAFE_INTEGER-1);assert.equal(convertCalendarYear(Number.MAX_SAFE_INTEGER,-Number.MAX_SAFE_INTEGER,-Number.MAX_SAFE_INTEGER),Number.MAX_SAFE_INTEGER);});

import { SETTLEMENT_TIERS,MEREEN_REGIONAL_ECONOMY,MEREEN_URBAN_ECONOMY,tierForPopulation } from '../src/data/mereenEconomy06';
test('Ciclo 06: intervalos entre filtros e capacidade econômica sem preços',()=>{assert.equal(WORLD_EVENT_SCALE.templeIntervals.length,3);for(const t of WORLD_EVENT_SCALE.templeIntervals){const s=WORLD_EVENT_SCALE.events.find(e=>e.id===t.startEventId);const e=WORLD_EVENT_SCALE.events.find(e=>e.id===t.endEventId);assert.equal(s?.kind,'filtro');assert.ok(s?.scenarioYear!=null&&e?.scenarioYear!=null&&e.scenarioYear>s.scenarioYear)}assert.equal(SETTLEMENT_TIERS.length,7);for(const [n,t] of [[1,1],[199,1],[200,2],[999,2],[1000,3],[4999,3],[5000,4],[19999,4],[20000,5],[74999,5],[75000,6],[249999,6],[250000,7]])assert.equal(tierForPopulation(n),t);assert.equal(tierForPopulation(0),null);assert.equal(MEREEN_REGIONAL_ECONOMY.length,7);assert.equal(MEREEN_URBAN_ECONOMY.length,50);assert.equal(MEREEN_URBAN_ECONOMY.filter(p=>p.populationTier!==null).length,17);});

import {MEREEN_TOPOGRAPHY,MEREEN_TRANSPORT_SEGMENTS,estimateTravel} from '../src/data/mereenTransport06';
test('Topografia e transporte: propostas segregadas e estimativas condicionais',()=>{assert.equal(MEREEN_TOPOGRAPHY.viewBox[0],1448);assert.equal(MEREEN_TOPOGRAPHY.viewBox[1],1086);assert.equal(MEREEN_TOPOGRAPHY.circuits.length,12);const ids=new Set(MEREEN_TRANSPORT_SEGMENTS.map(s=>s.id));assert.equal(ids.size,MEREEN_TRANSPORT_SEGMENTS.length);for(const c of MEREEN_TOPOGRAPHY.circuits)for(const id of c.segmentIds)assert.ok(ids.has(id));for(const s of MEREEN_TRANSPORT_SEGMENTS){assert.ok(MEREEN_MAP_ANCHORS.some(p=>p.id===s.from)&&MEREEN_MAP_ANCHORS.some(p=>p.id===s.to));assert.equal(estimateTravel(s,0),null);const e=estimateTravel(s,1);if(s.legs.length){assert.ok(e&&e.minDays<=e.maxDays);for(const l of s.legs)for(const p of l.points)assert.ok(p[0]>=0&&p[0]<=1448&&p[1]>=0&&p[1]<=1086)}else assert.equal(e,null)}});

import {priceQuote} from '../src/data/territorialPrice';
import {mapDistanceKm,mapKmPerUnit} from '../src/data/atlasScale';
test('Ruptura de T3, escala 1–7, pressão de preço aditiva e escala fixa',()=>{assert.equal(WORLD_EVENT_SCALE.templeIntervals.find(t=>t.id==='t3')?.endType,'ruptura');assert.equal(WORLD_EVENT_SCALE.events.find(e=>e.id==='presente')?.scenarioYear,null);assert.equal(MEREEN_URBAN_ECONOMY.find(p=>p.id==='mereen-as-mohan')?.populationTier,2);assert.equal(MEREEN_URBAN_ECONOMY.find(p=>p.id==='mereen-as-mohan')?.infrastructureTier,4);assert.equal(priceQuote(100,{region:5,city:3,structure:6})?.price,120);assert.equal(priceQuote(100,{region:1,city:1,structure:1})?.price,10);assert.equal(priceQuote(100,{region:7,city:7,structure:7})?.price,190);assert.equal(mapDistanceKm('mereen_arikaue',100),100);assert.equal(mapDistanceKm('world',100),2400);assert.equal(mapKmPerUnit('unregistered'),null)});

import terrainV2 from '../src/data/mereenTerrainV2.json';
test('Topografia V2: drenagem, bacias e sete classes',()=>{assert.equal(terrainV2.elevationBands.length,7);assert.equal(terrainV2.stats.landCells,terrainV2.stats.drainedCells);assert.equal(terrainV2.stats.unassignedCells,0);assert.equal(terrainV2.stats.nonDescendingFilledEdges,0);assert.equal(terrainV2.basins.length,terrainV2.stats.majorBasins);assert.ok(terrainV2.basins.every(b=>b.areaKm2===b.cells*terrainV2.gridStep**2));assert.ok(terrainV2.basins.reduce((n,b)=>n+b.cells,0)<=terrainV2.stats.landCells);});

test('Pressão de preços: todas as combinações 1–7 e fronteiras populacionais',()=>{for(let r=1;r<=7;r++)for(let c=1;c<=7;c++)for(let s=1;s<=7;s++){const v=priceQuote(100,{region:r,city:c,structure:s} as Parameters<typeof priceQuote>[1]);assert.equal(v?.price,100+10*(r+c+s-12))}assert.equal(priceQuote(-1,{region:4,city:4,structure:4}),null);for(const t of SETTLEMENT_TIERS){assert.equal(tierForPopulation(t.min),t.tier);if(t.max!==null)assert.equal(tierForPopulation(t.max),t.tier)}assert.equal(MEREEN_URBAN_ECONOMY.filter(p=>p.populationTier!==p.infrastructureTier).length,7)});

import {pushModalLayer,removeModalLayer,isTopModalLayer,getActiveModalLayerCount} from '../src/utils/modalStack';
test('Estabilização: pilha de modais mantém prioridade e restaura estado',()=>{const a='audit-parent',b='audit-child';try{const first=pushModalLayer(a,80);const next=pushModalLayer(b,95);assert.ok(next>first);assert.equal(pushModalLayer(a,80),first);assert.equal(getActiveModalLayerCount(),2);assert.equal(isTopModalLayer(b),true);removeModalLayer(a);assert.equal(isTopModalLayer(b),true)}finally{removeModalLayer(a);removeModalLayer(b)}assert.equal(getActiveModalLayerCount(),0)});

import {SHEET_AXIS_DEFINITIONS} from '../src/data/sheetAxisDefinitions';
import {mergeRollEntries} from '../src/utils/rollBucketEntries';
test('Sheet axes preserve canonical order, keys and custom categories',()=>{const axes=Object.values(SHEET_AXIS_DEFINITIONS);assert.deepEqual(axes.map(a=>a.id),['fisico','mental','social']);assert.deepEqual(axes.map(a=>a.index),[5,6,7]);assert.deepEqual(axes.map(a=>a.category),['treinamentos','ciencias','artes']);for(const a of axes){assert.equal(a.attr.length,4);assert.equal(a.skills.length,8);assert.equal(new Set(a.attr.map(x=>x[0])).size,4);assert.equal(new Set(a.skills.map(x=>x[0])).size,8)}});
test('Roll snapshot merges newer events instead of dropping them',()=>{const make=(id:string,time:number)=>({id,createdAt:new Date(time).toISOString()} as import('../src/types').RollBucketEntry);const recent=make('recent',5000),old=make('old',1000);assert.deepEqual(mergeRollEntries([recent],[old,recent]).map(r=>r.id),['recent','old']);assert.equal(mergeRollEntries([],Array.from({length:100},(_,i)=>make(String(i),i))).length,80)});

import {mergeSuggestedAbilityFields} from '../src/utils/abilitySuggestions';
test('Ability suggestions preserve fields edited while a request is in flight',()=>{const original={name:'Old',cost:'',mechanic:'',description:''};const current={...original,name:'Manual',tags:['local']};const merged=mergeSuggestedAbilityFields(current,original,{name:'AI',cost:'2',mechanic:'Teste',description:'Lore'});assert.equal(merged.name,'Manual');assert.equal(merged.cost,'2');assert.deepEqual(merged.tags,['local']);assert.equal(current.cost,'');});

import {applySheetSnapshot} from '../src/utils/snapshotCommit';
test('Aurora full-sheet commit refuses a concurrent edit and undo refuses later changes',()=>{const base=createEmptyCharacterData('Original');const proposed=structuredClone(base);proposed.identity.name='AI';const concurrent=structuredClone(base);concurrent.identity.origin='Manual';assert.equal(applySheetSnapshot(concurrent,base,proposed),concurrent);assert.equal(applySheetSnapshot(base,base,proposed),proposed);const later=structuredClone(proposed);later.identity.origin='Manual depois';assert.equal(applySheetSnapshot(later,proposed,base),later);assert.equal(applySheetSnapshot(proposed,proposed,base),base)});

import {createFormDraftJournal,FORM_DRAFT_PREFIX} from '../src/utils/formDraftJournal';
test('Durable form journal isolates scopes and concurrent writers; discard never erases another draft',()=>{
 const map=new Map<string,string>();const storage={get length(){return map.size},key:(i:number)=>[...map.keys()][i]??null,getItem:(k:string)=>map.get(k)??null,setItem:(k:string,v:string)=>{map.set(k,v)},removeItem:(k:string)=>{map.delete(k)}};
 const scope=JSON.stringify(['alice','char-alice']),other=JSON.stringify(['bob','char-bob']);const valid=(v:unknown):v is string=>typeof v==='string';
 const a=createFormDraftJournal(()=>storage,'a'),b=createFormDraftJournal(()=>storage,'b');
 assert.equal(a.write(scope,'create','original'),true);assert.equal(b.read(scope,'create',valid),'original');assert.equal(b.read(other,'create',valid),null);
 b.write(scope,'create','bob-tab');a.write(scope,'create','alice-tab');
 assert.equal(a.status(scope,'create',valid).count,2);assert.equal(b.clear(scope,'create'),true);
 assert.deepEqual(a.versions(scope,'create',valid).map(x=>x.value),['alice-tab']);
 const reopened=createFormDraftJournal(()=>storage,'new');assert.equal(reopened.read(scope,'create',valid),'alice-tab');
 assert.equal(reopened.clear(scope,'create'),true);assert.equal(map.size,0);
});
test('Form journal preserves volatile drafts and rejects malformed stored payload',()=>{
 const map=new Map<string,string>();const storage={get length(){return map.size},key:(i:number)=>[...map.keys()][i]??null,getItem:(k:string)=>map.get(k)??null,setItem:()=>{throw Error('quota')},removeItem:(k:string)=>{map.delete(k)}};
 const scope=JSON.stringify(['alice','char-alice']);const valid=(v:unknown):v is string=>typeof v==='string';const a=createFormDraftJournal(()=>storage,'a');
 assert.equal(a.write(scope,'create','unsaved'),false);assert.equal(a.read(scope,'create',valid),'unsaved');assert.equal(a.status(scope,'create',valid).durable,false);
 map.set(FORM_DRAFT_PREFIX+encodeURIComponent(JSON.stringify([JSON.parse(scope),'create']))+':broken','not json');
 assert.equal(a.status(scope,'create',valid).unreadable,1);assert.equal(a.clear(scope,'create'),true);assert.equal(map.size,1);
});

import {abilityFingerprint,canEditAbility,validAbilityDraft,emptyAbilityFields} from '../src/utils/abilityDraft';
test('Ability draft rejects stale and duplicate targets; validates local fields',()=>{const a={id:'a',name:'A',cost:'',mechanic:'',description:'',selected:true};const base=abilityFingerprint(a);assert.equal(canEditAbility([a],'a',base),true);assert.equal(canEditAbility([{...a,name:'Remote'}],'a',base),false);assert.equal(canEditAbility([a,a],'a',base),false);assert.equal(validAbilityDraft({id:'a',base,fields:emptyAbilityFields(),customTag:''}),true);assert.equal(validAbilityDraft({id:'a',base,fields:{name:'invalid'},customTag:''}),false)});

test('Recovery center lists orphaned and malformed records only within the selected scope',()=>{const map=new Map<string,string>();const storage={get length(){return map.size},key:(i:number)=>[...map.keys()][i]??null,getItem:(k:string)=>map.get(k)??null,setItem:(k:string,v:string)=>{map.set(k,v)},removeItem:(k:string)=>{map.delete(k)}};const a=createFormDraftJournal(()=>storage,'writer'),scope=JSON.stringify(['alice','sheet']),other=JSON.stringify(['bob','sheet']);a.write(scope,'inventory:edit:deleted',{base:'x'});a.write(other,'ability:create',{name:'private'});map.set(FORM_DRAFT_PREFIX+encodeURIComponent(JSON.stringify([JSON.parse(scope),'ability:create']))+':broken','malformed');const records=a.listScope(scope);assert.equal(records.length,2);assert.ok(records.some(r=>r.slot==='inventory:edit:deleted'));assert.ok(records.some(r=>r.raw==='malformed'));assert.equal(a.listScope(other).length,1);assert.equal(a.listScope(undefined).length,0);assert.equal(a.hasVolatile(),false)});

import {canvasBudget,frameStep} from '../src/utils/renderBudget';
test('Decorative canvas caps backing pixels and frame time after stalls',()=>{const mobile=canvasBudget(390,844);assert.deepEqual(mobile,{width:390,height:844,scale:1});const wide=canvasBudget(7680,4320);assert.ok(wide.width*wide.height<=2073600);assert.ok(wide.scale<1);assert.equal(frameStep(null,0),1);assert.equal(frameStep(0,10000),3);assert.equal(frameStep(20,10),0)});

import {createCoalescedTasks,isOlderRevision} from '../src/utils/coalescedTasks';
test('Realtime invalidations coalesce and serialize a trailing read',async()=>{const calls:number[]=[];let release:()=>void=()=>{};let entered:()=>void=()=>{};const started=new Promise<void>(r=>entered=r);let trailing:()=>void=()=>{};const finished=new Promise<void>(r=>trailing=r);const task=createCoalescedTasks<string,number>(async(_key,value)=>{calls.push(value);if(value===2){entered();await new Promise<void>(r=>release=r)}if(value===4)trailing()},0);task.push('alice',1);task.push('alice',2);await started;task.push('alice',3);task.push('alice',4);assert.deepEqual(calls,[2]);release();await finished;task.close();assert.deepEqual(calls,[2,4]);assert.equal(isOlderRevision('2026-01-01T00:00:00Z','2026-01-01T00:00:01Z'),true);assert.equal(isOlderRevision('2026-01-01T00:00:01Z','2026-01-01T00:00:00Z'),false)});

import {commitInventoryItem as commitCreationOnce} from '../src/utils/inventoryItemDraft';
test('Creation identity prevents duplicate items when a durable form is replayed',()=>{const base=createEmptyCharacterData('Fixture').inventory;const item:import('../src/types').GeneralItem={id:'stable-id',name:'Test',category:'general',quantity:1,weight:100,equipped:false,location:'Mochila'};const first=commitCreationOnce(base,item,false);assert.equal(first.generalItems.length,1);assert.equal(commitCreationOnce(first,item,false),first);assert.equal(commitCreationOnce(first,{...item,name:'Conflict'},false),first)});

import {
  diffSheetNotifications,
  countUnreadNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  removeNotification,
  clearNotifications,
  mergeSheetNotifications,
} from '../src/utils/sheetNotifications';

test('Notificações externas: detecta EXP, atributos, vantagens/desvantagens, ouro e itens sem disparar para alterações próprias', () => {
  const prev = normalizeCharacterData(createEmptyCharacterData('Kaelen', '#a855f7'));
  const next = normalizeCharacterData(structuredClone(prev));

  // 1. EXP recebida
  next.expBudget = { initial: 1100, campaign: 150 };
  // 2. Atributos / Perícias / Modificador numérico do Mestre
  next.attributes.physical.strength = (prev.attributes.physical.strength || 0) + 1;
  next.skills.physical.melee = (prev.skills.physical.melee || 0) + 1;
  next.gmModifiers = {
    Destreza: { bonus: 2, condition: 'vantagem', reason: 'Bênção', conditionReason: 'Foco Solar' },
  };
  // 3. Vantagem / Desvantagem
  next.traits = [
    ...prev.traits,
    { id: 't_adv_1', name: 'Visão Noturna', type: 'advantage', description: 'Enxerga no escuro', value: 2 },
  ];
  // 4. Alteração no ouro
  next.inventory.currency = {
    gold: 25,
    silver: 10,
    copper: 0,
    gems: '1 Rubi',
    history: [
      { id: 'tx1', type: 'income', amount: 25, coin: 'gold', reason: 'Tesouro da masmorra', timestamp: Date.now() },
    ],
  };
  // 5. Alteração nos itens
  next.inventory.generalItems = [
    {
      id: 'item_pot',
      name: 'Poção de Cura',
      category: 'general',
      quantity: 2,
      weight: 200,
      equipped: false,
      location: 'Mochila',
    },
  ];

  const notifications = diffSheetNotifications(prev, next, 'Game Master');
  const categories = notifications.map((n) => n.category);
  assert.deepEqual(categories, ['exp', 'attributes', 'traits', 'gold', 'items']);
  assert.match(notifications[0].title, /EXP recebida/);
  assert.match(notifications[1].message, /Força|Armas Brancas|Destreza/);
  assert.match(notifications[2].message, /Visão Noturna/);
  assert.match(notifications[2].message, /Vantagem aplicada em Destreza/);
  assert.match(notifications[3].detail || '', /Tesouro da masmorra/);
  assert.match(notifications[4].message, /Poção de Cura/);

  // Operações de leitura, remoção e limpeza
  assert.equal(countUnreadNotifications(notifications), 5);
  const oneRead = markNotificationRead(notifications, notifications[0].id);
  assert.equal(countUnreadNotifications(oneRead), 4);
  const allRead = markAllNotificationsRead(oneRead);
  assert.equal(countUnreadNotifications(allRead), 0);
  const removed = removeNotification(allRead, notifications[0].id);
  assert.equal(removed.length, 4);
  assert.deepEqual(clearNotifications(), []);

  // Merge deduplica por id e ordena do mais recente ao mais antigo
  const merged = mergeSheetNotifications(notifications, [notifications[0]]);
  assert.equal(merged.length, 5);

  // Garantia estrutural: edição do próprio jogador (sheetActions e isGm=false) não gera notificações
  const storageSrc = readWorkspaceFile('src/services/storageApi.ts');
  const actionsSrc = readWorkspaceFile('src/utils/sheetActions.ts');
  const notesSrc = readWorkspaceFile('src/components/NotesModal.tsx');
  const notifModalSrc = readWorkspaceFile('src/components/modals/NotificationHistoryModal.tsx');

  assert.match(storageSrc, /if\s*\(isGm\)\s*\{[\s\S]*diffSheetNotifications/);
  assert.doesNotMatch(actionsSrc, /diffSheetNotifications/);
  assert.doesNotMatch(notesSrc, /NotificationHistoryModal|Notificações da Ficha/);
  const app=readWorkspaceFile('src/App.tsx');
  assert.match(app, /<NotificationHistoryModal/);
  assert.match(app, /onOpenNotifications=/);
  assert.match(notifModalSrc, /export const NotificationHistoryModal/);
  assert.match(notifModalSrc, /<Modal/);
});

test('Dynamic module loading retries transient chunk fetch failures and ChunkBoundary supports recovery', async () => {
  const { loadModuleWithRetry } = await import('../src/utils/lazyWithRetry.js');
  let attempts = 0;
  const FakeComponent = () => null;
  const result = await loadModuleWithRetry(
    async () => {
      attempts += 1;
      if (attempts < 3) {
        throw new TypeError(
          'Failed to fetch dynamically imported module: https://example.test/src/components/AuroraAssistant.tsx'
        );
      }
      return { default: FakeComponent };
    },
    undefined,
    undefined,
    [1, 1]
  );

  assert.equal(attempts, 3);
  assert.equal(result.default, FakeComponent);

  const appSrc = readWorkspaceFile('src/App.tsx');
  const deferredSrc = readWorkspaceFile('src/components/ui/DeferredDialog.tsx');
  assert.match(appSrc, /const AuroraAssistant = lazyWithRetry/);
  assert.match(deferredSrc, /componentDidUpdate/);
  assert.match(deferredSrc, /onRetry=/);
});




test('Cosmic polish: identity and traits reuse Modal, custom tools opt in without discarding semantic colors', () => {
  const identity=readWorkspaceFile('src/components/Identity.tsx');
  const traits=readWorkspaceFile('src/components/Traits.tsx');
  const modal=readWorkspaceFile('src/components/ui/Modal.tsx');
  assert.match(identity, /<Modal[\s\S]*?title="Background & História"/);
  assert.match(traits, /<Modal[\s\S]*?title="Detalhes do Traço"/);
  assert.match(traits, /<Modal[\s\S]*?title=\{headquarters \? "Adicionar qualidade ou defeito" : "Adicionar Vantagem ou Desvantagem"\}/);
  assert.doesNotMatch(traits, /createPortal\(/);
  assert.match(modal, /cosmicAccentStyle\(accentColor\)/);
  const rest=readWorkspaceFile('src/components/RestModal.tsx');
  const stepper=readWorkspaceFile('src/components/ui/NumericStepper.tsx');
  assert.match(rest, /<Modal[\s\S]*?theme="cyan"/);
  assert.match(rest, /<NumericStepper/);
  assert.match(rest, /<CosmicSlider/);
  assert.match(stepper, /<NumericInput/);
  assert.doesNotMatch(rest, /createPortal\(/);
  for (const path of ['NotesModal.tsx','DiceRollerModal.tsx','inventory/ItemFormDialog.tsx','inventory/ItemImageConfigModal.tsx']) {
    const src=readWorkspaceFile('src/components/'+path);
    assert.match(src,/cosmic-dialog-panel/);
    assert.match(src,/cosmic-overlay/);
    assert.match(src,/cosmic-close/);
  }
});

import {projectDeviceTilt,parallaxBlend} from '../src/utils/parallaxInput';
test('device parallax calibrates, clamps, filters noise and rotates with the screen',()=>{
 const neutral={beta:32,gamma:7};
 assert.deepEqual(projectDeviceTilt(neutral,neutral,0),{x:0,y:0});
 assert.deepEqual(projectDeviceTilt({beta:33,gamma:6},neutral,0),{x:0,y:0});
 assert.deepEqual(projectDeviceTilt({beta:32,gamma:67},neutral,0),{x:1,y:0});
 assert.deepEqual(projectDeviceTilt({beta:32,gamma:67},neutral,90),{x:0,y:-1});
 assert.deepEqual(projectDeviceTilt({beta:-179,gamma:7},{beta:179,gamma:7},0),{x:0,y:0.5/30.5});
 assert.ok(Math.abs(parallaxBlend(parallaxBlend(0,1,.5),1,.5)-parallaxBlend(0,1,1))<1e-12);
});


import { wrapCarouselOffset, getCarouselCopyCount, LOGIN_CAROUSEL_IDLE_MS, LOGIN_CAROUSEL_SPEED } from '../src/hooks/useLoginCarousel';
test('login carousel wraps a full cycle without changing the visible sequence', () => {
  assert.equal(LOGIN_CAROUSEL_IDLE_MS, 1000);
  assert.equal(LOGIN_CAROUSEL_SPEED, 22);
  assert.equal(wrapCarouselOffset(299, 200), 299);
  assert.equal(wrapCarouselOffset(300, 200), 100);
  assert.equal(wrapCarouselOffset(99, 200), 299);
  assert.equal(wrapCarouselOffset(-501, 200), 299);
  assert.equal(wrapCarouselOffset(100, 0), 0);
});


test('full-width login carousel repeats enough cycles even on wide monitors with short rosters', () => {
  assert.equal(getCarouselCopyCount(390, 546), 3);
  assert.equal(getCarouselCopyCount(1440, 642), 5);
  assert.equal(getCarouselCopyCount(1920, 428), 7);
  assert.equal(getCarouselCopyCount(0, 0), 3);
  for (const width of [360, 768, 1440, 1920, 2560, 3840]) {
    for (const cycle of [364, 428, 642, 1284]) {
      const copies = getCarouselCopyCount(width, cycle);
      assert.ok(copies*cycle-width >= cycle*1.5);
    }
  }
});


import { isAppleMobile } from '../src/utils/pwaInstall';
test('Aurora install manifest and platform detection keep one online app identity', () => {
  const manifest=JSON.parse(readWorkspaceFile('public/manifest.webmanifest'));
  assert.equal(manifest.id,'/');
  assert.equal(manifest.start_url,'/');
  assert.equal(manifest.scope,'/');
  assert.equal(manifest.display,'standalone');
  assert.deepEqual(manifest.display_override,['fullscreen','standalone']);
  const html=readWorkspaceFile('index.html');
  assert.match(html,/rel="manifest" href="\/manifest\.webmanifest"/);
  assert.match(html,/rel="apple-touch-icon" sizes="180x180"/);
  for(const [file,size] of [['icon-192.png',192],['icon-512.png',512],['icon-maskable-512.png',512],['apple-touch-icon.png',180]] as const){
    const bytes=fs.readFileSync(path.join(ROOT_DIR,'public','icons',file));
    assert.equal(bytes.readUInt32BE(16),size);
    assert.equal(bytes.readUInt32BE(20),size);
  }
  assert.equal(isAppleMobile({userAgent:'iPhone',platform:'iPhone',maxTouchPoints:5}),true);
  assert.equal(isAppleMobile({userAgent:'Macintosh',platform:'MacIntel',maxTouchPoints:5}),true);
  assert.equal(isAppleMobile({userAgent:'Android',platform:'Linux',maxTouchPoints:5}),false);
});

test('A roll from broadcast cannot overwrite a confirmed server entry',()=>{const event={id:'same',createdAt:new Date(1000).toISOString(),persistence:'confirmed',testTitle:'Server'} as import('../src/types').RollBucketEntry;const local={...event,persistence:'local' as const,testTitle:'Peer'};assert.equal(mergeRollEntries([local],[event])[0].testTitle,'Server');assert.equal(mergeRollEntries([event],[local])[0].testTitle,'Server')});
