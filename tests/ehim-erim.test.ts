import test from 'node:test';
import assert from 'node:assert/strict';
import {REGENCIES} from '../src/data/ehimErimCards';
import {regencyOfDay} from '../src/utils/ehimErim';

test('72 regências: 68 cartas e 4 coringas',()=>{
 assert.equal(REGENCIES.length,72);
 assert.equal(REGENCIES.filter(r=>r[1]==='?').length,4);
 assert.equal(new Set(REGENCIES.filter(r=>r[1]!=='?').map(r=>r[1])).size,68);
});
test('Babsin e limites do ano',()=>{
 assert.equal(regencyOfDay(5,365),null);
 assert.equal(regencyOfDay(6,365),0);
 assert.equal(regencyOfDay(365,365),71);
 assert.equal(regencyOfDay(6,366),null);
 assert.equal(regencyOfDay(366,366),71);
});
