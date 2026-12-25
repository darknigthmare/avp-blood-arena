// Arènes : sol, obstacles, tribunes, foule instanciée, paysage streamé par blocs avec LOD.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { W, H, EXPRESS_GRID } from './data.js';
import { surface, NOISE, clock, wet } from './scene.js';
export const CELL = 2;
export const DECK = 1.7; // hauteur d'une passerelle, en mètres
let LV = null; // couches de l'arène affichée : une seule à la fois
export const lift = (x, y) => LV ? LV[y * W + x] * DECK / 2 : 0;
export const pos = (x, y, h = 0) => new T.Vector3((x - W / 2 + .5) * CELL, h + lift(x, y), (y - H / 2 + .5) * CELL);
const DIR4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], lvAt = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : LV[y * W + x];
const rampDir = (x, y) => DIR4.find(([dx, dy]) => lvAt(x + dx, y + dy) === 2) || [1, 0];
/** Hauteur des quatre coins d'une case (NO, NE, SO, SE) : plate, ou inclinée sur une rampe. */
export function corners(x, y) { const v = LV ? lvAt(x, y) : 0; if (v !== 1) return Array(4).fill(v ? DECK : 0); const [dx, dy] = rampDir(x, y); return [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => a * dx + b * dy > 0 ? DECK : 0); }
function decks(k, a) { // blocs pleins, rampes, liserés et garde-corps du côté du vide
  const steel = '#59636e'; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = lvAt(x, y); if (!v) continue; const c = pos(x, y), X = c.x, Z = c.z;
    if (v === 2) {
      k.add(box(CELL, DECK - .12, CELL, .03), a.wall, { p: [X, (DECK - .12) / 2, Z], rough: .65, metal: .25 }); k.add(box(CELL - .04, .12, CELL - .04, .03), a.ground, { p: [X, DECK - .06, Z], rough: .7, metal: .3 });
      for (const [dx, dy] of DIR4) if (!lvAt(x + dx, y + dy)) { const al = dx === 0, s = al ? [CELL, .07, .07] : [.07, .07, CELL], p = [X + dx * (CELL / 2 - .03), 0, Z + dy * (CELL / 2 - .03)]; k.add(box(...s, .02), a.line, { p: [p[0], DECK - .02, p[2]], emit: 1.8 }); k.add(box(...s, .02), steel, { p: [p[0], DECK + .42, p[2]], metal: .8, rough: .35 }); for (const q of [-.9, 0, .9]) k.add(cyl(.035, .035, .46, 6), steel, { p: [p[0] + (al ? q : 0), DECK + .2, p[2] + (al ? 0 : q)], metal: .8, rough: .35 }); k.add(box(al ? 1.3 : .06, .8, al ? .06 : 1.3, .02), '#20272e', { p: [X + dx * CELL / 2, .8, Z + dy * CELL / 2], rough: .5, metal: .4 }); }
    } else { const [dx, dy] = rampDir(x, y), L = Math.hypot(CELL, DECK), an = Math.atan2(DECK, CELL), n = 7;
      for (let i = 0; i < n; i++) { const h = DECK * (i + .5) / n, q = -1 + (i + .5) * 2 / n; k.add(box(dx ? CELL / n + .01 : CELL - .1, h, dx ? CELL - .1 : CELL / n + .01, .02), i % 2 ? a.wall : steel, { p: [X + dx * q, h / 2, Z + dy * q], rough: .7, metal: .3 }); }
      for (const s of [-1, 1]) k.add(box(dx ? L : .07, .07, dx ? .07 : L, .02), a.line, { p: [X + (dx ? 0 : s * .96), DECK / 2 + .1, Z + (dx ? s * .96 : 0)], r: dx ? [0, 0, dx * an] : [-dy * an, 0, 0], emit: 1.6 }); }
  }
}
const rnd = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const C = c => new T.Color(c);

/** Assembleur : fusionne des primitives colorées en une seule géométrie (surf = rugosité, métal, émission, nacre). */
export class Kit {
  constructor() { this.g = []; }
  add(geo, color, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], rough = .7, metal = 0, emit = 0, irid = 0, bone = 0, kind, m } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(), n = g.attributes.position.count, c = C(color); g.deleteAttribute('uv');
    if (typeof s === 'number') s = [s, s, s];
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(...s))); if (m) g.applyMatrix4(m);
    const fill = (k, v) => { const a = new Float32Array(n * v.length); for (let i = 0; i < a.length; i++) a[i] = v[i % v.length]; g.setAttribute(k, new T.BufferAttribute(a, v.length)); };
    fill('color', [c.r, c.g, c.b]); fill('surf', [rough, metal, emit, irid]); if (kind != null) fill('kind', [kind]);
    if (bone != null) { g.setAttribute('skinIndex', new T.BufferAttribute(new Uint16Array(n * 4).map((_, i) => i % 4 ? 0 : bone), 4)); fill('skinWeight', [1, 0, 0, 0]); }
    this.g.push(g); return this;
  }
  done(skin) { const g = mergeGeometries(this.g); if (!skin) { g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); } this.g.forEach(x => x.dispose()); return g; }
}
export const kitMat = ({ surf, ...o } = {}) => surface(new T.MeshStandardMaterial({ vertexColors: true, ...o }), { attr: true, ...surf });
const box = (x, y, z, r = .06) => new RoundedBoxGeometry(x, y, z, 2, Math.min(r, x / 2.1, y / 2.1, z / 2.1)), cyl = (a, b, h, n = 14) => new T.CylinderGeometry(a, b, h, n), sph = (r, n = 14) => new T.SphereGeometry(r, n, n * .7 | 0), ico = (r, d = 1) => new T.IcosahedronGeometry(r, d);

// ---------- Obstacles par biome ----------
function runs(g) { // regroupe les cases voisines en rectangles
  const used = new Set(), out = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = g[y * W + x]; if (!v || v === 3 || used.has(y * W + x)) continue; let w = 1, h = 1;
    while (x + w < W && g[y * W + x + w] === v && !used.has(y * W + x + w)) w++;
    while (y + h < H && Array.from({ length: w }, (_, i) => g[(y + h) * W + x + i]).every(q => q === v)) h++;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) used.add((y + j) * W + x + i);
    out.push({ v, w: w * CELL, d: h * CELL, c: pos(x + (w - 1) / 2, y + (h - 1) / 2) });
  }
  return out;
}
function obstacle(k, a, o, R) {
  const { w, d, c, v } = o, X = c.x, Z = c.z, at = (g, col, x, y, z, e = {}) => k.add(g, col, { ...e, p: [X + x, y, Z + z] }), hi = v === 2, m = .16;
  switch (a.props || a.biome) {
    case 'lab': for (let j = 0; j < d / 2; j++) for (let i = 0; i < w / 2; i++) { const x = -w / 2 + 1 + i * 2, z = -d / 2 + 1 + j * 2; // cuves de croissance et spécimens, paillasses vitrées
        if (hi) { at(cyl(.86, .94, .5, 16), '#3a3f44', x, .25, z, { metal: .7, rough: .35 }); at(cyl(.7, .7, 2, 24), '#a83a34', x, 1.45, z, { rough: .05, irid: .5, emit: .55 }); at(cyl(.84, .8, .4, 16), '#d9d6cc', x, 2.62, z, { metal: .4, rough: .3 }); at(cyl(.74, .74, .06, 24), a.line, x, .56, z, { emit: 2.6 }); for (let q = 0; q < 3; q++) { const t = q * 2.094 + .5; at(box(.1, 2.1, .1, .03), '#d9d6cc', x + Math.cos(t) * .76, 1.45, z + Math.sin(t) * .76, { metal: .5, rough: .3 }); at(sph(.2 - q * .03, 9), '#2a0a0e', x + Math.cos(t) * .56, 1.2 + q * .36, z + Math.sin(t) * .56, { s: [1, 1.7, 1], rough: .2 }); } }
        else { at(box(1.8, .74, 1.3, .06), '#d9d6cc', x, .37, z, { rough: .35 }); at(box(1.84, .06, 1.36, .02), '#3a3f44', x, .77, z, { rough: .15 }); for (const q of [-.55, 0, .55]) { at(cyl(.13, .13, .34, 12), '#c8483e', x + q, .96, z, { rough: .05, emit: .8 }); at(box(.3, .1, .02, .01), a.line, x + q, .5, z + .66, { emit: 1.6 }); } } } break;
    case 'cells': if (hi) for (let j = 0; j < d / 2; j++) for (let i = 0; i < w / 2; i++) { const x = -w / 2 + 1 + i * 2, z = -d / 2 + 1 + j * 2; // modules habités : porte, hublot, bouche d'air
        at(box(1.86, 2.5, 1.86, .14), i + j & 1 ? a.wall : '#5b646c', x, 1.25, z, { rough: .6, metal: .35 }); at(box(1.9, .1, 1.9, .03), a.line, x, 2.32, z, { emit: 1.5 }); at(box(1.5, .34, 1.5, .1), '#39424a', x, 2.66, z, { metal: .7, rough: .4 });
        for (const s of [-1, 1]) { at(box(.8, 1.6, .08, .03), '#262d34', x, .86, z + s * .93, { metal: .6, rough: .4 }); at(box(.5, .16, .1, .02), R() > .4 ? '#ffd9a0' : '#7fd8ff', x, 1.42, z + s * .95, { emit: 2.4 }); at(cyl(.3, .3, .08, 16), '#8fd6ff', x + s * .93, 1.5, z, { r: [0, 0, 1.57], emit: .9, rough: .1 }); } }
      else for (let j = 0; j < d / 2; j++) for (let i = 0; i < w / 2; i++) { const x = -w / 2 + 1 + i * 2, z = -d / 2 + 1 + j * 2; at(box(.5, .95, 1.8, .12), '#8b9299', x, .48, z, { rough: .85 }); at(box(.8, .3, 1.84, .08), '#767d84', x, .15, z, { rough: .9 }); for (const q of [-.6, 0, .6]) at(box(.54, .22, .26, .03), a.line, x, .7, z + q, { emit: .7 }); } break;
    case 'cavern': for (let j = 0; j < d / 2; j++) for (let i = 0; i < w / 2; i++) { const x = -w / 2 + 1 + i * 2, z = -d / 2 + 1 + j * 2; // colonnes coulées, inclusions d'ambre
        if (hi) { let y = 0; for (let q = 0; q < 7; q++) { const h = .62, r = .86 - Math.sin(q / 6 * Math.PI) * .32; at(cyl(r * (.86 + R() * .2), r, h, 9), q % 2 ? a.wall : '#5a3f2e', x + (R() - .5) * .1, y + h / 2, z + (R() - .5) * .1, { r: [0, R() * 3, 0], rough: .35, irid: .15 }); y += h * .92; } for (let q = 0; q < 5; q++) at(sph(.15 + R() * .13, 8), a.line, x + Math.cos(q * 1.9) * .62, .5 + q * .62, z + Math.sin(q * 1.9) * .62, { emit: 1.5, s: [1, 1.5, 1], rough: .1 }); }
        else { for (let q = 0; q < 4; q++) at(new T.TorusGeometry(.7 - q * .05, .13, 7, 14, Math.PI), q % 2 ? a.wall : '#6b4c38', x, .05, z - .66 + q * .44, { rough: .4, irid: .15 }); at(sph(.34, 10), a.line, x, .42, z, { emit: 1.3, s: [1, .7, 1.7], rough: .1 }); } } break;
    case 'orbit': if (hi) for (let j = 0; j < d / 2; j++) for (let i = 0; i < w / 2; i++) { const x = -w / 2 + 1 + i * 2, z = -d / 2 + 1 + j * 2; at(cyl(.8, .92, .5, 8), '#39434f', x, .25, z, { metal: .8, rough: .35 }); at(cyl(.62, .62, 1.9, 24), '#9fd4ff', x, 1.4, z, { emit: .5, rough: .06 }); for (let q = 0; q < 4; q++) { const t = q * 1.571 + .785; at(box(.16, 2, .16), '#cdd6df', x + Math.cos(t) * .7, 1.4, z + Math.sin(t) * .7, { metal: .8, rough: .3 }); } at(cyl(.9, .78, .4, 8), '#cdd6df', x, 2.5, z, { metal: .7, rough: .3 }); at(sph(.3, 12), a.line, x, 1.4, z, { emit: 3 }); }
      else { at(box(w - .3, .74, d - .5, .16), '#cdd6df', 0, .4, 0, { metal: .4, rough: .3 }); at(box(w - .7, .06, d - 1.1, .02), '#15202c', 0, .8, 0, { rough: .1 }); for (let i = 0; i < w; i++) at(box(.4, .05, .12, .02), i % 3 ? a.line : '#ffb36a', -w / 2 + .5 + i, .83, 0, { emit: 2.2 }); at(box(w - .26, .06, d - .44, .02), a.line, 0, .2, 0, { emit: 1.4 }); } break;
    case 'port': if (hi) for (let l = 0; l < 2; l++) { // conteneurs nervurés
        const col = ['#b4552a', '#2e5f74', '#8a8f45', '#7b3140'][(R() * 4) | 0], long = w >= d, L = (long ? w : d) - m * 2, D = (long ? d : w) - m * 2, y = .75 + l * 1.5, rot = [0, long ? 0 : Math.PI / 2, 0];
        at(box(L, 1.42, D), col, 0, y, 0, { r: rot, rough: .55, metal: .35 }); for (let i = 0; i < L / .32; i++) for (const s of [-1, 1]) { const q = -L / 2 + .2 + i * .32; if (q < L / 2 - .1) at(box(.13, 1.2, .08, .02), col, long ? q : s * D / 2, y, long ? s * D / 2 : q, { r: rot, rough: .55, metal: .35 }); }
        for (const s of [-1, 1]) at(box(.12, .12, D + .06, .02), a.line, long ? s * L / 2 : 0, y + .66, long ? 0 : s * L / 2, { r: rot, emit: l ? 1.4 : 0 });
      } else for (let i = 0; i < w / CELL; i++) for (let j = 0; j < d / CELL; j++) { const x = -w / 2 + 1 + i * CELL, z = -d / 2 + 1 + j * CELL; at(box(1.6, .95, 1.6), '#6d5a3c', x, .48, z, { rough: .85 }); for (const s of [-1, 1]) at(box(1.68, .14, .16, .02), '#2f3338', x, .48, z + s * .55, { metal: .7, rough: .4 }); at(box(.5, .06, .5, .02), a.line, x, .98, z, { emit: .9 }); } break;
    case 'volcano': if (hi) { at(box(w - .3, 2.5, d - .3, .2), '#4b403c', 0, 1.25, 0, { rough: .7, metal: .4 }); for (let i = 0; i < w / 2; i++) { const x = -w / 2 + 1 + i * 2; for (const s of [-1, 1]) at(box(1.1, .9, .12), '#ff5a16', x, 1, s * (d / 2 - .12), { emit: 3.2 }); at(cyl(.32, .42, 1.8), '#5e4a42', x, 3.2, 0, { metal: .6, rough: .5 }); at(new T.TorusGeometry(.36, .07, 8, 18), '#ff8a3a', x, 4.05, 0, { r: [1.57, 0, 0], emit: 2.2 }); } } else { at(box(w - .3, .8, d - .3, .12), '#5a4c46', 0, .4, 0, { metal: .5, rough: .5 }); at(box(w - .8, .1, d - .8, .04), '#ff4a10', 0, .82, 0, { emit: 2.4 }); } break;
    case 'sea': if (hi) { const r = .82; for (let j = 0; j < d / 2; j++) for (let i = 0; i < w / 2; i++) { const x = -w / 2 + 1 + i * 2, z = -d / 2 + 1 + j * 2; at(cyl(r, r, 2.6, 24), '#5c8791', x, 1.3, z, { metal: .65, rough: .35 }); at(sph(r, 20), '#6f9aa3', x, 2.6, z, { s: [1, .45, 1], metal: .65, rough: .35 }); for (const y of [.5, 1.4, 2.3]) at(new T.TorusGeometry(r + .02, .06, 8, 28), '#cfd9d6', x, y, z, { r: [1.57, 0, 0], metal: .9, rough: .25 }); at(box(.3, .3, .1), a.line, x, 1.85, z + r, { emit: 2 }); } } else { at(box(w - .4, .35, d - .4), '#4e6b73', 0, .2, 0, { metal: .5 }); for (let j = 0; j < d / 2; j++) { const z = -d / 2 + 1 + j * 2; at(cyl(.13, .18, .8), '#c8b04a', 0, .6, z, { metal: .5 }); at(new T.TorusGeometry(.5, .08, 8, 24), '#e0563a', 0, 1, z, { r: [1.57, 0, 0], metal: .4, rough: .35 }); for (const r of [0, 1.57]) at(box(.95, .06, .08, .02), '#e0563a', 0, 1, z, { r: [0, r, 0] }); } } break;
    case 'forest': if (hi) for (let j = 0; j < d / 2; j++) for (let i = 0; i < w / 2; i++) { const x = -w / 2 + 1 + i * 2, z = -d / 2 + 1 + j * 2; at(cyl(.62, .95, 4.6, 11), '#5a4531', x, 2.3, z, { rough: .95 }); for (let q = 0; q < 6; q++) { const t = q * 1.05 + R(); at(cyl(.1, .24, 1.3, 7), '#4e3c2a', x + Math.cos(t) * .75, .35, z + Math.sin(t) * .75, { r: [Math.sin(t) * 1.05, 0, -Math.cos(t) * 1.05], rough: .95 }); } for (let q = 0; q < 5; q++) at(cyl(.26, .3, .07, 12), '#c7ff70', x + Math.cos(q * 2.2) * .78, 1 + q * .55, z + Math.sin(q * 2.2) * .78, { emit: 1.1 }); } else { const L = Math.max(w, d) - .3, al = w >= d; at(cyl(.48, .55, L, 11), '#64503a', 0, .5, 0, { r: al ? [0, 0, 1.57] : [1.57, 0, 0], rough: .95 }); for (let i = 0; i < 9; i++) at(ico(.2 + R() * .22), '#4f7a35', (R() - .5) * (w - .7), .82 + R() * .12, (R() - .5) * (d - .7), { rough: 1, s: [1, .5, 1] }); } break;
    case 'desert': for (let j = 0; j < d / 2; j++) for (let i = 0; i < w / 2; i++) { const x = -w / 2 + 1 + i * 2, z = -d / 2 + 1 + j * 2; let y = 0; for (let q = 0; q < (hi ? 5 : 2); q++) { const h = hi ? .72 : .46, r = (hi ? .92 - q * .07 : .9 - q * .1); at(cyl(r * .94, r, h, 8), q % 2 ? '#e4cba9' : '#c8a57e', x + (R() - .5) * .12, y + h / 2, z + (R() - .5) * .12, { r: [0, R() * 3, 0], rough: .8 }); y += h * .97; } if (hi) at(new T.OctahedronGeometry(.34), '#ffb46b', x, y + .4, z, { emit: 1.6, rough: .2 }); } break;
    default: if (hi) for (let j = 0; j < d / 2; j++) for (let i = 0; i < w / 2; i++) { const x = -w / 2 + 1 + i * 2, z = -d / 2 + 1 + j * 2; at(box(1.7, .7, 1.7), '#5c7486', x, .35, z, { metal: .6, rough: .35 }); for (let q = 0; q < 6; q++) { const h = 1.4 + R() * 1.8, t = q * 1.05; at(cyl(.03, .32, h, 6), '#a9dcf2', x + Math.cos(t) * .42 * (q ? 1 : 0), .6 + h / 2, z + Math.sin(t) * .42 * (q ? 1 : 0), { r: [Math.sin(t) * .22, t, -Math.cos(t) * .22], rough: .08, metal: .1, emit: .22 }); } } else { at(box(w - .3, .75, d - .3, .12), '#7d97a8', 0, .38, 0, { metal: .6, rough: .3 }); at(box(w - .8, .1, .14, .03), a.line, 0, .78, 0, { emit: 2 }); at(box(w - .34, .14, d - .34, .07), '#eaf5fb', 0, .8, 0, { rough: .9 }); }
  }
}

// ---------- Sol ----------
function floor(stage, a, short) {
  const U = stage.floorU = { uMir: { value: stage.mirror?.texture || null }, uGloss: { value: a.biome === 'ice' ? .55 : wet.value * .85 }, uLine: { value: C(a.line) }, uCA: { value: C('#fff') }, uCB: { value: C('#fff') }, uRain: { value: ['rain', 'storm'].includes(stage.weather) ? 1 : 0 }, uKind: { value: ['port', 'volcano', 'sea', 'forest', 'desert', 'ice', 'cavern', 'orbit'].indexOf(a.biome) }, uHX: { value: short ? 18 : 24 }, uZ: { value: short ? new T.Vector2(8, 14) : new T.Vector2(14, 22) } };
  const m = new T.MeshStandardMaterial({ color: a.ground, roughness: .78, metalness: a.biome === 'volcano' || a.biome === 'sea' ? .45 : .08 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uWet: wet, uTime: clock });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec4 vC;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vC=gl_Position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;varying vec4 vC;uniform sampler2D uMir;uniform float uGloss,uWet,uTime,uRain,uKind;uniform vec3 uLine,uCA,uCB;uniform float uHX;uniform vec2 uZ;${NOISE}
      float ln(float d,float w){float a=fwidth(d);return smoothstep(w+a,w-a*.2,abs(d));}
      vec2 drip(vec2 p){vec2 g=vec2(0.);for(int k=0;k<2;k++){vec2 q=p*(k==0?.9:1.6)+float(k)*7.3,i=floor(q);float r=h21(i);vec2 c=fract(q)-.5-.28*vec2(h21(i+3.1)-.5,h21(i+9.7)-.5);float t=fract(uTime*1.1+r*13.),d=length(c);g+=normalize(c+1e-4)*sin((d-t*.45)*58.)*smoothstep(.07,0.,abs(d-t*.45))*(1.-t);}return g;}
      vec2 fl;float pud,mark;`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nvec2 P=vW.xz;float n=fbm(P*.35),n2=fbm(P*2.3);vec2 q=fract(P*.5);vec2 e=min(q,1.-q)*2.;float inF=step(abs(P.x),uHX)*step(abs(P.y),14.);
      float seam=max(ln(e.x,.018),ln(e.y,.018));vec3 base=diffuseColor.rgb;float tile=h21(floor(P*.5));
      if(uKind==4.){base*=.8+.35*fbm(P*vec2(.8,3.)+n*3.);}else if(uKind==3.){base*=.65+.6*n2;base=mix(base,vec3(.13,.2,.07),smoothstep(.5,.7,n)*.75);}else if(uKind==5.){base*=.75+.4*n;float cr=smoothstep(.03,.0,abs(fbm(P*.6+4.)-.5));base=mix(base,vec3(.8,.92,1.),cr*.55);}
      else{base*=.78+.2*tile+.3*(n2-.5);base=mix(base,base*vec3(1.1,.75,.55),smoothstep(.55,.75,n)*.55);}
      base*=1.-seam*.35*inF;mark=0.;float wear=.55+.45*smoothstep(.3,.6,n2);
      float bd=max(abs(P.x)-uHX,abs(P.y)-14.);mark=max(mark,ln(bd,.09)*wear);mark=max(mark,ln(P.x,.07)*step(abs(P.y),14.)*wear);mark=max(mark,ln(length(P)-4.,.07)*wear);
      vec3 pc=uLine;float gx=step(uHX-2.,abs(P.x))*inF*step(abs(P.y),4.);float st=smoothstep(.45,.5,abs(fract((P.x+P.y)*.5)-.5)*2.);vec3 gc=P.x<0.?uCA:uCB;base=mix(base,gc*.55,gx*(.35+.4*st)*wear);
      float zn=step(uZ.x,abs(P.x))*step(abs(P.x),uZ.y)*inF;base=mix(base,(P.x<0.?uCA:uCB)*.5,zn*.07);base=mix(base,pc*.8,mark*.85);
      pud=smoothstep(.5,.62,fbm(P*.22+8.)+.09*n2)*uWet;base*=mix(1.,.55,uWet*(.5+.5*pud));diffuseColor.rgb=base;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(roughness-.25*n2+(uKind==5.?-.45:0.),.05,1.);roughnessFactor=mix(roughnessFactor,mix(.32,.04,pud),uWet);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\nfl=vec2(n2-fbm(P*2.3+vec2(.12,0.)),n2-fbm(P*2.3+vec2(0.,.12)))*(1.-pud)*1.6+(uRain>0.?drip(P)*.22*(.35+pud):vec2(0.));fl+=vec2(ln(e.x,.03)*sign(q.x-.5),ln(e.y,.03)*sign(q.y-.5))*.25*(1.-pud)*(uKind==3.||uKind==4.?0.:1.);normal=normalize(normal+(viewMatrix*vec4(fl.x,0.,fl.y,0.)).xyz);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gc*gx*(.25+.2*sin(uTime*2.+P.y))*st+pc*mark*.12;`)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directSpecular=reflectedLight.directSpecular/(1.+reflectedLight.directSpecular*2.2);')
      .replace('#include <opaque_fragment>', `if(uGloss>.05){vec2 u=vC.xy/vC.w*.5+.5;vec2 of=fl*.06;vec3 V=normalize(vViewPosition);float fr=.05+.95*pow(1.-max(dot(V,normal),0.),4.);
        vec3 rf=min(texture2D(uMir,u+of).rgb,vec3(1.6));float k=uGloss*(uKind==5.?.55:mix(.22,1.,pud))*clamp(fr*2.2+.1,0.,.85);outgoingLight=mix(outgoingLight,rf,k);}\n#include <opaque_fragment>`);
  };
  const f = new T.Mesh(new T.PlaneGeometry(84, 60), m); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; return f;
}

// ---------- Stade ----------
function stadium(stage, a, G, short) {
  const gx = short ? 6 : 0;
  const dark = '#2b3138', R = rnd(9), seats = [[], [], [], []], ring = [[0, 1, 34], [0, -1, 34], [1, 0, 21], [-1, 0, 21]], kits = ring.map(() => new Kit()); G.side = ring.map(() => { const g = new T.Group(); G.add(g); return g; });
  for (const [n, [sx, sz, half]] of ring.entries()) { // gradins des quatre côtés, un groupe par côté : celui qui masque la caméra s'efface
    const k = kits[n];
    const L = half * 2, along = sz !== 0, base = along ? 17.5 : 28.5, rot = [0, along ? 0 : Math.PI / 2, 0];
    const put = (geo, col, off, y, u = 0, e = {}) => k.add(geo, col, { ...e, p: along ? [u, y, sz * off] : [sx * off, y, u], r: e.r || rot });
    put(box(L, 1.1, .35), a.wall, base - 1, .55, 0, { rough: .5, metal: .3 }); put(box(L, .09, .4, .03), a.line, base - 1, 1.15, 0, { emit: 1.7 });
    for (let i = 0; i < 8; i++) { put(box(L + i * 1.4, 1, 1.5, .05), i % 2 ? '#3a424b' : dark, base + .8 + i * 1.45, 1.1 + i * .82, 0, { rough: .8 }); for (let u = -L / 2 + 1; u < L / 2 - .5; u += .72) if (Math.abs(u % 12) > .9) seats[n].push(along ? [u + (R() - .5) * .2, 1.62 + i * .82, sz * (base + .8 + i * 1.45)] : [sx * (base + .8 + i * 1.45), 1.62 + i * .82, u + (R() - .5) * .2]); }
    put(box(L + 12, .3, 7, .1), a.wall, base + 12, 12.6, 0, { metal: .5, rough: .4, r: along ? [sz * -.16, 0, 0] : [0, Math.PI / 2, 0] });
    for (let u = -L / 2; u <= L / 2; u += L / 5) put(cyl(.16, .22, 12, 8), '#59636e', base + 13.6, 6, u, { metal: .7, rough: .4 });
    put(box(L + 8, .14, .14, .04), a.line, base + 8.9, 12.1, 0, { emit: 2.6 });
  }
  for (const x of [-1, 1]) for (const z of [-1, 1]) { // mâts d'éclairage
    const k = kits[z > 0 ? 0 : 1];
    k.add(cyl(.35, .6, 27, 10), '#4a545e', { p: [x * 34, 13.5, z * 26], metal: .7, rough: .4 }); const yaw = Math.atan2(-x * 34, -z * 26);
    const m = new T.Matrix4().makeRotationY(yaw).setPosition(x * 33.4, 27, z * 25.4); k.add(box(5, 2.8, .4), '#30373e', { m, metal: .5 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) k.add(cyl(.45, .45, .16, 14), '#fff4dc', { p: [-1.8 + i * 1.2, -.6 + j * 1.2, .26], r: [1.57, 0, 0], m, emit: 1 + 5 * stage.power });
  }
  const k = new Kit(); for (const s of [-1, 1]) { // portiques de but
    const x = s * (25.1 - gx); if (short) for (const z of [-1, 1]) { k.add(box(.5, 1, 9.4, .08), a.wall, { p: [s * 18.4, .5, z * 9.4], rough: .5, metal: .3 }); k.add(box(.54, .09, 9.4, .03), a.line, { p: [s * 18.4, 1.02, z * 9.4], emit: 1.7 }); for (let i = 0; i < 3; i++) k.add(box(1.7, 1.2 + i % 2 * .6, 2.2, .1), i % 2 ? '#3a424b' : a.wall, { p: [s * 21.4, .7, z * (6.4 + i * 3)], rough: .7, metal: .2 }); } for (const z of [-4.4, 4.4]) { k.add(box(.7, 5, .7, .12), a.wall, { p: [x, 2.5, z], metal: .5, rough: .4 }); k.add(box(.12, 4.4, .12, .03), '#ffffff', { p: [x - s * .38, 2.5, z], emit: 1.6 }); } k.add(box(.8, .7, 9.6, .15), a.wall, { p: [x, 5.2, 0], metal: .5, rough: .4 }); k.add(box(.12, .14, 8.6, .03), '#ffffff', { p: [x - s * .42, 4.85, 0], emit: 1.6 });
  }
  const m = new T.Mesh(k.done(), kitMat()); m.castShadow = m.receiveShadow = true; G.add(m); kits.forEach((q, i) => { const o = new T.Mesh(q.done(), m.material); o.castShadow = o.receiveShadow = true; G.side[i].add(o); });
  // cônes volumétriques des projecteurs
  const cm = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uT: clock, uI: { value: .11 * stage.power * (stage.S.fog > .007 ? 1.3 : .6) } }, vertexShader: 'varying vec3 vN,vV;varying float h;varying vec3 vP;void main(){h=uv.y;vP=position;vec4 m=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
    fragmentShader: `uniform float uT,uI;varying vec3 vN,vV,vP;varying float h;${NOISE}void main(){float e=pow(abs(dot(vN,vV)),2.2);float n=.55+.7*fbm(vP.xy*.22+uT*.25);gl_FragColor=vec4(vec3(1.,.95,.85)*uI*e*n*pow(h,1.7),1.);}` });
  G.cones = stage.lamps.map(l => { const d = l.position.distanceTo(l.target.position) + 8, g = new T.ConeGeometry(d * .5, d, 40, 1, true); g.translate(0, -d / 2, 0); const c = new T.Mesh(g, cm); c.position.copy(l.position); c.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), l.target.position.clone().sub(l.position).normalize()); c.renderOrder = 15; G.add(c); return c; });
  // champs d'énergie des buts
  G.gates = [-1, 1].map(s => { const g = new T.Mesh(new T.PlaneGeometry(8.2, 4.6), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uT: clock, uC: { value: C('#fff') }, uK: { value: 0 } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 vUv;uniform vec3 uC;uniform float uT,uK;${NOISE}void main(){vec2 u=vUv;float n=fbm(vec2(u.x*5.,u.y*3.-uT*.6));float l=smoothstep(.06,0.,abs(fract(u.y*9.-uT*.4+n)-.5));float e=pow(max(abs(u.x-.5),abs(u.y-.5))*2.,5.);gl_FragColor=vec4(uC*(n*.16+l*.22+e*.6)*(1.+uK*7.),1.);}` })); g.position.set(s * (25 - gx), 2.5, 0); g.rotation.y = Math.PI / 2; G.add(g); return g; });
  // écrans géants
  const cv = G.board = document.createElement('canvas'); cv.width = 1024; cv.height = 320; G.boardT = new T.CanvasTexture(cv); G.boardT.colorSpace = T.SRGBColorSpace;
  for (const z of [-1, 1]) { const b = new T.Mesh(new T.PlaneGeometry(19, 5.9), new T.MeshBasicMaterial({ map: G.boardT, color: new T.Color(1.5, 1.5, 1.5), fog: false })); b.position.set(0, 15.8, z * 27); b.rotation.y = z > 0 ? Math.PI : 0; b.rotation.x = z * -.12; const S = G.side[z > 0 ? 0 : 1]; S.add(b); const f = new T.Mesh(box(20, 6.8, .6, .2), surface(new T.MeshStandardMaterial({ color: '#20262c', metalness: .6, roughness: .4 }))); f.position.set(0, 15.8, z * 27.5); S.add(f); }
  return seats;
}
function crowd(stage, seats, cols, G) { // foule instanciée, animée par vertex shader ; LOD par densité et maillage
  const R = rnd(4), keep = Math.min(1, stage.q.crowd / seats.flat().length);
  const SK = .8, mk = lod => { // buste, épaules, bras pliés, jambes, tête et cheveux ; la rugosité SK marque ce qui garde sa propre teinte
    const k = new Kit(), s = lod ? 5 : 8, lathe = (P, n = s) => new T.LatheGeometry(P.map(p => new T.Vector2(...p)), n), arm = (a, b, r) => { const v = new T.Vector3(...b).sub(new T.Vector3(...a)), g = new T.CylinderGeometry(r * .8, r, v.length(), lod ? 3 : 5, 1, true); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize())); g.translate(...a.map((q, i) => (q + b[i]) / 2)); return g; };
    k.add(lathe(lod ? [[.14, .3], [.2, .72], [.05, .86]] : [[.15, .28], [.14, .42], [.19, .62], [.205, .74], [.14, .82], [.055, .86]]), '#ffffff', { s: [1, 1, .66], rough: .9 }); for (const x of [-1, 1]) { k.add(arm([x * .08, -.2, .02], [x * .085, .34, 0], .075), '#2b2f36', { rough: SK }); k.add(arm([x * .2, .75, 0], [x * .29, .5, .06], .062), '#ffffff', { rough: .9 }); k.add(arm([x * .29, .5, .06], [x * .235, .66, .24], .05), '#ffffff', { rough: .9 }); if (!lod) k.add(sph(.05, 4), '#c9a184', { p: [x * .23, .69, .27], rough: SK }); }
    k.add(sph(.105, lod ? 5 : 8), '#c9a184', { p: [0, .97, .01], s: [.88, 1.15, 1], rough: SK }); k.add(new T.SphereGeometry(.116, lod ? 5 : 8, lod ? 2 : 4, 0, 6.283, 0, 1.75), '#2a2019', { p: [0, .985, -.012], r: [-.35, 0, 0], s: [.9, 1.12, 1], rough: SK }); if (!lod) k.add(new T.CylinderGeometry(.052, .06, .08, 6, 1, true), '#c9a184', { p: [0, .87, 0], rough: SK }); return k.done(); };
  const mat = kitMat({ surf: { snow: 0 } }), inner = mat.onBeforeCompile; G.cheer = { value: 0 };
  mat.onBeforeCompile = s => { inner(s); s.uniforms.uTm = clock; s.uniforms.uCh = G.cheer; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTm,uCh;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvOP=position;vSurf=surf;{float r=fract(sin(dot(instanceMatrix[3].xz,vec2(12.98,78.2)))*43758.5);float t=uTm*(2.+r*3.)+r*40.;transformed.y+=abs(sin(t))*(.03+uCh*.45*r);if(abs(position.x)>.2)transformed.y+=uCh*.5*step(.45,position.y);transformed.x+=sin(t*.5)*.05;}`).replace('#include <color_vertex>', `#include <color_vertex>\nif(abs(surf.x-.8)<.01)vColor.rgb=color*(.4+.75*fract(instanceMatrix[3].x*7.31+instanceMatrix[3].z*3.17));`); };
  mat.customProgramCacheKey = () => 'crowd';
  const lods = [mk(0), mk(1)], o = new T.Object3D(), pal = [...cols, '#3b4654', '#59636e', '#7a5a48', '#2a2f36', '#8d8f93'];
  G.crowd = seats.map((all, n) => { const list = all.filter(() => R() < keep), m = new T.InstancedMesh(lods[1], mat, list.length); list.forEach((p, i) => { o.position.set(...p); o.rotation.y = Math.atan2(-p[0] * .4, -p[2]) + (R() - .5) * .6; o.scale.setScalar(.9 + R() * .25); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, C(pal[(R() * pal.length) | 0]).multiplyScalar(.7 + R() * .4)); }); m.receiveShadow = true; m.lods = lods; G.side[n].add(m); return m; });
}

// ---------- Paysage streamé ----------
const CH = 72;
const hash = (x, y) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const fb = (x, y, n = 4) => { let a = .5, s = 0; for (let i = 0; i < n; i++) { s += a * noise(x, y); x = x * 2.03 + 17; y = y * 2.03 + 5; a *= .5; } return s; };
export function height(b, x, z) {
  const d = Math.hypot(x * .8, z), k = Math.min(1, Math.max(0, (d - 58) / 95)), e = k * k * (3 - 2 * k), n = fb(x * .008 + 9, z * .008 + 3, 5), r = 1 - Math.abs(2 * fb(x * .006 + 40, z * .006, 5) - .95);
  const h = b === 'port' ? (z > -20 ? -6 : 3 + n * 6) : b === 'volcano' ? r ** 3 * 120 - 8 : b === 'sea' ? -14 + (r > .86 ? (r - .86) * 420 : 0) : b === 'forest' ? n * 46 - 8 : b === 'desert' ? n * 22 - 6 + Math.max(0, r - .75) * 130 : b === 'cavern' ? 14 + n * 46 + r * 34 : b === 'orbit' ? -90 : r ** 2.4 * 95 - 10;
  return -.35 + (h + .3) * e;
}
export class Terrain {
  constructor(stage, a, G) { this.stage = stage; this.a = a; this.G = G; this.map = new Map(); this.queue = []; this.pool = this.props(); this.made = 0;
    this.mat = surface(new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 }), { scale: .06, bump: 5, grime: .3 });
    if (['port', 'sea', 'volcano'].includes(a.biome)) this.water(); }
  props() { // chaque décor possède trois niveaux de détail
    const b = this.a.biome, mk = f => [0, 1, 2].map(l => { const k = new Kit(); f(k, l, rnd(31)); return k.done(); }), S = [12, 7, 5];
    const L = {
      cavern: [mk((k, l, R) => { let y = 0; for (let i = 0; i < [6, 4, 2][l]; i++) { const h = 24 / [6, 4, 2][l], q = 3.4 * (1 - y / 27); k.add(cyl(q * .72, q, h, S[l]), i % 2 ? '#6b4c38' : '#4a3630', { p: [R() * .6, y + h / 2, R() * .6], rough: .5, irid: .1 }); y += h; } for (let i = 0; i < [5, 2, 0][l]; i++) k.add(sph(.7, 6), this.a.line, { p: [Math.cos(i * 2.2) * 2.6, 3 + i * 3, Math.sin(i * 2.2) * 2.6], emit: 2.6, s: [1, 1.7, 1] }); }), mk((k, l) => k.add(ico(1.8, l ? 0 : 1), '#54403a', { p: [0, .4, 0], s: [1.3, .9, 1], rough: .6 }))],
      orbit: [mk((k, l) => { k.add(cyl(3, 3, 22, S[l] + 2), '#aab6c2', { p: [0, 78, 0], r: [1.57, 0, 0], metal: .5, rough: .4 }); for (const s of [-1, 1]) { k.add(box(18, .3, 7, .1), '#20365c', { p: [s * 13, 78, 0], metal: .3, rough: .2 }); if (l < 2) for (let i = 0; i < 5; i++) k.add(box(.12, .34, 7, .02), '#8fb4e8', { p: [s * (6 + i * 3.6), 78, 0], emit: .4 }); } k.add(sph(.5, 6), '#ff4a3a', { p: [0, 82, 9], emit: 6 }); }), mk((k, l) => k.add(ico(2.2, l ? 0 : 1), '#565d66', { p: [0, 70, 0], s: [1.4, .8, 1], rough: .95 }))],
      forest: [mk((k, l, R) => { k.add(cyl(.5, 1.1, 15, S[l]), '#4d3b2b', { p: [0, 7, 0], rough: .95 }); for (let i = 0; i < [9, 4, 1][l]; i++) { const t = i * 2.4, r = l === 2 ? 0 : 2.6; k.add(ico(l === 2 ? 6 : 2.7 + R() * 1.6, l ? 0 : 1), i % 2 ? '#2f5a2c' : '#3f6e33', { p: [Math.cos(t) * r, 12.5 + i * .75, Math.sin(t) * r], s: [1, .68, 1], rough: 1 }); } }), mk((k, l, R) => { for (let i = 0; i < [7, 4, 2][l]; i++) k.add(new T.ConeGeometry(.5, 2.4, 4), '#4f8038', { p: [R() * 1.6 - .8, 1, R() * 1.6 - .8], r: [R() - .5, R() * 3, R() - .5], rough: 1 }); })],
      desert: [mk((k, l, R) => { let y = 0; for (let i = 0; i < [6, 4, 2][l]; i++) { const h = 12 / [6, 4, 2][l], r = 3.2 - y * .13 + (i % 2) * .7; k.add(cyl(r * .93, r, h, S[l]), i % 2 ? '#dcbf98' : '#b98d62', { p: [R() * .5, y + h / 2, R() * .5], rough: .9 }); y += h; } }), mk((k, l) => k.add(ico(1.6, l ? 0 : 1), '#c59c70', { p: [0, .5, 0], s: [1.3, .7, 1], rough: .95 }))],
      ice: [mk((k, l, R) => { for (let i = 0; i < [6, 4, 2][l]; i++) { const h = 7 + R() * 11, t = i * 1.2; k.add(cyl(.08, 1.4, h, l ? 4 : 6), '#9fd3ea', { p: [Math.cos(t) * 1.6, h / 2 - .5, Math.sin(t) * 1.6], r: [Math.sin(t) * .28, 0, -Math.cos(t) * .28], rough: .1, emit: .07 }); } }), mk((k, l) => k.add(ico(2.1, l ? 0 : 1), '#dcebf4', { p: [0, .3, 0], s: [1.4, .7, 1], rough: .8 }))],
      volcano: [mk((k, l) => { k.add(cyl(1.7, 2.8, 26, S[l] + 2), '#3b3330', { p: [0, 13, 0], rough: .8, metal: .2 }); for (let i = 0; i < [3, 1, 0][l]; i++) k.add(new T.TorusGeometry(2.3 - i * .22, .16, 5, 14), '#ff6a22', { p: [0, 6 + i * 8, 0], r: [1.57, 0, 0], emit: 3 }); k.add(cyl(1.5, 1.7, .5, S[l]), '#ff4d12', { p: [0, 26, 0], emit: 4 }); }), mk((k, l) => k.add(ico(2.4, l ? 0 : 1), '#2a2321', { p: [0, .6, 0], s: [1.2, .8, 1], rough: .95 }))],
      sea: [mk((k, l) => { k.add(cyl(1, 1.3, 30, S[l]), '#dfe6e6', { p: [0, 14, 0], rough: .5 }); const n = l === 2 ? 0 : 3; for (let i = 0; i < n; i++) { const m = new T.Matrix4().makeRotationZ(i * 2.094).setPosition(0, 29, 1.6); k.add(box(.9, 14, .25, .08), '#f2f5f5', { p: [0, 7, 0], m }); } k.add(box(1.8, 1.8, 3.4, .3), '#c9d2d4', { p: [0, 29, 0] }); k.add(sph(.3, 6), '#ff3b2e', { p: [0, 30.4, 0], emit: 6 }); }), mk((k, l) => { k.add(box(9, 2, 4, .3), '#6a4a3c', { p: [0, 14.4, 0] }); if (l < 2) k.add(box(2.4, 3, 2.6, .2), '#d7d2c4', { p: [-2.4, 16.6, 0] }); k.add(sph(.25, 5), '#ffd98a', { p: [3.6, 16, 0], emit: 5 }); })],
      port: [mk((k, l, R) => { const h = 26 + R() * 8; k.add(box(11, h, 11, .3), '#39434f', { p: [0, h / 2, 0], rough: .6, metal: .2 }); if (l < 2) for (let y = 2; y < h - 2; y += l ? 3.6 : 2.2) for (let i = -2; i <= 2; i++) for (const s of [-1, 1]) if (R() > .45) { const c = R() > .3 ? '#ffd08a' : '#8fd8ff'; k.add(new T.PlaneGeometry(1.2, .9), c, { p: [i * 2.05, y, s * 5.56], r: [0, s > 0 ? 0 : Math.PI, 0], emit: 1.5 }); k.add(new T.PlaneGeometry(1.2, .9), c, { p: [s * 5.56, y, i * 2.05], r: [0, s * 1.57, 0], emit: 1.5 }); } k.add(box(9, 1.4, .3, .1), '#ff7a3a', { p: [0, h - 2, 5.7], emit: 2 }); }), mk((k, l) => { for (const x of [-6, 6]) k.add(box(1.1, 26, 1.1, .1), '#c9622c', { p: [x, 13, 0], metal: .4 }); k.add(box(15, 1.6, 1.6, .1), '#c9622c', { p: [0, 26, 0] }); k.add(box(1.3, 1.3, 34, .1), '#d8743a', { p: [0, 27.5, -6] }); if (l < 2) k.add(sph(.4, 6), '#ff3020', { p: [0, 28.8, -22], emit: 7 }); })] };
    return { geo: L[b], mat: kitMat() };
  }
  water() {
    const lava = this.a.biome === 'volcano', m = new T.MeshStandardMaterial({ color: lava ? '#1a0b06' : this.a.biome === 'sea' ? '#0c3a49' : '#0a1c26', roughness: lava ? .8 : .1, metalness: lava ? 0 : .15 });
    m.onBeforeCompile = s => { s.uniforms.uTime = clock; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;').replace('#include <project_vertex>', '#include <project_vertex>\nvQ=(modelMatrix*vec4(transformed,1.)).xz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vQ;uniform float uTime;${NOISE}float wv(vec2 p){return fbm(p*.09+uTime*vec2(.12,.05))+.5*fbm(p*.31-uTime*vec2(.1,.2));}`)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nfloat w0=wv(vQ);vec2 gw=vec2(wv(vQ+vec2(.5,0.))-w0,wv(vQ+vec2(0.,.5))-w0)*2.4*exp(-length(vViewPosition)*.004);normal=normalize(normal-(viewMatrix*vec4(gw.x,0.,gw.y,0.)).xyz);')
        .replace('#include <emissivemap_fragment>', lava ? '#include <emissivemap_fragment>\nfloat lv=smoothstep(.13,0.,abs(wv(vQ*.8)-.72));totalEmissiveRadiance+=vec3(6.,1.1,.12)*lv*lv;' : '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.5,.6,.62)*smoothstep(.98,1.15,wv(vQ))*.12;'); };
    const w = new T.Mesh(new T.PlaneGeometry(1600, 1600), m); w.rotation.x = -Math.PI / 2; w.position.y = lava ? -3.4 : -2.6; w.receiveShadow = false; this.G.add(w);
  }
  build(cx, cz, lod) {
    const n = [36, 18, 8][lod], b = this.a.biome, g = new T.PlaneGeometry(CH, CH, n, n); g.rotateX(-Math.PI / 2); const p = g.attributes.position, col = new Float32Array(p.count * 3), base = C(this.a.land), hi = C({ forest: '#6d7a4a', ice: '#eaf4fb', desert: '#e2c39a', volcano: '#54403a', sea: '#6b7d6d', port: '#3c4a55', cavern: '#6b5348', orbit: '#0c1118' }[b]), ox = cx * CH, oz = cz * CH, t = new T.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = height(b, ox + x, oz + z), edge = Math.abs(x) > CH / 2 - .01 || Math.abs(z) > CH / 2 - .01; p.setY(i, h - (edge && lod ? .5 * lod : 0)); t.copy(base).lerp(hi, Math.min(1, Math.max(0, h / 40 + noise((ox + x) * .05, (oz + z) * .05) * .5))); t.toArray(col, i * 3); }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals();
    const o = new T.Group(); o.position.set(ox, 0, oz); const m = new T.Mesh(g, this.mat); m.receiveShadow = lod === 0; m.visible = b !== 'orbit'; o.add(m);
    const R = rnd((cx * 7349 + cz * 9151) | 0), D = new T.Object3D(), num = { forest: [16, 34], desert: [2, 9], ice: [3, 9], volcano: [1, 10], sea: [1, 1], port: [4, 1], cavern: [8, 12], orbit: [1, 2] }[b];
    this.pool.geo.forEach((lods, k) => { // semis de décors
      const list = []; for (let i = 0; i < Math.round(num[k] * (k ? this.stage.q.grass : 1) * (lod === 2 && k ? 0 : 1)); i++) { const x = (R() - .5) * CH, z = (R() - .5) * CH, wx = ox + x, wz = oz + z, y = height(b, wx, wz), q = Math.hypot(wx * .8, wz); if (q < 66 || (b === 'sea' && R() > .3)) continue; if (b === 'port' && ((k === 0 && wz > -70) || (k === 1 && (wz > -20 || wz < -60)))) continue; if (b !== 'sea' && b !== 'orbit' && y < -2.4) continue; if (b === 'orbit' && (q < 110 || R() > .35)) continue; list.push([x, b === 'sea' ? -14 : b === 'orbit' ? -95 + R() * 90 : y - .3, z, R()]); }
      if (!list.length) return; const im = new T.InstancedMesh(lods[lod], this.pool.mat, list.length); list.forEach(([x, y, z, r], i) => { D.position.set(x, y, z); D.rotation.set(0, b === 'port' ? 0 : r * 6.28, 0); D.scale.setScalar(b === 'port' ? 1 : .7 + r * .8); if (b === 'port' && !k) D.scale.y = .5 + r * 1.3; D.updateMatrix(); im.setMatrixAt(i, D.matrix); }); im.castShadow = false; o.add(im);
    });
    this.made++; return o;
  }
  /** Charge/décharge les blocs autour de la caméra dans un budget de temps par image. */
  update(cam, budget = 3) {
    const cx = Math.round(cam.position.x / CH), cz = Math.round(cam.position.z / CH), key = cx + ',' + cz, R = this.stage.q.radius;
    if (key !== this.last || this.lastR !== R) { this.last = key; this.lastR = R; const want = new Map();
      for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) { const d = Math.hypot(i, j); if (d <= R + .3) want.set(`${cx + i},${cz + j}`, [d <= 1.5 ? 0 : d <= 3.2 ? 1 : 2, d]); }
      for (const [k, c] of this.map) if (!want.has(k)) { this.drop(c); this.map.delete(k); }
      this.queue = [...want].filter(([k, [l]]) => this.map.get(k)?.lod !== l).sort((a, b) => a[1][1] - b[1][1]); }
    const t = performance.now(); while (this.queue.length && performance.now() - t < budget) { const [k, [lod]] = this.queue.shift(), old = this.map.get(k), o = this.build(...k.split(',').map(Number), lod); o.lod = lod; this.G.add(o); this.map.set(k, o); if (old) this.drop(old); }
  }
  drop(o) { this.G.remove(o); o.children[0].geometry.dispose(); o.children.forEach(c => c.isInstancedMesh && c.dispose()); }
}

export function buildArena(stage, a, colA, colB, short = false) {
  const g = short ? EXPRESS_GRID : a.grid; LV = g.lv || null;
  const G = new T.Group(), k = new Kit(), R = rnd(a.id.length * 77 + 5); for (const o of runs(g)) obstacle(k, a, o, R); if (LV) decks(k, a);
  const m = new T.Mesh(k.done(), kitMat()); m.castShadow = m.receiveShadow = true; G.add(m); const f = floor(stage, a, short); G.add(f); G.floor = f;
  crowd(stage, stadium(stage, a, G, short), [colA, colB, colA, colB], G); G.terrain = new Terrain(stage, a, G);
  stage.noMirror = [f, stage.rain, stage.dust, ...G.cones];
  /** LOD de la foule et effacement des tribunes situées entre la caméra et le terrain. */
  G.view = (c, cut = true) => { const p = c.position, d = [p.z, -p.z, p.x, -p.x], e = [16, 16, 27, 27]; G.side.forEach((g, i) => { g.visible = !(cut && d[i] > e[i]); G.crowd[i].geometry = G.crowd[i].lods[d[i] > -14 ? 0 : 1]; }); };
  G.sides = flip => { const [l, r] = flip ? [colB, colA] : [colA, colB]; stage.floorU.uCA.value.set(l); stage.floorU.uCB.value.set(r); G.gates[0].material.uniforms.uC.value.set(l); G.gates[1].material.uniforms.uC.value.set(r); }; G.sides(false);
  G.score = (n, s, sub) => { const c = G.board.getContext('2d'), w = 1024; c.fillStyle = '#05080c'; c.fillRect(0, 0, w, 320); c.textAlign = 'center'; c.font = '600 44px "Arial Narrow",sans-serif'; [[colA, n[0], s[0], 210], [colB, n[1], s[1], 814]].forEach(([q, t, v, x]) => { c.fillStyle = q; c.fillRect(x - 180, 22, 360, 8); c.fillText(t, x, 84, 370); c.font = '800 190px "Arial Narrow",sans-serif'; c.fillText(v, x, 262); c.font = '600 44px "Arial Narrow",sans-serif'; }); c.fillStyle = '#dfe8ee'; c.fillText(sub, 512, 170, 220); G.boardT.needsUpdate = true; };
  G.dispose = () => { stage.scene.remove(G); G.traverse(o => { o.geometry?.dispose(); if (o.material) o.material.dispose(); }); G.boardT.dispose(); };
  if (a.biome === 'orbit') ringHull(G, a);
  stage.scene.add(G); return G;
}
/** Coque de l'anneau orbital : longerons et arceaux au-dessus du vide. */
function ringHull(G, a) { const k = new Kit(); k.add(new T.CylinderGeometry(58, 52, 5, 48), '#39434f', { p: [0, -3.1, 0], s: [1.15, 1, .85], metal: .6, rough: .45 }); k.add(new T.TorusGeometry(58, .5, 6, 64), a.line, { p: [0, -.6, 0], r: [1.57, 0, 0], s: [1.15, .85, 1], emit: 2 }); for (let i = 0; i < 16; i++) { const t = i / 16 * 6.283; k.add(box(1.2, 26, 2.2, .2), '#8b98a6', { p: [Math.cos(t) * 64, 9, Math.sin(t) * 47], r: [Math.sin(t) * -.28, -t, Math.cos(t) * .28], metal: .6, rough: .4 }); } const m = new T.Mesh(k.done(), kitMat()); m.receiveShadow = true; G.add(m); }
/** Vide la couche courante : hubs et vitrines sont plats. */
export const flat = () => { LV = null; };
export { box, cyl, sph, ico, rnd };
