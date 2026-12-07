import test from 'node:test';import assert from 'node:assert/strict';
import {catalogPage,searchCatalogRows} from '../src/utils/catalogSearch';
const rows=[{id:'a',cells:['Lâmina','Aço','Cortante']},{id:'b',cells:['Adaga','Couro']},{id:'c',cells:['Lança','Aço']}];
test('catalog search ignores case and diacritics and requires all terms',()=>{assert.deepEqual(searchCatalogRows(rows,'Lamina ACO').map(r=>r.id),['a']);assert.equal(searchCatalogRows(rows,'aco').length,2);assert.equal(searchCatalogRows(rows,''),rows)});
test('catalog paging has bounded pages, no omission or duplicates',()=>{const a=Array.from({length:99},(_,i)=>i);assert.deepEqual([0,1,2].flatMap(p=>catalogPage(a,p).rows),a);assert.equal(catalogPage(a,99).page,2);assert.equal(catalogPage([],99).pages,1)});
