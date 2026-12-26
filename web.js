import express from 'express';
import pg from 'pg';
import { ZodError } from 'zod';
import { id, task, changes } from './schema.js';

const pool = new pg.Pool({ connectionTimeoutMillis: 3000 });
pool.on('error', console.error);
const app = express();
app.use((req, res, next) => {
  if (!['127.0.0.1', 'localhost', 'web'].includes(req.hostname)) return res.sendStatus(403);
  if (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host)
    return res.sendStatus(403);
  res.set('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'; base-uri 'none'");
  next();
});
app.use(express.json({ limit: '8kb' }));
app.use(express.static('public'));
app.get('/inter.woff2', (req, res) =>
  res.sendFile('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2', {
    root: import.meta.dirname,
  }),
);
app.get('/icons.svg', (req, res) =>
  res.sendFile('node_modules/lucide-static/sprite.svg', { root: import.meta.dirname }),
);
app.get('/health', async (req, res) => {
  await pool.query('SELECT id FROM todos LIMIT 0');
  res.sendStatus(200);
});

app.get('/api/todos', async (req, res) => {
  const result = await pool.query('SELECT * FROM todos ORDER BY completed, id DESC');
  res.json(result.rows);
});
app.post('/api/todos', async (req, res) => {
  const { title, category, priority } = task.parse(req.body);
  const result = await pool.query(
    'INSERT INTO todos (title, category, priority) VALUES ($1, $2, $3) RETURNING *',
    [title, category, priority],
  );
  res.status(201).json(result.rows[0]);
});
app.patch('/api/todos/:id', async (req, res) => {
  const todoId = id.parse(Number(req.params.id));
  const patch = changes.parse(req.body);
  if (!Object.keys(patch).length) return res.status(400).json({ error: 'Provide a field to change.' });
  const result = await pool.query(
    `UPDATE todos SET title = COALESCE($2, title), category = COALESCE($3, category),
      priority = COALESCE($4, priority), completed = COALESCE($5, completed)
     WHERE id = $1 RETURNING *`,
    [todoId, patch.title, patch.category, patch.priority, patch.completed],
  );
  sendTask(res, result);
});
app.delete('/api/todos/:id', async (req, res) => {
  const result = await pool.query('DELETE FROM todos WHERE id = $1 RETURNING *', [
    id.parse(Number(req.params.id)),
  ]);
  sendTask(res, result);
});
function sendTask(res, { rows }) {
  if (!rows.length) return res.status(404).json({ error: 'Task no longer exists.' });
  res.json(rows[0]);
}
app.use((error, req, res, next) => {
  if (error instanceof ZodError || error.status === 400 || error.status === 413) {
    return res.status(400).json({ error: 'Invalid task data. Check the fields and try again.' });
  }
  console.error(error);
  res.status(500).json({ error: 'Cannot access tasks right now.' });
});
app.listen(3000, '0.0.0.0');
