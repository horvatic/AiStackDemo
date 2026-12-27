import express from 'express';
import { readFile } from 'node:fs/promises';
import { root } from './inspect.js';
import { build } from './evidence.js';
import { checkDatabase } from './postgres.js';
import { diagnostics } from './routes.js';
import { scores } from './scores.js';
import { workflows } from '../shared/workflows.js';

const app = express();
app.use((req, res, next) => {
  if (!['127.0.0.1', 'localhost', 'web'].includes(req.hostname)) return res.sendStatus(403);
  if (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host) return res.sendStatus(403);
  res.set('Cache-Control', 'no-store');
  next();
});

app.get('/health', async (_, res) => {
  await checkDatabase();
  res.sendStatus(200);
});
app.use('/api', await diagnostics());
scores(app, process.env.SCORE_DIR);
app.get('/reference.png', (_, res) => res.sendFile(build.web ? '/app/reference.png' : root + 'docs/greenhouse.png'));
app.get('/guide', (_, res) => res.type('text/plain').sendFile(root + 'AGENTS.md'));
for (const { id } of workflows) {
  const text = await readFile(root + '.agents/skills/' + id + '/SKILL.md', 'utf8');
  app.get('/skills/' + id, (_, res) => res.type('text/plain').send(text));
}
app.use(express.static(root + 'src/browser'));
app.use(express.static(root + 'web'));
app.get('/', (_, res) => res.redirect('/studio.html'));
app.listen(Number(process.env.PORT || 5178), process.env.BIND_ADDRESS || '127.0.0.1');
