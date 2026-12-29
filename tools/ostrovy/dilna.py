#!/usr/bin/env python3
"""EngiTab: strojírenská dílna. Podlaha z plechů, stěna z nosníků, bedna s nářadím, svěrák a velký spojovací materiál."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from veci import *

H, T = 1.95, .15; I = Isle('dilna', 9, 179, H, T, .8, cove=(2.2, .5), path=[[[-5.6, 8.0], [-4.6, 5.8], [-3.0, 3.9]]], grass=('#6cb58a', '#41866f', '#9ad3a0'), stone=('#a7acb0', '#6f7780', '#c4bfae')); U = I.rng.uniform; I.keep += [(x, z, 1.35) for x in np.arange(-5.4, 5.5, 1.35) for z in (-2.6, -1.2, .2, 1.6, 2.7)]
ID = lambda p, x, z, y=0, **k: I.add(deck(p.move(**k).move(x, y, z), H, T)); st, sd, lt, yel, dk = map(hexc, ('#8494a6', '#55657a', '#c9d3df', '#f0b830', '#2b3542'))
def hexa(r, h, c, hole=0):  # šestihran, volitelně s otvorem
    n = 6; a = np.arange(n) / n * TAU
    if not hole: return lathe([(r * .93, 0), (r, h * .12), (r, h * .88), (r * .93, h), (.001, h)], c, 6)
    k = 24; o = np.arange(k) / k * TAU; R = r * np.cos(PI / 6) / np.cos((o % (TAU / 6)) - PI / 6); v = np.concatenate([np.column_stack([np.cos(o) * q, 0 * o + y, np.sin(o) * q]) for q, y in ((R, 0), (R, h), (hole + 0 * o, h), (hole + 0 * o, 0))]); f = []
    for s in range(4):
        for j in range(k): A, B = s * k + j, s * k + (j + 1) % k; C, D = (s + 1) % 4 * k + j, (s + 1) % 4 * k + (j + 1) % k; f += [(A, C, B), (B, C, D)]
    return Part(v, f, c)
def bolt_(r, L, c): return join([hexa(r, r * .75, c), *[lathe([(r * .5, y), (r * .58, y + .03), (r * .5, y + .06)], c * .9, 12) for y in np.arange(r * .75, r * .75 + L, .075)], cyl(r * .5, r * .5, L, c, 12, r * .7)])
def beam(L, w=.42): return join([box(L, .07, w, sd, .015, 1).move(0, w / 2, 0), box(L, .07, w, sd, .015, 1).move(0, -w / 2, 0), box(L, w, .08, st * .9, 0)])
# podlaha
for i in range(5):
    for j in range(3): ID(box(2.24, .22, 2.16, mix(st, lt, U(.0, .35)), .04, 1), -4.56 + i * 2.28, -2.2 + j * 2.2, .22); [ID(orb(.055, lt, (1, .6, 1), 7, 5), -4.56 + i * 2.28 + a * .98, -2.2 + j * 2.2 + b * .94, .34) for a in (-1, 1) for b in (-1, 1)]
for k in range(22): x = -5.5 + k * .524; ID(box(.5, .24, .22, yel if k % 2 else dk, .02, 1), x, 3.3, .22); (k < 13) and [ID(box(.22, .24, .5, yel if k % 2 else dk, .02, 1), s * 5.82, -3.1 + k * .524, .22) for s in (-1, 1)]
# stěna z panelů mezi nosníky, na ní web točí kola
for i in range(4):
    for j in range(3): ID(box(2.0, 2.05, .2, mix(sd, st, U(.1, .45)), .05, 1), -2.1 + i * 2.02, -2.42, 1.4 + j * 2.1); [ID(orb(.05, lt, (1, 1, .6), 7, 5), -2.1 + i * 2.02 + a * .86, -2.3, 1.4 + j * 2.1 + b * .88) for a in (-1, 1) for b in (-1, 1)]
for x in (-3.3, 5.15): ID(beam(6.9, .6).move(rz=PI / 2), x, -2.45, 3.7); ID(box(1.0, .16, 1.0, st, .03, 1), x, -2.4, .4); [ID(hexa(.1, .1, lt), x + a * .36, -2.4 + b * .36, .48) for a in (-1, 1) for b in (-1, 1)]
ID(beam(9.4, .56), .95, -2.45, 7.2); ID(box(1.6, .5, .1, yel, .03, 1), 3.4, -2.16, 7.2); ID(text('5 t', .4, dk, .01), 3.4, -2.1, 7.2)
for x in (-3.3, 5.15): ID(flat([(0, 0), (1.3, 0), (0, 1.3)], .1, st), x + (-1 if x > 0 else 0) * 0, -2.5, 5.6, rz=0 if x < 0 else PI / 2)
hook = join([tube(bow([[0, 1.5, 0], [0, .5, 0], [.02, .2, 0], [.24, -.05, 0], [.46, .12, 0], [.4, .34, 0]], 18), np.linspace(.05, .1, 18), yel, 9), box(.5, .5, .3, yel, .06, 1).move(0, 1.2, 0), *[rod((s * .14, 1.4, 0), (s * .14, 3.0, 0), .025, dk, 5) for s in (-1, 1)]]); ID(hook, 4.05, -1.75, 4.2)
# pracovní stůl se svěrákem
bench = join([planks(2.7, 1.1, .14, 5, '#c99258', '#a8713f', I.rng).move(rx=PI / 2).move(0, 1.2, 0), *[box(.18, 1.15, .18, hexc('#8a5c34'), .02, 1).move(a * 1.18, .58, b * .4) for a in (-1, 1) for b in (-1, 1)], box(2.3, .12, .8, hexc('#9b6a3e'), .02, 1).move(0, .38, 0)]); red = hexc('#d8443a')
vise = join([box(.7, .16, .5, red, .04, 1).move(0, .08, 0), box(.2, .46, .56, red, .04, 1).move(-.2, .36, 0), box(.18, .42, .56, red * .88, .04, 1).move(.22, .34, 0), rod((.3, .3, 0), (.72, .3, 0), .06, lt, 8), rod((.68, .3, -.22), (.68, .3, .22), .03, lt, 6)])
wrench = join([box(1.3, .08, .2, lt, .03, 1), *[flat([(math.cos(a) * .27, math.sin(a) * .27) for a in np.linspace(.62, TAU - .62, 13)] + [(.02, -.12), (-.04, 0), (.02, .12)], .09, lt).move(rx=PI / 2).move(ry=0 if s > 0 else PI).move(s * .78, .045, 0) for s in (-1, 1)]])
ID(bench, -4.5, -1.35, .33, ry=.12); ID(vise, -5.2, -1.25, 1.6, ry=.3); ID(wrench.copy(), -4.1, -1.35, 1.62, ry=.5, k=.7); ID(join([hexa(.2, .16, yel, .1).move(0, 0, 0), hexa(.16, .13, lt, .08).move(.42, 0, .1)]), -3.7, -.98, 1.6)
def toolbox():
    P = [box(1.7, 1.2, .95, red, .06, 1).move(0, .72, 0), box(1.76, .1, 1.0, red * .8, .03, 1).move(0, 1.36, 0)]; P += [box(1.5, .27, .06, mix(red, 1, .12), .02, 1).move(0, .36 + i * .33, .49) for i in range(3)] + [box(.6, .05, .06, lt, .02, 1).move(0, .42 + i * .33, .55) for i in range(3)] + [cyl(.13, .13, .1, dk, 12).move(rx=PI / 2).move(a * .65, .13, b * .4 - .05) for a in (-1, 1) for b in (-1, 1)]
    return join(P + [join([rod((-.5, 1.4, .0), (.3, 1.62, .1), .05, lt, 8), box(.3, .16, .16, hexc('#f0b830'), .05, 1).move(rz=.27).move(-.55, 1.42, 0)])])
ID(toolbox(), 1.6, -1.0, .33, ry=-.18); ID(wrench, .2, 4.15, .12, ry=.35, k=1.25)
def spring(): a = np.linspace(0, 6 * TAU, 100); return tube(np.column_stack([np.cos(a) * .3, a / TAU * .2 + .06, np.sin(a) * .3]), .055, hexc('#e8863a'), 6)
ID(spring(), 3.1, .1, .33); ID(spring(), 2.4, 3.9, .28, rz=PI / 2, ry=.5)
for x, z, r, c, k in [(-6.6, 1.0, .5, yel, .4), (5.9, 4.2, .52, lt, 1.1), (-2.0, 5.3, .42, hexc('#2ed3b7'), .2), (6.9, 2.5, .34, yel, 0), (-6.7, 3.2, .36, lt, .8)]: I.add(hexa(r, r * .62, c, r * .52).move(ry=k).move(x, I.y(x, z) + .02, z))
for x, z, r, L, c, rx, ry in [(3.6, 5.3, .32, 1.2, lt, 1.35, .7), (-5.9, 4.7, .28, 1.0, lt, 1.4, -.8), (-.2, 6.6, .24, .9, yel, 1.42, 1.9)]: I.add(bolt_(r, L, c).move(rx=rx).move(ry=ry).move(x, I.y(x, z) + r * .8, z))
def drum(c): c = hexc(c); return join([lathe([(.4, 0), (.42, .03), (.4, .06), (.4, .42), (.43, .45), (.4, .48), (.4, .84), (.43, .87), (.4, .9), (.4, 1.2), (.42, 1.23), (.4, 1.26), (.37, 1.22), (.001, 1.22)], c, 20), cyl(.07, .07, .05, lt, 8, 1.22).move(.2, 0, .1)])
ID(drum('#2f7ad8'), 5.1, -.8, .33); ID(drum('#e8863a'), 5.0, .2, .33); I.add(drum('#2f7ad8').move(rz=PI / 2, ry=.5).move(7.2, I.y(7.2, .7) + .4, .7))
for i in range(6): x, y = [(-.33, 0), (0, 0), (.33, 0), (-.165, .28), (.165, .28), (0, .56)][i]; I.add(lathe([(.16, 0), (.16, 2.4), (.12, 2.4), (.12, 2.3), (.001, 2.3)], mix(st, lt, .3 + .1 * i), 12).move(rx=PI / 2).move(ry=.35).move(-7.3 + x, I.y(-7.0, -1.2) + .15 + y, -1.9))
I.tree('pine', [(-7.9, -2.4, 1.05), (-6.9, -4.6, 1.25), (7.8, -2.6, 1.15), (6.6, -5.3, 1.3), (-2.9, -6.6, 1.3), (1.6, -7.1, 1.2), (4.2, -6.4, 1.05)]).tree('oak', [(-7.9, .9, .62), (7.7, 3.6, .55)])
for b in [(6.7, 5.4, .5), (-7.0, 5.6, .5), (8.0, -.6, .6), (2.2, 7.6, .45)]: I.bush(*b)
I.rocks(28).lawn(900, [(4.6, 5.9, 2, 12), (-6.4, 4.0, 0, 8), (1.0, 5.6, 0, 12), (7.2, 1.6, 1, 8), (-3.0, 7.0, 1, 8)], [(5.4, 5.0, .6), (-6.6, 2.0, .6), (.8, 7.6, .45)], lim=.88)
I.save('EngiTab z Blenderu.', far=1.4)
