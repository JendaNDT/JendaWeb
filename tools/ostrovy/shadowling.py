#!/usr/bin/env python3
"""Ostrov hry Shadowling: papírová zahrada s věží, obloukem, keři a postavičkami podle hry. Spuštění z kořene:
    python tools/ostrovy/shadowling.py
Opakované kusy (kvádry, tašky, listy, květy) jsou v datech jen jednou a k nim seznam míst.
"""
import sys, math
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from spolecne import *

R, SEED, H, PI = 9.2, 257, 1.7, math.pi; rng = np.random.default_rng(12); U = rng.uniform
AX, AZ, TX, TZ, LX, LZ = -3.1, -1.9, 4.1, -2.5, -5.9, 2.5  # oblouk, věž, lampa (stejná čísla používá web, viz ANCHOR)
COVE = 2.0; PATH = [[-3.9, 7.6], [-2.9, 5.6], [-1.5, 3.6], [-.4, 1.9], [1.4, .7], [3.4, -.2], [4.05, -.9]]; PATH2 = [[-1.5, 3.6], [-2.6, 1.2], [-3.1, -1.4]]

# ── Terén ──
def height(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); a = np.arctan2(z, x); q = np.hypot(x, z) / (R * shore(a, SEED)); P = np.stack([x, np.zeros_like(x), z], -1).reshape(-1, 3); n1 = fbm(P, .3, 3, 14).reshape(x.shape); n2 = fbm(P, 1.1, 3, 19).reshape(x.shape); top = H - z * .165 + n1 * .24
    for cx, cz, r in ((TX, TZ, 2.4), (AX, AZ, 2.9)): d = np.hypot(x - cx, z - cz); k = 1 - smooth(r * .7, r * 1.35, d); top = top * (1 - k) + (H - cz * .165) * k
    top = top - .07 * (1 - smooth(.3, .75, np.minimum(along(x, z, PATH), along(x, z, PATH2)))); beach = (1 - q) * R * .27 - np.maximum(0, q - 1) * 2.2; cliff = 1 - smooth(.83, .905, q + n2 * .03); cove = 1 - smooth(.5, 1.0, q); w = window(a, COVE, .62); m = cliff * (1 - w) + cove * w; return beach + (top - beach) * m, q, w, n1, n2
gx, gz, f = polar(R, SEED, np.concatenate([np.linspace(0, .7, 13)[1:], np.linspace(.73, 1.02, 20), np.linspace(1.06, 1.3, 5)])); y, q, w, n1, n2 = height(gx, gz); v = np.column_stack([gx, y, gz]); land = normals(Part(v, f, (1, 1, 1))); steep = 1 - land.n[:, 1]
rough = fbm(v * (1, 2.2, 1), 1.3, 4, 33); rim = (smooth(.16, .42, steep) * (1 - smooth(.97, 1.03, q)))[:, None]; aa = np.arctan2(gz, gx); land.v = land.v + np.column_stack([np.cos(aa), 0 * aa, np.sin(aa)]) * rim * rough[:, None] * .3; land = normals(land); steep = 1 - land.n[:, 1]
grass = mix(mix(hexc('#8cc35c'), hexc('#5a9c50'), smooth(-.35, .45, n1 + n2 * .5)), hexc('#b9d571'), smooth(.15, .6, n2) * .5); stone = mix(mix(hexc('#c4b6a2'), hexc('#8c8390'), smooth(-.3, .4, rough)), hexc('#dccbac'), smooth(.1, .5, np.sin(land.v[:, 1] * 7 + n1 * 6)) * .4); sand = mix(hexc('#efdcae'), hexc('#dcbf86'), smooth(-.4, .4, n2)); edge = .42 + .5 * w; on = smooth(edge, edge + .24, land.v[:, 1] + n2 * .16) * (1 - smooth(.18, .34, steep))
base = mix(mix(hexc('#ad8a5d'), sand, smooth(.05, .42, land.v[:, 1])), stone, smooth(.14, .3, steep) * smooth(.12, .5, land.v[:, 1])); pth = 1 - smooth(.42, .95, np.minimum(along(gx, gz, PATH), along(gx, gz, PATH2)) + n2 * .4); land.c = mix(mix(base, grass, on), mix(hexc('#d9c79c'), hexc('#bfa97c'), smooth(-.3, .3, n2)), pth * smooth(.6, 1, land.v[:, 1]) * .75)
def ground(x, z): return float(height(np.array([x]), np.array([z]))[0][0])
ay, ty, ly = ground(AX, AZ) - .05, ground(TX, TZ) - .05, ground(LX, LZ) - .05

# ── Kvádry: jeden tvar, stovky míst. Řádek = poloha, rozměry, sklon, natočení, náklon, odstín. ──
block = normals(weld(box(1, 1, 1, (1, 1, 1), .075, 1)), 50); block.c = np.clip(1 - .16 * smooth(.38, .5, np.abs(block.v)).sum(1)[:, None] / 2 * [1, 1, 1], 0, 1); B = []
def put(x, y, z, w, h, d, rx=0, ry=0, rz=0, t=None): B.append([x, y, z, w, h, d, rx, ry, rz, U() if t is None else t])
prof = lambda y: 1.72 - .4 * smooth(0, 1, y / 5.5)  # poloměr věže ve výšce
rows = 14; hh = 5.5 / rows
for i in range(rows):
    y0 = .28 + i * hh; r = prof(y0) - .1; n = max(13, round(TAU * r / .66))
    for j in range(n):
        a = (j + (i % 2) * .5) / n * TAU; back = abs((a - PI / 2 + PI) % TAU - PI)
        if back > 2.35 or (back < .3 and i < 4): continue  # vzadu není vidět, vpředu jsou dveře
        put(TX + math.cos(a) * r, ty + y0 + hh / 2, TZ + math.sin(a) * r, TAU * r / n * .97, hh * .95, .34, 0, PI / 2 - a, 0)
for k, (r, y0, h0, n) in enumerate([(1.86, 0, .32, 18), (1.52, 5.72, .22, 16), (1.76, 5.92, .2, 18)]):
    for j in range(n): a = (j + .5 * (k % 2)) / n * TAU; put(TX + math.cos(a) * (r - .16), ty + y0 + h0 / 2, TZ + math.sin(a) * (r - .16), TAU * r / n * .98, h0, .46, 0, PI / 2 - a, 0, .75 + U(0, .25))
for j in range(20): a = j / 20 * TAU; put(TX + math.cos(a) * 1.74, ty + 6.34, TZ + math.sin(a) * 1.74, .15, .46, .15, 0, PI / 2 - a, 0, .9)
for j in range(20): a = (j + .5) / 20 * TAU; put(TX + math.cos(a) * 1.74, ty + 6.62, TZ + math.sin(a) * 1.74, .56, .12, .26, 0, PI / 2 - a, 0, 1)
for j in range(8): a = (j + .5) / 8 * TAU; put(TX + math.cos(a) * 1.0, ty + 6.9, TZ + math.sin(a) * 1.0, .26, 1.5, .26, 0, PI / 2 - a, 0, .95)
for j in range(16): a = j / 16 * TAU; put(TX + math.cos(a) * 1.02, ty + 7.74, TZ + math.sin(a) * 1.02, .42, .24, .34, 0, PI / 2 - a, 0, .85)
top = 3.5  # oblouk: pilíře, klenáky a vlevo rozpadlá zeď
for s in (-1, 1):
    for i in range(7):
        yy = ay + .28 + i * .5
        if i % 2: put(AX + s * 2.25, yy, AZ, 1.14, .48, 1.2, ry=U(-.03, .03))
        else: put(AX + s * 2.25 - .29, yy, AZ, .55, .48, 1.24, ry=U(-.03, .03)); put(AX + s * 2.25 + .29, yy, AZ, .55, .48, 1.2, ry=U(-.03, .03))
    put(AX + s * 2.25, ay + 3.62, AZ, 1.36, .22, 1.4, t=.95); put(AX + s * 2.25, ay + .06, AZ, 1.44, .3, 1.5, t=.6)
for i in range(13): a = (i + .5) / 13 * PI; put(AX + math.cos(a) * 2.22, ay + 3.72 + math.sin(a) * 2.22, AZ, .92, .52, 1.14 + .1 * (i == 6), 0, 0, a, 1. if i == 6 else None)
for c, hgt in enumerate((5, 4, 2)):
    for i in range(hgt): put(AX - 3.35 - c * .78, ground(AX - 3.35 - c * .78, AZ) + .2 + i * .5, AZ - .1, .74, .48, .92, U(-.03, .03), U(-.06, .06), U(-.04, .04))
for x, z, k in ((-7.0, -.4, .8), (-5.2, .3, .6), (.3, -1.1, .55), (-6.3, .5, .5)): put(x, ground(x, z) + .16, z, .8 * k + .2, .5 * k + .1, .7 * k + .2, U(-.3, .3), U(0, 3), U(-.3, .3))
for i in range(46):  # zídka kolem zahrady
    a = .12 + i * .0385 * 1.0
    if window(a, COVE, .5) > .05: continue
    for lv in range(2):
        if lv and U() < .35: continue
        rr = R * shore(a + lv * .02, SEED) * .845; x, z = math.cos(a + lv * .02) * rr, math.sin(a + lv * .02) * rr; put(x, ground(x, z) + .1 + lv * .3, z, .5 + U(0, .08), .3, .5, U(-.05, .05), PI / 2 - a + U(-.08, .08), U(-.04, .04))
def flag(pts, n, wd):  # dlaždice na pěšince
    pts = np.array(pts, float); seg = np.linalg.norm(np.diff(pts, axis=0), axis=1); L = np.concatenate([[0], np.cumsum(seg)])
    for i in range(n):
        s = (i + .5) / n * L[-1]; k = min(np.searchsorted(L, s) - 1, len(seg) - 1); t = (s - L[k]) / seg[k]; p = pts[k] + (pts[k + 1] - pts[k]) * t; d = (pts[k + 1] - pts[k]) / seg[k]
        for e in ((-.28, .27) if i % 2 else (0,)): x, z = p[0] - d[1] * e * wd, p[1] + d[0] * e * wd; put(x, ground(x, z) + .03, z, (.5 if i % 2 else .95) * wd * .95, .14, L[-1] / n * .88, .165, math.atan2(d[0], d[1]) + U(-.1, .1), 0)
flag(PATH[1:], 22, 1.0); flag(PATH2, 11, .9)

# ── Střecha z tašek ──
tile = Part(*(lambda n: ([(math.cos(PI + i / n * PI) * .5, .05 * math.sin(i / n * PI), -math.sin(PI + i / n * PI) * .42) for i in range(n + 1)] + [(-.5, .0, -.75), (.5, .0, -.75)], [(n + 1, i, i + 1) for i in range(n // 2)] + [(n + 1, n // 2, n + 2)] + [(n + 2, i, i + 1) for i in range(n // 2, n)], (1, 1, 1)))(8)); tile.v[:, 2] *= -1; tile.f = tile.f[:, ::-1]; tile.v[:, 2] *= -1; tile = normals(tile); tile.n = np.tile([0., 1., 0.], (len(tile.v), 1)); T = []; slope = math.atan2(2.35, 1.72)
for i in range(10):
    t = i / 10; r = 1.78 * (1 - t) + .03; n = max(6, round(TAU * r / .42)); y0 = ty + 7.8 + t * 2.35
    for j in range(n): a = (j + (i % 2) * .5) / n * TAU; T.append([TX + math.cos(a) * r, y0, TZ + math.sin(a) * r, TAU * r / n * 1.12, 1, .46, slope, PI / 2 - a, 0, U()])

# ── Pevné kusy: jádro věže, dveře, rámy oken, sova, lampa, sloupek ──
S = []; core = [(1.6, -.4)] + [(prof(y0) - .2, y0) for y0 in np.linspace(0, 5.6, 7)] + [(1.3, 5.7), (1.62, 5.95), (1.72, 6.12), (.2, 6.13)]; S.append(lathe(core, hexc('#8f8578'), 28).move(TX, ty, TZ)); S.append(lathe([(1.76, 7.72), (1.8, 7.8), (.9, 9.02), (.03, 10.2)], hexc('#2f4a80'), 28).move(TX, ty, TZ)); gold, gold2 = hexc('#e9b23f'), hexc('#ffd978')
def arch_shape(w, h, n=10): return [(-w, 0), (w, 0), (w, h)] + [(math.cos(i / n * PI) * w, h + math.sin(i / n * PI) * w) for i in range(1, n)] + [(-w, h)]
def slab(pts, d, color, bev=.0):
    n = len(pts); v = [(x, y0, d) for x, y0 in pts] + [(x, y0, 0) for x, y0 in pts]; f = [(0, i, i + 1) for i in range(1, n - 1)]
    for i in range(n): j = (i + 1) % n; f += [(i, n + i, j), (j, n + i, n + j)]
    return Part(v, f, color)
S.append(slab(arch_shape(.66, .92), .3, hexc('#e6dcc8')).move(TX, ty + .2, TZ + 1.52)); S.append(slab(arch_shape(.48, .9), .1, hexc('#2f55a8')).move(TX, ty + .22, TZ + 1.8))
for e in (-.24, 0, .24): S.append(box(.03, 1.2, .03, hexc('#223f85'), 0).move(TX + e, ty + .85, TZ + 1.9))
S.append(lathe([(.2, 0), (.2, .05), (.02, .06)], gold, 18).move(rx=PI / 2).move(TX, ty + .95, TZ + 1.9)); S.append(lathe([(.13, 0), (.13, .03), (.02, .035)], hexc('#22387c'), 14).move(rx=PI / 2).move(TX - .045, ty + .97, TZ + 1.94)); WIN = [(2.1, 0.), (3.2, .06), (4.3, -.05), (5.15, .04)]
for y0, a in WIN:
    r = prof(y0 - .1) + .06; S.append(slab(arch_shape(.3, .42), .15, hexc('#e9dfca')).move(ry=a).move(TX + math.sin(a) * (r - .05), ty + y0 - .06, TZ + math.cos(a) * (r - .05)))
    for w3, h3, y3 in ((.03, .62, .31), (.4, .03, .3)): S.append(box(w3, h3, .03, hexc('#c9a36a'), 0).move(0, y3, 0).move(ry=a).move(TX + math.sin(a) * (r + .15), ty + y0, TZ + math.cos(a) * (r + .15)))
S.append(lathe([(.05, 10.1), (.05, 10.5), (.12, 10.52), (.12, 10.6), (.04, 10.66), (.04, 10.8)], gold, 10).move(TX, ty, TZ)); an = np.linspace(0, TAU, 25); S.append(tube(np.column_stack([np.cos(an) * .56, np.sin(an) * .56, an * 0]), .045, gold, 6).move(TX, ty + 11.36, TZ))
def owl():
    P = [lathe([(.16, 0), (.27, .1), (.31, .34), (.25, .56), (.29, .7), (.26, .9), (.1, 1.0), (.02, 1.02)], gold, 16)]
    for s in (-1, 1): P += [lathe([(.115, 0), (.115, .03), (.05, .035)], gold2, 14).move(rx=PI / 2).move(s * .115, .77, .25), lathe([(.045, 0), (.03, .03)], hexc('#5a3a14'), 8).move(rx=PI / 2).move(s * .115, .77, .285), spike((s * .16, .9, .02), (s * .5, 1, 0), .24, .07, (s * .04, 0, 0), gold, 6, 4), Part(*(lambda p: (p.v * (.45, 1, 1), p.f, p.c))(lathe([(.02, 0), (.15, .14), (.13, .4), (.02, .56)], hexc('#c98f2a'), 10))).move(rz=s * .16).move(s * .28, .08, 0)]
    P.append(spike((0, .72, .27), (0, -.6, 1), .11, .045, (0, -.03, 0), hexc('#8a5a1c'), 6, 3)); return join(P)
S.append(owl().move(k=1.15).move(TX + 1.22, ty + 6.68, TZ + 1.24, ry=.35)); S.append(tube(bow([[LX, ly - .1, LZ], [LX - .16, ly + 1.9, LZ], [LX - .02, ly + 3.5, LZ], [LX + .62, ly + 4.45, LZ], [LX + 1.3, ly + 4.5, LZ], [LX + 1.6, ly + 4.05, LZ]], 26), np.linspace(.12, .045, 26), hexc('#4a3a34'), 9)); S.append(tube(bow([[LX + 1.3, ly + 4.5, LZ], [LX + 1.62, ly + 4.62, LZ], [LX + 1.74, ly + 4.42, LZ], [LX + 1.6, ly + 4.34, LZ]], 12), .035, hexc('#4a3a34'), 6)); S.append(lathe([(.4, 0), (.38, .16), (.24, .22), (.14, .34)], hexc('#6b5a50'), 14).move(LX, ly - .02, LZ))
for i in range(7): S.append(tube([[AX, ay + top + 1.38 + i * .13, AZ + .02 * (i % 2)], [AX + .001, ay + top + 1.48 + i * .13, AZ]], .035 + .012 * (i % 2), hexc('#8a6a34'), 6))
stuff = normals(weld(join(S)), 40)

# ── Zavěšené Jádro úsvitu: mosazný ozubený kruh s úchyty ──
def ring():
    n = 72; v, f = [], []; br, dk = hexc('#c98f35'), hexc('#8a5c22'); c = []
    prof2 = [(1.17, -.12), (1.17, .12), (1.27, .17), (1.36, .12), (1.44, .12), (1.44, -.12), (1.36, -.12), (1.27, -.17)]
    for i in range(n):
        a = i / n * TAU; tooth = .07 if i % 4 < 2 else 0
        for r, z0 in prof2: rr = r + (tooth if r > 1.4 else 0); v.append((math.cos(a) * rr, math.sin(a) * rr, z0)); c.append(br if abs(z0) > .15 or r > 1.4 else dk if r < 1.2 else mix(br, gold2, .4))
    m = len(prof2)
    for i in range(n):
        for j in range(m): a, b, c0, d = i * m + j, i * m + (j + 1) % m, (i + 1) % n * m + j, (i + 1) % n * m + (j + 1) % m; f += [(a, c0, b), (b, c0, d)]
    P = [Part(v, f, c)]
    for a in (PI / 2, PI / 2 + TAU / 3, PI / 2 - TAU / 3): P += [box(.34, .42, .26, mix(br, dk, .3), .06, 1).move(rz=a - PI / 2).move(math.cos(a) * 1.55, math.sin(a) * 1.55, 0), lathe([(.09, 0), (.09, .05), (.04, .07)], gold2, 10).move(rx=PI / 2).move(math.cos(a) * 1.56, math.sin(a) * 1.56, .13)]
    for i in range(12):
        a = (i + .5) / 12 * TAU; P.append(lathe([(.05, 0), (.04, .04), (.01, .05)], gold2, 8).move(rx=PI / 2).move(math.cos(a) * 1.3, math.sin(a) * 1.3, .15))
    return normals(weld(join(P)), 36)
kruh = ring()

# ── Lampa v klobouku a stínová plošina ──
def fedora(k=1.):
    br, bd = hexc('#9a6b41'), hexc('#4c2f1f'); p = lathe([(.98, .02), (1.0, .06), (.86, .1), (.56, .1), (.54, .16), (.53, .3), (.5, .52), (.42, .66), (.2, .62), (.02, .56)], br, 30, lambda a: 1 + .07 * math.cos(2 * a)); yy = p.v[:, 1]; rr = np.hypot(p.v[:, 0], p.v[:, 2]); p.c = np.where(((yy > .14) & (yy < .33) & (rr < .62))[:, None], bd, mix(hexc('#865a34'), hexc('#b98452'), smooth(0, .6, yy))); u = join([p, lathe([(.97, .0), (.5, .07)], hexc('#6b4527'), 30)]); u.v[:, 1] += np.where(np.hypot(u.v[:, 0], u.v[:, 2]) > .7, .05 * np.cos(2 * np.arctan2(u.v[:, 2], u.v[:, 0])), 0); return u.move(k=k)
lamp = normals(join([fedora(.92), lathe([(.24, -.02), (.26, .04), (.2, .1)], hexc('#6a5230'), 16), tube([[0, .58, 0], [0, .92, 0]], .02, hexc('#4a3a34'), 5)]), 42)
def platform():
    p1, p2, p3 = hexc('#6d3f97'), hexc('#a06ccd'), hexc('#d9b8f2'); P = [box(1.7, .3, 1.2, p1, .1, 2).tint(lambda v, c: mix(c, p2, smooth(-.15, .15, v[:, 1]))), box(1.86, .11, 1.34, p2, .05, 2).move(0, .18, 0), box(1.3, .16, .9, hexc('#52307a'), .06, 1).move(0, -.2, 0), lathe([(.25, 0), (.25, .05), (.02, .055)], p3, 24).move(rx=PI / 2).move(0, -.02, .59), lathe([(.17, 0), (.17, .03), (.02, .032)], hexc('#fff6e6'), 20).move(rx=PI / 2).move(-.02, -.02, .635), lathe([(.15, 0), (.15, .03), (.02, .032)], p3, 20).move(rx=PI / 2).move(.06, .01, .65)]
    for s in (-1, 1): P += [lathe([(.06, 0), (.05, .04), (.01, .05)], p3, 8).move(rx=PI / 2).move(s * .66, -.02, .59), box(.08, .3, .06, p2, .02, 1).move(s * .45, -.0, .6)]
    return normals(weld(join(P)), 40)
plosina = platform()

# ── Shadowling a doplňky kamarádů (souřadnice hlavy: střed y = 2,02, poloměr 0,92) ──
ink = hexc('#0c0c14')
def ball(r, x, y0, z, k=(1, 1, 1), n=20, m=12): p = lathe([(math.sin(i / 12 * PI) * r + 1e-4, -math.cos(i / m * PI) * r) for i in range(m + 1)], ink, n); p.v = p.v * k + (x, y0, z); return p
def capsule(a, b, r0, r1): t = np.linspace(0, 1, 8)[:, None]; return tube(np.array(a) * (1 - t) + np.array(b) * t, r0 + (r1 - r0) * t[:, 0], ink, 12)
def limb(pts, r): p = np.array(pts, float); t = np.linspace(0, len(p) - 1, 14); q0 = np.column_stack([np.interp(t, np.arange(len(p)), p[:, i]) for i in range(3)]); k = np.array([.25, .5, .25]); q0[1:-1] = sum(k[i] * q0[i:len(q0) - 2 + i] for i in range(3)); return tube(q0, np.linspace(r[0], r[1], 14), ink, 10)
body = [ball(.92, 0, 2.02, 0, (1.03, .96, .98), 28), ball(.44, 0, 1.0, 0, (1, 1.2, .9)), ball(.36, 0, .78, 0, (1.1, .9, .95)), limb([(-.36, 1.22, .05), (-.72, 1.0, .12), (-.86, .66, .24)], (.1, .075)), ball(.115, -.87, .6, .26), limb([(.36, 1.24, .05), (.8, 1.34, .16), (1.02, 1.74, .3)], (.1, .075)), ball(.12, 1.04, 1.82, .32)]
for s in (-1, 1): body += [capsule((s * .2, .7, 0), (s * .25, .14, .02), .13, .1), ball(.17, s * .27, .11, .1, (1, .62, 1.5))]
body = normals(fuse(body, .036, 2100, ink, 8)); hv = body.v - (0, 2.0, 0); face = np.clip(hv[:, 2] / .9, 0, 1) ** 3 * (1 - smooth(.35, .95, np.hypot(hv[:, 0], hv[:, 1]))); body.c = mix(body.c, hexc('#4b4a58'), face * .85)
hair = []
for a, L, r, bx, by, tz in [(-1.42, 1.25, .2, -.34, .34, .1), (-1.0, 1.6, .25, -.42, .3, -.02), (-.5, 1.75, .27, -.42, -.05, .12), (.02, 1.6, .27, .3, .02, -.05), (.52, 1.7, .26, .5, -.06, .1), (1.0, 1.5, .24, .46, .22, -.02), (1.42, 1.15, .19, .32, .34, .08), (-.72, 1.2, .22, -.25, .1, -.5), (.75, 1.2, .22, .25, .1, -.5), (.05, 1.25, .22, .05, .1, -.62)]: d = (math.sin(a), math.cos(a), tz); hair.append(spike((math.sin(a) * .55, math.cos(a) * .5, tz * .75), d, L * 1.06, r * 1.12, (bx * 1.7, by * 1.5, tz * .4), ink, 8, 9))
hair = normals(join(hair))
def blossom(k=1., c0='#ff9db6', c1='#ffd6e0', cn='#ffcf4d'):
    v, c, f = [], [], []
    for i in range(5):
        a = i / 5 * TAU; b = len(v); d = np.array([math.cos(a), 0, math.sin(a)]); s = np.array([-d[2], 0, d[0]]); v += [d * .06, d * .3 + s * .19 + (0, .07, 0), d * .3 - s * .19 + (0, .07, 0), d * .47 + s * .13 + (0, .08, 0), d * .47 - s * .13 + (0, .08, 0), d * .42 + (0, .05, 0)]; c += [hexc(c0) * .85, hexc(c0), hexc(c0), hexc(c1), hexc(c1), hexc(c1)]; f += [(b, b + 1, b + 2), (b + 1, b + 3, b + 5), (b + 1, b + 5, b + 2), (b + 2, b + 5, b + 4)]
    return join([Part(np.array(v) * k, f, c), lathe([(.1, .0), (.09, .07), (.02, .1)], hexc(cn), 8).move(k=k)])
def toadstool():
    p = lathe([(.3, .0), (.98, .04), (1.05, .14), (.98, .42), (.7, .74), (.34, .9), (.02, .94)], hexc('#d8402f'), 28); p.c = mix(hexc('#a8261f'), hexc('#ee5a3c'), smooth(0, .8, p.v[:, 1])); p.c[:28] = hexc('#f4e6cf'); P = [p]
    for a, h0, r in [(.3, .5, .13), (1.3, .3, .11), (2.2, .62, .12), (3.3, .34, .13), (4.2, .6, .1), (5.2, .4, .14), (1.9, .84, .09), (5.0, .8, .1)]: rr = np.interp(h0, [.14, .42, .74, .9], [1.05, .98, .7, .34]); n = np.array([math.cos(a) * (.4 + rr * .6), .35 + h0 * .9, math.sin(a) * (.4 + rr * .6)]); n /= np.linalg.norm(n); s = ball(r, 0, 0, 0, (1, .4, 1), 9, 5); s.c[:] = hexc('#fff4e2'); m = np.array(Vector((0, 1, 0)).rotation_difference(Vector(n)).to_matrix()); s.v = s.v @ m.T + (math.cos(a) * rr, h0, math.sin(a) * rr); P.append(s)
    return join(P)
def beanie():
    p = lathe([(.93, 0), (1.0, .06), (1.0, .26), (.93, .3), (.92, .34), (.86, .62), (.62, .92), (.3, 1.06), (.02, 1.08)], hexc('#d8443c'), 28, lambda a: 1 + .02 * math.cos(14 * a)); p.c = np.where((p.v[:, 1] < .31)[:, None], hexc('#fff1dc'), mix(hexc('#b8302c'), hexc('#e8584a'), smooth(.3, 1, p.v[:, 1]))); b = ball(.24, 0, 1.2, 0, n=14); b.v += (b.v - (0, 1.2, 0)) * fbm(b.v, 6, 2, 1)[:, None] * .6; b.c[:] = hexc('#fff6e8'); return join([p, b])
def scarf():
    an = np.linspace(0, TAU, 33); t = tube(np.column_stack([np.cos(an) * .56, .03 * np.sin(an * 2), np.sin(an) * .52]), .17, hexc('#2fa7a0'), 10); t.c = np.where((np.floor(np.arctan2(t.v[:, 2], t.v[:, 0]) / TAU * 16) % 2 == 0)[:, None], hexc('#2fa7a0'), hexc('#e9f4e6')); tail = box(.26, .74, .1, hexc('#2fa7a0'), .04, 1).move(rz=.18).move(.32, -.42, .52); return join([t, tail, box(.27, .1, .11, hexc('#e9f4e6'), .02, 1).move(rz=.18).move(.36, -.62, .52)])
def boathat():
    w, s = hexc('#fffaf0'), hexc('#d5dfee'); P = []
    def tri(*q, c=w): P.append(Part(q, [(0, 1, 2)], c)); P.append(Part([q[0], q[2], q[1]], [(0, 1, 2)], c * .93))
    for sg in (1, -1): m = (0, .42, .56 * sg); A, B2, k1, k2 = (-1.25, .52, 0), (1.25, .52, 0), (-.78, 0, 0), (.78, 0, 0); tri(A, k1, m, c=s); tri(k1, k2, m); tri(k2, B2, m, c=s); tri((-.62, .38, sg * .24), (.62, .38, sg * .24), (0, 1.0, 0), c=w if sg > 0 else s)
    return join(P)
acc = {'kvet':normals(blossom(1.05).move(rx=1.1, rz=-.35).move(.56, 2.72, .5)), 'houba':normals(toadstool().move(rz=-.1).move(.04, 2.52, 0), 50), 'kulich':normals(beanie().move(rz=.1).move(0, 2.4, -.04), 40), 'klobouk':normals(fedora(1.12).move(rx=-.08).move(0, 2.72, 0), 42), 'sala':normals(scarf().move(0, 1.34, .02), 50), 'lod':normals(boathat().move(0, 2.74, 0), 5)}

# ── Rostliny ──
leaf = normals(leafy(5, 1, hexc('#8a8a8a'), hexc('#ffffff'))); flower = normals(blossom(1, '#f4f4f4', '#ffffff')); IV, FL = [], []
def stick(row, p, n, s, spin, t): n = np.array(n, float); n /= np.linalg.norm(n); ry = math.atan2(n[0], n[2]); rx = math.acos(np.clip(n[1], -1, 1)); row.append([*p, s, s, s, rx, ry, spin, t])  # y osa kusu míří ve směru n, spin otáčí kolem ní
def bush(x, z, r, hgt=1., pink=9):
    y0 = ground(x, z); c = np.array([x, y0 + r * .5 * hgt, z]); BU.append([x, y0 + r * .42 * hgt, z, r * .84, r * .78 * hgt, r * .84, 0, U(0, 6), 0, U()])
    for i in range(int(105 * r)):
        d = rng.normal(size=3); d[1] = abs(d[1]) * .95 - .2; d /= np.linalg.norm(d)
        if d[2] < -.45: continue  # zezadu není vidět
        stick(IV, c + d * r * (.86, .8 * hgt, .86) * U(.95, 1.1), d * .8 + rng.normal(size=3) * .28 + (0, .3, 0), U(.34, .52) * (.72 + r * .3), U(0, 6), np.clip(.15 + .7 * max(0, d[1]) + U(-.15, .3), 0, 1))
    for i in range(int(pink * r)): d = rng.normal(size=3); d[1] = abs(d[1]); d[2] = abs(d[2]) * 1.2 + .1; d /= np.linalg.norm(d); stick(FL, c + d * r * (1.0, .94 * hgt, 1.0), d, U(.36, .55), U(0, 6), U())
BU = []; lump = lathe([(math.sin(i / 9 * PI) + 1e-4, -math.cos(i / 9 * PI)) for i in range(10)], hexc('#3f7a48'), 16); lump.v *= (1 + fbm(lump.v, 1.8, 3, 7) * .16)[:, None]; lump.c = mix(hexc('#2c5f3d'), hexc('#5c9a52'), smooth(-.6, .9, lump.v[:, 1])); lump = normals(weld(lump))
for b in [(-7.1, .9, 1.05), (-6.9, -1.5, 1.25, 1.1), (1.0, -3.4, 1.15), (-.3, -2.6, .8), (6.9, -.4, 1.05), (7.2, 1.3, .8), (6.7, -2.4, 1.2, 1.15), (2.0, -2.2, .7), (-5.6, 5.2, .55, 1, 9), (7.0, 4.0, .6, 1, 9), (1.6, 6.5, .45, 1, 9)]: bush(*b)
for i in range(300):  # břečťan na oblouku
    if i < 165: a = U(.36, 1.06) * PI; e = 2.2 + U(-.3, .34); p = (AX + math.cos(a) * e, ay + 3.72 + math.sin(a) * e, AZ + (.64 if U() < .75 else U(-.5, .6))); n = (math.cos(a) * .5, math.sin(a) * .5 + .1, 1)
    else: s = -1 if i % 3 else 1; p = (AX + s * 2.25 + U(-.6, .6), ay + U(.3, 3.6) * (1 if s < 0 else .7), AZ + .68); n = (U(-.3, .3), .25, 1)
    stick(IV, p, n, U(.3, .52), U(0, 6), U(.15, 1))
    if i % 6 == 0: stick(FL, np.array(p) + (0, .03, .1), n, U(.32, .5), U(0, 6), U())
for i in range(170):  # popínavá růže na věži
    t = U() ** .8; s = 1 if i % 2 else -1; a = s * (.62 + .22 * math.sin(t * 7 + s) + U(-.13, .13)); y0 = .2 + t * (3.4 if s > 0 else 2.3); r = prof(y0) + .1; n = (math.sin(a), .25, math.cos(a)); p = (TX + math.sin(a) * r, ty + y0, TZ + math.cos(a) * r); stick(IV, p, n, U(.24, .4), U(0, 6), U(.2, 1))
    if i % 6 == 0: stick(FL, np.array(p) + np.array(n) * .07, n, U(.28, .44), U(0, 6), U())
def cypress():
    P = [lathe([(.12, -.1), (.1, .5)], hexc('#5a4334'), 8), lathe([(.2, .3), (.46, .9), (.5, 1.6), (.36, 2.9), (.12, 4.0), (.01, 4.3)], hexc('#1f4f3a'), 12)]
    for i in range(18):
        t = i / 17; n = round(13 - t * 7); r = .5 * math.sin(PI * (.16 + t * .8)) ** .8; 
        for j in range(n): a = (j + (i % 2) * .5) / n * TAU + U(-.12, .12); c1 = mix(hexc('#4a9d62'), hexc('#8fcf74'), U()); l = leafy(4, .66 * (1 - t * .25), hexc('#2b6748'), c1); l.move(rz=1.22 + U(-.08, .08)).move(r * .92, .42 + t * 3.65, 0).move(ry=-a); P.append(l)
    return normals(join(P))
tree = cypress(); tree_at = [[-7.0, -3.6, 1.2], [-5.4, -5.2, 1.45], [-1.0, -5.4, 1.5], [1.0, -6.1, 1.3], [7.3, -3.6, 1.25], [-8.0, -1.3, .9], [2.3, -4.6, 1.15], [8.1, -.6, .8]]; tree_at = [[x, ground(x, z) - .05, z, k, U(0, TAU), 0] for x, z, k in tree_at]
host = []
for i in range(17): a = i * 2.4; t = i / 16; k = 1.05 - t * .45; l = leafy(7, k, hexc('#2f7d48'), mix(hexc('#8ccb62'), hexc('#c4e88a'), t)); l.v[:, 2] *= 1.12; l.v[:, 1] -= l.v[:, 0] ** 2 * (.62 - t * .2); host.append(l.move(rz=.42 + t * .75 + U(-.06, .06)).move(ry=a))
host = normals(join(host)); host_at = [[x, ground(x, z) - .03, z, k, U(0, TAU), 1] for x, z, k in [(-4.9, 3.6, .95), (-6.6, 3.2, .8), (.6, 6.3, .55), (7.0, 2.4, .95), (5.9, -.6, .8), (-1.0, -.9, .85), (-5.0, -.7, .9), (2.4, .1, .75), (4.7, 5.9, .55), (-1.0, 2.0, .6)]]
def blade(L, w, bend, a, x, z): d = np.array([math.cos(a), 0, math.sin(a)]); s = np.array([-d[2], 0, d[0]]) * w; o = np.array([x, 0, z]); return Part([o - s, o + s, o + d * bend * .3 + (0, L * .55, 0) - s * .72, o + d * bend * .3 + (0, L * .55, 0) + s * .72, o + d * bend + (0, L, 0)], [(0, 2, 1), (1, 2, 3), (2, 4, 3)], [np.full(3, .58)] * 2 + [np.full(3, .8)] * 2 + [np.full(3, 1.)])
tuft = join([blade(U(.2, .42), .03, U(.05, .17), i * 2.4, math.cos(i * 4.1) * .09, math.sin(i * 4.1) * .09) for i in range(7)]); tuft.n = np.tile([0., 1., 0.], (len(tuft.v), 1)); green = []
for i in range(9000):
    if len(green) >= 1500: break
    a = U(0, TAU); e = math.sqrt(U()) * R * .85; x, z = math.cos(a) * e, math.sin(a) * e
    if z < -3 and U() < .8 or min(along(np.array(x), np.array(z), PATH), along(np.array(x), np.array(z), PATH2)) < .62 or math.hypot(x - TX, z - TZ) < 2 or abs(x - AX) < 3 and abs(z - AZ) < .8 or any(math.hypot(x - b[0], z - b[2]) < b[3] * .8 for b in BU): continue
    yy, q0, w0, m1, m2 = (float(k[0]) for k in height(np.array([x]), np.array([z])))
    if q0 < .82 and yy > .6 + .5 * w0: green.append([x, yy - .03, z, U(.7, 1.3), U(0, TAU), float(smooth(-.4, .5, m1 + m2 * .5))])
ROCK = normals(weld(rock(7, hexc('#a89c98'), (1, .8, .9), 3, 13)), 26); s0 = fbm(ROCK.v, 1.7, 4, 7); ROCK.c = mix(mix(hexc('#c2b6a6'), hexc('#8a8290'), smooth(-.35, .35, s0)), hexc('#8ec45f'), smooth(.55, .85, ROCK.n[:, 1] + s0 * .3) * smooth(.05, .45, ROCK.v[:, 1])); rock_at = []
for i in range(300):
    if len(rock_at) >= 24: break
    a = U(0, TAU); e = U(.88, .97)
    if window(a, COVE, .8) > .15: continue
    rr = R * shore(a, SEED) * e; x, z = math.cos(a) * rr, math.sin(a) * rr; k = U(.35, .85) * (1.2 if z < 0 else .85)
    if any(math.hypot(x - o[0], z - o[2]) < (k + o[3]) * .75 for o in rock_at): continue
    rock_at.append([x, ground(x, z) * .6 + .05, z, k, U(0, TAU), U(-.15, .15)])
for x, z, k in [(-9.4, 4.2, .4), (-8.4, 6.0, .28), (-1.2, 9.4, .34), (5.6, 8.4, .4), (9.9, 2.4, .45), (6.6, 7.9, .24)]: rock_at.append([x, max(ground(x, z), -.12) + k * .2, z, k, U(0, TAU), U(-.2, .2)])

# ── Stínění koutů ──
pil = lambda s: box(1.2, 3.8, 1.2, (1, 1, 1), 0).move(AX + s * 2.25, ay + 1.9, AZ); archring = join([box(.9, .5, 1.1, (1, 1, 1), 0).move(rz=(i + .5) / 9 * PI).move(AX + math.cos((i + .5) / 9 * PI) * 2.22, ay + 3.72 + math.sin((i + .5) / 9 * PI) * 2.22, AZ) for i in range(9)]); wall = box(2.4, 1.7, .9, (1, 1, 1), 0).move(AX - 4.0, ground(AX - 4, AZ) + .8, AZ - .1); tower = lathe([(1.72, -.2), (1.3, 5.6), (1.9, 6.0), (1.9, 6.2), (.4, 6.21), (.4, 7.7), (1.78, 7.72), (.05, 10.1)], (1, 1, 1), 20).move(TX, ty, TZ)
lumps = [Part(lump.v * b[3:6] * .95 + b[0:3], lump.f, (1, 1, 1)) for b in BU]; cones = [lathe([(.45, .4), (.5, 1.6), (.02, 4.2)], (1, 1, 1), 8).move(k=t[3]).move(*t[:3]) for t in tree_at]; L = Light([Part(land.v, land.f, land.c), pil(-1), pil(1), archring, wall, tower, *lumps, *cones], 56)
ao_land = L.at(land.v, land.n) ** 1.1; ao_stuff = Light([stuff, Part(land.v, land.f, land.c)], 48).at(stuff.v, stuff.n, 1.4); own = lambda p, far, k=1.: Light([p], 48).at(p.v, p.n, far) ** k
def light_rows(rows, up=None):
    a = np.array(rows, float); rx, ry = a[:, 6], a[:, 7]; n = np.column_stack([np.sin(rx) * np.sin(ry), np.cos(rx), np.sin(rx) * np.cos(ry)]) if up is None else np.column_stack([np.sin(ry) * .8, 0 * ry + .6, np.cos(ry) * .8]); return [r + [float(x)] for r, x in zip(rows, L.at(a[:, :3] + n * (.12 if up is None else a[:, 5:6] * .62 + .06), n, 2.2) ** .9)]
B, T, IV, FL = light_rows(B, 1), [r + [1.] for r in T], light_rows(IV), light_rows(FL); BU = [r + [1.] for r in BU]
for rows in (green, host_at): d = L.at(np.array([r[:3] for r in rows]) + (0, .12, 0), np.tile([0., 1., 0.], (len(rows), 1)), 2.4); [r.append(float(x)) for r, x in zip(rows, d)]
for rows in (tree_at, rock_at): [r.append(1.) for r in rows]
lo, hi = [-11, -1, -11, 0, 0, -.3, 0], [11, 14, 11, 2, 6.3, 1.1, 1.05]; pt = lambda rows: spread(rows, lo, hi); lo2, hi2 = [-11, -1, -11, 0, 0, 0, -.4, -3.2, -.2, 0, 0], [11, 14, 11, 2, 2, 2, 3.2, 6.4, 6.4, 1, 1.05]; bl = lambda rows: spread(rows, lo2, hi2)
data = {'land':pack(land, ao_land), 'stuff':pack(stuff, ao_stuff ** .9), 'block':pack(block), 'blockAt':bl(B), 'tile':pack(tile), 'tileAt':bl(T), 'ring':pack(kruh, own(kruh, .4)), 'lamp':pack(lamp, own(lamp, .6)), 'step':pack(plosina, own(plosina, .5)), 'body':pack(body), 'hair':pack(hair), 'acc':{k:pack(p, own(p, .6)) for k, p in acc.items()}, 'leaf':pack(leaf), 'leafAt':bl(IV), 'flower':pack(flower), 'flowerAt':bl(FL), 'bush':pack(lump), 'bushAt':bl(BU), 'tree':pack(tree, own(tree, .6, .9)), 'treeAt':pt(tree_at), 'host':pack(host, own(host, .5)), 'hostAt':pt(host_at), 'tuft':pack(tuft), 'tuftAt':pt(green), 'rock':pack(ROCK, own(ROCK, .8) * (.45 + .55 * smooth(-.75, .1, ROCK.v[:, 1]))), 'rockAt':pt(rock_at), 'at':{'ax':AX, 'ay':ay, 'az':AZ, 'tx':TX, 'ty':ty, 'tz':TZ, 'lx':LX + 1.6, 'ly':ly + 4.05, 'lz':LZ, 'win':[[TX + math.sin(a) * (prof(y0 - .1) + .17), ty + y0, TZ + math.cos(a) * (prof(y0 - .1) + .17), a] for y0, a in WIN], 'pals':[[x, ground(x, z) - .02, z] for x, z in [(.5, 3.2), (3.5, 4.0), (4.95, 2.9), (6.1, 4.3), (-2.7, 5.0), (2.0, 5.1)]] + [[TX - .75, ty + 6.13, TZ + 1.28], [AX + .3, ay + 6.2, AZ]]}}
for k, p in dict(land=land, stuff=stuff, kvadr=block, taska=tile, kruh=kruh, lampa=lamp, plosina=plosina, telo=body, vlasy=hair, list=leaf, kvet=flower, ker=lump, cypris=tree, hosta=host, trs=tuft, **{'doplněk ' + k:p for k, p in acc.items()}).items(): print(f'{k}: {len(p.v)} bodů, {len(p.f)} trojúhelníků')
print('kvádrů', len(B), 'tašek', len(T), 'listů', len(IV), 'květů', len(FL), 'trsů', len(green), 'skal', len(rock_at)); save('shadowling', data, 'Ostrov hry Shadowling z Blenderu.')
