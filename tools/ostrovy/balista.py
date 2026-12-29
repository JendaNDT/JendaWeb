#!/usr/bin/env python3
"""Ballista: cvičiště u hradeb. Balista, terč ze slámy, zeď s korouhvemi, stojan se štíty, panák a sudy."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from veci import *

I = Isle('balista', 9.6, 223, 2.15, .17, .82, cove=(2.0, .5), path=[[[-3.4, 8.8], [-3.2, 6.8], [-2.0, 4.4], [.4, 2.0], [3.2, -1.0]]], grass=('#a9bf58', '#7d9a48', '#d2d877'), sand=('#f0d79c', '#dcb776', '#b28a58'), dirt=('#dcc48a', '#c2a064')); U = I.rng.uniform; rng = I.rng; Y = I.y; WD, DW, IR = hexc('#b07a44'), hexc('#74492a'), hexc('#59616e')
bx, bz, tx, tz = -4.3, 2.6, 5, -3; I.keep += [(bx, bz, 3.0), (tx, tz, 1.6)]
# hradba vzadu
def wall(x0, z0, x1, z1, hgt):
    L = math.hypot(x1 - x0, z1 - z0); n = round(L / .86); ry = -math.atan2(z1 - z0, x1 - x0)
    for i in range(n):
        t = (i + .5) / n; h = hgt[min(len(hgt) - 1, int(t * len(hgt)))]
        for lv in range(h): u = t + (.25 / n if lv % 2 else -.25 / n); x, z = x0 + (x1 - x0) * u, z0 + (z1 - z0) * u; I.block(x, Y(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t) + .2 + lv * .5, z, L / n * .97, .48, .72, 0, ry + U(-.02, .02), 0)
        if i % 2 == 0 and h > 4: x, z = x0 + (x1 - x0) * t, z0 + (z1 - z0) * t; I.block(x, Y(x, z) + .2 + h * .5, z, L / n * .7, .46, .6, 0, ry, 0, .9)
    I.solid.append(box(L, max(hgt) * .5, .7, (1, 1, 1), 0).move(ry=ry).move((x0 + x1) / 2, Y((x0 + x1) / 2, (z0 + z1) / 2) + max(hgt) * .25, (z0 + z1) / 2)); I.keep.extend([(x0 + (x1 - x0) * i / 6, z0 + (z1 - z0) * i / 6, .6) for i in range(7)])
wall(-5.6, -5.0, 3.4, -6.4, [5, 6, 6, 6, 5, 3, 2]); cx, cz = -6.0, -4.7
for lv in range(10):
    for j in range(9): a = (j + (lv % 2) * .5) / 9 * TAU; r = 1.22 if lv < 8 else 1.4; I.block(cx + math.cos(a) * r, Y(cx, cz) + .2 + lv * .5, cz + math.sin(a) * r, TAU * r / 9 * .98, .48, .5, 0, PI / 2 - a, 0)
for j in range(7): a = j / 7 * TAU; I.block(cx + math.cos(a) * 1.4, Y(cx, cz) + 5.2, cz + math.sin(a) * 1.4, .6, .46, .46, 0, PI / 2 - a, 0, .95)
I.solid.append(lathe([(1.4, 0), (1.4, 5)], (1, 1, 1), 10).move(cx, Y(cx, cz), cz)); I.keep.append((cx, cz, 1.7)); I.add(lathe([(1.15, 0), (1.15, 5.0), (.001, 5.0)], hexc('#9d9284'), 14).move(cx, Y(cx, cz), cz))
def banner(c, c2, h=2.2): return join([rod((-.5, 0, 0), (.5, 0, 0), .04, DW), flat([(-.42, 0), (.42, 0), (.42, -h), (0, -h + .36), (-.42, -h)][::-1], .05, hexc(c)), flat([(-.42, -.12), (.42, -.12), (.42, -.28), (-.42, -.28)][::-1], .065, hexc(c2)), flat([(0, -.6), (.2, -.9), (0, -1.2), (-.2, -.9)][::-1], .065, hexc(c2))])
for x, c in [(-3.7, '#c8343a'), (-1.7, '#2f5fb8'), (.3, '#c8343a')]: z = -5.0 - (x + 5.6) / 9 * 1.4 + .42; I.add(banner(c, '#ffd166').move(ry=.15).move(x, Y(x, z) + 2.85, z))
I.add(pennant(2.4, '#c8343a', '#ffd166', L=1.5, w=.8).move(cx, Y(cx, cz) + 5.0, cz))
# stojan se štíty a kopími, gongy, panák, balíky, sudy
def shield(c, c2): return join([flat([(math.sin(t) * .42 * (1 if t < PI else 1), 0) for t in ()] or [(-.4, .45), (.4, .45), (.4, 0), (.26, -.36), (0, -.6), (-.26, -.36), (-.4, 0)][::-1], .07, hexc(c)), flat([(-.07, .45), (.07, .45), (.07, -.52), (0, -.58), (-.07, -.52)][::-1], .09, hexc(c2)), box(.8, .13, .09, hexc(c2), 0).move(0, .1, .045), orb(.1, IR * 1.4, (1, 1, .7), 10, 7).move(0, .1, .09)])
rx, rz_ = 7.0, 1.6; I.add(join([box(2.2, .12, .14, DW, .02, 1).move(0, 1.35, 0), box(2.2, .12, .14, DW, .02, 1).move(0, .4, 0), *[box(.13, 1.7, .13, WD, .02, 1).move(s * 1.05, .75, 0) for s in (-1, 1)], shield('#c8343a', '#ffd166').move(-.55, .95, .12), shield('#2f5fb8', '#eef0f4').move(.5, .95, .12), *[join([rod((0, 0, 0), (0, 2.7, 0), .035, WD, 6), lathe([(.07, 2.68), (.02, 2.9), (.001, 3.05)], IR * 1.5, 6)]).move(rx=-.12).move(x, 0, .2) for x in (-.98, 0, 1.0)]]).move(ry=-.55).move(rx, Y(rx, rz_) - .05, rz_)); I.keep.append((rx, rz_, 1.1))
dx, dz = 3.0, .9; I.add(join([rod((0, 0, 0), (0, 2.3, 0), .08, DW), rod((-.75, 1.62, 0), (.75, 1.62, 0), .06, DW), lathe([(.2, .85), (.36, 1.05), (.4, 1.45), (.28, 1.8), (.1, 1.9)], hexc('#d8b45a'), 14), orb(.24, hexc('#e3c26c'), n=14, m=9).move(0, 2.15, 0), lathe([(.4, 1.12), (.415, 1.14), (.415, 1.24), (.4, 1.26)], hexc('#8a4a2c'), 14), lathe([(.27, 2.2), (.25, 2.38), (.1, 2.5), (.001, 2.52)], IR * 1.3, 14), *[orb(.12, hexc('#d8b45a'), n=8, m=6).move(s * .78, 1.62, 0) for s in (-1, 1)]]).move(ry=-.5, rz=.05).move(dx, Y(dx, dz) - .1, dz)); I.keep.append((dx, dz, .6))
for i, (x, z, r, y) in enumerate([(-.9, 5.3, .1, 0), (.25, 5.35, -.08, 0), (1.4, 5.25, .12, 0), (-.3, 5.3, .05, .62), (.85, 5.3, -.1, .62), (6.4, -4.4, .8, 0)]): I.add(hay(rng).move(ry=r).move(x, Y(x, z) + y - .03, z)); I.keep.append((x, z, .75))
for x, z, k in [(6.0, 3.9, .95), (6.7, 3.4, .85), (-7.4, .4, .9)]: I.block(x, Y(x, z) - .02, z, k, k, k, kind='barrel')
I.block(-7.2, Y(-7.2, -.7) + .42, -.75, .84, .84, .84, ry=.3, kind='crate')
for i in range(7): x, z, y = [(-1.6, -.9, 0), (-1.2, -.7, 0), (-1.5, -.45, 0), (-1.05, -1.05, 0), (-1.42, -.75, .3), (-1.2, -.95, .3), (-1.33, -.83, .56)][i]; I.add(orb(.23, mix(hexc('#9a948c'), hexc('#c4bcae'), U()), n=10, m=7).move(x, Y(x, z) + .18 + y, z))
wx, wz = -6.4, -1.6; I.add(cyl(.1, .07, 6, hexc('#e8ecf0'), 10).move(wx, Y(wx, wz) - .1, wz), orb(.15, hexc('#e2453a'), n=10, m=7).move(wx, Y(wx, wz) + 5.95, wz), lathe([(.3, 0), (.26, .16), (.1, .2)], hexc('#9a948c'), 12).move(wx, Y(wx, wz) - .05, wz)); I.keep.append((wx, wz, .4))
I.add(fence([(7.6, -2.4), (8.0, -.4), (7.9, .4)], Y, rng), fence([(-6.4, 5.6), (-5.0, 6.6)], Y, rng))
I.tree('oak', [(-8.0, -2.9, .95), (8.1, -1.6, .8), (6.4, -6.2, 1.1), (-3.0, -7.4, 1.15), (.8, -8.0, 1.05), (-7.6, 3.4, .62)]).tree('pine', [(-8.1, -5.0, 1.05), (4.2, -7.6, 1.2)])
for b in [(7.4, 5.0, .5), (-4.4, 7.2, .5), (2.6, 7.6, .5), (8.6, 2.6, .5)]: I.bush(*b)
I.rocks(26).lawn(950, [(4.6, 5.0, 1, 12), (-5.6, 6.0, 0, 8), (1.4, 3.4, 0, 12), (6.2, .4, 1, 7), (-1.0, 7.4, 2, 10), (-1.6, .8, 1, 8)], [(5.2, 6.0, .5), (-6.4, 4.8, .5)], lim=.9)
# ── Balista, terč (kreslí se zvlášť, protože se hýbou) ──
def wheel_(): a = np.linspace(0, TAU, 25); return join([tube(np.column_stack([np.cos(a) * .82, np.sin(a) * .82, 0 * a]), .12, DW, 8), tube(np.column_stack([np.cos(a) * .94, np.sin(a) * .94, 0 * a]), .035, IR, 5), *[box(.13, .74, .11, WD, .02, 1).move(0, .42, 0).move(rz=i * TAU / 8) for i in range(8)], lathe([(.001, -.22), (.2, -.22), (.24, -.14), (.24, .14), (.2, .22), (.001, .22)], IR, 14).move(rx=PI / 2)])
P = [box(4.7, .42, .34, mix(WD, DW, .15 * (s + 1)), .05, 1).move(0, .95, s * .95) for s in (-1, 1)] + [wheel_().move(x, .9, s * 1.34) for x in (-1.35, 1.35) for s in (-1, 1)] + [rod((x, .9, -1.45), (x, .9, 1.45), .09, IR, 8) for x in (-1.35, 1.35)] + [box(.34, .34, 2.1, DW, .04, 1).move(x, 1.06, 0) for x in (-1.9, -.3, 1.8)] + [box(.36, .5, .38, IR, .03, 1).move(x, .95, s * .95) for x in (-2.2, 2.2) for s in (-1, 1)] + [planks(1.9, 1.5, .1, 6, '#b98550', '#8f5f38', rng).move(rx=PI / 2).move(.7, 1.24, 0)]
for s in (-1, 1): P += [box(.3, 1.9, .3, WD, .04, 1).move(rz=-.12).move(.5, 1.98, s * .5), box(.24, 2.3, .24, DW, .03, 1).move(rz=-.8).move(-.5, 1.75, s * .5), box(.4, .16, .4, IR, .02, 1).move(.42, 2.72, s * .5), tube(bow([[-2.3, 1.0, s * .4], [-3.0, .7, s * .3], [-3.3, .3, s * .3]], 7), .06, WD, 6)]
BS = normals(weld(join(P)), 52)
P = [box(6.1, .3, .5, WD, .05, 1).tint(lambda v, c: mix(c, hexc('#c8945a'), smooth(-.15, .15, v[:, 1]))).move(.1, 0, 0), box(5.6, .1, .13, DW, .01, 1).move(.1, .19, 0), box(.7, .22, 2.6, DW, .04, 1).move(2.1, .62, 0), box(.7, .22, 2.6, DW, .04, 1).move(2.1, -.42, 0)] + [box(.6, .9, .22, WD, .03, 1).move(2.1, .1, z) for z in (-1.22, -.42, .42, 1.22)] + [box(.74, .1, .16, IR, .02, 1).move(2.1, y, z) for y in (.74, -.54) for z in (-1.22, 1.22)]
for s in (-1, 1):
    P += [lathe([(.17, -.38), (.2, -.2), (.16, 0), (.2, .2), (.17, .38)], hexc('#e2cfa0'), 12).move(2.1, .1, s * .82)] + [lathe([(.205, y), (.22, y + .03), (.205, y + .06)], hexc('#b89a60'), 12).move(2.1, .1, s * .82) for y in (-.24, -.08, .08, .2)] + [tube(bow([[2.1, .14, s * .8], [2.0, .17, s * 1.8], [1.35, .15, s * 2.7], [.75, .12, s * 3.08]], 18), np.linspace(.17, .08, 18), hexc('#c8945a'), 9), lathe([(.1, -.07), (.12, 0), (.1, .07)], IR, 10).move(.78, .12, s * 3.02)] + [lathe([(.19, -.05), (.2, 0), (.19, .05)], IR, 10).move(rx=PI / 2).move(2.0, .17, s * 1.75)]
P += [lathe([(.17, -.62), (.19, -.5), (.13, -.44), (.13, .44), (.19, .5), (.17, .62)], IR, 14).move(rx=PI / 2).move(-2.5, .1, 0), lathe([(.16, -.36), (.18, 0), (.16, .36)], hexc('#e2cfa0'), 12).move(rx=PI / 2).move(-2.5, .1, 0)] + [rod((-2.5, .1 - math.cos(.6 + k) * .5, s * .66 ), (-2.5, .1 + math.cos(.6 + k) * .5, s * .66), .035, WD, 6).move(0, 0, 0) for s in (-1, 1) for k in (0,)] + [rod((-2.5 - .5, .1, s * .68), (-2.5 + .5, .1, s * .68), .035, WD, 6) for s in (-1, 1)]
TP = normals(weld(join(P)), 52)
F = []; cols = ['#fbf4e4', '#2b3140', '#3a8ad8', '#e2453a', '#ffd23c']
for i, r in enumerate((2.0, 1.62, 1.24, .86, .46)): d_ = lathe([(r, 0), (r, .15 + i * .025), (.001, .15 + i * .025)], hexc(cols[i]), 44).move(rx=PI / 2); F.append(d_)
for r, w_ in ((2.0, .15), (2.12, .1)): a = np.linspace(0, TAU, 45); F.append(tube(np.column_stack([np.cos(a) * r, np.sin(a) * r, 0 * a - (.06 if r > 2.05 else -.02)]), w_, hexc('#d8b45a') if r < 2.05 else hexc('#c19a42'), 8))
F += [tube(np.array([[math.cos(a) * r, math.sin(a) * r, .0 + b] for r, b in ((1.84, .02), (2.02, .19), (2.24, .02), (2.1, -.17))]), .03, hexc('#8a4a2c'), 5) for a in np.arange(14) / 14 * TAU] + [join([rod((x, y, .1), (x + .12, y + .05, 1.0), .03, hexc('#d8b078'), 5), *[flat([(0, 0), (.0, .1), (-.16, .1), (-.1, 0)], .01, hexc('#ffffff')).move(ry=PI / 2).move(x + .11, y + .05 + o, .92) for o in (.01,)]]) for x, y in ((-.9, .7), (.6, -1.1))]; FC = normals(weld(join(F)), 52)
SD = normals(weld(join([box(.26, 5.2, .26, WD, .03, 1).move(rz=-s * -.12 if False else (.12 if s > 0 else -.12)).move(s * 1.1, 2.3, -.36) for s in (-1, 1)] + [box(.24, 5.2, .24, DW, .03, 1).move(rx=.4).move(0, 2.2, -1.4), box(3.0, .24, .24, DW, .03, 1).move(0, 1.2, -.36), box(2.0, .2, .2, DW, .03, 1).move(0, 4.4, -.42)] + [lathe([(.18, -.1), (.19, 0), (.18, .1)], hexc('#e2cfa0'), 10).move(s * .86, 4.38, -.38) for s in (-1, 1)])), 52)
I.save('Ballista z Blenderu.', {'base':pack(BS, own(BS, .9)), 'top':pack(TP, own(TP, .6)), 'face':pack(FC), 'stand':pack(SD, own(SD, .8))}, far=1.6)
