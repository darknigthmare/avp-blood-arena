// Récit : les trois campagnes de la bible (Black Circuit, Trials of the Hunt, Hive Ascendant), contrats secondaires, décisions, Chroniques.
import { FAC, UNITS, STARS, EQUIP } from './data.js';
import { starter, goalList } from './engine.js';
import { nameFor } from './names.js';

const m = (act, name, foe, arena, hour, weather, lv, scn, text, when) => ({ act, name, foe, arena, hour, weather, lv, scn, text, when });
const k = (at, name, foe, arena, scn, pay, text) => ({ at, name, foe, arena, scn, pay, lv: at > 7 ? 2 : at > 3 ? 1 : 0, text });
const long = { halves: 1, len: 8, recv: 0 }, brief = { halves: 1, len: 6, recv: 0 };
// when : effet d'une décision passée. mom = Élan de départ, foeOut = réservistes adverses en moins, foeMom = Élan adverse, scn = ajustement.
export const CAMPAIGNS = {
  black: {
    name: 'Black Circuit', who: 'Les humains', facs: ['uscm', 'penal', 'corp'], hub: 'ship', money: 'crédits', place: 'Le Tardigrade, transport colonial reconverti',
    pitch: 'Votre transport colonial est saisi, ses occupants avec. Le droit d’extraction se gagne match après match. Sortez les vôtres, diffusez les preuves, ou rachetez le Circuit.',
    zones: { inf: ['Infirmerie', 'Deux unités de plus partent avec une trousse.'], arm: ['Armurerie', 'Deux unités de plus portent des brassards.'], tac: ['Salle tactique', '+1 Élan au coup d’envoi.'], rec: ['Quartiers', 'Un remplaçant de plus, deux au maximum ; au niveau 3, le meneur devient Tenace.'] },
    missions: [
      m(1, 'Première dette', 'penal', 'dock', 21, 'rain', 0, { goal: [['play']] }, 'Nera Vale, l’organisatrice, rachète votre saisie contre un match. Terminez-le, quel que soit le score : elle veut voir comment vous tombez.'),
      m(1, 'Fret vivant', 'uscm', 'colony', 6.4, 'mist', 0, { ...long, len: 10, goal: [['goals', 2]] }, 'Deux capsules à sortir de la quarantaine avant le jour, l’une après l’autre. Une autre escouade de Marines a reçu le même ordre. L’étiquette dit « fret vivant ».'),
      m(1, 'Point de rupture', 'synthetics', 'meridian', 13, 'storm', 0, { ...long, relays: [[15, 5], [15, 8]], goal: [['relay', 2], ['goals', 1]] }, 'Le Collectif synthétique a verrouillé le but. Elias Voss, ingénieur de confinement, vous glisse un plan : deux relais, puis la voie est libre.'),
      m(1, 'Champion local', 'hive', 'canopy', 7, 'mist', 1, { goal: [['win']] }, 'Personne n’a jamais battu la ruche de la Canopée. Ses Warriors ne lâchent rien ; ses Runners portent, et ils sont fragiles. Attention au sang : il brûle.'),
      m(2, 'Faux contrat', 'corp', 'prison', 20, 'rain', 1, { ...brief, cage: [14, 6], goal: [['free']] }, 'Le sponsor n’existe pas. Votre pilote, lui, est bien dans la cage au milieu de la cour. Brisez-la.', { sponsor: { foeOut: 2, note: 'Vale a retenu une partie des gardes : votre signature a servi.' } }),
      m(2, 'Laboratoire silencieux', 'black_lab', 'cryo', 1, 'snow', 1, { ...long, data: [[11, 3], [12, 10], [15, 6], [17, 10]], dark: [[9, 0, 16, 5], [9, 8, 16, 13]], drone: [12, 6], goal: [['data', 3], ['nexus']] }, 'Le courant est coupé. Deux secteurs sont dans le noir : on n’y vise rien au-delà de trois cases, sauf si votre drone a balayé la zone. Ramassez trois disques en marchant dessus, puis repartez avec le Nexus.'),
      m(2, 'Jugement du clan', 'yautja', 'ziggurat', 17.8, 'clear', 1, { target: true, goal: [['target'], ['goals', 1]] }, 'Un clan Yautja accepte de vous juger. Le verdict se prononce en deux temps : vaincre son Elder, puis déposer sous ses yeux.'),
      m(2, 'Brèche', 'hive', 'khepri', 23, 'ember', 1, { halves: 1, len: 9, recv: 0, hold: 3, reinf: [2, 4], goal: [['exit', 3]] }, 'Le confinement de la fonderie a cédé. Le sas ne s’ouvre qu’au quatrième round. Tenez, puis faites sortir trois des vôtres par le but adverse.', { medic: { mom: 1, note: 'Les condamnés soignés après le quai vous ouvrent un couloir.' } }),
      m(3, 'Adversaires d’hier', 'corp', 'salt', 12, 'sand', 1, { ...long, len: 10, cap: 5, ally: true, goal: [['goals', 1], ['pact', 2]] }, 'La Ligue pénale veut sortir aussi. Pas de fusion, pas de chef commun : ils jouent leurs propres coups. Vous montrez un dépôt aux caméras, deux des leurs passent le sas de l’Entreprise. Chacun son but, une seule route.'),
      m(3, 'L’arène se ferme', 'synthetics', 'ring', 0, 'clear', 2, { ...long, haz: true, goal: [['goals', 1]] }, 'Vale coupe les sorties et rallume les pièges. Les dalles brillent un round avant de brûler. Un seul dépôt ouvre le sas de secours.'),
      m(3, 'Dette de sang', 'bad_blood', 'canopy', 19.6, 'rain', 2, { target: true, goal: [['target']] }, 'Les Bad Blood chassent pour le Circuit et portent vos plaques en collier. Trouvez leur chef dissident et finissez-en.', { leak: { foeMom: 1, note: 'Vos fuites les ont prévenus : les Bad Blood jouent avec un Élan d’avance.' } }),
      m(3, 'Dernière diffusion', 'black_lab', 'dock', 23.5, 'storm', 2, { beastAt: 3, goal: [['win'], ['goals', 1]] }, 'Tout le Circuit regarde. Au troisième round, Vale lâche la Reine sur les docks. Après ce match, l’antenne appartient à celui qui est encore debout.'),
    ],
    side: [k(1, 'Livraison de nuit', 'penal', 'dock', { ...brief, goal: [['goals', 1]] }, 60, 'Un dépôt, six rounds, aucune question.'), k(2, 'Assurance vie', 'corp', 'meridian', { goal: [['alive', 6]] }, 70, 'L’assureur paie si six unités restent debout.'), k(4, 'Inventaire', 'synthetics', 'colony', { ...brief, data: [[12, 3], [12, 10], [15, 6]], goal: [['data', 2]] }, 70, 'Deux disques, avant l’auditeur.'), k(6, 'Œufs ouverts', 'cult', 'khepri', { ...long, swarm: true, goal: [['goals', 1]] }, 80, 'Le Culte a laissé éclore des Facehuggers dans la fonderie. Livrez quand même.'), k(8, 'Ligne coupée', 'bad_blood', 'prison', { ...long, relays: [[15, 5]], goal: [['relay', 1]] }, 80, 'Un relais espion au milieu de la cour, gardé par des Bad Blood. Ceux qui en réchapperont ne vous oublieront pas.'), k(10, 'La Reine du convoi', 'penal', 'salt', { ...long, beastAt: 2, goal: [['beast']] }, 110, 'Elle a grandi dans la soute 4. Trente points de vie, deux rangées de mâchoires.')],
    events: [
      { at: 2, who: 'Nera Vale', text: 'Vale propose un contrat de sponsor : 80 crédits tout de suite, votre nom sur ses affiches.', opts: [['Signer', { cash: 80, flag: 'sponsor' }, 'Votre visage est partout. Vale vous doit un service.'], ['Refuser', { cash: 20 }, 'L’escouade se cotise. Personne ne vous doit rien.']] },
      { at: 5, who: 'Un condamné blessé', text: 'Un adversaire du premier match attend devant le sas, la jambe brûlée à l’acide. Le soigner coûte 40 crédits.', opts: [['Le soigner', { cash: -40, flag: 'medic' }, 'Il repart sans un mot. La Ligue pénale a de la mémoire.'], ['Fermer le sas', {}, 'Il est encore là quand vous décollez.']] },
      { at: 8, who: 'Elias Voss', text: 'Voss veut publier tout de suite la liste des spécimens. Cela rapportera, et cela préviendra tout le monde.', opts: [['Publier', { cash: 90, flag: 'leak' }, 'Onze rédactions reprennent la liste. Les Bad Blood la lisent aussi.'], ['Attendre la finale', { mom: 1, flag: 'patience' }, 'Voss chiffre les disques et vous confie la clé.']] },
    ],
    ends: [['Évacuer', 'Vous échangez l’antenne contre des sauf-conduits. Le convoi part avant l’aube, toutes équipes mêlées. Le Circuit survivra sans vous ; vous aussi, sans lui.'], ['Diffuser', 'Les dossiers de Voss passent en clair pendant onze minutes : les œufs, les hôtes, les noms. Les sponsors nient, puis tombent. Les arènes s’éteignent une à une.'], ['Racheter', 'Vous gardez la dette, l’antenne et le fauteuil de Vale. La saison suivante est annoncée le soir même. Personne ne vous applaudit, tout le monde regarde.']],
  },
  vow: {
    name: 'Trials of the Hunt', who: 'Les Yautja', facs: ['yautja', 'bad_blood'], hub: 'clan', money: 'prestige', place: 'L’enclave du clan, sur les plateaux de Maar',
    pitch: 'Quelqu’un a vendu une épreuve sacrée au Circuit. Remontez la piste, trophée après trophée, sans devenir ce que vous chassez.',
    zones: { inf: ['Bassin de soins', 'Deux unités de plus partent avec une trousse.'], arm: ['Forge', 'Deux unités de plus portent des brassards.'], tac: ['Zone d’entraînement', '+1 Élan au coup d’envoi.'], rec: ['Baie de chasse', 'Un remplaçant de plus, deux au maximum ; au niveau 3, l’Elder devient Tenace.'] },
    missions: [
      m(1, 'Première dette', 'penal', 'prison', 18, 'rain', 0, { goal: [['kos', 1]] }, 'Un condamné porte un masque de votre clan en guise de chapeau. Mettez un adversaire hors combat, et ils sauront que le clan a répondu.'),
      m(1, 'Les trois sceaux', 'uscm', 'ziggurat', 9, 'clear', 0, { ...brief, data: [[11, 2], [12, 11], [15, 6]], goal: [['data', 3]] }, 'Trois sceaux du clan servent de décor à une arène gardée par des Marines. Deux sont sur les terrasses. Reprenez-les.'),
      m(1, 'La proie noire', 'hive', 'meridian', 15, 'storm', 0, { target: true, goal: [['target']] }, 'La plus vieille des épreuves : une créature au sang acide, désignée devant tous. Elle sait se défendre ; c’est donc une chasse, pas une exécution.'),
      m(1, 'Champion local', 'synthetics', 'cryo', 3, 'snow', 1, { goal: [['win'], ['concede', 0]] }, 'Les machines n’ont pas de crâne à prendre. Il reste la règle : gagnez sans encaisser un seul dépôt.'),
      m(2, 'La piste Bad Blood', 'bad_blood', 'canopy', 5.8, 'mist', 1, { ...long, goal: [['goals', 1], ['kos', 1]] }, 'Des corps écorchés pendent aux arbres, sans arme à leurs pieds. Les Bad Blood veulent qu’on les suive. Suivez-les.', { mercy: { foeOut: 2, note: 'Le Maraudeur épargné a convaincu deux des siens de rester au camp.' } }),
      m(2, 'Faux contrat', 'corp', 'colony', 22, 'rain', 1, { ...brief, cage: [14, 7], goal: [['free']] }, 'Un Young Blood du clan est exposé en vitrine par l’entreprise. Brisez la vitre.'),
      m(2, 'Jugement du clan', 'bad_blood', 'ossuary', 16.5, 'sand', 1, { target: true, goal: [['target'], ['goals', 1]] }, 'Porte-Cendre vous attend dans l’Ossuaire où vous avez tous deux reçu votre marque. Abattez le chef qu’il sert, puis déposez au pied des morts.'),
      m(2, 'Brèche', 'cult', 'chapel', 1, 'mist', 1, { halves: 1, len: 9, recv: 0, hold: 3, reinf: [2, 3, 5], goal: [['exit', 3]] }, 'Le Culte nourrit la chapelle de résine. La sortie s’ouvre au quatrième round, et les fidèles arrivent jusque-là. Trois des vôtres doivent passer.'),
      m(3, 'La Reine enchaînée', 'penal', 'khepri', 23, 'ember', 2, { ...long, beastAt: 1, goal: [['beast']] }, 'La Ligue pénale tient une Reine au bout de ses chaînes et l’appelle championne. Aucun trophée n’est plus grand. Aucun n’est plus mérité.', { forge: { mom: 1, note: 'Les lames reforgées chantent avant le combat.' } }),
      m(3, 'Le dispositif', 'uscm', 'salt', 17, 'sand', 2, { ...long, relays: [[15, 4], [15, 9]], goal: [['relay', 2]] }, 'Deux relais transmettent vos épreuves aux parieurs. Coupez-les, et la chasse redeviendra muette.'),
      m(3, 'L’arène se ferme', 'corp', 'ring', 0, 'clear', 2, { haz: true, target: true, goal: [['target']] }, 'Le Superviseur a acheté vos rites à quelqu’un de votre propre enclave. Il a piégé le sol. Il parlera après.'),
      m(3, 'Dernière diffusion', 'bad_blood', 'ziggurat', 19.4, 'clear', 2, { beastAt: 7, goal: [['win'], ['kos', 2]] }, 'Porte-Cendre n’a jamais vendu le clan : il l’a quitté pour ne pas le voir faire. Il vous offre un dernier match, à la règle ancienne. En seconde mi-temps, les parieurs ouvrent la fosse de la Reine.'),
    ],
    side: [k(1, 'Leçon publique', 'penal', 'dock', { ...brief, goal: [['kos', 1]] }, 60, 'Un condamné insulte le clan sur tous les écrans.'), k(2, 'Vol de nuit', 'synthetics', 'meridian', { ...brief, goal: [['goals', 1]] }, 60, 'Un dépôt en silence.'), k(4, 'Trois trophées', 'bad_blood', 'salt', { ...brief, len: 8, data: [[12, 3], [12, 11], [16, 7]], goal: [['data', 3]] }, 70, 'Les crânes d’un ami, à ramener avant la tempête.'), k(6, 'Nid infesté', 'cult', 'canopy', { ...long, swarm: true, goal: [['kos', 2]] }, 80, 'Des Facehuggers courent sous les racines. Une bonne leçon pour les jeunes.'), k(8, 'Parole tenue', 'uscm', 'dock', { goal: [['concede', 1], ['alive', 5]] }, 80, 'Un Marine vous a laissé la vie, autrefois. Son quai doit tenir.'), k(10, 'Le rempart', 'black_lab', 'chapel', { ...long, target: true, goal: [['target']] }, 100, 'Le plus gros spécimen rouge a brisé trois Young Bloods.')],
    events: [
      { at: 2, who: 'Un Maraudeur capturé', text: 'Un éclaireur Bad Blood est à votre merci, désarmé.', opts: [['Le relâcher', { cash: 30, flag: 'mercy' }, 'Il laisse sa lame sur la rambarde.'], ['Le livrer au clan', { cash: 70 }, 'Les anciens notent votre zèle.']] },
      { at: 6, who: 'La maîtresse de forge', text: 'Elle veut fondre les trophées de la salle en lames neuves. Vous y perdrez du prestige.', opts: [['Fondre les trophées', { cash: -40, flag: 'forge' }, 'La salle est vide. Les lames sont légères.'], ['Garder les trophées', { cash: 20 }, 'On vient de loin pour les voir.']] },
      { at: 9, who: 'Porte-Cendre', text: 'Il propose de vous dire qui a vendu les rites, contre une place dans votre chasse.', opts: [['Accepter', { mom: 1, flag: 'table' }, 'Il mange en silence. Puis il donne un nom que vous connaissiez déjà.'], ['Refuser', { cash: 60 }, 'Le clan approuve. Trop vite, peut-être.']] },
    ],
    ends: [['Restaurer', 'Les épreuves redeviennent secrètes. On ne filme plus les Yautja ; on raconte seulement qu’ils sont passés.'], ['Rompre le cercle', 'Vous ouvrez le clan aux bannis. Porte-Cendre reprend sa place, un rang sous la vôtre. Deux anciens s’en vont, douze jeunes arrivent.'], ['Prendre l’enclave', 'Vous gardez les rites, les relais et les parieurs. Le clan et les Bad Blood portent désormais la même marque : la vôtre.']],
  },
  tide: {
    name: 'Hive Ascendant', who: 'Les Xénomorphes', facs: ['hive', 'black_lab'], hub: 'nest', money: 'biomasse', place: 'La ruche sous Haut-Bassin',
    pitch: 'Un signal émis par le Nexus tient la ruche en laisse. Ouvrir les cages, prendre les sites, faire tomber ce qui commande.',
    zones: { inf: ['Galeries', 'Deux corps de plus partent avec une trousse.'], arm: ['Réserve de biomasse', 'Deux corps de plus durcissent leur carapace.'], tac: ['Chambre centrale', '+1 Élan au coup d’envoi.'], rec: ['Couveuse', 'Ruche : un Carrier, puis un Ravager. Laboratoire : un corps de plus par niveau, deux au maximum. Au niveau 3, le meneur devient Tenace.'] },
    missions: [
      m(1, 'Écho', 'uscm', 'meridian', 4, 'rain', 0, { ...brief, goal: [['goals', 1]] }, 'La chose brillante crie. La porter dans leur gueule de lumière la fait taire un instant.'),
      m(1, 'Fret vivant', 'penal', 'prison', 1, 'rain', 0, { ...brief, goal: [['exit', 3]] }, 'Murs secs, sol sec. L’odeur du nid vient de l’autre côté. Trois corps doivent passer.'),
      m(1, 'Point de rupture', 'synthetics', 'cryo', 12, 'snow', 0, { ...long, relays: [[15, 6]], goal: [['relay', 1]] }, 'Une colonne chante la même note que le cri. Elle casse.'),
      m(1, 'Celui qui est enfermé', 'corp', 'colony', 23, 'mist', 1, { ...brief, cage: [14, 7], goal: [['free']] }, 'Un des nôtres, derrière des barres. Il ne sent plus comme nous. Il est à nous quand même.'),
      m(2, 'Nourrir la ruche', 'penal', 'khepri', 20, 'ember', 1, { goal: [['kos', 3]] }, 'La ruche a besoin d’hôtes. Eux ont des corps.', { graft: { mom: 1, note: 'Le sang rouge fait bouger les corps plus vite.' } }),
      m(2, 'Ceux qui nous prient', 'cult', 'chapel', 6, 'mist', 1, { goal: [['win']] }, 'Les mous s’agenouillent et nous tendent des chaînes. Ils appellent cela aimer.', { pact: { foeOut: 3, note: 'Les fidèles épargnés se sont écartés.' } }),
      m(2, 'Laboratoire silencieux', 'corp', 'ring', 0, 'clear', 1, { ...long, len: 9, data: [[12, 3], [11, 10], [15, 7], [15, 5]], dark: [[9, 0, 16, 13]], goal: [['data', 4], ['nexus']] }, 'Ils gardent notre odeur dans des plaques plates. Toutes les reprendre, et la chose qui crie. La lumière est morte : eux ne voient pas loin, nous non plus.'),
      m(2, 'Brèche', 'yautja', 'ossuary', 16, 'sand', 1, { halves: 1, len: 9, recv: 1, hold: 3, reinf: [2, 4], goal: [['exit', 3]] }, 'Les chasseurs qu’on ne voit pas gardent la sortie. La lumière tournera au quatrième battement.'),
      m(3, 'Celui qui dirige', 'corp', 'colony', 21, 'storm', 2, { target: true, swarm: true, goal: [['target']] }, 'Une voix donne les ordres aux barres, aux plaques, aux colonnes. Une seule voix. Les œufs sont déjà ouverts.'),
      m(3, 'L’autre Reine', 'black_lab', 'salt', 2, 'clear', 2, { ...long, beastAt: 1, goal: [['beast']] }, 'Ils en ont fait pousser une autre, dans le verre et la lumière rouge. Il ne peut y en avoir qu’une.'),
      m(3, 'Le cœur qui crie', 'synthetics', 'chapel', 1, 'mist', 2, { ...long, relays: [[14, 4], [14, 9], [16, 6]], haz: true, goal: [['relay', 3]] }, 'Trois colonnes ensemble. Le sol brûle là où il brille. Attendre qu’il brille ailleurs.'),
      m(3, 'Dernière diffusion', 'yautja', 'meridian', 19, 'storm', 2, { beastAt: 7, goal: [['win'], ['goals', 1]] }, 'Les derniers chasseurs se tiennent sur le barrage. Une Reine captive monte avec eux au second acte ; elle n’obéit à personne. Après eux, tout le reste.'),
    ],
    side: [k(1, 'Curée', 'uscm', 'dock', { ...brief, goal: [['kos', 1]] }, 60, 'Un groupe égaré sur le quai. Leurs boîtes bipent.'), k(2, 'Migration', 'synthetics', 'salt', { ...brief, goal: [['exit', 2]] }, 60, 'Deux corps vers l’humide.'), k(4, 'Goûter la foudre', 'synthetics', 'meridian', { ...long, relays: [[15, 8]], goal: [['relay', 1]] }, 70, 'Une petite colonne, seule.'), k(6, 'Éclosion', 'penal', 'khepri', { ...long, swarm: true, goal: [['alive', 5]] }, 80, 'Les petits marchent. Rester nombreux.'), k(8, 'Reprendre le brillant', 'uscm', 'prison', { goal: [['inter'], ['goals', 1]] }, 80, 'Ils tiennent le cri. Le leur prendre.'), k(10, 'Le chasseur rouge', 'bad_blood', 'ziggurat', { ...long, target: true, goal: [['target']] }, 110, 'Il porte trois de nos têtes à la ceinture.')],
    events: [
      { at: 3, who: 'Le libéré', text: 'Celui de la cage a la carapace rouge et le sang plus vif. Il pourrait nourrir les autres.', opts: [['Partager son sang', { cash: -30, flag: 'graft' }, 'Ça brûle, puis ça va vite.'], ['L’isoler', { cash: 30 }, 'Il attend au fond, sans bouger.']] },
      { at: 4, who: 'Les agenouillés', text: 'Des mous sans arme entrent dans la galerie et posent leur front au sol.', opts: [['Les laisser vivre', { flag: 'pact' }, 'Ils dessinent la ruche sur les murs.'], ['Les prendre', { cash: 70 }, 'La couveuse est pleine. Les autres s’en souviendront.']] },
      { at: 9, who: 'X-17', text: 'Le spécimen X-17 veut mener la dernière montée.', opts: [['Suivre X-17', { mom: 1, flag: 'x17' }, 'La ruche avance d’un seul corps.'], ['Le retenir', { cash: 60 }, 'Il plie. Pour l’instant.']] },
    ],
    ends: [['Refermer', 'La ruche se scelle. Au-dessus, on parle d’une panne. En dessous, plus rien ne crie.'], ['Déborder', 'La résine prend les quais, puis les arènes. La ruche ne rend pas ce qu’elle a couvert.'], ['Répondre', 'La ruche garde le Nexus et lui apprend une autre note. Quelque part, très loin, une Reine répond.']],
  },
};

/** Le camp qui s'allie dans « Adversaires d'hier » : la Ligue pénale, ou des Marines si vous la dirigez déjà. */
const allies = fac => { const f = fac === 'penal' ? 'uscm' : 'penal'; return { fac: f, roster: (f === 'penal' ? ['foreman', 'saboteur', 'courier', 'brawler'] : ['sergeant', 'runner', 'rifle', 'medic']).map((k, i) => ({ key: `${f}_${k}`, name: nameFor(`${f}_${k}`, i * 5 + 2), sk: [], uid: 100 + i })) }; };
/** Configuration d'une mission, avec les effets du hub et des décisions. */
export function missionCfg(c, x, seed) {
  const T = CAMPAIGNS[c.id], fx = Object.entries(x.when || {}).filter(([f]) => c.flags[f]).map(([, v]) => v), sum = q => fx.reduce((n, v) => n + (v[q] || 0), 0);
  const roster = campRoster(c).slice(0, x.scn.cage ? 11 : 12), foe = rivals(c, x.foe).slice(0, 10 - sum('foeOut')); // les moins utiles manquent, jamais moins de 7
  if (x.scn.cage) roster.push({ key: FAC[c.fac].units[0].key, name: 'Captif', sk: ['grit'], uid: 99, held: true });
  if (x.scn.drone) roster[0] = { ...roster[0], eq: [...(roster[0].eq || []).filter(e => EQUIP[e].slot !== 'util'), 'drone'] };
  const h = T.missions.includes(x);
  return { seed, arena: x.arena, ...(h && { weather: x.weather, hour: x.hour }), toss: !x.scn.halves, scn: x.scn, ...(x.scn.ally && { ally: allies(c.fac) }), teams: [{ fac: c.fac, roster, mom: c.up.tac + (c.mom || 0) + sum('mom') }, { fac: x.foe, roster: foe, mom: sum('foeMom') }] };
}
/** Une équipe déjà affrontée revient avec ses survivants : ses pertes manquent, ceux qui vous ont mis à terre sont devenus Tenaces. */
export const rivals = (c, fac) => { const k = c.foes?.[fac], l = starter(fac, 1).map((r, i) => ({ ...r, uid: i, name: k ? nameFor(r.key, i * 11 + 5) : '', sk: k?.grudge.includes(i) && UNITS[r.key].pas !== 'grit' ? ['grit'] : [] })); if (!k) return l; const spare = l.length - 7, gone = k.out.slice(0, Math.max(0, spare)); return l.filter(r => !gone.includes(r.uid)); };
export const rivalNote = (c, fac) => { const k = c.foes?.[fac]; if (!k) return null; const n = Math.min(k.out.length, starter(fac, 1).length - 7), g = k.grudge.map(i => rivals(c, fac).find(r => r.uid === i)?.name).filter(Boolean); return `Déjà affrontés. ${n ? `${n} des leurs manque${n > 1 ? 'nt' : ''} depuis votre dernière rencontre.` : 'Tous ont survécu.'}${g.length ? ` ${g.join(', ')} se souvien${g.length > 1 ? 'nent' : 't'} de vous.` : ''}`; };
/** Effectif de campagne : les unités tombées manquent la mission suivante, complétées par des secours. */
export function campRoster(c) {
  const base = starter(c.fac, 1), line = FAC[c.fac].units[0].key; const nest = c.fac === 'hive' ? ['hive_carrier', 'hive_ravager'] : [line, line];
  for (let i = 0; i < Math.min(2, c.up.rec); i++) base.splice(-1, base.length > 11 ? 1 : 0, { key: nest[i], name: '', sk: [] }); // la couveuse donne les profils réservés aux scénarios
  const out = base.map((r, i) => ({ ...r, name: nameFor(r.key, i * 7 + 3), uid: i, sk: c.up.rec > 2 && UNITS[r.key].tag.includes('leader') ? ['grit'] : [], eq: [...(i < c.up.inf * 2 ? ['kit'] : []), ...(i < c.up.arm * 2 ? ['plate'] : [])] })).filter(r => !c.hurt.includes(r.uid));
  for (let n = 1; out.length < 7; n++) out.push({ key: line, name: 'Secours ' + n, sk: [], uid: 50 + n }); return out;
}
export const newCamp = (id, fac) => ({ id, fac, step: 0, cash: 40, up: { inf: 0, arm: 0, tac: 0, rec: 0 }, flags: {}, hurt: [], side: [], ev: [], mom: 0, log: [] });
export const pendingEvent = c => { const i = CAMPAIGNS[c.id].events.findIndex((e, i) => c.step >= e.at && !c.ev.includes(i)); return i < 0 ? null : { i, ...CAMPAIGNS[c.id].events[i] }; };
export function decide(c, i, n) { const e = CAMPAIGNS[c.id].events[i], [t, fx, note] = e.opts[n]; if ((fx.cash || 0) + c.cash < 0) return 'Réserves insuffisantes.'; c.cash += fx.cash || 0; c.mom = Math.min(1, c.mom + (fx.mom || 0)); if (fx.flag) c.flags[fx.flag] = true; c.ev.push(i); c.log.push(`${e.who} : ${t.toLowerCase()}. ${note}`); return null; }
/** Ce que les missions ouvrent dans la base ; le second niveau d'une zone demande la Brèche. */
export const gains = (T, i) => [i === 0 && `${T.zones.rec[0]} : première amélioration`, i === 7 && 'Zones de la base : niveaux 2 et 3', ...T.side.filter(x => x.at === i + 1).map(x => `Contrat « ${x.name} »`), ...T.events.filter(e => e.at === i + 1).map(e => `Rencontre : ${e.who}`), i === 11 && 'Choix de fin'].filter(Boolean);
export const upLock = (c, z) => z === 'rec' && c.step < 1 ? 'Ouvert après la première mission.' : c.up[z] >= 1 && c.step < 8 ? 'Niveau suivant après la mission « Brèche ».' : null;
export const upCost = (c, z) => 60 * (c.up[z] + 1);
export function upgrade(c, z) { if (c.up[z] >= 3) return 'Niveau maximal.'; if (upLock(c, z)) return upLock(c, z); if (c.cash < upCost(c, z)) return 'Réserves insuffisantes.'; c.cash -= upCost(c, z); c.up[z]++; return null; }
export function mend(c, uid) { const p = 20; if (c.cash < p) return 'Réserves insuffisantes.'; c.cash -= p; c.hurt = c.hurt.filter(x => x !== uid); return null; }
/** Clôt une mission ; side = indice du contrat secondaire, sinon null. */
export function closeMission(c, s, side) {
  const won = s.winner === 0, T = CAMPAIGNS[c.id]; c.hurt = s.units.filter(u => u.team === 0 && u.out && u.uid < 12).map(u => u.uid);
  const f = s.teams[1].fac, k = (c.foes ||= {})[f] ||= { out: [], grudge: [] }; // rival mémorisé : pertes et rancunes
  for (const u of s.units) if (u.team === 1 && u.uid < 12) { if (u.out && !k.out.includes(u.uid)) k.out.push(u.uid); if (!u.out && (u.kos || u.goals) && !k.grudge.includes(u.uid)) k.grudge.push(u.uid); }
  k.grudge = k.grudge.filter(i => !k.out.includes(i)).slice(-2);
  if (won) { if (side == null) { c.step++; c.cash += 70; } else { c.side.push(side); c.cash += T.side[side].pay; } } else c.cash += 15; // une défaite ne laisse jamais les mains vides
  return won;
}
export const goalText = scn => goalList(scn).map(g => g.txt).join(', puis ').replace(/, puis ([A-ZÉ])/g, (_, a) => ', puis ' + a.toLowerCase());

// ---------- Chroniques ----------
// Défis d'archives non chronologiques : la star est adverse, on la débloque en gagnant. Ripley et le Predalien restent des profils de scénario.
const S = id => STARS.find(u => u.key === id);
const ch = (star, era, foe, arena, hour, weather, lv, fac, scn, text, carn) => ({ star, name: S(star).name, era, foe, arena, hour, weather, lv, fac, scn, text, carn });
export const CHRONICLES = [
  ch('uscm_Lhicks', 'Aliens, 1986 · défi d’extraction', 'uscm', 'colony', 5, 'rain', 0, 'penal', { halves: 1, len: 8, recv: 0, goal: [['exit', 3]] }, 'Hicks garde le dernier sas de la colonie, fusil court contre la hanche. Faites passer trois des vôtres.'),
  ch('uscm_Lbishop', 'Aliens, 1986 · mission de soutien', 'uscm', 'meridian', 13, 'mist', 0, 'synthetics', { ...long, relays: [[15, 6]], goal: [['relay', 1]] }, 'Bishop répare plus vite que vous ne cassez. Coupez le relais avant qu’il ait fini.'),
  ch('uscm_Lvasquez', 'Aliens, 1986', 'uscm', 'dock', 22, 'rain', 1, 'hive', { goal: [['win']] }, 'Vasquez tient le couloir central à elle seule. Les caisses opaques sont vos amies.'),
  ch('uscm_Lripley', 'Aliens, 1986 · Power Loader', 'uscm', 'khepri', 2, 'ember', 2, 'hive', { halves: 1, len: 11, recv: 0, target: true, goal: [['target']] }, 'Dix-huit points de vie, deux pinces et une bonne raison. Elle est lente : tournez autour.'),
  ch('uscm_Ldutch', 'Predator, 1987', 'uscm', 'canopy', 18, 'mist', 1, 'yautja', { len: 7, target: true, goal: [['target']] }, 'Dutch a préparé la jungle toute la nuit. Regardez où vous marchez.'),
  ch('yautja_Ljungle', 'Predator, 1987', 'yautja', 'canopy', 16, 'clear', 1, 'uscm', { goal: [['kos', 2]] }, 'Quelque chose attend dans les arbres. Mettez deux chasseurs hors combat avant la fin.'),
  ch('uscm_Lharrigan', 'Predator 2, 1990', 'uscm', 'prison', 20, 'clear', 1, 'bad_blood', { goal: [['win']] }, 'Harrigan ne recule pas et ramasse tout ce qui tombe.'),
  ch('yautja_Lcity', 'Predator 2, 1990', 'yautja', 'ring', 0, 'clear', 1, 'penal', { ...long, data: [[12, 4], [12, 9], [15, 6]], goal: [['data', 3]] }, 'Le City Hunter collectionne. Reprenez-lui trois pièces sous ses disques.'),
  ch('yautja_Lscar', 'Alien vs. Predator, 2004', 'yautja', 'ziggurat', 19, 'snow', 1, 'hive', { goal: [['win']] }, 'Scar frappe à deux cases, hors de portée de votre sang. Prenez-le par le flanc.'),
  ch('hive_Lgrid', 'Alien vs. Predator, 2004', 'hive', 'ossuary', 17, 'mist', 2, 'yautja', { target: true, goal: [['target'], ['goals', 1]] }, 'Un filet lui a laissé sa marque sur le crâne. Il se souvient de qui l’a lancé.'),
  ch('yautja_Lwolf', 'Aliens vs. Predator: Requiem, 2007 · épreuve de contrôle', 'yautja', 'cryo', 1, 'snow', 2, 'black_lab', { goal: [['win'], ['concede', 0]] }, 'Wolf nettoie. Il ne laisse ni trace, ni témoin, ni dépôt adverse. Faites de même.'),
  ch('hive_Lpredalien', 'Aliens vs. Predator: Requiem, 2007', 'hive', 'chapel', 1, 'rain', 2, 'yautja', { halves: 1, len: 11, recv: 0, haz: true, target: true, goal: [['target']] }, 'Né d’un chasseur. Vingt points de vie, deux d’armure. Il n’a jamais fui.'),
];
// Combats de chef : la Star garde ses valeurs, mais n'a que des recrues autour d'elle, pour que la cible reste prenable
const ESCORT = { uscm_Lripley: 'uscm_recruit', uscm_Ldutch: 'uscm_recruit', hive_Lpredalien: 'hive_drone' };
const withStar = (fac, star, esc) => { const l = starter(fac, 1), n = esc ? UNITS[esc].limit : 0; return [{ key: star, name: UNITS[star].name, sk: [], uid: 90 }, ...l.slice(0, esc ? 6 : 12).map((r, i) => i < n ? { ...r, key: esc, name: UNITS[esc].name } : r)]; };
export const chronicleCfg = (x, seed) => ({ seed, arena: x.arena, weather: x.weather, hour: x.hour, toss: !x.scn.halves, stars: true, scn: x.scn, teams: [{ fac: x.fac, roster: starter(x.fac, 1) }, { fac: UNITS[x.star].fac, roster: withStar(UNITS[x.star].fac, x.star, ESCORT[x.star]) }] });
/** Affiche libre des Chroniques : une Star par camp au plus. */
export const legendRoster = (fac, star) => star && UNITS[star]?.fac === fac ? withStar(fac, star) : starter(fac);
