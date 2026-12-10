import test from 'node:test';
import assert from 'node:assert/strict';
import {
  freshState, getProjectId, setProjectId, projectCredits, startSession, nextQuestion,
  currentQuestion, submitAnswer, markHint, revealSolution, unitProgress, exportProgress, importProgress
} from '../src/engine.js';
import {unitsA} from '../src/units-a.js';
import {unitsB} from '../src/units-b.js';
import {missionQuestion} from '../src/projects.js';

const units = [...unitsA,...unitsB];
const place = units[0];
const algebra = units[3];
const restore = state => importProgress(exportProgress(state),units);
const solve = (state,unit) => submitAnswer(state,unit,currentQuestion(state,unit).answer);

test('milestones count correctly answered tasks across short sessions and remain stable on recheck and reload', () => {
  let state = freshState();
  assert.deepEqual(units.map(u => getProjectId(state,u.id)), ['car','space','drill','plane','undersea','rail']);
  for (let count=1;count<=21;count++) {
    if (!state.session || state.session.done) startSession(state,place,'practice',3,0);
    const q = currentQuestion(state,place);
    const stageBefore = state.session.projectStage;
    assert.equal(stageBefore,Math.min(4,1+Math.floor((count-1)/5)));
    const result = solve(state,place);
    const stage = count%5 === 0 ? count/5 : 0;
    assert.equal(result.creditEarned,true);
    assert.equal(result.unlockedStage,stage);
    assert.equal(projectCredits(state,'car'),count);
    assert.equal(state.session.outcome,'answered');
    assert.equal(state.session.projectStage,stageBefore);
    state=restore(state);
    assert.deepEqual(currentQuestion(state,place),q);
    assert.equal(state.session.unlockedStage,stage);
    const duplicate = solve(state,place);
    assert.equal(duplicate.creditEarned,false);
    assert.equal(duplicate.unlockedStage,0);
    assert.equal(projectCredits(state,'car'),count);
    assert.equal(revealSolution(state,place).creditEarned,false);
    assert.equal(state.session.outcome,'answered');
    nextQuestion(state);
  }
  const newSession=startSession(state,place,'practice');
  assert.equal(newSession.projectStage,4);
  assert.equal(projectCredits(state,'plane'),0);
});

test('hints and corrected attempts earn a project task, a displayed solution alone does not', () => {
  let state=freshState();
  startSession(state,place,'practice',3,0);
  assert.equal(submitAnswer(state,place,'').creditEarned,false);
  assert.equal(submitAnswer(state,place,'99999').creditEarned,false);
  assert.equal(solve(state,place).creditEarned,true);
  nextQuestion(state);
  markHint(state);
  solve(state,place);
  nextQuestion(state);
  revealSolution(state,place);
  assert.equal(state.session.outcome,'revealed');
  state=restore(state);
  assert.equal(state.session.outcome,'revealed');
  assert.equal(solve(state,place).creditEarned,false);
  assert.equal(projectCredits(state,'car'),2);
  assert.deepEqual(unitProgress(state,place).skills[0],{independent:0,assisted:3});
});

test('project choices are shared across units and only apply to future sessions', () => {
  let state=freshState();
  setProjectId(state,1,'drill');
  startSession(state,place,'practice',1,1);
  const q=currentQuestion(state,place);
  assert.equal(state.session.projectId,'drill');
  setProjectId(state,1,'space');
  setProjectId(state,4,'drill');
  state=restore(state);
  assert.equal(state.session.projectId,'drill');
  assert.deepEqual(currentQuestion(state,place),q);
  assert.equal(getProjectId(state,1),'space');
  solve(state,place);
  nextQuestion(state);
  startSession(state,algebra,'challenge');
  solve(state,algebra); nextQuestion(state);
  revealSolution(state,algebra); nextQuestion(state);
  markHint(state); solve(state,algebra);
  assert.equal(projectCredits(state,'drill'),3);
  assert.deepEqual(unitProgress(state,algebra).challenge,{independent:0,assisted:1});
  nextQuestion(state);
  assert.equal(startSession(state,place).projectId,'space');
  assert.equal(projectCredits(state,'space'),0);
});

test('legacy saves retain original questions and migrate independently evidenced work exactly once', () => {
  const old=freshState();
  startSession(old,place,'practice',3,0);
  const s=old.session;
  s.draft='7';
  delete old.projects;
  for (const key of ['bank','projectId','projectStage','unlockedStage','outcome']) delete s[key];
  old.units[1]={skills:[{independent:2,assisted:8}],challenge:{independent:1,assisted:3},explored:true};
  let resumed=restore(old);
  const oldQ=place.skills[0].make(s.items[0].seed);
  assert.deepEqual(currentQuestion(resumed,place),oldQ);
  assert.equal(resumed.session.bank,0);
  assert.equal(resumed.session.draft,'7');
  assert.equal(projectCredits(resumed,'car'),5);
  resumed=restore(resumed);
  assert.equal(projectCredits(resumed,'car'),5);
  solve(resumed,place);
  nextQuestion(resumed);
  assert.equal(resumed.session.bank,0);
  assert.equal(projectCredits(resumed,'car'),6);
  assert.deepEqual(currentQuestion(resumed,place),place.skills[0].make(resumed.session.items[1].seed));
  s.solved=true;s.assisted=true;s.answer=String(oldQ.answer);
  const seen=restore(old);
  assert.equal(seen.session.outcome,'legacy');
  solve(seen,place);
  assert.equal(projectCredits(seen,'car'),5);
});

test('generator selection uses the project for official skills and preserves a custom bank', () => {
  const state=freshState();
  setProjectId(state,1,'rail');
  const s=startSession(state,place,'practice',1,0);
  const contextual=missionQuestion('rail',place,0,s.items[0].seed,s.projectStage);
  assert.ok(contextual);
  assert.deepEqual(currentQuestion(state,place),contextual);
  const own={id:1,skills:[{make:seed=>({prompt:'Private curriculum '+seed,answer:7})}]};
  startSession(state,own,'practice',1);
  assert.match(currentQuestion(state,own).prompt,/Private curriculum/);
});

test('imports reject unsupported project IDs, impossible unlocks and invalid session bank versions', () => {
  const state=freshState();
  startSession(state,place);
  for (const patch of [
    s => {s.projects.choices['0']='car';}, s => {s.projects.credits.hack=4;},
    s => {s.projects.credits.car=-1;}, s => {s.session.projectId='unknown';},
    s => {s.session.projectStage=5;}, s => {s.session.bank=2;},
    s => {s.session.unlockedStage=4;}, s => {s.session.outcome='revealed';}
  ]) {
    const changed=structuredClone(state);patch(changed);
    assert.throws(()=>restore(changed),/valid Fieldwork/);
  }
});
