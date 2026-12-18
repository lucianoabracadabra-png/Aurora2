import test from 'node:test';
import assert from 'node:assert/strict';
import type { RollBucketEntry } from '../src/types';
import { buildRollHistory, shortRollerName, toggleSharedRollVisibility } from '../src/utils/rollBucketTools';

const entry = (id: string, rollerName: string, rollerUsername?: string, isGm?: boolean): RollBucketEntry => ({
  id, createdAt: '2026-12-17T12:00:00Z', rollerUsername, rollerName, isGm,
  rollKind: 'skill', testTitle: 'Teste', outcomeLabel: 'Sucesso',
});
const roster = [
  { key: 'alpha', label: 'Ariana Daneshvar' },
  { key: 'bravo', label: 'Dino Scarve' },
  { key: '__gm__', label: 'Mestre' },
];
const rolls = [
  entry('a', 'Ariana Daneshvar', 'ALPHA'),
  entry('legacy', 'Ariána Daneshvar'),
  entry('b', 'Dino Scarve', 'bravo'),
  entry('old', 'Personagem antigo', 'retired'),
  entry('old2', 'Sem usuário'),
  entry('gm', 'Nome do GM', 'admin', true),
];

test('history shows all permitted legacy and current rolls and resolves names without guessing', () => {
  const all = buildRollHistory(rolls, roster, null);
  assert.equal(all.allowedEntries.length, 6);
  assert.equal(all.allowedEntries.find(row => row.entry.id === 'legacy')?.key, 'alpha');
  assert.equal(all.allowedEntries.find(row => row.entry.id === 'gm')?.key, '__gm__');
  assert.ok(all.allowedSheets.some(sheet => sheet.key === 'retired'));
  assert.equal(shortRollerName('Ariana Daneshvar'), 'Ariana D.');
  assert.equal(shortRollerName('Nome do GM', true), 'Mestre');
  const collision = buildRollHistory([entry('legacy', 'Ariana Daneshvar')], [...roster, { key: 'also', label: 'Ariana Daneshvar' }], ['alpha']);
  assert.equal(collision.allowedEntries.length, 0);
});
test('history obeys shared visibility including empty sets and keeps personal filters independent', () => {
  const selected = buildRollHistory(rolls, roster, [' ALPHA ', '__GM__']);
  assert.deepEqual(selected.allowedEntries.map(row => row.entry.id), ['a', 'legacy', 'gm']);
  assert.equal(buildRollHistory(rolls, roster, []).allowedEntries.length, 0);
  assert.deepEqual(toggleSharedRollVisibility(['alpha'], roster, 'ALPHA'), []);
  assert.equal(toggleSharedRollVisibility(['alpha', 'bravo'], roster, '__gm__'), null);
  assert.deepEqual(toggleSharedRollVisibility(['alpha', 'unloaded'], roster, 'alpha'), ['unloaded']);
});

