// Ligue persistante et campagne : fonctions pures sur un objet JSON.
import { FACTIONS, FAC, UNITS, ARENAS, EQUIP } from './data.js';
import { starter, cost } from './engine.js';
import { CAMPAIGNS } from './story.js';
const XP = [6, 14, 25, 40, 60];
export const SAVE_V = 2;
function die(c, n) { // PRNG de carrière, distinct de celui du match
  let t = c.rng = (c.rng + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return Math.floor(((t ^ t >>> 14) >>> 0) / 4294967296 * n);
}
const FIRST = 'Aro Bess Cade Dorin Elka Fenn Gaël Hova Iris Jorn Kesh Lune Mako Nour Oslo Pell Quill Rune Sefa Tarn Ulric Vesna Wren Yara Zéphir'.split(' ');
const LAST = 'Abri Brume Corde Digue Écume Forge Granit Houle Ivoire Jonc Lande Marée Nacre Orage Pivot Quai Ressac Sillon Tempe Voûte'.split(' ');
const naming = c => { for (;;) { const n = `${FIRST[die(c, FIRST.length)]} ${LAST[die(c, LAST.length)]}`; if (!c.roster.some(r => r.name === n)) return n; } };
const CLUBS = Object.fromEntries(FACTIONS.map(f => [f.id, f.name]));

export function newCareer(fac, name, seed, hard) {
  const c = { v: SAVE_V, seed, rng: seed | 0, fac, name: name || CLUBS[fac], cash: 120, hard: !!hard, season: 1, uid: 100, infra: { med: 0, tac: 0, rec: 0, arm: 0, arc: 0 }, ev: [], tapes: [], news: [], titles: 0, roster: [] };
  for (const r of starter(fac)) c.roster.push({ key: r.key, name: naming(c), sk: [], eq: [], xp: 0, out: 0, scar: false, uid: c.uid++, games: 0, goals: 0 });
  season(c); return c;
}
function season(c) {
  const others = [...FACTIONS.filter(f => f.id !== c.fac).map(f => ({ fac: f.id, name: CLUBS[f.id] }))];
  for (let i = c.season % others.length; i > 0; i--) others.push(others.shift()); // l'affiche tourne d'une saison à l'autre
  c.teams = [{ fac: c.fac, name: c.name }, ...others.slice(0, 7)].map(t => ({ ...t, w: 0, d: 0, l: 0, gf: 0, ga: 0, dif: 0, pts: 0 }));
  c.day = 0; c.results = []; c.stage = 'league'; c.lots = c.teams.map(() => die(c, 1e6)); c.contract = null;
  const r = [0, 1, 2, 3, 4, 5, 6, 7]; c.cal = []; // méthode du cercle : chaque paire une seule fois
  for (let d = 0; d < 7; d++) { c.cal.push([0, 1, 2, 3].map(i => [r[i], r[7 - i]])); r.splice(1, 0, r.pop()); }
}
export const fixtures = c => c.cal[c.day] || [];
export const myMatch = c => fixtures(c).find(m => m.includes(0));
export const arenaOf = (c, m) => ARENAS[(c.season * 5 + c.day * 7 + m[0] + m[1]) % ARENAS.length].id;
export const seedOf = (c, m) => (Math.imul(c.seed + c.season * 97 + c.day * 131, 2654435761) + m[0] * 8 + m[1]) >>> 0;
/** Points, confrontation directe (si tous les ex æquo se sont rencontrés), différence plafonnée, buts, tirage enregistré. */
export function table(c) {
  const T = c.teams.map((t, i) => ({ ...t, i })), L = c.results.filter(r => r.stage === 'league');
  for (const t of T) { const g = T.filter(x => x.pts === t.pts && x.i !== t.i), met = L.filter(r => r.m.includes(t.i) && g.some(x => r.m.includes(x.i))); t.h2h = met.length < g.length || g.some(x => g.some(y => y !== x && !L.some(r => r.m.includes(x.i) && r.m.includes(y.i)))) ? 0 : met.reduce((n, r) => { const k = r.m.indexOf(t.i), d = r.g[k] - r.g[1 - k]; return n + (d > 0 ? 3 : d ? 0 : 1); }, 0); }
  return T.sort((a, b) => b.pts - a.pts || b.h2h - a.h2h || b.dif - a.dif || b.gf - a.gf || c.lots[a.i] - c.lots[b.i]);
}
export const teamValue = c => cost(c.roster);
export const upkeep = c => Math.ceil(teamValue(c) * .03);

/** Effectif apte ; complété par des secours de base non revendables si nécessaire. */
export function fieldRoster(c) {
  const ok = c.roster.filter(r => !r.out).map(r => ({ key: r.key, name: r.name, sk: r.sk, eq: r.eq || [], uid: r.uid }));
  const base = FAC[c.fac].units[0].key; let n = 0; while (ok.length < 7) ok.push({ key: base, name: 'Secours ' + ++n, sk: [], uid: -n });
  return ok.slice(0, 12);
}
export function matchCfg(c, m) {
  const rival = f => starter(f).map((r, i) => i < Math.min(6, (c.season - 1) * 2) ? { ...r, sk: [SKILLS[(i * 3 + c.season) % SKILLS.length]].filter(k => UNITS[r.key].pas !== k) } : r); // les autres clubs progressent aussi
  return { seed: seedOf(c, m), arena: arenaOf(c, m), tournament: c.stage !== 'league', toss: m.includes(0), teams: m.map(i => ({ fac: c.teams[i].fac, name: c.teams[i].name, mom: i === 0 && !c.nomom ? c.infra.tac : 0, roster: i === 0 ? fieldRoster(c) : rival(c.teams[i].fac) })) };
}
function record(c, m, g) {
  c.results.push({ season: c.season, day: c.day, stage: c.stage, m, g: g.slice(0, 2), w: g[2] ?? (g[0] === g[1] ? -1 : g[0] > g[1] ? 0 : 1) });
  if (c.stage !== 'league') return;
  [0, 1].forEach(k => {
    const t = c.teams[m[k]], a = g[k], b = g[1 - k]; t.gf += a; t.ga += b; t.dif += Math.max(-6, Math.min(6, a - b));
    if (a > b) { t.w++; t.pts += 3; } else if (a === b) { t.d++; t.pts++; } else t.l++;
  });
}
export const injury = r => r <= 50 ? ['Récupération complète', 0] : r <= 75 ? ['Blessure légère', 1] : r <= 90 ? ['Blessure grave', 2] : r <= 98 ? ['Séquelle', 1, 1] : ['Critique', 3];
/** Clôt la journée : s = état final du match du joueur (ou null s'il est exempt), others = [[m,[a,b]]]. */
export function closeDay(c, s, m, others) {
  const rep = { lines: [], levels: [] };
  if (s) {
    const me = m.indexOf(0), g = [...s.teams.map(t => t.score), s.winner]; record(c, m, g);
    const won = s.winner === me, draw = s.winner === -1, gain = 70 + (won ? 20 : draw ? 10 : 0) + 0, k = CONTRACTS[c.contract], paid = k?.f(s, me) ? 10 : 0, fee = upkeep(c); c.contract = null;
    c.cash = Math.max(0, c.cash + gain + paid - fee); rep.lines.push(`Recettes +${gain}, entretien −${fee}.${k ? paid ? ` Contrat rempli, +${paid}.` : ' Contrat manqué.' : ''}`);
    for (const r of c.roster) if (r.out) r.out--;
    for (const u of s.units.filter(u => u.team === me)) {
      const r = c.roster.find(q => q.uid === u.uid); if (!r) continue;
      const before = XP.filter(x => r.xp >= x).length;
      if (u.on || u.out || u.goals) { r.games++; r.goals += u.goals; r.xp += Math.min(6, 2 + 2 * u.goals + Math.min(1, u.inters) + Math.min(1, u.recs)); }
      if (XP.filter(x => r.xp >= x).length > before && r.sk.length < 3) rep.levels.push(r.uid);
      if (u.out) {
        const n = die(c, 100) + 1; let [txt, k, scar] = injury(n);
        if (n >= 99 && c.hard) { c.roster.splice(c.roster.indexOf(r), 1); rep.lines.push(`${r.name} est mort au combat.`); continue; }
        if (scar) r.scar = true; r.out = Math.max(r.scar && !scar && k ? k + 1 : k, 0); if (r.out && !r.scar && c.infra.med > 2) r.out--;
        rep.lines.push(`${r.name} : ${txt.toLowerCase()} (${n})${r.out ? `, absent ${r.out} match${r.out > 1 ? 's' : ''}` : ''}.`);
      }
    }
    c.pending = [...(c.pending || []), ...rep.levels];
  }
  for (const [mm, g] of others) record(c, mm, g);
  c.day++;
  if (c.stage === 'league' && c.day >= 7) { const q = table(c).slice(0, 4).map(t => t.i); c.stage = 'semi'; c.cal[c.day] = [[q[0], q[3]], [q[1], q[2]]]; rep.lines.push(q.includes(0) ? 'Qualification pour les demi-finales !' : 'Saison terminée hors du carré final.'); }
  else if (c.stage === 'semi') { const w = c.results.slice(-2).map(r => winnerOf(c, r)); c.stage = 'final'; c.cal[c.day] = [w]; }
  else if (c.stage === 'final') { const w = winnerOf(c, c.results.at(-1)); c.stage = 'done'; c.champion = w; if (w === 0) { c.titles++; c.cash += 100; } rep.lines.push(`${c.teams[w].name} remporte la saison ${c.season}.`); }
  if (s) c.nomom = false; c.news = rep.lines; return rep;
}
const winnerOf = (c, r) => r.m[Math.max(0, r.w)]; // les phases finales ne finissent jamais à égalité : prolongations, dépôts, tirage enregistré
/** Intersaison : budget plafonné, un vétéran coûte plus cher à retenir. */
export const CAP = 1250;
export const keepCost = r => Math.ceil(cost([r]) * (1 + .1 * XP.filter(x => r.xp >= x).length));
export const keepTotal = c => c.roster.reduce((n, r) => n + keepCost(r), 0);
export function nextSeason(c) { if (keepTotal(c) > CAP) return `Budget de retenue dépassé (${keepTotal(c)} / ${CAP}) : cédez des joueurs.`; c.season++; season(c); for (const r of c.roster) r.out = 0; return null; }
export const CONTRACTS = {
  goals: { t: 'Déposer deux fois', f: (s, me) => s.stats[me].goals >= 2 }, wall: { t: 'N’encaisser aucun dépôt', f: (s, me) => !s.stats[1 - me].goals },
  clean: { t: 'Finir avec six unités debout', f: (s, me) => s.units.filter(u => u.team === me && u.on).length >= 6 }, steal: { t: 'Intercepter ou reprendre le Nexus', f: (s, me) => s.units.some(u => u.team === me && u.inters + u.recs) },
};
/** Visiteurs du club : une décision tous les deux jours, conséquence immédiate et consignée. */
export const VISITS = [
  { who: 'Médecin sans licence', text: 'Elle remet sur pied tous vos absents, mais laisse une séquelle au plus atteint.', opts: [['Accepter', c => { const w = [...c.roster].sort((a, b) => b.out - a.out)[0]; if (w.out) { w.scar = true; for (const r of c.roster) r.out = 0; return `Tout le monde est apte. ${w.name} garde une séquelle.`; } return 'Personne n’était blessé. Elle boit un café et repart.'; }], ['Refuser', () => 'Elle hausse les épaules.']] },
  { who: 'Contrôleur du Circuit', text: 'Il veut inspecter l’équipement. Une enveloppe de 30 crédits raccourcirait la visite.', opts: [['Payer', c => { c.cash = Math.max(0, c.cash - 30); return 'Visite terminée en quatre minutes.'; }], ['Ouvrir les caisses', c => { const r = c.roster.find(r => r.eq?.length); if (!r) return 'Rien à signaler. Il paraît déçu.'; return `Il confisque ${EQUIP[r.eq.pop()].name.toLowerCase()} (${r.name}).`; }]] },
  { who: 'Joueur libre', text: 'Un ancien accepte de rejoindre l’effectif pour 40 crédits, avec une compétence déjà acquise.', opts: [['Engager', c => { if (c.cash < 40) return 'Vous n’avez pas la somme. Il attendra ailleurs.'; if (c.roster.length >= 12) return 'Effectif complet. Il garde votre numéro.'; c.cash -= 40; const key = FAC[c.fac].units[0].key, r = { key, name: naming(c), sk: [], eq: [], xp: 6, out: 0, scar: false, uid: c.uid++, games: 0, goals: 0 }; r.sk.push(skillChoice(c, r)[0]); c.roster.push(r); return `${r.name} signe.`; }], ['Décliner', () => 'Il part à pied.']] },
  { who: 'Club rival', text: 'Ils proposent 60 crédits pour que vous jouiez le prochain match sans Élan de départ.', opts: [['Accepter', c => { c.cash += 60; c.nomom = true; return 'L’argent est déjà sur le compte.'; }], ['Refuser', c => { c.contract ||= 'goals'; return 'La presse salue votre réponse. Un sponsor vous propose un contrat.'; }]] },
];
export const visitOf = c => c.stage === 'league' && c.day % 2 === 1 && !c.ev.includes(c.season * 10 + c.day) ? VISITS[(c.season + (c.day >> 1) + Math.abs(c.seed)) % VISITS.length] : null;
export function visit(c, n) { const v = visitOf(c); if (!v) return; c.ev.push(c.season * 10 + c.day); c.news = [`${v.who} : ${v.opts[n][1](c)}`]; }
export const ARMORY = [['boots', 'kit'], ['plate', 'probe'], ['net', 'cell']];
export const stock = c => ARMORY.slice(0, 1 + Math.min(2, c.infra.arm)).flat().filter(k => !EQUIP[k].only || EQUIP[k].only === FAC[c.fac].species);
export const gearPrice = (c, k) => EQUIP[k].cost - (c.infra.arm > 2 ? 5 : 0);
export function equip(c, uid, k) {
  const r = c.roster.find(q => q.uid === uid); if (!r || !stock(c).includes(k)) return 'Équipement indisponible.'; r.eq ||= [];
  if (r.eq.includes(k)) return 'Déjà équipé.'; if (c.cash < gearPrice(c, k)) return 'Fonds insuffisants.';
  c.cash -= gearPrice(c, k); r.eq = [...r.eq.filter(e => EQUIP[e].slot !== EQUIP[k].slot), k]; return null;
}
/** Archives : garde les derniers matchs du club, un par niveau. */
export function tape(c, cfg, cmds) { c.tapes = [{ cfg, cmds, day: c.day, season: c.season }, ...(c.tapes || [])].slice(0, c.infra.arc); }

const SKILLS = ['agile', 'hands', 'receiver', 'interceptor', 'grip', 'steady', 'stalker', 'grit', 'braced'];
export function skillChoice(c, r) {
  const pool = SKILLS.filter(k => UNITS[r.key].pas !== k && !r.sk.includes(k)); const i = (r.uid * 7 + r.sk.length * 5) % pool.length;
  return [pool[i], pool[(i + 3) % pool.length]];
}
export function learn(c, uid, k) { const r = c.roster.find(q => q.uid === uid); if (r && r.sk.length < 3 && skillChoice(c, r).includes(k)) r.sk.push(k); c.pending = (c.pending || []).filter(x => x !== uid); }
export const priceOf = (c, key) => Math.ceil(UNITS[key].cost * (1 - .05 * c.infra.rec));
export function hire(c, key) {
  const d = UNITS[key], p = priceOf(c, key);
  if (d.fac !== c.fac) return 'Profil d’une autre faction.'; if (c.roster.length >= 12) return 'Effectif complet (12).';
  if (c.roster.filter(r => r.key === key).length >= d.limit) return 'Limite du profil atteinte.'; if (c.cash < p) return 'Fonds insuffisants.';
  c.cash -= p; c.roster.push({ key, name: naming(c), sk: [], eq: [], xp: 0, out: 0, scar: false, uid: c.uid++, games: 0, goals: 0 }); return null;
}
export function release(c, uid) { if (c.roster.length <= 7) return 'Sept unités minimum.'; const i = c.roster.findIndex(r => r.uid === uid); if (i < 0) return 'Introuvable.'; c.cash += Math.floor(UNITS[c.roster[i].key].cost * .4); c.roster.splice(i, 1); return null; }
export const careCost = c => 30 - 6 * c.infra.med;
export function treat(c, uid) { const r = c.roster.find(q => q.uid === uid); if (!r || (!r.out && !r.scar)) return 'Rien à soigner.'; if (c.cash < careCost(c)) return 'Fonds insuffisants.'; c.cash -= careCost(c); if (r.out) r.out--; else r.scar = false; return null; }
export const INFRA = { med: ['Infirmerie', 'Soins 6 crédits moins chers par niveau ; au niveau 3, un match d’absence en moins.'], tac: ['Salle tactique', 'Commence chaque match avec 1 Élan par niveau.'], rec: ['Recrutement', 'Profils 5 % moins chers par niveau.'], arm: ['Armurerie', 'Deux équipements de plus par niveau, puis un rabais.'], arc: ['Archives', 'Garde un match à revoir par niveau.'] };
export const infraCost = (c, k) => 80 * (c.infra[k] + 1);
export function build(c, k) { if (c.infra[k] >= 3) return 'Niveau maximal.'; const p = infraCost(c, k); if (c.cash < p) return 'Fonds insuffisants.'; c.cash -= p; c.infra[k]++; return null; }

/** Import : validation stricte, l'ancienne sauvegarde n'est jamais touchée avant succès. */
export function parseSave(txt) {
  if (txt.length > 2e6) throw Error('Fichier trop volumineux.');
  let o; try { o = JSON.parse(txt); } catch { throw Error('JSON illisible.'); }
  if (o?.v === 1) { // v1 : les clubs sont repris, pas les matchs en cours (autre règlement)
    const old = o.career; o = { v: SAVE_V, opt: o.opt || {}, ...(old && { career: { ...old, ev: [], tapes: [], lots: [0, 1, 2, 3, 4, 5, 6, 7], infra: { arm: 0, arc: 0, ...old.infra }, results: (old.results || []).map(r => ({ stage: r.day < 7 ? 'league' : 'semi', w: r.g[0] === r.g[1] ? r.day < 7 ? -1 : 0 : r.g[0] > r.g[1] ? 0 : 1, ...r })) } }) };
  }
  if (o?.v !== SAVE_V) throw Error('Version de sauvegarde inconnue.');
  const c = o.career;
  if (c) {
    if (!FAC[c.fac] || !Array.isArray(c.roster) || c.roster.length < 1 || c.roster.length > 12 || !Array.isArray(c.teams) || c.teams.length !== 8 || !c.infra || !Array.isArray(c.cal)) throw Error('Carrière invalide.');
    if (c.roster.some(r => UNITS[r.key]?.fac !== c.fac || !Array.isArray(r.sk) || typeof r.name !== 'string') || !Number.isFinite(c.cash) || c.teams.some(t => !FAC[t.fac] || typeof t.name !== 'string')) throw Error('Effectif invalide.');
  }
  if (c && (c.roster.some(r => r.eq && (!Array.isArray(r.eq) || r.eq.some(e => !EQUIP[e]))) || !Array.isArray(c.lots) || !Array.isArray(c.results) || !Array.isArray(c.ev))) throw Error('Carrière invalide.');
  for (const [id, k] of Object.entries(o.camps || {})) if (!CAMPAIGNS[id] || k.id !== id || !FAC[k.fac] || !Number.isInteger(k.step) || !k.up || !k.flags || ![k.hurt, k.side, k.ev, k.log].every(Array.isArray) || !Number.isFinite(k.cash)) throw Error('Campagne invalide.');
  if (o.stars && !(Array.isArray(o.stars) && o.stars.every(x => UNITS[x]?.star))) throw Error('Légendes invalides.');
  return o;
}
