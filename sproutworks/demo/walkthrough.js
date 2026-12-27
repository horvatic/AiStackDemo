// Run inside the MCP container with "docker compose exec -T mcp npm run demo".
import { setTimeout as wait } from 'node:timers/promises';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const client = new Client({ name: 'sproutworks-walkthrough', version: '1.0.0' });
const endpoint = new URL(process.env.MCP_URL || 'http://127.0.0.1:5179/mcp');

async function call(name) {
  console.log('→', name);
  const result = await client.callTool({ name, arguments: {} });
  if (result.isError) throw new Error(result.content[0].text);
  return JSON.parse(result.content[0].text);
}

async function demonstrate() {
  const { tools } = await client.listTools();
  console.log('Discovered', tools.length, 'tools —', tools.map(t => t.name).join(', '));
  console.log('Watch Test explorer and Agent activity at http://127.0.0.1:5178/studio.html');

  const project = await call('project_map');
  console.log('Rules live in', project.engine, 'and checks in', project.checks);
  const stages = await call('level_catalog');
  console.log(stages.length, 'stages across', new Set(stages.map(s => s.region)).size, 'regions');
  await wait(3000); // Allow one Dev Studio refresh between steps.

  const checks = await call('audit_rules');
  console.log('Godot ran', checks.reduce((sum, c) => sum + c.cases, 0), 'isolated checks.');
  await wait(3000);

  const latest = await call('get_test_results');
  assert.deepEqual(latest, checks, 'The stored report differs from the fresh Godot run.');
  console.log('The latest report matches the fresh run. No player saves or boards were used.');
  const release = await call('get_release_readiness');
  console.log('Compare run #' + release.run.id + ' with Test explorer.');
  for (const gate of release.gates) console.log(gate.pass ? 'PASS' : 'REVIEW', gate.label);
  console.log('Still needs human review —', release.manual.join(', '));
  if (!release.automated) process.exitCode = 1;
}

try {
  await client.connect(new StreamableHTTPClientTransport(endpoint));
  await demonstrate();
} finally {
  await client.close();
}
