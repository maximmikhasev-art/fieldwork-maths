import test from 'node:test';
import assert from 'node:assert/strict';
import { unitsA } from '../src/units-a.js';
import {
  freshState, currentQuestion, startSession, nextQuestion, startNextPracticeSet,
  submitAnswer, revealSolution, importProgress, exportProgress, getProjectId, setProjectId, projectCredits
} from '../src/engine.js';

const unit = unitsA[0];
const restore = state => importProgress(exportProgress(state), unitsA);
const solve = state => submitAnswer(state, unit, currentQuestion(state, unit).answer);

test('every practice pace advances directly through the four project milestones and survives a pause on feedback', () => {
  for (const pace of [1, 3, 5, 8]) {
    let state = freshState();
    state.settings.pace = pace;
    startSession(state, unit, 'practice', pace, 0);
    // The bound project belongs to the current activity even if a pupil changes the unit preference.
    setProjectId(state, unit.id, 'rail');
    for (let count = 1; count <= 21; count++) {
      assert.equal(state.session.done, false);
      assert.equal(state.session.index, (count - 1) % pace);
      assert.equal(state.session.focusSkill, 0);
      assert.equal(state.session.items[state.session.index].skill, 0);
      assert.equal(state.session.projectId, 'car');
      assert.equal(solve(state).unlockedStage, count % 5 === 0 ? count / 5 : 0);
      state = restore(state);
      const before = currentQuestion(state, unit);
      assert.equal(solve(state).creditEarned, false);
      assert.deepEqual(currentQuestion(state, unit), before);
      assert.equal(projectCredits(state, 'car'), count);
      nextQuestion(state, unit);
      const next = currentQuestion(state, unit);
      assert.ok(next);
      assert.equal(state.session.solved, false);
      assert.equal(state.session.draft, '');
      nextQuestion(state, unit); // A second tap cannot pass an unsolved question.
      assert.deepEqual(currentQuestion(state, unit), next);
    }
    assert.equal(projectCredits(state, 'rail'), 0);
    assert.equal(getProjectId(state, unit.id), 'rail');
  }
});

test('a worked example can cross a set boundary without unlocking a milestone', () => {
  let state = freshState();
  state.settings.pace = 1;
  startSession(state, unit, 'practice', 1, 2);
  const incorrect = submitAnswer(state, unit, '999999');
  assert.equal(incorrect.correct, false);
  const initial = currentQuestion(state, unit);
  nextQuestion(state, unit);
  assert.deepEqual(currentQuestion(state, unit), initial);
  revealSolution(state, unit);
  state = restore(state);
  state.settings.pace = 5;
  nextQuestion(state, unit);
  assert.equal(state.session.items.length, 5);
  assert.equal(state.session.focusSkill, 2);
  assert.equal(projectCredits(state, 'car'), 0);
  assert.equal(state.session.unlockedStage, 0);
  assert.notEqual(currentQuestion(state, unit).prompt, initial.prompt);
});

test('a field challenge ends after its authored steps and practice starts only on request', () => {
  let state = freshState();
  const original = startSession(state, unit, 'challenge');
  const steps = original.items.length;
  for (let index = 0; index < steps; index++) {
    assert.equal(state.session.index, index);
    solve(state);
    state = restore(state);
    nextQuestion(state, unit);
    assert.equal(state.session.done, index === steps - 1);
  }
  nextQuestion(state, unit);
  assert.equal(currentQuestion(state, unit), null);
  assert.equal(state.units[unit.id].challenge.independent, 1);
  assert.equal(projectCredits(state, 'car'), steps);
  startNextPracticeSet(state, unit);
  assert.equal(state.session.mode, 'practice');
  assert.equal(state.session.index, 0);
  assert.equal(state.session.projectId, 'car');
  assert.equal(state.session.done, false);
});

test('old practice checkpoints can continue and their canonical cloud snapshots keep omitted fields', () => {
  let state = freshState();
  startSession(state, unit, 'practice', 1);
  solve(state);
  nextQuestion(state);
  state = restore(state);
  assert.equal(Object.hasOwn(state.session, 'focusSkill'), false);
  assert.deepEqual(restore(state), state);
  startNextPracticeSet(state, unit);
  assert.equal(state.session.mode, 'practice');
  assert.equal(state.session.done, false);
  assert.equal(projectCredits(state, 'car'), 1);
});
