#!/usr/bin/env python3
"""Rovnice standardního modelu: modrý ostrov s krystaly, prstencem urychlovače a kameny s částicemi."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from veci import *

I = Isle('higgs', 7.2, 53, 1.3, .12, .7, cove=(1.35, .4), path=[[[1.6, 6.9], [1.0, 5.4], [.6, 4.2]]], grass=('#5f86c9', '#3a5a9e', '#8fb2ea'), sand=('#b9c6e6', '#93a6d4', '#5a6ea8'), stone=('#8f9cc4', '#5c6897', '#b4b6dc'), dirt=('#a9b8e0', '#8496c8')); U = I.rng.uniform; Y = I.y
# prstenec urychlovače kolem podstavce
n = 20; bl, or_, si, dk = map(hexc, ('#3f6fe0', '#f28a3c', '#d5dcec', '#39497c'))
for i in range(n):
    a = (i + .5) / n * TAU; x, z = math.cos(a) * 3.55, math.sin(a) * 3.55; y = 1.3 - z * math.tan(.12) + .34
    I.add(join([box(.92, .5, .5, bl if i % 5 else or_, .1, 2), box(.94, .1, .53, si, .02, 1).move(0, .12, 0), box(.12, .58, .58, si, .03, 1).move(-.44, 0, 0), box(.12, .58, .58, si, .03, 1).move(.44, 0, 0), box(.3, .4, .3, dk, .03, 1).move(0, -.36, 0)]).move(rx=0, ry=PI / 2 - a).move(rx=.12).move(x, y, z))
an = np.linspace(0, TAU, 61); I.add(tube(np.column_stack([np.cos(an) * 3.55, 1.64 - np.sin(an) * 3.55 * math.tan(.12), np.sin(an) * 3.55]), .15, si, 8)); I.keep.append((0, 0, 4.0))
# kameny s částicemi, znaky svítí zvlášť
glyph = []; signs = ['u', 'd', 'c', 's', 't', 'b', 'e', 'μ', 'τ', 'γ', 'g', 'Z', 'W', 'H']
for i, s in enumerate(signs):
    a = -.42 + i / (len(signs) - 1) * (PI + .84); rr = 5.35 if i % 2 else 5.05
    if 1.05 < a < 1.62: continue
    x, z = math.cos(a) * rr, math.sin(a) * rr; h = U(1.15, 1.5); ry = PI / 2 - a; p = box(.86, h, .3, mix(hexc('#8f9cc4'), hexc('#6c78a8'), U()), .07, 2); p.v += (p.v / np.maximum(np.linalg.norm(p.v, axis=1), .1)[:, None]) * fbm(p.v, 2.2, 3, i)[:, None] * .07; tl = U(-.06, .06); I.add(p.move(rz=tl, ry=ry).move(x, Y(x, z) + h * .42, z)); I.keep.append((x, z, .5))
    try: g = text(s, .62, hexc('#ffffff'), .012)
    except Exception: continue
    if len(g.v) < 3: continue
    glyph.append(g.move(0, h * .06, .17).move(rz=tl, ry=ry).move(x, Y(x, z) + h * .42, z))
GL = normals(weld(join(glyph)), 40)
def crystal(seed):
    r = np.random.default_rng(seed); P = []
    for i in range(6): L = r.uniform(.5, 1.0) * (1.25 if i == 0 else .72); w = r.uniform(.1, .17) * (1.3 if i == 0 else 1); a = r.uniform(0, TAU); t = 0 if i == 0 else r.uniform(.3, .7); c = lathe([(w * .8, -.15), (w, L * .3), (w * .92, L * .78), (.004, L)], (1, 1, 1), 6); c.c = mix(hexc('#8f9fe8'), hexc('#ffffff'), smooth(0, L, c.v[:, 1])); P.append(c.move(ry=r.uniform(0, 6)).move(rz=t).move(ry=a))
    return normals(join(P), 20)
CR = [crystal(2), crystal(9)]; at = [[], []]
for i in range(60):
    if sum(map(len, at)) >= 30: break
    a = U(0, TAU); e = U(4.3, 6.5); x, z = math.cos(a) * e, math.sin(a) * e
    if not I.free(x, z, .15) or I.y(x, z) < .3 or any(math.hypot(x - o[0], z - o[2]) < .75 for g in at for o in g): continue
    at[i % 2].append([x, Y(x, z) - .03, z, U(.7, 1.6), U(0, TAU), 0, 1])
I.rocks(26, (.4, .95), sea=5).lawn(700, [(2.8, 5.0, 2, 10), (-2.6, 5.2, 0, 10), (4.6, 3.0, 2, 8), (-4.8, 2.4, 2, 8)], [], lim=.8)
I.save('Rovnice standardního modelu z Blenderu.', {'glyph':pack(GL), 'crystal':[pack(c, own(c, .4)) for c in CR], 'crystalAt':[spread(r, LO, HI) for r in at]}, far=1.2)
