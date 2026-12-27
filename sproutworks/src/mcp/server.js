import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createMcpExpressApp } from '@modelcontextprotocol/sdk/server/express.js';
import { registerTools } from './tools.js';

const app = createMcpExpressApp({ allowedHosts: ['localhost', '127.0.0.1'] });
app.use((req, res, next) => {
  if (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host)
    return res.sendStatus(403);
  next();
});
app.get('/health', (req, res) => res.sendStatus(200));
app.post('/mcp', async (req, res) => {
  // Stateless HTTP gives each request its own MCP server and transport.
  const server = new McpServer({ name: 'sproutworks', version: '2.0.0' });
  registerTools(server);
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  res.on('close', () => server.close());
  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
});
app.all('/mcp', (req, res) => res.set('Allow', 'POST').sendStatus(405));
app.listen(Number(process.env.PORT || 5179), process.env.BIND_ADDRESS || '127.0.0.1');
