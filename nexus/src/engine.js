// Moteur de règles déterministe : aucun DOM, aucun temps réel, aucun Math.random.
import { W, H, ACTIONS, COMMON, UNITS, FAC, ARENA } from './data.js';
export const RULESET = 'nexus-1';
export const RULES = { half: 6, slams: 2, kickX: 8, carrier: 35, mate: 10, sprint: 3 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
const I = (x, y) => y * W + x;
const inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
export const roundOf = s => s.round - (s.half - 1) * RULES.half; // numéro dans la mi-temps
export const dist = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
export const def = u => UNITS[u.key];
export const pas = (u, p) => def(u).pas === p || u.sk.includes(p);
export const grid = s => ARENA[s.arena].grid;
export const at = (s, x, y) => s.units.find(u => u.on && u.x === x && u.y === y);
export const unit = (s, id) => s.units.find(u => u.id === id);
export const side = (s, t) => (t === 0) === (s.half === 1) ? 1 : -1; // sens d'attaque
export const isGoal = (s, t, x, y) => y >= 5 && y <= 8 && x === (side(s, t) > 0 ? W - 1 : 0);
export const acts = u => [...COMMON, ...def(u).acts, ...(def(u).acts.includes('sentry') ? ['sentryfire'] : [])];
export const maxEnergy = u => def(u).species === 'ardean' ? (pas(u, 'cooling') ? 4 : 3) : 0;
export const energy = (s, u) => s.active === u.id ? u.en : Math.min(maxEnergy(u), u.en + 1);
const ap = (s, u) => s.active === u.id ? u.ap : Math.max(1, 2 - (u.dis ? 1 : 0));

function rng(s) { // mulberry32
  let t = s.rng = (s.rng + 0x6D2B79F5) | 0;
  t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
// s.force (IA) impose l'issue sans lire ni consommer le vrai PRNG.
function roll(s, ev, u, p, what) {
  const r = s.force == null ? Math.floor(rng(s) * 100) : s.force ? 0 : 99;
  const ok = s.force == null ? r < p : s.force;
  ev.push({ e: 'roll', u: u.id, p, r, ok, what });
  return ok;
}

// Copie à forme fixe (4× plus rapide que la décomposition sur un objet de 35 champs).
const copyUnit = u => ({
  id: u.id, team: u.team, key: u.key, name: u.name, uid: u.uid, sk: u.sk, hp: u.hp, x: u.x, y: u.y, on: u.on, out: u.out, prone: u.prone, snare:
  u.snare, imm: u.imm, supp: u.supp, dis: u.dis, guard: u.guard, react: u.react, ap: u.ap, moved: u.moved, sprinted: u.sprinted, off: u.off, struck:
  u.struck, acted: u.acted, veil: u.veil, en: u.en, pool: u.pool, grit: u.grit, order: u.order, focus: u.focus, oc: u.oc, scan: u.scan, duel: u.duel,
  duelR: u.duelR, push: u.push, fresh: u.fresh, run: u.run, xp: u.xp, goals: u.goals, inters: u.inters, recs: u.recs, kos: u.kos, ch: { ...u.ch },
});
export function clone(s) {
  return { ...s, ready: [...s.ready], nexus: { ...s.nexus }, stats: s.stats.map(x => ({ ...x })),
    teams: s.teams.map(t => ({ ...t })), units: s.units.map(copyUnit),
    objs: s.objs.map(o => ({ ...o })), pools: [...s.pools], smokes: [...s.smokes] };
}
export function hash(s) {
  let h = 2166136261; for (const c of JSON.stringify(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, '0');
}

export const cost = list => list.reduce((n, r) => n + UNITS[r.key].cost + 15 * (r.sk?.length || 0), 0);
export function rosterError(list, budget = 1000) {
  if (list.length < 7 || list.length > 12) return 'Il faut 7 à 12 unités.';
  const f = UNITS[list[0].key]?.fac, n = {};
  for (const r of list) {
    const d = UNITS[r.key];
    if (!d) return 'Profil inconnu : ' + r.key;
    if (d.fac !== f) return 'Une seule faction par effectif.';
    if ((n[r.key] = (n[r.key] || 0) + 1) > d.limit) return `Limite dépassée : ${d.name} (${d.limit}).`;
  }
  return budget && cost(list) > budget ? `Budget dépassé (${cost(list)}/${budget}).` : null;
}
export const starter = f => FAC[f].start.split(' ').map((k, i) => ({ key: f + '_' + k, name: '', sk: [], uid: i }));

/** cfg: {seed, arena, teams:[{fac, roster:[{key,name,sk,uid}], name}], tournament?} */
export function createMatch(cfg) {
  const s = { v: RULESET, seed: cfg.seed >>> 0, rng: cfg.seed | 0, arena: cfg.arena, phase: 'setup', half: 1, round: 1, first: 0, turn: 0, recv0: 0, recv: 0,
    active: null, ready: [false, false], winner: null, why: '', seq: 0, tournament: !!cfg.tournament,
    nexus: { x: 0, y: 0, h: null, lt: -1, lr: 0 }, objs: [], pools: [], smokes: [], units: [],
    teams: cfg.teams.map(t => ({ fac: t.fac, name: t.name || FAC[t.fac].name, score: 0, shots: 2, slams: RULES.slams, transfer: false, mom: Math.min(3, t.mom || 0), momUsed: false, momGain: 0 })),
    stats: [0, 1].map(() => ({ goals: 0, ko: 0, dmg: 0, passes: 0, inter: 0, shots: 0, hold: 0 })) };
  if (!ARENA[s.arena]) throw Error('Arène inconnue : ' + s.arena);
  cfg.teams.forEach((t, ti) => {
    const err = rosterError(t.roster, 0); if (err) throw Error(err);
    t.roster.forEach((r, i) => {
      const d = UNITS[r.key], u = { id: ti * 100 + i, team: ti, key: r.key, name: r.name || d.name, uid: r.uid ?? i, sk: r.sk || [], hp: d.hp, x: -1, y: -1, on: false, out: false,
        prone: false, snare: false, imm: 0, supp: false, dis: false, guard: false, react: false, ap: 2, moved: false, sprinted: false, off: false, struck: false, acted: false,
        veil: false, en: 0, ch: {}, pool: 0, grit: false, order: 0, focus: 0, oc: 0, scan: 0, duel: -1, duelR: 0, push: 0, fresh: false, run: 0,
        xp: 0, goals: 0, inters: 0, recs: 0, kos: 0 };
      u.en = maxEnergy(u);
      for (const a of d.acts) if (ACTIONS[a].ch) u.ch[a] = ACTIONS[a].ch;
      if (d.acts.includes('sentry')) u.ch.sentryfire = 3;
      s.units.push(u);
    });
  });
  s.recv0 = rng(s) < .5 ? 0 : 1;
  kickoff(s, s.recv0);
  return s;
}

const SLOTS = [[6, 6], [6, 8], [6, 3], [6, 10], [4, 4], [4, 9], [3, 6]];
export const inZone = (s, t, x) => side(s, t) > 0 ? x >= 2 && x <= 6 : x >= 17 && x <= 21;
/** Choix automatique légal : 1 leader et 1 lourd au plus sur le terrain. */
function lineup(s, t, was) {
  const pool = s.units.filter(u => u.team === t && !u.out), seen = {}, out = [];
  const val = u => (was.has(u) ? 1000 : 0) + def(u).cost + u.hp;
  for (const u of pool.sort((a, b) => val(b) - val(a) || a.id - b.id)) {
    const k = capTag(u); if (k && seen[k]) continue;
    if (k) seen[k] = 1; out.push(u); if (out.length === 7) break;
  }
  return out.sort((a, b) => def(b).f + def(b).ar - def(a).f - def(a).ar || a.id - b.id);
}
export const capTag = u => ['leader', 'lourd'].find(k => def(u).tag.includes(k));

function kickoff(s, recv) {
  s.phase = 'setup'; s.recv = recv; s.first = s.turn = 1 - recv; s.active = null; s.ready = [false, false]; s.seq++;
  s.objs = []; s.pools = []; s.smokes = [];
  const was = new Set(s.units.filter(u => u.on)); for (const u of s.units) u.on = false;
  for (const t of [0, 1]) lineup(s, t, was).forEach((u, i) => {
    let [x, y] = SLOTS[i]; if (side(s, t) < 0) { x = W - 1 - x; y = H - 1 - y; }
    Object.assign(u, { on: true, x, y, prone: false, snare: false, imm: 0, supp: false, dis: false, guard: false, veil: false, duel: -1 });
  });
  s.nexus = side(s, recv) > 0 ? { x: RULES.kickX, y: 6, h: null, lt: -1, lr: 0 } : { x: W - 1 - RULES.kickX, y: 7, h: null, lt: -1, lr: 0 };
  newRound(s);
}
function newRound(s) {
  for (const t of s.teams) { t.shots = 2; t.slams = RULES.slams; t.transfer = false; t.momUsed = false; t.momGain = 0; }
  for (const u of s.units) { u.acted = false; u.react = false; u.push = 0; resetAct(u); }
  s.pools = s.pools.filter(p => p.r >= s.round); s.smokes = s.smokes.filter(p => p.r >= s.round);
  s.turn = s.first; s.active = null;
}
const resetAct = u => { u.ap = 2; u.moved = u.sprinted = u.off = u.struck = u.fresh = false; u.run = 0; };

// ---------- Géométrie ----------
export function occ(s) {
  const o = Uint8Array.from(grid(s));
  for (const b of s.objs) if (b.t !== 'trap') o[I(b.x, b.y)] = 1;
  for (const u of s.units) if (u.on) o[I(u.x, u.y)] = 3;
  return o;
}
const touch = (g, a, b) => dist(a, b) === 1 && (a.x === b.x || a.y === b.y || (g[I(a.x, b.y)] !== 2 && g[I(b.x, a.y)] !== 2));
const threat = u => u.on && !u.prone && !u.snare;
export function marks(s, team, x, y) {
  const g = grid(s), c = { x, y };
  return s.units.filter(e => e.team !== team && threat(e) && touch(g, e, c));
}
/** Cases traversées, extrémités exclues ; symétrique car calculé dans un ordre canonique. */
export function line(a, b) {
  if (I(a.x, a.y) > I(b.x, b.y)) [a, b] = [b, a];
  const n = dist(a, b) * 4, out = new Set();
  for (let i = 1; i < n; i++) {
    const x = Math.round(a.x + (b.x - a.x) * i / n), y = Math.round(a.y + (b.y - a.y) * i / n);
    out.add(I(x, y));
  }
  out.delete(I(a.x, a.y)); out.delete(I(b.x, b.y));
  return [...out];
}
const los = (s, a, b) => { const g = grid(s); return line(a, b).every(i => g[i] !== 2); };

/** Chemins atteignables : {index: [cases]} ; préfère toujours un chemin sans risque. */
const memo = new WeakMap(); // vidé par apply, seul point de mutation
export function reach(s, u, max) {
  let m = memo.get(s); if (!m) memo.set(s, m = new Map());
  const k = u.id * 16 + max; if (!m.has(k)) m.set(k, paths(s, u, max));
  return m.get(k);
}
function paths(s, u, max) {
  const o = occ(s), n = W * H, mark = new Uint8Array(n), bad = new Uint8Array(n), out = new Map(), g = grid(s);
  o[I(u.x, u.y)] = 0;
  for (const e of s.units) if (e.team !== u.team && threat(e)) for (const [dx, dy] of DIRS) {
    const x = e.x + dx, y = e.y + dy; if (inb(x, y) && touch(g, e, { x, y })) mark[I(x, y)] = 1;
  }
  if (def(u).species !== 'nacre') for (const p of s.pools) bad[I(p.x, p.y)] = 1;
  for (const b of s.objs) if (b.t === 'trap' && b.team !== u.team) bad[I(b.x, b.y)] = 1;
  for (const safe of [true, false]) {
    const par = new Int16Array(n).fill(-2), d = new Uint8Array(n), q = [I(u.x, u.y)]; par[q[0]] = -1;
    for (let k = 0; k < q.length; k++) {
      const c = q[k], cx = c % W, cy = (c / W) | 0;
      if (d[c] >= max || (safe && mark[c])) continue;
      for (const [dx, dy] of DIRS) {
        const x = cx + dx, y = cy + dy; if (!inb(x, y)) continue;
        const i = I(x, y); if (par[i] !== -2 || o[i] || (safe && bad[i])) continue;
        if (dx && dy && (o[I(cx + dx, cy)] || o[I(cx, cy + dy)])) continue;
        par[i] = c; d[i] = d[c] + 1; q.push(i);
      }
    }
    for (const i of q.slice(1)) if (!out.has(i)) {
      const path = []; for (let c = i; c >= 0; c = par[c]) path.unshift({ x: c % W, y: (c / W) | 0 });
      path.safe = safe; out.set(i, path);
    }
  }
  return out;
}
export function moveMax(s, u, a) {
  if (a === 'sprint') return RULES.sprint;
  if (a === 'disengage') return 1;
  let m = def(u).m + (u.oc === s.round ? 1 : 0) - (u.supp && !pas(u, 'steady') ? 1 : 0);
  if (s.nexus.h === u.id) m--;
  const near = s.units.some(e => e.on && e.team !== u.team && dist(e, u) <= 2);
  if (s.active === u.id ? u.run : pas(u, 'runner') && s.nexus.h !== u.id && !near) m++;
  return Math.max(2, m);
}

// ---------- Probabilités ----------
const support = (s, u, t) => {
  let n = 0;
  for (const a of s.units) if (a.on && a.team === u.team && a !== u && !a.prone && dist(a, t) === 1 && !marks(s, a.team, a.x, a.y).some(m => m !== t)) n += 5;
  n = Math.min(10, n); return n && pas(u, 'pack') ? n + 5 : n;
};
const pack = (parts, lo, hi) => ({ parts: parts.filter(p => p[1]), p: clamp(parts.reduce((n, x) => n + x[1], 0), lo, hi) });
function strikeP(s, u, t, act) {
  const D = def(u), E = def(t);
  const first = !u.struck && pas(u, 'stalker') && (s.active === u.id ? u.fresh : !marks(s, u.team, u.x, u.y).length);
  return pack([['Base', 65], ['FOR/AGI', 5 * (D.f - E.a)], ['Soutien', support(s, u, t)], ['Garde', t.guard ? -15 : 0],
    ['Défi', u.duel === t.id && u.duelR >= s.round ? (pas(u, 'ritual') ? 15 : 10) : 0], ['Embuscade', first ? 10 : 0]], 10, 95);
}
// Écart assumé avec la bible 0.1, mesuré par simulation : voir docs/NEXUS_LEAGUE.md.
const escort = (s, t) => s.nexus.h !== t.id ? 0 : -RULES.carrier - Math.min(3 * RULES.mate, RULES.mate * s.units.filter(a => a !== t && a.team === t.team && threat(a) && dist(a, t) === 1).length);
const tackleP = (s, u, t) => pack([['Base', 65], ['Escorte', escort(s, t)], ['FOR/FOR', 5 * (def(u).f - def(t).f)], ['Soutien', support(s, u, t)], ['Poigne', pas(u, 'grip') ? 10 : 0]], 10, 95);
function shootP(s, u, t, act, from = u) {
  const dd = dist(from, t), l = line(from, t), g = grid(s);
  const low = l.some(i => g[i] === 1 || s.objs.some(b => b.t !== 'trap' && I(b.x, b.y) === i));
  const smoke = s.smokes.some(z => [...l, I(from.x, from.y), I(t.x, t.y)].some(i => dist(z, { x: i % W, y: (i / W) | 0 }) <= 1));
  let far = 5 * Math.max(0, dd - 3); if (pas(u, 'ranger')) far = Math.max(0, far - 5);
  return pack([['Base', 65], ['TEC/AGI', 5 * (def(u).t - (t.key ? def(t).a : 0))], ['Distance', -far], ['Couverture', low && !act.nocover ? -20 : 0], ['Fumée', smoke ? -15 : 0],
    ['Voile', t.veil && t.scan !== s.round && dd >= 3 ? -15 : 0], ['Contact', act.close && dd === 1 ? act.close : 0], ['Équilibre', act === ACTIONS.chakram && pas(u, 'chakramtech') ? 5 : 0]], 10, 95);
}
const nm = (s, u) => Math.min(2, marks(s, u.team, u.x, u.y).length);
const helped = (s, u) => u.order === s.round ? 10 : 0;
function pickupP(s, u) {
  const m = nm(s, u); if (!m) return { p: 100, parts: [] };
  return pack([['Base', 65], ['TEC', 5 * def(u).t], ['Marqueurs', -10 * m], ['Mains sûres', pas(u, 'hands') ? 10 : 0], ['Ordre', helped(s, u)]], 10, 95);
}
function handoffP(s, u, t) {
  const m = nm(s, t); if (!m) return { p: 100, parts: [] };
  return pack([['Base', 75], ['TEC', 5 * def(t).t], ['Marqueurs', -10 * m], ['Ordre', helped(s, u)], ['Concentration', u.focus === s.round ? 10 : 0]], 10, 95);
}
const passP = (s, u, t) => pack([['Base', 80], ['TEC', 5 * Math.min(def(u).t, def(t).t)], ['Distance', -5 * Math.max(0, dist(u, t) - 3)], ['Marqueurs', -10 * Math.min(2, nm(s, u) + nm(s, t))],
  ['Réception', pas(t, 'receiver') ? 5 : 0], ['Ordre', helped(s, u)], ['Concentration', u.focus === s.round ? 10 : 0]], 10, 95);
export const canCarry = u => !def(u).nocarry;
function segDist(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, k = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy), 0, 1);
  return Math.hypot(p.x - a.x - k * dx, p.y - a.y - k * dy);
}
export function interceptor(s, u, t) {
  let best = null;
  for (const e of s.units) {
    if (e.team === u.team || !threat(e) || e.react || !canCarry(e) || marks(s, e.team, e.x, e.y).length) continue;
    const d = segDist(e, u, t); if (d > 1) continue;
    const p = clamp(30 + 5 * def(e).a - 5 * def(u).t + (pas(e, 'interceptor') ? 10 : 0), 5, 70);
    if (!best || p > best.p || (p === best.p && (d < best.d || (d === best.d && e.id < best.u.id)))) best = { u: e, p, d };
  }
  return best;
}
function dodge(s, u, path) {
  let first = -1, agi = 0, most = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const m = marks(s, u.team, path[i].x, path[i].y); if (!m.length) continue;
    if (first < 0) first = i;
    most = Math.max(most, Math.min(2, m.length)); for (const e of m) agi = Math.max(agi, def(e).a);
  }
  if (first < 0) return null;
  return { first, ...pack([['Base', 70], ['AGI/AGI', 5 * (def(u).a - agi)], ['Marqueurs', -10 * (most - 1)], ['Vif', pas(u, 'agile') ? 10 : 0]], 10, 95) };
}

// ---------- Légalité ----------
const free = (s, x, y) => inb(x, y) && !occ(s)[I(x, y)];
function connected(s, x, y) { // un objet posé ne ferme jamais le dernier chemin
  const o = Uint8Array.from(grid(s)); for (const b of s.objs) if (b.t !== 'trap') o[I(b.x, b.y)] = 1; o[I(x, y)] = 1;
  const seen = new Set([I(0, 6)]), q = [...seen];
  for (const c of q) for (const [dx, dy] of DIRS) {
    const cx = c % W, cy = (c / W) | 0, nx = cx + dx, ny = cy + dy, i = I(nx, ny);
    if (inb(nx, ny) && !o[i] && !seen.has(i) && !(dx && dy && (o[I(nx, cy)] || o[I(cx, ny)]))) { seen.add(i); q.push(i); }
  }
  return seen.size === o.reduce((n, v) => n + !v, 0);
}
export const rangeOf = (u, a) => { const r = ACTIONS[a].range; return r + ((a === 'order' && pas(u, 'leader')) || (ACTIONS[a].kind === 'snare' && pas(u, 'nettech')) || (a === 'overclock' && pas(u, 'link')) ? 1 : 0); };
const veilCost = u => pas(u, 'lightveil') ? 1 : 2;
const landing = (s, u, t) => { // case de réception stable du bond d'assaut
  let best = null;
  for (const [dx, dy] of DIRS) {
    const c = { x: t.x + dx, y: t.y + dy }; if (!inb(c.x, c.y)) continue;
    if (!(c.x === u.x && c.y === u.y) && !free(s, c.x, c.y)) continue;
    const d = dist(c, u); if (d > 3 || !los(s, u, c) || !touch(grid(s), c, t)) continue;
    if (!best || d < best.d) best = { ...c, d };
  }
  return best;
};
const chargeRun = (s, u, t) => {
  const dx = Math.sign(t.x - u.x), dy = Math.sign(t.y - u.y), n = dist(u, t) - 1;
  if (n < 2 || n > 4 || (t.x - u.x !== dx * (n + 1)) || (t.y - u.y !== dy * (n + 1))) return null;
  const path = [{ x: u.x, y: u.y }], o = occ(s);
  for (let i = 1; i <= n; i++) {
    const x = u.x + dx * i, y = u.y + dy * i; if (o[I(x, y)] || (dx && dy && (o[I(x - dx, y)] || o[I(x, y - dy)]))) return null;
    path.push({ x, y });
  }
  return path;
};

/** Contrôles indépendants de la cible. Renvoie null ou la raison du refus. */
export function whyNot(s, u, a) {
  const c = ACTIONS[a], n = s.nexus;
  if (s.phase !== 'play') return 'Le jeu est arrêté.';
  if (!u || !u.on) return 'Unité hors du terrain.';
  if (u.team !== s.turn) return 'Ce n’est pas son tour.';
  if (s.active != null && s.active !== u.id) return 'Une autre unité est déjà active.';
  if (u.acted) return 'Déjà activée ce round.';
  if (!c || !acts(u).includes(a)) return 'Action inconnue de ce profil.';
  if (ap(s, u) < c.ap) return `${c.ap} PA requis.`;
  if (c.off && u.off) return 'Une seule offensive par activation.';
  if (u.prone && !['stand', 'release'].includes(a)) return 'Au sol : se relever d’abord.';
  if (c.ch && !u.ch[a]) return 'Plus de charges.';
  if (c.shot && !s.teams[u.team].shots) return 'Plus de jeton de tir ce round.';
  if (['tackle', 'charge'].includes(c.kind) && !s.teams[u.team].slams) return 'Plus de jeton de plaquage ce round.';
  if (c.en && energy(s, u) < (a === 'veil' ? veilCost(u) : c.en)) return 'Énergie insuffisante.';
  const mv = ['move', 'disengage', 'leap', 'pounce', 'charge'].includes(c.kind);
  if ((mv || a === 'sprint') && u.snare) return 'Entravé : se libérer d’abord.';
  if (mv && u.moved) return 'Déplacement déjà utilisé.';
  const has = n.h === u.id, on = n.h == null && n.x === u.x && n.y === u.y;
  switch (c.kind) {
    case 'sprint': return !u.moved ? 'Exige un déplacement préalable.' : u.sprinted ? 'Sprint déjà utilisé.' : null;
    case 'stand': return !u.prone ? 'Déjà debout.' : u.snare ? 'Entravé : se libérer d’abord.' : null;
    case 'release': return u.snare ? null : 'Aucune entrave.';
    case 'pickup': case 'secure': return !canCarry(u) ? 'Ce profil ne porte pas le Nexus.' : on ? null : 'Le Nexus n’est pas sur cette case.';
    case 'handoff': case 'pass': return !has ? 'Ne porte pas le Nexus.' : s.teams[u.team].transfer ? 'Transfert déjà utilisé ce round.' : null;
    case 'score': return !has ? 'Ne porte pas le Nexus.' : u.snare ? 'Entravé.' : isGoal(s, u.team, u.x, u.y) ? null : 'Hors du but adverse.';
    case 'guard': return u.snare ? 'Entravé.' : u.guard ? 'Déjà en garde.' : null;
    case 'veil': return has ? 'Interdit avec le Nexus.' : u.veil ? 'Déjà voilé.' : null;
    case 'leap': case 'pounce': return has ? 'Interdit avec le Nexus.' : null;
    case 'patch': return u.hp >= def(u).hp ? 'PV au maximum.' : null;
    case 'salvage': return u.ch.scatter >= ACTIONS.scatter.ch ? 'Réserve pleine.' : null;
    case 'sentryfire': return !u.ch.sentryfire ? 'Tourelle vide.' : s.objs.some(b => b.t === 'sentry' && b.team === u.team) ? null : 'Aucune tourelle.';
    case 'deploy': return s.objs.filter(b => b.t === c.obj && b.team === u.team).length >= c.max ? 'Maximum déployé.' : null;
  }
  return null;
}
/** Vérifie la cible ; renvoie une chaîne si illégal, sinon les données de résolution. */
function aim(s, u, a, x, y) {
  const c = ACTIONS[a], cell = { x, y };
  if (c.self) return {};
  if (!inb(x, y)) return 'Hors du terrain.';
  if (['move', 'sprint', 'disengage'].includes(c.kind)) {
    const path = reach(s, u, moveMax(s, u, a)).get(I(x, y)); return path ? { path } : 'Case inaccessible.';
  }
  const t = at(s, x, y), b = s.objs.find(o => o.x === x && o.y === y && o.t !== 'trap'), r = rangeOf(u, a), d = dist(u, cell);
  if (c.kind === 'sentryfire') {
    const from = s.objs.find(o => o.t === 'sentry' && o.team === u.team);
    if (!t || t.team === u.team) return 'Cible ennemie requise.';
    return dist(from, t) > r ? 'Hors de portée.' : !los(s, from, t) ? 'Ligne de vue bloquée.' : { t, from };
  }
  if (d > r) return 'Hors de portée.';
  if (d === 0 && !c.orself) return 'Cible invalide.';
  if (c.kind === 'leap') return !free(s, x, y) ? 'Case occupée.' : los(s, u, cell) ? {} : 'Trajectoire bloquée.';
  if (c.kind === 'smoke') return los(s, u, cell) ? {} : 'Ligne de vue bloquée.';
  if (c.kind === 'deploy') {
    if (!free(s, x, y) || s.objs.some(o => o.x === x && o.y === y)) return 'Case occupée.';
    if (x < 7 || x > 16) return 'Zone de formation protégée.';
    if (s.nexus.h == null && s.nexus.x === x && s.nexus.y === y) return 'Nexus sur la case.';
    return c.obj !== 'trap' && !connected(s, x, y) ? 'Fermerait le dernier passage.' : {};
  }
  if (c.off) {
    const melee = ['strike', 'tackle'].includes(c.kind);
    if (b && b.team !== u.team && (c.kind === 'strike' || c.kind === 'shoot') && los(s, u, b)) return { b };
    if (!t || t.team === u.team) return 'Cible ennemie requise.';
    if (melee && d === 1 && !touch(grid(s), u, t)) return 'Contact bloqué.';
    if (!los(s, u, t)) return 'Ligne de vue bloquée.';
    if (c.caustic && def(t).species === 'nacre') return 'Cible immunisée.';
    if ((c.kind === 'snare' || c.mode === 'snare') && (t.snare || t.imm)) return t.snare ? 'Déjà entravée.' : 'Immunisée à l’entrave.';
    if (c.kind === 'bellow' && (def(t).species === 'auto' || pas(t, 'steady') || t.supp)) return 'Sans effet sur cette cible.';
    if (c.mode === 'down' && t.prone) return 'Déjà au sol.';
    if (c.kind === 'pounce') { const l = landing(s, u, t); return l ? { t, l } : 'Aucune case de réception.'; }
    if (c.kind === 'charge') { const run = chargeRun(s, u, t); return run ? { t, run } : 'Ligne droite de 2 à 4 cases requise.'; }
    return { t };
  }
  if (c.kind === 'duel') return t && t.team !== u.team ? { t } : 'Cible ennemie requise.';
  if (c.objs && b && b.team === u.team && b.t === 'sentry') return b.hp < 4 ? { b } : 'Tourelle intacte.';
  if (!t || t.team !== u.team) return 'Cible alliée requise.';
  if (c.kind === 'heal') return !c.on.includes(def(t).species) ? 'Espèce incompatible.' : t.hp >= def(t).hp ? 'PV au maximum.' : { t };
  if (c.kind === 'order') return t.order === s.round ? 'Déjà coordonné.' : los(s, u, t) ? { t } : 'Ligne de vue bloquée.';
  if (c.kind === 'overclock') return def(t).species !== 'auto' ? 'Automate requis.' : t.oc === s.round ? 'Déjà surcadencé.' : { t };
  if (t.prone || t.snare || !canCarry(t)) return 'Receveur indisponible.';
  return los(s, u, t) ? { t } : 'Ligne de vue bloquée.';
}

/** Aperçu pur : raison du refus ou chance, dégâts et conséquences. Ne modifie jamais l'état. */
export function preview(s, cmd) {
  const u = unit(s, cmd.u), w = whyNot(s, u, cmd.a); if (w) return { ok: false, why: w };
  const c = ACTIONS[cmd.a], r = aim(s, u, cmd.a, cmd.x, cmd.y); if (typeof r === 'string') return { ok: false, why: r };
  const o = { ok: true, p: 100, parts: [], ...r, notes: [] }, t = r.t;
  if (r.path && c.kind !== 'disengage') {
    const g = dodge(s, u, r.path); if (g) { Object.assign(o, g); o.roll = 1; o.notes.push('Échec : chute et fin d’activation.'); }
  } else if (r.b) { o.dmg = c.dmg; }
  else switch (c.kind) {
    case 'pickup': Object.assign(o, pickupP(s, u)); break;
    case 'handoff': Object.assign(o, handoffP(s, u, t)); break;
    case 'pass': { Object.assign(o, passP(s, u, t)); const i = interceptor(s, u, t); if (i) { o.inter = i.p; o.interBy = i.u.id; o.notes.push(`Interception possible : ${i.p} % (${i.u.name}).`); } break; }
    case 'strike': case 'pounce': {
      const from = r.l ? { ...u, x: r.l.x, y: r.l.y } : u;
      Object.assign(o, strikeP(s, from, t, c)); o.dmg = Math.max(1, (c.dmg || 3) + (!c.flat && def(u).f >= 5 ? 1 : 0) - def(t).ar);
      if (def(t).species === 'nacre' && def(u).species !== 'nacre' && (r.l || dist(u, t) === 1)) o.notes.push('Sang caustique : 1 dégât en retour.'); break;
    }
    case 'tackle': case 'charge': Object.assign(o, tackleP(s, u, t)); if (c.dmg) o.dmg = c.dmg; break;
    case 'shoot': case 'sentryfire': Object.assign(o, shootP(s, u, t, c, r.from || u)); o.dmg = Math.max(1, c.dmg - (c.caustic ? 0 : Math.max(0, def(t).ar - (c.pierce || 0)))); break;
    case 'snare': Object.assign(o, shootP(s, u, t, c)); break;
    case 'bellow': Object.assign(o, pack([['Base', 65], ['FOR/AGI', 5 * (def(u).f - def(t).a)]], 10, 95)); break;
  }
  o.roll = o.roll || o.p < 100;
  const team = s.teams[u.team]; o.canMom = !!o.roll && team.mom > 0 && !team.momUsed;
  if (cmd.m) { if (!o.canMom) return { ok: false, why: 'Élan indisponible.' }; o.p = Math.min(95, o.p + 10); o.parts = [...o.parts, ['Élan', 10]]; }
  return o;
}
/** Toutes les commandes légales d'une unité pour une action. */
export function targets(s, u, a) {
  if (whyNot(s, u, a)) return [];
  const c = ACTIONS[a]; if (c.self) return [{ u: u.id, a }];
  if (['move', 'sprint', 'disengage'].includes(c.kind)) return [...reach(s, u, moveMax(s, u, a)).keys()].map(i => ({ u: u.id, a, x: i % W, y: (i / W) | 0 }));
  const out = [], cells = ['leap', 'smoke', 'deploy'].includes(c.kind)
    ? Array.from({ length: W * H }, (_, i) => ({ x: i % W, y: (i / W) | 0 })).filter(q => dist(q, u) <= c.range)
    : [...s.units.filter(q => q.on), ...s.objs.filter(q => q.t !== 'trap')];
  for (const q of cells) if (typeof aim(s, u, a, q.x, q.y) !== 'string') out.push({ u: u.id, a, x: q.x, y: q.y });
  return out;
}

// ---------- Résolution ----------
function scatter(s, ev, x, y) {
  const n = s.nexus; n.h = null;
  const [dx, dy] = DIRS[s.force == null ? Math.floor(rng(s) * 8) : (x * 3 + y * 5 + s.round) % 8], o = occ(s);
  let c = { x: x + dx, y: y + dy };
  if (!inb(c.x, c.y) || o[I(c.x, c.y)]) { // recherche en largeur stable, sans nouveau tirage
    const g = grid(s), q = [I(x, y)], seen = new Set(q); c = { x: 11, y: 0 };
    for (const i of q) {
      if (!o[i]) { c = { x: i % W, y: (i / W) | 0 }; break; }
      for (const [ax, ay] of DIRS) { const nx = i % W + ax, ny = ((i / W) | 0) + ay, k = I(nx, ny); if (inb(nx, ny) && !seen.has(k) && g[k] === 0) { seen.add(k); q.push(k); } }
    }
  }
  ev.push({ e: 'scatter', x0: x, y0: y, x: c.x, y: c.y }); n.x = c.x; n.y = c.y;
}
const drop = (s, ev, u) => { if (s.nexus.h === u.id) scatter(s, ev, u.x, u.y); };
function fall(s, ev, u) { if (!u.on || u.prone) return; u.prone = true; u.guard = false; ev.push({ e: 'fall', u: u.id }); drop(s, ev, u); }
function snare(ev, u) { if (u.imm || u.snare) return; u.snare = true; u.guard = false; ev.push({ e: 'snare', u: u.id }); }
function supp(ev, u) { if (pas(u, 'steady') || u.supp) return; u.supp = true; ev.push({ e: 'supp', u: u.id }); }
function take(s, ev, u) {
  const n = s.nexus, team = s.teams[u.team];
  if (n.lt === 1 - u.team && n.lr === s.round && !team.momGain) { team.momGain = 1; gainMom(s, ev, u.team); }
  if (n.lt === 1 - u.team) u.recs++;
  n.h = u.id; n.x = u.x; n.y = u.y; n.lt = u.team; n.lr = s.round; u.veil = false;
  ev.push({ e: 'take', u: u.id });
}
function gainMom(s, ev, t) { if (s.teams[t].mom < 3) { s.teams[t].mom++; ev.push({ e: 'mom', t }); } }
function hurt(s, ev, t, n, o = {}) {
  if (!t.on || n <= 0) return;
  if (o.src && !o.env) {
    const g = s.units.find(a => a.on && a !== t && a.team === t.team && pas(a, 'bodyguard') && threat(a) && !a.react && dist(a, t) === 1);
    if (g) { g.react = true; n--; ev.push({ e: 'cover', u: g.id, t: t.id }); hurt(s, ev, g, 1, { env: 1 }); }
  }
  if (n >= t.hp && !o.env && !t.grit && pas(t, 'grit')) { t.grit = true; n = t.hp - 1; ev.push({ e: 'grit', u: t.id }); }
  if (n > 0) {
    n = Math.min(n, t.hp); t.hp -= n; ev.push({ e: 'hurt', u: t.id, n, caustic: !!o.caustic, hp: t.hp });
    if (o.src) s.stats[o.src.team].dmg += n;
    if (o.melee && def(t).species === 'nacre' && def(o.src).species !== 'nacre') hurt(s, ev, o.src, 1, { env: 1, caustic: 1 });
  }
  if (t.hp <= 0 && t.on) {
    t.on = false; t.out = true; t.guard = false; ev.push({ e: 'ko', u: t.id, x: t.x, y: t.y }); s.stats[1 - t.team].ko++; if (o.src) o.src.kos++;
    if (def(t).species === 'nacre') pool(s, ev, t.x, t.y, s.round + 1 + (pas(t, 'brinepool') ? 1 : 0));
    drop(s, ev, t);
  }
}
function pool(s, ev, x, y, r) { s.pools = s.pools.filter(p => p.x !== x || p.y !== y || p.r > r); if (!s.pools.some(p => p.x === x && p.y === y)) s.pools.push({ x, y, r }); ev.push({ e: 'pool', x, y }); }
function enter(s, ev, u) {
  if (s.nexus.h === u.id) { s.nexus.x = u.x; s.nexus.y = u.y; }
  if (def(u).species !== 'nacre' && u.pool !== s.round && s.pools.some(p => p.x === u.x && p.y === u.y)) { u.pool = s.round; hurt(s, ev, u, 1, { env: 1, caustic: 1 }); }
  const i = u.on ? s.objs.findIndex(b => b.t === 'trap' && b.team !== u.team && b.x === u.x && b.y === u.y) : -1;
  if (i >= 0) { s.objs.splice(i, 1); ev.push({ e: 'trap', x: u.x, y: u.y }); snare(ev, u); }
}
function walk(s, ev, u, path) {
  const done = [path[0]]; const mv = { e: 'move', u: u.id, path: done }; ev.push(mv);
  for (const c of path.slice(1)) { u.x = c.x; u.y = c.y; done.push(c); enter(s, ev, u); if (!u.on || u.snare || u.prone) break; }
}
function hit(s, ev, u, t, act, melee) {
  const base = act.dmg || 3, dmg = Math.max(1, base + (melee && !act.flat && def(u).f >= 5 ? 1 : 0) - (act.caustic ? 0 : Math.max(0, def(t).ar - (act.pierce || 0))));
  const hp = t.hp; hurt(s, ev, t, dmg, { src: u, melee: melee && dist(u, t) === 1, caustic: act.caustic });
  if (act.supp && t.on) supp(ev, t);
  if (act.caustic && t.hp < hp) pool(s, ev, t.x, t.y, s.round + 1 + (pas(u, 'brinepool') ? 1 : 0));
}
function shove(s, ev, u, t, n) {
  const dx = Math.sign(t.x - u.x), dy = Math.sign(t.y - u.y);
  if (pas(t, 'braced') && t.push !== s.round) { t.push = s.round; n--; ev.push({ e: 'braced', u: t.id }); }
  for (; n > 0 && t.on; n--) {
    const x = t.x + dx, y = t.y + dy, o = occ(s);
    if (!inb(x, y) || o[I(x, y)] || (dx && dy && (o[I(x, t.y)] || o[I(t.x, y)]))) return fall(s, ev, t);
    const from = { x: t.x, y: t.y }; t.x = x; t.y = y; ev.push({ e: 'push', u: t.id, path: [from, { x, y }] }); enter(s, ev, t);
  }
}
function react(s, ev, u) { // une seule réaction, jamais en chaîne
  if (!u.on) return;
  let best = null;
  for (const g of marks(s, u.team, u.x, u.y)) if (g.guard && !g.react) { const p = strikeP(s, g, u, ACTIONS.strike).p; if (!best || p > best.p || (p === best.p && g.id < best.g.id)) best = { g, p }; }
  if (!best) return;
  const { g, p } = best; g.guard = false; g.react = true; ev.push({ e: 'react', u: g.id, t: u.id });
  if (roll(s, ev, g, p, 'Réaction')) hit(s, ev, g, u, ACTIONS.strike, true);
}

/** Engage une commande. Une commande refusée ne modifie rien. Renvoie {ok, why?, ev}. */
export function apply(s, cmd) {
  const r = run(s, cmd); if (r.ok) memo.delete(s); return r;
}
function run(s, cmd) {
  if (cmd.a === 'swap' || cmd.a === 'ready') return setup(s, cmd);
  const ev = [];
  if (cmd.a === 'end') {
    const u = unit(s, cmd.u);
    if (s.phase !== 'play' || !u?.on || u.team !== s.turn || u.acted || (s.active != null && s.active !== u.id)) return { ok: false, why: 'Activation impossible à terminer.', ev };
    if (s.active == null) begin(s, ev, u);
    finish(s, ev); return { ok: true, ev };
  }
  const pv = preview(s, cmd); if (!pv.ok) return { ok: false, why: pv.why, ev };
  const u = unit(s, cmd.u), c = ACTIONS[cmd.a], team = s.teams[u.team];
  if (s.active == null) { begin(s, ev, u); if (!u.on) { finish(s, ev); return { ok: true, ev }; } }
  memo.delete(s); u.ap -= c.ap;
  if (cmd.m) { team.mom--; team.momUsed = true; ev.push({ e: 'spend', t: u.team }); }
  if (c.ch || cmd.a === 'sentryfire') u.ch[cmd.a]--;
  if (c.shot) { team.shots--; s.stats[u.team].shots++; }
  if (['tackle', 'charge'].includes(c.kind)) team.slams--;
  if (c.en) u.en -= cmd.a === 'veil' ? veilCost(u) : c.en;
  if (c.off) { u.off = true; if (u.veil) { u.veil = false; ev.push({ e: 'unveil', u: u.id }); } }
  const t = pv.t, stop = () => { u.ap = 0; }, go = what => pv.p >= 100 || roll(s, ev, u, pv.p, what);
  ev.push({ e: 'act', u: u.id, a: cmd.a, x: cmd.x, y: cmd.y, t: t?.id });
  if (pv.path) {
    if (cmd.a === 'sprint') u.sprinted = true; else u.moved = true;
    let ok = true;
    if (pv.roll) { ok = roll(s, ev, u, pv.p, 'Esquive'); if (!ok) { if (pv.first) walk(s, ev, u, pv.path.slice(0, pv.first + 1)); fall(s, ev, u); stop(); } }
    if (ok) { walk(s, ev, u, pv.path); react(s, ev, u); }
  } else if (pv.b) {
    pv.b.hp -= c.dmg; ev.push({ e: 'objhit', x: pv.b.x, y: pv.b.y, a: cmd.a }); if (pv.b.hp <= 0) s.objs.splice(s.objs.indexOf(pv.b), 1);
  } else switch (c.kind) {
    case 'stand': u.prone = false; break;
    case 'release': u.snare = false; u.imm = 2; break;
    case 'pickup': if (go('Ramassage')) take(s, ev, u); else { scatter(s, ev, u.x, u.y); stop(); } u.order = 0; break;
    case 'secure': take(s, ev, u); break;
    case 'handoff': team.transfer = true; if (go('Transmission')) { take(s, ev, t); s.stats[u.team].passes++; } else { scatter(s, ev, t.x, t.y); stop(); } u.order = u.focus = 0; break;
    case 'pass': {
      team.transfer = true; const i = interceptor(s, u, t);
      if (i) { i.u.react = true; const f = s.force; if (f != null) s.force = !f && i.p > 50; const got = roll(s, ev, i.u, i.p, 'Interception'); s.force = f;
        if (got) { ev.push({ e: 'throw', u: u.id, t: i.u.id }); take(s, ev, i.u); i.u.inters++; s.stats[i.u.team].inter++; stop(); break; } }
      const ok = go('Passe'); ev.push({ e: 'throw', u: u.id, t: t.id, miss: !ok });
      if (ok) { take(s, ev, t); s.stats[u.team].passes++; } else { scatter(s, ev, t.x, t.y); stop(); }
      u.order = u.focus = 0; break;
    }
    case 'score': ev.push({ e: 'goal', u: u.id, t: u.team }); team.score += 3; s.stats[u.team].goals++; u.goals++; gainMom(s, ev, u.team); u.acted = true; s.active = null; afterGoal(s, ev, 1 - u.team); return { ok: true, ev };
    case 'strike': if (go('Frappe')) hit(s, ev, u, t, c, true); else ev.push({ e: 'miss', u: u.id, t: t.id }); u.struck = true; u.duel = -1; break;
    case 'pounce': {
      u.moved = true; const from = { x: u.x, y: u.y }; u.x = pv.l.x; u.y = pv.l.y; ev.push({ e: 'leap', u: u.id, path: [from, { x: u.x, y: u.y }] }); enter(s, ev, u);
      if (u.on && !u.snare) { if (go('Bond d’assaut')) hit(s, ev, u, t, ACTIONS.strike, true); else ev.push({ e: 'miss', u: u.id, t: t.id }); } u.struck = true; u.duel = -1; react(s, ev, u); break;
    }
    case 'tackle': if (!go('Plaquage')) { ev.push({ e: 'miss', u: u.id, t: t.id }); break; }
      ev.push({ e: 'slam', u: u.id, t: t.id });
      if (c.mode === 'push') { if (c.dmg) hurt(s, ev, t, c.dmg, { src: u, melee: true }); if (t.on) shove(s, ev, u, t, 1); } else if (c.mode === 'down') fall(s, ev, t); else snare(ev, t); break;
    case 'charge': u.moved = true; walk(s, ev, u, pv.run); if (!u.on || u.snare || dist(u, t) > 1) break;
      if (go('Charge')) { ev.push({ e: 'slam', u: u.id, t: t.id }); shove(s, ev, u, t, 2); } else ev.push({ e: 'miss', u: u.id, t: t.id }); react(s, ev, u); break;
    case 'shoot': case 'sentryfire': { const ok = go('Tir'); ev.push({ e: 'shot', u: u.id, t: t.id, a: cmd.a, ok, from: pv.from && { x: pv.from.x, y: pv.from.y } }); if (ok) hit(s, ev, u, t, c, false); break; }
    case 'snare': { const ok = go('Entrave'); ev.push({ e: 'shot', u: u.id, t: t.id, a: cmd.a, ok }); if (ok) snare(ev, t); break; }
    case 'bellow': if (go('Mugissement')) supp(ev, t); break;
    case 'guard': u.guard = true; break;
    case 'heal': if (pv.b) pv.b.hp = Math.min(4, pv.b.hp + c.hp); else mend(ev, t, c.hp + (pas(u, 'medic') ? 1 : 0)); if (cmd.a === 'balm') u.veil = false; break;
    case 'patch': mend(ev, u, c.hp); break;
    case 'scan': for (const e of s.units) if (e.on && e.team !== u.team && dist(e, u) <= c.radius + (pas(u, 'spotter') ? 1 : 0)) e.scan = s.round; break;
    case 'order': t.order = s.round; break;
    case 'focus': u.focus = s.round; break;
    case 'veil': u.veil = true; break;
    case 'leap': { u.moved = true; const from = { x: u.x, y: u.y }; u.x = cmd.x; u.y = cmd.y; ev.push({ e: 'leap', u: u.id, path: [from, { x: u.x, y: u.y }] }); enter(s, ev, u); react(s, ev, u); break; }
    case 'duel': u.duel = t.id; u.duelR = s.round + 1; break;
    case 'overclock': t.oc = s.round; break;
    case 'salvage': u.ch.scatter = Math.min(ACTIONS.scatter.ch, u.ch.scatter + (pas(u, 'salvager') ? 2 : 1)); break;
    case 'smoke': s.smokes.push({ x: cmd.x, y: cmd.y, r: s.round + 1 }); break;
    case 'deploy': s.objs.push({ t: c.obj, team: u.team, x: cmd.x, y: cmd.y, hp: c.hp || 1 }); break;
  }
  if (forfeit(s, ev)) return { ok: true, ev };
  if (!u.on || u.ap <= 0) finish(s, ev);
  return { ok: true, ev };
}
function mend(ev, t, n) { n = Math.min(n, def(t).hp - t.hp); t.hp += n; ev.push({ e: 'heal', u: t.id, n }); }
function begin(s, ev, u) {
  s.active = u.id; resetAct(u);
  if (u.dis) { u.ap = 1; u.dis = false; }
  u.en = Math.min(maxEnergy(u), u.en + 1); u.guard = false; if (u.veil) { u.veil = false; ev.push({ e: 'unveil', u: u.id }); }
  u.fresh = !marks(s, u.team, u.x, u.y).length;
  u.run = +(pas(u, 'runner') && s.nexus.h !== u.id && !s.units.some(e => e.on && e.team !== u.team && dist(e, u) <= 2));
  ev.push({ e: 'begin', u: u.id });
  enter(s, ev, u);
}
function forfeit(s, ev) {
  const n = [0, 1].map(t => s.units.some(u => u.on && u.team === t)); if (n[0] && n[1]) return false;
  over(s, ev, n[0] ? 0 : n[1] ? 1 : null, 'Forfait technique'); return true;
}
function over(s, ev, w, why) {
  s.phase = 'end'; s.active = null; s.why = why; const [a, b] = s.teams;
  s.winner = w ?? (a.score === b.score ? -1 : a.score > b.score ? 0 : 1); ev.push({ e: 'end', w: s.winner, why });
}
function finish(s, ev) {
  const u = unit(s, s.active); s.active = null;
  if (u) { u.acted = true; u.ap = 0; u.supp = false; if (u.imm) u.imm--; ev.push({ e: 'done', u: u.id }); }
  if (s.phase !== 'play' || forfeit(s, ev)) return;
  const left = t => s.units.some(q => q.on && q.team === t && !q.acted);
  const next = 1 - (u ? u.team : s.turn);
  if (left(next)) s.turn = next; else if (left(1 - next)) s.turn = 1 - next; else advance(s, ev, null);
}
const last = s => s.half * RULES.half;
/** Fin de round ; recv = équipe qui reçoit après un but, sinon null. */
function advance(s, ev, recv) {
  const h = s.nexus.h; if (h != null) { s.stats[unit(s, h).team].hold++; }
  if (s.round >= last(s)) {
    if (s.half === 2) return over(s, ev, null, 'Fin du temps réglementaire');
    s.half = 2; s.round++; for (const u of s.units) if (!u.out) u.hp = Math.min(def(u).hp, u.hp + 2);
    ev.push({ e: 'half' }); return kickoff(s, 1 - s.recv0);
  }
  s.round++;
  if (recv != null) return kickoff(s, recv);
  s.first = 1 - s.first; newRound(s); ev.push({ e: 'round', n: s.round });
}
const afterGoal = (s, ev, recv) => { s.nexus.h = null; advance(s, ev, recv); };

/** Mise en place : échanger/déplacer une unité, puis confirmer. */
function setup(s, c) {
  const ev = [], no = why => ({ ok: false, why, ev });
  if (s.phase !== 'setup' || ![0, 1].includes(c.t) || s.ready[c.t]) return no('Mise en place terminée.');
  if (c.a === 'ready') { s.ready[c.t] = true; if (s.ready[0] && s.ready[1]) { s.phase = 'play'; ev.push({ e: 'kick', recv: s.recv }); } return { ok: true, ev }; }
  const u = unit(s, c.u); if (!u || u.team !== c.t || u.out) return no('Unité indisponible.');
  if (!inb(c.x, c.y) || !inZone(s, c.t, c.x) || grid(s)[I(c.x, c.y)] || (s.nexus.x === c.x && s.nexus.y === c.y)) return no('Hors de la zone de mise en place.');
  const o = at(s, c.x, c.y); if (o === u) return no('Même case.');
  if (!u.on) {
    if (!o) return no('Choisir l’unité à remplacer.');
    const k = capTag(u); if (k && s.units.some(q => q !== o && q.on && q.team === c.t && capTag(q) === k)) return no(`Un seul ${k} sur le terrain.`);
    o.on = false; u.on = true; Object.assign(u, { x: c.x, y: c.y, prone: false, snare: false, guard: false, veil: false });
  } else { if (o) { o.x = u.x; o.y = u.y; } u.x = c.x; u.y = c.y; }
  ev.push({ e: 'setup' }); return { ok: true, ev };
}

/** Sauvegarde = configuration + commandes ; le rejeu reconstruit exactement le même état. */
export function replay(cfg, cmds) {
  const s = createMatch(cfg);
  cmds.forEach((c, i) => { const r = apply(s, c); if (!r.ok) throw Error(`Commande ${i} refusée : ${r.why}`); });
  return s;
}
