#!/usr/bin/env python3
"""Ostrov v oblacích: létající skála s hradem, vodopádem a drakem. Souřadnice jsou uvnitř plovoucí skupiny (isl)."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from veci import *

I = Isle('oblaka', 6.4, 5, .98, math.atan(.1), .8, cove=None, grass=('#94d860', '#5cae4c', '#c8ea7a')); U = I.rng.uniform; rng = I.rng; Y = I.y
# skála: louka nahoře, vrstvy a krápníky dole
S = 112; prof_ = [(0, 0), (.3, 0), (.55, 0), (.75, 0), (.88, -.02), (.96, -.1), (1.0, -.28), (1.03, -.6), (1.01, -1.0), (.97, -1.5), (.9, -2.1), (.8, -2.8), (.69, -3.6), (.57, -4.5), (.45, -5.4), (.33, -6.3), (.22, -7.1), (.12, -7.8), (.04, -8.3)]; v, f = [], []; ang = np.arange(S) / S * TAU
for q, y in prof_: rr = 6.4 * shore(ang, 5) * max(q, .001); v += list(np.column_stack([np.cos(ang) * rr, 0 * ang + y, np.sin(ang) * rr]))
for i in range(len(prof_) - 1):
    for j in range(S): a, b = i * S + j, i * S + (j + 1) % S; f += [(a, b, a + S), (b, b + S, a + S)]
v = np.array(v); d = -v[:, 1]; low = smooth(.3, 1.4, d); q1 = fbm(v * (1, .45, 1), .75, 4, 3); q2 = fbm(v * (1, .3, 1), 1.9, 3, 8); rad = np.hypot(v[:, 0], v[:, 2]) + 1e-6; k = (q1 * .9 + q2 * .35 + .1 * np.sin(d * 4.2 + q1 * 4)) * low * np.clip(rad / 2.4, .25, 1); v[:, 0] += v[:, 0] / rad * k; v[:, 2] += v[:, 2] / rad * k; v[:, 1] += (q2 * .5 + q1 * .6) * low; v[:, 1] += .98 - v[:, 2] * .1 * (1 - low); L = normals(Part(v, f, (1, 1, 1))); n2 = fbm(L.v, 1.1, 3, 4)
top = mix(mix(hexc('#94d860'), hexc('#5cae4c'), smooth(-.35, .45, n2)), hexc('#c8ea7a'), smooth(.15, .6, fbm(L.v, .5, 3, 9)) * .5); band_ = .5 + .5 * np.sin(L.v[:, 1] * 5.2 + q1 * 5); rockc = mix(mix(hexc('#b98a62'), hexc('#7c5444'), band_), hexc('#54393a'), smooth(1.5, 7.5, d)); L.c = mix(top, rockc, smooth(.12, .42, d + n2 * .14)); I.land = L
# visící kořeny a liány
for i in range(26):
    a = i / 26 * TAU + U(-.1, .1); e = 6.4 * float(shore(a, 5)); ln = U(.9, 2.9); x, z = math.cos(a) * e, math.sin(a) * e; pts = bow([[x * .97, Y(x * .9, z * .9) + .05, z * .97], [x * 1.035, .5, z * 1.035], [x * 1.03 + U(-.1, .1), -ln * .5, z * 1.03], [x * 1.02 + U(-.16, .16), -ln, z * 1.02]], 9); I.add(tube(pts, np.linspace(.055, .02, 9), hexc('#4c8a40'), 5))
    for j in range(2, 9): p = pts[j]; [I.stick('leaf', p + (U(-.05, .05), 0, 0), (math.cos(a) + U(-.6, .6), .4, math.sin(a) + U(-.6, .6)), U(.2, .34), U(.2, 1)) for _ in range(2)]
# hrad: dvě věže (roh pro praporky a střely drží web), hradba s bránou a hlavní věž
C1, C2 = '#cfc4b4', '#fbf3e4'
def tower(rf):
    st1, st2 = hexc(C1), hexc(C2); P = []; r = lambda y: .98 - .2 * smooth(.3, 1.7, y); rf = hexc(rf); P.append(lathe([(1.0, -.4), (.92, .3), (.7, 1.5), (.7, 2.75), (.2, 2.8)], hexc('#9d9284'), 20)); hh = 2.75 / 9
    for i in range(9):
        y0 = i * hh; rr = r(y0) + (.14 if i == 0 else 0); m = 13
        for j in range(m):
            a = (j + (i % 2) * .5) / m * TAU
            if abs((a - PI / 2 + PI) % TAU - PI) < .3 and i < 4 or abs((a - PI / 2 + PI) % TAU - PI) > 2.5: continue
            P.append(box(TAU * rr / m * .96, hh * .93, .2, mix(st1, st2, U()), .025, 1).move(ry=PI / 2 - a).move(math.cos(a) * (rr - .06), y0 + hh / 2, math.sin(a) * (rr - .06)))
    P += [lathe([(.72, 2.7), (1.04, 3.05), (1.08, 3.3), (.9, 3.3), (.9, 3.22), (.01, 3.22)], mix(st1, st2, .6), 24)] + [box(.3, .32, .2, mix(st1, st2, U(.4, 1)), .03, 1).move(ry=PI / 2 - a).move(math.cos(a) * .98, 3.45, math.sin(a) * .98) for a in np.arange(10) / 10 * TAU]; P.append(cyl(.6, .62, .85, st2, 18, 3.2))
    for i in range(8):
        t = i / 8; R = 1.12 * (1 - t) ** 1.12 + .02; m = max(6, round(TAU * R / .34)); y0 = 4.02 + t * 2.3
        for j in range(m): a = (j + (i % 2) * .5) / m * TAU; P.append(box(TAU * R / m * 1.02, .05, .42, mix(rf * .8, np.clip(rf * 1.15 + .05, 0, 1), U()), .015, 1).move(rx=1.08).move(ry=PI / 2 - a).move(math.cos(a) * (R - .08), y0 + .1, math.sin(a) * (R - .08)))
    P += [lathe([(1.1, 4.0), (.55, 4.95), (.02, 6.35)], rf * .75, 18), cyl(.035, .03, 1.0, hexc('#6d4427'), 6, 6.3), orb(.07, hexc('#ffc94a'), n=8, m=6).move(0, 7.32, 0), flat([(-.3, 0), (.3, 0), (.3, .62)] + [(math.cos(i / 8 * PI) * .3, .62 + math.sin(i / 8 * PI) * .3) for i in range(1, 8)] + [(-.3, .62)], .1, st2).move(0, .02, .86), flat([(-.22, 0), (.22, 0), (.22, .6)] + [(math.cos(i / 8 * PI) * .22, .6 + math.sin(i / 8 * PI) * .22) for i in range(1, 8)] + [(-.22, .6)], .13, hexc('#7a4a2c')).move(0, .02, .87)]; return normals(weld(join(P)), 52)
TW = [tower('#7a4cf0'), tower('#e8482e')]; spots_ = [(-2.5, -1.2, 1.08), (2.3, -2.3, .92)]
for x, z, s in spots_: I.keep.append((x, z, 1.35 * s)); I.solid.append(lathe([(1, 0), (.75, 2.7), (1.05, 3.2), (.02, 6.3)], (1, 1, 1), 10).move(k=s).move(x, Y(x, z), z))
def blocks(x, y, z, w, h, d, ry=0, t=None): I.block(x, y, z, w, h, d, 0, ry, 0, t)
(ax, az, _), (bx, bz, _) = spots_; dx, dz = bx - ax, bz - az; LL = math.hypot(dx, dz); ry = -math.atan2(dz, dx); ux, uz = dx / LL, dz / LL
for i in range(6):
    u = 1.0 + (i + .5) / 6 * (LL - 1.85); gate = i in (2, 3); x, z = ax + ux * u, az + uz * u; w = (LL - 1.85) / 6
    for lv in range(4):
        if gate and lv < 2: continue
        blocks(x + ux * (.1 if lv % 2 else -.04), Y(x, z) + .2 + lv * .4, z, w * .97, .385, .5, ry)
    if i % 2 == 0 or gate: blocks(x, Y(x, z) + 1.95, z, w * .55, .3, .42, ry, .9)
gx, gz = ax + ux * (1 + .5 * (LL - 1.85)), az + uz * (1 + .5 * (LL - 1.85)); I.add(planks(1.1, .84, .08, 6, '#8f5f38', '#6b4427', rng, 'y').move(ry=ry).move(gx, Y(gx, gz) + .4, gz + .05)); I.keep.append((gx, gz, 1.2))
kx, kz = .2, -4.0
for lv in range(8):
    for s in range(4):
        for j in range(3): a = s * PI / 2; o = (j - 1) * .52 + (.0 if lv % 2 else .02); X_, Z_ = (o, .78) if s == 0 else (.78, o) if s == 1 else (o, -.78) if s == 2 else (-.78, o); blocks(kx + X_, Y(kx, kz) + .24 + lv * .46, kz + Z_, .54, .44, .34, a) if s != 2 else None
for j in range(4):
    for s in (0, 1, 3): o = (j - 1.5) * .5; X_, Z_ = (o, .92) if s == 0 else ((.92, o) if s == 1 else (-.92, o)); blocks(kx + X_, Y(kx, kz) + 4.0 + .18 * (j % 2), kz + Z_, .4, .3 + .3 * (j % 2), .26, s * PI / 2, .85)
I.add(box(1.5, 3.9, 1.5, hexc('#9d9284'), 0).move(kx, Y(kx, kz) + 1.95, kz), lathe([(1.0, 0), (.02, 1.5)], hexc('#3f74c8'), 4).move(ry=PI / 4).move(kx, Y(kx, kz) + 3.95, kz), *[box(.24, .46, .06, hexc('#ffd98a'), .02, 1).move(kx + x, Y(kx, kz) + y, kz + .97) for x, y in ((-.34, 2.9), (.34, 2.9), (0, 2.0))]); I.keep.append((kx, kz, 1.4)); I.solid.append(box(1.8, 4, 1.8, (1, 1, 1), 0).move(kx, 2.9, kz)); I.add(pennant(1.5, '#ffd166', '#ff7a3c', L=.9, w=.5).move(kx, Y(kx, kz) + 5.3, kz))
P0 = bow([[-1.4, 0, 3.2], [-.2, 0, 2.6], [.5, 0, .9], [-.1, 0, -.6], [gx, 0, gz + .5]], 15)
for i, (x, _, z) in enumerate(P0): blocks(x + U(-.08, .08), Y(x, z) + .02, z, U(.5, .66), .12, U(.38, .5), U(-.4, .4), .9 * U(.5, 1)); I.keep.append((x, z, .42))
for i in range(12): s = 1 if i % 2 else -1; x, z = -1.5 + s * .86 + U(-.06, .06), 3.55 + (i // 2) * .56; I.at[f'rock{i % 2}'].append([x, Y(x, z) + .08, z, U(.2, .32), U(0, 6), 0])
I.keep += [(-1.5, z, 1.05) for z in np.arange(3.4, 6.8, .5)]; I.keep.append((3.8, 2.6, .9))
I.tree('oak', [(-4.5, -2.6, .85), (-4.9, .5, .7), (4.8, -.4, .78), (-1.9, -4.6, .7), (.7, 4.5, .55), (-3.8, 3.7, .62), (3.0, -4.6, .75)]).tree('pine', [(5.0, -2.4, .6), (-3.6, -4.4, .75)])
for b in [(2.4, 4.4, .42), (-4.6, 2.3, .4), (4.9, 1.2, .4)]: I.bush(*b)
I.lawn(750, [(1.8, 1.6, 0, 12), (-3.2, 2.0, 1, 10), (2.6, 3.9, 2, 9), (-3.6, .9, 2, 7), (4.2, .5, 1, 7)], [(1.4, 3.6, .5), (-4.2, 1.5, .5)], back=-4.6, lim=.86)
# úlomky kolem, obláčky a drak
def shard(sd): p = rock(sd, hexc('#8a5f45'), (1, 1.45, .9), 2, 9); p.c = mix(hexc('#7c5444'), hexc('#7fbf55'), smooth(.55, .8, p.v[:, 1] / 1.3)); return p
BT = []
for i in range(10): a = i / 10 * TAU + U(-.2, .2); e = U(2.2, 5.4); BT.append(shard(20 + i).move(k=U(.25, .8), ry=U(0, 6)).move(math.cos(a) * e, -5.6 - U(0, 3), math.sin(a) * e))
BT = normals(weld(join(BT)), 30)
def cloud(sd, n):
    r = np.random.default_rng(sd); P = [orb(1.15, (1, 1, 1), (1.1, .9, 1), 16, 10)]
    for i in range(n): a = r.uniform(0, TAU); e = r.uniform(.7, 1.75); k = r.uniform(.42, .85) * (1.25 - e * .3); P.append(orb(k, (1, 1, 1), n=14, m=9).move(math.cos(a) * e * 1.25, r.uniform(-.3, .5) * (1.6 - e * .5), math.sin(a) * e * .6))
    p = fuse(P, .09, 1500, (1, 1, 1), 5); y = p.v[:, 1]; p.v[:, 1] = np.where(y < -.42, -.42 + (y + .42) * .22, y); p.c = mix(hexc('#d9c6de'), hexc('#ffffff'), smooth(-.5, .75, p.v[:, 1])); return normals(p)
CL = [cloud(4, 11), cloud(12, 9)]
def dragon():
    g1, g2, g3, y_, w = map(hexc, ('#3f9a52', '#8fd85e', '#2c7444', '#ffd166', '#fff0cc')); spine = bow([[0, .62, 1.55], [0, .5, 1.1], [0, .12, .55], [0, .0, -.1], [0, .04, -.8], [0, .2, -1.5], [0, .16, -2.2], [0, .42, -2.8]], 22); r = np.interp(np.linspace(0, 1, 22), [0, .1, .28, .45, .62, .82, 1], [.16, .2, .42, .5, .32, .14, .05]); body = [tube(spine, r, g1, 14), orb(.36, g1, (1, .92, 1.05), 16, 10).move(0, .72, 1.6), orb(.26, g1, (.95, .66, 1.15), 14, 9).move(0, .6, 1.95)]
    for s in (-1, 1): body += [tube(bow([[s * .34, -.1, .35], [s * .5, -.42, .42], [s * .46, -.66, .6]], 7), np.linspace(.17, .1, 7), g1, 8), tube(bow([[s * .34, -.12, -.55], [s * .54, -.42, -.5], [s * .48, -.7, -.34]], 7), np.linspace(.2, .11, 7), g1, 8), orb(.11, g1, n=10, m=7).move(s * .16, .9, 1.78), orb(.07, g1, n=8, m=6).move(s * .11, .72, 2.18)]
    b = normals(fuse(body, .045, 2600, g1, 5)); nx = b.n; b.c = mix(mix(g1, g3, smooth(.2, .8, nx[:, 1]) * .6), g2, smooth(.15, .75, -nx[:, 1]) * smooth(.5, .2, np.abs(b.v[:, 0]))); P = [b]; ex = []
    for i in range(12): p = spine[3 + i]; q = r[3 + i]; ex.append(spike((0, p[1] + q * .86, p[2]), (0, 1, -.5), .16 + q * .42, .07 + q * .1, (0, 0, -.06), y_, 5, 4))
    for s in (-1, 1): ex += [spike((s * .17, .98, 1.5), (s * .3, 1, -.7), .5, .07, (0, .0, -.18), w, 7, 6), orb(.095, hexc('#ffffff'), n=10, m=7).move(s * .175, .86, 1.86), orb(.05, hexc('#1a2036'), n=8, m=6).move(s * .19, .87, 1.94)] + [spike((s * .46 + o * .07, -.68, .64 if fr else -.3), (0, -.2, 1), .13, .035, (0, -.03, 0), w, 5, 3) for o in (-1, 0, 1) for fr in (0, 1)]
    ex.append(flat([(0, -.22), (.28, .02), (0, .3), (-.28, .02)], .05, y_).move(rx=-1.2).move(0, .44, -2.86)); e = normals(join(ex), 40); o = join([b, e]); o.n = np.concatenate([b.n, e.n]); return o
def wing(s):
    c0, c1, bn = hexc('#ff8a3c'), hexc('#ffd07a'), hexc('#3f9a52'); tips = [(2.9, .3, .15), (2.55, .16, -.85), (1.75, .06, -1.35), (.75, 0, -1.3), (0, 0, -.85)]; k = (1.2, .42, .5); v, c, f = [(0, 0, .35), k], [c0, c0], []; pts = [k] + tips
    for i, t in enumerate(tips):
        v.append(t); c.append(c1)
        if i: m = tuple((np.array(tips[i - 1]) + np.array(t)) / 2 * .86 + np.array(k) * .14); v.append(m); c.append(mix(c0, c1, .5)); a = len(v); f += [(1, a - 3 if i == 1 else a - 4 + 0, a - 1), (1, a - 1, a - 2)]
    f = []; idx = [2]; n = 2
    for i in range(1, len(tips)): idx += [n + 2, n + 1]; n += 2
    for a, b in zip(idx[:-1], idx[1:]): f.append((1, a, b))
    f.append((1, idx[-1], 0)); v = np.array(v, float); v[:, 0] *= s; P = [Part(v, f, c), Part(v - (0, .015, 0), [(a, d, b) for a, b, d in f], np.array(c) * .85)]; K = np.array(k) * (s, 1, 1); P.append(tube(bow([[0, 0, .35], K, np.array(tips[0]) * (s, 1, 1)], 10), np.linspace(.08, .03, 10), bn, 6)); P += [tube(np.linspace(K, np.array(t) * (s, 1, 1), 4), np.linspace(.045, .015, 4), bn, 5) for t in tips[1:4]]; return normals(join(P), 50)
DR = dragon(); WG = [wing(-1), wing(1)]
I.save('Ostrov v oblacích z Blenderu.', {'tower':[pack(t, own(t, .7)) for t in TW], 'bits':pack(BT), 'cloud':[pack(c, own(c, .8)) for c in CL], 'dragon':pack(DR, own(DR, .6)), 'wing':[pack(w) for w in WG]}, far=1.6)
