// Classé en ligne : le serveur détient l'état, valide chaque commande, tire les dés et tient l'horloge.
// Aucune dépendance d'hébergeur : `store` est une table clé/valeur à comparaison de version, `rnd` une source d'aléa sûre.
// Le client ne reçoit jamais la graine ni le PRNG avant la fin ; chaque commande repart d'un nouvel aléa, donc rien ne se prédit.
import { createMatch, apply, starter, RULESET } from '../src/engine.js';
import { FAC, ARENAS } from '../src/data.js';

export const CLOCK = { bank: 600, add: 6, move: 90 }; // secondes : réserve, gain par commande, plafond d'une décision
export const RATE = { start: 1000, floor: 100, fast: 40, slow: 24, fresh: 10, pair: 3 };
const QUEUE_TTL = 15e3, DAY = 864e5, KEEP = 200; // un joueur qui cesse d'interroger la file en sort
const NAME = /^[\p{L}\p{N}][\p{L}\p{N} ._'’-]{1,18}[\p{L}\p{N}.]$/u;
export const playable = f => !!FAC[f] && f !== 'black_lab'; // la bible réserve le Laboratoire au Carnage
const fail = (why, code = 400) => Object.assign(Error(why), { code });
const COMMANDS = ['a', 'u', 'x', 'y', 't', 'm', 'recv'];
/** Ne garde que les champs connus d'une commande : ni aléa ni donnée libre venus du client. */
export function clean(c) {
  if (!c || typeof c.a !== 'string' || c.a.length > 20) throw fail('Commande illisible.');
  const o = {}; for (const k of COMMANDS) if (c[k] !== undefined) { if (!(k === 'a' || Number.isInteger(c[k]) || typeof c[k] === 'boolean')) throw fail('Commande illisible.'); o[k] = c[k]; } return o;
}
/** État transmis aux joueurs : tout est public sur le terrain, sauf l'aléa. */
export const view = s => ({ ...s, rng: 0, seed: 0 });
export const expected = (a, b) => 1 / (1 + 10 ** ((b - a) / 400));
export const gain = (p, q, score) => Math.round((p.n < RATE.fresh ? RATE.fast : RATE.slow) * (score - expected(p.r, q.r)));

export function ranked({ store, now = Date.now, rnd = () => crypto.getRandomValues(new Uint32Array(1))[0], sleep = ms => new Promise(r => setTimeout(r, ms)), hold = 20e3, step = 700 }) {
  const id = () => [0, 0, 0].map(() => rnd().toString(36).padStart(7, '0')).join('').slice(0, 18);
  const digest = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
  /** Lecture, modification, écriture : recommence si quelqu'un d'autre a écrit entre-temps. `fn` renvoie undefined pour ne rien écrire. */
  async function update(key, init, fn) {
    for (let i = 0; i < 12; i++) { const { v, rev } = await store.get(key), x = v ?? structuredClone(init); if (x == null) throw fail('Introuvable.', 404); const out = await fn(x); if (out === undefined) return x; if (await store.set(key, x, rev)) return x; await sleep(5 + rnd() % 40); }
    throw fail('Serveur occupé, réessayez.', 503);
  }
  const get = async k => (await store.get(k)).v;
  async function auth(q) { if (typeof q.id !== 'string' || typeof q.token !== 'string' || q.id.length > 40 || q.token.length > 80) throw fail('Compte inconnu.', 401); const p = await get('p:' + q.id); if (!p || p.hash !== await digest(q.token)) throw fail('Compte inconnu.', 401); return p; }
  const card = p => ({ id: p.id, name: p.name, r: p.r, n: p.n, w: p.w, d: p.d, l: p.l, m: p.m });

  /** Temps restant du joueur qui a la main ; à zéro, il perd. */
  const who = s => s.phase === 'setup' ? (s.ready[0] ? 1 : 0) : s.turn;
  const left = m => { const t = who(m.s), used = (now() - m.at) / 1000; return { t, sec: Math.min(CLOCK.move, m.bank[t]) - used }; };
  const lose = (m, t, why) => { m.s.phase = 'end'; m.s.active = null; m.s.winner = 1 - t; m.s.why = why; m.n++; m.log.push({ n: m.n, c: null, ev: [{ e: 'end', w: 1 - t, why }] }); };
  function flag(m) { if (m.s.phase === 'end') return false; const { t, sec } = left(m); if (sec > 0) return false; lose(m, t, 'Temps écoulé'); return true; }

  /** Applique le résultat aux deux comptes, une seule fois chacun, puis au classement. */
  async function settle(mid) {
    const m = await get('m:' + mid); if (!m || m.s.phase !== 'end' || m.settled) return m;
    const base = m.base, sc = m.s.winner < 0 ? .5 : null, cards = [];
    for (const i of [0, 1]) {
      const d = gain(base[i], base[1 - i], sc ?? +(m.s.winner === i));
      const p = await update('p:' + m.p[i], null, p => { if (p.log.includes(mid)) return undefined; p.log = [mid, ...p.log].slice(0, 20); p.r = Math.max(RATE.floor, p.r + d); p.n++; p[sc ? 'd' : m.s.winner === i ? 'w' : 'l']++; if (p.m === mid) p.m = null; p.met = [...p.met.filter(x => now() - x.t < DAY), { id: m.p[1 - i], t: now() }]; return p; });
      cards.push(card(p));
    }
    await update('top', [], l => { for (const c of cards) { const k = l.findIndex(x => x.id === c.id); if (k >= 0) l.splice(k, 1); l.push({ id: c.id, name: c.name, r: c.r, n: c.n, w: c.w, d: c.d, l: c.l }); } l.sort((a, b) => b.r - a.r || b.n - a.n); l.length = Math.min(l.length, KEEP); return l; });
    return update('m:' + mid, null, x => { if (x.settled) return undefined; x.settled = true; x.delta = [0, 1].map(i => cards[i].r - base[i].r); return x; });
  }
  async function open(a, b) {
    const seed = rnd(), arena = ARENAS[rnd() % ARENAS.length].id, mid = id(), flip = rnd() & 1, l = flip ? [b, a] : [a, b];
    const cfg = { v: RULESET, seed, arena, toss: true, teams: l.map((x, i) => ({ fac: x.fac, roster: starter(x.fac, 0), name: x.name + (i && l[0].name === x.name ? ' (2)' : '') })) };
    const s = createMatch(cfg); return { id: mid, cfg, s, n: 0, at: now(), t0: now(), bank: [CLOCK.bank, CLOCK.bank], p: l.map(x => x.id), base: l.map(x => ({ r: x.r, n: x.n, name: x.name })), log: [], settled: false };
  }
  const seat = (m, p) => { const i = m.p.indexOf(p.id); if (i < 0) throw fail('Ce match n’est pas le vôtre.', 403); return i; };
  /** Ce qu'un joueur voit du match, avec les événements survenus depuis `n`. */
  function sheet(m, i, n) {
    const end = m.s.phase === 'end', c = left(m), known = n >= m.n - m.log.length;
    return { m: m.id, me: i, n: m.n, s: view(m.s), log: n >= 0 && known ? m.log.filter(x => x.n > n) : [], clock: { t: c.t, sec: end ? 0 : Math.max(0, c.sec), bank: m.bank }, foes: m.base.map(x => ({ name: x.name, r: x.r })),
      cfg: { ...m.cfg, seed: end ? m.cfg.seed : 0 }, ...(end && { done: true, delta: m.delta || null, tape: { cfg: m.cfg, cmds: m.tape || [] } }) };
  }
  const OPS = {
    async join(q) { const name = String(q.name || '').normalize('NFC').trim().replace(/\s+/g, ' '); if (!NAME.test(name)) throw fail('Pseudo : 3 à 20 lettres ou chiffres.'); const pid = id(), token = id() + id(); const p = { id: pid, hash: await digest(token), name, r: RATE.start, n: 0, w: 0, d: 0, l: 0, m: null, log: [], met: [], t: now() }; await store.set('p:' + pid, p, 0); return { token, me: card(p) }; },
    async me(q) { let p = await auth(q); if (p.m) { const m = await get('m:' + p.m); if (!m || flag(m) || m.s.phase === 'end') { if (m) await OPS.state({ ...q, m: m.id, n: 0, quick: true }); p = await get('p:' + p.id); } } const l = await get('top') || [], k = l.findIndex(x => x.id === p.id); return { me: card(p), rank: k < 0 ? null : k + 1 }; },
    async top() { return { top: (await get('top') || []).slice(0, 50).map(({ name, r, n, w, d, l }) => ({ name, r, n, w, d, l })) }; },
    /** File d'attente : à rappeler toutes les deux secondes. L'écart de cote admis grandit avec l'attente. */
    async seek(q) {
      const p = await auth(q); if (p.m) return { m: p.m }; if (!playable(q.fac)) throw fail('Équipe indisponible en classé.'); let got = null;
      for (let i = 0; i < 12 && !got; i++) {
        const { v, rev } = await store.get('queue'), Q = v || { l: [], made: {} }, T = now(); Q.l = Q.l.filter(x => T - x.seen < QUEUE_TTL); for (const k in Q.made) if (T - Q.made[k].t > 6e5) delete Q.made[k];
        if (Q.made[p.id]) { got = Q.made[p.id].m; delete Q.made[p.id]; if (!await store.set('queue', Q, rev)) got = null; continue; }
        const mine = Q.l.find(x => x.id === p.id), t0 = mine?.t0 ?? T, wide = 100 + (T - t0) / 100, far = x => Math.abs(x.r - p.r), often = x => p.met.filter(y => y.id === x.id && T - y.t < DAY).length >= RATE.pair;
        const foe = Q.l.filter(x => x.id !== p.id && !often(x) && far(x) <= Math.max(wide, 100 + (T - x.t0) / 100)).sort((a, b) => far(a) - far(b) || a.t0 - b.t0)[0], me = { id: p.id, name: p.name, r: p.r, n: p.n, fac: q.fac, t0, seen: T };
        Q.l = Q.l.filter(x => x.id !== p.id && x !== foe); if (!foe) { Q.l.push(me); if (await store.set('queue', Q, rev)) return { wait: Math.round((T - t0) / 1000), queue: Q.l.length }; await sleep(5 + rnd() % 40); continue; }
        const m = await open(foe, me); await store.set('m:' + m.id, m, 0); Q.made[foe.id] = { m: m.id, t: T }; if (await store.set('queue', Q, rev)) got = m.id; else await store.del('m:' + m.id);
      }
      if (!got) throw fail('Serveur occupé, réessayez.', 503); await update('p:' + p.id, null, x => { x.m = got; return x; }); return { m: got };
    },
    async leave(q) { const p = await auth(q); await update('queue', { l: [], made: {} }, Q => { const n = Q.l.length; Q.l = Q.l.filter(x => x.id !== p.id); return n === Q.l.length ? undefined : Q; }); return {}; },
    /** Attend une nouveauté jusqu'à `hold`, puis répond dans tous les cas. */
    async state(q) {
      const p = await auth(q), k = 'm:' + String(q.m).slice(0, 40), T = now(), n = Number.isInteger(q.n) ? q.n : -1;
      for (;;) {
        let m = await get(k); if (!m) throw fail('Match introuvable.', 404); const i = seat(m, p);
        if (m.s.phase !== 'end' && left(m).sec <= 0) m = await update(k, null, x => flag(x) ? x : undefined);
        if (m.s.phase === 'end' && !m.settled) m = await settle(m.id);
        if (m.n > n || n < 0 || q.quick || m.s.phase === 'end' || now() - T > hold) return sheet(m, i, n); await sleep(step);
      }
    },
    async play(q) {
      const p = await auth(q), c = clean(q.c), k = 'm:' + String(q.m).slice(0, 40); let why = null;
      const m = await update(k, null, m => {
        const i = seat(m, p); why = null; if (flag(m)) return m; if (m.s.phase === 'end') { why = 'Match terminé.'; return undefined; } if (q.n !== m.n) { why = 'Coup déjà joué.'; return undefined; }
        if (who(m.s) !== i || (c.t != null && c.t !== i && ['toss', 'swap', 'ready'].includes(c.a))) { why = 'Ce n’est pas votre tour.'; return undefined; } if (['toss', 'swap', 'ready'].includes(c.a)) c.t = i;
        c.r = rnd() | 0; const r = apply(m.s, c); if (!r.ok) { why = r.why; return undefined; }
        m.bank[i] = Math.min(CLOCK.bank, m.bank[i] - (now() - m.at) / 1000 + CLOCK.add); m.at = now(); m.n++; (m.tape ||= []).push({ ...c }); const { r: _, ...pub } = c; m.log.push({ n: m.n, c: pub, ev: r.ev }); if (m.log.length > 12) m.log.shift(); return m;
      });
      if (why) return { ok: false, why }; const z = m.s.phase === 'end' ? await settle(m.id) : m; return { ok: true, ...sheet(z, seat(z, p), q.n) };
    },
    async quit(q) { const p = await auth(q), k = 'm:' + String(q.m).slice(0, 40); await update(k, null, m => { const i = seat(m, p); if (m.s.phase === 'end') return undefined; lose(m, i, 'Forfait'); return m; }); return OPS.state({ ...q, n: -1 }); },
  };
  /** Point d'entrée unique : { op, id?, token?, … } → { status, body }. */
  return async q => { try { const f = q && Object.hasOwn(OPS, q.op) && OPS[q.op]; if (!f) throw fail('Demande inconnue.'); return { status: 200, body: { v: RULESET, ...await f(q) } }; } catch (e) { if (!e.code) console.error(e); return { status: e.code || 500, body: { error: e.code ? e.message : 'Erreur du serveur.' } }; } };
}
/** Table en mémoire : tests et petit serveur local. */
export function memory(init = {}) {
  const t = new Map(Object.entries(init)); return { t,
    async get(k) { const x = t.get(k); return x ? { v: JSON.parse(x.v), rev: x.rev } : { v: null, rev: 0 }; },
    async set(k, v, rev) { if ((t.get(k)?.rev || 0) !== rev) return false; t.set(k, { v: JSON.stringify(v), rev: rev + 1 }); return true; },
    async del(k) { t.delete(k); } };
}
