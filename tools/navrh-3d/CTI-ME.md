# Návrh 3D podoby webu

Funkční ukázka, ne součást webu. Složka `tools/` se na jenda.cool nenasazuje.

- `index.html` texty a vzhled, `scena.js` kamera, kvalita, ovládání a zvuk, `svet.js` obloha, moře, odrazy a světlo, `efekty.js` záře a částice, `modely.js` stavebnice tvarů a terén, `ostrovy.js` nápis, lodě a ostrovy, `pismo.js` obrysy písmen.
- Kvalita má šest stupňů (`LV` v `scena.js`). Počítač začíná nejvyšším, telefon druhým, a když se kreslí pomalu, stupeň se sníží.
- `?test=0` až `?test=5` v adrese zapne ruční kreslení daného stupně pro kontrolní snímky.
- `vendor/` three.js 0.160.1 (licence MIT), `fonts/` a `img/` jsou kopie z webu.
- Spuštění na počítači: v této složce `python3 -m http.server` a otevřít `http://localhost:8000`.
- Zvuk je zkušební a vzniká v prohlížeči. Skladby z alb v ukázce nehrají.
- Bez WebGL zůstanou texty a odkazy na barevném pozadí. Při omezeném pohybu v systému scéna stojí a mění se jen s posouváním.
- Ověřeno v Chromiu se softwarovým kreslením od 320 px po 4K. Plynulost na skutečné grafické kartě a telefonu nezkoušena.
