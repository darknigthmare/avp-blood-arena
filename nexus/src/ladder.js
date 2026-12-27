// Client du classé : le serveur joue le match, ce fichier transmet les intentions et reçoit l'état. Aucun tirage n'est fait ici.
export async function call(url, q, ms = 30e3) {
  let r, b; try { r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(q), signal: AbortSignal.timeout(ms) }); b = await r.json(); } catch { throw Object.assign(Error('Serveur injoignable.'), { net: true }); }
  if (!r.ok) throw Object.assign(Error(b?.error || 'Serveur injoignable.'), { code: r.status }); return b;
}
const rest = ms => new Promise(r => setTimeout(r, ms));
/** Une place dans un match : écoute le serveur en continu et range chaque nouveauté dans l'ordre. */
export class Seat {
  constructor(url, who, m) { this.url = url; this.who = who; this.m = m; this.n = -1; this.q = []; }
  ask(op, o) { return call(this.url, { ...this.who, m: this.m, op, ...o }); }
  async open() { const r = await this.ask('state', { n: -1 }); this.me = r.me; this.cfg = r.cfg; this.foes = r.foes; this.n = r.n; this.time(r); if (r.done) this.over = r; else this.listen(); return r; }
  time(r) { this.clock = { ...r.clock, at: performance.now() }; }
  /** Secondes restantes du joueur qui a la main. */
  left() { return this.over ? 0 : Math.max(0, this.clock.sec - (performance.now() - this.clock.at) / 1000); }
  take(r) { if (this.over || r.n <= this.n && !r.done) return; this.n = r.n; this.time(r); this.q.push({ s: r.s, ev: r.log.flatMap(x => x.ev) }); if (r.done) this.over = r; this.news?.(); }
  async listen() { let bad = 0; while (!this.over && !this.dead) try { this.take(await this.ask('state', { n: this.n })); bad = 0; this.lost?.(false); } catch (e) { if (this.dead) return; if (!e.net && e.code !== 429 && e.code !== 503 || ++bad > 40) { this.dead = e.message; this.news?.(); return; } this.lost?.(true); await rest(Math.min(8000, 1000 * bad)); } }
  async play(c) { const r = await this.ask('play', { n: this.n, c }); if (r.ok) this.take(r); return r; }
  async next() { while (!this.q.length) { if (this.dead) throw Error(this.dead); if (this.over) return null; await new Promise(r => { this.news = r; }); this.news = null; } return this.q.shift(); }
  close() { this.dead ||= 'Match quitté.'; }
}
