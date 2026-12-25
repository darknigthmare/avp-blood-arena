import { FACTIONS, ARENAS } from '../src/data.js';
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
if (process.argv[1].endsWith('sim.mjs')) {
  const [, , n = 30, lv = 1, off = 0, opt = '{}'] = process.argv, OPT = JSON.parse(opt), W = {}, t0 = Date.now(); let goals = 0, draws = 0, ko = 0, recvWin = 0, dec = 0;
  for (let i = +off; i < +off + +n; i++) {
    const a = FACTIONS[i % 9], b = FACTIONS[(i + 1 + (i / 9 | 0) % 8) % 9], c = cfg(1000 + i, a.id, b.id, ARENAS[i % 12].id, OPT), { s, cmds } = play(c, [+lv, +lv]);
    if (hash(replay(c, cmds)) !== hash(s)) throw Error('rejeu divergent');
    goals += s.stats[0].goals + s.stats[1].goals; ko += s.stats[0].ko + s.stats[1].ko; draws += s.winner < 0;
    if (s.winner >= 0) { dec++; recvWin += s.winner === s.recv0; }
    [a, b].forEach((f, t) => { const w = W[f.id] ??= [0, 0, 0]; w[s.winner < 0 ? 1 : s.winner === t ? 0 : 2]++; });
  }
  console.log(JSON.stringify({ n: +n, ms: Date.now() - t0, goals: goals / n, ko: ko / n, draws, recvWin: recvWin + '/' + dec, W }));
}
