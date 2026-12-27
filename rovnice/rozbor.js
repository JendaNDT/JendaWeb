/* Rozbor rovnice po symbolech, zkrácená podoba a otázky do kvízu. Jen data a čistá logika, vykresluje index.html. */
window.ROZBOR = (() => {
const r = String.raw;
/* druhy: p částice, s síla, m hmotnost, r pravidla */
const IDX = 'μ a ν dole jsou směry v prostoru a čase.', FAM = 'λ a κ číslují tři rodiny částic.', COLOR = 'i a j jsou barvy kvarku.', GL = 'Písmeno nahoře říká, který z osmi druhů gluonu to je.';
const BAR = 'Pruh znamená vystupující částici, nebo vstupující antičástici.';
const BASE = {
  '\\Wa': ['p', 'Boson W⁺', 'Nositel slabé síly s nábojem +1. Jako jediný umí změnit druh částice.', 'W'], '\\Wc': '\\Wa', '\\Wb': ['p', 'Boson W⁻', 'Nositel slabé síly s nábojem −1. Jako jediný umí změnit druh částice.', 'W'], '\\Wd': '\\Wb',
  '\\Zm': ['p', 'Boson Z', 'Neutrální nositel slabé síly. Váží asi 91 GeV.', 'Z'], '\\Zn': '\\Zm', '\\Am': ['p', 'Foton', 'Částice světla a nositel elektrické síly.', 'Foton'], '\\An': '\\Am',
  '\\Fp': ['p', 'Pole φ⁺', 'Část Higgsova pole, kterou spolkl boson W.', 'Pole φ'], '\\Fm': ['p', 'Pole φ⁻', 'Část Higgsova pole, kterou spolkl boson W.', 'Pole φ'], '\\Fo': ['p', 'Pole φ⁰', 'Část Higgsova pole, kterou spolkl boson Z.', 'Pole φ'],
  'H': ['p', 'Higgsův boson', 'Zachvění Higgsova pole. Váží asi 125 GeV.', 'Higgs'],
  'e': ['p', 'Elektron', 'I se svými těžšími kopiemi, mionem a tauonem.', 'Elektron'], '\\eb': ['p', 'Elektron s pruhem', BAR, 'Elektron'], '\\nu': ['p', 'Neutrino', 'Skoro neviditelná částice bez náboje.', 'Neutrino'], '\\nb': ['p', 'Neutrino s pruhem', BAR, 'Neutrino'], '\\hat\\nu': ['p', 'Neutrino se stříškou', 'Zápis pro neutrino, které by bylo samo sobě antičásticí.', 'Neutrino'],
  'u': ['p', 'Kvark u', 'Náboj +⅔. Patří sem i těžší kopie charm a top.', 'Kvarky'], '\\ub': ['p', 'Kvark u s pruhem', BAR, 'Kvarky'], 'd': ['p', 'Kvark d', 'Náboj −⅓. Patří sem i těžší kopie strange a bottom.', 'Kvarky'], '\\db': ['p', 'Kvark d s pruhem', BAR, 'Kvarky'], 'q': ['p', 'Kterýkoli kvark', 'Zkratka pro všech šest druhů.', 'Kvarky'], '\\bar q': ['p', 'Kterýkoli kvark s pruhem', BAR, 'Kvarky'],
  'G': ['p', 'Duch gluonu', 'Pomůcka pro výpočet, ne skutečná částice.', 'Duchové'], '\\bar G': ['p', 'Antiduch gluonu', 'Pomůcka pro výpočet, ne skutečná částice.', 'Duchové'], 'X': ['p', 'Duch bosonu W nebo Z', '+ a − patří k W, 0 patří k Z.', 'Duchové'], '\\X': ['p', 'Antiduch bosonu W nebo Z', '+ a − patří k W, 0 patří k Z.', 'Duchové'], 'Y': ['p', 'Duch fotonu', 'Pomůcka pro výpočet, ne skutečná částice.', 'Duchové'], '\\Y': ['p', 'Antiduch fotonu', 'Pomůcka pro výpočet, ne skutečná částice.', 'Duchové'],
  '\\dm': ['r', 'Změna', 'Jak rychle se pole mění v prostoru a čase. Kde tenhle znak stojí, tam se něco pohybuje.'], '\\dn': '\\dm', '\\partial': '\\dm',
  '\\gm': ['r', 'Pravidla pro spin', 'Tabulky, které popisují vlastní otáčení částic hmoty.'], '\\gamma': '\\gm', '\\gf': ['r', 'Levá a pravá', 'Rozlišuje částice, které se točí doleva a doprava.'],
  'f': ['r', 'Pravidla barev', 'Tabulka čísel, která říká, které gluony se smějí setkat.'], '\\lambda': ['r', 'Barevné tabulky', 'Říkají, jak gluon změní barvu kvarku z j na i.'],
  'U': ['r', 'Míchání neutrin', 'Tabulka U: jak se elektron, mion a tauon párují s neutriny.'], 'C': ['r', 'Míchání kvarků', 'Tabulka C: s jakou šancí se kvark změní v příbuzného z jiné rodiny.'],
  'i': ['r', 'Imaginární jednotka', 'Číslo, jehož druhá mocnina je −1. V kvantové fyzice popisuje vlnění.'],
  '\\alpha': ['m', 'Číslo α', 'Určuje hmotnost Higgsova bosonu, vychází asi 0,61.'], '\\beta': ['m', 'Číslo β', 'Seřizovací šroub, který drží pole H v údolí energie.'],
  'c': ['s', 'Kosinus úhlu míchání', 'Asi 0,88. Říká, jak moc se v bosonu Z a fotonu mísí původní pole.'], 's': ['s', 'Sinus úhlu míchání', 'Asi 0,47. Společně s g dává elektrický náboj.'],
  'M': ['m', 'Hmotnost bosonu W', 'Asi 80,4 GeV.']
};
const MASS = { e: 'elektronu', '\\nu': 'neutrina', u: 'kvarku u', d: 'kvarku d' };
function info(base, scr) {
  let v = BASE[base]; if (typeof v === 'string') v = BASE[v]; let [k, n, d, f] = v || []; const x = [];
  if (base === 'g') { if (/\^[a-e]/.test(scr)) return { k: 'p', n: 'Gluon', d: 'Nositel silné síly. ' + GL, f: 'Gluon' }; if (/_s/.test(scr)) [k, n, d] = ['s', 'Síla silné interakce', 'Jak ochotně gluony působí na kvarky a na sebe.']; else [k, n, d] = ['s', 'Síla slabé interakce', 'Asi 0,65. Čím větší, tím častější setkání.']; }
  if (base === 'm') { const w = Object.keys(MASS).find(q => scr.includes('_' + q)); [k, n, d] = ['m', 'Hmotnost ' + (MASS[w] || 'částice'), 'Každá ze tří rodin má jiné číslo. Rovnice ho neumí předpovědět, musí se změřit.']; }
  if (base === 'M' && /\^R/.test(scr)) [k, n, d] = ['m', 'Majoranova hmotnost', 'Možná zvláštní hmotnost neutrin. Zatím bez důkazu.'];
  if (base === '\\gamma' && /_5/.test(scr)) { const q = BASE['\\gf'];[k, n, d] = q; }
  if (!n) return null;
  if (/\^\{?2|\^\{?4/.test(scr) && base !== 'g' || /^\^2$/.test(scr) && base === 'g' || /_s\^2/.test(scr)) x.push(/4/.test(scr) ? 'Čtyřka nahoře znamená na čtvrtou.' : 'Dvojka nahoře znamená na druhou.');
  if (/^\\([WZA][mna-d]|d[mn]|gm)$/.test(base)) x.push(IDX); if (/\\(la|ka)/.test(scr) && k !== 'r') x.push(FAM); if (/_j|_i/.test(scr) && k === 'p') x.push(COLOR); if (/dagger/.test(scr)) x.push('Křížek je tatáž tabulka čtená pozpátku.');
  return { k, n, d: [d, ...x].join(' '), f };
}
/* rozdělí zápis na symboly; vrací sazbu s označenými symboly a jejich seznam */
const RAW = new Set(['tfrac', 'ha', 'bigl', 'bigr', 'left', 'right', 'sqrt', 'overline', 'mathcal', 'text']);
function parse(x) {
  let i = 0, out = ''; const list = [];
  const cmd = () => { let j = i + 1; while (j < x.length && /[a-zA-Z]/.test(x[j])) j++; if (j === i + 1) j++; const c = x.slice(i, j); i = j; return c; };
  const arg = () => { if (x[i] === '{') { let n = 0, j = i; do { if (x[j] === '{') n++; if (x[j] === '}') n--; j++; } while (n); const a = x.slice(i, j); i = j; return a; } if (x[i] === '\\') return cmd(); return x[i++]; };
  while (i < x.length) {
    let base; if (x[i] === '\\') { const c = cmd(), n = c.slice(1); if (RAW.has(n) || !/^[a-zA-Z]/.test(n)) { out += c + (/^[a-zA-Z]/.test(n) && /[a-zA-Z]/.test(x[i] || '') ? ' ' : ''); continue; } base = n === 'bar' || n === 'hat' ? c + (x[i] === ' ' ? (i++, ' ') : '') + arg() : c; } else if (/[a-zA-Z]/.test(x[i])) base = x[i++]; else { out += x[i++]; continue; }
    let scr = ''; while (x[i] === '^' || x[i] === '_') { scr += x[i++]; const a = arg(); scr += a + (/^\\[a-zA-Z]+$/.test(a) && /[a-zA-Z]/.test(x[i] || '') ? ' ' : ''); }
    const q = info(base, scr); if (!q) { out += '{' + base + scr + '}'; continue; } out += `{\\htmlClass{k k${q.k} q${list.length}}{${base + scr}}}`; list.push({ ...q, tex: base + scr });
  }
  return { tex: out, list };
}

/* ---------- zkrácená podoba ---------- */
const FI = ['phi-pohyb', 'phi-w', 'phi-z', 'michani', 'phi-w-za', 'phi-za', 'phi-ww', 'phi-ctyri'];
const SHORT = [
  [r`-\tfrac14F_{\mu\nu}F^{\mu\nu}`, 'Síly', 'Světlo, W, Z a gluony: jak letí a jak působí samy na sebe.', ['gluon-pohyb', 'gluon-tri', 'gluon-ctyri', 'w-pohyb', 'z-pohyb', 'foton-pohyb', 'zww', 'aww', 'wwww', 'zzww', 'aaww', 'azww']],
  [r`+\,i\bar\psi\,\gamma^\mu D_\mu\psi`, 'Hmota a síly', 'Elektrony, neutrina a kvarky: jak letí a jak na ně síly působí.', ['gluon-kvark', 'hmota-pohyb', 'foton-hmota', 'z-hmota', 'w-plus', 'w-minus']],
  [r`+\,\bar\psi_i\,y_{ij}\,\psi_j\,\phi`, 'Hmota a Higgs', 'Jak Higgsovo pole dává hmotnost elektronům a kvarkům.', ['hmota-pohyb', 'phi-leptony', 'higgs-leptony', 'phi0-leptony', 'phi-kvarky', 'higgs-kvarky', 'phi0-kvarky']],
  [r`+\,|D_\mu\phi|^2`, 'Higgs a síly', 'Jak Higgsovo pole dává hmotnost bosonům W a Z.', ['w-pohyb', 'z-pohyb', 'higgs-pohyb', 'higgs-wz', ...FI]],
  [r`-\,V(\phi)`, 'Tvar klobouku', 'Energie samotného Higgsova pole. Odtud se bere hmotnost Higgse.', ['higgs-pohyb', 'vakuum', 'higgs-tri', 'higgs-ctyri']]];
const EXTRA = ['duch-gluon', 'duch-pohyb', 'duch-w', 'duch-za', 'duch-higgs', 'duch-phi', 'majorana'];

/* ---------- kvíz ---------- */
const QUIZ = [
  ['Který kousek je světlo, které jen letí prostorem?', 'foton-pohyb'], ['Kde je zapsaný elektrický náboj elektronu a kvarků?', 'foton-hmota'], ['Který kousek promění kvark d na kvark u a stojí za rozpadem neutronu?', 'w-plus'],
  ['Kde se potkají tři gluony?', 'gluon-tri'], ['Kde se skrývá hmotnost Higgsova bosonu?', 'higgs-pohyb'], ['Který kousek je nepotvrzené rozšíření, kde by neutrino bylo samo sobě antičásticí?', 'majorana'],
  ['Kde se Higgs váže na nejtěžší známou částici, kvark top?', 'higgs-kvarky'], ['Který kousek drží kvarky pohromadě v protonu?', 'gluon-kvark'], ['Kde se srazí dva fotony a vznikne dvojice W⁺ a W⁻?', 'aaww'],
  ['Kde je zapsaná hmotnost bosonu W?', 'w-pohyb'], ['Kde letí částice hmoty prostorem i se svými hmotnostmi?', 'hmota-pohyb'], ['Který kousek patří duchům gluonů?', 'duch-gluon'],
  ['Přes který kousek se Higgs rozpadne na dva bosony Z?', 'higgs-wz'], ['Kde boson Z působí na neutrino, aniž by ho změnil?', 'z-hmota'], ['Kde má každý duch hmotnost podle své předlohy W, Z nebo fotonu?', 'duch-pohyb'], ['Kde se Higgs potká sám se sebou ve trojici?', 'higgs-tri']];
return { parse, info, SHORT, EXTRA, QUIZ };
})();
