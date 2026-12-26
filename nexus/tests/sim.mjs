import { FACTIONS, ARENAS, ACTIONS } from '../src/data.js';
import { createMatch, apply, starter, hash, replay } from '../src/engine.js';
import { think } from '../src/ai.js';
export function play(cfg, lv = [0, 0]) {
  const s = createMatch(cfg), cmds = []; let n = 0;
  while (s.phase !== 'end') {
    const c = think(s, lv[s.phase === 'setup' ? 0 : s.turn]), r = apply(s, c);
    if (!r.ok) throw Error('IA illégale ' + JSON.stringify(c) + ' ' + r.why);
    cmds.push(c); if (++n > 2000) throw Error('match sans fin');
  }
  return { s, cmds };
}
export const cfg = (seed, a, b, arena, o) => ({ seed, arena, ...o, teams: [a, b].map(f => ({ fac: f, roster: starter(f) })) });
/** Relevé d'un match : part des PA en tirs, activations par profil, rounds sans prise ni dépôt. */
export function measure(c, cmds) {
  const s = createMatch(c), m = { use: {}, ap: [0, 0], shot: [0, 0], kind: [{}, {}], idle: 0, rounds: 0 }; let last = 0, moved = false;
  for (const k of cmds) {
    const u = s.units.find(q => q.id === k.u), r = s.round + s.half * 100, ev = apply(s, k).ev || []; if (s.phase !== 'play') continue;
    if (u && k.a !== 'end') { const a = ACTIONS[k.a]; m.ap[u.team] += a.ap; if (a.shot) m.shot[u.team] += a.ap; m.use[u.key] = (m.use[u.key] || 0) + 1; m.kind[u.team][k.a] = (m.kind[u.team][k.a] || 0) + 1; }
    if (ev.some(e => ['take', 'goal', 'pickup', 'catch', 'steal'].includes(e.e)) || ['pickup', 'secure', 'pass', 'handoff', 'score'].includes(k.a)) moved = true;
    if (r !== last) { m.rounds++; if (!moved) m.idle++; moved = false; last = r; }
  }
  return m;
}
if (process.argv[1]?.endsWith('sim.mjs')) {
  const [, , n = 30, lv = 1, off = 0, opt = '{}'] = process.argv, OPT = JSON.parse(opt), W = {}, t0 = Date.now(); let goals = 0, draws = 0, ko = 0, recvWin = 0, dec = 0, left = 0, idle = 0, rounds = 0; const F = {}, use = {};
  for (let i = +off; i < +off + +n; i++) {
    const a = FACTIONS[i % 9], b = FACTIONS[(i + 1 + (i / 9 | 0) % 8) % 9], c = cfg(1000 + i, a.id, b.id, ARENAS[i % 12].id, OPT), { s, cmds } = play(c, [+lv, +lv]);
    if (hash(replay(c, cmds)) !== hash(s)) throw Error('rejeu divergent');
    goals += s.stats[0].goals + s.stats[1].goals; ko += s.stats[0].ko + s.stats[1].ko; draws += s.winner < 0;
    if (s.winner >= 0) { dec++; recvWin += s.winner === s.recv0; left += s.winner === 0; }
    const m = measure(c, cmds); idle += m.idle; rounds += m.rounds; for (const [k, v] of Object.entries(m.use)) use[k] = (use[k] || 0) + v;
    [a, b].forEach((f, t) => { const w = W[f.id] ??= [0, 0, 0]; w[s.winner < 0 ? 1 : s.winner === t ? 0 : 2]++; const q = F[f.id] ??= { n: 0, ap: 0, shot: 0, goals: 0, ko: 0, act: {} }; q.n++; q.ap += m.ap[t]; q.shot += m.shot[t]; q.goals += s.stats[t].goals; q.ko += s.stats[t].ko; for (const [k, v] of Object.entries(m.kind[t])) q.act[k] = (q.act[k] || 0) + v; });
  }
  console.log(JSON.stringify({ n: +n, ms: Date.now() - t0, goals: goals / n, ko: ko / n, draws, recvWin: recvWin + '/' + dec, left: left + '/' + dec, idle: +(idle / rounds).toFixed(2), W, F, use }));
}
