import assert from 'node:assert/strict';
import test from 'node:test';
import {projects, missionQuestion} from '../src/projects.js';
import {unitsA} from '../src/units-a.js';
import {unitsB} from '../src/units-b.js';
import {validateAnswer} from '../src/engine.js';

const units = [...unitsA, ...unitsB];

test('six project briefs each contain four distinct engineering milestones', () => {
  assert.deepEqual(projects.map(p => p.id), ['car','space','drill','plane','undersea','rail']);
  assert.deepEqual(projects.map(p => p.unitId), units.map(u => u.id));
  for (const project of projects) {
    for (const field of ['name','team','description']) assert.ok(project[field]);
    assert.equal(new Set(project.stages.map(s => s.name)).size, 4);
    assert.equal(project.stages.length,4);
    assert.ok(project.stages.every(s => s.brief && s.result));
  }
});

test('every project supports all 39 skills at every stage and every authored answer marks correctly', () => {
  for (const project of projects) {
    for (const unit of units) {
      unit.skills.forEach((skill, index) => {
        for (let stage = 1; stage <= 4; stage++) {
          for (let seed = 0; seed < 32; seed++) {
            const q = missionQuestion(project.id,unit,index,seed,stage);
            const item = [project.id,unit.id,skill.name,seed,stage].join('/');
            assert.ok(q && q.prompt && q.solution && q.hint,item);
            assert.doesNotMatch(q.prompt+q.solution,/undefined|NaN|\[object Object\]/,item);
            assert.ok(validateAnswer(q,q.answer).correct,item);
            for (const [answer,message] of Object.entries(q.wrong || {})) {
              const result=validateAnswer(q,answer);
              assert.equal(result.correct,false,item+' overlaps its key');
              assert.equal(result.message,message,item+' misroutes diagnostic feedback');
            }
          }
        }
      });
    }
  }
});

test('answers are reproducible and can be restored without relying on the displayed phase or current team', () => {
  for(const p of projects) {
    const unit=units.find(u => u.id===p.unitId);
    for(let i=0;i<unit.skills.length;i++) {
      assert.deepEqual(missionQuestion(p.id,unit,i,729,3),missionQuestion(p.id,unit.id,i,729,3));
    }
  }
  assert.notEqual(missionQuestion('car',1,0,52,1).prompt,missionQuestion('car',1,0,52,2).prompt);
  assert.notEqual(missionQuestion('car',4,5,52,1).prompt,missionQuestion('undersea',4,5,52,1).prompt);
  for(const [project,id,skill] of [['unused',1,0],['toString',1,0],['car',7,0],['rail',0,0],['plane',3,7],['drill',4,-1]]) {
    assert.equal(missionQuestion(project,id,skill,23),null);
  }
});

test('the engineering wording retains the exact place-value correction and decimal/fraction marking', () => {
  const seed=46; // 6.21, with 1 in the hundredths column
  const base=units[0].skills[0].make(seed);
  assert.equal(base.placeValue.numeral,'6.21');
  for (const project of projects) {
    const q=missionQuestion(project.id,units[0],0,seed,2);
    assert.deepEqual(q.placeValue,base.placeValue);
    assert.ok(q.prompt.endsWith(base.prompt));
    assert.equal(validateAnswer(q,'1').correct,false);
    assert.equal(validateAnswer(q,'1').message,base.wrong['1']);
    assert.ok(validateAnswer(q,'0.01').correct);
    assert.ok(validateAnswer(q,'1/100').correct);
  }
});

test('answers match independent checks against the numbers and units in the actual prompts', () => {
  const gcd=(a,b)=>b===0?a:gcd(b,a%b);
  const read=(s,regex)=>s.match(regex).slice(1).map(Number);
  for(const p of projects) {
    for(let seed=0;seed<97;seed++) {
      const shared=missionQuestion(p.id,2,5,seed);
      const [clips,seals]=read(shared.prompt,/(\d+) clips and (\d+) seals/);
      assert.equal(shared.answer,gcd(clips,seals));
      const sync=missionQuestion(p.id,2,6,seed);
      const [a,b]=read(sync.prompt,/every (\d+) seconds and one every (\d+) seconds/);
      assert.equal(sync.answer,a*b/gcd(a,b));
      const cable=missionQuestion(p.id,3,5,seed);
      const [pieces,length]=read(cable.prompt,/(\d+) equal cable lengths from (\d+) metres/);
      assert.equal(cable.answer,length/pieces);
      const plane=missionQuestion(p.id,4,5,seed);
      const [n,offset,total]=read(plane.prompt,/Solve (\d+)x \+ (\d+) = (\d+)/);
      assert.equal(n*plane.answer+offset,total);
      const area=missionQuestion(p.id,6,5,seed);
      const [w,h,c,d]=read(area.prompt,/a (\d+) cm by (\d+) cm rectangle\. Cut a (\d+) cm by (\d+) cm/);
      assert.equal(area.answer,w*h-c*d);
      const round=missionQuestion(p.id,1,4,seed);
      const [hundredths]=read(round.prompt,/measures ([\d.]+) mm/);
      assert.equal(round.answer,Math.round(Number((hundredths*10).toFixed(2)))/10);
    }
  }
});
