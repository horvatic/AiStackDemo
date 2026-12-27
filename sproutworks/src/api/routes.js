import express from 'express';
import { readFile } from 'node:fs/promises';
import { inspect, root } from './inspect.js';
import { architecture, assets, build, flags, project, release, render, rules } from './evidence.js';
import { latestReport, saveReport } from './postgres.js';
import { tools, resources, prompts } from '../shared/diagnostics.js';
import { workflows } from '../shared/workflows.js';

export async function diagnostics() {
  const router = express.Router();
  const guide = await readFile(root + 'AGENTS.md', 'utf8');
  const events = [];
  const errors = [];
  const inventory = await assets();
  let checkInFlight, captureInFlight;
  let frame = { status: 'Not captured' };

  // All browser and MCP clients share one snapshot and one rendering job.
  function runChecks() {
    checkInFlight ??= inspect().then(saveReport).finally(() => { checkInFlight = undefined; });
    return checkInFlight;
  }
  function capture() {
    captureInFlight ??= render().then(result => { frame = result; })
      .finally(() => { captureInFlight = undefined; });
    return captureInFlight;
  }
  function visual() {
    const { image, ...summary } = frame;
    return summary;
  }
  function failure(name) {
    errors.unshift({ name, time: new Date().toISOString(), message: 'Diagnostic failed. Check the web service logs.' });
    errors.length = Math.min(20, errors.length);
  }

  await runChecks();
  await capture().catch(() => failure('capture_test_scene'));

  // Only record known operation names. Never log user prompts, scores or arguments.
  const allowed = new Set([
    ...Object.keys(tools),
    ...Object.keys(resources).map(name => 'resource/' + name),
    ...Object.keys(prompts).map(name => 'prompt/' + name),
  ]);
  router.use((req, res, next) => {
    const tool = req.get('X-Sproutworks-Operation');
    if (allowed.has(tool)) {
      res.once('finish', () => {
        const result = res.statusCode >= 400 ? 'Failed' : 'Returned';
        events.unshift({ tool, result, time: new Date().toISOString() });
        events.length = Math.min(30, events.length);
      });
    }
    next();
  });

  router.get('/lab', async (_, res) => {
    const { id, checkedAt, report } = await latestReport();
    res.json({
      ...report, run: { id, checkedAt }, build, architecture, flags, workflows, activity: events, errors,
      inventory, visual: visual(), release: release(report, visual(), inventory), tools: Object.keys(tools),
    });
  });
  router.get('/project', (_, res) => res.json(project));
  router.get(['/architecture', '/decisions'], (_, res) => res.json(architecture));
  router.get('/rules', (_, res) => res.json(rules));
  router.get('/workflows', (_, res) => res.json(workflows));
  router.get('/guidance', (_, res) => res.json(guide));
  router.get('/prompts/:name', (req, res) => {
    const workflow = workflows.find(w => w.id === prompts[req.params.name]);
    if (!workflow) return res.sendStatus(404);
    res.json('Use $' + workflow.id + '. ' + workflow.task);
  });
  router.get('/levels', async (_, res) => res.json((await latestReport()).report.catalog));
  router.get('/levels/validation', async (_, res) => {
    const { report } = await latestReport();
    res.json({ stages: report.catalog.length, checks: report.audit });
  });
  router.post('/checks', async (_, res) => res.json((await runChecks()).report.audit));
  router.get('/checks/latest', async (_, res) => res.json((await latestReport()).report.audit));
  router.get('/build', async (_, res) => res.json({ ...build, godot: (await latestReport()).report.godot }));
  router.get('/errors', (_, res) => res.json(errors));
  router.get('/performance', async (_, res) => {
    const { metrics } = await inspect();
    res.json({ ...metrics, meanFrameMs: frame.meanFrameMs ?? null });
  });
  router.post('/captures', async (_, res) => {
    await capture();
    res.json({ visual: visual(), image: frame.image?.toString('base64') });
  });
  router.post('/comparisons', async (_, res) => {
    await capture();
    res.json(visual());
  });
  router.get('/frame.png', (_, res) => frame.image ? res.type('png').send(frame.image) : res.sendStatus(404));
  router.get('/assets', (_, res) => res.json(inventory));
  router.get('/features', (_, res) => res.json(flags));
  router.get('/release', async (_, res) => {
    const { id, checkedAt, report } = await latestReport();
    res.json({ run: { id, checkedAt }, ...release(report, visual(), inventory) });
  });
  router.use((err, req, res, next) => {
    console.error(err);
    failure(req.route?.path || 'diagnostics');
    res.status(500).json({ error: 'Diagnostic unavailable. Check the web service logs.' });
  });
  return router;
}
