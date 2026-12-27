#!/usr/bin/env python3
"""Převede snímky ze snimky.cjs na úsporné obrázky v uvod3d/. Potřebuje Pillow."""
import tempfile
from pathlib import Path
from PIL import Image
out = Path(__file__).resolve().parents[2] / 'uvod3d'
for f in sorted((Path(tempfile.gettempdir()) / 'uvod3d-snimky').glob('*.png')):
    t = out / (f.stem + '.webp'); Image.open(f).convert('RGB').save(t, 'WEBP', quality=74, method=6); print(t.name, Image.open(t).size, t.stat().st_size // 1024, 'kB')
