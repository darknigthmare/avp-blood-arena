import test from 'node:test'; import A from 'node:assert/strict';
import { FACTIONS, UNITS, ACTIONS, PASSIVES, ARENAS, STARS, EXPRESS_GRID, W, H } from '../src/data.js';
import * as E from '../src/engine.js'; import * as C from '../src/career.js'; import { play, cfg } from './sim.mjs';
const start = (a = 'uscm', b = 'hive', arena = 'dock', seed = 7) => { const s = E.createMatch(cfg(seed, a, b, arena)); E.apply(s, { a: 'ready', t: 0 }); E.apply(s, { a: 'ready', t: 1 }); return s; };
// scène minimale : unités placées à la main, le reste hors terrain
const scene = (a, b, list, o = {}) => {
  const s = start(a, b, o.arena); for (const u of s.units) u.on = false; const out = list.map(([t, look, x, y]) => { let u = s.units.find(q => q.team === t && !q.on && q.key.endsWith('_' + look));
    if (!u) { u = s.units.find(q => q.team === t && !q.on); const k = s.teams[t].fac + '_' + look, D = UNITS[k]; Object.assign(u, { key: k, name: D.name, hp: D.hp, ch: Object.fromEntries(D.acts.filter(a => ACTIONS[a].ch).map(a => [a, ACTIONS[a].ch])) }); } // profil absent de l'effectif de base
    Object.assign(u, { on: true, x, y }); return u; });
  s.nexus = { x: 11, y: 13, h: null, lt: -1, lr: 0 }; s.turn = s.first = 0; return [s, ...out];
};
const hold = (s, u) => { s.nexus = { x: u.x, y: u.y, h: u.id, lt: u.team, lr: s.round }; };
const go = (s, u, a, x, y, force = true, m) => { s.force = force; const r = E.apply(s, { u: u.id, a, x, y, m }); s.force = null; return r; };
const same = (s, f) => { const h = E.hash(s); f(); A.equal(E.hash(s), h); };

test('données : références, limites, effectifs', () => {
  A.equal(FACTIONS.length, 9); A.equal(new Set(FACTIONS.flatMap(f => f.units.map(u => u.key))).size, 66); A.equal(STARS.length, 12); A.equal(Object.keys(UNITS).length, 78);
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
  const [s, u] = scene('uscm', 'hive', [[0, 'rifle', 5, 2], [1, 'drone', 7, 2], [1, 'drone', 20, 12]]);
  same(s, () => A.equal(E.apply(s, { u: u.id, a: 'sprint', x: 6, y: 2 }).ok, false));
  A.ok(go(s, u, 'strike', 7, 2).ok === false); A.ok(go(s, u, 'move', 6, 2).ok); A.equal(u.ap, 1);
  A.ok(go(s, u, 'strike', 7, 2).ok); A.ok(u.acted);
  const [z, v] = scene('uscm', 'hive', [[0, 'rifle', 6, 2], [1, 'drone', 7, 2], [1, 'drone', 20, 12]]); go(z, v, 'strike', 7, 2);
  A.match(E.apply(z, { u: v.id, a: 'push', x: 7, y: 2 }).why, /offensive/);
});
test('R06-R12 chemins, aperçu pur, esquive', () => {
  const [s, u, , e] = scene('uscm', 'hive', [[0, 'rifle', 9, 4], [0, 'recruit', 9, 5], [1, 'drone', 8, 3], [1, 'drone', 20, 12]]);
  same(s, () => { for (let i = 0; i < 10; i++) E.preview(s, { u: u.id, a: 'move', x: 6, y: 4 }); });
  const p = E.preview(s, { u: u.id, a: 'move', x: 12, y: 3 }); A.equal(p.p, 70); A.ok(p.path.length > 2);
  A.ok(!E.reach(s, u, 5).has(5 * W + 10)); // massif
  const ev = go(s, u, 'move', 12, 3, false).ev; A.equal(ev.filter(x => x.e === 'roll').length, 1); A.ok(u.prone && u.acted && u.x === 9);
  A.equal(e.acted, false);
  const [z, v] = scene('uscm', 'hive', [[0, 'rifle', 6, 4], [1, 'drone', 7, 4]]); const r = go(z, v, 'disengage', 5, 4); A.ok(r.ok && !r.ev.some(x => x.e === 'roll')); A.match(E.whyNot(z, v, 'move'), /déjà/);
});
test('R13-R19 marquage, ramassage, transferts', () => {
  const [s, u, a, e] = scene('uscm', 'hive', [[0, 'rifle', 5, 5], [0, 'runner', 6, 6], [1, 'drone', 4, 4]]);
  s.nexus.x = s.nexus.y = 5; A.equal(E.preview(s, { u: u.id, a: 'pickup' }).p, 70); e.prone = true; A.equal(E.preview(s, { u: u.id, a: 'pickup' }).p, 100);
  e.prone = false; A.ok(go(s, u, 'secure').ok); A.equal(s.nexus.h, u.id); A.equal(s.teams[0].mom, 0);
  s.turn = 0; u.acted = false; u.ap = 2; s.active = null; A.ok(go(s, u, 'handoff', 6, 6).ok); A.equal(s.nexus.h, a.id); same(s, () => A.equal(go(s, u, 'handoff', 6, 6).ok, false));
  const [z, c] = scene('hive', 'uscm', [[0, 'praetorian', 5, 5], [1, 'recruit', 20, 2]]); c.key = 'hive_crusher'; z.nexus.x = z.nexus.y = 5; A.match(E.whyNot(z, c, 'pickup'), /porte pas/);
});
test('R21-R24 passe et interception', () => {
  const [s, u, t, e] = scene('uscm', 'hive', [[0, 'runner', 4, 2], [0, 'rifle', 9, 2], [1, 'lurker', 6, 3], [1, 'runner', 7, 3]]); hold(s, u);
  const pv = E.preview(s, { u: u.id, a: 'pass', x: 9, y: 2 }); A.equal(pv.interBy, e.id); A.equal(pv.inter, 45);
  s.force = false; const ev = E.apply(s, { u: u.id, a: 'pass', x: 9, y: 2 }).ev; s.force = null;
  A.ok(e.react === true || ev.some(x => x.what === 'Interception')); A.equal(ev.filter(x => x.e === 'scatter').length, 1); A.equal(t.id === s.nexus.h, false);
});
test('R26-R33 dépôt, mi-temps, fin', () => {
  const [s, u] = scene('uscm', 'hive', [[0, 'runner', 23, 6], [1, 'drone', 12, 12]]); hold(s, u); A.equal(s.teams[0].score, 0);
  const rd = s.round; A.ok(go(s, u, 'score').ok); A.equal(s.teams[0].score, 3); A.equal(s.round, rd + 1); A.equal(s.phase, 'setup'); A.equal(s.recv, 1);
  for (const [r, half, ph] of [[6, 2, 'setup'], [12, 2, 'end']]) {
    const [z, v, w] = scene('uscm', 'hive', [[0, 'runner', r === 6 ? 23 : 0, 6], [1, 'drone', 12, 12]]); z.round = r; z.half = r === 6 ? 1 : 2; hold(z, v); w.hp = 4;
    A.ok(go(z, v, 'score').ok); A.equal(z.teams[0].score, 3); A.equal(z.phase, ph); A.equal(z.half, half); if (r === 6) { A.equal(z.round, 7); A.equal(w.hp, 6); A.equal(z.recv, 1 - z.recv0); }
  }
  const [k, c, p] = scene('uscm', 'hive', [[0, 'runner', 22, 6], [1, 'drone', 21, 6]]); hold(k, c); k.turn = 1; A.ok(go(k, p, 'push', 22, 6).ok); A.equal(c.x, 23); A.equal(k.teams[0].score, 0);
});
test('R34 forfait', () => { const [s, u, t] = scene('uscm', 'synthetics', [[0, 'rifle', 5, 5], [1, 'service', 6, 5]]); t.hp = 1; go(s, u, 'strike', 6, 5); A.equal(s.phase, 'end'); A.equal(s.winner, 0); });
test('R36-R42 dégâts, poussée, tirs', () => {
  const [s, u, t] = scene('hive', 'synthetics', [[0, 'praetorian', 5, 5], [1, 'service', 6, 5], [1, 'service', 20, 5]]); go(s, u, 'strike', 6, 5); A.equal(t.hp, 10 - 3);
  const [z, a, b] = scene('uscm', 'hive', [[0, 'rifle', 9, 6], [1, 'drone', 9, 5]]); go(z, a, 'push', 9, 5); A.equal(b.y, 4); A.equal(b.hp, 9);
  const [q, c, d] = scene('uscm', 'hive', [[0, 'rifle', 8, 5], [1, 'drone', 9, 5]]); go(q, c, 'push', 9, 5); A.ok(d.prone && d.x === 9); // massif derrière
  const [k, f] = scene('uscm', 'hive', [[0, 'rifle', 8, 5], [1, 'drone', 13, 5]]); A.match(E.preview(k, { u: f.id, a: 'rivet', x: 13, y: 5 }).why, /Ligne de vue/);
  const [m, g, h] = scene('uscm', 'hive', [[0, 'rifle', 5, 5], [1, 'drone', 8, 5]]); go(m, g, 'rivet', 8, 5, false); A.equal(h.hp, 9); A.deepEqual([g.ch.rivet, m.teams[0].shots, g.ap], [2, E.RULES.fire.uscm - 1, 1]); m.teams[0].shots = 0; A.match(E.whyNot(m, m.units.find(x => x.on), 'rivet'), /offensive|jeton/);
});
test('R43-R53 énergie, voile, caustique', () => {
  const [s, u, e] = scene('yautja', 'hive', [[0, 'hunter', 5, 5], [1, 'spitter', 8, 5]]); u.en = 0; A.match(E.whyNot(s, u, 'ray'), /Énergie/); u.en = 3; go(s, u, 'veil'); A.ok(u.veil); A.equal(u.en, 1);
  s.active = null; s.turn = 1; A.ok(E.preview(s, { u: e.id, a: 'brine', x: 5, y: 5 }).parts.some(p => p[0] === 'Camouflage'));
  hold(s, u); s.turn = 0; u.veil = false; A.match(E.whyNot(s, u, 'veil'), /Nexus/);
  const [z, a, b] = scene('uscm', 'hive', [[0, 'rifle', 5, 5], [1, 'drone', 6, 5]]); const hp = a.hp; go(z, a, 'strike', 6, 5); A.equal(a.hp, hp - 1); A.ok(b.hp < 9);
  const [g, c, d] = scene('yautja', 'hive', [[0, 'spear', 5, 5], [1, 'drone', 7, 5]]); go(g, c, 'glaive', 7, 5); A.equal(c.hp, 11); A.ok(d.hp < 9);
  const [n, v, w] = scene('hive', 'hive', [[0, 'spitter', 5, 5], [1, 'drone', 7, 5]]); A.match(E.preview(n, { u: v.id, a: 'brine', x: 7, y: 5 }).why, /immunis/); A.ok(w);
});
test('R54-R62 entraves, garde, élan', () => {
  const [s, u, e, f] = scene('yautja', 'uscm', [[0, 'net', 5, 5], [1, 'recruit', 8, 5], [1, 'recruit', 8, 7]]); go(s, u, 'net', 8, 5); A.ok(e.snare); s.active = null; s.turn = 1; A.ok(go(s, e, 'release').ok); A.equal(e.imm, 2);
  s.active = null; s.turn = 0; u.acted = false; u.off = false; u.ap = 2; A.match(E.preview(s, { u: u.id, a: 'net', x: 8, y: 5 }).why, /Immunis/);
  f.guard = true; s.active = null; s.turn = 0; Object.assign(u, { acted: false, ap: 2, moved: false }); const r = go(s, u, 'move', 7, 7); A.equal(r.ev.filter(x => x.e === 'react').length, 1); A.ok(f.react && !f.guard);
  const [z, a] = scene('uscm', 'hive', [[0, 'rifle', 5, 5], [1, 'drone', 6, 5]]); same(z, () => A.equal(E.apply(z, { u: a.id, a: 'strike', x: 6, y: 5, m: true }).ok, false)); z.teams[0].mom = 1; const p0 = E.preview(z, { u: a.id, a: 'strike', x: 6, y: 5 }).p; A.equal(E.preview(z, { u: a.id, a: 'strike', x: 6, y: 5, m: true }).p, p0 + 10); go(z, a, 'strike', 6, 5, true, true); A.equal(z.teams[0].mom, 0);
});
test('objets : jamais le dernier chemin, zone protégée', () => { const [s, u] = scene('synthetics', 'hive', [[0, 'siege', 7, 2], [1, 'drone', 20, 2]]); A.match(E.preview(s, { u: u.id, a: 'barrier', x: 6, y: 2 }).why, /protégée/); A.ok(go(s, u, 'barrier', 8, 3).ok); A.equal(s.objs.length, 1); });
test('R65 un seul lourd et un seul leader alignés', () => { for (const f of FACTIONS) { const s = E.createMatch(cfg(3, f.id, 'uscm', 'dock')); for (const k of ['leader', 'lourd']) A.ok(s.units.filter(u => u.team === 0 && u.on && E.capTag(u) === k).length <= 1); A.equal(s.units.filter(u => u.team === 0 && u.on).length, 7); } });
test('D01-D05 déterminisme, reprise au milieu', () => {
  const c = cfg(77, 'yautja', 'penal', 'salt'), { s, cmds } = play(c); A.equal(E.hash(E.replay(c, cmds)), E.hash(s));
  const k = cmds.length >> 1, mid = E.replay(c, cmds.slice(0, k)), copy = JSON.parse(JSON.stringify(mid)); for (const x of cmds.slice(k)) { E.apply(copy, { u: 9999, a: 'move', x: 1, y: 1 }); A.ok(E.apply(copy, x).ok); } A.equal(E.hash(copy), E.hash(s));
});
test('ligue : calendrier, saison complète, blessures, import', () => {
  A.deepEqual([50, 51, 75, 76, 90, 91, 98, 99].map(n => C.injury(n)[1]), [0, 1, 1, 2, 2, 1, 1, 3]);
  const c = C.newCareer('uscm', 'Test', 42), pairs = new Set(c.cal.flat().map(m => [...m].sort().join())); A.equal(pairs.size, 28); A.equal(c.cal.length, 7);
  let n = 0; while (c.stage !== 'done' && n++ < 12) {
    const m = C.myMatch(c), others = C.fixtures(c).filter(x => x !== m).map(x => [x, [3, n % 2 ? 0 : 3]]); let s = null;
    if (m) { s = E.createMatch(C.matchCfg(c, m)); s.phase = 'end'; s.winner = m.indexOf(0); s.teams[s.winner].score = 3; s.stats[s.winner].goals = 1; const v = s.units.find(u => u.team === s.winner); v.out = true; v.on = false; }
    C.closeDay(c, s, m, others);
  }
  A.equal(c.stage, 'done'); A.equal(c.champion, 0); A.equal(c.teams[0].w, 7); A.ok(c.cash > 0); A.ok(c.roster.some(r => r.xp > 0));
  const save = JSON.stringify({ v: 1, career: c }); A.equal(C.parseSave(save).career.name, 'Test');
  for (const bad of ['{', '{"v":9}', JSON.stringify({ v: 1, career: { fac: 'zz' } }), 'x'.repeat(3e6)]) A.throws(() => C.parseSave(bad));
});
// ---------- Règles étendues ----------
const skip = s => { while (s.phase === 'setup') { A.ok(E.apply(s, { a: 'ready', t: 0 }).ok); A.ok(E.apply(s, { a: 'ready', t: 1 }).ok); } const r = s.round, h = s.half; let ev = []; while (s.phase === 'play' && s.round === r && s.half === h) { const u = s.units.find(q => q.on && q.team === s.turn && !q.acted), x = E.apply(s, { a: 'end', u: u.id }); A.ok(x.ok, x.why); ev.push(...x.ev); } return ev; };
test('tirage au sort : le vainqueur choisit la réception', () => {
  for (const recv of [true, false]) { const s = E.createMatch(cfg(3, 'uscm', 'hive', 'dock', { toss: true })), t = s.turn; A.equal(s.phase, 'toss'); same(s, () => A.equal(E.apply(s, { a: 'toss', t: 1 - t, recv }).ok, false)); A.ok(E.apply(s, { a: 'toss', t, recv }).ok); A.equal(s.recv, recv ? t : 1 - t); A.equal(s.phase, 'setup'); }
});
test('5.9 tournoi : deux paires, puis dépôts, puis tirage enregistré', () => {
  const s = E.createMatch(cfg(3, 'uscm', 'hive', 'dock', { tournament: true })), seen = {}; let g = 0;
  while (s.phase !== 'end' && g++ < 99) { (seen[s.half] ??= { recv: s.recv, len: s.len, on: s.units.filter(u => u.on).length, a: s.units.filter(u => u.on && u.team === s.recv).map(u => E.side(s, s.recv) > 0 ? [u.x, u.y] : [W - 1 - u.x, H - 1 - u.y]).sort().join() }); skip(s); }
  A.equal(s.why, 'Tirage enregistré'); A.ok(s.winner >= 0); A.equal(s.half, 2 + 4 + 10); A.equal(seen[3].len, 2); A.notEqual(seen[3].recv, seen[4].recv); A.equal(seen[7].on, 6); A.equal(seen[7].a, seen[8].a);
  const z = E.createMatch(cfg(3, 'uscm', 'hive', 'dock', { tournament: true })); while (z.half < 3) skip(z); skip(z); z.teams[0].score = 3; const h = z.half; A.equal(h, 3); while (z.half === 3) skip(z); A.equal(z.phase, 'setup'); while (z.phase !== 'end') skip(z); A.equal(z.half, 4); A.equal(z.winner, 0);
});
test('5.1 express : terrain court, deux mi-temps de quatre rounds', () => {
  const s = E.createMatch(cfg(4, 'uscm', 'hive', 'prison', { express: true })); A.equal(s.len, 4); for (const u of s.units.filter(u => u.on)) A.ok(E.inZone(s, u.team, u.x) && !EXPRESS_GRID[u.y * W + u.x]);
  EXPRESS_GRID.forEach((v, i) => A.equal(v, EXPRESS_GRID[W * H - 1 - i])); A.ok(E.isGoal(s, 0, 20, 6) && !E.isGoal(s, 0, 23, 6)); while (s.phase !== 'end') skip(s); A.equal(s.round, 8);
});
test('6 verticalité : rampes, murs, Nexus au sol, chute', () => {
  const [s, u, e] = scene('uscm', 'hive', [[0, 'runner', 8, 2], [1, 'drone', 20, 12]], { arena: 'ziggurat' }); A.equal(E.level(s, 10, 2), 2); A.ok(E.reach(s, u, 7).has(2 * W + 10)); hold(s, u); s.active = null; const z = E.clone(s); A.ok(!E.reach(z, E.unit(z, u.id), 7).has(2 * W + 10));
  const [q, a, n] = scene('uscm', 'hive', [[0, 'runner', 10, 5], [1, 'drone', 11, 4]], { arena: 'ziggurat' }); q.turn = 1; A.ok(E.reach(q, n, 1).has(3 * W + 11)); A.ok(!E.reach(q, a, 2).has(3 * W + 10)); // le Xénomorphe grimpe, pas l'humain
  const [p, c, d] = scene('uscm', 'penal', [[0, 'breacher', 10, 2], [1, 'scavenger', 10, 3]], { arena: 'ziggurat' }), hp = d.hp; A.ok(go(p, c, 'push', 10, 3).ok); A.deepEqual([d.x, d.y, d.prone, hp - d.hp], [10, 4, true, 1]);
  const [w, f, g] = scene('uscm', 'penal', [[0, 'rifle', 10, 4], [1, 'scavenger', 10, 3]], { arena: 'ziggurat' }); A.match(E.preview(w, { u: f.id, a: 'strike', x: 10, y: 3 }).why, /Contact/); A.equal(E.marks(w, 0, 10, 4).length, 0); A.ok(E.preview(w, { u: f.id, a: 'rivet', x: 10, y: 3 }).parts.some(x => x[0] === 'Parapet'));
  g.x = 14; g.y = 2; f.x = 8; f.y = 2; A.match(E.preview(w, { u: f.id, a: 'rivet', x: 14, y: 2 }).why, /vue/);
});
test('17 équipement : bottes, brassards, filet, limites', () => {
  const r = E.starter('uscm'); r[0].eq = ['boots', 'plate']; A.match(E.rosterError(r), /équipement/); r[0].eq = ['plate', 'net']; A.equal(E.rosterError(r), null); A.equal(E.cost(r), E.cost(E.starter('uscm')) + 60);
  const [s, u, e] = scene('uscm', 'hive', [[0, 'recruit', 9, 4], [1, 'drone', 10, 4]]); u.eq = ['boots', 'net']; u.ch.net = 1; const hp = u.hp; go(s, u, 'strike', 10, 4); A.equal(u.hp, hp); A.equal(e.hp, 7); A.ok(E.acts(u).includes('net'));
});
test('Carnage : danger annoncé un round avant, Reine, Facehuggers ; l’IA ne lit pas le futur', () => {
  const s = E.createMatch(cfg(9, 'uscm', 'hive', 'khepri', { carn: { haz: true, beast: true, swarm: true } })); E.apply(s, { a: 'ready', t: 0 }); E.apply(s, { a: 'ready', t: 1 }); A.ok(s.haz.length && s.haz.every(h => h.r === s.round + 1)); const u = s.units.find(q => q.on), z = s.haz.find(h => h.k !== 'beast'); u.x = z.x; u.y = z.y; const hp = u.hp, ev = skip(s); A.ok(ev.some(e => e.e === 'hazard')); A.ok(u.hp <= hp - 3);
  A.equal(s.objs.filter(o => o.t === 'beast').length, 1); A.ok(s.objs.some(o => o.t === 'larva')); const c = E.clone(s); c.sim = true; const r = c.rng; skip(c); A.equal(c.rng, r);
  const b = s.objs.find(o => o.t === 'beast'); b.hp = 1; b.x = 12; b.y = 1; const k = s.units.find(q => q.on && q.team === s.turn && q.key.startsWith('uscm')) || s.units.find(q => q.on && q.team === s.turn); k.x = 13; k.y = 1; k.prone = k.snare = false; A.ok(go(s, k, 'strike', 12, 1).ok); A.equal(s.mis.beast, 1); A.ok(!s.haz.some(h => h.k === 'beast'));
});
test('missions : relais, cage, archives, évacuation, verrou', () => {
  const S = (scn, o) => { const c = cfg(5, 'uscm', 'penal', 'dock', { scn: { halves: 1, len: 6, recv: 0, ...scn } }); if (o) c.teams[0].roster.push(o); const s = E.createMatch(c); E.apply(s, { a: 'ready', t: 0 }); E.apply(s, { a: 'ready', t: 1 }); for (const u of s.units) if (u.team === 0 && u.on && u.id) u.on = false; s.turn = 0; const u = s.units[0]; Object.assign(u, { on: true }); return [s, u]; };
  let [s, u] = S({ relays: [[15, 3]], goal: [['relay', 1], ['goals', 1]] }); hold(s, u); u.x = 23; u.y = 6; A.match(E.whyNot(s, u, 'score'), /relais/); u.x = 14; u.y = 3; s.objs[0].hp = 1; A.ok(go(s, u, 'strike', 15, 3).ok); A.equal(s.phase, 'play'); u.acted = false; s.turn = 0; u.x = 23; u.y = 6; s.nexus.x = 23; A.ok(go(s, u, 'score').ok); A.equal(s.phase, 'end'); A.equal(s.winner, 0);
  [s, u] = S({ cage: [13, 6], goal: [['free']] }, { key: 'uscm_recruit', name: 'Captif', sk: [], held: true }); u.x = 12; u.y = 6; s.objs[0].hp = 1; go(s, u, 'strike', 13, 6); A.equal(s.winner, 0); A.ok(s.units.find(q => q.name === 'Captif').on);
  [s, u] = S({ data: [[9, 6]], goal: [['data', 1]] }); u.x = 8; u.y = 5; go(s, u, 'move', 9, 6); A.equal(s.why, 'Objectif rempli');
  [s, u] = S({ hold: 2, goal: [['exit', 1]] }); u.x = 23; u.y = 6; A.match(E.whyNot(s, u, 'exit'), /round 3/); s.round = 3; A.ok(go(s, u, 'exit').ok); A.equal(s.winner, 0);
  [s, u] = S({ goal: [['goals', 1]] }); while (s.phase !== 'end') skip(s); A.equal(s.winner, 1);
});
test('Stars : interdites hors Chroniques, une seule sur le terrain', () => {
  const r = [{ key: 'uscm_Lhicks', sk: [] }, ...E.starter('uscm')]; A.match(E.rosterError(r, 0), /Stars/); A.equal(E.rosterError(r, 0, 1), null); r.push({ key: 'uscm_Lvasquez', sk: [] }); A.match(E.rosterError(r, 0, 1), /Stars/);
});
test('stabilité : modes variés joués par l’IA et rejoués à l’identique', () => {
  const O = [{ express: true }, { tournament: true }, { carn: { haz: true, beast: true, swarm: true } }, { toss: true }]; for (let i = 0; i < 12; i++) { const c = cfg(70 + i, FACTIONS[i % 9].id, FACTIONS[(i + 4) % 9].id, ARENAS[i].id, O[i % 4]), { s, cmds } = play(c); A.equal(E.hash(E.replay(c, cmds)), E.hash(s)); if (c.tournament) A.ok(s.winner >= 0); }
});
test('scénario : Facehugger du Carrier, étreinte à 60 %, jamais sur une espèce non hôte', () => {
  const r = [...E.starter('hive').slice(1), { key: 'hive_carrier', name: '', sk: [] }]; A.match(E.rosterError(r), /scénarios/); A.equal(E.rosterError(r, 1000, 0, true), null);
  const [s, u, e, f] = scene('hive', 'uscm', [[0, 'drone', 9, 3], [1, 'recruit', 12, 3], [1, 'recruit', 20, 3]]); Object.assign(u, { key: 'hive_carrier', ch: { spawn: 1 } }); A.match(E.whyNot(s, u, 'spawn'), /Scénario/); s.scn = { goal: [['play']] };
  A.match(E.whyNot(s, u, 'hug'), /Aucun/); A.ok(go(s, u, 'spawn').ok); const o = s.objs.find(o => o.t === 'larva'); A.ok(E.dist(o, u) === 1 && o.hp === 1); Object.assign(u, { acted: false, ap: 2 }); s.turn = 0; s.active = null; A.match(E.preview(s, { u: u.id, a: 'hug', x: 20, y: 3 }).why, /loin/);
  A.ok(go(s, u, 'hug', 11, 3).ok); A.equal(o.x, 11); A.equal(E.preview(s, { u: u.id, a: 'hug', x: 12, y: 3 }).p, 60); A.ok(go(s, u, 'hug', 12, 3).ok); A.ok(e.snare && !f.snare); A.equal(s.objs.length, 0);
});
