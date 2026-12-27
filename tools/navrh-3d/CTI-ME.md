# Návrh 3D podoby webu

Funkční ukázka, ne součást webu. Složka `tools/` se na jenda.cool nenasazuje.

- `index.html` texty a vzhled, `scena.js` kamera, ovládání a zvuk, `svet.js` obloha, moře a světlo, `ostrovy.js` nápis, lodě a ostrovy, `pismo.js` obrysy písmen.
- `vendor/` three.js 0.160.1 (licence MIT), `fonts/` a `img/` jsou kopie z webu.
- Spuštění na počítači: v této složce `python3 -m http.server` a otevřít `http://localhost:8000`.
- Zvuk je zkušební a vzniká v prohlížeči. Skladby z alb v ukázce nehrají.
- Bez WebGL zůstanou texty a odkazy na barevném pozadí. Při omezeném pohybu v systému scéna stojí a mění se jen s posouváním.
- Ověřeno v Chromiu se softwarovým kreslením. Plynulost na skutečném telefonu nezkoušena.
