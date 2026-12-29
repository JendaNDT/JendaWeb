#!/usr/bin/env python3
"""Škoda Racer: závodní ostrov s tribunou, stupni vítězů, balíky slámy, pneumatikami a motokárami."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from veci import *

H, T = 2.7, .27; I = Isle('trat', 10.2, 23, H, T, .82, cove=(2.5, .45), grass=('#6fb55c', '#3f8f52', '#9ccf66')); U = I.rng.uniform
pts = [[-6.6, 0, 1], [-5, 0, -3.8], [-.6, 1.1, -4.7], [2.2, 1.8, -1.8], [5.2, .7, -4], [6.8, 0, .4], [4.4, 0, 4.4], [.6, 0, 2.2], [-3, 0, 4.8]]; way = bow(pts[-2:] + pts + pts[:3], 13 * 10)[20:110]; I.keep += [(x, z, 1.75) for x, _, z in way[::2]]; ID = lambda p, x, z, y=0, **k: I.add(deck(p.move(**k).move(x, y, z), H, T))
RED, WH, NAVY, OR = '#e8392f', '#fbf6ec', '#2b3350', '#f97316'
# tribuna (v místních souřadnicích, web ji umístí stejně jako fanoušky)
def stand():
    P = []
    for r in range(4): P += [box(5.5, .36, .7, hexc('#e9ecf4' if r % 2 else '#cfd4e2'), .05, 1).move(0, .2 + r * .42, -r * .66), box(5.5, .05, .1, hexc(OR), 0).move(0, .39 + r * .42, .32 - r * .66)]
    for s in (-1, 1): P += [flat([(-.5, 0), (2.5, 0), (2.5, 1.9), (2.0, 1.9), (-.5, .5)], .12, hexc('#8f97ae')).move(ry=PI / 2).move(s * 2.8 - .06, 0, 0)] + [rod((s * 2.8, 0, z), (s * 2.8, h, z), .07, hexc('#7d859c'), 8) for z, h in ((.3, 3.1), (-2.4, 3.6))]
    for i in range(11): x = -2.75 + i * .55; k = hexc(OR if i % 2 else WH); P.append(box(.55, .09, 3.6, k, .02, 1).move(rx=.16).move(x, 3.42, -1.05)); P.append(lathe([(.001, -.02), (.27, 0), (.27, .05), (.001, .05)], k, 10).move(rx=PI / 2).move(x, 3.12, .75))
    P += [box(5.7, .5, .08, hexc(NAVY), .03, 1).move(0, .1, .42), text('RACER', .4, hexc('#ffffff'), .01).move(0, .1, .47)]; return normals(weld(join(P)), 52)
def podium():
    P = []
    for x, h, n, c in ((0, 1.0, '1', '#ffc93c'), (-1.0, .7, '2', '#d5dbe6'), (1.0, .5, '3', '#e09a5a')): P += [box(.96, h, .9, hexc(WH), .05, 1).move(x, h / 2, 0), box(1.0, .1, .96, hexc(c), .03, 1).move(x, h, 0), text(n, .5, hexc(NAVY), .015).move(x, h / 2, .46)]
    cup = lathe([(.16, 0), (.16, .06), (.05, .1), (.05, .22), (.18, .34), (.24, .6), (.21, .6), (.15, .38), (.01, .34)], hexc('#ffc93c'), 18); P += [cup.move(k=1.2).move(0, 1.05, 0)] + [tube(bow([[s * .26, 1.72, 0], [s * .45, 1.66, 0], [s * .4, 1.48, 0], [s * .22, 1.44, 0]], 8), .03, hexc('#ffc93c'), 6) for s in (-1, 1)]; return join(P)
ID(podium(), -2.7, .1, 0, ry=-.15, k=1.15)
def billboard(w, txt, c): return join([rod((s * w * .36, 0, 0), (s * w * .36, 1.0, 0), .06, hexc('#7d859c')) for s in (-1, 1)] + [box(w, .95, .12, hexc(WH), .04, 1).move(0, 1.35, 0), box(w - .16, .8, .14, hexc(c), .03, 1).move(0, 1.35, 0), text(txt, .46, hexc('#ffffff'), .012).move(0, 1.35, .08)])
ID(billboard(2.5, 'TURBO', RED), 2.3, -7.4, 0, ry=.05); ID(billboard(2.2, 'GO GO', '#2a86ff'), 7.9, -2.3, 0, ry=-.7); ID(billboard(2.0, 'START', OR), -7.6, -1.6, 0, ry=.8)
for x, z, r in [(8.0, 1.5, 1.5), (7.8, 2.6, 1.2), (6.5, 5.3, .7), (5.4, 6.0, .4), (-4.6, 6.1, -.3), (-5.9, 4.9, -.8), (-7.7, 2.6, -1.3), (.9, 4.1, .1), (1.9, 4.2, -.1), (-.6, 4.4, .3)]: ID(hay(I.rng), x, z, 0, ry=r)
ID(hay(I.rng), 1.4, 4.15, .62, ry=.15); ID(hay(I.rng), 7.95, 2.05, .62, ry=1.3)
def tyres(n, c): return join([tyre('#f3efe6' if (i + c) % 2 else '#262a35').move(U(-.02, .02), i * .23, U(-.02, .02)) for i in range(n)])
for i, (x, z, n) in enumerate([(3.7, .5, 4), (4.2, .75, 3), (3.9, 1.1, 2), (-4.2, -1.5, 4), (-3.75, -1.8, 3), (-6.4, -5.6, 3), (-6.0, -6.0, 4), (3.6, -5.6, 3)]): ID(tyres(n, i), x, z)
for x, z in [(-1.2, 1.2), (-.5, .7), (2.9, 1.9), (3.5, 2.5), (-4.4, .6), (-4.7, 1.4)]: ID(cone_mark(1.15), x, z)
def garage():
    P = [planks(2.4, 1.5, .12, 6, '#e8eaf2', '#cfd4e2', I.rng).move(0, .8, -.8)] + [planks(1.6, 1.5, .12, 6, '#e8eaf2', '#cfd4e2', I.rng).move(ry=PI / 2).move(s * 1.2, .8, 0) for s in (-1, 1)]; 
    for i in range(6): P.append(box(.45, .07, 2.0, hexc('#2a86ff' if i % 2 else WH), .02, 1).move(rx=.12).move(-1.12 + i * .45, 1.72, .05))
    P += [box(.8, .7, .5, hexc(RED), .05, 1).move(-.6, .4, -.4)] + [box(.7, .03, .03, hexc('#ffffff'), 0).move(-.6, .22 + i * .18, -.14) for i in range(3)] + [tyres(3, 0).move(.6, .02, -.4)]; return join(P)
ID(garage(), 4.6, -.6, 0, ry=.25, k=.95)
for x, z, c in [(-5.3, -6.4, RED), (-1.0, -7.4, '#2a86ff'), (6.7, -5.6, '#1fae54'), (-8.4, .5, '#ffb81c'), (8.8, .4, RED)]: ID(pennant(2.9, c), x, z)
for i in range(15): u = way[30 + i] if i < 15 else None; x, y, z = way[24 + i]; (y > .5) and I.add(deck(join([cyl(.2, .15, y + .45, hexc('#c4c8d8'), 10, -.5), box(.62, .14, .62, hexc('#8d93ab'), .03, 1).move(0, -.02, 0)]).move(x, 0, z), H, T))
I.tree('pine', [(-8.9, -2.6, 1.0), (-7.6, -5.2, 1.2), (8.9, -1.0, .95), (8.1, -4.9, 1.25), (4.2, -8.2, 1.1), (.4, -8.6, 1.25), (-3.6, -8.4, 1.1), (8.6, 4.0, .7), (-2.2, 8.0, .62)]).tree('oak', [(-8.7, 3.6, .8), (6.9, 6.6, .62), (6.2, -7.2, 1.0)])
for b in [(3.6, 7.3, .5), (-6.9, 6.0, .55), (9.0, 2.6, .5), (-9.0, -.9, .6)]: I.bush(*b)
I.rocks(26).lawn(900, [(-1.6, -1.4, 0, 12), (3.4, -.6, 1, 8), (1.6, 6.4, 1, 12), (-6.6, 4.4, 2, 8), (-2.4, 1.6, 2, 8), (2.6, 7.6, 0, 9)], [(2.9, 7.6, .5), (-1.4, 7.6, .5)], lim=.86)

# ── Motokára: lak je bílý (barvu dodá web), zvlášť jsou díly bez laku, přilba a kolo ──
def hull(pts, color):  # tělo z průřezů [z, šířka, dole, nahoře]
    rings = []; 
    for z, w, y0, y1 in pts: a = np.arange(14) / 14 * TAU; rings.append(np.column_stack([np.sign(np.cos(a)) * np.abs(np.cos(a)) ** .6 * w, (y0 + y1) / 2 + np.sign(np.sin(a)) * np.abs(np.sin(a)) ** .6 * (y1 - y0) / 2, 0 * a + z]))
    v = np.concatenate(rings + [np.array([[0, (pts[0][2] + pts[0][3]) / 2, pts[0][0]], [0, (pts[-1][2] + pts[-1][3]) / 2, pts[-1][0]]])]); f = []; m = len(pts)
    for i in range(m - 1):
        for j in range(14): A, B = i * 14 + j, i * 14 + (j + 1) % 14; f += [(A, B, A + 14), (B, B + 14, A + 14)]
    for j in range(14): f += [(m * 14, (j + 1) % 14, j), (m * 14 + 1, (m - 1) * 14 + j, (m - 1) * 14 + (j + 1) % 14)]
    return Part(v, f, color)
w1 = np.ones(3); paint = join([hull([(-.55, .3, .22, .4), (.3, .34, .22, .46), (.7, .32, .22, .52), (1.1, .22, .2, .44), (1.42, .1, .2, .32)], w1), *[hull([(-.72, .1, .2, .42), (-.4, .17, .18, .58), (.2, .15, .18, .5), (.42, .06, .2, .36)], w1).move(s * .5, 0, 0) for s in (-1, 1)], hull([(-.05, .52, .0, .05), (.05, .56, .0, .06), (.22, .52, .0, .05)], w1).move(0, .22, 1.28), box(1.2, .07, .36, w1, .03, 1).move(rx=-.14).move(0, 1.1, -.88), *[flat([(-.2, -.17), (.2, -.17), (.2, .14), (-.1, .2)], .04, w1).move(ry=PI / 2).move(s * .6 - .02, 1.12, -.88) for s in (-1, 1)]])
dk, gr = hexc('#232838'), hexc('#8b93aa'); parts = join([box(.8, .1, 2.0, dk, .04, 1).move(0, .2, .1), box(.64, .66, .16, dk, .07, 2).move(rx=-.12).move(0, .74, -.46), box(.56, .34, .46, gr, .05, 1).move(0, .54, -.78), *[box(.6, .03, .5, dk, 0).move(0, .42 + i * .08, -.78) for i in range(4)], *[rod((s * .42, .5, -.8), (s * .42, 1.08, -.88), .035, dk) for s in (-1, 1)], *[tube(bow([[s * .16, .5, -.95], [s * .24, .56, -1.1], [s * .24, .6, -1.26]], 6), .06, hexc('#cfd6e4'), 8) for s in (-1, 1)], tube(np.column_stack([np.cos(np.linspace(0, TAU, 15)) * .17, np.sin(np.linspace(0, TAU, 15)) * .17, np.zeros(15)]), .028, dk, 6).move(rx=-.85).move(0, .8, .36), rod((0, .55, .62), (0, .8, .37), .025, gr), lathe([(.02, 0), (.25, .02), (.27, .2), (.22, .42), (.1, .52)], hexc('#f6f3ec'), 16).move(0, .48, -.16), *[tube(bow([[s * .22, .9, -.12], [s * .3, .78, .12], [s * .15, .82, .33]], 7), .06, hexc('#f6f3ec'), 7) for s in (-1, 1)], *[orb(.07, dk, n=8, m=6).move(s * .15, .83, .34) for s in (-1, 1)], hull([(.0, .2, -.1, .1), (.09, .19, -.09, .09), (.13, .13, -.06, .06)], hexc('#141a30')).move(0, 1.17, .13), *[rod((s * .5, .27, z), (-s * .0, .27, z), .03, gr) for s in (-1, 1) for z in (.62, -.62)]])
helmet = join([orb(.3, w1, (1, 1, 1.08), 20, 12).move(0, 1.16, -.12), lathe([(.302, -.02), (.312, 0), (.302, .02)], w1 * .55, 20).move(rx=.0).move(0, 1.02, -.12)]); stripe = None
wheel = tyre('#1b1f2c').move(0, -.12, 0).move(k=.86); rim = join([lathe([(.13, -.09), (.14, 0), (.13, .09), (.03, .1), (.001, .1)], hexc('#d9dded'), 14)] + [box(.05, .03, .22, hexc('#8b93aa'), .01, 1).move(0, .1, .06).move(ry=i * TAU / 5) for i in range(5)] + [Part(p.v * (1, -1, 1), p.f[:, ::-1], p.c) for p in [box(.05, .03, .22, hexc('#8b93aa'), .01, 1).move(0, .1, .06).move(ry=i * TAU / 5) for i in range(5)]]); wheel = join([wheel, rim]).move(rz=PI / 2)
K = {k: normals(weld(p), a) for k, p, a in (('paint', paint, 52), ('parts', parts, 52), ('helmet', helmet, 60), ('wheel', wheel, 52))}; near = join([K['paint'], K['parts'], K['helmet']]); LK = Light([near], 48); ST = stand()
I.save('Škoda Racer z Blenderu.', {'stand':pack(ST, own(ST, .8)), 'kart':{k: pack(p, LK.at(p.v, p.n, .5) if k != 'wheel' else None) for k, p in K.items()}})
