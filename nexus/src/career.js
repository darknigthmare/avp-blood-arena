// Ligue persistante et campagne : fonctions pures sur un objet JSON.
import { FACTIONS, FAC, UNITS, ARENAS } from './data.js';
import { starter, cost, def } from './engine.js';
const XP = [6, 14, 25, 40, 60];
export const SAVE_V = 1;
function die(c, n) { // PRNG de carrière, distinct de celui du match
  let t = c.rng = (c.rng + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return Math.floor(((t ^ t >>> 14) >>> 0) / 4294967296 * n);
}
const FIRST = 'Aro Bess Cade Dorin Elka Fenn Gaël Hova Iris Jorn Kesh Lune Mako Nour Oslo Pell Quill Rune Sefa Tarn Ulric Vesna Wren Yara Zéphir'.split(' ');
const LAST = 'Abri Brume Corde Digue Écume Forge Granit Houle Ivoire Jonc Lande Marée Nacre Orage Pivot Quai Ressac Sillon Tempe Voûte'.split(' ');
const naming = c => { for (;;) { const n = `${FIRST[die(c, FIRST.length)]} ${LAST[die(c, LAST.length)]}`; if (!c.roster.some(r => r.name === n)) return n; } };
const CLUBS = { hal: 'Haleurs du Dock 17', nac: 'Banc de Nacre', ard: 'Ordre des Ardéens', syn: 'Synode de Porcelaine', keel: 'Bagne de Black Keel', myc: 'Mycélium Kessler' };

export function newCareer(fac, name, seed, hard) {
  const c = { v: SAVE_V, seed, rng: seed | 0, fac, name: name || CLUBS[fac], cash: 120, hard: !!hard, season: 1, uid: 100, infra: { med: 0, tac: 0, rec: 0 }, news: [], titles: 0, roster: [] };
  for (const r of starter(fac)) c.roster.push({ key: r.key, name: naming(c), sk: [], xp: 0, out: 0, scar: false, uid: c.uid++, games: 0, goals: 0 });
  season(c); return c;
}
function season(c) {
  const others = [...FACTIONS.filter(f => f.id !== c.fac).map(f => ({ fac: f.id, name: CLUBS[f.id] }))];
  others.push({ fac: 'hal', name: 'Dockers de Sarn' }, { fac: 'keel', name: 'Évadés du Bloc 9' });
  c.teams = [{ fac: c.fac, name: c.name }, ...others.slice(0, 7)].map(t => ({ ...t, w: 0, d: 0, l: 0, gf: 0, ga: 0, dif: 0, pts: 0 }));
  c.day = 0; c.results = []; c.stage = 'league';
  const r = [0, 1, 2, 3, 4, 5, 6, 7]; c.cal = []; // méthode du cercle : chaque paire une seule fois
  for (let d = 0; d < 7; d++) { c.cal.push([0, 1, 2, 3].map(i => [r[i], r[7 - i]])); r.splice(1, 0, r.pop()); }
}
export const fixtures = c => c.cal[c.day] || [];
export const myMatch = c => fixtures(c).find(m => m.includes(0));
export const arenaOf = (c, m) => ARENAS[(c.season * 5 + c.day * 7 + m[0] + m[1]) % ARENAS.length].id;
export const seedOf = (c, m) => (Math.imul(c.seed + c.season * 97 + c.day * 131, 2654435761) + m[0] * 8 + m[1]) >>> 0;
export const table = c => c.teams.map((t, i) => ({ ...t, i })).sort((a, b) => b.pts - a.pts || b.dif - a.dif || b.gf - a.gf || a.i - b.i);
export const teamValue = c => cost(c.roster);
export const upkeep = c => Math.ceil(teamValue(c) * .03);

/** Effectif apte ; complété par des secours de base non revendables si nécessaire. */
export function fieldRoster(c) {
  const ok = c.roster.filter(r => !r.out).map(r => ({ key: r.key, name: r.name, sk: r.sk, uid: r.uid }));
  const base = FAC[c.fac].units[0].key; let n = 0; while (ok.length < 7) ok.push({ key: base, name: 'Secours ' + ++n, sk: [], uid: -n });
  return ok.slice(0, 12);
}
export function matchCfg(c, m) {
  return { seed: seedOf(c, m), arena: arenaOf(c, m), tournament: c.stage !== 'league', teams: m.map(i => ({ fac: c.teams[i].fac, name: c.teams[i].name, mom: i === 0 ? c.infra.tac : 0, roster: i === 0 ? fieldRoster(c) : starter(c.teams[i].fac) })) };
}
function record(c, m, g) {
  c.results.push({ season: c.season, day: c.day, m, g });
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
    const me = m.indexOf(0), g = s.teams.map(t => t.score); record(c, m, g);
    const won = s.winner === me, draw = s.winner === -1, gain = 70 + (won ? 20 : draw ? 10 : 0) + (s.stats[me].goals >= 2 ? 10 : 0), fee = upkeep(c);
    c.cash = Math.max(0, c.cash + gain - fee); rep.lines.push(`Recettes +${gain}, entretien −${fee}.`);
    for (const r of c.roster) if (r.out) r.out--;
    for (const u of s.units.filter(u => u.team === me)) {
      const r = c.roster.find(q => q.uid === u.uid); if (!r) continue;
      const before = XP.filter(x => r.xp >= x).length;
      if (u.on || u.out || u.goals) { r.games++; r.goals += u.goals; r.xp += Math.min(6, 2 + 2 * u.goals + Math.min(1, u.inters) + Math.min(1, u.recs)); }
      if (XP.filter(x => r.xp >= x).length > before && r.sk.length < 3) rep.levels.push(r.uid);
      if (u.out) {
        const n = die(c, 100) + 1; let [txt, k, scar] = injury(n);
        if (n >= 99 && c.hard) { c.roster.splice(c.roster.indexOf(r), 1); rep.lines.push(`${r.name} est mort au combat.`); continue; }
        if (scar) r.scar = true; r.out = Math.max(r.scar && !scar && k ? k + 1 : k, 0);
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
  c.news = rep.lines; return rep;
}
// shortcut : une égalité en phase finale revient au mieux classé, à remplacer si la prolongation à deux possessions est écrite.
const winnerOf = (c, r) => r.g[0] === r.g[1] ? r.m[table(c).findIndex(t => t.i === r.m[0]) < table(c).findIndex(t => t.i === r.m[1]) ? 0 : 1] : r.m[r.g[0] > r.g[1] ? 0 : 1];
export function nextSeason(c) { c.season++; season(c); for (const r of c.roster) r.out = 0; }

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
  c.cash -= p; c.roster.push({ key, name: naming(c), sk: [], xp: 0, out: 0, scar: false, uid: c.uid++, games: 0, goals: 0 }); return null;
}
export function release(c, uid) { if (c.roster.length <= 7) return 'Sept unités minimum.'; const i = c.roster.findIndex(r => r.uid === uid); if (i < 0) return 'Introuvable.'; c.cash += Math.floor(UNITS[c.roster[i].key].cost * .4); c.roster.splice(i, 1); return null; }
export const careCost = c => 30 - 6 * c.infra.med;
export function treat(c, uid) { const r = c.roster.find(q => q.uid === uid); if (!r || (!r.out && !r.scar)) return 'Rien à soigner.'; if (c.cash < careCost(c)) return 'Fonds insuffisants.'; c.cash -= careCost(c); if (r.out) r.out--; else r.scar = false; return null; }
export const INFRA = { med: ['Infirmerie', 'Soins 6 crédits moins chers par niveau.'], tac: ['Salle tactique', 'Commence chaque match avec 1 Élan par niveau.'], rec: ['Recrutement', 'Profils 5 % moins chers par niveau.'] };
export const infraCost = (c, k) => 80 * (c.infra[k] + 1);
export function build(c, k) { if (c.infra[k] >= 3) return 'Niveau maximal.'; const p = infraCost(c, k); if (c.cash < p) return 'Fonds insuffisants.'; c.cash -= p; c.infra[k]++; return null; }

// ---------- Campagne originale ----------
const M = (act, name, foe, arena, hour, weather, lv, goal, text) => ({ act, name, foe, arena, hour, weather, lv, goal, text });
export const MISSIONS = [
  M(1, 'Première dette', 'keel', 'dock', 21, 'rain', 0, ['play'], 'Votre transport est saisi à Sarn. Nera Vale, l’organisatrice, rachète la dette contre un match. Terminez-le, quel que soit le score : elle veut voir comment vous tombez.'),
  M(1, 'Fret vivant', 'hal', 'dock', 6.4, 'mist', 0, ['goals', 1], 'Deux capsules, un quai dans la brume. Déposez au moins un Nexus : la première capsule contient la liste des autres équipages retenus.'),
  M(1, 'Point de rupture', 'syn', 'meridian', 13, 'storm', 0, ['win'], 'Le Synode arbitre et joue à la fois. L’ingénieur Elias Voss vous glisse un plan des vannes : gagnez, et il parlera.'),
  M(1, 'Champion local', 'myc', 'canopy', 7, 'mist', 1, ['kos', 2], 'Le Mycélium n’a jamais perdu ici. Voss veut des échantillons : mettez deux adversaires hors combat.'),
  M(2, 'Faux contrat', 'nac', 'meridian', 20, 'rain', 1, ['win'], 'Le sponsor n’existe pas ; l’équipe d’en face non plus, officiellement. Le Banc de Nacre défend son dernier bassin.'),
  M(2, 'Laboratoire silencieux', 'myc', 'cryo', 1, 'snow', 1, ['inter', 1], 'Les enregistrements sont dans le Nexus adverse. Interceptez ou récupérez une possession pour les copier.'),
  M(2, 'Jugement de l’Ordre', 'ard', 'salt', 17.8, 'clear', 1, ['goals', 1], 'Porte-Cendre, paria des Ardéens, propose un marché devant ses anciens maîtres : un dépôt sous leurs yeux vaut témoignage.'),
  M(2, 'Brèche', 'keel', 'khepri', 23, 'ember', 1, ['concede', 1], 'Le bagne se soulève pendant la rencontre. N’encaissez pas plus d’un dépôt : chaque but ouvre une porte de plus.'),
  M(3, 'Adversaires d’hier', 'hal', 'salt', 12, 'sand', 2, ['alive', 5], 'Les Haleurs veulent sortir aussi. Terminez avec cinq unités debout sur le terrain : le convoi aura besoin de bras.'),
  M(3, 'L’arène se ferme', 'syn', 'khepri', 18, 'ember', 2, ['win'], 'Vale coupe les sorties. Le Synode calcule une chance sur quatre. Montrez-lui l’autre côté de la virgule.'),
  M(3, 'Dette de sang', 'ard', 'canopy', 19.6, 'rain', 2, ['win'], 'Porte-Cendre a menti, ou l’Ordre l’a repris. Il faut battre les deux versions.'),
  M(3, 'Dernière diffusion', 'nac', 'dock', 23.5, 'storm', 2, ['win'], 'Tout le Circuit regarde. Le spécimen X-17 mène le Banc. Après ce match, la dette appartient à celui qui tient l’antenne.'),
];
export const GOALS = {
  play: () => ['Terminer le match', () => true], win: () => ['Gagner le match', s => s.winner === 0],
  goals: n => [`Déposer au moins ${n} Nexus`, s => s.stats[0].goals >= n], kos: n => [`Mettre ${n} adversaires hors combat`, s => s.stats[0].ko >= n],
  inter: n => ['Reprendre une possession adverse', s => s.units.some(u => u.team === 0 && (u.inters + u.recs) >= n)],
  concede: n => [`Encaisser au plus ${n} dépôt`, s => s.stats[1].goals <= n], alive: n => [`Finir avec ${n} unités sur le terrain`, s => s.units.filter(u => u.team === 0 && u.on).length >= n],
};
export const goalOf = m => GOALS[m.goal[0]](m.goal[1]);
export const ENDINGS = [
  ['Évacuer', 'Vous échangez l’antenne contre des sauf-conduits. Le convoi quitte Sarn avant l’aube, toutes factions mêlées. Le Circuit survivra sans vous ; vous aussi, sans lui.'],
  ['Diffuser', 'Les dossiers de Voss passent en clair pendant onze minutes. Les sponsors nient, puis tombent. Les arènes s’éteignent une à une, sauf celles que les équipes décident de garder.'],
  ['Racheter', 'Vous gardez la dette, l’antenne et le fauteuil de Vale. La saison suivante est annoncée le soir même. Personne ne vous applaudit, tout le monde regarde.'],
];
export const missionCfg = (m, fac, seed) => ({ seed, arena: m.arena, teams: [{ fac, roster: starter(fac) }, { fac: m.foe, roster: starter(m.foe) }] });

/** Import : validation stricte, l'ancienne sauvegarde n'est jamais touchée avant succès. */
export function parseSave(txt) {
  if (txt.length > 2e6) throw Error('Fichier trop volumineux.');
  let o; try { o = JSON.parse(txt); } catch { throw Error('JSON illisible.'); }
  if (o?.v !== SAVE_V) throw Error('Version de sauvegarde inconnue.');
  const c = o.career;
  if (c) {
    if (!FAC[c.fac] || !Array.isArray(c.roster) || c.roster.length < 1 || c.roster.length > 12 || !Array.isArray(c.teams) || c.teams.length !== 8 || !c.infra || !Array.isArray(c.cal)) throw Error('Carrière invalide.');
    if (c.roster.some(r => UNITS[r.key]?.fac !== c.fac || !Array.isArray(r.sk) || typeof r.name !== 'string') || !Number.isFinite(c.cash) || c.teams.some(t => !FAC[t.fac] || typeof t.name !== 'string')) throw Error('Effectif invalide.');
  }
  if (o.camp && (!FAC[o.camp.fac] || !Number.isInteger(o.camp.step))) throw Error('Campagne invalide.');
  return o;
}
export { def };
