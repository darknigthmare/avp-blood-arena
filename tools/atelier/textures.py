"""Couches de texture du jeu : couleur (détail) et relief, 1024 px, à partir des images CC0 de MakeHuman."""
import sys, glob, os, json
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
import mh
G = f'{mh.A}/a'; S = mh.S; N = 1024; OUT = os.path.join(os.path.dirname(__file__), '../../nexus/models/tex')
FACE = (.632, .145, 1., .825)
def img(p, box=None, n=N, mode='RGB'):
    im = Image.open(p).convert(mode); w, h = im.size
    if box: im = im.crop((int(box[0] * w), int((1 - box[3]) * h), int(box[2] * w), int((1 - box[1]) * h)))
    return np.asarray(im.resize((n, n), Image.LANCZOS), np.float32) / 255
lum = lambda a: a[..., :3] @ np.array([.3, .59, .11], np.float32)
def normal(h, k):
    """Relief → normale (RG) et cavité (B)."""
    gy, gx = np.gradient(h); n = np.stack([-gx * k, gy * k, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); return n
def pack(n, ao): return np.stack([n[..., 0] * .5 + .5, n[..., 1] * .5 + .5, np.clip(ao, 0, 1)], -1)
def save(name, a, n=None, q=86):
    os.makedirs(OUT, exist_ok=True); f = lambda x: Image.fromarray((np.clip(x, 0, 1) * 255 + .5).astype(np.uint8))
    f(a).save(f'{OUT}/{name}_a.webp', quality=q, method=6, alpha_quality=80)
    if n is not None: f(n).save(f'{OUT}/{name}_n.webp', quality=88, method=6)
def grain(n=N, s=1, seed=0): r = np.random.default_rng(seed).random((n, n)).astype(np.float32); return gaussian_filter(r, s, mode='wrap')
def skin(name, src, box=None, buzz=0, stubble=0, tint=(1, 1, 1), sat=1):
    a = img(src, box); L = lum(a)[..., None]; a = np.clip(L + (a - L) * sat, 0, 1) * np.array(tint, np.float32); l = lum(a); hp = l - gaussian_filter(l, 5); p = grain(N, 1.1, 3); p = (p - p.mean()) / p.std(); h = hp * 5 + np.where(p < -.6, (p + .6), 0) * .10
    if box is not None and (buzz or stubble): # planche du visage : le crâne est à gauche, la bouche à droite
        y, x = np.mgrid[0:N, 0:N] / N; g = grain(N, .8, 5); g = np.clip((g - g.mean()) / g.std() * .5 + .5, 0, 1)
        sc = np.clip((.40 + .03 * np.sin(y * 40) - x) / .06, 0, 1); a = a * (1 - sc * buzz * (.45 + .55 * g))[..., None]; h += sc * buzz * g * .5
    ao = np.clip(1 + hp * 1.5, .5, 1); save(name, a, pack(normal(h, 2.2 if box is not None else 1.6), ao))
def cloth(name, src, nor=None, ao=None, keep=0, k=1., flat=1, bumpy=0):
    """Tissu : garde le dessin et l'usure en niveaux de gris autour de 0,5 pour que le jeu le teinte ; keep conserve la couleur."""
    a = img(src); l = lum(a) ** 2.2; m = gaussian_filter(l, 60) + .02; r = np.clip(l / m, .25, 2.2); r = 1 + (r - 1) * flat; g = np.clip(r * .5, 0, 1)[..., None] * np.ones(3); g = g ** (1 / 2.2); g = g * (1 - keep) + a * keep
    if nor: n = img(nor)
    else: h = lum(a); n = normal((h - gaussian_filter(h, 12)) * 4 + bumpy * grain(N, 1), 2) * .5 + .5
    v = n * 2 - 1; v[..., :2] *= k; o = lum(img(ao)) if ao else np.ones((N, N), np.float32); save(name, g, pack(v, o))
def card(name, src, tint=None):
    a = img(src, mode='RGBA'); al = a[..., 3:]
    if tint: l = lum(a)[..., None]; a = np.concatenate([np.clip(l / max((l * al).sum() / al.sum(), .02) * .32, 0, 1) * np.ones(3), al], -1)
    c = a[..., :3]; w = al.copy(); m = c * w
    for s in (2, 8, 32): B = gaussian_filter(m, (s, s, 0)); W = gaussian_filter(w, (s, s, 0)); c = np.where(al > .3, c, np.where(W > .01, B / np.maximum(W, .01), c)) # la couleur déborde sous les bords transparents
    save(name, np.concatenate([c, al], -1).astype(np.float32), pack(normal(lum(a) * 2, 2.), np.ones((N, N))))
def atlas(name, L):
    """Planche 2 × 2 : (image, colonne, ligne depuis le haut, largeur, hauteur, gris ?)."""
    A_ = np.zeros((N, N, 4), np.float32); R = np.zeros((N, N, 3), np.float32) + (.5, .5, 1); h = N // 2
    for p, x, y, w, t, g in L:
        a = img(p, mode='RGBA', n=h * 2); al = a[..., 3:]; l = lum(a)[..., None]
        if g: a = np.concatenate([np.clip(l / max((l * al).sum() / al.sum(), .02) * .36, 0, 1) * np.ones(3), al], -1)
        c, m = a[..., :3], a[..., :3] * al
        for s in (2, 8, 32): B, W = gaussian_filter(m, (s, s, 0)), gaussian_filter(al, (s, s, 0)); c = np.where(al > .3, c, np.where(W > .01, B / np.maximum(W, .01), c))
        n = pack(normal(lum(c) * (2 if g else .3), 2), np.ones((N, N))); W, H = int(w * h), int(t * h); f = lambda z: np.asarray(Image.fromarray((np.clip(z, 0, 1) * 255).astype(np.uint8)).resize((W, H), Image.LANCZOS), np.float32) / 255; y0, x0 = int(y * h), int(x * h); A_[y0:y0 + H, x0:x0 + W] = f(np.concatenate([c, al], -1)); R[y0:y0 + H, x0:x0 + W] = f(n)
    save(name, A_, R)
sk = lambda p: glob.glob(f'{G}/*/skins/{p}/*iffuse*.png')[0]; cl = lambda n, f: f'{S}/clothes/{n}/{n}_{f}.png'
def chart():
    """Position 3D (corps en pose neutre, mètres) de chaque texel de la planche de peau."""
    import numba
    @numba.njit
    def fill(T, X, O, M, n):
        for t in range(len(T)):
            a, b, c = T[t]; d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
            if abs(d) < 1e-12: continue
            x0, x1 = min(a[0], b[0], c[0]), max(a[0], b[0], c[0]); y0, y1 = min(a[1], b[1], c[1]), max(a[1], b[1], c[1])
            for y in range(max(0, int(y0) - 1), min(n, int(y1) + 2)):
                for x in range(max(0, int(x0) - 1), min(n, int(x1) + 2)):
                    u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d; v = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d
                    if u > -.08 and v > -.08 and u + v < 1.08: O[y, x] = X[t, 0] * (1 - u - v) + X[t, 1] * u + X[t, 2] * v; M[y, x] = 1
    V = mh.body(muscle=1, weight=.6) * .11; T, X = [], []
    for f, u, g in zip(mh.BF, mh.BFU, mh.BG):
        if g != 'body': continue
        for i in range(1, len(f) - 1): k = (0, i, i + 1); T.append([[mh.BU[u[j]][0] * N, (1 - mh.BU[u[j]][1]) * N] for j in k]); X.append([V[f[j]] for j in k])
    O, M = np.zeros((N, N, 3)), np.zeros((N, N)); fill(np.array(T), np.array(X), O, M, N); return O.astype(np.float32), M
def yautja():
    """Peau de Yautja : écailles, marbrures sombres du dos, ventre clair ; et résille."""
    from sdf import cells, fbm, noise, step
    from scipy.ndimage import distance_transform_edt
    P, M = chart(); i = distance_transform_edt(M == 0, return_distances=False, return_indices=True); P = P[i[0], i[1]]; Q = P.reshape(-1, 3); z = Q[:, 2]; x = np.abs(Q[:, 0]); y = Q[:, 1]
    belly = step(-.02, .10, z + .03 * noise(Q, 9)) * step(.30, .12, x) * step(-.35, -.1, y) ; a, b, I = cells(Q, 135); c, d, _ = cells(Q * np.array([1, .8, 1], np.float32), 60, 3); sp, _, J = cells(Q, 24, 7); m = fbm(Q, 7, 4, 2); big = step(.02, .16, d - c); peb = step(.0, .22, b - a)
    spot = step(.34, .22, sp + .12 * fbm(Q, 40, 2, 5)) * step(-.15, .25, m - belly * .7 + .25 * step(.05, -.08, z)); dark = step(-.1, .5, fbm(Q, 4.5, 3, 9) + .35 * step(.0, -.12, z) - belly * .6)
    g = .5 * (1.0 + .5 * belly - .35 * dark - .62 * spot + .16 * m + .08 * (I - .5)) * (.72 + .28 * peb) * (.86 + .14 * big); warm = np.stack([1 + .10 * m + .06 * belly, np.ones(len(Q)), 1 - .16 * m - .10 * spot], 1); al = np.clip(g[:, None] * warm, .02, 1) ** (1 / 2.2)
    v = step(.06, .0, np.abs(noise(Q, 13, 11))) * .5; h = (peb * .55 + big * .8 + v * .6 + .5 * m).reshape(N, N); n = normal(h, 1.15); save('yskin', al.reshape(N, N, 3), pack(n, (.62 + .38 * (peb * big)).reshape(N, N)))
    y, x = np.mgrid[0:N, 0:N] / N * 40; u, w = (x + y) % 1 - .5, (x - y) % 1 - .5; t = np.minimum(np.abs(np.abs(u) - .5), np.abs(np.abs(w) - .5)); knot = np.maximum(np.abs(np.abs(u) - .5), np.abs(np.abs(w) - .5)); r = np.where(knot < .17, .15, .105); A_ = np.clip((r - t) / .03 + .5, 0, 1).astype(np.float32); hh = np.sqrt(np.clip(1 - (t / .15) ** 2, 0, 1)).astype(np.float32) * 5
    save('net', np.concatenate([np.full((N, N, 3), .73, np.float32) * (.8 + .3 * grain(N, .7)[..., None]), A_[..., None]], -1), pack(normal(hh, .8), np.ones((N, N))))
def bio():
    """Chitine biomécanique : conduits, membrures et pores, raccordée sur les quatre bords."""
    from scipy.ndimage import map_coordinates
    y, x = (np.mgrid[0:N, 0:N] / N).astype(np.float32); T = 2 * np.pi; g = np.random.default_rng(5); w = sum(np.sin(T * (a * x + b * y) + c) / (1 + a + b) for a, b, c in [(1, 2, .3), (2, 1, 1.9), (3, 1, 4), (1, 3, 2.2), (4, 3, 5)]) * .012; u = (x + w) % 1; W = np.r_[0, np.cumsum(g.choice([.03, .045, .06, .09, .02], 60))]; W = W[W < .985]; W = np.r_[W, 1]; k = np.searchsorted(W, u, 'right') - 1; k = np.clip(k, 0, len(W) - 2); a, b = W[k], W[k + 1]; t = (u - a) / (b - a); r = b - a; h = np.sqrt(np.clip(1 - (2 * t - 1) ** 2, 0, 1)) * r / .06; kind = np.array(g.integers(0, 3, len(W)))[k]; f = np.where(r < .05, 48, 24); rib = np.abs(np.sin(np.pi * f * (y + w * .5))); h = h * .9 + np.where(kind == 1, rib ** .5 * .45, 0) + np.where((kind == 2), -.35 * (np.abs(np.sin(np.pi * 6 * (y + k * .13))) < .16), 0)
    n = wrapn(N); h = h + n * .22 + .10 * wrapn(N, 3); c = .5 * (.80 + .22 * np.clip(h, 0, 1.3) + .16 * n); save('bio', np.repeat(np.clip(c, .05, 1)[..., None], 3, -1) ** (1 / 2.2), pack(normal(gaussian_filter(h, .8, mode='wrap'), 5.0), np.clip(.35 + .6 * h, 0, 1)))
def wrapn(n, s=10): g = gaussian_filter(np.random.default_rng(s).normal(size=(n, n)).astype(np.float32), s, mode='wrap'); return g / g.std() * .5
def forged(name='ymetal', glyphs=1):
    """Métal yautja : martelé, patiné, gravé de deux bandes de glyphes ; raccordé."""
    from PIL import ImageDraw
    k = 2; I = Image.new('L', (N * k, N * k), 0); D = ImageDraw.Draw(I); g = np.random.default_rng(12); S = [((0, 0), (0, 1)), ((0, 0), (1, 0)), ((0, 1), (1, 1)), ((1, 0), (1, 1)), ((0, .5), (1, .5)), ((.5, 0), (.5, .5)), ((.5, .5), (.5, 1)), ((0, 0), (.5, .5)), ((1, 1), (.5, .5))]
    for y0, h, n in ((.07, .085, 9), (.56, .055, 14)):
        for yy in (y0 - .022, y0 + h + .022): D.line([(0, yy * N * k), (N * k, yy * N * k)], fill=255, width=7 * k)
        for i in range(n):
            for a, b in [S[j] for j in g.choice(9, 4, replace=False)]: q = lambda p: ((i + .2 + .6 * p[0]) / n * N * k, (y0 + h * p[1]) * N * k); D.line([q(a), q(b)], fill=255, width=6 * k)
    for x0 in (.18, .68):
        P = [(x0, .30), (x0 + .10, .36), (x0 + .06, .44), (x0 + .14, .50)]; D.line([(a * N * k, b * N * k) for a, b in P], fill=255, width=5 * k, joint='curve'); D.ellipse([(x0 + .09) * N * k, .27 * N * k, (x0 + .11) * N * k, .29 * N * k], outline=255, width=5 * k)
    e = gaussian_filter(np.asarray(I.resize((N, N), Image.LANCZOS), np.float32) / 255, .7, mode='wrap') * glyphs; ham = wrapn(N, 14) + .5 * wrapn(N, 5); sc = np.zeros((N, N), np.float32); s_ = Image.new('L', (N, N), 0); Q = ImageDraw.Draw(s_)
    for i in range(170): x, y, a, l = g.random() * N, g.random() * N, g.normal(0, .5), g.random() ** 2 * 160 + 12; Q.line([(x, y), (x + l * np.cos(a), y + l * np.sin(a))], fill=int(60 + 150 * g.random()), width=1)
    sc = gaussian_filter(np.asarray(s_, np.float32) / 255, .5, mode='wrap'); pat = np.clip(.5 + .7 * wrapn(N, 40) + .35 * wrapn(N, 9), 0, 1); al = .5 * (.80 + .34 * pat + .5 * sc) * (1 - .72 * e); c = np.stack([al * (1 + .10 * (1 - pat)), al, al * (1 - .12 * (1 - pat))], -1)
    save(name, np.clip(c, .02, 1) ** (1 / 2.2), pack(normal(ham * .9 - e * 2.6 - sc * .5, 1.3), 1 - .6 * e))
def usinage():
    """Métal et peinture d'arme : grain sablé, rayures, salissures ; et veinage de bois. Raccordés."""
    from PIL import ImageDraw
    g = np.random.default_rng(31); s_ = Image.new('L', (N, N), 0); Q = ImageDraw.Draw(s_)
    for i in range(420):
        x, y, a, l = g.random() * N, g.random() * N, g.normal(0, .35) + (g.random() < .2) * 1.3, g.random() ** 3 * 220 + 8; c = int(40 + 190 * g.random() ** 2)
        for u in (-N, 0, N):
            for v in (-N, 0, N): Q.line([(x + u, y + v), (x + u + l * np.cos(a), y + v + l * np.sin(a))], fill=c, width=1 + (g.random() < .06))
    sc = gaussian_filter(np.asarray(s_, np.float32) / 255, .45, mode='wrap'); f = wrapn(N, 1); m = wrapn(N, 60); o = wrapn(N, 18); br = gaussian_filter(np.random.default_rng(4).normal(size=(N, N)).astype(np.float32), (.6, 26), mode='wrap'); br /= br.std(); al = .5 * np.clip(.96 + .10 * m + .09 * o + .05 * f + .05 * br + .55 * sc - .25 * np.clip(o + m - .75, 0, 1), .2, 2)
    c = np.stack([al * (1 + .03 * m), al, al * (1 - .04 * m)], -1); save('arme', np.clip(c, .02, 1) ** (1 / 2.2), pack(normal(f * .30 + br * .12 - sc * 1.6 + o * .25, .8), np.clip(.95 - .3 * np.clip(o + m - .6, 0, 1), 0, 1)))
    y, x = (np.mgrid[0:N, 0:N] / N).astype(np.float32); w = wrapn(N, 50) * .035 + wrapn(N, 16) * .008; t = 2 * np.pi; r = np.sin(t * (9 * (y + w))) * .5 + .3 * np.sin(t * (23 * (y + w)) + 1) + .25 * np.sin(t * (61 * (y + w * .7)) + 2); fb = gaussian_filter(np.random.default_rng(9).normal(size=(N, N)).astype(np.float32), (.7, 18), mode='wrap'); fb /= fb.std(); al = .5 * np.clip(1 + .22 * r + .10 * fb - .5 * np.clip(fb - 1.4, 0, 1) + .25 * sc, .15, 2); c = np.stack([al * 1.05, al, al * (.92 - .06 * r)], -1); save('bois', np.clip(c, .02, 1) ** (1 / 2.2), pack(normal(r * .5 + fb * .4 - sc, 1.), np.clip(.95 - .3 * np.clip(fb - 1, 0, 1), 0, 1)))
JOBS = {
 'usinage': usinage,
 'forged': lambda: [forged(), forged('yplate', 0)],
 'bio': bio,
 'yautja': yautja,
 'trim': lambda: atlas('trim', [(f'{S}/eyes/materials/brown_eye.png', 0, 0, 1, 1, 0), (f'{S}/eyes/materials/blue_eye.png', 1, 0, 1, 1, 0), (f'{S}/eyelashes/eyelashes01/eyelashes01.png', 0, 1, 1, 1, 0), (f'{S}/eyebrows/eyebrow009/eyebrow009.png', 1, 1, 1, .5, 1), (f'{S}/eyebrows/eyebrow011/eyebrow011.png', 1, 1.5, 1, .5, 1)]),
 'hair_a': lambda: atlas('hair_a', [(glob.glob(f'{S}/hair/{n}/*iffuse*.png')[0], i % 2, i // 2, 1, 1, 1) for i, n in enumerate(('short02', 'short04', 'short03', 'bob01'))]),
 'hair_b': lambda: atlas('hair_b', [(glob.glob(f'{S}/hair/{n}/*iffuse*.png')[0], i % 2, i // 2, 1, 1, 1) for i, n in enumerate(('afro01', 'ponytail01', 'short01', 'braid01'))]),
 'body': lambda: [skin('skin_m', sk('young_caucasian_male')), skin('skin_d', sk('young_african_male')), skin('skin_f', sk('young_caucasian_female'))],
 'faces1': lambda: [skin('face_a', sk('young_caucasian_male'), FACE, .75), skin('face_b', sk('middleage_caucasian_male'), FACE, .6), skin('face_c', sk('young_african_male'), FACE, .8)],
 'faces2': lambda: [skin('face_d', sk('middleage_african_male'), FACE, .5), skin('face_e', sk('young_asian_male'), FACE, .8), skin('face_f', sk('old_caucasian_male'), FACE, 0)],
 'faces3': lambda: [skin('face_g', sk('young_caucasian_female'), FACE, .6), skin('face_h', sk('middleage_caucasian_female'), FACE, .5), skin('face_i', sk('young_african_female'), FACE, .6)],
 'suits': lambda: [cloth('fatigue', cl('male_casualsuit01', 'diffuse'), cl('male_casualsuit01', 'normal'), cl('male_casualsuit01', 'ao')), cloth('jacket', cl('male_casualsuit05', 'diffuse'), cl('male_casualsuit05', 'normal'), cl('male_casualsuit05', 'ao'))],
 'suits2': lambda: [cloth('overall', cl('male_worksuit01', 'diffuse'), cl('male_worksuit01', 'normal'), cl('male_worksuit01', 'ao')), cloth('suit', cl('male_elegantsuit01', 'diffuse'), bumpy=.3), cloth('tee', cl('male_casualsuit06', 'diffuse'), cl('male_casualsuit06', 'normal'), cl('male_casualsuit06', 'ao'))],
 'robe': lambda: [cloth('robe', *[glob.glob(f'{G}/suits02/clothes/donitz_monk_robe/robe_{f}*.png')[0] for f in ('brown', '_normal')]), cloth('hood', *[sorted(glob.glob(f'{G}/suits02/clothes/donitz_monk_robe_hood/*{f}*.png'))[0] for f in ('iffuse', 'ormal')])],
}
if __name__ == '__main__':
    for j in sys.argv[1:] or JOBS: JOBS[j]()
