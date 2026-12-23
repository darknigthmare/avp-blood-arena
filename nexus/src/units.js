// Personnages procéduraux originaux : une géométrie skinnée par profil et par LOD, poses calculées.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Kit, kitMat, pos } from './arena.js';
import { UNITS, FAC } from './data.js';

const PI = Math.PI;
// Squelette commun : nom, parent, décalage au repos (échelle 1 = humain de 1,9 m)
const BIPED = o => { const { hip = 1, waist = .1, chest = .42, neck = .3, sh = .3, up = .32, fore = .3, hx = .14, th = .48, sk = .46 } = o; return [
  ['hips', -1, 0, hip, 0], ['chest', 0, 0, waist + .16, 0], ['head', 1, 0, chest - .06 + neck * .3, 0],
  ['aL', 1, sh, chest - .14, 0], ['fL', 3, 0, -up, 0], ['aR', 1, -sh, chest - .14, 0], ['fR', 5, 0, -up, 0],
  ['lL', 0, hx, -.04, 0], ['sL', 7, 0, -th, 0], ['lR', 0, -hx, -.04, 0], ['sR', 9, 0, -th, 0], ['prop', 6, 0, -fore, .04], ['back', 1, 0, chest - .1, -.16]]; };
const CRAB = o => { const y = o.y || .62, b = [['hips', -1, 0, y, 0], ['chest', 0, 0, 0, 0], ['head', 0, 0, .1, o.hz || .55], ['aL', 0, .42, .02, .42], ['fL', 3, .12, 0, .42], ['aR', 0, -.42, .02, .42], ['fR', 5, -.12, 0, .42]]; for (let i = 0; i < 6; i++) { const s = i % 2 ? -1 : 1, z = .26 - (i >> 1) * .32; b.push(['g' + i, 0, s * .38, -.04, z], ['h' + i, b.length, s * .52, .22, 0]); } b.push(['tail', 0, 0, .05, -.5]); return b; };

const maker = (lod, bones) => {
  const k = new Kit(), n = [18, 10, 6][lod], id = Object.fromEntries(bones.map((b, i) => [b[0], i])), world = bones.map(b => new T.Vector3(b[2], b[3], b[4])); bones.forEach((b, i) => { if (b[1] >= 0) world[i].add(world[b[1]]); });
  const put = (g, bone, col, o = {}) => { const w = world[id[bone]], p = o.p || [0, 0, 0]; k.add(g, col, { ...o, p: [p[0] + w.x, p[1] + w.y, p[2] + w.z], bone: id[bone] }); g.dispose(); };
  return { lod, k, put, fine: lod === 0, mid: lod < 2,
    ball: (b, c, r, o) => put(new T.SphereGeometry(r, n, Math.max(4, n * .7 | 0)), b, c, o), cap: (b, c, r, l, o) => put(new T.CapsuleGeometry(r, l, [5, 3, 1][lod], n), b, c, o),
    box: (b, c, x, y, z, o) => put(lod ? new T.BoxGeometry(x, y, z) : new RoundedBoxGeometry(x, y, z, 2, Math.min(x, y, z) * .28), b, c, o), cyl: (b, c, r, R, h, o) => put(new T.CylinderGeometry(r, R, h, n), b, c, o),
    ring: (b, c, r, t, o) => put(new T.TorusGeometry(r, t, [8, 5, 3][lod], n + 6), b, c, o), cone: (b, c, r, h, o) => put(new T.ConeGeometry(r, h, n), b, c, o),
    turn: (b, c, pts, o) => put(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n + 6), b, c, o) };
};
const M = { metal: .85, rough: .32 }, CLOTH = { rough: .92 }, SKIN = { rough: .6 }, GLOW = e => ({ emit: e });
const o = (p, e = {}, r) => ({ p, ...e, ...(r && { r }) });

// ---------- Humains : haleurs et bagnards ----------
function human(m, look, F) {
  const keel = F.id === 'keel', heavy = ['ancre', 'colosse'].includes(look), slim = ['estaf', 'passeur', 'fumiste', 'vigie', 'meneuse', 'chef'].includes(look), w = heavy ? 1.32 : slim ? .88 : 1;
  const main = keel ? '#54585c' : '#28405a', trim = F.color, boot = '#1d1c1c', skin = ['#d9a47e', '#8a5a3c', '#c98f68', '#5f3d2a'][look.length % 4], vest = keel ? '#7a2a30' : F.color;
  for (const s of ['L', 'R']) { m.cap('l' + s, main, .105 * w, .3, o([0, -.24, 0], CLOTH)); m.cap('s' + s, main, .082 * w, .28, o([0, -.2, 0], CLOTH)); m.box('s' + s, boot, .15 * w, .16, .32, o([0, -.43, .05], { rough: .6 })); if (m.mid) m.box('s' + s, trim, .14 * w, .15, .05, o([0, -.03, .085], { rough: .5 }));
    m.cap('a' + s, main, .078 * w, .2, o([0, -.15, 0], CLOTH)); m.cap('f' + s, keel ? skin : main, .062 * w, .19, o([0, -.13, 0], keel ? SKIN : CLOTH)); m.ball('f' + s, keel ? '#2b2b2b' : '#e8d9b8', .068 * w, o([0, -.31, 0], { rough: .8 })); m.ball('a' + s, vest, .105 * w, o([0, 0, 0], { rough: .55, s: [1, .85, 1] })); }
  m.box('hips', main, .36 * w, .2, .24 * w, o([0, .02, 0], CLOTH)); m.box('hips', '#3a2c20', .39 * w, .07, .27 * w, o([0, .12, 0], { rough: .5 }));
  m.cap('chest', main, .185 * w, .2, o([0, .1, 0], { ...CLOTH, s: [1.12, 1, .82] })); m.box('chest', vest, .44 * w, .36, .33 * w, o([0, .14, 0], { rough: .6 }));
  if (m.mid) { for (const x of [-.12, .12]) m.box('chest', keel ? '#c9cdd0' : '#fff1c0', .055, .37, .345 * w, o([x * w, .14, 0], keel ? CLOTH : { emit: .55, rough: .4 })); m.box('chest', boot, .46 * w, .05, .35 * w, o([0, -.02, 0], { rough: .5 })); }
  m.cap('head', skin, .062, .06, o([0, -.05, 0], SKIN)); m.ball('head', skin, .118, o([0, .11, .01], { ...SKIN, s: [.9, 1.12, 1] })); if (m.fine) { m.ball('head', skin, .024, o([0, .1, .125], SKIN)); for (const x of [-.042, .042]) { m.ball('head', '#f4f1ea', .017, o([x, .135, .1], { rough: .2 })); m.ball('head', '#1c1510', .009, o([x, .135, .115], { rough: .1 })); } }
  const cap = (c, e) => { m.ball('head', c, .135, o([0, .165, -.005], { ...e, s: [1, .78, 1.08] })); }, helmet = c => { cap(c, { rough: .35, metal: .2 }); m.cyl('head', c, .165, .17, .02, o([0, .14, .02], { rough: .35 })); m.box('head', '#fff4cf', .07, .05, .04, o([0, .22, .13], GLOW(3))); };
  const hair = c => { m.ball('head', c, .13, o([0, .16, -.03], { rough: .9, s: [1, .9, 1] })); }, gun = (L, c = '#3a4046') => { m.box('prop', c, .075, .12, L, o([0, .02, L * .3], M)); m.cyl('prop', '#1f2327', .025, .03, L * .5, o([0, .04, L * .95], M, [PI / 2, 0, 0])); m.box('prop', trim, .085, .05, L * .3, o([0, .09, L * .2], GLOW(.7))); };
  switch (look) {
    case 'mano': helmet('#f0c23c'); m.cyl('prop', '#7d8790', .022, .022, .75, o([0, 0, .2], M, [1.2, 0, 0])); m.ring('prop', '#7d8790', .09, .022, o([0, .16, .56], M)); break; // croc de quai
    case 'rivet': helmet(F.color); gun(.62); m.cyl('prop', '#c9a24a', .08, .08, .12, o([0, -.06, .22], M, [0, 0, PI / 2])); break;
    case 'estaf': hair('#2a1a12'); m.ring('head', F.color, .125, .018, o([0, .19, 0], CLOTH, [PI / 2, 0, 0])); m.cap('back', F.color, .1, .18, o([0, -.12, -.06], { rough: .7 }, [0, 0, .7])); break;
    case 'chef': cap('#1c2c40', CLOTH); m.box('head', '#1c2c40', .2, .02, .12, o([0, .13, .14], CLOTH)); m.box('hips', '#1c2c40', .42, .5, .1, o([0, -.18, -.12], CLOTH, [.12, 0, 0])); for (const s of ['aL', 'aR']) m.box(s, '#ffd08a', .15, .03, .12, o([0, .09, 0], GLOW(.8))); gun(.42); break;
    case 'ancre': helmet('#39424b'); for (const x of [-.22, .22]) m.cyl('back', '#6b757e', .1, .1, .5, o([x, -.06, -.12], M)); m.box('prop', '#4a525a', .2, .22, .8, o([0, .02, .3], M)); m.cyl('prop', '#22272c', .09, .09, .5, o([0, .02, .85], M, [PI / 2, 0, 0])); m.cone('prop', F.color, .13, .26, o([0, .02, 1.15], { ...M, emit: .5 }, [PI / 2, 0, 0])); break;
    case 'demol': hair('#a33a1c'); m.box('head', '#2b3036', .22, .13, .06, o([0, .13, .11], M)); m.box('head', '#ffb347', .15, .035, .02, o([0, .14, .145], GLOW(1.8))); gun(.4, '#6b3a22'); m.cyl('prop', '#2c2f33', .06, .075, .24, o([0, .04, .5], M, [PI / 2, 0, 0])); for (const s of ['aL', 'aR']) m.box(s, '#4a525a', .24, .14, .24, o([0, .06, 0], M)); break;
    case 'toubib': cap('#e9efe9', CLOTH); m.box('back', '#e9efe9', .36, .4, .18, o([0, -.12, -.06], { rough: .5 })); m.ball('back', '#5ff0a8', .06, o([0, -.05, -.16], GLOW(2.4))); gun(.34, '#dfe5e2'); break;
    case 'treuil': cap('#8a6a3a', CLOTH); m.cyl('back', '#59626b', .2, .2, .16, o([0, -.1, -.12], M, [PI / 2, 0, 0])); m.ring('back', '#d8b25a', .2, .035, o([0, -.1, -.2], M)); m.cyl('back', '#59626b', .03, .03, .7, o([.16, .25, -.05], M, [0, 0, -.3])); m.box('prop', '#7d8790', .05, .05, .42, o([0, 0, .12], M)); break;
    case 'vigie': hair('#d6c79a'); for (const x of [-.045, .045]) m.cyl('head', '#2b3036', .038, .045, .1, o([x, .14, .14], M, [PI / 2, 0, 0])); m.cyl('back', '#59626b', .018, .018, .8, o([-.14, .3, -.02], M)); m.turn('back', '#dfe5e8', [[.01, 0], [.12, .03], [.19, .1]], o([-.14, .7, -.02], { ...M }, [.5, 0, 0])); gun(.4); break;
    case 'forcat': hair('#1d1a18'); m.ring('sL', '#8a9096', .1, .025, o([0, -.33, 0], M, [PI / 2, 0, 0])); if (m.mid) for (let i = 0; i < 4; i++) m.ring('sL', '#8a9096', .04, .012, o([.1, -.36 - i * .02, -.06 - i * .07], M, [i, i, 0])); m.cyl('prop', '#767c82', .025, .03, .6, o([0, 0, .16], M, [1.3, 0, 0])); break;
    case 'passeur': cap('#25282b', CLOTH); m.box('head', F.color, .2, .09, .05, o([0, .05, .1], CLOTH)); m.box('chest', F.color, .08, .5, .04, o([.12, -.1, -.2], CLOTH, [.4, 0, .2])); break;
    case 'cogneur': m.box('head', '#6e757b', .26, .27, .27, o([0, .13, 0], M)); m.box('head', '#120d0c', .2, .035, .02, o([0, .15, .135], { rough: 1 })); for (const s of ['fL', 'fR']) m.box(s, '#6e757b', .17, .17, .19, o([0, -.31, 0], M)); break;
    case 'ferraille': hair('#e8e2d0'); m.ring('head', '#3a3f44', .13, .03, o([0, .15, 0], M, [PI / 2, 0, 0])); for (const x of [-.05, .05]) m.cyl('head', '#ffe14d', .035, .035, .03, o([x, .15, .13], GLOW(1.4), [PI / 2, 0, 0])); m.box('aL', '#8c5a36', .26, .1, .28, o([.03, .07, 0], M, [0, 0, -.3])); gun(.4, '#8c5a36'); break;
    case 'fumiste': m.cone('head', '#3a3d40', .19, .34, o([0, .2, -.03], CLOTH, [-.2, 0, 0])); m.ball('head', '#2a2d30', .075, o([0, .06, .12], M)); for (const x of [-.13, 0, .13]) m.cyl('hips', '#9aa3a8', .04, .04, .17, o([x, .03, .16], M)); m.cyl('prop', '#9aa3a8', .05, .05, .18, o([0, 0, .05], M)); break;
    case 'collet': m.cyl('head', '#5b4630', .22, .22, .02, o([0, .19, 0], CLOTH)); m.cyl('head', '#5b4630', .1, .13, .12, o([0, .25, 0], CLOTH)); for (const y of [0, .12]) m.ring('back', '#a5adb3', .17, .02, o([0, -.15 + y, -.1 - y * .3], M)); break;
    case 'meneuse': hair('#c5304a'); m.box('head', '#c5304a', .06, .16, .26, o([0, .27, -.03], { rough: .9 })); m.box('hips', '#7a2a30', .42, .56, .08, o([0, -.2, -.13], CLOTH, [.14, 0, 0])); m.box('prop', '#cfd5d9', .035, .09, .62, o([0, 0, .36], M)); break;
    case 'colosse': m.ball('head', skin, .13, o([0, .13, 0], SKIN)); m.box('head', '#ffe14d', .24, .07, .16, o([0, .03, .06], M)); for (const x of [-.2, .2]) m.box('chest', '#6e757b', .14, .5, .44, o([x, .12, 0], M)); m.cyl('prop', '#5b4630', .035, .035, .95, o([0, 0, .3], { rough: .8 }, [PI / 2, 0, 0])); m.box('prop', '#767c82', .32, .34, .5, o([0, 0, .8], M)); break;
  }
}
// ---------- Ardéens : échassiers en manteau de plumes de laiton ----------
function heron(m, look, F) {
  const heavy = look === 'casoar', w = heavy ? 1.45 : look === 'courlis' ? .85 : 1, body = { novice: '#c9c4b4', lige: '#e9e4d4', courlis: '#a98a62', glaive: '#d8dce4', oiseleur: '#8fa3a8', chakram: '#f0ddc8', archer: '#b7c39a', casoar: '#23303a', heron: '#f4f4f0' }[look], brass = { ...M, rough: .28 }, gold = '#d9a93c';
  for (const s of ['L', 'R']) { m.cap('l' + s, body, .1 * w, .2, o([0, -.16, 0], CLOTH)); m.cap('l' + s, '#c98a3a', .035 * w, .2, o([0, -.4, .0], { rough: .5 })); m.cap('s' + s, '#c98a3a', .03 * w, .44, o([0, -.25, 0], { rough: .5 })); m.ring('s' + s, gold, .05 * w, .014, o([0, -.16, 0], brass, [PI / 2, 0, 0])); for (const a of m.mid ? [-.5, 0, .5] : [0]) m.cone('s' + s, '#c98a3a', .026 * w, .28, o([Math.sin(a) * .11, -.52, Math.cos(a) * .13], { rough: .5 }, [PI / 2, 0, -a]));
    m.cap('a' + s, body, .06 * w, .24, o([0, -.15, 0], CLOTH)); m.cap('f' + s, body, .045 * w, .22, o([0, -.14, 0], CLOTH)); m.ring('f' + s, gold, .06 * w, .018, o([0, -.24, 0], brass, [PI / 2, 0, 0])); m.ball('f' + s, '#c98a3a', .05 * w, o([0, -.32, 0], { rough: .5 }));
    const nf = m.lod === 0 ? 5 : m.lod === 1 ? 3 : 1; for (let i = 0; i < nf; i++) m.cone('a' + s, i % 2 ? gold : body, .06, .4 + i * .05, o([(s === 'L' ? 1 : -1) * .05, -.16 - i * .05, -.06 - i * .04], i % 2 ? brass : CLOTH, [PI + .3 + i * .08, 0, 0])); }
  m.ball('hips', body, .2 * w, o([0, .08, -.02], { ...CLOTH, s: [1, .9, 1.15] })); m.ball('chest', body, .24 * w, o([0, .06, 0], { ...CLOTH, s: [1, 1.15, .95] })); m.ring('chest', gold, .19 * w, .045, o([0, .27, 0], brass, [PI / 2, 0, 0])); m.ball('chest', F.accent, .05, o([0, .16, .22 * w], GLOW(2.6)));
  const nf = [12, 7, 3][m.lod]; if (!heavy) for (let r = 0; r < 2; r++) for (let i = 0; i < nf; i++) { const a = PI + (i / (nf - 1) - .5) * 2.7; m.cone('back', (i + r) % 3 ? body : gold, .085, .75 - r * .2, o([Math.sin(a) * .2, -.3 + r * .16, .14 + Math.cos(a) * .2], (i + r) % 3 ? CLOTH : brass, [PI + .16, 0, 0])); }
  else for (let i = 0; i < nf; i++) { const a = i / nf * 2 * PI; m.cone('chest', i % 2 ? '#1a242c' : '#31424e', .12, .5, o([Math.sin(a) * .27, .02, Math.cos(a) * .26], CLOTH, [PI, 0, 0])); }
  m.cap('head', body, .05 * (heavy ? 1.5 : 1), .3, o([0, .03, .02], CLOTH, [.12, 0, 0])); m.ball('head', heavy ? '#2f7fa8' : body, .1, o([0, .3, .06], { ...CLOTH, s: [.85, .9, 1.25] })); m.cone('head', heavy ? '#3b3b38' : '#d9a03a', .045, look === 'courlis' ? .55 : .4, o([0, .27, look === 'courlis' ? .38 : .33], { rough: .35 }, [PI / 2 + (look === 'courlis' ? .22 : .05), 0, 0]));
  for (const x of [-.075, .075]) m.ball('head', F.accent, .021, o([x, .33, .11], GLOW(3.4)));
  if (heavy) m.box('head', gold, .05, .24, .26, o([0, .44, .02], brass, [-.3, 0, 0])); else for (let i = 0; i < (m.mid ? 3 : 1); i++) m.cone('head', i === 1 ? gold : '#2c3440', .022, .42, o([0, .4 - i * .04, -.17 - i * .02], i === 1 ? brass : CLOTH, [-1.9 - i * .14, 0, 0]));
  const pole = (L, z = 0) => m.cyl('prop', '#6b4a2c', .02, .02, L, o([0, 0, z], { rough: .6 }, [PI / 2, 0, 0]));
  switch (look) {
    case 'novice': pole(1.1, .2); m.ball('prop', F.accent, .05, o([0, 0, .8], GLOW(2))); break;
    case 'lige': m.ring('back', gold, .3, .03, o([0, .22, -.1], brass)); m.ball('back', '#fff0b8', .09, o([0, .22, -.1], GLOW(3.6))); break;
    case 'courlis': m.box('chest', '#2f8a9a', .46, .07, .4, o([0, .2, 0], CLOTH, [0, 0, .5])); break;
    case 'glaive': pole(2, .3); m.turn('prop', '#e9f2f6', [[.005, 0], [.07, .14], [.085, .34], [.02, .62]], o([0, 0, 1.25], { ...M, s: [.25, 1, 1], emit: .15 }, [PI / 2, 0, 0])); break;
    case 'oiseleur': pole(1.3, .2); m.ring('prop', gold, .24, .02, o([0, 0, 1.05], brass)); if (m.mid) for (const a of [0, .8, 1.57, 2.36]) m.cyl('prop', '#dff6ff', .006, .006, .46, o([0, 0, 1.05], GLOW(1), [0, 0, a])); break;
    case 'chakram': m.ring('prop', gold, .25, .028, o([0, 0, .2], brass, [0, PI / 2, 0])); m.ring('prop', F.accent, .285, .01, o([0, 0, .2], GLOW(2.6), [0, PI / 2, 0])); m.ring('back', gold, .25, .025, o([0, 0, -.16], brass)); break;
    case 'archer': m.put(new T.TorusGeometry(.55, .022, 6, m.lod ? 10 : 22, 2.3), 'prop', '#d9a93c', o([0, 0, -.3], brass, [0, -PI / 2, 0])); m.cyl('prop', F.accent, .006, .006, 1, o([0, 0, -.05], GLOW(2))); m.cap('back', '#6b4a2c', .08, .4, o([.1, -.05, -.12], { rough: .7 }, [0, 0, -.4])); break;
    case 'heron': pole(1.7, .3); m.ring('prop', gold, .15, .02, o([0, 0, 1.25], brass, [PI / 2, 0, 0])); m.ball('prop', '#ffe6a0', .09, o([0, 0, 1.25], GLOW(4.5))); m.ring('head', gold, .15, .014, o([0, .42, .03], { ...brass, emit: 1.2 }, [PI / 2 - .3, 0, 0])); break;
  }
}
// ---------- Synode : automates de porcelaine réparés à l'or ----------
function automaton(m, look, F) {
  const heavy = ['presse', 'muraille'].includes(look), w = heavy ? 1.35 : ['courrier', 'soudeur'].includes(look) ? .85 : 1, P = '#eef0f2', cer = { rough: .14, irid: .12 }, blue = '#3558c8', au = '#e0b04a';
  // jupe-cloche flottante : les jambes ne sont pas visibles
  m.turn('hips', P, [[.1 * w, .16], [.2 * w, .06], [.24 * w, -.2], [.36 * w, -.62], [.34 * w, -.68], [.1, -.6]], o([0, 0, 0], cer)); m.ring('hips', blue, .335 * w, .025, o([0, -.55, 0], { rough: .2 }, [PI / 2, 0, 0])); m.ring('hips', au, .245 * w, .014, o([0, -.2, 0], M, [PI / 2, 0, 0])); m.cyl('hips', F.color, .2 * w, .13 * w, .05, o([0, -.72, 0], GLOW(3)));
  if (m.fine) for (let i = 0; i < 6; i++) m.box('hips', au, .012, .34, .012, o([Math.sin(i * 1.05) * .3 * w, -.4, Math.cos(i * 1.05) * .3 * w], M, [Math.cos(i * 1.05) * -.28, 0, Math.sin(i * 1.05) * .28]));
  m.ball('chest', P, .22 * w, o([0, .1, 0], { ...cer, s: [1.1, 1.2, .85] })); m.ring('chest', au, .13 * w, .02, o([0, -.13, 0], M, [PI / 2, 0, 0])); m.cyl('chest', F.color, .07, .07, .03, o([0, .14, .185 * w], GLOW(2.4), [PI / 2, 0, 0])); m.ring('chest', au, .085, .012, o([0, .14, .19 * w], M));
  m.cyl('head', au, .035, .035, .16, o([0, -.02, 0], M)); m.ball('head', P, .15, o([0, .14, 0], { ...cer, s: [.92, 1.15, .92] })); m.cyl('head', '#10141c', .1, .1, .02, o([0, .14, .13], { rough: .1 }, [PI / 2, 0, 0])); m.box('head', F.color, .13, .018, .012, o([0, .145, .145], GLOW(4)));
  for (const s of ['L', 'R']) { m.ball('a' + s, blue, .1 * w, o([0, 0, 0], { rough: .15 })); m.cap('a' + s, P, .058 * w, .18, o([0, -.16, 0], cer)); m.ball('f' + s, au, .05 * w, o([0, 0, 0], M)); m.cap('f' + s, P, .055 * w, .17, o([0, -.14, 0], cer)); m.ball('f' + s, '#20252e', .055 * w, o([0, -.3, 0], M)); }
  switch (look) {
    case 'serf': m.cyl('fL', P, .3, .3, .035, o([.08, -.2, .06], cer, [PI / 2, 0, -.2])); m.ring('fL', blue, .24, .015, o([.08, -.2, .085], { rough: .2 }, [0, 0, 0])); break;
    case 'courrier': for (const s of [-1, 1]) m.turn('back', P, [[.01, 0], [.1, .1], [.06, .5], [.005, .62]], o([s * .16, -.1, -.08], { ...cer, s: [1, 1, .3] }, [-.5, 0, s * -.5])); break;
    case 'arbitre': m.cyl('prop', blue, .028, .022, .9, o([0, 0, .25], { rough: .2 }, [PI / 2, 0, 0])); m.ball('prop', F.color, .06, o([0, 0, .74], GLOW(3))); m.cyl('head', blue, .01, .17, .2, o([0, .38, 0], { rough: .2 })); break;
    case 'tisseur': for (const s of [-1, 1]) { m.cyl('back', au, .025, .04, .55, o([s * .17, .15, -.05], M, [0, 0, s * -.3])); m.ball('back', '#bcd0ff', .07, o([s * .26, .45, -.05], GLOW(4))); } m.ring('prop', au, .11, .02, o([0, 0, .14], M)); m.ball('prop', F.color, .055, o([0, 0, .14], GLOW(3))); break;
    case 'soudeur': m.cap('back', blue, .13, .2, o([0, -.05, -.06], { rough: .2 })); m.cone('prop', '#ff9a4a', .035, .16, o([0, 0, .2], GLOW(4), [PI / 2, 0, 0])); break;
    case 'muraille': for (const s of ['L', 'R']) m.box('f' + s, P, .44, .95, .07, o([s === 'L' ? .1 : -.1, -.12, .14], cer)); if (m.mid) for (const s of ['L', 'R']) m.box('f' + s, blue, .3, .05, .08, o([s === 'L' ? .1 : -.1, .1, .145], { rough: .2 })); break;
    case 'regulateur': for (let i = 0; i < (m.mid ? 3 : 1); i++) m.ring('head', i % 2 ? blue : au, .26 + i * .07, .012, o([0, .2, 0], { ...M, emit: i === 1 ? 1.6 : 0 }, [PI / 2 + i * .4, i * .5, 0])); break;
    case 'presse': for (const s of ['L', 'R']) { m.cyl('f' + s, '#59627a', .12, .12, .34, o([0, -.16, 0], M)); m.cyl('f' + s, P, .2, .2, .22, o([0, -.42, 0], cer)); m.ring('f' + s, F.color, .2, .02, o([0, -.35, 0], GLOW(2), [PI / 2, 0, 0])); } m.turn('back', blue, [[.3, -.2], [.34, .05], [.22, .24]], o([0, 0, .12], { rough: .2 })); break;
  }
}
// ---------- Mycélium : corps de pied, chapeau, lamelles lumineuses ----------
function fungus(m, look, F) {
  const heavy = look === 'polypore', w = { polypore: 1.6, bolet: 1.35, filandre: .7, lieur: .85, morille: .85, spore: .95 }[look] || 1, S = '#e4d9c4', cap = { spore: '#a98a5e', filandre: '#cdbfe6', lieur: '#6f7fa8', amanite: '#d8432e', bolet: '#8a4f2a', morille: '#5b4a34', mere: '#7d4fb0', polypore: '#c07a3a' }[look], g = F.accent, R = { rough: .85 };
  for (const s of ['L', 'R']) { m.cap('l' + s, S, .1 * w, .26, o([0, -.2, 0], R)); m.cyl('s' + s, S, .085 * w, .15 * w, .42, o([0, -.24, 0], R)); if (m.mid) for (let i = 0; i < 4; i++) m.cone('s' + s, '#cbbca0', .04 * w, .2, o([Math.sin(i * 1.57) * .13 * w, -.42, Math.cos(i * 1.57) * .13 * w], R, [Math.cos(i * 1.57) * 1.35, 0, -Math.sin(i * 1.57) * 1.35])); m.cap('a' + s, S, .062 * w, .22, o([0, -.15, 0], R)); m.cap('f' + s, S, .055 * w, .2, o([0, -.14, 0], R)); m.ball('f' + s, S, .085 * w, o([0, -.31, 0], R)); }
  m.turn('hips', S, [[.02, -.14], [.17 * w, -.1], [.2 * w, .06], [.17 * w, .24]], o([0, 0, 0], R)); m.turn('chest', S, [[.17 * w, -.12], [.2 * w, .1], [.15 * w, .3], [.09 * w, .42]], o([0, 0, 0], R)); m.turn('chest', '#d3c4a6', [[.16 * w, .3], [.27 * w, .2], [.3 * w, .13]], o([0, 0, 0], { ...R }));
  if (m.mid) for (let i = 0; i < 7; i++) m.ball('chest', g, .022, o([Math.sin(i * 2.4) * .185 * w, -.02 + (i * .13) % .3, Math.cos(i * 2.4) * .185 * w], GLOW(2.6)));
  const lid = (r, h, y = .2, c = cap) => { m.turn('head', c, [[r, 0], [r * .96, h * .3], [r * .72, h * .72], [r * .3, h * .97], [.001, h]], o([0, y, 0], { rough: .45 })); m.turn('head', g, [[.06, .05], [r * .97, .005]], o([0, y, 0], { rough: .6, emit: .55 })); if (m.fine) for (let i = 0; i < 18; i++) m.box('head', '#efe6ce', .008, .05, r * .72, o([Math.sin(i * .349) * r * .56, y - .005, Math.cos(i * .349) * r * .56], R, [0, i * .349, 0])); };
  m.cyl('head', S, .08, .1, .3, o([0, .06, 0], R)); for (const x of [-.045, .045]) m.ball('head', g, .02, o([x, .1, .085], GLOW(3.5)));
  switch (look) {
    case 'spore': lid(.25, .2); break; case 'filandre': lid(.17, .42, .2); if (m.mid) for (let i = 0; i < 8; i++) m.cyl('head', '#e9defa', .006, .004, .42, o([Math.sin(i * .785) * .15, .02, Math.cos(i * .785) * .15], { ...R, emit: .3 })); break;
    case 'lieur': lid(.3, .1, .22); for (const s of ['fL', 'fR']) for (let i = 0; i < (m.mid ? 5 : 2); i++) m.cone(s, '#dff0a8', .016, .36, o([Math.sin(i * 1.26) * .05, -.48, Math.cos(i * 1.26) * .05], GLOW(.7), [PI, 0, 0])); break;
    case 'amanite': lid(.36, .24); for (let i = 0; i < (m.mid ? 14 : 5); i++) { const a = i * 2.4, r = .06 + i * .021; m.ball('head', '#fff6e6', .034, o([Math.sin(a) * r, .2 + .245 * Math.sqrt(Math.max(.05, 1 - (r / .37) ** 2)), Math.cos(a) * r], { ...R, s: [1, .5, 1] })); } break;
    case 'bolet': lid(.42, .34, .16); break;
    case 'morille': m.turn('head', cap, [[.1, 0], [.19, .1], [.17, .34], [.001, .56]], o([0, .16, 0], R)); for (let i = 0; i < (m.mid ? 26 : 8); i++) m.ball('head', '#2e2419', .034, o([Math.sin(i * 2.4) * (.185 - i * .0045), .22 + i * .016, Math.cos(i * 2.4) * (.185 - i * .0045)], { rough: 1 })); for (const s of ['fL', 'fR']) for (const x of [-.04, .04]) m.cone(s, '#5b4a34', .025, .34, o([x, -.46, .04], R, [PI, 0, 0])); break;
    case 'mere': lid(.46, .16, .24); lid(.3, .14, .38, '#9a6cd0'); lid(.17, .13, .5, '#c09aec'); if (m.mid) for (let i = 0; i < 12; i++) m.box('head', '#dcc8f4', .09, .5, .01, o([Math.sin(i * .5236) * .4, .02, Math.cos(i * .5236) * .4], { ...R, emit: .18 }, [0, i * .5236, 0])); break;
    case 'polypore': lid(.3, .2, .12); for (let i = 0; i < 7; i++) { const a = i * 1.9 + .6, y = -.1 + i * .075; m.turn('chest', i % 2 ? '#a9622c' : cap, [[.001, .06], [.2, .05], [.27, 0], [.001, -.04]], o([Math.sin(a) * .3, y, Math.cos(a) * .3], { rough: .55 })); } for (const s of ['fL', 'fR']) m.ball(s, '#8a5426', .19, o([0, -.32, 0], { ...R, s: [1, .8, 1] })); break;
  }
}
// ---------- Banc de Nacre : crustacés et coquillages, corps bas à six pattes ----------
function nacre(m, look, F) {
  const pal = { pagure: ['#e08a5a', '#f3e2cf'], gammare: ['#9fd8c8', '#dff5ee'], cuirasse: ['#3f7f8c', '#bfe6e0'], murex: ['#d47a9a', '#f7dfe8'], conide: ['#c9a25a', '#fbf0d8'], squille: ['#4fae5a', '#f2a03c'], tourteau: ['#b5533a', '#f0c9a8'], limule: ['#6a6f52', '#cfd0a4'] }[look], [c, d] = pal, sh = { rough: .22, irid: .75 }, ch = { rough: .4, irid: .15 }, wide = { tourteau: 1.5, limule: 1.4, gammare: .7, squille: .72 }[look] || 1;
  m.ball('hips', c, .36, o([0, 0, 0], { ...ch, s: [wide, .55, 1.25] }));
  for (let i = 0; i < 6; i++) { const s = i % 2 ? -1 : 1; m.cap('g' + i, c, .055, .46, o([s * .27, .11, 0], ch, [0, 0, s * (PI / 2 - .4) * -1])); m.cone('h' + i, d, .055, .82, o([s * .14, -.39, 0], ch, [PI, 0, s * -.33])); m.ball('h' + i, d, .062, o([0, 0, 0], ch)); }
  const claw = k => { for (const s of ['L', 'R']) { const q = s === 'L' ? k : k * .72; m.cap('a' + s, c, .07 * k, .3, o([(s === 'L' ? 1 : -1) * .06, 0, .2], ch, [PI / 2, 0, 0])); m.ball('f' + s, c, .16 * q, o([0, 0, .12], { ...ch, s: [.75, .9, 1.5] })); m.cone('f' + s, d, .075 * q, .36 * q, o([.05 * q, .04, .42 * q], ch, [PI / 2, 0, .1])); m.cone('f' + s, d, .055 * q, .3 * q, o([-.07 * q, -.05, .38 * q], ch, [PI / 2 + .25, 0, -.1])); } };
  for (const x of [-.12, .12]) { m.cyl('head', c, .018, .024, .22, o([x, .12, 0], ch, [.2, 0, x * -1.4])); m.ball('head', F.color, .05, o([x * 1.25, .25, .02], GLOW(2.8))); } if (m.mid) for (const x of [-1, 1]) for (let i = 0; i < 2; i++) m.cyl('head', d, .004, .012, .8, o([x * (.16 + i * .1), .18, .34], ch, [1.1 - i * .3, 0, x * -.4]));
  m.ball('head', c, .16, o([0, 0, -.04], { ...ch, s: [1.1, .75, 1] }));
  if (m.mid) for (let i = 0; i < 6; i++) m.ball('hips', F.color, .03, o([(i % 2 ? -1 : 1) * .33 * wide, -.02, .22 - (i >> 1) * .22], GLOW(2)));
  switch (look) {
    case 'pagure': claw(1.05); for (let i = 0, n = m.mid ? 15 : 8; i < n; i++) { const t = i / n, a = t * 11, r = .3 * (1 - t); m.ball('chest', i % 3 ? d : '#e8b89a', .33 * (1 - t * .82), o([Math.cos(a) * r * .7, .3 + t * .55, -.22 - t * .3 + Math.sin(a) * r * .6], sh)); } break;
    case 'gammare': claw(.6); for (let i = 0; i < (m.mid ? 8 : 4); i++) { const t = i / (m.mid ? 8 : 4) * 2.4 - .7; m.ball('chest', i % 2 ? c : d, .3 - Math.abs(t - .3) * .06, o([0, .12 + Math.cos(t) * .3, -.05 - Math.sin(t) * .52], { ...sh, s: [.62, .85, .6] }, [-t, 0, 0])); } break;
    case 'cuirasse': claw(1.15); for (let i = 0; i < 5; i++) m.turn('chest', i % 2 ? c : d, [[.42 - Math.abs(i - 1.5) * .05, 0], [.36, .16], [.1, .26]], o([0, .1 + (i < 3 ? .03 * i : 0), .32 - i * .23], { ...sh, s: [1, 1, .55] })); break;
    case 'murex': claw(.85); m.turn('chest', d, [[.001, -.45], [.16, -.3], [.34, 0], [.22, .22], [.001, .42]], o([0, .32, -.16], sh, [-PI / 2 + .3, 0, 0])); for (let r = 0; r < 3; r++) for (let i = 0; i < (m.mid ? 7 : 4); i++) { const a = -.2 + i / (m.mid ? 6 : 3) * (PI + .4), z = .1 - r * .24; m.cone('chest', c, .045, .42 - r * .06, o([Math.cos(a) * .36, .34 + Math.sin(a) * .32, z - .1], sh, [0, 0, a - PI / 2])); } break;
    case 'conide': claw(.6); m.turn('chest', d, [[.001, -.5], [.12, -.42], [.33, .22], [.28, .32], [.001, .52]], o([0, .34, -.08], sh, [-PI / 2 - .18, 0, 0])); if (m.mid) for (let i = 0; i < 4; i++) m.ring('chest', '#a5642c', .17 + i * .05, .022, o([0, .29 + i * .035, .22 - i * .14], sh, [.18, 0, 0])); m.cone('head', F.color, .07, .5, o([0, .02, .3], GLOW(1.2), [PI / 2, 0, 0])); break;
    case 'squille': for (const s of ['L', 'R']) { m.cap('a' + s, c, .06, .32, o([0, .05, .18], ch, [PI / 2, 0, 0])); m.cap('f' + s, d, .075, .4, o([0, .1, -.06], ch, [PI / 2 - .5, 0, 0])); m.ball('f' + s, '#ff5a3a', .11, o([0, -.03, .22], sh)); } for (let i = 0; i < 6; i++) m.ball(i > 3 ? 'tail' : 'chest', i % 2 ? c : d, .27, o([0, .08 - (i > 3 ? .02 : 0), i > 3 ? -.12 - (i - 4) * .2 : .25 - i * .2], { ...sh, s: [1.05, .55, .5] })); for (let i = -2; i <= 2; i++) m.box('tail', ['#3a7bd8', d, '#ff5a3a'][Math.abs(i)], .13, .02, .36, o([i * .12, .05, -.5], sh, [.2, i * -.3, 0])); break;
    case 'tourteau': claw(1.75); m.turn('chest', c, [[.001, .3], [.36, .24], [.6, .06], [.56, -.02], [.001, -.1]], o([0, .08, 0], { rough: .5, irid: .2, s: [1.12, 1, .85] })); if (m.mid) for (let i = 0; i < 9; i++) { const a = -.9 + i * .225; m.ball('chest', d, .07, o([Math.sin(a) * .66, .12, Math.cos(a) * .5], ch)); } break;
    case 'limule': m.turn('chest', c, [[.001, .42], [.34, .34], [.62, .1], [.66, -.06], [.5, -.02]], o([0, .04, .12], { rough: .3, irid: .25, s: [1, 1, 1.05] })); m.turn('chest', d, [[.001, .24], [.3, .16], [.4, 0]], o([0, .08, -.44], { rough: .3, irid: .25 })); m.cone('tail', d, .06, 1.05, o([0, .08, -.62], ch, [-PI / 2, 0, 0])); for (const x of [-.3, .3]) m.ball('chest', F.color, .06, o([x, .3, .3], GLOW(2.4))); break;
  }
}
const KIND = { human: [human, BIPED, 1.08, {}], ardean: [heron, BIPED, 1.12, { hip: 1.12, neck: .5, th: .5, sk: .56, up: .34, sh: .26, hx: .12 }], auto: [automaton, BIPED, 1.12, { hip: .95, sh: .32 }], fungus: [fungus, BIPED, 1.1, { hip: .92, sh: .27, th: .42, sk: .44 }], nacre: [nacre, CRAB, 1.12, {}] };
const SIZE = { colosse: 1.2, ancre: 1.1, casoar: 1.22, heron: 1.12, presse: 1.18, muraille: 1.06, polypore: 1.18, mere: 1.08, tourteau: 1.22, limule: 1.2, gammare: .85, estaf: .95, courrier: .95 };
const cache = new Map(); let mat;
function geos(key) {
  if (cache.has(key)) return cache.get(key); const d = UNITS[key], [f, rig, , o] = KIND[d.species], bones = rig(o);
  const g = [0, 1, 2].map(l => { const m = maker(l, bones); f(m, d.look, FAC[d.fac]); const x = m.k.done(true); x.computeBoundingSphere(); x.boundingSphere.radius += 1; return x; }), v = { bones, g }; cache.set(key, v); return v;
}
export const preload = keys => keys.forEach(geos);

export class Actor {
  constructor(key, color) {
    const d = this.d = UNITS[key], { bones, g } = geos(key); mat ||= kitMat({ surf: { snow: .35, bump: .5, grime: .22 } }); this.root = new T.Group(); this.body = new T.Group(); this.root.add(this.body); this.scale = (d.species === 'nacre' ? 1.02 : 1.16) * KIND[d.species][2] * (SIZE[d.look] || 1); this.body.scale.setScalar(this.scale);
    this.b = {}; const B = bones.map(([n, p, x, y, z]) => { const b = new T.Bone(); b.position.set(x, y, z); b.rest = b.position.clone(); this.b[n] = b; return b; }); bones.forEach(([, p], i) => (p < 0 ? this.body : B[p]).add(B[i])); this.body.updateMatrixWorld(true);
    this.body.scale.setScalar(1); this.root.updateMatrixWorld(true); const sk = new T.Skeleton(B); this.mat = mat;
    this.lods = g.map((x, i) => { const m = new T.SkinnedMesh(x, mat); m.bind(sk, new T.Matrix4()); m.castShadow = m.receiveShadow = true; m.visible = i === 0; this.body.add(m); return m; }); this.body.scale.setScalar(this.scale);
    this.ring = new T.Mesh(new T.PlaneGeometry(2.1, 2.1), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: new T.Color(color) }, s: { value: 0 }, t: { value: 0 }, hp: { value: 1 }, dim: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform vec3 c;uniform float s,t,hp,dim;void main(){float r=length(v),a=atan(v.x,-v.y)/6.28318+.5;float w=fwidth(r);float ring=smoothstep(.72-w,.72,r)*smoothstep(.86+w,.86,r);vec3 k=a<hp?c*1.5:vec3(.05);float g=smoothstep(.95,.2,r)*.2;float o=s*smoothstep(.05,0.,abs(r-.93))*(.6+.4*sin(t*5.+a*50.));gl_FragColor=vec4(k*ring*dim+c*g*dim+vec3(1.6)*o,max(max(ring*.9,g),o)*(.35+.65*dim));}` }));
    this.ring.rotation.x = -PI / 2; this.ring.position.y = .04; this.root.add(this.ring); this.ring.renderOrder = 3; this.phase = Math.random() * 9; this.yaw = 0; this.walk = 0; this.speed = 0; this.act = null; this.fall = 0; this.gone = 0; this.state = {}; this.veil = 0;
  }
  play(name, dur = .7) { this.act = { name, t: 0, dur }; }
  face(p) { this.yaw = Math.atan2(p.x - this.root.position.x, p.z - this.root.position.z); }
  update(dt, t, cam) {
    const b = this.b, S = this.state, w = t + this.phase, crab = this.d.species === 'nacre', glide = this.d.species === 'auto', R = (n, x = 0, y = 0, z = 0) => b[n].rotation.set(x, y, z);
    let dy = this.yaw - this.body.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); this.body.rotation.y += dy * Math.min(1, dt * 11);
    this.fall += ((S.prone || S.out ? 1 : 0) - this.fall) * Math.min(1, dt * 7); this.moving = (this.moving || 0) + ((this.speed > .1 ? 1 : 0) - (this.moving || 0)) * Math.min(1, dt * 10); this.walk += this.speed * dt * (crab ? 3.4 : 2.1);
    const m = this.moving, q = this.walk, a = this.act; let k = 0, kn = ''; if (a) { a.t += dt; k = Math.min(1, a.t / a.dur); kn = a.name; if (k >= 1) this.act = null; }
    const hit = Math.sin(Math.min(1, k * 1.5) * PI), wind = k < .35 ? k / .35 : 1 - (k - .35) / .65, blow = k < .35 ? -k / .35 : Math.min(1, (k - .35) / .15) * (1 - Math.max(0, k - .6) / .4), br = Math.sin(w * 1.7);
    if (crab) {
      b.hips.position.y = b.hips.rest.y - this.fall * .42 + br * .02 + Math.abs(Math.sin(q * 2)) * .04 * m; R('hips', (kn === 'hit' ? -.35 * hit : 0) + (kn === 'melee' ? -.3 * blow : 0) + (kn === 'shoot' ? .3 * wind : 0), kn === 'special' ? Math.sin(k * PI) * .5 : 0, this.fall * 2.75); b.hips.position.z = kn === 'melee' ? blow * .5 : 0;
      for (let i = 0; i < 6; i++) { const s = i % 2 ? -1 : 1, p = q * 2 + (i % 2 ^ (i >> 1) % 2 ? PI : 0); R('g' + i, 0, Math.sin(p) * .38 * m, s * (Math.max(0, Math.cos(p)) * .42 * m + .03 * Math.sin(w * 2 + i)) + this.fall * s * .5); R('h' + i, 0, 0, -s * this.fall * 1.1); }
      const g = S.guard ? .75 : 0, c = S.carry ? .85 : 0; for (const s of ['L', 'R']) { const e = s === 'L' ? 1 : -1; R('a' + s, -.35 - g * .5 - c * .9 + br * .05 - blow * .5 * (kn === 'melee') - (kn === 'cheer' ? hit * .9 : 0), e * (.35 - g * .5 - c * .55 + (kn === 'melee' ? -blow * .7 : 0)), 0); R('f' + s, .2 + Math.sin(w * 1.3 + e) * .06, -e * (.5 + g * .4 + c * .3), 0); } R('head', 0, Math.sin(w * .6) * .25, 0); R('tail', Math.sin(w) * .08, Math.sin(q * 2) * .12 * m, 0);
    } else {
      const heron = this.d.species === 'ardean', run = Math.min(1, this.speed / 7), st = Math.sin(q), sw = .55 + .35 * run;
      b.hips.position.y = b.hips.rest.y + br * .012 + (glide ? .1 + Math.sin(w * 1.3) * .035 : Math.abs(Math.cos(q)) * .06 * m - .03 * m) - this.fall * (b.hips.rest.y - .2) - (S.guard ? .12 : 0); b.hips.position.z = -this.fall * .25 + (kn === 'melee' ? blow * .32 : 0);
      R('hips', this.fall * -1.45 + (.2 + run * .16) * m * (glide ? .8 : .5) + (kn === 'hit' ? -.3 * hit : 0), kn === 'melee' ? -blow * .35 : 0, 0); R('chest', (S.guard ? .22 : .04) + .1 * m + br * .015 + (kn === 'melee' ? blow * .35 : 0) - (kn === 'throw' ? blow * -.3 : 0), -st * .16 * m + (kn === 'melee' ? blow * .5 : 0) + (kn === 'throw' ? blow * .5 : 0), 0); R('head', -.06 - (heron ? Math.sin(q * 2) * .1 * m : 0), Math.sin(w * .5) * .3 * (1 - m), 0);
      const kb = heron ? -1 : 1, g = S.guard ? .35 : 0; R('lL', glide ? 0 : -st * sw * m - g - (heron ? .3 : 0), 0, .03); R('lR', glide ? 0 : st * sw * m - g * .3 - (heron ? .3 : 0), 0, -.03); R('sL', kb * (Math.max(0, Math.cos(q)) * .95 * m + g + (heron ? -.35 : .04)) * (heron ? -1 : 1) * (heron ? 1 : 1)); R('sR', kb * (Math.max(0, -Math.cos(q)) * .95 * m + g + (heron ? -.35 : .04)) * (heron ? -1 : 1)); if (heron) { b.sL.rotation.x = .55 - .25 * Math.max(0, Math.cos(q)) * m; b.sR.rotation.x = .55 - .25 * Math.max(0, -Math.cos(q)) * m; }
      let al = [st * .6 * m + .05 * br, 0, .14], ar = [-st * .6 * m - .25, 0, -.14], fl = -.25 - .7 * m * run, fr = -.45 - .5 * m * run;
      if (S.guard) { al = [-1.05, -.35, .1]; ar = [-1.1, .35, -.1]; fl = -1.2; fr = -1; } if (S.carry) { al = [-.75, -.55, .1]; fl = -1.25; if (!m) { ar = [-.75, .55, -.1]; fr = -1.2; } }
      if (kn === 'melee') { ar = [-1.1 - blow * 1.3 + (k < .35 ? -1.1 * k : 0), blow * .4, -.4 + blow * .4]; fr = -.9 + blow * .75; al = [-.6 - blow * .3, 0, .4]; } else if (kn === 'shoot') { const u = Math.min(1, k * 5) * (1 - Math.max(0, k - .75) * 4); ar = [-1.42 * u - (k > .3 && k < .45 ? .22 : 0), .15, -.05]; fr = -.12; al = [-1.3 * u, -.6, 0]; fl = -.4; } else if (kn === 'throw') { ar = [-2.6 + blow * 1.6, 0, -.2]; fr = -.9 + blow * .8; } else if (kn === 'cheer') { ar = al = null; } else if (kn === 'special') { const u = Math.sin(k * PI); ar = [-.4 - u * 1.9, 0, -.2 - u * .3]; al = [-.4 - u * 1.9, 0, .2 + u * .3]; fl = fr = -.4; } else if (kn === 'pick') { const u = Math.sin(k * PI); b.chest.rotation.x += u * 1; b.hips.position.y -= u * .3; al = [-.9 * u, 0, 0]; ar = [-.9 * u, 0, 0]; }
      if (!al) { const u = Math.sin(Math.min(1, k * 4) * PI / 2) * (1 - Math.max(0, k - .85) * 6), h = Math.abs(Math.sin(k * 14)); al = [-2.8 * u, 0, .3]; ar = [-2.8 * u, 0, -.3]; fl = fr = -.3 - h * .4; b.hips.position.y += h * .16; }
      if (this.fall > .3) { al = [-.3, 0, 1.1 * this.fall]; ar = [-.3, 0, -1.1 * this.fall]; } R('aL', ...al); R('aR', ...ar); R('fL', fl); R('fR', fr); R('prop', kn === 'shoot' ? 1.5 : kn === 'melee' ? 1 : this.d.look === 'archer' ? .5 : .95); R('back', .05 + (.3 + run * .3) * m + Math.sin(w * 2.2) * .03);
    }
    if (kn === 'leap') this.body.position.y = Math.sin(k * PI) * 2.6; else this.body.position.y *= 1 - Math.min(1, dt * 14);
    if (S.out) { this.gone = Math.min(1, this.gone + dt * .55); this.body.position.y = -Math.max(0, this.gone - .55) * 3.2; if (this.gone >= 1) this.root.visible = false; }
    const D = cam ? cam.position.distanceTo(this.root.position) : 0, l = D < 26 ? 0 : D < 62 ? 1 : 2; if (l !== this.lod) { this.lod = l; this.lods.forEach((x, i) => { x.visible = i === l; }); }
    this.veil += ((S.veil ? 1 : 0) - this.veil) * Math.min(1, dt * 4); this.ghost();
    const u = this.ring.material.uniforms; u.t.value = t; u.s.value = S.sel ? 1 : 0; u.hp.value += ((S.hp ?? 1) - u.hp.value) * Math.min(1, dt * 6); u.dim.value = S.acted ? .32 : 1; this.ring.visible = !S.out;
  }
  ghost() { // le voile de mirage : matériau translucide partagé
    const on = this.veil > .05; if (on === this.isG) return; this.isG = on; if (on) { Actor.g ||= new T.MeshPhysicalMaterial({ color: '#bfefff', transparent: true, opacity: .3, roughness: .05, metalness: 0, emissive: '#2b7f9a', emissiveIntensity: .35, iridescence: 1, iridescenceIOR: 1.4 }); }
    this.lods.forEach(x => { x.material = on ? Actor.g : this.mat; x.castShadow = !on; });
  }
  dispose() { this.root.removeFromParent(); this.ring.geometry.dispose(); this.ring.material.dispose(); this.lods[0].skeleton.dispose(); }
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
