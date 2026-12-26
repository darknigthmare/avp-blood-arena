"""Sculpture par champs de distance : formes, corps en distance, extraction, décimation, dépliage et cuisson. Mètres, Y vers le haut."""
import numpy as np, contextlib, io, os, sys
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, map_coordinates, distance_transform_edt
from skimage.measure import marching_cubes
A = lambda *v: np.array(v, np.float32)

# ---------- Formes ----------
def rot(rx=0, ry=0, rz=0):
    c, s = np.cos, np.sin
    X = np.array([[1, 0, 0], [0, c(rx), -s(rx)], [0, s(rx), c(rx)]]); Y = np.array([[c(ry), 0, s(ry)], [0, 1, 0], [-s(ry), 0, c(ry)]]); Z = np.array([[c(rz), -s(rz), 0], [s(rz), c(rz), 0], [0, 0, 1]])
    return (X @ Y @ Z).astype(np.float32)
def loc(P, c, r=None): Q = P - A(*c); return Q if r is None else Q @ rot(*r)
ln = lambda v: np.sqrt((v * v).sum(-1))
def ball(P, c, r): return ln(P - A(*c)) - r
def ell(P, c, s, r=None): Q = loc(P, c, r); s = A(*s); k0 = ln(Q / s); k1 = ln(Q / (s * s)); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def box(P, c, h, e=.003, r=None): q = np.abs(loc(P, c, r)) - A(*h) + e; return ln(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - e
def cap(P, a, b, ra, rb=None):
    a, b = A(*a), A(*b); d = b - a; t = np.clip((P - a) @ d / max(d @ d, 1e-9), 0, 1); return ln(P - a - t[:, None] * d) - (ra if rb is None else ra + (rb - ra) * t)
def chain(P, pts, r, k=0):
    """Tube par une suite de points ; r nombre ou liste."""
    n = len(pts); r = [r] * n if np.isscalar(r) else r; d = None
    for i in range(n - 1): x = cap(P, pts[i], pts[i + 1], r[i], r[i + 1]); d = x if d is None else (U(d, x, k) if k else np.minimum(d, x))
    return d
def cyl(P, a, b, R, e=.002, R2=None):
    a, b = A(*a), A(*b); d = b - a; L = np.linalg.norm(d); d = d / L; q = P - a; y = q @ d; x = ln(q - y[:, None] * d); R_ = R if R2 is None else R + (R2 - R) * np.clip(y / L, 0, 1)
    return rmax(x - R_, np.abs(y - L / 2) - L / 2, e)
def tor(P, c, R, t, r=None): Q = loc(P, c, r); return np.hypot(np.hypot(Q[:, 0], Q[:, 2]) - R, Q[:, 1]) - t
def poly(x, y, pts, e=0):
    """Distance signée à un polygone 2D ; `e` arrondit les angles."""
    V = np.asarray(pts, np.float32); d = np.full(len(x), 1e9, np.float32); s = np.ones(len(x), np.float32); n = len(V)
    for i in range(n):
        j = i - 1; ex, ey = V[j] - V[i]; wx, wy = x - V[i, 0], y - V[i, 1]; t = np.clip((wx * ex + wy * ey) / max(ex * ex + ey * ey, 1e-12), 0, 1); d = np.minimum(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2)
        a, b, c = y >= V[i, 1], y < V[j, 1], ex * wy > ey * wx; s = np.where((a & b & c) | (~a & ~b & ~c), -s, s)
    return s * np.sqrt(d) - e
def mir(pts): """Contour symétrique : moitié droite donnée de haut en bas."""; return list(pts) + [(-x, y) for x, y in pts[::-1]]
def curve(pts, n=8, closed=False):
    """Catmull-Rom."""
    P = np.asarray(pts, float); m = len(P); g = lambda i: P[i % m] if closed else (P[0] * 2 - P[1] if i < 0 else P[-1] * 2 - P[-2] if i >= m else P[i]); O = []
    for i in range(m if closed else m - 1):
        a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        for t in np.linspace(0, 1, n, endpoint=False): O.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not closed: O.append(P[-1])
    return np.array(O)

# ---------- Opérations ----------
def U(a, b, k=.01): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def rmax(a, b, r=.002): u, v = np.maximum(r + a, 0), np.maximum(r + b, 0); return np.minimum(-r, np.maximum(a, b)) + np.sqrt(u * u + v * v)
def cut(a, b, r=.002): return rmax(a, -b, r)
def smax(a, b, k): return -U(-a, -b, k)
def least(*L): return np.minimum.reduce(L)
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def groove(d, at, w=.0025, z=.002): """Rainure de profondeur z là où |at| < w."""; return d + z * step(w * 1.6, w * .5, np.abs(at))
def shell(D, off, t, area, r=.002): return rmax(np.abs(D - off - t / 2) - t / 2, area, min(r, t * .49))

def noise(P, f, seed=0):
    """Bruit de valeur 3D, -1 à 1."""
    Q = P * f + seed * 17.31; i = np.floor(Q).astype(np.int64); t = Q - i; t = t * t * (3 - 2 * t); r = 0
    for c in range(8):
        o = np.array([c & 1, c >> 1 & 1, c >> 2 & 1]); j = i + o; h = (j[:, 0] * 374761393 + j[:, 1] * 668265263 + j[:, 2] * 2147483647 * 3 + seed * 1274126177) & 0xffffffff; h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff; h = (h ^ (h >> 16)) / 0xffffffff
        r = r + h * np.prod(np.where(o, t, 1 - t), 1)
    return (r * 2 - 1).astype(np.float32)
def fbm(P, f, n=4, seed=0): return sum(noise(P, f * 2 ** i, seed + i) * .5 ** i for i in range(n)) / (2 - .5 ** (n - 1))
def cells(P, f, seed=0):
    """Cellules : distances F1, F2 et numéro (unité : la cellule)."""
    Q = P * f; i = np.floor(Q).astype(np.int64); a = np.full(len(P), 9., np.float32); b = a.copy(); I = np.zeros(len(P))
    for c in range(27):
        j = i + np.array([c % 3 - 1, c // 3 % 3 - 1, c // 9 - 1]); h = (j[:, 0] * 73856093 ^ j[:, 1] * 19349663 ^ j[:, 2] * 83492791 ^ seed * 7919) & 0x7fffffff
        o = np.stack([((h * m) & 0x7fffffff) % 9973 / 9973 for m in (48271, 69621, 40692)], 1); d = ln(j + o - Q); n = d < a; b = np.where(n, a, np.minimum(b, d)); I = np.where(n, h % 997 / 997, I); a = np.where(n, d, a)
    return a, b, I

# ---------- Corps en distance ----------
class Dist:
    """Distance signée, lissée de `blur` mètres, à un ou plusieurs maillages fermés ou presque (V, F triangles)."""
    def __init__(s, meshes, cell=.006, blur=.008, pad=.09, clip=None):
        P, N = [], []
        for V, F in meshes:
            T = V[F]; n = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); a = np.linalg.norm(n, axis=1); n = n / np.maximum(a, 1e-12)[:, None]; k = np.maximum(1, np.ceil(a / 2 / (cell * cell * .35))).astype(int); I = np.repeat(np.arange(len(F)), k); g = np.random.default_rng(1); u, v = np.sqrt(g.random(len(I))), g.random(len(I))
            P.append(T[I, 0] * (1 - u)[:, None] + T[I, 1] * (u * (1 - v))[:, None] + T[I, 2] * (u * v)[:, None]); N.append(n[I])
        P, N = np.concatenate(P), np.concatenate(N); s.lo = P.min(0) - pad; hi = P.max(0) + pad
        if clip is not None: s.lo = np.maximum(s.lo, clip[0]); hi = np.minimum(hi, clip[1])
        s.cell = cell; n = np.ceil((hi - s.lo) / cell).astype(int) + 1; G = np.stack(np.meshgrid(*[np.arange(k) * cell for k in n], indexing='ij'), -1).reshape(-1, 3) + s.lo
        d, i = cKDTree(P).query(G, k=6, workers=3); w = 1 / (d + 1e-4); sg = np.sign((np.einsum('ijk,ijk->ij', G[:, None] - P[i], N[i]) * w).sum(1)); s.g = gaussian_filter((d[:, 0] * sg).reshape(n).astype(np.float32), blur / cell) if blur else (d[:, 0] * sg).reshape(n).astype(np.float32)
    def __call__(s, P):
        q = (P - s.lo) / s.cell; m = np.clip(q, 0, np.array(s.g.shape) - 1); return map_coordinates(s.g, m.T, order=1, prefilter=False) + ln((q - m) * s.cell).astype(np.float32)

# ---------- Extraction ----------
def grad(f, P, e=.0006):
    k = A([1, -1, -1], [-1, -1, 1], [-1, 1, -1], [1, 1, 1]); n = sum(k[i] * f(P + k[i] * e)[:, None] for i in range(4)); return n / (4 * e)
def carve(f, lo, hi, cell=.004, B=8):
    """Isosurface de f dans la boîte ; ne calcule finement que près de la surface. Renvoie V, F, N."""
    lo, hi = A(*lo), A(*hi); n = (np.ceil((hi - lo) / cell / B).astype(int) + 1) * B; c = np.ceil(n / B).astype(int); C = (np.stack(np.meshgrid(*[np.arange(k) for k in c], indexing='ij'), -1).reshape(-1, 3) * B + (B - 1) / 2) * cell + lo; d = f(C.astype(np.float32)); near = np.abs(d) < B * cell * 1.25
    G = np.repeat(np.repeat(np.repeat(d.reshape(c), B, 0), B, 1), B, 2).astype(np.float32); O = np.stack(np.meshgrid(*[np.arange(B)] * 3, indexing='ij'), -1).reshape(-1, 3); I = np.stack(np.unravel_index(np.nonzero(near)[0], c), -1) * B
    for a in range(0, len(I), 3000):
        J = (I[a:a + 3000, None] + O[None]).reshape(-1, 3); G[J[:, 0], J[:, 1], J[:, 2]] = f((J * cell + lo).astype(np.float32))
    if G.min() > 0: raise ValueError('volume vide')
    G = np.pad(G, 1, constant_values=1.); V, F, _, _ = marching_cubes(G, 0); V = ((V - 1) * cell + lo).astype(np.float32); F = F.astype(np.int64)
    for _ in range(2): g = grad(f, V, cell * .25); V = V - np.clip(f(V)[:, None] * g / np.maximum((g * g).sum(1, keepdims=True), .05), -cell * .8, cell * .8)
    return V, F
def nrm(f, V, e=.0008): g = grad(f, V, e); return g / np.maximum(ln(g), 1e-6)[:, None]
def vnormals(V, F):
    n = np.zeros_like(V); f = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    for i in range(3): np.add.at(n, F[:, i], f)
    return n / np.maximum(ln(n), 1e-12)[:, None]

# ---------- Blender ----------
@contextlib.contextmanager
def quiet():
    sys.stdout.flush(); o = os.dup(1); z = os.open(os.devnull, os.O_WRONLY); os.dup2(z, 1)
    try: yield
    finally: sys.stdout.flush(); os.dup2(o, 1); os.close(z); os.close(o)
def _bm(V, F, UV=None):
    import bpy
    m = bpy.data.meshes.new('m'); m.from_pydata(np.asarray(V, float).tolist(), [], [list(map(int, f)) for f in F])
    if UV is not None: m.uv_layers.new().data.foreach_set('uv', np.asarray(UV, np.float32).ravel())
    o = bpy.data.objects.new('m', m); bpy.context.collection.objects.link(o); return o
def _take(o, uv=False, w=0):
    import bpy
    d = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(d); m = e.to_mesh(); m.calc_loop_triangles(); V = np.empty(len(m.vertices) * 3, np.float32); m.vertices.foreach_get('co', V); F = np.empty(len(m.loop_triangles) * 3, np.int32); m.loop_triangles.foreach_get('vertices', F); R = [V.reshape(-1, 3), F.reshape(-1, 3).astype(np.int64)]
    if uv: L = np.empty(len(m.loop_triangles) * 3, np.int32); m.loop_triangles.foreach_get('loops', L); q = np.empty(len(m.loops) * 2, np.float32); m.uv_layers[0].data.foreach_get('uv', q); R.append(q.reshape(-1, 2)[L].reshape(-1, 3, 2))
    if w: Z = [np.empty(len(m.vertices) * 4, np.float32) for _ in range(w)]; [m.attributes[f'w{i}'].data.foreach_get('color', z) for i, z in enumerate(Z)]; R.append(np.concatenate([z.reshape(-1, 4) for z in Z], 1))
    e.to_mesh_clear(); q = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(q); return R
def decimate(V, F, tris, UV=None):
    """Réduit à `tris` triangles. UV par coin (n, 3, 2) conservées aux coutures."""
    if len(F) <= tris: return (V, F) if UV is None else (V, F, UV)
    o = _bm(V, F, UV); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = tris / len(F); d.use_collapse_triangulate = True
    if UV is not None: d.delimit = {'UV'}
    return _take(o, UV is not None)
def near(V, N, V2, N2, k):
    """Sommets d'origine proches et tournés du même côté : une main posée contre la cuisse ne lui prête pas ses os."""
    return cKDTree(np.c_[V, N * .05]).query(np.c_[V2, N2 * .05], k=k)
def subdiv(V, F, UV, n=1, W=None):
    """Subdivision de Catmull-Clark ; F polygones, UV liste par coin, W poids par sommet, subdivisés avec la surface. Renvoie des triangles."""
    o = _bm(V, F, UV)
    if n: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = n
    if W is None: return _take(o, True)
    m = (W.shape[1] + 3) // 4; w = np.zeros((len(V), m * 4), np.float32); w[:, :W.shape[1]] = W
    for i in range(m): o.data.attributes.new(f'w{i}', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', w[:, i * 4:i * 4 + 4].ravel())
    R = _take(o, True, m); return (*R[:3], R[3][:, :W.shape[1]])
