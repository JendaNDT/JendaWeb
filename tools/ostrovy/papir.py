#!/usr/bin/env python3
"""Paperlings: ostrov vystřižený z papíru. Vrstvy jako mapa, útesy z vlnité lepenky, skládané hory a stromy, nůžky a tužka."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from veci import *

I = Isle('papir', 9, 97, 1.15, .06, .8, cove=(1.6, .6)); U = I.rng.uniform; rng = I.rng; WH = hexc('#fffaf0')
# terén: vrstvy papíru s natrženým bílým okrajem
S = 88; ang = np.arange(S) / S * TAU; LAY = [(1.05, .14, '#c99e63'), (.985, .34, '#e0bc80'), (.915, .54, '#efd6a0'), (.835, .74, '#cfd98c'), (.75, .94, '#a3cc72'), (.655, 1.12, '#83b95e')]
def edge(i): q = LAY[i][0]; return 9 * shore(ang, 97) * (q + (.022 * np.sin(ang * (4 + i) + i * 2.3) + .012 * np.sin(ang * 11 + i)) * (i > 0) - (.05 * window(ang, 1.6, .7) * i * .35))
def top_y(x, z):
    a = math.atan2(z, x) % TAU; e = math.hypot(x, z); y = 0
    for i in range(len(LAY)): y = LAY[i][1] if e < np.interp(a, np.append(ang, TAU), np.append(edge(i), edge(i)[0])) else y
    return y
def sheet(i):
    e = edge(i); y = LAY[i][1]; c = hexc(LAY[i][2]); P = []; inner = 0 if i == len(LAY) - 1 else float(np.min(edge(i + 1) / e)) - .06; n = 3 if inner else 6; rag = np.array([noise.noise(Vector((math.cos(a) * 30, math.sin(a) * 30, i * 3.))) for a in ang])
    for w, (out, yy, col, th) in enumerate(((.1 + .06 * rag, y - .035, WH, .17), (0 * rag, y, c, .03))):
        v, k, f = [], [], []; rings = [max(inner, .001) + (1 - max(inner, .001)) * t for t in np.linspace(0, 1, n)] if w else [.9, 1.]
        for j, q in enumerate(rings): r = e * q + out * (j == len(rings) - 1); cu = (.035 * np.sin(ang * 7 + i * 1.7) + .03) * (j == len(rings) - 1); v += list(np.column_stack([np.cos(ang) * r, yy + cu, np.sin(ang) * r])); g = fbm(np.column_stack([np.cos(ang) * r, 0 * r, np.sin(ang) * r]), .5, 3, i); k += list(mix(col * .97, np.clip(col * 1.05, 0, 1), smooth(-.4, .4, g)))
        r = e + out; v += list(np.column_stack([np.cos(ang) * r, yy - th + 0 * r, np.sin(ang) * r])); k += list(np.tile(mix(col, WH, .5) if w else col * .93, (S, 1))); m = len(v) // S
        for j in range(m - 1):
            for s in range(S): a, b = j * S + s, j * S + (s + 1) % S; f += [(a, b, a + S), (b, b + S, a + S)]
        P.append(Part(v, f, k))
    return join(P)
I.land = normals(weld(join([sheet(i) for i in range(len(LAY))])), 40); I.y = top_y
# skládané hory v pozadí
def ridge(x0, x1, z, base, amp, n, col, snow, sd):
    r = np.random.default_rng(sd); xs = np.linspace(x0, x1, n * 2 + 1); xs[1:-1] += r.uniform(-.15, .15, n * 2 - 1); ys = [base + (amp * r.uniform(.55, 1.1) if i % 2 else r.uniform(-.2, .2)) for i in range(n * 2 + 1)]; c = hexc(col); P = []
    for i in range(1, n * 2, 2):
        a, p, b = (xs[i - 1], ys[i - 1]), (xs[i], ys[i]), (xs[i + 1], ys[i + 1]); d = .5
        for (q, s) in ((a, -1), (b, 1)):
            cc = np.clip(c * (1.1 if s < 0 else .86), 0, 1); v = [(q[0], .6, z), (p[0], .6, z + d), (p[0], p[1], z + .06), (q[0], q[1], z)]; f = [(0, 1, 2), (0, 2, 3)] if s < 0 else [(0, 2, 1), (0, 3, 2)]; P.append(Part(v, f, [cc * .82, cc * .82, cc, cc]))
            if snow: # bílá čepička s cik-cak okrajem
                P3 = np.array([p[0], p[1], z + .06]); A = np.array([q[0], q[1], z]); B = np.array([p[0], .6, z + d]); t0, t1 = .42, .42 * (p[1] - q[1]) / (p[1] - .6) * 1.25; u = [P3 + (A - P3) * t0, *[P3 + ((A - P3) * t0) * (1 - k) + ((B - P3) * t1) * k - np.array([0, (.22 if m % 2 else -.02), 0]) for m, k in enumerate((.2, .4, .6, .8))], P3 + (B - P3) * t1]; w = np.array([P3, *u]) + (0, .012, .035); P.append(Part(w, [((0, j + 1, j + 2) if s < 0 else (0, j + 2, j + 1)) for j in range(len(u) - 1)], np.clip(hexc('#ffffff') * (1 if s < 0 else .9), 0, 1)))
        back = [(a[0], .6, z - .03), (b[0], .6, z - .03), (b[0], b[1], z - .03), (p[0], p[1], z - .0), (a[0], a[1], z - .03)]; P.append(Part(back, [(0, 2, 1), (0, 3, 2), (0, 4, 3)], c * .8))
    return join(P)
I.add(ridge(-6.7, 6.7, -5.7, 4.0, 4.1, 4, '#a9c8e6', 1, 3), ridge(-7.2, 7.2, -4.9, 3.1, 2.9, 5, '#79add0', 1, 8), ridge(-7.4, 7.4, -4.0, 2.3, 1.7, 7, '#6db596', 0, 5), ridge(-7.6, 7.6, -3.1, 1.8, 1.1, 9, '#4f9c70', 0, 9)); I.solid.append(box(14, 3.4, .1, (1, 1, 1), 0).move(0, 2, -3.3))
# útesy z vlnité lepenky
def board(x0, x1, z0, z1, y, h, c, side):  # dva kryty a mezi nimi vlnka, zepředu a z boku
    w, d = x1 - x0, z1 - z0; cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; P = [box(w, .04, d, c, 0).move(cx, y + h - .02, cz), box(w, .04, d, c * .94, 0).move(cx, y + .02, cz), box(w - .16, h, d - .16, c * .7, 0).move(cx, y + h / 2, cz)]; m = 0
    def wave(L, k): t = np.linspace(0, L, k + 1); return t, y + h / 2 + (h / 2 - .045) * np.sin(t / L * k / 4 * TAU)
    for ax, L in ((0, w), (side, d)):
        t, yy = wave(L, max(8, round(L / .52) * 4)); n = len(t); q = (lambda o: np.column_stack([x0 + t, yy, 0 * t + z1 - o])) if ax == 0 else (lambda o: np.column_stack([0 * t + x1 - o, yy, z1 - t])) if ax == 1 else (lambda o: np.column_stack([0 * t + x0 + o, yy, z0 + t])); v = np.concatenate([q(0) + (0, .018, 0), q(0) - (0, .018, 0), q(.12) + (0, .018, 0)]); f = []
        for i in range(n - 1): f += [(i + n, i + n + 1, i), (i, i + n + 1, i + 1), (i, i + 1, i + 2 * n), (i + 1, i + 1 + 2 * n, i + 2 * n)]
        P.append(Part(v, f, np.clip(c * 1.28, 0, 1)))
    return join(P)
def cliff(x0, x1, top, side):
    P = []; n = round((top - .9) / .38); h = (top - .9) / n; cols = [hexc(c) for c in ('#c98a56', '#d9a26c', '#bd7d4b', '#e6b47e')]
    for i in range(n): o = U(-.13, .13, 3); P.append(board(x0 + o[0], x1 + o[1], -1.7, 1.38 + o[2] * .8, .9 + i * h, h * .97, cols[int(rng.integers(4))], side))
    g, g2 = hexc('#7cc05a'), hexc('#5fa648'); P.append(box(x1 - x0 + .34, .3, 3.4, g, .03, 1).move((x0 + x1) / 2, top + .15, -.14)); I.solid.append(box(x1 - x0, top - .9, 3.1, WH, 0).move((x0 + x1) / 2, top / 2 + .45, -.15)); I.keep.append(((x0 + x1) / 2, 0, 3.1))
    for a, b, L in ((g2, .0, .52), (g, .07, .34)):  # třepení přes hranu
        m = round((x1 - x0) / .32); xs = np.linspace(x0 - .2, x1 + .2, m + 1); pts = [(x0 - .2, top + .28), (x1 + .2, top + .28)]
        for j in range(m - 1, -1, -1): pts += [(xs[j + 1], top + .1), ((xs[j] + xs[j + 1]) / 2 + U(-.04, .04), top - L * U(.75, 1.15))]
        P.append(flat(pts[::-1], .035, a).move(0, 0, 1.56 + b)); mz = 9; zs = np.linspace(-1.7, 1.6, mz + 1); pz = [(-1.7, top + .28), (1.6, top + .28)]
        for j in range(mz - 1, -1, -1): pz += [(zs[j + 1], top + .1), ((zs[j] + zs[j + 1]) / 2, top - L * U(.75, 1.15))]
        P += [flat(pz[::-1], .035, a).move(ry=PI / 2 * s).move((x1 + .18 + b) if s > 0 else (x0 - .18 - b), 0, 0) if s < 0 else flat([(-x, y) for x, y in pz], .035, a).move(ry=PI / 2).move(x1 + .17 + b, 0, 0) for s in (-1, 1)]
    return join(P)
I.add(cliff(-6.8, -1.9, 3.7, 1), cliff(2, 7, 2.4, 2))
# most z nanukových dřívek, žebřík ze sirek
wd, mt = hexc('#eccb92'), hexc('#d8443a'); stick_ = lambda L, w: flat([(math.cos(a) * w + (L / 2 - w) * (1 if math.cos(a) > 0 else -1), math.sin(a) * w) for a in np.linspace(.01, TAU - .2, 12)], .07, wd)
def match(a, b): a, b = np.array(a, float), np.array(b, float); d = (b - a) / np.linalg.norm(b - a); return join([rod(a, b, .055, wd, 4), orb(.095, mt, (1, 1.35, 1), 8, 6).move(*(b + d * .02))])
for i in range(12): k = i / 11; I.add(stick_(1.95, .165).tint(lambda v, c: c * U(.88, 1.06)).move(ry=PI / 2, rx=0).move(-.035, 0, 0).move(rz=PI / 2 - .32 + (k - .5) * .62).move(-2 + k * 4.1, 3.98 - k * 1.29 - math.sin(k * PI) * .36, -.1))
for z in (-1.02, .82):
    I.add(tube(np.array([[-2.1 + k * 4.2, 4.86 - k * 1.28 - math.sin(k * PI) * .5, z] for k in np.linspace(0, 1, 22)]), .032, WH, 5)); [I.add(rod((-2.1 + k * 4.2, 3.95 - k * 1.29 - math.sin(k * PI) * .36, z), (-2.1 + k * 4.2, 4.88 - k * 1.28 - math.sin(k * PI) * .5, z), .024, WH, 4)) for k in np.linspace(.1, .9, 6)]; I.add(match((-2.12, 3.5, z), (-2.12, 5.0, z)), match((2.12, 2.3, z), (2.12, 3.75, z)))
for s in (-1, 1): I.add(match((-3.4 + s * .28, .92, 2.25), (-3.4 + s * .24, 4.3, 1.62)))
for i in range(8): k = (i + .7) / 8.6; I.add(rod((-3.72, .95 + k * 3.2, 2.25 - k * .6), (-3.08, .95 + k * 3.2, 2.25 - k * .6), .04, wd * .94, 4))
# domeček a stánek na startu
hx, hy, hz = 5.7, 2.7, -.7; cr, rd = hexc('#fff6e4'), hexc('#e8503a'); HS = [flat([(-.95, 0), (-.42, 0), (-.42, 1.3), (0, 1.6), (.42, 1.3), (.42, 0), (.95, 0), (.95, 2), (0, 3.1), (-.95, 2)], .1, cr).move(0, 0, .5), box(1.8, 2, 1.3, hexc('#e9d9bb'), 0).move(0, 1, -.16), flat([(-.62, 0), (-.5, 0), (-.5, 1.36), (0, 1.74), (.5, 1.36), (.5, 0), (.62, 0), (.62, 1.44), (0, 1.92), (-.62, 1.44)], .05, hexc('#c98f5c')).move(0, 0, .6)]
for s in (-1, 1):
    for i in range(6): t = (i + .5) / 6; [HS.append(tile(.37, .05, .34, mix(rd * .85, np.clip(rd * 1.12, 0, 1), U())).move(rx=.9).move(ry=s * PI / 2).move(s * (.02 + t * 1.2), 3.32 - t * 1.52, -.78 + j * .38)) for j in range(5)]
HS += [box(.05, .06, 2.0, WH, 0).move(0, 3.4, -.05), flat([(-1.3, 1.78), (0, 3.4), (1.3, 1.78), (1.16, 1.68), (0, 3.12), (-1.16, 1.68)][::-1], .07, WH).move(0, 0, .88), rod((0, 3.3, .02), (0, 4.6, .02), .03, WH, 5), disc(.2, .05, hexc('#ffcf78'), 14).move(rx=PI / 2).move(0, 2.3, .6), box(.3, .8, .3, hexc('#c98f5c'), 0).move(.62, 2.95, -.55)]; I.add(join(HS).move(hx, hy, hz))
ST = [box(2.1, .16, 1.6, hexc('#b5794a'), .02, 1), box(1.5, .62, .3, hexc('#c98f5c'), .02, 1).move(0, .38, .1), box(1.7, .06, .5, WH, .01, 1).move(0, .72, .12)] + [match((s * .92, .05, z), (s * .92, 1.9, z)) for s in (-1, 1) for z in (-.62,)] + [match((s * .92, .05, .6), (s * .92, 1.72, .6)) for s in (-1, 1)]; n = 8
for i in range(n):  # skládaná stříška
    x0, x1 = -1.25 + i * 2.5 / n, -1.25 + (i + 1) * 2.5 / n; xm = (x0 + x1) / 2; c = hexc('#ffb52e') if i % 2 else hexc('#fff6e4')
    for xa, xb, s in ((x0, xm, 1), (xm, x1, -1)): ya, yb = (0, .09) if s > 0 else (.09, 0); v = [(xa, 1.72 + ya, .95), (xb, 1.72 + yb, .95), (xb, 2.3 + yb, -.05), (xa, 2.3 + ya, -.05), (xa, 1.95 + ya, -1.0), (xb, 1.95 + yb, -1.0)]; f = [(0, 1, 2), (0, 2, 3), (3, 2, 5), (3, 5, 4)]; ST.append(Part(v + v, f + [(a + 6, c_ + 6, b + 6) for a, b, c_ in f], np.clip(c * (1.03 if s > 0 else .9), 0, 1)))
    ST.append(flat([(x0, 0), (xm, -.26), (x1, 0)], .03, c).move(0, 1.74, .94))
I.add(join(ST).move(-5.8, 4.08, -.5))
# stromy: skládané kužely a papírové koule
def pleat(r, y0, y1, n, c, c2):
    P = []
    for i in range(n):
        a0, a1, a2 = (i / n * TAU, (i + .5) / n * TAU, (i + 1) / n * TAU); q = lambda a, k: (math.cos(a) * r * k, y0 + (.0 if k > .9 else .07), math.sin(a) * r * k)
        P += [Part([q(a0, 1), q(a1, .76), (0, y1, 0)], [(0, 2, 1)], [c, c, c * 1.04]), Part([q(a1, .76), q(a2, 1), (0, y1, 0)], [(0, 2, 1)], [c2, c2, c2])]
    o = join(P); o.c = np.clip(o.c, 0, 1); return o
def ptree(c, c2): c, c2 = hexc(c), hexc(c2); return join([cyl(.1, .1, .75, hexc('#a8623a'), 8), pleat(1.0, .6, 1.9, 13, c, c2), pleat(.78, 1.35, 2.6, 12, np.clip(c * 1.05, 0, 1), c2), pleat(.54, 2.1, 3.35, 11, np.clip(c * 1.1, 0, 1), np.clip(c2 * 1.05, 0, 1)), orb(.09, hexc('#ffc23c'), n=6, m=4).move(0, 3.38, 0)])
def ball(c, c2):
    P = [cyl(.09, .08, 1.2, hexc('#a8623a'), 8)]; o = [(math.sin(t) * .85, 1.95 - math.cos(t) * .92) for t in np.linspace(0, PI, 9)]
    for i in range(8): p = flat([(0, 1.03), *o[1:-1], (0, 2.87)], .035, mix(hexc(c), hexc(c2), i % 2)); P.append(p.move(0, 0, -.017).move(ry=i / 8 * TAU))
    return join(P)
for i, (x, z, k) in enumerate([(-6.7, 3.4, 1.0), (-5.0, 4.9, .82), (4.4, 3.3, .8), (6.6, 3.2, 1.05), (-7.6, .4, .85), (7.8, -.6, .85), (1.0, -1.7, .8)]): c = [('#6fbf66', '#418f52'), ('#93cf62', '#5da447'), ('#58ac84', '#33806a')][i % 3]; I.add(ptree(*c).move(k=k, ry=U(0, 6)).move(x, top_y(x, z) - .02, z)); I.keep.append((x, z, .7)); I.solid.append(lathe([(.9, .6), (.02, 3.3)], WH, 7).move(k=k).move(x, top_y(x, z), z))
for x, z, k, c, c2 in [(5.5, 4.6, .8, '#ff9fb8', '#f4628a'), (-.6, 3.0, .72, '#ffc45a', '#f0902e'), (.1, .6, .7, '#a4dc6c', '#6cb84a')]: I.add(ball(c, c2).move(k=k, ry=U(0, 6)).move(x, top_y(x, z) - .02, z)); I.keep.append((x, z, .7))
# nůžky, tužka, větrníky, kuličky zmačkaného papíru, lodičky
def pencil():
    ye = hexc('#ffc02e'); a = np.arange(6) / 6 * TAU; P = [tube([[0, 0, 0], [3.2, 0, 0]], .17, ye, 6), lathe([(.17, 0), (.05, .42), (.05, .42)], hexc('#efcf9c'), 6).move(rz=-PI / 2).move(3.2, 0, 0), lathe([(.052, 0), (.002, .16)], hexc('#2b2f3a'), 6).move(rz=-PI / 2).move(3.61, 0, 0), lathe([(.18, 0), (.19, .06), (.18, .12), (.19, .18), (.18, .24)], hexc('#c8ced8'), 12).move(rz=PI / 2), lathe([(.17, 0), (.17, .2), (.1, .28), (.001, .29)], hexc('#ff8fa8'), 12).move(rz=PI / 2).move(-.24, 0, 0)]; return join(P)
I.add(pencil().move(ry=.32).move(-4.4, 1.12, 6.0)); I.keep += [(-4.0 + i * .7, 5.9 - i * .24, .4) for i in range(5)]
def scissors():
    st, og = hexc('#d5dce6'), hexc('#f97316'); P = []
    for s in (-1, 1): bl = join([flat([(0, -.12), (2.1, .0), (2.12, .03), (.1, .16), (-.3, .1), (-.3, -.1)], .05, st), rod((-.2, 0, .03), (-.85, -.18, .03), .085, og, 7), tube(np.array([[-1.42 + math.cos(t) * .62, -.36 + math.sin(t) * .38, .03] for t in np.linspace(0, TAU, 19)]), .1, og, 7)]); bl.v[:, 1] *= s; bl.f = bl.f if s > 0 else bl.f[:, ::-1]; P.append(bl.move(rz=s * .24).move(0, 0, .06 * (s > 0)))
    return join(P + [disc(.09, .14, hexc('#8a94a4'), 12).move(rx=PI / 2)])
I.add(scissors().move(rx=-PI / 2).move(ry=.5, k=1.15).move(2.5, 1.06, 4.9)); I.keep += [(1.4, 5.4, .8), (2.5, 4.9, .6), (3.7, 4.4, .6)]
for x, z, k, c in [(-1.9, 4.6, .9, '#ff6fae'), (.8, 3.7, .75, '#35b4f5'), (7.6, 1.7, .85, '#ffc52e'), (-7.2, 2.0, .7, '#b886ff')]:
    c = hexc(c); W = [rod((0, 0, 0), (0, 1.5, 0), .035, WH, 5), orb(.07, hexc('#ffc23c'), n=7, m=5).move(0, 1.5, .16)]
    for j in range(4): b = Part([(0, 0, .1), (.5, .02, .02), (.5, .5, .02), (.16, .3, .2)] * 2, [(0, 1, 3), (1, 2, 3), (4, 7, 5), (5, 7, 6)], [c, c, mix(c, WH, .6), mix(c, WH, .8)] * 2); W.append(b.move(rz=j * PI / 2 + .2).move(0, 1.5, .03))
    I.add(join(W).move(k=k, ry=U(-.4, .4)).move(x, top_y(x, z) - .02, z)); I.keep.append((x, z, .3))
for i in range(17): a = U(-.5, PI + .5) if i > 3 else [-.2, .5, 2.4, 3.2][i]; rr = 9 * float(shore(a, 97)) * U(.9, 1.06); k = U(.22, .5); p = rock(40 + i, WH, (1, .85, 1), 2, 11); p.c = np.tile(hexc(['#fffdf6', '#f4e6cc', '#e6eef6', '#fbdcb4'][i % 4]), (len(p.v), 1)); x, z = math.cos(a) * rr, math.sin(a) * rr; I.add(p.move(k=k, ry=U(0, 6), rx=U(0, 3)).move(x, max(.1, top_y(x, z)) + k * .5, z))
def boat(c):
    c = hexc(c); v = [(-1.2, .5, 0), (1.2, .5, 0), (-.62, 0, .1), (.62, 0, .1), (0, .42, .42), (-.62, 0, -.1), (.62, 0, -.1), (0, .42, -.42), (0, 1.15, 0), (-.55, .42, 0), (.55, .42, 0)]; f = [(0, 2, 4), (2, 3, 4), (3, 1, 4), (0, 7, 5), (5, 7, 6), (6, 7, 1), (9, 4, 8), (4, 10, 8), (9, 8, 7), (7, 8, 10), (2, 5, 3), (3, 5, 6), (0, 4, 9), (4, 1, 10), (0, 9, 7), (7, 10, 1), (0, 5, 2), (3, 6, 1)]; sh = [1, .95, 1, .9, .9, .9, 1.04, .92, .9, .8, .8, .8, .97, .97, .9, .9, .9, .9]; return join([Part([v[j] for j in t], [(0, 1, 2)], np.clip(c * k, 0, 1)) for t, k in zip(f, sh)])
I.add(boat('#ffffff').move(k=.95, ry=.5).move(-5.6, .02, 9.0), boat('#ffb0c4').move(k=.75, ry=-.7).move(5.4, .02, 9.3))
# trsy z papírových proužků a kytičky
def tuft_(sd): r = np.random.default_rng(sd); P = []; [P.append(Part([(-.05, 0, 0), (.05, 0, 0), (0, h_, b)], [(0, 1, 2)], [(.72, .72, .72)] * 2 + [(1, 1, 1)]).move(ry=r.uniform(0, 6)).move(r.uniform(-.12, .12), 0, r.uniform(-.12, .12))) for h_, b in zip(r.uniform(.24, .5, 7), r.uniform(.02, .2, 7))]; o = join(P); o.n = np.tile([0, .95, .3], (len(o.v), 1)); return o
def bloom(): P = [rod((0, 0, 0), (0, .42, 0), .018, hexc('#5fa648'), 3)]; [P.append(Part([(0, .42, .02), (-.09, .47, .14), (0, .45, .27), (.09, .47, .14)], [(0, 1, 2), (0, 2, 3)], [(.85, .85, .85), (1, 1, 1), (1, 1, 1), (1, 1, 1)]).move(ry=i * TAU / 6)) for i in range(6)]; P.append(orb(.06, hexc('#ffd23c'), n=6, m=4).move(0, .46, 0)); o = join(P); o.n = np.tile([0, .95, .3], (len(o.v), 1)); return o
G = [[], []]; kf = [(*k[:2], k[2]) for k in I.keep]
for i in range(9000):
    if len(G[0]) > 620: break
    a = U(0, TAU); e = math.sqrt(U()) * 7.6; x, z = math.cos(a) * e, math.sin(a) * e; y = top_y(x, z)
    if y < .7 or -1.95 < z < 1.75 and (-7.1 < x < -1.6 or 1.7 < x < 7.3) or z < -2.6 or not I.free(x, z): continue
    G[0].append([x, y - .01, z, U(.75, 1.35), U(0, TAU), U(), 1])
for x0, x1, t in ((-6.7, -2.2, 4.0), (2.3, 6.9, 2.7)): G[0] += [[U(x0, x1), t - .01, z, U(.6, 1.0), U(0, TAU), U(), 1] for z in np.concatenate([U(1.1, 1.45, 34), U(-1.7, -1.2, 26)])]
for cx, cz, n in ((-2.6, 5.4, 9), (4.8, 5.6, 8), (-6.0, 4.4, 7), (.4, 4.7, 7), (.2, 1.9, 8), (6.9, 2.3, 5)):
    for _ in range(n): x, z = cx + rng.normal() * .6, cz + rng.normal() * .4; (I.free(x, z) and top_y(x, z) > .7) and G[1].append([x, top_y(x, z) - .01, z, U(.8, 1.3), U(0, TAU), U(), 1])
# postavičky, slunce, mráčky, praporek
def man(a, b):
    a, b = hexc(a), hexc(b); P = [pleat(.5, .4, 1.62, 8, a, b), Part([(-.02, 1.28, .2), (-.23, .72, .4), (.02, .52, .5), (.25, .74, .4)], [(0, 1, 2), (0, 2, 3)], [WH, WH * .92, WH, WH * .86]), box(.48, .44, .42, hexc('#fff0da'), .06, 1).move(0, 1.5, .02), pleat(.6, 1.62, 2.44, 8, a, b), tube(np.array([[math.cos(t) * .23, 1.27, .02 + math.sin(t) * .21] for t in np.linspace(0, TAU, 11)]), .06, b, 5), flat([(-.07, 0), (.07, 0), (.1, -.46), (0, -.38), (-.1, -.46)][::-1], .025, b).move(rz=.22).move(.13, 1.27, .24)]
    P += [orb(.042, hexc('#2b2018'), (1, 1.4, .6), 6, 5).move(s * .1, 1.52, .235) for s in (-1, 1)] + [Part([(s * .12, 1.24, .1), (s * .74, .66, .24), (s * .34, .74, .2), (s * .7, .7, .1)], [(0, 1, 2), (0, 2, 1), (0, 1, 3), (0, 3, 1)], [b, a, b, a]) for s in (-1, 1)]; return normals(join(P), 18)
MEN = [man(a, b) for a, b in (('#ff7a1c', '#c94a08'), ('#35b4f5', '#0a6cae'), ('#ff6fae', '#c62368'), ('#a4dc38', '#5a8a12'), ('#ffc52e', '#c47c08'), ('#b886ff', '#7430d8'), ('#ff5a4a', '#b02418'))]
def rosette():
    n = 20; P = []; y0, y1 = hexc('#ffcf4a'), hexc('#f5a623')
    for i in range(n * 2): a, b = i / (n * 2) * TAU, (i + 1) / (n * 2) * TAU; z0, z1 = (.0, .22) if i % 2 else (.22, 0); r0, r1 = (1.62, 1.36) if i % 2 else (1.36, 1.62); q = lambda t, r, z: (math.cos(t) * r, math.sin(t) * r, z); v = [q(a, .3, .1), q(a, r0, z0), q(b, r1, z1), q(b, .3, .1)]; P.append(Part(v + v, [(0, 1, 2), (0, 2, 3), (4, 6, 5), (4, 7, 6)], y0 if i % 2 else y1))
    return normals(join([*P, disc(.55, .06, hexc('#ffe08a'), 24).move(rx=PI / 2).move(0, 0, .12), disc(.38, .06, hexc('#ffc23c'), 24).move(rx=PI / 2).move(0, 0, .18)]), 15)
def cloud(): o = lambda k, r: [(-1.6 * k, 0)] + [(cx + math.cos(t) * r_ * r, cy + math.sin(t) * r_ * r) for cx, cy, r_, t0, t1 in ((-1, .1, .55, PI, 1.3), (0, .35, .8, 2.5, .6), (1.05, .1, .55, 1.9, 0)) for t in np.linspace(t0, t1, 9)] + [(1.6 * k, 0)]; return normals(join([flat(o(1.04, 1.12)[::-1], .06, hexc('#cfe0f0')), flat(o(1, 1)[::-1], .07, hexc('#ffffff')).move(0, .02, .07), flat([(x * .62 - .35, y * .55) for x, y in o(1, 1)][::-1], .06, hexc('#eef5fb')).move(0, .04, .15)]), 30)
FL = normals(join([flat([(0, 0), (1.1, .3), (0, .6)], .04, hexc('#f97316')), flat([(0, .2), (.4, .3), (0, .4)], .055, WH)]), 30)
I.save('Paperlings z Blenderu.', {'tufts':[pack(tuft_(1)), pack(tuft_(7))] , 'bloom':pack(bloom()), 'tuftAt':spread(G[0], LO, HI), 'bloomAt':spread(G[1], LO, HI), 'man':pack(MEN[0]), 'manC':[pack(m)['c'] for m in MEN], 'sun':pack(rosette()), 'cloud':pack(cloud()), 'flag':pack(FL)}, far=1.6, sharp=24, crisp=True)
