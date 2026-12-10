import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getProjectArt} from '../src/project-art.js';
import {projects} from '../src/projects.js';

const assetRoot = new URL('../',import.meta.url);
const capture = (svg, re) => [...svg.matchAll(re)].map(match=>match[1]);

test('all project covers and milestones use real local illustrations and have unique accessible descriptions', () => {
  const labels = new Set();
  const views = [
    ['hero','cutaway'],
    ['hero','cutaway','elevation','detail-a','detail-b'],
    ['test'],['prototype'],['trial']
  ];
  for (const {id} of projects) {
    for (let stage = 0; stage <= 4; stage++) {
      const svg = getProjectArt(id,stage);
      const height = [490,730,480,480,480][stage];
      assert.ok(svg.includes('viewBox="0 0 800 '+height+'"'));
      assert.match(svg,/role="img"/);
      const label = svg.match(/aria-label="([^"]+)"/)?.[1];
      assert.ok(label && label.length>60,id+' stage '+stage);
      assert.ok(!labels.has(label));
      labels.add(label);
      const urls = capture(svg, /<image\b[^>]+href="([^"]+)"/g);
      assert.deepEqual(urls,views[stage].map(v=>'public/art/manual/'+id+'/'+v+'.webp'));
      for (const url of urls) {
        const image = readFileSync(new URL(url,assetRoot));
        assert.equal(image.toString('ascii',0,4),'RIFF');
        assert.equal(image.toString('ascii',8,12),'WEBP');
      }
      if (stage>0) assert.match(svg,/class="[^"]*\bma-(?:write|hinge|needle|wheel|sequence)\b/);
      // Drawings repeat in the gallery, journal and zoom reader on the same page.
      assert.doesNotMatch(svg,/\bid="|url\(#/);
    }
  }
  assert.equal(labels.size,30);
});

test('car measurements distinguish the class design from a production vehicle', () => {
  const plate = getProjectArt('car',1);
  for (const text of ['2.67 m','4.70 m','Dimensions for the classroom design.','axle centres']) {
    assert.ok(plate.includes(text),text);
  }
  assert.doesNotMatch(plate,/Ferrari|Lamborghini/);
});

test('the standalone release can supply every illustration from embedded data', () => {
  const data = 'data:image/webp;base64,V0VCUA==';
  globalThis.FIELD_ASSETS = Object.fromEntries(
    ['hero','cutaway','elevation','detail-a','detail-b'].map(view=>['manual-car-'+view,data])
  );
  try {
    const svg=getProjectArt('car',1);
    assert.deepEqual(capture(svg,/<image\b[^>]+href="([^"]+)"/g),Array(5).fill(data));
  } finally {
    delete globalThis.FIELD_ASSETS;
  }
});

test('screen reader descriptions explain the illustrated components and worked instrument readings', () => {
  const closeUps={
    car:['Powertrain','Suspension corner'],space:['Imaging telescope','Array hinge'],
    drill:['Coring bit','Mast feed drive'],plane:['Wing rib','Landing gear'],
    undersea:['Ducted thruster','Sampling gripper'],rail:['Bogie','Pantograph']
  };
  const readings={car:'8 N',space:'25 W',drill:'3.00 m',plane:'4 mm',undersea:'60 kPa',rail:'8 s'};
  for (const {id} of projects) {
    const name=getProjectArt(id,1).match(/aria-label="([^"]+)"/)[1];
    for (const component of closeUps[id]) assert.ok(name.includes(component),id+' '+component);
    const desc=getProjectArt(id,2).match(/<desc>([^<]+)<\/desc>/)[1];
    assert.ok(desc.includes(readings[id]),id+' '+desc);
  }
});

test('selected test and survey scenes have cues registered in the native illustration coordinate space', () => {
  for (const [id,stage,cue,height] of [
    ['car',2,'ma-airflow',356],['space',4,'ma-exposure',350],['undersea',4,'ma-sample-lock',350]
  ]) {
    const svg=getProjectArt(id,stage);
    assert.ok(svg.includes('viewBox="0 0 768 '+height+'" overflow="hidden"'));
    assert.ok(svg.includes('ma-scene-cue '+cue));
  }
});

test('replays require permitted motion and a playing panel; all finish on a static result', () => {
  const css=readFileSync(new URL('../src/project-art.css',import.meta.url),'utf8');
  const motion=css.slice(css.indexOf('@media (prefers-reduced-motion:no-preference)'),css.indexOf('@keyframes'));
  for (const line of motion.split('\n').filter(l=>/\.is-playing/.test(l))) {
    assert.match(line,/html\[data-motion=on\] \.is-playing \.project-art/);
  }
  assert.ok(motion.includes('animation:'));
  assert.doesNotMatch(css,/infinite/);
});
