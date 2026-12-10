import test from 'node:test';
import assert from 'node:assert/strict';
import { createPupilSync } from '../src/pupil-sync.js';

function server() {
  let record=null;
  return {
    async load(){return structuredClone(record);},
    async save(pass,expected,data){
      if ((record?.revision||0)!==expected)throw Object.assign(new Error(),{code:'conflict'});
      record={revision:expected+1,data:structuredClone(data)};return {revision:record.revision};
    }
  };
}
function device(client) {
  let state={steps:0},meta={revision:0,base:null},phase;
  const local={
    client,pass:'test',name:'River',read:()=>JSON.stringify(state),
    apply:json=>{state=JSON.parse(json);},normalise:JSON.stringify,metadata:()=>({...meta}),
    acknowledge:next=>{meta=next;},report:value=>{phase=value;}
  };
  const sync = createPupilSync(local);
  return {sync,get state(){return state;},get meta(){return meta;},get phase(){return phase;},
    pair(remote){state=structuredClone(remote.data.state);meta={revision:remote.revision,base:JSON.stringify(state)};}};
}
test('fresh device pairs, resumes and receives changes without overwriting either history',async()=>{
  const api=server(),a=device(api),b=device(api);
  a.state.steps=4;await a.sync.refresh();
  b.pair(await api.load());b.state.steps=5;await b.sync.refresh();
  await a.sync.refresh();
  assert.equal(a.phase,'saved');assert.deepEqual(a.state,{steps:5});assert.equal(a.meta.revision,2);
});
test('competing offline changes preserve both snapshots until pupil chooses the version',async()=>{
  const api=server(),a=device(api),b=device(api);
  await a.sync.refresh();b.pair(await api.load());
  a.state.steps=5;b.state.steps=7;await a.sync.refresh();await b.sync.refresh();
  assert.equal(b.phase,'conflict');assert.equal(b.state.steps,7);assert.equal((await api.load()).data.state.steps,5);
  await b.sync.resolve('device');assert.equal((await api.load()).data.state.steps,7);
  a.state.steps=9;await a.sync.refresh();assert.equal(a.phase,'conflict');
  await a.sync.resolve('online');assert.equal(a.state.steps,7);assert.equal(a.phase,'saved');
});
test('conflict choice is bound to the exact online version the pupil selected',async()=>{
  const api=server(),a=device(api),b=device(api);
  await a.sync.refresh();b.pair(await api.load());
  a.state.steps=1;b.state.steps=2;await a.sync.refresh();await b.sync.refresh();
  a.state.steps=3;await a.sync.refresh();await b.sync.resolve('device');
  assert.equal(b.phase,'conflict');assert.equal(b.state.steps,2);assert.equal((await api.load()).data.state.steps,3);
});
test('a write acknowledged by the service but missed by the tablet can be retried safely',async()=>{
  const api=server(),bad={...api,async save(...args){await api.save(...args);throw Object.assign(new Error(),{code:'network'});}},a=device(bad);
  a.state.steps=5;await a.sync.refresh();
  assert.equal(a.phase,'error');assert.equal(a.meta.revision,0);
  await a.sync.refresh();assert.equal(a.phase,'saved');assert.equal(a.meta.revision,1);
});
test('edits made during an upload are saved as the next revision',async()=>{
  const api=server();let resume,started,start;
  started=new Promise(resolve=>{start=resolve;});
  let first=true;
  const result={...api,async save(...args){
    if(first){first=false;start();await new Promise(resolve=>{resume=resolve;});}
    return api.save(...args);
  }};
  const a=device(result);a.state.steps=1;const task=a.sync.refresh();await started;
  a.state.steps=2;resume();await task;assert.equal(a.meta.revision,2);assert.equal((await api.load()).data.state.steps,2);
});
test('deleted or unavailable online profile is not silently recreated from a stale device',async()=>{
  const api=server(),a=device(api);a.pair({revision:3,data:{state:{steps:2}}});
  await a.sync.refresh();assert.equal(a.phase,'error');assert.equal(await api.load(),null);
});
