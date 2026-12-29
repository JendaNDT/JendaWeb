"""Společné nástroje pro ostrovy modelované v Blenderu: tvary, barvy, předem spočítané stíny a uložení pro web.

Souřadnice jsou stejné jako na webu: x doprava, y nahoru, z k divákovi, hladina je y = 0.
Potřebuje Blender jako balíček: pip install bpy numpy (ověřeno s 5.3.1).
"""
import base64, json, math
from pathlib import Path
import bpy  # musí být první, teprve on zpřístupní bmesh a mathutils
import bmesh, numpy as np
from mathutils import Matrix, Vector, noise
from mathutils.bvhtree import BVHTree

TAU = math.tau
def hexc(s): return np.array([int(s[i:i + 2], 16) / 255 for i in (1, 3, 5)])  # barvy zůstávají v sRGB, převede je web
def smooth(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): t = np.asarray(t, float)[..., None]; return a + (b - a) * t
def shore(a, s): return 1 + .06 * np.sin(a * 3 + s) + .045 * np.sin(a * 5 + s * 2.1) + .025 * np.sin(a * 9 + s * 3.7)  # stejně jako ve svet.js
def fbm(p, scale=1., oct=4, seed=0.): return np.array([noise.fractal(Vector((q[0] * scale + seed, q[1] * scale - seed, q[2] * scale + seed * .7)), 1., 2., oct) for q in p])


class Part:
    """Kus geometrie: body, trojúhelníky a barva bodů."""
    def __init__(s, v, f, c): s.v = np.asarray(v, float).reshape(-1, 3); s.f = np.asarray(f, int).reshape(-1, 3); s.c = np.broadcast_to(np.asarray(c, float), s.v.shape).copy(); s.n = None
    def move(s, x=0, y=0, z=0, rx=0, ry=0, rz=0, k=1, order='XYZ'):
        from mathutils import Euler
        m = np.array(Euler((rx, ry, rz), order).to_matrix()); s.v = (s.v * k) @ m.T + (x, y, z); return s
    def tint(s, fn): s.c = np.clip(fn(s.v, s.c), 0, 1); return s
    def copy(s): return Part(s.v.copy(), s.f.copy(), s.c.copy())


def join(parts):
    v, f, c, n = [], [], [], 0
    for p in parts: v.append(p.v); f.append(p.f + n); c.append(p.c); n += len(p.v)
    return Part(np.concatenate(v), np.concatenate(f), np.concatenate(c))


def from_bm(bm, color):
    bmesh.ops.triangulate(bm, faces=bm.faces); bm.verts.ensure_lookup_table(); bm.verts.index_update()
    p = Part([v.co[:] for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces], color); bm.free(); return p


def box(w, h, d, color, bevel=.04, seg=2):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(w, h, d), verts=bm.verts)
    if bevel: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bevel, w / 2.2, h / 2.2, d / 2.2), segments=seg, profile=.6, affect='EDGES')
    return from_bm(bm, color)


def lathe(pts, color, q=20, squash=None):
    """Rotační tvar kolem osy y, pts = [poloměr, výška] zdola nahoru. squash(úhel) mění průřez."""
    pts = np.array(pts, float); a = np.arange(q) / q * TAU; k = np.array([squash(x) for x in a]) if squash else np.ones(q); v = []; f = []
    for r, y in pts: v += [(math.cos(b) * r * m, y, math.sin(b) * r * m) for b, m in zip(a, k)]
    for i in range(len(pts) - 1):
        for j in range(q): A, B = i * q + j, i * q + (j + 1) % q; f += [(A, A + q, B), (B, A + q, B + q)]
    n = len(v); v += [(0, pts[0][1], 0), (0, pts[-1][1], 0)]; t = (len(pts) - 1) * q
    for j in range(q): f += [(n, j, (j + 1) % q), (n + 1, t + (j + 1) % q, t + j)]
    return Part(v, f, color)


def tube(path, r, color, q=8):
    path = np.array(path, float); T = np.gradient(path, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; up = np.array([0, 1, 0]) if abs(T[0][1]) < .9 else np.array([1, 0, 0]); v, f = [], []; r = np.broadcast_to(r, len(path))
    for i, (p, t) in enumerate(zip(path, T)):
        s = np.cross(up, t); s /= np.linalg.norm(s); up = np.cross(t, s); v += [p + r[i] * (math.cos(a) * s + math.sin(a) * up) for a in np.arange(q) / q * TAU]
    for i in range(len(path) - 1):
        for j in range(q): A, B = i * q + j, i * q + (j + 1) % q; f += [(A, B, A + q), (B, B + q, A + q)]
    n = len(v); v += [path[0], path[-1]]; e = (len(path) - 1) * q
    for j in range(q): f += [(n, (j + 1) % q, j), (n + 1, e + j, e + (j + 1) % q)]
    return Part(v, f, color)


def rock(seed, color, k=(1, 1, 1), detail=3, cuts=9):
    """Kámen: koule přiseknutá náhodnými rovinami, takže má ostré hrany, a pak jemně zvlněná."""
    r = np.random.default_rng(seed); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=detail, radius=1); v = np.array([x.co[:] for x in bm.verts])
    for _ in range(cuts): n = r.normal(size=3); n /= np.linalg.norm(n); d = r.uniform(.62, .84); o = v @ n - d; v -= np.outer(np.maximum(o, 0) * .94, n)
    v += (v / np.linalg.norm(v, axis=1)[:, None]) * fbm(v, 2.4, 3, seed)[:, None] * .05; v *= k
    for x, p in zip(bm.verts, v): x.co = p
    return from_bm(bm, color)


def normals(p, sharp=None):
    """Hladké normály; hrany ostřejší než sharp (ve stupních) se rozdělí, aby zůstaly vidět."""
    fv = p.v[p.f]; fn = np.cross(fv[:, 1] - fv[:, 0], fv[:, 2] - fv[:, 0]); area = np.linalg.norm(fn, axis=1); keep = area > 1e-9; p.f, fn, area = p.f[keep], fn[keep], area[keep]; u = fn / area[:, None]
    if sharp is None: n = np.zeros_like(p.v); [np.add.at(n, p.f[:, i], fn) for i in range(3)]; p.n = n / np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]; return p
    c = math.cos(math.radians(sharp)); at = [[] for _ in range(len(p.v))]
    for i, f in enumerate(p.f): [at[k].append((i, s)) for s, k in enumerate(f)]
    v, col, nn, F = [], [], [], np.zeros_like(p.f)
    for k, faces in enumerate(at):  # plochy, které na sebe hladce navazují, sdílejí jeden bod
        left = list(faces)
        while left:
            grp = [left.pop()]; todo = list(grp)
            while todo: q = u[todo.pop()[0]]; near = [x for x in left if u[x[0]] @ q > c]; left = [x for x in left if x not in near]; grp += near; todo += near
            m = sum(fn[x[0]] for x in grp); l = np.linalg.norm(m); m = m / l if l > 1e-12 else u[grp[0][0]]
            for i, s in grp: F[i, s] = len(v)
            v.append(p.v[k]); col.append(p.c[k]); nn.append(m)
    q = Part(v, F, col); q.n = np.array(nn); return q


def weld(p, eps=1e-4, crisp=False):  # crisp: body různých barev nespojovat, přehyb zůstane ostrý
    k, ix, inv = np.unique(np.round(np.column_stack([p.v / eps, p.c * 24 * crisp])).astype(int), axis=0, return_index=True, return_inverse=True); return Part(p.v[ix], inv.reshape(-1)[p.f], p.c[ix])


class Light:
    """Předem spočítané stínění koutů: kolik oblohy je z bodu vidět."""
    def __init__(s, parts, rays=72, seed=1):
        p = join(parts); s.tree = BVHTree.FromPolygons([Vector(x) for x in p.v], [tuple(map(int, f)) for f in p.f]); r = np.random.default_rng(seed); u, w = r.random(rays), r.random(rays); s.d = np.stack([np.sqrt(u) * np.cos(TAU * w), np.sqrt(u) * np.sin(TAU * w), np.sqrt(1 - u)], 1)
    def at(s, v, n, far=3.2, eps=.025, sky=.35):
        out = np.ones(len(v))
        for i, (p, m) in enumerate(zip(v, n)):
            if m @ m < .25: continue  # bod bez plochy
            t = np.cross(m, (0, 1, 0) if abs(m[1]) < .9 else (1, 0, 0)); t /= np.linalg.norm(t); b = np.cross(m, t); o = Vector(p + m * eps); sm = 0.
            for d in s.d: q = d[0] * t + d[1] * b + d[2] * m; h = s.tree.ray_cast(o, Vector(q), far); sm += 1. if h[0] is None else (h[3] / far) ** .7 * .9
            out[i] = sm / len(s.d)
        return out


def pack(p, ao=None):
    """Úsporné uložení: poloha 16 bitů, normála a barva 8 bitů, čtvrtý bajt barvy je stínění."""
    lo, hi = p.v.min(0), p.v.max(0); size = float(max(hi - lo)) / 65535; q = np.round((p.v - lo) / size).astype('<u2'); n = np.round(np.clip(p.n, -1, 1) * 127).astype('i1'); a = np.ones(len(p.v)) if ao is None else ao; c = np.round(np.clip(np.column_stack([p.c, a]), 0, 1) * 255).astype('u1')
    # Pořadí bodů podle trojúhelníků zlepší stlačení i práci grafické karty.
    order = np.full(len(p.v), -1); k = 0; f = p.f.reshape(-1)
    for i in f:
        if order[i] < 0: order[i] = k; k += 1
    used = np.argsort(np.where(order < 0, 1 << 30, order))[:k]; f = order[f]; enc = lambda x: base64.b64encode(np.ascontiguousarray(x).tobytes()).decode()
    split = lambda x: np.diff(x.astype('i4'), axis=0, prepend=np.zeros((1, x.shape[1]), 'i4'))  # rozdíly sousedů se stlačí lépe
    return {'n':int(k), 'o':[round(float(x), 5) for x in lo], 's':size, 'p':enc(split(q[used]).astype('<i2').T), 'm':enc(split(n[used]).astype('i1').T), 'c':enc(split(c[used]).astype('i1').T), 'i':enc((np.diff(f, prepend=0)).astype('<i2' if k < 32768 else '<i4')), 'w':int(k >= 32768)}


def spread(rows, lo, hi):
    """Rozmístění drobností (tráva, květiny): sloupce převedené na bajty v zadaných mezích."""
    a = np.array(rows, float); lo, hi = np.array(lo, float), np.array(hi, float); q = np.round(np.clip((a - lo) / (hi - lo), 0, 1) * 65535).astype('<u2'); return {'n':len(a), 'lo':lo.tolist(), 'hi':hi.tolist(), 'd':base64.b64encode(np.ascontiguousarray(q.T).tobytes()).decode()}


def save(name, data, note):
    out = Path(__file__).resolve().parents[2] / 'uvod3d' / 'data' / (name + '.js'); out.parent.mkdir(exist_ok=True); out.write_text(f'// {note} Vygenerováno: tools/ostrovy/{name}.py, needitovat ručně.\nexport const DATA = {json.dumps(data, separators=(",", ":"))};\n', encoding='utf8'); import gzip; print(name, round(out.stat().st_size / 1024), 'kB, stlačeno', round(len(gzip.compress(out.read_bytes(), 9)) / 1024), 'kB')


def polar(R, seed, rings, S=124):
    """Síť ostrova z prstenců podle tvaru pobřeží, který zná i moře."""
    ang = np.arange(S) / S * TAU; x, z = [0.], [0.]
    for q in rings: rr = R * shore(ang, seed) * q; x += list(np.cos(ang) * rr); z += list(np.sin(ang) * rr)
    f = [(0, 1 + (j + 1) % S, 1 + j) for j in range(S)]
    for i in range(len(rings) - 1):
        for j in range(S): a, b = 1 + i * S + j, 1 + i * S + (j + 1) % S; f += [(a, b, a + S), (b, b + S, a + S)]
    return np.array(x), np.array(z), f


def window(a, c, w): d = np.abs((np.asarray(a) - c + math.pi) % TAU - math.pi); return 1 - smooth(w * .45, w, d)


def along(x, z, pts):
    """Vzdálenost od lomené čáry (pěšinky)."""
    best = np.full(np.shape(x), 99.)
    for (ax, az), (bx, bz) in zip(pts[:-1], pts[1:]): t = np.clip(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2), 0, 1); best = np.minimum(best, np.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)))
    return best


def bow(pts, n=24):
    """Hladká křivka danými body."""
    p = np.array(pts, float); p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); out = []
    for u in np.linspace(0, len(pts) - 1, n): i = min(int(u), len(pts) - 2); t = u - i; a, b, c, d = p[i:i + 4]; out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out)


def fuse(parts, voxel, target, color, relax=6):
    """Slije tvary do jedné hladké plochy (jako z modelíny) a zjednoduší ji."""
    p = join(parts); me = bpy.data.meshes.new('f'); me.from_pydata(p.v.tolist(), [], p.f.tolist()); o = bpy.data.objects.new('f', me); bpy.context.scene.collection.objects.link(o); r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; s = o.modifiers.new('s', 'SMOOTH'); s.iterations = relax; s.factor = .5
    n = len(o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.polygons) * 2; d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, target / n); m = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bm = bmesh.new(); bm.from_mesh(m); bpy.data.objects.remove(o); return from_bm(bm, color)


def spike(base, d, L, r, bend, color, q=9, n=9):
    """Zahnutý osten: od base směrem d, na konci stočený o bend."""
    d = np.array(d, float); d /= np.linalg.norm(d); b = np.array(bend, float); t = np.linspace(0, 1, n)[:, None]; return tube(np.array(base) + d * L * t + b * t ** 2.2, np.maximum(r * (1 - t[:, 0]) ** .85, .006), color, q)


def leafy(n, size, c0, c1):
    """Jeden list: špičatý ovál ohnutý podél žilky, leží v rovině xz a roste ve směru +x."""
    v, c, f = [], [], []
    for i in range(n):
        t = i / (n - 1); w = math.sin(math.pi * t ** .8) * .36 * size; y = .1 * size * math.sin(t * math.pi) ; v += [(t * size, y - w * .28, -w), (t * size, y, 0), (t * size, y - w * .28, w)]; k = .35 + .65 * t; c += [mix(c0, c1, k), mix(c0, c1, k * .55), mix(c0, c1, k)]
        if i: a = i * 3; f += [(a - 3, a - 2, a), (a - 2, a + 1, a), (a - 2, a - 1, a + 1), (a - 1, a + 2, a + 1)]
    return Part(v, f, c)
