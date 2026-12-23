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
  exit: A('ÉVACUER', 1, 'exit', { self: 1, d: 'Quitte le terrain par le sas adverse.' }),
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
export const EQUIP = {
  boots: { name: 'Bottes scellées', slot: 'def', cost: 20, d: 'Annule le premier dégât caustique de chaque round.' },
  plate: { name: 'Brassards', slot: 'def', cost: 30, d: 'Retire 1 dégât à la première mêlée reçue de chaque round.' },
  kit: { name: 'Trousse', slot: 'util', cost: 20, act: 'patch', ch: 1, d: 'Un bandage, ou un soin de plus pour un soignant.' },
  net: { name: 'Charge de filet', slot: 'util', cost: 30, act: 'net', ch: 1, d: 'Un filet à usage unique.' },
  probe: { name: 'Balise', slot: 'util', cost: 15, act: 'scan', ch: 1, d: 'Un balayage contre les voiles.' },
  cell: { name: 'Module de froid', slot: 'util', cost: 25, only: 'ardean', d: 'Énergie maximale +1.' },
};
export const COMMON = ['move', 'sprint', 'disengage', 'stand', 'release', 'pickup', 'secure', 'handoff', 'pass', 'score', 'exit', 'strike', 'push', 'down', 'guard'];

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
  F('hal', 'Haleurs du Dock 17', 'HALEURS', 'human', '#f28a1e', '#ffd08a', 'La cargaison passe. Toujours.', { agg: 1.15, pass: 1.25, risk: 1.1 }, [
    ['mano', 'Manœuvre', 55, 12, 6, 8, 3, 3, 2, 0, 'ligne', 'patch', 'none', 'Tient la ligne et protège le budget.'],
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
    ['pagure', 'Pagure', 70, 12, 6, 8, 3, 3, 1, 1, 'ligne', 'sweep', 'none', 'Polyvalent, garde un couloir.'],
    ['gammare', 'Gammare', 75, 4, 7, 6, 3, 4, 1, 0, 'coureur', 'leap', 'agile', 'Contourne et récupère.'],
    ['cuirasse', 'Cuirassine', 105, 4, 5, 11, 4, 3, 1, 1, 'ligne', 'grab', 'pack', 'Gagne les duels de ligne.'],
    ['murex', 'Murex', 105, 2, 6, 9, 4, 4, 1, 0, 'spécialiste', 'pounce', 'stalker', 'Bondit sur les cibles isolées.'],
    ['conide', 'Conide', 110, 2, 5, 8, 2, 3, 3, 0, 'spécialiste', 'brine', 'brinepool', 'Force le porteur à dévier.'],
    ['squille', 'Squille', 110, 2, 6, 9, 3, 5, 1, 0, 'spécialiste', 'leap', 'interceptor', 'Vole les passes trop longues.'],
    ['tourteau', 'Tourteau', 160, 1, 4, 14, 5, 2, 1, 2, 'lourd', 'bellow', 'braced', 'Verrouille un accès.'],
    ['limule', 'Limule bélier', 170, 1, 4, 15, 6, 1, 0, 2, 'lourd !', 'charge', 'grip', 'Charge ; ne porte jamais le Nexus.'],
  ], 'tourteau cuirasse murex conide squille gammare gammare pagure pagure pagure'),
  F('ard', 'Ordre des Ardéens', 'ARDÉENS', 'ardean', '#e8c04a', '#7fe3ff', 'Un geste, une vérité.', { agg: 1.2, pass: 1, risk: 1.1 }, [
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
  F('syn', 'Synode de Porcelaine', 'SYNODE', 'auto', '#8aa7ff', '#ffffff', 'Le résultat est déjà calculé.', { agg: 1.15, pass: 1.1, risk: 1.05 }, [
    ['serf', 'Serf', 65, 12, 5, 10, 3, 2, 3, 1, 'ligne', '', 'bodyguard', 'Encaisse pour ses voisins.'],
    ['courrier', 'Courrier', 95, 2, 7, 8, 3, 4, 4, 0, 'coureur', 'focus', 'hands', 'Transporte sans trembler.'],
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
  F('con', 'Consortium Vale', 'CONSORTIUM', 'human', '#5fd0ff', '#ffffff', 'Votre avis nous intéresse.', { agg: 1.2, pass: 1.1, risk: 1.1 }, [
    ['agent', 'Agent de zone', 60, 12, 6, 9, 3, 3, 2, 0, 'ligne', 'baton', 'none', 'Tient le périmètre à la férule.'],
    ['convoyeur', 'Convoyeur', 95, 2, 7, 8, 3, 4, 4, 0, 'coureur', 'focus', 'hands', 'Récupère les actifs.'],
    ['confineur', 'Confineuse', 100, 2, 5, 9, 2, 3, 4, 1, 'spécialiste', 'net', 'nettech', 'Immobilise à distance.'],
    ['laborantin', 'Laborantin', 95, 1, 6, 8, 2, 3, 5, 0, 'spécialiste', 'heal scan', 'medic', 'Soigne et détecte.'],
    ['bouclier', 'Porte-bouclier', 150, 1, 4, 14, 5, 2, 2, 2, 'lourd', 'piston', 'bodyguard', 'Avance derrière deux centimètres d’acier.'],
    ['directrice', 'Directrice de contrat', 125, 1, 6, 10, 3, 3, 5, 0, 'leader', 'order rivet', 'leader', 'Fait respecter les clauses.'],
  ], 'bouclier directrice convoyeur convoyeur confineur confineur laborantin agent agent agent'),
  F('bri', 'Vol Brisé', 'VOL BRISÉ', 'ardean', '#e0455a', '#ff9a5f', 'Nous avons gardé les plumes.', { agg: 1.3, pass: .8, risk: 1.3 }, [
    ['freux', 'Freux', 75, 12, 6, 9, 3, 3, 2, 1, 'ligne', 'duel veil', 'grit', 'Paria endurci.'],
    ['milan', 'Milan noir', 105, 2, 7, 9, 3, 5, 3, 0, 'coureur', 'leap veil', 'stalker', 'Frappe avant d’être vu.'],
    ['tendeur', 'Tendeur', 100, 2, 6, 9, 3, 4, 4, 0, 'spécialiste', 'trap veil', 'lightveil', 'Sème des collets sur la route.'],
    ['ecorcheur', 'Pie-grièche', 120, 2, 5, 11, 4, 3, 3, 1, 'spécialiste', 'glaive veil', 'grip', 'Tient l’allonge.'],
    ['gypaete', 'Gypaète', 160, 1, 5, 12, 5, 3, 3, 1, 'leader lourd', 'duel ray', 'ritual', 'Chef et masse du Vol, à lui seul.'],
  ], 'gypaete milan tendeur tendeur ecorcheur freux freux freux freux freux'),
  F('sou', 'Souche Zéro', 'SOUCHE ZÉRO', 'nacre', '#ff4f7b', '#ffd0dc', 'Échantillon non conforme.', { agg: 1.25, pass: .7, risk: 1.2 }, [
    ['eclat', 'Éclat', 70, 12, 6, 8, 3, 4, 1, 0, 'ligne', 'sweep', 'agile', 'Cristal vif, fragile.'],
    ['aiguille', 'Aiguille', 85, 4, 7, 7, 3, 5, 1, 0, 'coureur', 'leap', 'runner', 'Traverse les lignes.'],
    ['oursin', 'Oursin', 110, 2, 5, 9, 2, 3, 4, 0, 'spécialiste', 'brine', 'ranger', 'Tire ses piquants dissous.'],
    ['geode', 'Géode', 150, 1, 4, 14, 5, 1, 1, 2, 'lourd', 'grab', 'braced', 'Paroi creuse qui marche.'],
    ['prisme', 'Prisme-mère', 140, 1, 6, 11, 4, 4, 3, 0, 'leader', 'pounce order', 'leader', 'Réfracte la volonté du groupe.'],
  ], 'geode prisme aiguille aiguille oursin oursin eclat eclat eclat eclat'),
];
// Légendes : une au maximum, réservées aux Chroniques. Créations originales du Circuit Noir.
const L = (fac, look, name, cost, m, hp, f, a, t, ar, tag, acts, pas, role) => ({ key: fac + '_L' + look, look, name, cost, limit: 1, m, hp, f, a, t, ar, tag: 'star ' + tag, acts: acts.split(' '), pas, role, species: FACTIONS.find(x => x.id === fac).species, fac, nocarry: false, star: true });
export const STARS = [
  L('hal', 'demol', 'Oda Grue-Sept', 190, 4, 16, 6, 2, 3, 2, 'lourd', 'piston scatter', 'grip', 'Conduit un exosquelette de quai volé.'),
  L('hal', 'vigie', 'Capitaine Ismaël Renn', 175, 6, 11, 3, 4, 5, 1, '', 'rivet order scan', 'receiver', 'Seul rescapé du convoi 88.'),
  L('nac', 'squille', 'La Gifle', 180, 7, 11, 4, 6, 1, 0, '', 'leap pounce', 'interceptor', 'Vingt-six capsules volées en une saison.'),
  L('ard', 'courlis', 'Porte-Cendre', 195, 6, 12, 4, 5, 4, 1, '', 'glaive leap veil', 'stalker', 'Banni deux fois, revenu trois.'),
  L('ard', 'heron', 'L’Aïeule aux Mille Pas', 200, 5, 13, 4, 4, 5, 1, '', 'ray duel balm veil', 'cooling', 'Elle a écrit les règles du défi.'),
  L('syn', 'courrier', 'Unité 0', 180, 7, 10, 3, 5, 5, 0, '', 'focus overclock', 'hands', 'Le premier automate à avoir refusé.'),
  L('keel', 'cogneur', 'Marteau Solal', 190, 5, 15, 6, 3, 1, 1, '', 'maul grab', 'grit', 'A tenu la porte du Bloc 9 quatre heures.'),
  L('keel', 'meneuse', 'Nera Vale, jeune', 185, 7, 10, 3, 5, 5, 0, '', 'order smoke duel', 'agile', 'Avant le fauteuil, elle courait.'),
  L('myc', 'mere', 'Première Lamelle', 185, 5, 15, 3, 2, 6, 0, '', 'order hyphae regrow', 'nettech', 'Le réseau se souvient par elle.'),
  L('con', 'confineur', 'Elias Voss', 175, 6, 10, 2, 3, 6, 1, '', 'net repair sentry', 'medic', 'Ingénieur du confinement, et de sa ruine.'),
  L('bri', 'milan', 'Nuit-de-Verre', 195, 7, 11, 4, 6, 3, 0, '', 'sunbow leap veil', 'lightveil', 'Personne ne l’a vue perdre.'),
  L('sou', 'prisme', 'Spécimen X-17', 200, 6, 15, 5, 5, 2, 1, '', 'pounce sweep', 'brinepool', 'Il apprend entre deux coups.'),
];
export const FAC = Object.fromEntries(FACTIONS.map(f => [f.id, f]));
export const UNITS = Object.fromEntries([...FACTIONS.flatMap(f => f.units), ...STARS].map(u => [u.key, u]));

// Demi-terrain gauche (x 0..11) ; l'autre moitié est la rotation à 180°.
// '.' libre, 'o' couverture basse, '#' massif opaque.
// Couches : '=' rampe, '^' passerelle ; 'x' hors du terrain court.
const half = rows => {
  const g = [], lv = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = x < 12 ? rows[y][x] : rows[H - 1 - y][W - 1 - x];
    g.push(c === '#' ? 2 : c === 'o' ? 1 : c === 'x' ? 3 : 0); lv.push(c === '^' ? 2 : c === '=' ? 1 : 0);
  }
  if (lv.some(Boolean)) g.lv = lv;
  return g;
};
const e = '............', X = 'xxx.........';
/** Terrain du mode express : 18 cases de long, le même pour toutes les arènes. */
export const EXPRESS_GRID = half([X, X, X, 'xxx.......o.', X, 'xxx.......##', X, X, X, X, 'xxx.......o.', X, X, X]);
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
  { id: 'colony', name: 'Colonie sous quarantaine', place: 'Rue centrale de Port-Veyle', biome: 'port', props: 'cells', hour: 5.6, weather: 'mist', ground: '#4a4f45', line: '#ffe14d', wall: '#7c8a5a', land: '#2a3226', fog: '#8a9678',
    text: 'Une rue, deux rangées de sas ouverts, brouillard de décontamination.',
    grid: half([e, e, '........##..', '........##..', e, e, '..........o.', '..........o.', e, e, '........##..', '........##..', e, e]) },
  { id: 'ziggurat', name: 'Pyramide d’épreuve', place: 'Hauts plateaux de Maar', biome: 'desert', hour: 19.2, weather: 'clear', ground: '#8d7358', line: '#ffd27a', wall: '#b88a5a', land: '#a87b50', fog: '#c98a5e',
    text: 'Deux terrasses hautes dominent le couloir central. Rampes ouvertes à tous ; le Nexus reste au sol.',
    grid: half([e, e, '.........=^^', '.........=^^', e, '...........#', e, e, '...........#', e, '.........=^^', '.........=^^', e, e]) },
  { id: 'chapel', name: 'Chapelle de résine', place: 'Nef noyée du Haut-Bassin', biome: 'cavern', hour: 1.5, weather: 'mist', ground: '#3a3340', line: '#ffb46b', wall: '#7a5238', land: '#1d1822', fog: '#3a2438',
    text: 'Piliers d’ambre et colonnes suintantes. Résine fixe en ligue.',
    grid: half([e, '.........#..', e, e, '........#...', e, '..........o.', '..........o.', e, '........#...', e, e, '.........#..', e]) },
  { id: 'ring', name: 'Anneau orbital', place: 'Orbite basse de Sarn', biome: 'orbit', hour: 0, weather: 'clear', ground: '#39424e', line: '#7fb8ff', wall: '#7f8ea0', land: '#0c1118', fog: '#05070c',
    text: 'La planète tourne sous les verrières. Gravité normale, pas de dépression.',
    grid: half([e, e, '..........oo', e, '........##..', e, e, e, e, '........##..', e, '..........oo', e, e]) },
  { id: 'prison', name: 'Prison Black Keel', place: 'Cour du Bloc 9', biome: 'volcano', hour: 2.5, weather: 'rain', ground: '#363a40', line: '#d8344a', wall: '#5c2e33', land: '#1c1719', fog: '#2a1a1f',
    text: 'Deux passerelles de garde barrent la cour. On les contourne par les flancs, ou on les franchit par les rampes.',
    grid: half([e, e, e, '........=^^=', e, e, '..........#.', '..........#.', e, e, '........=^^=', e, e, e]) },
  { id: 'ossuary', name: 'Ossuaire de l’Ordre', place: 'Crypte solaire des Ardéens', biome: 'cavern', hour: 16, weather: 'sand', ground: '#6e6350', line: '#7fe3ff', wall: '#c9b48a', land: '#3a3326', fog: '#7a6a4e',
    text: 'Colonnes, trophées et deux balcons face à face.',
    grid: half(['.........=^^', e, e, '........#...', e, '..........o.', e, e, '..........o.', e, '........#...', e, e, '.........=^^']) },
];
export const ARENA = Object.fromEntries(ARENAS.map(a => [a.id, a]));
export const WEATHERS = { clear: 'Dégagé', rain: 'Pluie', storm: 'Orage', snow: 'Neige', sand: 'Vent de sable', ember: 'Braises', mist: 'Brume' };
