// Run inside the MCP container with "docker compose exec -T mcp npm run demo".
import { setTimeout as wait } from 'node:timers/promises';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const client = new Client({ name: 'daymark-walkthrough', version: '1.0.0' });
const endpoint = new URL(process.env.MCP_URL || 'http://127.0.0.1:3001/mcp');

async function call(name, args = {}) {
  console.log('→', name, JSON.stringify(args));
  const result = await client.callTool({ name, arguments: args });
  const text = result.content[0].text;
  if (result.isError) throw new Error(text);
  return JSON.parse(text);
}

async function demonstrate() {
  const { tools } = await client.listTools();
  console.log('Discovered tools:', tools.map((tool) => tool.name).join(', '));
  console.log('Watch the All tab at http://127.0.0.1:3000 while this runs.');

  const { id } = await call('create_todo', {
    title: 'Demo · Send the trip itinerary',
    category: 'Personal',
    priority: 'High',
  });

  try {
    // Leave time for the browser's three-second refresh between changes.
    const tasks = await call('list_todos');
    const created = tasks.find((task) => task.id === id);
    if (!created) throw new Error('The new task was missing from the list.');
    console.log('Active task:', created);
    await wait(5000);

    const completed = await call('update_todo', { id, completed: true });
    console.log('Completed task:', completed);
    await wait(5000);
  } finally {
    // Clean up only the row this run created, even if another task has the same title.
    await call('delete_todo', { id });
    console.log('Removed demo task #' + id);
  }
}

try {
  await client.connect(new StreamableHTTPClientTransport(endpoint));
  await demonstrate();
} finally {
  await client.close();
}
