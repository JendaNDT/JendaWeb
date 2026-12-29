#!/usr/bin/env python3
"""Maják na konci cesty: kamenný základ, věž s ochozem, domek strážce s taškami, molo s loďkou, sítěmi a bójkami."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from veci import *

I = Isle('majak', 7.4, 71, 1.5, .1, .7, cove=(1.8, .5), path=[[[-1.2, 6.4], [-1.0, 4.6], [-.2, 2.6], [0, 1.4]], [[-.2, 2.6], [1.4, 1.6], [2.5, .7]]], grass=('#86c25c', '#4f9650', '#bfe07e'), sand=('#efd9a6', '#dcbb7e', '#ab8759')); U = I.rng.uniform; rng = I.rng; Y = I.y; y0 = 1.5 + .6 * math.tan(.1) - .15; top = y0 + 9.4; TZ = -.6; tw = []; add = tw.append
W, RD, IR, WD, DW = map(hexc, ('#fbf3e2', '#d9402b', '#3d4654', '#b07a48', '#74492a')); R = lambda y: 1.64 - .0767 * (y - .3)
# věž: omítka s pruhy, lehce ošlehaná, římsy a okna
n = 40; ys = np.concatenate([[.3 + b * 1.5 + t for t in (.001, .35, .75, 1.15, 1.499)] for b in range(6)]); a = np.arange(n) / n * TAU; v, c, f = [], [], []
for i, y in enumerate(ys): b = i // 5; r = R(y); p = np.column_stack([np.cos(a) * r, 0 * a + y, np.sin(a) * r]); v += list(p); q = fbm(p * (1.4, .5, 1.4), 1.6, 3, 2); col = RD if b % 2 else W; c += list(mix(col * .86, np.clip(col * 1.04, 0, 1), smooth(-.45, .25, q)) * (1 - .12 * smooth(.35, 0, y % 1.5))[..., None] if False else mix(col * .84, np.clip(col * 1.04, 0, 1), smooth(-.5, .2, q)))
for i in range(len(ys) - 1):
    for j in range(n): A, B = i * n + j, i * n + (j + 1) % n; f += [(A, A + n, B), (B, A + n, B + n)]
add(Part(v, f, c)); [add(lathe([(R(.3 + b * 1.5) + .0, .27 + b * 1.5), (R(.3 + b * 1.5) + .05, .3 + b * 1.5), (R(.3 + b * 1.5), .33 + b * 1.5)], W * .92, 36)) for b in range(1, 6)]
def pane(y, w, h): z = R(y); return join([box(w + .2, h + .2, .16, W * .95, .03, 1).move(0, y, z), box(w + .34, .1, .3, hexc('#c9bfae'), .02, 1).move(0, y - h / 2 - .12, z + .04), lathe([(w / 2 + .1, 0), (w / 2 + .1, .16), (.001, .16)], W * .95, 16).move(rx=PI / 2).move(0, y + h / 2 + .02, z - .08)])
add(pane(4.2, .4, .66)); add(pane(7, .34, .56)); add(lathe([(R(9.3), 9.2), (1.12, 9.34), (1.34, 9.42), (1.6, 9.46), (1.64, 9.52), (1.64, 9.62), (.7, 9.63)], IR, 36))
for i in range(12): t = i / 12 * TAU; add(box(.12, .34, .34, IR * 1.25, .02, 1).move(0, 9.26, 1.14).move(ry=t)); add(rod((math.cos(t) * 1.55, 9.6, math.sin(t) * 1.55), (math.cos(t) * 1.55, 10.5, math.sin(t) * 1.55), .032, W, 5)); add(orb(.055, W, n=6, m=4).move(math.cos(t) * 1.55, 10.52, math.sin(t) * 1.55))
an = np.linspace(0, TAU, 37); [add(tube(np.column_stack([np.cos(an) * 1.55, 0 * an + y, np.sin(an) * 1.55]), r, W, 5)) for y, r in ((10.45, .035), (10.15, .022), (9.87, .022))]
add(lathe([(.94, 9.6), (.94, 9.86), (.88, 9.9), (.8, 9.9)], RD, 24)); [add(rod((math.cos(t) * .84, 9.88, math.sin(t) * .84), (math.cos(t) * .84, 11.26, math.sin(t) * .84), .04, IR, 5)) for t in np.arange(8) / 8 * TAU]; [add(tube(np.column_stack([np.cos(an) * .84, 0 * an + y, np.sin(an) * .84]), .025, IR, 4)) for y in (10.34, 10.8)]
add(lathe([(.7, 11.2), (1.16, 11.22), (1.2, 11.3), (1.1, 11.38), (.92, 11.72), (.58, 12.02), (.2, 12.18), (.14, 12.2), (.14, 12.36), (.001, 12.4)], RD, 28)); [add(tube(bow([[math.cos(t) * 1.12, 11.38, math.sin(t) * 1.12], [math.cos(t) * .94, 11.74, math.sin(t) * .94], [math.cos(t) * .6, 12.04, math.sin(t) * .6], [math.cos(t) * .18, 12.2, math.sin(t) * .18]], 8), .028, RD * .75, 4)) for t in np.arange(8) / 8 * TAU]; add(orb(.17, hexc('#f0c060'), n=12, m=8).move(0, 12.48, 0)); add(rod((0, 12.5, 0), (0, 13.3, 0), .025, IR, 5)); add(join([rod((-.34, 13.0, 0), (.34, 13.0, 0), .02, IR, 4), flat([(.2, -.1), (.46, 0), (.2, .1)], .03, hexc('#f0c060')).move(0, 13.0, -.015), rod((0, 13.0, -.26), (0, 13.0, .26), .02, IR, 4)]).move(ry=.5))
# dveře se schody
add(join([box(1.3, 1.95, .5, W * .95, .05, 1).move(0, .98, 1.55), lathe([(.65, 0), (.65, .5), (.001, .5)], W * .95, 20).move(rx=PI / 2).move(0, 1.95, 1.3), planks(.86, 1.62, .1, 5, '#3a7f98', '#2b6680', rng, 'y').move(0, .95, 1.8), lathe([(.43, 0), (.43, .06), (.001, .06)], hexc('#ffd27a'), 18).move(rx=PI / 2).move(0, 1.78, 1.8), *[box(.8, .06, .04, IR, .01, 1).move(0, y, 1.87) for y in (.45, 1.4)], orb(.05, hexc('#f0c060'), n=7, m=5).move(.3, .95, 1.88)])); [add(box(1.7 - j * .1, .2, .5, hexc('#b9b0a2') * (1 - j * .04), .04, 1).move(0, .12 - j * .16, 2.0 + j * .4)) for j in range(3)]
for p in tw: I.add(p.move(0, y0, TZ))
I.solid.append(lathe([(1.7, 0), (.95, 9.3), (1.6, 9.5), (1.1, 11.4), (.01, 12.3)], W, 12).move(0, y0, TZ)); I.keep.append((0, TZ, 2.5))
for lv in range(2):
    m = 15
    for j in range(m):
        t = (j + lv * .5) / m * TAU
        if abs((t - PI / 2 + PI) % TAU - PI) > .5: r = 2.0 - lv * .18; I.block(math.cos(t) * r, y0 - .06 + lv * .36, TZ + math.sin(t) * r, TAU * r / m * .97, .38, .6, 0, PI / 2 - t, 0)
# domek strážce
hx, hz = 3.2, -1.1; hy = Y(hx, hz) - .1; HS = [box(2.7, 1.8, 2.1, W, .03, 1).tint(lambda v, c: mix(c * .86, c, smooth(-.9, -.2, v[:, 1]))).move(0, .9, 0), box(2.84, .3, 2.24, hexc('#a89f94'), .04, 1).move(0, .08, 0), roof(3.1, 2.6, 1.25, '#d5502f', rng, .24, 6).move(0, 1.72, 0)]
for s in (-1, 1): HS.append(flat([(-1.05, 0), (1.05, 0), (0, 1.12)], .08, W).move(ry=PI / 2).move(s * 1.31 - .04, 1.78, 0))
HS += [box(.42, 1.1, .42, hexc('#a8624a'), .03, 1).move(.8, 2.75, -.35), box(.52, .1, .52, hexc('#7d4536'), .02, 1).move(.8, 3.3, -.35), cyl(.1, .1, .2, hexc('#c9784f'), 8, 3.34).move(.8, 0, -.35), box(.8, 1.3, .08, W, .02, 1).move(-.65, .72, 1.06), planks(.64, 1.18, .1, 4, '#3a7f98', '#2b6680', rng, 'y').move(-.65, .68, 1.09), orb(.045, hexc('#f0c060'), n=7, m=5).move(-.42, .68, 1.17), box(1.0, .12, .5, hexc('#b9b0a2'), .03, 1).move(-.65, .06, 1.3)]
HS += [box(.78, .72, .05, W, .015, 1).move(.55, .95, 1.045), box(.62, .025, .06, W, 0).move(.55, .95, 1.08), box(.025, .56, .06, W, 0).move(.55, .95, 1.08), *[box(.26, .74, .05, hexc('#3a7f98'), .012, 1).move(.55 + s * .53, .95, 1.06) for s in (-1, 1)], box(.86, .16, .2, WD, .02, 1).move(.55, .5, 1.14), *[orb(.075, hexc(c), n=6, m=5).move(.24 + i * .155, .62, 1.16) for i, c in enumerate(('#ff6f7f', '#ffd166', '#ff8fb8', '#ffffff', '#ff6f7f'))], join([lathe([(.24, -.06), (.31, 0), (.24, .06), (.18, 0), (.24, -.06)], hexc('#ff6a2a'), 18), *[lathe([(.24, -.066), (.316, 0), (.24, .066)], W, 4).move(k=1) for _ in ()]]).move(rx=PI / 2).move(-.02, 1.35, 1.1), lantern(1.0).move(-1.2, 1.0, 1.12)]
I.add(join(HS).move(hx, hy, hz)); I.keep.append((hx, hz, 1.9)); I.solid.append(box(2.7, 2.4, 2.1, W, 0).move(hx, hy + 1.2, hz))
an_ = join([rod((0, 0, 0), (0, 1.35, 0), .07, IR, 7), tube(bow([[-.62, .42, 0], [-.42, .1, 0], [0, 0, 0], [.42, .1, 0], [.62, .42, 0]], 13), .07, IR, 7), rod((-.36, 1.1, 0), (.36, 1.1, 0), .05, IR, 6), *[spike((s * .6, .36, 0), (s * .3, 1, 0), .3, .1, (0, 0, 0), IR, 6, 3) for s in (-1, 1)], tube(np.array([[math.cos(t) * .13, 1.47 + math.sin(t) * .13, 0] for t in np.linspace(0, TAU, 13)]), .035, IR, 5)]); ax, az = 4.55, .75; I.add(an_.move(rx=-.35, ry=-.5).move(ax, Y(ax, az) - .02, az)); I.keep.append((ax, az, .6))
# molo, lampy, loďka, sudy, bójky a stočené lano
for i in range(20): z = 5.0 + i * .325; I.add(box(1.6 + U(-.06, .06), .1, .295, mix(hexc('#c39a68'), hexc('#8f6b47'), U()), .015, 1).move(ry=U(-.02, .02)).move(-1.2 + U(-.03, .03), .64 + U(-.008, .008), z))
for s in (-1, 1): I.add(box(.14, .16, 6.4, DW, .02, 1).move(-1.2 + s * .62, .5, 8.1))
for z in (5.5, 7.4, 9.3, 11.1):
    for s in (-1, 1): h = 1.35 if z in (7.4, 11.1) else .95; I.add(cyl(.12, .1, h + 1.3, mix(DW, WD, .2), 9, -1.3).move(-1.2 + s * .78, 0, z), lathe([(.1, h), (.02, h + .06)], WD, 9).move(-1.2 + s * .78, 0, z), lathe([(.125, .82), (.14, .87), (.125, .92)], hexc('#e8dcc0'), 9).move(-1.2 + s * .78, 0, z))
for s in (-1, 1): I.add(tube(bow([[-1.2 + s * .78, 1.2, 7.4], [-1.2 + s * .8, .84, 9.3], [-1.2 + s * .78, 1.2, 11.1]], 16), .035, hexc('#e8dcc0'), 5)); I.add(lantern(1.25).move(-1.2 + s * .78, 1.38, 11.1))
I.keep += [(-1.2, z, .9) for z in (4.8, 5.6)]; ro = np.linspace(0, 4 * TAU, 70); I.add(tube(np.column_stack([-1.55 + np.cos(ro) * (.3 - ro * .006), .73 + ro * .006, 10.1 + np.sin(ro) * (.3 - ro * .006)]), .035, hexc('#e8dcc0'), 5))
def float_(c): return join([orb(.24, hexc(c), n=14, m=9), lathe([(.241, -.05), (.25, 0), (.241, .05)], W, 14), cyl(.05, .05, .14, IR, 7, .2)])
for x, z, y, c in [(-1.75, 8.3, .92, '#ff7a2a'), (-1.6, 8.75, .92, '#ffd23c'), (-2.35, 5.0, None, '#ff7a2a'), (-2.0, 4.7, None, '#e2453a')]: I.add(float_(c).move(x, Y(x, z) + .2 if y is None else y, z)); y is None and I.keep.append((x, z, .3))
for x, z, k in [(-3.0, 4.35, .85), (-3.55, 3.85, .8), (4.9, -.4, .8)]: I.block(x, Y(x, z) - .02, z, k, k, k, kind='barrel')
for x, z, k, r, y in [(-3.9, 4.6, .62, .4, 0), (-3.85, 4.6, .5, .1, .6)]: I.block(x, Y(x, z) + k / 2 - .02 + y, z, k, k, k, ry=r, kind='crate')
def skiff():
    n = 13; m = 9; o, w = hexc('#2f7f9c'), W; v, c, f = [], [], []
    for side in (0, 1):
        for i in range(n):
            t = i / (n - 1) * 2 - 1; b = .62 * (1 - abs(t) ** 2.6 * (.62 if t < 0 else 1)) + .02; dp = .46 * (1 - .25 * t * t); sh = .1 * t * t
            for j in range(m): g = (j / (m - 1) * 2 - 1); ang_ = g * PI / 2; k = 1 - side * .1; v.append((math.sin(ang_) * b * k * (1 + .0 * t), -math.cos(ang_) * dp * k + .42 + sh * 1 + side * .02, t * 1.55 * (1 - side * .04))); c.append(mix(o, w, 1. if abs(g) > .8 else 0) if not side else mix(hexc('#c39a68'), hexc('#9a6f45'), (j % 2) * .6))
    for side in (0, 1):
        for i in range(n - 1):
            for j in range(m - 1): A = side * n * m + i * m + j; q = [(A, A + 1, A + m), (A + 1, A + m + 1, A + m)]; f += [t[::-1] for t in q] if not side else q
    P = [Part(v, f, c)]; rim = [np.array([[s * (.62 * (1 - abs(t) ** 2.6 * (.62 if t < 0 else 1)) + .02), .43 + .1 * t * t, t * 1.55] for t in np.linspace(-1, 1, 15)]) for s in (-1, 1)]; P += [tube(r, .04, DW, 6) for r in rim]; P += [box(1.1 - .16 * abs(i), .06, .26, WD, .02, 1).move(0, .3, i * .62) for i in (-1, 0, 1)] + [box(.62, .42, .06, w, .02, 1).move(0, .3, -1.52)]
    for s in (-1, 1): P += [rod((s * .3, .4, -1.0), (s * .2, .46, 1.0), .035, hexc('#d9b078'), 6), flat([(-.09, 0), (.09, 0), (.12, .55), (-.12, .55)], .03, RD).move(rx=PI / 2 - .03).move(s * .2, .47, .95)]
    return join(P)
SK = normals(weld(skiff()), 48)
# plot, lavička, cesta z kamenů, poštovní schránka
I.add(fence([(-4.6, 2.9), (-5.1, 1.4), (-5.1, -.4)], Y, rng, '#fffaf0', '#e6dfd0', .55), fence([(1.9, 3.9), (3.6, 3.3), (4.9, 2.1)], Y, rng, '#fffaf0', '#e6dfd0', .55))
bx, bz = 2.3, 2.6; I.add(join([*[box(1.3, .05, .12, WD, .015, 1).move(0, .4, (i - 1) * .14) for i in range(3)], *[box(1.3, .13, .04, WD, .015, 1).move(rx=-.15).move(0, .6 + i * .18, -.25 - i * .03) for i in range(2)], *[box(.08, .4, .42, DW, .015, 1).move(s * .52, .2, 0) for s in (-1, 1)], *[box(.07, .5, .05, DW, .01, 1).move(rx=-.15).move(s * .52, .62, -.27) for s in (-1, 1)]]).move(ry=-.25).move(bx, Y(bx, bz) - .02, bz)); I.keep.append((bx, bz, .75))
for i, (x, _, z) in enumerate(bow([[-1.15, 0, 4.6], [-.8, 0, 3.6], [-.1, 0, 2.5], [0, 0, 2.0]], 7)): I.block(x + U(-.1, .1), Y(x, z) + .03, z, U(.55, .75), .12, U(.34, .44), 0, U(-.3, .3), 0, .8)
for i, (x, _, z) in enumerate(bow([[.4, 0, 2.3], [1.4, 0, 1.6], [2.4, 0, .75]], 5)): I.block(x, Y(x, z) + .03, z, U(.45, .6), .12, U(.34, .44), 0, U(.2, .8), 0, .8)
mx, mz = -2.7, 3.2; og = hexc('#f97316'); I.add(join([box(.14, 1.2, .14, DW, .02, 1).move(0, .55, 0), box(.5, .08, .3, DW, .02, 1).move(0, 1.14, 0), box(.5, .3, .86, og, .03, 1).move(0, 1.33, 0), lathe([(.25, -.43), (.25, .43)], og, 20).move(rx=PI / 2).move(0, 1.48, 0), *[lathe([(.25, 0), (.25, .02), (.001, .02)], og * .85, 20).move(rx=PI / 2 * s).move(0, 1.48, s * .43) for s in (-1, 1)], box(.44, .34, .04, og * .85, .02, 1).move(0, 1.36, .43), box(.22, .05, .04, hexc('#3a1a08'), .01, 1).move(0, 1.5, .46), box(.04, .5, .05, W, .01, 1).move(.29, 1.6, -.1), box(.04, .16, .26, W, .01, 1).move(.29, 1.8, .02)]).move(k=1.2, ry=.3).move(mx, Y(mx, mz) - .05, mz)); I.keep.append((mx, mz, .5))
I.tree('pine', [(-4.4, -2.0, 1.15), (-3.0, -3.9, 1.3), (5.2, -3.0, 1.1), (-5.6, .4, .8), (2.0, -4.6, 1.2)]).tree('oak', [(5.6, 1.1, .7), (-.6, -4.9, 1.0)])
for b in [(-4.2, 1.9, .5), (4.4, 3.4, .45), (1.35, .85, .32), (5.2, .4, .4), (-2.4, .8, .42)]: I.bush(*b)
I.rocks(26, (.4, .95)).lawn(850, [(-3.6, .6, 0, 12), (3.6, 1.9, 1, 12), (.9, 3.7, 2, 10), (-1.9, 2.2, 1, 9), (3.3, .5, 0, 7), (-4.0, 3.4, 2, 6)], [(-1.75, 1.35, .5), (1.75, -2.4, .5), (4.6, 2.7, .45)], lim=.8)
I.save('Maják z Blenderu.', {'skiff':pack(SK, own(SK, .7))}, far=1.5)
