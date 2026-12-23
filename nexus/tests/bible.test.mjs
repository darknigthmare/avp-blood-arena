// Fidélité : chaque profil et chaque Star du jeu est relu dans la bible, valeur par valeur.
import test from 'node:test'; import A from 'node:assert/strict'; import { readFile } from 'node:fs/promises';
import { UNITS, FACTIONS, STARS, ACTIONS } from '../src/data.js'; import { cost, starter } from '../src/engine.js'; import * as C from '../src/career.js';
const md = await readFile(new URL('../../docs/bible/original-0.1/02_ROSTERS_COMPLETS.md', import.meta.url), 'utf8'), cat = await readFile(new URL('../../docs/bible/original-0.1/04_CATALOGUE_ACTIONS.md', import.meta.url), 'utf8');
/** Identifiant de la bible → identifiant du moteur, quand ils diffèrent. */
const ID = { rifle: 'rivet', smartgun: 'bolter', shotgun: 'scatter', acid_spit: 'brine', plasma: 'ray', disc: 'chakram', bow: 'sunbow', spear: 'glaive', stun_baton: 'baton', ravage: 'maul', tail_sweep: 'sweep', capture: 'grab', ram: 'piston', rush: 'charge', resin: 'hyphae', roar: 'bellow', medkit_yautja: 'balm', self_patch: 'patch', resin_patch: 'regrow', boost_pass: 'focus', cloak: 'veil', scanner: 'scan', spawn_parasite: 'spawn', tackle: 'push' };
const TAG = { line: 'ligne', runner: 'coureur', heavy: 'lourd', leader: 'leader', specialist: 'spécialiste' }, num = u => [u.m, u.hp, u.f, u.a, u.t, u.ar].join('/'), own = l => l.filter(a => a !== 'tackle').map(a => ID[a] || a).sort();
test('les 66 profils reprennent la bible', () => {
  let n = 0; for (const b of md.split('\n## ').slice(1)) {
    const id = b.match(/\*\*Identifiant :\*\* `(\w+)`/)?.[1]; if (!id) continue; n++; const u = UNITS[id], row = md.match(new RegExp(`\\n\\| ${b.split('\n')[0].trim()} \\|[^\\n]*?(\\d+) \\| (\\d+) \\| ([\\d/]+) \\|[^\\n]*?(\\w+) \\|\\n`)); A.ok(u, id);
    A.equal(u.name, b.split('\n')[0].trim()); A.ok(row, id); A.deepEqual([u.cost, u.limit, num(u), !!u.pve], [+row[1], +row[2], row[3], row[4] === 'pve'], id);
    const comp = b.match(/(line|runner|heavy|leader|specialist)\s*;\s*(\w+)\./); A.equal(u.tag.replace(' !', ''), TAG[comp[1]], id); A.equal(u.species, comp[2], id); A.equal(u.nocarry, /ne peut ni porter/.test(b), id);
    A.deepEqual([...u.acts].sort(), own([...b.match(/\*\*Actions? propres? :\*\* (.*)/)[1].matchAll(/`(\w+)`/g)].map(m => m[1])), id);
  }
  A.equal(n, 66);
});
test('les 12 Stars reprennent la bible', () => {
  const l = md.split('# Profils de Chroniques et Stars')[1].split('\n# ')[0].split('\n## ').slice(1); A.equal(l.length, 12);
  for (const b of l) { const n = b.split('\n')[0].trim(), u = STARS.find(x => x.name === n); A.ok(u, n); A.equal(u.cost, +b.match(/Coût :\*\* (\d+)/)[1]); A.equal(num(u), b.match(/AR :\*\* ([\d/]+)/)[1], n); A.deepEqual([...u.acts].sort(), own([...b.match(/Loadout complet :\*\* (.*)/)[1].matchAll(/`(\w+)`/g)].map(m => m[1])), n); A.equal(!!u.pve, b.includes('**Mode :** pve'), n); A.equal(u.nocarry, b.includes('**Nexus :** interdit'), n); }
});
test('chaque action du catalogue existe', () => { const l = [...cat.matchAll(/^## .* — `(\w+)`/gm)].map(m => m[1]); A.ok(l.length > 40); for (const a of l) A.ok(ACTIONS[ID[a] || a], a); });
test('compositions de départ : coûts de la bible', () => { for (const [f, c] of [['uscm', 840], ['hive', 855], ['yautja', 965]]) { A.equal(cost(starter(f)), c); A.match(md, new RegExp(`${f} — ${c}`)); } A.equal(FACTIONS.length, 9); });
test('une sauvegarde de la version précédente retrouve équipes, profils et Stars', () => {
  const c = C.newCareer('uscm', '', 4), old = { hal: 'uscm', nac: 'hive', ard: 'yautja', con: 'corp', bri: 'bad_blood', syn: 'synthetics', keel: 'penal', myc: 'cult' }, back = Object.fromEntries(Object.entries(old).map(([a, b]) => [b, a])); c.fac = 'hal'; c.cash = 77;
  c.roster = ['rivet', 'estaf', 'chef', 'ancre', 'mano', 'treuil', 'vigie', 'demol'].map((k, i) => ({ ...c.roster[0], key: 'hal_' + k, name: 'N' + i, uid: i, xp: 9 })); c.teams = c.teams.map(t => ({ ...t, fac: back[t.fac] })); c.hall = [{ name: 'Z', key: 'myc_spore' }]; c.tapes = [{}];
  const o = C.parseSave(JSON.stringify({ v: 2, career: c, stars: ['hal_Ldemol', 'sou_Lprisme'], forms: { nac: [[0, 3, 4]] }, camps: { tide: { id: 'tide', fac: 'myc', step: 4, up: {}, flags: {}, hurt: [], side: [], ev: [], log: [], cash: 5 } } }));
  A.equal(o.v, C.SAVE_V); A.equal(o.career.fac, 'uscm'); A.equal(o.career.cash, 77); A.deepEqual(o.career.roster.map(r => r.key), ['rifle', 'runner', 'sergeant', 'smartgun', 'recruit', 'engineer', 'recon', 'breacher'].map(k => 'uscm_' + k)); A.ok(o.career.roster.every(r => r.xp === 9)); A.equal(o.career.hall[0].key, 'cult_acolyte'); A.equal(o.stars.length, 2); A.deepEqual(Object.keys(o.forms), ['hive']); A.deepEqual([o.camps.tide.fac, o.camps.tide.step], ['hive', 4]); A.equal(C.fieldRoster(o.career).length, 8);
});
