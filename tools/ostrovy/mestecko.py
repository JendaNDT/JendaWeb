#!/usr/bin/env python3
"""GeoReminder: městečko jako mapa. Domky s taškami, obchody, radnice s hodinami, říčka s mostkem, lampy a lavičky."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from veci import *

H, T = 2.3, .2; I = Isle('mestecko', 9.2, 191, H, T, .82, cove=(.45, .5), path=[[[8.6, 4.0], [6.8, 3.4], [5.2, 3.0]]], grass=('#8fd06a', '#5bab58', '#c0e47c')); U = I.rng.uniform; rng = I.rng
ID = lambda p, x, z, y=0, **k: I.add(deck(p.move(**k).move(x, y, z), H, T)); W, GL, DK = hexc('#fffaf0'), hexc('#ffdf95'), hexc('#5a4334')
def window_(w, h, sh=None, box_=False):
    P = [box(w + .1, h + .1, .06, W, .015, 1), box(w, h, .07, GL, 0), box(.025, h, .085, W, 0), box(w, .025, .085, W, 0)]
    if sh: P += [box(w * .5, h + .06, .05, hexc(sh), .012, 1).move(s * (w * .78 + .04), 0, 0) for s in (-1, 1)]
    if box_: P += [box(w + .1, .1, .14, hexc('#a8683c'), .02, 1).move(0, -h / 2 - .08, .07)] + [orb(.055, hexc(c), n=6, m=5).move((i - 1.5) * w * .28, -h / 2 + .0, .1) for i, c in enumerate(('#ff6f7f', '#ffd166', '#ff8fb8', '#ffffff'))]
    return join(P)
def door(c): return join([box(.4, .74, .07, W, .02, 1).move(0, .36, 0), box(.31, .66, .1, hexc(c), .02, 1).move(0, .34, 0), box(.2, .16, .11, GL, .01, 1).move(0, .52, 0), orb(.022, hexc('#ffd166'), n=6, m=4).move(.1, .34, .06), box(.56, .08, .26, hexc('#c9c2b6'), .02, 1).move(0, .02, .12)])
def roof(w, d, h, c):  # sedlová střecha s řadami tašek
    P = []; k = hexc(c); L = math.hypot(d / 2, h); a = math.atan2(h, d / 2); n = 5
    for s in (-1, 1):
        for i in range(n):
            t = (i + .5) / n; y, z = h * (1 - t), s * d / 2 * t; m = max(4, round(w / .22))
            for j in range(m): P.append(box(w / m * .97, .05, L / n * 1.25, mix(k * .82, np.clip(k * 1.18, 0, 1), U()), .012, 1).move(rx=s * (a + .07)).move(-w / 2 + (j + .5) * w / m, y + .02, z * 1.02))
    P.append(tube([[-w / 2 - .02, h + .05, 0], [w / 2 + .02, h + .05, 0]], .055, k * .8, 6)); return join(P)
def house(w, h, d, wall, rf, sh, dr='#7a4a2c', ch=1):
    wl = hexc(wall); P = [box(w, h, d, wl, .03, 1).tint(lambda v, c: mix(c * .9, c, smooth(-h / 2, 0, v[:, 1]))).move(0, h / 2, 0), box(w + .08, .16, d + .08, hexc('#b9b0a2'), .03, 1).move(0, .06, 0)]; rh = d * .46
    for s in (-1, 1): P.append(flat([(-d / 2, 0), (d / 2, 0), (0, rh)], .06, wl).move(ry=PI / 2).move(s * (w / 2 - .06) + (-.0 if s > 0 else 0), h - .02, 0))
    P += [roof(w + .3, d + .36, rh + .1, rf).move(0, h - .06, 0), door(dr).move(-w * .22, .02, d / 2 + .02), window_(.34, .36, sh, True).move(w * .22, h * .56, d / 2 + .02), window_(.24, .24).move(ry=PI / 2).move(w / 2 + .02, h * .6, 0), window_(.22, .22).move(0, h + rh * .3, d / 2 + .0) if False else box(.01, .01, .01, wl, 0)]
    if ch: P += [box(.24, .62, .24, hexc('#b8604a'), .02, 1).move(w * .26, h + rh * .82, -d * .16), box(.3, .08, .3, hexc('#8d4636'), .02, 1).move(w * .26, h + rh * .82 + .32, -d * .16)]
    return join(P)
def shop(w, h, d, wall, trim, floors=1, name=None, awn=None):
    wl, tr = hexc(wall), hexc(trim); P = [box(w, h, d, wl, .03, 1).move(0, h / 2, 0), box(w + .16, .16, d + .16, tr, .03, 1).move(0, h + .04, 0), box(w + .06, .14, d + .06, hexc('#b9b0a2'), .03, 1).move(0, .05, 0), box(w - .1, .1, d - .1, tr * .7, 0).move(0, h + .09, 0)]
    if awn:
        n = max(5, round(w / .26))
        for i in range(n): k = hexc(awn if i % 2 else '#fffaf0'); x = -w / 2 + (i + .5) * w / n; P += [box(w / n, .05, .56, k, .01, 1).move(rx=.5).move(x, .98, d / 2 + .24), lathe([(.001, -.03), (w / n / 2, 0), (w / n / 2, .03), (.001, .03)], k, 8).move(rx=PI / 2).move(x, .84, d / 2 + .47)]
        P += [box(w * .62, .56, .06, GL, .01, 1).move(w * .1, .46, d / 2 + .02), box(w * .62 + .1, .06, .12, W, .01, 1).move(w * .1, .16, d / 2 + .03), door('#3f6f58').move(-w * .36, .02, d / 2 + .02)]
    else: P.append(door('#2f5f8f').move(-w * .22, .02, d / 2 + .02)); P.append(window_(.3, .32).move(w * .22, .5, d / 2 + .02))
    for f in range(floors):
        y = 1.32 + f * .56
        for i in range(max(2, round(w / .6))): m = max(2, round(w / .6)); P.append(window_(.24, .3).move(-w / 2 + (i + .5) * w / m, y, d / 2 + .02))
    if name: P += [box(w * .7, .26, .08, tr, .03, 1).move(0, h + .28, d / 2 - .1), text(name, .2, W, .01).move(0, h + .28, d / 2 - .055)]
    P += [box(.34, .22, .3, hexc('#c9ced8'), .02, 1).move(-w * .2, h + .2, -d * .18)]; return join(P)
X, Z = 4.6, 3
def road(x0, z0, x1, z1):
    L = math.hypot(x1 - x0, z1 - z0); ry = -math.atan2(z1 - z0, x1 - x0); cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; ID(box(L + 1.02, .16, 1.02, hexc('#d3c8b2'), .05, 1), cx, cz, .06, ry=ry); ID(box(L + .78, .16, .78, hexc('#f4ecdc'), .03, 1), cx, cz, .085, ry=ry); I.keep += [(x0 + (x1 - x0) * i / 8, z0 + (z1 - z0) * i / 8, .75) for i in range(9)]
for a in ((-X, -Z, X, -Z), (-X, Z, X, Z), (-X, -Z, -X, Z), (X, -Z, X, Z), (0, -Z, 0, Z), (-X, 0, 0, 0)): road(*a)
for i in range(7): [ID(box(.09, .02, .5, W, 0), .0 + (i - 3) * .15, z, .17) for z in (2.3, -2.3)]
ID(disc(1.12, .16, hexc('#d3c8b2'), 36), 0, 0, .02); ID(disc(1.0, .19, hexc('#a9da86'), 36), 0, 0, .02)
for x, z, p, ry in [(-2.5, -1.5, house(1.7, 1.2, 1.25, '#fbeed6', '#e2553a', '#3f8f7a'), 0), (-3.35, 1.5, house(1.3, 1.05, 1.15, '#dceaf6', '#4a78b8', '#e2a13a'), 0), (-1.55, 1.5, house(1.2, 1.35, 1.15, '#f8dcc8', '#c8483a', '#5a7fb8'), 0), (2.35, 1.5, shop(2.6, 1.35, 1.35, '#fff4dc', '#2f9e74', 0, 'OBCHOD', '#e2553a'), 0), (3.1, -1.5, shop(1.6, 2.5, 1.35, '#d8e4f0', '#5a6a80', 2), 0), (1.3, -1.5, shop(1.15, 1.9, 1.25, '#f4e2ee', '#a85a9a', 1, None, '#a85a9a'), 0), (-3.5, -4.5, house(1.4, 1.1, 1.15, '#fbeed6', '#e29a3a', '#4a78b8'), 0), (3.6, -4.6, house(1.4, 1.2, 1.15, '#dceaf6', '#e2553a', '#3f8f7a'), 0)]: ID(p, x, z, .02, ry=ry); I.keep.append((x, z, 1.0)); I.solid.append(deck(box(1.5, 1.6, 1.2, W, 0).move(x, .8, z), H, T))
def townhall():
    st, rf = hexc('#f3e8d4'), '#3f74b8'; P = [box(1.5, 3.4, 1.5, st, .04, 1).move(0, 1.7, 0), box(1.66, .18, 1.66, hexc('#c9bfae'), .04, 1).move(0, .08, 0), box(1.66, .16, 1.66, hexc('#d9cdb8'), .04, 1).move(0, 2.3, 0), box(1.7, .18, 1.7, hexc('#d9cdb8'), .04, 1).move(0, 3.42, 0)]; P += [disc(.42, .06, hexc('#6b7a92'), 24).move(rx=PI / 2).move(ry=a).move(math.sin(a) * .76, 2.88, math.cos(a) * .76) for a in (0, PI / 2)] + [disc(.36, .08, W, 24).move(rx=PI / 2).move(ry=a).move(math.sin(a) * .76, 2.88, math.cos(a) * .76) for a in (0, PI / 2)] + [box(.04, .26, .02, DK, 0).move(.0, 2.99, .86), box(.2, .04, .02, DK, 0).move(.08, 2.88, .86)]
    P += [lathe([(1.12, 0), (.7, .55), (.28, 1.3), (.02, 1.75)], hexc(rf), 4).move(ry=PI / 4).move(0, 3.5, 0), orb(.09, hexc('#ffc94a'), n=8, m=6).move(0, 5.3, 0), door('#7a4a2c').move(k=1.25).move(0, .1, .76), *[window_(.26, .44).move(x, 1.5, .76) for x in (-.4, .4)]]; return join(P)
ID(townhall(), 0, -4.85, .02); I.keep.append((0, -4.85, 1.2)); I.solid.append(deck(box(1.5, 3.5, 1.5, W, 0).move(0, 1.7, -4.85), H, T))
river = bow([[-7.6, 0, -5.4], [-6.5, 0, -2], [-6.6, 0, 1], [-5.95, 0, 4], [-4.6, 0, 7.0]], 34); I.keep += [(x, z, .72) for x, _, z in river[::2]]
for i, (x, _, z) in enumerate(river[1:-3]):
    for s in (-1, 1): I.at[f'rock{i % 2}'].append([x + s * U(.5, .62), H - (z) * math.tan(T) + .02, z + U(-.1, .1), U(.13, .24), U(0, 6), U(-.3, .3)]) if (i + (s > 0)) % 2 else None
ID(join([*[box(.2, .08, 1.0, mix(hexc('#b98a58'), hexc('#8f6238'), U()), .015, 1).move((i - 3) * .22, .26 - abs(i - 3) ** 2 * .018, 0) for i in range(7)], *[tube(bow([[-.75, .42, s * .46], [0, .66, s * .46], [.75, .42, s * .46]], 8), .035, DK, 6) for s in (-1, 1)], *[rod((x, .1, s * .46), (x, .5 + .12 * (x == 0), s * .46), .035, DK) for s in (-1, 1) for x in (-.7, 0, .7)]]), -6.6, .6, .0, ry=.05)
def lamp_(): return join([cyl(.07, .05, .1, DK, 8), cyl(.03, .025, 1.25, hexc('#3b4152'), 7), orb(.11, GL, n=10, m=7).move(0, 1.36, 0), lathe([(.13, 1.42), (.04, 1.52), (.001, 1.53)], hexc('#3b4152'), 10)])
for x, z in [(-1.0, 3.62), (3.4, 3.62), (-3.9, 3.62), (.62, -2.4), (-3.96, -2.4), (5.25, -.8), (.62, .75)]: ID(lamp_(), x, z)
def bench_(): return join([*[box(.8, .035, .08, hexc('#b98a58'), .01, 1).move(0, .26, (i - 1) * .1) for i in range(3)], *[box(.8, .08, .03, hexc('#b98a58'), .01, 1).move(rx=-.15).move(0, .38 + i * .11, -.17 - i * .02) for i in range(2)], *[box(.05, .26, .3, DK, .01, 1).move(s * .32, .13, 0) for s in (-1, 1)]])
ID(bench_(), -.3, 4.1, 0, ry=.1); ID(bench_(), 2.4, 4.1, 0, ry=-.1); ID(bench_(), 5.7, .6, 0, ry=PI / 2)
def car_(c):
    k = hexc(c); P = [box(1.0, .26, .52, k, .09, 2).move(0, .27, 0), box(.56, .26, .46, mix(k, 1, .55), .09, 2).move(-.04, .47, 0), box(.5, .17, .48, hexc('#3a4a62'), .03, 1).move(-.04, .47, 0)] + [cyl(.12, .12, .08, hexc('#23262e'), 12).move(rx=PI / 2).move(x, .13, z - .04) for x in (-.3, .3) for z in (-.24, .24)]; return join(P)
ID(car_('#f0c23a'), 3.9, 2.2 - 1.6 + 3.0 - .95, .16, ry=0); ID(car_('#4aa35c'), -4.1, -1.75 - 1.7, .02, ry=.1)
ID(join([box(.42, .5, .3, hexc('#e2553a'), .08, 2).move(0, .62, 0), box(.26, .04, .04, DK, 0).move(0, .72, .16), cyl(.04, .04, .4, DK, 7)]), .75, 1.75, .05)
def stall(): return join([planks(1.1, .5, .06, 4, '#c08a54', '#946238', rng).move(0, .3, .3), box(1.2, .06, .7, hexc('#a8703c'), .02, 1).move(0, .56, 0), *[rod((a * .55, 0, b * .32), (a * .55, 1.3, b * .32), .03, DK, 5) for a in (-1, 1) for b in (-1, 1)], *[box(.25, .05, .95, hexc('#2f9e74' if i % 2 else '#fffaf0'), .01, 1).move(rx=.2).move((i - 2) * .25, 1.34, 0) for i in range(5)], *[orb(.07, hexc(c), n=7, m=5).move((i % 5 - 2) * .2, .65, -.12 + .2 * (i // 5)) for i, c in enumerate(['#e8453c', '#ff9a3c', '#f7d046', '#7cc455', '#e8453c', '#ff9a3c', '#e8453c', '#7cc455', '#f7d046', '#ff9a3c'])]])
ID(stall(), -2.3, 4.5, 0, ry=.12); ID(stall(), 4.2, 4.6, 0, ry=-.18)
I.add(fence([(-4.6, -5.6), (-2.6, -5.8)], I.y, rng, '#ffffff', '#e4ddd0', .42), fence([(2.6, -5.7), (4.7, -5.6), (4.9, -4.2)], I.y, rng, '#ffffff', '#e4ddd0', .42))
I.tree('oak', [(-7.7, -3.0, .85), (7.2, -3.0, .95), (6.9, .9, .8), (-1.5, -6.4, .9), (1.6, -6.7, .85), (6.4, 4.7, .62), (-3.4, 6.0, .6), (2.0, 6.4, .55), (-1.7, -.72, .4), (2.2, .1, .4), (-5.2, -4.4, .6)]).tree('pine', [(7.7, -1.2, .75), (-7.9, 1.8, .8), (5.4, -6.0, .9)])
for b in [(6.6, -1.6, .5), (-7.7, 3.4, .5), (4.6, 6.4, .5), (-1.0, 7.4, .45), (2.6, -.1, .28), (3.3, .1, .3)]: I.bush(*b)
I.rocks(24).lawn(800, [(.6, 5.4, 0, 12), (5.6, 5.4, 1, 9), (-3.3, 4.9, 1, 8), (6.6, 2.6, 2, 9), (-1.4, .75, 0, 5), (2.6, .5, 1, 6)], [(-.6, 6.6, .5), (6.9, 3.4, .55)], lim=.88)
I.save('GeoReminder z Blenderu.', far=1.2)
