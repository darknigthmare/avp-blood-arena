// Vestiaire : chaque tenue et chaque arme se sculpte sur tous les profils compatibles, sans jamais toucher aux règles.
import test from 'node:test'; import assert from 'node:assert/strict'; import { register } from 'node:module';
import { UNITS, FACTIONS } from '../src/data.js'; import { sculpt } from '../src/sculpt.js'; import { createMatch, hash, replay, starter } from '../src/engine.js'; import * as C from '../src/career.js';
import { SKINS, ARMS, LUCK, skinsOf, armsOf, facSkins, facArms, lookOf, worn, teamWear, rivalWear } from '../src/looks.js';
const V = new URL('../vendor/', import.meta.url).href;
register('data:text/javascript,' + encodeURIComponent(`export const resolve = (s, c, n) => n(s === 'three' ? '${V}three.module.js' : s.startsWith('three/addons/') ? '${V}addons/' + s.slice(13) : s, c);`));
const { plan } = await import('../src/models.js'), ALL = Object.values(UNITS);

function check(d, look, lod, max) {
  const r = sculpt(structuredClone(plan(d, lod, undefined, look))), n = r.position.length / 3, k = `${d.fac}_${d.look} ${look.skin || ''} ${look.arm || ''} LOD${lod}`;
  assert.ok(r.index.length / 3 > 1500 && r.index.length / 3 < max, `${k} : ${r.index.length / 3} triangles`);
  for (const a of ['position', 'normal', 'color', 'surf', 'skinWeight']) assert.ok(r[a].every(Number.isFinite), `${k} ${a}`);
  let y = Infinity; for (let i = 1; i < n * 3; i += 3) y = Math.min(y, r.position[i]); assert.ok(y > -.7, `${k} : descend à ${y.toFixed(2)}`); return r;
}
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
test('le catalogue est complet pour chaque équipe', () => { for (const f of FACTIONS) { const s = facSkins(f.id).length, w = facArms(f.id).length, main = ['uscm', 'hive', 'yautja'].includes(f.id); assert.ok(s >= (main ? 8 : 2) && w >= (main ? 8 : 5), `${f.id} : ${s} tenues, ${w} armes`); } });
test('chaque tenue et chaque arme se sculptent sur chaque profil compatible', () => { for (const d of ALL) { const S = skinsOf(d), A = armsOf(d); for (let i = 0; i < Math.max(S.length, A.length); i++) check(d, { skin: S[i % S.length], arm: A[i % A.length] }, 2, 46000); } });
test('une arme de rechange change la géométrie du porteur, hors arme de dotation', () => { const sum = p => [...p.kit.position].reduce((a, v, i) => a + v * (i % 7 + 1), p.hard.length); for (const d of ALL) { const base = sum(plan(d, 2)); for (const arm of armsOf(d)) if (!['m41a', 'm37', 'm56'].includes(arm)) assert.notEqual(sum(plan(d, 2, undefined, { arm })), base, `${d.key} ${arm} identique`); } });
test('au premier plan, les tenues spéciales tiennent le budget', () => { for (const [k, skin, arm] of [['uscm_rifle', 'jungle', 'm56'], ['yautja_hunter', 'viking', 'whip'], ['hive_warrior', 'resin', 'saw_tail']]) check(UNITS[k], { skin, arm }, 0, 440000); });
test('une valeur inconnue, étrangère ou piégée rend l’apparence d’origine', () => {
  for (const x of [null, {}, { skin: 'rien', arm: 7 }, { skin: 'constructor', arm: '__proto__' }, { skin: 'viking', arm: 'spear_tail' }]) assert.deepEqual(lookOf(UNITS.uscm_rifle, x), {});
  assert.deepEqual(skinsOf(UNITS.uscm_ripley), []); assert.equal(teamWear('uscm', { skin: 'viking' }), undefined); assert.equal(teamWear('uscm', 'x'), undefined); assert.deepEqual(teamWear('uscm', { skin: LUCK, arm: 'm240', z: 1 }), { skin: LUCK, arm: 'm240' });
});
test('l’apparence ne change ni l’état ni l’empreinte du match', () => {
  for (const [a, b] of [['uscm', 'hive'], ['yautja', 'cult'], ['black_lab', 'synthetics']]) { const cfg = w => ({ seed: 99, arena: 'dock', toss: true, ...(a === 'black_lab' && { carn: { haz: true } }), teams: [a, b].map(fac => ({ fac, roster: starter(fac).map(r => w ? { ...r, skin: facSkins(fac)[0], arm: facArms(fac)[0] } : r), ...(w && { wear: { skin: LUCK, arm: LUCK } }) })) }), p = createMatch(cfg()), q = createMatch(cfg(1)); assert.equal(hash(p), hash(q)); assert.deepEqual(p, q); assert.equal(hash(replay(cfg(1), [])), hash(p)); }
});
test('au hasard, un même profil porte la même tenue et le tirage dépend de la graine', () => {
  const cfg = s => ({ seed: s, teams: [{ fac: 'yautja', roster: starter('yautja'), wear: { skin: LUCK, arm: LUCK } }] }), R = starter('yautja'), look = s => R.map((_, i) => JSON.stringify(worn(cfg(s), 0, i)));
  assert.deepEqual(look(5), look(5)); assert.ok(new Set(Array.from({ length: 12 }, (_, s) => look(s).join())).size > 6); const by = {}; R.forEach((r, i) => { by[r.key] ??= look(5)[i]; assert.equal(look(5)[i], by[r.key]); });
  const n = Array.from({ length: 200 }, (_, s) => rivalWear('hive', s)).filter(Boolean).length; assert.ok(n > 80 && n < 180, `${n} équipes habillées sur 200`);
});
test('la carrière transmet l’apparence au match et une ancienne sauvegarde reste valable', () => {
  const c = C.newCareer('uscm', 'Essai', 3), old = JSON.stringify({ v: C.SAVE_V, career: c }); assert.ok(C.parseSave(old).career); Object.assign(c.roster[0], { skin: 'arctic', arm: 'm42a' });
  const back = C.parseSave(JSON.stringify({ v: C.SAVE_V, career: c })).career; assert.equal(back.roster[0].skin, 'arctic'); const cfg = C.matchCfg(back, C.myMatch(back)), t = cfg.teams.findIndex(t => t.fac === 'uscm' && t.roster[0].uid === c.roster[0].uid);
  assert.deepEqual(worn(cfg, t, 0), { skin: 'arctic', arm: 'm42a' }); assert.deepEqual(worn(cfg, t, 1), {});
});
