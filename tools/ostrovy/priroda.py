"""Příroda společná všem ostrovům a třída Isle, která z několika čísel postaví celý ostrov.

Výška louky je stejná jako ve funkci heightOf v uvod3d/modely.js, proto na ni věci z webu přesně sednou.
"""
from spolecne import *

PI = math.pi


def boulder(seed, k):
    p = normals(weld(rock(seed, hexc('#8f8a90'), k, 3, 13)), 26); s = fbm(p.v, 1.7, 4, seed); p.c = mix(mix(hexc('#b9aea3'), hexc('#7c7881'), smooth(-.35, .35, s)), hexc('#cfc0a6'), smooth(.12, .45, np.sin(p.v[:, 1] * 8 + s * 5)) * .35); moss = smooth(.55, .85, p.n[:, 1] + s * .3) * smooth(.05, .45, p.v[:, 1]) * (seed == 3); p.c = mix(p.c, mix(hexc('#6fae52'), hexc('#8ec45f'), smooth(-.2, .3, s)), moss); return p


def bough(L, wd, droop, c0, c1, n=6):
    v, c, f = [], [], []
    for i in range(n):
        t = i / (n - 1); w = wd * math.sin(PI * min(1, .16 + t * .84)) * (1 - t * .12) if i < n - 1 else .012; y = -droop * t ** 1.7 + .1 * math.sin(t * 3); jag = .82 + .3 * (i % 2); v += [(L * t, y - w * .42, -w * jag), (L * t, y, 0), (L * t, y - w * .42, w * jag)]; c += [c0 + (c1 - c0) * (t * .75 + .25), c0 + (c1 - c0) * t * .6, c0 + (c1 - c0) * (t * .75 + .25)]
        if i: k = i * 3; f += [(k - 3, k - 2, k), (k - 2, k + 1, k), (k - 2, k - 1, k + 1), (k - 1, k + 2, k + 1)]
    return Part(v, f, c)


def pine(rng):
    P = [lathe([[.17, -.1], [.12, .5], [.06, 1.8], [.01, 2.9]], hexc('#6d4a33'), 9)]
    for l in range(11):
        t = l / 10; n = round(12 - t * 7); L = 1.12 * (1 - t) ** .8 + .17
        for j in range(n): P.append(bough(L * rng.uniform(.88, 1.1), L * .3, L * rng.uniform(.38, .5), hexc('#256a4a'), mix(hexc('#4bab68'), hexc('#8bd183'), rng.random()), 5).move(0, .6 + t * 2.72 + rng.uniform(-.05, .05), 0, ry=(j + (l % 2) * .5) / n * TAU + rng.uniform(-.1, .1)))
    P.append(lathe([[.1, 3.12], [.06, 3.4], [.004, 3.72]], hexc('#8fd68c'), 6)); return normals(join(P))


def oak(rng):
    """Listnáč: kmen s větvemi, tmavé jádro koruny a kolem něj listy."""
    bark = hexc('#7a5238'); P = [tube(bow([[0, -.1, 0], [.05, .7, .02], [-.04, 1.3, 0], [.03, 1.9, 0]], 10), np.linspace(.2, .1, 10), bark, 9)]; lumps = [(0, 2.25, 0, .82), (.62, 1.85, .2, .55), (-.6, 1.9, .12, .58), (.12, 1.8, .6, .55), (-.1, 1.95, -.55, .52), (.22, 2.85, .05, .5)]
    for x, y, z, r in lumps[1:5]: P.append(tube(bow([[0, 1.1, 0], [x * .5, 1.45, z * .5], [x * .85, y, z * .85]], 6), np.linspace(.09, .04, 6), bark, 6))
    core, leaves = [], []
    for x, y, z, r in lumps:
        s = lathe([(math.sin(i / 7 * PI) + 1e-4, -math.cos(i / 7 * PI)) for i in range(8)], hexc('#3b7d47'), 10); s.v *= (1 + fbm(s.v, 1.9, 2, x * 3) * .14)[:, None] * r * .86; s.c = mix(hexc('#2c6440'), hexc('#4f9a50'), smooth(-r, r, s.v[:, 1])); core.append(s.move(x, y, z))
        for _ in range(int(62 * r)):
            d = rng.normal(size=3); d[1] = d[1] * .8 + .25; d /= np.linalg.norm(d); l = leafy(3, rng.uniform(.3, .42) * (.7 + r * .5), hexc('#3f8f4a'), mix(hexc('#7cc45a'), hexc('#b6e077'), rng.random())); q = Vector((0, 1, 0)).rotation_difference(Vector(d + rng.normal(size=3) * .25).normalized()); l.move(ry=rng.uniform(0, TAU)); l.v = l.v @ np.array(q.to_matrix()).T + np.array([x, y, z]) + d * r * rng.uniform(.82, 1.0); l.n = np.tile(d, (len(l.v), 1)); leaves.append(l)
    a = normals(join(P + core)); b = join(leaves); b.n = np.concatenate([l.n for l in leaves]); out = join([a, b]); out.n = np.concatenate([a.n, b.n]); return out


def palm(rng):
    path = bow([[0, -.2, 0], [.12, 1.1, 0], [.42, 2.3, .05], [.95, 3.3, .1]], 16); t = tube(path, np.linspace(.2, .12, 16) * (1 + .1 * (np.arange(16) % 2)), hexc('#9a7048'), 10); t.c = np.repeat(np.array([mix(hexc('#8a6240'), hexc('#b98d5c'), i % 2) for i in range(16)]), 10, 0).tolist() + [hexc('#8a6240')] * 2; t.c = np.array(t.c); P = [t]
    for i in range(11):
        a = i * 2.4; L = rng.uniform(1.5, 1.9); f = bough(L, .3, L * rng.uniform(.35, .62), hexc('#2f8a4c'), hexc('#a5d862'), 11); f.v[:, 1] += np.hypot(f.v[:, 0], 0) * (.5 if i % 3 else .8); P.append(f.move(.95, 3.32, .1, ry=a))
    for i in range(3): P.append(lathe([(.02, -.13), (.13, 0), (.02, .13)], hexc('#7a4f2c'), 8).move(.95 + math.cos(i * 2.1) * .17, 3.18, .1 + math.sin(i * 2.1) * .17))
    return normals(join(P))


def lump():
    p = lathe([(math.sin(i / 9 * PI) + 1e-4, -math.cos(i / 9 * PI)) for i in range(10)], hexc('#3f7a48'), 14); p.v *= (1 + fbm(p.v, 1.8, 3, 7) * .16)[:, None]; p.c = mix(hexc('#2c5f3d'), hexc('#5c9a52'), smooth(-.6, .9, p.v[:, 1])); return normals(weld(p))


def blade(L, w, bend, a, x, z, c0=.58): d = np.array([math.cos(a), 0, math.sin(a)]); s = np.array([-d[2], 0, d[0]]) * w; o = np.array([x, 0, z]); return Part([o - s, o + s, o + d * bend * .3 + (0, L * .55, 0) - s * .72, o + d * bend * .3 + (0, L * .55, 0) + s * .72, o + d * bend + (0, L, 0)], [(0, 2, 1), (1, 2, 3), (2, 4, 3)], [np.full(3, c0)] * 2 + [np.full(3, (1 + c0) / 2)] * 2 + [np.full(3, 1.)])
def tuft(rng): p = join([blade(rng.uniform(.22, .48), .03, rng.uniform(.05, .18), i * 2.4, math.cos(i * 4.1) * .09, math.sin(i * 4.1) * .09) for i in range(7)]); p.n = np.tile([0., .96, .28], (len(p.v), 1)); return p


def flower(kind):
    st = hexc('#4f9a4e'); g = lambda L, a: Part(*(lambda p: (p.v, p.f, np.tile(st, (len(p.v), 1)) * (.8 + .5 * p.v[:, 1:2])))(blade(L, .035, .14, a, 0, 0))); P = [tube([[0, 0, 0], [.02, .2, 0], [.0, .42, .02]], .013, st, 3), g(.2, 1.2), g(.17, 4.1)]
    if kind == 0:
        for i in range(9): a = i / 9 * TAU; d = np.array([math.cos(a), 0, math.sin(a)]); s = np.array([-d[2], 0, d[0]]) * .046; o = np.array([0, .44, .02]); P.append(Part([o + d * .04, o + d * .13 + s + (0, .015, 0), o + d * .13 - s + (0, .015, 0), o + d * .2], [(0, 1, 2), (1, 3, 2)], (1, 1, 1)))
        P.append(lathe([[.055, .435], [.05, .47], [.004, .485]], hexc('#ffc531'), 7).move(0, 0, .02))
    elif kind == 1:
        for i in range(5): a = i / 5 * TAU; d = np.array([math.cos(a), 0, math.sin(a)]); s = np.array([-d[2], 0, d[0]]) * .1; o = np.array([0, .41, .02]); P.append(Part([o, o + d * .1 + s + (0, .07, 0), o + d * .1 - s + (0, .07, 0), o + d * .15 + s * .7 + (0, .16, 0), o + d * .15 - s * .7 + (0, .16, 0)], [(0, 1, 2), (1, 3, 2), (2, 3, 4)], [hexc('#8e1c22')] + [hexc('#e8402f')] * 2 + [hexc('#ff7a55')] * 2))
        P.append(lathe([[.03, .42], [.035, .47], [.004, .5]], hexc('#2c2433'), 6).move(0, 0, .02))
    else:
        for i in range(8): a = i * 2.4; k = 1 - i / 12; P.append(lathe([[.004, -.045], [.045, 0], [.004, .05]], mix(hexc('#6a6be0'), hexc('#c0a2ff'), i / 8), 4).move(math.cos(a) * .045 * k, .28 + i * .04, math.sin(a) * .045 * k, k=k))
    return normals(join(P))


def hosta(rng):
    P = []
    for i in range(15): a = i * 2.4; t = i / 14; k = 1.05 - t * .45; l = leafy(6, k, hexc('#2f7d48'), mix(hexc('#8ccb62'), hexc('#c4e88a'), t)); l.v[:, 2] *= 1.12; l.v[:, 1] -= l.v[:, 0] ** 2 * (.62 - t * .2); P.append(l.move(rz=.42 + t * .75 + rng.uniform(-.06, .06)).move(ry=a))
    return normals(join(P))


def crate():
    w, d = hexc('#c68a4e'), hexc('#8f5a2e'); P = [box(.9, .9, .9, hexc('#a86f3c'), 0)]
    for ax in range(3):
        for s in (-1, 1):
            for u in (-1, 0, 1): b = box(.285, .92, .06, mix(w, d, .25 + .2 * (u == 0)), 0).move(u * .3, 0, .47); b = b if ax == 0 else b.move(ry=PI / 2) if ax == 1 else b.move(rx=PI / 2); P.append(b if s > 0 else Part(-b.v, b.f[:, ::-1], b.c))
    for a in (-1, 1):
        for b in (-1, 1): P += [box(1.06, .16, .16, w, .03, 1).move(0, a * .47, b * .47), box(.16, 1.06, .16, w, .03, 1).move(a * .47, 0, b * .47), box(.16, .16, 1.06, w, .03, 1).move(a * .47, b * .47, 0)]
    return normals(weld(join(P)), 52)


def barrel():
    P = [lathe([(.36, 0), (.42, .16), (.47, .5), (.42, .84), (.36, 1.0), (.33, 1.0), (.33, .94), (.01, .94)], hexc('#a8703c'), 20)]; b = P[0]; a = np.arctan2(b.v[:, 2], b.v[:, 0]); b.c = mix(hexc('#8f5a30'), hexc('#c48a50'), (np.floor(a / TAU * 20) % 3) / 2)
    for y, r in ((.12, .415), (.32, .455), (.68, .455), (.88, .415)): P.append(lathe([(r, y - .04), (r + .02, y - .035), (r + .02, y + .035), (r, y + .04)], hexc('#5d6472'), 20))
    return normals(weld(join(P)), 52)


def stone_block(): p = normals(weld(box(1, 1, 1, (1, 1, 1), .075, 1)), 50); p.c = np.clip(1 - .16 * smooth(.38, .5, np.abs(p.v)).sum(1)[:, None] / 2 * [1, 1, 1], 0, 1); return p


LO, HI = [-14, -3, -14, 0, 0, -.6, 0], [14, 17, 14, 2.4, 6.3, 1.1, 1.05]
LO2, HI2 = [-14, -3, -14, 0, 0, 0, -3.2, -3.2, -3.2, 0, 0], [14, 17, 14, 4, 4, 4, 3.2, 6.4, 6.4, 1, 1.05]
own = lambda p, far, k=1.: Light([p], 48).at(p.v, p.n, far) ** k


class Isle:
    """Ostrov: r, seed, h, tilt a plat jsou stejná čísla jako ve scéně. cove = (směr, šířka) písečné zátoky, path = pěšinky."""
    def __init__(s, name, r, seed, h, tilt=.2, plat=.74, cove=(1.2, .7), path=(), grass=('#79bd58', '#4a9a55', '#a8cf6a'), sand=('#ecd7a4', '#d9b87c', '#a98558'), stone=('#b9ac9c', '#7f7a80', '#c9b79a'), dirt=('#dcc48e', '#c6a56c'), moss=1.):
        s.name, s.r, s.seed, s.h, s.tt, s.plat, s.cove, s.path = name, r, seed, h, math.tan(tilt), plat, cove, path; s.rng = np.random.default_rng(seed); s.solid, s.parts, s.moss = [], [], moss; s.keep = []; s.at = {k: [] for k in ('rock0', 'rock1', 'pine', 'oak', 'palm', 'tuft', 'flower0', 'flower1', 'flower2', 'host')}; s.full = {k: [] for k in ('bush', 'leaf', 'block', 'crate', 'barrel')}
        gx, gz, f = polar(r, seed, np.concatenate([np.linspace(0, plat - .1, 10)[1:], np.linspace(plat - .06, 1.02, 19), np.linspace(1.07, 1.3, 4)]), 112); y, q, w, n1, n2 = s.height(gx, gz); v = np.column_stack([gx, y, gz]); L = normals(Part(v, f, (1, 1, 1))); st = 1 - L.n[:, 1]
        rough = fbm(v * (1, 2.2, 1), 1.3, 4, seed % 17); rim = (smooth(.16, .42, st) * (1 - smooth(.97, 1.03, q)))[:, None]; a = np.arctan2(gz, gx); L.v = L.v + np.column_stack([np.cos(a), 0 * a, np.sin(a)]) * rim * rough[:, None] * .32; L = normals(L); st = 1 - L.n[:, 1]; g, sa, so = [hexc(c) for c in grass], [hexc(c) for c in sand], [hexc(c) for c in stone]
        G = mix(mix(g[0], g[1], smooth(-.35, .45, n1 + n2 * .5)), g[2], smooth(.15, .6, n2) * .55); O = mix(mix(so[0], so[1], smooth(-.3, .4, rough)), so[2], smooth(.1, .5, np.sin(L.v[:, 1] * 7 + n1 * 6)) * .4); A = mix(sa[0], sa[1], smooth(-.4, .4, n2)); top = h - gz * s.tt; low = np.minimum(.42 + .5 * w, top - .28); on = smooth(low, low + .22, L.v[:, 1] + n2 * .14) * (1 - smooth(.2, .36, st))
        base = mix(mix(sa[2], A, smooth(.05, .42, L.v[:, 1])), O, smooth(.14, .3, st) * smooth(.12, .5, L.v[:, 1])); L.c = mix(base, G, on)
        if path: d = np.min([along(gx, gz, p) for p in path], 0); L.c = mix(L.c, mix(hexc(dirt[0]), hexc(dirt[1]), smooth(-.3, .3, n2)), (1 - smooth(.42, .9, d + n2 * .35)) * smooth(.35, .7, L.v[:, 1]) * .9)
        s.land, s.q, s.w = L, q, w
    def height(s, x, z):
        x, z = np.asarray(x, float), np.asarray(z, float); a = np.arctan2(z, x); q = np.hypot(x, z) / (s.r * shore(a, s.seed)); P = np.stack([x, 0 * x, z], -1).reshape(-1, 3); n1 = fbm(P, .33, 3, s.seed % 13).reshape(x.shape); n2 = fbm(P, 1.1, 3, s.seed % 7).reshape(x.shape); top = s.h - z * s.tt; beach = (1 - q) * s.r * .28 - np.maximum(0, q - 1) * 2.1; p = s.plat
        cliff = 1 - smooth(p + .05, p + .14, q + n2 * .03); cove = 1 - smooth(p - .06, 1.0, q); w = window(a, *s.cove) if s.cove else 0 * a; m = cliff * (1 - w) + cove * w; return beach + (top - beach) * m, q, w, n1, n2
    def y(s, x, z): return float(s.height(np.array([x]), np.array([z]))[0][0])
    def block(s, x, y, z, w, h, d, rx=0, ry=0, rz=0, t=None, kind='block'): s.full[kind].append([x, y, z, w, h, d, rx, ry, rz, s.rng.uniform() if t is None else t]); return s
    def add(s, *parts): s.parts += parts; return s
    def bush(s, x, z, r, hgt=1., petals=None):
        U = s.rng.uniform; y0 = s.y(x, z); c = np.array([x, y0 + r * .5 * hgt, z]); s.full['bush'].append([x, y0 + r * .42 * hgt, z, r * .84, r * .78 * hgt, r * .84, 0, U(0, 6), 0, U()]); s.keep.append((x, z, r * .85))
        for i in range(int(88 * r)):
            d = s.rng.normal(size=3); d[1] = abs(d[1]) * .95 - .2; d /= np.linalg.norm(d)
            if d[2] > -.45: s.stick('leaf', c + d * r * (.86, .8 * hgt, .86) * U(.95, 1.1), d * .8 + s.rng.normal(size=3) * .28 + (0, .3, 0), U(.34, .52) * (.72 + r * .3), np.clip(.15 + .7 * max(0, d[1]) + U(-.15, .3), 0, 1))
        return s
    def stick(s, kind, p, n, k, t): n = np.array(n, float); n /= np.linalg.norm(n); s.full[kind].append([*p, k, k, k, math.acos(np.clip(n[1], -1, 1)), math.atan2(n[0], n[2]), s.rng.uniform(0, 6), t])
    def tree(s, kind, rows):
        for x, z, k in rows: s.at[kind].append([x, s.y(x, z) - .06, z, k, s.rng.uniform(0, TAU), 0]); s.keep.append((x, z, .35 * k))
        return s
    def rocks(s, n=30, k=(.45, 1.05), extra=(), sea=6):
        U = s.rng.uniform; R = s.at['rock0'] + s.at['rock1']; lo = s.plat + .1
        for i in range(500):
            if len(R) >= n: break
            a = U(0, TAU); w = float(window(a, *s.cove)) if s.cove else 0
            if w > .15: continue
            rr = s.r * shore(a, s.seed) * U(lo, lo + .1); x, z = math.cos(a) * rr, math.sin(a) * rr; kk = U(*k) * (1.15 if z < 0 else .92)
            if any(math.hypot(x - o[0], z - o[2]) < (kk + o[3]) * .74 for o in R): continue
            R.append([x, s.y(x, z) * .55 + .12, z, kk, U(0, TAU), U(-.16, .16)]); s.at[f'rock{i % 2}'].append(R[-1])
        for i in range(sea): a = U(-.4, PI + .4); rr = s.r * shore(a, s.seed) * U(1.02, 1.14); kk = U(.2, .46); s.at[f'rock{i % 2}'].append([math.cos(a) * rr, -.1 + kk * .2, math.sin(a) * rr, kk, U(0, TAU), U(-.2, .2)])
        for x, z, kk in extra: s.at[f'rock{int(kk * 100) % 2}'].append([x, s.y(x, z) + kk * .2, z, kk, U(0, TAU), U(-.2, .2)])
        return s
    def free(s, x, z, m=0.): return all(math.hypot(x - a, z - b) > r + m for a, b, r in s.keep) and (not s.path or min(float(along(np.array(x), np.array(z), p)) for p in s.path) > .6 + m)
    def lawn(s, n=1100, flowers=(), hosts=(), back=-3.4, size=1., lim=None):
        U = s.rng.uniform; lim = lim or s.plat + .05
        for i in range(12000):
            if len(s.at['tuft']) >= n: break
            a = U(0, TAU); e = math.sqrt(U()) * s.r * lim; x, z = math.cos(a) * e, math.sin(a) * e
            if z < back and U() < .8 or not s.free(x, z): continue
            yy, q, w, n1, n2 = (float(k[0]) for k in s.height(np.array([x]), np.array([z])))
            if q < lim and yy > s.h - z * s.tt - .2: s.at['tuft'].append([x, yy - .03, z, U(.7, 1.3) * size, U(0, TAU), float(smooth(-.4, .5, n1 + n2 * .5))])
        for cx, cz, kd, cnt in flowers:
            for _ in range(cnt):
                x, z = cx + s.rng.normal() * .6, cz + s.rng.normal() * .5
                if s.free(x, z, .03) and s.y(x, z) > s.h - z * s.tt - .25: s.at[f'flower{kd if U() < .85 else int(s.rng.integers(3))}'].append([x, s.y(x, z) - .03, z, U(.95, 1.55), U(0, TAU), 1])
        for x, z, k in hosts: s.at['host'].append([x, s.y(x, z) - .04, z, k, U(0, TAU), 1])
        return s
    def save(s, note, extra=None, far=1.8, sharp=52, sky=54, crisp=False):
        from zaklad import SHAPES
        ground = Part(s.land.v, s.land.f, s.land.c); big = [ground] + s.solid; lm = Part(SHAPES['bush'].v, SHAPES['bush'].f, (1, 1, 1)); cone = lathe([(.95, .5), (.6, 1.6), (.05, 3.4)], (1, 1, 1), 8); ball = lathe([(.01, 1.0), (1.05, 1.7), (1.0, 2.4), (.01, 3.2)], (1, 1, 1), 8); bx = box(1, 1, 1, (1, 1, 1), 0)
        big += [Part(lm.v * b[3:6] + b[:3], lm.f, (1, 1, 1)) for b in s.full['bush']]
        for k, g in (('pine', cone), ('oak', ball)): big += [g.copy().move(k=t[3]).move(*t[:3]) for t in s.at[k]]
        for k in ('block', 'crate', 'barrel'): big += [Part((bx.v + np.array([0, .5 * (k == 'barrel'), 0])) * b[3:6], bx.f, (1, 1, 1)).move(ry=b[7]).move(*b[:3]) for b in s.full[k] if max(b[3:6]) > .3]
        for i in (0, 1): r0 = SHAPES[f'rock{i}']; big += [Part(r0.v[::1], r0.f, (1, 1, 1)).move(k=t[3], ry=t[4]).move(*t[:3]) for t in s.at[f'rock{i}'] if t[3] > .5]
        stuff = normals(weld(join(s.parts), crisp=crisp), sharp) if s.parts else None; L = Light(big + ([Part(stuff.v, stuff.f, stuff.c)] if stuff else []), sky); d = {'land':pack(s.land, L.at(s.land.v, s.land.n) ** 1.12)}
        if stuff: d['stuff'] = pack(stuff, L.at(stuff.v, stuff.n, far) ** .95)
        n = {}
        for k, rows in s.at.items():
            if not rows: continue
            a = np.array(rows, float); sh = L.at(a[:, :3] + (0, .12, 0), np.tile([0., 1., 0.], (len(a), 1)), 2.6) if k in ('tuft', 'host', 'flower0', 'flower1', 'flower2') else np.ones(len(a)); n[k] = spread(np.column_stack([a, sh]), LO, HI)
        for k, rows in s.full.items():
            if not rows: continue
            a = np.array(rows, float); rx, ry = a[:, 6], a[:, 7]; nn = np.column_stack([np.sin(rx) * np.sin(ry), np.cos(rx), np.sin(rx) * np.cos(ry)]) if k == 'leaf' else np.column_stack([np.sin(ry) * .75, 0 * ry + .66, np.cos(ry) * .75]); sh = np.ones(len(a)) if k in ('bush', 'barrel') else L.at(a[:, :3] + nn * (.1 if k == 'leaf' else a[:, 3:6].max(1)[:, None] * .62 + .06), nn, 2.2) ** .85; n[k] = spread(np.column_stack([a, sh]), LO2, HI2)
        d['n'] = n; d.update(extra or {}); print(s.name, 'terén', len(s.land.v), 'věci', len(stuff.v) if stuff else 0, {k: v['n'] for k, v in n.items()}); save(s.name, d, note)
