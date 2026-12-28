// Moteur de règles déterministe : aucun DOM, aucun temps réel, aucun Math.random.
import { W, H, ACTIONS, COMMON, UNITS, FAC, ARENA, EXPRESS_GRID, EQUIP, DANGERS, TALENTS } from './data.js';
/** `nexus-5` : la Reine joue deux PA, un troisième camp peut s'allier. `nexus-4` : dangers propres à chaque arène. Un match enregistré garde les règles de sa version. */
export const RULESET = 'nexus-5', READABLE = ['nexus-3', 'nexus-4', RULESET];
const since = (s, n) => +s.v.slice(6) >= n;
export const RULES = { half: 6, slams: 2, kickX: 8, carrier: 65, mate: 10, sprint: 3, margin: 3, extra: 2, pairs: 2, shots: 5, rush: 40, claw: -10, fire: { uscm: 4 }, under: 60 }; // rush, claw : esquive du porteur (Xénomorphe : claw) ; fire : tirs par round ; under : écart de valeur payé d'un Élan
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
const I = (x, y) => y * W + x;
const inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
export const roundOf = s => s.round - s.p0; // numéro dans la période
export const lastRound = s => s.p0 + s.len;
export const extraOf = s => Math.max(0, s.half - s.halves); // 0 = temps réglementaire
export const isShootout = s => extraOf(s) > 2 * RULES.pairs;
export const periodName = s => { const n = extraOf(s); return !n ? (s.halves === 1 ? 'Mission' : `Mi-temps ${s.half}`) : isShootout(s) ? `Épreuve de dépôt ${n - 2 * RULES.pairs}` : `Prolongation ${n}`; };
export const dist = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
export const def = u => UNITS[u.key];
export const pas = (u, p) => def(u).pas === p || u.sk.includes(p);
export const eq = (u, k) => u.eq.includes(k);
// Un nœud = une case et sa couche : 0 sol, 1 rampe, 2 passerelle (tableau grid.lv, absent si l'arène est plate).
export const grid = s => s.m ? EXPRESS_GRID : ARENA[s.arena].grid;
export const level = (s, x, y) => grid(s).lv?.[y * W + x] || 0;
const climber = (s, u) => def(u).species === 'xenomorph' && s.nexus.h !== u.id; // les murs sont une route des Xénomorphes, jamais du porteur
/** Connexion entre deux cases voisines : une couche d'écart au plus, sauf grimpeur. */
export const linked = (g, a, b, climb) => !g.lv || climb || (Math.abs(g.lv[a] - g.lv[b]) <= 1 && Math.abs(g.lv[a] - g.lv[((b / W) | 0) * W + a % W]) <= 1 && Math.abs(g.lv[a] - g.lv[((a / W) | 0) * W + b % W]) <= 1);
export const at = (s, x, y) => s.units.find(u => u.on && u.x === x && u.y === y);
export const unit = (s, id) => s.units.find(u => u.id === id);
export const side = (s, t) => (t === 0) === (s.half % 2 === 1) ? 1 : -1; // sens d'attaque
export const isGoal = (s, t, x, y) => y >= 5 && y <= 8 && x === (side(s, t) > 0 ? W - 1 - s.m : s.m);
export const acts = u => [...COMMON, ...def(u).acts, ...(def(u).acts.includes('sentry') ? ['sentryfire'] : []), ...(def(u).acts.includes('spawn') ? ['hug'] : []), ...u.eq.flatMap(k => EQUIP[k].act && !def(u).acts.includes(EQUIP[k].act) ? [EQUIP[k].act] : [])];
export const maxEnergy = u => def(u).species === 'yautja' ? (pas(u, 'cooling') ? 4 : 3) + (eq(u, 'cell') ? 1 : 0) : 0;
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
  id: u.id, team: u.team, key: u.key, name: u.name, uid: u.uid, sk: u.sk, eq: u.eq, eqR: u.eqR, plR: u.plR, safe: u.safe, held: u.held, tgt: u.tgt, hp: u.hp, x: u.x, y: u.y, on: u.on, out: u.out, prone: u.prone, snare:
  u.snare, imm: u.imm, supp: u.supp, dis: u.dis, guard: u.guard, react: u.react, ap: u.ap, moved: u.moved, sprinted: u.sprinted, off: u.off, struck:
  u.struck, acted: u.acted, veil: u.veil, en: u.en, pool: u.pool, grit: u.grit, order: u.order, focus: u.focus, oc: u.oc, scan: u.scan, duel: u.duel,
  duelR: u.duelR, push: u.push, fresh: u.fresh, run: u.run, xp: u.xp, ally: u.ally, goals: u.goals, inters: u.inters, recs: u.recs, aids: u.aids, kos: u.kos, ch: { ...u.ch },
});
export function clone(s) {
  return { ...s, ready: [...s.ready], nexus: { ...s.nexus }, stats: s.stats.map(x => ({ ...x })),
    teams: s.teams.map(t => ({ ...t })), ...(s.ally && { ally: { ...s.ally } }), units: s.units.map(copyUnit),
    objs: s.objs.map(o => ({ ...o })), pools: [...s.pools], smokes: [...s.smokes], haz: [...s.haz], mis: { ...s.mis } };
}
export function hash(s) {
  let h = 2166136261; for (const c of JSON.stringify(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, '0');
}

export const cost = list => list.reduce((n, r) => n + UNITS[r.key].cost + (r.sk || []).reduce((k, q) => k + (TALENTS[q]?.[0] ?? 15), 0) + (r.eq || []).reduce((k, e) => k + EQUIP[e].cost, 0), 0);
/** Effectif de départ : dix à douze unités, 1 000 points, limites de profil. */
export const squadError = l => l.length < 10 || l.length > 12 ? `Il faut 10 à 12 unités (${l.length}).` : rosterError(l);
export function rosterError(list, budget = 1000, stars = 0, pve = false) {
  if (list.length < 7 || list.length > 12) return 'Il faut 7 à 12 unités.';
  const f = UNITS[list[0].key]?.fac, n = {};
  for (const r of list) {
    const d = UNITS[r.key];
    if (!d) return 'Profil inconnu : ' + r.key;
    if (d.pve && !pve) return `${d.name} : réservé aux scénarios.`;
    if (d.star && --stars < 0) return 'Les Stars ne jouent ni en ligue ni en campagne.';
    if (d.fac !== f) return 'Une seule faction par effectif.'; if (!pve && r.eq?.some(e => EQUIP[e]?.scn)) return 'Équipement réservé aux scénarios.';
    const q = r.eq || []; if (q.length > 2 || q.some(e => !EQUIP[e]) || (q.length === 2 && EQUIP[q[0]].slot === EQUIP[q[1]].slot)) return 'Un équipement utilitaire et un défensif au maximum.';
    if ((n[r.key] = (n[r.key] || 0) + 1) > d.limit) return `Limite dépassée : ${d.name} (${d.limit}).`;
  }
  return budget && cost(list) > budget ? `Budget dépassé (${cost(list)}/${budget}).` : null;
}
export const starter = (f, tale) => FAC[f][tale ? 'tale' : 'start'].split(' ').map((k, i) => ({ key: f + '_' + k, name: '', sk: [], uid: i }));

/** cfg: {seed, arena, teams:[{fac, roster:[{key,name,sk,eq,uid}], name}], tournament?, express?, toss?, stars?, carn?:{haz,beast,swarm}, scn?, ally?:{fac,name,roster}} */
const purse = t => ({ fac: t.fac, name: t.name || FAC[t.fac].name, score: t.score || 0, shots: 2, slams: RULES.slams, transfer: false, mom: Math.min(3, t.mom || 0), momUsed: false, momGain: 0 });
/** Réserve de jetons d'une unité : le camp allié a la sienne, les effectifs ne fusionnent pas. */
export const camp = (s, u) => u.ally ? s.ally : s.teams[u.team];
export function createMatch(cfg) {
  if (cfg.v && !READABLE.includes(cfg.v)) throw Error(`règlement ${cfg.v} inconnu`);
  const s = { v: cfg.v || RULESET, seed: cfg.seed >>> 0, rng: cfg.seed | 0, arena: cfg.arena, phase: 'setup', half: 1, round: 1, p0: 0, m: cfg.express ? RULES.margin : 0, halves: cfg.scn?.halves || 2, first: 0, turn: 0, recv0: 0, recv: 0,
    len: cfg.scn?.len || (cfg.express ? 4 : RULES.half), scn: cfg.scn || null, carn: cfg.carn || null, haz: [], mis: { data: 0, out: 0, free: 0, relay: 0, beast: 0 }, sim: false, active: null, ready: [false, false], winner: null, why: '', seq: 0, tournament: !!cfg.tournament, golden: !!cfg.golden, last: !!cfg.last,
    nexus: { x: 0, y: 0, h: null, lt: -1, lr: 0 }, objs: [], pools: [], smokes: [], units: [],
    teams: cfg.teams.map(purse),
    stats: [0, 1].map(() => ({ goals: 0, ko: 0, dmg: 0, passes: 0, inter: 0, shots: 0, hold: 0 })) };
  if (!ARENA[s.arena]) throw Error('Arène inconnue : ' + s.arena);
  if (since(s, 5) && RULES.under && !s.scn) cfg.teams.forEach((t, i) => { const gap = cost(cfg.teams[1 - i].roster) - cost(t.roster); s.teams[i].mom = Math.min(3, s.teams[i].mom + clamp(Math.floor(gap / RULES.under), 0, 2)); });
  if (cfg.ally) { s.ally = { ...purse(cfg.ally), guest: false }; s.mis.pact = 0; }
  [...cfg.teams, ...(cfg.ally ? [cfg.ally] : [])].forEach((t, k) => {
    const ti = k === 2 ? 0 : k; // le troisième camp joue du côté de l'équipe 0
    const err = k === 2 ? !t.roster.length || t.roster.length > PACT.length || t.roster.some(r => !UNITS[r.key]) ? 'Camp allié invalide.' : null : rosterError(t.roster, 0, cfg.stars ? 1 : 0, !!cfg.scn); if (err) throw Error(err);
    t.roster.forEach((r, i) => {
      const d = UNITS[r.key], u = { id: k * 100 + i, team: ti, key: r.key, name: r.name || d.name, uid: r.uid ?? i, sk: r.sk || [], eq: r.eq || [], eqR: 0, plR: 0, safe: false, held: !!r.held, tgt: false, hp: d.hp, x: -1, y: -1, on: false, out: false,
        prone: false, snare: false, imm: 0, supp: false, dis: false, guard: false, react: false, ap: 2, moved: false, sprinted: false, off: false, struck: false, acted: false,
        veil: false, en: 0, ch: {}, pool: 0, grit: false, order: 0, focus: 0, oc: 0, scan: 0, duel: -1, duelR: 0, push: 0, fresh: false, run: 0,
        xp: 0, goals: 0, inters: 0, recs: 0, aids: 0, kos: 0 };
      if (k === 2) u.ally = true; u.en = maxEnergy(u);
      for (const a of d.acts) if (ACTIONS[a].ch) u.ch[a] = ACTIONS[a].ch;
      if (d.acts.includes('sentry')) u.ch.sentryfire = 3;
      for (const k of u.eq) if (EQUIP[k].act) u.ch[EQUIP[k].act] ||= EQUIP[k].ch;
      if (eq(u, 'kit')) for (const a of ['heal', 'repair', 'balm', 'patch', 'regrow']) if (u.ch[a] && !(a === 'patch' && !d.acts.includes(a))) u.ch[a]++;
      s.units.push(u);
    });
  });
  if (s.scn) { // décor de mission : conservé entre les remises en jeu
    const put = (t, team, hp) => ([x, y]) => s.objs.push({ t, team, x, y, hp, keep: true });
    (s.scn.relays || []).forEach(put('relay', 1, 6)); (s.scn.data || []).forEach(put('data', 1, 1)); if (s.scn.cage) put('cage', 1, 4)(s.scn.cage); if (s.scn.drone) put('drone', 0, 2)(s.scn.drone);
    if (s.scn.target) s.units.filter(u => u.team === 1).sort((a, b) => def(b).cost - def(a).cost || a.id - b.id)[0].tgt = true;
  }
  if (s.carn?.beast) addBeast(s);
  s.recv0 = s.scn?.recv ?? (rng(s) < .5 ? 0 : 1);
  if (cfg.toss) { s.phase = 'toss'; s.turn = s.recv0; } else kickoff(s, s.recv0, []);
  return s;
}

const SLOTS = [[6, 6], [6, 8], [6, 3], [6, 10], [4, 4], [4, 9], [3, 6]], PACT = [[4, 9], [3, 6], [3, 8], [3, 4]];
export const inZone = (s, t, x) => side(s, t) > 0 ? x >= 2 + s.m && x <= 6 + (s.m ? 1 : 0) : x >= 17 - (s.m ? 1 : 0) && x <= 21 - s.m;
// Épreuve de dépôt : trois contre trois, positions identiques pour les deux camps.
const DUEL = { atk: [[12, 6], [12, 8], [11, 5]], def: [[18, 6], [18, 8], [16, 7]] };
/** Choix automatique légal : 1 leader et 1 lourd au plus sur le terrain. */
function lineup(s, t, was) {
  const pool = s.units.filter(u => u.team === t && !u.ally && !u.out && !u.safe && !u.held), seen = {}, out = [], n = isShootout(s) ? 3 : t === 0 && s.scn?.cap || 7;
  const val = u => (u.tgt ? 9e3 : 0) + (was.has(u) ? 1000 : 0) + def(u).cost + u.hp + (n === 3 ? def(u).m * 60 - (def(u).nocarry ? 900 : 0) : 0);
  for (const u of pool.sort((a, b) => val(b) - val(a) || a.id - b.id)) {
    const k = capTag(u); if (k && seen[k]) continue;
    if (k) seen[k] = 1; out.push(u); if (out.length === n) break;
  }
  return out.sort((a, b) => def(b).f + def(b).ar - def(a).f - def(a).ar || a.id - b.id);
}
export const capTag = u => ['star', 'leader', 'lourd'].find(k => def(u).tag.includes(k));

/** Un personnage cumulant plusieurs catégories consomme chaque limite. */
function kickoff(s, recv, ev = []) {
  s.phase = 'setup'; s.recv = recv; s.first = s.turn = 1 - recv; s.active = null; s.ready = [false, false]; s.seq++;
  s.objs = s.objs.filter(o => o.keep); s.pools = []; s.smokes = []; s.haz = []; const so = isShootout(s);
  const was = new Set(s.units.filter(u => u.on)); for (const u of s.units) u.on = false;
  for (const t of [0, 1]) lineup(s, t, was).forEach((u, i) => {
    let [x, y] = so ? DUEL[t === recv ? 'atk' : 'def'][i] : SLOTS[i]; if (so ? side(s, recv) < 0 : side(s, t) < 0) { x = W - 1 - x; y = H - 1 - y; }
    if (!so && s.m) x += (x < 12 ? 1 : -1) * (x === 6 || x === 17 ? 1 : 2);
    Object.assign(u, { on: true, x, y, prone: false, snare: false, imm: 0, supp: false, dis: false, guard: false, veil: false, duel: -1 });
  });
  if (s.ally) s.units.filter(u => u.ally && !u.out && !u.safe).slice(0, PACT.length).forEach((u, i) => { let [x, y] = PACT[i]; if (side(s, 0) < 0) { x = W - 1 - x; y = H - 1 - y; } Object.assign(u, { on: true, x, y, prone: false, snare: false, imm: 0, supp: false, dis: false, guard: false, veil: false, duel: -1 }); });
  const kx = so ? 13 : RULES.kickX + (s.m ? 2 : 0);
  s.nexus = side(s, recv) > 0 ? { x: kx, y: 6, h: null, lt: -1, lr: 0 } : { x: W - 1 - kx, y: 7, h: null, lt: -1, lr: 0 };
  for (const o of s.objs) if (o.t === 'beast' && (at(s, o.x, o.y) || (o.x === s.nexus.x && o.y === s.nexus.y))) Object.assign(o, near(s, { x: 11, y: 1 }));
  newRound(s, ev);
}
function newRound(s, ev = []) {
  for (const t of s.ally ? [...s.teams, s.ally] : s.teams) { t.shots = since(s, 5) && RULES.fire[t.fac] || 2; t.slams = RULES.slams; t.transfer = false; t.momUsed = false; t.momGain = 0; }
  for (const u of s.units) { u.acted = false; u.react = false; u.push = 0; resetAct(u); }
  s.pools = s.pools.filter(p => p.r >= s.round); s.smokes = s.smokes.filter(p => p.r >= s.round);
  s.turn = s.first; s.active = null; world(s, ev);
  if (!s.units.some(u => u.on && u.team === s.turn)) s.turn = 1 - s.turn;
  if (s.ally) { s.ally.guest = true; relay(s); }
}
/** Dans le camp de l'équipe 0, les deux effectifs alternent leurs activations ; le premier du round est le vôtre. */
function relay(s) {
  if (!s.ally || s.turn) return; const left = a => s.units.some(u => u.on && u.team === 0 && !!u.ally === a && !u.acted);
  s.ally.guest = left(true) && (!left(false) || !s.ally.guest);
}
/** Vrai quand la main est au camp allié : aucun joueur ne le commande. */
export const guest = s => s.phase === 'play' && !s.turn && !!s.ally?.guest;

// ---------- Monde neutre : dangers annoncés, Reine (`beast`), Facehuggers (`larva`), renforts ----------
const NEUTRAL = -1;
const near = (s, c, want = () => true) => { // case de sol libre la plus proche, ordre stable
  const o = occ(s), g = grid(s), q = [I(c.x, c.y)], seen = new Set(q);
  for (const i of q) { const p = { x: i % W, y: (i / W) | 0 }; if (!o[i] && !g.lv?.[i] && !(s.nexus.h == null && s.nexus.x === p.x && s.nexus.y === p.y) && want(p)) return p; for (const [dx, dy] of DIRS) { const x = p.x + dx, y = p.y + dy; if (inb(x, y) && g[I(x, y)] !== 3 && !seen.has(I(x, y))) { seen.add(I(x, y)); q.push(I(x, y)); } } }
  return { x: 11, y: 0 };
};
const HUG = 60, host = u => ['human', 'yautja'].includes(def(u).species) && !u.snare && !u.imm; // ni Xénomorphe ni synthétique : pas d'hôte
/** Cases atteignables par un Facehugger : quatre au plus, au sol, jamais à travers un occupant. */
function crawl(s, o, n = 4) {
  const O = occ(s), lv = grid(s).lv, q = [[o.x, o.y, 0]], out = new Map(), seen = new Set([I(o.x, o.y)]);
  for (const [x, y, k] of q) if (k < n) for (const [dx, dy] of DIRS) { const a = x + dx, b = y + dy, i = inb(a, b) ? I(a, b) : -1; if (i < 0 || seen.has(i) || O[i] || lv?.[i] || (dx && dy && (O[I(a, y)] || O[I(x, b)])) || (s.nexus.h == null && s.nexus.x === a && s.nexus.y === b)) continue; seen.add(i); out.set(i, k + 1); q.push([a, b, k + 1]); }
  return out;
}
/** L'étreinte entrave sans dégâts ; réussie ou non, le jeton est retiré. */
function hug(s, ev, o, t, ok) { s.objs.splice(s.objs.indexOf(o), 1); ev.push({ e: 'bite', x: o.x, y: o.y, u: t.id, ok }); if (ok) snare(ev, t); }
const token = (s, u) => s.objs.find(o => o.t === 'larva' && o.by === u.id);
function addBeast(s) { const p = near(s, { x: 11, y: 1 }); s.objs.push({ t: 'beast', team: NEUTRAL, ...p, hp: 30, keep: true }); return p; }
const zone = (x, y, r, k) => { const l = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (inb(x + i, y + j)) l.push({ x: x + i, y: y + j, r, k }); return l; };
/** Fiche de la Reine dans la bible : M2, FOR 7, frappe de base 6 à portée 2, deux PA dans sa propre fenêtre. */
export const QUEEN = { m: 2, f: 7, dmg: 6, reach: 2 };
/** Unité que la Reine peut atteindre à sa prochaine fenêtre, là où elle se tient. */
export const hunted = s => { const b = s.objs.find(o => o.t === 'beast'), t = b?.prey != null && unit(s, b.prey); return t && t.on && dist(b, t) <= QUEEN.m + QUEEN.reach ? t : null; };
export const queenP = t => clamp(65 + 5 * (QUEEN.f - def(t).a) - (t.guard ? 15 : 0), 10, 95);
/** Fenêtre de la Reine, au début du round : la proie annoncée est à portée, elle frappe ; sinon elle marche et garde un PA pour frapper ou marcher encore. */
function queen(s, ev) {
  const b = s.objs.find(o => o.t === 'beast'), t = b && unit(s, b.prey); if (!t) return;
  let hit = false; for (let ap = 2; ap && t.on; ap--) {
    if (dist(b, t) <= QUEEN.reach) {
      if (hit) return; hit = true; const p = queenP(t), r = s.sim ? 0 : Math.floor(rng(s) * 100), ok = r < p; ev.push({ e: 'maul', t: t.id, x: b.x, y: b.y, p, r, ok });
      if (ok) { hurt(s, ev, t, Math.max(1, QUEEN.dmg - def(t).ar), { env: 1 }); if (t.on) fall(s, ev, t); }
    } else {
      const from = { x: b.x, y: b.y }, c = [...crawl(s, b, QUEEN.m)].map(([i, n]) => ({ x: i % W, y: (i / W) | 0, n })).sort((p, q) => dist(p, t) - dist(q, t) || p.n - q.n || p.y - q.y || p.x - q.x)[0];
      if (!c || dist(c, t) >= dist(b, t)) return; b.x = c.x; b.y = c.y; ev.push({ e: 'beast', path: [from, { x: b.x, y: b.y }] });
    }
  }
}
/** La proie du round suivant est désignée d'avance : le porteur s'il est proche, sinon l'unité la plus proche. S'éloigner à plus de quatre cases la sauve. */
function stalk(s) {
  const b = s.objs.find(o => o.t === 'beast'); if (!b) return; const w = u => dist(u, b) - (u.id === s.nexus.h ? 5 : 0);
  const t = s.units.filter(u => u.on).sort((p, q) => w(p) - w(q) || p.id - q.id)[0]; b.prey = t?.id ?? null;
}
/** Début de round : ce qui était annoncé frappe, puis le suivant est annoncé. L'aléa n'est jamais tiré dans une simulation d'IA. */
function world(s, ev) {
  if (since(s, 5)) queen(s, ev); const C = s.carn, S = s.scn, live = s.haz.filter(h => h.r === s.round);
  if (live.length) {
    s.haz = s.haz.filter(h => h.r > s.round); const kinds = [...new Set(live.map(h => h.k))];
    for (const k of kinds) {
      const cells = live.filter(h => h.k === k), b = s.objs.find(o => o.t === 'beast'); if (k === 'beast' && !b) continue;
      if (k === 'beast') { const c = cells[cells.length >> 1], from = { x: b.x, y: b.y }; Object.assign(b, near(s, c)); ev.push({ e: 'beast', path: [from, { x: b.x, y: b.y }] }); }
      ev.push({ e: 'hazard', k, cells: cells.map(({ x, y }) => ({ x, y })) });
      if (DANGERS[k]) { danger(s, ev, k, cells); continue; }
      for (const u of s.units) if (u.on && cells.some(c => c.x === u.x && c.y === u.y)) { hurt(s, ev, u, k === 'beast' ? 6 - def(u).ar : 3, { env: 1 }); if (u.on) fall(s, ev, u); }
    }
  }
  for (const o of s.objs.filter(o => o.t === 'larva' && o.team === NEUTRAL)) { // Facehugger libre : quatre cases vers l'hôte le plus proche, puis étreinte
    const goal = s.units.filter(u => u.on && host(u) && level(s, u.x, u.y) < 2).sort((a, b) => dist(a, o) - dist(b, o) || a.id - b.id)[0]; if (!goal) continue;
    const from = { x: o.x, y: o.y }, best = [...crawl(s, o)].map(([i, n]) => ({ x: i % W, y: (i / W) | 0, n })).sort((a, b) => dist(a, goal) - dist(b, goal) || a.n - b.n || a.y - b.y || a.x - b.x)[0];
    if (best && dist(best, goal) < dist(o, goal)) { o.x = best.x; o.y = best.y; } ev.push({ e: 'crawl', path: [from, { x: o.x, y: o.y }] });
    if (dist(o, goal) <= 1) hug(s, ev, o, goal, s.sim || rng(s) < HUG / 100);
  }
  if (S?.reinf?.includes(s.round)) { const u = s.units.find(u => u.team === 1 && !u.on && !u.out && !u.held); if (u) { const p = near(s, { x: side(s, 1) > 0 ? 1 : W - 2, y: 6 }); Object.assign(u, { on: true, acted: false, prone: false, snare: false, ...p }); ev.push({ e: 'arrive', u: u.id }); } }
  if (S?.beastAt === s.round && !s.objs.some(o => o.t === 'beast')) { const p = addBeast(s); ev.push({ e: 'beast', path: [p, p], spawn: 1 }); }
  if (S?.hold && s.round === S.hold + 1) ev.push({ e: 'open' });
  if (s.round >= lastRound(s)) return;
  if (since(s, 5)) stalk(s); const b = !since(s, 5) && s.objs.find(o => o.t === 'beast'); if (b) { // il vise le porteur s'il est proche, sinon le plus proche
    const c = s.units.filter(u => u.on).sort((p, q) => dist(p, b) - (p.id === s.nexus.h ? 5 : 0) - dist(q, b) + (q.id === s.nexus.h ? 5 : 0) || p.id - q.id)[0]; if (c) s.haz.push(...zone(c.x, c.y, s.round + 1, 'beast'));
  }
  if (s.sim) return;
  if ((C?.haz || S?.haz) && since(s, 4)) announce(s, ev);
  else if (C?.haz || S?.haz) { const y = Math.floor(rng(s) * H), x = 8 + Math.floor(rng(s) * 8); if (rng(s) < .5) for (let i = 7; i <= 16; i++) s.haz.push({ x: i, y, r: s.round + 1, k: 'line' }); else s.haz.push(...zone(x, y, s.round + 1, 'blast')); }
  if ((C?.swarm || S?.swarm) && s.round % 2 === 0 && s.objs.filter(o => o.t === 'larva').length < 6) for (const y of [0, H - 1]) { const p = near(s, { x: 8 + Math.floor(rng(s) * 8), y }); s.objs.push({ t: 'larva', team: NEUTRAL, ...p, hp: 1 }); ev.push({ e: 'spawn', ...p }); }
  if (s.haz.length) ev.push({ e: 'warn' });
}
/** Danger propre à l'arène : zone tirée au sort, visible un round avant d'agir. */
function announce(s, ev) {
  const k = Object.keys(DANGERS).find(k => DANGERS[k].at === s.arena), D = DANGERS[k], r = s.round + 1, v = rng(s), w = rng(s), put = (x, y) => { if (inb(x, y) && grid(s)[I(x, y)] !== 2) s.haz.push({ x, y, r, k }); };
  if (D.form === 'pair') { let best = null; for (const a of s.units) if (a.on && a.team === 0) for (const b of s.units) if (b.on && b.team === 1) { const d = dist(a, b); if (!best || d < best.d) best = { a, b, d }; } if (best) for (const [u, t] of [[best.a, best.b], [best.b, best.a]]) { u.duel = t.id; u.duelR = r; } if (best) ev.push({ e: 'pact', u: best.a.id, t: best.b.id }); return; }
  if (D.form === 'row') { const y = Math.floor(v * H); for (let x = 7; x <= 16; x++) put(x, y); }
  else if (D.form === 'side') { const y = v < .5 ? 1 : H - 3; for (let x = 6 + Math.floor(w * 7), n = x + 5; x < n; x++) { put(x, y); put(x, y + 1); } }
  else if (D.form === 'wall') { const x = 9 + Math.floor(v * 6), y = Math.floor(w * (H - 2)); for (let i = 0; i < 3; i++) put(x, y + i); }
  else if (D.form === 'hunt') { const l = s.units.filter(u => u.on), t = l[Math.floor(v * l.length)]; if (t) for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) put(t.x + dx, t.y + dy); }
  else { const x = 8 + Math.floor(v * 8), y = 1 + Math.floor(w * (H - 2)); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) put(x + i, y + j); }
}
function danger(s, ev, k, cells) {
  const D = DANGERS[k], mid = cells[cells.length >> 1];
  for (const u of s.units) if (u.on && cells.some(c => c.x === u.x && c.y === u.y)) {
    if (D.push) { const y = u.y - (u.y >= H / 2 ? 1 : -1); shove(s, ev, { x: u.x, y }, u, D.push); }
    if (D.dmg) hurt(s, ev, u, D.dmg, { env: 1 }); if (!u.on) continue;
    if (D.fall) fall(s, ev, u); if (D.supp) supp(ev, u); if (D.snare && !(D.snare === 'hosts' && def(u).species === 'xenomorph')) snare(ev, u);
  }
  if (D.smoke) s.smokes.push({ x: mid.x, y: mid.y, r: s.round + 1 });
  if (D.wall) { s.objs = s.objs.filter(o => !o.shift); for (const c of cells) if (free(s, c.x, c.y) && !level(s, c.x, c.y) && !(s.nexus.h == null && s.nexus.x === c.x && s.nexus.y === c.y) && connected(s, c.x, c.y)) s.objs.push({ t: 'barrier', team: NEUTRAL, x: c.x, y: c.y, hp: 3, shift: true }); }
  if (D.larva && s.objs.filter(o => o.t === 'larva').length < 6) { const p = near(s, mid); s.objs.push({ t: 'larva', team: NEUTRAL, ...p, hp: 1 }); ev.push({ e: 'spawn', ...p }); }
  if (D.bench) for (const t of [0, 1]) if (s.units.filter(u => u.on && u.team === t).length < 7) { // cellules ouvertes : un réserviste rejoint le camp réduit
    const u = s.units.find(u => u.team === t && !u.ally && !u.on && !u.out && !u.held && !u.safe && !(capTag(u) && s.units.some(q => q.on && q.team === t && capTag(q) === capTag(u)))); if (u) { Object.assign(u, { on: true, acted: false, prone: false, snare: false, guard: false, veil: false, ...near(s, mid) }); ev.push({ e: 'arrive', u: u.id }); }
  }
}
// ---------- Objectifs de mission ----------
const LATE = ['win', 'concede', 'alive', 'play'];
export const GOALS = {
  play: () => ['Terminer le match', () => true], win: () => ['Gagner le match', s => s.teams[0].score > s.teams[1].score],
  goals: n => [`Déposer ${n} Nexus`, s => s.stats[0].goals >= n], kos: n => [`Mettre ${n} adversaire${n > 1 ? 's' : ''} hors combat`, s => s.stats[0].ko >= n],
  inter: () => ['Reprendre une possession adverse', s => s.units.some(u => u.team === 0 && u.inters + u.recs > 0)],
  concede: n => [n ? `Encaisser au plus ${n} dépôt` : 'N’encaisser aucun dépôt', s => s.stats[1].goals <= n], alive: n => [`Finir avec ${n} unités sur le terrain`, s => s.units.filter(u => u.team === 0 && !u.ally && u.on).length >= n],
  data: n => [`Collecter ${n} archives sur le terrain`, s => s.mis.data >= n], exit: n => [`Évacuer ${n} unités par le but adverse`, s => s.mis.out >= n],
  pact: n => [`Couvrir l’évasion de ${n} alliés`, s => s.mis.pact >= n],
  free: () => ['Briser la cage et libérer le captif', s => s.mis.free > 0], relay: n => [`Détruire ${n > 1 ? n + ' relais' : 'le relais'}`, s => s.mis.relay >= n],
  nexus: () => ['Tenir le Nexus', s => s.nexus.h != null && s.nexus.h < 100],
  target: () => ['Mettre la cible désignée hors combat', s => s.units.some(u => u.tgt && u.out)], beast: () => ['Abattre la Reine', s => s.mis.beast > 0],
};
export const goalList = scn => scn.goal.map(([k, n]) => { const [txt, f] = GOALS[k](n); return { k, txt, f }; });
export const goalMet = s => goalList(s.scn).every(g => g.f(s));
function early(s, ev) { // objectif atteint avant la fin
  if (!s.scn || s.phase !== 'play' || s.scn.goal.some(([k]) => LATE.includes(k)) || !goalMet(s)) return false;
  over(s, ev, 0, 'Objectif rempli'); return true;
}
const resetAct = u => { u.ap = 2; u.moved = u.sprinted = u.off = u.struck = u.fresh = false; u.run = 0; };

// ---------- Géométrie ----------
export const solid = b => !['trap', 'data', 'drone'].includes(b.t);
export function occ(s) {
  const o = Uint8Array.from(grid(s));
  for (const b of s.objs) if (solid(b)) o[I(b.x, b.y)] = 1;
  for (const u of s.units) if (u.on) o[I(u.x, u.y)] = 3;
  return o;
}
const touch = (g, a, b) => dist(a, b) === 1 && (a.x === b.x || a.y === b.y || (g[I(a.x, b.y)] !== 2 && g[I(b.x, a.y)] !== 2)) && !(g.lv && Math.abs(g.lv[I(a.x, a.y)] - g.lv[I(b.x, b.y)]) > 1);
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
/** Une passerelle masque ce qui reste au sol, pas ce qui s'y trouve. */
const los = (s, a, b) => { const g = grid(s), up = g.lv && Math.max(g.lv[I(a.x, a.y)], g.lv[I(b.x, b.y)]) === 2; return line(a, b).every(i => g[i] !== 2 && (!g.lv || up || g.lv[i] < 2)); };

/** Chemins atteignables : {index: [cases]} ; préfère toujours un chemin sans risque. */
const memo = new WeakMap(); // vidé par apply, seul point de mutation
export function reach(s, u, max) {
  let m = memo.get(s); if (!m) memo.set(s, m = new Map());
  const k = u.id * 16 + max; if (!m.has(k)) m.set(k, paths(s, u, max));
  return m.get(k);
}
/** Voisinage figé d'un décor : pour chaque case, triplets (voisine, flanc, flanc) ; flancs à -1 hors diagonale. */
const nets = new WeakMap();
export function net(g, climb) {
  let m = nets.get(g); if (!m) nets.set(g, m = []); const k = climb ? 1 : 0; if (m[k]) return m[k];
  return m[k] = Array.from({ length: W * H }, (_, c) => {
    const cx = c % W, cy = (c / W) | 0, l = []; for (const [dx, dy] of DIRS) {
      const x = cx + dx, y = cy + dy; if (!inb(x, y)) continue; const i = I(x, y), a = dx && dy ? I(x, cy) : -1, b = dx && dy ? I(cx, y) : -1;
      if (!g[i] && !(a >= 0 && (g[a] || g[b])) && linked(g, c, i, climb)) l.push(i, a, b);
    } return Int16Array.from(l);
  });
}
/** Copie destinée à jouer tout de suite une commande : elle hérite des chemins déjà calculés. */
export const fork = s => { const z = clone(s), m = memo.get(s); if (m) memo.set(z, m); return z; };
/** Résultat d'une recherche : les cases sont connues tout de suite, le chemin se reconstitue à la demande. */
class Reach {
  constructor() { this.m = new Map(); this.par = []; }
  has(i) { return this.m.has(i); } keys() { return this.m.keys(); } get size() { return this.m.size; }
  get(i) { const v = this.m.get(i); if (v == null) return; const par = this.par[v], path = []; for (let c = i; c >= 0; c = par[c]) path.push({ x: c % W, y: (c / W) | 0 }); path.reverse(); path.safe = v === 0; return path; }
}
function paths(s, u, max) {
  const o = occ(s), n = W * H, mark = new Uint8Array(n), bad = new Uint8Array(n), out = new Reach(), g = grid(s), low = g.lv && s.nexus.h === u.id, nb = net(g, climber(s, u)), from = I(u.x, u.y);
  o[from] = 0;
  for (const e of s.units) if (e.team !== u.team && threat(e)) for (const [dx, dy] of DIRS) {
    const x = e.x + dx, y = e.y + dy; if (inb(x, y) && touch(g, e, { x, y })) mark[I(x, y)] = 1;
  }
  if (def(u).species !== 'xenomorph') for (const p of s.pools) bad[I(p.x, p.y)] = 1;
  for (const b of s.objs) if (b.t === 'trap' && b.team !== u.team) bad[I(b.x, b.y)] = 1;
  for (let v = 0; v < 2; v++) { // d'abord sans risque, puis au plus court
    const safe = !v, par = new Int16Array(n).fill(-2), d = new Uint8Array(n), q = [from]; par[from] = -1;
    for (let k = 0; k < q.length; k++) {
      const c = q[k], l = nb[c]; if (d[c] >= max || (safe && mark[c])) continue;
      for (let z = 0; z < l.length; z += 3) {
        const i = l[z], a = l[z + 1]; if (par[i] !== -2 || o[i] || (safe && bad[i]) || (a >= 0 && (o[a] || o[l[z + 2]])) || (low && g.lv[i] === 2)) continue; // le Nexus reste au sol
        par[i] = c; d[i] = d[c] + 1; q.push(i);
      }
    }
    out.par.push(par); for (let k = 1; k < q.length; k++) if (!out.m.has(q[k])) out.m.set(q[k], v);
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
  const lv = q => g.lv?.[I(q.x, q.y)] || 0, low = !(lv(from) === 2 && lv(t) < 2) && l.some(i => g[i] === 1 || s.objs.some(b => solid(b) && I(b.x, b.y) === i));
  const smoke = s.smokes.some(z => [...l, I(from.x, from.y), I(t.x, t.y)].some(i => dist(z, { x: i % W, y: (i / W) | 0 }) <= 1));
  let far = 5 * Math.max(0, dd - 3); if (pas(u, 'ranger')) far = Math.max(0, far - 5);
  return pack([['Base', 65], ['TEC/AGI', 5 * (def(u).t - (t.key ? def(t).a : 0))], ['Distance', -far], ['Couverture', low && !act.nocover ? -20 : 0], ['Fumée', smoke ? -15 : 0],
    ['Camouflage', t.veil && t.scan !== s.round && dd >= 3 ? -15 : 0], ['Parapet', lv(t) === 2 && lv(from) < 2 ? -10 : 0], ['Contact', act.close && dd === 1 ? act.close : 0], ['Équilibre', act === ACTIONS.chakram && pas(u, 'chakramtech') ? 5 : 0]], 10, 95);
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
/** Mission sans lumière : dans un secteur sombre, une cible n'est vue qu'à trois cases, sauf balayage du round. */
export const inDark = (s, x, y) => !!s.scn?.dark?.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);
const hidden = (s, u, t) => t.scan !== s.round && inDark(s, t.x, t.y) && dist(u, t) > 3;
export const canCarry = u => !def(u).nocarry;
function segDist(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, k = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy), 0, 1);
  return Math.hypot(p.x - a.x - k * dx, p.y - a.y - k * dy);
}
export function interceptor(s, u, t) {
  let best = null;
  for (const e of s.units) {
    if (e.team === u.team || !threat(e) || e.react || !canCarry(e) || level(s, e.x, e.y) === 2 || marks(s, e.team, e.x, e.y).length) continue;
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
  return { first, ...pack([['Base', 70], ['AGI/AGI', 5 * (def(u).a - agi)], ['Marqueurs', -10 * (most - 1)], ['Vif', pas(u, 'agile') ? 10 : 0], ['Course', s.nexus.h === u.id && since(s, 5) ? def(u).species === 'xenomorph' ? RULES.claw : RULES.rush : 0]], 10, 95) };
}

// ---------- Légalité ----------
const free = (s, x, y) => inb(x, y) && !occ(s)[I(x, y)];
function connected(s, x, y) { // un objet posé ne ferme jamais le dernier chemin
  const g = grid(s), o = Uint8Array.from(g); for (const b of s.objs) if (solid(b)) o[I(b.x, b.y)] = 1; o[I(x, y)] = 1;
  const seen = new Set([I(s.m, 6)]), q = [...seen];
  for (const c of q) for (const [dx, dy] of DIRS) {
    const cx = c % W, cy = (c / W) | 0, nx = cx + dx, ny = cy + dy, i = I(nx, ny);
    if (inb(nx, ny) && !o[i] && !seen.has(i) && !(dx && dy && (o[I(nx, cy)] || o[I(cx, ny)])) && linked(g, c, i)) { seen.add(i); q.push(i); }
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
    const x = u.x + dx * i, y = u.y + dy * i; if (o[I(x, y)] || (dx && dy && (o[I(x - dx, y)] || o[I(x, y - dy)])) || !linked(grid(s), I(x - dx, y - dy), I(x, y))) return null;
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
  if (s.ally && !!u.ally !== s.ally.guest) return u.ally ? `${s.ally.name} : ce camp décide seul.` : 'La main est à vos alliés.';
  if (s.active != null && s.active !== u.id) return 'Une autre unité est déjà active.';
  if (u.acted) return 'Déjà activée ce round.';
  if (!c || !acts(u).includes(a)) return 'Action inconnue de ce profil.';
  if (ap(s, u) < c.ap) return `${c.ap} PA requis.`;
  if (c.off && u.off) return 'Une seule offensive par activation.';
  if (u.prone && !['stand', 'release'].includes(a)) return 'Au sol : se relever d’abord.';
  if (c.ch && !u.ch[a]) return 'Plus de charges.';
  if (c.shot && !camp(s, u).shots) return 'Plus de jeton de tir ce round.';
  if (['tackle', 'charge'].includes(c.kind) && !camp(s, u).slams) return 'Plus de jeton de plaquage ce round.';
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
    case 'handoff': case 'pass': return !has ? 'Ne porte pas le Nexus.' : camp(s, u).transfer ? 'Transfert déjà utilisé ce round.' : null;
    case 'score': return !has ? 'Ne porte pas le Nexus.' : u.snare ? 'Entravé.' : !isGoal(s, u.team, u.x, u.y) ? 'Hors du but adverse.' : u.team === 0 && s.objs.some(o => o.t === 'relay') ? 'But verrouillé : détruire le relais.' : u.team === 0 && s.scn?.hold >= s.round ? `But fermé jusqu’au round ${s.scn.hold + 1}.` : null;
    case 'exit': return u.team || !s.scn?.goal.some(([k]) => k === (u.ally ? 'pact' : 'exit')) ? 'Aucune évacuation ici.' : !isGoal(s, 0, u.x, u.y) ? 'Hors du sas (but adverse).' : s.scn.hold >= s.round ? `Sas fermé jusqu’au round ${s.scn.hold + 1}.` : s.objs.some(o => o.t === 'relay') ? 'Sas verrouillé : détruire le relais.' : null;
    case 'guard': return u.snare ? 'Entravé.' : u.guard ? 'Déjà en garde.' : null;
    case 'veil': return has ? 'Interdit avec le Nexus.' : u.veil ? 'Déjà camouflé.' : null;
    case 'leap': case 'pounce': return has ? 'Interdit avec le Nexus.' : null;
    case 'patch': return u.hp >= def(u).hp ? 'PV au maximum.' : null;
    case 'salvage': return u.ch.scatter >= ACTIONS.scatter.ch ? 'Réserve pleine.' : null;
    case 'dronescan': return s.objs.some(b => b.t === 'drone') ? null : 'Drone détruit.';
    case 'sentryfire': return !u.ch.sentryfire ? 'Sentinelle vide.' : s.objs.some(b => b.t === 'sentry' && b.team === u.team) ? null : 'Aucune sentinelle.';
    case 'spawn': return s.scn ? null : 'Scénario seulement.';
    case 'hug': return token(s, u) ? null : 'Aucun Facehugger.';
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
  const t = at(s, x, y), b = s.objs.find(o => o.x === x && o.y === y && (solid(o) || o.t === 'drone' && o.team !== u.team && !t)), r = rangeOf(u, a), d = dist(u, cell);
  if (c.kind === 'sentryfire') {
    const from = s.objs.find(o => o.t === 'sentry' && o.team === u.team);
    if (!t || t.team === u.team) return 'Cible ennemie requise.';
    return dist(from, t) > r ? 'Hors de portée.' : !los(s, from, t) ? 'Ligne de vue bloquée.' : { t, from };
  }
  if (c.kind === 'hug') {
    const o = token(s, u); if (t && t.team !== u.team) return dist(o, t) > 1 ? 'Le Facehugger est trop loin.' : host(t) ? { t, o } : 'Pas un hôte.';
    return crawl(s, o).has(I(x, y)) ? { o } : 'Case inaccessible.';
  }
  if (d > r) return 'Hors de portée.';
  if (d === 0 && !c.orself) return 'Cible invalide.';
  if (c.kind === 'leap') return !free(s, x, y) ? 'Case occupée.' : los(s, u, cell) ? {} : 'Trajectoire bloquée.';
  if (c.kind === 'smoke') return los(s, u, cell) ? {} : 'Ligne de vue bloquée.';
  if (c.kind === 'deploy') {
    if (!free(s, x, y) || s.objs.some(o => o.x === x && o.y === y)) return 'Case occupée.';
    if (x < 7 || x > 16 || level(s, x, y)) return level(s, x, y) ? 'Impossible sur une rampe ou une passerelle.' : 'Zone de formation protégée.';
    if (s.nexus.h == null && s.nexus.x === x && s.nexus.y === y) return 'Nexus sur la case.';
    return c.obj !== 'trap' && !connected(s, x, y) ? 'Fermerait le dernier passage.' : {};
  }
  if (c.off) {
    const melee = ['strike', 'tackle'].includes(c.kind);
    if (b && b.team !== u.team && (c.kind === 'strike' || c.kind === 'shoot') && los(s, u, b)) return { b };
    if (!t || t.team === u.team) return 'Cible ennemie requise.';
    if (melee && d === 1 && !touch(grid(s), u, t)) return 'Contact bloqué.';
    if (!los(s, u, t)) return 'Ligne de vue bloquée.';
    if (hidden(s, u, t)) return 'Secteur sans lumière : approchez à trois cases ou balayez.';
    if (c.caustic && def(t).species === 'xenomorph') return 'Cible immunisée.';
    if ((c.kind === 'snare' || c.mode === 'snare') && (t.snare || t.imm)) return t.snare ? 'Déjà entravée.' : 'Immunisée à l’entrave.';
    if (c.kind === 'bellow' && (def(t).species === 'synthetic' || pas(t, 'steady') || t.supp)) return 'Sans effet sur cette cible.';
    if (c.mode === 'down' && t.prone) return 'Déjà au sol.';
    if (c.kind === 'pounce') { const l = landing(s, u, t); return l ? { t, l } : 'Aucune case de réception.'; }
    if (c.kind === 'charge') { const run = chargeRun(s, u, t); return run ? { t, run } : 'Ligne droite de 2 à 4 cases requise.'; }
    return { t };
  }
  if (c.kind === 'duel') return t && t.team !== u.team ? { t } : 'Cible ennemie requise.';
  if (c.objs && b && b.team === u.team && b.t === 'sentry') return b.hp < 4 ? { b } : 'Sentinelle intacte.';
  if (!t || t.team !== u.team) return 'Cible alliée requise.';
  if (c.kind === 'heal') return !c.on.includes(def(t).species) ? 'Espèce incompatible.' : t.hp >= def(t).hp ? 'PV au maximum.' : { t };
  if (c.kind === 'order') return t.order === s.round ? 'Déjà coordonné.' : los(s, u, t) ? { t } : 'Ligne de vue bloquée.';
  if (c.kind === 'overclock') return def(t).species !== 'synthetic' ? 'Synthétique requis.' : t.oc === s.round ? 'Déjà surcadencé.' : { t };
  if (t.prone || t.snare || !canCarry(t)) return 'Receveur indisponible.';
  if (level(s, x, y) === 2) return 'Le Nexus reste au sol.';
  return los(s, u, t) ? { t } : 'Ligne de vue bloquée.';
}

/** Aperçu pur : raison du refus ou chance, dégâts et conséquences. Ne modifie jamais l'état. */
export function preview(s, cmd) {
  const u = unit(s, cmd.u), w = whyNot(s, u, cmd.a); if (w) return { ok: false, why: w };
  const c = ACTIONS[cmd.a], r = aim(s, u, cmd.a, cmd.x, cmd.y); if (typeof r === 'string') return { ok: false, why: r };
  const o = { ok: true, p: 100, parts: [], ...r, notes: [] }, t = r.t;
  if (r.path && c.kind !== 'disengage') {
    const g = dodge(s, u, r.path); if (g) { Object.assign(o, g); o.roll = 1; o.notes.push('Échec : chute et fin d’activation.'); }
  } else if (r.b) { o.dmg = objDmg(s, r.b, c.dmg); }
  else switch (c.kind) {
    case 'pickup': Object.assign(o, pickupP(s, u)); break;
    case 'handoff': Object.assign(o, handoffP(s, u, t)); break;
    case 'pass': { Object.assign(o, passP(s, u, t)); const i = interceptor(s, u, t); if (i) { o.inter = i.p; o.interBy = i.u.id; o.notes.push(`Interception possible : ${i.p} % (${i.u.name}).`); } break; }
    case 'strike': case 'pounce': {
      const from = r.l ? { ...u, x: r.l.x, y: r.l.y } : u;
      Object.assign(o, strikeP(s, from, t, c)); o.dmg = Math.max(1, (c.dmg || 3) + (!c.flat && def(u).f >= 5 ? 1 : 0) - def(t).ar);
      if (def(t).species === 'xenomorph' && def(u).species !== 'xenomorph' && (r.l || dist(u, t) === 1)) o.notes.push('Sang acide : 1 dégât en retour.'); break;
    }
    case 'tackle': case 'charge': Object.assign(o, tackleP(s, u, t)); if (c.dmg) o.dmg = c.dmg; break;
    case 'shoot': case 'sentryfire': Object.assign(o, shootP(s, u, t, c, r.from || u)); o.dmg = Math.max(1, c.dmg - (c.caustic ? 0 : Math.max(0, def(t).ar - (c.pierce || 0)))); break;
    case 'snare': Object.assign(o, shootP(s, u, t, c)); break;
    case 'hug': if (t) Object.assign(o, pack([['Étreinte', HUG]], HUG, HUG)); break;
    case 'bellow': Object.assign(o, pack([['Base', 65], ['FOR/AGI', 5 * (def(u).f - def(t).a)]], 10, 95)); break;
  }
  o.roll = o.roll || o.p < 100;
  const team = camp(s, u); o.canMom = !!o.roll && team.mom > 0 && !team.momUsed;
  if (cmd.m) { if (!o.canMom) return { ok: false, why: 'Élan indisponible.' }; o.p = Math.min(95, o.p + 10); o.parts = [...o.parts, ['Élan', 10]]; }
  return o;
}
/** Fiche avant confirmation : ce que l'action consomme, où elle mène et ce qu'elle risque. Lecture seule, hors de la boucle de l'IA. */
export function brief(s, cmd, pv = preview(s, cmd)) {
  if (!pv.ok) return null; const u = unit(s, cmd.u), c = ACTIONS[cmd.a], team = s.teams[u.team], o = { ap: ap(s, u) - c.ap, use: [], end: null, risk: [], fail: null }, t = pv.t;
  if (c.ch || cmd.a === 'sentryfire') o.use.push(['Charges', u.ch[cmd.a], u.ch[cmd.a] - 1]);
  if (c.en) o.use.push(['Énergie', energy(s, u), energy(s, u) - (cmd.a === 'veil' ? veilCost(u) : c.en)]);
  if (c.shot) o.use.push(['Tirs du round', team.shots, team.shots - 1]);
  if (['tackle', 'charge'].includes(c.kind)) o.use.push(['Plaquages du round', team.slams, team.slams - 1]);
  if (['handoff', 'pass'].includes(c.kind)) o.use.push(['Transfert du round', 1, 0]);
  if (cmd.m) o.use.push(['Élan', team.mom, team.mom - 1]);
  const stop = pv.path?.at(-1) || pv.run?.at(-1) || pv.l || (c.kind === 'leap' ? { x: cmd.x, y: cmd.y } : null);
  if (stop) {
    if (def(u).species !== 'xenomorph' && s.pools.some(p => (pv.path || [stop]).some((q, i) => (i || !pv.path) && q.x === p.x && q.y === p.y))) o.risk.push('Flaque d’acide sur le trajet : 1 dégât.');
    if (s.objs.some(b => b.t === 'trap' && b.team !== u.team && (pv.path || [stop]).some(q => q.x === b.x && q.y === b.y))) o.risk.push('Piège sur le trajet : entrave.');
    const g = marks(s, u.team, stop.x, stop.y).filter(e => e.guard && !e.react).map(e => ({ e, p: strikeP(s, e, { ...u, ...stop }, ACTIONS.strike).p })).sort((a, b) => b.p - a.p)[0];
    if (g) o.risk.push(`Déclenche la garde de ${g.e.name} : frappe à ${g.p} %.`);
    const n = marks(s, u.team, stop.x, stop.y).length; if (n && s.nexus.h === u.id) o.risk.push(`Le porteur s’arrête au contact de ${n} adversaire${n > 1 ? 's' : ''}.`);
  }
  const n = c.kind === 'charge' ? 2 : c.mode === 'push' ? 1 : 0;
  if (t && n) { const z = clone(s), ev = [], q = unit(z, t.id), from = pv.run ? pv.run.at(-1) : u; z.force = true; shove(z, ev, from, q, n); o.end = q.prone ? { x: q.x, y: q.y, fall: true } : { x: q.x, y: q.y }; }
  if (t && s.nexus.h === t.id && (c.mode === 'down' || o.end?.fall)) o.risk.push('Réussite : le Nexus roule au sol.');
  if (pv.roll && !pv.path) o.fail = { pickup: 'Échec : le Nexus roule et l’activation s’arrête.', handoff: 'Échec : le Nexus roule et l’activation s’arrête.', pass: 'Échec : le Nexus retombe près du receveur et l’activation s’arrête.' }[c.kind] || (c.ch || c.en || c.shot ? 'Échec : la dépense est perdue.' : 'Échec : l’action est perdue.');
  return o;
}
/** Toutes les commandes légales d'une unité pour une action. */
export function targets(s, u, a) {
  if (whyNot(s, u, a)) return [];
  const c = ACTIONS[a]; if (c.self) return [{ u: u.id, a }];
  if (['move', 'sprint', 'disengage'].includes(c.kind)) return [...reach(s, u, moveMax(s, u, a)).keys()].map(i => ({ u: u.id, a, x: i % W, y: (i / W) | 0 }));
  const out = [], cells = ['leap', 'smoke', 'deploy', 'hug'].includes(c.kind)
    ? Array.from({ length: W * H }, (_, i) => ({ x: i % W, y: (i / W) | 0 })).filter(q => dist(c.kind === 'hug' ? token(s, u) : u, q) <= (c.kind === 'hug' ? 4 : c.range))
    : [...s.units.filter(q => q.on), ...s.objs.filter(o => solid(o) || o.t === 'drone')];
  for (const q of cells) if (typeof aim(s, u, a, q.x, q.y) !== 'string') out.push({ u: u.id, a, x: q.x, y: q.y });
  return out;
}

// ---------- Résolution ----------
function scatter(s, ev, x, y) {
  const n = s.nexus; n.h = null;
  const [dx, dy] = DIRS[s.force == null ? Math.floor(rng(s) * 8) : (x * 3 + y * 5 + s.round) % 8], o = occ(s), lv = grid(s).lv; if (lv) lv.forEach((v, i) => { if (v === 2) o[i] = 1; });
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
  if (o.caustic && eq(t, 'boots') && t.eqR !== s.round) { t.eqR = s.round; ev.push({ e: 'shield', u: t.id }); return; }
  if (o.melee && eq(t, 'plate') && t.plR !== s.round) { t.plR = s.round; n--; ev.push({ e: 'shield', u: t.id }); if (!n) return; }
  if (o.src && !o.env) {
    const g = s.units.find(a => a.on && a !== t && a.team === t.team && pas(a, 'bodyguard') && threat(a) && !a.react && dist(a, t) === 1);
    if (g) { g.react = true; n--; if (s.nexus.h === t.id) g.aids++; ev.push({ e: 'cover', u: g.id, t: t.id }); hurt(s, ev, g, 1, { env: 1 }); }
  }
  if (n >= t.hp && !o.env && !t.grit && pas(t, 'grit')) { t.grit = true; n = t.hp - 1; ev.push({ e: 'grit', u: t.id }); }
  if (n > 0) {
    n = Math.min(n, t.hp); t.hp -= n; ev.push({ e: 'hurt', u: t.id, n, caustic: !!o.caustic, hp: t.hp });
    if (o.src) s.stats[o.src.team].dmg += n;
    if (o.melee && def(t).species === 'xenomorph' && def(o.src).species !== 'xenomorph') hurt(s, ev, o.src, 1, { env: 1, caustic: 1 });
  }
  if (t.hp <= 0 && t.on) {
    t.on = false; t.out = true; t.guard = false; ev.push({ e: 'ko', u: t.id, x: t.x, y: t.y }); s.stats[1 - t.team].ko++; if (o.src) o.src.kos++;
    if (def(t).species === 'xenomorph') pool(s, ev, t.x, t.y, s.round + 1 + (pas(t, 'brinepool') ? 1 : 0));
    drop(s, ev, t);
  }
}
function pool(s, ev, x, y, r) { s.pools = s.pools.filter(p => p.x !== x || p.y !== y || p.r > r); if (!s.pools.some(p => p.x === x && p.y === y)) s.pools.push({ x, y, r }); ev.push({ e: 'pool', x, y }); }
function enter(s, ev, u) {
  if (s.nexus.h === u.id) { s.nexus.x = u.x; s.nexus.y = u.y; }
  if (def(u).species !== 'xenomorph' && u.pool !== s.round && s.pools.some(p => p.x === u.x && p.y === u.y)) { u.pool = s.round; hurt(s, ev, u, 1, { env: 1, caustic: 1 }); }
  if (u.on && u.team === 0 && s.scn) { const k = s.objs.findIndex(b => b.t === 'data' && b.x === u.x && b.y === u.y); if (k >= 0) { s.objs.splice(k, 1); s.mis.data++; ev.push({ e: 'data', u: u.id, x: u.x, y: u.y }); } }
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
    const from = { x: t.x, y: t.y }, h = level(s, x, y) - level(s, t.x, t.y); if (h > 1) return fall(s, ev, t);
    t.x = x; t.y = y; ev.push({ e: 'push', u: t.id, path: [from, { x, y }] }); if (h < -1) { hurt(s, ev, t, 1, { env: 1 }); if (t.on) fall(s, ev, t); } enter(s, ev, t);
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
  const k = s.rng; if (cmd.r != null) s.rng = cmd.r | 0; // aléa tiré par le serveur du classé, un par commande
  const r = run(s, cmd); if (r.ok) { early(s, r.ev); memo.delete(s); } else s.rng = k; return r;
}
/** Remplace l'état affiché par celui que le serveur vient d'envoyer. */
export function adopt(s, n) { for (const k of Object.keys(s)) if (!(k in n)) delete s[k]; Object.assign(s, n); memo.delete(s); return s; }
function run(s, cmd) {
  if (cmd.a === 'swap' || cmd.a === 'ready') return setup(s, cmd);
  const ev = [];
  if (cmd.a === 'toss') { // le vainqueur du tirage choisit de recevoir ou de laisser la réception
    if (s.phase !== 'toss' || cmd.t !== s.turn || typeof cmd.recv !== 'boolean') return { ok: false, why: 'Tirage terminé.', ev };
    s.recv0 = cmd.recv ? cmd.t : 1 - cmd.t; kickoff(s, s.recv0, ev); ev.push({ e: 'setup' }); return { ok: true, ev };
  }
  if (cmd.a === 'end') {
    const u = unit(s, cmd.u);
    if (s.phase !== 'play' || !u?.on || u.team !== s.turn || u.acted || (s.active != null && s.active !== u.id) || (s.ally && !u.team && !!u.ally !== s.ally.guest)) return { ok: false, why: 'Activation impossible à terminer.', ev };
    if (s.active == null) begin(s, ev, u);
    finish(s, ev); return { ok: true, ev };
  }
  const pv = preview(s, cmd); if (!pv.ok) return { ok: false, why: pv.why, ev };
  const u = unit(s, cmd.u), c = ACTIONS[cmd.a], team = camp(s, u);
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
    const n = objDmg(s, pv.b, c.dmg); pv.b.hp -= n; ev.push({ e: 'objhit', x: pv.b.x, y: pv.b.y, a: cmd.a, o: pv.b.t, n, hp: Math.max(0, pv.b.hp) }); if (pv.b.hp <= 0) broken(s, ev, pv.b, u);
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
    case 'score': ev.push({ e: 'goal', u: u.id, t: u.team }); s.teams[u.team].score += 3; s.stats[u.team].goals++; u.goals++; gainMom(s, ev, u.team); u.acted = true; s.active = null; if (early(s, ev)) return { ok: true, ev }; if (s.golden) { over(s, ev, u.team, 'Nexus d’or'); return { ok: true, ev }; } afterGoal(s, ev, 1 - u.team); return { ok: true, ev };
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
    case 'bellow': if (go('Intimidation')) supp(ev, t); break;
    case 'guard': u.guard = true; break;
    case 'exit': if (since(s, 5)) drop(s, ev, u); u.on = false; u.safe = true; /* on ne sort pas avec le Nexus */ if (u.ally) s.mis.pact++; else s.mis.out++; ev.push({ e: 'exit', u: u.id }); break;
    case 'heal': if (pv.b) pv.b.hp = Math.min(4, pv.b.hp + c.hp); else { mend(ev, t, c.hp + (pas(u, 'medic') ? 1 : 0)); if (s.nexus.h === t.id && t !== u) u.aids++; } if (cmd.a === 'balm') u.veil = false; break;
    case 'patch': mend(ev, u, c.hp); break;
    case 'scan': for (const e of s.units) if (e.on && e.team !== u.team && dist(e, u) <= c.radius + (pas(u, 'spotter') ? 1 : 0)) e.scan = s.round; break;
    case 'dronescan': { const o = s.objs.find(b => b.t === 'drone'); for (const e of s.units) if (e.on && e.team !== u.team && dist(e, o) <= 4) e.scan = s.round; break; }
    case 'order': t.order = s.round; break;
    case 'focus': u.focus = s.round; break;
    case 'veil': u.veil = true; break;
    case 'leap': { u.moved = true; const from = { x: u.x, y: u.y }; u.x = cmd.x; u.y = cmd.y; ev.push({ e: 'leap', u: u.id, path: [from, { x: u.x, y: u.y }] }); enter(s, ev, u); react(s, ev, u); break; }
    case 'duel': u.duel = t.id; u.duelR = s.round + 1; break;
    case 'overclock': t.oc = s.round; break;
    case 'salvage': u.ch.scatter = Math.min(ACTIONS.scatter.ch, u.ch.scatter + (pas(u, 'salvager') ? 2 : 1)); break;
    case 'smoke': s.smokes.push({ x: cmd.x, y: cmd.y, r: s.round + 1 }); break;
    case 'spawn': { const p = near(s, u); s.objs.push({ t: 'larva', team: u.team, by: u.id, ...p, hp: 1 }); ev.push({ e: 'spawn', ...p }); break; }
    case 'hug': { const o = pv.o; if (t) hug(s, ev, o, t, go('Étreinte')); else { const from = { x: o.x, y: o.y }; o.x = cmd.x; o.y = cmd.y; ev.push({ e: 'crawl', path: [from, { x: o.x, y: o.y }] }); } break; }
    case 'deploy': s.objs.push({ t: c.obj, team: u.team, x: cmd.x, y: cmd.y, hp: c.hp || 1 }); break;
  }
  if (forfeit(s, ev)) return { ok: true, ev };
  if (!u.on || u.ap <= 0) finish(s, ev);
  return { ok: true, ev };
}
/** La Reine porte 2 d'armure ; un coup réussi enlève toujours un point. */
const objDmg = (s, b, n) => b.t === 'beast' && since(s, 4) ? Math.max(1, n - 2) : n;
function broken(s, ev, b, u) {
  s.objs.splice(s.objs.indexOf(b), 1); ev.push({ e: 'broken', o: b.t, x: b.x, y: b.y });
  if (b.t === 'relay') s.mis.relay++; if (b.t === 'beast') { s.mis.beast++; s.haz = s.haz.filter(h => h.k !== 'beast'); gainMom(s, ev, u.team); gainMom(s, ev, u.team); }
  if (b.t === 'cage') { s.mis.free++; const h = s.units.find(q => q.held); if (h) { h.held = false; Object.assign(h, { on: true, x: b.x, y: b.y, acted: true }); ev.push({ e: 'arrive', u: h.id }); } }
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
  if (early(s, ev)) return true;
  const n = [0, 1].map(t => s.units.some(u => u.on && u.team === t)); if (n[0] && n[1]) return false;
  over(s, ev, n[0] ? 0 : n[1] ? 1 : null, 'Forfait technique'); return true;
}
function over(s, ev, w, why) {
  s.phase = 'end'; s.active = null; s.why = why; const [a, b] = s.teams;
  if (s.last && w == null) { const n = [0, 1].map(t => s.units.reduce((k, u) => k + (u.team === t && !u.out ? 100 + u.hp / def(u).hp : 0), 0)); if (n[0] !== n[1]) { w = n[0] > n[1] ? 0 : 1; s.why = 'Dernier camp debout'; } }
  s.winner = s.scn && w == null ? (goalMet(s) ? 0 : 1) : w ?? (a.score === b.score ? -1 : a.score > b.score ? 0 : 1); ev.push({ e: 'end', w: s.winner, why });
}
function finish(s, ev) {
  const u = unit(s, s.active); s.active = null;
  if (u) { u.acted = true; u.ap = 0; u.supp = false; if (u.imm) u.imm--; ev.push({ e: 'done', u: u.id }); }
  if (s.phase !== 'play' || forfeit(s, ev)) return;
  const left = t => s.units.some(q => q.on && q.team === t && !q.acted);
  const next = 1 - (u ? u.team : s.turn);
  if (left(next)) s.turn = next; else if (left(1 - next)) s.turn = 1 - next; else return advance(s, ev, null);
  relay(s);
}
/** Fin de round ; recv = équipe qui reçoit après un but, sinon null. */
function advance(s, ev, recv) {
  const h = s.nexus.h; if (h != null) { s.stats[unit(s, h).team].hold++; }
  if (recv != null && isShootout(s)) s.round = lastRound(s); // un dépôt clôt la possession de l'épreuve
  if (s.round >= lastRound(s)) {
    const n = extraOf(s), tie = s.teams[0].score === s.teams[1].score, open = s.half < s.halves;
    if (!open && n % 2 === 0 && (!tie || !s.tournament)) return over(s, ev, null, n ? 'Après prolongation' : 'Fin du temps réglementaire');
    if (n === 2 * (RULES.pairs + RULES.shots)) return over(s, ev, s.sim ? null : rng(s) < .5 ? 0 : 1, 'Tirage enregistré');
    if (open) for (const u of s.units) if (!u.out) u.hp = Math.min(def(u).hp, u.hp + 2);
    s.p0 = s.round; s.half++; s.round++; if (!open) s.len = RULES.extra;
    ev.push({ e: 'half', n: extraOf(s) }); return kickoff(s, s.half % 2 ? s.recv0 : 1 - s.recv0, ev);
  }
  s.round++;
  if (recv != null) return kickoff(s, recv, ev);
  s.first = 1 - s.first; ev.push({ e: 'round', n: s.round }); newRound(s, ev); forfeit(s, ev);
}
const afterGoal = (s, ev, recv) => { s.nexus.h = null; advance(s, ev, recv); };

/** Mise en place : échanger/déplacer une unité, puis confirmer. */
function setup(s, c) {
  const ev = [], no = why => ({ ok: false, why, ev });
  if (s.phase !== 'setup' || ![0, 1].includes(c.t) || s.ready[c.t]) return no('Mise en place terminée.');
  if (c.a === 'ready') { s.ready[c.t] = true; if (s.ready[0] && s.ready[1]) { s.phase = 'play'; ev.push({ e: 'kick', recv: s.recv }); } return { ok: true, ev }; }
  const u = unit(s, c.u); if (!u || u.team !== c.t || u.out || u.safe || u.held || u.ally || at(s, c.x, c.y)?.ally) return no('Unité indisponible.');
  if (isShootout(s)) { if (u.on || at(s, c.x, c.y)?.team !== c.t) return no('Positions imposées : seul un remplacement est possible.'); }
  else if (!inb(c.x, c.y) || !inZone(s, c.t, c.x) || grid(s)[I(c.x, c.y)] || (s.nexus.x === c.x && s.nexus.y === c.y)) return no('Hors de la zone de mise en place.');
  const o = at(s, c.x, c.y); if (o === u) return no('Même case.');
  if (!u.on) {
    if (!o) return no('Choisir l’unité à remplacer.');
    if (o.tgt) return no('La cible désignée reste sur le terrain.');
    const k = capTag(u); if (k && s.units.some(q => q !== o && q.on && q.team === c.t && capTag(q) === k)) return no(`Un seul ${k === 'star' ? 'personnage légendaire' : k} sur le terrain.`);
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
