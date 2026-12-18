#!/usr/bin/env node
// lite (the light run): --lite is sugar for the lightest useful check: two widths (1440,390), --quick, no sweep, no
// narrow pass, and no module but the page's own pixel checks (visuals, address); every skipped check is named in the
// report as not checked. An explicit --widths still wins over the preset.
//   TASTE_SKILL_TMP=<dir> node tests/lite.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck } from './run-check.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = path.join(ROOT, 'skills', 'taste-skill');
const ok = (m) => console.log('ok - ' + m);
const tmp = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'lite-'));

const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="page-type" content="service"><title>Tern: a bike repair shop in Leeds</title><style>
  body{margin:0;font:18px/1.5 system-ui;color:#1d1b18;background:#f3f1ec}
  .wrap{max-width:1200px;margin:0 auto;padding:0 80px} main>section{padding:128px 0}
  h1{font-size:56px;margin:0 0 24px} h2{font-size:44px;margin:0 0 20px} header nav{display:flex;gap:24px;padding:24px 0}
  header a{color:#1d1b18}
</style></head><body>
<header><div class="wrap"><nav><a href="#hero">Tern</a><a href="#book">Book a repair</a></nav></div></header>
<main>
<section id="hero"><div class="wrap"><h1>Bikes fixed in a day</h1><p>Gears, brakes and wheels, repaired in Meanwood, Leeds.</p><p><a href="#book">Book a repair</a></p></div></section>
<section id="book"><div class="wrap"><h2>Drop it in, pick it up</h2><p>Bring the bike before eleven and we call you when it is ready.</p></div></section>
</main>
<footer><div class="wrap"><p>Tern, Meanwood, Leeds</p></div></footer>
</body></html>`;
fs.writeFileSync(path.join(tmp, 'index.html'), page);

const run = async (name, extra) => {
  const dir = path.join(tmp, name); fs.mkdirSync(dir);
  const r = await runCheck([path.join(SKILL, 'scripts', 'consistency.mjs'), path.join(tmp, 'index.html'), '--lite', ...extra, '--json',
    '--profile', path.join(dir, 'prof'), '--out', path.join(dir, 'out')], tmp, 480000);
  if (r.timedOut || ![0, 1].includes(r.status)) throw new Error(name + ': ' + String(r.error || r.stderr).slice(0, 600));
  return JSON.parse(r.stdout.slice(r.stdout.indexOf('{')));
};

const help = await runCheck([path.join(SKILL, 'scripts', 'consistency.mjs'), '--help'], ROOT, 60000);
assert.equal(help.status, 0, String(help.stderr).slice(0, 300));
assert.match(help.stdout, /--lite/, 'the help names --lite');

const light = await run('light', []);
assert.deepEqual(light.widths.map((w) => w.width), [1440, 390], '--lite walks two widths: the desktop and the phone');
const nc = (light.notChecked || []).join('\n');
for (const id of ['hero-screen (--no-rhythm)', 'heading-lines (--no-rules)', 'motion-missing (--no-motion)', 'hairline-heavy (--no-finish)', 'hidden-content (--no-hidden)'])
  assert(nc.includes(id), 'notChecked names ' + id);
const widths = new Set(light.widths.flatMap((w) => w.findings.map((f) => f.width || w.width)));
assert([...widths].every((w) => w === 1440 || w === 390), 'no finding at a sweep width: ' + [...widths].join(','));

const chosen = await run('chosen', ['--widths', '768']);
assert.deepEqual(chosen.widths.map((w) => w.width), [768], 'an explicit --widths wins over the preset');
ok('--lite: two widths, the extra modules named as not checked, and --widths still wins');
fs.rmSync(tmp, { recursive: true, force: true });
