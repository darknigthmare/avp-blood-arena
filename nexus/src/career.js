// Ligue persistante et campagne : fonctions pures sur un objet JSON.
import { FACTIONS, FAC, UNITS, ARENAS, EQUIP, STARS, TALENTS } from './data.js';
import { starter, cost, squadError } from './engine.js';
import { CAMPAIGNS } from './story.js';
import { nameFor } from './names.js';
const XP = [6, 14, 25, 40, 60];
export const SAVE_V = 3;
function die(c, n) { // PRNG de carrière, distinct de celui du match
  let t = c.rng = (c.rng + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return Math.floor(((t ^ t >>> 14) >>> 0) / 4294967296 * n);
}
const naming = (c, key) => { for (;;) { const n = nameFor(key, die(c, 6000)); if (!c.roster.some(r => r.name === n)) return n; } };
/** Le Laboratoire aberrant ne joue qu'en Carnage et en scénario : la ligue réunit les huit autres équipes. */
export const CLUB_FACS = FACTIONS.filter(f => f.id !== 'black_lab');
const CLUBS = Object.fromEntries(FACTIONS.map(f => [f.id, f.name]));

export function newCareer(fac, name, seed, hard, iron, squad) {
  const c = { v: SAVE_V, seed, rng: seed | 0, fac, name: name || CLUBS[fac], cash: 120, hard: !!(hard || iron), iron: !!iron, season: 1, uid: 100, infra: { med: 0, tac: 0, rec: 0, arm: 0, arc: 0 }, ev: [], tapes: [], news: [], titles: 0, hist: [], hall: [], staff: [], roster: [] };
  for (const r of squad && !squadError(squad) && UNITS[squad[0].key].fac === fac ? squad : starter(fac)) c.roster.push({ key: r.key, name: naming(c, r.key), sk: [], eq: [], xp: 0, out: 0, scar: false, uid: c.uid++, games: 0, goals: 0 });
  season(c); return c;
}
function season(c) {
  const others = [...CLUB_FACS.filter(f => f.id !== c.fac).map(f => ({ fac: f.id, name: CLUBS[f.id] }))];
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
export const STAFF_COST = 20;
/** Profils, équipements, compétences et encadrement, réserves comprises. */
export const teamValue = c => cost(c.roster) + STAFF_COST * (c.staff || []).length;
export const upkeep = c => Math.ceil(teamValue(c) * .03);

/** Effectif apte ; complété par des secours de base non revendables si nécessaire. */
export function fieldRoster(c) {
  const ok = c.roster.filter(r => !r.out).map(r => ({ key: r.key, name: r.name, sk: r.sk, eq: r.eq || [], uid: r.uid, ...(r.skin && { skin: r.skin }), ...(r.arm && { arm: r.arm }) }));
  const base = FAC[c.fac].units[0].key; let n = 0; while (ok.length < 7) ok.push({ key: base, name: 'Secours ' + ++n, sk: [], uid: -n });
  return ok.slice(0, 12);
}
/** Aide à l'outsider : prêt pour un match, jamais au-delà de l'écart de valeur. */
export const AIDS = { loan: 'Prêt d’un profil de base', kit: 'Trousses de soin', gear: 'Réserve de brassards' };
export function aids(roster, gap, fac) {
  const base = FAC[fac].units[0], slot = (r, s) => !(r.eq || []).some(e => EQUIP[e].slot === s) && !(r.uid < 0), n = (s, p) => Math.min(2, Math.floor(gap / p), roster.filter(r => slot(r, s)).length);
  const give = (s, k, p) => l => { let q = n(s, p); return l.map(r => q && slot(r, s) ? (q--, { ...r, eq: [...(r.eq || []), k] }) : r); };
  return Object.fromEntries([['loan', gap >= base.cost && roster.length < 12 && roster.filter(r => r.key === base.key).length < base.limit && [base.name, l => [...l, { key: base.key, name: 'Prêté au match', sk: [], uid: -20 }]]],
    ['kit', n('util', 20) && [`${n('util', 20)} trousse${n('util', 20) > 1 ? 's' : ''}`, give('util', 'kit', 20)]], ['gear', n('def', 30) && [`${n('def', 30)} brassard${n('def', 30) > 1 ? 's' : ''}`, give('def', 'plate', 30)]]].filter(x => x[1]));
}
/** Écart de valeur entre l'adversaire et le club ; positif : le club est l'outsider. */
export const gapOf = (c, m) => cost(rivalRoster(c, c.teams[m.find(i => i !== 0)].fac)) - teamValue(c);
const rivalRoster = (c, f) => starter(f).map((r, i) => i < Math.min(6, (c.season - 1) * 2) ? { ...r, sk: [SKILLS[(i * 3 + c.season) % SKILLS.length]].filter(k => canLearn(r, k)) } : r); // les autres clubs progressent aussi
export function matchCfg(c, m) {
  const mine = m.includes(0), gap = mine ? gapOf(c, m) : 0, help = (l, f) => { const o = aids(l, Math.abs(gap), f); return o[gap > 0 ? c.aid : Object.keys(o)[0]]?.[1](l) || l; };
  const rival = f => gap < 0 ? help(rivalRoster(c, f), f) : rivalRoster(c, f), own = () => gap > 0 ? help(fieldRoster(c), c.fac) : fieldRoster(c);
  return { seed: seedOf(c, m), arena: arenaOf(c, m), tournament: c.stage !== 'league', toss: m.includes(0), teams: m.map(i => ({ fac: c.teams[i].fac, name: c.teams[i].name, ...(i === 0 && c.color && { color: c.color }), mom: i === 0 && !c.nomom ? c.infra.tac : 0, roster: i === 0 ? own() : rival(c.teams[i].fac) })) };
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
    const won = s.winner === me, draw = s.winner === -1, gain = s.forfeit ? 0 : 70 + (won ? 20 : draw ? 10 : 0), k = CONTRACTS[c.contract], paid = !s.forfeit && k?.f(s, me) ? 10 : 0, fee = upkeep(c); c.contract = null; c.aid = null;
    c.cash = Math.max(0, c.cash + gain + paid - fee); rep.lines.push(`Recettes +${gain}, entretien −${fee}.${k ? paid ? ` Contrat rempli, +${paid}.` : ' Contrat manqué.' : ''}`);
    for (const r of c.roster) if (r.out) r.out--;
    for (const u of s.units.filter(u => u.team === me)) {
      const r = c.roster.find(q => q.uid === u.uid); if (!r) continue;
      const before = XP.filter(x => r.xp >= x).length;
      if (u.on || u.out || u.goals) { r.games++; r.goals += u.goals; r.kos = (r.kos || 0) + u.kos; r.xp += Math.min(6, 2 + 2 * u.goals + Math.min(1, u.inters) + Math.min(1, u.recs) + Math.min(1, u.aids || 0) + (hasStaff(c, 'coach') ? 1 : 0)); }
      if (XP.filter(x => r.xp >= x).length > before && r.sk.length < 3) rep.levels.push(r.uid);
      if (u.out) {
        const n = die(c, 100) + 1; let [txt, k, scar] = injury(n);
        if (n >= 99 && c.hard) { c.roster.splice(c.roster.indexOf(r), 1); honour(c, r, 'mort au combat'); rep.lines.push(`${r.name} est mort au combat.`); continue; }
        if (r.scar && k > 1 && c.roster.length > 7) (c.crisis ||= []).push(r.uid); if (scar) r.scar = true; r.out = Math.max(r.scar && !scar && k ? k + 1 : k, 0); if (r.out && !r.scar && c.infra.med > 2) r.out--;
        rep.lines.push(`${r.name} : ${txt.toLowerCase()} (${n})${r.out ? `, absent ${r.out} match${r.out > 1 ? 's' : ''}` : ''}.`);
      }
    }
    c.pending = [...(c.pending || []), ...rep.levels];
  }
  for (const [mm, g] of others) record(c, mm, g);
  c.day++; const was = c.stage;
  if (c.stage === 'league' && c.day >= 7) { const q = table(c).slice(0, 4).map(t => t.i); c.stage = 'semi'; c.cal[c.day] = [[q[0], q[3]], [q[1], q[2]]]; rep.lines.push(q.includes(0) ? 'Qualification pour les demi-finales !' : 'Saison terminée hors du carré final.'); }
  else if (c.stage === 'semi') { const w = c.results.slice(-2).map(r => winnerOf(c, r)); c.stage = 'final'; c.cal[c.day] = [w]; }
  else if (c.stage === 'final') { const w = winnerOf(c, c.results.at(-1)); c.stage = 'done'; c.champion = w; if (w === 0) { c.titles++; c.cash += 100; } rep.lines.push(`${c.teams[w].name} remporte la saison ${c.season}.`); }
  if (was === 'final' && c.stage === 'done') { const T = table(c), i = T.findIndex(t => t.i === 0), t = T[i]; (c.hist ||= []).push({ season: c.season, rank: i + 1, champ: c.teams[c.champion].name, won: c.champion === 0, w: t.w, d: t.d, l: t.l, gf: t.gf, ga: t.ga }); }
  if (s) c.nomom = false; c.news = rep.lines; return rep;
}
const winnerOf = (c, r) => r.m[Math.max(0, r.w)]; // les phases finales ne finissent jamais à égalité : prolongations, dépôts, tirage enregistré
/** Intersaison : budget plafonné, un vétéran coûte plus cher à retenir. */
export const CAP = 1250;
export const keepCost = r => Math.ceil(cost([r]) * (1 + .1 * XP.filter(x => r.xp >= x).length));
export const keepTotal = c => c.roster.reduce((n, r) => n + keepCost(r), 0);
export function nextSeason(c) { if (keepTotal(c) > CAP) return `Budget de retenue dépassé (${keepTotal(c)} / ${CAP}) : cédez des joueurs.`; const low = (c.hist || []).at(-1)?.rank >= 7; c.season++; season(c); for (const r of c.roster) r.out = 0; c.news = low ? [`Le Circuit verse ${AID} crédits d’aide aux clubs mal classés.`] : []; if (low) c.cash += AID; return null; }
const AID = 40;
/** Reconversion : un vétéran quitte le terrain et rejoint l'encadrement, deux postes au plus. */
export const STAFF = { coach: ['Entraîneur', '+1 expérience par match joué.'], soin: ['Soigneur', 'Soins 6 crédits moins chers.'], oeil: ['Recruteur', 'Profils 5 % moins chers.'] };
export const hasStaff = (c, k) => (c.staff || []).some(x => x.job === k);
export const canRetire = (c, r) => r.xp >= XP[2] && c.roster.length > 7 && (c.staff || []).length < 2;
/** Nouvelle blessure grave sur une séquelle : convalescence entière, ou retraite. */
export const crisisOf = c => { const id = (c.crisis || []).find(u => c.roster.some(r => r.uid === u && r.out)); return id == null ? null : c.roster.find(r => r.uid === id); };
export function settle(c, quit) { const r = crisisOf(c); if (!r) return; c.crisis = c.crisis.filter(x => x !== r.uid); if (!quit || c.roster.length <= 7) return; c.roster.splice(c.roster.indexOf(r), 1); c.pending = (c.pending || []).filter(x => x !== r.uid); honour(c, r, 'raccroche, blessé'); c.news = [`${r.name} raccroche. Son nom rejoint le mur des anciens.`]; }
const honour = (c, r, fate) => { c.hall = [{ name: r.name, key: r.key, games: r.games || 0, goals: r.goals || 0, kos: r.kos || 0, season: c.season, fate }, ...(c.hall || [])].slice(0, 40); };
export function retire(c, uid, job) { const r = c.roster.find(q => q.uid === uid); if (!r || !STAFF[job]) return 'Introuvable.'; if (!canRetire(c, r)) return 'Il faut 25 points d’expérience, huit joueurs et un poste libre.'; if (hasStaff(c, job)) return 'Poste déjà occupé.'; c.roster.splice(c.roster.indexOf(r), 1); c.pending = (c.pending || []).filter(x => x !== uid); (c.staff ||= []).push({ name: r.name, job }); honour(c, r, STAFF[job][0].toLowerCase()); return null; }
export const EMBLEMS = ['◆', '▲', '●', '✚', '★', '⬢', '☾', '⚑'];
export const COLORS = ['#f28a1e', '#2fd6c3', '#e8c04a', '#8aa7ff', '#d8344a', '#b06bff', '#5fd0ff', '#8fd14a', '#ff7ab8', '#f3f6f8'];
const FROM = { human: ['des docks de Sarn', 'd’un transport saisi', 'du Bloc 9', 'des ateliers de Khepri', 'd’une compagnie dissoute', 'de Port-Veyle, avant la quarantaine'], yautja: ['des plateaux de Maar', 'd’une lignée sans trophée', 'de l’Ossuaire du clan', 'd’une chasse manquée', 'd’un vaisseau perdu'], xenomorph: ['de la ruche de Haut-Bassin', 'd’un œuf de la soute 4', 'des conduits de Meridian', 'd’une colonie muette'], synthetic: ['d’une chaîne arrêtée', 'd’un transport colonial', 'd’un lot réformé', 'd’une station vidée de son équipage'] };
const URGE = { xenomorph: ['suit une odeur que personne d’autre ne sent', 'défend la couveuse', 'a mué deux fois cette saison', 'dort au plafond du vestiaire', 'n’a encore perdu aucun duel de queue', 'revient toujours vers le Nexus'], yautja: ['cherche une proie digne de son masque', 'doit un crâne à son clan', 'refuse toute arme cachée contre un désarmé', 'compte ses cicatrices, pas ses dépôts', 'veut graver sa marque sur l’arène'], synthetic: ['exécute la clause 9 à la lettre', 'apprend à perdre', 'refuse qu’on remplace son bras gauche', 'note chaque erreur de ses coéquipiers', 'dit ne rien ressentir, un peu trop vite'] };
const WHY = ['veut racheter une dette', 'cherche quelqu’un dans les tribunes', 'ne sait rien faire d’autre', 'a promis un titre à sa famille', 'fuit un ancien employeur', 'veut son nom sur l’écran géant', 'compte les matchs jusqu’à la retraite', 'n’a jamais perdu, à l’entraînement', 'joue pour ceux qui sont tombés'];
/** Origine, motivation et aptitude : dérivées de l'identité du joueur, donc valables pour les anciennes sauvegardes. */
export const bio = (c, r) => { const n = Math.abs(Math.imul(r.uid + 7, 2654435761) ^ c.seed) >>> 3, f = FROM[UNITS[r.key].species]; return { from: f[n % f.length], why: (URGE[UNITS[r.key].species] || WHY)[(n >> 4) % (URGE[UNITS[r.key].species] || WHY).length], gift: r.sk.length < 3 ? skillChoice(c, r)[0] : null }; };
/** Forfait d'un match engagé : défaite 3 à 0, sans recette ni expérience. */
export function forfeit(c, s, m) { const me = m.indexOf(0), z = structuredClone(s); z.teams[me].score = 0; z.teams[1 - me].score = 3; z.winner = 1 - me; z.forfeit = true; for (const u of z.units) Object.assign(u, { on: false, out: false, goals: 0, inters: 0, recs: 0, kos: 0 }); z.stats[me].goals = 0; z.stats[1 - me].goals = 1; return z; }
export const CONTRACTS = {
  goals: { t: 'Déposer deux fois', f: (s, me) => s.stats[me].goals >= 2 }, wall: { t: 'N’encaisser aucun dépôt', f: (s, me) => !s.stats[1 - me].goals },
  clean: { t: 'Finir avec six unités debout', f: (s, me) => s.units.filter(u => u.team === me && u.on).length >= 6 }, steal: { t: 'Intercepter ou reprendre le Nexus', f: (s, me) => s.units.some(u => u.team === me && u.inters + u.recs) },
};
/** Visiteurs du club : une décision tous les deux jours, conséquence immédiate et consignée. */
export const VISITS = [
  { who: 'Médecin sans licence', text: 'Elle remet sur pied tous vos absents, mais laisse une séquelle au plus atteint.', opts: [['Accepter', c => { const w = [...c.roster].sort((a, b) => b.out - a.out)[0]; if (w.out) { w.scar = true; for (const r of c.roster) r.out = 0; return `Tout le monde est apte. ${w.name} garde une séquelle.`; } return 'Personne n’était blessé. Elle boit un café et repart.'; }], ['Refuser', () => 'Elle hausse les épaules.']] },
  { who: 'Contrôleur du Circuit', text: 'Il veut inspecter l’équipement. Une enveloppe de 30 crédits raccourcirait la visite.', opts: [['Payer', c => { c.cash = Math.max(0, c.cash - 30); return 'Visite terminée en quatre minutes.'; }], ['Ouvrir les caisses', c => { const r = c.roster.find(r => r.eq?.length); if (!r) return 'Rien à signaler. Il paraît déçu.'; return `Il confisque ${EQUIP[r.eq.pop()].name.toLowerCase()} (${r.name}).`; }]] },
  { who: 'Joueur libre', text: 'Un ancien accepte de rejoindre l’effectif pour 40 crédits, avec une compétence déjà acquise.', opts: [['Engager', c => { if (c.cash < 40) return 'Vous n’avez pas la somme. Il attendra ailleurs.'; if (c.roster.length >= 12) return 'Effectif complet. Il garde votre numéro.'; c.cash -= 40; const key = FAC[c.fac].units[0].key, r = { key, name: naming(c, key), sk: [], eq: [], xp: 6, out: 0, scar: false, uid: c.uid++, games: 0, goals: 0 }; r.sk.push(skillChoice(c, r)[0]); c.roster.push(r); return `${r.name} signe.`; }], ['Décliner', () => 'Il part à pied.']] },
  { who: 'Adversaire blessé', text: 'Un joueur d’un autre club attend devant votre infirmerie, abandonné par les siens. Le soigner coûte 30 crédits.', opts: [['Le soigner', c => { if (c.cash < 30) return 'Vous n’avez pas la somme. Il repart en boitant.'; c.cash -= 30; c.favour = c.season * 10 + c.day; return 'Il repart sans un mot. Quelqu’un se souviendra de vous.'; }], ['Fermer la porte', () => 'Il est encore là au matin. Puis plus.']] },
  { who: 'Convoyeur sans plaque', text: 'Un spécimen interdit dort dans sa soute. Il vous le laisse contre 90 crédits de prime, le temps que le Circuit regarde ailleurs.', opts: [['Prendre la prime', c => { c.cash += 90; c.hot = c.season * 10 + c.day; return 'La caisse respire dans votre réserve. Le Circuit finira par compter ses scellés.'; }], ['Refuser', c => { c.contract ||= 'clean'; return 'Il hausse les épaules. Le Circuit apprend votre refus et vous propose un contrat.'; }]] },
  { who: 'Club rival', text: 'Ils proposent 60 crédits pour que vous jouiez le prochain match sans Élan de départ.', opts: [['Accepter', c => { c.cash += 60; c.nomom = true; return 'L’argent est déjà sur le compte.'; }], ['Refuser', c => { c.contract ||= 'goals'; return 'La presse salue votre réponse. Un sponsor vous propose un contrat.'; }]] },
];
/** Suites d'une décision passée : elles passent avant les visiteurs ordinaires. */
const ECHO = {
  favour: { who: 'L’adversaire que vous aviez soigné', text: 'Son club vous doit une faveur. Il propose de payer vos soins, ou de vous glisser une part de sa recette.', opts: [['Des soins', c => { for (const r of c.roster) r.out = 0; return 'Tous vos absents sont de retour. Dette réglée.'; }], ['Une part de recette', c => { c.cash += 60; return '60 crédits, et une poignée de main. Dette réglée.'; }]] },
  hot: { who: 'Inspecteur des scellés', text: 'Il sait pour le spécimen gardé dans votre réserve.', opts: [['Rendre la caisse', c => { c.cash = Math.max(0, c.cash - 50); return 'Amende de 50 crédits. La caisse repart vivante.'; }], ['Nier', c => { c.nomom = true; return 'Il note tout. Votre prochain match commence sans avantage de la salle tactique.'; }]] },
};
const echoOf = c => Object.keys(ECHO).find(k => c[k] && c.season * 10 + c.day - c[k] >= 2);
export const visitOf = c => c.stage === 'league' && c.day % 2 === 1 && !c.ev.includes(c.season * 10 + c.day) ? ECHO[echoOf(c)] || VISITS[(c.season + (c.day >> 1) + Math.abs(c.seed)) % VISITS.length] : null;
export function visit(c, n) { const v = visitOf(c); if (!v) return; c.ev.push(c.season * 10 + c.day); const k = echoOf(c); if (k) delete c[k]; const t = v.opts[n][1](c); c.news = [`${v.who} : ${t}`]; c.memo = [{ season: c.season, day: c.day, who: v.who, did: v.opts[n][0], text: t }, ...(c.memo || [])].slice(0, 12); }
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

const SKILLS = Object.keys(TALENTS), canLearn = (r, k) => UNITS[r.key].pas !== k && (!TALENTS[k][1] || TALENTS[k][1](UNITS[r.key]));
export function skillChoice(c, r) {
  const pool = SKILLS.filter(k => canLearn(r, k) && !r.sk.includes(k)); const i = (r.uid * 7 + r.sk.length * 5) % pool.length;
  return [pool[i], pool[(i + 3) % pool.length]];
}
export function learn(c, uid, k) { const r = c.roster.find(q => q.uid === uid); if (r && r.sk.length < 3 && skillChoice(c, r).includes(k)) r.sk.push(k); c.pending = (c.pending || []).filter(x => x !== uid); }
export const priceOf = (c, key) => Math.ceil(UNITS[key].cost * (1 - .05 * (c.infra.rec + (hasStaff(c, 'oeil') ? 1 : 0))));
export function hire(c, key) {
  const d = UNITS[key], p = priceOf(c, key);
  if (d.pve || d.star) return 'Réservé aux scénarios.'; if (d.fac !== c.fac) return 'Profil d’une autre faction.'; if (c.roster.length >= 12) return 'Effectif complet (12).';
  if (c.roster.filter(r => r.key === key).length >= d.limit) return 'Limite du profil atteinte.'; if (c.cash < p) return 'Fonds insuffisants.';
  c.cash -= p; c.roster.push({ key, name: naming(c, key), sk: [], eq: [], xp: 0, out: 0, scar: false, uid: c.uid++, games: 0, goals: 0 }); return null;
}
/** Candidats nommés du jour : un de plus par niveau de Recrutement, chacun avec un talent. */
export function candidates(c) {
  if (c.stage === 'done') return []; const U = FAC[c.fac].units.filter(u => !u.pve), out = [];
  for (let i = 0; i <= c.infra.rec; i++) { const h = Math.imul(c.seed + c.season * 977 + c.day * 131 + i * 53, 2654435761) >>> 3, id = c.season * 1000 + c.day * 10 + i, u = U[(h >>> 4) % U.length], r = { key: u.key, sk: [], uid: h % 997 }; r.sk = [skillChoice(c, r)[0]]; if (!(c.took || []).includes(id)) out.push({ id, ...r, name: nameFor(u.key, h % 6000), cost: priceOf(c, u.key) + Math.ceil(TALENTS[r.sk[0]][0] / 2) }); }
  return out;
}
export function sign(c, id) {
  const x = candidates(c).find(q => q.id === id), d = x && UNITS[x.key]; if (!x) return 'Ce candidat est parti.'; if (c.roster.length >= 12) return 'Effectif complet (12).';
  if (c.roster.filter(r => r.key === x.key).length >= d.limit) return 'Limite du profil atteinte.'; if (c.cash < x.cost) return 'Fonds insuffisants.';
  c.cash -= x.cost; c.took = [id, ...(c.took || [])].slice(0, 30); c.roster.push({ key: x.key, name: c.roster.some(r => r.name === x.name) ? naming(c, x.key) : x.name, sk: x.sk, eq: [], xp: 6, out: 0, scar: false, uid: c.uid++, games: 0, goals: 0 }); return null;
}
export function release(c, uid) { if (c.roster.length <= 7) return 'Sept unités minimum.'; const i = c.roster.findIndex(r => r.uid === uid); if (i < 0) return 'Introuvable.'; c.cash += Math.floor(UNITS[c.roster[i].key].cost * .4); c.roster.splice(i, 1); return null; }
export const careCost = c => 30 - 6 * c.infra.med - (hasStaff(c, 'soin') ? 6 : 0);
export function treat(c, uid) { const r = c.roster.find(q => q.uid === uid); if (!r || (!r.out && !r.scar)) return 'Rien à soigner.'; if (c.cash < careCost(c)) return 'Fonds insuffisants.'; c.cash -= careCost(c); if (r.out) r.out--; else r.scar = false; return null; }
export const INFRA = { med: ['Infirmerie', 'Soins 6 crédits moins chers par niveau ; au niveau 3, un match d’absence en moins.'], tac: ['Salle tactique', 'Commence chaque match avec 1 Élan par niveau.'], rec: ['Recrutement', 'Un candidat de plus chaque jour et profils 5 % moins chers par niveau.'], arm: ['Armurerie', 'Deux équipements de plus par niveau, puis un rabais.'], arc: ['Archives', 'Garde un match à revoir par niveau.'] };
export const infraCost = (c, k) => 80 * (c.infra[k] + 1);
export function build(c, k) { if (c.infra[k] >= 3) return 'Niveau maximal.'; const p = infraCost(c, k); if (c.cash < p) return 'Fonds insuffisants.'; c.cash -= p; c.infra[k]++; return null; }

// v2 → v3 : les anciennes équipes provisoires deviennent celles de la bible, profil pour profil.
const FAC2 = { hal: 'uscm', nac: 'hive', ard: 'yautja', con: 'corp', bri: 'bad_blood', syn: 'synthetics', keel: 'penal', myc: 'cult', sou: 'black_lab' };
const UNIT2 = { hal: 'rivet:rifle estaf:runner chef:sergeant ancre:smartgun demol:breacher toubib:medic treuil:engineer vigie:recon', nac: 'gammare:runner cuirasse:warrior murex:prowler conide:spitter squille:lurker tourteau:praetorian limule:crusher', ard: 'lige:hunter courlis:scout glaive:spear oiseleur:net chakram:disc archer:bow casoar:berserker heron:elder', con: 'convoyeur:retrieval confineur:handler laborantin:scientist bouclier:assault_synth directrice:director', bri: 'milan:stalker tendeur:trapper ecorcheur:scavenger gypaete:tyrant', syn: 'courrier:logistics arbitre:guard tisseur:analyst soudeur:analyst muraille:guard regulateur:overseer presse:siege', keel: 'passeur:courier cogneur:brawler ferraille:saboteur fumiste:medic collet:saboteur meneuse:foreman colosse:brawler', myc: 'filandre:bearer lieur:resin_worker amanite:zealot bolet:zealot morille:resin_worker mere:voice polypore:warden', sou: 'aiguille:red_runner oursin:spined geode:bulwark prisme:alpha' };
const OLD_STARS = 'hal_Ldemol hal_Lvigie nac_Lsquille ard_Lcourlis ard_Lheron syn_Lcourrier keel_Lcogneur keel_Lmeneuse myc_Lmere con_Lconfineur bri_Lmilan sou_Lprisme'.split(' ');
function renew(o) {
  const fac = f => FAC2[f] || f, key = k => { const [f, u] = String(k).split('_'), n = Object.fromEntries((UNIT2[f] || '').split(' ').map(x => x.split(':')))[u]; return FAC2[f] ? n ? `${FAC2[f]}_${n}` : FAC[FAC2[f]].units[0].key : k; };
  const c = o.career, camps = Object.fromEntries(Object.entries(o.camps || {}).map(([id, k]) => [id, { ...k, fac: CAMPAIGNS[id]?.facs.includes(fac(k?.fac)) ? fac(k.fac) : CAMPAIGNS[id]?.facs[0] }]));
  if (c) {
    if (FAC2[c.fac]) c.fac = fac(c.fac); const n = {}; c.tapes = []; // les matchs archivés suivaient l'ancien règlement
    for (const r of Array.isArray(c.roster) ? c.roster : []) { r.key = key(r.key); if ((n[r.key] = (n[r.key] || 0) + 1) > (UNITS[r.key]?.limit ?? 99)) r.key = FAC[c.fac].units[0].key; }
    for (const h of Array.isArray(c.hall) ? c.hall : []) h.key = key(h.key);
    if (Array.isArray(c.teams)) c.teams = c.teams.map((t, i) => FAC2[t.fac] ? { ...t, fac: fac(t.fac), name: i ? CLUBS[fac(t.fac)] : t.name } : t);
  }
  return { ...o, v: SAVE_V, camps, ...(o.forms && { forms: Object.fromEntries(Object.entries(o.forms).map(([f, l]) => [fac(f), l])) }), ...(Array.isArray(o.stars) && { stars: o.stars.map(x => STARS[OLD_STARS.indexOf(x)]?.key || x) }) };
}
function checkClub(c) {
  if (c) {
    if (!FAC[c.fac] || !Array.isArray(c.roster) || c.roster.length < 1 || c.roster.length > 12 || !Array.isArray(c.teams) || c.teams.length !== 8 || !c.infra || !Array.isArray(c.cal)) throw Error('Carrière invalide.');
    if (c.roster.some(r => UNITS[r.key]?.fac !== c.fac || !Array.isArray(r.sk) || typeof r.name !== 'string') || !Number.isFinite(c.cash) || c.teams.some(t => !FAC[t.fac] || typeof t.name !== 'string')) throw Error('Effectif invalide.');
  }
  if (c && (c.roster.some(r => r.eq && (!Array.isArray(r.eq) || r.eq.some(e => !EQUIP[e]))) || !Array.isArray(c.lots) || !Array.isArray(c.results) || !Array.isArray(c.ev))) throw Error('Carrière invalide.');
  if (c && (['hist', 'hall', 'staff', 'memo', 'took', 'crisis', 'pending', 'tapes', 'news'].some(k => c[k] && !Array.isArray(c[k])) || c.staff?.some(x => !STAFF[x?.job] || typeof x.name !== 'string') || c.hall?.some(x => !UNITS[x?.key]) || c.color && !COLORS.includes(c.color) || c.badge && !EMBLEMS.includes(c.badge))) throw Error('Carrière invalide.');
}
/** Import : validation stricte, l'ancienne sauvegarde n'est jamais touchée avant succès. */
export function parseSave(txt) {
  if (txt.length > 2e6) throw Error('Fichier trop volumineux.');
  let o; try { o = JSON.parse(txt); } catch { throw Error('JSON illisible.'); }
  if (o?.v === 1) { // v1 : les clubs sont repris, pas les matchs en cours (autre règlement)
    const old = o.career; o = { v: 2, opt: o.opt || {}, ...(old && { career: { ...old, ev: [], tapes: [], lots: [0, 1, 2, 3, 4, 5, 6, 7], infra: { arm: 0, arc: 0, ...old.infra }, results: (old.results || []).map(r => ({ stage: r.day < 7 ? 'league' : 'semi', w: r.g[0] === r.g[1] ? r.day < 7 ? -1 : 0 : r.g[0] > r.g[1] ? 0 : 1, ...r })) } }) };
  }
  if (o?.v === 2) o = renew(o);
  if (o?.v !== SAVE_V) throw Error('Version de sauvegarde inconnue.');
  for (const c of [o.career, o.shelf]) checkClub(c);
  for (const x of [o.match, o.last, ...(o.career?.tapes || []), ...(o.shelf?.tapes || [])]) if (x?.cfg && !x.cfg.v) x.cfg.v = 'nexus-3'; // enregistré avant le règlement versionné
  if (o.squads && Object.entries(o.squads).some(([f, l]) => !FAC[f] || !Array.isArray(l) || l.some(k => UNITS[k]?.fac !== f || UNITS[k].star))) delete o.squads;
  if (o.forms && Object.entries(o.forms).some(([f, l]) => !FAC[f] || !Array.isArray(l) || l.some(p => !Array.isArray(p) || !p.every(Number.isInteger)))) throw Error('Formations invalides.');
  for (const [id, k] of Object.entries(o.camps || {})) if (!CAMPAIGNS[id] || k.id !== id || !FAC[k.fac] || !Number.isInteger(k.step) || !k.up || !k.flags || ![k.hurt, k.side, k.ev, k.log].every(Array.isArray) || !Number.isFinite(k.cash)) throw Error('Campagne invalide.');
  if (o.wear && (typeof o.wear !== 'object' || Array.isArray(o.wear))) delete o.wear;
  if (o.stars && !(Array.isArray(o.stars) && o.stars.every(x => UNITS[x]?.star))) throw Error('Stars invalides.');
  return o;
}
