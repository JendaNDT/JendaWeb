#!/usr/bin/env python3
"""Vymodeluje racka a delfína v Blenderu a uloží je do uvod3d/zvirata.js.

Potřebuje Blender jako balíček: pip install bpy numpy (ověřeno s 5.3.1), potom z kořene
    python tools/zvirata/model.py
Trup a ploutve se složí z průřezů, Blender je sloučí do jedné hladké plochy, vyhladí a zjednoduší.
Křídlo racka je samostatné, aby se dalo ohýbat; levé vznikne na webu zrcadlením.
"""
import base64, json, math, sys
from pathlib import Path
import bpy, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

OUT = Path(__file__).resolve().parents[2] / 'uvod3d' / 'zvirata.js'
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
hexc = lambda s: np.array([int(s[i:i + 2], 16) / 255 for i in (1, 3, 5)]) ** 2.2
mix = lambda a, b, t: a + (b - a) * np.asarray(t)[..., None]


def curve(keys, n):
    """Hladké proložení řídicích průřezů: první sloupec je poloha, další hodnoty jdou s ní."""
    k = np.array(keys, float); u = np.linspace(0, 1, len(k)); x = np.linspace(0, 1, n); out = np.zeros((n, k.shape[1]))
    m = np.gradient(k, u, axis=0); i = np.clip(np.searchsorted(u, x, 'right') - 1, 0, len(k) - 2); h = u[i + 1] - u[i]; t = ((x - u[i]) / h)[:, None]; h = h[:, None]
    return (2 * t**3 - 3 * t**2 + 1) * k[i] + (t**3 - 2 * t**2 + t) * h * m[i] + (-2 * t**3 + 3 * t**2) * k[i + 1] + (t**3 - t**2) * h * m[i + 1]


def loft(rings):
    """Uzavřená plocha z prstenců stejné délky."""
    r, c = len(rings), len(rings[0]); v = [tuple(p) for ring in rings for p in ring]; f = []
    for i in range(r - 1):
        for j in range(c): a, b = i * c + j, i * c + (j + 1) % c; f.append((a, b, b + c, a + c))
    for ring, flip in ((0, 1), (r - 1, 0)):
        v.append(tuple(np.mean(rings[ring], axis=0))); e = len(v) - 1
        for j in range(c): a, b = ring * c + j, ring * c + (j + 1) % c; f.append((e, b, a) if flip else (e, a, b))
    return v, f


def foil(le, te, n, thick, camber=0, q=14, sharp=.6):
    """Průřez ploutve nebo peří: od náběžné hrany le k odtokové te, n = směr tloušťky."""
    le, te, n = map(np.asarray, (le, te, n)); ring = []
    for i in range(q * 2):
        a = i / (q * 2) * 2 * math.pi; x = .5 - .5 * math.cos(a); y = math.sin(a) * (1 - x) ** sharp * thick; ring.append(le + (te - le) * x + n * (y + camber * 4 * x * (1 - x)))
    return ring


def add(name, v, f):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, p)) for p in v], [], f); me.update(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(False); return o


def fuse(parts, voxel, passes, tris):
    """Sloučí díly do jedné plochy, zahladí přechody a zjednoduší. Vrací i jemnou verzi pro normály."""
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); o = bpy.context.view_layer.objects.active
    def mod(kind, **kw):
        m = o.modifiers.new(kind, kind)
        for k, x in kw.items(): setattr(m, k, x)
        bpy.ops.object.modifier_apply(modifier=m.name)
    mod('REMESH', mode='VOXEL', voxel_size=voxel, use_smooth_shade=True); mod('SMOOTH', factor=.5, iterations=passes); fine = o.data.copy()
    n = sum(len(p.vertices) - 2 for p in o.data.polygons); mod('DECIMATE', ratio=min(1, tris / n)); mod('TRIANGULATE'); return o, fine


def arrays(o, fine=None):
    me = o.data; v = np.array([p.co[:] for p in me.vertices]); f = np.array([p.vertices[:] for p in me.polygons]); src = fine or me; tree = BVHTree.FromPolygons([p.co for p in src.vertices], [p.vertices for p in src.polygons]); vn = np.array([p.normal[:] for p in src.vertices]); n = np.zeros_like(v); ao = np.ones(len(v))
    rng = np.random.default_rng(3); dirs = rng.normal(size=(56, 3)); dirs /= np.linalg.norm(dirs, axis=1)[:, None]
    for i, p in enumerate(v):
        loc, nn, face, _ = tree.find_nearest(Vector(p)); ids = src.polygons[face].vertices; w = np.array([1 / (1e-5 + (src.vertices[j].co - loc).length) for j in ids]); m = (vn[list(ids)] * w[:, None]).sum(0); n[i] = m / np.linalg.norm(m)
        d = dirs * np.where(dirs @ n[i] > 0, 1, -1)[:, None]; hit = sum(1 for e in d if tree.ray_cast(Vector(p + n[i] * .012), Vector(e), .6)[0]); ao[i] = 1 - .62 * hit / len(d)
    return v, n, f, ao


def ball(c, r, col, seg=10, squash=(1, 1, 1)):
    v, n, f = [], [], []
    for i in range(seg // 2 + 1):
        for j in range(seg + 1): a, b = i / (seg // 2) * math.pi, j / seg * 2 * math.pi; e = np.array([math.sin(a) * math.cos(b), math.cos(a), math.sin(a) * math.sin(b)]); v.append(np.array(c) + e * r * squash); n.append(e)
    for i in range(seg // 2):
        for j in range(seg): a = i * (seg + 1) + j; f += [(a, a + 1, a + seg + 1), (a + 1, a + seg + 2, a + seg + 1)]
    return np.array(v), np.array(n), np.array(f), np.tile(hexc(col), (len(v), 1))


def join(*parts):
    V, N, F, C, k = [], [], [], [], 0
    for v, n, f, c in parts: V.append(v); N.append(n); F.append(f + k); C.append(c); k += len(v)
    return np.vstack(V), np.vstack(N), np.vstack(F), np.vstack(C)


def sheet(rings):
    """Tenká plocha z profilů (peří): síť bez slučování, aby se hrana nerozbila. Vrací body, normály a trojúhelníky."""
    v = np.array(rings).reshape(-1, 3); r = len(rings[0]); f = []
    for i in range(len(rings) - 1):
        for j in range(r): a, b = i * r + j, i * r + (j + 1) % r; f += [(a, b, b + r), (a, b + r, a + r)]
    f = np.array(f); g = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); n = np.zeros_like(v)
    for j in range(3): np.add.at(n, f[:, j], g)
    if (n[:, 1] * np.sin((np.arange(len(v)) % r) / r * 2 * math.pi)).sum() < 0: n = -n
    return v, n / np.maximum(1e-9, np.linalg.norm(n, axis=1))[:, None], f


def outward(v, n, f):
    """Srovná pořadí vrcholů, aby plocha koukala ven."""
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]; g = np.cross(b - a, c - a); s = (g * (n[f[:, 0]] + n[f[:, 1]] + n[f[:, 2]])).sum(1) < 0; f = f.copy(); f[s] = f[s][:, ::-1]; return f


def pack(v, n, f, c, span=None):
    s = float(np.abs(v).max()); b = lambda a, t: base64.b64encode(np.ascontiguousarray(a, t).tobytes()).decode(); assert len(v) < 65536
    o = dict(s=round(s, 5), p=b(np.round(v / s * 32767), '<i2'), n=b(np.round(n * 127), 'i1'), c=b(np.round(np.clip(c, 0, 1) ** (1 / 2.2) * 255), 'u1'), i=b(outward(v, n, f), '<u2'))
    if span is not None: o['w'] = b(np.round(np.clip(span, 0, 1.275) * 200), 'u1')
    print(f'{len(v)} bodů, {len(f)} trojúhelníků'); return o


# ── Racek: dopředu míří +z, nahoru +y ──
def racek():
    q = 26; st = curve([[-.5, .012, .02, .014], [-.4, .008, .058, .04], [-.27, 0, .1, .078], [-.12, -.004, .137, .118], [.04, -.006, .152, .14], [.17, .004, .138, .133], [.27, .024, .104, .108], [.35, .05, .084, .09], [.42, .066, .086, .089], [.485, .064, .074, .074], [.53, .054, .046, .046], [.552, .05, .02, .02]], 46)
    body = [[(math.cos(a) * rx * (1 + .05 * math.sin(a)), cy + math.sin(a) * ry * (1 if math.sin(a) > 0 else 1.06), z) for a in np.linspace(0, 2 * math.pi, q, endpoint=False)] for z, cy, rx, ry in st]
    o, fine = fuse([add('trup', *loft(body))], .0125, 5, 1300); v, n, f, ao = arrays(o, fine); x, y, z = v.T
    white, grey, shade = hexc('#fbfaf6'), hexc('#5f7184'), hexc('#d3dae2'); back = smooth(.005, .06, y) * smooth(.29, .19, z) * smooth(-.42, -.33, z); c = mix(np.tile(white, (len(v), 1)), shade, smooth(-.02, -.12, y) * .6); c = mix(c, grey, back); c *= (.4 + .6 * ao)[:, None]
    bk = curve([[.52, .05, .034, .034], [.58, .047, .025, .029], [.635, .044, .019, .026], [.672, .038, .013, .021], [.692, .026, .007, .012], [.697, .016, .003, .004]], 16); beak = add('zobak', *loft([[(math.cos(a) * rx, cy + math.sin(a) * ry, zz) for a in np.linspace(0, 2 * math.pi, 12, endpoint=False)] for zz, cy, rx, ry in bk])); bpy.context.view_layer.objects.active = beak; beak.select_set(True); m = beak.modifiers.new('t', 'TRIANGULATE'); bpy.ops.object.modifier_apply(modifier=m.name); bv, bn, bf, _ = arrays(beak); bc = np.tile(hexc('#f5a81c'), (len(bv), 1)); bc = mix(bc, hexc('#d8402a'), smooth(.63, .65, bv[:, 2]) * smooth(.678, .665, bv[:, 2]) * smooth(.04, .03, bv[:, 1])); bc = mix(bc, hexc('#a8640c'), smooth(.0035, .0015, np.abs(bv[:, 1] - .042 + np.maximum(0, bv[:, 2] - .64) * .2)) * .8)
    eyes = [ball((s * .0735, .087, .462), .0165, '#0c0d12', 10) for s in (-1, 1)] + [ball((s * .0715, .087, .462), .0185, '#e8a030', 10, (.8, 1, 1)) for s in (-1, 1)]; feet = [ball((s * .045, -.082, -.3), .02, '#e88a5a', 8, (.8, .55, 5)) for s in (-1, 1)]
    # Ocas: vějíř per s vroubkovaným okrajem.
    fan = np.linspace(-1, 1, 41); tv, tn, tf = sheet([foil((x * .062, .014 - abs(x) * .006, -.33), (x * .2, .004 - abs(x) * .022, -.64 + .03 * x * x + .013 * (abs((x * 4.5) % 1 - .5) * 2) ** 2), (0, 1, 0), .0095 * (1 - .5 * abs(x)), .012, 8) for x in fan]); tx = (np.arange(len(tv)) // 16) / 40 * 2 - 1; q4 = np.abs((tx * 4.5) % 1 - .5) * 2; tc = np.tile(white, (len(tv), 1)) * (1 - .22 * smooth(.75, 1, q4) * smooth(-.42, -.52, tv[:, 2]))[:, None]; tc = mix(tc, shade, (tn[:, 1] < 0) * .7)
    trup = pack(*join((v, n, f, c), (tv, tn, tf, tc), (bv, bn, bf, bc), *eyes, *feet))
    # Pravé křídlo: předloktí jde dopředu k zápěstí, ruka se stáčí dozadu a končí černou špičkou s letkami.
    S, Q = 58, 11; plan = curve([[0, .125, -.175, .034], [.16, .168, -.182, .034], [.34, .222, -.165, .028], [.5, .246, -.135, .022], [.64, .214, -.13, .015], [.82, .13, -.15, .011], [1, .022, -.182, .008], [1.14, -.075, -.206, .006], [1.235, -.158, -.214, .004], [1.262, -.2, -.215, .002]], S); V, C, W = [], [], []
    grey2, white2, black, under = hexc('#5f7184'), hexc('#ffffff'), hexc('#16181f'), hexc('#eef1f4')
    for s, le, te, th in plan:
        hand = smooth(.52, .72, s); feather = (s * 15.5) % 1; te2 = te + (.03 * hand + .011 * (1 - hand)) * (feather ** 1.6) * smooth(1.255, 1.18, s); cam = .03 * (1 - .75 * hand)
        for i in range(Q * 2):
            a = i / (Q * 2) * 2 * math.pi; t = .5 - .5 * math.cos(a); up = math.sin(a) >= 0; y = math.sin(a) * (1 - t) ** .7 * th + cam * 4 * t * (1 - t) - .012 * hand * t; zz = le + (te2 - le) * t; V.append((s + .055 * hand * (t - .3), y + .028, zz))
            col = (grey2 if up else under).copy(); edge = .72 + .06 * hand; col = mix(col, white2, smooth(edge, edge + .05, t) * (1 - hand * .85)); col = mix(col, white2, smooth(.06, .02, t) * .8); tip = smooth(.98, 1.03, s + .13 * (1 - t)) * (1 if up else .8); col = mix(col, black, tip); col = mix(col, white2, smooth(.045, .02, abs(s - 1.215)) * smooth(.3, .5, t) * tip * .9); line = smooth(.16, .0, feather) * smooth(.3, .6, t); col = col * (1 - .3 * line * (1 if up else .6)); C.append(col); W.append(s)
    V, N, F = sheet(np.array(V).reshape(S, Q * 2, 3)); return trup, pack(V, N, F, np.array(C), np.array(W))


# ── Delfín: dopředu míří +x, nahoru +y ──
def delfin():
    q = 34; st = curve([[1.665, -.108, .03, .024], [1.635, -.106, .062, .046], [1.56, -.103, .092, .068], [1.46, -.099, .108, .082], [1.37, -.085, .128, .104], [1.3, -.045, .168, .165], [1.21, -.005, .228, .236], [1.06, .012, .282, .292], [.82, .015, .328, .344], [.45, .012, .352, .382], [.05, .01, .342, .382], [-.38, .01, .294, .34], [-.8, .012, .215, .27], [-1.15, .014, .155, .2], [-1.4, .016, .09, .13], [-1.56, .016, .062, .075], [-1.68, .016, .04, .03]], 76)
    body = [[(x, cy + math.sin(a) * ry, math.cos(a) * rz * (1 - .1 * max(0, -math.sin(a)))) for a in np.linspace(0, 2 * math.pi, q, endpoint=False)] for x, cy, rz, ry in st]
    dorsal = [foil((x0, y, 0), (x1, y - .015, 0), (0, 0, 1), th, 0, 12) for x0, x1, y, th in curve([[.2, -.44, .3, .05], [.1, -.42, .42, .044], [-.03, -.425, .52, .036], [-.16, -.45, .61, .03], [-.29, -.49, .69, .025], [-.41, -.54, .75, .019], [-.49, -.575, .782, .012]], 22)]
    fluke = [foil((xl, .016, z), (xt, .016, z), (0, 1, 0), th, 0, 12) for z, xl, xt, th in [(z, *w) for z, w in zip(np.linspace(-.6, .6, 45), [curve([[0, -1.42, -1.7, .034], [.12, -1.45, -1.775, .034], [.25, -1.53, -1.815, .03], [.38, -1.64, -1.85, .025], [.5, -1.76, -1.9, .019], [.58, -1.86, -1.945, .013], [.6, -1.9, -1.955, .008]], 60)[int(round(abs(z) / .6 * 59))][1:] for z in np.linspace(-.6, .6, 45)])]]
    side = lambda s: [foil((x0, y, s * z), (x0 - ch, y - .02, s * (z - .012)), (.12, .72, s * .68), th, 0, 12) for x0, y, z, ch, th in curve([[.82, -.13, .24, .3, .045], [.78, -.24, .33, .29, .04], [.7, -.33, .44, .26, .032], [.58, -.41, .54, .215, .027], [.44, -.48, .63, .155, .021], [.32, -.525, .69, .09, .015], [.27, -.54, .71, .05, .01]], 22)]
    o, fine = fuse([add('telo', *loft(body)), add('hrbet', *loft(dorsal)), add('ocas', *loft(fluke)), add('leva', *loft(side(-1))), add('prava', *loft(side(1)))], .0165, 9, 3600); v, n, f, ao = arrays(o, fine); x, y, z = v.T
    back, flank, belly = hexc('#33485c'), hexc('#8aa2b3'), hexc('#ffffff'); mid = np.interp(x, [-1.7, -1.2, -.5, .3, .9, 1.3, 1.75], [.03, .0, -.02, -.035, -.045, -.075, -.115]); h = y - mid; c = mix(np.tile(flank, (len(v), 1)), belly, smooth(.02, -.12, h)); top = np.interp(x, [-1.7, -1, -.3, .3, .9, 1.4, 1.75], [.03, .04, .06, .15, .12, .05, .02]); c = mix(c, back, smooth(top - .02, top + .15, h))
    fin = np.maximum(np.maximum(smooth(.4, .47, y), smooth(-1.5, -1.62, x)), smooth(.34, .42, np.abs(z)) * smooth(-.12, -.2, y)); c = mix(c, back * .92, fin); c = mix(c, back, smooth(.05, .02, np.abs(y - (.01 + (x - 1.2) * -.12))) * smooth(1, 1.1, x) * smooth(1.42, 1.32, x) * .7); c *= (.42 + .58 * ao)[:, None]
    # Linie úst a oči zvlášť, aby zůstaly ostré.
    parts = [(v, n, f, c)]
    for s in (-1, 1):
        ks = [[1.662, -.106, .022], [1.61, -.107, .078], [1.53, -.108, .1], [1.45, -.107, .11], [1.36, -.098, .134], [1.27, -.075, .176], [1.21, -.045, .212]]; P = curve(ks, 26); P[:, 2] *= s; T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; rings = []
        for p, t in zip(P, T): u = np.cross(t, (0, 1, 0)); u /= np.linalg.norm(u); w = np.cross(t, u); rings.append([p + (u * math.cos(a) + w * math.sin(a) * .8) * .0095 for a in np.linspace(0, 2 * math.pi, 6, endpoint=False)])
        R = np.array(rings).reshape(-1, 3); ctr = np.repeat(P, 6, 0); nn = R - ctr; nn /= np.linalg.norm(nn, axis=1)[:, None]; ff = [(i * 6 + j, i * 6 + (j + 1) % 6, i * 6 + 6 + j) for i in range(25) for j in range(6)] + [(i * 6 + (j + 1) % 6, i * 6 + 6 + (j + 1) % 6, i * 6 + 6 + j) for i in range(25) for j in range(6)]; parts.append((R, nn, np.array(ff), np.tile(hexc('#22303c'), (len(R), 1))))
        parts += [ball((1.13, .0, s * .247), .03, '#0b0e14', 12, (1, 1, .7)), ball((1.138, .012, s * .266), .008, '#ffffff', 6)]
    return pack(*join(*parts))


for o in list(bpy.data.objects): bpy.data.objects.remove(o)
trup, kridlo = racek(); d = delfin()
OUT.write_text('// Racek a delfín vymodelovaní v Blenderu. Soubor vyrábí tools/zvirata/model.py, ručně ho neupravuj.\n// s = měřítko, p = polohy, n = normály, c = barvy, w = vzdálenost od ramene, i = trojúhelníky.\nexport const ZVIRATA = ' + json.dumps(dict(trup=trup, kridlo=kridlo, delfin=d), separators=(',', ':')) + ';\n', encoding='utf8')
print(OUT.name, OUT.stat().st_size // 1024, 'kB')
