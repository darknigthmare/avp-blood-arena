// Récit original du Circuit Noir : trois campagnes, contrats secondaires, décisions, Chroniques.
import { FAC, UNITS, STARS } from './data.js';
import { starter, goalList } from './engine.js';

const m = (act, name, foe, arena, hour, weather, lv, scn, text, when) => ({ act, name, foe, arena, hour, weather, lv, scn, text, when });
const k = (at, name, foe, arena, scn, pay, text) => ({ at, name, foe, arena, scn, pay, lv: at > 7 ? 2 : at > 3 ? 1 : 0, text });
const long = { halves: 1, len: 8, recv: 0 }, brief = { halves: 1, len: 6, recv: 0 };
// when : effet d'une décision passée. mom = Élan de départ, foeOut = réservistes adverses en moins, foeMom = Élan adverse, scn = ajustement.
export const CAMPAIGNS = {
  black: {
    name: 'Circuit Noir', who: 'Les équipages', facs: ['hal', 'keel', 'con'], hub: 'ship', money: 'crédits', place: 'Le Tardigrade, transport reconverti',
    pitch: 'Votre transport est saisi à Sarn. La dette se rembourse en matchs. Payez-la, retournez-la, ou rachetez-la.',
    zones: { inf: ['Infirmerie', 'Deux unités de plus partent avec une trousse.'], arm: ['Armurerie', 'Deux unités de plus portent des brassards.'], tac: ['Salle tactique', '+1 Élan au coup d’envoi.'], rec: ['Quartiers', 'Un remplaçant de plus, deux au maximum ; au niveau 3, le meneur devient Tenace.'] },
    missions: [
      m(1, 'Première dette', 'keel', 'dock', 21, 'rain', 0, { goal: [['play']] }, 'Nera Vale, l’organisatrice, rachète votre dette contre un match. Terminez-le, quel que soit le score : elle veut voir comment vous tombez.'),
      m(1, 'Fret vivant', 'hal', 'colony', 6.4, 'mist', 0, { ...long, goal: [['goals', 1]] }, 'Une capsule à sortir de la quarantaine avant le jour. Il y a des noms dedans : la liste des équipages retenus.'),
      m(1, 'Point de rupture', 'syn', 'meridian', 13, 'storm', 0, { ...long, relays: [[15, 5], [15, 8]], goal: [['relay', 2], ['goals', 1]] }, 'Le Synode a verrouillé le but. Elias Voss, ingénieur du confinement, vous glisse un plan : deux relais, puis la voie est libre.'),
      m(1, 'Champion local', 'myc', 'canopy', 7, 'mist', 1, { goal: [['win']] }, 'Le Mycélium n’a jamais perdu ici. Son Polypore est lent et ne lâche rien ; son porteur, si.'),
      m(2, 'Faux contrat', 'con', 'prison', 20, 'rain', 1, { ...brief, cage: [14, 6], goal: [['free']] }, 'Le sponsor n’existe pas. Votre mécanicien, lui, est bien dans la cage au milieu de la cour. Brisez-la.', { sponsor: { foeOut: 2, note: 'Vale a retenu une partie des gardes : votre signature a servi.' } }),
      m(2, 'Laboratoire silencieux', 'sou', 'cryo', 1, 'snow', 1, { ...long, data: [[11, 3], [12, 10], [15, 6], [17, 10]], goal: [['data', 3]] }, 'Quatre archives dans la neige, un lot de spécimens qui ne figure sur aucun inventaire. Ramassez trois disques en marchant dessus.'),
      m(2, 'Jugement de l’Ordre', 'ard', 'ziggurat', 17.8, 'clear', 1, { target: true, goal: [['target'], ['goals', 1]] }, 'Les Ardéens acceptent d’entendre votre témoignage. Il se prononce en deux temps : abattre leur Grand Héron, puis déposer sous ses yeux.'),
      m(2, 'Brèche', 'keel', 'khepri', 23, 'ember', 1, { halves: 1, len: 9, recv: 0, hold: 3, reinf: [2, 4], goal: [['exit', 3]] }, 'Le bagne se soulève. Le sas ne s’ouvre qu’au quatrième round. Tenez, puis faites sortir trois des vôtres par le but adverse.', { medic: { mom: 1, note: 'Les blessés soignés après le quai vous ouvrent un couloir.' } }),
      m(3, 'Adversaires d’hier', 'hal', 'salt', 12, 'sand', 2, { goal: [['goals', 1], ['alive', 5]] }, 'Les Haleurs veulent sortir aussi. Montrez un dépôt aux caméras et gardez cinq unités debout : le convoi aura besoin de bras.'),
      m(3, 'L’arène se ferme', 'syn', 'ring', 0, 'clear', 2, { ...long, haz: true, goal: [['goals', 1]] }, 'Vale coupe les sorties et rallume les pièges. Les dalles brillent un round avant de brûler. Un seul dépôt ouvre le sas de secours.'),
      m(3, 'Dette de sang', 'bri', 'canopy', 19.6, 'rain', 2, { target: true, goal: [['target']] }, 'Porte-Cendre a menti, ou son Vol l’a repris. Trouvez leur Gypaète et finissez-en.', { leak: { foeMom: 1, note: 'Vos fuites l’ont prévenu : le Vol joue avec un Élan d’avance.' } }),
      m(3, 'Dernière diffusion', 'sou', 'dock', 23.5, 'storm', 2, { beastAt: 3, goal: [['win'], ['goals', 1]] }, 'Tout le Circuit regarde. Au troisième round, Vale lâche le colosse des docks. Après ce match, la dette appartient à celui qui tient l’antenne.'),
    ],
    side: [k(1, 'Livraison de nuit', 'keel', 'dock', { ...brief, goal: [['goals', 1]] }, 60, 'Un dépôt, six rounds, aucune question.'), k(2, 'Assurance vie', 'hal', 'meridian', { goal: [['alive', 6]] }, 70, 'L’assureur paie si six unités restent debout.'), k(4, 'Inventaire', 'syn', 'colony', { ...brief, data: [[12, 3], [12, 10], [15, 6]], goal: [['data', 2]] }, 70, 'Deux disques, avant l’auditeur.'), k(6, 'Nuisibles', 'myc', 'khepri', { ...long, swarm: true, goal: [['goals', 1]] }, 80, 'La fonderie grouille. Livrez quand même.'), k(8, 'Ligne coupée', 'con', 'prison', { ...long, relays: [[15, 5]], goal: [['relay', 1]] }, 80, 'Un relais espion au milieu de la cour.'), k(10, 'Vieille ferraille', 'keel', 'salt', { ...long, beastAt: 2, goal: [['beast']] }, 110, 'Une machine de chantier refuse de s’éteindre.')],
    events: [
      { at: 2, who: 'Nera Vale', text: 'Vale propose un contrat de sponsor : 80 crédits tout de suite, votre nom sur ses affiches.', opts: [['Signer', { cash: 80, flag: 'sponsor' }, 'Votre visage est partout. Vale vous doit un service.'], ['Refuser', { cash: 20 }, 'L’équipage se cotise. Personne ne vous doit rien.']] },
      { at: 5, who: 'Un forçat blessé', text: 'Un adversaire du premier match attend devant le sas, la jambe ouverte. Le soigner coûte 40 crédits.', opts: [['Le soigner', { cash: -40, flag: 'medic' }, 'Il repart sans un mot. Le bagne a de la mémoire.'], ['Fermer le sas', {}, 'Il est encore là quand vous décollez.']] },
      { at: 8, who: 'Elias Voss', text: 'Voss veut publier tout de suite la liste des spécimens. Cela rapportera, et cela préviendra tout le monde.', opts: [['Publier', { cash: 90, flag: 'leak' }, 'Onze rédactions reprennent la liste. Le Vol Brisé la lit aussi.'], ['Attendre la finale', { mom: 1, flag: 'patience' }, 'Voss chiffre les disques et vous confie la clé.']] },
    ],
    ends: [['Évacuer', 'Vous échangez l’antenne contre des sauf-conduits. Le convoi quitte Sarn avant l’aube, toutes équipes mêlées. Le Circuit survivra sans vous ; vous aussi, sans lui.'], ['Diffuser', 'Les dossiers de Voss passent en clair pendant onze minutes. Les sponsors nient, puis tombent. Les arènes s’éteignent une à une, sauf celles que les équipes décident de garder.'], ['Racheter', 'Vous gardez la dette, l’antenne et le fauteuil de Vale. La saison suivante est annoncée le soir même. Personne ne vous applaudit, tout le monde regarde.']],
  },
  vow: {
    name: 'Les Épreuves du Vol', who: 'Les Ardéens', facs: ['ard', 'bri'], hub: 'aerie', money: 'prestige', place: 'L’Aire de Maar, au-dessus des sables',
    pitch: 'Quelqu’un a vendu les défis de l’Ordre au Circuit. Remontez la piste, épreuve après épreuve, sans devenir ce que vous chassez.',
    zones: { inf: ['Fontaine', 'Deux unités de plus partent avec une trousse.'], arm: ['Forge solaire', 'Deux unités de plus portent des brassards.'], tac: ['Cercle des défis', '+1 Élan au coup d’envoi.'], rec: ['Perchoirs', 'Un remplaçant de plus, deux au maximum ; au niveau 3, le meneur devient Tenace.'] },
    missions: [
      m(1, 'Le gant', 'keel', 'prison', 18, 'rain', 0, { goal: [['kos', 1]] }, 'On a jeté votre gant dans la cour d’un bagne. Relevez-le : un adversaire hors combat, et ils sauront que l’Ordre a répondu.'),
      m(1, 'Marcher sur les toits', 'hal', 'ziggurat', 9, 'clear', 0, { ...brief, data: [[11, 2], [12, 11], [15, 6]], goal: [['data', 3]] }, 'Trois sceaux de l’Ordre servent de décor à une arène. Deux sont sur les terrasses. Reprenez-les.'),
      m(1, 'Gibier de foire', 'nac', 'meridian', 15, 'storm', 0, { target: true, goal: [['target']] }, 'Le Banc de Nacre exhibe son Limule comme un trophée. Il sait se défendre : c’est donc une chasse, pas une exécution.'),
      m(1, 'Sans un mot', 'syn', 'cryo', 3, 'snow', 1, { goal: [['win'], ['concede', 0]] }, 'Le Synode doute de votre honneur. Gagnez sans encaisser un seul dépôt.'),
      m(2, 'La plume noire', 'bri', 'canopy', 5.8, 'mist', 1, { ...long, goal: [['goals', 1], ['kos', 1]] }, 'Le Vol Brisé laisse des plumes aux arbres pour qu’on le suive. Suivez-le.', { mercy: { foeOut: 2, note: 'Le Freux épargné a convaincu deux des siens de rester au nid.' } }),
      m(2, 'Cage ouverte', 'con', 'colony', 22, 'rain', 1, { ...brief, cage: [14, 7], goal: [['free']] }, 'Une novice de l’Ordre est exposée en vitrine. Le Consortium parle de résidence. Brisez la vitre.'),
      m(2, 'Le duel des balcons', 'bri', 'ossuary', 16.5, 'sand', 1, { target: true, goal: [['target'], ['goals', 1]] }, 'Porte-Cendre vous attend dans la crypte où vous avez tous deux prêté serment. Abattez son champion, puis déposez au pied des morts.'),
      m(2, 'Tenir la marche', 'myc', 'chapel', 1, 'mist', 1, { halves: 1, len: 9, recv: 0, hold: 3, reinf: [2, 3, 5], goal: [['exit', 3]] }, 'La nef respire. La sortie s’ouvre au quatrième round, et le mycélium envoie du monde jusque-là. Quatre des vôtres doivent passer.'),
      m(3, 'Bête de concours', 'keel', 'khepri', 23, 'ember', 2, { ...long, beastAt: 1, goal: [['beast']] }, 'Le bagne a dressé un colosse et l’appelle champion. L’Ordre a un mot plus ancien pour ce qui ne choisit pas de combattre : libération.', { forge: { mom: 1, note: 'Les lames reforgées chantent avant le combat.' } }),
      m(3, 'Le sable se souvient', 'hal', 'salt', 17, 'sand', 2, { ...long, relays: [[15, 4], [15, 9]], goal: [['relay', 2]] }, 'Deux relais transmettent vos défis aux parieurs. Coupez-les, et l’Ordre redeviendra muet.'),
      m(3, 'Le vendeur', 'con', 'ring', 0, 'clear', 2, { haz: true, target: true, goal: [['target']] }, 'La Directrice de contrat a acheté vos rites à quelqu’un de votre propre Aire. Elle a piégé le sol. Elle parlera après.'),
      m(3, 'La dernière épreuve', 'bri', 'ziggurat', 19.4, 'clear', 2, { goal: [['win'], ['kos', 2]] }, 'Porte-Cendre n’a jamais vendu l’Ordre : il l’a quitté pour ne pas le voir faire. Il vous offre un dernier match, à la règle ancienne.'),
    ],
    side: [k(1, 'Leçon publique', 'keel', 'dock', { ...brief, goal: [['kos', 1]] }, 60, 'Un forçat insulte l’Ordre sur tous les écrans.'), k(2, 'Vol de nuit', 'syn', 'meridian', { ...brief, goal: [['goals', 1]] }, 60, 'Un dépôt en silence.'), k(4, 'Plumes au vent', 'bri', 'salt', { ...brief, data: [[12, 3], [12, 11], [16, 7]], goal: [['data', 3]] }, 70, 'Trois plumes d’un ami, à ramener avant la tempête.'), k(6, 'Nid infesté', 'myc', 'canopy', { ...long, swarm: true, goal: [['kos', 2]] }, 80, 'Les rampants ont pris l’arbre-mère.'), k(8, 'Parole tenue', 'hal', 'dock', { goal: [['concede', 1], ['alive', 5]] }, 80, 'Vous avez promis au vieux docker de protéger son quai.'), k(10, 'Le lourd', 'sou', 'chapel', { ...long, target: true, goal: [['target']] }, 100, 'La Géode a brisé trois novices.')],
    events: [
      { at: 2, who: 'Un Freux capturé', text: 'Un éclaireur du Vol Brisé est à votre merci, désarmé.', opts: [['Le relâcher', { cash: 30, flag: 'mercy' }, 'Il laisse une plume sur la rambarde.'], ['Le livrer à l’Ordre', { cash: 70 }, 'Les anciens notent votre zèle.']] },
      { at: 6, who: 'La forgeronne', text: 'Elle veut refondre les trophées de l’Aire en lames. Vous y perdrez du prestige.', opts: [['Fondre les trophées', { cash: -40, flag: 'forge' }, 'La salle est vide. Les lames sont légères.'], ['Garder les trophées', { cash: 20 }, 'On vient de loin pour les voir.']] },
      { at: 9, who: 'Porte-Cendre', text: 'Il propose de vous dire qui a vendu les rites, contre une place à votre table.', opts: [['Accepter', { mom: 1, flag: 'table' }, 'Il mange en silence. Puis il donne un nom que vous connaissiez déjà.'], ['Refuser', { cash: 60 }, 'L’Ordre approuve. Trop vite, peut-être.']] },
    ],
    ends: [['Restaurer', 'Les défis redeviennent secrets. On ne filme plus les Ardéens ; on raconte seulement qu’ils sont passés.'], ['Rompre le cercle', 'Vous ouvrez l’Ordre aux bannis. Porte-Cendre reprend sa place, un rang sous la vôtre. Deux anciens s’en vont, douze novices arrivent.'], ['Prendre l’Aire', 'Vous gardez les rites, les relais et les parieurs. Le Vol Brisé et l’Ordre portent désormais les mêmes couleurs : les vôtres.']],
  },
  tide: {
    name: 'La Marée monte', who: 'Le Banc et ses échos', facs: ['nac', 'sou', 'myc'], hub: 'reef', money: 'biomasse', place: 'Le Récif sous Haut-Bassin',
    pitch: 'Un signal émis par le Nexus empêche le Récif de se refermer. Faites-le taire, site après site.',
    zones: { inf: ['Bassin de mue', 'Deux unités de plus partent avec une trousse.'], arm: ['Calcification', 'Deux unités de plus portent des brassards.'], tac: ['Nœud de phéromones', '+1 Élan au coup d’envoi.'], rec: ['Couvain', 'Un remplaçant de plus, deux au maximum ; au niveau 3, le meneur devient Tenace.'] },
    missions: [
      m(1, 'Écho', 'hal', 'meridian', 4, 'rain', 0, { ...brief, goal: [['goals', 1]] }, 'La chose brillante crie. La porter dans leur gueule de lumière la fait taire un instant.'),
      m(1, 'Trouver l’eau', 'keel', 'prison', 1, 'rain', 0, { ...brief, goal: [['exit', 3]] }, 'Murs secs, sol sec. L’odeur du bassin vient de l’autre côté. Trois corps doivent passer.'),
      m(1, 'Le premier silence', 'syn', 'cryo', 12, 'snow', 0, { ...long, relays: [[15, 6]], goal: [['relay', 1]] }, 'Une colonne chante la même note que le cri. Elle casse.'),
      m(1, 'Celui qui est enfermé', 'con', 'colony', 23, 'mist', 1, { ...brief, cage: [14, 7], goal: [['free']] }, 'Un des nôtres, derrière des barres. Il ne sent plus comme nous. Il est à nous quand même.'),
      m(2, 'Nourrir le fond', 'keel', 'khepri', 20, 'ember', 1, { goal: [['kos', 3]] }, 'Le Récif a besoin de matière. Eux en ont.', { graft: { mom: 1, note: 'Les greffes de la Souche font bouger les corps plus vite.' } }),
      m(2, 'Racines contre écume', 'myc', 'canopy', 6, 'mist', 1, { goal: [['win']] }, 'Le réseau des bois a entendu le cri aussi. Il veut le garder.', { pact: { foeOut: 3, note: 'Le réseau n’envoie que ce que le pacte permet.' } }),
      m(2, 'Mémoire des sécheurs', 'con', 'ring', 0, 'clear', 1, { ...long, data: [[12, 3], [11, 10], [15, 7], [15, 5]], goal: [['data', 4]] }, 'Ils gardent notre odeur dans des plaques plates. Toutes les reprendre.'),
      m(2, 'Le jour des lances', 'ard', 'ossuary', 16, 'sand', 1, { halves: 1, len: 9, recv: 1, hold: 3, reinf: [2, 4], goal: [['exit', 3]] }, 'Les oiseaux de métal gardent la sortie. La lumière tournera au quatrième battement.'),
      m(3, 'Celle qui dirige', 'con', 'colony', 21, 'storm', 2, { target: true, swarm: true, goal: [['target']] }, 'Une voix donne les ordres aux barres, aux plaques, aux colonnes. Une seule voix.'),
      m(3, 'La peau de fer', 'hal', 'dock', 2, 'rain', 2, { ...long, beastAt: 1, goal: [['beast']] }, 'Ils ont mis un cri dans une montagne et la montagne marche. La faire tomber.'),
      m(3, 'Le cœur qui crie', 'syn', 'chapel', 1, 'mist', 2, { ...long, relays: [[14, 4], [14, 9], [16, 6]], haz: true, goal: [['relay', 3]] }, 'Trois colonnes ensemble. Le sol brûle là où il brille. Attendre qu’il brille ailleurs.'),
      m(3, 'Marée haute', 'ard', 'meridian', 19, 'storm', 2, { goal: [['win'], ['goals', 1]] }, 'Toutes les équipes que le cri retient encore se tiennent sur le barrage. Après elles, l’eau.'),
    ],
    side: [k(1, 'Curée', 'hal', 'dock', { ...brief, goal: [['kos', 1]] }, 60, 'Un groupe égaré sur le quai.'), k(2, 'Migration', 'syn', 'salt', { ...brief, goal: [['exit', 2]] }, 60, 'Deux corps vers l’humide.'), k(4, 'Goûter la foudre', 'syn', 'meridian', { ...long, relays: [[15, 8]], goal: [['relay', 1]] }, 70, 'Une petite colonne, seule.'), k(6, 'Rivaux rampants', 'myc', 'khepri', { ...long, swarm: true, goal: [['alive', 5]] }, 80, 'D’autres mangeurs. Rester nombreux.'), k(8, 'Reprendre le brillant', 'keel', 'prison', { goal: [['inter'], ['goals', 1]] }, 80, 'Ils tiennent le cri. Le leur prendre.'), k(10, 'Le vieux mâle', 'bri', 'ziggurat', { ...long, target: true, goal: [['target']] }, 110, 'Un grand oiseau rouge chasse les nôtres.')],
    events: [
      { at: 3, who: 'Le libéré', text: 'Celui de la cage porte des cristaux dans la chair. Ils poussent. Ils pourraient pousser chez les autres.', opts: [['Greffer', { cash: -30, flag: 'graft' }, 'Ça fait mal, puis ça va vite.'], ['Isoler', { cash: 30 }, 'Il attend au fond, sans bouger.']] },
      { at: 4, who: 'Le réseau des bois', text: 'Des filaments touchent le bord du Récif. Ils proposent un partage : la racine d’un côté, l’eau de l’autre.', opts: [['Partager', { flag: 'pact' }, 'Une ligne de champignons marque la frontière.'], ['Dévorer', { cash: 70 }, 'C’était bon. Ils s’en souviendront.']] },
      { at: 9, who: 'X-17', text: 'Le spécimen X-17 veut mener la dernière montée.', opts: [['Suivre X-17', { mom: 1, flag: 'x17' }, 'Le Banc avance d’un seul corps.'], ['Le retenir', { cash: 60 }, 'Il plie. Pour l’instant.']] },
    ],
    ends: [['Refermer', 'Le Récif se scelle. Au-dessus, on parle d’une panne. En dessous, plus personne ne crie.'], ['Déborder', 'L’eau prend les quais, puis les arènes. Le Banc ne rend pas ce que la marée a couvert.'], ['Répondre', 'Le Banc garde le Nexus et lui apprend une autre note. Quelque part, très loin, quelque chose répond.']],
  },
};

/** Configuration d'une mission, avec les effets du hub et des décisions. */
export function missionCfg(c, x, seed) {
  const T = CAMPAIGNS[c.id], fx = Object.entries(x.when || {}).filter(([f]) => c.flags[f]).map(([, v]) => v), sum = q => fx.reduce((n, v) => n + (v[q] || 0), 0);
  const roster = campRoster(c), foe = starter(x.foe).slice(0, 10 - sum('foeOut')); // les moins utiles manquent, jamais moins de 7
  if (x.scn.cage) roster.push({ key: FAC[c.fac].units[0].key, name: 'Captif', sk: ['grit'], uid: 99, held: true });
  roster.splice(0, Math.max(0, roster.length - 12)); const h = T.missions.includes(x);
  return { seed, arena: x.arena, ...(h && { weather: x.weather, hour: x.hour }), toss: !x.scn.halves, scn: x.scn, teams: [{ fac: c.fac, roster, mom: c.up.tac + (c.mom || 0) + sum('mom') }, { fac: x.foe, roster: foe, mom: sum('foeMom') }] };
}
const NAMES = 'Ambre Basalte Corail Dune Ébène Feston Givre Hublot Indigo Jaspe Kaolin Limon'.split(' ');
/** Effectif de campagne : les unités tombées manquent la mission suivante, complétées par des secours. */
export function campRoster(c) {
  const base = starter(c.fac), line = FAC[c.fac].units[0].key; for (let i = 0; i < Math.min(2, c.up.rec); i++) base.push({ key: line, name: '', sk: [], uid: 10 + i });
  const out = base.map((r, i) => ({ ...r, name: NAMES[i], uid: i, sk: c.up.rec > 2 && UNITS[r.key].tag.includes('leader') ? ['grit'] : [], eq: [...(i < c.up.inf * 2 ? ['kit'] : []), ...(i < c.up.arm * 2 ? ['plate'] : [])] })).filter(r => !c.hurt.includes(r.uid));
  for (let n = 1; out.length < 7; n++) out.push({ key: line, name: 'Secours ' + n, sk: [], uid: 50 + n }); return out;
}
export const newCamp = (id, fac) => ({ id, fac, step: 0, cash: 40, up: { inf: 0, arm: 0, tac: 0, rec: 0 }, flags: {}, hurt: [], side: [], ev: [], mom: 0, log: [] });
export const pendingEvent = c => { const i = CAMPAIGNS[c.id].events.findIndex((e, i) => c.step >= e.at && !c.ev.includes(i)); return i < 0 ? null : { i, ...CAMPAIGNS[c.id].events[i] }; };
export function decide(c, i, n) { const e = CAMPAIGNS[c.id].events[i], [t, fx, note] = e.opts[n]; if ((fx.cash || 0) + c.cash < 0) return 'Réserves insuffisantes.'; c.cash += fx.cash || 0; c.mom = Math.min(1, c.mom + (fx.mom || 0)); if (fx.flag) c.flags[fx.flag] = true; c.ev.push(i); c.log.push(`${e.who} : ${t.toLowerCase()}. ${note}`); return null; }
export const upCost = (c, z) => 60 * (c.up[z] + 1);
export function upgrade(c, z) { if (c.up[z] >= 3) return 'Niveau maximal.'; if (c.cash < upCost(c, z)) return 'Réserves insuffisantes.'; c.cash -= upCost(c, z); c.up[z]++; return null; }
export function mend(c, uid) { const p = 20; if (c.cash < p) return 'Réserves insuffisantes.'; c.cash -= p; c.hurt = c.hurt.filter(x => x !== uid); return null; }
/** Clôt une mission ; side = indice du contrat secondaire, sinon null. */
export function closeMission(c, s, side) {
  const won = s.winner === 0, T = CAMPAIGNS[c.id]; c.hurt = s.units.filter(u => u.team === 0 && u.out && u.uid < 12).map(u => u.uid);
  if (won) { if (side == null) { c.step++; c.cash += 70; } else { c.side.push(side); c.cash += T.side[side].pay; } } else c.cash += 15; // une défaite ne laisse jamais les mains vides
  return won;
}
export const goalText = scn => goalList(scn).map(g => g.txt).join(', puis ').replace(/, puis ([A-ZÉ])/g, (_, a) => ', puis ' + a.toLowerCase());

// ---------- Chroniques ----------
const S = id => STARS.find(u => u.key === id);
const ch = (star, era, foe, arena, hour, weather, lv, fac, scn, text, carn) => ({ star, name: S(star).name, era, foe, arena, hour, weather, lv, fac, scn, text, carn });
export const CHRONICLES = [
  ch('hal_Ldemol', 'An 12, la grève des quais', 'hal', 'dock', 5, 'rain', 0, 'con', { goal: [['win']] }, 'La grève dure depuis neuf jours. Oda a pris l’exosquelette n° 7 et tient le quai.'),
  ch('keel_Lcogneur', 'An 31, la nuit du Bloc 9', 'keel', 'prison', 2, 'rain', 0, 'con', { ...long, goal: [['goals', 1]] }, 'Quatre heures devant une porte. Vous êtes le premier à la passer.'),
  ch('hal_Lvigie', 'An 88, convoi perdu', 'hal', 'colony', 6, 'mist', 1, 'sou', { ...long, data: [[12, 4], [12, 9], [15, 6]], goal: [['data', 3]] }, 'Ce que Renn n’a jamais écrit dans son rapport : l’autre camp cherchait la même chose.'),
  ch('syn_Lcourrier', 'An 3 du Synode', 'syn', 'cryo', 12, 'clear', 1, 'hal', { target: true, goal: [['target']] }, 'Unité 0 a reçu l’ordre de perdre. Unité 0 a refusé.'),
  ch('nac_Lsquille', 'La saison des vingt-six', 'nac', 'meridian', 14, 'storm', 1, 'syn', { goal: [['win'], ['concede', 0]] }, 'Vingt-cinq vols. Le vingt-sixième était contre vous.'),
  ch('myc_Lmere', 'Avant les arènes', 'myc', 'canopy', 7, 'mist', 1, 'ard', { ...long, relays: [[15, 4], [15, 9]], goal: [['relay', 2]] }, 'Première Lamelle rêvait déjà en réseau. Coupez deux de ses nœuds.'),
  ch('keel_Lmeneuse', 'An 19, avant le fauteuil', 'keel', 'dock', 22, 'rain', 1, 'hal', { goal: [['win']] }, 'Nera Vale court encore, et personne ne connaît son nom.'),
  ch('con_Lconfineur', 'An 40, le laboratoire', 'con', 'ring', 0, 'clear', 1, 'nac', { ...brief, cage: [13, 6], goal: [['free']] }, 'Le premier spécimen de Voss. Il a gardé le badge.'),
  ch('ard_Lcourlis', 'Le premier bannissement', 'ard', 'ossuary', 17, 'sand', 2, 'bri', { target: true, goal: [['target'], ['goals', 1]] }, 'L’Ordre demande à Porte-Cendre d’exécuter la sentence sur son propre Vol.'),
  ch('bri_Lmilan', 'Une nuit sans lune', 'bri', 'salt', 0, 'clear', 2, 'ard', { goal: [['win']] }, 'Nuit-de-Verre n’a jamais perdu. L’archive s’arrête avant la fin.'),
  ch('ard_Lheron', 'La règle ancienne', 'ard', 'ziggurat', 19, 'clear', 2, 'keel', { goal: [['win'], ['kos', 2]] }, 'Mille pas, disait-elle, et pas un de plus. Comptez.'),
  ch('sou_Lprisme', 'An 90, échantillon 17', 'sou', 'chapel', 1, 'mist', 2, 'myc', { ...long, haz: true, goal: [['kos', 3]] }, 'X-17 apprend entre deux coups. Finissez avant qu’il ait compris.'),
];
const withStar = (fac, star) => { const l = starter(fac); return [{ key: star, name: UNITS[star].name, sk: [], uid: 90 }, ...l]; };
export const chronicleCfg = (x, seed) => ({ seed, arena: x.arena, weather: x.weather, hour: x.hour, toss: !x.scn.halves, stars: true, scn: x.scn, teams: [{ fac: x.fac, roster: starter(x.fac) }, { fac: UNITS[x.star].fac, roster: withStar(UNITS[x.star].fac, x.star) }] });
/** Affiche libre des Chroniques : une légende par camp au plus. */
export const legendRoster = (fac, star) => star && UNITS[star]?.fac === fac ? withStar(fac, star) : starter(fac);
