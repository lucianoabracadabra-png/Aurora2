import test from 'node:test';
import assert from 'node:assert/strict';
import { createEmptyCharacterData } from '../src/initialState';
import { getDetailedSheetExpBreakdown, getSheetLevelUpStatus } from '../src/utils/expCalculations';
import { getExpPointGroups, normalizeExpSearch } from '../src/utils/expPresentation';

test('EXP rows preserve audit totals and map all point types to the actual level-up candidate', () => {
  const data = createEmptyCharacterData('EXP test');
  data.expBudget = { initial: 1100, campaign: 26 };
  data.focusConfig = { distribution: 'especializada', physical: 'SF', mental: 'FE', social: 'SF' };
  data.attributes.physical.agility = 2;
  data.skills.physical.combat = 1;
  data.customSkills.treinamentos = [{ id: 'duplicate-name-a', name: 'Ofício', value: 1 }];
  data.customSkills.ciencias = [{ id: 'duplicate-name-b', name: 'Ofício', value: 1 }];
  data.customSkills.artes = [{ id: 'custom-art', name: 'Canto', value: 0 }];
  data.domains.fire = 4;
  data.personality.courage = 5;
  data.spiritus.fluxo = 10;
  const breakdown = getDetailedSheetExpBreakdown(data);
  const status = getSheetLevelUpStatus(data);
  const rows = getExpPointGroups(breakdown, status).flatMap(group => group.items);
  assert.equal(rows.reduce((sum, row) => sum + row.cost, 0), status.totalSpent);
  assert.equal(status.remainingExp, 1126 - status.totalSpent);
  assert.ok(rows.every(row => row.candidate && row.focus === row.candidate.focus));
  assert.equal(new Set(rows.map(row => row.id)).size, rows.length);
  const row = (id: string) => rows.find(item => item.id === id)!;
  assert.equal(row('phys_attr_agility').cost, 34);
  assert.equal(row('phys_attr_agility').candidate?.cost, 24);
  assert.equal(row('phys_skill_combat').candidate?.cost, 23);
  assert.equal(row('phys_custom_duplicate-name-a').candidate?.cost, 23);
  assert.equal(row('ment_custom_duplicate-name-b').candidate?.cost, 15);
  assert.equal(row('soc_custom_custom-art').candidate?.cost, 17);
  assert.equal(row('domain_fire').candidate?.cost, 56);
  assert.equal(row('personality_courage').candidate?.atMax, true);
  assert.equal(row('spiritus_fluxo').candidate?.atMax, true);
  assert.equal(normalizeExpSearch('  PERÍCIA  '), 'pericia');
});

test('EXP rows display next-point affordability and respect focus changes immediately', () => {
  const data = createEmptyCharacterData('EXP test');
  data.focusConfig = { distribution: 'padrao', physical: 'SF', mental: 'F1', social: 'F2' };
  data.attributes.physical.agility = 2;
  const getRow = () => {
    const status = getSheetLevelUpStatus(data);
    return getExpPointGroups(getDetailedSheetExpBreakdown(data), status).flatMap(group => group.items).find(item => item.id === 'phys_attr_agility')!;
  };
  data.expBudget = { initial: getSheetLevelUpStatus(data).totalSpent + 23, campaign: 0 };
  assert.equal(getRow().candidate?.canAfford, false);
  data.expBudget.campaign = 1;
  assert.equal(getRow().candidate?.canAfford, true);
  data.focusConfig = { distribution: 'especializada', physical: 'FE', mental: 'SF', social: 'SF' };
  assert.equal(getRow().cost, 20);
  assert.equal(getRow().candidate?.cost, 13);
});
