"""Glaise : centaines de formes simples fondues ensemble, évaluées vite. Chaque forme porte son os et sa couleur."""
import numba, numpy as np
from sdf import A, rot, curve
@numba.njit(parallel=True, fastmath=True, cache=True)
def _run(P, Z, NB, sig, mode):
    n = len(P); D = np.empty(n, np.float32); C = np.zeros(n, np.int32); W = np.zeros((n if mode else 1, NB), np.float32)
    for i in numba.prange(n):
        x, y, z = P[i, 0], P[i, 1], P[i, 2]; d = 9.; best = 9.; bi = 0; bd = np.full(NB, 9.)
        for j in range(len(Z)):
            q = Z[j]; k = q[3]; neg = q[4]; br = q[5]; sx, sy, sz = x - q[6], y - q[7], z - q[8]; far = np.sqrt(sx * sx + sy * sy + sz * sz) - br
            if neg == 0 and far > max(d, .02) + k + .03 and d < 9: continue
            if neg and far > k + .01: continue
            t = int(q[0])
            if t == 0: # tube conique, annelé, aplati selon un axe
                ax, ay, az, bx, by, bz = q[9], q[10], q[11], q[12], q[13], q[14]; ux, uy, uz = bx - ax, by - ay, bz - az; L2 = ux * ux + uy * uy + uz * uz + 1e-12; vx, vy, vz = x - ax, y - ay, z - az; h = min(1., max(0., (vx * ux + vy * uy + vz * uz) / L2)); r = q[15] + (q[16] - q[15]) * h
                if q[17] > 0: r += q[18] * (abs(np.sin(np.pi * (q[19] + h * np.sqrt(L2)) * q[17])) - .6)
                vx -= ux * h; vy -= uy * h; vz -= uz * h
                if q[20] < 1: s = vx * q[21] + vy * q[22] + vz * q[23]; g = s / q[20] - s; vx += g * q[21]; vy += g * q[22]; vz += g * q[23]; l = np.sqrt(vx * vx + vy * vy + vz * vz); m = l + 1e-6; e = (l - r); f = np.sqrt((vx * vx + vy * vy + vz * vz - (s / q[20]) ** 2 + (s / q[20] / q[20]) ** 2)) / m; a = e / max(1., f)
                else: a = np.sqrt(vx * vx + vy * vy + vz * vz) - r
            else:
                X = sx * q[12] + sy * q[15] + sz * q[18]; Y = sx * q[13] + sy * q[16] + sz * q[19]; Zz = sx * q[14] + sy * q[17] + sz * q[20]
                if t == 1: # ellipsoïde
                    u, v, w = X / q[9], Y / q[10], Zz / q[11]; k0 = np.sqrt(u * u + v * v + w * w); u /= q[9]; v /= q[10]; w /= q[11]; k1 = np.sqrt(u * u + v * v + w * w); a = k0 * (k0 - 1) / max(k1, 1e-6)
                elif t == 2: g = np.sqrt((X / q[10]) ** 2 + (Zz / q[11]) ** 2) - q[9]; a = np.sqrt(g * g * min(q[10], q[11]) ** 2 + Y * Y) - q[21]
                elif t == 4: # cylindre ou tronc de cône à arêtes adoucies
                    e = q[21]; u = np.sqrt(X * X + Zz * Zz) - q[9] - (q[11] - q[9]) * min(1., max(0., Y / q[10] * .5 + .5)) + e; v = abs(Y) - q[10] + e; a = np.sqrt(max(u, 0.) ** 2 + max(v, 0.) ** 2) + min(max(u, v), 0.) - e
                else: e = q[21]; u, v, w = abs(X) - q[9] + e, abs(Y) - q[10] + e, abs(Zz) - q[11] + e; a = np.sqrt(max(u, 0.) ** 2 + max(v, 0.) ** 2 + max(w, 0.) ** 2) + min(max(u, max(v, w)), 0.) - e
            if neg:
                h = max(k - abs(d + a), 0.) / k; o = max(d, -a) + h * h * k * .25
                if o > d + 1e-4 and -a > d - k * .3 and q[2] >= 0: bi = int(q[2]); best = -a
                d = o; continue
            if a < best: best = a; bi = int(q[2])
            b = int(q[1]); bd[b] = min(bd[b], a); h = max(k - abs(d - a), 0.) / k; d = min(d, a) - h * h * k * .25
        D[i] = d; C[i] = bi
        if mode:
            m = bd.min(); s = 0.
            for b in range(NB): w = np.exp(-(bd[b] - m) / sig); w = w if w > .02 else 0.; W[i, b] = w; s += w
            for b in range(NB): W[i, b] /= s
    return D, C, W
class Clay:
    """w : positions des os ; bones : ordre du squelette."""
    def __init__(s, w, bones, k=.012, sig=.016): s.w, s.b, s.k, s.sig, s.L, s.fx, s.Z = w, bones, k, sig, [], None, None
    def at(s, b, p): return np.asarray(s.w[b], float) + np.asarray(p, float) if b else np.asarray(p, float)
    def put(s, t, b, c, k, neg, cen, R, *v): q = np.zeros(24); q[:9] = (t, s.b.index(b), c, s.k if k is None else max(k, 1e-4), neg, R, *cen); q[9:9 + len(v)] = v; s.L.append(q); s.Z = None; return s
    def cap(s, b, c, p0, p1, r0, r1=None, k=None, rib=None, sq=None, neg=0, ph=0, abs_=0):
        p0, p1 = (p0, p1) if abs_ else (s.at(b, p0), s.at(b, p1)); r1 = r0 if r1 is None else r1; n = A(*sq[0]) if sq else A(0, 0, 0); n = n / max(np.linalg.norm(n), 1e-9); return s.put(0, b, c, k, neg, (p0 + p1) / 2, np.linalg.norm(p1 - p0) / 2 + max(r0, r1) + (rib[1] if rib else 0), *p0, *p1, r0, r1, *(rib or (0, 0)), ph, sq[1] if sq else 1, *n)
    def tube(s, b, c, pts, r, k=None, rib=None, n=6, smooth=1, **e):
        """Tube courbe ; b os ou liste d'os par point, r rayon ou liste."""
        m = len(pts); bs = b if isinstance(b, (list, tuple)) else [b] * m; Q = np.array([s.at(x, p) for x, p in zip(bs, pts)]); R = np.interp(np.linspace(0, m - 1, (m - 1) * n + 1 if smooth else m), range(m), [r] * m if np.isscalar(r) else r)
        if smooth: Q = curve(Q, n)
        ph = 0
        for i in range(len(Q) - 1): s.cap(bs[min(int((i + .5) / (len(Q) - 1) * m), m - 1)], c, Q[i], Q[i + 1], R[i], R[i + 1], k if i == 0 or k is not None else None, rib, ph=ph, abs_=1, **e); ph += np.linalg.norm(Q[i + 1] - Q[i])
        return s
    def cyl(s, b, c, p0, p1, r0, r1=None, k=None, e=.003, neg=0):
        p0, p1 = s.at(b, p0), s.at(b, p1); L = np.linalg.norm(p1 - p0); y = (p1 - p0) / L; x = np.cross(y, A(0, 0, 1) if abs(y[2]) < .9 else A(1, 0, 0)); x /= np.linalg.norm(x); r1 = r0 if r1 is None else r1; return s.put(4, b, c, k, neg, (p0 + p1) / 2, np.hypot(L / 2, max(r0, r1)), r0, L / 2, r1, *np.stack([x, y, np.cross(x, y)], 1).ravel(), min(e, L * .45))
    def ell(s, b, c, p, r, a=(0, 0, 0), k=None, neg=0): M = rot(*a); r = [r] * 3 if np.isscalar(r) else r; return s.put(1, b, c, k, neg, s.at(b, p), max(r), *r, *M.ravel())
    def ring(s, b, c, p, R, t, a=(0, 0, 0), k=None, sc=(1, 1), neg=0): M = rot(*a); return s.put(2, b, c, k, neg, s.at(b, p), R * max(sc) + t, R, *sc, *M.ravel(), t)
    def box(s, b, c, p, h, e=.004, a=(0, 0, 0), k=None, neg=0): M = rot(*a); return s.put(3, b, c, k, neg, s.at(b, p), np.linalg.norm(h), *h, *M.ravel(), e)
    def run(s, P, mode=0):
        if s.Z is None: s.Z = np.array(s.L)
        return _run(np.asarray(P, np.float64), s.Z, len(s.b), s.sig, mode)
    def __call__(s, P): d = s.run(P)[0]; return d if s.fx is None else s.fx(P, d)
    def pal(s, P): return s.run(P)[1]
    def wei(s, P): return s.run(P, 1)[2]
    def box_(s, pad=.03): Z = np.array([q for q in s.L if not q[4]]); return (Z[:, 6:9] - Z[:, 5:6]).min(0) - pad, (Z[:, 6:9] + Z[:, 5:6]).max(0) + pad
    def onto(s, ch, tris, cell, mirror=False, layer=None, uvf=None, lo=None, hi=None): a, b = s.box_(); return ch.sculpt(s, a if lo is None else np.maximum(a, lo), b if hi is None else np.minimum(b, hi), s.wei, s.pal, tris, cell, mirror, layer=layer, uvf=uvf)
def mirror(v): m = (v + 1) % 6; return np.where(m < 3, m, 6 - m) - 1 # reste entre -1 et 2 sans s'étirer
def around(c, ax=1, per=1, tile=.3, v0=0):
    """Dépliage cylindrique : `per` tours de motif autour de l'axe, `tile` mètres par motif le long."""
    i, j = [(1, 2), (2, 0), (0, 1)][ax]
    def g(T):
        u = np.arctan2(T[..., i] - c[i], T[..., j] - c[j]) / (2 * np.pi); u = u - np.round(u - u[:, :1]); v = (T[..., ax] - v0) / tile; return np.stack([u * per - (.5 if per > 1 else 0), mirror(v)], -1).astype(np.float32)
    return g
