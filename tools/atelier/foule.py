"""Spectateurs des tribunes : vrais corps habillés, posés debout, couleurs cuites dans les sommets (aucune texture en jeu)."""
from civils import *
from PIL import Image
PAR = dict(hips=None, chest='hips', head='chest', jaw='head', back='chest', aL='chest', fL='aL', aR='chest', fR='aR', lL='hips', sL='lL', kL='sL', lR='hips', sR='lR', kR='sR', prop='fR')
def rx(a): c, s = np.cos(a), np.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def ry(a): c, s = np.cos(a), np.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rz(a): c, s = np.cos(a), np.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
class Spec(Civ):
    fin = 1
    def build(s, ao=True): s.pose(s.R); super().build(ao); return s.baked()
    def pose(s, R):
        M = {}
        for b in B:
            p = A(*s.w.get(b, (0, 0, 0))); r = R.get(b, np.eye(3)); q = PAR.get(b); q = q if q in M else None
            G, t = M[q] if q else (np.eye(3), np.zeros(3)); M[b] = (G @ r, G @ (p - r @ p) + t)
        for p in s.parts: # poser avant d'alléger : rien ne se déchire
            V0 = p['V']; V = np.zeros_like(V0, float); N = np.zeros_like(V)
            for i, b in enumerate(B): G, t = M[b]; w = p['W'][:, i:i + 1]; V += w * (V0 @ G.T + t); N += w * (p['N'] @ G.T)
            if callable(p['pal']): k = p['pal'](V0); T = cKDTree(V); p['pal'] = lambda P, k=k, T=T: k[T.query(P)[1]]
            p['V'], p['N'] = V.astype(np.float32), (N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)).astype(np.float32)
        return s
    def baked(s, keep=.8):
        """Texture × teinte, réduites à une petite palette. Rugosité .8 : garde sa couleur ; .9 : prend celle du billet."""
        lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); T = [np.asarray(Image.open(f'../../nexus/models/tex/{n}_a.webp').convert('RGB').resize((96, 96), Image.BOX)) / 255. for n in s.layers]; pal = [(lin(np.array([int(p[0][i:i + 2], 16) for i in (1, 3, 5)]) / 255.), p) for p in s.pal]; P = []
        for l in s.L:
            C = np.array([pal[k][0] for k in l['pal']])
            for j, t in enumerate(T): m = l['lay'] == j; h, w = t.shape[:2]; u = l['UV'][m] % 1; C[m] *= 2 * lin(t[np.clip(((1 - u[:, 1]) * h).astype(int), 0, h - 1), np.clip((u[:, 0] * w).astype(int), 0, w - 1)])
            l['C'] = np.clip(C, 0, 1) ** (1 / 2.2); l['top'] = np.array([pal[k][1][1] == .9 for k in l['pal']]); P.append(np.c_[l['C'], l['top'] * 3])
        X = np.concatenate(P); from scipy.cluster.vq import kmeans2; K, _ = kmeans2(X.astype(np.float64), 90, minit='++', seed=4); s.pal = [['#' + ''.join('%02x' % int(np.clip(v, 0, 1) * 255) for v in k[:3]), .9 if k[3] > 1.5 else .8, 0, 0, 0, 0] for k in K]; TT = cKDTree(K)
        for l, x in zip(s.L, P): l['pal'] = TT.query(x)[1]; l['lay'][:] = 255; l['UV'][:] = 0; l['W'] = np.eye(len(B))[np.zeros(len(l['V']), int)]
        s.layers = []; s.at = {}; return s
def spec(name, suit, layer, top, pants, hair, hc, R, T_=(400, 140, 44), **k):
    s = Spec(name, muscle=.55, weight=.5, **k); a, b = s.color(top, .9), s.color(pants, .8); yb = s.w['hips'][1] + .02; s.wear(suit, layer, lambda P: np.where((P[:, 1] > yb) | (s.lastW[cKDTree(s.last[0]).query(P)[1]] > .4), a, b), T_, n=0)
    s.body(s.tex, s.skin, ((300, 100, 30), (120, 46, 14))); s.hair(hair, hc, (110, 40, 14)); s.wear(SHOE, None, s.color('#1c1815', .8), (70, 24, 0), n=0); s.R = R; return s
SHOE = 'toigo_ankle_boots_male'
up = lambda z, x=0: dict(aL=rz(z) @ rx(x), aR=rz(-z) @ rx(x))
def clap(u, f, i): return dict(aL=rx(-u) @ rz(.12), aR=rx(-u) @ rz(-.12), fL=rz(-i) @ rx(-f), fR=rz(i) @ rx(-f), head=rx(-.05))
LOOKS = dict(foule_a=lambda: spec('foule_a', 'male_casualsuit01', 'fatigue', '#ffffff', '#2c3440', 'short02', '#2a2019', {**up(2.45, -.25), 'fL': rz(.35), 'fR': rz(-.55), 'lL': rz(.07), 'lR': rz(-.07), 'head': rx(-.15)}, tex='a'),
    foule_b=lambda: spec('foule_b', 'male_casualsuit01', 'fatigue', '#ffffff', '#3a3634', 'ponytail01', '#4a3020', clap(.55, 1.5, .55), tex='h', skin='f', sex='female', traits='e'),
    foule_c=lambda: spec('foule_c', 'male_casualsuit01', 'fatigue', '#ffffff', '#23262b', 'short04', '#15100c', {**up(2.0, -.5), 'aR': rx(-.35) @ rz(-.15), 'fL': rz(.75), 'fR': rx(-1.2) @ rz(.3), 'head': ry(.2)}, tex='d', skin='d', race=AFRO))
