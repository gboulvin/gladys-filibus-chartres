import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG, normalizeConfig } from '../src/config.js';

test('normalizeConfig fills the defaults', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig trims texts and coerces numbers', () => {
  const config = normalizeConfig({ stop_id: ' 0:ABC ', line: 'A', approach_minutes: '3' });
  assert.equal(config.stop_id, '0:ABC');
  assert.equal(config.approach_minutes, 3);
});

test('normalizeConfig falls back on invalid numbers', () => {
  assert.equal(normalizeConfig({ poll_frequency: 'abc' }).poll_frequency, 60);
  assert.equal(normalizeConfig({ delay_threshold: -2 }).delay_threshold, 5);
});
