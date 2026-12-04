import test from 'node:test';
import assert from 'node:assert/strict';
import {createSaveQueue,readDraft} from '../src/services/saveQueue.mjs';
import {scenarios} from './save-queue.scenarios.mjs';
for(const [name,run] of scenarios(createSaveQueue,readDraft,assert))test(name,run);
