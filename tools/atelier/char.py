"""Personnage : assemble des pièces (corps, vêtements, sculptures) en trois niveaux de détail et écrit le fichier du jeu."""
import json, gzip, os, struct, glob
import numpy as np
from scipy.spatial import cKDTree
import mh, sdf
from sdf import *
KIND = dict(none=0, skin=1, scale=2, chitin=3, cloth=4, metal=5, paint=6, camo=7, leather=8, net=9, resin=10, bone=11, hair=12)
B = mh.BONES; BI = {n: i for i, n in enumerate(B)}
SWAP = [BI[{'L': n[:-1] + 'R', 'R': n[:-1] + 'L'}.get(n[-1], n) if n[-1] in 'LR' and n[:-1] in 'afslk' else n] for n in B]

class Char:
    fin = .72 # part du budget gardée pour le gros plan
    def __init__(s, name, bones=None):
        s.name, s.parts, s.pal, s.layers, s.bones, s.at = name, [], [], [], bones or [], {}
    def color(s, c, rough=.7, metal=0, emit=0, irid=0, kind='none'):
        e = [c, rough, metal, emit, irid, KIND[kind]]
        if e not in s.pal: s.pal.append(e)
        return s.pal.index(e)
    def layer(s, n):
        if n is None: return 255
        if n not in s.layers: s.layers.append(n)
        return s.layers.index(n)
    def add(s, V, F, W, pal, tris, UV=None, layer=None, N=None, f=None, uvf=None):
        """pal : numéro, ou fonction(P) → numéros ; tris : budget des trois niveaux ; f : champ d'origine, pour des normales exactes."""
        V = np.asarray(V, np.float32); F = np.asarray(F, np.int64); W = np.asarray(W, np.float32); W = W / np.maximum(W.sum(1, keepdims=True), 1e-9); s.parts.append(dict(V=V, F=F, W=W, pal=pal, tris=tris, UV=UV, layer=s.layer(layer), N=N if N is not None else (nrm(f, V) if f else vnormals(V, F)), f=f, uvf=uvf)); return s
    def sculpt(s, f, lo, hi, bone, pal, tris, cell=.004, mirror=False, W=None, layer=None, uvf=None):
        """Sculpte un champ ; bone : nom d'os, ou fonction(P) → poids. mirror : ajoute la pièce symétrique."""
        V, F = carve(f, lo, hi, cell); t = max(tris) * 6
        if len(F) > t: V, F = decimate(V, F, t)
        if callable(bone): W = bone(V)
        elif W is None: W = np.zeros((len(V), len(B))); W[:, BI[bone]] = 1
        N = nrm(f, V); s.add(V, F, W, pal, tris, f=f, N=N, layer=layer, uvf=uvf)
        if mirror: m = A(-1, 1, 1); g = lambda P: f(P * m); p2 = (lambda P: pal(P * m)) if callable(pal) else pal; s.add(V * m, F[:, ::-1], W[:, SWAP], p2, tris, f=g, N=N * m, layer=layer, uvf=uvf and (lambda T: uvf((T * m)[:, ::-1])[:, ::-1]))
        return s
    # ---------- Niveaux ----------
    def lod(s, i):
        O = []
        for p in s.parts:
            t = int(p['tris'][i] * (s.fin if i == 0 and p['tris'][0] > 1500 else 1))
            if t <= 0: continue
            V, F, UV = p['V'], p['F'], p['UV']; R = decimate(V, F, t, UV); V2, F2 = R[0], R[1]; U2 = R[2] if UV is not None else p['uvf'](V2[F2]) if p['uvf'] else np.zeros((len(F2), 3, 2), np.float32)
            if len(F2) == 0: continue
            d, k = near(V, p['N'], V2, vnormals(V2, F2), 4); w = 1 / (d + 1e-5) ** 4; w /= w.sum(1, keepdims=True); W = separe(calme(np.einsum('ij,ijk->ik', w, p['W'][k]), F2), F2, B); N = np.einsum('ij,ijk->ik', w, p['N'][k])
            if p['f'] and i < 2: N = nrm(p['f'], V2.astype(np.float32), .0008)
            N /= np.maximum(ln(N), 1e-9)[:, None]; pal = p['pal'](V2[F2].mean(1).astype(np.float32)) if callable(p['pal']) else np.full(len(F2), p['pal'])
            key = np.stack([F2.ravel(), np.round(U2.reshape(-1, 2)[:, 0] * 16384).astype(np.int64), np.round(U2.reshape(-1, 2)[:, 1] * 16384).astype(np.int64), np.repeat(pal, 3)], 1); u, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); q = u[:, 0]
            O.append(dict(V=V2[q], N=N[q], W=W[q], UV=u[:, 1:3] / 16384, pal=u[:, 3], lay=np.full(len(u), p['layer']), lit=np.full(len(u), p.get('light', 0)), F=inv.reshape(-1, 3)))
        n = np.cumsum([0] + [len(o['V']) for o in O]); return {**{k: np.concatenate([o[k] for o in O]) for k in ('V', 'N', 'W', 'UV', 'pal', 'lay', 'lit')}, 'F': np.concatenate([o['F'] + n[j] for j, o in enumerate(O)])}
    def build(s, ao=True):
        s.L = [s.lod(i) for i in range(3)]
        a = bake_ao(s.L[0]) if ao else np.ones(len(s.L[0]['V'])); s.L[0]['ao'] = a = np.maximum(a, s.L[0]['lit']); T = cKDTree(s.L[0]['V'] + s.L[0]['N'] * .004)
        for l in s.L[1:]: d, k = T.query(l['V'] + l['N'] * .004, k=6); l['ao'] = np.maximum(a[k].mean(1), l['lit'])
        print(s.name, [len(l['F']) for l in s.L], [len(l['V']) for l in s.L], 'palette', len(s.pal), 'couches', s.layers); return s
    def save(s, out):
        H = dict(v=1, bones=s.bones, pal=s.pal, layers=s.layers, at=s.at, lods=[]); D = []; off = 0
        for l in s.L:
            V, N = l['V'], l['N']; lo, hi = V.min(0), V.max(0); sc = np.maximum(hi - lo, 1e-6); k = order(l['F'], len(V)); inv = np.empty(len(k), int); inv[k] = np.arange(len(k)); F = inv[l['F']]
            W = l['W'][k][:, [B.index(b[0]) for b in s.bones]] if s.bones else l['W'][k]; I = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, I, 1); w /= w.sum(1, keepdims=True); w = np.round(w * 255).astype(int); w[:, 0] += 255 - w.sum(1)
            n = N[k]; n = n / np.maximum(np.abs(n).sum(1, keepdims=True), 1e-9); o = n[:, :2].copy(); z = n[:, 2] < 0; o[z] = (1 - np.abs(n[z][:, [1, 0]])) * np.where(n[z][:, :2] >= 0, 1, -1)
            q = np.round((V[k] - lo) / sc * 65535).astype(np.int64); dl = lambda a: np.diff(a, axis=0, prepend=a[:1] * 0)
            ch = [dl(q).astype(np.uint16).T, np.round(o * 127).astype(np.int8).T, (np.round(np.clip(l['UV'][k], -1, 2) * 16384 + 16384)).astype(np.uint16).T, l['pal'][k].astype(np.uint8), l['lay'][k].astype(np.uint8), np.round(np.clip(l['ao'][k], 0, 1) * 255).astype(np.uint8), I.astype(np.uint8).T, w.astype(np.uint8).T, np.diff(F.ravel(), prepend=0).astype(np.int32).T]
            b = b''.join(planes(c) for c in ch); H['lods'].append(dict(nv=len(V), ni=F.size, lo=lo.tolist(), sc=sc.tolist(), off=off)); off += len(b); D.append(b)
        h = json.dumps(H, separators=(',', ':'), ensure_ascii=False).encode(); os.makedirs(out, exist_ok=True); p = f'{out}/{s.name}.nex'; from serre import squeeze; open(p, 'wb').write(squeeze(struct.pack('<I', len(h)) + h + b''.join(D))); print(p, os.path.getsize(p) // 1024, 'ko'); return s
def calme(W, F):
    """Sommet isolé qui suit un autre membre que tous ses voisins : il reprend leurs poids."""
    e = np.r_[F[:, :2], F[:, 1:], F[:, [2, 0]]]; n = np.maximum(np.bincount(e[:, 0], minlength=len(W)), 1)[:, None]
    for _ in range(6):
        M = np.zeros_like(W); np.add.at(M, e[:, 0], W[e[:, 1]]); M /= n; b = np.abs(W - M).max(1) > .4
        if not b.any(): break
        W = np.where(b[:, None], M, W)
    return W
def separe(W, F, names):
    """Un sommet suit un bras ou une jambe, jamais les deux : ses voisins tranchent (la main frôle la cuisse au repos)."""
    a, g = [np.array([n[0] in q and n[1:] in ('L', 'R') or n in x for n in names]) for q, x in (('af', ('prop',)), ('lsk', ('hips',)))]; e = np.r_[F[:, :2], F[:, 1:], F[:, [2, 0]]]; e = np.r_[e, e[:, ::-1]]; W = W.copy(); x, y = W[:, a].sum(1), W[:, g].sum(1); t = np.where(x + y > .5, x - y, 0.)
    if not ((x > .02) & (y > .02)).any() and not (np.sign(t[e[:, 0]]) * np.sign(t[e[:, 1]]) < 0).any(): return W
    v = t.copy(); n = np.maximum(np.bincount(e[:, 0], minlength=len(W)), 1)
    for _ in range(12): v = .3 * v + .7 * np.bincount(e[:, 0], v[e[:, 1]], len(W)) / n
    bad = ((x > .02) & (y > .02)) | (v * t < 0)
    for i in np.where(bad)[0]:
        q = g if v[i] > 0 else a; W[i, q] = 0; s = W[i].sum()
        if s > .05: W[i] /= s
        else: # aucun poids du bon membre : celui du voisin sain le plus proche dans le maillage
            seen, front = {i}, [i]
            while front:
                front = [j for j in np.unique(e[np.isin(e[:, 0], front), 1]) if j not in seen]; seen.update(front); ok = [j for j in front if not bad[j]]
                if ok: W[i] = W[ok].mean(0); W[i, q] = 0; W[i] /= max(W[i].sum(), 1e-9); break
    return W
def planes(a): """Octets de même rang regroupés : mieux compressé."""; a = np.ascontiguousarray(a); return a.view(np.uint8).reshape(-1, a.itemsize).T.tobytes()
def order(F, n):
    """Ordre de première apparition, triangles triés dans l'espace par Blender : bon pour le cache et la compression."""
    _, i = np.unique(F.ravel(), return_index=True); k = F.ravel()[np.sort(i)]; return np.concatenate([k, np.setdiff1d(np.arange(n), k)])
def bake_ao(l, dist=.35, rays=20):
    """Occlusion ambiante par sommet : rayons lancés dans l'hémisphère, atténués avec la distance, sol compris."""
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    T = BVHTree.FromPolygons(l['V'].tolist(), l['F'].tolist(), all_triangles=True); u, inv = np.unique(np.round(np.c_[l['V'], l['N'] * .05], 4), axis=0, return_inverse=True); inv = inv.ravel(); N = u[:, 3:] / np.maximum(ln(u[:, 3:]), 1e-9)[:, None]; P = u[:, :3] + N * .0015
    g = np.random.default_rng(2); D = g.normal(size=(len(u), rays, 3)); D /= np.linalg.norm(D, axis=2, keepdims=True); D = D + N[:, None] * 1.02; D /= np.linalg.norm(D, axis=2, keepdims=True); a = np.zeros(len(u)); rc = T.ray_cast
    for i in range(len(u)):
        p = Vector(P[i]); h = 0.
        for v in D[i]:
            t = rc(p, Vector(v), dist)[3]
            if t is not None: h += 1 - (t / dist) ** .7
        a[i] = 1 - h / rays
    return np.clip(a, 0, 1)[inv]
