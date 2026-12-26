"""Base anatomique MakeHuman (données CC0) : morphologie, vêtements ajustés, pose et poids, en numpy seul.
Repère du jeu : mètres, Y vers le haut, +Z vers l'avant, bras le long du corps."""
import gzip, json, os, glob, re
import numpy as np
A = os.environ.get('ATELIER', 'paquets')  # voir README : dossier des archives CC0 décompressées
D = f'{A}/mpfb/data'; S = f'{A}/a/makehuman_system_assets'

def obj(path):
    """Sommets, faces (listes), UV, faces UV, groupe de chaque face."""
    V, U, F, FU, G, g = [], [], [], [], [], ''
    for l in open(path, errors='ignore'):
        t = l.split()
        if not t: continue
        if t[0] == 'v': V.append([float(x) for x in t[1:4]])
        elif t[0] == 'vt': U.append([float(x) for x in t[1:3]])
        elif t[0] == 'g': g = t[1] if len(t) > 1 else ''
        elif t[0] == 'f':
            q = [x.split('/') for x in t[1:]]; F.append([int(x[0]) - 1 for x in q]); FU.append([int(x[1]) - 1 if len(x) > 1 and x[1] else 0 for x in q]); G.append(g)
    return np.array(V), F, np.array(U) if U else np.zeros((1, 2)), FU, np.array(G)

BV, BF, BU, BFU, BG = obj(f'{D}/3dobjs/base.obj'); NB = len(BV)
RIG = json.load(open(f'{D}/rigs/standard/rig.default.json')); RIG = RIG.get('bones', RIG)
WT = json.load(open(f'{D}/rigs/standard/weights.default.json'))['weights']
CUBE = {}
for f, g in zip(BF, BG):
    if g.startswith('joint'): CUBE.setdefault(g, set()).update(f)
CUBE = {k: sorted(v) for k, v in CUBE.items()}

def target(name):
    p = f'{D}/targets/{name}.target.gz'; T = np.zeros((NB, 3))
    for l in gzip.open(p, 'rt', errors='ignore'):
        if l[0] in '#\n': continue
        t = l.split(); T[int(t[0])] = [float(x) for x in t[1:4]]
    return T

def body(sex='male', age='young', race=(('caucasian', 1),), muscle=.8, weight=.5, extra=()):
    """Mélange des morphologies ; muscle et weight de 0 à 1. `extra` : [(cible, dose)]."""
    V = BV.copy(); lin = lambda v: {'min': max(0, 1 - 2 * v), 'average': 1 - abs(2 * v - 1), 'max': max(0, 2 * v - 1)}
    for r, w in race: V += target(f'macrodetails/{r}-{sex}-{age}') * w
    for m, a in lin(muscle).items():
        for q, b in lin(weight).items():
            if a * b > 0: V += target(f'macrodetails/universal-{sex}-{age}-{m}muscle-{q}weight') * a * b
    for n, w in extra: V += target(n) * w
    return V

def fit(V, mhclo):
    """Pose un vêtement MakeHuman sur un corps : sommets, faces, UV, poids hérités (réf., coefficients), sommets cachés."""
    L = [l.split('#')[0].strip() for l in open(mhclo, errors='ignore')]; sc = np.ones(3); R, W, O, hide, mode, of = [], [], [], [], '', None
    for l in L:
        t = l.split()
        if not t: continue
        if t[0] in ('x_scale', 'y_scale', 'z_scale'): i = 'xyz'.index(t[0][0]); sc[i] = abs(V[int(t[1]), i] - V[int(t[2]), i]) / float(t[3])
        elif t[0] == 'obj_file': of = ' '.join(t[1:])
        elif t[0] == 'verts': mode = 'v'
        elif t[0] == 'delete_verts': mode = 'd'
        elif mode == 'v' and re.match(r'^\d', t[0]):
            if len(t) >= 9: R.append([int(x) for x in t[:3]]); W.append([float(x) for x in t[3:6]]); O.append([float(x) for x in t[6:9]])
            else: R.append([int(t[0])] * 3); W.append([1, 0, 0]); O.append([0, 0, 0])
        elif mode == 'd' and re.match(r'^\d', t[0]):
            s = l.replace(' - ', '-').split()
            for q in s:
                a = [int(x) for x in q.split('-')]; hide += range(a[0], a[-1] + 1)
        elif re.match(r'^[a-z]', t[0]) and t[0] != 'material': mode = ''
    R, W, O = np.array(R), np.array(W), np.array(O); _, F, U, FU, G = obj(os.path.join(os.path.dirname(mhclo), of))
    return dict(V=np.einsum('ijk,ij->ik', V[R], W) + O * sc, F=F, U=U, FU=FU, R=R, W=W, hide=np.array(hide, int))

# ---------- Squelette et pose ----------
def joints(V):
    J = {}
    def at(d): return V[CUBE[d['cube_name']]].mean(0) if d['strategy'] == 'CUBE' else V[d['vertex_index']] if d['strategy'] == 'VERTEX' else V[d['vertex_indices']].mean(0)
    for n, b in RIG.items(): J[n] = (at(b['head']), at(b['tail']))
    return J
ORDER = []
def _o(n):
    if n in ORDER: return
    p = RIG[n].get('parent');
    if p: _o(p)
    ORDER.append(n)
for n in RIG: _o(n)
BI = {n: i for i, n in enumerate(ORDER)}
SW = np.zeros((NB, len(ORDER)))
for n, L in WT.items():
    if n in BI:
        for v, w in L: SW[int(v), BI[n]] = w
s = SW.sum(1); SW[s > 0] /= s[s > 0, None]; SW[s == 0, BI['spine01']] = 1

def rot(axis, a):
    x, y, z = np.array(axis, float) / np.linalg.norm(axis); c, s, C = np.cos(a), np.sin(a), 1 - np.cos(a)
    return np.array([[c + x * x * C, x * y * C - z * s, x * z * C + y * s], [y * x * C + z * s, c + y * y * C, y * z * C - x * s], [z * x * C - y * s, z * y * C + x * s, c + z * z * C]])
def aim(a, b):
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b); v = np.cross(a, b); s = np.linalg.norm(v); return np.eye(3) if s < 1e-8 else rot(v, np.arctan2(s, a @ b))

def pose(V, curl=(1, .55)):
    """Bras et jambes verticaux, paumes vers les cuisses, doigts fermés : droite `curl[0]`, gauche `curl[1]`. Renvoie les matrices 3×4 par os."""
    J = joints(V); W = {}; DN = np.array([0, -1., 0]);
    for n in ORDER:
        h = J[n][0]; p = RIG[n].get('parent'); Rp, tp = W[p] if p else (np.eye(3), np.zeros(3)); h2 = Rp @ h + tp; R = Rp; sd = n[-1]; x = 1 if sd == 'L' else -1; b = n[:-2]
        if b == 'upperarm01': R = aim(Rp @ (J[f'lowerarm01.{sd}'][0] - h), DN + [x * .03, 0, 0]) @ Rp
        elif b == 'lowerarm01':
            R = aim(Rp @ (J[f'wrist.{sd}'][0] - h), DN) @ Rp
        elif b == 'wrist': # paume vers la cuisse : l'axe index→auriculaire part vers l'arrière
            R = aim(Rp @ (J[f'finger3-1.{sd}'][0] - h), DN) @ Rp; a = R @ (J[f'finger2-1.{sd}'][0] - J[f'finger5-1.{sd}'][0]); a[1] = 0; R = rot([0, 1, 0], -np.arctan2(a[0], a[2])) @ R
        elif b == 'upperleg01': R = aim(Rp @ (J[f'lowerleg01.{sd}'][0] - h), DN) @ Rp
        elif b == 'lowerleg01': R = aim(Rp @ (J[f'foot.{sd}'][0] - h), DN) @ Rp
        elif b == 'foot': R = rot([0, 1, 0], x * .1)
        elif b.startswith('finger'):
            c = curl[0 if sd == 'R' else 1]; f, k = int(b[6]), int(b[8]); 
            if f == 1: R = rot([0, 0, 1], -x * c * [.25, .5, .7][k - 1]) @ rot([1, 0, 0], c * [-.2, 0, 0][k - 1]) @ Rp
            else: R = rot([0, 0, 1], -x * c * [1.12, 1.5, .9][k - 1] * (1 + (f - 3) * .03)) @ Rp
        W[n] = (R, h2 - R @ h)
    return W, {n: W[n][0] @ J[n][0] + W[n][1] for n in ORDER}
def skin(V, w, W):
    R = np.array([W[n][0] for n in ORDER]); t = np.array([W[n][1] for n in ORDER]); return np.einsum('vb,bij,vj->vi', w, R, V, optimize=True) + w @ t
def cloth_w(c):
    w = np.zeros((len(c['R']), len(ORDER)));
    for k in range(3): w += SW[c['R'][:, k]] * np.clip(c['W'][:, k:k + 1], 0, None)
    return w / np.maximum(w.sum(1, keepdims=True), 1e-9)
# Os du jeu qui reçoit chaque os d'origine
def game(n):
    b, s = (n[:-2], n[-1]) if n[-2] == '.' else (n, '')
    if b.startswith(('upperarm',)): return 'a' + s
    if b.startswith(('lowerarm', 'wrist', 'finger', 'metacarpal')): return 'f' + s
    if b.startswith('upperleg'): return 'l' + s
    if b.startswith('lowerleg'): return 's' + s
    if b.startswith(('foot', 'toe')): return 'k' + s
    if b in ('root', 'spine05', 'pelvis', 'spine04'): return 'hips'
    if b.startswith(('spine', 'clavicle', 'shoulder', 'breast')): return 'chest'
    if b in ('neck01', 'neck02'): return 'neck'
    return 'head'
BONES = ['hips', 'chest', 'head', 'aL', 'fL', 'aR', 'fR', 'lL', 'sL', 'lR', 'sR', 'prop', 'back', 'kL', 'kR', 'neck']
MAP = np.zeros((len(ORDER), len(BONES)))
for n in ORDER: MAP[BI[n], BONES.index(game(n))] = 1
