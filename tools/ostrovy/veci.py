"""Předměty, které se hodí na víc ostrovech. Každý stojí na y = 0 kolem počátku."""
from priroda import *


def deck(p, h, tilt): return p.move(rx=tilt).move(0, h, 0)  # stejné naklonění jako deck() na webu
def deck_block(isle, h, tilt, x, y, z, w, hh, d, ry=0, t=None, kind='block'):
    m = Matrix.Rotation(tilt, 3, 'X') @ Matrix.Rotation(ry, 3, 'Y'); e = m.to_euler('ZXY'); c, s = math.cos(tilt), math.sin(tilt); isle.block(x, h + y * c - z * s, y * s + z * c, w, hh, d, e.x, e.y, e.z, t, kind)
def cyl(r0, r1, h, color, q=14, y=0): return lathe([(r0, y), (r1, y + h)], color, q)
def rod(a, b, r, color, q=6): return tube(np.linspace(np.array(a, float), np.array(b, float), 2), r, color, q)
def wire(a, b, r, color):  # tenká tyčka na dálku: tři stěny bez konců
    a, b = np.array(a, float), np.array(b, float); d = (b - a) / np.linalg.norm(b - a); u = np.cross(d, (0, 1, 0) if abs(d[1]) < .9 else (1, 0, 0)); u /= np.linalg.norm(u); w = np.cross(d, u); q = [(u * math.cos(t) + w * math.sin(t)) * r * 1.15 for t in (0, TAU / 3, 2 * TAU / 3)]; return Part([a + o for o in q] + [b + o for o in q], [t for i in range(3) for j in [(i + 1) % 3] for t in ((i, j, i + 3), (j, j + 3, i + 3))], color)
def orb(r, color, k=(1, 1, 1), n=16, m=10): p = lathe([(math.sin(i / m * PI) * r + 1e-4, -math.cos(i / m * PI) * r) for i in range(m + 1)], color, n); p.v = p.v * k; return p
def disc(r, h, color, q=20): return lathe([(r, 0), (r, h), (.001, h + .001)], color, q)
def flat(pts, d, color):
    """Deska z obrysu v rovině xy, tloušťka d dopředu."""
    n = len(pts); from mathutils.geometry import tessellate_polygon
    tri = tessellate_polygon([[Vector((x, y, 0)) for x, y in pts]]); v = [(x, y, d) for x, y in pts] + [(x, y, 0) for x, y in pts]; f = []; area = sum(pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1] for i in range(n)); ccw = area > 0
    for a, b, c in tri:
        A = (pts[b][0] - pts[a][0]) * (pts[c][1] - pts[a][1]) - (pts[c][0] - pts[a][0]) * (pts[b][1] - pts[a][1]); a, b, c = (a, b, c) if A > 0 else (a, c, b); f += [(a, b, c), (n + a, n + c, n + b)]
    for i in range(n): j = (i + 1) % n; f += [(i, n + i, j), (j, n + i, n + j)] if ccw else [(i, j, n + i), (j, n + j, n + i)]
    return Part(v, f, color)
def tile(w, h, d, c, s=1):  # střešní taška: jen horní plocha a spodní hrana, zbytek není vidět
    x, y, z = w / 2, h / 2, d / 2 * s; return Part([(-x, y, -z), (x, y, -z), (x, y, z), (-x, y, z), (-x, y, z), (x, y, z), (x, -y, z), (-x, -y, z)], np.array([(0, 2, 1), (0, 3, 2), (4, 6, 5), (4, 7, 6)])[:, ::s], c)
def roof(w, d, h, c, rng, tw=.22, n=5):
    """Sedlová střecha s řadami tašek, hřeben podél x ve výšce h."""
    P = []; k = hexc(c); L = math.hypot(d / 2, h); a = math.atan2(h, d / 2)
    for s in (-1, 1):
        P.append(box(w * .98, .04, L, k * .6, 0).move(rx=s * a).move(0, h / 2 - .03, s * d / 4))
        for i in range(n):
            t = (i + .5) / n; m = max(4, round(w / tw))
            for j in range(m): P.append(tile(w / m * .97, .05, L / n * 1.25, mix(k * .82, np.clip(k * 1.18, 0, 1), rng.random()), s).move(rx=s * (a + .07)).move(-w / 2 + (j + .5) * w / m, h * (1 - t) + .02, s * d / 2 * t * 1.02))
    P.append(tube([[-w / 2 - .02, h + .05, 0], [w / 2 + .02, h + .05, 0]], .055, k * .8, 6)); return join(P)
def text(txt, size, color, d=.02):
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = txt; cu.size = size; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.resolution_u = 2; cu.extrude = d; o = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(o); m = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bm = bmesh.new(); bm.from_mesh(m); bpy.data.objects.remove(o); return from_bm(bm, color)
def planks(w, h, d, n, c0, c1, rng, along='x', gap=.015):
    """Prkna vedle sebe: w x h, tloušťka d."""
    P = []
    for i in range(n): k = mix(hexc(c0), hexc(c1), rng.random()); P.append(box(w, h / n - gap, d * rng.uniform(.9, 1.1), k, .012, 1).move(rng.uniform(-.01, .01), (i + .5) / n * h - h / 2, 0) if along == 'x' else box(w / n - gap, h, d * rng.uniform(.9, 1.1), k, .012, 1).move((i + .5) / n * w - w / 2, rng.uniform(-.01, .01), 0))
    return join(P)
def pennant(h, color, c2='#fff4e0', wave=.12, L=1.1, w=.62):
    P = [cyl(.05, .035, h, hexc('#7a5a3c'), 7), orb(.075, hexc('#ffc94a'), n=8, m=6).move(0, h + .05, 0)]; n = 7; v, c, f = [], [], []
    for i in range(n): t = i / (n - 1); z = math.sin(t * 5) * wave * t; hh = w * (1 - t * .5) / 2; v += [(t * L, h - .1 - w / 2 + hh, z), (t * L, h - .1 - w / 2 - hh, z)]; k = hexc(color) if i % 3 else hexc(c2); c += [k, k]
    for i in range(n - 1): a = i * 2; f += [(a, a + 1, a + 2), (a + 1, a + 3, a + 2), (a, a + 2, a + 1), (a + 1, a + 2, a + 3)]
    return join(P + [Part(v, f, c)])
def hay(rng, w=1.1, h=.62, d=.7):
    p = box(w, h, d, hexc('#e0b84e'), .07, 2); n = fbm(p.v * (3, 1, 3), 3, 2, 4); p.c = mix(hexc('#c99a35'), hexc('#f2d676'), smooth(-.4, .4, n)); P = [p.move(0, h / 2, 0)]
    for x in (-w * .25, w * .25): P.append(box(.05, h + .03, d + .03, hexc('#b8452f'), .01, 1).move(x, h / 2, 0))
    for _ in range(14): a = rng.uniform(0, TAU); P.append(rod((rng.uniform(-w / 2, w / 2), rng.uniform(.1, h), d / 2 * rng.choice([-1, 1])), (rng.uniform(-w / 2, w / 2) * 1.05, rng.uniform(.1, h), d / 2 * 1.16 * rng.choice([-1, 1])), .012, hexc('#f7e08c'), 3)) if False else None
    return join(P)
def cone_mark(k=1.): p = lathe([(.17, .05), (.13, .2), (.105, .28), (.06, .44), (.03, .5), (.001, .5)], hexc('#ff7a1c'), 14); p.c = np.where(((p.v[:, 1] > .19) & (p.v[:, 1] < .3))[:, None], hexc('#fff6ea'), p.c); return join([box(.42, .05, .42, hexc('#e8661a'), .02, 1).move(0, .025, 0), p]).move(k=k)
def tyre(c='#23262f'): a = np.linspace(0, TAU, 17); return tube(np.column_stack([np.cos(a) * .22, a * 0 + .12, np.sin(a) * .22]), .12, hexc(c), 8)
def signpost(boards, h=2.2):
    P = [cyl(.09, .075, h, hexc('#8a5f3c'), 8), lathe([(.1, h), (.02, h + .12)], hexc('#6b472c'), 8)]
    for y, c, s in boards: o = [(-.7, -.2), (.55, -.2), (.82, 0), (.55, .2), (-.7, .2)]; o = o if s > 0 else [(-x, y0) for x, y0 in o][::-1]; P += [flat(o, .09, hexc(c)).move(s * .2, y, .06), flat([(x * .86, y0 * .72) for x, y0 in o], .012, mix(hexc(c), 1, .35)).move(s * .2, y, .15)]
    return join(P)
def lantern(k=1., glow='#ffd27a'): d = hexc('#3b3f4c'); return join([cyl(.16, .16, .05, d, 10), cyl(.12, .12, .24, hexc(glow), 8, .05), *[rod((math.cos(a) * .13, .05, math.sin(a) * .13), (math.cos(a) * .13, .3, math.sin(a) * .13), .012, d, 4) for a in (0, PI / 2, PI, 3 * PI / 2)], lathe([(.17, .29), (.15, .34), (.05, .42), (.001, .43)], d, 10), tube(bow([[-.09, .4, 0], [0, .56, 0], [.09, .4, 0]], 7), .012, d, 4)]).move(k=k)
def fence(pts, y, rng, c0='#b98a58', c1='#8a5f3a', h=.7):
    P = []
    for (ax, az), (bx, bz) in zip(pts[:-1], pts[1:]):
        L = math.hypot(bx - ax, bz - az); n = max(1, round(L / .95)); q = [(ax + (bx - ax) * i / n, az + (bz - az) * i / n) for i in range(n + 1)]
        for i, (x, z) in enumerate(q):
            P.append(box(.13, h + .15, .13, mix(hexc(c0), hexc(c1), rng.random()), .03, 1).move(rz=rng.uniform(-.05, .05)).move(x, y(x, z) + h / 2, z))
            if i: X, Z = q[i - 1]; P += [rod((X, y(X, Z) + h * k, Z), (x, y(x, z) + h * k + rng.uniform(-.03, .03), z), .045, mix(hexc(c0), hexc(c1), rng.random()), 5) for k in (.42, .8)]
    return join(P)
def log(L, r, rng, c='#7d5636'):
    n = 14; p = tube(np.column_stack([np.linspace(-L / 2, L / 2, 5), 0 * np.arange(5) + r, 0 * np.arange(5)]), r, hexc(c), n); a = np.arctan2(p.v[:, 1] - r, p.v[:, 2]); k = 1 + .06 * np.sin(a * 5) + .03 * np.sin(a * 11); p.v[:, 1] = r + (p.v[:, 1] - r) * k; p.v[:, 2] *= k; p.c = mix(hexc('#5f4029'), hexc('#97704a'), smooth(-1, 1, np.sin(a * 7))); P = [p]
    for s in (-1, 1):
        for q, col in ((.92, '#d9ab74'), (.62, '#b98550'), (.34, '#e2bb86')): e = lathe([(r * q, 0), (r * q, .012 * (3.4 - q * 3)), (.001, .012 * (3.4 - q * 3))], hexc(col), 12).move(rz=-s * PI / 2).move(s * L / 2, r, 0); P.append(e)
    return join(P)
