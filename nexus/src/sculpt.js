// Sculpture par champ de distance : les volumes d'un personnage fondent en une seule peau, maillée puis pesée sur le squelette.
// Calcul pur, sans Three : le même fichier sert de module et de Worker.

/** Matières lues par le nuanceur (voir `surface`, option kinds). */
export const KIND = { none: 0, skin: 1, scale: 2, chitin: 3, cloth: 4, metal: 5, paint: 6, camo: 7, leather: 8, net: 9, resin: 10, bone: 11, hair: 12 };
export const FAR = 1e3;
const smin = (a, b, k) => { const h = k - Math.abs(a - b); return h > 0 ? Math.min(a, b) - h * h / (4 * k) : Math.min(a, b); };
const smax = (a, b, k) => -smin(-a, -b, k);

/** Distance signée approchée : la valeur locale est divisée par son gradient, pour rester juste sous un étirement. */
export function dist(o, X, Y, Z) {
  const R = o.R, s = o.s, d = o.dim, x = X - o.c[0], y = Y - o.c[1], z = Z - o.c[2]; const a = (x * R[0] + y * R[1] + z * R[2]) / s[0], b = (x * R[3] + y * R[4] + z * R[5]) / s[1], c = (x * R[6] + y * R[7] + z * R[8]) / s[2]; let f, u, v, w;
  if (o.t === 0) { const h = d[0], t = h ? Math.max(0, Math.min(1, (b / h + 1) / 2)) : 0, q = b - (h ? (t * 2 - 1) * h : 0), l = Math.sqrt(a * a + q * q + c * c) + 1e-9; f = l - (d[1] + (d[2] - d[1]) * t); u = a / l; v = q / l; w = c / l; }
  else if (o.t === 1) { const l = Math.sqrt(a * a + b * b) + 1e-9, g = l - d[0], m = Math.sqrt(g * g + c * c) + 1e-9; f = m - d[1]; u = a / l * g / m; v = b / l * g / m; w = c / m; }
  else { const r = d[3], i = Math.abs(a) - d[0] + r, j = Math.abs(b) - d[1] + r, k = Math.abs(c) - d[2] + r, I = Math.max(i, 0), J = Math.max(j, 0), K = Math.max(k, 0), l = Math.sqrt(I * I + J * J + K * K); if (l > 1e-9) { f = l - r; u = I / l; v = J / l; w = K / l; } else { f = Math.max(i, j, k) - r; u = i >= j && i >= k ? 1 : 0; v = !u && j >= k ? 1 : 0; w = !u && !v ? 1 : 0; } }
  u /= s[0]; v /= s[1]; w /= s[2]; f /= Math.sqrt(u * u + v * v + w * w) + 1e-9; return o.cut > -FAR ? Math.max(f, o.cut - Y) : f;
}
const near = (o, x, y, z, m) => Math.abs(x - o.c[0]) < o.b[0] + m && Math.abs(y - o.c[1]) < o.b[1] + m && Math.abs(z - o.c[2]) < o.b[2] + m;
/** Champ d'un ensemble de volumes en un point. */
export const field = (P, x, y, z) => { let v = FAR; for (const o of P) { if (!near(o, x, y, z, .14)) continue; const d = dist(o, x, y, z); v = o.neg ? smax(v, -d, o.k) : v === FAR ? d : smin(v, d, o.k); } return v; };

const hash = (x, y, z) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 - 1640531526); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export const noise = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), S = t => t * t * (3 - 2 * t), a = S(x - i), b = S(y - j), c = S(z - k), L = (p, q, t) => p + (q - p) * t; return L(L(L(hash(i, j, k), hash(i + 1, j, k), a), L(hash(i, j + 1, k), hash(i + 1, j + 1, k), a), b), L(L(hash(i, j, k + 1), hash(i + 1, j, k + 1), a), L(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), a), b), c); };
/** Relief modelé dans la masse, par matière : plis du tissu, fibres musculaires, nervures de carapace. */
const RELIEF = {
  [KIND.cloth]: (x, y, z) => { const w = noise(x * 8, y * 9, z * 8) * 13; return (Math.abs(Math.sin(y * 46 + w + (x + z) * 14)) - .5) * .0085 * noise(x * 9 + 7, y * 7, z * 9) ** 2; },
  [KIND.scale]: (x, y, z) => (noise(x * 34, y * 11, z * 34) - .5) * .008, [KIND.chitin]: (x, y, z) => (noise(x * 52, y * 15, z * 26) - .5) * .006,
  [KIND.resin]: (x, y, z) => (Math.abs(noise(x * 22, y * 14, z * 22) - .5) - .25) * .03, [KIND.leather]: (x, y, z) => (noise(x * 24, y * 40, z * 24) - .5) * .005 };
RELIEF[KIND.hair] = (x, y, z) => (noise(x * 120, y * 30, z * 26) - .5) * .009; RELIEF[KIND.camo] = RELIEF[KIND.cloth];

/** Maille un champ : renvoie sommets et triangles (surface nets). `f(grille, origine, dimensions)` remplit la grille. */
function nets(lo, hi, h, fill) {
  const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / h) + 1), [nx, ny, nz] = n, V = new Float32Array(nx * ny * nz).fill(FAR), sy = nx, sz = nx * ny; fill(V, n);
  const id = new Int32Array(V.length).fill(-1), pos = [], tri = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], O = [0, 1, sy, sy + 1, sz, sz + 1, sz + sy, sz + sy + 1], v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const q = i + j * sy + k * sz; let m = 0; for (let c = 0; c < 8; c++) { v[c] = V[q + O[c]]; if (v[c] < 0) m |= 1 << c; } if (!m || m === 255) continue; let x = 0, y = 0, z = 0, c = 0;
    for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; c++; }
    id[q] = pos.length / 3; pos.push(lo[0] + (i + x / c) * h, lo[1] + (j + y / c) * h, lo[2] + (k + z / c) * h);
  }
  const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? tri.push(a, b, c, a, c, d) : tri.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const q = i + j * sy + k * sz, s = V[q] < 0; if (s !== V[q + 1] < 0) quad(id[q - sy - sz], id[q - sz], id[q], id[q - sy], s); if (s !== V[q + sy] < 0) quad(id[q - 1 - sz], id[q - 1], id[q], id[q - sz], s); if (s !== V[q + sz] < 0) quad(id[q - 1 - sy], id[q - sy], id[q], id[q - 1], s); }
  const nor = new Float32Array(pos.length), at = (x, y, z) => { x = (x - lo[0]) / h; y = (y - lo[1]) / h; z = (z - lo[2]) / h; const i = Math.min(nx - 2, x | 0), j = Math.min(ny - 2, y | 0), k = Math.min(nz - 2, z | 0), a = x - i, b = y - j, c = z - k, q = i + j * sy + k * sz, L = (o) => V[q + o] + (V[q + o + 1] - V[q + o]) * a, U = L(0), D = L(sz); return (U + (L(sy) - U) * b) * (1 - c) + (D + (L(sz + sy) - D) * b) * c; }, e = h * .8, lim = v => Math.max(-h * 3, Math.min(h * 3, v));
  for (let i = 0; i < pos.length; i += 3) { const x = pos[i], y = pos[i + 1], z = pos[i + 2]; let a = lim(at(x + e, y, z)) - lim(at(x - e, y, z)), b = lim(at(x, y + e, z)) - lim(at(x, y - e, z)), c = lim(at(x, y, z + e)) - lim(at(x, y, z - e)); const l = Math.hypot(a, b, c) || 1; nor[i] = a / l; nor[i + 1] = b / l; nor[i + 2] = c / l; }
  return { pos: new Float32Array(pos), nor, tri };
}
const raster = (V, n, lo, h, o, pad, put) => { const a = [0, 1, 2].map(i => Math.max(0, Math.ceil((o.c[i] - o.b[i] - pad - lo[i]) / h))), b = [0, 1, 2].map(i => Math.min(n[i] - 1, Math.floor((o.c[i] + o.b[i] + pad - lo[i]) / h))); for (let k = a[2]; k <= b[2]; k++) for (let j = a[1]; j <= b[1]; j++) for (let i = a[0]; i <= b[0]; i++) { const q = i + (j + k * n[1]) * n[0]; V[q] = put(V[q], lo[0] + i * h, lo[1] + j * h, lo[2] + k * h); } };
const hull = (P, m) => [[0, 1, 2].map(i => Math.min(...P.map(o => o.c[i] - o.b[i])) - m), [0, 1, 2].map(i => Math.max(...P.map(o => o.c[i] + o.b[i])) + m)];

/**
 * Transforme les volumes d'un personnage en tableaux de géométrie skinnée.
 * groups : nom → { ghost: corps déjà fourni par l'atelier, sert seulement d'appui ; P: volumes, h: maille, dyes: teintes qui colorent la peau sans relief, fondues sur `k` } ; plates : armures moulées { o: région, off: épaisseur, cuts } ; hard : volumes rigides, pour l'occlusion ; kit : pièces déjà maillées.
 */
export function sculpt({ groups, plates, nets: mesh, hard, kit, parents }) {
  const soft = [], out = []; for (const g of groups.values()) soft.push(...g.P); const solid = soft.filter(o => !o.neg), under = soft.filter(o => !o.head && !o.deco), near4 = (a, b) => a === b || parents[a] === b || parents[b] === a || parents[a] === parents[b] && parents[a] >= 0;
  const emit = (m, attr) => {
    const n = m.pos.length / 3, g = { position: m.pos, normal: m.nor, color: new Float32Array(n * 3), surf: new Float32Array(n * 4), kind: new Float32Array(n), skinIndex: new Uint16Array(n * 4), skinWeight: new Float32Array(n * 4), index: m.tri };
    for (let i = 0; i < n; i++) attr(i, m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2], g.color, g.surf, g.kind, g.skinIndex, g.skinWeight); if (n) out.push(g);
  };
  const W = new Float64Array(parents.length), weigh = (i, x, y, z, si, sw, own) => { // poids : l'os du volume le plus proche de la même peau, puis ses voisins directs
    let best = FAR, bb = own[0]?.bone ?? 0; W.fill(0); for (const o of own) if (near(o, x, y, z, .1)) { const d = dist(o, x, y, z); if (d < best) { best = d; bb = o.bone; } } const D = [bb, best]; for (const o of solid) if (o.bone !== bb && near4(o.bone, bb) && near(o, x, y, z, .1)) D.push(o.bone, dist(o, x, y, z));
    for (let q = 0; q < D.length; q += 2) W[D[q]] = Math.max(W[D[q]], Math.exp(-Math.max(0, D[q + 1] - best) / .022)); let s = 0; const T_ = []; for (let b = 0; b < W.length; b++) if (W[b] > .04) T_.push(b); T_.sort((a, b) => W[b] - W[a]); T_.length = Math.min(4, T_.length); if (!T_.length) { T_.push(bb); W[bb] = 1; } for (const b of T_) s += W[b]; T_.forEach((b, q) => { si[i * 4 + q] = b; sw[i * 4 + q] = W[b] / s; });
  };
  for (const { P, h, dyes = [], ghost } of groups.values()) {
    if (ghost) continue; const S = P.filter(o => !o.neg); if (!S.length) continue; const [lo, hi] = hull(S, h * 3), kn = S.some(o => RELIEF[o.kind]);
    emit(nets(lo, hi, h, (V, n) => { for (const o of P) raster(V, n, lo, h, o, o.k + h * 2.5, (v, x, y, z) => { let d = dist(o, x, y, z); if (o.neg) return v === FAR ? v : smax(v, -d, o.k); if (kn && RELIEF[o.kind] && Math.abs(d) < h * 3) d += RELIEF[o.kind](x, y, z); return v === FAR ? d : smin(v, d, o.k); }); }), (i, x, y, z, col, srf, kd, si, sw) => {
      let best = FAR, B = S[0], s = 0; const c = [0, 0, 0], u = [0, 0, 0, 0], L = []; for (const o of S) if (near(o, x, y, z, .05)) { const d = dist(o, x, y, z); L.push(o, d); if (d < best) { best = d; B = o; } }
      for (let q = 0; q < L.length; q += 2) { const w = Math.exp(-(L[q + 1] - best) / .005); if (w < .01) continue; s += w; for (let j = 0; j < 3; j++) c[j] += L[q].col[j] * w; for (let j = 0; j < 4; j++) u[j] += L[q].surf[j] * w; } s ||= 1; if (!L.length) { c.splice(0, 3, ...B.col); u.splice(0, 4, ...B.surf); }
      for (let j = 0; j < 3; j++) col[i * 3 + j] = c[j] / s; for (let j = 0; j < 4; j++) srf[i * 4 + j] = u[j] / s; kd[i] = B.kind;
      for (const o of dyes) if (near(o, x, y, z, .01)) { const w = Math.max(0, Math.min(1, .5 - dist(o, x, y, z) / o.k)); for (let j = 0; j < 3; j++) col[i * 3 + j] += (o.col[j] - col[i * 3 + j]) * w; srf[i * 4] += (o.surf[0] - srf[i * 4]) * w; }
      weigh(i, x, y, z, si, sw, S);
    });
  }
  const rigid = o => (i, x, y, z, col, srf, kd, si, sw) => { col.set(o.col, i * 3); srf.set(o.surf, i * 4); kd[i] = o.kind; si[i * 4] = o.bone; sw[i * 4] = 1; };
  for (const { o, off, cuts, h, on, edge } of plates) { const [lo, hi] = hull([o], h * 2), U = under.filter(q => !q.neg && on.includes(q.bone)); emit(nets(lo, hi, h, (V, n) => raster(V, n, lo, h, o, h * 2, (_, x, y, z) => { const a = dist(o, x, y, z); if (a > h * 3) return a; const b = field(U, x, y, z); let d = smax(a, b - off, edge); d = Math.max(d, off * .2 - .012 - b); for (const c of cuts) d = smax(d, -Math.max(dist(c, x, y, z), off - .007 - b), .003); return d; })), rigid(o)); }
  for (const { o, off, h, turns, on } of mesh) { const [lo, hi] = hull([o], h * 2), U = under.filter(q => !q.neg && on.includes(q.bone)); emit(nets(lo, hi, h, (V, n) => raster(V, n, lo, h, o, h * 2, (_, x, y, z) => { const a = dist(o, x, y, z); return a > h * 3 ? a : Math.max(a, field(U, x, y, z) - off); })), (i, x, y, z, col, srf, kd, si, sw) => { rigid(o)(i, x, y, z, col, srf, kd, si, sw); srf[i * 4 + 3] = Math.atan2(x - o.c[0], z - o.c[2]) / 6.28318 * turns; si[i * 4] = 0; weigh(i, x, y, z, si, sw, U); }); }
  if (kit) out.push(kit);
  let n = 0, t = 0; for (const g of out) { n += g.position.length / 3; t += g.index ? g.index.length : g.position.length / 3; }
  const R = { position: new Float32Array(n * 3), normal: new Float32Array(n * 3), color: new Float32Array(n * 3), surf: new Float32Array(n * 4), kind: new Float32Array(n), skinIndex: new Uint16Array(n * 4), skinWeight: new Float32Array(n * 4) }, index = new Uint32Array(t); n = t = 0;
  for (const g of out) { const c = g.position.length / 3; for (const k in R) R[k].set(g[k], n * R[k].length / (R.position.length / 3)); if (g.index) for (const i of g.index) index[t++] = i + n; else for (let i = 0; i < c; i++) index[t++] = i + n; n += c; }
  shade(R, [...solid, ...hard]); return { ...R, index };
}
/** Occlusion ambiante cuite : le champ grossier de tout le personnage dit combien d'espace libre entoure chaque sommet. */
function shade(g, P) {
  const h = .032, [lo, hi] = hull(P, .16), n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / h) + 1), V = new Float32Array(n[0] * n[1] * n[2]).fill(.16); for (const o of P) raster(V, n, lo, h, o, .15, (v, x, y, z) => Math.min(v, dist(o, x, y, z)));
  const at = (x, y, z) => { x = (x - lo[0]) / h; y = (y - lo[1]) / h; z = (z - lo[2]) / h; const i = x | 0, j = y | 0, k = z | 0; if (i < 0 || j < 0 || k < 0 || i > n[0] - 2 || j > n[1] - 2 || k > n[2] - 2) return .16; const a = x - i, b = y - j, c = z - k, q = i + (j + k * n[1]) * n[0], Y = n[0], Z = n[0] * n[1], L = o => V[q + o] + (V[q + o + 1] - V[q + o]) * a, U = L(0), D = L(Z); return (U + (L(Y) - U) * b) * (1 - c) + (D + (L(Z + Y) - D) * b) * c; };
  const p = g.position, m = g.normal, c = g.color, s = g.surf; for (let i = 0, v = 0; i < p.length; i += 3, v++) { if (s[v * 4 + 2] > .8) continue; let o = 0; for (const [d, w] of [[.03, .3], [.07, .35], [.13, .35]]) o += w * Math.max(0, Math.min(1, (at(p[i] + m[i] * d, p[i + 1] + m[i + 1] * d, p[i + 2] + m[i + 2] * d) + .012) / d)); o = .32 + .68 * Math.min(1, o * 1.15); c[i] *= o; c[i + 1] *= o ** 1.06; c[i + 2] *= o ** 1.1; }
}

// Côté Worker : une commande par niveau de détail, réponse par transfert de mémoire.
if (typeof WorkerGlobalScope !== 'undefined' && globalThis instanceof WorkerGlobalScope) onmessage = e => { const r = sculpt(e.data); postMessage(r, Object.values(r).map(a => a.buffer)); };
