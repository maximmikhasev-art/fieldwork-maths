import assert from 'node:assert/strict';
import test from 'node:test';
import { unitsA } from '../src/units-a.js';
import { validateAnswer } from '../src/engine.js';
import { placeSupport } from '../src/place-support.js';

const placeDigits = unitsA[0].skills[0].make;

test('the 1 in 6.21 gets targeted feedback and both numeric forms are accepted', () => {
  const question = placeDigits(46);
  assert.equal(question.placeValue.numeral, '6.21');
  assert.equal(question.placeValue.column, 'hundredths');
  assert.equal(question.answer, 0.01);
  assert.match(question.prompt, /amount.*decimal or fraction/);
  const result = validateAnswer(question, '1');
  assert.equal(result.correct, false);
  assert.match(result.message, /You found the digit 1/);
  assert.match(result.message, /1 ÷ 100 = 0\.01/);
  assert.match(result.message, /Enter 0\.01 or 1\/100, then select Check answer/);
  for (const answer of ['0.01', '1/100', '0.010', '2/200']) {
    assert.equal(validateAnswer(question, answer).correct, true);
  }
  const chart = placeSupport(question);
  assert.deepEqual(chart.cells.map(c => c.digit), ['6', '2', '1']);
  assert.deepEqual(chart.cells.map(c => c.selected), [false, false, true]);
  assert.equal(chart.breakdown, '6.21 = 6 + 0.2 + 0.01');
});

test('the chart follows the actual place in every generated variant and ignores other skills', () => {
  assert.equal(placeSupport(unitsA[0].skills[1].make(46)), null);
  assert.equal(placeSupport({ prompt: 'Look at 6.21.' }), null);
  for (let seed = 0; seed < 56; seed++) {
    const q = placeDigits(seed);
    const chart = placeSupport(q);
    const index = chart.cells.findIndex(c => c.selected);
    assert.equal(chart.cells.filter(c => c.selected).length, 1);
    assert.equal(chart.cells[index].label.toLowerCase(), q.placeValue.column);
    assert.equal(Number(chart.cells[index].digit) / 10 ** index, q.answer);
    assert.ok(q.wrong[chart.cells[index].digit].includes('Check answer'));
  }
});
