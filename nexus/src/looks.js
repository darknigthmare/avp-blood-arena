// Vestiaire : tenues et armes alternatives. Données pures, sans effet sur les règles, les jets ni l'empreinte d'un match.
import { UNITS } from './data.js';

/* Une tenue remplace des matières. Clés : skin, scale, chitin, cloth, metal, paint, camo, leather, net, resin, bone, hair, plain (sans grain),
   glow (lumières), dome et sac (Xénomorphes). `steel` : les lames prennent aussi la teinte du métal.
   Valeur : [teinte sombre, teinte claire, { rough, metal, irid, emit, kind }] ; la valeur d'origine choisit entre les deux teintes.
   `add` : pièces en vraie géométrie, dessinées dans models.js. */
const HUMANS = ['uscm'], PREDS = ['yautja', 'bad_blood'], HIVES = ['hive', 'black_lab'];
const cloth = (a, b, c = a, d = b) => ({ cloth: [a, b], camo: [c, d] }), all = (a, b, e, l = ['chitin', 'plain']) => Object.fromEntries(l.map(k => [k, [a, b, e]]));
export const SKINS = {
  // ---------- Colonial Marines ----------
  desert: { name: 'Désert', d: 'Sable, chèche et lunettes de vent.', fac: HUMANS, mat: { ...cloth('#6d5636', '#c9ad7c'), paint: ['#5f4a2c', '#b8975f'], leather: ['#3e2c1a', '#7d5e38'] }, add: 'scarf' },
  arctic: { name: 'Arctique', d: 'Blanc de neige, col fourré, givre sur les plaques.', fac: HUMANS, mat: { ...cloth('#7f8a93', '#c9d1d6'), paint: ['#8c979f', '#cfd7dc', { rough: .6 }], leather: ['#4b5258', '#8d979f'] }, add: 'fur' },
  night: { name: 'Opération de nuit', d: 'Noir mat et lunettes à quatre tubes.', fac: HUMANS, mat: { ...cloth('#0c0e11', '#2a2e35'), paint: ['#101317', '#2c3239', { rough: .75 }], leather: ['#0c0d0e', '#24272a'], metal: ['#0c0e10', '#3a4046', { rough: .5 }] }, add: 'nvg' },
  jungle: { name: 'Jungle', d: 'Verts profonds et filet garni de feuilles.', fac: HUMANS, mat: { ...cloth('#16240f', '#4c6a2c'), paint: ['#1b2b12', '#486128'], leather: ['#2a2412', '#544722'] }, add: 'leaves' },
  parade: { name: 'Grande tenue', d: 'Bleu nuit, épaulettes à franges, médailles et fourragère.', fac: HUMANS, mat: { cloth: ['#0b1226', '#2b3d6b', { kind: 4 }], camo: ['#0b1226', '#22335f', { kind: 4 }], paint: ['#0f1938', '#3c5794', { rough: .3 }], leather: ['#a19d90', '#c4c0b2'] }, add: 'medals' },
  urban: { name: 'Hadley', d: 'Gris urbain, bandes de danger de la colonie.', fac: HUMANS, mat: { ...cloth('#34393e', '#8d959b'), paint: ['#3b4147', '#9aa2a8'], leather: ['#1c1e20', '#4a4e52'] }, add: 'hazard' },
  trophy: { name: 'Tueur de ruche', d: 'Épaulières et collier taillés dans des Xénomorphes abattus.', fac: HUMANS, mat: { ...cloth('#25261f', '#5b5a48'), paint: ['#20241d', '#4c5140'] }, add: 'carapace' },
  crimson: { name: 'Garde rouge', d: 'Laque rouge et noire, plume de cimier.', fac: HUMANS, mat: { ...cloth('#121214', '#33343a'), paint: ['#4a0a0c', '#c02a24', { rough: .22, irid: .12 }], leather: ['#0f0f10', '#2c2c30'] }, add: 'plume' },
  // ---------- Compagnie, pénitenciers, culte, synthétiques ----------
  hazmat: { name: 'Zone contaminée', d: 'Combinaison jaune étanche, masque à double cartouche.', fac: ['corp', 'penal'], mat: { cloth: ['#8d6a08', '#f0c419', { rough: .5 }], camo: ['#8d6a08', '#f0c419'], paint: ['#2c2c2a', '#e8bd1c', { rough: .4 }], leather: ['#1c1c1a', '#3e3e38'] }, add: 'mask' },
  blackops: { name: 'Service discret', d: 'Noir complet, fil rouge Weyland-Yutani.', fac: ['corp'], mat: { cloth: ['#08090b', '#23262c'], paint: ['#0b0d10', '#2a2e35', { rough: .25, irid: .15 }], leather: ['#08090a', '#1e2023'], metal: ['#0a0b0d', '#30343a'], plain: ['#0b0d10', '#2b2f36', { rough: .3 }] }, add: 'redline' },
  gala: { name: 'Conseil d’administration', d: 'Ivoire et or, cape courte.', fac: ['corp'], mat: { cloth: ['#8f8674', '#f3ecdc'], paint: ['#7a5a1c', '#f0e6cf', { rough: .22, irid: .1 }], leather: ['#5a4320', '#c9a24a'], metal: ['#5a4014', '#d8b04e', { rough: .22, metal: .95 }] }, add: 'mantle' },
  furnace: { name: 'Fondeur', d: 'Tablier brûlé, plaques soudées et braises.', fac: ['penal'], mat: { cloth: ['#1d1713', '#5b3d2a'], leather: ['#1a1310', '#54341f'], paint: ['#231a15', '#8a4a22', { rough: .6, metal: .35 }], metal: ['#2a1d16', '#a2592c', { rough: .6 }] }, add: 'weld' },
  jumpsuit: { name: 'Matricule', d: 'Orange de transfert, chaînes aux poignets.', fac: ['penal'], mat: { cloth: ['#7a2f08', '#ee7a22'], leather: ['#5c2407', '#c65f18'], paint: ['#34322e', '#d8d2c4'] }, add: 'chains' },
  monk: { name: 'Frère de Fury 161', d: 'Bure grise, corde et capuche basse.', fac: ['penal'], mat: { cloth: ['#28241f', '#77695a'], leather: ['#241d17', '#5b4a3a'], paint: ['#2a2622', '#6f6252', { rough: .85 }] }, add: 'rope' },
  ivory: { name: 'Procession blanche', d: 'Robes d’ivoire, auréole de doigts d’arachnide.', fac: ['cult'], mat: { cloth: ['#9a8e78', '#efe6d0'], resin: ['#3a1416', '#8a2a2a', { rough: .2 }], bone: ['#2a2522', '#5e544a'] }, add: 'halo' },
  ash: { name: 'Cendre', d: 'Gris brûlé et fissures ardentes.', fac: ['cult'], mat: { cloth: ['#141414', '#4b4a48'], resin: ['#2a0d05', '#ff5a1a', { emit: .5 }], bone: ['#1a1817', '#46403c'], glow: ['#ff5a1a', '#ffb060'] }, add: 'embers' },
  graft: { name: 'Greffé', d: 'La résine a gagné l’épaule et le dos.', fac: ['cult', 'penal'], mat: { cloth: ['#10130f', '#39402f'], leather: ['#0f110e', '#333a2b'], resin: ['#0c1210', '#2f4038', { rough: .12, irid: .5 }] }, add: 'growth' },
  chrome: { name: 'Chrome', d: 'Peau de miroir, joints noirs.', fac: ['synthetics'], mat: { skin: ['#59616a', '#eef3f6', { rough: .1, metal: 1 }], cloth: ['#0d0f12', '#2b3036'], paint: ['#6c747c', '#eef2f5', { rough: .1, metal: 1 }], plain: ['#6c747c', '#eef2f5', { rough: .1, metal: 1 }] } },
  flayed: { name: 'Décarcassé', d: 'Châssis à nu, gaines arrachées, fluide blanc.', fac: ['synthetics'], mat: { cloth: ['#2a2a28', '#6a6a64'], paint: ['#3a3d3c', '#a8aca6', { rough: .5 }] }, add: 'wires' },
  hyperdyne: { name: 'Hyperdyne', d: 'Orange d’usine, marquages de sécurité.', fac: ['synthetics'], mat: { cloth: ['#1a1b1d', '#4a4d50'], paint: ['#7a2c06', '#f0741a', { rough: .3 }], metal: ['#26282b', '#8b9096'], glow: ['#30b8ff', '#a0e4ff'] }, add: 'hazard' },
  // ---------- Yautja ----------
  ancient: { name: 'Ancien', d: 'Bronze patiné, pierre de temple, cape et pointes dorsales.', fac: PREDS, mat: { steel: 1, metal: ['#3c3216', '#c79a45', { rough: .38, metal: .9 }], leather: ['#3a2010', '#8a5a2c'], scale: ['#4b4a3c', '#948f74'], hair: ['#6d695e', '#a8a294'] }, add: 'spines' },
  bones: { name: 'Ossuaire', d: 'Cuirasse de côtes, masque à défenses.', fac: PREDS, mat: { metal: ['#5b4e36', '#e2d5b0', { rough: .6, metal: 0, kind: 11 }], leather: ['#2a1c12', '#5e4128'], scale: ['#4a3f33', '#8b7a62'] }, add: 'ribs' },
  obsidian: { name: 'Obsidienne', d: 'Verre volcanique taillé, éclats tranchants.', fac: PREDS, mat: { steel: 1, metal: ['#07070a', '#24242e', { rough: .07, metal: .25, irid: .55 }], leather: ['#0d0b10', '#2c2632'], scale: ['#232026', '#55505c'], glow: ['#8a3cff', '#cfa0ff'] }, add: 'shards' },
  samurai: { name: 'Samouraï', d: 'Kabuto à croissant, sode lacées et bannière dorsale.', fac: PREDS, mat: { metal: ['#3a0709', '#b3211d', { rough: .2, metal: .15, irid: .1, kind: 6 }], leather: ['#15120f', '#c39a3c'], net: ['#0d0d0f', '#2c2a2a'] }, add: 'kabuto' },
  viking: { name: 'Viking', d: 'Cornes, fourrure de fauve et fer battu.', fac: PREDS, mat: { metal: ['#33363a', '#a6adb2', { rough: .55 }], leather: ['#2e1c0f', '#7a5230'], scale: ['#5d4f44', '#a48f7c'] }, add: 'horns' },
  cryo: { name: 'Cryogénie', d: 'Armure gelée, cristaux aux épaules.', fac: PREDS, mat: { steel: 1, metal: ['#3f7898', '#a9d6ea', { rough: .12, metal: .4, irid: .35 }], leather: ['#24485c', '#6ea3bb'], scale: ['#4c6872', '#9fbcc4'], glow: ['#58d8ff', '#d0f6ff'], hair: ['#2b3f4a', '#6e8d9a'] }, add: 'ice' },
  forge: { name: 'Forge', d: 'Métal noir fendu de lave.', fac: PREDS, mat: { steel: 1, metal: ['#100c0a', '#3c302a', { rough: .6 }], leather: ['#120d0a', '#33241b'], scale: ['#3a2620', '#7a4c3a'], glow: ['#ff4a0a', '#ffb040'] }, add: 'lava' },
  warpaint: { name: 'Peintures de guerre', d: 'Main rouge sur le masque, bandes et plumes.', fac: PREDS, mat: { metal: ['#4a4a44', '#c9c4b2'], leather: ['#4a120c', '#a8321e'], scale: ['#3c3a26', '#7d7a4e'] }, add: 'paint' },
  rust: { name: 'Charognard', d: 'Rouille, chaînes et peau tendue.', fac: ['bad_blood'], mat: { metal: ['#2c150b', '#9a4e24', { rough: .8, metal: .5 }], leather: ['#20140d', '#5a3a26'], scale: ['#3a3328', '#7a6c52'] }, add: 'chains' },
  // ---------- Xénomorphes ----------
  redhive: { name: 'Ruche rouge', d: 'Souche de guerre, carapace sang de bœuf.', fac: ['hive'], mat: { ...all('#2e0709', '#a3322a', { irid: .25 }), dome: ['#5a0f10', '#c03a2a', { irid: .5 }] }, add: 'crestlets' },
  albino: { name: 'Albinos', d: 'Peau de lait, veines roses sous le dôme.', fac: HIVES, mat: { chitin: ['#b3aaa2', '#f3ece4', { rough: .4, irid: .18 }], dome: ['#e2c4c0', '#f6e4e0', { rough: .05, irid: .5 }], plain: ['#6b4a4a', '#c79a98'] }, add: 'veins' },
  amber: { name: 'Ambre', d: 'Fossile vivant, carapace de miel translucide.', fac: HIVES, mat: { chitin: ['#5a2a06', '#e09a2a', { rough: .1, irid: .45 }], dome: ['#b8620c', '#ffc04a', { rough: .03, irid: .7, emit: .12 }], plain: ['#3a1c08', '#a8651a'] } },
  resin: { name: 'Résine', d: 'Encore pris dans les murs du nid.', fac: HIVES, mat: { chitin: ['#0b0f0e', '#3a463f', { rough: .1, irid: .4, kind: 10 }], dome: ['#141a17', '#36443c', { irid: .5 }] }, add: 'strands' },
  frost: { name: 'Givre', d: 'Réveillé dans la glace, dos hérissé de cristaux.', fac: HIVES, mat: { chitin: ['#2f5264', '#c4e4f0', { rough: .2, irid: .4 }], dome: ['#5a9cbc', '#dff6ff', { rough: .04, irid: .7 }], plain: ['#2a4656', '#8fb6c6'] }, add: 'ice' },
  acid: { name: 'Acide', d: 'Le sang affleure : poches et veines lumineuses.', fac: HIVES, mat: { chitin: ['#0c120a', '#33431f', { irid: .3 }], dome: ['#2c3c0a', '#9ad01a', { irid: .5, emit: .16 }], sac: ['#8fd01a', '#d8ff4a', { emit: .5 }] }, add: 'acid' },
  abyss: { name: 'Abysses', d: 'Bleu des grands fonds, points de lumière en ligne.', fac: HIVES, mat: { chitin: ['#040c18', '#1b3f63', { rough: .16, irid: .6 }], dome: ['#0a2440', '#2a7aa8', { rough: .03, irid: .8 }], plain: ['#081626', '#2a5474'] }, add: 'lights' },
  fossil: { name: 'Fossile', d: 'Os et pierre, crêtes effritées.', fac: HIVES, mat: { chitin: ['#4b4334', '#cdbf9c', { rough: .85, irid: 0, kind: 11 }], dome: ['#6d6350', '#d6c8a6', { rough: .7, irid: 0, kind: 11 }], plain: ['#3a3226', '#8c7f62'] }, add: 'crestlets' },
  subject: { name: 'Sujet d’essai', d: 'Collier de contrôle, harnais et tubes du laboratoire.', fac: ['black_lab'], mat: { chitin: ['#17191c', '#5a5f66', { irid: .3 }], dome: ['#22262c', '#6c747e'] }, add: 'collar' },
};

/* Armes. `w` : dessin (models.js). `tail` / `claw` : pièces du corps d'un Xénomorphe. `shot` : effet des tirs. `len` : portée visuelle du coup, 1 = bout du manche. */
export const ARMS = {
  m41a: { name: 'Fusil à impulsion M41A', fac: ['uscm'], w: 'pulse' }, m37: { name: 'Fusil à pompe M37', fac: ['uscm', 'corp'], w: 'pump', shot: 'pellets' }, m240: { name: 'Lance-flammes M240', fac: ['uscm', 'corp'], w: 'flamer', shot: 'flame' },
  m42a: { name: 'Fusil de précision M42A', fac: ['uscm'], w: 'sniper', shot: 'rail' }, m56: { name: 'Smartgun M56', fac: ['uscm'], w: 'smart', shot: 'burst' }, m39: { name: 'Pistolet-mitrailleur M39', fac: ['uscm', 'corp'], w: 'smg', shot: 'burst' },
  vp70: { name: 'Paire de VP70', fac: ['uscm', 'corp'], w: 'pistols' }, m6b: { name: 'Lance-roquettes M6B', fac: ['uscm'], w: 'rocket', shot: 'rocket' }, machete: { name: 'Machette de brousse', fac: ['uscm', 'penal'], w: 'machete' },
  nsg23: { name: 'Fusil NSG 23', fac: ['corp', 'synthetics'], w: 'nsg' }, prod: { name: 'Aiguillon électrique', fac: ['corp', 'synthetics'], w: 'prod', shot: 'arc' }, sonic: { name: 'Canon sonique', fac: ['corp'], w: 'sonic', shot: 'pulse' },
  axe: { name: 'Hache d’incendie', fac: ['penal'], w: 'fireaxe' }, wrench: { name: 'Clé de forge', fac: ['penal', 'synthetics'], w: 'wrench' }, torch: { name: 'Torche de fondeur', fac: ['penal', 'cult'], w: 'torch', shot: 'flame' }, cutter: { name: 'Disqueuse', fac: ['penal', 'synthetics'], w: 'cutter' }, bolts: { name: 'Pistolet à rivets', fac: ['penal', 'synthetics'], w: 'rivets' },
  censer: { name: 'Encensoir', fac: ['cult'], w: 'censer' }, sickle: { name: 'Faucille d’offrande', fac: ['cult'], w: 'sickle' }, fingers: { name: 'Crosse aux huit doigts', fac: ['cult'], w: 'crook' }, tailstaff: { name: 'Lance à dard de Xénomorphe', fac: ['cult'], w: 'tailstaff' },
  combi: { name: 'Combi-stick', fac: PREDS, w: 'combi' }, glaive: { name: 'Glaive de clan', fac: PREDS, w: 'glaive' }, waraxe: { name: 'Hache de guerre', fac: PREDS, w: 'waraxe' }, shuriken: { name: 'Shuriken à six lames', fac: PREDS, w: 'shuriken' }, disc: { name: 'Smart disc', fac: PREDS, w: 'disc' },
  whip: { name: 'Fouet de vertèbres', fac: PREDS, w: 'whip' }, bow: { name: 'Arc de chasse', fac: PREDS, w: 'bow' }, scimitar: { name: 'Lames de bras', fac: PREDS, w: 'scimitar' }, katana: { name: 'Sabre long', fac: PREDS, w: 'katana' }, scythe: { name: 'Faux double', fac: PREDS, w: 'scythe' }, maul: { name: 'Masse de crânes', fac: PREDS, w: 'skullmaul' },
  spear_tail: { name: 'Queue lance', fac: HIVES, tail: 'spear' }, hook_tail: { name: 'Queue faucille', fac: HIVES, tail: 'hook' }, saw_tail: { name: 'Queue scie', fac: HIVES, tail: 'saw' }, fork_tail: { name: 'Queue fourchue', fac: HIVES, tail: 'fork' }, club_tail: { name: 'Queue massue', fac: HIVES, tail: 'club' }, sting_tail: { name: 'Dard à acide', fac: HIVES, tail: 'sting' },
  talons: { name: 'Griffes d’éventreur', fac: HIVES, claw: 'talons' }, razors: { name: 'Rasoirs d’avant-bras', fac: HIVES, claw: 'razors' },
};

/** Le Power Loader de Ripley et la Reine gardent leur silhouette : ce sont des machines ou des boss de scénario. */
const SKIP = new Set(['uscm_ripley']), own = (t, k) => typeof k === 'string' && Object.hasOwn(t, k) ? t[k] : null;
const fits = (t, d, k) => { const x = own(t, k); return !!(x && d?.fac && x.fac.includes(d.fac) && !SKIP.has(`${d.fac}_${d.look}`)); };
export const skinsOf = d => Object.keys(SKINS).filter(k => fits(SKINS, d, k)), armsOf = d => Object.keys(ARMS).filter(k => fits(ARMS, d, k));
export const facSkins = fac => skinsOf({ fac }), facArms = fac => armsOf({ fac });
/** Apparence sûre d'un profil : toute valeur inconnue ou incompatible redevient l'apparence d'origine. */
export const lookOf = (d, x) => { const o = {}; if (x && fits(SKINS, d, x.skin)) o.skin = x.skin; if (x && fits(ARMS, d, x.arm)) o.arm = x.arm; return o; };
export const lookKey = l => `${l?.skin || ''}~${l?.arm || ''}`;

export const LUCK = 'hasard', dice = (...a) => { let h = 2166136261; for (const c of a.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; };
/** Apparence d'une unité d'un match : son propre choix, sinon celui de l'équipe. Au hasard, un même profil porte la même tenue dans tout le match. */
export function worn(cfg, team, i) {
  const t = team === 2 ? cfg?.ally : cfg?.teams?.[team], r = t?.roster?.[i], d = UNITS[r?.key]; if (!d) return {};
  const pick = (k, list) => { const v = r[k] ?? t.wear?.[k]; return v === LUCK ? [undefined, ...list][dice(cfg.seed, team, k, r.key) % (list.length + 1)] : v; };
  return lookOf(d, { skin: pick('skin', skinsOf(d)), arm: pick('arm', armsOf(d)) });
}
/** Choix d'équipe nettoyé (sauvegarde, duel à distance) : { skin, arm } ou undefined. */
export const teamWear = (fac, x) => { const o = {}; if (x && typeof x === 'object') for (const [k, t] of [['skin', SKINS], ['arm', ARMS]]) if (x[k] === LUCK || fits(t, { fac }, x[k])) o[k] = x[k]; return o.skin || o.arm ? o : undefined; };
/** L'ordinateur s'habille parfois : une fois sur deux une tenue, une fois sur trois des armes. Tirage hors du moteur, à partir de la graine. */
export const rivalWear = (fac, seed) => { const a = dice(seed, 'tenue', fac), b = dice(seed, 'armes', fac), s = facSkins(fac), w = facArms(fac); return teamWear(fac, { skin: a % 2 ? s[(a >>> 3) % s.length] : undefined, arm: b % 3 ? undefined : LUCK }); };
