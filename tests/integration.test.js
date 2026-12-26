import test from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const api = (process.env.API_URL || 'http://127.0.0.1:3000') + '/api/todos';
const endpoint = process.env.MCP_URL || 'http://127.0.0.1:3001/mcp';

test('MCP and web clients share the same tasks', async (t) => {
  const client = new Client({ name: 'daymark-test', version: '1.0.0' });
  await client.connect(new StreamableHTTPClientTransport(new URL(endpoint)));
  t.after(() => client.close());
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((tool) => tool.name).sort(), [
    'create_todo',
    'delete_todo',
    'list_todos',
    'update_todo',
  ]);
  async function call(name, args = {}) {
    const result = await client.callTool({ name, arguments: args });
    assert.ok(!result.isError, result.content[0].text);
    return JSON.parse(result.content[0].text);
  }
  const task = await call('create_todo', { title: 'Test run', priority: 'High', category: 'Work' });
  const { id } = task;
  t.after(() => fetch(api + '/' + id, { method: 'DELETE' }));
  const tasks = await (await fetch(api)).json();
  assert.deepEqual(
    tasks.find((row) => row.id === id),
    task,
  );
  const completed = await call('update_todo', { id, completed: true });
  assert.deepEqual(completed, { ...task, completed: true });
  const edited = await fetch(api + '/' + id, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ title: '  Revised  ', completed: false }),
  });
  assert.equal(edited.status, 200);
  assert.deepEqual(
    (await call('list_todos')).find((row) => row.id === id),
    { ...task, title: 'Revised' },
  );
  await call('delete_todo', { id });
  assert.ok(!(await (await fetch(api)).json()).some((row) => row.id === id));
  const missing = await client.callTool({ name: 'update_todo', arguments: { id, completed: true } });
  assert.equal(missing.isError, true);
});

test('invalid titles and unknown fields are rejected', async () => {
  for (const data of [{ title: '  ' }, { title: 'x'.repeat(181) }, { title: 'x', extra: 1 }]) {
    const response = await fetch(api, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(data),
    });
    assert.equal(response.status, 400);
  }
});

test('the web service serves the browser entry point and its modules', async () => {
  for (const path of [
    '/',
    '/app.js',
    '/task-list.js',
    '/dialogs.js',
    '/style.css',
    '/icons.svg',
    '/inter.woff2',
  ]) {
    const response = await fetch(new URL(path, api));
    assert.equal(response.status, 200, path);
    assert.ok((await response.arrayBuffer()).byteLength > 0, path);
  }
});
