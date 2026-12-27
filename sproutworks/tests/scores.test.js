import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import express from 'express';
import { scores } from '../src/api/scores.js';

test('Opt-in standings keep the best entry per player in an isolated fixture', async t => {
  const app = express();
  scores(app);
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const url = 'http://127.0.0.1:' + server.address().port + '/scores';
  const day = new Date().toISOString().slice(0, 10);
  const post = (name, turns) => fetch(url, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name, turns, day }),
  });
  assert.equal((await post('Oak', 0)).status, 400);
  await post('Oak', 19);
  await post('Oak', 26);
  await post('Birch', 13);
  assert.deepEqual(await (await fetch(url)).json(), [{ name: 'Birch', turns: 13 }, { name: 'Oak', turns: 19 }]);
});
