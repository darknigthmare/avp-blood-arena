// Données de la bible « Alien vs Predator : Blood Arena » : équipes, profils, actions, arènes. Fan game non officiel.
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
  rivet: A('Rafale de fusil', 1, 'shoot', { off: 1, range: 6, shot: 1, ch: 3, dmg: 3, d: 'Tir standard au fusil à impulsion.' }),
  bolter: A('Rafale de smartgun', 2, 'shoot', { off: 1, range: 7, shot: 1, ch: 2, dmg: 4, pierce: 1, supp: 1, d: 'Perce 1 armure et supprime.' }),
  scatter: A('Tir de fusil court', 1, 'shoot', { off: 1, range: 3, shot: 1, ch: 3, dmg: 3, close: 10, d: '+10 au contact.' }),
  brine: A('Jet acide', 1, 'shoot', { off: 1, range: 5, shot: 1, ch: 3, dmg: 2, caustic: 1, d: 'Acide : ignore l’armure, laisse une flaque.' }),
  ray: A('Plasma caster', 2, 'shoot', { off: 1, range: 7, shot: 1, en: 2, dmg: 4, pierce: 1, d: 'Perce 1 armure, 2 énergies.' }),
  chakram: A('Smart disc', 1, 'shoot', { off: 1, range: 5, shot: 1, ch: 2, dmg: 3, nocover: 1, d: 'Ignore la couverture partielle.' }),
  sunbow: A('Arc de chasse', 1, 'shoot', { off: 1, range: 6, shot: 1, ch: 3, dmg: 3, d: 'Tir standard.' }),
  // Mêlée spéciale
  glaive: A('Combi-stick', 1, 'strike', { off: 1, range: 2, dmg: 3, d: 'Frappe à deux cases, hors du retour acide.' }),
  baton: A('Bâton incapacitant', 1, 'strike', { off: 1, range: 1, dmg: 2, supp: 1, flat: 1, d: '2 dégâts et suppression.' }),
  maul: A('Frappe de Ravager', 2, 'strike', { off: 1, range: 1, dmg: 6, flat: 1, d: '6 dégâts moins armure.' }),
  sweep: A('Balayage de queue', 1, 'tackle', { off: 1, range: 2, mode: 'down', d: 'Renverse à deux cases.' }),
  grab: A('Immobilisation', 1, 'tackle', { off: 1, range: 1, ch: 2, mode: 'snare', d: 'Entrave au contact.' }),
  piston: A('Percussion industrielle', 1, 'tackle', { off: 1, range: 1, mode: 'push', dmg: 1, d: 'Pousse et inflige 1 dégât direct.' }),
  pounce: A('Bond d’attaque', 2, 'pounce', { off: 1, range: 4, d: 'Bondit près de la cible puis frappe.' }),
  charge: A('Charge lourde', 2, 'charge', { off: 1, range: 5, d: 'Ligne droite de 2 à 4 cases puis poussée de 2.' }),
  // Contrôle
  net: A('Filet', 1, 'snare', { off: 1, range: 4, ch: 2, d: 'Entrave sans dégâts.' }),
  hyphae: A('Entrave de résine', 1, 'snare', { off: 1, range: 3, ch: 2, d: 'Entrave sans dégâts.' }),
  bellow: A('Intimidation', 1, 'bellow', { off: 1, range: 3, ch: 2, d: 'FOR contre AGI : supprime.' }),
  // Soutien
  heal: A('Soin organique', 1, 'heal', { range: 1, ch: 2, hp: 3, on: ['human'], d: 'Rend 3 PV à un humain adjacent.' }),
  repair: A('Réparation', 1, 'heal', { range: 1, ch: 2, hp: 3, on: ['synthetic'], objs: 1, d: 'Rend 3 PV à un synthétique ou une tourelle.' }),
  balm: A('Kit de chasse', 1, 'heal', { range: 1, ch: 2, hp: 3, on: ['yautja'], self: 0, orself: 1, d: 'Rend 3 PV à soi ou à un Yautja adjacent.' }),
  patch: A('Pansement de fortune', 1, 'patch', { self: 1, ch: 1, hp: 2, d: 'Se rend 2 PV.' }),
  regrow: A('Régénération de carapace', 1, 'patch', { self: 1, ch: 1, hp: 2, d: 'Se rend 2 PV.' }),
  scan: A('Détecteur', 1, 'scan', { self: 1, ch: 2, radius: 5, d: 'Annule les camouflages ennemis à 5 cases.' }),
  order: A('Coordination', 1, 'order', { range: 4, d: '+10 au prochain ramassage ou passe d’un allié.' }),
  focus: A('Concentration', 1, 'focus', { self: 1, ch: 2, d: '+10 à sa prochaine passe.' }),
  veil: A('Camouflage', 1, 'veil', { self: 1, en: 2, d: '−15 aux tirs reçus à 3 cases ou plus.' }),
  leap: A('Bond', 1, 'leap', { range: 3, d: 'Remplace le déplacement, franchit les obstacles bas.' }),
  duel: A('Désignation de duel', 1, 'duel', { range: 5, ch: 2, d: '+10 à la prochaine frappe contre la cible.' }),
  overclock: A('Surcadence', 1, 'overclock', { range: 3, ch: 2, d: 'Un synthétique gagne +1 M ce round.' }),
  salvage: A('Récupération', 1, 'salvage', { self: 1, ch: 1, d: 'Récupère une salve.' }),
  smoke: A('Fumigène', 1, 'smoke', { range: 3, ch: 1, d: '−15 aux tirs traversant la zone.' }),
  trap: A('Piège visible', 1, 'deploy', { range: 1, ch: 2, obj: 'trap', max: 2, d: 'Entrave le premier ennemi qui entre.' }),
  barrier: A('Barricade légère', 2, 'deploy', { range: 1, ch: 1, obj: 'barrier', hp: 3, max: 2, d: 'Obstacle bas de 3 PV.' }),
  sentry: A('Sentinelle', 2, 'deploy', { range: 1, ch: 1, obj: 'sentry', hp: 4, max: 1, d: 'Tourelle commandée, 4 PV, 3 salves.' }),
  spawn: A('Libérer un Facehugger', 2, 'spawn', { self: 1, ch: 1, d: 'Un Facehugger apparaît à côté. Scénario seulement.' }),
  hug: A('Commander le Facehugger', 1, 'hug', { range: 99, d: 'Quatre cases, ou une étreinte à 60 % qui entrave.' }),
  dronescan: A('Balayage du drone', 1, 'dronescan', { self: 1, ch: 2, d: 'Le drone révèle les ennemis à 4 cases de lui.' }),
  sentryfire: A('Tir de sentinelle', 1, 'sentryfire', { off: 1, range: 5, shot: 1, dmg: 2, d: 'Tire depuis la tourelle.' }),
};
export const EQUIP = {
  boots: { name: 'Bottes scellées', slot: 'def', cost: 20, d: 'Annule le premier dégât d’acide de chaque round.' },
  plate: { name: 'Brassards', slot: 'def', cost: 30, d: 'Retire 1 dégât à la première mêlée reçue de chaque round.' },
  kit: { name: 'Trousse', slot: 'util', cost: 20, act: 'patch', ch: 1, d: 'Un bandage, ou un soin de plus pour un soignant.' },
  net: { name: 'Charge de filet', slot: 'util', cost: 30, act: 'net', ch: 1, d: 'Un filet à usage unique.' },
  probe: { name: 'Balise', slot: 'util', cost: 15, act: 'scan', ch: 1, d: 'Un balayage contre le camouflage.' },
  drone: { name: 'Commande de drone', slot: 'util', cost: 0, act: 'dronescan', ch: 2, scn: true, d: 'Pilote le drone de la mission.' },
  cell: { name: 'Module énergétique', slot: 'util', cost: 25, only: 'yautja', d: 'Énergie maximale +1.' },
};
export const COMMON = ['move', 'sprint', 'disengage', 'stand', 'release', 'pickup', 'secure', 'handoff', 'pass', 'score', 'exit', 'strike', 'push', 'down', 'guard'];

/** Talents de carrière : [prix ajouté à la valeur d'équipe, condition]. Le passif natif de même nom les exclut. */
export const TALENTS = {
  receiver: [20], hands: [20], agile: [25], braced: [25], medic: [20, u => u.acts.some(a => ['heal', 'balm', 'repair'].includes(a))], cooling: [25, u => u.species === 'yautja'], steady: [20], grip: [25],
  interceptor: [20], stalker: [20], grit: [25],
};
/** Dangers de Carnage, un par arène, annoncés un round avant. */
export const DANGERS = {
  alarm: { at: 'dock', name: 'Alarme de quarantaine', d: 'Une travée sous tension : 2 dégâts et suppression.', form: 'row', dmg: 2, supp: 1, col: '#ffd23a' },
  pour: { at: 'khepri', name: 'Coulée de métal', d: 'Une travée en fusion : 3 dégâts et chute.', form: 'row', dmg: 3, fall: 1, col: '#ff6a1a' },
  steam: { at: 'meridian', name: 'Purge de vapeur', d: 'Une route latérale noyée : 1 dégât, chute et fumée.', form: 'side', dmg: 1, fall: 1, smoke: 1, col: '#dff2ff' },
  lock: { at: 'colony', name: 'Sas qui claque', d: 'Les occupants sont projetés de deux cases vers le bord.', form: 'wall', push: 2, col: '#ffe14d' },
  shift: { at: 'ziggurat', name: 'Cloisons mobiles', d: 'Trois blocs sortent du sol jusqu’au mouvement suivant.', form: 'wall', wall: 1, fall: 1, col: '#ffd27a' },
  stalk: { at: 'canopy', name: 'Prédateur embusqué', d: 'Un tir venu des branches : 3 dégâts autour de la proie visée.', form: 'hunt', dmg: 3, col: '#ff3a3a' },
  growth: { at: 'chapel', name: 'Poussée de résine', d: 'Entrave tout ce qui n’est pas Xénomorphe.', form: 'blast', snare: 'hosts', col: '#ffb46b' },
  breach: { at: 'ring', name: 'Brèche', d: 'L’air s’échappe : la travée est aspirée de deux cases vers le bord.', form: 'row', push: 2, col: '#7fb8ff' },
  riot: { at: 'prison', name: 'Cellules ouvertes', d: 'Chute dans la zone ; un réserviste rejoint chaque camp réduit.', form: 'blast', fall: 1, bench: 1, col: '#d8344a' },
  purge: { at: 'cryo', name: 'Purge cryogénique', d: 'Froid soudain : 1 dégât et entrave.', form: 'blast', dmg: 1, snare: 1, col: '#bfeaff' },
  pact: { at: 'ossuary', name: 'Duel contractuel', d: 'Les deux adversaires les plus proches se doivent un duel : +10 à leur prochaine frappe l’un contre l’autre.', form: 'pair', col: '#7fe3ff' },
  subject: { at: 'salt', name: 'Spécimen libéré', d: 'La cuve éclate : 1 dégât, chute, et un Facehugger s’échappe.', form: 'blast', dmg: 1, fall: 1, larva: 1, col: '#ff5a4a' },
};
/** Nom de l'Élan selon l'espèce. */
export const MOM = { human: 'Discipline', synthetic: 'Discipline', xenomorph: 'Instinct', yautja: 'Honneur' };
export const PASSIVES = {
  none: ['—', 'Aucun passif supplémentaire.'],
  agile: ['Vif', '+10 aux esquives.'],
  hands: ['Mains sûres', '+10 aux ramassages marqués.'],
  receiver: ['Réceptionneur', '+5 à la réception d’une passe.'],
  bodyguard: ['Rempart', 'Encaisse 1 dégât destiné à un allié adjacent (réaction).'],
  steady: ['Inébranlable', 'Ignore la suppression.'],
  braced: ['Ancré', 'Annule une case de la première poussée du round.'],
  spotter: ['Longue-vue', 'Détecteur : rayon 6.'],
  medic: ['Praticien', 'Ses soins rendent 1 PV de plus.'],
  interceptor: ['Rapace', '+10 aux interceptions.'],
  pack: ['Meute', '+5 au soutien de mêlée.'],
  stalker: ['Embuscade', '+10 à la première frappe s’il n’était pas marqué.'],
  brinepool: ['Sang tenace', 'Ses flaques d’acide durent un round de plus.'],
  grip: ['Poigne', '+10 aux plaquages.'],
  lightveil: ['Camouflage économe', 'Le camouflage coûte 1 énergie.'],
  ranger: ['Télémètre', 'Ignore 5 points de malus de distance.'],
  nettech: ['Lanceur', 'Entraves à distance : +1 portée.'],
  chakramtech: ['Équilibre', '+5 au smart disc.'],
  ritual: ['Rituel', 'La désignation de duel donne +15.'],
  cooling: ['Dissipateur', 'Énergie maximale 4.'],
  leader: ['Meneur', 'Coordination : portée 5.'],
  salvager: ['Débrouille', 'Récupère deux salves.'],
  runner: ['Lancé', '+1 M s’il démarre sans Nexus, loin des ennemis.'],
  grit: ['Tenace', 'Une fois par match, survit à 1 PV.'],
  link: ['Liaison', 'Surcadence : portée 4.'],
};

// Bible 02_ROSTERS : clé, nom, coût, limite, M, PV, FOR, AGI, TEC, ARM, tags, actions propres, passif, fonction, écarts (espèce, scénario seul)
const F = (id, name, short, species, color, accent, motto, coach, rows, start, tale) => ({
  id, name, short, species, color, accent, motto, coach, start, tale: tale || start, // tale : adversaire de scénario, hors budget
  units: rows.map(([key, n, cost, limit, m, hp, f, a, t, ar, tag, acts, pas, role, x]) =>
    ({ key: id + '_' + key, look: key, name: n, cost, limit, m, hp, f, a, t, ar, tag, acts: acts ? acts.split(' ') : [], pas, role, species, fac: id, nocarry: tag.includes('!'), ...x })),
});
export const FACTIONS = [
  F('uscm', 'Colonial Marines', 'MARINES', 'human', '#9dbb4e', '#e3f59a', 'On entre à sept, on ressort avec le Nexus.', { agg: 1.15, pass: 2.6, risk: 1.1 }, [
    ['recruit', 'Auxiliaire colonial', 50, 12, 6, 7, 2, 3, 2, 0, 'ligne', 'patch', 'none', 'Occupe une ligne et protège le budget des réserves.'],
    ['rifle', 'Fusilier Colonial Marine', 85, 6, 5, 9, 3, 3, 3, 1, 'ligne', 'rivet', 'steady', 'Écran principal ; tir utile pour ouvrir une route plutôt que tuer au hasard.'],
    ['runner', 'Relayeur de reconnaissance', 90, 2, 7, 7, 2, 4, 4, 0, 'coureur', 'focus', 'receiver', 'Meilleur porteur/passeur humain, vulnérable sans escorte.'],
    ['sergeant', 'Sergent de ligne', 120, 1, 5, 10, 3, 3, 4, 1, 'leader', 'order rivet', 'leader', 'Fiabilise la récupération ou la passe décisive.'],
    ['smartgun', 'Smartgunner', 130, 1, 4, 10, 3, 2, 4, 1, 'lourd', 'bolter', 'steady', 'Contrôle une ligne de tir ; punition lourde mais immobilisante.'],
    ['breacher', 'Breacher', 105, 2, 5, 10, 4, 2, 3, 1, 'spécialiste', 'scatter', 'grip', 'Déloge les marqueurs et ouvre une cage.'],
    ['medic', 'Infirmier de combat', 95, 1, 6, 8, 2, 3, 4, 0, 'spécialiste', 'heal rivet', 'medic', 'Maintient l’escorte debout sans ressusciter les éliminés.'],
    ['engineer', 'Ingénieur de combat', 100, 1, 5, 9, 2, 3, 5, 1, 'spécialiste', 'sentry repair', 'medic', 'Investit deux PA dans une position de tir contrôlée.'],
    ['recon', 'Éclaireur au détecteur', 100, 1, 6, 8, 2, 4, 4, 0, 'spécialiste', 'scan rivet', 'spotter', 'Retire le bonus de camouflage et protège les couloirs.'],
    ['synthetic', 'Synthétique de soutien', 150, 1, 5, 12, 4, 2, 4, 2, 'lourd', 'repair', 'bodyguard', 'Ancre défensive pouvant réparer les supports.', { species: 'synthetic' }],
  ], 'recruit recruit recruit rifle rifle rifle runner sergeant medic smartgun'),
  F('hive', 'Ruche Xénomorphe', 'RUCHE', 'xenomorph', '#35c9b0', '#c9fff2', 'Rien ne crie. Rien ne recule.', { agg: 1.15, pass: .8, risk: 1.1 }, [
    ['drone', 'Drone', 70, 12, 6, 9, 3, 3, 1, 1, 'ligne', 'sweep', 'pack', 'Polyvalent ; garde un couloir et transmet à courte distance.'],
    ['runner', 'Runner', 75, 4, 7, 7, 3, 5, 1, 0, 'coureur', 'leap', 'agile', 'Contourne une défense et intercepte ; portage adapté à sa silhouette quadrupède.'],
    ['warrior', 'Warrior', 105, 4, 5, 11, 4, 3, 1, 1, 'ligne', 'grab', 'pack', 'Maintient le contact et sécurise les duels de ligne.'],
    ['prowler', 'Prowler', 105, 2, 6, 9, 4, 4, 1, 0, 'spécialiste', 'pounce', 'stalker', 'Bond offensif pour toucher une cible mal protégée.'],
    ['spitter', 'Spitter', 110, 2, 5, 8, 2, 3, 3, 0, 'spécialiste', 'brine', 'brinepool', 'Menace à portée limitée, oblige un porteur à changer d’axe.'],
    ['lurker', 'Lurker', 110, 2, 6, 9, 3, 5, 1, 0, 'spécialiste', 'leap', 'interceptor', 'Vole les transmissions trop longues et se replace.'],
    ['praetorian', 'Praetorian', 160, 1, 4, 14, 5, 2, 1, 2, 'lourd', 'bellow', 'braced', 'Tient un accès et encaisse sans courir tout le terrain.'],
    ['crusher', 'Crusher', 170, 1, 4, 15, 6, 1, 0, 2, 'lourd !', 'charge', 'grip', 'Ouvre une ligne par charge ; ne peut pas porter le Nexus.'],
    ['carrier', 'Carrier', 140, 1, 4, 12, 3, 2, 0, 1, 'spécialiste !', 'spawn', 'none', 'Transport de parasites dans les missions de confinement.', { pve: true }],
    ['ravager', 'Ravager', 190, 1, 4, 16, 6, 2, 0, 2, 'lourd !', 'maul', 'braced', 'Menace de mêlée lourde réservée aux missions de laboratoire.', { pve: true }],
  ], 'warrior warrior prowler spitter runner runner drone drone drone drone'),
  F('yautja', 'Clan Yautja', 'YAUTJA', 'yautja', '#e8a23c', '#7fe3ff', 'La proie choisit l’heure. Le clan choisit la proie.', { agg: 1.2, pass: 1, risk: 1.1 }, [
    ['young', 'Young Blood', 70, 12, 6, 9, 3, 3, 2, 1, 'ligne', 'duel veil', 'none', 'Recrue de clan ; équilibre le coût d’un roster d’élite.'],
    ['hunter', 'Hunter', 105, 6, 5, 11, 4, 3, 3, 1, 'ligne', 'ray veil', 'steady', 'Pivot polyvalent, choix entre pression de contact et tir coûteux.'],
    ['scout', 'Scout', 95, 2, 7, 8, 3, 4, 4, 0, 'coureur', 'leap veil', 'lightveil', 'Porteur technique et récupérateur mobile.'],
    ['spear', 'Spécialiste du combi-stick', 115, 2, 5, 11, 4, 3, 3, 1, 'spécialiste', 'glaive veil', 'grip', 'Contrôle à deux cases et frappe hors du retour acide.'],
    ['net', 'Netcaster', 110, 2, 5, 10, 3, 3, 4, 1, 'spécialiste', 'net veil', 'nettech', 'Consomme un PA adverse au moment critique.'],
    ['disc', 'Spécialiste du smart disc', 120, 1, 5, 10, 3, 3, 5, 1, 'spécialiste', 'chakram veil', 'chakramtech', 'Punit la dépendance aux couvertures basses.'],
    ['bow', 'Chasseur à l’arc', 105, 2, 6, 9, 3, 4, 4, 0, 'spécialiste', 'sunbow veil', 'ranger', 'Menace légère et déplacement plus souple que le plasma.'],
    ['berserker', 'Berserker de clan', 150, 1, 4, 13, 5, 2, 3, 2, 'lourd', 'charge veil', 'braced', 'Briseur de ligne qui prend la place de l’unique lourd.'],
    ['elder', 'Elder', 155, 1, 5, 12, 4, 3, 4, 1, 'leader', 'order veil', 'leader', 'Coordonne une équipe sans lui donner des activations supplémentaires.'],
    ['tech', 'Technicien de chasse', 115, 1, 5, 10, 3, 3, 4, 1, 'spécialiste', 'balm veil', 'cooling', 'Maintient un chasseur en état de jouer et gère sa réserve d’énergie.'],
  ], 'elder hunter hunter scout spear net young young young young'),
  F('corp', 'Sécurité d’entreprise', 'ENTREPRISE', 'human', '#5fd0ff', '#ffffff', 'L’actif d’abord.', { agg: 1.2, pass: 2.4, risk: 1.1 }, [
    ['security', 'Agent de sécurité', 75, 8, 5, 9, 3, 3, 3, 1, 'ligne', 'rivet', 'steady', 'Garde les couloirs de récupération.'],
    ['retrieval', 'Récupérateur d’actifs', 90, 3, 6, 8, 2, 4, 4, 1, 'coureur', 'focus', 'hands', 'Ramasse sous pression et sécurise les contrats.'],
    ['handler', 'Opérateur de confinement', 105, 2, 5, 9, 3, 3, 4, 1, 'spécialiste', 'grab', 'grip', 'Isole une menace sans gagner de points de blessure.'],
    ['scientist', 'Technicien de laboratoire', 85, 2, 5, 7, 2, 3, 5, 0, 'spécialiste', 'scan', 'spotter', 'Neutralise les outils adverses par observation.'],
    ['assault_synth', 'Synthétique d’intervention', 160, 1, 4, 14, 5, 2, 4, 2, 'lourd', 'baton', 'braced', 'Blocage lourd au service du transport d’actifs.', { species: 'synthetic' }],
    ['director', 'Superviseur de contrat', 125, 1, 5, 10, 3, 3, 5, 1, 'leader', 'order', 'leader', 'Fiabilise les échanges sans bonus d’argent en match.'],
  ], 'director assault_synth retrieval retrieval handler scientist security security security security'),
  F('bad_blood', 'Chasseurs Bad Blood', 'BAD BLOOD', 'yautja', '#e0455a', '#ff9a5f', 'Le code est mort avec ceux qui y croyaient.', { agg: 1.3, pass: .8, risk: 1.3 }, [
    ['raider', 'Maraudeur', 95, 8, 5, 11, 4, 3, 2, 1, 'ligne', 'duel veil', 'stalker', 'Duel agressif et attaque de cibles isolées.'],
    ['stalker', 'Traqueur dissident', 100, 3, 7, 8, 3, 4, 3, 0, 'coureur', 'leap veil', 'lightveil', 'Flanque et force des couvertures croisées.'],
    ['trapper', 'Poseur de pièges', 110, 2, 5, 10, 3, 3, 4, 1, 'spécialiste', 'trap veil net', 'nettech', 'Prépare une zone de retardement.'],
    ['executioner', 'Exécuteur', 155, 1, 4, 14, 5, 2, 2, 2, 'lourd', 'maul veil', 'grip', 'Menace de contact coûteuse en PA.'],
    ['scavenger', 'Récupérateur de clan', 110, 2, 5, 10, 3, 3, 4, 1, 'spécialiste', 'balm veil', 'cooling', 'Soutien technique d’un groupe peu discipliné.'],
    ['tyrant', 'Chef dissident', 155, 1, 5, 12, 5, 2, 3, 1, 'leader', 'duel veil', 'ritual', 'Un duelliste puissant mais moins bon passeur.'],
  ], 'stalker stalker raider raider raider raider raider raider raider raider', 'tyrant executioner stalker trapper raider raider raider raider raider'),
  F('synthetics', 'Collectif synthétique', 'SYNTHÉTIQUES', 'synthetic', '#8aa7ff', '#ffffff', 'Le résultat est déjà calculé.', { agg: 1.15, pass: 2.4, risk: 1.05 }, [
    ['service', 'Unité de service', 65, 10, 5, 10, 3, 2, 3, 1, 'ligne', 'piston', 'steady', 'Écran bon marché, précis dans ses contraintes.'],
    ['logistics', 'Unité logistique', 90, 3, 6, 9, 3, 3, 5, 1, 'coureur', 'focus', 'receiver', 'Circulation du Nexus calculée.'],
    ['guard', 'Unité de protection', 115, 3, 4, 12, 4, 2, 3, 2, 'spécialiste', 'baton', 'bodyguard', 'Protège une route et intercepte les dégâts.'],
    ['analyst', 'Unité d’analyse', 100, 2, 5, 9, 2, 3, 5, 1, 'spécialiste', 'scan', 'spotter', 'Brise les bonus de camouflage et signale les pièges.'],
    ['siege', 'Unité industrielle lourde', 165, 1, 4, 15, 5, 1, 3, 2, 'lourd', 'barrier', 'braced', 'Construit une défense temporaire sans pouvoir fermer le terrain.'],
    ['overseer', 'Nœud de coordination', 135, 1, 5, 11, 3, 3, 5, 1, 'leader', 'overclock', 'link', 'Distribue de la mobilité, jamais des activations.'],
  ], 'overseer siege logistics logistics guard analyst service service service service'),
  F('penal', 'Ligue pénale', 'PÉNALE', 'human', '#f28a1e', '#ffe14d', 'Personne ne sort seul.', { agg: 1.2, pass: 2, risk: 1.25 }, [
    ['scavenger', 'Récupérateur pénal', 45, 12, 6, 7, 2, 3, 2, 0, 'ligne', 'patch', 'grit', 'Réserve accessible et défense sacrificielle choisie.'],
    ['courier', 'Coursier', 75, 4, 7, 7, 2, 4, 3, 0, 'coureur', 'focus', 'runner', 'Progression rapide tant qu’il n’est pas encerclé.'],
    ['brawler', 'Bagarreur', 80, 4, 5, 10, 4, 2, 1, 1, 'ligne', '', 'grip', 'Ouvre une route sans arme de luxe.'],
    ['saboteur', 'Saboteur', 90, 2, 6, 8, 2, 3, 4, 0, 'spécialiste', 'smoke rivet salvage', 'salvager', 'Cache les lignes de tir mais pas les positions en standard.'],
    ['medic', 'Secouriste de fortune', 80, 2, 5, 8, 2, 3, 3, 0, 'spécialiste', 'heal', 'none', 'Soigne juste assez pour garder un écran.'],
    ['foreman', 'Meneur des condamnés', 110, 1, 5, 10, 3, 3, 3, 1, 'leader', 'order', 'grit', 'Maintient la cohésion sans excellent équipement.'],
  ], 'foreman courier courier brawler brawler brawler saboteur medic scavenger scavenger scavenger scavenger'),
  F('cult', 'Culte du Circuit Noir', 'CULTE', 'human', '#b06bff', '#c8ff6b', 'Elle nous entend déjà.', { agg: 1.2, pass: 2.2, risk: 1.2 }, [
    ['acolyte', 'Acolyte', 50, 12, 5, 8, 2, 3, 2, 0, 'ligne', 'patch', 'grit', 'Écran humain déterminé ; aucune immunité alien gratuite.'],
    ['bearer', 'Porte-offrande', 80, 3, 6, 8, 2, 4, 3, 0, 'coureur', 'focus', 'hands', 'Ramasse et progresse malgré un marquage simple.'],
    ['resin_worker', 'Opérateur de résine', 95, 2, 5, 9, 2, 3, 4, 1, 'spécialiste', 'hyphae', 'nettech', 'Contrôle limité grâce à un équipement de confinement original.'],
    ['zealot', 'Zélote', 90, 3, 5, 10, 4, 2, 2, 0, 'ligne', 'grab', 'grip', 'Menace d’entrave au contact.'],
    ['warden', 'Gardien de confinement', 135, 1, 4, 13, 4, 2, 3, 2, 'lourd', 'barrier', 'braced', 'Porte le matériel qui sépare le culte de ses spécimens.'],
    ['voice', 'Voix du culte', 120, 1, 5, 9, 2, 3, 5, 0, 'leader', 'order', 'leader', 'Organise les porteurs sans commander magiquement une Reine.'],
  ], 'voice warden bearer bearer resin_worker resin_worker zealot zealot acolyte acolyte acolyte acolyte'),
  F('black_lab', 'Laboratoire aberrant', 'LABORATOIRE', 'xenomorph', '#ff4f7b', '#ffd0dc', 'Échantillon non conforme.', { agg: 1.25, pass: .7, risk: 1.2 }, [
    ['red_drone', 'Drone — souche rouge', 85, 8, 6, 10, 3, 3, 1, 1, 'ligne', 'sweep', 'pack', 'Ligne de spécimens sous protocole de scénario.'],
    ['red_runner', 'Runner — souche rouge', 90, 3, 7, 8, 3, 5, 1, 0, 'coureur', 'leap', 'agile', 'Vitesse de récupération dans les règles Carnage.'],
    ['red_warrior', 'Warrior — souche rouge', 120, 3, 5, 12, 4, 3, 1, 1, 'ligne', 'grab', 'pack', 'Contact durable pour une équipe de laboratoire.'],
    ['spined', 'Spécimen épineux', 140, 2, 5, 10, 4, 3, 2, 1, 'spécialiste', 'hyphae', 'brinepool', 'Verrouille une route et prolonge une flaque à sa mort.'],
    ['bulwark', 'Spécimen rempart', 185, 1, 4, 16, 6, 1, 0, 2, 'lourd !', 'charge', 'braced', 'Grosse pression de ligne sans capacité de porter.'],
    ['alpha', 'Alpha expérimental', 170, 1, 5, 13, 5, 3, 2, 1, 'leader', 'bellow', 'pack', 'Oriente la meute par sa présence dans les scénarios.'],
  ], 'alpha red_runner red_runner red_drone red_drone red_drone red_drone red_drone red_drone red_drone', 'alpha bulwark red_runner spined red_warrior red_drone red_drone red_drone'),
];
// Stars de la bible : une au maximum par équipe, réservées aux Chroniques ; `pve` : scénario seulement.
const L = (fac, look, name, cost, m, hp, f, a, t, ar, tag, acts, pas, role, x) => ({ key: fac + '_L' + look, look, name, cost, limit: 1, m, hp, f, a, t, ar, tag: ('star ' + tag).trim(), acts: acts.split(' '), pas, role, species: FACTIONS.find(x => x.id === fac).species, fac, nocarry: tag.includes('!'), star: true, ...x });
export const STARS = [
  L('uscm', 'ripley', 'Ellen Ripley — Power Loader', 240, 3, 18, 6, 2, 4, 2, 'lourd !', 'piston', 'braced', 'Boss allié de scénario ; extraction et duel lourd.', { era: 'Aliens (1986), version Power Loader', pve: true }),
  L('uscm', 'hicks', 'Dwayne Hicks', 175, 5, 11, 3, 4, 4, 1, '', 'scatter order', 'leader', 'Capitaine de défi, défense rapprochée.', { era: 'Aliens (1986)' }),
  L('uscm', 'vasquez', 'Jenette Vasquez', 185, 5, 11, 4, 3, 4, 1, '', 'bolter', 'steady', 'Ancrage de feu à deux PA.', { era: 'Aliens (1986)' }),
  L('uscm', 'bishop', 'Bishop', 150, 5, 10, 2, 3, 5, 1, '', 'repair', 'medic', 'Soutien et interaction de scénario, pas super-soldat.', { era: 'Aliens (1986)', species: 'synthetic' }),
  L('uscm', 'dutch', 'Dutch — 1987', 180, 6, 11, 4, 4, 3, 1, '', 'trap', 'grit', 'Contre-chasse, préparation et survie.', { era: 'Predator (1987), version explicitement séparée de Dutch 2025' }),
  L('uscm', 'harrigan', 'Mike Harrigan', 165, 5, 10, 3, 4, 4, 1, '', 'scatter', 'hands', 'Défi urbain et récupération sous pression.', { era: 'Predator 2 (1990)' }),
  L('yautja', 'jungle', 'Jungle Hunter', 200, 6, 12, 5, 4, 4, 1, '', 'ray veil', 'lightveil', 'Chasse de ligne et camouflage.', { era: 'Predator (1987)' }),
  L('yautja', 'city', 'City Hunter', 200, 6, 12, 4, 4, 5, 1, '', 'chakram veil', 'chakramtech', 'Interception et menace de disque.', { era: 'Predator 2 (1990)' }),
  L('yautja', 'scar', 'Scar', 190, 6, 12, 4, 4, 3, 1, '', 'glaive veil', 'grip', 'Duel d’allonge contre les créatures acides.', { era: 'Alien vs. Predator (2004)' }),
  L('yautja', 'wolf', 'Wolf', 220, 6, 13, 5, 4, 5, 1, '', 'net veil', 'nettech', 'Contrôle précis et missions de nettoyage.', { era: 'Aliens vs. Predator: Requiem (2007)' }),
  L('hive', 'grid', 'Grid', 200, 6, 13, 5, 5, 1, 1, '', 'pounce', 'stalker', 'Duel brutal et attaque sur réception.', { era: 'Alien vs. Predator (2004), individu marqué' }),
  L('hive', 'predalien', 'Predalien', 260, 4, 20, 6, 3, 1, 2, 'lourd !', 'maul', 'braced', 'Boss à phases distinctes, pas reproduction instantanée de joueurs.', { era: 'Aliens vs. Predator: Requiem (2007), version de scénario', pve: true }),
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
  { id: 'canopy', name: 'Canopée de chasse', place: 'Forêt géante d’Ourse', biome: 'forest', hour: 7.1, weather: 'mist', ground: '#4a4a35', line: '#d8ff8a', wall: '#5b4630', land: '#24402a', fog: '#8ea68e',
    text: 'Racines basses, aube brumeuse, lucioles.',
    grid: half([e, '.........o..', '.........oo.', e, e, '........#...', e, '...........#', e, e, '.........oo.', '..........o.', e, e]) },
  { id: 'salt', name: 'Laboratoire rouge', place: 'Serres confinées, désert de Maar', biome: 'desert', props: 'lab', hour: 17.6, weather: 'sand', ground: '#7a6a66', line: '#ff5a4a', wall: '#d9d6cc', land: '#b89468', fog: '#d9a873',
    text: 'Cuves de croissance et paillasses vitrées, tempête de sable au-dehors.',
    grid: half([e, e, '........#...', e, '...........#', e, '.........o..', '.........o..', e, '...........#', e, '........#...', e, e]) },
  { id: 'cryo', name: 'Bassin cryogénique', place: 'Calotte de Veyr', biome: 'ice', hour: 0.4, weather: 'snow', ground: '#6e8496', line: '#d7f4ff', wall: '#8fc4dc', land: '#a9c2d3', fog: '#26405a',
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
  { id: 'ossuary', name: 'Ossuaire du clan', place: 'Crypte des chasseurs', biome: 'cavern', hour: 16, weather: 'sand', ground: '#6e6350', line: '#7fe3ff', wall: '#c9b48a', land: '#3a3326', fog: '#7a6a4e',
    text: 'Colonnes, trophées et deux balcons face à face.',
    grid: half(['.........=^^', e, e, '........#...', e, '..........o.', e, e, '..........o.', e, '........#...', e, e, '.........=^^']) },
];
export const ARENA = Object.fromEntries(ARENAS.map(a => [a.id, a]));
export const WEATHERS = { clear: 'Dégagé', rain: 'Pluie', storm: 'Orage', snow: 'Neige', sand: 'Vent de sable', ember: 'Braises', mist: 'Brume' };
