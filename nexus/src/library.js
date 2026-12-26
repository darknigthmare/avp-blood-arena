// Modèles réalisés à l'atelier (tools/atelier) : lecture, assemblage avec les pièces sculptées en direct, couches de texture.
import * as T from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { STOCK } from './stock.js';
const DIR = new URL('../models/', import.meta.url), files = new Map();
export const stocked = d => STOCK[`${d.fac}_${d.look}`];
/** Les octets d'une colonne sont rangés par rang : [tous les octets faibles, puis les forts]. */
const col = (b, o, n, S) => { const w = S.BYTES_PER_ELEMENT; if (w === 1) return [new S(b.buffer, b.byteOffset + o, n), o + n]; const r = new Uint8Array(n * w); for (let j = 0; j < w; j++) for (let i = 0, q = o + j * n; i < n; i++) r[i * w + j] = b[q + i]; return [new S(r.buffer), o + n * w]; };
/** Décode un fichier .nex décompressé : { bones, pal, layers, at, lods: [{ position, normal, uv, pal, lay, ao, skinIndex, skinWeight, index }] }. */
export function decode(buf) {
  const b = new Uint8Array(buf), n0 = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n0))), D = b.subarray(4 + n0);
  H.lods = H.lods.map(({ nv: n, ni, lo, sc, off: o }) => {
    let q, N, U, pal, lay, ao, si, sw, ix; [q, o] = col(D, o, n * 3, Uint16Array); [N, o] = col(D, o, n * 2, Int8Array); [U, o] = col(D, o, n * 2, Uint16Array); [pal, o] = col(D, o, n, Uint8Array); [lay, o] = col(D, o, n, Uint8Array); [ao, o] = col(D, o, n, Uint8Array); [si, o] = col(D, o, n * 4, Uint8Array); [sw, o] = col(D, o, n * 4, Uint8Array); [ix, o] = col(D, o, ni, Int32Array);
    const position = new Float32Array(n * 3), normal = new Float32Array(n * 3), uv = new Float32Array(n * 2), skinIndex = new Uint16Array(n * 4), skinWeight = new Float32Array(n * 4), index = new Uint32Array(ni);
    if (H.s) for (let j = 0; j < 2; j++) for (let i = 1; i < n; i++) U[j * n + i] += U[j * n + i - 1]; // écarts de coordonnées
    for (let a = 0; a < 3; a++) for (let i = 0, v = 0; i < n; i++) { v = v + q[a * n + i] & 65535; position[i * 3 + a] = lo[a] + v / 65535 * sc[a]; }
    for (let i = 0; i < n; i++) { let x = N[i] / 127, y = N[n + i] / 127, z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const t = x; x = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1); y = (1 - Math.abs(t)) * (y >= 0 ? 1 : -1); } const l = Math.hypot(x, y, z) || 1; normal[i * 3] = x / l; normal[i * 3 + 1] = y / l; normal[i * 3 + 2] = z / l; for (let j = 0; j < 2; j++) uv[i * 2 + j] = U[j * n + i] / 16384 - 1; for (let j = 0; j < 4; j++) { skinIndex[i * 4 + j] = si[j * n + i]; skinWeight[i * 4 + j] = sw[j * n + i] / 255; } }
    if (H.s) for (let i = 0, top = 0; i < ni; i++) { const v = index[i] = top - ix[i]; if (v === top) top++; } else for (let i = 0, v = 0; i < ni; i++) index[i] = v += ix[i]; return { position, normal, uv, pal, lay, ao, skinIndex, skinWeight, index };
  }); return H;
}
export const load = d => file(`${d.fac}_${d.look}`), stock = k => STOCK[k];
export const file = k => { if (!files.has(k)) files.set(k, fetch(new URL(k + '.nex', DIR)).then(r => { if (!r.ok) throw Error(`${k} : ${r.status}`); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }).then(decode).catch(e => { files.delete(k); throw e; })); return files.get(k); };
export const forget = d => files.delete(`${d.fac}_${d.look}`);

/** Met une arme d'atelier dans les mains d'un modèle : ses os reprennent leur place sur ce squelette, la main gauche en miroir de la droite. */
export function weld(L, W) {
  const id = n => L.bones.findIndex(b => b[0] === n), at = i => { const p = [0, 0, 0]; for (; i >= 0; i = L.bones[i][1]) for (let a = 0; a < 3; a++) p[a] += L.bones[i][a + 2]; return p; }, hand = L.bones[id('prop')];
  const M = W.bones.map(([n]) => { const i = id(n === 'mainG' ? 'fL' : n), p = at(i); return [i, n === 'mainG' ? [p[0] - hand[2], p[1] + hand[3], p[2] + hand[4]] : p]; }), layers = [...new Set([...L.layers, ...W.layers])], lay = W.layers.map(x => layers.indexOf(x)), np = L.pal.length;
  const lods = L.lods.map((g, l) => {
    const w = W.lods[l], n = g.pal.length, m = w.pal.length, R = {}; for (const k in g) { R[k] = new g[k].constructor(g[k].length + w[k].length); R[k].set(g[k]); R[k].set(w[k], g[k].length); }
    for (let i = 0; i < m; i++) { const [b, p] = M[w.skinIndex[i * 4]]; for (let a = 0; a < 3; a++) R.position[(n + i) * 3 + a] += p[a]; R.skinIndex.set([b, 0, 0, 0], (n + i) * 4); R.skinWeight.set([1, 0, 0, 0], (n + i) * 4); R.pal[n + i] += np; if (w.lay[i] !== 255) R.lay[n + i] = lay[w.lay[i]]; }
    for (let i = g.index.length; i < R.index.length; i++) R.index[i] += n; return R;
  });
  return { ...L, pal: [...L.pal, ...W.pal], layers, lods };
}

const C = new T.Color();
/** Réunit le modèle d'atelier (lod) et les pièces du jour `r`. `dye(os, teinte, matière, genre)` applique la tenue choisie. */
export function join(L, lod, r, dye) {
  const g = L.lods[lod], n = g.pal.length, m = r ? r.position.length / 3 : 0, N = n + m, big = L.bones.findIndex(b => b[0] === 'head');
  const R = { position: new Float32Array(N * 3), normal: new Float32Array(N * 3), color: new Float32Array(N * 3), surf: new Float32Array(N * 4), kind: new Float32Array(N), tuv: new Float32Array(N * 4), skinIndex: new Uint16Array(N * 4), skinWeight: new Float32Array(N * 4) }, P = [0, 1].map(h => L.pal.map(([c, rough, metal, emit, irid, kind]) => { let e = { rough, metal, emit, irid }; if (dye) [c, e] = dye(h ? 'head' : 'chest', c, e, kind); C.set(c); return [C.r, C.g, C.b, e.rough, e.metal, e.emit, e.irid ?? irid, kind]; }));
  R.position.set(g.position); R.normal.set(g.normal); R.skinIndex.set(g.skinIndex); R.skinWeight.set(g.skinWeight); const slot = L.layers.map(x => TEX.slot(x) + 1);
  for (let i = 0; i < n; i++) { const p = P[g.skinIndex[i * 4] === big ? 1 : 0][g.pal[i]], a = g.ao[i] / 255, l = g.lay[i]; R.color.set([p[0], p[1], p[2]], i * 3); R.surf.set([p[3], p[4], p[5], p[6]], i * 4); R.kind[i] = p[7]; R.tuv.set([g.uv[i * 2], g.uv[i * 2 + 1], l === 255 ? 0 : slot[l], a], i * 4); }
  if (m) { for (const k in R) if (r[k]) R[k].set(r[k], n * R[k].length / N); for (let i = n; i < N; i++) R.tuv[i * 4 + 3] = 1; }
  R.index = new Uint32Array(g.index.length + (r ? r.index.length : 0)); R.index.set(g.index); if (r) for (let i = 0; i < r.index.length; i++) R.index[g.index.length + i] = r.index[i] + n; return R;
}

/** Couches de texture : deux tableaux (couleur, relief) remplis à la demande sur la carte graphique. */
const COPY = { vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,u);}' };
export const TEX = {
  uA: { value: null }, uN: { value: null }, names: [], use: new Map(), wait: [], px: 0, depth: 28, r: null,
  /** Prépare les tableaux ; à refaire si la qualité change de taille. */
  init(r, px) { if (this.r === r && this.px === px) return; this.r = r; this.px = px; for (const u of [this.uA, this.uN]) { u.value?.renderTarget?.dispose?.(); const t = this[u === this.uA ? 'a' : 'n'] = new T.WebGLArrayRenderTarget(px, px, this.depth, { depthBuffer: false, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: false, anisotropy: 4 }); u.value = t.texture; } this.names.forEach((n, i) => n && this.pull(n, i)); },
  slot(n) { let i = this.names.indexOf(n); if (i < 0) { i = this.names.indexOf(null); if (i < 0) i = this.names.length < this.depth ? this.names.length : this.depth - 1; this.names[i] = n; if (this.r) this.pull(n, i); } return i; },
  /** Compte les porteurs d'une couche ; la place d'une couche sans porteur se libère. */
  hold(L, d) { for (const n of L) { const u = (this.use.get(n) || 0) + d; this.use.set(n, u); if (u <= 0) { this.use.delete(n); const i = this.names.indexOf(n); if (i >= 0) this.names[i] = null; } } },
  pull(n, i) { this.wait.push(Promise.all(['a', 'n'].map(k => fetch(new URL(`tex/${n}_${k}.webp`, DIR)).then(r => r.ok ? r.blob() : null).then(b => b && createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })))).then(B => B.forEach((b, j) => { if (this.names[i] === n) this.draw(b, i, j); b?.close(); }), e => console.warn(n, e))); },
  draw(b, i, j) { const r = this.r, o = r.getRenderTarget(), t = b ? new T.Texture(b) : new T.DataTexture(new Uint8Array(j ? [128, 128, 255, 255] : [188, 188, 188, 255]), 1, 1), T_ = j ? this.n : this.a; t.flipY = false; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = !!b; if (!b) t.minFilter = T.NearestFilter; t.needsUpdate = true; this.q ||= new FullScreenQuad(new T.ShaderMaterial({ ...COPY, uniforms: { t: { value: null } }, depthTest: false, blending: T.NoBlending })); this.q.material.uniforms.t.value = t; T_.texture.generateMipmaps = true; r.setRenderTarget(T_, i); this.q.render(r); r.setRenderTarget(o); t.dispose(); },
  ready() { const w = this.wait; this.wait = []; return Promise.all(w); },
};
/** Lecture dans le nuanceur : `tuv` = coordonnées, couche + 1 (0 : aucune), occlusion. */
export const TEXGLSL = /* glsl */`uniform mediump sampler2DArray uTexA,uTexN;varying vec3 vTuv;flat varying float vLay;`;
