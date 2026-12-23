// Vue 3D d'un match : acteurs, lecture animée des événements du moteur, caméra, surbrillance, étiquettes.
import * as T from 'three';
import { W, H, ACTIONS, FAC, ARENA } from './data.js';
import { def, unit, at, roundOf, extraOf, isShootout, periodName, lastRound } from './engine.js';
import { buildArena, pos, CELL, corners, lift, flat, DECK } from './arena.js';
import { buildHub } from './hub.js';
import { Actor, makeNexus, preload } from './units.js';
import { FX } from './fx.js';
import { sfx, ambience, setMood } from './audio.js';

/** Damier de surbrillance épousant rampes et passerelles : un quadrilatère par case. */
function sheet() { const p = [], u = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const h = corners(x, y), X = (x - W / 2) * CELL, Z = (y - H / 2) * CELL, c = [[0, 0], [1, 0], [0, 1], [1, 1]]; for (const i of [0, 2, 1, 1, 2, 3]) { p.push(X + c[i][0] * CELL, h[i], Z + c[i][1] * CELL); u.push((x + c[i][0]) / W, 1 - (y + c[i][1]) / H); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); return g; }
const V = (x, y, z) => new T.Vector3(x, y, z), ease = k => k * k * (3 - 2 * k), idx = (x, y) => y * W + x;
const SHOT = { rivet: ['#ffd27a', 'shot'], bolter: ['#ff9a3d', 'shot'], scatter: ['#ffc27a', 'shot'], brine: ['#5ff5d5', 'wet'], ray: ['#ffd84a', 'ray'], chakram: ['#ffe9a0', 'miss'], sunbow: ['#ffe066', 'ray'], arc: ['#9ab8ff', 'arc'], sentryfire: ['#ffd27a', 'shot'], net: ['#e6ecf0', 'miss'], hyphae: ['#d9ffa0', 'wet'], bellow: ['#ffb0a0', 'horn'] };
export const teamColors = cfg => { const a = FAC[cfg.teams[0].fac].color, b = FAC[cfg.teams[1].fac].color; return [a, a === b ? '#f3f6f8' : b]; };

export class Board {
  constructor(stage, layer) {
    this.st = stage; this.layer = layer; this.fx = new FX(stage); this.actors = new Map(); this.w = []; this.speed = 1; this.t = 0; this.autoCam = true;
    this.view = { tx: 0, tz: 1, yaw: 0, pitch: .92, d: 44 }; this.goal = { ...this.view }; this.mode = 'menu'; this.nexus = makeNexus(); stage.scene.add(this.nexus); this.nexus.visible = false;
    this.map = new T.DataTexture(new Uint8Array(W * H * 4), W, H); this.map.needsUpdate = true;
    this.over = new T.Mesh(new T.PlaneGeometry(W * CELL, H * CELL).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { m: { value: this.map }, h: { value: new T.Vector3(-1, -1, 0) }, t: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform sampler2D m;uniform vec3 h;uniform float t;void main(){vec2 g=v*vec2(${W}.,${H}.),c=floor(g),q=abs(fract(g)-.5);vec4 k=texture2D(m,(c+.5)/vec2(${W}.,${H}.));float r=max(q.x,q.y);float e=smoothstep(.39,.42,r)*smoothstep(.475,.455,r);float f=step(r,.46);float a=k.a*(f*.26+e*.8);vec3 o=k.rgb*(1.+e);if(c==h.xy&&h.z>0.){float b=smoothstep(.36,.39,r)*step(r,.48)*step(.22,min(q.x,q.y)+.02*sin(t*6.));o=mix(o,vec3(1.8),max(b,.12));a=max(a,max(b,.14));}gl_FragColor=vec4(o,a);}` }));
    this.over.position.y = .07; this.over.renderOrder = 2; stage.scene.add(this.over); this.over.visible = false; this.ray = new T.Raycaster(); this.plane = new T.Plane(V(0, 1, 0), 0);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(64 * 3), 3)); this.path = new T.Line(g, new T.LineBasicMaterial({ color: new T.Color(3, 3, 3), fog: false })); this.path.frustumCulled = false; this.path.visible = false; stage.scene.add(this.path);
    stage.onThunder = d => sfx.thunder(d);
  }
  // ---------- Cycle de vie ----------
  scene(id, weather, hour, cols = ['#f28a1e', '#8aa7ff'], short = false) {
    const a = ARENA[id], key = [id, weather, hour, cols, short, this.st.q.id].join(); if (key === this.key) return; this.key = key; this.arena?.dispose(); this.st.setAtmosphere(a, weather || a.weather, hour ?? a.hour); this.arena = buildArena(this.st, a, ...cols, short); ambience(weather || a.weather); this.over.geometry.dispose(); this.over.geometry = sheet();
  }
  /** Base de campagne : décor navigable par zones, à la place de l'arène. */
  hub(kind, fac, up, zone) {
    const key = ['hub', kind, fac, Object.values(up), this.st.q.id].join(); if (key !== this.key) { this.key = key; this.arena?.dispose(); flat(); const a = ARENA[{ ship: 'dock', aerie: 'salt', reef: 'chapel' }[kind]]; const [w, h] = { ship: ['rain', 20.5], aerie: ['clear', 18.1], reef: ['mist', 2] }[kind]; this.st.setAtmosphere(a, w, h); this.arena = buildHub(this.st, kind, a, fac, up); ambience(w); }
    this.zone = zone; this.mode = 'hub';
  }
  load(cfg, s) {
    this.unload(); this.cfg = cfg; this.cols = teamColors(cfg); this.scene(cfg.arena, cfg.weather, cfg.hour, this.cols, !!cfg.express); preload([...new Set(s.units.map(u => u.key))]);
    for (const u of s.units) { const a = new Actor(u.key, this.cols[u.team]); a.id = u.id; a.root.visible = false; this.st.scene.add(a.root); const el = document.createElement('div'); el.className = 'tag t' + u.team; el.style.setProperty('--c', this.cols[u.team]); el.innerHTML = '<i></i><b></b>'; this.layer.append(el); a.el = el; this.actors.set(u.id, a); }
    this.nexus.visible = this.over.visible = true; this.sync(s, true);
  }
  unload() { this.gen = (this.gen || 0) + 1; for (const a of this.actors.values()) { a.dispose(); a.el.remove(); } this.actors.clear(); this.nexus.visible = this.over.visible = this.path.visible = false; this.fx.clear(); this.w.forEach(w => w.res()); this.w = []; this.figure(null); }
  figure(key) { this.fig?.dispose(); this.fig = null; if (!key) return; const a = this.fig = new Actor(key, FAC[key.split('_')[0]].color); a.root.position.set(0, 0, 0); this.st.scene.add(a.root); a.yaw = .3; }
  /** Recale toute la vue sur l'état logique. */
  sync(s, snap) {
    this.s = s; for (const u of s.units) {
      const a = this.actors.get(u.id), S = a.state; S.prone = u.prone; S.guard = u.guard; S.veil = u.veil; S.acted = u.acted && s.phase === 'play'; S.hp = u.hp / def(u).hp; S.carry = s.nexus.h === u.id; if (u.out && !S.out && snap) a.gone = 1; S.out = u.out;
      if (u.on) { a.root.visible = true; a.gone = 0; if (snap || !a.placed) { a.root.position.copy(pos(u.x, u.y)); a.yaw = a.body.rotation.y = this.facing(s, u.team); a.placed = true; } } else if (!u.out) { a.root.visible = false; a.placed = false; }
      a.el.firstChild.style.setProperty('--n', def(u).hp); a.el.firstChild.style.setProperty('--h', Math.max(0, u.hp)); a.el.lastChild.textContent = [u.prone && '⤓', u.snare && '⛓', u.supp && '▾', u.guard && '⛨', u.veil && '◌', u.order && '＋', u.tgt && '◎', u.key.includes('_L') && '★'].filter(Boolean).join(' ');
    }
    this.fx.sync(s, this.cols); this.arena.sides(s.half % 2 === 0); const n = s.nexus; this.held = n.h; if (n.h == null) this.free = pos(n.x, n.y, .8);
    this.arena.score(s.teams.map(t => FAC[t.fac].short.toUpperCase()), s.teams.map(t => t.score), s.phase === 'end' ? 'FINAL' : `${s.halves === 1 ? 'MISSION' : extraOf(s) ? isShootout(s) ? 'DÉPÔTS' : 'PROL.' : 'MT' + s.half} · R${roundOf(s)}`); setMood(s.phase !== 'play' ? 0 : extraOf(s) || s.objs.some(o => o.t === 'beast') || s.half === s.halves && (lastRound(s) - s.round < 2 || Math.abs(s.teams[0].score - s.teams[1].score) <= 3) ? 2 : 1);
  }
  facing(s, t) { return ((t === 0) === (s.half % 2 === 1) ? 1 : -1) * Math.PI / 2; }
  // ---------- Temps ----------
  anim(dur, f) { return new Promise(res => this.w.push({ t: 0, dur: Math.max(.001, dur), f, res })); }
  wait(d) { return this.anim(d); }
  // ---------- Lecture des événements ----------
  async play(evs, s) {
    let act = null; const A = id => this.actors.get(id), P = (id, h = 1.2) => { const p = A(id).root.position.clone(); p.y += h; return p; }, T_ = (id, txt, c) => this.text(P(id, 2.6), txt, c);
    const gen = this.gen; for (const e of evs) { if (gen !== this.gen) return; switch (e.e) {
      case 'begin': this.look(A(e.u)?.root.position); break;
      case 'act': { act = e; const a = A(e.u), c = ACTIONS[e.a], d = e.t != null ? A(e.t).root.position : e.x != null ? pos(e.x, e.y) : null; if (d && !['move', 'sprint', 'disengage'].includes(c.kind) && d.distanceTo(a.root.position) > .1) a.face(d); this.look(d && c.off ? a.root.position.clone().lerp(d, .5) : a.root.position); if (!['move', 'sprint', 'disengage', 'pickup', 'secure', 'pass', 'handoff', 'score', 'strike'].includes(e.a)) T_(e.u, c.name, '#dfeaf0');
        if (['shoot', 'snare', 'bellow'].includes(c.kind)) { a.play('shoot', .75); await this.wait(.28); } else if (['strike', 'tackle'].includes(c.kind)) { a.play('melee', .7); await this.wait(.26); } else if (['guard', 'stand', 'release'].includes(c.kind)) { a.state.guard = c.kind === 'guard'; if (c.kind === 'stand') a.state.prone = false; sfx.buff(); await this.wait(.35); } else if (['heal', 'patch', 'order', 'focus', 'veil', 'scan', 'duel', 'overclock', 'salvage', 'smoke', 'deploy'].includes(c.kind)) { a.play('special', .9); this.fx.wave(P(e.u, 0), this.cols[unit(s, e.u).team], c.kind === 'scan' ? 10 : 2.4, .8); (c.kind === 'scan' ? sfx.ray : sfx.buff)(); await this.wait(.5); if (c.kind === 'deploy' || c.kind === 'smoke') this.fx.sync(s, this.cols); } else if (['pickup', 'secure'].includes(c.kind)) { a.play('pick', .6); await this.wait(.3); } break; }
      case 'roll': T_(e.u, `${e.what} ${e.p} % · ${e.r}`, e.ok ? '#9dffb0' : '#ff8f7a'); if (e.what === 'Esquive') await this.wait(.15); break;
      case 'move': { const a = A(e.u), pts = e.path.map(q => pos(q.x ?? q % W, q.y ?? (q / W | 0))); if (pts[0].distanceTo(a.root.position) > .3) pts.unshift(a.root.position.clone()); for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], d = p.distanceTo(q), v = 7.4; a.face(q); a.speed = v; if (i % 2) sfx.step(); await this.anim(d / v, k => { a.root.position.lerpVectors(p, q, k); this.look(a.root.position, 1); }); } a.speed = 0; break; }
      case 'leap': { const a = A(e.u), p = a.root.position.clone(), q = pos(e.path[1].x, e.path[1].y); a.face(q); a.play('leap', .62); sfx.leap(); await this.anim(.62, k => a.root.position.lerpVectors(p, q, k)); this.fx.wave(q, '#dfeaf0', 2.2); sfx.slam(); this.st.shake = .35; break; }
      case 'push': { const a = A(e.u), p = a.root.position.clone(), q = pos(e.path[1].x, e.path[1].y); a.play('hit', .4); await this.anim(.28, k => a.root.position.lerpVectors(p, q, ease(k))); break; }
      case 'fall': { const a = A(e.u); a.state.prone = true; a.state.guard = false; sfx.slam(); this.fx.burst(P(e.u, .2), '#b8a890', 26, { speed: 3, size: .16, gain: .5 }); this.st.shake = Math.max(this.st.shake, .45); T_(e.u, 'AU SOL', '#ffb27a'); await this.wait(.4); break; }
      case 'slam': { const a = A(e.u), d = A(e.t); a.play('melee', .6); sfx.slam(); this.fx.burst(P(e.t), '#ffe0b0', 40, { speed: 6 }); this.fx.wave(P(e.t, 0), '#ffe0b0', 2.6); d.play('hit', .5); this.st.shake = .6; await this.wait(.25); break; }
      case 'miss': A(e.u)?.play('melee', .5); sfx.miss(); if (e.t != null) T_(e.t, 'ESQUIVE', '#c9d6de'); await this.wait(.3); break;
      case 'react': A(e.u)?.play('melee', .6); if (e.t != null) A(e.u)?.face(A(e.t).root.position); T_(e.u, 'RÉACTION', '#ffd27a'); await this.wait(.3); break;
      case 'shot': { const [col, snd] = SHOT[act?.a] || SHOT.rivet, from = e.from && act?.a === 'sentryfire' ? pos(e.from.x, e.from.y, 1) : P(e.u, 1.55), to = e.t != null ? P(e.t, 1.2) : pos(act.x, act.y, .8); if (!e.ok) to.add(V((Math.random() - .5) * 3, .8, (Math.random() - .5) * 3).add(to.clone().sub(from).normalize().multiplyScalar(3))); this.st.light(from, col, 90, .18); sfx[snd]?.();
        if (snd === 'ray') { this.fx.beam(from, to, col); await this.wait(.2); } else if (snd === 'arc') { this.fx.arc(from, to, col); await this.wait(.2); } else if (act?.a === 'bellow') { this.fx.wave(from.setY(0), col, 7, .7); await this.wait(.35); } else { const n = act?.a === 'scatter' ? 5 : ['rivet', 'bolter', 'sentryfire'].includes(act?.a) ? 3 : 1, q = []; for (let i = 0; i < n; i++) { q.push(this.fx.shot(from.clone(), to.clone().add(V((Math.random() - .5) * .5, (Math.random() - .5) * .5, (Math.random() - .5) * .5)), col, { speed: n > 1 ? 46 : 22, size: n > 1 ? .05 : .13, len: n > 1 ? .8 : .25, arc: n > 1 ? 0 : 1.2 })); await this.wait(.06); } await Promise.race([Promise.all(q), this.wait(1)]); }
        this.fx.burst(to, col, e.ok ? 34 : 12, { speed: 5 }); if (!e.ok && e.t != null) T_(e.t, 'RATÉ', '#c9d6de'); break; }
      case 'hurt': { const a = A(e.u); a.play('hit', .45); a.state.hp = Math.max(0, e.hp) / def(unit(s, e.u)).hp; T_(e.u, `−${e.n}`, e.caustic ? '#7dffe0' : '#ff6a55'); sfx.hit(); this.fx.burst(P(e.u), e.caustic ? '#5ff5d5' : '#ffb36a', 30, { speed: 5.5 }); this.st.light(P(e.u, 1.6), e.caustic ? '#5ff5d5' : '#ff8a4a', 50, .25); this.st.shake = Math.max(this.st.shake, .35); await this.wait(.32); break; }
      case 'ko': { const a = A(e.u); a.state.out = true; a.state.prone = true; sfx.ko(); sfx.crowd(.7); this.st.shake = .8; this.fx.wave(P(e.u, 0), '#ff5a45', 4.5, .9); this.fx.burst(P(e.u), '#ff7a55', 90, { speed: 8, life: 1.2 }); this.text(P(e.u, 3), 'HORS COMBAT', '#ff5a45', 1); await this.wait(.9); break; }
      case 'pool': this.fx.sync(s, this.cols); sfx.wet(); break;
      case 'trap': this.text(pos(e.x, e.y, 2.6), 'COLLET !', '#ffd27a'); sfx.hit(); await this.wait(.4); break;
      case 'snare': T_(e.u, 'ENTRAVÉ', '#ffd27a'); this.fx.burst(P(e.u, .8), '#e6ecf0', 24, { speed: 2.5, grav: 2 }); await this.wait(.3); break;
      case 'supp': T_(e.u, 'SUPPRIMÉ', '#ffd27a'); await this.wait(.2); break;
      case 'take': { this.held = e.u; A(e.u).state.carry = true; T_(e.u, 'NEXUS', '#6df3ff'); sfx.take(); this.fx.burst(P(e.u, 1.4), '#55e8ff', 40, { speed: 4, grav: 0 }); await this.wait(.3); break; }
      case 'throw': { const a = A(e.u), p = P(e.u, 2), q = e.t != null ? P(e.t, 1.4) : pos(e.x ?? act.x, e.y ?? act.y, .8); a.face(q); a.play('throw', .6); await this.wait(.22); a.state.carry = false; this.held = null; const d = p.distanceTo(q); sfx.leap(); await this.anim(.25 + d / 24, k => { this.free = p.clone().lerp(q, k); this.free.y += Math.sin(k * Math.PI) * d * .22; this.look(this.free, 1); }); break; }
      case 'scatter': { const p = this.nexus.position.clone(), q = pos(e.x, e.y, .8); for (const a of this.actors.values()) a.state.carry = false; this.held = null; sfx.drop(); await this.anim(.45, k => { this.free = p.clone().lerp(q, k); this.free.y += Math.abs(Math.sin(k * Math.PI * 2)) * 1.2 * (1 - k); }); break; }
      case 'mom': this.toast?.(e); break; case 'cover': T_(e.u, 'COUVERT', '#c9d6de'); break; case 'grit': T_(e.u, 'TÉNACITÉ', '#ffe28a'); break; case 'braced': T_(e.u, 'ANCRÉ', '#ffe28a'); break;
      case 'heal': T_(e.u ?? e.t, `+${e.n ?? ''}`, '#7dffb0'); sfx.heal(); this.fx.burst(P(e.u ?? e.t, .8), '#6dffa8', 30, { speed: 2, grav: -2, life: 1.2 }); await this.wait(.3); break;
      case 'objhit': this.fx.burst(pos(e.x, e.y, e.o === 'beast' ? 2 : .9), '#ffd27a', 40); this.text(pos(e.x, e.y, e.o === 'beast' ? 4 : 2.4), `−${e.n} (${e.hp})`, '#ffd27a'); sfx.hit(); await this.wait(.3); break;
      case 'broken': { const p = pos(e.x, e.y, 1); this.fx.burst(p, '#ffb36a', e.o === 'beast' ? 260 : 90, { speed: 9, life: 1.3 }); this.fx.wave(pos(e.x, e.y), '#ffb36a', e.o === 'beast' ? 12 : 4, .9); this.st.light(p, '#ff8a4a', 120, .6); this.st.shake = e.o === 'beast' ? 1.4 : .6; (e.o === 'beast' ? sfx.goal : sfx.ko)(); this.text(pos(e.x, e.y, 3), { relay: 'RELAIS DÉTRUIT', cage: 'CAGE OUVERTE', beast: 'COLOSSE ABATTU', larva: 'ÉCRASÉ', sentry: 'TOURELLE DÉTRUITE', barrier: 'BARRICADE DÉTRUITE' }[e.o] || '', '#ffe0b0', 1); this.fx.sync(s, this.cols); await this.wait(e.o === 'larva' ? .3 : .9); break; }
      case 'hazard': { sfx.thunder?.(60); this.st.shake = .9; for (const c of e.cells) { const p = pos(c.x, c.y); this.fx.burst(p.clone().setY(p.y + .3), e.k === 'beast' ? '#c9b48a' : '#ff7a2a', 34, { speed: e.k === 'beast' ? 6 : 10, up: 3, life: 1 }); if (e.k !== 'beast') this.fx.beam(p, p.clone().setY(p.y + 7), '#ff7a2a', .7, .5); } this.st.light(pos(e.cells[e.cells.length >> 1].x, e.cells[e.cells.length >> 1].y, 2), '#ff7a2a', 160, .7); await this.wait(.7); break; }
      case 'warn': this.fx.sync(s, this.cols); sfx.no(); break;
      case 'beast': { if (e.spawn) { this.fx.sync(s, this.cols); this.banner?.('COLOSSE', 'Il frappe là où le sol rougit', '#ff5a45'); } const o = this.fx.take('beast', ...e.path); if (!o) break; const p = pos(e.path[0].x, e.path[0].y), q = pos(e.path[1].x, e.path[1].y); this.look(q); if (e.spawn) p.setY(26); else o.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); o.run = true; sfx.horn(); await this.anim(e.spawn ? .8 : .9, k => { o.position.lerpVectors(p, q, k); if (!e.spawn) o.position.y += Math.sin(k * Math.PI) * 2.4; }); o.run = false; sfx.slam(); this.fx.wave(q, '#c9b48a', 7, .8); this.st.shake = 1; await this.wait(.2); break; }
      case 'crawl': { const o = this.fx.take('larva', ...e.path); if (!o) break; const p = pos(e.path[0].x, e.path[0].y), q = pos(e.path[1].x, e.path[1].y); if (p.distanceTo(q) < .1) break; o.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); await this.anim(.35, k => o.position.lerpVectors(p, q, k)); break; }
      case 'bite': T_(e.u, 'MORSURE', '#ffb27a'); sfx.wet(); break; case 'spawn': this.fx.burst(pos(e.x, e.y, .4), '#b8a890', 60, { speed: 5 }); this.fx.sync(s, this.cols); sfx.wet(); await this.wait(.25); break;
      case 'arrive': { const u = unit(s, e.u), a = A(e.u), q = pos(u.x, u.y); a.root.visible = true; a.placed = true; a.root.position.copy(q); a.yaw = this.facing(s, u.team); this.look(q); this.fx.wave(q, this.cols[u.team], 3.4, .9); this.fx.beam(q, q.clone().setY(q.y + 9), this.cols[u.team], .8, .3); T_(e.u, u.team ? 'RENFORT' : 'LIBRE', '#ffe0b0'); sfx.take(); await this.wait(.7); break; }
      case 'data': T_(e.u, `ARCHIVE ${s.mis.data}`, '#8dff6a'); sfx.take(); this.fx.sync(s, this.cols); this.fx.burst(pos(e.x, e.y, 1), '#8dff6a', 50, { speed: 4, grav: 0 }); await this.wait(.35); break;
      case 'exit': { const a = A(e.u), p = a.root.position.clone(), q = p.clone(); q.x += Math.sign(q.x) * 4; a.face(q); a.speed = 7; T_(e.u, 'ÉVACUÉ', '#8dffb0'); sfx.heal(); await this.anim(.6, k => a.root.position.lerpVectors(p, q, k)); a.speed = 0; a.root.visible = false; break; }
      case 'open': this.banner?.('SAS OUVERT', 'Le but adverse est accessible', '#8dffb0'); sfx.horn(); await this.wait(.8); break; case 'shield': T_(e.u, 'PROTÉGÉ', '#bfe6ff'); break;
      case 'goal': { const u = unit(s, e.u), c = this.cols[u.team], g = P(e.u, 1); this.held = null; this.free = g.clone().setY(3.4); const back = { ...this.goal }; this.cine(g, 15); sfx.goal(); this.arena.cheer.value = 1; this.st.shake = 1; const gate = this.arena.gates[g.x < 0 ? 0 : 1].material.uniforms.uK; this.banner?.('NEXUS DÉPOSÉ', `${u.name} · +3`, c); A(e.u).play('cheer', 2.4); for (let i = 0; i < 5; i++) { this.fx.burst(V(g.x, 1.5 + i * .7, (Math.random() - .5) * 9), i % 2 ? '#ffffff' : c, 150, { speed: 12, life: 1.8, size: .16 }); this.fx.wave(g.clone().setY(0), c, 6 + i * 3, 1.1); this.st.light(g.clone().setY(3), c, 70, .5); gate.value = .3; await this.wait(.42); } await this.anim(.6, k => { gate.value = .3 * (1 - k); this.arena.cheer.value = 1 - k * .9; }); this.goal = back; break; }
      case 'round': this.banner?.(`ROUND ${roundOf(s)}`, periodName(s), '#dfeaf0', 1); sfx.turn(); break;
      case 'half': this.banner?.(e.n ? periodName(s).toUpperCase() : 'MI-TEMPS', e.n ? isShootout(s) ? 'Trois contre trois, deux rounds pour déposer' : 'Deux rounds, chaque équipe reçoit une fois' : 'Les équipes changent de côté', '#dfeaf0'); sfx.horn(); await this.wait(1.2); break;
      case 'setup': for (const u of s.units) { const a = A(u.id); if (!u.on) continue; const p = a.root.visible ? a.root.position.clone() : pos(u.x, u.y).setZ(u.team ? -13 : 13), q = pos(u.x, u.y); a.root.visible = true; a.placed = true; if (p.distanceTo(q) < .1) continue; a.state.prone = false; a.face(q); a.speed = Math.min(12, p.distanceTo(q) / .9); this.anim(.9, k => { a.root.position.lerpVectors(p, q, ease(k)); if (k === 1) { a.speed = 0; a.yaw = this.facing(s, u.team); } }); } this.sync(s); await this.wait(1); break;
      case 'kick': sfx.horn(); this.fx.wave(pos(s.nexus.x, s.nexus.y), '#55e8ff', 5, 1); break;
      case 'end': sfx.horn(); sfx.crowd(1.5); break;
    } this.note?.(e, act, s); }
    if (gen !== this.gen) return;
    this.sync(s); this.arena.cheer.value = 0; for (const u of s.units) { const a = A(u.id); if (a && u.on) { const q = pos(u.x, u.y); if (a.root.position.distanceTo(q) > .05) a.root.position.copy(q); } }
  }
  text(p, txt, color, big) { const el = document.createElement('div'); el.className = 'float' + (big ? ' big' : ''); el.textContent = txt; el.style.color = color; el.style.opacity = 0; this.layer.append(el); const off = (this.stack = ((this.stack || 0) + 1) % 3) * .45; this.anim(1.25, k => { this.place(el, p.clone().setY(p.y + off + k * .9)); el.style.opacity = k < .7 ? 1 : (1 - k) / .3; }).then(() => el.remove()); }
  place(el, p) { const q = p.project(this.st.cam); if (q.z > 1) { el.style.display = 'none'; return; } el.style.display = ''; el.style.transform = `translate(${((q.x * .5 + .5) * innerWidth).toFixed(1)}px,${((-q.y * .5 + .5) * innerHeight).toFixed(1)}px) translate(-50%,-50%)`; }
  // ---------- Surbrillance et pointage ----------
  paint(list) { const d = this.map.image.data; d.fill(0); for (const [x, y, c, a = 1] of list) { const k = new T.Color(c), i = idx(x, y) * 4; d[i] = k.r * 255; d[i + 1] = k.g * 255; d[i + 2] = k.b * 255; d[i + 3] = a * 255; } this.map.needsUpdate = true; }
  hover(c) { this.over.material.uniforms.h.value.set(c ? c.x : -1, c ? c.y : -1, c ? 1 : 0); }
  trace(path) { const p = this.path; p.visible = !!path?.length; if (!path?.length) return; const a = p.geometry.attributes.position; path.slice(0, 64).forEach((q, i) => { const v = pos(q.x ?? q % W, q.y ?? (q / W | 0), .16 + (lift(q.x, q.y) ? .1 : 0)); a.setXYZ(i, v.x, v.y, v.z); }); a.needsUpdate = true; p.geometry.setDrawRange(0, Math.min(64, path.length)); }
  select(id) { for (const a of this.actors.values()) a.state.sel = a.id === id; }
  pick(cx, cy) {
    const r = this.ray; r.setFromCamera({ x: cx / innerWidth * 2 - 1, y: 1 - cy / innerHeight * 2 }, this.st.cam); let best = null, bd = .95; // les silhouettes priment sur la case située derrière
    for (const a of this.actors.values()) if (a.root.visible && !a.state.out) { const c = a.root.position.clone().add(V(0, 1.1, 0)), d = r.ray.distanceToPoint(c); if (d < bd && (!best || c.distanceTo(r.ray.origin) < best.d)) best = { d: c.distanceTo(r.ray.origin), a }; }
    let cell = null; for (const [k, h] of [[2, DECK], [1, DECK / 2], [0, 0]]) { this.plane.constant = -h; const v = r.ray.intersectPlane(this.plane, V(0, 0, 0)), c = v && { x: Math.floor(v.x / CELL + W / 2), y: Math.floor(v.z / CELL + H / 2) }; if (c && (!k || c.x >= 0 && c.y >= 0 && c.x < W && c.y < H && Math.abs(lift(c.x, c.y) - h) < .1)) { cell = c; break; } } // la passerelle passe avant le sol qu'elle cache if (cell && this.s && at(this.s, cell.x, cell.y)) return cell;
    if (best && r.ray.distanceToPoint(best.a.root.position.clone().add(V(0, 1.1, 0))) < .6) { const u = unit(this.s, best.a.id); return { x: u.x, y: u.y }; }
    return cell && cell.x >= 0 && cell.y >= 0 && cell.x < W && cell.y < H ? cell : null;
  }
  // ---------- Caméra ----------
  look(p, soft) { if (!p || !this.autoCam || this.mode !== 'match') return; const g = this.goal, m = this.goal.d * (soft ? .22 : .14), dx = p.x - g.tx, dz = p.z - g.tz; if (Math.abs(dx) > m) g.tx += dx - Math.sign(dx) * m; if (Math.abs(dz) > m * .6) g.tz += dz - Math.sign(dz) * m * .6; this.clampCam(); }
  cine(p, d) { if (!this.autoCam) return; Object.assign(this.goal, { tx: p.x * .85, tz: p.z, d, pitch: .42, yaw: this.goal.yaw + (p.x > 0 ? -.5 : .5) }); }
  clampCam() { const g = this.goal; g.tx = Math.min(22, Math.max(-22, g.tx)); g.tz = Math.min(12, Math.max(-12, g.tz)); g.d = Math.min(68, Math.max(9, g.d)); g.pitch = Math.min(1.45, Math.max(.2, g.pitch)); }
  home() { Object.assign(this.goal, { tx: 0, tz: 1, yaw: 0, pitch: .92, d: innerWidth / innerHeight < 1.4 ? 56 : 40 }); }
  camera(dt) {
    const c = this.st.cam, t = this.t; if (this.mode === 'menu') { const a = t * .035 + 2.2, r = 50 + Math.sin(t * .11) * 12, y = 15 + Math.sin(t * .09 + 1) * 7; c.position.set(Math.cos(a) * r, y, Math.sin(a) * r * .8); c.lookAt(0, 6, 0); return; }
    if (this.mode === 'fly') { const k = Math.min(1, (this.flyT = (this.flyT || 0) + dt) / 6.5), e = ease(k), v = this.view, a = v.yaw + (1 - e) * 2.6, r = 230 * (1 - e) ** 1.5; c.position.set(v.tx + Math.sin(a) * (Math.cos(v.pitch) * v.d + r), Math.sin(v.pitch) * v.d + r * .22, v.tz + Math.cos(a) * (Math.cos(v.pitch) * v.d + r)); c.lookAt(v.tx, 6 * (1 - e), v.tz); if (k >= 1) this.skipFly(); return; }
    if (this.mode === 'hub') { const v = this.arena.spot?.(this.zone, t); if (v) { this.hp ||= v.p.clone(); this.hl ||= v.l.clone(); const k = 1 - Math.exp(-dt * 2.6); this.hp.lerp(v.p, k); this.hl.lerp(v.l, k); c.position.copy(this.hp); c.lookAt(this.hl); this.arena.tick?.(dt, t, c); } return; }
    if (this.mode === 'figure') { const n = innerWidth / innerHeight > 1.2 ? -1.7 : 0; c.position.set(Math.sin(t * .2) * 1.1 + n, 2.5, 7.6); c.lookAt(n, 1.35, 0); if (this.fig) this.fig.yaw = .25 + Math.sin(t * .35) * .9; return; }
    const v = this.view, g = this.goal, k = 1 - Math.exp(-dt * 5.5); for (const i in v) v[i] += (g[i] - v[i]) * k; c.position.set(v.tx + Math.sin(v.yaw) * Math.cos(v.pitch) * v.d, Math.sin(v.pitch) * v.d, v.tz + Math.cos(v.yaw) * Math.cos(v.pitch) * v.d); c.lookAt(v.tx, .5, v.tz);
  }
  fly() { this.mode = 'fly'; this.flyT = 0; Object.assign(this.view, this.goal); return new Promise(r => { this.flyRes = r; }); }
  skipFly() { if (this.mode === 'fly') this.mode = 'match'; this.flyRes?.(); this.flyRes = null; }
  update(dt) {
    this.t += dt; const g = dt * this.speed; const now = this.w; this.w = []; const keep = []; for (const w of now) { w.t += g; const k = Math.min(1, w.t / w.dur); w.f?.(k); if (k < 1) keep.push(w); else w.res(); } this.w = keep.concat(this.w);
    this.camera(dt); this.st.cam.updateMatrixWorld(); for (const a of this.actors.values()) { a.update(g, this.t, this.st.cam); if (a.root.visible && !a.state.out && this.mode === 'match') this.place(a.el, a.root.position.clone().add(V(0, a.d.species === 'nacre' ? 2.1 * Math.max(1, a.scale / 1.2) : 2.95 * a.scale / 1.2, 0))); else a.el.style.display = 'none'; } this.fig?.update(dt, this.t, this.st.cam);
    if (this.nexus.visible) { const h = this.held != null && this.actors.get(this.held); if (h) { const y = h.body.rotation.y, crab = h.d.species === 'nacre', f = crab ? .1 : .62; this.nexus.position.lerp(h.root.position.clone().add(V(Math.sin(y) * f, (crab ? 1.75 : 1.5) + h.body.position.y, Math.cos(y) * f)), Math.min(1, dt * 16)); this.nexus.scale.setScalar(.72); } else if (this.free) { this.nexus.position.copy(this.free); this.nexus.position.y += Math.sin(this.t * 2) * .08; this.nexus.scale.setScalar(1.15); } this.nexus.tick(dt, this.t, !!h); }
    this.over.material.uniforms.t.value = this.t; this.fx.update(g); this.arena?.view(this.st.cam, this.mode !== 'fly'); this.arena?.terrain.update(this.st.cam, this.mode === 'match' ? 2 : 4);
  }
}
