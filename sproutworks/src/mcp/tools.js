import { tools, resources, prompts } from '../shared/diagnostics.js';
import { workflows } from '../shared/workflows.js';

const api = new URL('/api/', process.env.API_URL || 'http://127.0.0.1:5178');

async function request(operation, path, method = 'GET') {
  const response = await fetch(new URL(path.slice(1), api), {
    method,
    headers: { 'X-Sproutworks-Operation': operation },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error('Web API returned ' + response.status);
  return response.json();
}

export function registerTools(server) {
  for (const [name, [description, method, path]] of Object.entries(tools)) {
    server.registerTool(name, {
      description, inputSchema: {},
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    }, async () => {
      try {
        const data = await request(name, path, method);
        const value = name === 'capture_test_scene' ? data.visual : data;
        const content = [{ type: 'text', text: JSON.stringify(value) }];
        if (name === 'capture_test_scene' && data.image) {
          content.push({ type: 'image', mimeType: 'image/png', data: data.image });
        }
        return { content };
      } catch {
        return { isError: true, content: [{ type: 'text', text: 'Diagnostic unavailable. Check web and database health.' }] };
      }
    });
  }
  for (const [name, path] of Object.entries(resources)) {
    const mimeType = name === 'guidance' ? 'text/markdown' : 'application/json';
    server.registerResource(name, 'sproutworks://project/' + name, { mimeType }, async uri => {
      const value = await request('resource/' + name, path);
      return { contents: [{ uri: uri.href, mimeType, text: name === 'guidance' ? value : JSON.stringify(value) }] };
    });
  }
  for (const [name, id] of Object.entries(prompts)) {
    const workflow = workflows.find(w => w.id === id);
    server.registerPrompt(name, { description: workflow.title }, async () => {
      const text = await request('prompt/' + name, '/prompts/' + name);
      return { messages: [{ role: 'user', content: { type: 'text', text } }] };
    });
  }
}
