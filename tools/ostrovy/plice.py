#!/usr/bin/env python3
"""Nekouřím: strom ve tvaru plic, zlomená cigareta s novým výhonkem a květináč z popelníku."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from veci import *

I = Isle('plice', 9, 239, 1.7, .18, .8, cove=(1.0, .5), path=[[[4.4, 7.6], [3.6, 6.2], [1.2, 6.0], [-.6, 4.0], [-.8, 1.6]]], grass=('#97d76a', '#5fb155', '#caf08a')); U = I.rng.uniform; rng = I.rng; Y = I.y; y0 = 1.7 + math.tan(.18) - .05
# kmen a větve jako průdušnice a průdušky
def limb_(pts, r0, r1, n=18):
    p = bow(pts, n); t = tube(p, np.linspace(r0, r1, n), hexc('#8a5a3a'), 12); a = np.tile(np.arange(12) / 12 * TAU, n); ring = np.repeat(np.arange(n), 12); k = 1 + .1 * np.sin(a * 5 + ring * .3) + .05 * np.sin(ring * 1.9); c = p[ring]; body = t.v[:n * 12]; t.v[:n * 12] = c + (body - c) * k[:, None]; t.c[:n * 12] = mix(hexc('#6b4229'), hexc('#b8845a'), .5 + .5 * np.sin(a * 5 + ring * .3)); return t
P = [limb_([[0, -.3, 0], [0, .6, 0], [.02, 2.0, 0], [0, 3.5, 0]], .72, .4, 22)]
for s in (-1, 1): P += [limb_([[0, 3.1, 0], [s * .5, 3.95, 0], [s * 1.5, 4.7, .1], [s * 2.3, 5.5, .1]], .36, .2), limb_([[s * 1.1, 4.4, 0], [s * 1.9, 4.2, .3], [s * 2.6, 3.7, .3]], .2, .09, 12), limb_([[s * 1.9, 5.05, .1], [s * 1.85, 6.2, 0], [s * 1.6, 7.3, 0]], .2, .07, 12), limb_([[s * 2.3, 5.5, .1], [s * 3, 5.9, .2], [s * 3.3, 6.6, .2]], .15, .06, 10), limb_([[s * .7, 4.1, .1], [s * .9, 5.0, .3], [s * .95, 6.0, .3]], .13, .05, 10)]
for i in range(7): a = i / 7 * TAU + .4; P.append(limb_([[math.cos(a) * .35, .7, math.sin(a) * .35], [math.cos(a) * 1.0, .16, math.sin(a) * 1.0], [math.cos(a) * 1.7, -.05, math.sin(a) * 1.7], [math.cos(a + .2) * 2.3, -.22, math.sin(a + .2) * 2.3]], .26, .06, 11))
I.add(join(P).move(0, y0, -1)); I.keep.append((0, -1, 1.5)); I.solid.append(lathe([(.8, 0), (.45, 3)], (1, 1, 1), 8).move(0, y0, -1)); I.solid += [lathe([(.01, -2.6), (1.7, -1.2), (1.5, 1.4), (.01, 2.7)], (1, 1, 1), 10).move(s * 2.4, y0 + 5.5, -1) for s in (-1, 1)]
def lobe():  # pravý lalok, levý udělá web zrcadlením
    core, leaves = [], []; g0, g1 = hexc('#2f7a3e'), hexc('#58ac4a')
    def edge(v): return 1.78 * (1.12 if v < 0 else 1 - v * .42)
    for i in range(22):
        v = -1 + 2 * (i + .5) / 22; a = i * 2.39996; r = math.sqrt(1 - v * v); x = max(-.86 - (.12 if v < -.1 else 0), math.cos(a) * r * edge(v) * .78); s = lathe([(math.sin(k / 6 * PI) + 1e-4, -math.cos(k / 6 * PI)) for k in range(7)], g0, 9); s.v *= (1 + fbm(s.v, 2, 2, i) * .2)[:, None] * U(.5, .64); s.c = mix(g0, g1, smooth(-.6, .8, s.v[:, 1])); core.append(s.move(x, v * 2.5, math.sin(a) * r * 1.02))
    for i in range(600):
        v = -1 + 2 * (i + .5) / 600; a = i * 2.39996; r = math.sqrt(1 - v * v)
        if math.sin(a) < -.72: continue
        x = max(-1.18 - (.14 if v < -.1 else 0), math.cos(a) * r * edge(v) * 1.08); p = np.array([x, v * 2.98, math.sin(a) * r * 1.55]) * U(.93, 1.04); n = np.array([math.cos(a) * r, v * .7 + .3, math.sin(a) * r * 1.1]); n /= np.linalg.norm(n); pink = rng.random() < .13; l = leafy(3, U(.47, .65) * (.8 if pink else 1), hexc('#ff86b4') if pink else hexc('#3f9a44'), hexc('#ffd3e4') if pink else mix(hexc('#79cc50'), hexc('#c0ee78'), rng.random())); q = Vector((0, 1, 0)).rotation_difference(Vector(n + rng.normal(size=3) * .28).normalized()); l.move(ry=U(0, TAU)); l.v = l.v @ np.array(q.to_matrix()).T + p; l.n = np.tile(n, (len(l.v), 1)); leaves.append(l)
    a = normals(join(core)); b = join(leaves); b.n = np.concatenate([l.n for l in leaves]); o = join([a, b]); o.n = np.concatenate([a.n, b.n]); return o
LB = lobe(); d = np.hypot(np.hypot(LB.v[:, 0] / 1.9, LB.v[:, 1] / 3.0), LB.v[:, 2] / 1.6); aoL = np.clip(.45 + .55 * smooth(.5, 1.0, d), 0, 1) * (.8 + .2 * smooth(-2.6, 1, LB.v[:, 1]))
# cigareta: dva kusy, natržené konce s tabákem
pap, tob, cork = hexc('#fbf8f0'), hexc('#b98650'), hexc('#e8a04c')
def strands(n, x, s): return [rod((x, U(-.4, .4), U(-.4, .4)), (x + s * U(.2, .62), U(-.5, .5), U(-.5, .5)), .022, mix(hexc('#8a5a30'), hexc('#dcb074'), rng.random()), 3) for _ in range(n)]
def torn(x0, x1, end, col):  # válec s roztřepeným okrajem na konci x1
    n = 26; a = np.arange(n) / n * TAU; v, c, f = [], [], []
    for i, x in enumerate(np.linspace(x0, x1, 7)): jag = (U(-.16, .16, n) + .1 * np.sin(a * 5)) if i == 6 and end else 0; v += list(np.column_stack([np.full(n, x) + jag, np.sin(a) * .62, np.cos(a) * .62])); c += [col] * n
    for i in range(6):
        for j in range(n): A, B = i * n + j, i * n + (j + 1) % n; q = [(A, B, A + n), (B, B + n, A + n)] if x1 > x0 else [(A, A + n, B), (B, A + n, B + n)]; f += q
    p = Part(v, f, c); b = Part(p.v * (1, .96, .96), p.f[:, ::-1], p.c * .9); return join([p, b])
c1 = join([lathe([(.001, -3.86), (.6, -3.86), (.63, -3.82), (.63, -1.96)], cork, 26).move(rz=-PI / 2) if False else tube([[-3.86, 0, 0], [-1.94, 0, 0]], .632, cork, 26), *[orb(.035, hexc('#c97f30'), (1, 1, .4), 6, 4).move(-3.7 + (i % 9) * .2, math.sin(i * 2.1) * .63, math.cos(i * 2.1) * .63) for i in range(48)], lathe([(.635, -.05), (.645, 0), (.635, .05)], hexc('#d8b04a'), 26).move(rz=PI / 2).move(-1.9, 0, 0), torn(-1.96, .38, True, pap), tube([[-1.9, 0, 0], [.3, 0, 0]], .57, tob, 18), *strands(46, .28, 1)]); c2 = join([torn(2.2, .02, True, pap), tube([[.1, 0, 0], [2.1, 0, 0]], .57, tob, 18), *strands(40, .1, -1)]); ash = tube(np.column_stack([np.linspace(2.12, 2.66, 6), 0 * np.arange(6), 0 * np.arange(6)]), np.array([.63, .62, .58, .5, .36, .16]), hexc('#6a625c'), 20); nn = fbm(ash.v, 3, 3, 2); ash.v += (ash.v - (2.3, 0, 0)) * nn[:, None] * .2; ash.c = mix(hexc('#3a3634'), hexc('#b3aca4'), smooth(-.3, .35, nn)); c2 = join([c2, ash]); C1, C2 = normals(weld(c1), 50), normals(weld(c2), 50); I.keep += [(x, 4.2, .95) for x in (-1.6, -.6, .4, 1.4, 2.4, 3.4)]
def sprout():
    P = [tube(bow([[0, 0, 0], [.07, .7, 0], [-.05, 1.3, .03], [0, 1.75, .05]], 10), np.linspace(.09, .035, 10), hexc('#5aa83e'), 7)]
    for y, a, k, li in ((.6, .4, .95, .5), (.85, 3.5, .9, .55), (1.15, 1.9, .8, .7), (1.3, 5.2, .75, .8), (1.72, .9, .6, 1.1), (1.74, 3.9, .55, 1.15)): l = leafy(7, k, hexc('#5cb83e'), hexc('#b9f070')); l.v[:, 2] *= 1.15; l.v[:, 1] -= l.v[:, 0] ** 2 * .35; P.append(l.move(rz=li).move(ry=a).move(0, y, .02))
    return normals(join(P))
SP = sprout()
# květináč z popelníku, sloupek mincí, jablko a lahev s vodou
px, pz = -3.0, 5.0; gl = hexc('#8fd0dc'); I.add(join([lathe([(.8, 0), (.95, .06), (1.05, .42), (1.02, .46), (.86, .44), (.8, .16), (.001, .15)], gl, 26), *[box(.3, .14, .24, gl * .92, .04, 1).move(ry=-a).move(math.cos(a) * .97, .44, math.sin(a) * .97) for a in (0, TAU / 3, 2 * TAU / 3)], lathe([(.84, .3), (.4, .38), (.001, .4)], hexc('#6b4a34'), 18)]).move(px, Y(px, pz) - .02, pz)); I.keep.append((px, pz, 1.0))
for i in range(11): a = i * 2.4; r = .18 + .05 * (i % 5); I.at[f'flower{i % 3}'].append([px + math.cos(a) * r * 1.6, Y(px, pz) + .32, pz + math.sin(a) * r * 1.6, U(1.2, 1.7), U(0, 6), 1])
mx, mz = 5.2, 3.4; [I.add(join([lathe([(.3, 0), (.32, .02), (.32, .08), (.3, .1), (.001, .1)], hexc('#ffce45'), 20), lathe([(.22, .1), (.22, .115), (.2, .115)], hexc('#d99a22'), 16)]).move(rx=U(-.03, .03)).move(mx + x + U(-.03, .03), Y(mx, mz) + i * .1, mz + z + U(-.03, .03))) for x, z, n in ((0, 0, 9), (.68, .15, 5), (.3, .6, 3)) for i in range(n)]; I.keep.append((mx + .3, mz + .2, .8))
ax, az = -5.6, 4.0; ap = lathe([(.1, .04), (.3, .0), (.46, .16), (.5, .42), (.42, .68), (.22, .78), (.06, .7), (.001, .68)], hexc('#e2382f'), 20); ap.c = mix(hexc('#c0261f'), hexc('#ff7a4a'), smooth(-.3, .5, ap.v[:, 0])); I.add(join([ap, rod((0, .68, 0), (.08, .98, .03), .03, hexc('#6b4229'), 5), leafy(5, .4, hexc('#4c9a3e'), hexc('#9adf60')).move(rz=.3).move(.06, .86, 0)]).move(ax, Y(ax, az) - .02, az)); I.keep.append((ax, az, .6))
I.tree('oak', [(-7.4, -2.8, .9), (7.4, -2.6, .95), (7.1, 1.2, .7), (-4.4, -5.8, 1.1), (4.6, -5.9, 1.05), (.2, -7.0, 1.0), (-7.8, 1.8, .6)]).tree('pine', [(-6.4, -4.6, 1.0), (6.6, -4.8, 1.1)])
for b in [(-6.4, 5.4, .55), (6.4, 5.2, .5), (8.0, -.4, .6), (-2.0, 7.4, .45)]: I.bush(*b)
I.rocks(26).lawn(1100, [(-1.4, 2.6, 0, 14), (3.6, 1.8, 1, 12), (-3.4, 1.4, 2, 12), (1.6, 7.2, 0, 10), (-5.4, 2.2, 0, 8), (5.8, 1.9, 2, 9), (-.9, 6.6, 1, 8)], [(-4.4, 5.9, .55), (4.7, 5.4, .55), (-1.7, .3, .7), (1.7, .4, .7)], lim=.9)
I.save('Nekouřím z Blenderu.', {'lobe':pack(LB, aoL), 'cig':[pack(C1, own(C1, .5)), pack(C2, own(C2, .5))], 'sprout':pack(SP)}, far=1.6)
