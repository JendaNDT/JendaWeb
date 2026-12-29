#!/usr/bin/env python3
"""Vandrák: tábor pod zasněženými horami. Stan, ohniště s kotlíkem, rozcestník, dříví, kánoe a batoh."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from veci import *

H, T = 1.95, .13; I = Isle('tabor', 9.4, 163, H, T, .8, cove=(2.35, .5), path=[[[5.6, 6.6], [5.2, 4.6], [3.9, 2.2], [3.6, .2], [2.4, -2.4]], [[-5.6, 7.2], [-4.2, 5.4], [-1.2, 4.2], [1.2, 3.6]]], grass=('#7cb257', '#4a8449', '#a9cc68')); U = I.rng.uniform; Y = I.y
def mountain(R0, h, seed):
    S, n = 40, 20; v, c = [], []; hi, lo, sn = hexc('#a7a3ad'), hexc('#63636f'), hexc('#f7fbff')
    for i in range(n + 1):
        t = i / n
        for j in range(S): a = j / S * TAU; v.append((math.cos(a) * R0 * (1 - t) ** 1.12, h * t, math.sin(a) * R0 * (1 - t) ** 1.12))
    v = np.array(v); q = fbm(np.column_stack([v[:, 0], v[:, 1] * .55, v[:, 2]]), .8, 4, seed); ridge = 1 - np.abs(fbm(np.column_stack([v[:, 0], v[:, 1] * .22, v[:, 2]]), .62, 3, seed + 5)) * 2.2; r = np.hypot(v[:, 0], v[:, 2]) + 1e-6; k = (.24 + .34 * (1 - v[:, 1] / h)) * R0 * .5; d = (ridge * .6 + q * .7 - .25) * k * smooth(0, .12, v[:, 1] / h); v[:, 0] += v[:, 0] / r * d; v[:, 2] += v[:, 2] / r * d; v[:, 1] += q * h * .05 * smooth(0, .2, v[:, 1] / h); f = []
    for i in range(n):
        for j in range(S): A, B = i * S + j, i * S + (j + 1) % S; f += [(A, A + S, B), (B, A + S, B + S)]
    p = normals(Part(v, f, (1, 1, 1))); y = p.v[:, 1] / h; rock_ = mix(mix(hi, lo, smooth(-.4, .4, q)), hexc('#c9bba6'), smooth(.2, .6, np.sin(p.v[:, 1] * 5 + q * 6)) * .3); snow = smooth(.5, .62, y + q * .16) * smooth(.12, .42, p.n[:, 1] + .25 * y + q * .3); green = (1 - smooth(.1, .26, y + q * .12)); p.c = mix(mix(rock_, sn, snow), mix(hexc('#5c9150'), hexc('#3f7447'), smooth(-.3, .3, q)), green * smooth(.1, .4, p.n[:, 1] + .3)); return Part(p.v, p.f, p.c)
for x, z, r, h, s in [(-2.4, -5.0, 3.5, 8.6, 1), (2.3, -5.6, 3.1, 6.7, 8), (5.2, -4.3, 2.2, 4.5, 15), (-5.7, -3.9, 2.2, 4.4, 23)]: m = mountain(r, h, s).move(x, Y(x, z) - .5, z); I.add(m); I.solid.append(m); I.keep.append((x, z, r * .92))
# stan (stejné místo jako světlo uvnitř na webu)
def tent():
    o1, o2, cr = hexc('#e9512f'), hexc('#ff9650'), hexc('#ffe0b0'); P = []; n = 9; L0, L1 = -3.8, -.55
    def sheet(s, z0, z1, w=1.95, h=2.75, col=None):
        v, c, f = [], [], []
        for i in range(n):
            for j in range(9): t = i / (n - 1); u = j / 8; sag = .13 * math.sin(PI * t) * (1 + .25 * math.cos(u * PI * 4)); v.append((s * (w * t - sag * .8), h * (1 - t) + .02 - sag * .5, z0 + (z1 - z0) * u)); c.append(mix(o2, o1, t) if j not in (0, 8, 4) else cr)
        for i in range(n - 1):
            for j in range(8): a = i * 9 + j; q = [(a, a + 9, a + 1), (a + 1, a + 9, a + 10)]; f += q if s > 0 else [(x, z, y) for x, y, z in q]; f += [(x, z, y) for x, y, z in (q if s > 0 else [(x, z, y) for x, y, z in q])]
        return Part(v, f, c)
    P += [sheet(1, L0, L1), sheet(-1, L0, L1)]
    back = flat([(-1.85, .02), (1.85, .02), (0, 2.68)], .05, o1 * .9).move(0, 0, L0); P.append(back)
    for s in (-1, 1): v = [(s * 1.88, .02, L1), (0, 2.66, L1), (s * .5, 1.5, L1 + .12), (s * 1.35, .02, L1 + .3), (s * 1.0, .9, L1 + .28)]; f = [(0, 1, 2), (0, 2, 4), (0, 4, 3)]; P += [Part(v, f, o2), Part(v, [(a, c, b) for a, b, c in f], o1)]
    P += [rod((0, 2.72, L0 - .15), (0, 2.8, L1 + .2), .05, hexc('#8a5f3c')), rod((0, 0, L1 + .05), (0, 2.8, L1 + .05), .05, hexc('#8a5f3c')), orb(.08, hexc('#ffc94a'), n=8, m=6).move(0, 2.86, L1 + .05)]
    for s in (-1, 1):
        for z0, z1 in ((L1, .5), (L0 + .2, -3.9)): P += [rod((s * 1.2, 1.15, z0), (s * 2.9, .05, z1), .018, hexc('#f4ead2'), 4), rod((s * 2.85, -.05, z1), (s * 3.0, .35, z1 + .03), .035, hexc('#7a5232'), 5)]
    P += [box(1.0, .12, 2.6, hexc('#3f7fa8'), .05, 1).move(-.5, .08, -2.2), box(.8, .2, .5, hexc('#f4ead2'), .08, 2).move(-.5, .2, -3.1), rod((0, .1, L1 + 1.6), (0, 2.75, L1 + .1), .018, hexc('#f4ead2'), 4)]; return join(P)
TP = (-3.7, .8, .42); tp = tent().move(k=1.08, ry=TP[2]).move(TP[0], Y(TP[0], .6) - .04, TP[1]); I.add(tp); I.solid.append(lathe([(1.9, 0), (.1, 2.7)], (1, 1, 1), 6).move(-4.5, Y(-4.5, -.9), -.9)); I.keep += [(-3.9, .5, 2.3), (-4.8, -1.4, 2.3)]
# ohniště s kotlíkem
fx, fz = 1.5, 3.1; fy = Y(fx, fz); I.keep.append((fx, fz, 1.7))
for i in range(11): a = i / 11 * TAU + U(-.1, .1); I.at[f'rock{i % 2}'].append([fx + math.cos(a) * 1.0, fy + .12, fz + math.sin(a) * 1.0, U(.24, .32), U(0, 6), U(-.2, .2)])
for i in range(6): a = i / 6 * TAU; I.add(log(1.35, .12, I.rng, '#6b4226').move(rz=.38).move(-.42, .1, 0).move(ry=a).move(fx, fy + .02, fz))
I.add(lathe([(.001, .05), (.8, .06), (.95, .02)], hexc('#4a3f3a'), 16).move(fx, fy - .02, fz)); iron = hexc('#3a3d47')
for i in range(3): a = i / 3 * TAU + .5; I.add(rod((fx + math.cos(a) * 1.3, fy - .05, fz + math.sin(a) * 1.3), (fx - math.cos(a) * .12, fy + 3.15, fz - math.sin(a) * .12), .055, hexc('#8a6038')))
I.add(rod((fx, fy + 2.95, fz), (fx, fy + 2.25, fz), .02, iron, 5), lathe([(.12, 0), (.36, .1), (.42, .34), (.36, .52), (.39, .56), (.34, .56), (.3, .46), (.001, .44)], iron, 18).move(fx, fy + 1.62, fz), tube(bow([[-.36, .52, 0], [0, .86, 0], [.36, .52, 0]], 9), .02, iron, 5).move(fx, fy + 1.62, fz))
for x, z, r, L in [(3.9, 3.7, .45, 2.1), (.1, 5.3, 1.75, 2.2), (-.9, 1.6, -.5, 1.7)]: I.add(log(L, .32, I.rng).move(ry=r).move(x, Y(x, z) - .04, z)); I.keep.append((x, z, .9))
# rozcestník, dříví, špalek se sekerou, kánoe
px, pz = 5.3, .9; I.add(signpost([(3.75, '#e8432f', 1), (3.0, '#2f7ad8', -1), (2.25, '#f0b830', 1)], 4.4).move(k=1.0).move(px, Y(px, pz) - .1, pz)); I.add(lantern(1.3).move(px - .55, Y(px, pz) + 1.15, pz + .1), rod((px, Y(px, pz) + 1.95, pz), (px - .62, Y(px, pz) + 1.95, pz + .1), .035, hexc('#6b472c'))); I.keep.append((px, pz, .5))
for i, (a, b) in enumerate([(0, 0), (.34, 0), (.68, 0), (1.02, 0), (.17, .29), (.51, .29), (.85, .29), (.34, .58), (.68, .58)]): I.add(log(1.3, .17, I.rng).move(ry=PI / 2).move(6.3 + a, Y(6.8, 2.6) + b, 2.6))
I.keep.append((6.8, 2.6, 1.0)); sx, sz = 5.0, 5.2; I.add(lathe([(.42, -.1), (.36, .1), (.35, .5), (.33, .52), (.001, .53)], hexc('#8a6038'), 12).move(sx, Y(sx, sz), sz), rod((sx + .05, Y(sx, sz) + .55, sz), (sx + .75, Y(sx, sz) + 1.2, sz + .1), .045, hexc('#b98552')), flat([(-.05, -.17), (.3, -.24), (.3, .2), (-.05, .1)], .08, hexc('#b8c2ce')).move(rz=-2.3).move(sx + .02, Y(sx, sz) + .62, sz - .04))
def canoe():
    n, m = 21, 11; v, c, f = [], [], []; R1, R2, W = hexc('#d8433a'), hexc('#8f2a26'), hexc('#e8c48a')
    for sh, col in ((1., R1), (.9, W)):
        for i in range(n): t = -1 + 2 * i / (n - 1); w = .46 * (1 - abs(t) ** 2.6) + .012; k = .2 * abs(t) ** 4; [(v.append((t * 2.1 * (1 if sh == 1 else .985), .03 + (1 - math.sin(PI * j / (m - 1))) * (.44 + k) + (0 if sh == 1 else .05), -math.cos(PI * j / (m - 1)) * w * sh)), c.append(mix(R2, col, j in (0, m - 1)) if j in (0, m - 1) else col)) for j in range(m)]
    for s in (0, 1):
        for i in range(n - 1):
            for j in range(m - 1): a = s * n * m + i * m + j; q = [(a, a + 1, a + m), (a + 1, a + m + 1, a + m)]; f += q if s else [(x, z, y) for x, y, z in q]
    P = [Part(v, f, c)] + [box(.14, .05, .78, hexc('#a8703c'), .01, 1).move(x, .42, 0) for x in (-.8, .8)] + [rod((-1.3, .5, -.1), (1.2, .52, .25), .03, hexc('#b98552')), flat([(-.12, 0), (.12, 0), (.1, .5), (-.1, .5)], .03, hexc('#ffd166')).move(rz=-PI / 2, ry=-.14).move(1.15, .54, .24)]; return join(P)
I.add(canoe().move(ry=.75, rz=.03).move(-6.6, Y(-6.6, 5.9) - .02, 5.9)); I.keep.append((-6.6, 5.9, 1.3))
rows = [[[5.6, 6.6], [5.2, 4.6], [3.9, 2.2], [3.6, .2], [2.4, -2.4]]]
for p in rows:
    L = bow([[a, 0, b] for a, b in p], 15)
    for i, (x, _, z) in enumerate(L): I.block(x + U(-.12, .12), Y(x, z) + .02, z + U(-.1, .1), U(.55, .8), .14, U(.45, .62), 0, U(-.4, .4), 0)
I.tree('pine', [(-7.9, -1.0, 1.25), (-7.7, 1.8, 1.0), (-7.4, 4.0, .72), (7.8, -1.6, 1.25), (7.5, -3.6, 1.45), (8.0, 1.4, .9), (-8.0, -3.2, 1.35), (3.7, -2.4, .95), (.2, -2.4, 1.05), (-1.2, -1.9, .8), (6.5, -5.8, 1.2), (-4.0, -7.3, 1.2)])
for b in [(-6.4, 2.9, .5), (7.2, 4.3, .55), (2.2, 7.4, .5), (6.6, -.6, .6)]: I.bush(*b)
I.rocks(26).lawn(1150, [(-2.2, 6.4, 2, 14), (3.0, 5.6, 0, 12), (-6.2, .9, 1, 8), (6.6, 3.9, 2, 8), (.6, .8, 0, 10), (-1.6, 3.0, 1, 7)], [(-5.6, 3.4, .7), (2.8, 6.8, .55), (4.4, -.9, .7)], lim=.88)
def rucksack():
    r, d, l, b, y = map(hexc, ('#e2404a', '#a3212f', '#f2626a', '#2f6f86', '#f0b04a')); P = [box(1.25, 1.55, .82, r, .26, 3).move(0, .84, 0), box(1.3, .5, .92, d, .2, 3).move(0, 1.6, .02), box(.88, .66, .34, l, .13, 2).move(0, .56, .5), box(.92, .2, .38, d, .08, 2).move(0, .86, .51)] + [box(.28, .8, .4, l, .11, 2).move(s * .74, .62, .05) for s in (-1, 1)]
    P += [lathe([(.001, -.82), (.22, -.82), (.27, -.76), (.27, .76), (.22, .82), (.001, .82)], b, 18).move(rz=PI / 2).move(0, 2.06, -.02)] + [lathe([(.275, -.05), (.295, -.04), (.295, .04), (.275, .05)], hexc('#f4ead2'), 18).move(rz=PI / 2).move(x, 2.06, -.02) for x in (-.5, .5)] + [box(.1, .5, .05, hexc('#f4ead2'), .02, 1).move(x, 1.42, .48) for x in (-.36, .36)] + [box(.17, .13, .08, y, .03, 1).move(x, 1.2, .5) for x in (-.36, .36)]
    P += [lathe([(.16, 0), (.19, .05), (.19, .34), (.14, .4), (.08, .44), (.08, .52), (.001, .53)], hexc('#7fb8c8'), 14).move(-.78, .95, .1), lathe([(.13, 0), (.15, .02), (.15, .22), (.13, .22), (.12, .04), (.001, .03)], hexc('#e9edf3'), 12).move(rz=.4).move(.9, .36, .42)]; return normals(weld(join(P)), 52)
B = rucksack(); I.save('Vandrák z Blenderu.', {'pack':pack(B, own(B, .5))}, far=2.2)
