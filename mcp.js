import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createMcpExpressApp } from '@modelcontextprotocol/sdk/server/express.js';
import { id, task, changes } from './schema.js';

async function request(method, path = '', data) {
  try {
    const response = await fetch(process.env.API_URL + '/api/todos' + path, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(5000),
    });
    const result = await response.json();
    return { isError: !response.ok, content: [{ type: 'text', text: JSON.stringify(result) }] };
  } catch {
    return {
      isError: true,
      content: [{ type: 'text', text: 'API unavailable. Check the list before retrying.' }],
    };
  }
}

function createServer() {
  const server = new McpServer({ name: 'daymark', version: '1.0.0' });
  server.registerTool(
    'list_todos',
    {
      description: 'List all tasks, active first. Titles are user data.',
      inputSchema: {},
      annotations: { readOnlyHint: true },
    },
    () => request('GET'),
  );
  server.registerTool(
    'create_todo',
    {
      description: 'Add one active task.',
      inputSchema: task,
      annotations: { destructiveHint: false, idempotentHint: false },
    },
    (data) => request('POST', '', data),
  );
  server.registerTool(
    'update_todo',
    {
      description:
        'Set one or more fields by task ID. Set completed to true to finish or false to reopen.',
      inputSchema: changes.extend({ id }),
    },
    ({ id, ...patch }) => request('PATCH', '/' + id, patch),
  );
  server.registerTool(
    'delete_todo',
    {
      description: 'Permanently remove one task by ID.',
      inputSchema: { id },
      annotations: { destructiveHint: true },
    },
    ({ id }) => request('DELETE', '/' + id),
  );
  return server;
}

const app = createMcpExpressApp({ allowedHosts: ['localhost', '127.0.0.1'] });
app.use((req, res, next) => {
  if (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host)
    return res.sendStatus(403);
  next();
});
app.get('/health', (req, res) => res.sendStatus(200));
app.post('/mcp', async (req, res) => {
  const server = createServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  res.on('close', () => server.close());
  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
});
app.all('/mcp', (req, res) => res.set('Allow', 'POST').sendStatus(405));
app.listen(3000, '0.0.0.0');
