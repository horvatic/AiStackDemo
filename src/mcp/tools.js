import { newTodo, todoChanges, todoId } from '../shared/todo-schema.js';

export function registerTodoTools(server) {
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
      inputSchema: newTodo,
      annotations: { destructiveHint: false, idempotentHint: false },
    },
    (data) => request('POST', '', data),
  );
  server.registerTool(
    'update_todo',
    {
      description:
        'Set one or more fields by task ID. Set completed to true to finish or false to reopen.',
      inputSchema: todoChanges.extend({ id: todoId }),
    },
    ({ id, ...patch }) => request('PATCH', '/' + id, patch),
  );
  server.registerTool(
    'delete_todo',
    {
      description: 'Permanently remove one task by ID.',
      inputSchema: { id: todoId },
      annotations: { destructiveHint: true },
    },
    ({ id }) => request('DELETE', '/' + id),
  );
}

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
