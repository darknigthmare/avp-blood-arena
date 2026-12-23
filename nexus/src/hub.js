// Bases de campagne : transport, aire et récif. Chaque zone gagne des équipements visibles à chaque amélioration.
import * as T from 'three';
import { Kit, kitMat, Terrain, box, cyl, sph, ico, rnd } from './arena.js';
import { Actor } from './units.js';
import { FAC } from './data.js';
import { clock } from './scene.js';

const SPOT = { map: [[0, 9.5, 21], [0, 1.6, -2]], inf: [[-9, 4.2, 6.2], [-12, 1.3, -3]], arm: [[9, 4.2, 6.2], [12, 1.3, -3]], tac: [[0, 5, 3.4], [0, 1.2, -7]], rec: [[4, 4.6, 19], [7, 1, 8]] };
const AT = { inf: [-12, -3], arm: [12, -3], tac: [0, -7], rec: [7, 8] };
const LOOK = {
  ship: { deck: '#3b444d', trim: '#ffb347', a: '#59636e', b: '#c4622d', glow: '#ffd9a0', m: { metal: .6, rough: .45 } },
  aerie: { deck: '#c9ab84', trim: '#ffd27a', a: '#dcbf98', b: '#a9794f', glow: '#fff0b8', m: { rough: .85 } },
  reef: { deck: '#4a5b60', trim: '#7dffe0', a: '#d9a0b4', b: '#6f86a8', glow: '#a8fff0', m: { rough: .35, irid: .35 } } };

export function buildHub(stage, kind, a, fac, up) {
  const G = new T.Group(), k = new Kit(), L = LOOK[kind], R = rnd(kind.length * 31), col = FAC[fac].color, add = (g, c, x, y, z, e = {}) => k.add(g, c, { ...e, p: [x, y, z] }), E = n => ({ emit: n });
  // Plateforme, puis enveloppe propre à chaque base
  if (kind === 'ship') {
    add(box(42, 1, 30, .2), L.deck, 0, -.5, 0, L.m); for (let x = -20; x <= 20; x += 4) add(box(.12, .04, 29, .01), '#20272e', x, .01, 0); for (const s of [-1, 1]) { add(box(42, .06, .3, .02), L.trim, 0, .02, s * 13.6, E(1.6)); if (s < 0) for (let x = -18; x <= 18; x += 6) { add(box(.8, 9, .8, .1), L.a, x, 4.5, s * 14.4, L.m); add(box(5.1, 3.2, .3, .1), x % 12 ? L.b : '#39424b', x + 3, 1.6, s * 14.6, L.m); if (s < 0) add(box(4.6, 2.6, .08, .02), '#6fb4dc', x + 3, 5, s * 14.6, { rough: .05, irid: .6, emit: .12 }); } }
    for (let x = -18; x <= 18; x += 6) { add(box(.6, .6, 29, .1), L.a, x, 9.2, 0, L.m); add(box(.24, .1, 9, .03), L.glow, x, 8.8, -3, E(2.6)); } for (let i = 0; i < 9; i++) add(cyl(.18, .18, 40, 8), i % 3 ? '#59636e' : L.b, 0, 8.4 + i % 3 * .3, -13 + i * .5, { ...L.m, r: [0, 0, 1.57] });
    for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1; add(box(1.6 + R(), 1.2 + R(), 1.6, .1), [L.b, '#39424b', '#6b757e'][i % 3], s * (15 + R() * 4), .8 + (i % 5 === 0 ? 1.5 : 0), 3 + R() * 9, { ...L.m, r: [0, R() * .4, 0] }); }
  } else if (kind === 'aerie') {
    add(cyl(21, 16, 7, 40), L.deck, 0, -3.5, 0, L.m); add(new T.TorusGeometry(20, .25, 8, 64), L.trim, 0, .06, 0, { r: [1.57, 0, 0], metal: .8, rough: .3, emit: .3 }); for (let q = 0; q < 3; q++) add(new T.TorusGeometry(5 + q * 4.6, .06, 6, 64), '#8a6239', 0, .02, 0, { r: [1.57, 0, 0] });
    for (let i = 0; i < 14; i++) { const t = i / 14 * 6.283 + .2; if (Math.sin(t) > .62) continue; const x = Math.cos(t) * 18.6, z = Math.sin(t) * 18.6; add(cyl(.55, .8, 10, 10), L.a, x, 5, z, L.m); for (const y of [.4, 5, 9.6]) add(cyl(.95, .95, .4, 10), L.b, x, y, z, L.m); add(new T.ConeGeometry(.5, 3, 5), '#d9a93c', x, 11.4, z, { metal: .85, rough: .3 }); add(box(.9, 5, .06, .02), i % 2 ? col : '#f0e4c8', x * .955, 6, z * .955, { rough: .9, r: [0, -t + 1.57, 0] }); }
    for (let i = 0; i < 9; i++) add(ico(1 + R() * 2.4, 1), L.b, Math.cos(i * .7) * 22, -3 - R() * 3, Math.sin(i * .7) * 22, { rough: .95 });
  } else {
    add(new T.CylinderGeometry(20, 23, 6, 36), L.deck, 0, -3, 0, L.m); for (let i = 0; i < 90; i++) { const t = i * 2.4, q = 3 + Math.sqrt(i) * 1.85; add(sph(.18 + R() * .5, 8), i % 5 ? '#5d7076' : L.b, Math.cos(t) * q, -.05, Math.sin(t) * q, { ...L.m, s: [1, .35, 1] }); }
    for (let i = 0; i < 12; i++) { const t = i / 12 * 6.283 + .1; if (Math.sin(t) > .6) continue; const x = Math.cos(t) * 18, z = Math.sin(t) * 18; for (let q = 0; q < 9; q++) add(sph(1.5 - q * .11, 12), q % 2 ? L.a : '#f0d8d0', x * (1 - q * q * .006), .6 + q * 1.15, z * (1 - q * q * .006), { ...L.m, s: [1, .8, 1] }); for (let q = 0; q < 3; q++) add(sph(.26, 8), L.trim, x * .9, 1.6 + q * 2.4, z * .9 + q * .5 - .5, E(3)); }
    for (let i = 0; i < 26; i++) { const t = R() * 6.283, q = 13 + R() * 5, h = .8 + R() * 2.4; if (Math.sin(t) > .75) continue; add(new T.CylinderGeometry(.05, .16, h, 7), i % 2 ? '#ff8ab0' : '#8fb4ff', Math.cos(t) * q, h / 2, Math.sin(t) * q, { r: [R() - .5, 0, R() - .5], rough: .4 }); add(sph(.16, 8), i % 2 ? '#ffc0d4' : L.trim, Math.cos(t) * q, h, Math.sin(t) * q, E(1.6)); }
  }
  // Zones : le niveau 0 est un emplacement nu, chaque niveau ajoute un élément
  const pad = (z, w = 3.4) => { const [x, y] = AT[z]; add(cyl(w, w + .2, .16, kind === 'ship' ? 8 : 32), L.b, x, .08, y, L.m); add(new T.TorusGeometry(w - .1, .05, 6, 48), up[z] ? L.trim : '#4a5057', x, .18, y, { r: [1.57, 0, 0], ...(up[z] && E(2)) }); return [x, y]; };
  { const [x, z] = pad('inf'); for (let i = 0; i <= up.inf; i++) { const X = x - 2 + i * 1.5; add(box(1, .5, 2.2, .2), '#e4ebe8', X, .5, z, { rough: .5 }); add(box(.9, .16, .5, .07), col, X, .8, z - .7, { rough: .8 }); if (i) { if (kind === 'ship') add(cyl(.6, .6, 2.3, 18), '#a8f0d0', X, 1.05, z, { r: [1.57, 0, 0], rough: .05, irid: .6, emit: .22, s: [1, 1, .7] }); else add(sph(.8, 18), '#a8f0d0', X, 1, z, { rough: .05, irid: .8, emit: .25, s: [.8, .7, 1.4] }); add(box(.7, .5, .06, .02), '#8dffb0', X, 2, z - 1.4, E(1.8)); add(cyl(.04, .04, 1.9), L.a, X, .95, z - 1.45, L.m); } } }
  { const [x, z] = pad('arm'); for (let i = 0; i <= up.arm; i++) { const X = x - 2 + i * 1.5; add(box(1.25, 2.2, .5, .06), i % 2 ? L.a : L.b, X, 1.2, z - 1.6, L.m); for (let q = 0; q < 1 + i; q++) { add(cyl(.05, .05, 1.5, 8), '#cfd8df', X - .4 + q * .27, 1.3, z - 1.28, { metal: .9, rough: .25 }); add(box(.12, .3, .1, .02), col, X - .4 + q * .27, .8, z - 1.25, E(.6)); } } if (up.arm > 1) { add(cyl(.9, 1, .8, 12), '#39424b', x, .5, z + .8, L.m); add(cyl(.7, .7, .1, 20), '#ff7a2a', x, .92, z + .8, E(4)); } if (up.arm > 2) for (const s of [-1, 1]) { add(cyl(.1, .14, 2.6, 8), L.a, x + s * 1.3, 1.3, z + .8, L.m); add(box(1.2, .16, .16, .04), L.a, x + s * .8, 2.6, z + .8, L.m); add(cyl(.03, .1, .8, 6), '#ffd27a', x + s * .4, 2.1, z + .8, E(1)); } }
  { const [x, z] = pad('tac', 3.8); add(cyl(1.9, 1.5, .9, kind === 'ship' ? 8 : 28), L.a, x, .55, z, L.m); add(cyl(1.75, 1.75, .06, 32), '#10202a', x, 1.02, z, { rough: .08 }); for (let i = 0; i < up.tac; i++) { const s = (i - 1) * 2.6; add(box(2.2, 1.3, .08, .03), i % 2 ? '#8fd6ff' : L.trim, x + s, 2.7, z - 2.6, { emit: .8, r: [.15, s * -.12, 0] }); add(cyl(.05, .05, 2.2), L.a, x + s, 1.1, z - 2.7, L.m); } }
  { const [x, z] = pad('rec', 3.6); for (let i = 0; i <= up.rec + 1; i++) { const t = i * 1.05 + .4, X = x + Math.cos(t) * 2.3, Z = z + Math.sin(t) * 2.3; add(kind === 'ship' ? box(1.2, .45, .8, .15) : cyl(.6, .5, .5, 14), i % 2 ? col : L.a, X, .4, Z, { rough: .85, r: [0, -t, 0] }); } add(cyl(.6, .7, .5, 12), L.b, x, .4, z, L.m); add(kind === 'ship' ? cyl(.3, .3, .3, 12) : new T.ConeGeometry(.34, .8, 8), L.glow, x, .95, z, E(3)); for (let i = 0; i < up.rec; i++) add(box(.8, 1.7, .5, .06), ['#d8433a', '#3558c8', '#e8b05a'][i], x + 3.2, 1, z - 1.4 + i * .95, { rough: .4, emit: .15, r: [0, -1.57, 0] }); }
  const m = new T.Mesh(k.done(), kitMat({ surf: { snow: 0, grime: .3, bump: .5 } })); m.castShadow = m.receiveShadow = true; G.add(m);
  // Carte holographique de la table tactique
  const h = new T.Mesh(new T.PlaneGeometry(3, 3, 40, 40).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, wireframe: true, blending: T.AdditiveBlending, uniforms: { t: clock, c: { value: new T.Color(L.trim) } }, vertexShader: 'uniform float t;varying float h,r;void main(){vec3 p=position;r=length(p.xz);h=sin(p.x*3.+t*.4)*cos(p.z*2.6-t*.3)*.18+sin(p.x*7.)*.05;p.y+=.2+h;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'uniform vec3 c;varying float h,r;void main(){if(r>1.5)discard;gl_FragColor=vec4(c*(.35+h*3.),1.);}' })); h.position.set(AT.tac[0], 1.05, AT.tac[1]); G.add(h);
  const lights = Object.entries(AT).map(([z, [x, y]]) => { const l = new T.PointLight(z === 'inf' ? '#a8ffd8' : z === 'arm' ? '#ff9a5a' : L.glow, (kind === 'ship' ? 26 : 9) + up[z] * (kind === 'ship' ? 10 : 4), 15, 1.6); l.position.set(x, 4, y + 1); G.add(l); return l; });
  // Équipage présent
  const crew = FAC[fac].units.slice(0, 7).map((u, i) => { const A = new Actor(u.key, col), [x, z, y] = [[-9.2, -5.4, -.6], [15.2, -4.6, -1], [-2.9, -5.8, 1.9], [2.9, -5.6, -1.9], [4.4, 10.6, 2.2], [9.4, 10.4, -2.4], [-6, 7, .6]][i]; A.root.position.set(x, 0, z); A.yaw = A.body.rotation.y = y; A.ring.visible = false; G.add(A.root); return A; });
  G.terrain = new Terrain(stage, a, G); stage.floorU = null; stage.noMirror = []; stage.scene.add(G);
  G.spot = (z, t) => { const [p, l] = SPOT[z] || SPOT.map, tall = innerHeight > innerWidth ? 1.35 : 1; return { p: new T.Vector3(p[0] * tall + Math.sin(t * .15) * .7, p[1] * tall, p[2] * tall), l: new T.Vector3(...l).add(new T.Vector3(tall > 1 || innerWidth < 900 ? 0 : z === 'map' ? -4 : -3.2, 0, 0)) }; };
  G.tick = (dt, t, cam) => { h.rotation.y = t * .1; crew.forEach((A, i) => { A.update(dt, t, cam); A.ring.visible = false; if (!A.act && Math.random() < dt * .04) A.play(['special', 'cheer', 'pick'][i % 3], 1.6); }); lights[1].intensity = (kind === 'ship' ? 26 + up.arm * 10 : 9 + up.arm * 4) * (.85 + .15 * Math.sin(t * 9) * Math.sin(t * 3.1)); };
  G.view = G.sides = G.score = () => {}; G.cheer = { value: 0 }; G.gates = [];
  G.dispose = () => { crew.forEach(A => A.dispose()); stage.scene.remove(G); G.traverse(o => { o.geometry?.dispose(); if (o.material && o.material !== crew[0]?.mat) o.material.dispose(); }); };
  return G;
}
