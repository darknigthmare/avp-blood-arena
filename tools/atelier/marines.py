"""Colonial Marines et figures humaines : une recette par silhouette."""
from kit import *
E2 = lambda n, w: [(f'eyes/{q}-eye-{n}', w) for q in 'lr']
CK = lambda n, w: [(f'cheek/{q}-cheek-{n}', w) for q in 'lr']
MALE = [('chin/chin-width-incr', .4), ('chin/chin-bones-incr', .5), ('head/head-square', .3), ('neck/neck-scale-horiz-incr', .4), *E2('scale-decr', .4), ('eyebrows/eyebrows-trans-down', .4)]
FEMF = [('neck/neck-scale-horiz-incr', .15), ('chin/chin-bones-incr', .2), *E2('scale-decr', .2)]
# Traits : chaque visage a son ossature
FACES = {
    'a': [('nose/nose-hump-incr', .3), ('chin/chin-prominent-incr', .3)], 'b': [('nose/nose-scale-horiz-incr', .4), ('head/head-rectangular', .4), *CK('bones-incr', .4)], 'c': [('mouth/mouth-scale-horiz-incr', .3), ('head/head-diamond', .3), ('chin/chin-cleft-incr', .5)],
    'd': [('head/head-fat-incr', .3), ('nose/nose-volume-incr', .4), ('chin/chin-width-incr', .4)], 'e': [('head/head-oval', .4), ('nose/nose-curve-convex', .4), ('mouth/mouth-scale-vert-incr', .3)], 'f': [('head/head-age-incr', .5), *CK('volume-decr', .5), ('nose/nose-point-down', .4)] }
def face_marks(s):
    """Repères du visage : yeux et menton."""
    V = s.J; l = (V['eye.L'] + V['eye.R']) / 2; s.w['eyes'] = l; T = s.P[np.unique(s.region('head')[1])]; f = T[np.abs(T[:, 0]) < .012]; low = f[(f[:, 1] < l[1] - .07) & (f[:, 2] > l[2] - .02)]; s.w['chin'] = low[np.argmin(low[:, 1])]; return s
WHITE, AFRO, ASIA, MIX = (('caucasian', 1),), (('african', 1),), (('asian', 1),), (('caucasian', .6), ('african', .4))
class Mar(Kit):
    def __init__(s, name, tex='a', skin='m', traits='a', sex='male', age='young', race=WHITE, muscle=.82, weight=.52, extra=(), eyes='brown', brow='#33231a', H=1.84, curl=(1, .6)):
        super().__init__(name, sex, age, race, muscle, weight, (MALE if sex == 'male' else FEMF) + FACES[traits] + list(extra), H if sex == 'male' else H * .95, curl=curl); face_marks(s); s.tex, s.skin, s.ec, s.sex, s.brow = 'face_' + tex, 'skin_' + skin, eyes, sex, brow
    def cloth(s, suit='male_casualsuit01', layer='fatigue', c='#7d7a52', c2=None, kind='camo', keep=None, rough=.92, tris=(15000, 3600, 900), boot=.22, arms=1, off=0):
        a, b = s.color(c, rough, kind=kind), s.color(c2 or c, rough, kind=kind); yb = s.w['hips'][1] + .045; s.wear(suit, layer, a if a == b else (lambda P: np.where((P[:, 1] > yb) | (s.lastW[cKDTree(s.last[0]).query(P)[1]] > .4), a, b)), tris, keep=lambda p: p[1] > boot and (keep is None or keep(p)), arms=arms, off=off); s.prep(s.last); s.sleeve = bool(((s.lastW > .4) & (s.last[0][:, 1] < s.J['wrist.L'][1] + .05)).any()) and arms; return s
    def flesh(s, glove=None, cut=.075, body=((9000, 2600, 800), (9000, 2200, 600))):
        ys = s.J['wrist.L'][1] + .03; up = getattr(s, 'sleeve', 0)
        if glove is not None: s.gauntlet(glove)
        s.body(s.tex, s.skin, body, only=lambda c, h: (c[1] < s.w['eyes'][1] + cut) if h else not (glove is not None and c[1] < ys and abs(c[0]) > .112 and c[1] > .6) and not (up and ys + .012 < c[1] < s.w['aL'][1] - .10 and abs(c[0]) > s.w['aL'][0] - .055)); return s.eyes(s.ec, s.sex == 'female', s.brow)
def mats(s):
    c = s.color; return dict(C=c('#4b5236', .62, kind='paint'), D=c('#3a3f2a', .66, kind='paint'), web=c('#2f3122', .92, kind='cloth'), met=c('#8a8f86', .36, .85, kind='metal'), lea=c('#1c1a17', .5, kind='leather'), rub=c('#0f0e0d', .9), lace=c('#3b372f', .85), pch=c('#59563f', .92, kind='cloth'), K=c('#23272a', .36, .85, kind='metal'), gl=c('#7dff9a', .1, 0, .8), belt=c('#38352a', .6, kind='leather'), glv=c('#26241f', .7, kind='leather'), lens=c('#101820', .05, irid=.5), red=c('#a8322a', .8, kind='cloth'))
POUCH = [(a, .042, (.030, .020)) for a in (.55, 1.0, -.55, -1.0)] + [(1.75, .06, (.045, .028)), (-1.8, .06, (.04, .026)), (3.0, .05, (.07, .03))]
def armoured(name, helmet=1, sight=1, big=1., heavy=0, glove=1, **k):
    s = Mar(name, **k); m = mats(s); s.m = m; s.cloth(); s.boots(m['lea'], m['rub'], m['lace']); s.cuirass(m['C'], m['D'], m['web'], m['met']); s.pauldron(m['C'], m['D'], m['web'], big=big); s.greave(m['C'], m['D'], m['web']); s.thigh(m['D'], m['web']); s.belt(m['belt'], m['met'], pouches=POUCH, pc=m['pch']); s.over = .027
    if helmet: s.m10(m['C'], m['K'], m['web'], m['gl'], sight=sight, band=helmet if helmet != 1 else None)
    lamp(s); s.flesh(m['glv'] if glove else None, .075 if helmet else 9); return s
def lamp(s):
    """Lampe d'épaule sur bras souple."""
    m = s.m; x, y, z = s.w['aL']; p = A(x - .015, y + .118, z + .02); f = lambda P: least(cut(cyl(P, p, p + A(0, 0, .075), .021, .003), cyl(P, p + A(0, 0, .066), p + A(0, 0, .09), .0165, .001), .001), *[tor(P, p + A(0, 0, .02 + i * .010), .021, .0022, (np.pi / 2, 0, 0)) for i in range(3)], chain(P, [p + A(0, 0, .01), p + A(0, -.03, -.015), (x - .012, y + .06, z - .01)], .007), box(P, (x - .012, y + .066, z - .008), (.018, .010, .02), .003)); b = s.color('#fff3cf', .1, 0, 4.); return s.sculpt(f, (x - .06, y + .03, z - .05), (x + .04, y + .16, z + .12), 'chest', lambda P: np.where((np.hypot(P[:, 0] - p[0], P[:, 1] - p[1]) < .0165) & (P[:, 2] > p[2] + .06), b, m['K']), (1300, 260, 40), .0026)
def rifle(): return armoured('uscm_rifle', tex='a', traits='a')
def recruit(): s = armoured('uscm_recruit', sight=0, tex='e', traits='e', race=ASIA, muscle=.7, weight=.48); s.rucksack(s.m['pch'], s.m['web'], s.m['met'], .16, .13, .06, roll=s.m['pch']); return s
def sergeant():
    s = armoured('uscm_sergeant', helmet=0, tex='c', skin='d', traits='c', race=AFRO, muscle=.95, weight=.6); m = s.m; s.cap_(s.color('#7d7a52', .92, kind='camo'), m['web']); s.cigar(s.color('#5a3a20', .8, kind='leather'), s.color('#ff7a2a', .5, 0, 3.)); y = s.color('#d9c26a', .6)
    for i in range(3): s.stripe(y, i)
    s.holster(m['belt'], m['K']); return s
def stripe(s, c, i):
    x0, y0, z0 = s.w['aL']; yy = y0 - .165 - i * .017
    def f(P): x, y, z = P.T; a = np.maximum(np.abs(y - yy + np.abs(z - z0) * .55) - .0045, np.maximum(np.abs(z - z0) - .028, x0 - x)); return rmax(np.abs(s.DA(P) - .006) - .0022, a, .0008)
    s.sculpt(f, (x0, yy - .04, z0 - .05), (x0 + .12, yy + .03, z0 + .05), 'aL', c, (420, 120, 0), .0024, True)
Mar.stripe = stripe
def smartgun(): s = armoured('uscm_smartgun', tex='b', traits='d', age='young', muscle=1., weight=.62, extra=[('torso/measure-shoulder-dist-incr', .4)]); m = s.m; s.smart_harness(s.color('#7b8285', .3, .9, kind='metal'), m['D'], m['K']); return s
def breacher():
    s = armoured('uscm_breacher', big=1.12, sight=0, tex='d', skin='d', traits='b', age='young', race=AFRO, muscle=.95, weight=.62); m = s.m; e = s.w['eyes']; g = s.color('#1c2b30', .06, 0, 0, .5); D = s.dome
    def vis(P): x, y, z = P.T; Q = P.copy(); Q[:, 1] = np.maximum(y, s.hc[1] - .01); a = np.maximum(poly(x, y, mir([(.084, e[1] + .062), (.098, e[1] + .01), (.080, e[1] - .075), (.045, e[1] - .10)]), .010), .02 - z); return rmax(np.abs(D(Q) - .016) - .0022, a, .001)
    s.sculpt(vis, (-.13, e[1] - .12, 0), (.13, e[1] + .09, e[2] + .13), 'head', g, (1700, 420, 90), .003); s.holster(m['belt'], m['K']); s.bandolier(m['web'], m['red'], s.color('#c9a24a', .3, .9, kind='metal')); return s
def medic():
    s = armoured('uscm_medic', sight=0, tex='g', skin='f', traits='e', sex='female', muscle=.72, weight=.48, eyes='blue', brow='#5a4028'); m = s.m; w, r = s.color('#d9d8c6', .85, kind='cloth'), s.color('#c9302a', .75); s.rucksack(w, m['web'], m['met'], .19, .14, .065); y = s.w['aL'][1] - .10; z = s.bz - .012
    s.sculpt(lambda P: np.minimum(box(P, (0, y, z), (.052, .016, .030), .002), box(P, (0, y, z), (.016, .052, .030), .002)), (-.07, y - .07, z - .04), (.07, y + .07, z + .04), 'back', r, (300, 90, 40), .003); cz = s.hc[2]; yy = s.w['eyes'][1] + .095
    for q, c, a, b in ((.0, w, .034, .024), (.0012, r, .017, .0055), (.0012, r, .0055, .017)): s.sculpt(lambda P, q=q, a=a, b=b: rmax(np.abs(s.dome(P) - .006 - q) - .0016, np.maximum(np.maximum(np.abs(P[:, 0]) - a, np.abs(P[:, 1] - yy) - b), cz - P[:, 2]), .0008), (-.05, yy - .04, cz), (.05, yy + .04, cz + .2), 'head', c, (300, 80, 0), .0024)
    return s
def engineer():
    s = armoured('uscm_engineer', sight=0, tex='f', traits='f', age='middleage' if 0 else 'young', muscle=.85, weight=.62, eyes='blue', brow='#6b6258'); m = s.m; s.goggles(m['lea'], s.color('#1c3a30', .05, irid=.6), .085); y = s.w['aL'][1] - .13; z = s.front(0, y, back=1) - .10; o = s.color('#c9a227', .5, kind='paint'); s.straps(m['web'], off=.002)
    def f(P): d = box(P, (0, y, z), (.15, .19, .045), .012); d = groove(d, np.abs(P[:, 1] - y) - .10, .002, .004); t = least(*[cyl(P, (sx * .075, y - .20, z - .055), (sx * .075, y + .17, z - .055), .058, .022) for sx in (1, -1)]); v = least(*[cyl(P, (sx * .075, y + .16, z - .055), (sx * .075, y + .225, z - .055), .014, .002) for sx in (1, -1)], *[tor(P, (sx * .075, y + .205, z - .055), .019, .004) for sx in (1, -1)]); b = least(*[np.maximum(np.abs(t - .002) - .003, np.abs(P[:, 1] - y - k) - .010) for k in (-.12, .08)]); h = chain(P, curve([(-.075, y + .22, z - .055), (-.16, y + .24, z), (-.22, y + .10, z + .04), (-.19, y - .10, z + .04), (-.17, y - .24, z + .03)], 8), .011); return least(d, t, v, b, h)
    s.sculpt(f, (-.25, y - .28, z - .13), (.17, y + .27, z + .06), 'back', lambda P: np.where((P[:, 2] < z - .03) & (np.abs(P[:, 1] - y) < .19) & (np.abs(np.abs(P[:, 1] - y + .02) - .10) > .011) & (P[:, 0] > -.14), o, m['K']), (4600, 1100, 260), .0045); s.holster(m['belt'], m['K']); return s
def light(name, **k):
    s = Mar(name, **k); m = mats(s); s.m = m; s.cloth(); s.boots(m['lea'], m['rub'], m['lace']); s.cuirass(m['C'], m['D'], m['web'], m['met']); s.greave(m['C'], m['D'], m['web']); s.belt(m['belt'], m['met'], pouches=POUCH, pc=m['pch']); s.over = .027; s.flesh(m['glv'], 9); return s
def runner(): s = light('uscm_runner', tex='c', skin='d', traits='e', race=MIX, muscle=.68, weight=.40); s.hair('short02', '#17120e'); s.band(s.m['red'], .014, off=.015); return s
def recon():
    s = light('uscm_recon', tex='b', traits='b', muscle=.7, weight=.45, eyes='blue', brow='#6b4a2c'); m = s.m; s.cap_(s.color('#7d7a52', .92, kind='camo'), m['web']); s.goggles(m['K'], s.color('#7dff9a', .05, 0, .35, .4), .004); s.rucksack(m['pch'], m['web'], m['met'], .15, .12, .055); y = s.w['aL'][1]; z = s.bz + .06; s.sculpt(lambda P: least(cyl(P, (-.10, y - .02, z), (-.10, y + .52, z - .06), .0032, .001), cyl(P, (-.10, y - .02, z), (-.10, y + .07, z), .009, .002)), (-.13, y - .04, z - .09), (-.07, y + .54, z + .03), 'back', m['K'], (300, 90, 0), .0026); return s
def synthetic():
    s = Mar('uscm_synthetic', tex='a', traits='c', race=WHITE, muscle=.62, weight=.44, eyes='blue', brow='#8f8a78'); m = mats(s); s.m = m; s.cloth(c='#6d6a58', kind='cloth'); s.boots(m['lea'], m['rub'], m['lace']); s.belt(m['belt'], m['met'], pouches=POUCH[:4], pc=m['pch']); s.over = .004; s.flesh(None, 9); s.hair('short04', '#a89a78'); s.rucksack(m['C'], m['web'], m['met'], .15, .13, .05); s.badge(.085, s.w['aL'][1] - .10, s.color('#c9c3a2', .7), off=.004); wristpad(s); return s
def wristpad(s):
    f0, ys = s.w['fL'], s.J['wrist.L'][1]; y = ys + .085; K, g = s.m['K'], s.color('#8fd0ff', .1, 0, 1.6); D = Dist([s.region('fL')], .006, .008); x0 = f0[0] + .038
    s.sculpt(lambda P: least(cut(box(P, (x0 + .010, y, f0[2] + .004), (.011, .058, .036), .005), box(P, (x0 + .022, y + .008, f0[2] + .004), (.005, .036, .026), .002), .001), rmax(np.abs(D(P) - .010) - .0025, np.minimum(np.abs(P[:, 1] - y - .04), np.abs(P[:, 1] - y + .04)) - .008, .001)), (f0[0] - .09, y - .07, f0[2] - .09), (f0[0] + .1, y + .07, f0[2] + .1), 'fL', lambda P: np.where((P[:, 0] > x0 + .012) & (np.abs(P[:, 1] - y - .008) < .035) & (np.abs(P[:, 2] - f0[2] - .004) < .025) & (P[:, 0] < x0 + .0195), g, K), (1400, 340, 80), .003)
def hicks():
    s = armoured('uscm_hicks', helmet=0, tex='b', traits='a', muscle=.82, weight=.5, eyes='blue', brow='#5a3f26'); m = s.m; s.hair('short04', '#6b4a2c'); s.bandolier(m['web'], m['red'], s.color('#c9a24a', .3, .9, kind='metal'), r=.0095); s.over = .03; s.holster(m['belt'], m['K']); return s
def bishop():
    s = Mar('uscm_bishop', tex='b', traits='f', race=WHITE, muscle=.55, weight=.42, eyes='blue', brow='#6b5a48', extra=[('forehead/forehead-scale-vert-incr', .5)]); m = mats(s); s.m = m; s.cloth(c='#6d6a58', kind='cloth'); s.boots(m['lea'], m['rub'], m['lace']); s.belt(m['belt'], m['met'], pouches=POUCH[:2], pc=m['pch']); s.over = .004; s.flesh(None, 9); s.hair('short02', '#5d4c3a'); s.badge(.085, s.w['aL'][1] - .10, s.color('#c9c3a2', .7), off=.004); wristpad(s); return s
def bare(s, c, c2, vest=1):
    """Treillis en bas, torse nu sous gilet."""
    yb = s.w['hips'][1] + .05; s.cloth(c=c, c2=c2, keep=lambda p: p[1] < yb + .02, arms=0); s.hide = set(v for v in s.hide if s.P[v, 1] < yb - .02 and s.Wb[v, [BI[q] for q in ('aL', 'aR', 'fL', 'fR')]].sum() < .3); s.D = Dist([s.region('hips', 'chest'), s.last], .007, .014, clip=((-.36, .8, -.32), (.36, 1.75, .32))); return s
def tank(s, c, off=.0045, low=0, arm=.012):
    """Débardeur sculpté : suit les muscles, bords cousus."""
    sh, hy, z0 = s.w['aL'][1], s.w['hips'][1], s.w['head'][2]
    D = Dist([s.region('hips', 'chest')], .006, .006, clip=((-.36, .8, -.32), (.36, 1.75, .32)))
    def f(P):
        x, y, z = P.T; X = np.abs(x); d = np.abs(D(P) - off - .0012 * np.sin(y * 90 + noise(P, 14) * 5) * step(hy + .25, hy + .05, y)) - .0022; a = np.maximum(hy - .02 - y, -(np.hypot((X - s.w['aL'][0] - arm) * 1.0, (y - sh + .035) * .55) - .070)); a = np.maximum(a, -np.maximum(np.hypot(x, (y - sh - .075) * np.where(z > 0, .62, 1.1)) - .078, -9)); return rmax(d - .0016 * step(-.010, -.006, a), a, .0015)
    return s.sculpt(f, (-.27, hy - .04, -.24), (.27, sh + .10, .26), s.auto(), c, (7000, 1700, 420), .0036)
def vasquez():
    s = Mar('uscm_vasquez', tex='h', skin='f', traits='b', sex='female', race=(('caucasian', .7), ('asian', .3)), muscle=.98, weight=.45, brow='#17120e'); m = mats(s); s.m = m; bare(s, '#7d7a52', None); s.boots(m['lea'], m['rub'], m['lace']); s.cuirass(m['C'], m['D'], m['web'], m['met']); s.greave(m['C'], m['D'], m['web']); s.belt(m['belt'], m['met'], pouches=POUCH, pc=m['pch']); s.smart_harness(s.color('#7b8285', .3, .9, kind='metal'), m['D'], m['K']); s.flesh(None, 9, ((9000, 2600, 800), (14000, 3400, 900))); s.hair('short02', '#17120e'); s.band(m['red'], .016, off=.015); return s
def dutch():
    s = Mar('uscm_dutch', tex='b', traits='b', race=WHITE, muscle=1., weight=.72, eyes='blue', brow='#4a3522', extra=[('torso/torso-muscle-pectoral-incr', .8), ('torso/torso-muscle-dorsi-incr', .8), ('torso/measure-shoulder-dist-incr', .6), ('chin/chin-width-incr', .4), *[(f'arms/{q}-upperarm-scale-horiz-incr', .5) for q in 'lr'], *[(f'arms/{q}-upperarm-scale-depth-incr', .5) for q in 'lr']]); m = mats(s); s.m = m; bare(s, '#5a6040', None); s.boots(m['lea'], m['rub'], m['lace']); s.belt(m['belt'], m['met'], pouches=POUCH, pc=m['pch']); s.over = .010
    tank(s, s.color('#4a5236', .92, kind='camo'), .008, arm=.0); s.straps(m['web'], .085, .022, .004, low=.40); s.bandolier(m['web'], s.color('#7c7f72', .5, .3, kind='paint'), m['met'], 6, .004, .017, .024); s.holster(m['belt'], m['K']); s.flesh(None, 9, ((9000, 2600, 800), (16000, 3800, 1000))); s.hair('short04', '#4a3522'); return s
def harrigan():
    s = Mar('uscm_harrigan', tex='d', skin='d', traits='d', race=AFRO, muscle=.85, weight=.68, brow='#17120e'); m = mats(s); s.m = m; s.cloth(c='#b9b19a', c2='#3b3a38', kind='cloth'); s.boots(m['lea'], m['rub'], m['lace'], top=.20); br = s.color('#3a2416', .5, kind='leather'); s.belt(br, m['met'], w=.019); s.over = .004; s.straps(br, .105, .013, low=.36); gx = s.side(s.w['aL'][1] - .16, .02, s.D)
    y = s.w['aL'][1] - .19; s.sculpt(lambda P: least(box(P, (.165, y, .035), (.020, .055, .040), .010), box(P, (.168, y + .045, .012), (.012, .030, .014), .005, (-.5, 0, 0))), (.12, y - .08, -.04), (.21, y + .10, .10), 'chest', lambda P: np.where(P[:, 1] > y + .040, m['K'], br), (1000, 260, 60), .003); z = s.front(-.09, s.w['hips'][1] + .045); s.sculpt(lambda P: ell(P, (-.09, s.w['hips'][1] + .035, z + .020), (.022, .028, .005)), (-.13, s.w['hips'][1], z), (-.05, s.w['hips'][1] + .08, z + .04), 'hips', s.color('#d9b04a', .25, .95, kind='metal'), (240, 80, 0), .0024); s.flesh(None, 9); s.hair('short02', '#0f0c0a'); return s
LOOKS = {f.__name__ if 0 else 'uscm_' + f.__name__: f for f in (rifle, recruit, runner, sergeant, smartgun, breacher, medic, engineer, recon, synthetic, hicks, vasquez, bishop, dutch, harrigan)}
