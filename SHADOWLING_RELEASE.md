# Shadowling – vydání na webu

- Katalog: `public.apps` id 39, stejný záznam je v záložním `data.js`.
- Detail: https://jenda.cool/#app=shadowling
- Ostrov v 3D letu: `zahrada` v `uvod3d/ostrovy2.js`, model z `tools/ostrovy/shadowling.py` podle snímků ze hry (`screenshots/shadowling-0.8`).
- Zdrojový kód hry a podpisový klíč jsou soukromé, tady je jen soubor ke stažení.

## 0.8.0 (27. 12. 2026), zkušební verze

- `binaries/shadowling-0.8.0/Shadowling-0.8.0.apk`, 96 186 186 B, versionCode 11 (v balíčku `0.8.0-sound`), Android 7.0+, jen ARM64.
- SHA-256 `9186dc154c088f39cda03e6cde9fe7f5ccd0307fa16653dccd5e6badd1d5ae90`.
- Sestaveno z commitu hry `0313ca6c5fccbd1123e5d0146cb8d2cff6eb4cb3`.
- Podpis: vlastní klíč (CN=Shadowling), certifikát SHA-256 `f47112f8a2a7635acf6d80922c9c00e557443216b6759648d272613ddedd90a7`. **Aktualizace musí mít stejný podpis**, jinak nepůjde nainstalovat přes starou verzi. Klíč má autor u sebe, na web ani do repozitáře nepatří.
- Starší verze (do v10) nikdy na webu nebyly a mají jiný podpis, před instalací je nutné je odinstalovat.
- Bez 32bitových telefonů (ARMv7): úplný balíček má 122 MB a jeden soubor se na web vejde jen do 100 MB.
- Jediné oprávnění jsou vibrace, bez internetu, není ladicí (`debuggable`).
- Obsah vybalený z APK prošel 1 445 kontrolami v desktopovém Godotu. Na skutečném telefonu tahle verze zkoušená není.
