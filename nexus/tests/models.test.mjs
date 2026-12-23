import test from 'node:test'; import assert from 'node:assert/strict'; import { register } from 'node:module';
import { UNITS } from '../src/data.js'; import { sculpt } from '../src/sculpt.js';
const V = new URL('../vendor/', import.meta.url).href; // même correspondance que l'importmap de index.html
register('data:text/javascript,' + encodeURIComponent(`export const resolve = (s, c, n) => n(s === 'three' ? '${V}three.module.js' : s.startsWith('three/addons/') ? '${V}addons/' + s.slice(13) : s, c);`));
const { plan, huggerPlan, HUG } = await import('../src/models.js'), QUEEN = { fac: 'neutral', look: 'queen', species: 'xenomorph' };

function check(d, lod, max) {
  const job = plan(d, lod), r = sculpt(structuredClone(job)), n = r.position.length / 3, k = `${d.fac}_${d.look} LOD${lod}`; // le clone prouve que la commande traverse un Worker
  assert.ok(r.index.length / 3 > 1500 && r.index.length / 3 < max, `${k} : ${r.index.length / 3} triangles`);
  for (const a of ['position', 'normal', 'color', 'surf']) assert.ok(r[a].every(Number.isFinite), `${k} ${a}`);
  assert.ok(r.index.every(i => i < n), k); assert.ok(r.skinIndex.every(b => b < job.parents.length), k);
  for (let i = 0; i < n; i++) { const s = r.skinWeight[i * 4] + r.skinWeight[i * 4 + 1] + r.skinWeight[i * 4 + 2] + r.skinWeight[i * 4 + 3]; if (Math.abs(s - 1) > 1e-3) assert.fail(`${k} : poids ${s}`); }
  let y = Infinity, Y = -Infinity; for (let i = 1; i < n * 3; i += 3) { y = Math.min(y, r.position[i]); Y = Math.max(Y, r.position[i]); } assert.ok(y > -.6 && Y < 3.2 && Y - y > .9, `${k} : hauteur ${y.toFixed(2)} à ${Y.toFixed(2)}`);
}
test('chaque profil se sculpte sans trou de données à la silhouette lointaine', () => { for (const d of [...Object.values(UNITS), QUEEN]) check(d, 2, 40000); });
test('Marine, Yautja et Xénomorphe tiennent leur budget au premier plan', () => { for (const k of ['uscm_rifle', 'yautja_hunter', 'hive_warrior']) check(UNITS[k], 0, 420000); });
test('le Facehugger se sculpte à ses deux niveaux de détail', () => { for (const l of [0, 1]) { const r = sculpt(structuredClone(huggerPlan(l))); assert.ok(r.index.length / 3 > 2000 && r.index.length / 3 < 90000, `${r.index.length / 3}`); assert.ok(r.position.every(Number.isFinite) && r.normal.every(Number.isFinite)); assert.ok(Math.max(...new Set(r.skinIndex)) === HUG.length - 1); } });
