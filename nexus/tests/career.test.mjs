import test from 'node:test'; import assert from 'node:assert/strict';
import * as C from '../src/career.js'; import * as S from '../src/story.js'; import { createMatch, grid, apply } from '../src/engine.js'; import { think } from '../src/ai.js'; import { W } from '../src/data.js'; import { play } from './sim.mjs';

test('trois saisons complètes se jouent jusqu’au titre, chacun rencontrant chacun', () => {
  const c = C.newCareer('hive', 'Essai', 12, true); assert.equal(new Set(c.roster.map(r => r.name)).size, c.roster.length);
  for (let k = 0; k < 3; k++) {
    const seen = new Set(); while (c.stage !== 'done') {
      const f = C.fixtures(c), m = C.myMatch(c); if (c.stage === 'league') f.forEach(x => seen.add([...x].sort().join()));
      const s = m && createMatch(C.matchCfg(c, m)); if (s) { s.phase = 'end'; s.winner = m.indexOf(0); s.units.filter(u => u.team === s.winner).slice(0, 3).forEach(u => { u.out = true; }); }
      C.closeDay(c, s, m, f.filter(x => x !== m).map((x, i) => [x, [i * 3, 3]])); assert.ok(c.cash >= 0 && c.day < 12);
    }
    assert.equal(seen.size, 28); assert.ok(C.fieldRoster(c).length >= 7); while (C.nextSeason(c)) C.release(c, c.roster.at(-1).uid);
  }
  assert.deepEqual(C.parseSave(JSON.stringify({ v: 2, career: c })).career, JSON.parse(JSON.stringify(c)));
});
test('un import altéré est refusé', () => {
  const c = C.newCareer('uscm', '', 1); for (const t of ['{', '{"v":9}', JSON.stringify({ v: 2, career: { ...c, fac: 'zzz' } }), JSON.stringify({ v: 2, career: { ...c, roster: [{ key: 'cult_voice' }] } })]) assert.throws(() => C.parseSave(t));
});
test('récit : trois campagnes de douze missions, contrats, décisions, Chroniques', () => {
  for (const [id, c] of Object.entries(S.CAMPAIGNS)) {
    assert.equal(c.missions.length, 12); assert.equal(c.side.length, 6); assert.equal(c.ends.length, 3);
    for (const fac of c.facs) for (const x of [...c.missions, ...c.side]) for (const flags of [{}, Object.fromEntries(c.events.flatMap(e => e.opts.map(o => [o[1].flag, true])))]) {
      const k = S.newCamp(id, fac); k.flags = flags; k.up = { inf: 3, arm: 3, tac: 3, rec: 3 }; k.hurt = [1, 2, 3, 4]; const cfg = S.missionCfg(k, x, 5), s = createMatch(cfg); cells(s, x.name);
      assert.ok(cfg.teams.every(t => t.roster.length >= 7 && t.roster.length <= 12), x.name); assert.ok(S.goalText(x.scn).length > 5); if (x.scn.cage) assert.ok(s.units.some(u => u.held)); if (x.scn.data) assert.ok(x.scn.data.length >= x.scn.goal.find(g => g[0] === 'data')[1]);
    }
    const k = S.newCamp(id, c.facs[0]); k.cash = 500; for (k.step = 0; k.step <= 12; k.step++) for (let e; (e = S.pendingEvent(k));) assert.equal(S.decide(k, e.i, 0), null); assert.equal(k.ev.length, c.events.length);
    for (const z of Object.keys(k.up)) { while (!S.upgrade(k, z)); assert.ok(k.cash >= 0); }
  }
  assert.equal(new Set(S.CHRONICLES.map(x => x.star)).size, 12); for (const x of S.CHRONICLES) cells(createMatch(S.chronicleCfg(x, 3)), x.name);
});
const cells = (s, n) => { for (const o of s.objs) { assert.equal(grid(s)[o.y * W + o.x], 0, `${n} : ${o.t} sur un obstacle`); if (['relay', 'cage'].includes(o.t)) assert.equal(grid(s).lv?.[o.y * W + o.x] || 0, 0, n); } };
test('missions jouées de bout en bout par l’ordinateur', () => {
  for (const [id, c] of Object.entries(S.CAMPAIGNS)) for (const [n, x] of c.missions.entries()) { if (n % 3 !== (id.length % 3)) continue; const k = S.newCamp(id, c.facs[0]), { s } = play(S.missionCfg(k, x, 11 + n)); assert.equal(s.phase, 'end'); S.closeMission(k, s, null); assert.ok(k.cash > 40); }
});
test('club : équipement, contrat, visiteurs, intersaison, départage direct', () => {
  const c = C.newCareer('yautja', '', 5); c.cash = 900; const u = c.roster[0].uid; assert.equal(C.equip(c, u, 'boots'), null); assert.match(C.equip(c, u, 'cell'), /indisponible/); c.infra.arm = 2; assert.equal(C.equip(c, u, 'cell'), null); assert.equal(C.equip(c, u, 'plate'), null); assert.deepEqual(c.roster[0].eq, ['cell', 'plate']);
  assert.ok(createMatch(C.matchCfg(c, C.myMatch(c))).units.some(q => q.eq.length === 2));
  for (let d = 0; d < 7; d++) { c.day = d; for (const n of [0, 1]) { const z = structuredClone(c); if (C.visitOf(z)) { C.visit(z, n); assert.ok(z.news[0].length > 5 && z.cash >= 0); assert.equal(C.visitOf(z), null); } } } c.day = 0;
  c.roster.forEach(r => { r.xp = 60; }); assert.match(C.nextSeason(c), /Budget/);
  const d = C.newCareer('uscm', '', 6); d.teams[1].pts = d.teams[2].pts = 9; d.teams[1].dif = 6; d.results.push({ stage: 'league', m: [1, 2], g: [0, 3], w: 1 }); assert.deepEqual(C.table(d).slice(0, 2).map(t => t.i), [2, 1]);
  assert.equal(C.parseSave(JSON.stringify({ v: 1, career: { ...d, lots: undefined, ev: undefined } })).v, C.SAVE_V);
});
test('chaque mission, contrat et Chronique se gagne face à un adversaire passif', { timeout: 240000 }, () => {
  const all = [...Object.entries(S.CAMPAIGNS).flatMap(([id, c]) => [...c.missions, ...c.side].map(x => [x, z => S.missionCfg(S.newCamp(id, c.facs[0]), x, z)])), ...S.CHRONICLES.map(x => [x, z => S.chronicleCfg(x, z)])];
  const won = cfg => { const s = createMatch(cfg); while (s.phase !== 'end') apply(s, s.phase === 'play' && s.turn === 1 ? { a: 'end', u: s.units.find(u => u.on && u.team === 1 && !u.acted).id } : think(s, 1)); return s.winner === 0; };
  for (const [x, f] of all) if (x.scn.goal[0][0] !== 'inter') assert.ok([4, 5, 6].some(z => won(f(z))), x.name); // « inter » exige un adversaire actif
});
