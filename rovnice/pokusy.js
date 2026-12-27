/* Mluvený průvodce plochými pokusy (Slož částici, Jeden čtverec, Dosaď čísla).
   Nejdřív pokus předvede, pak reaguje na to, co uživatel dělá. Texty čte tools/rovnice-hlas/titulky.cjs. */
window.POKUSY = (() => {
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, roll = (a, b, p, q) => t => ({ H: a + (b - a) * ss(p, q, t) });
/* co je v sáčku v kterém okamžiku nahrávky */
const bag = (...k) => t => { let q = ''; for (const [at, x] of k) if (t >= at) q = x; return { q: q ? q.split(' ') : [] }; };
const M0 = [80.37, 91.19, 125.2];

const LAB = {
slozit: {
  focus: '[data-lab=slozit] .two',
  story: [
    { h: 'Dva u a jeden d', t: 'Kvark u přidá dvě třetiny náboje, kvark d jednu třetinu ubere. Dohromady vyjde +1 a máš proton.', at: bag([0, ''], [.2, 'u'], [.32, 'u u'], [.52, 'u u d']) },
    { h: 'Vyměň jeden kvark', t: 'Jedno u nahraď kvarkem d. Součet je nula a máš neutron. Z protonů a neutronů se skládají jádra atomů.', at: bag([0, 'u u d'], [.3, 'u d d']) },
    { h: 'Kvark s antikvarkem', t: 'Pruh nad písmenem znamená antičástici s opačným nábojem. Kvark u a antikvark d drží spolu jako pion, ale jen pár setin mikrosekundy.', at: bag([0, 'u'], [.22, 'u db']) },
    { h: 'Proč zrovna takhle', t: 'Kvarky mají tři barvy a samostatně drží jen bílá. Tu dá trojice kvarků, trojice antikvarků, nebo kvark s antikvarkem.', at: bag([0, 'u u d'], [.65, 'ub ub db'], [.8, 'u db']) }],
  free: 'Skládej kvarky a sbírej, co z nich vznikne. Možností je dvanáct a ke každé ti něco povím.', end: { q: [] },
  react: {
    jeden: ['Samotný kvark', 'Takový ještě nikdo nikdy neviděl. Přidej další.'],
    dva: ['Dvojice nestačí', 'Barvy se ještě nevyrušily. Přidej třetí kvark.'],
    trojice: ['Tahle trojice nedrží', 'Barvy se nevyruší. Zkus samé kvarky, samé antikvarky, nebo jen dvojici kvarku s antikvarkem.'],
    proton: ['Proton', 'Jádro vodíku. Jeho rozpad ještě nikdo nikdy neviděl, i když ho fyzici hledají už desítky let.'],
    neutron: ['Neutron', 'Nemá náboj, a tak ho jádro atomu elektricky neodpuzuje. Sám vydrží asi čtvrt hodiny, uvnitř jádra klidně napořád.'],
    deltapp: ['Částice Δ⁺⁺', 'Tři stejné kvarky ve stejném stavu, to se zdálo zakázané. Právě kvůli téhle hádance fyziky napadlo, že kvarky mají barvu.'],
    deltam: ['Částice Δ⁻', 'Tři kvarky d a náboj minus jedna. Rozpadne se dřív, než světlo stihne přeletět jádro atomu železa.'],
    antiproton: ['Antiproton', 'Zrcadlový proton se záporným nábojem. Objevili ho v roce 1955 a v CERNu ho dokážou uchovat déle než rok.'],
    antineutron: ['Antineutron', 'Náboj má nula jako neutron, ale skládá se z antikvarků. Objevili ho v roce 1956.'],
    antideltapp: ['Antičástice k Δ⁺⁺', 'Tři antikvarky u a náboj minus dva. Vzniká jen při prudkých srážkách a hned se rozpadne.'],
    antideltam: ['Antičástice k Δ⁻', 'Tři antikvarky d. Náboj vyjde plus jedna jako u protonu, a přesto je to úplně jiná částice.'],
    pionp: ['Pion π⁺', 'Piony jsou nejlehčí složeniny kvarků. Když se rozpadají vysoko v atmosféře, vznikají miony, které tebou právě prolétají.'],
    pionm: ['Pion π⁻', 'Antičástice k pionu π⁺, proto má opačný náboj. Výměna pionů pomáhá držet pohromadě jádra atomů.'],
    pion0: ['Půlka neutrálního pionu', 'Skutečný pion π⁰ je směs dvou dvojic: u s anti-u a d s anti-d. Skoro vždycky se rozpadne na dva fotony.'],
    vse: ['Sbírka je kompletní', 'Máš všech dvanáct. Žádná jiná dvojice ani trojice z kvarků u a d nedá dohromady bílou.'] },
  names: { 'd u u': 'proton', 'd d u': 'neutron', 'u u u': 'deltapp', 'd d d': 'deltam', 'db ub ub': 'antiproton', 'db db ub': 'antineutron', 'ub ub ub': 'antideltapp', 'db db db': 'antideltam', 'db u': 'pionp', 'd ub': 'pionm', 'u ub': 'pion0', 'd db': 'pion0' },
  pick(s) { const n = s.q.length; return LAB.slozit.names[[...s.q].sort().join(' ')] || [null, 'jeden', 'dva', 'trojice'][n]; },
  once: ['jeden', 'dva'] },

ctverec: {
  focus: '[data-lab=ctverec] .two',
  story: [
    { h: 'Kde leží vesmír', t: 'Vodorovně je hodnota pole, svisle energie. Vesmír odpočívá v pravém údolí, kde je H nula. Všechny tři členy tam dají nulu.', at: roll(-150, 0, .1, .6) },
    { h: 'Do kopce', t: 'Kulička stoupá doleva. Člen s H² roste, člen s H³ od něj ubírá a člen s H⁴ zase přidává.', at: roll(0, -246, .05, .95) },
    { h: 'Na vrcholu', t: 'Tady je Higgsovo pole nulové a základní částice by neměly žádnou hmotnost. Kulička se tu ale neudrží, stačí nepatrné zakolísání.', at: roll(-246, -300, .75, 1) },
    { h: 'Druhé údolí', t: 'Na druhé straně je stejně hluboké údolí. Tři velká čísla se přesně vyruší a součet je zase nula.', at: roll(-300, -492, 0, .4) },
    { h: 'Jeden původ', t: 'Tři kousky na třech různých řádcích jsou jen roznásobený jediný čtverec. Jestli to tak má i příroda, se teprve měří.', at: roll(-492, 0, .1, .9) }],
  free: 'Posouvej kuličku nebo zkus náhodnou hodnotu. Součet tří členů a jediný čtverec musí vyjít pokaždé stejně.', end: { H: -150 },
  react: {
    udoli: ['Pravé údolí', 'Tady je náš vesmír. Drobné kmitání kolem tohohle dna je Higgsův boson.'],
    vrchol: ['Vrchol', 'Pole je skoro nulové a s ním i hmotnosti částic. Stačí maličkost a kulička sjede dolů.'],
    leve: ['Levé údolí', 'Je stejně hluboké jako pravé. Kdyby vesmír ležel tady, nikdo by nepoznal rozdíl.'],
    stena: ['Strmá stěna', 'Tady se všechny tři členy sčítají, a proto energie roste tak rychle.'] },
  pick(s) { const H = s.H; return Math.abs(H) <= 12 ? 'udoli' : Math.abs(H + 246) <= 14 ? 'vrchol' : Math.abs(H + 492) <= 12 ? 'leve' : H >= 45 ? 'stena' : null; } },

cisla: {
  story: [
    { h: 'Tři čísla z měření', t: 'Rovnice sama hmotnosti nepředpoví. Boson W má 80,37 GeV, Z 91,19 a Higgs 125,2.', at: () => ({ m: M0 }), mark: ['.in input'], focus: '[data-lab=cisla] .in' },
    { h: 'Úhel míchání', t: 'Podíl hmotností W a Z je kosinus úhlu míchání. Ten říká, jak se ze dvou původních polí namíchal foton a boson Z.', at: () => ({ m: M0 }), rows: [0, 1], focus: '#out' },
    { h: 'Číslo Higgse', t: 'Z hmotnosti Higgse vyjde α s indexem h. Určuje, jak strmé jsou stěny v pokusu Jeden čtverec.', at: () => ({ m: M0 }), rows: [2], focus: '#out' },
    { h: 'Vyjde i elektřina', t: 'Ze stejných čísel plyne i síla elektřiny. Její převrácená hodnota vyjde kolem 132, měření dává 137 v klidu a asi 128 při energii Z.', at: () => ({ m: M0 }), rows: [4], focus: '#out' },
    { h: 'Higgs a částice', t: 'Čím těžší částice, tím silnější vazba na Higgse. Kvark top má asi 0,7, elektron jen dvě miliontiny.', at: () => ({ m: M0 }), mark: ['#bars div:first-child', '#bars div:last-child'], focus: '#bars' }],
  free: 'Změň některou hmotnost a sleduj, která čísla se pohnou a která zůstanou.', end: {},
  react: {
    w: ['Jiná hmotnost W', 'Pohnula se všechna čísla. Na hmotnosti W stojí úhel míchání, slabá síla i elektřina.'],
    z: ['Jiná hmotnost Z', 'Pohnul se úhel míchání a s ním elektřina. Síla slabé interakce g zůstala, ta na Z nezávisí.'],
    h: ['Jiná hmotnost Higgse', 'Pohnulo se jediné číslo, α s indexem h. I proto před objevem nikdo přesně nevěděl, kde Higgse hledat.'],
    chyba: ['Takhle to nejde', 'Boson W musí být lehčí než Z. Kosinus žádného úhlu totiž nemůže být větší než jedna.'],
    zpet: ['Naměřené hodnoty', 'Zase platí čísla, která fyzici naměřili v našem vesmíru.'] },
  pick(s, kind) { const [M, Z, h] = s.m; if (!(M > 0 && Z > 0 && h > 0)) return null; if (kind === 'reset') return 'zpet'; return M >= Z ? 'chyba' : { m0: 'w', m1: 'z', m2: 'h' }[kind] || null; } } };

/* ---------- přehrávání ---------- */
const $ = id => document.getElementById(id), box = () => $('pokusy');
let api = null, lab = null, mode = 'free', step = 0, key = '', shown = '', run = false, wait = false, bad = false, clock = 0, last = 0, timer = 0, raf = 0, lastPick = null, had0 = 0, queue = '';
const toured = new Set(), said = new Set(), pre = new Set(), a = () => window.E3 && window.E3.vx, on = () => !!a() && window.E3.voiceOn(), len = k => (window.HLAS && window.HLAS[k] || [9])[0], L = () => LAB[lab];
const now = () => key ? clamp((bad ? clock : a().currentTime) / len(key)) : 0;

function caption(k) {
  const x = k === 'f' ? ['Teď ty', L().free] : typeof k === 'number' ? [L().story[k].h, L().story[k].t] : L().react[k];
  const h = `<b>${x[0]}</b>${api.link(x[1])}`; if (h !== shown) $('pk-t').innerHTML = shown = h;
}
function draw() {
  const y = on() && !!lab; $('pk').hidden = !y; document.querySelectorAll('.hb').forEach(b => { b.hidden = !a(); b.setAttribute('aria-pressed', on()); }); if (!y) return;
  const k = run && !wait ? 'pause' : mode === 'free' && !key ? 'again' : 'play', ICO = window.E3.ICO;
  $('pk-p').innerHTML = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="${k === 'again' ? 2.5 : 3.5}" stroke-linejoin="round" stroke-linecap="round">${ICO[k]}</svg>`;
  $('pk-p').setAttribute('aria-label', { pause: 'Pozastavit průvodce', play: 'Pustit průvodce', again: 'Předvést pokus znovu' }[k]);
  if ($('pk-s').childElementCount !== L().story.length || $('pk-s').dataset.lab !== lab) { $('pk-s').dataset.lab = lab; $('pk-s').innerHTML = L().story.map((s, i) => `<button data-i="${i}" aria-label="${i + 1}. ${s.h}"><i></i></button>`).join(''); }
  bars();
}
function bars() { const c = $('pk-s').children; for (let i = 0; i < c.length; i++) c[i].firstChild.style.setProperty('--f', (mode === 'free' ? 0 : i < step ? 100 : i === step ? now() * 100 : 0) + '%'); }
function marks(s) { document.querySelectorAll('#pokusy .hi').forEach(e => e.classList.remove('hi')); if (!s) return; for (const q of s.mark || []) document.querySelectorAll('[data-lab=' + lab + '] ' + q).forEach(e => e.classList.add('hi')); for (const r of s.rows || []) for (const i of [2 * r, 2 * r + 1]) $('out').children[i]?.classList.add('hi'); }
/* posune stránku tak, aby bylo nad lištou vidět to, o čem se mluví */
function look(sel) {
  const e = document.querySelector(sel); if (!e) return; const b = box(), v = b.getBoundingClientRect(), r = e.getBoundingClientRect(), top = v.top + 12, end = v.bottom - $('pk').offsetHeight - 12;
  if (r.top >= top && r.bottom <= end) return; const d = r.height > end - top || r.top < top ? r.top - top : r.bottom - end;
  b.scrollBy({ top: d, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}
function play() {
  run = true; wait = false; const k = key; if (bad) return loop();
  a().play().then(() => { if (k === key) { wait = false; draw(); } }, e => { if (k !== key) return; if (e.name === 'NotAllowedError') wait = true; else if (e.name !== 'AbortError') bad = true; draw(); });
  loop();
}
function say(k) {
  key = lab + '-' + k; clock = 0; bad = !(window.HLAS && window.HLAS[key]); if (!bad) a().src = 'hlas/' + key + '.mp3'; play();
}
function silence() { clearTimeout(timer); key = ''; run = false; wait = false; queue = ''; if (a() && !a().paused) a().pause(); }
function loop() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
function tick(t) {
  raf = 0; const dt = Math.min(.1, (t - last) / 1000); last = t; if (!lab || !key || !run) return;
  if (bad) { clock += dt; if (clock >= len(key)) return ended(); }
  if (mode === 'tour') { api.set(L().story[step].at(now())); bars(); }
  raf = requestAnimationFrame(tick);
}
function go(i) {
  mode = 'tour'; step = i; lastPick = null; const s = L().story[i]; silence(); api.set(s.at(0)); caption(i); say(i); draw(); marks(s); look(s.focus || L().focus);
  const n = 'hlas/' + lab + '-' + (i + 1 < L().story.length ? i + 1 : 'f') + '.mp3'; if (!pre.has(n)) { pre.add(n); const p = document.createElement('link'); p.rel = 'prefetch'; p.href = n; document.head.append(p); }
}
function ended() {
  if (mode === 'tour') { api.set(L().story[step].at(1)); if (step < L().story.length - 1) return go(step + 1); mode = 'free'; marks(); api.set(L().end); key = ''; caption('f'); say('f'); return draw(); }
  key = ''; run = false; if (queue) { const q = queue; queue = ''; caption(q); say(q); } else if (lastPick === null) caption('f'); draw();
}
function start() { toured.add(lab); had0 = api.get().had; go(0); }
/* uživatel na něco sáhl: předvádění končí a průvodce komentuje, co vzniklo */
function touch(kind) {
  if (!lab || !on()) return; if (mode === 'tour') { silence(); mode = 'free'; marks(); caption('f'); draw(); }
  clearTimeout(timer); timer = setTimeout(() => {
    if (!lab || !on() || mode === 'tour') return; const s = api.get(), k = L().pick(s, kind) ?? null; queue = '';
    if (lab === 'slozit' && s.had === 12 && had0 < 12) queue = 'vse'; had0 = s.had;
    if (k === null) { lastPick = null; if (!key || !run) caption('f'); return; }
    if (k === lastPick && kind[0] !== 'm') return; lastPick = k; const q = queue; silence(); queue = q; caption(k);
    if ((L().once || []).includes(k) && said.has(k)) return draw(); said.add(k); say(k); draw();
  }, kind[0] === 'm' ? 1000 : 550);
}
function enter(id) { lab = id; mode = 'free'; lastPick = null; shown = ''; draw(); if (!on()) return; if (toured.has(id)) { had0 = api.get().had; caption('f'); draw(); } else start(); }
function leave() { if (!lab) return; silence(); marks(); lab = null; $('pk').hidden = true; }

function init(x) {
  api = x; if (!a()) return draw();
  a().addEventListener('ended', () => { if (lab && key && !bad) ended(); });
  a().addEventListener('error', () => { if (lab && key) { bad = true; clock = 0; loop(); } });
  a().addEventListener('pause', () => { if (lab && key && run && !wait && !a().ended && !document.hidden) { run = false; draw(); } });
  document.addEventListener('visibilitychange', () => { if (!lab || !key || !run) return; if (document.hidden) a().pause(); else play(); });
  /* prohlížeč pustí zvuk až po prvním klepnutí; tlačítka se o sebe postarají sama */
  for (const n of ['pointerup', 'keyup']) addEventListener(n, e => { if (lab && key && wait && !e.target.closest?.('button,input,a')) play(); });
  document.addEventListener('click', e => { const b = e.target.closest('.hb'); if (!b) return; window.E3.setVoice(!on()); if (on()) start(); else { silence(); mode = 'free'; marks(); draw(); } });
  $('pk-p').onclick = () => { if (run && !wait) { run = false; a().pause(); draw(); } else if (key) { play(); draw(); } else start(); };
  $('pk-s').onclick = e => { const b = e.target.closest('button'); if (b) { toured.add(lab); go(+b.dataset.i); } };
}
return { LAB, init, enter, leave, touch, state: () => ({ lab, mode, step, key, run, wait, bad, t: a() ? a().currentTime : 0, p: now() }) };
})();
