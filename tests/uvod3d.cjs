// 3D svět stránky: modul, náhradní obrázky, zatížení stránky a kdy se scéna vůbec nespouští. Bez sítě.
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const Babel = require('../vendor/babel.min.js'), root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8'), size = f => fs.statSync(path.join(root, f)).size;
const html = read('index.html'), sw = read('sw.js'), config = JSON.parse(read('vercel.json'));

const url = html.match(/<meta name="jw-uvod3d" content="(\/site-assets\/uvod3d\.[a-f0-9]{16}\.js)">/)[1], code = read(url), three = code.match(/from\s*["'](\/vendor\/three-[\d.]+\.module\.min\.js)["']/)[1];
assert.equal([...code.matchAll(/from\s*["']/g)].length, 1, 'modul závisí jen na knihovně z našeho webu'); assert(size(three) > 500_000 && read('vendor/three-LICENSE.txt').includes('MIT'));
assert(!/https?:\/\//.test(code), 'žádné cizí adresy'); assert(size(url) < 400_000);
assert(!sw.includes('three-') && !sw.includes('uvod3d.'), 'PWA nestahuje 3D dopředu'); assert(!new RegExp(`<script[^>]+${three.replace(/[./]/g, '\\$&')}`).test(html), 'knihovna nebrzdí start');
for (const s of ['/site-assets/(.*)', '/vendor/three-(.*)']) assert(config.headers.find(h => h.source === s).headers.some(h => h.value.includes('immutable')), s);
const stills = ['vecer-sirka', 'vecer-vyska', 'rano-sirka', 'rano-vyska'].map(n => `/uvod3d/${n}.webp`); for (const f of stills) { assert(html.includes(`url(${f})`), f); assert(size(f) < 200_000, f); }
assert(html.includes('<section class="sea-hero"') && html.includes('<h1 class="sea-name">Jenda</h1>'), 'nadpis je na stránce hned'); assert(html.indexOf('dataset.mode') < html.indexOf('<style>'), 'barevný režim se nastaví před vykreslením'); assert(!/hero-sleeve|studio-hero/.test(html));

// Zvířata z Blenderu: data jsou celá a trojúhelníky ukazují na existující body.
const zoo = JSON.parse(read('uvod3d/zvirata.js').match(/export const ZVIRATA = (\{.*\});/)[1]); assert.deepEqual(Object.keys(zoo), ['trup', 'kridlo', 'delfin']);
for (const [name, d] of Object.entries(zoo)) { const [p, n, c, i] = ['p', 'n', 'c', 'i'].map(k => Buffer.from(d[k], 'base64')), points = p.length / 6, tri = new Uint16Array(i.buffer.slice(i.byteOffset, i.byteOffset + i.length)); assert(points > 500 && points < 4000 && n.length === points * 3 && c.length === points * 3 && tri.length % 3 === 0, name); assert(tri.every(x => x < points), name); }
assert.equal(Buffer.from(zoo.kridlo.w, 'base64').length, Buffer.from(zoo.kridlo.p, 'base64').length / 6);

// Vlastní proměnné v grafických programech nesmí mít stejné jméno a jiný typ, jinak se předmět přestane kreslit (chyba je vidět jen v konzoli).
const kinds = {}; for (const f of ['svet.js', 'zivot.js', 'modely.js']) for (const m of read('uvod3d/' + f).matchAll(/uniform (\w+) (u[A-Z]\w*(?:,u[A-Z]\w*)*);/g)) for (const n of m[2].split(',')) { assert(!kinds[n] || kinds[n] === m[1], `${n}: ${kinds[n]} a ${m[1]} (${f})`); kinds[n] = m[1]; } assert(Object.keys(kinds).length > 5);

// Ostrovy z Blenderu: soubor existuje, je celý, web ho najde a nestahuje ho dopředu.
const needs = [...read('uvod3d/let.js').matchAll(/id:'([a-z0-9-]+)'[^}]*need:'([a-z0-9-]+)'/g)].map(m => m[2]), table = JSON.parse(code.match(/OSTROV=n=>import\((\{.*?\})\[n\]\)/)[1]); assert.deepEqual(Object.keys(table).sort(), [...new Set(needs), 'zaklad'].sort(), 'model patří vždy k jedné zastávce, zaklad je společný');
for (const [name, link] of Object.entries(table)) {
  const text = read(link), d = JSON.parse(text.match(/export const DATA = (\{.*\});/)[1]); assert(size(link) < 650_000, link); assert(!sw.includes(link) && !html.includes(link), 'model se stahuje, až když je potřeba');
  const check = (p, where) => { const [xyz, nor, col, ix] = ['p', 'm', 'c', 'i'].map(k => Buffer.from(p[k], 'base64')); assert.equal(xyz.length, p.n * 6, where); assert.equal(nor.length, p.n * 3, where); assert.equal(col.length, p.n * 4, where); const wide = p.w ? 4 : 2; assert.equal(ix.length % (wide * 3), 0, where); let v = 0; for (let i = 0; i < ix.length; i += wide) { v += wide === 4 ? ix.readInt32LE(i) : ix.readInt16LE(i); assert(v >= 0 && v < p.n, where + ': trojúhelník ukazuje mimo body'); } };
  for (const [k, v] of Object.entries(d)) { if (v.p) check(v, name + '.' + k); if (Array.isArray(v)) v.forEach((q, i) => q.p && check(q, name + '.' + k + i)); for (const q of [v].flat()) if (q?.lo) assert.equal(Buffer.from(q.d, 'base64').length, q.n * q.lo.length * 2, name + '.' + k); }
}

// Každý ostrov v 3D scéně má svou aplikaci v letu a naopak; zastávky kamery existují v HTML.
const nav = read('nav-hero.jsx'), app = read('app.jsx'), flight = read('uvod3d/let.js');
const isles = [...nav.match(/const SEA_ISLES = \[([\s\S]*?)\n\];/)[1].matchAll(/\['([a-z0-9-]+)',/g)].map(m => m[1]), ids = s => [...s.matchAll(/\{ id:'([a-z0-9-]+)'/g)].map(m => m[1]), built = ids(flight.match(/const ISLES = \[([\s\S]*?)\n\]\.map/)[1]), stops = ids(flight.match(/const STOPS = \[([\s\S]*?)\n\];/)[1]);
assert.deepEqual(stops, ['uvod', 'hudba', 'vse', 'kontakt']); assert.deepEqual(built, isles, 'stejné pořadí na stránce a ve scéně'); assert(nav.includes('data-stop="uvod"')); assert(nav.includes('data-stop="hudba"')); for (const s of ['vse', 'kontakt']) assert(app.includes(`data-stop="${s}"`), s);
assert(app.indexOf('<SeaFlight') < app.indexOf('<AppsSection') && app.indexOf('<AppsSection') < app.indexOf('<MusicSection'), 'hudba je až pod katalogem aplikací');
const lead = read('shared.jsx').match(/featuredAppSlugs = \[([^\]]*)\], lastAppSlugs = \[([^\]]*)\]/), slugsIn = s => [...s.matchAll(/'([a-z0-9-]+)'/g)].map(m => m[1]); assert.deepEqual(isles.slice(0, 4), slugsIn(lead[1]), 'let i katalog začínají stejně'); assert.deepEqual(isles.slice(-1), slugsIn(lead[2]), 'a stejně končí');
// Každá vydaná aplikace má svůj ostrov. Seznam vydaných aplikací drží filtry katalogu (APP_CATEGORIES).
const listed = [...read('shared.jsx').match(/const APP_CATEGORIES = \{([\s\S]*?)\n\};/)[1].matchAll(/'([a-z0-9-]+)'/g)].map(m => m[1]);
const keyed = [...read('shared.jsx').match(/const APP_KEYS = \{([\s\S]*?)\n\};/)[1].matchAll(/(\d+):'([a-z0-9-]+)'/g)].map(m => m[2]);
assert.deepEqual([...keyed].sort(), [...isles].sort(), 'každý ostrov drží na čísle aplikace v databázi, ne na názvu'); assert(!/slugify\(/.test(nav), 'let nepáruje podle názvu');
// KeepMind v databázi není, je jen v záložním seznamu data.js, proto ostrov nemá.
assert.deepEqual([...new Set(isles)].sort(), [...new Set(listed)].filter(s => s !== 'keepmind').sort(), 'aplikace bez ostrova nebo ostrov bez aplikace');

// Kdy se 3D nemá spustit: omezený pohyb, šetření dat, málo paměti, bez grafické karty, chybějící modul, dřívější selhání.
const source = Babel.transform(nav, { presets:['react'] }).code.replace('import(url)', 'fetchModule(url)');
function page({ calm = false, saveData = false, memory = 8, card = 'ANGLE (NVIDIA)', gl = true, meta = true, off = null, ready = 'complete' } = {}) {
  const calls = [], on = {}, window = { matchMedia:() => ({ matches:calm }), addEventListener:(k, f) => { on[k] = f; }, requestIdleCallback:f => f() };
  const context = { getExtension:n => n === 'WEBGL_debug_renderer_info' ? { UNMASKED_RENDERER_WEBGL:1 } : { loseContext() {} }, getParameter:() => card };
  const ctx = vm.createContext({ React:{}, window, location:{ search:'' }, sessionStorage:{ getItem:() => off }, navigator:{ connection:{ saveData }, deviceMemory:memory }, document:{ readyState:ready, querySelector:() => meta ? { content:url } : null, createElement:() => ({ getContext:() => gl ? context : null }) }, fetchModule:async u => { calls.push(u); return 'modul'; }, setTimeout, console, Object, Promise, Error, String });
  vm.runInContext(source, ctx); return { ctx, calls, on };
}
(async () => {
  assert.equal(page().ctx.seaPossible(), true); for (const o of [{ calm:true }, { saveData:true }, { memory:2 }, { gl:false }, { card:'Google SwiftShader' }, { card:'llvmpipe (LLVM 15)' }, { meta:false }, { off:'1' }]) assert.equal(page(o).ctx.seaPossible(), false, JSON.stringify(o));
  const w = page({ ready:'loading' }), p = w.ctx.loadSea(); assert.equal(w.ctx.loadSea(), p, 'stahuje se jen jednou'); await new Promise(r => setImmediate(r)); assert.equal(w.calls.length, 0, 'čeká na načtení stránky'); w.on.load(); assert.equal(await p, 'modul');
  console.log(`3D svět: modul ${Math.round(size(url) / 1024)} kB, ${built.length} ostrovů sedí se stránkou i katalogem, čtyři obrázky do 200 kB, nic v PWA shellu, na slabých zařízeních se nespouští.`);
})().catch(e => { console.error(e); process.exitCode = 1; });
