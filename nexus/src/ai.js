// IA d'utilité : mêmes commandes légales que le joueur, issues pondérées par les chances affichées.
import { W, H, ACTIONS, FAC } from './data.js';
import { clone, fork, apply, preview, targets, acts, whyNot, unit, side, isGoal, dist, def, marks, grid, canCarry, RULES, lastRound, linked, net, camp, guest, hunted } from './engine.js';

/** Pondérations de l'évaluation : WEIGHTS est réglée par entropie croisée sur 3 200 matchs miroirs, TASK sert aux missions où le Nexus ne compte pas. */
const TASK = { g: .5, run: .7, late: .12, keep: .2, hold: 26, hope: 150, slack: 4, mate: 2.6, back: 2.4, race: 15, field: .7, hp: 1.6, ko: 14, near: .75, mid: .45, again: .75, after: .2, now: .1, relay: 1 };
export const WEIGHTS = { g: .42, run: .73, late: .1, keep: .27, hold: 23.6, hope: 185.6, slack: 2.85, mate: 2.63, back: 2.63, race: 13.6, field: .6, hp: 2.34, ko: 10.5, near: .49, mid: .45, again: .83, after: .25, now: .09, relay: .89 };
const fields = {};
function goalField(s, dir) { // distance au but adverse, décor seul
  const k = s.arena + s.m + dir; if (fields[k]) return fields[k];
  const g = grid(s), f = new Float32Array(W * H).fill(99), q = [];
  for (let y = 5; y <= 8; y++) { const i = y * W + (dir > 0 ? W - 1 - s.m : s.m); f[i] = 0; q.push(i); }
  for (const c of q) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const x = c % W + dx, y = ((c / W) | 0) + dy, i = y * W + x;
    if (x < 0 || y < 0 || x >= W || y >= H || g[i] || f[i] !== 99 || (dx && dy && (g[c + dx] || g[c + dy * W])) || !linked(g, c, i) || g.lv?.[i] === 2) continue;
    f[i] = f[c] + 1; q.push(i);
  }
  if (g.lv) for (let i = 0; i < f.length; i++) if (g.lv[i] === 2) f[i] = Math.abs(i % W - (dir > 0 ? W - 1 : 0)) + 2; // passerelle : repère grossier, un porteur n'y va jamais
  return fields[k] = f;
}
/** Course réelle du porteur : contourner un marquage ou un corps coûte des cases. Files par coût entier, demi-cases. */
const COST = new Uint8Array(W * H), DONE = new Int16Array(W * H), ROW = Array.from({ length: 160 }, () => []);
function lane(s, h) {
  const g = grid(s), dir = side(s, h.team), gx = dir > 0 ? W - 1 - s.m : s.m; COST.fill(2); DONE.fill(999); for (const r of ROW) r.length = 0;
  for (const u of s.units) if (u.on && u !== h) {
    const foe = u.team !== h.team, up = !u.prone && !u.snare; COST[u.y * W + u.x] += foe ? up ? 12 : 8 : 4;
    if (foe && up) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = u.x + dx, y = u.y + dy; if ((dx || dy) && x >= 0 && y >= 0 && x < W && y < H) COST[y * W + x] += 2; }
  }
  for (const o of s.objs) if (o.t !== 'data') COST[o.y * W + o.x] += 10;
  const a = h.y * W + h.x; DONE[a] = 0; ROW[0].push(a);
  const nb = net(g);
  for (let k = 0; k < ROW.length; k++) for (const c of ROW[k]) {
    if (DONE[c] !== k) continue; const cy = (c / W) | 0, l = nb[c]; if (c % W === gx && cy >= 5 && cy <= 8) return k / 2;
    for (let z = 0; z < l.length; z += 3) {
      const i = l[z]; if (g.lv?.[i] === 2) continue; const n = k + COST[i]; if (n < DONE[i] && n < ROW.length) { DONE[i] = n; ROW[n].push(i); }
    }
  }
  return 60;
}
const toGoal = (s, t, u) => goalField(s, side(s, t))[u.y * W + u.x];

export function value(s, t, coach) {
  if (s.phase === 'end') return s.winner === t ? 5000 : s.winner < 0 ? 0 : -5000;
  const side0 = s.last ? .15 : s.scn && !s.scn.goal.some(([k]) => ['win', 'goals', 'concede', 'play'].includes(k)) ? .2 : 1; // le Nexus passe au second plan quand la mission ne le demande pas
  const Q = coach.w || (side0 === .2 ? TASK : WEIGHTS);
  let v = 120 * side0 * (s.teams[t].score - s.teams[1 - t].score) + 3 * (s.teams[t].mom - s.teams[1 - t].mom);
  const prey = hunted(s); if (prey) v -= (prey.team === t ? 1 : -1) * (prey.acted ? 9 : 3) * (s.nexus.h === prey.id ? 2 : 1); // proie annoncée de la Reine
  if (s.haz.length) for (const u of s.units) if (u.on && s.haz.some(z => z.x === u.x && z.y === u.y)) v -= (u.team === t ? 1 : -1) * (u.acted ? 7 : 2.5) * (s.nexus.h === u.id ? 2 : 1);
  const want = k => s.scn?.goal.some(g => g[0] === k), sg = t ? -1 : 1; // objectifs de mission : l'équipe 0 les cherche, l'autre s'y oppose
  if (want('target')) for (const u of s.units) if (u.tgt) { if (u.out) v += sg * 90; else { v -= sg * u.hp * 5; for (const a of s.units) if (a.on && a.team === 0 && !a.prone) v += sg * Math.max(0, 20 - dist(a, u)) * 1.2; } }
  if (want('kos')) { const low = Math.min(...s.units.filter(u => u.on && u.team === 1).map(u => u.hp)); v += sg * (60 * s.stats[0].ko - 5 * (low < 99 ? low : 0)); for (const a of s.units) if (a.on && a.team === 0) v -= sg * 1.5 * Math.min(24, ...s.units.filter(u => u.on && u.team === 1).map(u => dist(a, u) + u.hp * .3)); }
  if (want('beast')) { v += sg * 90 * s.mis.beast; for (const o of s.objs) if (o.t === 'beast') { v -= sg * o.hp * 4; for (const a of s.units) if (a.on && a.team === 0) v += sg * Math.max(0, 20 - dist(a, o)) * 1.2; } }
  for (const o of s.objs) if (o.t === 'relay' || o.t === 'cage' || o.t === 'data') { let q = 99; for (const a of s.units) if (a.on && a.team === 0) q = Math.min(q, dist(a, o)); v -= sg * Math.min(24, q) * 1.5; }
  for (const o of s.objs) if (o.t === 'larva' && o.team >= 0) { let q = 9; for (const a of s.units) if (a.on && a.team !== o.team && !a.snare) q = Math.min(q, dist(a, o)); v += (o.team === t ? 1 : -1) * (7 - q * .7); } else if (o.t === 'beast' || o.t === 'larva') v -= o.hp * .5; else if (o.t === 'relay' || o.t === 'cage') v += (t ? 1 : -1) * o.hp * 3; else if (o.t === 'data') v += (t ? 1 : -1) * 14; else if (o.t === 'drone') v += (o.team === t ? 1 : -1) * o.hp;
  if (want('exit')) { v += (t ? -1 : 1) * 110 * s.mis.out; for (const u of s.units) if (u.on && u.team === 0) v += (t ? -1 : 1) * (24 - Math.min(24, toGoal(s, 0, u))) * 3; }
  if (want('pact')) { v += sg * 110 * s.mis.pact; for (const u of s.units) if (u.on && u.ally) v += sg * (24 - Math.min(24, toGoal(s, 0, u))) * 3; }
  const n = s.nexus, h = n.h != null ? unit(s, n.h) : null;
  for (const u of s.units) {
    if (u.out) { v += (u.team === t ? -1 : 1) * (s.last ? 60 : Q.ko + def(u).cost * .08); continue; } if (!u.on) continue;
    const k = u.team === t ? 1 : -coach.agg;
    v += k * (u.hp * Q.hp - (u.prone ? 3.5 : 0) - (u.snare ? 5 : 0) - (u.supp ? 2 : 0) + (u.guard ? 1.2 : 0) + (u.veil ? 1.5 : 0));
  }
  if (h) {
    const k = h.team === t ? 1 : -1, d = lane(s, h), foes = s.units.filter(e => e.on && e.team !== h.team && !e.prone && !e.snare);
    // Un adversaire déjà activé ne menace le porteur que s'il rejoue avant lui au prochain round.
    const lateHit = h.acted ? (s.first === h.team ? Q.again : Q.after) : Q.now; // s.first ouvre CE round, l'autre camp ouvrira le suivant
    let live = 1; // probabilité grossière que le porteur garde le Nexus jusqu'à sa prochaine activation
    const mates = s.units.filter(a => a.on && a !== h && a.team === h.team && !a.prone && !a.snare && dist(a, h) === 1).length;
    const base = 65 - RULES.carrier - RULES.mate * Math.min(3, mates), risks = [];
    for (const e of foes) {
      const q = dist(e, h); if (q > def(e).m + 1) continue;
      const w = (e.acted ? lateHit : 1) * (q <= 1 ? 1 : q <= 3 ? Q.near : Q.mid) * (mates > 2 && q > 1 ? .7 : 1); // une cage occupe aussi les cases de contact
      risks.push(w * Math.max(10, base + 5 * (def(e).f - def(h).f)) / 100);
    }
    const quota = foes.length && s.teams[1 - h.team].slams || RULES.slams; // jetons de plaquage encore disponibles
    risks.sort((x, y) => y - x).slice(0, quota).forEach(r => { live *= 1 - r; });
    if (h.prone || h.snare) live *= .6;
    const left = h.acted || h.prone || h.snare ? 0 : h.id === s.active ? h.ap : 2;
    const run = !left ? 0 : h.moved && s.active === h.id ? (h.sprinted ? 0 : RULES.sprint) : def(h).m - 1 + (left > 1 ? RULES.sprint : 0); // course encore disponible ce round
    const need = Math.max(0, d - run * Q.run) / (def(h).m + 1), time = lastRound(s) - s.round + (left ? .5 : 0);
    const hope = Q.g ** need * (need > time ? Q.late : .45 + .55 * Math.min(1, (time - need + 1) / Q.slack)); // espoir de marquer : tours nécessaires contre tours restants
    v += k * (Q.keep + (1 - Q.keep) * live ** (1 / coach.risk)) * (Q.hold + Q.hope * hope) * side0; if (!canCarry(h)) v -= k * 99;
    let relay = 0;
    for (const a of s.units) if (a.on && !a.prone && a !== h) {
      const q = dist(a, h);
      if (a.team === h.team) { v += k * (q <= 2 ? Q.mate : q <= 5 ? Q.mate * .46 : 0); if (canCarry(a) && q <= 8 && !camp(s, h).transfer) {
          const lead = toGoal(s, h.team, h) - toGoal(s, a.team, a) * 6 / (def(a).m + .5), open = !s.units.some(e => e.on && e.team !== a.team && !e.prone && dist(e, a) <= 1); // relais démarqué devant
          if (lead > 2 && open) relay = Math.max(relay, Math.min(9, lead) + (a.acted ? 0 : 5));
        } }
      else { const ahead = toGoal(s, h.team, a) < toGoal(s, h.team, h); v -= k * (ahead ? Math.max(0, Q.back - q * .2) : 0); } // défenseur entre porteur et but
    }
    v += k * relay * Q.relay * (h.team === t ? coach.pass : 1);
  } else {
    const best = [99, 99]; for (const u of s.units) if (u.on && canCarry(u)) best[u.team] = Math.min(best[u.team], dist(u, n) / def(u).m + (u.prone || u.snare ? .6 : 0) + (u.acted ? .45 : 0));
    v += side0 * Q.race * (Math.min(3, best[1 - t]) - Math.min(3, best[t])) + (toGoal(s, 1 - t, n) - toGoal(s, t, n)) * Q.field;
    for (const u of s.units) if (u.on) { const q = dist(u, n); v += (u.team === t ? 1 : -1) * (q <= 1 ? 3 : q <= 4 ? 1.5 : -q * .12); }
  }
  return v;
}

function outcome(s, c, t, coach, pv) {
  const win = fork(s); win.force = true; apply(win, c); win.force = null;
  const vw = value(win, t, coach); let p = pv.p / 100; if (pv.inter) p *= 1 - pv.inter / 100;
  if (p >= 1) return { ev: vw, win };
  const lose = fork(s); lose.force = false; apply(lose, c); let vl = value(lose, t, coach);
  if (pv.inter) vl -= 25 * pv.inter / 100;
  return { ev: p * vw + (1 - p) * vl - (1 - p) * 4 / coach.risk, win, vl, p };
}
function options(s, u, wide) {
  const list = [];
  for (const a of acts(u)) {
    if (whyNot(s, u, a)) continue; const ts = targets(s, u, a);
    if (ts.length > wide && ['move', 'leap', 'sprint', 'smoke', 'deploy', 'hug'].includes(ACTIONS[a].kind)) {
      const n = s.nexus, h = n.h != null ? unit(s, n.h) : null, mine = h === u;
      const own = side(s, u.team) > 0 ? 0 : W - 1; // coupe grossière avant évaluation complète
      const key = c => mine ? toGoal(s, u.team, c) : h && h.team !== u.team ? dist(c, h) + .15 * Math.abs(c.x - (h.x + own) / 2) : h ? Math.abs(dist(c, h) - 2) + .1 * toGoal(s, u.team, c) : dist(c, n);
      ts.sort((p, q) => key(p) - key(q) || p.x - q.x || p.y - q.y); ts.length = wide;
    }
    list.push(...ts);
  }
  return list;
}
export const LEVELS = [
  { name: 'Recrue', wide: 6, beam: 1, noise: 14 },
  { name: 'Vétéran', wide: 14, beam: 3, noise: 3 },
  { name: 'Champion', wide: 26, beam: 7, noise: 0 },
];
/** Prochaine commande de l'équipe qui a la main. L'aléa de niveau dérive du round, pas du PRNG du match. */
export function think(s, level = 1, w) {
  const L = LEVELS[level]; if (s.phase === 'toss') return { a: 'toss', t: s.turn, recv: true };
  if (s.phase === 'setup') { const t = s.ready[0] ? 1 : 0; return { a: 'ready', t }; }
  s = clone(s); s.sim = true; // l'IA ignore les tirages à venir du monde neutre
  const t = s.turn, own = guest(s), mine = FAC[(own ? s.ally : s.teams[t]).fac].coach, coach = w ? { ...mine, w } : mine; let best = null;
  const pool = s.active != null ? [unit(s, s.active)] : s.units.filter(u => u.on && u.team === t && !u.acted && (!s.ally || !!u.ally === own));
  const jitter = (u, i) => L.noise * ((Math.imul(u.id * 7919 + i * 104729 + s.round * 31 + s.seed, 2654435761) >>> 0) / 4294967296);
  for (const u of pool) {
    const stop = clone(s); apply(stop, { a: 'end', u: u.id }); const base = value(s, t, coach); // référence : attendre, pas terminer
    const push = (c, gain, i) => { gain += jitter(u, i); if (!best || gain > best.g + 1e-6) best = { c, g: gain }; };
    push({ a: 'end', u: u.id }, value(stop, t, coach) - base - .5, 0);
    const rated = options(s, u, L.wide).map((c, i) => { const pv = preview(s, c); return { c, i, pv, ...outcome(s, c, t, coach, pv) }; })
      .sort((a, b) => b.ev - a.ev);
    rated.forEach((r, k) => {
      let ev = r.ev; const w = r.win;
      if (w.active === u.id && w.phase === 'play' && (k < L.beam || w.nexus.h === u.id && k < L.beam * 3 || w.nexus.h == null && w.nexus.x === unit(w, u.id).x && w.nexus.y === unit(w, u.id).y)) { // suite du deuxième PA
        let more = 0; const now = value(w, t, coach);
        for (const c of options(w, unit(w, u.id), Math.ceil(L.wide / 2))) more = Math.max(more, outcome(w, c, t, coach, preview(w, c)).ev - now);
        ev += (r.p ?? 1) * more;
      }
      push(r.c, ev - base, r.i + 1);
    });
  }
  if (best.c.a === 'end' || !best.c.a) return best.c;
  const pv = preview(s, best.c); // l'élan sert les jets importants et incertains
  if (pv.canMom && pv.p < 86 && (['pickup', 'pass', 'handoff'].includes(best.c.a) || s.nexus.h === best.c.u || (best.c.x != null && s.nexus.h != null && s.nexus.x === best.c.x && s.nexus.y === best.c.y))) best.c.m = true;
  return best.c;
}
