import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {webcrypto} from 'node:crypto';
import worker from '../backend/worker.js';
import {createCloudClient} from '../src/cloud.js';

if (!globalThis.crypto) Object.defineProperty(globalThis, 'crypto', {value:webcrypto});
const firstPass = 'b18d-36b9-7e5a-4f04-811e-a353-118f-fab9';
const otherPass = 'b18d-36b9-7e5a-4f04-811e-a353-118f-fab8';
const origin = 'https://classroom.example';
const endpoint = 'https://school-worker.example';
const data = {name:'Demo pupil', state:{route:'supercar', credits:4}};
const {DatabaseSync} = await import('node:sqlite').catch(() => ({}));

function databaseService(empty = false) {
  const db = new DatabaseSync(':memory:');
  if (!empty) db.exec(readFileSync(new URL('../backend/migrations/0001_profiles.sql', import.meta.url), 'utf8'));
  const env = {
    ALLOWED_ORIGINS:origin,
    REQUEST_LIMIT:{limit:async () => ({success:true})},
    CREATE_LIMIT:{limit:async () => ({success:true})},
    DB:{batch:async statements => {
      db.exec('BEGIN');
      try { for (const statement of statements) db.exec(statement.sql); db.exec('COMMIT'); }
      catch (error) {db.exec('ROLLBACK'); throw error;}
    }, prepare(sql) {
      if (/^(CREATE |INSERT OR IGNORE )/.test(sql)) return {sql};

      const statement = db.prepare(sql);
      return {first:async () => statement.get(), bind(...args) {
        return {first:async () => statement.get(...args),
          run:async () => ({meta:{changes:statement.run(...args).changes}})};
      }};
    }}
  };
  const captured = [];
  async function send(url, init) {
    captured.push({url, init});
    const headers = new Headers(init.headers);
    headers.set('Origin', origin);
    return worker.fetch(new Request(url, {...init, headers}), env);
  }
  return {db, env, captured, send, client:() => createCloudClient(endpoint, send)};
}

test('network payloads omit the pass and name, and the same pass decrypts on a fresh device', async () => {
  let document;
  let requestHeaders;
  const exchange = async (url, init) => {
    assert.equal(url, endpoint + '/v1/profile');
    requestHeaders = init.headers;
    if (init.method === 'PUT') {
      assert.equal(init.headers['If-Match'], '"0"');
      document = {revision:1, ...JSON.parse(init.body)};
      assert.ok(!init.body.includes('Demo pupil'));
      assert.ok(!init.body.includes(firstPass));
      return Response.json({revision:1}, {status:201});
    }
    return Response.json(document);
  };
  const first = createCloudClient(endpoint, exchange);
  await first.save(firstPass, 0, data);
  assert.ok(!requestHeaders.Authorization.includes(firstPass.replaceAll('-', '')));
  const second = createCloudClient(endpoint, exchange);
  assert.deepEqual(await second.load(firstPass.replaceAll('-', ' ').toUpperCase()), {revision:1, data});
  await assert.rejects(second.load(otherPass), {code:'invalid'});
  document.revision = 2;
  await assert.rejects(second.load(firstPass), {code:'invalid'});
  document.revision = 1;
  document.box = (document.box[0] === 'A' ? 'B' : 'A') + document.box.slice(1);
  await assert.rejects(second.load(firstPass), {code:'invalid'});
});

test('invalid endpoints, malformed passes, excess payload and network failure give actionable errors', async () => {
  assert.throws(() => createCloudClient('http://school.example'), {code:'unavailable'});
  assert.throws(() => createCloudClient('https://token@example.org'), {code:'unavailable'});
  const client = createCloudClient(endpoint, async () => {throw new Error('offline')});
  await assert.rejects(client.save('short', 0, data), {code:'invalid'});
  await assert.rejects(client.save(firstPass, 0, {name:'P', state:{large:'x'.repeat(132000)}}), {code:'too-large'});
  await assert.rejects(client.load(firstPass), {code:'network'});
});

test('independent devices share the cloud record and stale simultaneous writes never erase a save',
  {skip:!DatabaseSync && 'requires built-in SQLite on Node 22.13+'}, async () => {
  const service = databaseService();
  try {
    const a = service.client(), b = service.client();
    assert.equal(await a.load(firstPass), null);
    assert.deepEqual(await a.save(firstPass, 0, data), {revision:1});
    assert.deepEqual(await b.load(firstPass), {revision:1, data});
    assert.equal(await b.load(otherPass), null);
    const bData = {name:'Demo pupil', state:{route:'supercar', credits:5}};
    assert.deepEqual(await b.save(firstPass, 1, bData), {revision:2});
    await assert.rejects(a.save(firstPass, 1, data), {code:'conflict'});
    await assert.rejects(a.save(firstPass, 0, data), {code:'conflict'});
    assert.deepEqual(await a.load(firstPass), {revision:2, data:bData});
    const requestToken = service.captured.find(x => x.init.method === 'PUT').init.headers.Authorization.slice(7);
    const row = service.db.prepare('SELECT * FROM pupil_records').get();
    assert.ok(!JSON.stringify(row).includes('Demo pupil'));
    assert.ok(!JSON.stringify(row).includes(requestToken));
    assert.equal(Object.keys(row).sort().join(' '), 'box iv lookup revision');
    await assert.rejects(a.remove(firstPass, 1), {code:'conflict'});
    await b.remove(firstPass, 2);
    assert.equal(await a.load(firstPass), null);
  } finally {service.db.close();}
});

test('Worker disallows rosters, foreign web origins, missing auth and oversized bodies; creation caps spare existing pupils',
  {skip:!DatabaseSync && 'requires built-in SQLite on Node 22.13+'}, async () => {
  const service = databaseService();
  try {
    const raw = (path, method, headers, body) => worker.fetch(
      new Request(endpoint + path, {method, headers, body}), service.env);
    assert.equal((await raw('/v1/profiles','GET',{Origin:origin})).status, 404);
    assert.equal((await raw('/v1/profile','GET',{Origin:'https://other.example'})).status, 403);
    assert.equal((await raw('/v1/profile','GET',{Origin:origin})).status, 401);
    const preflight = await raw('/v1/profile','OPTIONS',{Origin:origin});
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), origin);
    await service.client().save(firstPass, 0, data);
    const headers = {...service.captured[0].init.headers, Origin:origin};
    assert.equal((await raw('/v1/profile','PUT',headers,'x'.repeat(180000))).status, 413);
    service.db.prepare("UPDATE creation_budget SET day = date('now'), total = 500").run();
    await assert.rejects(service.client().save(otherPass, 0, data), {code:'rate'});
    assert.deepEqual(await service.client().save(firstPass, 1, data), {revision:2});
    service.env.REQUEST_LIMIT.limit = async () => ({success:false});
    await assert.rejects(service.client().load(firstPass), {code:'rate'});
  } finally {service.db.close();}
});

test('dashboard Worker bootstraps an empty D1 binding and enforces minute limits without native rate bindings',
  {skip:!DatabaseSync && 'requires built-in SQLite on Node 22.13+'}, async () => {
  const service = databaseService(true);
  try {
    delete service.env.CREATE_LIMIT;
    delete service.env.REQUEST_LIMIT;
    await service.client().save(firstPass, 0, data);
    assert.deepEqual(await service.client().load(firstPass), {revision:1,data});
    assert.equal(service.db.prepare('SELECT COUNT(*) AS n FROM request_budget').get().n,2);
    service.db.exec('UPDATE request_budget SET total = 60 WHERE bucket >= 4096');
    await assert.rejects(service.client().save(otherPass, 0, data), {code:'rate'});
    service.db.exec('UPDATE request_budget SET minute = minute - 1');
    assert.deepEqual(await service.client().save(otherPass, 0, data), {revision:1});
    assert.equal(service.db.prepare('SELECT COUNT(*) AS n FROM request_budget').get().n,2);
    delete service.env.ALLOWED_ORIGINS;
    const allowed = await worker.fetch(new Request(endpoint+'/v1/profile',{
      method:'OPTIONS',headers:{Origin:'https://maximmikhasev-art.github.io'}}),service.env);
    assert.equal(allowed.status,204);
  } finally {service.db.close();}
});
