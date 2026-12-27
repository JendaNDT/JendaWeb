#!/usr/bin/env python3
"""Vyrobí úsporné verze (.webp) obrázků, které používá hlavní stránka.

Spuštění z kořene repozitáře:  python3 tools/obrazky/zmensi.py
Potřebuje balíček Pillow. Složka tools/ se na web nenasazuje.

Zdroje se hledají samy: obaly alb v shared.jsx, náhledy v apps-music.jsx a ikony
a ukázky v data.js. Originály zůstávají (odkazuje na ně databáze a náhledy pro
sdílení). Seznam hotových obrázků se zapíše do shared.jsx mezi značky
„webp:start“ a „webp:end“. Potom je potřeba spustit `node build_site.cjs`.
"""
import re
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
ICON_SIZE = 256        # ikony se na webu ukazují nejvýš ve 112 px
QUALITY = 80
MIN_SAVING = 0.3       # menší úspora než 30 % nestojí za druhý soubor
# Verzované hry a samostatné aplikace mají vlastní soubory, do těch se nesahá.
SKIP = ('/lost-signal/', '/tower-defense/', '/rt-asistent/', '/rovnice/')


def sources():
    # V apps-music.jsx jen náhledy na kartách; popisky pod nimi zmiňují i vyřazené snímky.
    visuals = (ROOT / 'apps-music.jsx').read_text('utf8').split('const APP_SCREENSHOT_CAPTIONS')[0]
    # Vlastní dřívější seznam se nepočítá, jinak by v něm vyřazené obrázky zůstaly navždy.
    shared = re.sub(r'// webp:start[\s\S]*?// webp:end', '', (ROOT / 'shared.jsx').read_text('utf8'))
    text = visuals + shared + (ROOT / 'data.js').read_text('utf8')
    found = set(re.findall(r'''["'](/[\w./-]+\.(?:png|jpe?g))["']''', text))
    return sorted(p for p in found if not p.startswith(SKIP) and (ROOT / p[1:]).exists())


def convert(url):
    source = ROOT / url[1:]
    target = source.with_suffix('.webp')
    image = Image.open(source)
    is_icon = url.startswith('/icons/') or source.stem == 'icon'
    image = image.convert('RGBA' if image.has_transparency_data else 'RGB')
    if is_icon and image.width > ICON_SIZE:
        image = image.resize((ICON_SIZE, round(image.height * ICON_SIZE / image.width)), Image.LANCZOS)
    image.save(target, 'WEBP', quality=QUALITY, method=6)
    before, after = source.stat().st_size, target.stat().st_size
    if after > before * (1 - MIN_SAVING):
        target.unlink()
        return None
    return url, before, after


def main():
    with ThreadPoolExecutor(4) as pool:
        done = [r for r in pool.map(convert, sources()) if r]
    for url, before, after in done:
        print(f'{before // 1024:>6} kB -> {after // 1024:>4} kB  {url}')
    print(f'Celkem {sum(r[1] for r in done) / 1e6:.1f} MB -> {sum(r[2] for r in done) / 1e6:.1f} MB, {len(done)} obrázků')
    shared = ROOT / 'shared.jsx'
    listing = '// webp:start\nconst WEBP_IMAGES = new Set([\n' + ''.join(f"  '{r[0]}',\n" for r in done) + ']);\n// webp:end'
    text, count = re.subn(r'// webp:start[\s\S]*?// webp:end', lambda _: listing, shared.read_text('utf8'))
    if count != 1:
        raise SystemExit('V shared.jsx chybí značky webp:start / webp:end')
    shared.write_text(text, 'utf8')


if __name__ == '__main__':
    main()
