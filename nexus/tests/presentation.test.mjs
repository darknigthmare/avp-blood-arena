import test from 'node:test'; import assert from 'node:assert/strict'; import { readdir, readFile } from 'node:fs/promises';
import { ACTIONS, UNITS, FACTIONS } from '../src/data.js';
import { CLIPS, CRAB, clipFor, named, blend } from '../src/anim.js';
import { hasSound } from '../src/audio.js';
import { LINES } from '../src/voice.js';
import * as C from '../src/career.js';
import { createMatch, starter } from '../src/engine.js';
const dir = new URL('../', import.meta.url);

test('chaque action possède un geste et un son, chaque clip reste borné', () => {
  for (const a of Object.keys(ACTIONS)) if (!['stand', 'exit', 'sentryfire'].includes(a)) assert.ok(hasSound(a), `son absent : ${a}`);
  for (const u of Object.values(UNITS)) for (const a of [...u.acts, 'strike', 'push', 'down', 'guard', 'pass', 'score']) { const c = clipFor({ ...u, look: u.key.split('_')[1] }, a); assert.ok(c?.k.length, `${u.key} ${a}`); }
  for (const [n, c] of Object.entries({ ...CLIPS, ...CRAB })) { assert.ok(c.d > .3 && c.d < 3, n); let t = 0; for (const [k, p] of c.k) { assert.ok(k >= t && k <= 1, `${n} : clés croissantes`); t = k; for (const v of Object.values(p).flat()) assert.ok(Number.isFinite(v) && Math.abs(v) < 6.3, n); } }
});
test('une pose part de la posture et y revient', () => {
  for (const [n, c] of Object.entries(CLIPS)) for (const k of [0, 1]) { const P = { A: [1, 2, 3], c: [.1, 0, 0], X: 0, Y: 0, Z: 0, w: .95 }, B = structuredClone(P); blend(P, c, k); for (const q in B) assert.deepEqual([P[q]].flat().map(v => +v.toFixed(6)), [B[q]].flat(), `${n} ${q}`); }
  assert.notEqual(named({ species: 'nacre' }, 'hitF'), named({ species: 'human' }, 'hitF'));
});
test('le commentaire ne contient que des champs connus', () => { for (const l of Object.values(LINES).flat()) { assert.ok(l.length < 80, l); for (const [, k] of l.matchAll(/\{(\w+)\}/g)) assert.ok('utfabls'.includes(k), l); } });
test('la liste hors ligne couvre tous les modules livrés', async () => {
  const sw = await readFile(new URL('sw.js', dir), 'utf8'), src = (await readdir(new URL('src/', dir))).filter(f => f !== 'dev.js'), ven = (await readdir(new URL('vendor/', dir), { recursive: true })).filter(f => f.endsWith('.js'));
  for (const f of [...src.map(f => `./src/${f}`), ...ven.map(f => `./vendor/${f}`)]) assert.ok(sw.includes(`'${f}'`), f); for (const [, f] of sw.matchAll(/'\.\/([^']+)'/g)) await readFile(new URL(f, dir));
});
test('carrière : reconversion, identité, forfait et anciennes sauvegardes', () => {
  const c = C.newCareer('hal', 'Test', 5, false, true); assert.ok(c.hard && c.iron); const r = c.roster[0]; while (c.roster.length < 9) c.roster.push({ ...r, uid: c.uid++, name: 'N' + c.uid, sk: [] });
  assert.ok(C.retire(c, r.uid, 'soin')); r.xp = 25; const care = C.careCost(c); assert.equal(C.retire(c, r.uid, 'soin'), null); assert.equal(C.careCost(c), care - 6); assert.equal(c.hall[0].name, r.name); assert.equal(c.roster.includes(r), false);
  assert.deepEqual(C.bio(c, c.roster[1]), C.bio(c, c.roster[1])); c.color = C.COLORS[3]; c.badge = C.EMBLEMS[1]; C.parseSave(JSON.stringify({ v: C.SAVE_V, career: c, forms: { hal: [[0, 3, 4]] } }));
  assert.throws(() => C.parseSave(JSON.stringify({ v: C.SAVE_V, career: { ...c, color: 'red;x' } }))); assert.throws(() => C.parseSave(JSON.stringify({ v: C.SAVE_V, forms: { hal: 'x' } })));
  const old = C.newCareer('nac', '', 9); for (const k of ['hist', 'hall', 'staff', 'iron']) delete old[k]; C.parseSave(JSON.stringify({ v: C.SAVE_V, career: old })); C.careCost(old); C.priceOf(old, 'nac_pagure'); C.bio(old, old.roster[0]);
  const m = C.myMatch(c), me = m.indexOf(0), s = createMatch(C.matchCfg(c, m)), z = C.forfeit(c, s, m); const cash = c.cash; C.closeDay(c, z, m, C.fixtures(c).filter(x => x !== m).map(x => [x, [0, 0]])); assert.ok(c.cash < cash); assert.equal(c.teams[0].l, 1); assert.equal(c.results[0].g[1 - me], 3); assert.ok(c.roster.every(r => !r.games));
});
test('la couleur de club ne change pas le match', () => { const cfg = { seed: 3, arena: 'dock', teams: ['hal', 'nac'].map(f => ({ fac: f, roster: starter(f) })) }, b = structuredClone(cfg); b.teams[0].color = '#ff7ab8'; assert.deepEqual(createMatch(cfg), createMatch(b)); assert.equal(FACTIONS.length, 9); });
