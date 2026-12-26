"""Xénomorphes : biomécanique d'os, de conduits annelés et de chitine, d'après la silhouette des films."""
import char
XB = char.B + ['jaw'] + [f't{i}' for i in range(6)]
char.B = XB; char.BI = {n: i for i, n in enumerate(XB)}; char.SWAP = [char.BI[{'L': n[:-1] + 'R', 'R': n[:-1] + 'L'}.get(n[-1], n) if n[-1] in 'LR' and n[:-1] in ('a', 'f', 's', 'l', 'k') else n] for n in XB]
from char import *
from clay import *
RIG = dict(up=dict(hip=1.06, chest=.44, sh=.21, up=.38, fore=.38, hx=.11, th=.46, sk=.38, mt=.32, tail=.27), quad=dict(hip=.88, chest=.44, sh=.19, up=.4, fore=.42, hx=.13, th=.4, sk=.3, mt=.26, tail=.28), queen=dict(hip=1.42, chest=.5, sh=.26, up=.46, fore=.5, hx=.14, th=.62, sk=.52, mt=.42, tail=.34))
def bones(G):
    c = G['chest']; b = [('hips', None, 0, G['hip'], 0), ('chest', 'hips', 0, .26, 0), ('head', 'chest', 0, c + .03, 0), ('aL', 'chest', G['sh'], c - .14, 0), ('fL', 'aL', 0, -G['up'], 0), ('aR', 'chest', -G['sh'], c - .14, 0), ('fR', 'aR', 0, -G['up'], 0), ('lL', 'hips', G['hx'], -.04, 0), ('sL', 'lL', 0, -G['th'], 0), ('lR', 'hips', -G['hx'], -.04, 0), ('sR', 'lR', 0, -G['th'], 0), ('prop', 'fR', 0, -G['fore'], .04), ('back', 'chest', 0, c - .1, -.16), ('jaw', 'head', 0, .02, .12)] + [(f't{i}', f't{i - 1}' if i else 'hips', 0, 0 if i else .02, -G['tail'] * (1 - i * .04) if i else -.1) for i in range(6)]
    W, O, N = {}, [], [x[0] for x in b]
    for n, p, *o in b: W[n] = A(*o) + (W[p] if p else 0); O.append([n, N.index(p) if p else -1, *[round(float(v), 4) for v in o]])
    return W, O
XEN = dict(drone=dict(c='#1b2123', d='#403f36', dome='#2f322a'), runner=dict(c='#3d2a1a', d='#6b4d30', dome='#573a22', w=.82), warrior=dict(c='#181e22', d='#3b4143', ridge=1, w=1.05), prowler=dict(c='#22222b', d='#44414f', dome='#2b2836', w=.88, spike=1), spitter=dict(c='#1a2116', d='#3e4529', dome='#35421f', sac=1), lurker=dict(c='#181d21', d='#504b45', dome='#25292d', w=.84, bald=1), praetorian=dict(c='#191f25', d='#3f4346', crest=1., w=1.22), crusher=dict(c='#25261f', d='#4b4736', plate=1, w=1.4), carrier=dict(c='#1f2024', d='#51473d', crest=.7, w=1.12, rack=1), ravager=dict(c='#241a1a', d='#553931', crest=.75, w=1.16, blade=1),
  red_drone=dict(c='#4c1115', d='#7a322d', dome='#6b1a1a'), red_runner=dict(c='#581714', d='#8a4030', dome='#7a231b', w=.82), red_warrior=dict(c='#400d12', d='#722a28', ridge=1, w=1.06), spined=dict(c='#351017', d='#6b2d2e', dome='#4e151c', spike=1, quill=1), bulwark=dict(c='#3a1515', d='#6b3730', plate=1, w=1.38), alpha=dict(c='#320a10', d='#6e2424', crest=.9, w=1.2, glow='#ff4a3a'),
  grid=dict(c='#1b2123', d='#414443', ridge=1, w=1.08, grid=1), predalien=dict(c='#322d22', d='#625439', dome='#433b29', w=1.3, pred=1), queen=dict(c='#151a1f', d='#383f43', crest=1.35, w=1.12, queen=1))
RB = (62, .0032)
class Xeno(Char):
    fin = .62
    def __init__(s, name, look):
        super().__init__(name); q = s.q = dict(dict(w=1, dome=None), **XEN[look]); s.look = look; s.quad = look in ('runner', 'crusher', 'red_runner', 'bulwark'); s.G = RIG['quad' if s.quad else 'queen' if q.get('queen') else 'up']; s.w, s.bones = bones(s.G); c = s.color; w = q['w']; s.lw = .62 + w * .38
        mix = lambda a, b, t: '#' + ''.join('%02x' % round(int(a[i:i + 2], 16) * (1 - t) + int(b[i:i + 2], 16) * t) for i in (1, 3, 5))
        s.C, s.D, s.M, s.DO = c(q['c'], .30, .05, 0, .05, 'chitin'), c(q['d'], .42, 0, 0, .03, 'chitin'), c(mix(q['c'], q['d'], .5), .36, 0, 0, .04, 'chitin'), c(q['dome'] or q['c'], .07, 0, 0, .09); s.K = c('#07090a', .16, .1); s.T = c('#aab0ac', .12, .75); s.GU = c('#2c1a1a', .14, 0, 0, .1); s.TE = c('#4a4038', .12, 0, 0, .1); s.B = XB
        s.legs(); s.arms(); s.trunk(); s.neck(); s.tail(); s.head(); s.jaw(); s.extra()
    def clay(s, **k): return Clay(s.w, XB, **k)
    def legs(s):
        G, lw, C, D, M, K = s.G, s.lw, s.C, s.D, s.M, s.K; m = s.clay(k=.012, sig=.02); l, k = 'lL', 'sL'; th, sk = G['th'], G['sk']; f = th / .46; g = sk / .38
        # cuisse : quadriceps en fuseau, coque externe, faisceaux et conduits
        m.cap(l, D, (0, .02, 0), (0, -th, 0), .050 * lw, .036 * lw, k=.03).ell(l, C, (.014, -.13 * f, -.026), (.060 * lw, .165 * f, .072 * lw), k=.03).ell(l, C, (.026 * lw, -.15 * f, .034), (.040 * lw, .175 * f, .044 * lw), (.06, 0, .03), k=.016).ell(l, M, (-.024 * lw, -.17 * f, .034), (.030 * lw, .15 * f, .036 * lw), k=.014).ell(l, C, (0, .01, -.03), (.085 * lw, .08, .08 * lw), k=.03)
        m.tube(l, D, [(.055 * lw, -.02, .03), (.062 * lw, -.16 * f, .045), (.036 * lw, -.36 * f, .045), (.02, -th, .045)], .0105 * lw, k=.006, rib=RB).tube(l, D, [(-.03 * lw, -.02, .055), (-.044 * lw, -.18 * f, .055), (-.028 * lw, -.38 * f, .04), (-.02, -th, .035)], .0085 * lw, k=.005, rib=RB).tube(l, M, [(.05 * lw, -.04, -.06), (.05 * lw, -.2 * f, -.062), (.03 * lw, -.38 * f, -.04), (.02, -th - .02, -.03)], .0095 * lw, k=.006, rib=RB)
        for i in range(6): t = i / 5; m.ring(l, D, (0, -(.24 + t * .17) * f, -.004), (.054 - t * .013) * lw, .0062, (.22, 0, 0), k=.007, sc=(1, 1.02))
        # genou : rotule en bouclier et éperon
        m.ell(k, M, (0, 0, .006), .052 * lw, k=.02).ell(k, C, (0, .012, .040 * lw), (.038 * lw, .062, .026), (-.15, 0, 0), k=.010).cap(k, C, (0, .045, .058 * lw), (0, .125, .098 * lw), .016 * lw, .003, k=.014)
        # tibia double, mollet, conduits
        m.cap(k, C, (.014 * lw, 0, .012), (.010 * lw, -sk, .008), .030 * lw, .022 * lw, k=.012).cap(k, M, (-.016 * lw, 0, .006), (-.012 * lw, -sk, .004), .025 * lw, .019 * lw, k=.008).ell(k, C, (0, -.10 * g, -.036), (.040 * lw, .115 * g, .040 * lw), k=.016).cap(k, C, (0, -.03, .044 * lw), (0, -sk * .9, .030 * lw), .0125, .008, k=.010)
        m.tube(k, D, [(.036 * lw, -.02, -.01), (.046 * lw, -.14 * g, -.012), (.026 * lw, -sk, -.02)], .009 * lw, k=.005, rib=RB).tube(k, D, [(-.036 * lw, -.02, -.01), (-.044 * lw, -.16 * g, -.016), (-.026 * lw, -sk, -.02)], .008 * lw, k=.005, rib=RB).tube(k, D, [(0, -.17 * g, -.066 * lw), (0, -.28 * g, -.056), (0, -sk - .01, -.046)], [.011, .012, .015], k=.010)
        for i in range(4): m.ring(k, D, (0, -(.235 + i * .036) * g, 0), (.036 - i * .0015) * lw, .0052, (.1, 0, 0), k=.006)
        m.cap(k, M, (0, -sk + .01, -.045), (0, -sk + .10, -.155), .021, .003, k=.02).ell(k, C, (0, -sk, 0), (.036 * lw, .040, .042), k=.012)
        # métatarse, tendons, orteils et griffes
        a = -.92; mt = G['mt']; p0 = A(0, -sk, 0); p = p0 + A(0, -np.cos(a) * mt, -np.sin(a) * mt); n = A(0, np.cos(.65), np.sin(.65)); m.cap(k, M, p0, p, .030 * lw, .024 * lw, k=.016).ell(k, C, p0 * .5 + p * .5 + n * .012, (.026 * lw, .020, mt * .42), (.65, 0, 0), k=.010)
        for x in (-1, 0, 1): m.tube(k, D, [tuple(p0 + A(x * .016, 0, 0) + n * .022), tuple(p0 * .5 + p * .5 + A(x * .021 * lw, 0, 0) + n * .030), tuple(p + A(x * .030 * lw, 0, 0) + n * .018)], .0062, k=.004, rib=(70, .0015))
        m.ell(k, C, p, (.052 * lw, .026, .046), (-.58, 0, 0), k=.014); N = .6 if s.quad else .58; sn, cs = np.sin(N), np.cos(N); F = lambda x, y, z: tuple(p + A(x, y * cs + z * sn, -y * sn + z * cs)); fx = []
        for t in (-.5, 0, .5):
            e = 1.12 if t == 0 else 1; m.cap(k, M, F(t * .07, 0, .02), F(t * .115, .020, .088 * e), .021 * lw, .017 * lw, k=.008).ell(k, C, F(t * .115, .024, .088 * e), (.021 * lw, .019, .024), (-N, 0, 0), k=.004).cap(k, D, F(t * .115, .018, .088 * e), F(t * .165, -.006, .160 * e), .0165 * lw, .013 * lw, k=.004, rib=(60, .002)).ell(k, C, F(t * .165, .0, .162 * e), (.016 * lw, .015, .020), (-N, 0, 0), k=.004); m.tube(k, K, [F(t * .165, .002, .165 * e), F(t * .185, .002, .210 * e), F(t * .195, -.022, .250 * e)], [.0125, .0085, .0015], k=.003, sq=((1, 0, 0), .7))
        m.cap(k, M, F(-.030, .004, -.02), F(-.052, .008, .034), .012, .009, k=.008).cap(k, K, F(-.052, .008, .034), F(-.064, -.012, .072), .008, .0012, k=.003)
        s.LG = m; m.onto(s, (11500, 3000, 760), .0036, True, 'bio', around(s.w[l], 1, 1, .34, 0))
    def arms(s):
        G, lw, C, D, M, K = s.G, s.lw, s.C, s.D, s.M, s.K; up, fo = G['up'], G['fore']; a, f = 'aL', 'fL'; m = s.clay(k=.010, sig=.016); g, h = up / .38, fo / .38
        m.ell(a, D, (0, -.01, 0), .055 * lw, k=.02).cap(a, M, (0, 0, 0), (0, -up, 0), .034 * lw, .028 * lw, k=.02).ell(a, C, (.010, -.15 * g, .012), (.034 * lw, .12 * g, .040 * lw), k=.014).ell(a, C, (.004, -.17 * g, -.020), (.030 * lw, .13 * g, .032 * lw), k=.010)
        for i in range(4): t = i / 3; m.ell(a, C if i % 2 == 0 else M, (.010 + t * .016, .026 - t * .066, 0), ((.054 - t * .010) * lw, .030, (.064 - t * .014) * lw), (0, 0, -.62 - t * .30), k=.0035) # épaule en lames
        m.tube(a, C, [(.022, .030, -.040), (.050, .075, -.085), (.066, .085, -.150)], [.018, .011, .0015], k=.018).tube(a, D, [(.042 * lw, -.08, .012), (.045 * lw, -.2 * g, .018), (.028 * lw, -up, .018)], .0088, k=.005, rib=RB).tube(a, D, [(-.034 * lw, -.05, .02), (-.038 * lw, -.2 * g, .024), (-.024, -up, .02)], .0078, k=.005, rib=RB)
        for i in range(5): m.ring(a, D, (0, -(.23 + i * .026) * g, 0), (.036 - i * .001) * lw, .0052, (.12, 0, 0), k=.006)
        m.ell(f, M, (0, 0, 0), .038 * lw, k=.014).ell(f, C, (0, 0, -.026), (.028 * lw, .042, .022), k=.008).cap(f, C, (0, .01, -.036), (0, .075, -.165), .018 * lw, .002, k=.014)
        for t in (-1, 1): m.cap(f, C if t > 0 else M, (t * .018 * lw, -.01, .002), (t * .017, -fo, .006), .0215 * lw, .0155 * lw, k=.006); m.ell(f, C, (t * .020 * lw, -.10 * h, .004), (.022 * lw, .095 * h, .028 * lw), k=.010)
        m.tube(f, D, [(0, -.03, .028 * lw), (0, -.18 * h, .026 * lw), (0, -fo, .020)], .0088, k=.004, rib=RB).tube(f, D, [(0, -.03, -.026 * lw), (0, -.18 * h, -.024 * lw), (0, -fo, -.012)], .0088, k=.004, rib=RB)
        for i in range(5): m.cap(f, C, (0, -(.075 + i * .048) * h, -.028 * lw), (0, -(.045 + i * .048) * h, -(.062 + .012 * np.sin(i * 1.2)) * lw), .009, .0015, k=.008)
        m.ring(f, D, (0, -fo + .02, .004), .030 * lw, .006, k=.006, sc=(1.1, .8)).onto(s, (8200, 2100, 520), .0033, True, 'bio', around(s.w[a], 1, 1, .34, 0)); m = s.clay(k=.006)
        # main : longs doigts osseux, articulations saillantes, pouce opposé
        y = -fo; m.ell(f, M, (0, y - .025, .006), (.034 * lw, .042, .016), k=.01).ell(f, C, (0, y - .030, -.004), (.030 * lw, .034, .012), k=.004).cap(f, M, (0, y + .03, .004), (0, y - .01, .005), .020 * lw, .022 * lw, k=.012)
        for i, t in enumerate((-1.4, -.5, .5, 1.4)):
            L = (.92, 1.06, 1.04, .88)[i]; K0, K1, K2, K3 = (t * .016 * lw, y - .040, .002), (t * .023 * lw, y - .040 - .062 * L, .012), (t * .029 * lw, y - .040 - .118 * L, .026), (t * .031 * lw, y - .040 - .166 * L, .028); m.cap(f, D, (t * .012 * lw, y - .005, -.008), K0, .0062, .0075, k=.004).cap(f, M, K0, K1, .0102, .0085, k=.004, rib=(75, .0014)).cap(f, M, K1, K2, .0090, .0076, k=.003, rib=(75, .0013)).cap(f, M, K2, K3, .0082, .0070, k=.003)
            for q, r in ((K0, .0128), (K1, .0122), (K2, .0108)): m.ell(f, C, (q[0], q[1], q[2] - .003), (r, r * 1.05, r), k=.003)
            m.tube(f, K, [(K3[0], K3[1] + .012, K3[2] - .001), (K3[0] * 1.03, K3[1] - .022, K3[2] + .003), (K3[0] * 1.05, K3[1] - .062, K3[2] + .018)], [.0076, .0060, .0010], k=.002)
        T = [(-.022 * lw, y - .012, .012), (-.046 * lw, y - .050, .036), (-.052 * lw, y - .092, .058)]; m.cap(f, M, T[0], T[1], .0115, .0092, k=.006).cap(f, M, T[1], T[2], .0092, .0078, k=.003).ell(f, C, T[1], .0122, k=.003).cap(f, K, T[2], (T[2][0] - .003, T[2][1] - .050, T[2][2] + .012), .0074, .0010, k=.002); m.onto(s, (6400, 1500, 330), .0024, True, 'bio', around(s.w[f], 1, 1, .2, s.w[f][1] - .5))
    def trunk(s):
        w, C, D, M, K, q, G = s.q['w'], s.C, s.D, s.M, s.K, s.q, s.G; m = s.clay(k=.012, sig=.03); h, c = 'hips', 'chest'; e = (G['chest'] - .44); hx = G['hx']
        # bassin et ventre : os iliaques, colonne, conduits qui montent sous les côtes
        m.ell(h, M, (0, .0, -.012), (.092 * w, .070, .070), k=.03).cap(h, D, (0, .04, -.03), (0, .28, -.035), .040 * w, .046 * w, k=.03, rib=(26, .004)).cap(h, C, (0, .01, .045), (0, -.075, .012), .030 * w, .018, k=.020)
        for x in (-1, 1):
            m.tube(h, C, [(x * .025, .085, -.080), (x * .092 * w, .098, -.040), (x * .124 * w, .060, .030), (x * .088 * w, .005, .072), (x * .030, -.035, .062)], [.020, .024, .024, .019, .014], k=.010).ell(h, C, (x * hx, -.035, -.010), (.062 * w, .070, .068 * w), k=.022)
            for i in range(3): m.tube([h, h, c], D if i % 2 == 0 else M, [(x * (.020 + i * .024) * w, .055, .052 - i * .030), (x * (.018 + i * .018) * w, .160, .030 - i * .026), (x * (.035 + i * .026) * w, .045, .060 - i * .035)], (.0125, .0115, .0100)[i], k=.004, rib=RB)
        # cage : cavité, côtes courbes, sternum, coques pectorales
        H = lambda y: .30 + (y - .30) * (1 + e); m.ell(c, D, (0, .16, -.020), (.112 * w, .195, .098 * w), k=.02).ell(c, D, (0, -.02, .085 * w), (.075 * w, .085, .06), k=.03, neg=1)
        for i in range(9):
            y = -.055 + i * .042; b = np.sin(np.clip((i + 1.2) / 9.5, 0, 1) * np.pi) ** .55; rx, rz = .150 * w * b, .118 * w * b; open_ = .52 if i < 3 else .24; dr = .055 - i * .002
            for x in (-1, 1):
                T = np.linspace(np.pi * .97, open_, 6); m.tube(c, C if i % 2 else M, [(x * np.sin(t) * rx, y + .035 - dr * (1 - (t / np.pi)) * 1.5, -.018 + np.cos(t) * rz * (-1 if 0 else 1)) for t in T], [.0085, .0115, .0125, .0120, .0105, .0080], k=.0035, n=4)
        m.tube(c, C, [(0, .305, .083 * w), (0, .22, .108 * w), (0, .11, .106 * w), (0, .055, .088 * w)], [.026, .024, .018, .009], k=.010, rib=(22, .004))
        for x in (-1, 1):
            m.tube(c, C, [(x * .012, .315, .078 * w), (x * .08 * w, .335, .075 * w), (x * .15 * w, .322, .028), (x * (G['sh'] - .012), .300, -.005)], [.019, .019, .021, .028], k=.012).ell(c, C, (x * .070 * w, .245, .070 * w), (.068 * w, .056, .036), (.18, x * .42, x * -.18), k=.008).ell(c, C, (x * .074 * w, .196, .080 * w), (.058 * w, .040, .026), (.05, x * .5, x * -.25), k=.004).ell(c, C, (x * .098 * w, .24, -.078 * w), (.062 * w, .105, .034), (0, x * -.5, x * .12), k=.008).ell(c, C, (x * G['sh'] * .86, .285, -.008), (.055 * w, .052, .056), k=.02)
            for i in range(3): m.tube(c, D, [(x * (.016 + i * .014), .345 + e, -.045 + i * .034), (x * (.060 + i * .018) * w, .30, .020 + i * .012 - .03), (x * (.105 + i * .010) * w, .215 - i * .01, .040 - i * .052)], .0085, k=.004, rib=RB)
        # colonne : vertèbres et apophyses recourbées
        for i in range(12):
            b, y = (h, .02 + i * .052) if i < 5 else (c, -.24 + .0 + (i) * .052); z = -.088 - .030 * w * np.sin(np.clip((i - 2) / 9, 0, 1) * np.pi); z0 = z if b == h else z - .012 * w; m.ell(b, D, (0, y, z0), (.026, .022, .024), k=.006); L = (.40 if q.get('quill') else .105 if s.quad else .07) * (.55 + .45 * np.sin((i + 1) / 13 * np.pi)); m.tube(b, C, [(0, y, z0 - .008), (0, y + .012, z0 - L * .55), (0, y + .012 + L * (.5 if not q.get('quill') else .35), z0 - L)], [.0145, .0085, .0012], k=.006, n=3)
            for x in (-1, 1): m.cap(b, M, (x * .010, y, z0 + .004), (x * .052 * w, y - .008, z0 + .030), .0095, .0065, k=.005)
        s.TR = m; m.onto(s, (30000, 7600, 1900), .0043, False, 'bio', around(s.w['hips'], 1, 2, .3, G['hip'] - .15 + .3))
        # tuyaux dorsaux annelés, bouche creuse
        if not q.get('bald') and not s.quad:
            m = s.clay(k=.006); u = 'back'
            for x in (-1, 1):
                for y in (0, 1):
                    P = [(x * .055 * w, -.05 - y * .14, .045), (x * (.085 + y * .02) * w, .0 - y * .15, -.075), (x * (.115 + y * .035) * w, .10 - y * .185, -.185), (x * (.135 + y * .045) * w, .245 - y * .215, -.265)]; m.tube(u, C, P, [.030 * w, .032 * w, .028 * w, .025 * w], k=.008, rib=(36, .0065), n=7); v = A(*P[3]) - A(*P[2]); v = v / np.linalg.norm(v); E_ = A(*P[3]); m.ring(u, M, E_ + v * .012, .0245 * w, .0085, tuple(_tilt(v)), k=.004).cap(u, K, E_ - v * .030, E_ + v * .06, .0165 * w, k=.004, neg=1)
                    m.tube(u, D, [A(*p) + A(-x * .024 * w, .006, .012) for p in P[:3]], .0072, k=.004, rib=RB)
            m.onto(s, (7200, 1800, 420), .0040, False, 'bio', around(s.w['back'], 1, 1, .3, s.w['back'][1]))
    def neck(s):
        w, D, M, C = s.q['w'], s.D, s.M, s.C; m = s.clay(k=.010); hd, ch = A(*s.w['head']), A(*s.w['chest']); a, b = ch + A(0, .30 + s.G['chest'] - .44, -.035), hd + A(0, .10, -.075); mid = (a + b) / 2 + A(0, 0, -.022); T = lambda P, r, c, **k: m.tube('', c, P, r, **k) if 0 else s._tube(m, 'head', c, P, r, **k)
        T([a, mid, b], [.052 * w, .042 * w, .046 * w], D, rib=(34, .006), k=.01)
        for x in (-1, 1):
            for i in range(4): z = .048 - i * .036; T([a + A(x * (.030 + i * .012) * w, -.03, z), mid + A(x * (.040 + i * .006) * w, 0, z * .85), b + A(x * (.034 + i * .008), -.012, z * 1.1 + .02)], [.0115, .0100, .0105], C if i == 1 else M if i % 2 else D, rib=RB, k=.004)
        T([a + A(0, -.02, .045), mid + A(0, 0, .050), b + A(0, -.05, .085)], [.013, .011, .013], M, rib=RB, k=.004)
        y0, y1 = a[1] - .01, b[1] - .03; I = np.eye(len(XB)); wei = lambda P: (lambda t: I[XB.index('chest')] * (1 - t)[:, None] + I[XB.index('head')] * t[:, None])(step(y0, y1, P[:, 1])); lo, hi = m.box_(); s.sculpt(m, lo, hi, wei, m.pal, (5200, 1300, 320), .0036, layer='bio', uvf=around(a, 1, 1, .3, a[1]))
    def _tube(s, m, b, c, P, r, **k): Q = A(*s.w[b]); return m.tube(b, c, [tuple(p - Q) for p in P], r, **k)
    def tail(s):
        w, C, D, M, K = s.q['w'], s.C, s.D, s.M, s.K; m = s.clay(k=.007, sig=.02); tl = s.G['tail']; j0 = s.w['t0']; r_ = lambda z: (.060 - .038 * z) * (.7 + w * .3); Z = 0; N = 26; tot = sum(tl * (1 - (i + 1) * .04) for i in range(6)); pos = np.cumsum([0] + [tl * (1 - (i + 1) * .04) for i in range(6)]); m.cap('hips', D, (0, .02, -.04), (0, .02, -.12), .064 * w, .058 * w, k=.02)
        for i in range(N):
            z = tot * (i / N) ** .92; b = int(np.searchsorted(pos, z, 'right') - 1); b = min(b, 5); t = z / tot; r = r_(t); o = lambda x, y, dz: (x, y, -(z - pos[b]) - dz); L = tot / N * (1.15 - .3 * t); n = f't{b}'
            m.cap(n, M, o(0, 0, 0), o(0, 0, L), r * .78, r * .70, k=.004).ring(n, C, o(0, 0, L * .35), r * .80, r * .24, (np.pi / 2, 0, 0), k=.005).tube(n, C, [o(0, r * .7, L * .2), o(0, r * 1.7, L * .6), o(0, r * 2.35, L * 1.5)], [r * .36, r * .2, .001], k=.005, n=3).cap(n, D, o(0, -r * .8, 0), o(0, -r * .85, L * 1.1), r * .22, k=.004)
            for x in (-1, 1): m.cap(n, C, o(x * r * .7, r * .05, L * .3), o(x * r * 1.45, r * .15, L * .95), r * .30, .0015, k=.005).cap(n, D, o(x * r * .55, r * .62, 0), o(x * r * .52, r * .58, L * 1.1), r * .17, k=.003)
        if s.q.get('grid'): m.ell('t5', D, (0, 0, -.22), (.032, .030, .036), k=.01)
        s.TL = m; m.onto(s, (11500, 2900, 640), .0036, False, 'bio', around(j0, 2, 1, .34 * tot / 1.02 * 1.0, j0[2] - tot * .34))
        if not s.q.get('grid'): # lame de queue, tranchant et ardillon
            o = A(*s.w['t5']) + A(0, 0, -.18)
            def f(P): Q = P - o; z, y = -Q[:, 2], Q[:, 1]; d = poly(z, y, [(-.03, .012), (.05, .050), (.16, .058), (.30, .034), (.46, -.012), (.32, -.030), (.17, -.046), (.10, -.086), (.085, -.050), (.02, -.030), (-.03, -.012)], .002); th = np.clip(-d * .36, 0, .0125); return np.maximum(np.abs(Q[:, 0]) - th - .0012 - .004 * step(.10, .0, z) - .003 * step(.012, .004, np.abs(y - .010 + .03 * z)), d) * .8
            s.sculpt(f, o + A(-.03, -.10, -.48), o + A(.03, .08, .05), 't5', lambda P: np.where(P[:, 2] > o[2] - .03, C, K), (2600, 700, 170), .0030)
    def head(s):
        q, w, C, D, M, DO, K, T, GU, TE = s.q, s.q['w'], s.C, s.D, s.M, s.DO, s.K, s.T, s.GU, s.TE; L = .74 if s.quad else 1.; m = s.clay(k=.012); h = 'head'; ridge = q.get('ridge')
        # crâne : longue courbe tendue, front lisse qui plonge vers la gueule
        m.tube(h, C, [(0, .082, .102), (0, .122, .045), (0, .150, -.10 * L), (0, .162, -.30 * L), (0, .150, -.48 * L), (0, .118, -.60 * L)], [.050, .078, .091, .093, .080, .046], k=.03, n=6)
        m.cap(h, C, (0, .084, .07), (0, .070, .138), .050, .031, k=.026).ell(h, C, (0, .062, -.03), (.066, .048, .10), k=.024)
        for x in (-1, 1):
            m.tube(h, C, [(x * .060, .062, .072), (x * .086, .095, -.02), (x * .096, .118, -.20 * L), (x * .088, .128, -.40 * L), (x * .046, .112, -.60 * L)], [.0105, .0125, .0130, .0125, .0090], k=.006).tube(h, D, [(x * .056, .034, .050), (x * .080, .066, -.03), (x * .086, .090, -.20 * L), (x * .076, .102, -.40 * L), (x * .034, .092, -.57 * L)], [.0095, .0105, .0105, .0100, .0080], k=.004, rib=(48, .0024)).tube(h, M, [(x * .046, .020, .020), (x * .062, .042, -.05), (x * .066, .062, -.20 * L), (x * .054, .076, -.38 * L)], [.0085, .0095, .0095, .0080], k=.004, rib=RB)
            for i in range(8): z = -.045 - i * .058 * L; m.cap(h, D, (x * .083, .093 + i * .0035, z), (x * .024, .050 + i * .006, z - .022), .0082, .0062, k=.005) # membrures sous le crâne
            m.tube(h, M, [(x * .058, .040, .030), (x * .060, .004, .040), (x * .049, -.020, .080)], [.018, .015, .011], k=.010) # masséter
        m.tube(h, D, [(0, .030, .02), (0, .040, -.12 * L), (0, .062, -.34 * L)], [.026, .022, .016], k=.012, rib=(40, .004))
        # lèvres, gencives
        U_ = lambda t: (np.sin(t) * .045, .053 - .006 * np.cos(t), .088 + np.cos(t) * .076); V_ = lambda t: (np.sin(t) * .038, -.026 - .006 * np.cos(t), .078 + np.cos(t) * .070); TT = np.linspace(-1.45, 1.45, 9)
        m.ell(h, GU, (0, .008, .118), (.036, .036, .064), k=.008, neg=1).tube(h, C, [U_(t) for t in TT], [.009, .0105, .0115, .012, .0122, .012, .0115, .0105, .009], k=.010, n=3).tube(h, M, [V_(t) for t in TT], [.009, .010, .011, .012, .0135, .012, .011, .010, .009], k=.006, n=3).ell(h, M, (0, -.040, .132), (.022, .012, .020), k=.012).ell(h, GU, (0, .006, .060), (.034, .034, .034), k=.006)
        for t in TT: u, v = A(*U_(t)), A(*V_(t)); m.ell(h, GU, u * A(.90, 1, 1) + A(0, -.013, -.004), .0085, k=.004).ell(h, GU, v * A(.90, 1, 1) + A(0, .011, -.004), .0078, k=.004)
        dome = q['dome'] is not None
        def fx(P, d):
            Q = P - A(*s.w['head']); x, y, z = Q.T; yl = np.interp(-z, [-.12, -.05, .02, .2 * L, .4 * L, .6 * L], [.092, .094, .113, .143, .152, .132]); up = step(yl - .002, yl + .004, y)
            if dome: return groove(d, y - yl - .002, .0022, .0045) + .0006 * noise(P, 60) * (1 - up)
            a = np.arctan2(x, y - .10); r = np.abs(np.sin(a * 7.0)) ** .7; t = np.abs(np.sin((z + .03 * np.cos(a * 2)) * 74)) ** .6; band = step(.16, .06, z) if ridge else 1; return d - up * band * (.0058 * r - .0030 + .0034 * t * (r > .35)) if ridge else d - .0014 * noise(P, 40)
        m.fx = fx; pal0 = m.pal
        def pal(P):
            c = pal0(P); Q = P - A(*s.w['head']); yl = np.interp(-Q[:, 2], [-.12, -.05, .02, .2 * L, .4 * L, .6 * L], [.092, .094, .113, .143, .152, .132]); return np.where((Q[:, 1] > yl) & (c == C) & (Q[:, 2] < .14), DO, c) if dome else c
        lo, hi = m.box_(); s.sculpt(m, lo, hi, 'head', pal, (19000, 4600, 1100), .0031, layer='bio' if 0 else None); s.HD = m
        # dents d'acier, tendons vitreux des joues
        def teeth(P): return _run_teeth(P)
        n = s.clay(k=.0006)
        for i in range(-6, 7):
            t = i * .185; u, v = A(*U_(t)) * A(.93, 1, 1), A(*V_(t)) * A(.93, 1, 1); big = abs(i) in (2, 3); a = .037 if big else .028 - .001 * abs(i); n.tube(h, T, [u + A(0, -.008, -.002), u + A(0, -.008 - a * .5, .001), u + A(0, -.008 - a, -.004)], [.0050 if big else .0040, .0034, .0004], n=3)
            if abs(i) < 6: a = .024 if abs(i) in (1, 4) else .017; n.tube(h, T, [v + A(0, .006, -.004), v + A(0, .006 + a * .5, -.001), v + A(0, .006 + a, -.006)], [.0042, .0030, .0004], n=3)
        n.onto(s, (4200, 900, 200), .0014); n = s.clay(k=.0040)
        for x in (-1, 1):
            for i in range(4): t = 1.08 + i * .14; u, v = A(*U_(t)), A(*V_(t)); n.tube(h, TE, [u * A(x, 1, 1), (u + v) / 2 * A(x * .93, 1, 1) + A(0, 0, -.004), v * A(x, 1, 1)], [.0060, .0030, .0056], n=4)
        n.onto(s, (1100, 260, 0), .0018)
    def jaw(s):
        j, D, C, T, GU = 'jaw', s.D, s.C, s.T, s.GU; m = s.clay(k=.006); m.tube(j, D, [(0, -.004, -.15), (0, 0, -.06), (0, 0, .01)], [.018, .0165, .017], rib=(60, .003)).box(j, s.M, (0, 0, .028), (.0195, .0165, .030), .009, k=.010).ell(j, GU, (0, -.001, .062), (.0125, .0085, .022), k=.003, neg=1)
        for x in (-1, 1): m.tube(j, C, [(x * .013, .010, -.13), (x * .017, .008, -.04), (x * .016, .006, .03)], .0045, k=.003)
        m.onto(s, (1700, 420, 90), .0020); n = s.clay(k=.0004)
        for x in (-.0125, -.0063, 0, .0063, .0125): z = .056 - abs(x) * .25; n.cap(j, T, (x, .0095, z), (x, .0005, z + .001), .0028, .0004).cap(j, T, (x, -.0115, z - .001), (x, -.0035, z), .0026, .0004)
        n.onto(s, (520, 120, 0), .0012)
    # ---------- Traits de caste ----------
    def crown(s, k, tilt=.42, R0=.62, spread=1.12, cusps=4.5, org=(0, .13, .10), th=.026, col=None, drop=.35):
        """Couronne de chitine en éventail : nervures rayonnantes et bord festonné."""
        o = A(*s.w['head']) + A(*org) * A(1, 1, 1); R_ = rot(tilt, 0, 0); C, D, M = s.C, s.D, s.M
        def uv(P): Q = (P - o) @ R_; x, y, z = Q.T; a = np.arctan2(x, -z); r = np.hypot(x, z); e = R0 * k * (1 - .22 * (a / spread) ** 2) * (1 + .13 * np.abs(np.cos(a * cusps)) ** .6); return x, y, z, a, r, e
        def f(P):
            x, y, z, a, r, e = uv(P); t = r / e; h = -drop * x * x / (R0 * k) - .10 * r * t + .03 * k; b = np.abs(np.cos(a * cusps)); T_ = th * k * (1.25 - .85 * np.clip(t, 0, 1)) * (.62 + .38 * b ** .5); d = np.abs(y - h) - T_ + .004 * k * step(.25, .05, b) * step(.2, .5, t); d = d - .0022 * np.abs(np.sin(t * 34 + .6 * np.sin(a * 6))) * step(1.0, .7, t) * step(.15, .35, t); return rmax(d * .82, np.maximum((r - e) * .8, (np.abs(a) - spread) * np.maximum(r, .05) * .8), .012 * k)
        def pal(P): x, y, z, a, r, e = uv(P); b = np.abs(np.cos(a * cusps)); return np.where((b < .28) & (r / e > .22), D, np.where(r / e > .90, M, C))
        c = R0 * k * 1.2; s.sculpt(f, o - A(c * 1.02, c * .75, c * 1.05), o + A(c * 1.02, c * .75, c * (.35 if spread < 1.6 else .9)), 'head', pal, (13000, 3200, 760), .0056 * max(k, .8) if spread < 1.6 else .006, layer='bio', uvf=lambda T: np.stack([.5 + (T[..., 0] - o[0]) / .62, .5 + (T[..., 2] - o[2]) / .62], -1).clip(-1, 2)); return s
    def extra(s):
        q, w, C, D, M, K = s.q, s.q['w'], s.C, s.D, s.M, s.K; c = s.color
        if q.get('crest'):
            k = q['crest']; s.crown(k); m = s.clay(k=.012)
            for x in (-1, 1): m.tube('head', M, [(x * .055, .10, .05), (x * .12 * k, .15 + .08 * k, -.14 * k), (x * .22 * k, .13 + .16 * k, -.36 * k)], [.020, .026, .012], rib=(30, .004))
            m.ell('head', C, (0, .16, -.10), (.085, .07, .16), k=.03).onto(s, (3000, 760, 170), .0045)
            if q.get('glow'): g = c(q['glow'], .3, 0, 2.2); m = s.clay(k=.002); [m.tube('head', g, [(x * .05 * k, .165 + .07 * k, -.10 * k), (x * .16 * k, .16 + .19 * k, -.34 * k), (x * .22 * k, .15 + .235 * k, -.46 * k)], .006) for x in (-1, 0, 1)]; m.onto(s, (700, 180, 60), .003)
        if q.get('plate'):
            s.crown(1, .16, .50, 2.35, 3.5, (0, .20, -.02), .040, drop=.55); m = s.clay(k=.016); B_ = c('#8f8a78', .4, 0, 0, 0, 'bone')
            for x in (-1, 1): m.tube('head', B_, [(x * .20, .16, .16), (x * .25, .15, .32), (x * .19, .20, .46)], [.034, .026, .003], n=5).tube('head', C, [(x * .06, .175, .08), (x * .14, .175, .13), (x * .21, .165, .15)], [.020, .030, .040], k=.03, rib=(30, .003))
            m.ell('head', C, (0, .17, .13), (.13, .050, .10), k=.03); [m.tube('head', M, [(x * .020 * i, .212 - i * .003, .04), (x * .026 * i, .222 - i * .004, .13), (x * .024 * i, .180 - i * .002, .225)], [.006, .010, .004], k=.007) for i in range(5) for x in (-1, 1)]; m.onto(s, (6400, 1500, 340), .0040); m = s.clay(k=.012, sig=.03) # carapace du dos en lames
            for i in range(5): t = i / 4; m.ell('chest' if i < 4 else 'hips', C if i % 2 == 0 else M, (0, .34 - t * .30 if i < 4 else .16, -.10 - .035 * np.sin(t * 3)), ((.235 - t * .030) * w, .080, (.105 - t * .015) * w), (-.55, 0, 0), k=.005)
            for x in (-1, 1): m.ell('chest', C, (x * .165 * w, .24, -.01), (.085 * w, .125, .085 * w), (0, 0, x * .3), k=.016)
            m.onto(s, (6500, 1600, 380), .0052, False, 'bio', around(s.w['chest'], 1, 2, .3, s.w['chest'][1])); m = s.clay(k=.01)
            for b, n0 in (('lL', 5), ('aL', 4)): # cuissards et brassards : lames étroites qui se recouvrent, nervure et crochet
                for i in range(n0):
                    y = .015 - i * .062; g = 1 - abs(i - 1.4) * .09; m.ell(b, C if i % 2 == 0 else M, (.034 * s.lw, y, -.004), (.050 * s.lw * g, .048, .080 * s.lw * g), (.10, 0, -.42), k=.0035).tube(b, D, [(.050 * s.lw * g, y - .040, .070 * s.lw * g), (.086 * s.lw * g, y - .030, .0), (.050 * s.lw * g, y - .040, -.074 * s.lw * g)], .0052, k=.005, rib=RB)
                    if i < n0 - 1: m.tube(b, M, [(.066 * s.lw * g, y + .012, -.030 * s.lw), (.094 * s.lw * g, y - .012, -.052 * s.lw), (.106 * s.lw * g, y - .010, -.092 * s.lw)], [.013, .009, .0012], k=.010, n=3)
            m.onto(s, (5200, 1300, 300), .0036, True, 'bio', around(s.w['lL'], 1, 1, .34, 0))
        if q.get('spike'):
            m = s.clay(k=.012); [m.tube('head', C, [(x * .078, .12, -.10 - i * .105), (x * .13, .165, -.17 - i * .11), (x * (.165 - i * .01), .235, -.29 - i * .115)], [.019, .012, .001]) for x in (-1, 1) for i in range(4)]; m.onto(s, (2600, 600, 160), .0034)
        if q.get('sac'):
            g = c('#7fae1e', .10, 0, .12, .3); m = s.clay(k=.012)
            for x in (-1, 1): m.ell('head', g, (x * .062, .030, -.015), (.034, .042, .062), k=.01).ell('head', g, (x * .060, .044, -.115), (.028, .034, .050)).ell('chest', g, (x * .034, .315, .078), (.030, .042, .030))
            m.onto(s, (2200, 560, 150), .0034); m = s.clay(k=.004); [m.tube('head', D, [(x * .040, .078, .02 - i * .036), (x * .099, .050, .018 - i * .036), (x * .066, -.012, .022 - i * .036)], .0046) for x in (-1, 1) for i in range(4)]; m.onto(s, (1200, 260, 0), .0026)
        if q.get('blade'):
            y = -s.G['fore']; 
            def f(P): Q = P - s.w['fL']; z, y_ = Q[:, 2], Q[:, 1]; d = poly(z, y_, [(-.05, .13), (.0, .03), (.075, -.14), (.105, -.42), (.050, -.74), (-.030, -.96), (-.010, -.62), (-.030, -.34), (-.055, -.10), (-.085, .06)], .002); return np.maximum(np.abs(Q[:, 0] - .040) - np.clip(-d * .34, 0, .0165) - .0012 - .0035 * step(.012, .005, np.abs(z - .012)), d) * .8
            W = s.w['fL']; s.sculpt(f, W + A(-.01, -1.0, -.12), W + A(.09, .16, .14), 'fL', lambda P: np.where(P[:, 1] > W[1] - .12, C, K), (3000, 760, 180), .0042, True); m = s.clay(k=.012); m.tube('fL', C, [(.012, .02, -.01), (.040, -.10, .0), (.034, -.30, .004)], [.030, .032, .016]).onto(s, (1300, 320, 90), .004, True)
        if q.get('rack'):
            m = s.clay(k=.008); F_ = c('#a88b66', .42, 0, 0, .05, 'skin'); F2 = c('#8b6f4f', .45, 0, 0, .05, 'skin')
            for i in range(6):
                x, y = i % 3 - 1, i // 3; e = A(x * .26, .42 - y * .34, -.30 - y * .06); m.tube('back', C, [(x * .07, -.02 - y * .16, .02), (x * .17, .16 - y * .24, -.17), tuple(e)], [.024, .019, .003])
                if (i + y) % 2 == 0: # parasites agrippés
                    p = A(x * .19, .23 - y * .26, -.235); m.ell('back', F_, p, (.052, .024, .066), (.5, 0, x * -.4), k=.006).tube('back', F2, [p + A(0, .0, -.05), p + A(.02, -.06, -.10), p + A(-.02, -.15, -.09), p + A(.01, -.22, -.05)], [.013, .011, .008, .003], rib=(60, .002)); [m.tube('back', F_, [p + A(u * .03, 0, v * .024), p + A(u * .080, .022, v * .036), p + A(u * .088, -.035, v * .042), p + A(u * .066, -.072, v * .040)], [.0085, .0075, .0065, .003], n=3) for u in (-1, 1) for v in (-1.4, -.4, .5, 1.3)]
            m.onto(s, (8600, 2000, 480), .0040)
        if q.get('pred'):
            m = s.clay(k=.008); DR, SK, FA = c('#15110d', .5, 0, 0, 0, 'leather'), c('#5b4a33', .45, 0, 0, .05, 'scale'), c('#d3c69c', .28, 0, 0, 0, 'bone')
            for i in range(17): a = np.pi + (i / 16 - .5) * 3.5; x, z = np.sin(a) * .098, -.22 + np.cos(a) * .115; l = .42 + .07 * np.cos(i * 1.7); m.tube('head', DR, [(x * .85, .12, z), (x * 1.35, .06, z * 1.06 - .01), (x * 1.55, -.10, z * 1.10), (x * 1.5, .06 - l, z * 1.05 + .02)], [.017, .018, .016, .006], k=.002, rib=(38, .0022), n=5)
            for x in (-1, 1):
                for y in (0, 1): P = [(x * .050, .070, .10), (x * .098, .098, .150), (x * .100, .092, .205), (x * .058, .072, .232)] if y else [(x * .046, -.012, .09), (x * .096, -.052, .130), (x * .108, -.070, .185), (x * .070, -.052, .222)]; m.tube('head', SK, P, [.022, .019, .015, .010], k=.008).tube('head', FA, [P[3], (x * .040, .052 if y else -.025, .238)], [.0085, .0012], k=.002, smooth=0)
            m.onto(s, (9000, 2200, 520), .0036)
        if q.get('queen'):
            m = s.clay(k=.010, sig=.02)
            for x in (-1, 1): # petits bras du buste
                P = [(x * .10, .14, .08), (x * .23, .05, .17), (x * .13, .02, .36)]; m.tube('chest', C, P[:2], [.032, .024], smooth=0).tube('chest', M, P[1:], [.024, .016], smooth=0, rib=(40, .003)).ell('chest', C, P[1], .032).cap('chest', C, P[1], (x * .30, .10, .12), .016, .002)
                for j in (-1, 0, 1): m.cap('chest', M, P[2], (x * .12 + j * .030, .005, .43), .0095, .0075, k=.004).cap('chest', K, (x * .12 + j * .030, .005, .43), (x * .11 + j * .034, -.022, .50), .0070, .0010, k=.002)
                for i in range(4): y = .16 - i * .13; m.tube('back', C, [(x * .06, y - .10, .05), (x * (.16 + i * .05), y + .02, -.20), (x * (.24 + i * .08), y + .22, -.50), (x * (.27 + i * .10), y + .46, -.72)], [.042, .034, .020, .002], k=.012, rib=(22, .003), n=6)
            m.onto(s, (12000, 3000, 720), .0052, False, 'bio', around(s.w['chest'], 1, 1, .5, s.w['chest'][1]))
        if q.get('grid'): # brûlure du filet sur le crâne
            g = c('#7d8d6c', .6, 0, .12); hd = A(*s.w['head']); H = s.HD
            def f(P): Q = P - hd; a = np.arctan2(Q[:, 0], Q[:, 1] - .10); u, v = a * 3.2 + Q[:, 2] * 16, a * 3.2 - Q[:, 2] * 16; n = np.minimum(np.abs(u % 1 - .5), np.abs(v % 1 - .5)) / 20; return rmax(np.abs(H(P) - .0010) - .0022, np.maximum(np.maximum(n - .0022, hd[1] + .125 - P[:, 1]), P[:, 2] - hd[2] - .06), .0008)
            s.sculpt(f, hd + A(-.12, .10, -.62), hd + A(.12, .28, .08), 'head', g, (5200, 1200, 0), .0028)
def _tilt(v): """Rotation qui amène l'axe Y sur v (tangage puis roulis)."""; v = v / np.linalg.norm(v); return (np.arctan2(v[2], v[1]), 0, 0) if abs(v[0]) < .05 else (np.arctan2(v[2], np.hypot(v[0], v[1])) , 0, -np.arctan2(v[0], v[1]))
FAC = dict(hive='drone runner warrior prowler spitter lurker praetorian crusher carrier ravager grid predalien', black_lab='red_drone red_runner red_warrior spined bulwark alpha', neutral='queen')
LOOKS = {f'{f}_{l}': (lambda l=l, f=f: Xeno(f'{f}_{l}', l)) for f, L in FAC.items() for l in L.split()}
