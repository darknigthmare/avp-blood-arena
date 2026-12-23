import test from 'node:test'; import A from 'node:assert/strict';
import { FACTIONS, UNITS, ACTIONS, PASSIVES, ARENAS, W, H } from '../src/data.js';
import * as E from '../src/engine.js'; import * as C from '../src/career.js'; import { play, cfg } from './sim.mjs';
const start = (a = 'hal', b = 'nac', arena = 'dock', seed = 7) => { const s = E.createMatch(cfg(seed, a, b, arena)); E.apply(s, { a: 'ready', t: 0 }); E.apply(s, { a: 'ready', t: 1 }); return s; };
// scène minimale : unités placées à la main, le reste hors terrain
const scene = (a, b, list, o = {}) => {
  const s = start(a, b, o.arena); for (const u of s.units) u.on = false; const out = list.map(([t, look, x, y]) => { const u = s.units.find(q => q.team === t && !q.on && (look === '*' || q.key.endsWith('_' + look))); Object.assign(u, { on: true, x, y }); return u; });
  s.nexus = { x: 11, y: 13, h: null, lt: -1, lr: 0 }; s.turn = s.first = 0; return [s, ...out];
};
const hold = (s, u) => { s.nexus = { x: u.x, y: u.y, h: u.id, lt: u.team, lr: s.round }; };
const go = (s, u, a, x, y, force = true, m) => { s.force = force; const r = E.apply(s, { u: u.id, a, x, y, m }); s.force = null; return r; };
const same = (s, f) => { const h = E.hash(s); f(); A.equal(E.hash(s), h); };

test('données : références, limites, effectifs', () => {
  A.equal(new Set(FACTIONS.flatMap(f => f.units.map(u => u.key))).size, Object.keys(UNITS).length);
  for (const u of Object.values(UNITS)) { for (const a of u.acts) A.ok(ACTIONS[a], a); A.ok(PASSIVES[u.pas], u.pas); }
  for (const f of FACTIONS) A.equal(E.rosterError(E.starter(f.id)), null, f.id);
});
test('arènes : symétrie, connexité, buts et formations libres, trois axes', () => {
  for (const a of ARENAS) {
    const g = a.grid; g.forEach((v, i) => A.equal(v, g[W * H - 1 - i], a.id));
    for (let y = 0; y < H; y++) for (let x = 2; x <= 6; x++) A.equal(g[y * W + x], 0);
    for (let y = 5; y <= 8; y++) A.equal(g[y * W], 0); A.equal(g[6 * W + E.RULES.kickX], 0, a.id);
    const seen = new Set([0]), q = [0]; for (const c of q) for (const d of [1, -1, W, -W]) { const i = c + d; if ((d === 1 && c % W === W - 1) || (d === -1 && c % W === 0) || i < 0 || i >= g.length || g[i] || seen.has(i)) continue; seen.add(i); q.push(i); }
    A.equal(seen.size, g.filter(v => !v).length, a.id);
    for (const x of [11, 12]) A.ok([...Array(H).keys()].filter(y => !g[y * W + x]).length >= 6);
  }
});
test('R01-R05 PA, offensive unique, sprint', () => {
  const [s, u] = scene('hal', 'nac', [[0, 'rivet', 5, 2], [1, 'pagure', 7, 2], [1, 'pagure', 20, 12]]);
  same(s, () => A.equal(E.apply(s, { u: u.id, a: 'sprint', x: 6, y: 2 }).ok, false));
  A.ok(go(s, u, 'strike', 7, 2).ok === false); A.ok(go(s, u, 'move', 6, 2).ok); A.equal(u.ap, 1);
  A.ok(go(s, u, 'strike', 7, 2).ok); A.ok(u.acted);
  const [z, v] = scene('hal', 'nac', [[0, 'rivet', 6, 2], [1, 'pagure', 7, 2], [1, 'pagure', 20, 12]]); go(z, v, 'strike', 7, 2);
  A.match(E.apply(z, { u: v.id, a: 'push', x: 7, y: 2 }).why, /offensive/);
});
test('R06-R12 chemins, aperçu pur, esquive', () => {
  const [s, u, , e] = scene('hal', 'nac', [[0, 'rivet', 9, 4], [0, 'mano', 9, 5], [1, 'pagure', 8, 3], [1, 'pagure', 20, 12]]);
  same(s, () => { for (let i = 0; i < 10; i++) E.preview(s, { u: u.id, a: 'move', x: 6, y: 4 }); });
  const p = E.preview(s, { u: u.id, a: 'move', x: 12, y: 3 }); A.equal(p.p, 70); A.ok(p.path.length > 2);
  A.ok(!E.reach(s, u, 5).has(5 * W + 10)); // massif
  const ev = go(s, u, 'move', 12, 3, false).ev; A.equal(ev.filter(x => x.e === 'roll').length, 1); A.ok(u.prone && u.acted && u.x === 9);
  A.equal(e.acted, false);
  const [z, v] = scene('hal', 'nac', [[0, 'rivet', 6, 4], [1, 'pagure', 7, 4]]); const r = go(z, v, 'disengage', 5, 4); A.ok(r.ok && !r.ev.some(x => x.e === 'roll')); A.match(E.whyNot(z, v, 'move'), /déjà/);
});
test('R13-R19 marquage, ramassage, transferts', () => {
  const [s, u, a, e] = scene('hal', 'nac', [[0, 'rivet', 5, 5], [0, 'estaf', 6, 6], [1, 'pagure', 4, 4]]);
  s.nexus.x = s.nexus.y = 5; A.equal(E.preview(s, { u: u.id, a: 'pickup' }).p, 70); e.prone = true; A.equal(E.preview(s, { u: u.id, a: 'pickup' }).p, 100);
  e.prone = false; A.ok(go(s, u, 'secure').ok); A.equal(s.nexus.h, u.id); A.equal(s.teams[0].mom, 0);
  s.turn = 0; u.acted = false; u.ap = 2; s.active = null; A.ok(go(s, u, 'handoff', 6, 6).ok); A.equal(s.nexus.h, a.id); same(s, () => A.equal(go(s, u, 'handoff', 6, 6).ok, false));
  const [z, c] = scene('nac', 'hal', [[0, 'tourteau', 5, 5], [1, 'mano', 20, 2]]); c.key = 'nac_limule'; z.nexus.x = z.nexus.y = 5; A.match(E.whyNot(z, c, 'pickup'), /porte pas/);
});
test('R21-R24 passe et interception', () => {
  const [s, u, t, e] = scene('hal', 'nac', [[0, 'estaf', 4, 2], [0, 'rivet', 9, 2], [1, 'squille', 6, 3], [1, 'gammare', 7, 3]]); hold(s, u);
  const pv = E.preview(s, { u: u.id, a: 'pass', x: 9, y: 2 }); A.equal(pv.interBy, e.id); A.equal(pv.inter, 45);
  s.force = false; const ev = E.apply(s, { u: u.id, a: 'pass', x: 9, y: 2 }).ev; s.force = null;
  A.ok(e.react === true || ev.some(x => x.what === 'Interception')); A.equal(ev.filter(x => x.e === 'scatter').length, 1); A.equal(t.id === s.nexus.h, false);
});
test('R26-R33 dépôt, mi-temps, fin', () => {
  const [s, u] = scene('hal', 'nac', [[0, 'estaf', 23, 6], [1, 'pagure', 12, 12]]); hold(s, u); A.equal(s.teams[0].score, 0);
  const rd = s.round; A.ok(go(s, u, 'score').ok); A.equal(s.teams[0].score, 3); A.equal(s.round, rd + 1); A.equal(s.phase, 'setup'); A.equal(s.recv, 1);
  for (const [r, half, ph] of [[6, 2, 'setup'], [12, 2, 'end']]) {
    const [z, v, w] = scene('hal', 'nac', [[0, 'estaf', r === 6 ? 23 : 0, 6], [1, 'pagure', 12, 12]]); z.round = r; z.half = r === 6 ? 1 : 2; hold(z, v); w.hp = 4;
    A.ok(go(z, v, 'score').ok); A.equal(z.teams[0].score, 3); A.equal(z.phase, ph); A.equal(z.half, half); if (r === 6) { A.equal(z.round, 7); A.equal(w.hp, 6); A.equal(z.recv, 1 - z.recv0); }
  }
  const [k, c, p] = scene('hal', 'nac', [[0, 'estaf', 22, 6], [1, 'pagure', 21, 6]]); hold(k, c); k.turn = 1; A.ok(go(k, p, 'push', 22, 6).ok); A.equal(c.x, 23); A.equal(k.teams[0].score, 0);
});
test('R34 forfait', () => { const [s, u, t] = scene('hal', 'syn', [[0, 'rivet', 5, 5], [1, 'serf', 6, 5]]); t.hp = 1; go(s, u, 'strike', 6, 5); A.equal(s.phase, 'end'); A.equal(s.winner, 0); });
test('R36-R42 dégâts, poussée, tirs', () => {
  const [s, u, t] = scene('nac', 'syn', [[0, 'tourteau', 5, 5], [1, 'serf', 6, 5], [1, 'serf', 20, 5]]); go(s, u, 'strike', 6, 5); A.equal(t.hp, 9 - 3);
  const [z, a, b] = scene('hal', 'nac', [[0, 'rivet', 9, 6], [1, 'pagure', 9, 5]]); go(z, a, 'push', 9, 5); A.equal(b.y, 4); A.equal(b.hp, 9);
  const [q, c, d] = scene('hal', 'nac', [[0, 'rivet', 8, 5], [1, 'pagure', 9, 5]]); go(q, c, 'push', 9, 5); A.ok(d.prone && d.x === 9); // massif derrière
  const [k, f] = scene('hal', 'nac', [[0, 'rivet', 8, 5], [1, 'pagure', 13, 5]]); A.match(E.preview(k, { u: f.id, a: 'rivet', x: 13, y: 5 }).why, /Ligne de vue/);
  const [m, g, h] = scene('hal', 'nac', [[0, 'rivet', 5, 5], [1, 'pagure', 8, 5]]); go(m, g, 'rivet', 8, 5, false); A.equal(h.hp, 9); A.deepEqual([g.ch.rivet, m.teams[0].shots, g.ap], [2, 1, 1]); m.teams[0].shots = 0; A.match(E.whyNot(m, m.units.find(x => x.on), 'rivet'), /offensive|jeton/);
});
test('R43-R53 énergie, voile, caustique', () => {
  const [s, u, e] = scene('ard', 'nac', [[0, 'lige', 5, 5], [1, 'conide', 8, 5]]); u.en = 0; A.match(E.whyNot(s, u, 'ray'), /Énergie/); u.en = 3; go(s, u, 'veil'); A.ok(u.veil); A.equal(u.en, 1);
  s.active = null; s.turn = 1; A.ok(E.preview(s, { u: e.id, a: 'brine', x: 5, y: 5 }).parts.some(p => p[0] === 'Voile'));
  hold(s, u); s.turn = 0; u.veil = false; A.match(E.whyNot(s, u, 'veil'), /Nexus/);
  const [z, a, b] = scene('hal', 'nac', [[0, 'rivet', 5, 5], [1, 'pagure', 6, 5]]); const hp = a.hp; go(z, a, 'strike', 6, 5); A.equal(a.hp, hp - 1); A.ok(b.hp < 9);
  const [g, c, d] = scene('ard', 'nac', [[0, 'glaive', 5, 5], [1, 'pagure', 7, 5]]); go(g, c, 'glaive', 7, 5); A.equal(c.hp, 11); A.ok(d.hp < 9);
  const [n, v, w] = scene('nac', 'nac', [[0, 'conide', 5, 5], [1, 'pagure', 7, 5]]); A.match(E.preview(n, { u: v.id, a: 'brine', x: 7, y: 5 }).why, /immunis/); A.ok(w);
});
test('R54-R62 entraves, garde, élan', () => {
  const [s, u, e, f] = scene('ard', 'hal', [[0, 'oiseleur', 5, 5], [1, 'mano', 8, 5], [1, 'mano', 8, 7]]); go(s, u, 'net', 8, 5); A.ok(e.snare); s.active = null; s.turn = 1; A.ok(go(s, e, 'release').ok); A.equal(e.imm, 2);
  s.active = null; s.turn = 0; u.acted = false; u.off = false; u.ap = 2; A.match(E.preview(s, { u: u.id, a: 'net', x: 8, y: 5 }).why, /Immunis/);
  f.guard = true; s.active = null; s.turn = 0; Object.assign(u, { acted: false, ap: 2, moved: false }); const r = go(s, u, 'move', 7, 7); A.equal(r.ev.filter(x => x.e === 'react').length, 1); A.ok(f.react && !f.guard);
  const [z, a] = scene('hal', 'nac', [[0, 'rivet', 5, 5], [1, 'pagure', 6, 5]]); same(z, () => A.equal(E.apply(z, { u: a.id, a: 'strike', x: 6, y: 5, m: true }).ok, false)); z.teams[0].mom = 1; const p0 = E.preview(z, { u: a.id, a: 'strike', x: 6, y: 5 }).p; A.equal(E.preview(z, { u: a.id, a: 'strike', x: 6, y: 5, m: true }).p, p0 + 10); go(z, a, 'strike', 6, 5, true, true); A.equal(z.teams[0].mom, 0);
});
test('objets : jamais le dernier chemin, zone protégée', () => { const [s, u] = scene('syn', 'nac', [[0, 'muraille', 7, 2], [1, 'pagure', 20, 2]]); A.match(E.preview(s, { u: u.id, a: 'barrier', x: 6, y: 2 }).why, /protégée/); A.ok(go(s, u, 'barrier', 8, 3).ok); A.equal(s.objs.length, 1); });
test('R65 un seul lourd et un seul leader alignés', () => { for (const f of FACTIONS) { const s = E.createMatch(cfg(3, f.id, 'hal', 'dock')); for (const k of ['leader', 'lourd']) A.ok(s.units.filter(u => u.team === 0 && u.on && E.capTag(u) === k).length <= 1); A.equal(s.units.filter(u => u.team === 0 && u.on).length, 7); } });
test('D01-D05 déterminisme, reprise au milieu', () => {
  const c = cfg(77, 'ard', 'keel', 'salt'), { s, cmds } = play(c); A.equal(E.hash(E.replay(c, cmds)), E.hash(s));
  const k = cmds.length >> 1, mid = E.replay(c, cmds.slice(0, k)), copy = JSON.parse(JSON.stringify(mid)); for (const x of cmds.slice(k)) { E.apply(copy, { u: 9999, a: 'move', x: 1, y: 1 }); A.ok(E.apply(copy, x).ok); } A.equal(E.hash(copy), E.hash(s));
});
test('ligue : calendrier, saison complète, blessures, import', () => {
  A.deepEqual([50, 51, 75, 76, 90, 91, 98, 99].map(n => C.injury(n)[1]), [0, 1, 1, 2, 2, 1, 1, 3]);
  const c = C.newCareer('hal', 'Test', 42), pairs = new Set(c.cal.flat().map(m => [...m].sort().join())); A.equal(pairs.size, 28); A.equal(c.cal.length, 7);
  let n = 0; while (c.stage !== 'done' && n++ < 12) {
    const m = C.myMatch(c), others = C.fixtures(c).filter(x => x !== m).map(x => [x, [3, n % 2 ? 0 : 3]]); let s = null;
    if (m) { s = E.createMatch(C.matchCfg(c, m)); s.phase = 'end'; s.winner = m.indexOf(0); s.teams[s.winner].score = 3; s.stats[s.winner].goals = 1; const v = s.units.find(u => u.team === s.winner); v.out = true; v.on = false; }
    C.closeDay(c, s, m, others);
  }
  A.equal(c.stage, 'done'); A.equal(c.champion, 0); A.equal(c.teams[0].w, 7); A.ok(c.cash > 0); A.ok(c.roster.some(r => r.xp > 0));
  const save = JSON.stringify({ v: 1, career: c }); A.equal(C.parseSave(save).career.name, 'Test');
  for (const bad of ['{', '{"v":9}', JSON.stringify({ v: 1, career: { fac: 'zz' } }), 'x'.repeat(3e6)]) A.throws(() => C.parseSave(bad));
});
