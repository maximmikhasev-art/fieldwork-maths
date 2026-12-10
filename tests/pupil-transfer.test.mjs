import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { consumePupilTransfer, makePupilTransfer } from '../src/pupil-transfer.js';

const site = 'https://maximmikhasev-art.github.io/fieldwork-maths/';
const code = '0123-4567-89ab-cdef-fedc-ba98-7654-3210';
const compact = code.replaceAll('-', '');
const transfer = site + '#/link-pupil/' + compact;

test('a private camera link contains no pass in its server request or asset URLs', () => {
  const {url, image} = makePupilTransfer(code, {href: site + '?release=qa#/pupil'});
  assert.equal(url, transfer);
  const httpRequest = new URL(url);
  httpRequest.hash = '';
  assert.equal(httpRequest.href, site);
  assert.ok(image.startsWith('data:image/svg+xml,'));
  const svg = decodeURIComponent(image.split(',').slice(1).join(','));
  assert.match(svg, /fill="white"/);
  assert.match(svg, /fill="black"/);
  assert.match(svg, /shape-rendering="crispEdges"/);
  assert.doesNotMatch(svg, /<image|<script|href=|pass=|01234567/);
  // Pixel matrix for this URL independently read with ZBar. This also fixes
  // the 4-module white border and a complete symbol in the rendered data URI.
  const black = [...svg.matchAll(/M(\d+),(\d+)l4,0/g)].map(match => match[1] + ',' + match[2]).join(';');
  assert.equal(createHash('sha256').update(black).digest('hex'), 'b46fea6755fb1914e505584a0ec2529da87fb6a033b1a3c939725feab0efa6b9');
});

test('opening a pass removes it before returning it for the pupil to confirm', () => {
  const changes = [];
  const history = {replaceState(...args) { changes.push(args); }};
  assert.equal(consumePupilTransfer({href:transfer},history), code);
  assert.deepEqual(changes, [[null,'','/fieldwork-maths/']]);
  assert.equal(consumePupilTransfer({href:site + '#/workshop'},history), null);
  assert.equal(changes.length, 1);
});

test('only the official site can link a pass and malformed fragments are scrubbed', () => {
  const changes = [];
  const history = {replaceState(...args) { changes.push(args); }};
  const unofficial = [site.replace('https:', 'http:'), site.replace('maximmikhasev-art','someone'),site.replace('fieldwork-maths', 'another-app')];
  for (const url of unofficial) {
    assert.throws(() => makePupilTransfer(code, {href:url}));
    assert.equal(consumePupilTransfer({href:url + '#/link-pupil/' + compact},history),null);
  }
  assert.equal(consumePupilTransfer({href:transfer + '/broken'},history),null);
  assert.equal(changes.length,4);
  assert.throws(() => makePupilTransfer('short', {href:site}));
  assert.equal(makePupilTransfer(code, {href:site + 'index.html'}).url, transfer);
});

test('restricted browsers discard an incoming pass via a clean navigation', () => {
  const changes = [];
  const location = {href:transfer,replace(path){changes.push(path);}};
  assert.equal(consumePupilTransfer(location, {replaceState(){throw new Error('blocked');}}), null);
  assert.deepEqual(changes, ['/fieldwork-maths/']);
});
