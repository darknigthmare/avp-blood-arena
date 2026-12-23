import test from 'node:test'; import assert from 'node:assert/strict';
import * as C from '../src/career.js'; import { createMatch, roundOf, starter } from '../src/engine.js'; import { FACTIONS, UNITS } from '../src/data.js';

test('trois saisons complètes se jouent jusqu’au titre, chacun rencontrant chacun', () => {
  const c = C.newCareer('nac', 'Essai', 12, true); assert.equal(new Set(c.roster.map(r => r.name)).size, c.roster.length);
  for (let k = 0; k < 3; k++) {
    const seen = new Set(); while (c.stage !== 'done') {
      const f = C.fixtures(c), m = C.myMatch(c); if (c.stage === 'league') f.forEach(x => seen.add([...x].sort().join()));
      const s = m && createMatch(C.matchCfg(c, m)); if (s) { s.phase = 'end'; s.winner = m.indexOf(0); s.units.filter(u => u.team === s.winner).slice(0, 3).forEach(u => { u.out = true; }); }
      C.closeDay(c, s, m, f.filter(x => x !== m).map((x, i) => [x, [i * 3, 3]])); assert.ok(c.cash >= 0 && c.day < 12);
    }
    assert.equal(seen.size, 28); assert.ok(C.fieldRoster(c).length >= 7); C.nextSeason(c);
  }
  assert.deepEqual(C.parseSave(JSON.stringify({ v: 1, career: c })).career, JSON.parse(JSON.stringify(c)));
});
test('un import altéré est refusé', () => {
  const c = C.newCareer('hal', '', 1); for (const t of ['{', '{"v":9}', JSON.stringify({ v: 1, career: { ...c, fac: 'zzz' } }), JSON.stringify({ v: 1, career: { ...c, roster: [{ key: 'myc_mere' }] } })]) assert.throws(() => C.parseSave(t));
});
test('chaque mission démarre et les données sont complètes', () => {
  for (const m of C.MISSIONS) for (const f of FACTIONS) { const s = createMatch(C.missionCfg(m, f.id, 1)); assert.equal(roundOf(s), 1); assert.equal(typeof C.goalOf(m)[1](s), 'boolean'); }
  for (const f of FACTIONS) assert.ok(starter(f.id).every(r => UNITS[r.key]));
});
