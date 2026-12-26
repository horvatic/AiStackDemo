import { resolve } from 'node:path';
import express from 'express';
import { ZodError } from 'zod';
import { checkDatabase } from './postgres.js';
import { todos } from './routes.js';

const root = resolve(import.meta.dirname, '../..');
const app = express();
app.use((req, res, next) => {
  if (!['127.0.0.1', 'localhost', 'web'].includes(req.hostname)) return res.sendStatus(403);
  if (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host)
    return res.sendStatus(403);
  res.set('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'; base-uri 'none'");
  next();
});
app.use(express.json({ limit: '8kb' }));
app.use(express.static(resolve(root, 'src/browser')));
app.get('/inter.woff2', (req, res) =>
  res.sendFile('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2', {
    root,
  }),
);
app.get('/icons.svg', (req, res) => res.sendFile('node_modules/lucide-static/sprite.svg', { root }));
app.get('/health', async (req, res) => {
  await checkDatabase();
  res.sendStatus(200);
});

app.use('/api/todos', todos);

app.use((error, req, res, next) => {
  if (error instanceof ZodError || error.status === 400 || error.status === 413) {
    return res.status(400).json({ error: 'Invalid task data. Check the fields and try again.' });
  }
  console.error(error);
  res.status(500).json({ error: 'Cannot access tasks right now.' });
});
app.listen(3000, '0.0.0.0');
