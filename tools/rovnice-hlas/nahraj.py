"""Vyrobí mluvený komentář k 3D příběhům a k průvodci pokusy v rovnice/hlas/.

Potřebuje: node, ffmpeg, `pip install piper-tts numpy` a hlas cs_CZ-jirka-medium (.onnx a .onnx.json).
Použití:   python tools/rovnice-hlas/nahraj.py CESTA/cs_CZ-jirka-medium.onnx [klíč ...]
Bez klíčů nahraje všechno. Po změně titulku stačí jeho klíč, například kvarky-2.
"""
import hashlib, json, re, subprocess, sys, tempfile, wave
from pathlib import Path
import numpy as np
from piper import PiperVoice, SynthesisConfig

ROOT = Path(__file__).resolve().parents[2]; OUT = ROOT / 'rovnice/hlas'
D = json.loads(subprocess.run(['node', str(Path(__file__).with_name('titulky.cjs'))], capture_output=True, text=True, check=True).stdout)
# části, které se čtou jinak, než se píšou (značky, čísla, zkratky)
OV={
'vlny-1':'Vlna běží rychlostí světla. Kousek se znakem změny říká: když se pole někde vychýlí, strhne i sousední místa. Kruh se rozběhne a za ním je zase skoro klid.',
'vlny-2':'Hmotnost ji brzdí. Kousek s em na druhou táhne pole zpátky k nule. Po stejném ťuknutí proto střed dál kmitá a vlna se loudá.',
'kvarky-0':'Proton zblízka. Uvnitř jsou tři kvarky: dva ú a jeden dé. Drží je gluony, částice silné síly. Mezi nimi to vře krátkými záblesky.',
'kvarky-2':'Pole se stáhne do trubice. Gluony působí i samy na sebe. Pole mezi kvarky proto netvoří oblak, ale trubici. Drží, jako by na ní viselo patnáct tun, a s délkou neslábne.',
'kvarky-4':'Osamělý kvark nezískáš. Zbyl neutron a pion. Každý z nich je zase bílý a náboj sedí: jedna se rovná nula plus jedna. Volný kvark ještě nikdo nikdy neviděl.',
'higgs-3':'Údolí. Dvě stě čtyřicet šest gigaelektronvoltů. Tuhle hodnotu má pole všude kolem tebe. Foton se na něj neváže a letí naplno dál. Kvark top je nejtěžší, a proto nejpomalejší.',
'higgs-4':'Napříč údolím: Higgsův boson. Když do pole ťukneš, zakmitá. Napříč je to na obě strany do kopce, a proto má tohle kmitání hmotnost. Našli ho v roce dva tisíce dvanáct.',
'higgs-5':'Dokola: pole fí. Dokola je rovina, nic kuličku nebrzdí. Tenhle pohyb sám hmotnost nemá. Bosony vé a zet si ho vzaly, a tak ztěžkly.',
'setkani-0':'Setkání tří částic. Každý kousek se třemi písmeny je místo, kde se potkají tři částice. Skleněná deska je okamžik teď a jede z minulosti do budoucnosti.',
'setkani-4':'Stejný vzor, jiná písmena. Vyměň částice a máš slabou sílu: kvark dé se změní na kvark ú a vyletí boson vé mínus. Náboj před a po zase sedí.',
'rozpad-0':'Neutron zblízka. Neutron je skoro jako proton, jen má dva kvarky dé a jeden ú. Když je sám, vydrží v průměru necelou čtvrthodinu.',
'rozpad-1':'Kvark se promění. Kvark dé se změní na ú a uvolní boson vé mínus. Změnit druh částice umí jen slabá síla.',
'rozpad-2':'Boson vé se rozpadne. Vé mínus hned zmizí a zbude po něm elektron a antineutrino. Záporný náboj převezme elektron.',
'rozpad-3':'Zůstal proton. Náboj sedí: nula se rovná jedna mínus jedna plus nula. Rychlému elektronu se říká záření beta. Antineutrino proletí skoro vším, klidně i celou Zemí.',
'rozpad-4':'Kam se poděla hmotnost. Neutron je o kousek těžší než proton a elektron dohromady. Rozdíl, osm desetin megaelektronvoltu, se změnil v pohyb. Proto se neutron rozpadnout může a volný proton ne.',
'neutrina-1':'Barvy se přelévají. Vyletí mionové neutrino. Barvy ukazují, s jakou šancí bys na tom místě našel který druh. Po třech stech kilometrech je skoro celé tauonové.',
'neutrina-2':'Proč se mění. Každý druh je směs tří vln s nepatrně různou hmotností. Cestou se rozcházejí, a tak se mění i směs. Kolik které vlny obsahuje, říká tabulka ú.',
'neutrina-3':'Důkaz, že hmotnost mají. Bez hmotnosti by vlny běžely stejně a barva by se nezměnila, jako u dolní dráhy. Pokusy proměnu potvrdily a v roce dva tisíce patnáct za to byla Nobelova cena.',
'duchove-3':'Čtyři mínus dva jsou dva. Zbylo jen to, co se opravdu děje. Duchy nikdo nikdy nenaměří, je to účetní oprava rovnice.',
'duchove-4':'Boson vé má navíc fí. Hmotný boson vé spolkl pole fí, má tedy pět způsobů. Duchové dva odečtou a zbudou tři. Proto má vé jeden způsob navíc.',
'duchove-f':'Teď ty. Posuvníkem duchy přivoláš nebo zaženeš. Přepni na boson vé a spočítej si, proč mu zbudou tři způsoby.',
'objev-0':'Srážka dvou protonů. V urychlovači el há cé proti sobě letí protony skoro rychlostí světla. Detektor kolem místa srážky zachytí, co z ní vyletí.',
'objev-1':'Čtyři stopy. Občas z místa vyletí čtyři elektrony nebo miony. Mohly vzniknout z Higgse, který se rozpadl na dva bosony zet.',
'objev-4':'Hrbolek u sto dvaceti pěti gigaelektronvoltů. Tady jich přibývá víc, než by mělo. Když jistota přesáhne pět sigma, je to objev. Přesně tak to fyzici oznámili čtvrtého července dva tisíce dvanáct.',
'objev-f':'Teď ty. Srážej, dokud jistota nepřesáhne pět sigma. Pak začni znovu a uvidíš, že objev přijde pokaždé jindy.',
'vesmir-4':'Stejně těžké kvarky. Stačí i maličkost. Kdyby kvark dé nebyl těžší než ú, byl by proton těžší než neutron a vodík by zase zmizel.',
'slozit-0':'Dva ú a jeden dé. Kvark ú přidá dvě třetiny náboje, kvark dé jednu třetinu ubere. Dohromady vyjde plus jedna a máš proton.',
'slozit-1':'Vyměň jeden kvark. Jedno ú nahraď kvarkem dé. Součet je nula a máš neutron. Z protonů a neutronů se skládají jádra atomů.',
'slozit-2':'Kvark s antikvarkem. Pruh nad písmenem znamená antičástici s opačným nábojem. Kvark ú a antikvark dé drží spolu jako pion, ale jen pár setin mikrosekundy.',
'slozit-deltapp':'Částice delta dvakrát plus. Tři stejné kvarky ve stejném stavu, to se zdálo zakázané. Právě kvůli téhle hádance fyziky napadlo, že kvarky mají barvu.',
'slozit-deltam':'Částice delta mínus. Tři kvarky dé a náboj mínus jedna. Rozpadne se dřív, než světlo stihne přeletět jádro atomu železa.',
'slozit-antiproton':'Antiproton. Zrcadlový proton se záporným nábojem. Objevili ho v roce devatenáct set padesát pět a v Cernu ho dokážou uchovat déle než rok.',
'slozit-antineutron':'Antineutron. Náboj má nula jako neutron, ale skládá se z antikvarků. Objevili ho v roce devatenáct set padesát šest.',
'slozit-antideltapp':'Antičástice k částici delta dvakrát plus. Tři antikvarky ú a náboj mínus dva. Vzniká jen při prudkých srážkách a hned se rozpadne.',
'slozit-antideltam':'Antičástice k částici delta mínus. Tři antikvarky dé. Náboj vyjde plus jedna jako u protonu, a přesto je to úplně jiná částice.',
'slozit-pionp':'Pion pí plus. Piony jsou nejlehčí složeniny kvarků. Když se rozpadají vysoko v atmosféře, vznikají miony, které tebou právě prolétají.',
'slozit-pionm':'Pion pí mínus. Antičástice k pionu pí plus, proto má opačný náboj. Výměna pionů pomáhá držet pohromadě jádra atomů.',
'slozit-pion0':'Půlka neutrálního pionu. Skutečný neutrální pion je směs dvou dvojic: ú s anti ú, a dé s anti dé. Skoro vždycky se rozpadne na dva fotony.',
'slozit-vse':'Sbírka je kompletní. Máš všech dvanáct. Žádná jiná dvojice ani trojice z kvarků ú a dé nedá dohromady bílou.',
'ctverec-0':'Kde leží vesmír. Vodorovně je hodnota pole, svisle energie. Vesmír odpočívá v pravém údolí, kde je há nula. Všechny tři členy tam dají nulu.',
'ctverec-1':'Do kopce. Kulička stoupá doleva. Člen s há na druhou roste, člen s há na třetí od něj ubírá a člen s há na čtvrtou zase přidává.',
'cisla-0':'Tři čísla z měření. Rovnice sama hmotnosti nepředpoví. Boson vé má osmdesát celých třicet sedm gigaelektronvoltu, zet devadesát jedna celých devatenáct a Higgs sto dvacet pět celých dva.',
'cisla-1':'Úhel míchání. Podíl hmotností vé a zet je kosinus úhlu míchání. Ten říká, jak se ze dvou původních polí namíchal foton a boson zet.',
'cisla-2':'Číslo Higgse. Z hmotnosti Higgse vyjde alfa s indexem há. Určuje, jak strmé jsou stěny v pokusu Jeden čtverec.',
'cisla-3':'Vyjde i elektřina. Ze stejných čísel plyne i síla elektřiny. Její převrácená hodnota vyjde kolem sto třiceti dvou, měření dává sto třicet sedm v klidu a asi sto dvacet osm při energii zet.',
'cisla-4':'Higgs a částice. Čím těžší částice, tím silnější vazba na Higgse. Kvark top má asi sedm desetin, elektron jen dvě miliontiny.',
'cisla-w':'Jiná hmotnost vé. Pohnula se všechna čísla. Na hmotnosti vé stojí úhel míchání, slabá síla i elektřina.',
'cisla-z':'Jiná hmotnost zet. Pohnul se úhel míchání a s ním elektřina. Síla slabé interakce gé zůstala, ta na zet nezávisí.',
'cisla-h':'Jiná hmotnost Higgse. Pohnulo se jediné číslo, alfa s indexem há. I proto před objevem nikdo přesně nevěděl, kde Higgse hledat.',
'cisla-chyba':'Takhle to nejde. Boson vé musí být lehčí než zet. Kosinus žádného úhlu totiž nemůže být větší než jedna.'}

def fix(x):
    x=x.replace('Teď ty. ','Teď je řada na tobě. ')
    x=re.sub(r'\bú\b','u',x)                       # samotné ú čte hlas jako „dlouhé ú“
    x=re.sub(r'\b([Aa])nti',r'\1nty',x)             # tvrdé ty, ne ťi
    return x
T = {k: fix(OV.get(k) or f'{h}. {t}') for k, h, t, _ in D}
for k, x in T.items():
    bad = [b for b in re.findall(r'[^\w\s.,:;!?]|[0-9αφγπΔ²³⁴]|\b[A-Z]\b|\bd\b|GeV', x) if b not in 'IVZ']
    if bad: print('Pozor, doplň mluvené znění do OV:', k, bad)

model = sys.argv[1]; only = sys.argv[2:] or list(T)
voice = PiperVoice.load(model, config_path=model + '.json'); cfg = SynthesisConfig(length_scale=1.06, noise_scale=.6, noise_w_scale=.7)
for k in only:
    out = []
    for i, p in enumerate(re.split(r'(?<=[.!?])\s+', T[k])):
        ch = list(voice.synthesize(p, syn_config=cfg)); x = np.concatenate([c.audio_float_array for c in ch]).astype(np.float32); sr = ch[0].sample_rate
        e = np.where(np.abs(x) > .006)[0]; x = x[max(0, e[0] - int(.09 * sr)):min(len(x), e[-1] + int(.12 * sr))]
        n = int(.01 * sr); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); out += [x, np.zeros(int(sr * (.38 if i == 0 else .22)), np.float32)]
    y = np.concatenate(out[:-1]); y = y / np.abs(y).max() * .9
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        with wave.open(f.name, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((y * 32767).astype(np.int16).tobytes())
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f.name, '-af', 'loudnorm=I=-17:TP=-1.5:LRA=9,aresample=22050', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '40k', '-map_metadata', '-1', str(OUT / f'{k}.mp3')], check=True)
H = {}
for k, h, t, _ in D:
    s = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(OUT / f'{k}.mp3')], capture_output=True, text=True, check=True).stdout
    H[k] = [round(float(s), 1), hashlib.md5((h + '|' + t).encode()).hexdigest()[:8]]
(OUT / 'hlas.js').write_text('/* Komentář k příběhům: délka nahrávky ve vteřinách a otisk titulku, ke kterému patří. Mluvené znění je v texty.json. */\nwindow.HLAS = ' + json.dumps(H, ensure_ascii=False).replace('], ', '],\n') + ';\n', encoding='utf-8')
(OUT / 'texty.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8'); print('Hotovo:', len(only), 'nahrávek')
