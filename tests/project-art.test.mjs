import test from 'node:test';
import assert from 'node:assert/strict';
import {getProjectArt} from '../src/project-art.js';
import {projects} from '../src/projects.js';

test('each engineering plate has a still image and its own accessible description', () => {
  const labels = new Set();
  for (const project of projects) {
    for (let stage = 0; stage <= project.stages.length; stage++) {
      const svg = getProjectArt(project.id, stage);
      assert.match(svg, /viewBox="0 0 600 260"/);
      assert.match(svg, /role="img"/);
      assert.match(svg, /<path /);
      const label = svg.match(/aria-label="([^"]+)"/)?.[1];
      assert.ok(label, project.id+' stage '+stage);
      assert.ok(!labels.has(label));
      labels.add(label);
    }
  }
  assert.equal(labels.size, 30);
});

test('repeated drawings resolve each paint reference inside their own SVG', () => {
  const pageIds = new Set();
  for (let copy = 0; copy < 2; copy++) {
    for (const project of projects) {
      for (let stage = 0; stage <= project.stages.length; stage++) {
        const svg = getProjectArt(project.id, stage);
        const ownIds = new Set();
        for (const [,id] of svg.matchAll(/\bid="([^"]+)"/g)) {
          assert.ok(!pageIds.has(id), 'Duplicate drawing ID '+id);
          pageIds.add(id);
          ownIds.add(id);
        }
        for (const [,id] of svg.matchAll(/url\(#([^)]+)\)/g)) {
          assert.ok(ownIds.has(id), 'Missing local definition '+id);
        }
      }
    }
  }
});
