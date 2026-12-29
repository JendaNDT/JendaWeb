#!/usr/bin/env python3
"""Rocker: festivalové pódium. Příhradová konstrukce, komba, bicí, odposlechy, pedály, zábrany a girlandy žárovek."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from veci import *

H, T = 1.7, .15; I = Isle('podium', 9, 131, H, T, .8, cove=(1.75, .5), path=[[[-1.4, 8.6], [-.8, 6.8], [0, 4.6]]], grass=('#7dbb5e', '#4c8f54', '#b2d678')); U = I.rng.uniform; rng = I.rng; I.keep += [(x, z, 1.35) for x in np.arange(-5.4, 5.5, 1.35) for z in (-3, -1.7, -.4, .9, 2.2, 3.4)]
ID = lambda p, x, z, y=0, **k: I.add(deck(p.move(**k).move(x, y, z), H, T)); BK, GY, AL, WD, GD = map(hexc, ('#1f1c24', '#3a3742', '#b4bdca', '#a8703e', '#e2b04e'))
# podlaha pódia: prkna, hliníkový lem, černá sukně
ID(box(11.5, .84, 7.3, hexc('#2c232b'), .04, 1), 0, 0, .28)
for i in range(18): k = mix(hexc('#c58a50'), hexc('#8d5a30'), U()); [ID(tile(.625, .1, L, k * U(.94, 1.04)), -5.44 + i * .64, z, .77) for L, z in (((3.4, -1.9), (3.76, 1.72)) if i % 2 else ((4.6, -1.3), (2.56, 2.32)))]
for a in [((-5.8, .77, 3.66), (5.8, .77, 3.66)), ((-5.8, .77, -3.66), (5.8, .77, -3.66))]: ID(box(11.76, .14, .1, AL, .02, 1), 0, a[0][2], .76)
for s in (-1, 1):
    ID(box(.1, .14, 7.4, AL, .02, 1), s * 5.82, 0, .76); [ID(box(1.7, .08, .42, AL * .8, .015, 1), s * 3.4, 3.98 + j * .42, .56 - j * .24) for j in range(3)]; [ID(rod((s * 3.4 + a * .86, .62, 3.7), (s * 3.4 + a * .86, -.12, 5.0), .05, GY, 5), 0, 0) for a in (-1, 1)]; [ID(rod((s * 3.4 + a * .86, .8, 3.7), (s * 3.4 + a * .86, 1.65, 3.75), .035, AL, 5), 0, 0) for a in (-1, 1)]; [ID(tube(bow([[s * 3.4 + a * .86, 1.65, 3.75], [s * 3.4 + a * .86, 1.45, 4.3], [s * 3.4 + a * .86, .75, 5.0], [s * 3.4 + a * .86, -.1, 5.05]], 8), .035, AL, 5), 0, 0) for a in (-1, 1)]
# příhradovina
def truss(L, w=.42, cell=.62):
    P = [rod((-L / 2, a * w / 2, b * w / 2), (L / 2, a * w / 2, b * w / 2), .042, AL, 5) for a in (-1, 1) for b in (-1, 1)]; n = round(L / cell)
    for i in range(n):
        x0, x1 = -L / 2 + i * L / n, -L / 2 + (i + 1) * L / n; s = 1 if i % 2 else -1
        P += [wire((x0, -s * w / 2, w / 2), (x1, s * w / 2, w / 2), .024, AL * .9), wire((x0, w / 2, -s * w / 2), (x1, w / 2, s * w / 2), .024, AL * .85), wire((x0, -s * w / 2, -w / 2), (x1, s * w / 2, -w / 2), .024, AL * .75)]
        if i % 4 == 0: P += [wire((x0, a * w / 2, -w / 2), (x0, a * w / 2, w / 2), .024, AL * .85) for a in (-1, 1)]
    return join(P)
for s in (-1, 1): ID(truss(8.1, cell=.74).move(rz=PI / 2), s * 5.5, -3.1, 4.95); ID(box(1.1, .12, 1.1, GY, .02, 1), s * 5.5, -3.1, .88); ID(box(.62, .5, .62, BK, .04, 1), s * 5.5, -3.1, 9.05); I.solid.append(deck(box(.3, 8, .3, AL, 0).move(s * 5.5, 5, -3.1), H, T))
ID(truss(10.6, cell=.72), 0, -3.1, 9.05)
for i in range(4): x = -4 + i * 2.7; ID(join([box(.12, .3, .12, BK, .02, 1).move(0, .32, 0), *[box(.05, .5, .1, GY, .01, 1).move(a * .44, .02, 0) for a in (-1, 1)], box(.9, .06, .12, GY, .01, 1).move(0, .24, 0)]), x, -3.0, 8.5)
# zavěšené reproduktory po stranách
for s in (-1, 1):
    ID(join([rod((a * .3, 8.3, 0), (a * .3, 8.95, 0), .025, GY, 4) for a in (-1, 1)]), s * 4.86, -2.7)
    for i in range(5): a = .05 + i * .085; ID(join([box(.92, .5, .62, BK, .05, 1), box(.82, .4, .03, hexc('#4b4853'), .01, 1).move(0, 0, .32), *[orb(.13, GY * 1.3, (1, 1, .3), 10, 6).move(b * .23, 0, .33) for b in (-1, 1)], *[box(.03, .56, .5, GY, 0).move(b * .47, 0, 0) for b in (-1, 1)]]), s * 4.86, -2.62 - i * i * .035, 8.05 - i * .53, rx=a)
# kombo: bedny (membrány kreslí web), látka, rohy, hlava s knoflíky
for y, h in ((2.2, 2.7), (4.95, 2.7)):
    P = [box(3.3, h, 1.6, BK, .1, 2), box(3.0, h - .3, .08, hexc('#d9c69c'), .03, 1).move(0, 0, .79), box(2.84, h - .46, .08, hexc('#37323a'), .02, 1).move(0, 0, .815)] + [orb(.13, GD * .9, n=8, m=6).move(a * 1.6, b * (h / 2 - .05), c * .74) for a in (-1, 1) for b in (-1, 1) for c in (1,)] + [box(.06, .5, .6, GY * 1.3, .02, 1).move(a * 1.66, .2, 0) for a in (-1, 1)] + [box(2.84, .012, .03, hexc('#5a5460'), 0).move(0, -h / 2 + .3 + j * .16, .85) for j in range(0)]
    ID(join(P), -3.3, -1.9, y)
hd = [box(3.3, 1.15, 1.4, BK, .1, 2), box(2.95, .5, .08, GD, .02, 1).move(0, -.16, .7), box(3.0, .56, .06, hexc('#f0e4c4'), .02, 1).move(0, -.16, .69), box(1.5, .2, .08, hexc('#f4ead2'), .03, 1).move(0, .28, .7), box(.9, .07, .16, GD * .8, .03, 1).move(0, .66, 0), *[orb(.13, GD * .9, n=8, m=6).move(a * 1.6, b * .52, .64) for a in (-1, 1) for b in (-1, 1)]]
for i in range(8): x = -1.15 + i * .33; hd += [lathe([(.115, 0), (.105, .12), (.06, .14), (.001, .145)], hexc('#1a1712'), 8).move(rx=PI / 2).move(x, -.16, .74), box(.022, .07, .02, hexc('#ffffff'), 0).move(x, -.1, .885)]
hd += [orb(.05, hexc('#ff4a30'), n=7, m=5).move(1.36, -.05, .75), box(.08, .14, .06, hexc('#dfe4ec'), .01, 1).move(1.36, -.25, .76)]; ID(join(hd), -3.3, -1.9, 6.95); I.solid.append(deck(box(3.3, 6.6, 1.6, BK, 0).move(-3.3, 4.2, -1.9), H, T))
# bicí na praktikáblu
def drum(r, h, c, q=16): c = hexc(c); return join([lathe([(r * .97, 0), (r, .02), (r, h - .02), (r * .97, h)], c, q), lathe([(r * 1.05, 0), (r * 1.05, .06)], AL, q), lathe([(r * 1.05, h - .06), (r * 1.04, h + .01)], AL, q), lathe([(r * .99, h - .005), (.001, h)], hexc('#f6f3ea'), q), *[wire((math.cos(a) * r * 1.04, .04, math.sin(a) * r * 1.04), (math.cos(a) * r * 1.04, h - .04, math.sin(a) * r * 1.04), .014, AL) for a in np.arange(6) / 6 * TAU]])
def cymbal(r, h, tl=.2): return [rod((0, 0, 0), (0, h, 0), .025, AL, 5), *[wire((0, .35, 0), (math.cos(a) * .32, 0, math.sin(a) * .32), .02, AL) for a in (0, 2.1, 4.2)], join([lathe([(r, 0), (r * .5, .05), (r * .22, .075), (r * .16, .12), (.001, .14)], hexc('#f0c050'), 22), lathe([(.001, .1), (r * .16, .09), (r, -.012)], hexc('#c08a28'), 22)]).move(rx=tl).move(0, h, 0)]
cr = '#d8322a'; K = [box(3.1, .3, 2.5, hexc('#241f28'), .03, 1).move(0, .15, 0), box(3.14, .05, 2.54, AL, .01, 1).move(0, .29, 0)]; star = [(math.cos(PI / 2 + i * PI / 5) * (.36 if i % 2 == 0 else .15), math.sin(PI / 2 + i * PI / 5) * (.36 if i % 2 == 0 else .15)) for i in range(10)]
K += [join([drum(.62, .72, cr, 22).move(0, -.36, 0).move(rx=PI / 2), flat(star, .02, hexc('#1f1c24')).move(0, 0, .365)]).move(0, .96, .35), drum(.33, .3, cr).move(rx=.35).move(-.36, 1.68, .1), drum(.36, .33, cr).move(rx=.35).move(.4, 1.66, .1), drum(.42, .56, cr).move(1.02, .5, -.35), drum(.38, .2, '#dfe4ec').move(-.92, 1.02, -.3), *[p.move(-1.28, .3, .15) for p in cymbal(.36, 1.0, .02)], *[p.move(-1.05, .3, -.55) for p in cymbal(.5, 1.95, .3)], *[p.move(1.3, .3, .2) for p in cymbal(.56, 1.75, .28)], cyl(.3, .3, .12, BK, 14).move(0, .95, -.95), rod((0, .3, -.95), (0, .95, -.95), .05, AL, 6), *[wire((-.92 + a * .1, .3, -.3 + b * .2), (-.92, 1.02, -.3), .025, AL) for a, b in ((-1, 1), (1, 1), (0, -1))]]
ID(join(K), .1, -2.05, .82); I.solid.append(deck(box(2.6, 1.4, 1.6, BK, 0).move(.1, 1.8, -2.05), H, T))
# odposlechy, mikrofon, pedály, kabely
def wedge(): o = [(-.62, 0), (.62, 0), (.44, .62), (-.34, .74)]; return join([flat([(-.45, 0), (.5, 0), (.5, .16), (-.1, .68), (-.45, .68)], 1.35, BK).move(0, 0, -.675).move(ry=PI / 2), box(1.2, .72, .04, hexc('#4b4853'), .015, 1).move(rx=-.86).move(0, .43, -.22), *[orb(.2, GY * 1.35, (1, 1, .25), 12, 6).move(rx=-.86).move(a * .3, .445, -.235) for a in (-1, 1)]])
for x, r in ((-2.1, .15), (1.2, -.12), (4.4, -.3)): ID(wedge(), x, 3.05, .82, ry=r)
ID(join([lathe([(.46, 0), (.5, .04), (.46, .09), (.05, .12)], GY, 20), cyl(.045, .045, 3.5, AL, 8, .1), cyl(.07, .07, .24, BK, 10, 2.0), rod((-.35, 3.1, 0), (.82, 4.05, 0), .032, AL, 7), orb(.08, BK, n=8, m=6).move(0, 3.4, 0), join([lathe([(.075, -.42), (.12, .06), (.13, .08)], BK, 12), orb(.2, hexc('#8a909c'), n=14, m=9).move(0, .2, 0), lathe([(.205, .16), (.212, .2), (.205, .24)], AL, 14)]).move(rz=-.75).move(.72, 3.95, 0)]), -.4, 2.2, .82)
ID(join([box(1.5, .08, .62, GY, .02, 1).move(rx=.1).move(0, .06, 0), *[join([box(.27, .13, .42, hexc(c), .025, 1), *[cyl(.035, .035, .05, BK, 7).move(a * .07, .06, -.13) for a in (-1, 1)], cyl(.045, .05, .05, AL, 8).move(0, .06, .1), orb(.022, hexc('#ff5040'), n=5, m=4).move(0, .08, -.03)]).move(rx=.1).move(-.56 + i * .28, .16, 0) for i, c in enumerate(('#ff7a2a', '#3a8ad8', '#4fbf5a', '#ffc93c', '#b05ad8'))]]), 2.9, 2.6, .82, ry=-.15)
for pts, c in [([[-3.3, 1, -1], [-2.7, .87, .6], [-1, .87, 1.5], [1.0, .87, 1.3], [2.2, .87, 2.4]], '#d8443a'), ([[3.6, .9, 2.5], [4.4, .87, 1.6], [3.8, .87, .7], [3.2, 1.0, .5]], '#17141a'), ([[-.4, .9, 2.2], [-1.4, .87, 2.7], [-3.6, .87, 2.2], [-5.2, .87, .6], [-5.3, .87, -2.6]], '#17141a'), ([[1.2, .9, 2.8], [.4, .87, 1.9], [2.4, .87, -1.0], [4.6, .87, -2.6]], '#17141a')]: I.add(deck(tube(bow(pts, 22), .042, hexc(c), 5), H, T))
an = np.linspace(0, 2.6 * TAU, 34); ID(tube(np.column_stack([np.cos(an) * (.42 - an * .004), .06 + an * .008, np.sin(an) * (.42 - an * .004)]), .042, BK, 4), -4.8, 1.9, .82)
# publikum: zábrany, kufry na techniku, sloupky s girlandou
def barrier(): return join([tube(np.array([[-.95, .08, 0], [-.95, .9, 0], [-.85, 1.0, 0], [.85, 1.0, 0], [.95, .9, 0], [.95, .08, 0]]), .035, AL, 4), rod((-.95, .2, 0), (.95, .2, 0), .03, AL, 5), *[wire((x, .2, 0), (x, 1.0, 0), .016, AL * .92) for x in np.linspace(-.76, .76, 9)], *[wire((s * .95, .05, -.3), (s * .95, .05, .3), .035, AL * .8) for s in (-1, 1)]])
for x, z, r in [(-4.9, 5.75, .22), (-2.85, 6.1, .1), (1.6, 6.2, -.06), (3.65, 5.95, -.2), (5.5, 5.35, -.42)]: I.add(barrier().move(ry=r).move(x, I.y(x, z) - .04, z)); I.keep += [(x + o, z, .32) for o in (-.7, 0, .7)]
def case(w, h, d, c='#3b3f4c'): c = hexc(c); return join([box(w, h, d, c, .03, 1).move(0, h / 2 + .12, 0), *[box(w + .03, .05, d + .03, AL, .01, 1).move(0, y, 0) for y in (.14, h * .66 + .12, h + .1)], *[box(.05, h, .05, AL, .01, 1).move(a * w / 2, h / 2 + .12, b * d / 2) for a in (-1, 1) for b in (-1, 1)], *[orb(.06, AL, n=6, m=4).move(a * w / 2, h + .12, b * d / 2) for a in (-1, 1) for b in (-1, 1)], *[cyl(.08, .08, .06, BK, 8).move(rx=PI / 2).move(a * w * .4, .07, b * d * .4) for a in (-1, 1) for b in (-1, 1)], *[box(.16, .1, .03, AL, .01, 1).move(a * w * .28, h * .66 + .12, d / 2 + .02) for a in (-1, 1)]])
for x, z, r, k in [(-6.9, 2.6, .5, case(1.2, .8, .8)), (6.95, .9, -.35, case(1.3, .9, .85)), (6.9, -.4, .1, case(.9, .6, .7, '#8a3a34'))]: I.add(k.move(ry=r).move(x, I.y(x, z) - .03, z)); I.keep.append((x, z, .8))
I.add(case(.8, .45, .6, '#8a3a34').move(ry=-.1).move(6.95, I.y(6.95, .9) + 1.0, .9))
BL = []
for s in (-1, 1):
    px, pz = s * 6.75, 4.0; py = I.y(px, pz); I.add(cyl(.07, .055, 4.6, hexc('#8a5f3c'), 7).move(px, py - .1, pz)); I.keep.append((px, pz, .3)); q = deck(Part([(s * 5.5, 9.0, -3.1)], [(0, 0, 0)], AL), H, T).v[0]; e = np.array([px, py + 4.4, pz]); L = np.array([q + (e - q) * t - (0, math.sin(t * PI) * 1.5, 0) for t in np.linspace(0, 1, 27)]); I.add(tube(L, .02, BK, 4)); BL += [orb(.1, hexc('#ffffff'), (1, 1.25, 1), 7, 5).move(*(L[i] - (0, .12, 0))) for i in range(1, 26, 2)]
I.tree('pine', [(-7.8, -1.7, 1.05), (-7.0, -4.2, 1.25), (7.8, -2.4, 1.15), (6.9, -4.9, 1.2), (-3.4, -6.7, 1.3), (3.0, -6.9, 1.25)]).tree('oak', [(-8.0, 1.0, .6), (.2, -7.6, 1.2), (7.9, 2.9, .6)])
for b in [(-6.4, 5.2, .5), (6.9, 5.0, .5), (8.2, .9, .5)]: I.bush(*b)
I.rocks(27).lawn(840, [(-3.6, 6.9, 0, 10), (3.0, 7.0, 1, 12), (-6.8, .8, 2, 8), (.9, 5.2, 0, 8), (5.6, 6.4, 2, 8), (-2.4, 5.2, 1, 7)], [(-5.4, 6.3, .5), (4.6, 6.7, .5)], lim=.89)
I.save('Rocker z Blenderu.', {'bulbs':pack(normals(join(BL)))}, far=1.6)
