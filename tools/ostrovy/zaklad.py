#!/usr/bin/env python3
"""Tvary, které používá víc ostrovů. Stáhnou se jednou. Spuštění z kořene: python tools/ostrovy/zaklad.py"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from priroda import *

_r = np.random.default_rng(5)
SHAPES = {'rock0':boulder(3, (1, .82, .9)), 'rock1':boulder(11, (.86, 1.05, .8)), 'pine':pine(_r), 'oak':oak(_r), 'palm':palm(_r), 'tuft':tuft(_r), 'flower0':flower(0), 'flower1':flower(1), 'flower2':flower(2), 'host':hosta(_r), 'bush':lump(), 'leaf':normals(leafy(5, 1, hexc('#8a8a8a'), hexc('#ffffff'))), 'block':stone_block(), 'crate':crate(), 'barrel':barrel()}
if __name__ == '__main__':
    ao = {'rock0':.8, 'rock1':.8, 'pine':.7, 'oak':.8, 'palm':.6, 'host':.5, 'crate':.25, 'barrel':.3}; D = {}
    for k, p in SHAPES.items(): a = own(p, ao[k], .9) if k in ao else None; a = a * (.45 + .55 * smooth(-.75, .1, p.v[:, 1])) if k.startswith('rock') else a; D[k] = pack(p, a); print(f'{k}: {len(p.v)} bodů, {len(p.f)} trojúhelníků')
    save('zaklad', D, 'Příroda a stavební kusy společné všem ostrovům.')
