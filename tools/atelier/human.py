"""Humains : anatomie, visage, vêtements réels ajustés, tête et mains subdivisées. Repère du jeu, pieds à y = 0."""
from char import *
G = f'{mh.A}/a'
def find(kind, n): return glob.glob(f'{G}/*/{kind}/{n}/*.mhclo')[0]
FU0 = np.array([len(f) == 4 for f in mh.BF]); BODY = np.array([g == 'body' for g in mh.BG]); BFq = [f for f in mh.BF]
class Human(Char):
    def __init__(s, name, sex='male', age='young', race=(('caucasian', 1),), muscle=.75, weight=.55, extra=(), H=1.84, sole=.032, curl=(1, .6)):
        super().__init__(name); V = mh.body(sex, age, race, muscle, weight, extra); s.raw = V; s.Wm, J = mh.pose(V, curl); P = mh.skin(V, mh.SW, s.Wm); b = P[:13380]; s.k = H / (b[:, 1].max() - b[:, 1].min()); s.y0 = b[:, 1].min(); s.sole = sole; s.P = s.place(P); s.J = {n: s.place(v[None])[0] for n, v in J.items()}; JT = mh.joints(V); s.tip = {n: s.place((s.Wm[n][0] @ JT[n][1] + s.Wm[n][1])[None])[0] for n in J}; s.hide = set(); s.Wb = mh.SW @ mh.MAP; J = s.J
        g = lambda n: J[n]; mid = lambda a, b, t=.5: g(a) * (1 - t) + g(b) * t; hips = mid('upperleg01.L', 'upperleg01.R') + A(0, .045, 0); fist = s.P[[v for v in range(13380) if mh.SW[v, [mh.BI[f'finger{f}-{k}.R'] for f in (2, 3, 4) for k in (1, 2, 3)]].sum() > .8]].mean(0)
        W = dict(hips=hips, chest=A(0, g('spine03')[1], g('spine03')[2]), head=g('neck02'), aL=g('upperarm01.L'), fL=g('lowerarm01.L'), aR=g('upperarm01.R'), fR=g('lowerarm01.R'), lL=g('upperleg01.L'), sL=g('lowerleg01.L'), lR=g('upperleg01.R'), sR=g('lowerleg01.R'), prop=fist, back=A(0, g('upperarm01.L')[1], g('spine01')[2] - .13), kL=g('foot.L'), kR=g('foot.R'))
        s.rest(W, dict(hips=-1, chest='hips', head='chest', aL='chest', fL='aL', aR='chest', fR='aR', lL='hips', sL='lL', lR='hips', sR='lR', prop='fR', back='chest', kL='sL', kR='sR'))
    def rest(s, W, par): s.w = W; s.bones = [[n, -1 if par[n] == -1 else B.index(par[n]), *[round(float(x), 4) for x in W[n] - (0 if par[n] == -1 else W[par[n]])]] for n in B if n in W]
    def place(s, P): Q = P * s.k; Q[:, 1] += s.sole - s.y0 * s.k; return Q
    def neck(s, W): """Le cou se partage entre buste et tête."""; W = W.copy(); i = BI['neck']; W[:, BI['chest']] += W[:, i] * .45; W[:, BI['head']] += W[:, i] * .55; W[:, i] = 0; return W
    def region(s, *bones): """Triangles du corps dont le poids va surtout à ces os."""; m = s.Wb[:, [BI[b] for b in bones]].sum(1) > .5; return s.P, tri([f for f, b in zip(mh.BF, BODY) if b and m[f].all()])
    # ---------- Pièces ----------
    def body(s, face, skin, lod=((9000, 2600, 800), (9000, 2200, 600)), only=None, headcut=None):
        """Peau visible : tête d'une part (couche `face`), corps de l'autre (couche `skin`)."""
        white = s.color(getattr(s, 'tint', '#bcbcbc'), .62, kind='skin'); hid = s.hide; Wn = s.neck(s.Wb); 
        for head in (1, 0):
            K = [i for i in np.nonzero(BODY)[0] if not all(v in hid for v in mh.BF[i]) and PART[i] == head and (only is None or only(s.P[mh.BF[i]].mean(0), head))]
            if head and headcut: K = [i for i in K if not headcut(s.P[mh.BF[i]].mean(0))]
            if not K: continue
            UV = np.array([mh.BU[j] for i in K for j in mh.BFU[i]]); 
            if head: UV = (UV - FACE[0]) / (FACE[1] - FACE[0])
            s.cloth_mesh(s.P, [mh.BF[i] for i in K], UV, Wn, white, lod[1 - head], face if head else skin, 1)
        return s
    def cloth_mesh(s, V, F, UV, W, pal, tris, layer, n=1, push=0):
        used = np.unique(np.concatenate([np.array(f) for f in F])); m = np.full(len(V), -1); m[used] = np.arange(len(used)); V = V[used]; W = W[used]; F = [[int(m[v]) for v in f] for f in F]
        V2, F2, U2, W2 = subdiv(V, F, UV, n, W); return s.add(V2, F2, W2, pal, tris, U2, layer)
    def wear(s, path, layer, pal, tris, keep=None, n=1, off=0, hide=True, kind='clothes', cell=None, light=0, arms=1):
        """Vêtement MakeHuman ajusté au corps. keep(P centre de face, uv) filtre des faces ; off gonfle."""
        c = mh.fit(s.raw, find(kind, path) if '/' not in path else path); hide and s.hide.update(c['hide'].tolist()); Q = s.place(mh.skin(c['V'], mh.cloth_w(c), s.Wm)); W = s.neck(mh.cloth_w(c) @ mh.MAP)
        if off: g = 1 if off < .008 else 1 + .38 * np.sin(Q[:, 1] * 95 + 9 * noise(Q.astype(np.float32), 9, 4))[:, None] * (.35 + np.abs(noise(Q.astype(np.float32), 7, 2)))[:, None]; Q = Q + vnormals(Q, tri(c['F'])) * off * g # plis d'une toile épaisse
        K = [i for i, f in enumerate(c['F']) if (keep is None or keep(Q[f].mean(0))) and (arms or W[f][:, [BI[q] for q in ('aL', 'aR', 'fL', 'fR')]].sum(1).max() < .25)]; s.last = (Q, tri([c['F'][i] for i in K])); UV = np.array([c['U'][j] for i in K for j in c['FU'][i]]); UV = UV if cell is None else UV * A(*cell[2:]) + A(*cell[:2]); s.lastW = W[:, [BI[q] for q in ('aL', 'aR', 'fL', 'fR')]].sum(1); s.cloth_mesh(Q, [c['F'][i] for i in K], UV, W, pal, tris, layer, n); s.parts[-1]['light'] = light; return s
    def eyes(s, tone='brown', fem=0, brow='#3a2618'):
        """Yeux, cils et sourcils : planche commune `trim`."""
        s.wear(f'{mh.S}/eyes/high-poly/high-poly.mhclo', 'trim', s.color('#bcbcbc', .08), (1200, 400, 60), n=0, cell=(0 if tone == 'brown' else .5, .5, .5, .5), light=.9); s.wear(f'{mh.S}/eyelashes/eyelashes01/eyelashes01.mhclo', 'trim', s.color('#4a3a30', .8), (400, 0, 0), n=0, cell=(0, 0, .5, .5), light=.9)
        n = 'eyebrow011' if fem else 'eyebrow009'; return s.wear(f'{mh.S}/eyebrows/{n}/{n}.mhclo', 'trim', s.color(brow, .8, kind='hair'), (400, 200, 0), n=0, cell=(.5, 0 if fem else .25, .5, .25), light=.9)
    HAIR = dict(short02=('hair_a', 0, .5), short04=('hair_a', .5, .5), short03=('hair_a', 0, 0), bob01=('hair_a', .5, 0), afro01=('hair_b', 0, .5), ponytail01=('hair_b', .5, .5), short01=('hair_b', 0, 0), braid01=('hair_b', .5, 0))
    def hair(s, n, c, tris=(7000, 2200, 500), keep=None): l, u, v = s.HAIR[n]; return s.wear(f'{mh.S}/hair/{n}/{n}.mhclo', l, s.color(c, .55, kind='hair'), tris, n=1 if n != 'afro01' else 0, cell=(u, v, .5, .5), keep=keep)
    def auto(s, k=8):
        """Poids repris du corps le plus proche."""
        Wn = s.neck(s.Wb); b = np.nonzero((np.arange(len(s.P)) < 13380) & (Wn[:, [BI['fL'], BI['fR']]].sum(1) < .2))[0]; T = cKDTree(s.P[b]); Wn = Wn[b] # sans les avant-bras, qui frôlent la ceinture
        def g(P): d, i = T.query(P, k=k); w = 1 / (d + .01) ** 2; w /= w.sum(1, keepdims=True); return np.einsum('ij,ijk->ik', w, Wn[i])
        return g
def tri(F): return np.array([[f[0], f[i], f[i + 1]] for f in F for i in range(1, len(f) - 1)], np.int64)
# Le visage occupe un coin de la planche de peau : il a sa propre couche, en pleine résolution. 1 visage, 0 corps, 2 bouche et orbites
FACE = np.array([[.632, .145], [1., .825]]); _c = np.array([mh.BU[f].mean(0) for f in mh.BFU]); PART = np.where((_c[:, 0] > .632) & (_c[:, 1] > .145) & (_c[:, 1] < .825) & ~((_c[:, 0] < .765) & (_c[:, 1] > .79)), 1, 0)
PART[(_c[:, 0] < .16) & (_c[:, 1] > .53) & (_c[:, 1] < .65) | (_c[:, 0] > .74) & (_c[:, 1] < .145)] = 2
