// Acteurs : pose, démarche, réactions et niveaux de détail des personnages bâtis dans models.js.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Kit, kitMat, pos } from './arena.js';
import { UNITS, ACTIONS } from './data.js';
import { clipFor, named, blend } from './anim.js';
import { lookOf, lookKey, ARMS } from './looks.js';
import { TEX } from './library.js';
import { build, carved, hugger, STANCE, stanceOf, QUAD, TAIL } from './models.js';

const PI = Math.PI, cache = new Map(); let mat;
const geos = (d, look) => { const l = lookOf(d, look), k = `${d.fac}_${d.look}~${lookKey(l)}`; if (!cache.has(k)) cache.set(k, { ...build(d, l), k, use: 0, extra: !!(l.skin || l.arm) }); return cache.get(k); };
/** Une apparence choisie au Vestiaire quitte la mémoire avec son dernier porteur ; les modèles d'origine restent. */
const drop = g => { if (!--g.use && g.extra) { cache.delete(g.k); g.kill(); } };
/** `list` : couples [profil, apparence]. */
export const preload = list => { const L = [...new Set(list.map(([k, look]) => geos(UNITS[k], look)))]; hugger(); return carved().then(() => TEX.ready()).then(() => { if (Actor.detail > 1) L.forEach((g, i) => setTimeout(g.fine, i * 60)); }); };

const RISE = { k: [[.5, { c: [.75, .2, 0], n: [-.3, 0, 0], A: [-1.1, 0, -.2], F: [-.1], B: [-.6, 0, .3], E: [-.8], L: [-1.3], S: [1.4], R: [.1], T: [1.4], Y: -.3 }]] };
export class Actor {
  /** Niveau de gros plan : 0 jamais, 1 sculpté à la première approche de la caméra, 2 préparé dès le début du match. */
  static detail = 2;
  /** `key` : profil du jeu, ou fiche minimale { fac, look, species, f } pour une créature neutre. */
  constructor(key, color, away = 0, look) {
    const d = this.d = UNITS[key] || key, G = this.set = geos(d, look), { bones, g, scale, fine } = G; G.use++; this.gear = ARMS[lookOf(d, look).arm]; this.fine = fine; mat ||= kitMat({ surf: { snow: .35, bump: .5, grime: .22, kinds: true } }); this.root = new T.Group(); this.body = new T.Group(); this.root.add(this.body); this.heavy = d.f >= 5; this.scale = scale; this.stance = d.species === 'xenomorph' && STANCE[stanceOf(d.look)]; this.quad = QUAD.has(d.look); this.rear = 0; this.body.scale.setScalar(this.scale);
    this.b = {}; const B = bones.map(([n, p, x, y, z]) => { const b = new T.Bone(); b.position.set(x, y, z); b.rest = b.position.clone(); this.b[n] = b; return b; }); bones.forEach(([, p], i) => (p < 0 ? this.body : B[p]).add(B[i])); this.body.updateMatrixWorld(true);
    this.body.scale.setScalar(1); this.root.updateMatrixWorld(true); const sk = new T.Skeleton(B); this.mat = mat;
    this.lods = g.map((x, i) => { const m = new T.SkinnedMesh(x, mat); m.bind(sk, new T.Matrix4()); m.castShadow = m.receiveShadow = true; m.visible = false; m.boundingSphere = new T.Sphere(new T.Vector3(0, 1.2, 0), 4); this.body.add(m); return m; }); this.body.scale.setScalar(this.scale);
    this.ring = new T.Mesh(new T.PlaneGeometry(2.1, 2.1), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: new T.Color(color) }, s: { value: 0 }, t: { value: 0 }, hp: { value: 1 }, dim: { value: 1 }, sq: { value: away } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform vec3 c;uniform float s,t,hp,dim,sq;void main(){float r=mix(length(v),(abs(v.x)+abs(v.y))*.86,sq),a=atan(v.x,-v.y)/6.28318+.5;float w=fwidth(r);float ring=smoothstep(.72-w,.72,r)*smoothstep(.86+w,.86,r);vec3 k=a<hp?c*1.5:vec3(.05);float g=smoothstep(.95,.2,r)*.2;float o=s*smoothstep(.05,0.,abs(r-.93))*(.6+.4*sin(t*5.+a*50.));gl_FragColor=vec4(k*ring*dim+c*g*dim+vec3(1.6)*o,max(max(ring*.9,g),o)*(.35+.65*dim));}` }));
    this.ring.rotation.x = -PI / 2; this.ring.position.y = .04; this.root.add(this.ring); this.ring.renderOrder = 3; this.phase = Math.random() * 9; this.yaw = 0; this.walk = 0; this.speed = 0; this.act = null; this.fall = 0; this.gone = 0; this.state = {}; this.veil = 0;
  }
  /** Joue le geste d'une action ou un clip nommé. Renvoie le délai avant le contact, en secondes de jeu. */
  play(name, dur) {
    const old = { melee: 'strike', shoot: 'rivet', special: 'order', hit: 'hitF', cheer: null, throw: 'pass' }, n = this.n = (this.n || 0) + 1; let c;
    if (name === 'cheer') c = named(this.d, { yautja: 'cheerRoar', synthetic: 'cheerBow', xenomorph: 'screech' }[this.d.species] || ['cheerFists', 'cheerChest'][n % 2]);
    else c = name in ACTIONS || old[name] in ACTIONS ? clipFor(this.d, old[name] || name, n) : named(this.d, old[name] || name);
    const d = dur || c.d * (this.heavy ? 1.18 : 1); this.act = { c, t: 0, dur: d, mir: c.mir ?? (n % 2 === 0 && ['hitF', 'hitS', 'dodge'].includes(name)), leap: name === 'leap', loop: name === 'cheer' ? Math.max(1, Math.round((dur || c.d) / c.d)) : 1 }; return d * (c.h || .5);
  }
  face(p) { this.yaw = Math.atan2(p.x - this.root.position.x, p.z - this.root.position.z); }
  update(dt, t, cam) {
    const b = this.b, S = this.state, w = t * (this.heavy ? .8 : 1) + this.phase, sp = this.d.species, X = this.stance, H = this.heavy ? 1 : 0;
    let dy = this.yaw - this.body.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); this.body.rotation.y += dy * Math.min(1, dt * (H ? 7.5 : 11)); this.lean = (this.lean || 0) + (Math.max(-1, Math.min(1, dy)) * .22 * (this.moving || 0) - (this.lean || 0)) * Math.min(1, dt * 8);
    const down = S.prone || S.out ? 1 : 0; this.fall += (down - this.fall) * Math.min(1, dt * (down ? 9 : 3.4)); if (this.fall < .01) this.fall = 0;
    this.moving = (this.moving || 0) + ((this.speed > .1 ? 1 : 0) - (this.moving || 0)) * Math.min(1, dt * 10); const q0 = this.walk; this.walk += this.speed * dt * (this.quad ? 1.55 : H ? 1.75 : 2.1) / Math.sqrt(this.scale / 1.2);
    const m = this.moving, q = this.walk, F = this.fall, run = Math.min(1, this.speed / 7), br = Math.sin(w * 1.7), tired = 1 + (1 - (S.hp ?? 1)) * 1.6; if (m > .4 && Math.floor(q0 / PI) !== Math.floor(q / PI)) this.onStep?.(this, Math.floor(q / PI) % 2 ? 1 : -1);
    let k = 0; const a = this.act; if (a) { a.t += dt; k = Math.min(1, a.t / a.dur); if (k >= 1) this.act = null; } else if (!m && !F && !S.carry && !S.guard && cam && Math.random() < dt * .09) this.play(['idleLook', 'idleCheck', 'idleRoll', 'idleShift'][Math.random() * 4 | 0]);
    let look = 0, tilt = 0; if (S.look && !F) { const x = S.look.x - this.root.position.x, z = S.look.z - this.root.position.z, y = Math.atan2(x, z) - this.body.rotation.y; look = Math.atan2(Math.sin(y), Math.cos(y)); look = Math.abs(look) > 2.2 ? 0 : Math.max(-.95, Math.min(.95, look)); tilt = Math.hypot(x, z) < 3 ? .12 : 0; } this.lk = (this.lk || 0) + (look - (this.lk || 0)) * Math.min(1, dt * 4);
    let P; {
      const st = Math.sin(q), sw = (.55 + .35 * run) * (H ? .85 : 1), g = S.guard ? .35 : 0, kb = Math.max(0, Math.cos(q)) * .95 * m, kc = Math.max(0, -Math.cos(q)) * .95 * m, sway = X ? Math.sin(q) * .06 * m + Math.sin(w * .8) * .025 : 0, rig = sp === 'synthetic' ? .55 : 1; // l'androïde bouge peu et droit
      P = { X: 0, Y: br * .012 * tired + (Math.abs(Math.cos(q)) * .06 - .03) * m * (1 + H * .7) * rig - (S.guard ? .12 : 0), Z: 0, p: [(.2 + run * .16) * m * .5, 0, this.lean + sway], c: [(S.guard ? .22 : .04) + .1 * m + br * .018 * tired + (1 - (S.hp ?? 1)) * .1, -st * .16 * m, (H ? Math.sin(q) * .06 * m : 0) - sway * .6], n: [-.06 + tilt , Math.sin(w * (X ? .9 : .5)) * (X ? .24 : .16) * rig * (1 - m) + this.lk, 0],
        L: [-st * sw * m - g, 0, .03 + H * .05], R: [st * sw * m - g * .3, 0, -.03 - H * .05], S: [kb + g + .04], T: [kc + g + .04], B: [st * .6 * m + .05 * br, 0, .14 + H * .1], A: [-st * .6 * m - .25, 0, -.14 - H * .1], E: [-.25 - .7 * m * run], F: [-.45 - .5 * m * run], w: (this.gear?.w || this.d.look) === 'bow' ? .5 : .95, t: [0, 0, 0], j: [0] };
      if (S.guard) Object.assign(P, { B: [-1.05, -.35, .1], A: [-1.1, .35, -.1], E: [-1.2], F: [-1] }); if (S.carry) { P.B = [-.75, -.55, .1]; P.E = [-1.25]; if (!m) { P.A = [-.75, .55, -.1]; P.F = [-1.2]; } }
      if (a) blend(P, a.c, a.loop > 1 ? k * a.loop % 1 : k, a.mir);
      const up = down ? 0 : Math.sin(Math.min(1, F * 1.15) * PI) * .9; if (up > .02) blend(P, RISE, .5 * up); // relevé : un genou, une main, puis debout
      const V = this.dv ||= Math.random() < .5 ? 1 : -1, face = S.out && this.dv > 0 ? -1 : 1, lie = F * F; P.p = [P.p[0] - 1.5 * lie * face, P.p[1], P.p[2] + lie * .12 * V]; P.Y += -lie * (b.hips.rest.y - .2); P.Z -= lie * .25 * face;
      if (F > .02) { P.A = P.A.map((v, i) => v + ([-.3, 0, -1.15][i] - v) * lie); P.B = P.B.map((v, i) => v + ([-.5, 0, 1][i] - v) * lie); P.L = P.L.map((v, i) => v + ([-.15, 0, .16][i] - v) * lie); P.R = P.R.map((v, i) => v + ([-.55, 0, -.12][i] - v) * lie); P.S = [P.S[0] * (1 - lie)]; P.T = [P.T[0] * (1 - lie) + lie * .9]; }
      let tail; if (X) { // posture de chasse : voûtée ou à quatre pattes ; un geste d'attaque redresse le quadrupède
        this.rear += ((a && !a.leap && (a.c.up ?? 1) ? Math.sin(k * PI) ** .5 : S.carry || S.guard ? .55 : 0) - this.rear) * Math.min(1, dt * 14); const U = STANCE.up, z = this.quad ? this.rear : 0, v = n => X[n] + (U[n] - X[n]) * z, on = 1 - lie, gal = this.quad ? 1 - z : 0;
        P.p[0] += v('p') * on; P.c[0] += v('c') * on; P.n = [P.n[0] + v('n') * on, P.n[1], P.n[2]]; for (const n of ['L', 'R']) P[n] = [P[n][0] * .7 + v('l') * on, P[n][1] || 0, P[n][2] || 0]; for (const n of ['S', 'T']) P[n] = [P[n][0] * .6 + v('s') * on];
        P.A = [P.A[0] * (1 - gal * .5) + v('a') * on - gal * Math.sin(q + .7) * .35 * m, P.A[1] || 0, P.A[2] || 0]; P.B = [P.B[0] * (1 - gal * .5) + v('a') * on + gal * Math.sin(q + .7) * .35 * m, P.B[1] || 0, P.B[2] || 0]; P.F = [P.F[0] * (1 - gal * .7) + v('f') * on, P.F[1] || 0, P.F[2] || 0]; P.E = [P.E[0] * (1 - gal * .7) + v('f') * on, P.E[1] || 0, P.E[2] || 0];
        const T_ = P.t, p0 = P.p[0]; tail = i => [i ? -.12 + i * .11 + T_[0] * .3 + Math.sin(w * 1.1 - i * .7) * .05 : -p0 + v('t') * on + T_[0] * .5, T_[1] * .32 + Math.sin(w * .9 - i * .75) * (.09 + .05 * m) + Math.sin(q - i * .6) * .09 * m, 0];
      }
      const P_j = P.j[0]; P = { hips: P.p, chest: P.c, head: P.n, aL: P.B, fL: P.E, aR: P.A, fR: P.F, lL: P.L, sL: P.S, lR: P.R, sR: P.T, prop: [P.w], back: [.05 + (.3 + run * .3) * m + Math.sin(w * 2.2) * .03 - (this.vy || 0) * .1, -this.lean, 0], X: P.X, Y: P.Y, Z: P.Z };
      if (tail) { for (let i = 0; i < TAIL; i++) P['t' + i] = tail(i); b.jaw.position.z = b.jaw.rest.z + .16 * P_j; }
    }
    // Amortissement propre à l'espèce : raide pour le synthétique, fluide pour le Xénomorphe. Il fond aussi les enchaînements.
    const damp = { human: 24, yautja: 26, synthetic: 46, xenomorph: 22 }[sp] - H * 5 + 40 * m, K = 1 - Math.exp(-dt * damp), hip = b.hips; if (hip.rotation.y > PI && (!a?.c.turn || k > .8)) hip.rotation.y -= 2 * PI; if (a?.c.turn && k > .8) P.hips[1] -= 2 * PI * (k < 1 && P.hips[1] > PI);
    for (const n in P) { if (n.length < 2) continue; const r = b[n]?.rotation, v = P[n]; if (!r) continue; r.x += (v[0] - r.x) * K; r.y += ((v[1] || 0) - r.y) * K; r.z += ((v[2] || 0) - r.z) * K; }
    const D3 = 1 - Math.exp(-dt * (damp + 6)); hip.position.x += (hip.rest.x + P.X - hip.position.x) * D3; hip.position.y += (hip.rest.y + P.Y - hip.position.y) * D3; hip.position.z += (hip.rest.z + P.Z - hip.position.z) * D3;
    if (a?.leap) { const y = Math.sin(k * PI) * 2.6; this.vy = (y - this.body.position.y) / Math.max(.001, dt) * .1; this.body.position.y = y; } else { this.body.position.y *= 1 - Math.min(1, dt * 14); this.vy = 0; }
    if (S.out) { this.gone = Math.min(1, this.gone + dt * .4); this.body.position.y = -Math.max(0, this.gone - .65) * 3.8; if (this.gone >= 1) this.root.visible = false; } else this.dv = 0;
    const D = cam ? cam.position.distanceTo(this.root.position) : 0, want = D < 26 && Actor.detail ? 0 : D < (Actor.detail ? 62 : 38) ? 1 : 2, ok = i => this.lods[i].geometry.index; if (!want) this.fine(); const l = ok(want) ? want : [1, 2, 0].find(ok) ?? -1; if (l !== this.lod) { this.lod = l; this.lods.forEach((x, i) => { x.visible = i === l; }); }
    if (b.kL) for (const s of ['L', 'R']) { const k_ = b['k' + s].rotation, r = -(hip.rotation.x + b['l' + s].rotation.x + b['s' + s].rotation.x) * (1 - F); k_.x += (Math.max(-.75, Math.min(.9, r)) * (S.out ? 0 : .8) - k_.x) * K; } // la semelle suit le sol
    this.veil += ((S.veil ? 1 : 0) - this.veil) * Math.min(1, dt * 4); this.ghost();
    const u = this.ring.material.uniforms; u.t.value = t; u.s.value = S.sel ? 1 : 0; u.hp.value += ((S.hp ?? 1) - u.hp.value) * Math.min(1, dt * 6); u.dim.value = S.acted ? .32 : 1; this.ring.visible = !S.out;
  }
  /** Position monde d'un os, pour attacher bouches à feu, traînées et projectiles. */
  bone(n, up = 0) { const o = this.b[n] || this.b.fR || this.b.head, v = new T.Vector3(); o.getWorldPosition(v); v.y += up; return v; }
  ghost() { // camouflage optique : matériau réfractant partagé
    const on = this.veil > .05; if (on === this.isG) return; this.isG = on; if (on) { Actor.g ||= new T.MeshPhysicalMaterial({ color: '#bfefff', transparent: true, opacity: .3, roughness: .05, metalness: 0, emissive: '#2b7f9a', emissiveIntensity: .35, iridescence: 1, iridescenceIOR: 1.4 }); }
    this.lods.forEach(x => { x.material = on ? Actor.g : this.mat; x.castShadow = !on; });
  }
  dispose() { drop(this.set); this.root.removeFromParent(); this.ring.geometry.dispose(); this.ring.material.dispose(); this.lods[0].skeleton.dispose(); this.aura?.material.dispose(); }
}
/** Le Nexus : capsule d'arène à anneaux gyroscopiques. */
export function makeNexus() {
  const g = new T.Group(), k = new Kit(); k.add(new T.IcosahedronGeometry(.2, 1), '#eaffff', { emit: 3 }); const core = new T.Mesh(k.done(), kitMat()); g.add(core); g.rings = [];
  for (let i = 0; i < 3; i++) { const q = new Kit(); q.add(new T.TorusGeometry(.32 + i * .065, .03, 8, 36), i % 2 ? '#2a3038' : '#c8d2da', { metal: .9, rough: .25 }); for (let j = 0; j < 4; j++) q.add(new RoundedBoxGeometry(.1, .1, .1, 1, .02), '#3df0ff', { p: [Math.cos(j * PI / 2) * (.32 + i * .065), Math.sin(j * PI / 2) * (.32 + i * .065), 0], emit: 2 }); const m = new T.Mesh(q.done(), core.material); m.castShadow = true; g.add(m); g.rings.push(m); }
  g.light = new T.PointLight('#55e8ff', 14, 9, 1.7); g.add(g.light);
  g.beam = new T.Mesh(new T.CylinderGeometry(.12, .5, 16, 20, 1, true).translate(0, 8, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { k: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float k;void main(){gl_FragColor=vec4(vec3(.2,.85,1.)*pow(1.-v.y,2.)*.4*k,1.);}' })); g.add(g.beam);
  g.tick = (dt, t, carried) => { g.rings.forEach((r, i) => { r.rotation.x += dt * (1 + i * .5); r.rotation.y += dt * (1.4 - i * .4); }); core.scale.setScalar(1 + Math.sin(t * 4) * .1); g.light.intensity = 12 + Math.sin(t * 4) * 4; g.beam.material.uniforms.k.value += ((carried ? .3 : 1) - g.beam.material.uniforms.k.value) * dt * 4; g.beam.rotation.set(0, 0, 0); }; return g;
}
export { pos };
