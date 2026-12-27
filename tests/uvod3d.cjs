// 3D úvod: modul, náhradní obrázky, zatížení stránky a kdy se scéna vůbec nespouští. Bez sítě.
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const Babel = require('../vendor/babel.min.js'), root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8'), size = f => fs.statSync(path.join(root, f)).size;
const html = read('index.html'), sw = read('sw.js'), config = JSON.parse(read('vercel.json'));

const url = html.match(/<meta name="jw-uvod3d" content="(\/site-assets\/uvod3d\.[a-f0-9]{16}\.js)">/)[1], code = read(url), three = code.match(/from\s*["'](\/vendor\/three-[\d.]+\.module\.min\.js)["']/)[1];
assert.equal([...code.matchAll(/from\s*["']/g)].length, 1, 'modul závisí jen na knihovně z našeho webu'); assert(size(three) > 500_000 && read('vendor/three-LICENSE.txt').includes('MIT'));
assert(!/https?:\/\//.test(code), 'žádné cizí adresy'); assert(size(url) < 60_000);
assert(!sw.includes('three-') && !sw.includes('uvod3d.'), 'PWA nestahuje 3D dopředu'); assert(!new RegExp(`<script[^>]+${three.replace(/[./]/g, '\\$&')}`).test(html), 'knihovna nebrzdí start');
for (const s of ['/site-assets/(.*)', '/vendor/three-(.*)']) assert(config.headers.find(h => h.source === s).headers.some(h => h.value.includes('immutable')), s);
const stills = ['vecer-sirka', 'vecer-vyska', 'rano-sirka', 'rano-vyska'].map(n => `/uvod3d/${n}.webp`); for (const f of stills) { assert(html.includes(`url(${f})`), f); assert(size(f) < 200_000, f); }
assert(html.includes('<section class="sea-hero"') && html.includes('<h1 class="sea-name">Jenda</h1>'), 'nadpis je na stránce hned'); assert(html.indexOf('dataset.mode') < html.indexOf('<style>'), 'barevný režim se nastaví před vykreslením'); assert(!/hero-sleeve|studio-hero/.test(html));

// Kdy se 3D nemá spustit: omezený pohyb, šetření dat, chybějící modul. Jinak až po načtení stránky.
const source = Babel.transform(read('nav-hero.jsx'), { presets:['react'] }).code.replace('import(url)', 'fetchModule(url)');
async function run({ calm = false, saveData = false, meta = true, ready = 'complete' } = {}) {
  const calls = [], on = {}, window = { matchMedia:() => ({ matches:calm }), addEventListener:(k, f) => { on[k] = f; }, requestIdleCallback:f => f() };
  const ctx = vm.createContext({ React:{}, window, navigator:{ connection:{ saveData } }, document:{ readyState:ready, querySelector:() => meta ? { content:url } : null }, fetchModule:async u => { calls.push(u); return 'modul'; }, setTimeout, console, Object, Promise, Error });
  vm.runInContext(source, ctx); const p = ctx.loadSea(); assert.equal(ctx.loadSea(), p, 'stahuje se jen jednou'); return { p, calls, on };
}
(async () => {
  assert.equal(await (await run()).p, 'modul'); for (const o of [{ calm:true }, { saveData:true }, { meta:false }]) { const r = await run(o); await assert.rejects(r.p); assert.equal(r.calls.length, 0, JSON.stringify(o)); }
  const w = await run({ ready:'loading' }); await new Promise(r => setImmediate(r)); assert.equal(w.calls.length, 0, 'čeká na načtení stránky'); w.on.load(); assert.equal(await w.p, 'modul');
  console.log(`3D úvod: modul ${Math.round(size(url) / 1024)} kB, čtyři obrázky do 200 kB, nic v PWA shellu, bez 3D při omezeném pohybu a šetření dat.`);
})().catch(e => { console.error(e); process.exitCode = 1; });
