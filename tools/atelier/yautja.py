"""Yautja : corps musculeux écailleux, crâne à crête, mandibules, bio-masques forgés, armures gravées et trophées."""
from kit import *
from clay import *
from marines import E2
LK = dict(young=dict(skin='#75654e', steel='#8d8f86', w=.94), hunter=dict(skin='#685b44', steel='#9a9788', cast=1), scout=dict(skin='#786b51', steel='#6d7468', w=.88), spear=dict(skin='#6c5d45', steel='#a8a392'), net=dict(skin='#635843', steel='#7f8a86', mask=1), disc=dict(skin='#715d44', steel='#b09a62'), bow=dict(skin='#675e45', steel='#8a8f7a'), berserker=dict(skin='#51443a', steel='#5a5650', w=1.3), elder=dict(skin='#6f6657', steel='#b89a56', w=1.1, mask=2), tech=dict(skin='#685b44', steel='#7c8790', mask=1),
  raider=dict(skin='#53483e', steel='#5c534c', bad=1), stalker=dict(skin='#463f37', steel='#4a4644', w=.92, bad=1, cast=1), trapper=dict(skin='#5a4c3e', steel='#5f5a50', bad=1, mask=1), executioner=dict(skin='#4f4137', steel='#4d4846', w=1.16, bad=1, mask=2), scavenger=dict(skin='#605443', steel='#6e6250', w=.96, bad=1), tyrant=dict(skin='#443630', steel='#6a3a30', w=1.32, bad=1),
  jungle=dict(skin='#75654a', steel='#8f9088', w=1.12, cast=1), city=dict(skin='#665540', steel='#b3a25e', w=1.1, mask=2), scar=dict(skin='#665946', steel='#a9adb0', w=1.16), wolf=dict(skin='#584e3f', steel='#6d7278', w=1.16, cast=1))
OPEN = ('young', 'berserker', 'tyrant')
def tone(h, k): return '#' + ''.join('%02x' % int(np.clip(int(h[i:i + 2], 16) * k, 0, 255)) for i in (1, 3, 5))
class Yautja(Kit):
    fin = .55
    def __init__(s, name, look):
        q = s.q = dict(dict(w=1, bad=0, cast=0, mask=0), **LK[look]); s.look = look; w = q['w']; big = np.clip((w - 1) / .3, -.4, 1)
        super().__init__(name, 'male', 'young', (('african', .7), ('caucasian', .3)), 1. if w >= 1 else .85, .62 + .22 * big, [('torso/torso-muscle-pectoral-incr', .8), ('torso/torso-muscle-dorsi-incr', .8), ('torso/measure-shoulder-dist-incr', .55 + .4 * max(big, 0)), ('neck/neck-scale-horiz-incr', 1), ('neck/neck-scale-depth-incr', .8), *[(f'{p}/{a}-{p[:-1] if p != "arms" else "arm"}', 0) for a in ()], *[(f'arms/{a}-upperarm-scale-horiz-incr', .55) for a in 'lr'], *[(f'arms/{a}-upperarm-scale-depth-incr', .55) for a in 'lr'], *[(f'arms/{a}-lowerarm-scale-horiz-incr', .5) for a in 'lr'], *[(f'legs/{a}-upperleg-scale-horiz-incr', .35) for a in 'lr'], *[(f'legs/{a}-lowerleg-scale-horiz-incr', .3) for a in 'lr']], 1.90)
        c = s.color; st = q['steel']; s.St, s.St2 = c(st, .5 if q['bad'] else .34, .85, 0, 0, 'none'), c(tone(st, .55), .55, .8, 0, 0, 'none'); s.Le, s.Le2 = c('#33281a', .72, 0, 0, 0, 'leather'), c('#1d1710', .8, 0, 0, 0, 'leather'); s.Bo = c('#cbbd97', .5, 0, 0, 0, 'bone'); s.K = c('#101214', .4, .6); s.Bl = c('#c9ced2', .16, .95, 0, 0, 'metal'); s.Sk = c(q['skin'], .52, 0, 0, .05, 'none'); s.Sh = c(q['skin'], .5, 0, 0, .05, 'scale'); s.Sd = c(tone(q['skin'], .62), .5, 0, 0, .05, 'scale'); s.Go = c('#b08a3c', .3, .95, 0, 0, 'metal'); s.Re = c('#ff5a2a' if q['bad'] else '#ff2a1a', .3, 0, 2.6); s.Cl = c('#15110d', .25)
        l = (s.J['eye.L'] + s.J['eye.R']) / 2; s.w['eyes'] = l; yt, cz, R, X = s.head_box(); s.o = A(0, l[1] + .012, cz + .006); s.prep(); s.yk = l[1] - .128
        s.flesh(); s.skull(); s.dreads(); s.open_() if look in OPEN else s.mask(q['mask']); s.armour(); s.trophies()
    def uvm(s, b, per=1, tile=.3): p = s.w[b]; return dict(layer='yplate' if b in ('chest', 'aL', 'aR') else 'ymetal', uvf=around(p, 1, per, tile, p[1] - .3))
    def flesh(s):
        Wn = s.neck(s.Wb); K = [i for i in np.nonzero(BODY)[0] if PART[i] != 2 and s.P[mh.BF[i]].mean(0)[1] < s.yk + .028 or (BODY[i] and s.P[mh.BF[i]].mean(0)[1] < s.yk)]; UV = np.array([mh.BU[j] for i in K for j in mh.BFU[i]]); s.cloth_mesh(s.P, [mh.BF[i] for i in K], UV, Wn, s.Sk, (30000, 7600, 1900), 'yskin', 1)
        # résille de fil métallique
        hy, sh, ax = s.w['hips'][1], s.w['aL'][1], s.w['aL'][0]; N = vnormals(s.P[:13380], tri([f for f, b in zip(mh.BF, BODY) if b])); Q = s.P.copy(); Q[:13380] += N * .0032; ky = s.w['sL'][1]; ey = s.w['fL'][1]
        def on(c): x, y, _ = c; arm = abs(x) > ax + .010 and y < sh + .03; return (ey - .02 < y < sh - .045) if abs(x) > ax + .015 and y > hy - .05 else (hy - .03 < y < sh + .045 if y > hy - .03 else ky + .05 < y < hy - .06 and abs(x) < .24)
        K = [i for i in np.nonzero(BODY)[0] if PART[i] == 0 and on(s.P[mh.BF[i]].mean(0))]; UV = np.array([mh.BU[j] for i in K for j in mh.BFU[i]]) * 1.75; s.cloth_mesh(Q, [mh.BF[i] for i in K], UV, Wn, s.color('#3a3428', .5, .5), (9000, 2300, 0), 'net', 1)
        # griffes des orteils
        m = s.clay(k=.004); f = s.P[np.unique(s.region('kL')[1])]; z1 = f[:, 2].max(); tip = f[f[:, 2] > z1 - .05]
        for t in np.linspace(.08, .92, 5): x = tip[:, 0].min() * (1 - t) + tip[:, 0].max() * t; n = tip[np.abs(tip[:, 0] - x) < .009]; p = n[np.argmax(n[:, 2])] if len(n) else A(x, .04, z1); p = A(x, .036, p[2] - .012); m.tube('', s.Cl, [p, p + A(0, .004, .024), p + A(0, -.018, .046)], [.0115, .008, .001], k=.003, n=4) if 0 else s.tb(m, 'kL', s.Cl, [p, p + A(0, .004, .024), p + A(0, -.018, .046)], [.0115, .008, .001], k=.003, n=4)
        m.onto(s, (900, 220, 0), .0026, True)
    def clay(s, **k): return Clay(s.w, B, **k)
    def tb(s, m, b, c, P, r, **k): Q = A(*s.w[b]); return m.tube(b, c, [tuple(np.asarray(p) - Q) for p in P], r, **k)
    def skull(s):
        """Crâne bombé, couronne osseuse et picots, joues ; le visage reste nu dessous."""
        o, S, D = s.o, s.Sh, s.Sd; m = s.clay(k=.020); h = A(*s.w['head']); e = lambda p, r, c=S, a=(0, 0, 0), k=None, neg=0: m.ell('head', c, tuple(o + A(*p) - h), r, a, k, neg); T = lambda P, r, c=S, **k: s.tb(m, 'head', c, [o + A(*p) for p in P], r, **k)
        T([(0, -.215, -.050), (0, -.15, -.042), (0, -.05, -.030)], [.080, .074, .078], k=.02); e((0, .040, -.010), (.090, .092, .112), k=.03); e((0, .078, -.040), (.112, .066, .122), k=.03); e((0, .020, .055), (.074, .072, .056), k=.03); T([(-.088, .085, .036), (-.055, .112, .078), (0, .120, .090), (.055, .112, .078), (.088, .085, .036)], [.018, .021, .022, .021, .018], k=.026)
        for x in (-1, 1): T([(x * .088, .085, .036), (x * .112, .040, -.012), (x * .104, -.010, -.052)], [.018, .019, .013], k=.018); T([(x * .066, .050, .062), (x * .078, .000, .040), (x * .060, -.055, .030)], [.022, .023, .020], k=.02); T([(x * .050, -.13, .030), (x * .060, -.20, .010), (x * .085, -.235, -.02)], [.018, .020, .014], k=.02) # sterno-mastoïdiens
        for i in range(15): a = (i - 7) * .215; r = 1 - .10 * abs(np.sin(i * 1.7)); T([(np.sin(a) * .106, .128 - .060 * (a / 1.5) ** 2, np.cos(a) * .100 - .012), (np.sin(a) * .122 * r, .152 - .060 * (a / 1.5) ** 2, np.cos(a) * .104 - .022)], [.0085, .0012], D, k=.006, smooth=0)
        for i in range(26): a, t = i * 2.4, (i / 26) ** .5; m.ell('head', D, tuple(o + A(np.sin(a) * .080 * t, .143 - .035 * t * t, -.040 + np.cos(a) * .090 * t) - h), (.0070, .0060, .0070), k=.008)
        m.fx = lambda P, d: d - .0016 * noise(P, 70, 3) - .0012 * noise(P, 26, 1); m.onto(s, (9000, 2200, 520), .0034, layer='yskin', uvf=s.face_uv()); s.SK = m
    def face_uv(s): o = A(*s.o); return lambda T: np.stack([.37 + (T[..., 0] - o[0]) * 1.9, .62 + (T[..., 1] - o[1] - .5 * np.maximum(o[2] - T[..., 2], 0)) * 1.4], -1)
    def dreads(s):
        """Tresses épaisses, baguées, posées sur les épaules."""
        o = s.o; h = A(*s.w['head']); DR = s.color({'elder': '#7f7b70', 'wolf': '#241f1a'}.get(s.look, '#14110e'), .5, 0, 0, 0, 'leather'); m = s.clay(k=.0015); b = s.clay(k=.001); g = np.random.default_rng(3)
        for j, (n, sp, y0, R, L) in enumerate(((19, 2.12, .050, .112, .46), (15, 1.9, -.005, .100, .40))):
            for i in range(n):
                a = np.pi + (i / (n - 1) - .5) * 2 * sp; l = L * (1 + .12 * np.cos(i * 1.7 + j)) - (.06 if abs(i / (n - 1) - .5) > .42 else 0); d = A(np.sin(a), 0, np.cos(a)); p0 = A(o[0], o[1] + y0 + .020 * np.cos(i * 3), o[2] - .012) + d * A(R * .92, 0, R); P = [p0 - d * .02, p0 + d * .030 + A(0, .004, 0)]
                for t in np.linspace(.18, 1, 5): p = p0 + d * (.044 + .020 * t * (1 + .5 * np.sin(i * 2.3))) + A(.008 * np.sin(i * 5 + t * 4), -l * t, .006 * np.cos(i * 3 + t * 5)); 
                    # la tresse glisse sur le corps
                P = P + s.lay([p0 + d * (.044 + .020 * t * (1 + .5 * np.sin(i * 2.3))) + A(.008 * np.sin(i * 5 + t * 4), -l * t, .006 * np.cos(i * 3 + t * 5)) for t in np.linspace(.18, 1, 5)], d); r0 = .0150 - .001 * j; s.tb(m, 'head', DR, P, [r0 * .8, r0, r0 * 1.06, r0 * 1.0, r0 * .92, r0 * .72, .003], rib=(46, .0011), n=4); Q = curve(np.array(P), 6)
                for t in ((.34, .37, .70) if i % 2 == 0 else (.52,)): k = int(t * (len(Q) - 1)); u = Q[min(k + 1, len(Q) - 1)] - Q[k]; u = u / np.linalg.norm(u) * .0055; b.cap('head', s.Go, tuple(Q[k] - u - h), tuple(Q[k] + u - h), r0 * 1.30)
        ch = s.w['chest'][1]; I = np.eye(len(B)); y0, y1 = s.w['aL'][1] - .10, s.o[1] - .10; wei = lambda P: (lambda t: I[BI['chest']] * (1 - t)[:, None] + I[BI['head']] * t[:, None])(.25 + .75 * step(y0, y1, P[:, 1]))
        for q, t, c in ((m, (17000, 4600, 1200), .0044), (b, (3600, 0, 0), .0030)): lo, hi = q.box_(); s.sculpt(q, lo, hi, wei, q.pal, t, c)
    def lay(s, P, d):
        O = []
        for p in P:
            p = p.copy()
            for _ in range(30):
                v = float(s.D(p[None].astype(np.float32))[0]) - .017
                if v >= 0: break
                g = nrm(s.D, p[None].astype(np.float32), .006)[0]; p += (g * .6 + d * .4) * min(-v + .001, .02)
            O.append(p)
        return O
    def open_(s):
        """Visage découvert : orbites, crocs, quatre mandibules et membranes."""
        o, S, D = s.o, s.Sh, s.Sd; h = A(*s.w['head']); G = s.color('#6b4038', .38, 0, 0, 0, 'skin'); FA = s.color('#dcd0a6', .24, 0, 0, 0, 'bone'); EY = s.color('#b8741c', .05, 0, .10); BK = s.color('#070504', .05); DK = s.color('#240a09', .5); m = s.clay(k=.012); X = lambda p: tuple(o + A(*p) - h); T = lambda P, r, c=S, q=m, **k: s.tb(q, 'head', c, [o + A(*p) for p in P], r, **k)
        q = s.clay(k=.001); LD = s.color('#2a1d14', .5, kind='skin'); m.ell('head', S, X((0, -.006, .058)), (.070, .066, .050), k=.02).ell('head', S, X((0, -.060, .054)), (.056, .046, .046)); T([(0, .072, .100), (0, .034, .110), (0, .004, .110), (0, -.014, .104)], [.012, .0150, .0145, .010], S); [T([(x * .005, .002, .116), (x * .015, -.004, .112)], [.0035, .0045], LD, k=.004, neg=1) for x in (-1, 1)]
        m.ell('head', G, X((0, -.060, .112)), (.030, .040, .034), k=.012, neg=1).ell('head', DK, X((0, -.060, .074)), (.026, .034, .014), k=.004).ring('head', G, X((0, -.058, .098)), .033, .0075, (np.pi / 2, 0, 0), k=.009, sc=(1.0, 1.12))
        for x in (-1, 1):
            m.ell('head', LD, X((x * .039, .030, .114)), (.021, .0115, .024), (0, 0, x * .30), k=.010, neg=1); T([(x * .008, .046, .120), (x * .040, .055, .112), (x * .078, .062, .064)], [.0125, .0165, .0130], S, k=.010); T([(x * .016, .014, .114), (x * .042, .014, .104), (x * .072, .026, .070)], [.0080, .0100, .0080], S, k=.008); T([(x * .082, .010, .044), (x * .070, -.045, .056), (x * .040, -.100, .064)], [.020, .019, .016], k=.016); T([(x * .024, -.002, .108), (x * .048, -.022, .092), (x * .060, -.050, .072)], [.008, .010, .008], S, k=.010)
            for y in (0, 1):
                P = [(x * .044, -.016, .090), (x * .068, -.012, .114), (x * .070, -.026, .138), (x * .050, -.046, .152)] if y else [(x * .038, -.092, .076), (x * .068, -.114, .098), (x * .072, -.118, .128), (x * .050, -.106, .150)]; r = [.0150, .0125, .0100, .0080] if y else [.0185, .0150, .0118, .0090]; T(P, r, S, k=.008, rib=(75, .0010)); m.ell('head', D, X(P[1]), r[1] * 1.12, k=.006); E = (x * .024, -.074, .152) if y else (x * .022, -.066, .150); mid = tuple((A(*P[3]) + A(*E)) / 2 + A(x * .004, 0, .008)); T([tuple(A(*P[3]) * .75 + A(*P[2]) * .25), P[3], mid, E], [.0060, .0074, .0054, .0008], FA, q, k=.0025)
                for i in range(4): t = .15 + i * .2; a = curve(np.array(P), 8)[int(t * 16)]; T([tuple(a), tuple((a + A(x * .028, -.058, .092)) / 2 + A(0, 0, -.003)), (x * .029, -.050 - (0 if y else .020), .096)], [.0065, .0034, .0060], G, k=.012)
        m.fx = lambda P, d: d - .0014 * noise(P, 85, 3) - .0010 * noise(P, 34, 8) - .0012 * step(.018, .010, np.abs(((P[:, 1] - o[1]) * 85) % 1 - .5) / 85 + .0) * 0; m.onto(s, (13000, 3200, 700), .0025, layer='yskin', uvf=s.face_uv())
        for x in (-1, 1): q.ell('head', EY, X((x * .040, .0295, .0985)), .0102).ell('head', BK, X((x * .0402, .0295, .1074)), (.0036, .0044, .0018))
        for i in range(-3, 4): T([(i * .0075, -.028 - abs(i) * .001, .102), (i * .0075, -.038, .106), (i * .0070, -.047 + abs(i) * .003, .104)], [.0040, .0030, .0005], FA, q, n=3); T([(i * .0072, -.096 + abs(i) * .002, .098), (i * .0072, -.086, .103), (i * .0068, -.077 - abs(i) * .001, .102)], [.0038, .0028, .0005], FA, q, n=3)
        q.onto(s, (3200, 700, 150), .0018)
    def mask(s, shape):
        """Bio-masque forgé : arcades, joues, étrave, évents, ciselures ; visée triple."""
        o, q = s.o, s.q; h = A(*s.w['head']); m = s.clay(k=.016); X = lambda p: tuple(o + A(*p) - h); T = lambda P, r, c=None, k=.012, q_=None, **e: s.tb(q_ or m, 'head', s.St if c is None else c, [o + A(*p) for p in P], r, k=k, **e); E = lambda p, r, a=(0, 0, 0), c=None, k=None, neg=0: m.ell('head', s.St if c is None else c, X(p), r, a, k, neg); bad = q['bad']
        E((0, .030, .034), (.092, .092, .088)); E((0, -.050, .062), (.066, .078, .060), k=.03); T([(0, .020, .110), (0, -.060, .126), (0, -.128, .098)], [.034, .032, .022], k=.03)
        for x in (-1, 1): T([(x * .084, .030, .050), (x * .076, -.040, .070), (x * .040, -.115, .088)], [.022, .023, .018], k=.02); T([(x * .008, .052, .120), (x * .046, .060, .108), (x * .086, .072, .060)], [.0125, .0155, .0120], k=.007); T([(x * .020, -.004, .124), (x * .052, -.012, .106), (x * .080, .004, .070)], [.0095, .0125, .0100], k=.009); T([(x * .026, -.050, .126), (x * .034, -.090, .114), (x * .026, -.122, .098)], [.0085, .0095, .0065], k=.006); E((x * .047, .026, .134), (.031, .0165, .030), (0, 0, x * .34), s.K, .004, 1)
        T([(0, .118, .078), (0, .070, .122), (0, .010, .134), (0, -.040, .142)], [.010, .0125, .0115, .008], k=.008)
        if shape == 2: T([(0, .060, .118), (0, .125, .092), (0, .175, .010), (0, .170, -.075)], [.012, .017, .019, .006], k=.010); [T([(x * .050, .095, .092), (x * .068, .140, .040), (x * .072, .150, -.040)], [.010, .012, .004], k=.008) for x in (-1, 1)]
        if bad: [T([(x * .072, .085, .066), (x * .110, .130, .050), (x * .124, .200, .070)], [.017, .012, .0012], s.Bo, k=.004) for x in (-1, 1)]; [T([(x * .070, -.050 - i * .026, .078 - i * .004), (x * (.100 - i * .008), -.060 - i * .030, .090), ], [.010, .001], s.Bo, k=.003, smooth=0) for x in (-1, 1) for i in range(3)]
        hd = o
        def fx(P, d):
            Q = P - hd; x, y, z = Q.T; X_ = np.abs(x); d = groove(d, np.where(z > .02, y - .088 + .5 * X_ - 1.5 * X_ * X_, 1), .0014, .0020); d = groove(d, np.maximum(np.abs(X_ - .028 - .10 * np.clip(-.02 - y, 0, 1)), np.maximum(y + .030, .02 - z)), .0012, .0018); d = groove(d, np.maximum(np.abs(z - .010), 0), .0016, .0022)
            if shape == 1: d = groove(d, np.maximum(np.abs((y * 62) % 1 - .5) / 62 - .0, np.maximum(X_ - .018, np.maximum(y + .058, -.116 - y))), .0022, .0045)
            if s.look == 'scar': d = groove(d, np.maximum(np.minimum(np.abs(x - .004 - .35 * (y - .10)), np.maximum(np.abs(y - .098 + .3 * x), np.abs(x - .008) - .022)), np.maximum(np.abs(y - .092) - .026, .03 - z)), .0018, .0030)
            if s.look == 'wolf': d = groove(d, np.maximum(np.minimum(np.abs(x + .040 + .55 * y), np.abs(x + .056 + .5 * y)), np.maximum(np.abs(y) - .078, .02 - z)), .0020, .0042)
            return d
        m.fx = fx; pal0 = m.pal; ym = s.o[1]; m.onto(s, (15000, 3700, 860), .0029, layer='yplate', uvf=around(o + A(0, 0, -.02), 1, 1, .42, o[1] - .215)); t = s.clay(k=.002); L = s.color('#d8481a' if bad else '#d08a2a', .06, 0, .32)
        for x in (-1, 1):
            t.ell('head', s.K, X((x * .047, .026, .100)), (.033, .019, .018), (0, 0, x * .34)).ell('head', L, X((x * .047, .026, .1125)), (.0225, .0065, .0085), (0, 0, x * .34)); T([(x * .080, -.030, .062), (x * .098, -.075, .020), (x * .080, -.130, -.030)], .0085, s.K, .002, t, rib=(70, .0018)); t.box('head', s.St2, X((x * .099, .040, .014)), (.007, .026, .030), .003, (0, x * .1, 0), k=.002)
            for i in range(3): t.ell('head', s.Go, X((x * (.034 + i * .020), .099 - i * .009, .102 - i * .016)), .0042)
        t.box('head', s.St2, X((-.108, .080, .040)), (.014, .015, .036), .004, k=.002); [t.cap('head', s.K, X((-.110 + a, .078 + b, .066)), X((-.110 + a, .078 + b, .082)), .0062, k=.001).ell('head', s.Re, X((-.110 + a, .078 + b, .083)), .0044) for a, b in ((0, .0085), (-.0075, -.0045), (.0075, -.0045))]; t.onto(s, (4200, 950, 180), .0022)
        if s.look == 'wolf': t = s.clay(k=.002); T([(-.052, -.105, .100), (-.060, -.150, .118), (-.040, -.172, .124)], [.010, .008, .001], s.Bo, .002, t); t.onto(s, (400, 100, 0), .0024)
    # ---------- Armure ----------
    def shell(s, D, area, off, th=.0052, edge=.0035, bone='chest', c=None, tris=(3000, 720, 170), lo=None, hi=None, mir_=False, cell=.0034, uv=None, extra=None):
        """Plaque épousant le corps, à bord roulé ; area(x, y, z) < 0 dans la plaque."""
        def f(P): a = area(*P.T); o = off + edge * step(-.012, -.007, a) + (extra(*P.T) if extra else 0); return rmax(np.abs(D(P) - o) - th, a, .003)
        return s.sculpt(f, lo, hi, bone, s.St if c is None else c, tris, cell, mir_, **(s.uvm(uv or (bone if isinstance(bone, str) else 'chest')) if c is None else {}))
    def armour(s):
        q, D, DA, DL, DF, DB = s.q, s.D, s.DA, s.DL, s.DF, s.DB; w = s.w; sh, ax = w['aL'][1], w['aL'][0]; hy, cy = w['hips'][1], w['chest'][1]; bad = q['bad']; look = s.look
        # plastron en deux lames, sangle et col
        z0 = 0; out = mir([(.012, sh + .012), (.060, sh + .030), (.120, sh + .012), (.138, sh - .050), (.120, sh - .118), (.060, sh - .150), (.010, sh - .128)]); area = lambda x, y, z: np.maximum(np.maximum(poly(x, y, out, .010), -z), .0035 - np.abs(x))
        if look != 'young': s.shell(D, area, .012, tris=(6400, 1500, 340), lo=(-.17, sh - .19, -.02), hi=(.17, sh + .06, .30), extra=lambda x, y, z: .004 * step(.004, -.004, poly(np.abs(x), y, [(.030, sh - .012), (.100, sh - .012), (.108, sh - .060), (.040, sh - .100)], .008)))
        low = mir([(.0, cy + .09), (.055, cy + .100), (.085, cy + .060), (.070, cy - .010), (.030, cy - .050)])
        if look not in ('young', 'scout', 'bow'): s.shell(D, lambda x, y, z: np.maximum(poly(x, y, low, .008), -z), .010, c=None, tris=(2600, 620, 140), lo=(-.12, cy - .08, 0), hi=(.12, cy + .13, .28))
        s.shell(D, lambda x, y, z: np.maximum(poly(x, y, mir([(.03, sh + .045), (.085, sh + .040), (.110, sh - .020), (.085, sh - .150), (.030, sh - .210)]), .01), z), .013, tris=(3600, 880, 200), lo=(-.15, sh - .25, -.30), hi=(.15, sh + .08, .02)); a, b = A(.115, sh + .03), A(-.155, cy - .02); n = A(a[1] - b[1], b[0] - a[0]) / np.hypot(*(a - b))
        s.shell(D, lambda x, y, z: np.maximum(np.maximum(np.abs((x - a[0]) * n[0] + (y - a[1]) * n[1]) - .019, y - sh - .05), hy + .05 - y), .006, .0028, .0012, c=s.Le, tris=(2200, 520, 120), lo=(-.24, hy, -.28), hi=(.24, sh + .09, .30))
        # épaulières à lames
        def pad(side, k=1.):
            for i in range(3):
                y1, y0 = sh + .068 - i * .050 * k, sh + .004 - i * .050 * k; S = 1 if side else -1; f = lambda P, i=i, y0=y0, y1=y1: (lambda Q: (lambda x, y, z: (lambda a: rmax(np.abs(DA(Q) - (.030 - i * .0065) - .0045 * step(-.013, -.008, a)) - .0050, a, .003))(np.maximum(np.maximum(np.maximum(y - y1, y0 - y + 2.2 * (z - w['aL'][2]) ** 2 / .08 * .08), ax - .045 + .02 * i - x), np.abs(z - w['aL'][2]) - .092 * k + .006 * i)))(*Q.T))(P * A(S, 1, 1)); x0 = ax - .08; lo, hi = A(x0, y0 - .03, -.16), A(x0 + .24, y1 + .03, .18); lo, hi = (lo, hi) if S > 0 else (A(-hi[0], lo[1], lo[2]), A(-lo[0], hi[1], hi[2])); s.sculpt(f, lo, hi, 'aL' if S > 0 else 'aR', s.St if i != 1 else s.St2, (2300, 560, 130), .0036, **s.uvm('aL' if S > 0 else 'aR'))
            if bad or look in ('berserker', 'wolf', 'elder'): m = s.clay(k=.004); b = 'aL' if S > 0 else 'aR'; [m.tube(b, s.Bo if bad or look == 'berserker' else s.St, [(S * .052, .072 - .012 * abs(j), j * .046), (S * .092, .105, j * .056), (S * .115, .165 + (.06 if j == 0 else 0), j * .062)], [.017, .012, .0012]) for j in (-1, 0, 1)]; m.onto(s, (1500, 360, 90), .0036)
        if look != 'young': pad(1); (q['w'] > 1.05 or bad) and pad(0)
        # gantelets : ordinateur à gauche, lames à droite
        f0 = w['fL']; ys = s.J['wrist.L'][1]; yt = f0[1] - .035
        s.shell(DF, lambda x, y, z: np.maximum(np.maximum(y - yt - .30 * np.maximum(x - f0[0], -.02), ys - .012 - y), -1), .0125, .0048, .0040, 'fL', tris=(4200, 1000, 240), lo=(f0[0] - .1, ys - .05, f0[2] - .12), hi=(f0[0] + .11, yt + .06, f0[2] + .13), mir_=True); L = yt - ys; ym = (yt + ys) / 2; x0 = max(float(s.side(ym, f0[2] + (s.J['wrist.L'][2] - f0[2]) * .5, DF)), f0[0] + .03) + .014; zc = f0[2] + (s.J['wrist.L'][2] - f0[2]) * .5; m = s.clay(k=.003); r = lambda x, y, z: (x - f0[0], y - f0[1], z - f0[2])
        m.box('fL', s.St2, r(x0 + .006, ym, zc), (.014, L * .42, .036), .006).box('fL', s.K, r(x0 + .020, ym + .012, zc), (.004, L * .24, .026), .002, neg=1); [m.box('fL', s.Re, r(x0 + .0165, ym + .012 + (j - 1.5) * L * .105, zc + (k_ - 1) * .0145), (.0025, .0065, .0045), .0012, k=.0005) for j in range(4) for k_ in range(3) if (j * 3 + k_) % 4 != 2]; [m.tube('fL', s.K, [r(x0 - .004, ym + L * .40, zc + d), r(x0 - .002, yt + .030, zc + d * 1.3), r(x0 - .022, yt + .075, zc + d * 1.5)], .0055, rib=(80, .0012)) for d in (-.018, .018)]; m.onto(s, (2800, 640, 150), .0028)
        m = s.clay(k=.003); g = w['fR']; R = lambda x, y, z: (-x - g[0], y - g[1], z - g[2]); m.box('fR', s.St2, R(x0 + .004, ym, zc), (.013, L * .46, .032), .005); [m.box('fR', s.K, R(x0 + .017, ym, zc + d), (.004, L * .40, .0052), .001, neg=1) for d in (-.014, .014)]; m.onto(s, (1700, 400, 90), .0030)
        bl = dict(hunter=('R', .30), scout=('LR', .24), scar=('L', .36), wolf=('R', .26), berserker=('LR', .36), stalker=('R', .34), jungle=('R', .34)).get(look)
        if bl:
            for S in bl[0]:
                k = 1 if S == 'L' else -1; g = w['f' + S]
                for d in (-.014, .014):
                    p = A(k * (x0 + .012), ys - .0, zc + d)
                    def f(P, p=p): Q = P - p; y, z = -Q[:, 1], Q[:, 0] * k; dd = poly(y, z, [(-.10, -.009), (-.10, .009), (bl[1] * .6, .012), (bl[1], -.010), (bl[1] * .55, -.007)], .001); return np.maximum(np.abs(Q[:, 2]) - np.clip(-dd * .42, 0, .0028) - .0007, dd) * .85
                    s.sculpt(f, p + A(-.03, -bl[1] - .02, -.012), p + A(.03, .12, .012), 'f' + S, s.Bl, (620, 170, 50), .0024)
        # jambières, genouillères, sandales
        kx, ky, kz = w['sL']; s.shell(DL, lambda x, y, z: np.maximum(np.maximum(y - ky + .055 + .5 * np.maximum(np.abs(x - kx) - .028, 0), .130 + .5 * np.maximum(np.abs(x - kx) - .02, 0) - y), kz - .020 - z), .012, tris=(3400, 820, 190), bone='sL', lo=(kx - .11, .10, kz - .06), hi=(kx + .11, ky, kz + .18), mir_=True, extra=lambda x, y, z: .007 * step(.012, .004, np.abs(x - kx)))
        s.shell(DL, lambda x, y, z: np.maximum(np.hypot((x - kx) * 1.1, (y - ky - .008) * .92) - .062, kz + .006 - z), .014, tris=(1700, 420, 100), bone='sL', lo=(kx - .1, ky - .1, kz - .02), hi=(kx + .1, ky + .1, kz + .18), mir_=True, extra=lambda x, y, z: .008 * step(.030, .012, np.hypot(x - kx, y - ky - .008)))
        s.shell(DL, lambda x, y, z: np.minimum(np.abs(y - ky + .105), np.abs(y - .185)) - .011, .006, .0026, 0, 'sL', s.Le, (1300, 300, 70), (kx - .13, .15, kz - .14), (kx + .13, ky, kz + .16), True); fz = s.P[np.unique(s.region('kL')[1])]; fx0, z1, zz = fz[:, 0].mean(), fz[:, 2].max(), fz[:, 2].min()
        s.shell(DB, lambda x, y, z: np.maximum(np.maximum(.030 - y, z - z1 + .055), np.maximum(kz + .012 - z - .0, y - .125)), .0085, .0042, .003, 'kL', s.St2, (1700, 400, 100), (fx0 - .1, .01, kz - .02), (fx0 + .1, .15, z1), True); s.shell(DB, lambda x, y, z: np.maximum(np.minimum(np.abs(y - .075 - .2 * (kz - z)), 9) - .012, z - kz - .03), .006, .0028, 0, 'kL', s.Le, (900, 220, 60), (fx0 - .1, .02, zz - .04), (fx0 + .1, .14, kz + .06), True)
        s.sculpt(lambda P: rmax((lambda Q: DB(Q) - .008)(np.stack([P[:, 0], np.maximum(P[:, 1], .045), P[:, 2]], 1)), np.abs(P[:, 1] - .014) - .014, .003), (fx0 - .1, -.004, zz - .04), (fx0 + .1, .034, z1 + .03), 'kL', s.Le2, (1500, 360, 90), .0038, True)
        # ceinture, tassettes, pagne de cuir et mailles
        s.shell(D, lambda x, y, z: np.abs(y - hy - .050) - .030, .009, .0045, .002, 'hips', s.Le, (3200, 760, 180), (-.28, hy, -.28), (.28, hy + .1, .30)); s.shell(D, lambda x, y, z: np.maximum(poly(x, y, mir([(.0, hy + .098), (.050, hy + .092), (.066, hy + .040), (.036, hy - .012)]), .006), -z), .018, bone='hips', tris=(1700, 420, 100), lo=(-.1, hy - .04, 0), hi=(.1, hy + .13, .30), extra=lambda x, y, z: .007 * step(.026, .018, np.hypot(x, y - hy - .050)))
        s.shell(D, lambda x, y, z: np.maximum(np.maximum(y - hy - .075, hy - .085 + .8 * np.abs(z) - y), .092 - x), .017, bone='hips', tris=(2100, 500, 120), lo=(.06, hy - .12, -.18), hi=(.28, hy + .10, .20), mir_=True)
        CL = s.color('#4a3b26', .85, 0, 0, 0, 'leather')
        for k_, zz_, bk in ((1, s.front(0, hy + .03), 0), (-1, s.front(0, hy + .03, back=1), 1)):
            def f(P, k_=k_, zz_=zz_): x, y, z = P.T; t = np.clip((hy + .03 - y) / .42, 0, 1); zc_ = zz_ + k_ * (.016 + .040 * np.sin(t * 2.4)) + .010 * np.sin(x * 58 + 2 * t) * t; W_ = .088 - .018 * t; e = hy - .36 + .020 * np.abs(np.sin(x * 40)) - y; return rmax(np.abs(z - zc_) - .0042, np.maximum(np.maximum(np.abs(x) - W_, e), y - hy - .03), .002) * .85
            s.sculpt(f, (-.11, hy - .40, min(zz_, zz_ + k_ * .09) - .03), (.11, hy + .05, max(zz_, zz_ + k_ * .09) + .03), 'hips', CL, (2600, 620, 150), .0044)
        # col d'os et plaques ; générateur dorsal
        zb = s.front(0, sh - .06, back=1); m = s.clay(k=.004); g = w['back']; r = lambda x, y, z: (x - g[0], y - g[1], z - g[2]); m.box('back', s.St2, r(0, sh - .075, zb - .034), (.066, .095, .026), .010); [m.box('back', s.K, r(0, sh - .135 + i * .030, zb - .062), (.050, .0055, .006), .002, k=.002) for i in range(5)]; [m.tube('back', s.K, [r(x * .05, sh - .01, zb - .04), r(x * .10, sh + .045, zb - .01), r(x * .125, sh + .060, zb + .07)], .0095, rib=(60, .002)) for x in (-1, 1)]; m.onto(s, (3000, 720, 170), .0036)
        if q['cast']: # canon plasma sur bras articulé
            m = s.clay(k=.004); X, Y, Z = -ax - .015, sh + .175, w['aL'][2] - .005; m.tube('back', s.St2, [r(-.07, sh - .03, zb - .03), r(X + .02, sh + .02, zb - .045), r(X, sh + .11, zb + .035), r(X, Y - .02, Z - .02)], [.020, .018, .016, .016], smooth=0).ell('back', s.K, r(X + .02, sh + .02, zb - .045), .026).ell('back', s.K, r(X, sh + .11, zb + .035), .023).box('back', s.St, r(X, Y, Z), (.034, .038, .088), .012).box('back', s.St, r(X, Y + .036, Z - .02), (.018, .014, .060), .008).box('back', s.St2, r(X, Y - .012, Z + .06), (.042, .022, .036), .008).cap('back', s.St2, r(X, Y + .002, Z + .08), r(X, Y + .002, Z + .205), .0235, .0185).cap('back', s.K, r(X, Y + .002, Z + .18), r(X, Y + .002, Z + .26), .0125, neg=1); [m.ring('back', s.K, r(X, Y + .002, Z + .108 + i * .022), .0235 - i * .001, .0048, (np.pi / 2, 0, 0), k=.002) for i in range(4)]; [m.cap('back', s.St, r(X + x * .030, Y + .012, Z + .05), r(X + x * .020, Y + .010, Z + .190), .0072, .0045) for x in (-1, 1)]; m.tube('back', s.K, [r(X, Y - .02, Z - .08), r(X + .03, Y - .07, Z - .15), r(-.05, sh - .02, zb - .05)], .0095, rib=(60, .002)); m.onto(s, (5200, 1200, 280), .0034); t = s.clay(); t.ell('back', s.color('#8fd8ff', .2, 0, 3.4), r(X, Y + .002, Z + .186), .0115).onto(s, (160, 60, 0), .003)
    def skullz(s, m, b, p, k=1., r=0.):
        """Crâne-trophée : voûte, orbites, pommettes, mâchoire, dents."""
        M = rot(0, r, 0); V = lambda x, y, z: tuple(A(*p) + M @ A(x, y, z) * k); Bn, K = s.Bo, s.K; m.ell(b, Bn, V(0, .012, -.012), (.043 * k, .044 * k, .054 * k), (0, r, 0), k=.018 * k).ell(b, Bn, V(0, -.022, .020), (.029 * k, .028 * k, .026 * k), (0, r, 0), k=.010 * k)
        for x in (-1, 1): m.tube(b, Bn, [V(x * .012, .006, .040), V(x * .034, .004, .028), V(x * .040, -.014, .004)], [.0065 * k, .0075 * k, .005 * k], k=.005 * k, n=3).ell(b, K, V(x * .0175, -.006, .042), (.0118 * k, .0105 * k, .015 * k), (0, r, 0), k=.003 * k, neg=1)
        m.ell(b, K, V(0, -.021, .046), (.0060 * k, .0085 * k, .008 * k), (0, r, 0), k=.002, neg=1); m.tube(b, Bn, [V(-.027, -.030, .0), V(-.020, -.050, .024), V(0, -.054, .032), V(.020, -.050, .024), V(.027, -.030, .0)], .0068 * k, k=.005 * k, n=3); [m.cap(b, Bn, V(i * .0066, -.036, .041 - i * i * .0012), V(i * .0066, -.047, .040 - i * i * .0012), .0030 * k, k=.001) for i in range(-3, 4)]
    def trophies(s):
        look, w, D = s.look, s.w, s.D; hy, sh, cy = w['hips'][1], w['aL'][1], w['chest'][1]; m = s.clay(k=.003); H = A(*w['hips']); Ch = A(*w['chest']); Bk = A(*w['back'])
        def on(x, y, off): z = s.front(x, y); n = np.arctan2(s.front(x - .02, y) - s.front(x + .02, y), .04); return A(x, y, z + off), n
        if look in ('hunter', 'raider', 'elder'): p, n = on(.125 if look != 'elder' else -.125, hy - .005, .050); s.skullz(m, 'hips', p - H, .92, n)
        if look == 'city':
            for i, x in enumerate((-.085, .0, .085)): p, n = on(x, cy + .055 - .012 * (i == 1), .045); s.skullz(m, 'chest', p - Ch, .78, n)
            s.tb(m, 'chest', s.Le, [on(x, cy + .10 - .15 * x * 0, .016)[0] for x in (-.16, -.08, 0, .08, .16)], .006)
        if look in ('berserker', 'jungle'): p, n = on(0 if look == 'berserker' else .09, cy + .12 if look == 'berserker' else cy + .06, .045); s.skullz(m, 'chest', p - Ch, 1.1 if look == 'berserker' else .8, n)
        if look in ('jungle', 'hunter', 'raider', 'scar'): # collier d'osselets
            for i in range(11): x = (i - 5) * .024; y = sh - .005 - .055 * (1 - (abs(i - 5) / 5.2) ** 2); p, n = on(x, y, .022); m.tube('chest', s.Bo, [tuple(p - Ch), tuple(p - Ch + A(x * .1, -.024, .006)), tuple(p - Ch + A(x * .15, -.046 - .012 * (i % 2), .001))], [.0065, .0052, .0008], k=.001, n=3)
        if look == 'elder': s.tb(m, 'chest', s.Go, [on(x, sh + .035 - .062 * (1 - (abs(x) / .12) ** 2), .020)[0] for x in (-.12, -.08, -.04, 0, .04, .08, .12)], .010, rib=(40, .002)); p, _ = on(0, sh - .045, .026); m.ell('chest', s.color('#8a1f1a', .1, 0, .4), tuple(p - Ch), (.015, .019, .009))
        if look == 'scavenger':
            for i in range(3): s.skullz(m, 'back', A((i - 1) * .11, sh + .06, s.front(0, sh - .05, back=1) - .10) - Bk, .95, np.pi)
        if look == 'tyrant':
            for x in (-1, 1): s.skullz(m, 'aL' if x > 0 else 'aR', A(x * .062, .105, .035), 1.05, x * .3); s.skullz(m, 'aL' if x > 0 else 'aR', A(x * .110, .045, .030), .95, x * .7)
        if look == 'wolf': # fouet lové
            for i in range(6): m.ring('hips', s.color('#5a2a22', .5, 0, 0, 0, 'scale'), (-.215 - .004 * i, -.055, .012 * np.sin(i)), .085 + i * .0045, .0085, (0, 0, np.pi / 2 + .08 * i - .2), k=.002)
        if look in ('disc', 'city'): m.ring('hips', s.St, (.235, -.035, 0), .092, .011, (0, 0, np.pi / 2), sc=(1, 1)); [m.cap('hips', s.Bl, (.235, -.035 + np.sin(a) * .085, np.cos(a) * .085), (.235, -.035 + np.sin(a + .3) * .130, np.cos(a + .3) * .130), .010, .001) for a in np.arange(6) * np.pi / 3]
        if look in ('net', 'trapper', 'wolf'): g = w['fL']; m.box('fL', s.St2, (.078, -.13, .0), (.022, .070, .034), .010); [m.cap('fL', s.K, (.092, -.10, z), (.092, -.225, z), .0085) for z in (-.016, .016)]
        if look == 'trapper': [m.ring('back', s.color('#7a7068', .5, .7), (0, -.10, -.13 - i * .035), .125 - i * .02, .010, (np.pi / 2, 0, 0)) for i in range(2)]; [m.cap('back', s.Bl, (np.sin(a) * .115, -.10 + np.cos(a) * .115, -.13), (np.sin(a) * .080, -.10 + np.cos(a) * .080, -.155), .010, .001) for a in np.arange(10) * np.pi / 5]
        if look == 'bow': m.cap('back', s.Le, (.10, .16, -.12), (-.02, -.26, -.13), .052, .044, k=.006); [m.cap('back', s.Bl, (.105 + .016 * (i % 3), .14, -.12 + .016 * (i // 3)), (.150 + .016 * (i % 3), .30, -.12 + .016 * (i // 3)), .0042).cap('back', s.Bo, (.140 + .016 * (i % 3), .265, -.12 + .016 * (i // 3)), (.150 + .016 * (i % 3), .30, -.12 + .016 * (i // 3)), .0090, .0020) for i in range(6)]
        if look == 'tech': m.box('back', s.St2, (0, -.08, -.10), (.120, .140, .060), .018); [m.cap('back', s.color('#8dffb0', .2, 0, 1.6), (x * .060, .01, -.165), (x * .060, -.14, -.165), .017) for x in (-1, 0, 1)]; [m.ring('back', s.K, (x * .060, y, -.165), .018, .005) for x in (-1, 0, 1) for y in (.01, -.065, -.14)]
        if look == 'wolf': [m.box('back', s.St2, (x * .095, -.09, -.105), (.045, .075, .042), .014) for x in (-1, 1)]
        if look == 'scar': m.ring('back', s.St, (0, -.09, -.105), .105, .016, (np.pi / 2, 0, 0)); [m.cap('back', s.Bl, (np.sin(a) * .10, -.09 + np.cos(a) * .10, -.105), (np.sin(a + .35) * .155, -.09 + np.cos(a + .35) * .155, -.105), .014, .001) for a in np.arange(6) * np.pi / 3]
        if m.L: m.onto(s, (min(9000, 60 * len(m.L)), min(2200, 15 * len(m.L)), min(500, 4 * len(m.L))), .0030)
        cape = dict(scout='#4a4a38', stalker='#2a2420', elder='#5a2a22', tyrant='#4a1a16').get(look)
        if cape:
            L_ = dict(scout=.55, stalker=.62, elder=1.05, tyrant=1.05)[look]; zb = s.front(0, sh - .03, back=1) - .030
            def f(P): x, y, z = P.T; t = np.clip((sh + .045 - y) / L_, 0, 1.2); zc = zb - .035 * np.sin(np.minimum(t, 1) * 1.8) - .16 * t * t * L_ + .30 * x * x + (.022 * np.sin(x * 34 + 1.7 * np.sin(t * 3)) + .010 * np.sin(x * 71 + t * 4)) * (.35 + t); W_ = .175 + .10 * t; e = sh + .045 - L_ + .022 * noise(np.stack([x, x * 0, x * 0], 1), 40) - y; return rmax(np.abs(z - zc) - .0045, np.maximum(np.maximum(np.abs(x) - W_, e), y - sh - .045), .002) * .62
            I = np.eye(len(B)); wei = lambda P: (lambda t: I[BI['chest']] * (1 - t)[:, None] + I[BI['hips']] * t[:, None])(step(cy + .1, hy - .1, P[:, 1]) * .8); s.sculpt(f, (-.32, sh - L_, zb - .32), (.32, sh + .06, zb + .06), wei, s.color(cape, .88, 0, 0, 0, 'cloth'), (6500, 1600, 380), .0056)
FAC = dict(yautja='young hunter scout spear net disc bow berserker elder tech jungle city scar wolf', bad_blood='raider stalker trapper executioner scavenger tyrant')
LOOKS = {f'{f}_{l}': (lambda l=l, f=f: Yautja(f'{f}_{l}', l)) for f, L in FAC.items() for l in L.split()}
