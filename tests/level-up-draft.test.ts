import test from 'node:test';
import assert from 'node:assert/strict';
import { createEmptyCharacterData } from '../src/initialState';
import { getSheetLevelUpStatus } from '../src/utils/expCalculations';
import { previewLevelUp, summarizeLevelUp } from '../src/utils/levelUpDraft';

test('several levels and different stats are previewed without mutating the original sheet', () => {
  const base = createEmptyCharacterData('Draft','#a855f7');
  base.expBudget = { initial: 10000, campaign: 0 };
  const first = getSheetLevelUpStatus(base).attributes.physical.strength;
  const one = previewLevelUp(base,[first]);
  assert.ok(one.valid);
  const second = one.status.attributes.physical.strength;
  const skill = one.status.skills.physical[Object.keys(one.status.skills.physical)[0]];
  const three = previewLevelUp(base,[first,second,skill]);
  assert.ok(three.valid);
  assert.equal(three.data.attributes.physical.strength,first.currentLevel+2);
  assert.equal(base.attributes.physical.strength,first.currentLevel);
  assert.equal(three.cost,first.cost+second.cost+skill.cost);
  assert.equal(three.status.remainingExp,three.before.remainingExp-three.cost);
  assert.equal(summarizeLevelUp([first,second,skill])[0].levels,2);
});
test('the whole batch is rejected when funds or initial levels changed', () => {
  const base = createEmptyCharacterData('Draft','#a855f7');
  base.expBudget = { initial: 10000, campaign: 0 };
  const first = getSheetLevelUpStatus(base).attributes.physical.strength;
  const one = previewLevelUp(base,[first]);
  const second = one.status.attributes.physical.strength;
  const limited = { ...base, expBudget: { initial: one.before.totalSpent+first.cost, campaign:0 } };
  const failed = previewLevelUp(limited,[first,second]);
  assert.equal(failed.valid,false);
  assert.equal(failed.data,limited);
  assert.equal(previewLevelUp(one.data,[first,second]).valid,false);
  assert.equal(previewLevelUp(base,[first]).valid,true);
});
test('different group identifiers remain distinct and undo recalculates from original', () => {
  const base = createEmptyCharacterData('Draft','#a855f7');
  base.expBudget = { initial:10000, campaign:0 };
  const status = getSheetLevelUpStatus(base);
  const a = status.attributes.physical.strength;
  const b = status.attributes.mental.intelligence;
  const planned = previewLevelUp(base,[a,b]);
  const undone = previewLevelUp(base,[a]);
  assert.ok(planned.valid && undone.valid);
  assert.equal(planned.cost-undone.cost,b.cost);
  assert.equal(undone.data.attributes.mental.intelligence,base.attributes.mental.intelligence);
});
