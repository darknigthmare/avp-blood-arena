// Univers original du Circuit Noir : factions, profils, actions, arènes.
export const W = 24, H = 14;

// kind = résolveur utilisé par engine.js
const A = (name, ap, kind, o = {}) => ({ name, ap, kind, range: 0, ...o });
export const ACTIONS = {
  move: A('Déplacement', 1, 'move', { d: 'Jusqu’à M cases (M−1 avec le Nexus).' }),
  sprint: A('Sprint', 1, 'sprint', { d: '3 cases de plus après un déplacement.' }),
  disengage: A('Désengagement', 1, 'disengage', { d: 'Une case, sans jet d’esquive.' }),
  stand: A('Se relever', 1, 'stand', { self: 1, d: 'Remet l’unité debout.' }),
  release: A('Se libérer', 1, 'release', { self: 1, d: 'Retire l’entrave et protège de la suivante.' }),
  pickup: A('Ramasser', 1, 'pickup', { self: 1, d: 'Prend le Nexus sur sa case ; jet si marqué.' }),
  secure: A('Sécuriser', 2, 'secure', { self: 1, d: 'Ramassage garanti, même marqué.' }),
  handoff: A('Transmission', 1, 'handoff', { range: 1, d: 'Donne le Nexus à un allié adjacent.' }),
  pass: A('Passe', 1, 'pass', { range: 8, d: 'Lance le Nexus. Une passe ou transmission par round.' }),
  score: A('DÉPOSER', 1, 'score', { self: 1, d: '+3 points dans le but adverse.' }),
  strike: A('Frappe', 1, 'strike', { off: 1, range: 1, dmg: 3, d: 'Mêlée, 3 dégâts moins armure.' }),
  push: A('Pousser', 1, 'tackle', { off: 1, range: 1, mode: 'push', d: 'Repousse d’une case.' }),
  down: A('Renverser', 1, 'tackle', { off: 1, range: 1, mode: 'down', d: 'Fait tomber la cible et le Nexus.' }),
  guard: A('Garde', 1, 'guard', { self: 1, d: '−15 aux coups subis et frappe de réaction.' }),
  // Tirs
  rivet: A('Rafale de rivets', 1, 'shoot', { off: 1, range: 6, shot: 1, ch: 3, dmg: 3, d: 'Tir standard.' }),
  bolter: A('Salve d’ancrage', 2, 'shoot', { off: 1, range: 7, shot: 1, ch: 2, dmg: 4, pierce: 1, supp: 1, d: 'Perce 1 armure et supprime.' }),
  scatter: A('Décharge courte', 1, 'shoot', { off: 1, range: 3, shot: 1, ch: 3, dmg: 3, close: 10, d: '+10 au contact.' }),
  brine: A('Jet de saumure', 1, 'shoot', { off: 1, range: 5, shot: 1, ch: 3, dmg: 2, caustic: 1, d: 'Caustique : ignore l’armure, laisse une flaque.' }),
  ray: A('Rayon solaire', 2, 'shoot', { off: 1, range: 7, shot: 1, en: 2, dmg: 4, pierce: 1, d: 'Perce 1 armure, 2 énergies.' }),
  chakram: A('Chakram', 1, 'shoot', { off: 1, range: 5, shot: 1, ch: 2, dmg: 3, nocover: 1, d: 'Ignore la couverture partielle.' }),
  sunbow: A('Arc solaire', 1, 'shoot', { off: 1, range: 6, shot: 1, ch: 3, dmg: 3, d: 'Tir standard.' }),
  arc: A('Arc voltaïque', 1, 'shoot', { off: 1, range: 5, shot: 1, ch: 3, dmg: 3, d: 'Tir standard.' }),
  // Mêlée spéciale
  glaive: A('Glaive long', 1, 'strike', { off: 1, range: 2, dmg: 3, d: 'Frappe à deux cases.' }),
  baton: A('Férule', 1, 'strike', { off: 1, range: 1, dmg: 2, supp: 1, flat: 1, d: '2 dégâts et suppression.' }),
  maul: A('Broyage', 2, 'strike', { off: 1, range: 1, dmg: 6, flat: 1, d: '6 dégâts moins armure.' }),
  sweep: A('Fauchage', 1, 'tackle', { off: 1, range: 2, mode: 'down', d: 'Renverse à deux cases.' }),
  grab: A('Étreinte', 1, 'tackle', { off: 1, range: 1, ch: 2, mode: 'snare', d: 'Entrave au contact.' }),
  piston: A('Piston', 1, 'tackle', { off: 1, range: 1, mode: 'push', dmg: 1, d: 'Pousse et inflige 1 dégât direct.' }),
  pounce: A('Bond d’assaut', 2, 'pounce', { off: 1, range: 4, d: 'Bondit près de la cible puis frappe.' }),
  charge: A('Charge', 2, 'charge', { off: 1, range: 5, d: 'Ligne droite de 2 à 4 cases puis poussée de 2.' }),
  // Contrôle
  net: A('Filet', 1, 'snare', { off: 1, range: 4, ch: 2, d: 'Entrave sans dégâts.' }),
  hyphae: A('Lacis d’hyphes', 1, 'snare', { off: 1, range: 3, ch: 2, d: 'Entrave sans dégâts.' }),
  bellow: A('Mugissement', 1, 'bellow', { off: 1, range: 3, ch: 2, d: 'FOR contre AGI : supprime.' }),
  // Soutien
  heal: A('Soin de terrain', 1, 'heal', { range: 1, ch: 2, hp: 3, on: ['human'], d: 'Rend 3 PV à un humain adjacent.' }),
  repair: A('Réparation', 1, 'heal', { range: 1, ch: 2, hp: 3, on: ['auto'], objs: 1, d: 'Rend 3 PV à un automate ou une tourelle.' }),
  balm: A('Baume', 1, 'heal', { range: 1, ch: 2, hp: 3, on: ['ardean'], self: 0, orself: 1, d: 'Rend 3 PV à soi ou un Ardéen adjacent.' }),
  patch: A('Bandage', 1, 'patch', { self: 1, ch: 1, hp: 2, d: 'Se rend 2 PV.' }),
  regrow: A('Repousse', 1, 'patch', { self: 1, ch: 1, hp: 2, d: 'Se rend 2 PV.' }),
  scan: A('Balayage', 1, 'scan', { self: 1, ch: 2, radius: 5, d: 'Annule les voiles ennemis à 5 cases.' }),
  order: A('Coordination', 1, 'order', { range: 4, d: '+10 au prochain ramassage ou passe d’un allié.' }),
  focus: A('Concentration', 1, 'focus', { self: 1, ch: 2, d: '+10 à sa prochaine passe.' }),
  veil: A('Voile de mirage', 1, 'veil', { self: 1, en: 2, d: '−15 aux tirs reçus à 3 cases ou plus.' }),
  leap: A('Bond', 1, 'leap', { range: 3, d: 'Remplace le déplacement, franchit les obstacles bas.' }),
  duel: A('Défi', 1, 'duel', { range: 5, ch: 2, d: '+10 à la prochaine frappe contre la cible.' }),
  overclock: A('Surcadence', 1, 'overclock', { range: 3, ch: 2, d: 'Un automate gagne +1 M ce round.' }),
  salvage: A('Récupération', 1, 'salvage', { self: 1, ch: 1, d: 'Récupère une salve.' }),
  smoke: A('Fumigène', 1, 'smoke', { range: 3, ch: 1, d: '−15 aux tirs traversant la zone.' }),
  trap: A('Collet', 1, 'deploy', { range: 1, ch: 2, obj: 'trap', max: 2, d: 'Entrave le premier ennemi qui entre.' }),
  barrier: A('Barricade', 2, 'deploy', { range: 1, ch: 1, obj: 'barrier', hp: 3, max: 2, d: 'Obstacle bas de 3 PV.' }),
  sentry: A('Tourelle', 2, 'deploy', { range: 1, ch: 1, obj: 'sentry', hp: 4, max: 1, d: 'Tourelle commandée, 3 salves.' }),
  sentryfire: A('Tir de tourelle', 1, 'sentryfire', { off: 1, range: 5, shot: 1, dmg: 2, d: 'Tire depuis la tourelle.' }),
};
export const COMMON = ['move', 'sprint', 'disengage', 'stand', 'release', 'pickup', 'secure', 'handoff', 'pass', 'score', 'strike', 'push', 'down', 'guard'];

export const PASSIVES = {
  none: ['—', 'Aucun passif supplémentaire.'],
  agile: ['Vif', '+10 aux esquives.'],
  hands: ['Mains sûres', '+10 aux ramassages marqués.'],
  receiver: ['Réceptionneur', '+5 à la réception d’une passe.'],
  bodyguard: ['Rempart', 'Encaisse 1 dégât destiné à un allié adjacent (réaction).'],
  steady: ['Inébranlable', 'Ignore la suppression.'],
  braced: ['Ancré', 'Annule une case de la première poussée du round.'],
  spotter: ['Longue-vue', 'Balayage : rayon 6.'],
  medic: ['Praticien', 'Ses soins rendent 1 PV de plus.'],
  interceptor: ['Rapace', '+10 aux interceptions.'],
  pack: ['Meute', '+5 au soutien de mêlée.'],
  stalker: ['Embuscade', '+10 à la première frappe s’il n’était pas marqué.'],
  brinepool: ['Saumure tenace', 'Ses flaques durent un round de plus.'],
  grip: ['Poigne', '+10 aux plaquages.'],
  lightveil: ['Voile léger', 'Le voile coûte 1 énergie.'],
  ranger: ['Télémètre', 'Ignore 5 points de malus de distance.'],
  nettech: ['Lanceur', 'Entraves à distance : +1 portée.'],
  chakramtech: ['Équilibre', '+5 au chakram.'],
  ritual: ['Rituel', 'Le défi donne +15.'],
  cooling: ['Dissipateur', 'Énergie maximale 4.'],
  leader: ['Meneur', 'Coordination : portée 5.'],
  salvager: ['Débrouille', 'Récupère deux salves.'],
  runner: ['Lancé', '+1 M s’il démarre sans Nexus, loin des ennemis.'],
  grit: ['Tenace', 'Une fois par match, survit à 1 PV.'],
  link: ['Liaison', 'Surcadence : portée 4.'],
};

// clé, nom, coût, limite, M, PV, FOR, AGI, TEC, ARM, tags, actions propres, passif, rôle
const F = (id, name, short, species, color, accent, motto, coach, rows, start) => ({
  id, name, short, species, color, accent, motto, coach, start,
  units: rows.map(([key, n, cost, limit, m, hp, f, a, t, ar, tag, acts, pas, role]) =>
    ({ key: id + '_' + key, look: key, name: n, cost, limit, m, hp, f, a, t, ar, tag, acts: acts ? acts.split(' ') : [], pas, role, species, fac: id, nocarry: tag.includes('!') })),
});
export const FACTIONS = [
  F('hal', 'Haleurs du Dock 17', 'HALEURS', 'human', '#f28a1e', '#ffd08a', 'La cargaison passe. Toujours.', { agg: .9, pass: 1.25, risk: 1 }, [
    ['mano', 'Manœuvre', 50, 12, 6, 7, 2, 3, 2, 0, 'ligne', 'patch', 'none', 'Tient la ligne et protège le budget.'],
    ['rivet', 'Riveteur', 85, 6, 5, 9, 3, 3, 3, 1, 'ligne', 'rivet', 'steady', 'Écran principal, tir d’ouverture.'],
    ['estaf', 'Estafette', 90, 2, 7, 7, 2, 4, 4, 0, 'coureur', 'focus', 'receiver', 'Meilleur porteur, fragile sans escorte.'],
    ['chef', 'Cheffe de quai', 120, 1, 5, 10, 3, 3, 4, 1, 'leader', 'order rivet', 'leader', 'Fiabilise la passe décisive.'],
    ['ancre', 'Batteur d’ancre', 130, 1, 4, 10, 3, 2, 4, 1, 'lourd', 'bolter', 'steady', 'Verrouille un couloir de tir.'],
    ['demol', 'Démolisseuse', 105, 2, 5, 10, 4, 2, 3, 1, 'spécialiste', 'scatter', 'grip', 'Ouvre une cage au contact.'],
    ['toubib', 'Toubib', 95, 1, 6, 8, 2, 3, 4, 0, 'spécialiste', 'heal rivet', 'medic', 'Garde l’escorte debout.'],
    ['treuil', 'Treuilliste', 100, 1, 5, 9, 2, 3, 5, 1, 'spécialiste', 'sentry repair', 'medic', 'Pose une position de tir.'],
    ['vigie', 'Vigie', 100, 1, 6, 8, 2, 4, 4, 0, 'spécialiste', 'scan rivet', 'spotter', 'Dissipe les voiles.'],
  ], 'estaf chef ancre demol toubib rivet rivet rivet mano mano'),
  F('nac', 'Banc de Nacre', 'NACRE', 'nacre', '#2fd6c3', '#f6d9ff', 'La marée ne négocie pas.', { agg: 1.15, pass: .8, risk: 1.1 }, [
    ['pagure', 'Pagure', 70, 12, 6, 9, 3, 3, 1, 1, 'ligne', 'sweep', 'pack', 'Polyvalent, garde un couloir.'],
    ['gammare', 'Gammare', 75, 4, 7, 7, 3, 5, 1, 0, 'coureur', 'leap', 'agile', 'Contourne et récupère.'],
    ['cuirasse', 'Cuirassine', 105, 4, 5, 11, 4, 3, 1, 1, 'ligne', 'grab', 'pack', 'Gagne les duels de ligne.'],
    ['murex', 'Murex', 105, 2, 6, 9, 4, 4, 1, 0, 'spécialiste', 'pounce', 'stalker', 'Bondit sur les cibles isolées.'],
    ['conide', 'Conide', 110, 2, 5, 8, 2, 3, 3, 0, 'spécialiste', 'brine', 'brinepool', 'Force le porteur à dévier.'],
    ['squille', 'Squille', 110, 2, 6, 9, 3, 5, 1, 0, 'spécialiste', 'leap', 'interceptor', 'Vole les passes trop longues.'],
    ['tourteau', 'Tourteau', 160, 1, 4, 14, 5, 2, 1, 2, 'lourd', 'bellow', 'braced', 'Verrouille un accès.'],
    ['limule', 'Limule bélier', 170, 1, 4, 15, 6, 1, 0, 2, 'lourd !', 'charge', 'grip', 'Charge ; ne porte jamais le Nexus.'],
  ], 'tourteau cuirasse cuirasse murex conide squille gammare gammare pagure pagure'),
  F('ard', 'Ordre des Ardéens', 'ARDÉENS', 'ardean', '#e8c04a', '#7fe3ff', 'Un geste, une vérité.', { agg: 1.1, pass: 1, risk: .9 }, [
    ['novice', 'Novice', 70, 12, 6, 9, 3, 3, 2, 1, 'ligne', 'duel veil', 'none', 'Équilibre un effectif d’élite.'],
    ['lige', 'Plume-lige', 105, 6, 5, 11, 4, 3, 3, 1, 'ligne', 'ray veil', 'steady', 'Pivot entre contact et tir.'],
    ['courlis', 'Courlis', 95, 2, 7, 8, 3, 4, 4, 0, 'coureur', 'leap veil', 'lightveil', 'Porteur technique mobile.'],
    ['glaive', 'Glaiviste', 115, 2, 5, 11, 4, 3, 3, 1, 'spécialiste', 'glaive veil', 'grip', 'Contrôle à deux cases.'],
    ['oiseleur', 'Oiseleur', 110, 2, 5, 10, 3, 3, 4, 1, 'spécialiste', 'net veil', 'nettech', 'Entrave au moment critique.'],
    ['chakram', 'Lanceuse de chakram', 120, 1, 5, 10, 3, 3, 5, 1, 'spécialiste', 'chakram veil', 'chakramtech', 'Punit derrière les caisses.'],
    ['archer', 'Archer solaire', 105, 2, 6, 9, 3, 4, 4, 0, 'spécialiste', 'sunbow veil', 'ranger', 'Tir long et fiable.'],
    ['casoar', 'Casoar', 150, 1, 4, 13, 5, 2, 3, 2, 'lourd', 'bellow', 'braced', 'Brise les lignes.'],
    ['heron', 'Grand Héron', 155, 1, 5, 12, 4, 3, 4, 1, 'leader', 'duel order balm', 'ritual', 'Ouvre les duels décisifs.'],
  ], 'heron lige lige courlis glaive oiseleur novice novice novice novice'),
  F('syn', 'Synode de Porcelaine', 'SYNODE', 'auto', '#8aa7ff', '#ffffff', 'Le résultat est déjà calculé.', { agg: .85, pass: 1.1, risk: .8 }, [
    ['serf', 'Serf', 65, 12, 5, 9, 3, 2, 3, 1, 'ligne', '', 'bodyguard', 'Encaisse pour ses voisins.'],
    ['courrier', 'Courrier', 95, 2, 7, 7, 2, 4, 4, 0, 'coureur', 'focus', 'hands', 'Transporte sans trembler.'],
    ['arbitre', 'Arbitre', 90, 4, 5, 10, 3, 3, 3, 1, 'ligne', 'baton', 'steady', 'Ralentit les percées.'],
    ['tisseur', 'Tisseur d’arc', 110, 2, 5, 9, 2, 3, 4, 1, 'spécialiste', 'arc', 'ranger', 'Appui voltaïque.'],
    ['soudeur', 'Soudeur', 95, 1, 5, 9, 2, 3, 4, 1, 'spécialiste', 'repair', 'medic', 'Remet la ligne en état.'],
    ['muraille', 'Muraille', 105, 2, 4, 11, 4, 1, 3, 2, 'spécialiste', 'barrier', 'braced', 'Redessine le terrain.'],
    ['regulateur', 'Régulatrice', 130, 1, 5, 10, 3, 3, 5, 1, 'leader', 'overclock order', 'link', 'Accélère le collectif.'],
    ['presse', 'Presse', 155, 1, 4, 14, 5, 1, 2, 2, 'lourd', 'piston', 'grip', 'Déplace la mêlée.'],
  ], 'presse regulateur courrier tisseur arbitre arbitre muraille serf serf serf'),
  F('keel', 'Bagne de Black Keel', 'BAGNE', 'human', '#d8344a', '#ffe14d', 'Personne ne sort seul.', { agg: 1.2, pass: .9, risk: 1.25 }, [
    ['forcat', 'Forçat', 55, 12, 6, 8, 3, 3, 1, 0, 'ligne', '', 'grit', 'Refuse de tomber.'],
    ['passeur', 'Passe-muraille', 85, 2, 7, 7, 2, 5, 3, 0, 'coureur', 'focus', 'agile', 'Glisse entre les marqueurs.'],
    ['cogneur', 'Cogneur', 95, 4, 5, 11, 4, 3, 1, 1, 'ligne', 'grab', 'grip', 'Bloque et plaque.'],
    ['ferraille', 'Ferrailleuse', 95, 2, 5, 9, 3, 3, 3, 1, 'spécialiste', 'scatter salvage', 'salvager', 'Fait durer ses munitions.'],
    ['fumiste', 'Fumiste', 80, 1, 6, 8, 2, 4, 3, 0, 'spécialiste', 'smoke patch', 'none', 'Couvre la course.'],
    ['collet', 'Braconnier', 95, 2, 6, 8, 2, 4, 4, 0, 'spécialiste', 'trap', 'hands', 'Piège les couloirs.'],
    ['meneuse', 'Meneuse', 125, 1, 6, 10, 3, 4, 4, 0, 'leader', 'order duel', 'leader', 'Tient la bande ensemble.'],
    ['colosse', 'Colosse', 150, 1, 4, 14, 6, 1, 1, 1, 'lourd', 'maul', 'grit', 'Un coup, une décision.'],
  ], 'colosse meneuse passeur passeur cogneur cogneur ferraille collet forcat forcat'),
  F('myc', 'Mycélium Kessler', 'MYCÉLIUM', 'fungus', '#b06bff', '#c8ff6b', 'Tout ce qui tombe nourrit.', { agg: 1, pass: .85, risk: .95 }, [
    ['spore', 'Sporelin', 60, 12, 5, 9, 3, 2, 2, 0, 'ligne', 'regrow', 'none', 'Repousse et reste en ligne.'],
    ['filandre', 'Filandre', 90, 2, 7, 8, 2, 4, 3, 0, 'coureur', 'leap', 'runner', 'S’étire vers le Nexus.'],
    ['lieur', 'Lieur', 105, 2, 5, 9, 2, 3, 4, 0, 'spécialiste', 'hyphae regrow', 'nettech', 'Entrave à distance.'],
    ['amanite', 'Amanite', 110, 2, 5, 9, 3, 3, 3, 0, 'spécialiste', 'brine regrow', 'none', 'Projette un suc caustique.'],
    ['bolet', 'Bolet', 100, 4, 5, 12, 4, 2, 1, 1, 'ligne', 'sweep', 'braced', 'Pied large, difficile à bouger.'],
    ['morille', 'Morille', 105, 2, 6, 9, 4, 4, 1, 0, 'spécialiste', 'pounce', 'stalker', 'Surgit sur les isolés.'],
    ['mere', 'Mère-lamelle', 135, 1, 5, 12, 3, 2, 5, 0, 'leader', 'order regrow', 'leader', 'Pense pour le réseau.'],
    ['polypore', 'Polypore', 155, 1, 4, 16, 5, 1, 1, 2, 'lourd', 'bellow regrow', 'braced', 'Mur vivant.'],
  ], 'polypore mere filandre filandre lieur amanite bolet spore spore spore'),
];
export const FAC = Object.fromEntries(FACTIONS.map(f => [f.id, f]));
export const UNITS = Object.fromEntries(FACTIONS.flatMap(f => f.units).map(u => [u.key, u]));

// Demi-terrain gauche (x 0..11) ; l'autre moitié est la rotation à 180°.
// '.' libre, 'o' couverture basse, '#' massif opaque.
const half = rows => {
  const g = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = x < 12 ? rows[y][x] : rows[H - 1 - y][W - 1 - x];
    g.push(c === '#' ? 2 : c === 'o' ? 1 : 0);
  }
  return g;
};
const e = '............';
export const ARENAS = [
  { id: 'dock', name: 'Dock 17', place: 'Quai de fret, delta de Sarn', biome: 'port', hour: 21.2, weather: 'rain', ground: '#39434d', line: '#ffb347', wall: '#c4622d', land: '#1a2530', fog: '#1b2a38',
    text: 'Trois axes, massifs de cargaison au centre, pluie portuaire.',
    grid: half([e, e, '........oo..', e, e, '..........##', '..........##', e, e, '.........o..', '.........o..', e, e, e]) },
  { id: 'khepri', name: 'Fonderie Khepri', place: 'Caldeira industrielle', biome: 'volcano', hour: 18.6, weather: 'ember', ground: '#3b302c', line: '#ff6a2b', wall: '#6b4a3c', land: '#241713', fog: '#4a2318',
    text: 'Fours alignés, braises dans le vent. Aucun danger actif en ligue.',
    grid: half([e, e, '.......##...', e, '...........o', '...........o', e, e, '........o...', '........o...', e, '.........##.', e, e]) },
  { id: 'meridian', name: 'Réservoir Meridian', place: 'Barrage de haute mer', biome: 'sea', hour: 12.5, weather: 'storm', ground: '#46545a', line: '#7fe3ff', wall: '#4c7f8c', land: '#1c3b46', fog: '#51656e',
    text: 'Ponts larges sous l’orage, vannes fixes.',
    grid: half([e, e, e, '........#...', '........#...', e, '...........o', '...........o', e, '........#...', '........#...', e, e, e]) },
  { id: 'canopy', name: 'Canopée Basse', place: 'Forêt géante d’Ourse', biome: 'forest', hour: 7.1, weather: 'mist', ground: '#4a4a35', line: '#d8ff8a', wall: '#5b4630', land: '#24402a', fog: '#8ea68e',
    text: 'Racines basses, aube brumeuse, lucioles.',
    grid: half([e, '.........o..', '.........oo.', e, e, '........#...', e, '...........#', e, e, '.........oo.', '..........o.', e, e]) },
  { id: 'salt', name: 'Terrasses de Sel', place: 'Désert blanc de Maar', biome: 'desert', hour: 17.6, weather: 'sand', ground: '#a58a6c', line: '#5b2f1c', wall: '#d3b592', land: '#b89468', fog: '#d9a873',
    text: 'Piliers de sel et vent de sable rasant.',
    grid: half([e, e, '........#...', e, '...........#', e, '.........o..', '.........o..', e, '...........#', e, '........#...', e, e]) },
  { id: 'cryo', name: 'Bassin Cryogénique', place: 'Calotte de Veyr', biome: 'ice', hour: 0.4, weather: 'snow', ground: '#6e8496', line: '#d7f4ff', wall: '#8fc4dc', land: '#a9c2d3', fog: '#26405a',
    text: 'Neige, aurores et machines gelées. Sol non glissant.',
    grid: half([e, e, '.......oo...', e, '..........#.', '..........#.', e, e, '..........#.', '..........#.', e, '.......oo...', e, e]) },
];
export const ARENA = Object.fromEntries(ARENAS.map(a => [a.id, a]));
export const WEATHERS = { clear: 'Dégagé', rain: 'Pluie', storm: 'Orage', snow: 'Neige', sand: 'Vent de sable', ember: 'Braises', mist: 'Brume' };
