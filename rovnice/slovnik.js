/* Slovník: částice, symboly, pojmy, hledání a odkazy na pojmy v textech. Hlavní stránka předá pomůcky přes init(). */
window.SLOVNIK = (() => {
const r = String.raw;
/* ---------- 17 částic: id, znak, krátké jméno, celé jméno, druh, sloupec, řádek, náboj ve třetinách, hmotnost v MeV, spin, rok, kde a kdo, k čemu je, filtr v rovnici, animace ---------- */
const PART = [
  ['u', 'u', 'up', 'Kvark u (up)', 'kvark', 1, 1, 2, 2.2, '½', '1968', 'Doložen ve Stanfordu, kde elektrony narážely do něčeho tvrdého uvnitř protonu.', 'Dva jsou v každém protonu, jeden v neutronu.', 'Kvarky', 'kvarky'],
  ['c', 'c', 'charm', 'Kvark c (charm)', 'kvark', 2, 1, 2, 1270, '½', '1974', 'Objeven dvěma týmy skoro ve stejný den. Říká se tomu listopadová revoluce.', 'Těžší kopie kvarku u. V běžné hmotě není, rozpadne se za zlomek vteřiny.', 'Kvarky', null],
  ['t', 't', 'top', 'Kvark t (top)', 'kvark', 3, 1, 2, 172570, '½', '1995', 'Objeven ve Fermilabu u Chicaga.', 'Nejtěžší známá částice. Rozpadne se dřív, než se stihne s něčím spojit.', 'Kvarky', 'higgs'],
  ['d', 'd', 'down', 'Kvark d (down)', 'kvark', 1, 2, -1, 4.7, '½', '1968', 'Doložen ve Stanfordu společně s kvarkem u.', 'Dva jsou v neutronu, jeden v protonu. Že je o kousek těžší než u, drží při životě vodík.', 'Kvarky', 'rozpad'],
  ['s', 's', 'strange', 'Kvark s (strange)', 'kvark', 2, 2, -1, 93, '½', '1968', 'Částice s tímhle kvarkem fyziky mátly už od roku 1947, proto dostal jméno „podivný“.', 'Těžší kopie kvarku d. Vzniká třeba při srážkách kosmického záření.', 'Kvarky', null],
  ['b', 'b', 'bottom', 'Kvark b (bottom)', 'kvark', 3, 2, -1, 4180, '½', '1977', 'Objeven ve Fermilabu týmem Leona Ledermana.', 'Nejtěžší kopie kvarku d. Právě na dvojici kvarků b se Higgs rozpadá nejčastěji.', 'Kvarky', null],
  ['e', 'e', 'elektron', 'Elektron', 'lepton', 1, 3, -3, .511, '½', '1897', 'Objevil ho J. J. Thomson v katodové trubici. První známá elementární částice.', 'Obíhá v atomech, teče v drátech a dělá chemii.', 'Elektron', 'setkani'],
  ['mu', r`\mu`, 'mion', 'Mion', 'lepton', 2, 3, -3, 105.66, '½', '1936', 'Nalezen v kosmickém záření. Fyzik Rabi se prý zeptal: „Kdo si tohle objednal?“', 'Těžší kopie elektronu. Každou vteřinu jich pár z vesmíru proletí tvou rukou.', 'Elektron', 'neutrina'],
  ['tau', r`\tau`, 'tauon', 'Tauon', 'lepton', 3, 3, -3, 1776.9, '½', '1975', 'Objevil ho tým Martina Perla ve Stanfordu.', 'Nejtěžší kopie elektronu, těžší než proton.', 'Elektron', 'neutrina'],
  ['ne', r`\nu_e`, 'ν elektr.', 'Elektronové neutrino', 'lepton', 1, 4, 0, -.45e-6, '½', '1956', 'Zachyceno u jaderného reaktoru, 26 let po předpovědi.', 'Vzniká ve Slunci. Biliony jich tebou proletí každou vteřinu.', 'Neutrino', 'neutrina'],
  ['nm', r`\nu_\mu`, 'ν mion.', 'Mionové neutrino', 'lepton', 2, 4, 0, -.45e-6, '½', '1962', 'Objeveno v Brookhavenu.', 'Vzniká s miony, třeba vysoko v atmosféře.', 'Neutrino', 'neutrina'],
  ['nt', r`\nu_\tau`, 'ν tauon.', 'Tauonové neutrino', 'lepton', 3, 4, 0, -.45e-6, '½', '2000', 'Zachyceno ve Fermilabu pokusem DONUT.', 'Poslední nalezená částice hmoty.', 'Neutrino', 'neutrina'],
  ['g', 'g', 'gluon', 'Gluon', 'síla', 4, 1, 0, 0, '1', '1979', 'Doložen v Hamburku podle tří výtrysků částic.', 'Drží kvarky v protonech a neutronech. Je jich osm druhů.', 'Gluon', 'kvarky'],
  ['A', r`\gamma`, 'foton', 'Foton', 'síla', 4, 2, 0, 0, '1', '1905', 'Einsteinova myšlenka, pokusem ji roku 1923 potvrdil Arthur Compton.', 'Světlo, rádio, rentgen i každý magnet.', 'Foton', 'setkani'],
  ['Z', 'Z', 'boson Z', 'Boson Z', 'síla', 4, 3, 0, 91188, '1', '1983', 'Objeven v CERNu.', 'Neutrální nositel slabé síly.', 'Z', 'objev'],
  ['W', 'W', 'boson W', 'Boson W', 'síla', 4, 4, 3, 80369, '1', '1983', 'Objeven v CERNu.', 'Mění druh částic. Bez něj by nesvítilo Slunce.', 'W', 'rozpad'],
  ['H', 'H', 'Higgs', 'Higgsův boson', 'higgs', 5, 1, 0, 125200, '0', '2012', 'Oznámen v CERNu 4. července 2012, 48 let po předpovědi.', 'Zachvění pole, které dává hmotnost ostatním částicím.', 'Higgs', 'higgs']
].map(([id, x, sh, n, k, c, w, q, m, sp, y, who, use, f, go]) => ({ id, x, sh, n, k, c, w, q, m, sp, y, who, use, f, go }));
const SEKCE = { kvark: ['Kvarky', 'gluon'], lepton: ['Leptony', 'hmota'], 'síla': ['Nositelé sil', 'sila'], higgs: ['Higgsův boson', 'higgs'] };

/* ---------- jak se symboly čtou, ve stejném pořadí jako seznam symbolů na hlavní stránce ---------- */
const READ = { 'Lagrangián': 'el', 'Změna': 'parciální dé', 'Síla slabé interakce': 'gé', 'Síla silné interakce': 'gé es', 'Úhel míchání': 'cé vé, es vé', 'Hmotnost bosonu W': 'velké em', 'Hmotnosti částic hmoty': 'em é, em ú', 'Pravidla barev': 'ef á bé cé', 'Barevné tabulky': 'lambda á í jé', 'Čísla Higgsova pole': 'alfa há, beta há', 'Zbytek Higgsova pole': 'fí plus minus, fí nula', 'Pravidla pro spin': 'gama mí', 'Levá a pravá': 'jedna plus minus gama pět', 'Míchání rodin': 'cé, ú lep', 'Majoranova hmotnost': 'velké em er', 'Pruh nad písmenem': 'é s pruhem', 'Křížek': 'křížek, anglicky dagger', 'Malá písmena dole': 'mí, ný', 'Imaginární jednotka': 'í' };

/* ---------- pojmy: id, jméno, výklad, odkazy, vzor pro odkazy v textech ---------- */
const WORDS = [
  ['antihmota', 'Antičástice', 'Dvojče částice se stejnou hmotností a opačným nábojem. Elektron má pozitron, kvark má antikvark. Když se částice potká se svou antičásticí, obě zaniknou a zbude energie. V nákresech je to čára, která míří proti času.', [['anim-setkani', 'Animace: Setkání']], 'antičástic[\\p{L}]*|pozitron[\\p{L}]*'],
  ['barva', 'Barva (barevný náboj)', 'Náboj silné síly. S opravdovými barvami nemá nic společného, jen se podobně sčítá: červená, zelená a modrá dají dohromady bílou. V přírodě drží jen bílé kombinace, a proto nikdy neuvidíš samotný kvark.', [['anim-kvarky', 'Animace: Kvarky'], ['pokus-slozit', 'Pokus: Slož částici']], 'barevn[\\p{L}]* náboj[\\p{L}]*'],
  ['beta', 'Rozpad beta', 'Neutron se změní na proton a vyletí elektron a antineutrino. Uvnitř se jeden kvark d promění na u. Tahle radioaktivita se používá třeba v lékařství.', [['anim-rozpad', 'Animace: Rozpad']], 'záření beta|radioaktivit[\\p{L}]* beta|rozpad[\\p{L}]* beta'],
  ['boson', 'Boson a fermion', 'Dva typy částic. Dva stejné fermiony (elektrony, kvarky, neutrina) se nevejdou na stejné místo, a proto z nich je hmota. Bosonů (foton, gluon, W, Z, Higgs) se tam vejde libovolně mnoho.', [['slovnik-castice', 'Kartotéka částic']], 'fermion[\\p{L}]*'],
  ['vakuum', 'Klidová hodnota pole', 'Hodnota, kterou má pole v prázdném prostoru. U všech polí je nula, jen u Higgsova je 246 GeV. Kdyby byla taky nula, neměl by elektron ani kvarky hmotnost.', [['anim-higgs', 'Animace: Higgs'], ['pokus-vesmir', 'Pokus: Jiný vesmír']], 'klidov[\\p{L}]* hodnot[\\p{L}]*'],
  ['detektor', 'Detektor', 'Přístroj velký jako dům, který obklopuje místo srážky a zaznamená, co z něj vyletí. Z dráhy a energie stop se dopočítá, co se na začátku stalo.', [['pokus-objev', 'Pokus: Objev Higgse']], null],
  ['duch', 'Duchové', 'Pomůcka v rovnici, ne skutečné částice. Odečítají způsoby kmitání, které jsou v zápisu navíc a v přírodě se nedějí.', [['anim-duchove', 'Animace: Duchové']], null],
  ['naboj', 'Elektrický náboj', 'Říká, jak silně částice cítí elektřinu a světlo. Elektron má −1, proton +1, kvarky mají třetiny: +⅔ a −⅓. V každém ději musí být součet nábojů před a po stejný.', [['foton-hmota', 'V rovnici: řádek 20'], ['pokus-slozit', 'Pokus: Slož částici']], 'elektrick[\\p{L}]* náboj[\\p{L}]*'],
  ['femtometr', 'Femtometr (fm)', 'Biliardtina metru, tedy metr dělený jedničkou s patnácti nulami. Proton má poloměr asi 0,84 femtometru. Kdyby byl atom velký jako fotbalový stadion, jádro by bylo jako hrášek.', [['anim-kvarky', 'Animace: Kvarky']], 'femtometr[\\p{L}]*'],
  ['gev', 'Gigaelektronvolt (GeV)', 'Jednotka energie i hmotnosti v částicové fyzice. Elektron ji získá při průchodu napětím miliarda voltů. Proton váží 0,94 GeV. Tisíckrát menší je megaelektronvolt (MeV).', [['slovnik-castice', 'Hmotnosti částic'], ['pokus-cisla', 'Pokus: Dosaď čísla']], 'gigaelektronvolt[\\p{L}]*|GeV|MeV'],
  ['pole2', 'Higgsovo pole', 'Pole, které má i v prázdném prostoru nenulovou hodnotu. Částice, které se na něj vážou, mají hmotnost. Čím silnější vazba, tím těžší částice. Foton se neváže vůbec.', [['anim-higgs', 'Animace: Higgs'], ['pokus-ctverec', 'Pokus: Jeden čtverec']], 'Higgsov[\\p{L}]* pol[\\p{L}]*'],
  ['hmotnost', 'Hmotnost', 'Energie, kterou má částice i v klidu. Platí známé E = mc². Částice bez hmotnosti letí vždycky rychlostí světla, hmotná vždycky pomaleji. V rovnici poznáš hmotnostní člen podle M² nebo m.', [['anim-pole', 'Animace: Vlny'], ['anim-higgs', 'Animace: Higgs']], null],
  ['lagrangian', 'Lagrangián', 'Předpis, ze kterého se dá odvodit všechno, co se v systému může stát a jak často. Lagrangián standardního modelu je celá ta dlouhá rovnice. Jmenuje se po matematikovi Lagrangeovi.', [['cela', 'Celá rovnice']], '[Ll]agrangián[\\p{L}]*'],
  ['lepton', 'Lepton', 'Částice hmoty, která necítí silnou sílu: elektron, mion, tauon a tři neutrina. Jméno znamená řecky „lehký“, i když tauon je těžší než proton.', [['slovnik-castice', 'Kartotéka částic']], 'lepton[\\p{L}]*'],
  ['lhc', 'LHC', 'Velký hadronový urychlovač v CERNu u Ženevy. Kruh dlouhý 27 kilometrů, kde se proti sobě řítí protony skoro rychlostí světla. V roce 2012 se tu našel Higgsův boson.', [['pokus-objev', 'Pokus: Objev Higgse']], 'LHC'],
  ['neutron', 'Neutron', 'Část atomového jádra bez náboje. Skládá se z jednoho kvarku u a dvou kvarků d. V jádře obvykle vydrží, sám se rozpadne v průměru za necelou čtvrthodinu.', [['anim-rozpad', 'Animace: Rozpad']], null],
  ['pion', 'Pion', 'Nejlehčí částice složená z kvarku a antikvarku. Vznikne skoro pokaždé, když se snažíš vytrhnout kvark z protonu. Sám se rychle rozpadne.', [['anim-kvarky', 'Animace: Kvarky'], ['pokus-slozit', 'Pokus: Slož částici']], '[Pp]ion(?:y|u|em|ů)?(?![\\p{L}])'],
  ['pole', 'Pole', 'Něco, co má v každém místě prostoru nějakou hodnotu, jako teplota v místnosti. Každý druh částice má svoje pole a částice je jeho zachvění.', [['anim-pole', 'Animace: Vlny']], null],
  ['polarizace', 'Polarizace', 'Směr, kterým vlna kmitá. Světlo má dva způsoby, oba napříč směru letu. Díky tomu fungují polarizační brýle.', [['anim-duchove', 'Animace: Duchové']], 'polariza[\\p{L}]*'],
  ['promeny', 'Proměny neutrin', 'Neutrino za letu mění svůj druh. Může to jen proto, že má hmotnost. Odborně se tomu říká oscilace a v roce 2015 za ně byla Nobelova cena.', [['anim-neutrina', 'Animace: Neutrina']], 'oscilac[\\p{L}]*'],
  ['proton', 'Proton', 'Část atomového jádra s nábojem +1. Skládá se ze dvou kvarků u a jednoho d. Samotné kvarky váží jen asi setinu, zbytek hmotnosti je energie silné síly.', [['anim-kvarky', 'Animace: Kvarky'], ['pokus-slozit', 'Pokus: Slož částici']], null],
  ['rodiny', 'Tři rodiny', 'Každá částice hmoty existuje třikrát: jednou lehká a dvakrát těžší. Běžný svět je jen z té první rodiny. Proč jsou tři, nikdo neví.', [['slovnik-castice', 'Kartotéka částic']], 'tř[\\p{L}]* rodin[\\p{L}]*|rodin(?:y|ami|ách)? částic'],
  ['sigma', 'Sigma (jistota)', 'Měří, jak moc se výsledek vymyká náhodě. Při 5 sigma by samotná náhoda udělala stejný nebo větší výkyv jen asi jednou ze 3,5 milionu případů. Od téhle hranice fyzici mluví o objevu.', [['pokus-objev', 'Pokus: Objev Higgse']], '\\d sigma|sigma'],
  ['silna', 'Silná síla', 'Drží kvarky v protonech a neutronech a drží pohromadě i jádra atomů. Přenášejí ji gluony. S délkou neslábne, proto kvark nevytáhneš ven.', [['anim-kvarky', 'Animace: Kvarky'], ['gluon-kvark', 'V rovnici: řádek 19']], '[Ss]iln(?:á|é|ou) síl[\\p{L}]*'],
  ['slaba', 'Slabá síla', 'Jediná síla, která umí změnit druh částice. Stojí za rozpadem neutronu i za prvním krokem slučování ve Slunci. Je slabá, protože její nositelé W a Z jsou velmi těžké.', [['anim-rozpad', 'Animace: Rozpad'], ['w-plus', 'V rovnici: řádek 22']], '[Ss]lab(?:á|é|ou) síl[\\p{L}]*'],
  ['spin', 'Spin', 'Vlastní otáčení, které má částice pořád a nejde zastavit. Částice hmoty mají spin ½, nositelé sil 1 a Higgs jako jediný 0.', [['slovnik-castice', 'Kartotéka částic']], 'spin(?:u|em|y)?(?![\\p{L}])'],
  ['model', 'Standardní model', 'Nejlepší popis částic a sil, který máme: 17 částic a tři síly v jedné rovnici. Souhlasí s pokusy náramně přesně, ale ví se, že není úplný.', [['cela', 'Celá rovnice'], ['slovnik-castice', 'Kartotéka částic']], '[Ss]tandardní(?:ho|m)? model[\\p{L}]*'],
  ['temna', 'Temná hmota', 'Něco, co drží galaxie pohromadě, ale nesvítí. Je jí asi pětkrát víc než běžné hmoty a v téhle rovnici pro ni žádná částice není.', [['slovnik-o', 'Co v rovnici chybí']], 'temn[\\p{L}]* hmot[\\p{L}]*'],
  ['gravitace', 'Gravitace', 'Nejznámější síla v rovnici úplně chybí. Popisuje ji Einsteinova obecná relativita a spojit ji se standardním modelem se zatím nikomu nepodařilo. Mezi částicemi je tak slabá, že si jí pokusy nevšimnou.', [['slovnik-o', 'Co v rovnici chybí']], 'gravitac[\\p{L}]*']
].map(([id, n, d, go, re]) => ({ id, n, d, go, re: re ? new RegExp('(?<![\\p{L}])(?:' + re + ')', 'u') : null })).sort((a, b) => a.n.localeCompare(b.n, 'cs'));

/* ---------- hledání bez ohledu na háčky a velikost písmen ---------- */
const GREEK = { 'γ': 'gama', 'ν': 'ny neutrino', 'μ': 'mi mion', 'τ': 'tau', 'φ': 'fi', 'λ': 'lambda', 'α': 'alfa', 'β': 'beta', 'σ': 'sigma', 'ψ': 'psi', '∂': 'parcialni zmena', '⅔': '2/3', '⅓': '1/3' };
const flat = s => String(s).toLowerCase().replace(/[γνμτφλαβσψ∂⅔⅓]/g, c => c + ' ' + GREEK[c] + ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const score = (q, title, body) => { const t = flat(title), b = flat(body); let s = 0; for (const w of flat(q).split(/\s+/).filter(Boolean)) { const i = t.split(/[^a-z0-9/]+/).some(x => x.startsWith(w)); const v = t === w ? 9 : i ? 6 : t.includes(w) ? 3 : b.split(/[^a-z0-9/]+/).some(x => x.startsWith(w)) ? 1 : 0; if (!v) return 0; s += v; } return s; };

/* ---------- odkazy na pojmy v textu: každý pojem jednou, nejvýš tři na odstavec, jen mimo značky ---------- */
const link = (html, max = 3) => { let n = 0; const used = new Set(); return html.split(/(<[^>]+>)/).map(p => { if (p[0] === '<') return p; const hits = []; for (const w of WORDS) { if (!w.re || used.has(w.id)) continue; const m = p.match(w.re); if (m) hits.push([m.index, m[0], w.id]); } hits.sort((a, b) => a[0] - b[0]); let o = '', at = 0; for (const [i, t, id] of hits) { if (n >= max || i < at) continue; o += p.slice(at, i) + `<button class="gw" data-w="${id}">${t}</button>`; at = i + t.length; used.add(id); n++; } return o + p.slice(at); }).join(''); };

/* ---------- vykreslení ---------- */
const num = (x, d) => x.toLocaleString('cs-CZ', d === undefined ? { maximumSignificantDigits: 4 } : { minimumFractionDigits: d, maximumFractionDigits: d });
const mass = m => m === 0 ? 'žádná' : m < 0 ? 'pod 0,45 eV' : m >= 1000 ? num(m / 1000) + ' GeV' : num(m) + ' MeV', ch = q => { const a = Math.abs(q), w = Math.floor(a / 3); return (q < 0 ? '−' : q > 0 ? '+' : '') + (a ? (w || '') + ['', '⅓', '⅔'][a % 3] : '0'); };
const ratio = (a, b) => { if (a.id === b.id) return 'Vyber jinou částici a porovnej jejich hmotnosti.'; if (!a.m || !b.m) { const z = !a.m ? a : b; return `${z.n} hmotnost nemá, takže není co dělit.`; } if (a.m < 0 || b.m < 0) return 'Přesnou hmotnost neutrin ještě nikdo nezměřil. Ví se jen, že je nejméně milionkrát menší než u elektronu.'; const k = a.m / b.m, x = k >= 1 ? k : 1 / k; return `${a.n} je ${x < 10 ? num(x, 1) : x.toLocaleString('cs-CZ', { maximumSignificantDigits: 3 })}× ${k >= 1 ? 'těžší' : 'lehčí'} než ${b.n.toLowerCase().replace(' z', ' Z').replace(' w', ' W')}.`; };
let api = null, tab = 'castice', sel = 'e', cmp = 'mu', byMass = false, query = '', talk = 'speechSynthesis' in window;
const TABS = [['castice', 'Částice'], ['symboly', 'Symboly'], ['pojmy', 'Pojmy'], ['o', 'O aplikaci']], $ = i => document.getElementById(i);
const say = t => talk ? `<button class="tk" data-say="${t.replace(/"/g, '')}" aria-label="Přečíst nahlas"><svg width="20" height="20" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M2 7v4h3l4 3V4L5 7z"/><path d="M12 6.5a4 4 0 010 5M14 4a7 7 0 010 10"/></svg></button>` : '';
const links = go => `<div class="gb">${go.map(([h, t]) => `<button data-go="${h}">${t}</button>`).join('')}</div>`;
const word = w => `<article id="w-${w.id}"><h3>${w.n}${say(w.n + '. ' + w.d)}</h3><p>${w.d}</p>${links(w.go)}</article>`;
const symbol = i => { const s = api.S[i], n = api.count(i), rd = READ[s[2]]; return `<article class="sy"><span class="sx">${api.K(s[0])}</span><div><h3>${s[2]}</h3>${rd ? `<p class="rd">čte se „${rd}“ ${say(rd)}</p>` : ''}<p>${api.sub(s[3])}</p>${n ? `<div class="gb"><button data-s="${i}">Ukázat v rovnici (${n}×)</button></div>` : ''}</div></article>`; };
const where = go => ['objev', 'vesmir'].includes(go) ? ['pokus-' + go, 'Pokus s touhle částicí'] : ['anim-' + go, 'Animace s touhle částicí'];
function detail() {
  const p = PART.find(x => x.id === sel), o = PART.find(x => x.id === cmp);
  $('pd').innerHTML = `<div class="ph" style="--c:var(--${SEKCE[p.k][1]})"><span class="px">${api.K(p.x)}</span><div><h3>${p.n}${say(p.n + '. ' + p.use + ' ' + p.who)}</h3><p>${SEKCE[p.k][0]}</p></div></div>
<dl class="pf"><div><dt>náboj</dt><dd>${p.id === 'W' ? '±1' : ch(p.q)}</dd></div><div><dt>hmotnost</dt><dd>${mass(p.m)}</dd></div><div><dt>spin</dt><dd>${p.sp}</dd></div><div><dt>známá od</dt><dd>${p.y}</dd></div></dl>
<p>${link(p.use)}</p><p>${link(p.who)}</p>
<div class="pc"><label for="pcs">Porovnej hmotnost s</label><select id="pcs">${PART.map(x => `<option value="${x.id}"${x.id === cmp ? ' selected' : ''}>${x.n}</option>`).join('')}</select><p role="status">${ratio(p, o)}</p></div>
<div class="gb"><button data-part="${p.f}">Ukázat v rovnici</button>${p.go ? `<button data-go="${where(p.go)[0]}">${where(p.go)[1]}</button>` : ''}</div>`;
}
function particles() {
  const cell = p => `<button class="pt" data-p="${p.id}" aria-pressed="${p.id === sel}" aria-label="${p.n}" style="--c:var(--${SEKCE[p.k][1]});grid-area:${p.w}/${p.c}">${api.K(p.x)}<span>${p.sh}</span></button>`;
  const L = m => m <= 0 ? 0 : clampp((Math.log10(m) + 1) / 6.4 * 100), rows = [...PART].sort((a, b) => Math.max(b.m, 0) - Math.max(a.m, 0) || a.m - b.m);
  return `<section class="lab-s" style="background:var(--duch)"><h2>Kartotéka částic</h2><p><span>Běžná hmota je jen z prvního sloupce, druhý a třetí jsou její těžší kopie. Vpravo jsou nositelé sil a Higgs. Klepni na kteroukoli.</span></p>
<div class="btns"><button class="btn${byMass ? ' lite' : ''}" data-pv="0">Tabulka</button><button class="btn${byMass ? '' : ' lite'}" data-pv="1">Podle hmotnosti</button></div>
<div class="pw"><div>${byMass ? `<div class="pm">${rows.map(p => `<button data-p="${p.id}" aria-pressed="${p.id === sel}"><span>${p.n.replace(/ \(.*/, '')}</span><i><u style="width:${L(p.m).toFixed(1)}%;background:var(--${SEKCE[p.k][1]})"></u></i><b>${mass(p.m)}</b></button>`).join('')}</div><p class="note">Pruhy rostou po desetinásobcích. O kus delší pruh znamená mnohem těžší částici.</p>` : `<div class="pg">${PART.map(cell).join('')}</div><div class="pl"><span>1. rodina</span><span>2. rodina</span><span>3. rodina</span><span>síly</span><span>Higgs</span></div>`}</div><div id="pd" aria-live="polite"></div></div>
<p class="note"><span>Hmotnosti jsou zaokrouhlené podle <a href="https://pdg.lbl.gov">Particle Data Group</a>, strop pro neutrina je z <a href="https://www.kit.edu/kit/english/pi_2025_029_astroparticle-physics-neutrinos-weigh-less-than-0-45-electronvolts.php">pokusu KATRIN</a> (2025). Rok u kvarků u, d a s je první přímý doklad.</span></p></section>`;
}
const clampp = x => Math.max(2, Math.min(100, x));
const bar = () => `<div class="sb"><input id="sq" type="search" placeholder="Hledej: spin, gama, top…" aria-label="Hledat ve slovníku" autocomplete="off" value="${query.replace(/[&"<]/g, '')}"></div>`;
function results() {
  const q = query.trim(), a = [];
  PART.forEach(p => { const s = score(q, p.n + ' ' + p.sh, p.x.replace('\\', '') + ' ' + p.use + ' ' + SEKCE[p.k][0]); if (s) a.push([s + .3, `<article class="sy"><span class="sx">${api.K(p.x)}</span><div><h3>${p.n}</h3><p>${p.use}</p><div class="gb"><button data-p="${p.id}">Otevřít kartu</button></div></div></article>`]); });
  api.S.forEach((s, i) => { const v = score(q, s[2] + ' ' + (READ[s[2]] || ''), s[3]); if (v) a.push([v + .1, symbol(i)]); }); WORDS.forEach(w => { const v = score(q, w.n, w.d); if (v) a.push([v + .2, word(w)]); });
  a.sort((x, y) => y[0] - x[0]); return `<section class="lab-s" style="background:var(--duch)"><p role="status"><b>${a.length ? `Nalezeno: ${a.length}` : `„${q.replace(/[&<]/g, '')}“ tu nemám.`}</b>${a.length ? '' : ' Zkus třeba:'}</p>${a.length ? `<div class="gl2">${a.map(x => x[1]).join('')}</div>` : `<div class="btns">${['spin', 'GeV', 'barva', 'neutrino', 'fí'].map(x => `<button class="btn lite" data-sq="${x}">${x}</button>`).join('')}</div>`}</section>`;
}
function body() {
  const b = $('sl-body'); if (query.trim()) { b.innerHTML = results(); return; }
  if (tab === 'castice') { b.innerHTML = particles(); detail(); }
  if (tab === 'symboly') b.innerHTML = `<section class="lab-s" style="background:var(--sila)"><h2>Symboly a jak je číst</h2><p><span>U každého symbolu si můžeš nechat rozsvítit všechna místa, kde v rovnici stojí.</span></p><div class="gl2">${api.S.map((_, i) => symbol(i)).join('')}</div></section>`;
  if (tab === 'pojmy') b.innerHTML = `<section class="lab-s" style="background:var(--higgs)"><h2>Pojmy lidsky</h2><p><span>Stejná slova mají v celé aplikaci tečkované podtržení. Klepneš na ně a výklad vyskočí hned na místě.</span></p><div class="gl2">${WORDS.map(word).join('')}</div></section>`;
  if (tab === 'o') b.innerHTML = $('sl-o').innerHTML;
}
function draw(t) { if (t && TABS.some(x => x[0] === t)) tab = t; $('sl-top').innerHTML = bar(); body(); $('slovnik').scrollTop = 0; }
function popup(id) { const w = WORDS.find(x => x.id === id); if (!w) return; $('gd-b').innerHTML = `<h2 tabindex="-1" autofocus>${w.n}${say(w.n + '. ' + w.d)}</h2><p>${w.d}</p>${links(w.go)}`; const d = $('gd'); if (!d.open) d.showModal(); }
function init(a) {
  api = a; const root = $('slovnik');
  root.addEventListener('input', e => { if (e.target.id === 'sq') { query = e.target.value; body(); } }); root.addEventListener('change', e => { if (e.target.id === 'pcs') { cmp = e.target.value; detail(); $('pcs').focus(); } });
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.say) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(d.say); u.lang = 'cs-CZ'; u.rate = .95; speechSynthesis.speak(u); } catch (_) { } return; }
    if (d.w) return popup(d.w); if (b.closest('#gd') && d.go) document.querySelectorAll('dialog[open]').forEach(x => x.close()); if (!root.contains(b)) return;
    if (d.p) { sel = d.p; if (sel === cmp) cmp = sel === 'e' ? 'mu' : 'e'; if (query || tab !== 'castice') { query = ''; draw('castice'); a.tab(); } else { root.querySelectorAll('[data-p]').forEach(x => x.setAttribute('aria-pressed', x.dataset.p === sel)); detail(); } const y = $('pd').getBoundingClientRect(), z = root.getBoundingClientRect(); if (y.top > z.bottom - 180) root.scrollTo({ top: root.scrollTop + y.top - z.top - 70, behavior: 'smooth' }); }
    if (d.pv) { byMass = d.pv === '1'; body(); } if (d.sq) { query = d.sq; draw(); } if (d.part) a.part(d.part);
  });
}
return { PART, WORDS, READ, TABS, SEKCE, link, score, ratio, init, draw, popup, get tab() { return tab; }, clear() { query = ''; } };
})();
