import test from 'node:test';
import assert from 'node:assert/strict';
import {createPupilStore,makePupilCode,normalisePupilCode} from '../src/profiles.js';
import {loadProgress,saveProgress} from '../src/engine.js';

class Device {
  data = new Map();
  get length() { return this.data.size; }
  key(index) { return [...this.data.keys()][index] ?? null; }
  getItem(key) { return this.data.get(key) ?? null; }
  setItem(key,value) { this.data.set(key,String(value)); }
  removeItem(key) { this.data.delete(key); }
}

test('a device remembers separate pupils even if their names match; the picker omits private passes', () => {
  const device = new Device();
  const store = createPupilStore(device);
  const a = store.create('  Noor   Blue ');
  const b = store.create('Noor Blue');
  assert.notEqual(a.id,b.id);
  assert.notEqual(a.code,b.code);
  assert.equal(store.get(a.id).name,'Noor Blue');
  const aStorage = store.storageFor(a.id);
  const aTab = loadProgress(aStorage).state;
  aTab.settings.pin = 4;
  assert.equal(saveProgress(aTab,aStorage).ok,true);
  const bStorage = store.storageFor(b.id);
  const bTab = loadProgress(bStorage).state;
  bTab.settings.pin = 6;
  assert.equal(saveProgress(bTab,bStorage).ok,true);
  const reopened = createPupilStore(device);
  assert.equal(reopened.list().length,2);
  assert.deepEqual(Object.keys(reopened.list()[0]).sort(),['id','name']);
  assert.equal(loadProgress(reopened.storageFor(a.id)).state.settings.pin,4);
  assert.equal(loadProgress(reopened.storageFor(b.id)).state.settings.pin,6);
});

test('a pupil pass is 128 random bits, can be entered in either case, and links only once per device', () => {
  const code = makePupilCode();
  assert.match(code,/^(?:[a-f0-9]{4}-){7}[a-f0-9]{4}$/);
  const pasted = code.toUpperCase().replaceAll('-',' ');
  assert.equal(normalisePupilCode(pasted),code);
  assert.throws(() => normalisePupilCode('abcd-not-valid'));
  const store = createPupilStore(new Device());
  assert.equal(store.findByCode(code),null);
  const child = store.create('Миша',{code:pasted});
  assert.deepEqual(store.findByCode(code),child);
  assert.deepEqual(store.create('Another label',{code}),child);
  assert.equal(store.list().length,1);
});

test('an unclaimed legacy save including its previous version is copied only with explicit consent', () => {
  const device = new Device();
  const state = loadProgress(device).state;
  state.settings.pin = 3;
  saveProgress(state,device);
  state.settings.pin = 5;
  saveProgress(state,device);
  const store = createPupilStore(device);
  const other = store.create('New pupil');
  assert.equal(store.hasLegacy(),true);
  assert.notEqual(loadProgress(store.storageFor(other.id)).state.settings.pin,5);
  const owner = store.create('Original pupil',{claimLegacy:true});
  const migrated = store.storageFor(owner.id);
  assert.equal(store.hasLegacy(),false);
  assert.equal(loadProgress(migrated).state.settings.pin,5);
  migrated.setItem('fieldwork-maths.progress.v1','unreadable');
  const recovered = loadProgress(migrated);
  assert.equal(recovered.state.settings.pin,3);
  assert.match(recovered.warning,/previous save/);
  const next = store.create('Next pupil',{claimLegacy:true});
  assert.notEqual(loadProgress(store.storageFor(next.id)).state.settings.pin,5);
  store.forget(owner.id);
  assert.equal(store.hasLegacy(),false);
  assert.equal(store.findByCode(owner.code),null);
  assert.throws(() => migrated.setItem('fieldwork-maths.progress.v1','{}'));
  assert.equal(store.list().length,2);
});

test('a failed migration can be retried and does not claim another pupil’s legacy save', () => {
  const device = new Device();
  const existing = loadProgress(device).state;
  existing.settings.pin = 6;
  saveProgress(existing,device);
  const store = createPupilStore(device);
  const write = device.setItem.bind(device);
  device.setItem = (key,value) => {
    if (key.includes('.entry.')) throw new Error('Storage full');
    write(key,value);
  };
  assert.throws(() => store.create('Jamie',{claimLegacy:true}),/full/);
  assert.equal(store.list().length,0);
  assert.equal(store.hasLegacy(),true);
  assert.equal(device.length,1);
  device.setItem = write;
  const child = store.create('Jamie',{claimLegacy:true});
  assert.equal(loadProgress(store.storageFor(child.id)).state.settings.pin,6);
});

test('a pupil save rejects a stale local writer while a different pupil can save independently', () => {
  const store = createPupilStore(new Device());
  const a = store.create('Ali');
  const b = store.create('Sasha');
  const aStorage = store.storageFor(a.id);
  const bStorage = store.storageFor(b.id);
  const first = loadProgress(aStorage).state;
  const stale = loadProgress(aStorage).state;
  const other = loadProgress(bStorage).state;
  first.settings.pace = 5;
  assert.equal(saveProgress(first,aStorage).ok,true);
  stale.settings.pace = 8;
  assert.equal(saveProgress(stale,aStorage).ok,false);
  assert.equal(saveProgress(other,bStorage).ok,true);
});

test('cloud metadata persists for each pupil and late acknowledgements cannot reduce its revision', () => {
  const store = createPupilStore(new Device());
  const a = store.create('A');
  const b = store.create('B');
  assert.deepEqual(store.getSync(a.id),{revision:0,base:null});
  store.setSync(a.id,{revision:2,base:'{"done":true}'});
  assert.throws(() => store.setSync(a.id,{revision:1,base:'older'}),/newer/);
  assert.throws(() => store.setSync(a.id,{revision:2,base:'different'}),/newer/);
  assert.throws(() => store.setSync(a.id,{revision:-1,base:'wrong'}));
  assert.deepEqual(store.getSync(a.id),{revision:2,base:'{"done":true}'});
  assert.deepEqual(store.getSync(b.id),{revision:0,base:null});
});

test('invalid names and unavailable browser storage are reported before a pupil is added', () => {
  const store = createPupilStore(new Device());
  for (const name of ['',null,'J\u0000oe','\u202eabc','N'.repeat(41)]) {
    assert.throws(() => store.create(name));
  }
  assert.equal(store.list().length,0);
  const denied = createPupilStore({get length() { throw new Error('Browser storage is unavailable.'); }});
  assert.throws(() => denied.list(), /unavailable/);
});
