import test from 'node:test';
import assert from 'node:assert/strict';
import {benchReading} from '../src/test-bench.js';

test('supercar tunnel keeps shape fixed and quadruples drag when air speed doubles', () => {
  assert.equal(benchReading('car', 0).value, 0);
  assert.equal(benchReading('car', 10).outputText, '2 N');
  assert.equal(benchReading('car', 20).value, 4 * benchReading('car', 10).value);
});

test('five other rigs use their stage-specific loads, pressure and rates', () => {
  const trials = [
    ['space', 6, 75, '75 W'],
    ['drill', 9, 6.75, '6.75 m'],
    ['plane', 0, 0, '0 mm'],
    ['plane', 75, 3, '3 mm'],
    ['plane', 200, 8, '8 mm'],
    ['undersea', 0, 0, '0 kPa'],
    ['undersea', 6, 60, '60 kPa'],
    ['undersea', 20, 200, '200 kPa'],
    ['rail', 0, 2, '2 m/s'],
    ['rail', 5, 0.75, '0.75 m/s'],
    ['rail', 8, 0, '0 m/s']
  ];
  for (const [id, setting, value, label] of trials) {
    const r = benchReading(id, setting);
    assert.equal(r.value, value);
    assert.equal(r.outputText, label);
    assert.equal(r.setting, setting);
  }
});

test('controls clamp, quantise and reset to the type-specific initial setting', () => {
  assert.equal(benchReading('rail', -4).setting, 0);
  assert.equal(benchReading('rail', 200).setting, 8);
  assert.equal(benchReading('rail', 7.1).setting, 7);
  assert.equal(benchReading('rail', '').setting, 2);
  assert.equal(benchReading('drill', null).setting, 4);
  assert.equal(benchReading('plane', '25').value, 1);
  assert.equal(benchReading('space', 'invalid').setting, 2);
  assert.equal(benchReading('car', Infinity).setting, 10);
  assert.equal(benchReading('unknown', 3), null);
  assert.equal(benchReading('constructor', 3), null);
});
