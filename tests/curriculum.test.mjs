import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unitsA } from '../src/units-a.js';
import { unitsB } from '../src/units-b.js';
import { validateAnswer } from '../src/engine.js';

const units = [...unitsA, ...unitsB];
const seeds = [...Array.from({length: 180}, (_, n) => n), 501, 4000, 99999, 999999];
const variants = (unit, skill) => {
  const item = unit.skills.find(s => s.name === skill);
  assert.ok(item, 'Missing skill: ' + skill);
  return seeds.map(seed => item.make(seed));
};
const numbers = text => [...text.replaceAll('−','-').matchAll(/-?\d+(?:\.\d+)?/g)].map(m => Number(m[0]));
const cents = n => Math.round(n * 100);

function checkQuestion(q, label) {
  assert.ok(['number', 'expression', 'pair', 'text'].includes(q.kind ?? 'number'), label);
  for (const field of ['prompt','hint','solution']) {
    assert.ok(typeof q[field] === 'string' && q[field].trim().length > 5, label + ' ' + field);
    assert.doesNotMatch(q[field], /\b(?:NaN|undefined|Infinity)\b/, label);
  }
  if (q.kind === 'number' || !q.kind) assert.ok(Number.isFinite(q.answer), label);
  assert.equal(validateAnswer(q, q.answer).correct, true, label + ' canonical answer ' + q.answer);
  assert.equal(validateAnswer(q, '').valid, false, label + ' empty input');
  for (const [incorrect, feedback] of Object.entries(q.wrong || {})) {
    const result = validateAnswer(q, incorrect);
    assert.deepEqual(result, {correct:false, valid:true, message:feedback}, label + ' diagnostic ' + incorrect);
  }
}

test('all six units offer repeatable, varied practice and linked challenge steps', () => {
  assert.deepEqual(units.map(u=>u.id), [1,2,3,4,5,6]);
  for (const u of units) {
    assert.ok(u.title && u.description && u.short);
    assert.ok(u.skills.length >= 5);
    assert.equal(new Set(u.skills.map(s=>s.name)).size,u.skills.length);
    for (const s of u.skills) {
      assert.ok(s.explore.length > 20 && s.worked.length > 20,s.name);
      const problems = new Set();
      for (const seed of seeds) {
        const q = s.make(seed);
        assert.deepEqual(s.make(seed),q);
        checkQuestion(q, u.id + '/' + s.name + '#' + seed);
        problems.add(q.prompt);
      }
      assert.ok(problems.size >= 4, 'Insufficient practice variation: ' + s.name);
    }
    const contexts = new Set();
    for (const seed of seeds) {
      const challenge = u.challenge(seed);
      assert.deepEqual(u.challenge(seed), challenge);
      assert.ok(challenge.title && challenge.context.length > 20 && challenge.steps.length >= 3);
      contexts.add(challenge.context);
      for (const [i,q] of challenge.steps.entries()) checkQuestion(q, u.id + '/challenge/' + i + '#' + seed);
    }
    assert.ok(contexts.size >= 4);
  }
});

test('place value covers both signed directions, fractional scales and positive and negative powers', () => {
  const [unit] = units;
  const scaling = variants(unit, 'Scale by powers of ten');
  for (const q of scaling) {
    const [a, b] = numbers(q.prompt);
    const expected = q.prompt.includes('×') ? a*b : a/b;
    assert.ok(Math.abs(expected - q.answer)<1e-9);
  }
  for (const symbol of ['×', '÷']) {
    for (const power of [10,100,1000]) assert.ok(scaling.some(q=>q.prompt.endsWith(symbol+' '+power+'.')));
  }
  const order = variants(unit,'Compare signed decimals');
  assert.ok(order.some(q=>q.answer < 0) && order.some(q=>q.answer > 0));
  for (const q of order) {
    const list = numbers(q.prompt);
    const expected = q.prompt.includes('second number') ? list.sort((x,y)=>x-y)[1] : Math.max(...list);
    assert.equal(q.answer,expected);
  }
  const signedPowers = variants(unit,'Use standard form').filter(q=>q.prompt.includes('whole number is n'));
  assert.ok(signedPowers.some(q=>q.answer<0) && signedPowers.some(q=>q.answer>0));
  for (const q of signedPowers) {
    const [value,coefficient] = numbers(q.prompt);
    assert.ok(coefficient>=1 && coefficient<10);
    assert.ok(Math.abs(value - coefficient*10**q.answer)<1e-8);
  }
});

test('HCF and LCM satisfy divisibility and extremal definitions', () => {
  const properties = units[1];
  for (const q of variants(properties,'Find the highest common factor')) {
    const [a,b]=numbers(q.prompt);
    let greatest=1;
    for(let n=2;n<=Math.min(a,b);n++) if(a%n===0 && b%n===0) greatest=n;
    assert.equal(q.answer,greatest);
  }
  for (const q of variants(properties,'Find the lowest common multiple')) {
    const [a,b]=numbers(q.prompt);
    let smallest=a;
    while(smallest%b)smallest+=a;
    assert.equal(q.answer,smallest);
  }
  for(const q of variants(properties,'Recognise primes')) {
    const primes=numbers(q.prompt).filter(n=>n>=2 &&
      Array.from({length:Math.max(0,Math.floor(Math.sqrt(n))-1)},(_,i)=>i+2).every(d=>n%d!==0));
    assert.deepEqual(primes,[q.answer]);
  }
});

test('written arithmetic retains decimal place, distributive products and quotient scale', () => {
  const arithmetic=units[2];
  for (const q of variants(arithmetic,'Align decimal columns')) {
    const [a,b] = numbers(q.prompt);
    assert.equal(cents(q.answer),cents(a)+(q.prompt.includes('+') ? cents(b) : -cents(b)));
  }
  for (const q of variants(arithmetic,'Use written multiplication')) {
    const [a,b] = numbers(q.prompt);
    assert.equal(cents(q.answer),cents(a)*b);
  }
  for (const q of variants(arithmetic,'Divide into tenths')) {
    const [dividend, divisor] = numbers(q.prompt);
    assert.equal(cents(q.answer)*divisor,cents(dividend));
  }
});

test('equations balance, equivalent forms pass, uncollected expressions are diagnosed', () => {
  const algebra=units[3];
  for (const q of variants(algebra,'Solve a linear equation')) {
    const [a,b,rhs]=numbers(q.prompt);
    assert.equal(a*q.answer+b,rhs);
  }
  for (const q of variants(algebra,'Form an expression')) {
    const [groups,loose]=numbers(q.prompt);
    assert.equal(validateAnswer(q,loose+' + x*'+groups).correct,true);
    assert.equal(validateAnswer(q,groups+' + x*'+loose).correct,groups===loose);
  }
  for (const q of variants(algebra,'Expand one bracket')) {
    const original=q.prompt.replace('Expand and simplify ','').slice(0,-1);
    const result=validateAnswer(q,original);
    assert.equal(result.valid,true);
    assert.equal(result.correct,false);
    assert.match(result.message,/collect|simpl/i);
  }
});

test('quadrants cover all four sign combinations, midpoints average both axes, and area uses perpendicular height', () => {
  const coords=units[4], geometry=units[5];
  const quadrants=variants(coords,'Identify a quadrant');
  assert.equal(new Set(quadrants.map(q=>q.answer)).size,4);
  for (const q of quadrants) {
    const [x,y]=numbers(q.prompt);
    assert.equal(q.answer, x>0 ? (y>0 ? 1 : 4) : (y>0 ? 2 : 3));
  }
  for(const q of variants(coords,'Find a midpoint')){
    const [x1,y1,x2,y2]=numbers(q.prompt);
    assert.deepEqual(numbers(q.answer),[(x1+x2)/2,(y1+y2)/2]);
  }
  for (const skill of ['Area of a triangle','Area of a parallelogram','Area of a compound shape']) {
    for (const q of variants(geometry,skill)) {
      const [a,b,c,d]=numbers(q.prompt);
      const expected=skill.endsWith('triangle') ? a*b/2 : skill.endsWith('parallelogram') ? a*b : a*b-c*d;
      assert.equal(q.answer,expected);
      assert.equal(q.unitLabel,'cm²');
      assert.ok(expected>0);
    }
  }
});

test('all linked challenge answer keys follow from the scenario data', () => {
  for(const seed of seeds) {
    const challenges=units.map(u=>u.challenge(seed));
    const keys=challenges.map(c=>c.steps.map(q=>q.answer));
    const [first,second]=numbers(challenges[0].context);
    assert.deepEqual(keys[0],[first/100,Math.max(first,second)/100,Math.round(first/10)/10]);
    const [tubes,labels]=numbers(challenges[1].context);
    const [kits,perKit,deliverySize]=keys[1];
    assert.equal(tubes%kits,0);
    assert.equal(labels/kits,perKit);
    assert.ok(Array.from({length:Math.min(tubes,labels)-kits},(_,i)=>kits+i+1).every(n=>tubes%n || labels%n));
    const [packA,packB]=numbers(challenges[1].steps[2].prompt);
    assert.equal(deliverySize%packA+deliverySize%packB,0);
    assert.ok(Array.from({length:deliverySize-1},(_,i)=>i+1).every(n=>n%packA || n%packB));
    const [bags,price,marker,budget]=numbers(challenges[2].context);
    const totalBags=bags*cents(price), total=totalBags+cents(marker);
    assert.deepEqual(keys[2].map(cents),[totalBags,total,cents(budget)-total]);
    const [groups,spares,pencils]=numbers(challenges[3].context);
    assert.equal(validateAnswer(challenges[3].steps[0],spares+' + '+groups+'*x').correct,true);
    assert.equal(keys[3][1],(pencils-spares)/groups);
    assert.equal(keys[3][2],pencils+2*groups);
    const [x1,y1,x2,, ,y2]=numbers(challenges[4].context);
    assert.deepEqual(numbers(keys[4][0]),[x1,y2]);
    assert.deepEqual(numbers(keys[4][1]),[(x1+x2)/2,(y1+y2)/2]);
    assert.equal(keys[4][2],Math.abs(x2-x1)+Math.abs(y2-y1));
    const [w,h,cw,ch]=numbers(challenges[5].context);
    assert.ok(w>cw && h>ch && cw>0 && ch>0);
    assert.deepEqual(keys[5],[w*h,w*h-cw*ch,2*(w+h)]);
  }
});
