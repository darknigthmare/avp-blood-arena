import test from 'node:test'; import A from 'node:assert/strict'; import { readFile } from 'node:fs/promises';
import * as E from '../src/engine.js'; import * as S from '../src/story.js'; import { think } from '../src/ai.js'; import { UNITS } from '../src/data.js'; import { cfg } from './sim.mjs'; import * as I from '../src/i18n.js'; import EN from '../src/en.js';
const live = c => { const s = E.createMatch(c); for (const t of [0, 1]) E.apply(s, { a: 'ready', t }); return s; }, end = s => { const u = s.units.find(q => !E.whyNot(s, q, 'end')) || s.units.find(q => q.on && q.team === s.turn && !q.acted && (!s.ally || !!q.ally === E.guest(s))); return E.apply(s, { a: 'end', u: u.id }); };
test('un match enregistré sous nexus-4 se rejoue à l’identique', async () => { const f = JSON.parse(await readFile(new URL('match-nexus-4.json', import.meta.url), 'utf8')); A.equal(f.cfg.v || f.v, 'nexus-4'); A.equal(E.hash(E.replay({ ...f.cfg, v: 'nexus-4' }, f.cmds)), f.hash); });
test('course du porteur : esquive favorisée depuis nexus-5 seulement', () => {
  const p = (v, h, me = 'uscm', foe = 'hive') => { const s = live({ ...cfg(3, me, foe, 'dock'), v }); for (const u of s.units) if (u.on) { u.x = u.team ? 20 : 2; u.y = u.id % 10; } const [a, b] = [0, 1].map(t => s.units.find(u => u.on && u.team === t)); Object.assign(a, { x: 11, y: 5 }); Object.assign(b, { x: 12, y: 5 }); s.turn = 0; s.nexus = { ...s.nexus, h: h ? a.id : null, x: h ? 11 : 1, y: h ? 5 : 1 }; const c = E.targets(s, a, 'move').map(q => E.preview(s, q)).find(q => q.p < 100); A.ok(c); return c.p; };
  A.equal(p('nexus-4', true), p('nexus-4', false)); A.equal(p('nexus-5', false), p('nexus-4', false)); A.equal(p('nexus-5', true), Math.min(95, p('nexus-5', false) + E.RULES.rush)); A.equal(p('nexus-5', true, 'hive', 'uscm'), p('nexus-5', false, 'hive', 'uscm') + E.RULES.claw);
});
test('la Reine marche deux cases puis frappe sa proie annoncée ; hors de portée, la proie est sauve', () => {
  const set = (x, y) => { const s = live(cfg(9, 'uscm', 'hive', 'khepri', { carn: { haz: false, beast: true, swarm: false } })), b = s.objs.find(o => o.t === 'beast'), u = s.units.find(q => q.on && q.team === 0); for (const q of s.units) if (q !== u) q.on = false; const v = s.units.find(q => q.team === 1 && !q.out); Object.assign(v, { on: true, x: 21, y: 11 }); b.x = 3; b.y = 1; Object.assign(u, { x, y }); b.prey = u.id; return { s, b, u }; };
  const round = z => { const ev = [], r = z.s.round; while (z.s.phase === 'play' && z.s.round === r) ev.push(...end(z.s).ev); return ev; };
  const near = set(6, 1); A.equal(E.hunted(near.s)?.id, near.u.id); const ev = round(near), m = ev.find(e => e.e === 'maul'); A.ok(m && m.t === near.u.id); A.equal(m.ok, m.r < m.p); A.ok(ev.filter(e => e.e === 'beast').every(e => E.dist(...e.path) <= 2));
  const far = set(14, 9); A.equal(E.hunted(far.s) || null, null); const x = round(far); A.ok(!x.some(e => e.e === 'maul')); A.ok(E.dist(far.b, { x: 3, y: 1 }) <= 4);
});
test('« Adversaires d’hier » : le troisième camp est allié, autonome, et doit s’évader', () => {
  let n = 0; for (const [id, k] of Object.entries(S.CAMPAIGNS)) for (const x of k.missions || k.steps || []) if (x.scn?.ally) { n++;
    const s = live(S.missionCfg(S.newCamp(id, k.facs?.[0] || k.fac?.[0] || 'uscm'), x, 5)), al = s.units.filter(u => u.ally); A.ok(s.ally && al.length === 4 && al.every(u => u.team === 0 && UNITS[u.key].fac === s.ally.fac)); A.notEqual(s.ally.fac, s.teams[0].fac); A.ok(E.goalList(s.scn).some(g => g.k === 'pact'));
    const seq = []; let q = 0; while (s.phase === 'play' && s.round === 1 && q++ < 80) { if (s.turn === 0) { const g = E.guest(s), wrong = s.units.find(u => u.on && u.team === 0 && !u.acted && !!u.ally !== g); if (wrong && s.active == null) A.ok(E.whyNot(s, wrong, 'move')); seq.push(g); } end(s); }
    A.ok(seq.length > 6 && seq.slice(0, 6).every((g, i) => !i || g !== seq[i - 1]), 'alternance ' + seq); A.notEqual(s.ally, s.teams[0]);
    const z = E.createMatch(S.missionCfg(S.newCamp(id, k.facs?.[0] || k.fac?.[0] || 'uscm'), x, 5)), cmds = []; while (z.phase !== 'end' && cmds.length < 900) { const c = think(z, 0); A.equal(E.apply(z, c).ok, true); cmds.push(c); } A.equal(z.phase, 'end'); A.equal(E.hash(E.replay(S.missionCfg(S.newCamp(id, k.facs?.[0] || k.fac?.[0] || 'uscm'), x, 5), cmds)), E.hash(z)); }
  A.equal(n, 1);
});
test('anglais : sans dictionnaire rien ne change ; avec lui, données, règles et phrases composées sont traduites', async () => {
  A.equal(I.tr('Classé'), 'Classé'); I.load(EN);
  for (const [a, b] of [['3 dégâts', '3 damage'], ['2 à 1', '2 to 1'], ['Terminer le match, puis déposer 1 Nexus', 'Finish the match, then deposit 1 Nexus'], ['Bottes scellées (20)', 'Sealed boots (20)']]) A.equal(I.tr(a), b);
  const D = await import('../src/data.js'), T = []; for (const f of D.FACTIONS) { T.push(f.name, f.motto); for (const u of f.units) T.push(u.name); } for (const a of Object.values(D.ACTIONS)) T.push(a.n || a.name); for (const a of D.ARENAS) T.push(a.text); I.missing.clear(); for (const t of T) if (t) I.tr(t); A.deepEqual([...I.missing], []);
});
test('compensations nexus-5 : quatre tirs aux Marines, Élan à l’effectif le moins cher, jamais dans les anciennes archives ni en mission', () => {
  const s = v => live({ ...cfg(4, 'uscm', 'yautja', 'dock'), v }), a = s('nexus-5'), b = s('nexus-4'); A.deepEqual(a.teams.map(t => [t.shots, t.mom]), [[4, 2], [2, 0]]); A.deepEqual(b.teams.map(t => [t.shots, t.mom]), [[2, 0], [2, 0]]);
  A.equal(E.createMatch({ ...cfg(4, 'uscm', 'yautja', 'dock'), scn: { halves: 1, len: 6, goal: [['win']] } }).teams[0].mom, 0);
});
