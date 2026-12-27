import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import test from 'node:test';
import { prompts } from '../src/shared/diagnostics.js';
import { workflows } from '../src/shared/workflows.js';

const root = new URL('../.agents/skills/', import.meta.url);

test('Dev Studio has one workflow for every local skill', async () => {
  const folders = (await readdir(root, { withFileTypes: true }))
    .filter(entry => entry.isDirectory()).map(entry => entry.name);
  assert.deepEqual(workflows.map(w => w.id).sort(), folders.sort());
  for (const { id, title, task, needs, outcome } of workflows) {
    const file = await readFile(new URL(id + '/SKILL.md', root), 'utf8');
    const [, metadata, body] = file.split(/^---\r?$/m);
    assert(metadata?.split(/\r?\n/).includes('name: ' + id), id);
    assert(body?.trim(), id);
    for (const field of [title, task, needs, outcome]) assert(field?.trim(), id);
  }
});

test('Each MCP prompt resolves to a local workflow', () => {
  for (const [name, id] of Object.entries(prompts)) {
    assert(workflows.some(w => w.id === id), name + ' points to missing skill ' + id);
  }
});
