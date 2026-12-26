"""Facehugger : corps de chair aplati, poches latérales, huit doigts osseux, queue de vertèbres. Os : HUG de models.js."""
import char, math
H = [['hips', -1, 0, .25, 0]]
for i in range(8): s = -1 if i % 2 else 1; H += [[f'g{i}', 0, s * .15, .02, .27 - (i >> 1) * .15], [f'h{i}', len(H), s * .2, .1, (1.4 - (i >> 1)) * .035]]
for i in range(8): H.append([f't{i}', len(H) - 1 if i else 0, 0, 0 if i else .01, -.17 + i * .006 if i else -.27])
char.B = [h[0] for h in H]; char.BI = {n: i for i, n in enumerate(char.B)}
from char import *
from clay import *
class Hugger(Char):
    def __init__(s):
        super().__init__('hugger', [[n, p, *[round(v, 4) for v in o]] for n, p, *o in H]); s.w = {}
        for n, p, *o in H: s.w[n] = A(*o) + (s.w[H[p][0]] if p >= 0 else 0)
        c = s.color; P, O, D, L, K = c('#a98a66', .30, 0, 0, .1, 'skin'), c('#ad8f6b', .32, 0, 0, .06, 'skin'), c('#7d5a40', .30, 0, 0, .12, 'skin'), c('#a08060', .24, 0, 0, .16, 'skin'), c('#2a1c13', .25, 0, 0, 0, 'bone'); C = lambda **k: Clay(s.w, char.B, **k); g = np.random.default_rng(3); b = 'hips'
        # corps : carapace souple, épine, côtes, plis, veines
        m = C(k=.03, sig=.02); m.ell(b, P, (0, .03, .08), (.150, .072, .265)).ell(b, P, (0, .035, -.12), (.118, .070, .165)).ell(b, L, (0, -.03, .06), (.120, .05, .22)).cap(b, P, (0, .03, -.18), (0, .012, -.30), .078, .060)
        for i in range(12): z = .30 - i * .049; y = .100 - (i - 4) ** 2 * .00115; m.ell(b, O if i % 2 else P, (0, y, z), (.021 - abs(i - 4) * .0009, .017, .020), (-.35, 0, 0), k=.010).cap(b, O, (0, y + .008, z), (0, y + .022, z - .020), .007, .002, k=.007)
        for x in (-1, 1):
            m.tube(b, P, [(x * .050, .088, .30), (x * .066, .096, .12), (x * .060, .092, -.06), (x * .044, .078, -.24)], [.010, .017, .016, .008], k=.016)
            for i in range(8): z = .27 - i * .060; w = .148 - (i - 2.5) ** 2 * .0021; m.tube(b, O, [(x * .028, .098 - (i - 3) ** 2 * .0014, z + .012), (x * w * .72, .082 - (i - 3) ** 2 * .0011, z), (x * w, .030, z - .022), (x * w * .84, -.022, z - .030)], [.007, .0105, .009, .005], k=.013)
            m.ell(b, L, (x * .118, .030, -.215), (.056, .050, .098), (0, x * .22, 0), k=.022).ell(b, L, (x * .126, .024, -.275), (.038, .036, .048), k=.018)
            for j in range(5): m.tube(b, P, [(x * (.150 + .012 * np.sin(j * 2)), .050 - j * .012, -.15), (x * (.172 - abs(j - 2) * .004), .048 - j * .013, -.22), (x * (.140), .042 - j * .010, -.31)], .0042, k=.006)
        m.ell(b, L, (0, -.068, .10), (.040, .018, .070), k=.014).ell(b, D, (0, -.090, .10), (.012, .022, .040), k=.006, neg=1); [m.ell(b, D, (0, .012 - j * .012, .335 - j * .006), (.060 - j * .004, .004, .014), k=.006, neg=1) for j in range(3)]
        # doigts : phalanges fines, articulations noueuses, tendons
        for i in range(8):
            x = -1 if i % 2 else 1; q, h = f'g{i}', f'h{i}'; z = (1.4 - (i >> 1)) * .035; e = A(x * .2, .1, z); n = A(x * .1, -.17, z); t = A(x * .080, -.335, z * 1.6)
            m.tube(b, P, [(x * .07, .025, .27 - (i >> 1) * .15), (x * .115, .030, .27 - (i >> 1) * .15), (x * .155, .024, .27 - (i >> 1) * .15)], [.040, .034, .027], k=.028)
            m.tube(q, P, [(0, 0, 0), tuple(e * .5 + A(0, .010, 0)), tuple(e)], [.028, .0175, .0165], k=.018).tube(q, P, [(0, .022, 0), tuple(e * .5 + A(0, .025, 0)), tuple(e + A(0, .014, 0))], [.007, .005, .006], k=.008)
            for u in (.10, .30): m.ell(q, O, tuple(e * (.25 + u * 2)), (.020, .0085, .019), (0, 0, x * .46), k=.008)
            m.ell(q, O, tuple(e), (.0235, .021, .0245), k=.008).ell(h, P, (x * .004, .015, 0), (.012, .010, .015), k=.006)
            m.tube(h, O, [(0, 0, 0), tuple(n * .5 + A(x * .012, 0, 0)), tuple(n)], [.0175, .0125, .0130], k=.010).tube(h, P, [(x * .012, -.01, 0), tuple(n * .5 + A(x * .025, 0, 0)), tuple(n + A(x * .012, 0, 0))], [.0045, .0036, .0045], k=.005); m.ell(h, P, tuple(n), (.0185, .0190, .0195), k=.007)
            m.tube(h, O, [tuple(n), tuple(n * .55 + t * .45 + A(x * .010, 0, 0)), tuple(t)], [.0130, .0100, .0072], k=.008).ell(h, P, tuple(n * .48 + t * .52 + A(x * .009, 0, 0)), (.0128, .0150, .0130), k=.006).tube(h, K, [tuple(t + A(0, .012, 0)), tuple(t + A(x * -.004, -.012, 0)), tuple(t + A(x * -.014, -.034, z * .1))], [.0078, .0062, .0012], k=.002)
        lo, hi = m.box_(.02); s.sculpt(m, lo, hi, m.wei, m.pal, (34000, 7000, 1500), .0030)
        # queue : vertèbres emboîtées, crête, tendons
        m = C(k=.010, sig=.022)
        for i in range(8):
            q = f't{i}'; r = .057 - i * .0056; l = .17 - i * .006; m.cap(q, P, (0, 0, .02), (0, 0, -l), r * .82, (r - .005) * .80, k=.014)
            for j in range(3): z = -l * (j + .35) / 3; u = r * (1 - .035 * j); m.ell(q, P if j % 2 else O, (0, 0, z), (u, u * .94, l * .19), (.12, 0, 0), k=.006).cap(q, O, (0, u * .78, z + .008), (0, u * 1.22, z - .020), .0075 * (1 - i * .07), .002, k=.007); [m.ell(q, O, (x * u * .82, u * .1, z), (u * .26, u * .30, l * .15), k=.006) for x in (-1, 1)]
        m.tube('t7', K, [(0, 0, -.11), (0, .004, -.15), (0, .012, -.20)], [.011, .008, .0015], k=.006); lo, hi = m.box_(.02); s.sculpt(m, lo, hi, m.wei, m.pal, (15000, 3400, 700), .0032)
LOOKS = dict(hugger=Hugger)
if __name__ == '__main__': # vue de trois quarts
    from preview import *; s = Hugger().build(); sc = scene(s, s.L[0], (1300, 760)); cam(sc, (.85, .95, 1.05), (0, .18, -.22), 48, OUT + '/hugger.png'); bpy.ops.render.render(write_still=True)
