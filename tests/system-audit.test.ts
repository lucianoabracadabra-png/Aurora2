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
  const miniSrc = readWorkspaceFile('src/components/battle/MiniCharacterSheetModal.tsx');
  assert.match(miniSrc, /characterData\.identity\?\.archetype/);
  assert.doesNotMatch(miniSrc, /identity\?\.concept/);
  assert.match(miniSrc, /abbreviateSkillName3/);
  assert.doesNotMatch(miniSrc, /function short5/);
  assert.match(miniSrc, /onOpenHealthModal/);
  assert.match(miniSrc, /<button[\s\S]*onClick=\{\(\)\s*=>\s*onOpenHealthModal\?\.\(\)\}/);
  assert.match(miniSrc, /placement="top"/);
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
// 5. REUSABILIDADE ESTÉTICA & PORTAL STACKING (CORREÇÃO DOS MODAIS E BRILHO)
// ============================================================================
test('5.1 modais do Battle Tracker usam Portal + topo da viewport e zero overlays inline presos em z-0', () => {
  const modalSrc = readWorkspaceFile('src/components/ui/Modal.tsx');
  const confirmSrc = readWorkspaceFile('src/components/ui/ConfirmModal.tsx');
  const btSrc = readWorkspaceFile('src/components/BattleTrackerEnvironment.tsx');
  const miniSrc = readWorkspaceFile('src/components/battle/MiniCharacterSheetModal.tsx');
  const initSrc = readWorkspaceFile('src/components/InitiativePromptModal.tsx');

  // Portal & Stacking acima do HeaderBar (z-40)
  assert.match(modalSrc, /createPortal\(modalContent,\s*document\.body\)/);
  assert.match(modalSrc, /zIndexClass\s*=\s*'z-\[80\]'/);
  assert.match(modalSrc, /placement\s*=\s*'top'/);
  assert.match(modalSrc, /items-start pt-5 sm:pt-8 pb-6/);
  assert.match(confirmSrc, /createPortal\(/);
  assert.match(confirmSrc, /z-\[95\]/);
  assert.match(confirmSrc, /items-start justify-center pt-6 sm:pt-10/);

  // Zero overlays `fixed inset-0` soltos dentro dos componentes de combate
  assert.doesNotMatch(btSrc, /fixed inset-0/);
  assert.doesNotMatch(miniSrc, /fixed inset-0/);
  assert.doesNotMatch(initSrc, /fixed inset-0/);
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
