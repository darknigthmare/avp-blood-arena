import test from 'node:test'; import A from 'node:assert/strict';
import { ranked, memory, clean, CLOCK, gain } from '../server/ranked.js'; import { serve } from '../server/node.mjs';
import * as E from '../src/engine.js'; import { think } from '../src/ai.js';
const kit = () => { let T = 1e12; const store = memory(), h = ranked({ store, now: () => T, hold: 0, step: 0, sleep: async () => {} }), call = async (op, q = {}) => { const { status, body } = await h({ op, ...q }); return { status, ...body }; }; return { store, call, tick: s => { T += s * 1000; } }; };
const duel = async (k, fa = 'uscm', fb = 'hive') => { const j = await Promise.all(['Ada', 'Bishop'].map(name => k.call('join', { name }))), id = j.map(x => ({ id: x.me.id, token: x.token })); A.ok((await k.call('seek', { ...id[0], fac: fa })).wait != null); const m = (await k.call('seek', { ...id[1], fac: fb })).m; A.equal((await k.call('seek', { ...id[0], fac: fa })).m, m); return { id, m }; };
test('classé : le serveur joue un match entier, note les deux comptes une fois et livre une archive rejouable', async () => {
  const k = kit(), { id, m } = await duel(k), v = await Promise.all(id.map(q => k.call('state', { ...q, m, n: -1 }))); let n = 0, end = null; A.deepEqual(v.map(x => x.me).sort(), [0, 1]); const seat = i => id[v.findIndex(x => x.me === i)];
  while (!end) { const s = (await k.call('state', { ...id[0], m, n: -1 })).s; A.equal(s.rng, 0); A.equal(s.seed, 0); const t = s.phase === 'setup' ? (s.ready[0] ? 1 : 0) : s.turn, r = await k.call('play', { ...seat(t), m, n, c: think(E.adopt({}, s), 0) }); A.equal(r.ok, true, r.why); A.ok(r.log.every(x => x.c?.r === undefined)); k.tick(1); n = r.n; if (r.done) end = r; else A.equal(r.tape, undefined); }
  const z = E.replay(end.tape.cfg, end.tape.cmds); A.deepEqual(z.teams.map(t => t.score), end.s.teams.map(t => t.score)); A.equal(z.winner, end.s.winner);
  const me = await Promise.all(id.map(q => k.call('me', q))); for (const x of me) { A.equal(x.me.n, 1); A.equal(x.me.m, null); } A.equal(me[0].me.r + me[1].me.r, 2000); A.equal((await k.call('top')).top.length, 2); await k.call('state', { ...id[0], m, n: 0 }); A.equal((await k.call('me', id[0])).me.n, 1);
});
test('classé : commandes refusées, imposteurs et aléa imposé par le client', async () => {
  const k = kit(), { id, m } = await duel(k), v = await Promise.all(id.map(q => k.call('state', { ...q, m, n: -1 }))), on = v.findIndex(x => x.me === x.s.turn), c = { a: 'toss', recv: true };
  A.equal((await k.call('play', { ...id[1 - on], m, n: 0, c })).ok, false); A.equal((await k.call('play', { ...id[on], m, n: 5, c })).ok, false); A.equal((await k.call('play', { ...id[on], token: 'x', m, n: 0, c })).status, 401);
  const x = (await k.call('join', { name: 'Intrus' })); A.equal((await k.call('state', { id: x.me.id, token: x.token, m, n: -1 })).status, 403); A.deepEqual(clean({ a: 'move', u: 1, r: 7, z: 'x' }), { a: 'move', u: 1 }); A.equal((await k.call('play', { ...id[on], m, n: 0, c: { a: 'move', u: 'x' } })).status, 400);
  A.equal((await k.call('play', { ...id[on], m, n: 0, c })).ok, true); A.equal((await k.call('play', { ...id[on], m, n: 0, c })).ok, false); for (const op of ['constructor', '__proto__', null]) A.equal((await k.call(op)).status, 400); A.equal((await k.call('join', { name: '<b>' })).status, 400); A.equal((await k.call('seek', { id: x.me.id, token: x.token, fac: 'black_lab' })).status, 400);
});
test('classé : horloge, forfait et répétition des mêmes adversaires', async () => {
  const k = kit(); let { id, m } = await duel(k); k.tick(CLOCK.move + 1); const a = await k.call('state', { ...id[0], m, n: 0 }); A.equal(a.done, true); A.equal(a.s.why, 'Temps écoulé'); A.equal(a.delta[0] + a.delta[1], 0); A.ok(Math.abs(a.delta[0]) === 20);
  for (let i = 0; i < 2; i++) { await k.call('seek', { ...id[0], fac: 'uscm' }); m = (await k.call('seek', { ...id[1], fac: 'hive' })).m; A.ok(m); await k.call('seek', { ...id[0], fac: 'uscm' }); const q = await k.call('quit', { ...id[0], m }); A.equal(q.done, true); A.equal(q.s.winner, 1 - q.me); }
  await k.call('seek', { ...id[0], fac: 'uscm' }); A.ok((await k.call('seek', { ...id[1], fac: 'hive' })).wait != null); // trois matchs par jour au plus entre deux comptes
  k.tick(20); A.equal((await k.call('seek', { ...id[0], fac: 'uscm' })).queue, 1); A.ok(gain({ r: 1000, n: 0 }, { r: 1400, n: 0 }, 1) > gain({ r: 1400, n: 0 }, { r: 1000, n: 0 }, 1));
});
test('classé : dix joueurs en même temps donnent cinq matchs distincts', async () => {
  const k = kit(), l = await Promise.all([...'ABCDEFGHIJ'].map(async c => { const j = await k.call('join', { name: 'Joueur ' + c }); return { id: j.me.id, token: j.token }; })); let r; for (let i = 0; i < 4; i++) r = await Promise.all(l.map(q => k.call('seek', { ...q, fac: 'yautja' })));
  const M = {}; for (const x of r) { A.ok(x.m, JSON.stringify(x)); M[x.m] = (M[x.m] || 0) + 1; } A.deepEqual(Object.values(M), [2, 2, 2, 2, 2]);
});
test('serveur Node : HTTP, limite de demandes et fichiers privés', async () => {
  const s = await serve({ max: 6, join: 2, hold: 0 }), u = `http://localhost:${s.port}`, post = async b => { const r = await fetch(u, { method: 'POST', body: JSON.stringify(b) }); return [r.status, await r.json()]; };
  try { A.equal((await post({ op: 'join', name: 'Lambert' }))[0], 200); A.equal((await post({ op: 'top' }))[0], 200); A.equal((await post({ op: 'join', name: 'Kane' }))[0], 200); A.equal((await post({ op: 'join', name: 'Dallas' }))[0], 429); A.equal((await fetch(u + '/nexus/')).status, 200); A.equal((await fetch(u + '/server/node.mjs')).status, 404); A.equal((await fetch(u + '/..%2fpackage.json')).status, 404); } finally { await s.close(); }
});
