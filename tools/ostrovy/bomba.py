#!/usr/bin/env python3
"""BomberMan: kamenná aréna s hradbou, bedny, sudy, palmy a postavičky."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from veci import *

H, T, S = 2.5, .25, 1.52; I = Isle('bomba', 9.4, 11, H, T, .8, cove=(.35, .55), path=[[[9.0, 3.0], [7.4, 2.2], [6.2, 1.4]]], grass=('#86c95c', '#4f9f50', '#b9dd6c')); U = I.rng.uniform; E = 3.5 * S + .1; I.keep.append((0, 0, 6.6))
db = lambda *a, **k: deck_block(I, H, T, *a, **k)
for side in range(4):  # hradba kolem arény, vpravo brána
    for i in range(13):
        u = -E + (i + .5) / 13 * 2 * E; x, z, ry = ((u, -E, 0), (u, E, 0), (-E, u, PI / 2), (E, u, PI / 2))[side]
        if side == 3 and 4 < i < 9 : continue
        db(x, .16, z, 2 * E / 13 * .97, .62, .52, ry=ry)
        if side != 1 and i % 2 == 0: db(x, .62, z, 2 * E / 13 * .8, .34, .5, ry=ry)
for x in (-1, 1):
    for z in (-1, 1):
        for k, (w, y) in enumerate(((1.12, .16), (1.0, .7), (.92, 1.16), (1.14, 1.5))): db(x * E, y, z * E, w, .58 if k < 3 else .2, w, ry=.0, t=.35 + .2 * k)
def bowl(): return join([lathe([(.1, 0), (.34, .1), (.46, .34), (.42, .36), (.3, .16), (.01, .14)], hexc('#4a3a34'), 14), *[rod((math.cos(a) * .1, .16, math.sin(a) * .1), (math.cos(a + 1) * .24, .42, math.sin(a + 1) * .24), .05, hexc('#6b4630'), 5) for a in np.arange(5) * 1.26]])
for x in (-1, 1):
    for z in (-1, 1): I.add(deck(bowl().move(x * E, 1.6, z * E), H, T))
for z in (-1, 1): I.add(deck(pennant(3.4, '#e8453c' if z < 0 else '#2f6fe0').move(E * .98, .8, z * 2.35), H, T))
I.tree('palm', [(-7.6, -2.6, 1.15), (7.5, -4.2, 1.05), (-7.3, 3.4, .85), (-6.4, -5.6, 1.25), (6.0, 6.0, .7)]).tree('oak', [(8.4, -1.4, .85), (-1.2, -8.2, 1.2), (3.6, -7.8, 1.05)])
for b in [(-7.6, .6, .75), (7.2, 4.6, .6), (-4.6, 6.7, .55), (-8.2, -4.2, .7), (3.2, 7.4, .45)]: I.bush(*b)
for x, z, k, r in [(7.35, -.9, .95, .3), (7.5, -1.95, .8, 1.1), (-7.1, 5.1, .8, .5), (-1.2, 7.3, .7, .2)]: I.block(x, I.y(x, z) + k * .5, z, k, k, k, ry=r, kind='crate')
I.block(7.42, I.y(7.42, -1.3) + 1.22, -1.35, .62, .62, .62, ry=.8, kind='crate')
for x, z, k in [(6.9, .5, .85), (-6.6, 6.0, .75), (-.3, 7.6, .7)]: I.block(x, I.y(x, z) - .02, z, k, k, k, kind='barrel')
I.add(signpost([(1.75, '#e8453c', 1), (1.25, '#f0b830', -1)], 2.2).move(ry=-.2).move(8.0, I.y(8.0, 2.9) - .1, 2.9))
I.rocks(28).lawn(700, [(-7.4, 2.0, 1, 12), (4.6, 7.0, 0, 12), (-3.0, 7.4, 2, 10), (7.8, -3.0, 0, 8)], [(-7.0, 1.7, .7), (5.2, 6.5, .55), (-5.6, 6.2, .5)], lim=.9)

# ── Věci, které se hýbou ──
def pillar(): s1, s2, s3 = map(hexc, ('#8f93a8', '#c4c8d8', '#e6e8f2')); P = [box(1.3, .22, 1.3, s1, .06, 1).move(0, .11, 0), box(1.14, .98, 1.14, s2, .09, 2).move(0, .7, 0), box(1.28, .2, 1.28, s3, .06, 1).move(0, 1.27, 0), box(.8, .12, .8, s2, .05, 1).move(0, 1.4, 0)]; P += [box(.66, .5, .05, s1, .02, 1).move(0, .7, .57).move(ry=i * PI / 2) for i in range(4)] + [orb(.055, s3, n=8, m=5).move(a * .44, .7 + b * .36, .58).move(ry=i * PI / 2) for i in range(4) for a in (-1, 1) for b in (-1, 1)]; return normals(weld(join(P)), 52)
def man(a, b):
    a, b, w, sk, dk = hexc(a), hexc(b), hexc('#fbf7ee'), hexc('#ffd6b2'), hexc('#20263a'); body = lathe([(.02, .12), (.36, .13), (.45, .34), (.42, .6), (.3, .84), (.02, .92)], a, 20); P = [body, lathe([(.455, .36), (.475, .38), (.475, .47), (.45, .49)], hexc('#2a3150'), 20), box(.2, .14, .06, hexc('#ffc93c'), .02, 1).move(0, .42, .46), orb(.53, w, (1, .96, 1), 26, 16).move(0, 1.25, 0)]
    vis = orb(.45, sk, (1, .62, .5), 22, 12).move(0, 1.22, .32); P += [vis, lathe([(.0, 1.74), (.09, 1.75), (.05, 1.82), (.04, 2.02)], w, 10), orb(.17, b, n=16).move(0, 2.14, 0)]; P += [box(.085, .22, .05, dk, .03, 2).move(s * .15, 1.24, .55) for s in (-1, 1)] + [orb(.045, mix(sk, hexc('#ff7a7a'), .5), (1, .7, .4), 8, 5).move(s * .29, 1.12, .5) for s in (-1, 1)] + [orb(.2, w, (.5, 1, 1), 12).move(s * .53, 1.25, 0) for s in (-1, 1)]
    for s in (-1, 1): P += [tube(bow([[s * .34, .76, 0], [s * .5, .7, .04], [s * .56, .56, .12]], 6), .085, w, 8), orb(.15, b, n=12).move(s * .56, .52, .14)]
    return normals(weld(join(P)), 48)
def boot(b): return normals(join([orb(.2, hexc(b), (.95, .75, 1.35), 14, 8), box(.32, .07, .5, hexc('#2a3150'), .03, 1).move(0, -.12, .0)]), 50)
PL, M1, M2, B1, B2 = pillar(), man('#2f6bff', '#ff5c9d'), man('#e23a2e', '#ffc93c'), boot('#ff5c9d'), boot('#ffc93c')
I.save('BomberMan z Blenderu.', {'pillar':pack(PL, own(PL, .5)), 'man':[pack(M1, own(M1, .5)), pack(M2, own(M2, .5))], 'boot':[pack(B1), pack(B2)]})
