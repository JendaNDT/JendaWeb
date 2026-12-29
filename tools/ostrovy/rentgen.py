#!/usr/bin/env python3
"""RT Asistent: pracoviště s rentgenem svaru. Potrubí s přírubami, portál, stínění, ovládací pult a tlakové lahve."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from veci import *

H, T = 1.85, .14; I = Isle('rentgen', 9, 211, H, T, .8, cove=(1.9, .5), path=[[[-2.6, 8.4], [-2.2, 6.2], [-1.6, 4.0]]], grass=('#84bd80', '#549070', '#b0d89a')); U = I.rng.uniform; rng = I.rng; I.keep += [(x, z, 1.35) for x in np.arange(-5.7, 5.9, 1.3) for z in (-2.7, -1.3, .1, 1.5, 2.8)]
ID = lambda p, x, z, y=0, **k: I.add(deck(p.move(**k).move(x, y, z), H, T)); st, sd, lt, yel, dk, blu, w = map(hexc, ('#93a3b6', '#5d6b7e', '#d8e0ea', '#ffcf2e', '#232a38', '#2f5fc0', '#eef2f6'))
for i in range(6):
    for j in range(3): ID(box(1.97, .22, 2.17, mix(hexc('#a9b2bd'), hexc('#c6cdd6'), U()), .035, 1), -4.95 + i * 1.98, -2.2 + j * 2.2, .26)
for i in range(24): ID(box(.5, .24, .2, yel if i % 2 else dk, .02, 1), -5.75 + i * .5, 3.4, .26)
py, pz = 2.75, -.5
def pipe():
    n = 40; P = []
    for x0, x1, k in ((-5.3, -.72, 0), (-.48, 4.1, 1)): p = tube(np.column_stack([np.linspace(x0, x1, 12), 0 * np.arange(12), 0 * np.arange(12)]), 1.18, st, n); a = np.arctan2(p.v[:, 1], p.v[:, 2]); p.c = mix(st, lt, .5 + .5 * np.sin(a * 2 + 1)) * (.93 + .1 * fbm(p.v * (.5, 2, 2), 1.4, 3, k))[:, None]; P.append(p)
    P.append(lathe([(.98, -4.72), (.98, 4.72)], dk, 30).move(rz=PI / 2).move(-.6, 0, 0))
    for i in range(54): a = i / 54 * TAU; P.append(orb(.17, mix(hexc('#b07c4a'), hexc('#e0b070'), U()), (.98, .62, .62), 8, 6).move(rx=0).move(-.6 + U(-.012, .012), math.sin(a) * 1.19, math.cos(a) * 1.19))
    for x, s in ((-5.3, -1), (4.1, 1)):
        P += [lathe([(.98, 0), (1.62, 0), (1.62, .3), (1.24, .34), (1.19, .7), (.98, .7)], sd, 36).move(rz=PI / 2 * s).move(x + s * .05, 0, 0)]
        for i in range(12): a = (i + .5) / 12 * TAU; P.append(lathe([(.12, -.1), (.12, .08), (.06, .09), (.06, .2), (.001, .21)], lt, 6).move(rz=PI / 2 * s).move(x - s * .02, math.sin(a) * 1.42, math.cos(a) * 1.42)) if False else P.append(join([lathe([(.13, 0), (.13, .1), (.07, .12), (.07, .2), (.001, .2)], lt, 6).move(rz=-PI / 2 * s).move(x + s * .05, math.sin(a) * 1.42, math.cos(a) * 1.42)]))
    return join(P)
ID(pipe(), 0, pz, py)
for x in (-4.0, 2.8):
    P = [box(.5, .22, 3.1, blu, .04, 1).move(0, .12, 0)] + [box(.3, 2.0, .34, blu, .04, 1).move(rx=-s * .3).move(0, .98, s * 1.12) for s in (-1, 1)] + [box(.24, .24, 2.0, blu * .85, .04, 1).move(0, .72, 0)] + [lathe([(.26, -.2), (.28, -.16), (.28, .16), (.26, .2), (.08, .21), (.08, .28), (.001, .28)], dk, 16).move(rz=PI / 2).move(0, 1.42, s * .74) for s in (-1, 1)] + [lathe([(.07, 0), (.07, .08), (.001, .09)], lt, 6).move(a * .18, .23, b * 1.4) for a in (-1, 1) for b in (-1, 1)]; ID(join(P), x, pz, .3)
# portál pro rentgenku
P = [box(1.7, .4, 1.5, dk, .06, 1).move(0, .26, 0), box(.5, 7.7, .5, w, .06, 1).move(0, 4.1, 0), box(.12, 7.2, .1, sd, .02, 1).move(-.17, 4.1, .28), box(.12, 7.2, .1, sd, .02, 1).move(.17, 4.1, .28), box(.86, .9, .9, blu, .07, 1).move(0, 7.75, 0), box(.46, .46, 3.1, w, .06, 1).move(0, 7.75, 1.35), box(.6, .6, .3, blu, .05, 1).move(0, 7.75, 2.85)] + [box(.54, .05, .54, blu, .01, 1).move(0, 1.0 + i * 1.1, 0) for i in range(6)] + [box(.52, .3, .04, yel if i % 2 else dk, .01, 1).move(0, .7 + i * .3, .26) for i in range(4)] + [tube(bow([[.3, 7.2, .1], [.62, 5.4, .1], [.5, 3.2, .2], [.72, 1.2, .3], [1.3, .3, .5], [2.6, .28, 1.0]], 24), .06, dk, 6)]; ID(join(P), -.6, pz - 2.6, .3)
ID(join([box(3.1, .16, 2.2, dk, .04, 1), box(2.8, .1, 1.9, hexc('#5a8ae8'), .02, 1).move(0, .1, 0), *[rod((a * 1.3, -.95, b * .85), (a * 1.3, 0, b * .85), .06, sd) for a in (-1, 1) for b in (-1, 1)]]), -.6, pz, py - 1.42)
# olověná zástěna, pult, lahve, bedny, kužely, řetízek
def screen(wd): return join([box(wd, 1.9, .14, yel, .03, 1).move(0, 1.12, 0), box(wd - .3, 1.6, .18, hexc('#7b8797'), .03, 1).move(0, 1.12, 0), box(wd * .42, .42, .2, hexc('#9fd6e8'), .02, 1).move(0, 1.5, 0), *[box(.12, .12, .9, dk, .02, 1).move(s * (wd / 2 - .2), .1, 0) for s in (-1, 1)], *[box(.2, .2, .02, yel if (i + j) % 2 else dk, 0).move(-wd / 2 + .3 + i * .2, .42 + j * .0, .1) for i in range(int((wd - .4) / .2)) for j in (0,)]])
ID(screen(2.3), -3.9, 1.65, .36, ry=.25)
console = join([box(1.5, .9, .7, w, .05, 1).move(0, .46, 0), box(1.56, .1, .78, blu, .03, 1).move(0, .06, 0), box(1.5, .08, .62, dk, .02, 1).move(rx=.45).move(0, .98, .05), *[lathe([(.045, 0), (.045, .04), (.001, .05)], hexc(c), 10).move(rx=.45).move(-.5 + i * .2, 1.05, .1) for i, c in enumerate(['#ff4a3a', '#ffcf2e', '#4fd06a', '#4fd06a', '#5ab4ff', '#ffffff'])], box(.5, .26, .04, hexc('#8ff0c8'), .01, 1).move(rx=.45).move(.3, 1.13, -.08), box(.9, .5, .03, sd, .02, 1).move(0, .5, .36)]); ID(console, .9, 2.2, .36, ry=-.2)
def bottle(c): c = hexc(c); return join([lathe([(.2, 0), (.23, .05), (.23, 1.25), (.18, 1.42), (.08, 1.5), (.08, 1.58), (.001, 1.6)], c, 16), lathe([(.1, 1.56), (.11, 1.6), (.11, 1.78), (.06, 1.84), (.001, 1.85)], hexc('#c9a24a'), 10), lathe([(.235, 1.0), (.24, 1.02), (.24, 1.12), (.235, 1.14)], w, 16)])
for i, c in enumerate(('#d8443a', '#2f6fd0', '#4a9a5a')): ID(bottle(c), 5.0 + (i % 2) * .5, -2.6 + i * .32, .36)
ID(join([rod((-.6, .8, .3), (.7, .8, .3), .04, yel), rod((-.6, 0, .3), (-.6, .85, .3), .05, yel), rod((.7, 0, .3), (.7, .85, .3), .05, yel)]), 5.25, -2.3, .36)
for x, z in [(-5.6, 3.9), (1.8, 4.3), (5.9, 3.7), (3.0, 4.0)]: ID(cone_mark(1.25), x, z, -.02)
posts = [(-6.4, 2.2), (-6.5, .2), (-6.4, -1.8)]
for x, z in posts: ID(join([disc(.2, .06, dk, 12), cyl(.05, .05, .95, yel, 8), orb(.09, hexc('#ff5a3a'), n=10, m=7).move(0, 1.0, 0)]), x, z)
for (ax, az), (bx, bz) in zip(posts[:-1], posts[1:]): L = bow([[ax, .85, az], [(ax + bx) / 2, .55, (az + bz) / 2], [bx, .85, bz]], 13); [ID(tube([L[i], L[i + 1]], .035, w if i % 2 else hexc('#e8453c'), 5), 0, 0) for i in range(12)]
for i in range(5): x, y = [(-.62, 0), (0, 0), (.62, 0), (-.31, .54), (.31, .54)][i]; I.add(lathe([(.24, 0), (.31, 0), (.31, 2.6), (.24, 2.6), (.24, 0)], mix(st, lt, U(.1, .5)), 18).move(rx=PI / 2).move(ry=-.3).move(6.9 + x * .95, I.y(7, -.6) + .3 + y, -1.6 + x * .28))
reel = join([*[lathe([(.5, s * .24), (.5, s * .24 + .05), (.06, s * .24 + .05), (.06, s * .24)], hexc('#b98a58'), 20) for s in (-1, 1)], lathe([(.3, -.2), (.36, -.1), (.36, .1), (.3, .24)], dk, 16)]); I.add(reel.move(rz=PI / 2, ry=.4).move(-6.9, I.y(-6.9, 3.6) + .48, 3.6))
for x, z, k, r in [(4.6, 5.0, .85, .3), (5.5, 4.75, .7, 1.0)]: I.block(x, I.y(x, z) + k * .5, z, k, k, k, ry=r, kind='crate')
I.tree('pine', [(-7.9, -2.2, 1.05), (-6.9, -4.6, 1.25), (7.9, -2.9, 1.15), (6.5, -5.4, 1.2), (-3.0, -6.5, 1.25), (2.4, -6.8, 1.2)]).tree('oak', [(-7.7, 1.8, .65), (7.4, 3.2, .6)])
for b in [(6.6, 5.3, .5), (-6.4, 5.4, .55), (8.1, .6, .6), (1.4, 7.4, .45)]: I.bush(*b)
I.rocks(27).lawn(900, [(3.2, 5.8, 0, 12), (-4.4, 5.6, 2, 12), (7.0, 1.6, 1, 8), (-.2, 5.6, 1, 8), (-7.0, -.4, 0, 7)], [(5.8, 6.0, .5), (-5.4, 6.4, .55)], lim=.88)
def head(): return join([lathe([(.001, -1.12), (.6, -1.12), (.7, -1.02), (.72, -.9), (.72, .9), (.7, 1.02), (.6, 1.12), (.001, 1.12)], w, 28).move(rz=PI / 2), *[lathe([(.735, -.13), (.77, -.11), (.77, .11), (.735, .13)], blu, 28).move(rz=PI / 2).move(x, 0, 0) for x in (-.72, .72)], lathe([(.56, -1.2), (.54, -1.12), (.34, -.74), (.3, -.6)], dk, 22), lathe([(.42, -1.19), (.001, -1.17)], hexc('#8fd0ff'), 18), *[lathe([(.06, 0), (.06, .06), (.001, .07)], sd, 6).move(rx=PI / 2).move(x, y, .69) for x in (-.72, .72) for y in (-.2, .2)], box(.7, .26, .05, yel, .01, 1).move(0, .05, .71), box(.5, .05, .06, dk, 0).move(0, .05, .72), tube(bow([[1.05, .2, 0], [1.6, .75, -.2], [1.4, 1.15, -1.5], [.4, .5, -2.6]], 18), .075, dk, 7)])
HD = normals(weld(head()), 52); I.save('RT Asistent z Blenderu.', {'head':pack(HD, own(HD, .5))}, far=1.6)
