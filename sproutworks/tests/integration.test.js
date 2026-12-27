import test from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { tools, prompts, resources } from '../src/shared/diagnostics.js';
import { workflows } from '../src/shared/workflows.js';

const api = process.env.API_URL || 'http://127.0.0.1:5178';
const endpoint = new URL(process.env.MCP_URL || 'http://127.0.0.1:5179/mcp');

async function read(path) {
  const response = await fetch(api + path);
  assert.equal(response.status, 200, path);
  return response;
}

test('Web serves the Godot game, loader, WebAssembly and project data', async () => {
  const home = await read('/');
  assert.equal(home.redirected, false, 'Expected the game at /, not a redirect to Dev Studio');
  const html = await home.text();
  assert.match(html, /<canvas id="canvas"/);
  assert.match(html, /<script src="index\.js"/);
  const loader = await read('/index.js');
  assert.match(loader.headers.get('content-type'), /javascript/);
  assert((await loader.text()).length > 0);

  // Check the file signatures without fetching the full engine on every test.
  for (const [path, signature] of [['/index.wasm', '\0asm'], ['/index.pck', 'GDPC']]) {
    const response = await fetch(api + path, { headers: { Range: 'bytes=0-3' } });
    assert.equal(response.status, 206, path);
    if (path.endsWith('.wasm')) assert.equal(response.headers.get('content-type'), 'application/wasm');
    assert.equal(await response.text(), signature, path);
  }
});

test('Web and MCP have independent routes', async () => {
  await read('/health');
  await read('/studio.html');
  await read('/guide');
  assert.equal((await fetch(api + '/mcp')).status, 404);
  assert.equal((await fetch(endpoint)).status, 405);
  assert.equal((await fetch(new URL('/api/lab', endpoint))).status, 404);
});

test('Sproutworks diagnostics through the running MCP server', async t => {
  const client = new Client({ name: 'sproutworks-test', version: '2.0.0' });
  t.after(() => client.close());
  await client.connect(new StreamableHTTPClientTransport(endpoint));
  const { tools: list } = await client.listTools();
  assert.deepEqual(list.map(t => t.name).sort(), Object.keys(tools).sort());
  const before = await (await read('/api/lab')).json();
  const values = {};

  for (const tool of list) {
    assert.equal(tool.annotations.readOnlyHint, true);
    assert.equal(tool.annotations.destructiveHint, false);
    assert.deepEqual(Object.keys(tool.inputSchema.properties), []);
    const response = await client.callTool({ name: tool.name, arguments: {} });
    assert(!response.isError, response.content[0].text);
    values[tool.name] = JSON.parse(response.content[0].text);
    if (tool.name === 'capture_test_scene') {
      assert.equal(response.content[1].mimeType, 'image/png');
      assert.equal(response.content[1].data, Buffer.from(await (await read('/api/frame.png')).arrayBuffer()).toString('base64'));
    }
  }

  await t.test('The browser sees the run that MCP triggered', async () => {
    const lab = await (await read('/api/lab')).json();
    assert(lab.run.id > before.run.id);
    assert.deepEqual(lab.run, values.get_release_readiness.run);
    assert.deepEqual(lab.audit, values.audit_rules);
    assert.deepEqual(lab.audit, values.get_test_results);
    assert.deepEqual(lab.audit, await (await read('/api/checks/latest')).json());
    assert.deepEqual(lab.architecture, values.get_architecture_decisions);
    assert(lab.activity.some(a => a.tool === 'audit_rules' && a.result === 'Returned'));
    assert.equal(lab.release.automated, true);
  });

  await t.test('A browser check is visible to MCP without a game session', async () => {
    const response = await fetch(api + '/api/checks', { method: 'POST' });
    assert.equal(response.status, 200);
    const result = await client.callTool({ name: 'get_test_results', arguments: {} });
    assert.deepEqual(JSON.parse(result.content[0].text), await response.json());
    const updated = await client.callTool({ name: 'get_release_readiness', arguments: {} });
    assert(JSON.parse(updated.content[0].text).run.id > values.get_release_readiness.run.id);
  });

  await t.test('Campaign, save migration, settings, mechanics and visual reference', () => {
    assert.equal(values.level_catalog.length, 70);
    assert.equal(new Set(values.level_catalog.map(l => l.region)).size, 7);
    assert.equal(values.read_rules.language, 'English only');
    assert.equal(values.project_map.engine, 'game/flow.gd');
    assert.deepEqual(values.audit_rules.filter(c => c.failures), []);
    assert(values.audit_rules.some(c => c.cases === 1024));
    assert.equal(values.get_performance_metrics.samples, 1000);
    assert.deepEqual(values.validate_assets.missing, []);
    assert.equal(values.compare_screenshots.changedPixels, 0);
  });

  await t.test('Resources, prompts and linked skills', async () => {
    const available = (await client.listResources()).resources;
    assert.equal(available.length, Object.keys(resources).length);
    for (const { uri } of available) assert((await client.readResource({ uri })).contents[0].text);
    const templates = (await client.listPrompts()).prompts;
    assert.equal(templates.length, Object.keys(prompts).length);
    assert.deepEqual(await (await read('/api/workflows')).json(), workflows);
    for (const { name } of templates) {
      const skill = workflows.find(w => w.id === prompts[name]);
      const message = (await client.getPrompt({ name })).messages[0].content.text;
      assert.equal(message, 'Use $' + skill.id + '. ' + skill.task);
    }
    assert.equal(workflows[0].id, 'garden-orientation');
    for (const w of workflows) {
      const skill = await (await read('/skills/' + w.id)).text();
      assert(skill.includes('name: ' + w.id + '\n'));
    }
  });
});
