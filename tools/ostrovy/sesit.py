#!/usr/bin/env python3
"""Ostrov Živého sešitu: terén, skály, stromky, květiny a školní potřeby. Spuštění z kořene:
    python tools/ostrovy/sesit.py [náhled.blend]
"""
import sys, math
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from spolecne import *

R, SEED, H = 8.7, 37, 1.75
rng = np.random.default_rng(5); PI = math.pi

# ── Terén: louka, skalnatý okraj, písečná zátoka vpravo a pěšinka od mola k sešitu ──
COVE = .34  # směr zátoky (vpravo, trochu k divákovi)
def window(a, c, w): d = np.abs((np.asarray(a) - c + PI) % TAU - PI); return 1 - smooth(w * .45, w, d)
def path_d(x, z):  # vzdálenost od pěšinky
    pts = np.array([[8.2, 2.9], [6.2, 2.7], [4.4, 3.3], [2.4, 2.9], [.6, 1.9], [-.6, 1.1]]); best = np.full(np.shape(x), 99.)
    for (ax, az), (bx, bz) in zip(pts[:-1], pts[1:]): t = np.clip(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2), 0, 1); best = np.minimum(best, np.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)))
    return best
def height(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); a = np.arctan2(z, x); q = np.hypot(x, z) / (R * shore(a, SEED)); P = np.stack([x, np.zeros_like(x), z], -1).reshape(-1, 3); n1 = fbm(P, .33, 3, 4).reshape(x.shape); n2 = fbm(P, 1.1, 3, 9).reshape(x.shape)
    top = H - z * .1 + n1 * .28 + .32 * np.exp(-((z + .75) / 1.1) ** 2) * (1 - smooth(5.4, 7, np.abs(x))) - .1 * (1 - smooth(.25, .8, path_d(x, z))); beach = (1 - q) * R * .27 - np.maximum(0, q - 1) * 2.2
    cliff = 1 - smooth(.8, .885, q + n2 * .035); cove = 1 - smooth(.46, 1.0, q); w = window(a, COVE, .95); m = cliff * (1 - w) + cove * w; return beach + (top - beach) * m, q, w, n1, n2
qs = np.concatenate([np.linspace(0, .68, 13)[1:], np.linspace(.71, 1.02, 21), np.linspace(1.06, 1.3, 5)]); S = 124
ang = np.arange(S) / S * TAU; gx, gz = [0.], [0.]
for q in qs: rr = R * shore(ang, SEED) * q; gx += list(np.cos(ang) * rr); gz += list(np.sin(ang) * rr)
gx, gz = np.array(gx), np.array(gz); y, q, w, n1, n2 = height(gx, gz); f = [(0, 1 + (j + 1) % S, 1 + j) for j in range(S)]
for i in range(len(qs) - 1):
    for j in range(S): a, b = 1 + i * S + j, 1 + i * S + (j + 1) % S; f += [(a, b, a + S), (b, b + S, a + S)]
v = np.column_stack([gx, y, gz]); land = normals(Part(v, f, (1, 1, 1))); steep = 1 - land.n[:, 1]
rough = fbm(v * (1, 2.2, 1), 1.3, 4, 3); rim = (smooth(.16, .42, steep) * (1 - smooth(.97, 1.03, q)))[:, None]; out = np.column_stack([np.cos(np.arctan2(gz, gx)), np.zeros(len(v)), np.sin(np.arctan2(gz, gx))]); land.v = land.v + out * rim * rough[:, None] * .32; land = normals(land)
steep = 1 - land.n[:, 1]; g1, g2, g3 = hexc('#79bd58'), hexc('#4a9a55'), hexc('#a8cf6a'); grass = mix(mix(g1, g2, smooth(-.35, .45, n1 + n2 * .5)), g3, smooth(.15, .6, n2) * .55); stone = mix(mix(hexc('#b9ac9c'), hexc('#7f7a80'), smooth(-.3, .4, rough)), hexc('#c9b79a'), smooth(.1, .5, np.sin(land.v[:, 1] * 7 + n1 * 6)) * .4); sand = mix(hexc('#ecd7a4'), hexc('#d9b87c'), smooth(-.4, .4, n2)); wet = hexc('#a98558')
on = smooth(.98, 1.2, land.v[:, 1] + n2 * .16) * (1 - smooth(.18, .34, steep)); pth = (1 - smooth(.38, .85, path_d(gx, gz) + n2 * .35)); base = mix(mix(wet, sand, smooth(.05, .42, land.v[:, 1])), stone, smooth(.14, .3, steep) * smooth(.12, .5, land.v[:, 1]))
land.c = mix(mix(base, grass, on), mix(hexc('#dcc48e'), hexc('#c6a56c'), smooth(-.3, .3, n2)), pth * smooth(.6, 1, land.v[:, 1]) * .9)
def ground(x, z): return float(height(np.array([x]), np.array([z]))[0][0])

# ── Skály: dva tvary, nahoře mech ──
def boulder(seed, k):
    p = normals(weld(rock(seed, hexc('#8f8a90'), k, 3, 13)), 26); s = fbm(p.v, 1.7, 4, seed); p.c = mix(mix(hexc('#b5aca4'), hexc('#77747d'), smooth(-.35, .35, s)), hexc('#c8b89f'), smooth(.12, .45, np.sin(p.v[:, 1] * 8 + s * 5)) * .35); moss = smooth(.5, .82, p.n[:, 1] + s * .3) * smooth(.05, .45, p.v[:, 1]); p.c = mix(p.c, mix(hexc('#6fae52'), hexc('#8ec45f'), smooth(-.2, .3, s)), moss); return p
rocks = [boulder(3, (1, .82, .9)), boulder(11, (.86, 1.05, .8))]; rock_at = [[], []]
for i in range(400):
    if sum(map(len, rock_at)) >= 34: break
    a = rng.uniform(0, TAU)
    if window(a, COVE, 1.0) > .12: continue
    e = rng.uniform(.835, .93); rr = R * shore(a, SEED) * e; x, z = math.cos(a) * rr, math.sin(a) * rr; k = rng.uniform(.55, 1.15) * (1.15 if z < 0 else .92)
    if any(math.hypot(x - o[0], z - o[2]) < (k + o[3]) * .74 for g in rock_at for o in g): continue
    rock_at[i % 2].append([x, ground(x, z) * .55 + .12, z, k, rng.uniform(0, TAU), rng.uniform(-.16, .16)])
for x, z, k in [(9.3, 5.0, .42), (8.5, 6.3, .3), (-8.9, 4.4, .5), (-6.2, 7.9, .4), (1.6, 9.3, .36), (2.4, 9.0, .22), (10.1, -1.2, .4), (4.5, 5.6, .26), (-1.2, 3.6, .2), (6.9, 1.2, .24)]: rock_at[int(k * 100) % 2].append([x, max(ground(x, z), -.12) + k * .2, z, k, rng.uniform(0, TAU), rng.uniform(-.2, .2)])

# ── Smrček z převislých větví ──
def bough(L, wd, droop, c0, c1):
    v, c, f = [], [], []
    for i in range(6):
        t = i / 5; w2 = wd * math.sin(PI * min(1, .16 + t * .84)) * (1 - t * .12) if i < 5 else .012; x = L * t; y0 = -droop * t ** 1.7 + .1 * math.sin(t * 3); jag = .82 + .3 * (i % 2)
        v += [(x, y0 - w2 * .42, -w2 * jag), (x, y0, 0), (x, y0 - w2 * .42, w2 * jag)]; c += [c0 + (c1 - c0) * (t * .75 + .25), c0 + (c1 - c0) * t * .6, c0 + (c1 - c0) * (t * .75 + .25)]
        if i: k = i * 3; f += [(k - 3, k - 2, k), (k - 2, k + 1, k), (k - 2, k - 1, k + 1), (k - 1, k + 2, k + 1)]
    return Part(v, f, c)
def pine():
    P = [lathe([[.17, -.1], [.12, .5], [.06, 1.8], [.01, 2.9]], hexc('#6d4a33'), 9)]
    for l in range(11):
        t = l / 10; n = round(12 - t * 7); L = 1.12 * (1 - t) ** .8 + .17; yy = .6 + t * 2.72
        for j in range(n): P.append(bough(L * rng.uniform(.88, 1.1), L * .3, L * rng.uniform(.38, .5), hexc('#256a4a'), mix(hexc('#4bab68'), hexc('#8bd183'), rng.random())).move(0, yy + rng.uniform(-.05, .05), 0, ry=(j + (l % 2) * .5) / n * TAU + rng.uniform(-.1, .1)))
    P.append(lathe([[.1, 3.12], [.06, 3.4], [.004, 3.72]], hexc('#8fd68c'), 6)); return normals(join(P))
tree = pine(); tree_at = [[-6.7, -2.6, 1.05], [-5.3, -4.7, 1.3], [-6.9, .9, .82], [6.5, -2.6, 1.12], [5.2, -5.0, 1.35], [7.3, -.3, .74], [-5.6, 4.5, .52], [.4, -6.6, 1.2]]; tree_at = [[x, ground(x, z) - .05, z, k, rng.uniform(0, TAU), 0] for x, z, k in tree_at]

# ── Drobnosti: trs trávy, tři květiny a listová růžice ──
def blade(L, w, bend, a, x, z, c0, c1):
    d = np.array([math.cos(a), 0, math.sin(a)]); s = np.array([-d[2], 0, d[0]]) * w; o = np.array([x, 0, z]); v = [o - s, o + s, o + d * bend * .3 + (0, L * .55, 0) - s * .72, o + d * bend * .3 + (0, L * .55, 0) + s * .72, o + d * bend + (0, L, 0)]; return Part(v, [(0, 2, 1), (1, 2, 3), (2, 4, 3)], [c0, c0, (c0 + c1) / 2, (c0 + c1) / 2, c1])
r2 = np.random.default_rng(2); up = lambda p: (setattr(p, 'n', np.tile([0., 1., 0.], (len(p.v), 1)) * 1.), p)[1]
tuft = up(join([blade(r2.uniform(.26, .52), .03, r2.uniform(.06, .2), a := i * 2.4, math.cos(a * 1.7) * .09, math.sin(a * 1.7) * .09, np.full(3, .58), np.full(3, 1.)) for i in range(8)]))
def flower(kind):
    st = hexc('#4f9a4e'); P = [tube([[0, 0, 0], [.02, .2, 0], [.0, .42, .02]], .013, st, 3), blade(.2, .035, .14, 1.2, 0, 0, st, hexc('#7cc060')), blade(.17, .032, .13, 4.1, 0, 0, st, hexc('#7cc060'))]
    if kind == 'kopretina':
        for i in range(10): a = i / 10 * TAU; d = np.array([math.cos(a), 0, math.sin(a)]); s = np.array([-d[2], 0, d[0]]) * .042; o = np.array([0, .44, .02]); P.append(Part([o + d * .04, o + d * .13 + s + (0, .015, 0), o + d * .13 - s + (0, .015, 0), o + d * .2 + (0, .0, 0)], [(0, 1, 2), (1, 3, 2)], (1, 1, 1)))
        P.append(lathe([[.055, .435], [.05, .47], [.004, .485]], hexc('#ffc531'), 8).move(0, 0, .02))
    elif kind == 'mak':
        for i in range(5): a = i / 5 * TAU; d = np.array([math.cos(a), 0, math.sin(a)]); s = np.array([-d[2], 0, d[0]]) * .1; o = np.array([0, .41, .02]); P.append(Part([o, o + d * .1 + s + (0, .07, 0), o + d * .1 - s + (0, .07, 0), o + d * .15 + s * .7 + (0, .16, 0), o + d * .15 - s * .7 + (0, .16, 0)], [(0, 1, 2), (1, 3, 2), (2, 3, 4)], [hexc('#8e1c22')] + [hexc('#e8402f')] * 2 + [hexc('#ff7a55')] * 2))
        P.append(lathe([[.03, .42], [.035, .47], [.004, .5]], hexc('#2c2433'), 6).move(0, 0, .02))
    else:
        for i in range(9): a = i * 2.4; k = 1 - i / 13; P.append(lathe([[.004, -.045], [.045, 0], [.004, .05]], mix(hexc('#6a6be0'), hexc('#c0a2ff'), i / 9), 5).move(math.cos(a) * .045 * k, .28 + i * .035, math.sin(a) * .045 * k, k=k))
    return normals(join(P))
kinds = ['kopretina', 'mak', 'levandule']; flowers = [flower(k) for k in kinds]
def leaf(L, w, a, lift): return bough(L, w, 0, hexc('#2f7a48'), hexc('#86cf6a')).tint(lambda v, c: c).move(0, 0, 0, rz=lift).move(0, .02, 0, ry=a)
rosette = [leaf(r2.uniform(.5, .75), .13, i * 2.4, r2.uniform(.45, 1.0)) for i in range(9)]
for p in rosette: x = np.hypot(p.v[:, 0], p.v[:, 2]); p.v[:, 1] -= x ** 2 * .55
rosette = normals(join(rosette))

# ── Školní potřeby ──
def crayon(c, h=1.5):
    c = hexc(c); d = c * .72; pts = [(.2, 0, c), (.2, .2, c), (.225, .22, d), (.225, .3, d), (.225, .301, mix(c, 1, .25)), (.225, h - .3, mix(c, 1, .25)), (.225, h - .299, d), (.225, h - .2, d), (.2, h - .18, c), (.2, h, c), (.12, h + .16, c), (.105, h + .17, c * .9), (.07, h + .34, c), (.02, h + .37, c)]
    p = lathe([q[:2] for q in pts], c, 14); p.c[:len(pts) * 14] = np.repeat([q[2] for q in pts], 14, 0); return p
stuff = []; fence = [(-7.0, 2.4, '#e8453c'), (-6.75, 3.0, '#f58a1f'), (-6.4, 3.55, '#f7c62f'), (-5.95, 4.05, '#58b84c'), (-4.75, 5.05, '#2f8fe0'), (-4.2, 5.4, '#7a55d8'), (-3.6, 5.7, '#e85a9c'), (6.6, -.9, '#2fb3a4'), (6.85, -1.5, '#f7c62f'), (6.2, 4.5, '#e8453c'), (5.75, 5.0, '#2f8fe0'), (5.2, 5.45, '#58b84c')]
for i, (x, z, c) in enumerate(fence): stuff.append(crayon(c, rng.uniform(1.0, 1.35)).move(rx=rng.uniform(-.09, .09), rz=rng.uniform(-.09, .09), ry=i).move(x, ground(x, z) - .18, z))
def digits(txt, size, color):
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = txt; cu.size = size; cu.align_x = 'CENTER'; cu.resolution_u = 2; o = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(o); m = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bm = bmesh.new(); bm.from_mesh(m); bmesh.ops.triangulate(bm, faces=bm.faces); bmesh.ops.dissolve_limit(bm, angle_limit=.09, verts=bm.verts, edges=bm.edges); return from_bm(bm, color).move(rx=-PI / 2)
def pier():
    L, W = 7.0, 1.5; wood = hexc('#f0bf55'); P = [box(L, .16, W, wood, .035, 1).tint(lambda v, c: c * (.93 + .1 * fbm(v * (.5, 1, 6), 1.2, 3, 2)[:, None])), box(L - .1, .02, .16, hexc('#d99a35'), 0).move(0, .085, W / 2 - .1)]
    for i in range(33): h = .42 if i % 5 == 0 else .24; P.append(box(.035, .012, h, hexc('#4a3220'), 0).move(-L / 2 + .28 + i * .2, .087, -W / 2 + .04 + h / 2))
    for i in range(1, 7): P.append(digits(str(i), .34, hexc('#4a3220')).move(-L / 2 + .28 + i, .088, -W / 2 + .78))
    for i, x in enumerate((-1.1, 1.0, 3.1)):
        for s in (-1, 1): c = hexc(['#e8453c', '#2f8fe0', '#58b84c'][i]); p = lathe([(.17, -1.7), (.17, .5), (.182, .501), (.182, .66), (.165, .661), (.165, .78), (.12, .84)], c, 6); k = p.v[:, 1]; p.c = np.where(k[:, None] > .6605, hexc('#f39a9a'), np.where(k[:, None] > .5005, hexc('#cfd6e2'), c)); P.append(p.move(x, 0, s * (W / 2 + .1), rx=s * .05))
    return join(P)
PIER = dict(x=9.7, y=.62, z=3.45, ry=-.2); stuff.append(pier().move(**PIER))
def eraser():
    def slab(w, c): return box(w, .62, 1.0, hexc(c), .13, 3)
    p = join([slab(1.3, '#f2808c').move(-.62), slab(.86, '#5b86d6').move(.44), box(1.0, .66, 1.05, hexc('#fbf6ea'), .06, 1).move(-.05), box(.18, .67, 1.06, hexc('#e8453c'), .06, 1).move(-.4), box(.18, .67, 1.06, hexc('#2f6fd0'), .06, 1).move(.3)]); p.v[:, 0] += p.v[:, 1] * .42; return p
stuff.append(eraser().move(ry=.45, rx=.05).move(2.3, ground(2.3, 4.7) + .26, 4.7))
def sharpener():
    m = hexc('#c4ccd8'); P = [(-.62, .41), (-.3, .39), (-.12, .3), (.12, .3), (.3, .39), (.62, .33)]; v = [(x, y0, s * z) for y0 in (-.39, .39) for s in (1, -1) for x, z in P]; f = []
    for a in range(5): f += [(a, a + 1, 12 + a), (a + 1, 13 + a, 12 + a), (6 + a, 18 + a, 7 + a), (7 + a, 18 + a, 19 + a), (12 + a, 13 + a, 18 + a), (13 + a, 19 + a, 18 + a), (a, 6 + a, a + 1), (a + 1, 6 + a, 7 + a)]
    f += [(0, 12, 6), (6, 12, 18), (5, 11, 17), (11, 23, 17)]; p = Part(v, f, m); rim = lathe([(.33, -.01), (.33, .03), (.26, .035), (.25, -.02)], hexc('#eef2f8'), 22).move(rz=PI / 2).move(-.61, -.01, 0); hole = lathe([(.25, 0), (.25, .032), (.1, .034), (.02, .034)], hexc('#1a1c26'), 18).move(rz=PI / 2).move(-.61, -.01, 0); blade_ = box(1.05, .035, .5, hexc('#e9eef6'), .01, 1).move(.02, .42, .06, rx=.12); screw = lathe([(.1, 0), (.1, .05), (.07, .075)], hexc('#8d95a6'), 10).move(.05, .43, .05); return join([p, rim, hole, blade_, screw])
stuff.append(sharpener().move(k=1.15).move(ry=.85, rx=.04).move(-2.5, ground(-2.5, 4.6) + .4, 4.6))
def shaving(c, turns=1.7, seed=1):
    r = np.random.default_rng(seed); n = 30; v, col, f = [], [], []
    for i in range(n): a = i / (n - 1) * turns * TAU * .5; wv = .05 * math.sin(i * 1.9); ro = .5 + .05 * math.sin(i * 2.3); v += [(math.cos(a) * .13, .2 + i * .004, math.sin(a) * .13), (math.cos(a) * ro * .8, .1 + wv + i * .005, math.sin(a) * ro * .8), (math.cos(a) * ro, .05 + wv * 1.6 + i * .006, math.sin(a) * ro)]; col += [hexc('#d9a868'), hexc('#f0cd98'), hexc(c)]
    for i in range(n - 1):
        for j in range(2): a, b = i * 3 + j, i * 3 + 3 + j; f += [(a, a + 1, b), (b, a + 1, b + 1)]
    p = Part(v, f, col); m = Part(p.v - (0, .008, 0), p.f[:, ::-1], p.c * .85); return join([p, m])
for x, z, c, s in [(-3.7, 4.3, '#e8453c', 1), (-3.2, 5.25, '#f7c62f', 2), (-1.75, 5.3, '#2f8fe0', 3), (-3.95, 3.45, '#58b84c', 4)]: stuff.append(shaving(c, 1.5 + s * .12, s).move(rx=rng.uniform(-.35, .35), rz=rng.uniform(-.3, .3), ry=s * 1.7).move(x, ground(x, z) + .1, z))
stuff = normals(weld(join(stuff)), 38)

# ── Tužka: šestihran se zaoblenou špičkou a vlnkou, kde barva přechází ve dřevo ──
def pencil():
    ys = np.concatenate([[0, .05, .12, .2, .3], np.linspace(.38, 1.35, 16), [1.6, 3.2, 5.4, 6.9, 6.92, 7.0, 7.02, 7.1, 7.12, 7.24, 7.26, 7.4, 7.42, 7.44, 7.8, 7.95, 8.0]]); q = 36; v, c, f = [], [], []; yel, dark, wood, lead, met, pink = map(hexc, ('#ffb91f', '#e8860f', '#efcb94', '#2a3050', '#ccd4e2', '#f28b8b'))
    for y0 in ys:
        for j in range(q):
            a = j / q * TAU; hx = .345 / math.cos((a % (PI / 3)) - PI / 6) * .955; cone = .02 + y0 * .31; r = min(hx, cone); col = (yel if int(a / (PI / 3) + 1e-6) % 2 else mix(yel, dark, .35)) if hx <= cone else (lead if y0 < .33 else wood)
            if 6.45 < y0 < 6.95: col = hexc('#c8331f')
            if y0 > 6.91: r = .36 + (.018 if int(round(y0 * 50)) % 6 < 2 else 0); col = met
            if y0 > 7.43: r = .335 * (1 if y0 < 7.9 else .93 if y0 < 7.98 else .78); col = pink
            v.append((math.cos(a) * r, y0, math.sin(a) * r)); c.append(col)
    for i in range(len(ys) - 1):
        for j in range(q): A, B = i * q + j, i * q + (j + 1) % q; f += [(A, A + q, B), (B, A + q, B + q)]
    v.append((0, 8.01, 0)); c.append(pink); n = len(v) - 1; k = (len(ys) - 1) * q; f += [(n, k + (j + 1) % q, k + j) for j in range(q)]; return normals(Part(v, f, c), 24)
pen = pencil()

# ── Papírová loďka ──
def boat():
    w = hexc('#fffaf0'); s = hexc('#d9e4f2'); A, B = (-1.75, .82, 0), (1.75, .82, 0); k1, k2 = (-1.0, -.12, 0), (1.0, -.12, 0); m1, m2 = (0, .5, .62), (0, .5, -.62); T = (0, 1.28, 0); P = []
    def tri(*q, c=w): P.append(Part(q, [(0, 1, 2)], c)); P.append(Part([q[0], q[2], q[1]], [(0, 1, 2)], c * .93))
    for m, sg in ((m1, 1), (m2, -1)): tri(A, k1, m, c=s); tri(k1, k2, m); tri(k2, B, m, c=s); tri((-.85, .5, sg * .3), (.85, .5, sg * .3), T, c=w if sg > 0 else s)
    P.append(tube([[0, 1.2, 0], [0, 1.9, 0]], .025, hexc('#8a5a34'), 5)); tri((0, 1.88, 0), (0, 1.52, 0), (.52, 1.7, .06), c=hexc('#e8453c')); return normals(join(P), 5)
ship = boat()

# ── Rozmístění trávy a květin ──
def free(x, z, m=.0): return path_d(np.array(x), np.array(z)) > .62 + m and math.hypot(x - 2.3, z - 4.7) > 1.15 + m and math.hypot(x + 2.6, z - 4.6) > .85 + m and not (abs(x) < 6.1 and -1.35 < z < -.2) and all(math.hypot(x - t[0], z - t[2]) > .3 * t[3] for t in tree_at)
green, blooms, rosettes = [], [[], [], []], []
for i in range(9000):
    if len(green) >= 1700: break
    a = rng.uniform(0, TAU); e = math.sqrt(rng.random()) * R * .84; x, z = math.cos(a) * e, math.sin(a) * e
    if z < -3.2 and rng.random() < .75: continue  # za sešitem není vidět
    yy, q0, w0, m1, m2 = (float(k[0]) for k in height(np.array([x]), np.array([z])))
    if q0 > .8 + m2 * .03 or yy < 1.12 or not free(x, z): continue
    green.append([x, yy - .03, z, rng.uniform(.7, 1.35) * (1.25 if abs(z + .1) < .5 else 1), rng.uniform(0, TAU), smooth(-.4, .5, m1 + m2 * .5)])
patch = [(-4.9, 1.6, 0), (-1.6, 2.6, 2), (3.9, 1.4, 1), (.9, 5.9, 0), (-.4, 3.9, 1), (4.6, 4.5, 2), (-5.6, 3.1, 2), (5.6, .6, 0), (-3.4, 1.2, 1)]
for cx, cz, kd in patch:
    for _ in range(15):
        x, z = cx + rng.normal() * .62, cz + rng.normal() * .5; yy, q0 = (float(k[0]) for k in height(np.array([x]), np.array([z]))[:2]); k = kd if rng.random() < .8 else int(rng.integers(3))
        if q0 < .8 and yy > 1.1 and free(x, z, .05): blooms[k].append([x, yy - .03, z, rng.uniform(.95, 1.6), rng.uniform(0, TAU), 1])
for x in np.linspace(-5.9, 5.9, 15): z = -.1 + rng.uniform(-.1, .25); rosettes.append([x + rng.uniform(-.25, .25), ground(x, z) - .05, z, rng.uniform(.7, 1.15), rng.uniform(0, TAU), 1])
for x, z in [(-6.1, 1.9), (6.3, .3), (1.2, 5.3), (-1.4, 4.2), (3.4, 5.4), (-4.4, 4.2)]: rosettes.append([x, ground(x, z) - .04, z, rng.uniform(.6, .9), rng.uniform(0, TAU), 1])

# ── Stínění koutů ──
def placed(p, rows): return [p.copy().move(k=k, ry=ry, rx=t).move(x, y0, z) for x, y0, z, k, ry, t in rows]
book = box(12.2, 9.2, .8, (1, 1, 1), 0).move(rx=-.12).move(0, 6.4, -.7); cone = lathe([(.95, .5), (.6, 1.6), (.05, 3.4)], (1, 1, 1), 9)
solid = [Part(land.v, land.f, land.c), Part(stuff.v, stuff.f, stuff.c), book] + sum([placed(Part(r.v, r.f, r.c), rows) for r, rows in zip(rocks, rock_at)], []) + placed(cone, tree_at); L = Light(solid, 64)
ao = {'land':L.at(land.v, land.n) ** 1.15, 'stuff':L.at(stuff.v, stuff.n, 1.6) ** 1.1}
own = lambda p, far, k=1.: Light([p], 48).at(p.v, p.n, far) ** k
ao['tree'] = own(tree, .7, .9); ao['pen'] = None; ao['ship'] = own(ship, .6)
for i, (r, rows) in enumerate(zip(rocks, rock_at)):  # u skal rozhoduje, jak hluboko sedí v zemi
    ao[f'rock{i}'] = own(r, .8) * (.45 + .55 * smooth(-.75, .1, r.v[:, 1]))
for rows in (green, rosettes, *blooms):
    if rows: t = np.array([r[:3] for r in rows]) + (0, .12, 0); d = L.at(t, np.tile([0., 1., 0.], (len(t), 1)), 2.6); [r.append(float(x)) for r, x in zip(rows, d)]
for rows in (tree_at, *rock_at): [r.append(1.) for r in rows]
lo, hi = [-13, -2, -13, 0, 0, -.3, 0], [13, 6, 13, 2, 6.3, 1.1, 1.05]; put = lambda rows: spread(rows, lo, hi)
data = {'land':pack(land, ao['land']), 'stuff':pack(stuff, ao['stuff']), 'rocks':[pack(r, ao[f'rock{i}']) for i, r in enumerate(rocks)], 'rockAt':[put(r) for r in rock_at], 'tree':pack(tree, ao['tree']), 'treeAt':put(tree_at), 'pen':pack(pen), 'ship':pack(ship, ao['ship']), 'tuft':pack(tuft), 'tuftAt':put(green), 'flowers':[pack(f) for f in flowers], 'flowerAt':[put(b) for b in blooms], 'leaf':pack(rosette), 'leafAt':put(rosettes), 'pier':PIER}
for k, p in dict(land=land, stuff=stuff, skala0=rocks[0], skala1=rocks[1], strom=tree, tuzka=pen, lodka=ship, trs=tuft, ruzice=rosette, **{k:f for k, f in zip(kinds, flowers)}).items(): print(f'{k}: {len(p.v)} bodů, {len(p.f)} trojúhelníků')
print('trsů', len(green), 'květin', [len(b) for b in blooms], 'skal', [len(r) for r in rock_at]); save('sesit', data, 'Ostrov Živého sešitu z Blenderu.')
