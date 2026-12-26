// Modèles d'atelier : chaque fichier livré se décode, se tient et s'assemble.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readdir, readFile, stat } from 'node:fs/promises'; import { gunzipSync } from 'node:zlib'; import { register } from 'node:module';
const V = new URL('../vendor/', import.meta.url).href, DIR = new URL('../models/', import.meta.url);
register('data:text/javascript,' + encodeURIComponent(`export const resolve = (s, c, n) => n(s === 'three' ? '${V}three.module.js' : s.startsWith('three/addons/') ? '${V}addons/' + s.slice(13) : s, c);`));
const { decode, join } = await import('../src/library.js'), { STOCK } = await import('../src/stock.js');
const files = (await readdir(DIR)).filter(f => f.endsWith('.nex')).map(f => f.slice(0, -4)), tex = new Set(await readdir(new URL('tex/', DIR)));
const read = async k => { const b = gunzipSync(await readFile(new URL(k + '.nex', DIR))); return decode(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
test('le registre et les fichiers se correspondent', () => assert.deepEqual(Object.keys(STOCK).sort(), files.toSorted()));
test('chaque modèle se décode : positions, os, poids, indices et textures valides', async () => {
  for (const k of files) {
    const L = await read(k); assert.deepEqual(L.bones, STOCK[k], k); assert.equal(L.lods.length, 3, k); for (const n of L.layers) for (const s of 'an') assert.ok(tex.has(`${n}_${s}.webp`), `${k} : ${n}`);
    L.lods.forEach((g, i) => {
      const n = g.pal.length, bad = []; for (let v = 0; v < n * 3; v++) if (!(Math.abs(g.position[v]) < 6)) bad.push(v); for (let v = 0; v < n; v++) { let w = 0; for (let j = 0; j < 4; j++) { w += g.skinWeight[v * 4 + j]; if (g.skinIndex[v * 4 + j] >= L.bones.length) bad.push(v); } if (Math.abs(w - 1) > .01 || g.pal[v] >= L.pal.length || g.lay[v] !== 255 && g.lay[v] >= L.layers.length) bad.push(v); }
      let top = 0; for (const x of g.index) if (x > top) top = x; assert.equal(bad.length, 0, `${k} niveau ${i}`); assert.equal(top, n - 1, `${k} niveau ${i}`); assert.ok(g.index.length % 3 === 0 && g.index.length / 3 < [150000, 60000, 16000][i], `${k} niveau ${i} : ${g.index.length / 3}`);
    });
  }
});
test('chaque modèle reste sous 1,8 Mo', async () => { for (const k of files) assert.ok((await stat(new URL(k + '.nex', DIR))).size < 1.8e6, k); });
test('assemblage : teintes appliquées, pièces ajoutées à la suite', async () => {
  const L = await read(files.find(k => k !== 'foule_a' && !k.startsWith('foule'))), n = L.lods[2].pal.length, tri = { position: new Float32Array(9), normal: new Float32Array(9), color: new Float32Array(9).fill(1), surf: new Float32Array(12), kind: new Float32Array(3), tuv: new Float32Array(12), skinIndex: new Uint16Array(12), skinWeight: new Float32Array(12), index: new Uint32Array([0, 1, 2]) };
  const r = join(L, 2, tri, (b, c, e) => ['#ff0000', e]); assert.equal(r.position.length, (n + 3) * 3); assert.deepEqual([...r.index.slice(-3)], [n, n + 1, n + 2]); assert.deepEqual([...r.color.slice(0, 3)], [1, 0, 0]); assert.deepEqual([...r.color.slice(-3)], [1, 1, 1]);
});
