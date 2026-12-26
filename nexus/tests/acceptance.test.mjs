// Dossier 05 de la bible : identifiants R, D et scènes de la section D que les autres fichiers ne nomment pas.
import test from 'node:test'; import A from 'node:assert/strict'; import { readFile } from 'node:fs/promises';
import { UNITS, ACTIONS, ARENAS, DANGERS, TALENTS, EQUIP, FACTIONS, W, H } from '../src/data.js';
import * as E from '../src/engine.js'; import * as C from '../src/career.js'; import * as S from '../src/story.js'; import { think } from '../src/ai.js'; import { play, cfg } from './sim.mjs';
const scene = (a, b, list, arena = 'dock', o) => {
  const s = E.createMatch(cfg(7, a, b, arena, o)); for (const t of [0, 1]) E.apply(s, { a: 'ready', t }); for (const u of s.units) u.on = false;
  const out = list.map(([t, k, x, y]) => { const u = s.units.find(q => q.team === t && !q.on && q.key.endsWith('_' + k)); A.ok(u, k); return Object.assign(u, { on: true, x, y }); }); s.nexus = { x: 11, y: 13, h: null, lt: -1, lr: 0 }; s.turn = s.first = 0; s.haz = []; s.force = null; return [s, ...out];
};
const hold = (s, u) => { s.nexus = { x: u.x, y: u.y, h: u.id, lt: u.team, lr: s.round }; };
const go = (s, u, a, x, y, force = true) => { s.force = force; const r = E.apply(s, { u: u.id, a, x, y }); s.force = null; return r; };
const end = (s, u) => E.apply(s, { a: 'end', u: u.id });

test('R20 receveur déjà activé : il reçoit, il ne rejoue pas', () => {
  const [s, u, v] = scene('uscm', 'hive', [[0, 'rifle', 5, 5], [0, 'medic', 6, 5], [1, 'drone', 20, 2]]); hold(s, u); v.acted = true;
  A.ok(go(s, u, 'handoff', 6, 5).ok); A.equal(s.nexus.h, v.id); A.equal(go(s, v, 'move', 7, 5).ok, false); A.ok(v.acted);
});
test('R25 Nexus importé hors du terrain : la position n’est jamais crue, elle est recalculée', () => {
  const c = cfg(3, 'uscm', 'hive', 'dock'), { cmds } = play(c, [0, 0]), half = cmds.slice(0, 40), o = C.parseSave(JSON.stringify({ v: C.SAVE_V, match: { cfg: c, cmds: half, ctx: { mode: 'quick' }, nexus: { x: 99, y: 2 } } })), s = E.replay(o.match.cfg, o.match.cmds), n = s.nexus;
  A.ok(n.x >= 0 && n.x < W && n.y >= 0 && n.y < H); A.notEqual(E.grid(s)[n.y * W + n.x], 2); A.throws(() => E.replay(c, [...half, { a: 'move', u: 1, x: 99, y: 2 }]));
});
test('R35 deux camps éliminés par le même événement : le score départage, sinon nul', () => {
  for (const [score, w] of [[[3, 0], 0], [[0, 0], -1]]) {
    const [s, u, v] = scene('uscm', 'hive', [[0, 'rifle', 10, 5], [1, 'drone', 13, 5]], 'khepri', { carn: { haz: true } }); s.teams.forEach((t, i) => { t.score = score[i]; }); u.hp = v.hp = 1;
    s.haz = [u, v].map(q => ({ x: q.x, y: q.y, r: s.round + 1, k: 'pour' })); end(s, u); if (s.phase === 'play') end(s, v); A.equal(s.phase, 'end'); A.equal(s.winner, w);
  }
});
test('R63 prise du Nexus sur remise en jeu : aucun Élan', () => {
  const [s, u] = scene('uscm', 'hive', [[0, 'rifle', 5, 5], [1, 'drone', 20, 2]]); s.nexus = { x: 5, y: 5, h: null, lt: -1, lr: 0 }; const m = s.teams[0].mom; A.ok(go(s, u, 'pickup', 5, 5).ok); A.equal(s.nexus.h, u.id); A.equal(s.teams[0].mom, m);
});
test('R64 aucun soin sur une unité à zéro PV, aucune trousse perdue', () => {
  const [s, u, v] = scene('uscm', 'hive', [[0, 'medic', 5, 5], [0, 'rifle', 6, 5], [1, 'drone', 20, 2]]); Object.assign(v, { hp: 0, out: true, on: false }); const h = E.hash(s); A.equal(go(s, u, 'heal', 6, 5).ok, false); A.equal(E.hash(s), h);
});
test('R66 réserviste éliminé : jamais aligné à la remise en jeu', () => {
  const [s, u] = scene('uscm', 'hive', [[0, 'rifle', 21, 5], [1, 'drone', 3, 2]]); const dead = s.units.find(q => q.team === 0 && !q.on); Object.assign(dead, { out: true, hp: 0 });
  for (let y = 0; y < H; y++) if (s.phase === 'play') for (let x = W - 3; x < W; x++) { const z = structuredClone(s), q = z.units.find(k => k.id === u.id); Object.assign(q, { x, y }); hold(z, q); if (go(z, q, 'score').ok) { A.equal(z.teams[0].score, 3); A.ok(!z.units.find(k => k.id === dead.id).on); return; } } A.fail('aucun dépôt');
});
test('R67 sept unités contre trois : aucune activation en plus pour le camp réduit', () => {
  const [s] = scene('uscm', 'hive', [...[1, 2, 3].map(y => [0, 'rifle', 4, y + 3]), ...[2, 3, 4, 5, 6].map(y => [1, 'drone', 20, y]).slice(0, 3), [1, 'runner', 20, 9], [1, 'runner', 20, 10]].filter(([t, k], i, l) => l.slice(0, i).filter(q => q[0] === t && q[1] === k).length < 3));
  const n = [0, 1].map(t => s.units.filter(u => u.on && u.team === t).length), seen = [0, 0], r = s.round; while (s.round === r && s.phase === 'play') { const u = s.units.find(q => q.on && q.team === s.turn && !q.acted); seen[u.team]++; A.ok(end(s, u).ok); } A.deepEqual(seen, n);
});
test('R68 un PA abandonné ne passe à personne', () => {
  const [s, u, v, f] = scene('uscm', 'hive', [[0, 'rifle', 5, 5], [0, 'medic', 5, 8], [1, 'drone', 20, 2]]); go(s, u, 'move', 6, 5); A.ok(end(s, u).ok); A.equal(go(s, u, 'strike', 7, 5).ok, false); end(s, f); A.equal(E.brief(s, { u: v.id, a: 'move', x: 6, y: 8 }).ap, 1);
});
test('D02 D10 D11 commandes refusées ou envoyées deux fois : aucun coût, même résultat', () => {
  const c = cfg(21, 'uscm', 'corp', 'dock'), { s, cmds } = play(c), z = E.createMatch(c); let dup = 0;
  for (const k of cmds) { const r = z.half * 99 + z.round; A.ok(E.apply(z, k).ok); const h = E.hash(z); E.apply(z, { a: 'move', u: 999, x: 1, y: 1 }); if (['sprint', 'strike'].includes(k.a) && z.phase === 'play' && z.half * 99 + z.round === r) { A.equal(E.apply(z, k).ok, false); dup++; } A.equal(E.hash(z), h); } A.ok(dup > 5); A.equal(E.hash(z), E.hash(s));
});
test('D03 D04 D12 le moteur et l’IA n’importent ni image, ni son, ni animation', async () => {
  for (const f of ['engine', 'ai', 'data', 'career', 'story', 'names']) for (const [, m] of (await readFile(new URL(`../src/${f}.js`, import.meta.url), 'utf8')).matchAll(/from '([^']+)'/g)) A.ok(['./data.js', './engine.js', './names.js', './career.js', './ai.js', './story.js'].includes(m), `${f} importe ${m}`);
});
test('D06 D07 version inconnue, texte corrompu ou trop lourd : erreur lisible', () => {
  for (const t of [JSON.stringify({ v: 99 }), '{"v":3,', 'x'.repeat(3e6)]) A.throws(() => C.parseSave(t), e => e.message.length > 5);
  A.throws(() => E.createMatch({ ...cfg(1, 'uscm', 'hive', 'dock'), v: 'nexus-9' }), /inconnu/);
});
test('D08 le stockage refusé garde la partie et propose l’export', async () => {
  const m = await readFile(new URL('../src/main.js', import.meta.url), 'utf8'), f = m.match(/const store = .*\n/)[0]; let said = 0; const store = Function('localStorage', 'KEY', 'save', 'toast', `${f}; return store;`)({ setItem() { throw Error('plein'); } }, 'k', { a: 1 }, t => { said++; A.match(t, /export/); }); store(); store(); A.equal(said, 1); A.equal(store.down, true);
});
test('D09 un match enregistré sous nexus-3 se relit avec ses règles', async () => {
  const f = JSON.parse(await readFile(new URL('match-nexus-3.json', import.meta.url), 'utf8')), o = C.parseSave(JSON.stringify({ v: C.SAVE_V, last: { cfg: f.cfg, cmds: f.cmds } })); A.equal(o.last.cfg.v, 'nexus-3');
  const s = E.replay(o.last.cfg, o.last.cmds); A.deepEqual({ score: s.teams.map(t => t.score), winner: s.winner, round: s.round, half: s.half, rng: s.rng, units: s.units.map(u => [u.id, u.x, u.y, u.hp, +!!u.out]) }, f.end);
});
test('danger de Carnage propre à chaque arène, annoncé un round avant', () => {
  A.deepEqual(Object.values(DANGERS).map(d => d.at).sort(), ARENAS.map(a => a.id).sort());
  for (const [k, d] of Object.entries(DANGERS)) { const seen = new Set(); let hit = 0; for (const seed of [1, 2, 3]) {
    const s = E.createMatch(cfg(seed, 'uscm', 'synthetics', d.at, { carn: { haz: true } })); for (const t of [0, 1]) E.apply(s, { a: 'ready', t });
    while (s.phase === 'play' && s.round < 5 && s.half === 1) { const u = s.units.find(q => q.on && q.team === s.turn && !q.acted), r = s.round, ev = end(s, u).ev; for (const e of ev) if (e.e === 'hazard' && e.k === k || e.e === 'pact') hit++; for (const h of s.haz) { seen.add(h.k); A.ok(h.r > r || h.r >= s.round); } } }
    A.ok(hit, k); if (d.form !== 'pair') A.deepEqual([...seen], [k]); }
});
test('formats : Nexus d’or et dernier camp debout', () => {
  const [s, u] = scene('uscm', 'hive', [[0, 'rifle', 21, 5], [1, 'drone', 3, 2]], 'dock', { golden: true }); let z; for (let y = 0; y < H && !z; y++) for (let x = W - 3; x < W && !z; x++) { const q = structuredClone(s), w = q.units.find(k => k.id === u.id); Object.assign(w, { x, y }); hold(q, w); if (go(q, w, 'score').ok) z = q; } A.equal(z.phase, 'end'); A.equal(z.winner, 0); A.equal(z.why, 'Nexus d’or');
  const l = E.createMatch(cfg(5, 'uscm', 'hive', 'dock', { last: true })); l.units.filter(q => q.team === 1).slice(0, 2).forEach(q => Object.assign(q, { out: true, on: false }));
  while (l.phase !== 'end') if (l.phase === 'setup') for (const t of [0, 1]) E.apply(l, { a: 'ready', t }); else end(l, l.units.find(q => q.on && q.team === l.turn && !q.acted)); A.equal(l.winner, 0); A.equal(l.why, 'Dernier camp debout');
});
test('talents : coûts de la bible', async () => {
  const md = await readFile(new URL('../../docs/bible/original-0.1/02_ROSTERS_COMPLETS.md', import.meta.url), 'utf8'), L = { receiver: 'Réception préparée', hands: 'Mains sûres', agile: 'Pas latéral', braced: 'Ancrage', medic: 'Soin renforcé', cooling: 'Batterie augmentée', steady: 'Discipline de feu', grip: 'Bras de levier' };
  for (const [k, n] of Object.entries(L)) A.equal(TALENTS[k][0], +md.match(new RegExp(`\\| ${n} \\| (\\d+) \\|`))[1], n);
});
test('effectif composé : dix à douze unités, 1 000 points, limites, talents', () => {
  for (const f of FACTIONS) A.equal(E.squadError(E.starter(f.id)), null, f.id); const l = E.starter('uscm'); A.match(E.squadError(l.slice(0, 9)), /10 à 12/); A.ok(E.squadError(Array(10).fill(l.find(r => UNITS[r.key].limit < 4)))); A.ok(E.squadError(l.map(r => ({ ...r, sk: ['grit'] })))); A.ok(E.squadError([{ ...l[0], eq: ['drone'] }, ...l.slice(1)]));
  for (const [k, [n]] of Object.entries(TALENTS)) A.ok(n >= 15 && n <= 25, k); A.ok(EQUIP.drone.scn);
});
test('aperçu : dépense, case d’arrivée et risque sans toucher à l’état', () => {
  const [s, u, v] = scene('uscm', 'hive', [[0, 'rifle', 5, 5], [1, 'drone', 6, 5]]), h = E.hash(s), b = E.brief(s, { u: u.id, a: 'push', x: 6, y: 5 }); A.equal(E.hash(s), h); A.ok(b.end.x > 6 || b.end.fall); A.equal(b.ap, 1); go(s, u, 'push', 6, 5); A.deepEqual([v.x, v.y], [b.end.x, b.end.y]); A.equal(s.teams[0].slams, b.use.find(q => q[0] === 'Plaquages du round')?.[2] ?? 2);
  const [z, g, w] = scene('uscm', 'hive', [[0, 'rifle', 5, 5], [1, 'drone', 8, 5]]), c = E.brief(z, { u: g.id, a: 'rivet', x: 8, y: 5 }), of = n => c.use.find(q => q[0] === n)[2]; go(z, g, 'rivet', 8, 5); A.deepEqual([g.ch.rivet, z.teams[0].shots], [of('Charges'), of('Tirs du round')]); A.ok(w.hp < UNITS[w.key].hp);
  const [r, q] = scene('uscm', 'hive', [[0, 'rifle', 5, 5], [1, 'drone', 20, 2]], 'dock', { carn: { beast: true } }), m = r.objs.find(o => o.t === 'beast'); Object.assign(m, { x: 6, y: 5 }); const p = E.preview(r, { u: q.id, a: 'strike', x: 6, y: 5 }); A.equal(p.dmg, Math.max(1, ACTIONS.strike.dmg - 2)); go(r, q, 'strike', 6, 5); A.equal(m.hp, 30 - p.dmg);
});
// ---------- Section D : petites scènes d'IA ----------
const run = (s, t = 0, lv = 1) => { const l = []; while (s.phase === 'play' && s.turn === t) { const c = think(s, lv), r = E.apply(s, c); A.ok(r.ok, r.why); l.push(c.a); if (l.length > 4) break; } return l; };
const goalCell = (s, u, d = 0) => { for (let x = W - 1; x > W - 5; x--) for (let y = 2; y < H; y++) { const z = structuredClone(s), q = z.units.find(k => k.id === u.id); Object.assign(q, { x, y }); hold(z, q); if (go(z, q, 'score').ok && !E.grid(s)[y * W + x - d]) return [x - d, y]; } };
test('IA : dépôt disponible, elle dépose au lieu de frapper', () => { const [s, u, v] = scene('uscm', 'hive', [[0, 'rifle', 12, 5], [1, 'drone', 12, 9], [1, 'drone', 2, 2]]), [x, y] = goalCell(s, u); Object.assign(u, { x, y }); Object.assign(v, { x: x - 1, y, hp: 1 }); hold(s, u); A.ok(run(s).includes('score')); A.equal(s.teams[0].score, 3); });
test('IA : porteur adverse à une case du but, elle s’en prend à lui', () => { const [s, u, v] = scene('hive', 'uscm', [[0, 'warrior', 12, 5], [1, 'rifle', 12, 9]]); Object.assign(v, { x: 2, y: 6 }); Object.assign(u, { x: 5, y: 6 }); s.turn = 0; hold(s, v); const l = run(s); A.ok(E.dist(u, v) <= 2 || s.nexus.h !== v.id, l.join()); });
test('IA : passe interceptable, chemin acide, tirs épuisés, lourd loin du Nexus : commande légale et tour fini', () => {
  const T = [
    () => { const [s, u] = scene('corp', 'hive', [[0, 'security', 6, 6], [0, 'retrieval', 11, 6], [1, 'drone', 8, 5], [1, 'runner', 9, 7]]); hold(s, u); return s; },
    () => { const [s, u] = scene('uscm', 'hive', [[0, 'rifle', 5, 5], [1, 'drone', 20, 2]]); s.nexus = { x: 8, y: 5, h: null, lt: -1, lr: 0 }; s.pools.push({ x: 6, y: 5, r: 9 }, { x: 7, y: 5, r: 9 }); u.hp = 1; s.t = u; return s; },
    () => { const [s] = scene('uscm', 'hive', [[0, 'rifle', 5, 5], [1, 'drone', 8, 5]]); s.teams[0].shots = 0; return s; },
    () => { const s = scene('synthetics', 'uscm', [[1, 'rifle', 20, 5]])[0], u = s.units.find(q => q.team === 0 && E.capTag(q) === 'lourd'); Object.assign(u, { on: true, x: 2, y: 2 }); s.nexus = { x: 20, y: 11, h: null, lt: -1, lr: 0 }; return s; }];
  for (const f of T) { const s = f(), t = s.t; delete s.t; const l = run(s); A.ok(l.length); A.ok(s.phase === 'end' || s.turn === 1 || s.round > 1); if (t) A.ok(!t.out, 'elle évite la flaque mortelle'); }
});
test('IA : équipe entièrement activée, la main passe', () => { const [s, u] = scene('uscm', 'hive', [[0, 'rifle', 5, 5], [1, 'drone', 20, 2], [1, 'drone', 20, 6]]); run(s); A.ok(u.acted); A.equal(s.turn, 1); run(s, 1); A.ok(s.round === 2 || s.turn === 1); });
// ---------- Carrière ----------
test('XP plafonnée à six par match, encadrement compris ; revenus et entretien exacts', () => {
  const c = C.newCareer('uscm', '', 8), m = C.myMatch(c), s = E.createMatch(C.matchCfg(c, m)), me = m.indexOf(0); c.staff = [{ job: 'coach', name: 'X' }]; const fee = C.upkeep(c), cash = c.cash; s.phase = 'end'; s.winner = me; const u = s.units.find(q => q.team === me && q.uid >= 0); u.on = true; Object.assign(u, { goals: 4, inters: 9, recs: 9, aids: 9 });
  C.closeDay(c, s, m, []); A.equal(c.roster.find(r => r.uid === u.uid).xp, 6); A.equal(c.cash, Math.max(0, cash + 90 - fee));
});
test('prêts et secours : jamais dans l’effectif, jamais revendables ; aide de l’outsider bornée par l’écart', () => {
  const c = C.newCareer('uscm', '', 9), m = C.myMatch(c), me = m.indexOf(0); c.roster.forEach((r, i) => { if (i > 3) r.out = 2; }); const loans = C.matchCfg(c, m).teams[me].roster.filter(r => !c.roster.some(q => q.uid === r.uid)); A.ok(loans.length); for (const r of loans) { const n = c.cash; C.release(c, r.uid); A.equal(c.cash, n); }
  for (let gap = 0; gap < 200; gap += 7) for (const f of ['loan', 'kit', 'gear']) { const l = E.starter('uscm'), a = C.aids(l, gap, 'uscm')[f]; if (a) { const q = a[1](l); A.ok(E.cost(q) - E.cost(l) <= gap, f + gap); A.equal(E.rosterError(q, 9999), null); } }
});
test('candidats nommés, talents réservés, retraite après séquelle, faveur rendue, deux clubs', () => {
  const c = C.newCareer('uscm', '', 10); A.equal(C.candidates(c).length, 1); c.infra.rec = 3; A.equal(C.candidates(c).length, 4); A.deepEqual(C.candidates(c), C.candidates(c)); c.cash = 900; c.roster.pop(); c.roster.length = 9; const x = C.candidates(c).find(q => c.roster.filter(r => r.key === q.key).length < UNITS[q.key].limit); A.equal(C.sign(c, x.id), null); A.equal(c.roster.at(-1).name, x.name); A.ok(!C.candidates(c).some(q => q.id === x.id)); A.match(C.sign(c, x.id), /parti/);
  for (const r of c.roster) for (const k of C.skillChoice(c, { ...r, sk: [] })) A.ok(k !== UNITS[r.key].pas && (!TALENTS[k][1] || TALENTS[k][1](UNITS[r.key])));
  const r = c.roster[0]; r.scar = true; r.out = 2; c.crisis = [r.uid]; A.equal(C.crisisOf(c), r); const n = c.roster.length; C.settle(c, true); A.equal(c.roster.length, n - 1); A.equal(c.hall.at(-1).name, r.name); A.equal(C.crisisOf(c), null);
  c.day = 1; c.favour = c.season * 10 - 2; const v = C.visitOf(c); A.match(v.who, /soigné/); C.visit(c, 0); A.equal(c.favour, undefined); A.equal(c.memo.length, 1);
  const o = C.parseSave(JSON.stringify({ v: C.SAVE_V, career: c, shelf: C.newCareer('hive', 'Fer', 2, true, true) })); A.equal(o.shelf.name, 'Fer'); A.throws(() => C.parseSave(JSON.stringify({ v: C.SAVE_V, shelf: { fac: 'zz' } })));
});
test('campagne : la rivale revient sans ses pertes et avec ses rancunes ; zones ouvertes par l’histoire', () => {
  const k = S.newCamp('black', 'uscm'), T = S.CAMPAIGNS.black, foe = T.missions[0].foe, s = E.createMatch(S.missionCfg(k, T.missions[0], 4)); s.phase = 'end'; s.winner = 0; const [a, b] = s.units.filter(u => u.team === 1 && u.uid < 10); a.out = true; b.kos = 1; S.closeMission(k, s, null);
  const l = S.rivals(k, foe); A.ok(!l.some(r => r.uid === a.uid)); A.ok(l.find(r => r.uid === b.uid).sk.includes('grit') || UNITS[b.key].pas === 'grit'); A.match(S.rivalNote(k, foe), /souvient/); A.equal(l.length, E.starter(foe, 1).length - 1);
  const z = S.newCamp('black', 'uscm'); z.cash = 999; A.match(S.upgrade(z, 'rec'), /première mission/); A.equal(S.upgrade(z, 'inf'), null); A.match(S.upgrade(z, 'inf'), /Brèche/);
});
test('mission dans le noir : cible cachée au-delà de trois cases, révélée par le drone', () => {
  const x = S.CAMPAIGNS.black.missions.find(m => m.scn.drone), s = E.createMatch(S.missionCfg(S.newCamp('black', 'uscm'), x, 3)); for (const t of [0, 1]) E.apply(s, { a: 'ready', t }); const o = s.objs.find(q => q.t === 'drone'), u = s.units.find(q => q.team === 0 && q.eq.includes('drone')), v = s.units.find(q => q.team === 1 && q.on); A.ok(o && u && E.inDark(s, 12, 3));
  Object.assign(u, { on: true, acted: false }); s.turn = 0; s.active = null; Object.assign(v, { x: 12, y: 3, scan: 0 }); A.ok(go(s, u, 'dronescan').ok); A.equal(v.scan, s.round); A.equal(u.ch.dronescan, 1);
});
