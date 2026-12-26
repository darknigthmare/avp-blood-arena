"""Équipement humain sculpté : cuirasse, casque, bottes, sangles, poches, posés sur le corps habillé."""
from human import *
class Kit(Human):
    def prep(s, *cloth):
        """Champs du corps habillé, par région : tronc, bras gauche, jambes, tête, pied."""
        V0, F0 = s.region('hips', 'chest'); T0 = V0[np.unique(F0)]; Y = np.arange(.7, 1.9, .02); X0 = np.array([max([.10, *np.abs(T0[np.abs(T0[:, 1] - y) < .02, 0])]) for y in Y]); sh = s.w['aL'][1] - .07
        def trunk(V, F): c = V[F].mean(1); arm = s.lastW[F].mean(1) if len(getattr(s, 'lastW', ())) == len(V) else np.zeros(len(F)); return V, F[(c[:, 1] > sh) | (arm < .45) & (np.abs(c[:, 0]) < np.interp(c[:, 1], Y, X0) + .022)] # sans les manches
        T = [(V0, F0)] + [trunk(*c) for c in cloth]; s.D = Dist(T, .007, .020, clip=((-.36, .8, -.32), (.36, 1.72, .32))); s.DA = Dist([s.region('aL', 'chest')] + [(V, F[(V[F].mean(1)[:, 0] > .12)]) for V, F in cloth], .006, .010, clip=((.06, 1.0, -.25), (.42, 1.72, .25))); s.DH = Dist([s.region('head')], .006, .010); s.DB = Dist([s.region('kL', 'sL')], .005, .007)
        s.DL = Dist([s.region('lL', 'sL')] + [(V, F[(V[F].mean(1)[:, 0] > .02) & (V[F].mean(1)[:, 1] < s.w['lL'][1])]) for V, F in cloth], .006, .010, clip=((-.02, 0, -.28), (.36, 1.15, .3))); s.DF = Dist([s.region('fL')], .005, .006); return s
    # ---------- Bottes de combat ----------
    def boots(s, c, sole, lace, top=.30, tris=(5200, 1100, 260), metal=None):
        k = s.w['kL']; DB, DL = s.DB, s.DL; zt = s.region('kL')[0]; f = s.P[np.unique(s.region('kL')[1])]; z0, z1 = f[:, 2].min(), f[:, 2].max(); xm = f[:, 0].mean()
        def foot(P): Q = P.copy(); Q[:, 1] = np.maximum(P[:, 1], .062); return DB(Q)
        def leg(P): return np.minimum(DB(P), DL(P) + .004)
        def f_(P):
            y = P[:, 1]; d = U(DB(P) - .010, leg(P) - .006 - .003 * step(.12, .3, y), .02); d = rmax(d, y - top, .003); d = d - .004 * step(top - .03, top - .024, y) # revers
            toe = step(z1 - .075, z1 - .07, P[:, 2]) * step(.105, .1, y); heel = step(z0 + .05, z0 + .045, P[:, 2]) * step(.15, .145, y); d = d - .0028 * np.maximum(toe, heel); d = groove(d, y - .062, .002, .003)
            z = foot(P); so = rmax(z - .0135, np.abs(y - .026) - .024, .003); lug = np.abs((P[:, 2] * 34 + .25) % 1 - .5) - .33; so = cut(so, rmax(lug / 34, y - .012, .001), .001); arch = box(P, (xm, 0, z0 + .125), (.1, .016, .03), .008); so = cut(so, arch, .004); so = groove(so, y - .036, .0022, .0025); d = np.minimum(d, so)
            for i in range(7): # lacets croisés au contact du cou-de-pied
                yy = .125 + i * .024; q = P - A(xm, yy, 0); lead = step(-.02, .0, P[:, 2] - k[2] - .0); a = np.hypot(q[:, 1] - (.0 + q[:, 0] * (.25 if i % 2 else -.25)) , np.maximum(leg(P) - .0105 - .003 * step(.12, .3, y), -.004) * 1.) - .0032; d = np.minimum(d, np.maximum(np.maximum(a, np.abs(q[:, 0]) - .024), .002 - P[:, 2] + k[2]))
            return d
        def pal(P):
            y = P[:, 1]; l = np.zeros(len(P), bool); L = leg(P)
            for i in range(7): yy = .125 + i * .024; q = P[:, 0] - xm; l |= (np.abs(y - yy - q * (.25 if i % 2 else -.25)) < .0042) & (np.abs(q) < .026) & (P[:, 2] > k[2]) & (L > .0095)
            return np.where(y < .05, sole, np.where(l, lace, c))
        w = lambda P: (lambda t: np.eye(len(B))[BI['kL']] * (1 - t)[:, None] + np.eye(len(B))[BI['sL']] * t[:, None])(step(k[1] - .02, k[1] + .06, P[:, 1])); s.sculpt(f_, (xm - .09, -.004, z0 - .04), (xm + .09, top + .02, z1 + .04), w, pal, tris, .0032, True); s.top = top
        s.hide |= set(np.nonzero((s.P[:, 1] < top - .03) & (np.arange(len(s.P)) < 13380))[0].tolist()); return s
    # ---------- Cuirasse coloniale ----------
    def cuirass(s, C, D, web, met, tris=(11500, 2200, 420), collar=1):
        cy, D_ = s.w['chest'][1], s.D; sh = s.w['aL'][1]; X = s.w['aL'][0]; top, bot = sh + .055, cy - .005
        fr = [(.045, top - .075), (.075, top - .03), (.105, top + .012), (.150, top - .002), (.148, top - .10), (.165, top - .17), (.158, bot + .05), (.125, bot), (.05, bot - .018)]; F0 = mir(fr); bk = mir([(.06, top - .015), (.105, top + .012), (.150, top - .002), (.158, top - .12), (.165, bot + .06), (.13, bot), (.05, bot - .012)])
        def vest(P): x, y, z = P.T; a = np.maximum(poly(x, y, mir([(.055, top - .09), (.085, top - .02), (.12, top + .016), (.162, top - .005), (.165, top - .13), (.19, top - .19), (.19, bot - .02), (.10, bot - .035)]), .006), 0) if 0 else rmax(np.abs(y - (top + bot) / 2) - (top - bot) / 2 - .02, np.abs(x) - .24, .01); d = np.abs(D_(P) - .006) - .006; d = rmax(d, a, .004); arm = s.DAx(P); d = cut(d, arm - .012, .006); neck = np.hypot(x, z - s.w['head'][2] + .0) - .088; return cut(d, np.maximum(neck, sh - .02 - y), .006)
        def plate(P, out, back):
            x, y, z = P.T; a = poly(x, y, out, .012); side = z if back else -z; a = np.maximum(a, side + .0); o = .014 + .0035 * step(-.016, -.012, a) # bord épaissi
            if not back:
                m = poly(x, y, mir([(.030, top - .11), (.052, top - .13), (.052, bot + .10), (.028, bot + .05)]), .006); o = o + .005 * step(.004, -.004, m); cr = poly(np.abs(x), y, [(.068, top - .105), (.128, top - .095), (.135, top - .165), (.072, top - .175)], .008); o = o + .003 * step(.003, -.003, cr)
            else: m = poly(np.abs(x), y, [(.02, top - .06), (.11, top - .05), (.12, bot + .11), (.02, bot + .09)], .01); o = o - .003 * step(.003, -.003, m)
            d = np.abs(D_(P) - o - .005) - .0055; d = rmax(d, a, .003)
            if not back:
                d = groove(d, np.maximum(np.abs(y - (bot + .085) - np.abs(x) * .18), .058 - np.abs(x)), .0034, .004)
            return d
        fp = lambda P: plate(P, F0, 0); bp = lambda P: plate(P, bk, 1); hl = s.w['hips'][1]
        s.sculpt(vest, (-.26, bot - .05, -.22), (.26, top + .06, .24), 'chest', web, (3600, 800, 200), .0045)
        s.sculpt(fp, (-.2, bot - .04, -.02), (.2, top + .05, .26), 'chest', C, tris, .003); s.sculpt(bp, (-.2, bot - .03, -.24), (.2, top + .05, .03), 'chest', C, (tris[0] // 2, tris[1] // 2, tris[2] // 2), .0034)
        # lames d'abdomen articulées
        for i in range(2):
            y0 = bot - .032 - i * .05; o = mir([(.142 - i * .006, y0 + .036), (.148 - i * .006, y0), (.12, y0 - .022), (.05, y0 - .032)]); o = [(a, b) for a, b in o]
            def lame(P, o=o): x, y, z = P.T; a = np.maximum(poly(x, y, o, .008), -z - .0); return rmax(np.abs(D_(P) - .013 - .003 * step(-.01, -.007, a)) - .0045, a, .0025)
            w = np.zeros(len(B)); w[BI['chest']], w[BI['hips']] = (.65, .35) if i == 0 else (.3, .7); s.sculpt(lame, (-.17, y0 - .05, -.01), (.17, y0 + .055, .24), lambda P, w=w: np.tile(w, (len(P), 1)), D, (1500, 380, 90), .0032)
        # sangles latérales et boucles
        def strap(P): x, y, z = P.T; q = np.minimum(np.abs(y - (bot + .055)), np.abs(y - (bot + .13))) - .014; return rmax(rmax(np.abs(D_(P) - .016) - .0022, q, .0015), np.abs(z - .0) - .10, .001)
        s.sculpt(strap, (.08, bot, -.12), (.26, top - .1, .13), 'chest', web, (900, 200, 0), .003, True)
        bx = [(.128, bot + .055), (.128, bot + .13)]; bu = lambda P: least(*[cut(box(P, (a, b, s.front(a, b) + .024), (.013, .018, .005), .002, (0, .35, 0)), box(P, (a, b, s.front(a, b) + .029), (.007, .008, .004), .001, (0, .35, 0)), .001) for a, b in bx]); s.sculpt(bu, (.10, bot + .02, 0), (.16, bot + .17, .24), 'chest', met, (700, 160, 0), .002, True); return s
    def front(s, x, y, D=None, back=0):
        """Profondeur de la surface avant (ou arrière) en (x, y)."""
        z = np.arange(.30, -.02, -.002) * (-1 if back else 1); P = np.stack([np.full(len(z), x), np.full(len(z), y), z], 1).astype(np.float32); d = (D or s.D)(P); i = np.argmax(d < 0); return float(z[i]) if d[i] < 0 else 0.
    def side(s, y, z, D=None):
        x = np.arange(.42, .0, -.002); P = np.stack([x, np.full(len(x), y), np.full(len(x), z)], 1).astype(np.float32); d = (D or s.D)(P); i = np.argmax(d < 0); return float(x[i])
    def DAx(s, P): Q = P.copy(); Q[:, 0] = np.abs(P[:, 0]); y = s.w['aL'][1]; return cap(Q, (s.w['aL'][0] + .012, y + .01, s.w['aL'][2]), (s.w['aL'][0] + .03, y - .3, s.w['aL'][2]), .062, .055)
    def pauldron(s, C, D, web, tris=(2600, 620, 150), big=1.):
        """Épaulière à deux lames et bourrelet."""
        x0, y0, z0 = s.w['aL']; DA = s.DA; yt = y0 + .062
        def f(P):
            x, y, z = P.T; r = np.abs(z - z0); a = np.maximum(y - yt - .02, y0 - .078 * big + .9 * np.maximum(r - .045, 0) * .55 - y); a = np.maximum(a, (x0 - .035 + .35 * np.maximum(y0 - y, 0)) - x); a = np.maximum(a, r - .088 * big); o = .019 + .0045 * step(-.013, -.009, a); d = rmax(np.abs(DA(P) - o) - .0048, a, .0032); return groove(d, y - (y0 + .012), .0018, .0025)
        def g(P): x, y, z = P.T; r = np.abs(z - z0); a = np.maximum(y - y0 + .055, y0 - .125 * big + .45 * np.maximum(r - .03, 0) - y); a = np.maximum(np.maximum(a, x0 - .005 - x), r - .07 * big); return rmax(np.abs(DA(P) - .0135 - .003 * step(-.01, -.007, a)) - .0042, a, .0028)
        def h(P): x, y, z = P.T; a = np.maximum(np.abs(y - (y0 - .07)) - .011, x0 - .05 - x); return rmax(np.abs(DA(P) - .011) - .002, a, .0014)
        s.sculpt(f, (x0 - .06, y0 - .1, z0 - .13), (x0 + .15, y0 + .13, z0 + .13), 'aL', C, tris, .0032, True); s.sculpt(g, (x0 - .02, y0 - .15, z0 - .1), (x0 + .14, y0 - .03, z0 + .1), 'aL', D, (1300, 320, 80), .0032, True); s.sculpt(h, (x0 - .05, y0 - .09, z0 - .1), (x0 + .13, y0 - .05, z0 + .1), 'aL', web, (500, 110, 0), .003, True); return s
    def greave(s, C, D, web, tris=(2600, 620, 140)):
        """Jambière moulée, genouillère et sangles."""
        kx, ky, kz = s.w['sL']; DL = s.DL; yb, yt = s.top - .02 if hasattr(s, 'top') else .24, ky - .045; yb = .15
        DD = lambda P: np.minimum(DL(P), s.DB(P) - .006)
        def f(P): x, y, z = P.T; w = np.abs(x - kx); a = np.maximum(np.maximum(y - yt + .5 * np.maximum(w - .03, 0), yb + .35 * np.maximum(w - .02, 0) - y), kz - .012 - z + .25 * np.maximum(yb + .08 - y, 0)); o = .018 + .004 * step(-.012, -.008, a) + .006 * step(.014, .006, w); d = rmax(np.abs(DD(P) - o) - .0048, a, .003); return groove(d, y - (yb + .085), .0018, .0025)
        def g(P): x, y, z = P.T; w = np.hypot((x - kx) * 1.15, y - ky - .005) - .062; a = np.maximum(w, kz + .012 - z); o = .017 + .006 * step(-.018, -.026, w) ; d = rmax(np.abs(DL(P) - o) - .005, a, .0035); return groove(d, np.abs(y - ky) - .022, .0016, .002)
        def h(P): x, y, z = P.T; a = np.minimum(np.abs(y - yt + .035), np.abs(y - yb - .12)) - .011; a = np.minimum(a, np.abs(y - ky - .004) - .010); return rmax(np.abs(DD(P) - .010) - .002, a, .0014)
        s.sculpt(f, (kx - .1, yb - .02, kz - .05), (kx + .1, yt + .03, kz + .16), 'sL', C, tris, .0032, True); s.sculpt(g, (kx - .09, ky - .09, kz - .02), (kx + .09, ky + .09, kz + .15), lambda P: np.tile(np.eye(len(B))[BI['sL']] * .72 + np.eye(len(B))[BI['lL']] * .28, (len(P), 1)), D, (1500, 360, 90), .003, True); s.sculpt(h, (kx - .11, yb, kz - .12), (kx + .11, ky + .03, kz + .13), 'sL', web, (900, 200, 0), .003, True); return s
    def thigh(s, C, web, tris=(1500, 360, 90)):
        lx, ly, lz = s.w['lL']; DL = s.DL; y0 = ly - .2
        def f(P): x, y, z = P.T; a = rmax(np.abs(y - y0) - .085 + .3 * np.maximum(np.abs(z - lz - .02) - .03, 0), np.abs(z - lz - .02) - .075, .012); a = np.maximum(a, lx + .02 - x); o = .013 + .0038 * step(-.012, -.008, a); return rmax(np.abs(DL(P) - o) - .0045, a, .003)
        def h(P): x, y, z = P.T; return rmax(np.abs(DL(P) - .009) - .002, np.minimum(np.abs(y - y0 - .045), np.abs(y - y0 + .045)) - .011, .0014)
        s.sculpt(f, (lx, y0 - .11, lz - .12), (lx + .18, y0 + .11, lz + .15), 'lL', C, tris, .0034, True); s.sculpt(h, (lx - .12, y0 - .07, lz - .14), (lx + .16, y0 + .07, lz + .16), 'lL', web, (900, 180, 0), .0034, True); return s
    # ---------- Ceinture, poches ----------
    def belt(s, c, met, y=None, w=.024, pouches=None, pc=None, tris=(1500, 380, 100)):
        y = y or s.w['hips'][1] + .045; D_ = s.D; au = s.auto()
        def f(P): return rmax(np.abs(D_(P) - .011) - .003, np.abs(P[:, 1] - y) - w, .0018)
        s.sculpt(f, (-.27, y - .05, -.25), (.27, y + .05, .27), lambda P: au(np.repeat(P[:1] * 0 + s.w['hips'].astype(np.float32), len(P), 0)) * 0 + np.eye(len(B))[BI['hips']], c, tris, .0034); z = s.front(0, y); b = lambda P: cut(box(P, (0, y, z + .018), (.03, w + .004, .005), .003), box(P, (0, y, z + .024), (.02, w - .008, .004), .002), .0012); s.sculpt(b, (-.04, y - .04, z), (.04, y + .04, z + .04), 'hips', met, (500, 140, 40), .0024)
        for a, h, sz in pouches or []: s.pouch(a, y - .012, pc, h, sz)
        return s
    def ray(s, a, y, D=None):
        """Point du contour à l'azimut a (0 devant, positif à gauche)."""
        r = np.arange(.42, .02, -.002); P = np.stack([np.sin(a) * r, np.full(len(r), y), np.cos(a) * r], 1).astype(np.float32); d = (D or s.D)(P); i = np.argmax(d < 0) if (d < 0).any() else np.argmin(d); e = np.array([[.004, 0, 0], [0, 0, .004]], np.float32); q = P[i:i + 1]; n = np.array([(D or s.D)(q + v)[0] - (D or s.D)(q - v)[0] for v in e]); return P[i], np.arctan2(n[0], n[1])
    def pouch(s, a, y, c, h=.048, sz=(.034, .024), bone='hips', tris=(760, 170, 40), clip=None):
        p, r = s.ray(a, y); q = p + A(np.sin(r), 0, np.cos(r)) * (sz[1] + .010); R = (0, r, 0); t = y + h * .75
        def f(P):
            Q = loc(P, (q[0], y, q[2]), R); x, v, z = Q.T; d = box(Q, (0, 0, 0), (sz[0], h, sz[1]), .010) - .0022 * noise(Q, 60, 3); fl = box(Q, (0, h * .52, .002), (sz[0] + .003, h * .5, sz[1] + .003), .009); fl = np.maximum(fl, -(v - h * .02 - .25 * np.abs(x) * .6)); d = np.minimum(d, fl); d = np.minimum(d, box(Q, (0, h * .02, sz[1] + .005), (.008, .012, .003), .0015)); d = groove(d, np.abs(np.abs(x) - sz[0] * .62) , .0012, .0012); return d
        m = max(sz[0], sz[1]) * 1.5 + .02; return s.sculpt(f, (q[0] - m, y - h - .02, q[2] - m), (q[0] + m, y + h + .03, q[2] + m), bone, c, tris, .0032)
    # ---------- Casque M10 ----------
    def m10(s, C, K, web, glow, tris=(7000, 1500, 320), sight=1, band=None):
        T = s.P[np.unique(s.region('head')[1])]; yt = T[:, 1].max(); up = T[T[:, 1] > yt - .13]; cz = (up[:, 2].max() + up[:, 2].min()) / 2; ey = s.w['eyes'][1]; c = (0, yt - .100, cz - .004); R = (max(np.abs(up[:, 0]).max(), .078) + .024, .134, (up[:, 2].max() - up[:, 2].min()) / 2 + .028)
        def dome(P, g=0): d = ell(P, c, (R[0] + g, R[1] + g, R[2] + g)); return d
        side = [(cz + .16, ey + .052), (cz + .105, ey + .038), (cz + .058, ey + .024), (cz + .040, ey - .02), (cz + .030, ey - .075), (cz - .005, ey - .088), (cz - .035, ey - .078), (cz - .055, ey - .052), (cz - .20, ey - .055), (cz - .20, ey + .3), (cz + .2, ey + .3)]
        def body(P): Q = P.copy(); Q[:, 1] = np.maximum(P[:, 1], c[1] - .01); d = dome(Q); return d # flancs verticaux sous l'équateur
        def f(P):
            x, y, z = P.T; X = np.abs(x); a = poly(z, y, side, .010); d0 = body(P) + .10 * np.maximum(c[1] - .03 - y, 0) * 0; lip = step(-.020, -.004, a) * .006; d = rmax(np.abs(d0 - lip) - .0045, a, .0032)
            ear = poly(z, y, [(cz + .034, ey + .035), (cz + .026, ey - .068), (cz - .004, ey - .078), (cz - .034, ey - .066), (cz - .048, ey + .02), (cz - .03, ey + .05)], .008); e = rmax(np.abs(d0 - .008) - .007, ear, .004); e = groove(e, np.abs(np.abs(y - ey + .012) - .016), .0018, .0025); d = np.minimum(d, np.where(X > .04, e, 1))
            crest = rmax(np.abs(X - .036) - .0055, np.maximum(ey + .066 - y, 0) - np.maximum(z - cz, 0) * 0, .002); d = np.minimum(d, rmax(rmax(d0 - .0065, -(d0 + .004), .002), np.maximum(crest, ey + .075 - y), .002)); top = rmax(rmax(d0 - .0055, -(d0 + .004), .002), np.maximum(X - .032, np.maximum(np.abs(z - cz + .015) - .075, ey - y)), .003); d = np.minimum(d, top); d = groove(d, np.where((X < .034) & (y > c[1] + .06), np.abs(z - cz + .015) - .045, 1), .0018, .003)
            for sx in (1, -1):
                for z_ in (.075, -.095): p = A(sx * (R[0] + .0), ey + .058, cz + z_); r_ = ln(P - s.onto(d0f, p)) - .0055; d = np.minimum(d, r_)
            return d
        d0f = body; s.dome, s.hc, s.hR = body, c, R
        s.sculpt(f, (-R[0] - .03, ey - .11, cz - R[2] - .03), (R[0] + .03, yt + .06, cz + R[2] + .04), 'head', C, tris, .0028)
        pad = lambda P: rmax(np.abs(body(P) + .010) - .004, poly(P[:, 2], P[:, 1], side, .012) + .004, .002); s.sculpt(pad, (-R[0], ey - .11, cz - R[2]), (R[0], yt + .04, cz + R[2] + .02), 'head', web, (1500, 300, 0), .004)
        jx = [(R[0] - .008, ey - .05, cz + .012), (R[0] - .022, ey - .085, cz + .03), (.034, s.w['chin'][1] - .006, s.w['chin'][2] - .02), (0, s.w['chin'][1] - .012, s.w['chin'][2] - .004)]; pts = curve(jx, 5); st = lambda P: np.minimum(cap2(P, pts, .0085, .0022, s.DH), cap2(P, curve([(R[0] - .012, ey - .05, cz - .03), (R[0] - .02, ey - .085, cz + .012), tuple(pts[7])], 4), .007, .002, s.DH)); s.sculpt(st, (-.004, s.w['chin'][1] - .03, cz - .06), (R[0] + .01, ey - .02, s.w['chin'][2] + .03), 'head', web, (900, 160, 0), .0026, True)
        if sight: # viseur infrarouge, caméra latérale et micro
            sx = -1; w = R[0] + .012; cam = (sx * (w + .010), ey + .045, cz + .045); e = s.w['eyes']; arm = curve([(sx * (w + .006), ey + .03, cz + .10), (sx * .085, ey + .012, e[2] + .045), (sx * .052, e[1] + .002, e[2] + .052)], 5)
            g = lambda P: least(rmax(box(P, cam, (.012, .016, .045), .004), -cyl(P, (cam[0], cam[1], cam[2] + .036), (cam[0], cam[1], cam[2] + .06), .0085), .001), cyl(P, (cam[0], cam[1], cam[2] + .03), (cam[0], cam[1], cam[2] + .052), .0125, .002) if 0 else cut(cyl(P, (cam[0], cam[1], cam[2] + .03), (cam[0], cam[1], cam[2] + .056), .0135, .002), cyl(P, (cam[0], cam[1], cam[2] + .048), (cam[0], cam[1], cam[2] + .06), .0100, .001), .001), chain(P, arm, .0036), box(P, arm[-1], (.017, .012, .005), .003), chain(P, curve([(sx * (R[0] + .004), ey - .055, cz + .02), (sx * .075, s.w['chin'][1] + .035, e[2] + .015), (sx * .03, s.w['chin'][1] + .028, s.w['chin'][2] + .022)], 6), .0026), ell(P, (sx * .026, s.w['chin'][1] + .028, s.w['chin'][2] + .023), (.010, .006, .006)))
            gl = arm[-1]; lens = (cam[0], cam[1], cam[2] + .046); s.sculpt(g, (-.18, ey - .13, cz - .02), (0, ey + .08, e[2] + .09), 'head', lambda P: np.where((np.abs(P[:, 2] - gl[2] + .0055) < .0022) & (np.abs(P[:, 0] - gl[0]) < .013) & (np.abs(P[:, 1] - gl[1]) < .009), glow, np.where(ln(P - A(*lens)) < .011, s.color('#101820', .05, irid=.5), K)), (2600, 420, 60), .0022)
        if band is not None: s.sculpt(lambda P: rmax(np.abs(body(P) - .0065) - .0015, np.abs(P[:, 1] - (ey + .068) + (P[:, 2] - cz) * .04) - .009, .001), (-R[0] - .02, ey + .04, cz - R[2] - .02), (R[0] + .02, ey + .1, cz + R[2] + .02), 'head', band, (1500, 260, 60), .003)
        return s
    # ---------- Coiffes, sacs, accessoires ----------
    def head_box(s):
        T = s.P[np.unique(s.region('head')[1])]; yt = T[:, 1].max(); up = T[T[:, 1] > yt - .13]; return yt, (up[:, 2].max() + up[:, 2].min()) / 2, (up[:, 2].max() - up[:, 2].min()) / 2, max(np.abs(up[:, 0]).max(), .076)
    def cap_(s, c, lin, tris=(3600, 900, 220)):
        """Casquette de treillis : calotte à pans, bandeau, visière cintrée."""
        yt, cz, R, X = s.head_box(); ey = s.w['eyes'][1]; yb = ey + .046; DH = s.DH; c0 = (0, yb + .02, cz)
        def f(P):
            x, y, z = P.T; q = P.copy(); q[:, 1] = np.maximum(y, yb + .012); d = np.minimum(DH(q) - .010, ell(q, c0, (X + .004, yt - yb - .010, R + .004))); top = y - (yt + .018 + .06 * (z - cz)); a = np.maximum(yb + .03 * (cz - z) * .6 - y, top); h = rmax(np.abs(d) - .0035, a, .003); h = np.minimum(h, rmax(np.abs(d - .003) - .003, np.abs(y - yb - .014 - .02 * (cz - z)) - .013, .002)); h = np.minimum(h, rmax(rmax(d - .001, top, .004), -(top + .006), .002)); h = groove(h, np.abs(np.abs(x) - .035) + step(yb + .03, yb + .035, y) * 0, .0012, .0012)
            bz = cz + R - .006; w = np.hypot(x / .085, (z - bz + .012) / .080) - 1; vis = rmax(np.abs(y - (yb + .008 - .9 * x * x / .09 - .32 * (z - bz))) - .0034, w * .08, .002); vis = np.maximum(vis, -(ell(q, c0, (X + .008, 1, R + .010))) if 0 else bz - .03 - z); return np.minimum(h, vis) - .0008 * noise(P, 55, 2)
        return s.sculpt(f, (-X - .04, yb - .06, cz - R - .04), (X + .04, yt + .05, cz + R + .1), 'head', c, tris, .003)
    def band(s, c, w=.016, y=None, off=.003):
        """Bandeau noué, posé sur les cheveux."""
        yt, cz, R, X = s.head_box(); y = y or s.w['eyes'][1] + .062; D = Dist([s.region('head')] + ([s.last] if s.last[0][:, 1].max() > yt - .02 and s.last[0][:, 1].min() > y - .4 else []), .005, .010); z = np.arange(-.3, 0, .002); q = np.stack([z * 0, z * 0 + y - .012, z], 1).astype(np.float32); zb = float(z[np.argmax(D(q) < 0)])
        def f(P): u = P[:, 1] - y + (cz - P[:, 2]) * -.12; b = rmax(np.abs(D(P) - off) - .0024 - .0006 * noise(P, 90), np.abs(u) - w, .0018); k = ell(P, (0, y - .012, zb - .006), (.015, .011, .009)); t = least(*[cap(P, (0, y - .014, zb - .006), (sx * .020, y - .085, zb - .010), .006, .011) for sx in (1, -1)]); return least(b, k, np.maximum(t, np.abs(P[:, 2] - zb + .009) - .0022))
        return s.sculpt(f, (-X - .05, y - .13, zb - .05), (X + .05, y + .06, cz + R + .05), 'head', c, (1800, 420, 90), .0028)
    def goggles(s, K, lens, up=0):
        yt, cz, R, X = s.head_box(); e = s.w['eyes']; y = e[1] + up; z0 = s.front(0, y, s.DH) if not hasattr(s, 'dome') else s.front(0, y, s.dome); z0 = max(z0, e[2] + .004)
        def f(P): d = least(*[cut(cyl(P, (sx * .032, y, z0 - .012), (sx * .034, y, z0 + .030), .0255, .004), cyl(P, (sx * .034, y, z0 + .024), (sx * .034, y, z0 + .05), .0205, .001), .001) for sx in (1, -1)]); d = U(d, box(P, (0, y, z0 + .012), (.012, .007, .007), .003), .006); g = (s.dome if hasattr(s, 'dome') else s.DH); st = rmax(np.abs(g(P) - (.008 if hasattr(s, 'dome') else .007)) - .002, np.abs(P[:, 1] - y - .1 * (P[:, 2] - z0)) - .012, .001); return np.minimum(d, np.maximum(st, P[:, 2] - z0 + .0))
        return s.sculpt(f, (-X - .06, y - .05, cz - R - .05), (X + .06, y + .05, z0 + .05), 'head', lambda P: np.where((np.hypot(np.abs(P[:, 0]) - .034, P[:, 1] - y) < .0205) & (P[:, 2] > z0 + .016), lens, K), (3000, 700, 140), .003)
    def rucksack(s, c, strap, met, h=.21, w=.15, dz=.075, y=None, roll=None, tris=(3600, 850, 200)):
        """Sac à dos : corps gonflé, rabat, poches, sangles et bretelles."""
        y = y or s.w['aL'][1] - .13; z0 = s.front(0, y, back=1) - .03; c0 = (0, y, z0 - dz)
        def f(P):
            Q = P - A(*c0); x, v, z = Q.T; pf = .10 * np.maximum(0, 1 - (x / w) ** 2) * np.maximum(0, 1 - (v / h) ** 2); d = box(Q, (0, 0, 0), (w, h, dz), .028) - pf * .12 - .003 * noise(P, 26, 5); fl = box(Q, (0, h - .035, -.006), (w + .006, .05, dz + .008), .025); d = U(d, fl, .004)
            for sx in (1, -1): d = np.minimum(d, U(box(Q, (sx * (w + .022), -h * .35, 0), (.026, h * .45, dz * .7), .016), box(Q, (sx * (w + .022), h * .12, 0), (.028, .022, dz * .72), .010), .002))
            fp = box(Q, (0, -h * .38, -dz - .020), (w * .72, h * .40, .026), .016); d = least(d, fp, box(Q, (0, h * -.02, -dz - .020), (w * .74, .024, .029), .010)); st = np.minimum(np.abs(np.abs(x) - w * .5) - .009, 1); return np.minimum(d, rmax(np.abs(d - .001) - .0022, st, .001))
        def pal(P): x = np.abs(P[:, 0]); return np.where((np.abs(x - w * .5) < .0095) & (P[:, 2] < z0 - dz), strap, c)
        s.sculpt(f, (-w - .07, y - h - .03, z0 - dz * 2 - .07), (w + .07, y + h + .03, z0 + .02), 'back', pal, tris, .005)
        if roll: s.sculpt(lambda P: least(cyl(P, (-w - .03, y + h + .045, z0 - dz), (w + .03, y + h + .045, z0 - dz), .055, .012) - .0025 * noise(P, 40, 1), *[np.maximum(np.abs(np.hypot(P[:, 1] - y - h - .045, P[:, 2] - z0 + dz) - .057) - .002, np.abs(np.abs(P[:, 0]) - w * .55) - .009)]), (-w - .06, y + h - .03, z0 - dz - .08), (w + .06, y + h + .12, z0 - dz + .08), 'back', roll, (1500, 360, 90), .0045)
        s.straps(strap); s.bz = z0 - dz * 2 - .046; return s
    def straps(s, c, x=.092, w=.018, off=.0, low=.20):
        o = getattr(s, 'over', .006) + off; sh = s.w['aL'][1]
        def f(P): X = np.abs(P[:, 0]); u = np.abs(X - x - .035 * step(sh, sh - .18, P[:, 1])) - w; a = np.maximum(u, np.where(P[:, 2] > 0, sh - low - P[:, 1], sh - max(.08, low - .06) - P[:, 1])); return rmax(np.abs(s.D(P) - o - .006) - .0035, a, .002)
        return s.sculpt(f, (-.2, sh - low - .04, -.22), (.2, sh + .12, .24), 'chest', c, (1500, 360, 80), .0036)
    def holster(s, c, k, side=-1, tris=(1500, 360, 90)):
        """Étui de cuisse et crosse."""
        S = side; lx, ly, lz = s.w['lL']; x0 = s.side(ly - .12, lz + .01, s.DL) + .020
        def f(P): Q = P * A(S, 1, 1); d = box(Q, (x0, ly - .13, lz + .01), (.016, .085, .036), .010); g = least(cap(Q, (x0 + .002, ly - .03, lz - .0), (x0 + .002, ly - .055, lz + .005), .017), box(Q, (x0 + .002, ly - .015, lz - .026), (.013, .036, .015), .006, (.35, 0, 0))); st = rmax(np.abs(s.DL(Q) - .010) - .002, np.minimum(np.abs(P[:, 1] - ly + .10), np.abs(P[:, 1] - ly + .17)) - .009, .001); return least(d, g, st)
        gun = lambda P: np.where((P[:, 1] > ly - .043) & (np.abs(P[:, 0]) > x0 - .014), k, c); return s.sculpt(f, (min(S * -.03, S * .36), ly - .26, lz - .14), (max(S * -.03, S * .36), ly + .05, lz + .16), 'lL' if S > 0 else 'lR', gun, tris, .0034)
    def badge(s, x, y, c, w=.034, h=.011, D=None, bone='chest', off=.018): z = s.front(x, y, D); n = np.arctan2(s.front(x - .02, y, D) - s.front(x + .02, y, D), .04); return s.sculpt(lambda P: box(P, (x, y, z + off), (w, h, .003), .0018, (0, n, 0)), (x - w - .01, y - h - .01, z + off - .03), (x + w + .01, y + h + .01, z + off + .03), bone, c, (160, 60, 0), .0022)
    def cigar(s, c, e): m = s.w['chin'] + A(.016, .036, .0); return s.sculpt(lambda P: cyl(P, m + A(0, 0, -.004), m + A(.014, -.008, .058), .0062, .0015), m - .03, m + .08, 'head', lambda P: np.where(P[:, 2] > m[2] + .051, e, c), (260, 90, 0), .0018)
    def smart_harness(s, G, K, D):
        """Harnais du smartgun : plastron, ceinture d'acier et bras articulé, côté droit."""
        hy, cy = s.w['hips'][1] + .06, s.w['chest'][1]; D_ = s.D; j = [(-.19, hy, .06), (-.245, hy + .03, .15), (-.225, hy - .02, .26), (-.17, hy - .06, .30)]
        def f(P):
            x, y, z = P.T; b = rmax(np.abs(D_(P) - .026) - .006, np.abs(y - hy) - .026, .003); pl = rmax(np.abs(D_(P) - .034) - .005, poly(x, y, mir([(.05, cy + .19), (.075, cy + .13), (.06, cy + .02), (.03, hy + .02)]), .008), .003); st = rmax(np.abs(D_(P) - .031) - .0035, np.abs(np.abs(x) - .10 - .05 * step(cy + .1, cy + .25, y)) - .016 , .002); st = np.maximum(st, np.abs(y - cy - .10) - .17); d = least(b, groove(pl, np.abs(y - cy - .1) - .04, .002, .003), st)
            for a, e, r in ((j[0], j[1], .013), (j[1], j[2], .012), (j[2], j[3], .010)): d = np.minimum(d, cyl(P, a, e, r, .003)); d = np.minimum(d, cyl(P, A(*a) * .75 + A(*e) * .25, A(*a) * .3 + A(*e) * .7, r + .008, .003))
            for a in j: d = np.minimum(d, cyl(P, A(*a) - A(0, .022, 0), A(*a) + A(0, .022, 0), .021, .004))
            return d
        return s.sculpt(f, (-.30, hy - .10, -.24), (.26, cy + .30, .34), lambda P: np.where((P[:, 1] > cy)[:, None], np.eye(len(B))[BI['chest']], np.eye(len(B))[BI['hips']]), lambda P: np.where((P[:, 0] < -.165) & (P[:, 2] > .03), G, np.where(np.abs(P[:, 1] - hy) < .03, D, K)), (5200, 1200, 280), .0038)
    def bandolier(s, c, shell, brass, n=9, off=.0, r=.0088, l=.026):
        """Cartouchière en travers du buste."""
        sh = s.w['aL'][1]; a, b = A(.13, sh + .02, 0), A(-.17, sh - .30, 0); o = getattr(s, 'over', .006) + off; T = np.linspace(.12, .92, n); pts = [a * (1 - t) + b * t for t in T]; pts = [A(p[0], p[1], s.front(p[0], p[1]) + o + .012) for p in pts]; dr = A(.72, .70, 0) * A(1, -1, 1); up = A(.70, .72, 0)
        def f(P): u = np.abs((P - a) @ A(.7071, .7071, 0) * 1. - 0) ; q = (P[:, :2] - a[:2]) @ (np.array([a[1] - b[1], -(a[0] - b[0])]) / np.hypot(*(a - b)[:2])); return rmax(np.abs(s.D(P) - o - .004) - .0028, np.maximum(np.abs(q) - .024, sh - .33 - P[:, 1]), .0016)
        s.sculpt(f, (-.24, sh - .34, -.22), (.22, sh + .10, .24), 'chest', c, (1600, 380, 90), .0036); nrm2 = A(a[1] - b[1], -(a[0] - b[0]), 0) / np.hypot(*(a - b)[:2])
        g = lambda P: least(*[cyl(P, p - nrm2 * l, p + nrm2 * l, r, .002) for p in pts]); pal = lambda P: np.where(((P - a) @ nrm2) < -l * .45, brass, shell); return s.sculpt(g, (-.24, sh - .34, 0), (.22, sh + .06, .27), 'chest', pal, (2200, 420, 0), .0028)
    def gauntlet(s, c, tris=(1400, 320, 80)):
        """Gant : la main suit son propre relief, manchette au poignet."""
        f0 = s.w['fL']; ys = s.J['wrist.L'][1]; DF = s.DF
        def f(P): y = P[:, 1]; d = DF(P) - .0035; d = rmax(d, y - ys - .045, .003); return d - .003 * step(ys + .018, ys + .024, y)
        return s.sculpt(f, (f0[0] - .1, ys - .24, f0[2] - .12), (f0[0] + .1, ys + .06, f0[2] + .14), 'fL', c, tris, .0034, True)
    def onto(s, D, p, n=12):
        p = np.asarray(p, np.float32)[None]
        for _ in range(n): g = grad(D, p, .002); p = p - D(p)[:, None] * g / max(float((g * g).sum()), .1)
        return p[0]
def cap2(P, pts, w, t, D):
    """Sangle plate le long d'une courbe, orientée par le champ D."""
    d = chain(P, pts, w); g = np.full(len(P), 1e9, np.float32); T = cKDTree(curve(pts, 6)); q, _ = T.query(P); n = D(P); c = curve(pts, 6); m = D(c.astype(np.float32)); _, i = T.query(P); return rmax(q.astype(np.float32) - w, np.abs(n - m[i]) - t, .001)
