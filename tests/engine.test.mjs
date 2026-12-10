import test from 'node:test';
import assert from 'node:assert/strict';
import {
  freshState,unitProgress,startSession,currentQuestion,markHint,submitAnswer,
  revealSolution,nextQuestion,markExplored,validateAnswer,loadProgress,
  saveProgress,exportProgress,importProgress
} from '../src/engine.js';
import {unitsA} from '../src/units-a.js';
import {unitsB} from '../src/units-b.js';

const units = [...unitsA,...unitsB];
const unit = units[0];
function storage() {
  const records = new Map();
  return {
    records,
    getItem: k => records.get(k) ?? null,
    setItem: (k,v) => records.set(k,v)
  };
}

test('numbers, coordinates and text accept only the requested representation', () => {
  for (const s of ['−0.5','-1/2','-.5','-5e-1']) assert.equal(validateAnswer({answer:-0.5},s).correct,true,s);
  for (const s of ['1/0','Infinity','-0.5 cm','1,1','3+2','1/2/3','','0x10']) assert.equal(validateAnswer({answer:5},s).valid,false,s);
  assert.equal(validateAnswer({answer:1234},'1,234').correct,true);
  assert.equal(validateAnswer({kind:'pair',answer:'(-0.5, 4)'},' ( −1/2, 4.0 ) ').correct,true);
  assert.equal(validateAnswer({kind:'pair',answer:'(-0.5, 4)'},'(4,-0.5)').correct,false);
  assert.equal(validateAnswer({kind:'pair',answer:'(0,0)'},'()').valid,false);
  assert.equal(validateAnswer({kind:'text',answer:'y = −2'},'Y=-2').correct,true);
});

test('parser checks polynomial identities and separately checks collected form', () => {
  const q = {answer:'x^2 + 2x + 1',kind:'expression'};
  for (const s of ['(x+1)²','(1+x)*(x+1)','x*x+2*x+1','1+x^2+2x','(2x²+4x+2)/2'])
    assert.equal(validateAnswer(q,s).correct,true,s);
  for (const s of ['(x-1)^2','(-x)^2+1','2^2^4','x/x','x**','a','0/0','?.', '2 3','x;alert(1)','x.constructor'])
    assert.equal(validateAnswer(q,s).correct,false,s);
  assert.equal(validateAnswer({kind:'expression',answer:'-x^2'},'-(x*x)').correct,true);
  const simplifyQ = {...q,simplified:true};
  assert.equal(validateAnswer(simplifyQ,'1+2*x+x²').correct,true);
  for (const s of ['1+x+x+x²','(x+1)²','0+1+2x+x²','1+2x+1x²']) {
    const r = validateAnswer(simplifyQ,s);
    assert.equal(r.correct,false,s);
    assert.match(r.message,/right value/i);
  }
  assert.equal(validateAnswer({kind:'expression',answer:'0',simplified:true},'0').correct,true);
});

test('targeted misconceptions use mathematical matching', () => {
  const q = {kind:'expression',answer:'2x',wrong:{'x²':'Square and double give different results.'}};
  assert.match(validateAnswer(q,'x*x').message,/Square and double/);
  assert.match(validateAnswer({answer:-1,wrong:{'1':'Check the sign.'}},'1.00').message,/sign/);
});

test('practice tracks independent and assisted work, retries with a fresh variant, and guards duplicates', () => {
  const state = freshState();
  markExplored(state,unit);
  const s = startSession(state,unit,'practice',3,2);
  assert.deepEqual(s.items.map(item => item.skill),[2,2,2]);
  let q = currentQuestion(state,unit);
  const firstSeed = s.items[0].seed;
  assert.equal(submitAnswer(state,unit,'').valid,false);
  assert.equal(s.attempts,0);
  assert.equal(submitAnswer(state,unit,String(q.answer)).correct,true);
  submitAnswer(state,unit,String(q.answer));
  assert.deepEqual(unitProgress(state,unit).skills[2],{independent:1,assisted:0});
  nextQuestion(state);
  assert.notEqual(s.items[1].seed,firstSeed);
  q = currentQuestion(state,unit);
  markHint(state);
  submitAnswer(state,unit,String(q.answer));
  assert.deepEqual(unitProgress(state,unit).skills[2],{independent:1,assisted:1});
  nextQuestion(state);
  submitAnswer(state,unit,String(currentQuestion(state,unit).answer));
  nextQuestion(state);
  assert.equal(state.session.done,true);
  assert.equal(currentQuestion(state,unit),null);
  assert.equal(unitProgress(state,unit).mastered,1);
  assert.equal(unitProgress(state,unit).explored,true);
});

test('mixed practice selects a less secure skill and provides a new example after help', () => {
  const state = freshState();
  startSession(state,unit,'practice',2,0);
  for (let i=0;i<2;i++) { submitAnswer(state,unit,currentQuestion(state,unit).answer); nextQuestion(state); }
  const s = startSession(state,unit,'practice',3);
  assert.notEqual(s.items[0].skill,0);
  assert.notEqual(s.items[0].skill,s.items[1].skill);
  assert.equal(submitAnswer(state,unit,'999999').correct,false);
  assert.match(submitAnswer(state,unit,'999999').message,/worked example/);
  submitAnswer(state,unit,currentQuestion(state,unit).answer);
  nextQuestion(state);
  assert.equal(s.items[0].skill,s.items[1].skill);
  assert.notEqual(s.items[0].seed,s.items[1].seed);
});

test('challenge credit is independent only if the whole challenge was independent', () => {
  const state = freshState();
  for (const assisted of [true,false]) {
    startSession(state,unit,'challenge');
    let step = 0;
    while (!state.session.done) {
      if (step++ === 0 && assisted) revealSolution(state,unit);
      else submitAnswer(state,unit,currentQuestion(state,unit).answer);
      nextQuestion(state);
    }
  }
  assert.deepEqual(unitProgress(state,unit).challenge,{independent:1,assisted:1});
  assert.equal(unitProgress(state,unit).skills[0].independent,0);
});

test('saving and resuming keeps the exact prompt, draft, answer, help state, settings, and model position', () => {
  const store = storage();
  const {state} = loadProgress(store,units);
  const s = startSession(state,unit,'practice',3,0);
  s.draft = 'unfinished';
  state.settings.pin = 3;
  state.settings.contrast = true;
  state.models[1] = {step:2,offset:-4};
  markHint(state);
  const text = currentQuestion(state,unit).prompt;
  assert.equal(saveProgress(state,store).ok,true);
  const {state:resumed} = loadProgress(store,units);
  assert.deepEqual(resumed,state);
  assert.equal(currentQuestion(resumed,unit).prompt,text);
  submitAnswer(resumed,unit,currentQuestion(resumed,unit).answer);
  const imported = importProgress(exportProgress(resumed),units);
  assert.equal(imported.session.solved,true);
  assert.deepEqual(imported,resumed);
});

test('invalid imports are rejected, old version-1 optional fields receive defaults, storage failures are visible', () => {
  const state = freshState();
  startSession(state,unit,'practice');
  const damaged = structuredClone(state);
  damaged.session.items[0].skill = 63;
  assert.throws(() => importProgress(exportProgress(damaged),units));
  assert.throws(() => importProgress('{"version":40}'));
  assert.throws(() => importProgress('garbage'));
  assert.throws(() => importProgress(exportProgress({...state,models:{'1':{key:{bad:true}}}})));
  delete state.models;
  delete state.settings.pin;
  const plain = importProgress(exportProgress(state),units);
  assert.deepEqual(plain.models,{});
  assert.equal(plain.settings.pin,1);
  const denied = {getItem(){throw new Error('denied');}};
  assert.match(loadProgress(denied).warning,/unavailable/);
  assert.equal(saveProgress(state,denied).ok,false);
});

test('one backup can recover a corrupt latest snapshot, and a stale tab cannot silently replace another tab', () => {
  const store = storage();
  const first = loadProgress(store).state;
  const second = loadProgress(store).state;
  first.settings.pace = 5;
  assert.equal(saveProgress(first,store).ok,true);
  second.settings.contrast = true;
  assert.equal(saveProgress(second,store).ok,false);
  first.settings.pace = 7;
  saveProgress(first,store);
  const main = [...store.records.keys()].find(k => !k.endsWith('.previous'));
  store.setItem(main,'incomplete');
  const result = loadProgress(store);
  assert.equal(result.state.settings.pace,5);
  assert.match(result.warning,/restored/);
});

test('authored reference answers and challenge steps round-trip across varied seeds', () => {
  let checked = 0;
  for (const u of units) {
    for (let seed=0;seed<125;seed++) {
      const questions = [...u.skills.map(skill => skill.make(seed)), ...u.challenge(seed).steps];
      for (const q of questions) {
        assert.ok(q.prompt && q.hint && q.solution,'Incomplete question in unit '+u.id);
        assert.equal(validateAnswer(q,q.answer).correct,true,JSON.stringify({unit:u.id,seed,prompt:q.prompt,answer:q.answer}));
        checked++;
      }
    }
  }
  assert.ok(checked >= 5000);
});
