// Hlídač plynulosti 3D světa: kdy ubírá, kdy přidává, co si pamatuje a kdy to vzdá. Bez grafiky, jen s vymyšlenými časy snímků.
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const Babel = require('../vendor/babel.min.js'), root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const exports_ = {}; vm.runInNewContext(Babel.transform(read('uvod3d/vykon.js'), { sourceType:'module', plugins:['transform-modules-commonjs'] }).code, { exports:exports_, Date, Math, JSON, Number }); const { governor } = exports_;
const store = v => ({ v, load() { return this.v; }, save(x) { this.v = JSON.parse(JSON.stringify(x)); } }), run = (g, sec, ms, o) => { let end = ''; for (let t = 0; t < sec * 1000; ) { const d = typeof ms === 'function' ? ms(g.lv, t) : ms; t += d; if (g.frame(d, o) === 'konec') { end = 'konec'; break; } } return end; };
const make = (o = {}) => governor({ count:6, start:2, store:store(null), kind:'mys', now:() => 1e12, ...o });

let g = make(); run(g, 3, 16.7); assert.equal(g.lv, 2, 'první tři sekundy nepřidává'); run(g, 40, 16.7); assert.equal(g.lv, 0, 'silné zařízení se dostane na nejlepší kvalitu');
g = make(); run(g, 3, (lv, t) => t % 900 < 20 ? 180 : 16.7); assert.equal(g.lv, 2, 'ojedinělá zaseknutí kvalitu nesníží');
g = make(); run(g, 3, lv => lv < 4 ? 30 : 16.7, { ready:false }); assert.equal(g.lv, 4, 'ubírá už během načítání'); assert.equal(g.top, 0, 'pomalý start stupeň natrvalo nezakáže');
let s = store(null); g = make({ store:s }); run(g, 60, lv => lv < 2 ? 27 : 16.7); assert.equal(g.lv, 2, 'zkusí přidat a vrátí se'); assert.equal(g.top, 2); assert.equal(s.v.lv, 2); let tries = 0; run(g, 60, lv => { if (lv < 2) tries++; return lv < 2 ? 27 : 16.7; }); assert.equal(tries, 0, 'co jednou nešlo, znovu nezkouší');
assert.equal(make({ store:store({ kind:'mys', lv:4, top:3, t:1e12 - 1000 }) }).lv, 4, 'pamatuje si z minula'); assert.equal(make({ store:store({ kind:'mys', lv:4, top:3, t:1e12 - 9 * 864e5 }) }).top, 0, 'po pár dnech smí zkusit víc'); assert.equal(make({ store:store({ kind:'dotyk', lv:4, top:3, t:1e12 }) }).lv, 2, 'jiný druh zařízení začíná znovu'); for (const bad of [{}, { kind:'mys', lv:99, t:1e12 }, { kind:'mys', lv:'x' }, 5]) assert.equal(make({ store:store(bad) }).lv, 2, 'poškozený zápis nevadí');
g = make(); run(g, 12, 33.3); assert(g.cap); assert(g.lv <= 2, 'strop 30 snímků (šetřič baterie) kvalitu nezkazí'); assert.equal(run(g, 20, 33.3), '');
g = make(); assert.equal(run(g, 30, 90, { ready:false }), '', 'během stavby to nevzdá'); assert.equal(g.lv, 5); assert.equal(run(g, 30, 90), 'konec', 'když nestačí ani nejnižší, vrátí se obrázek'); g = make(); assert.equal(run(g, 60, lv => 90 - lv * 8), '', '20 snímků za sekundu na nejnižší kvalitě ještě neukončí');
g = make(); run(g, 40, 16.7, { calm:false }); assert.equal(g.lv, 2, 'během posouvání nepřidává'); g = make(); run(g, 40, 16.7, { gpu:11 }); assert.equal(g.lv, 2, 'bez rezervy grafiky nepřidává'); g = make(); run(g, 40, 16.7, { gpu:17.5 }); assert.equal(g.lv, 0, 'nesmyslné měření grafiky přidání nezakáže'); g = make({ fixed:3 }); run(g, 40, 90); assert.equal(g.lv, 3, 'zamčená kvalita se nemění');

const flight = read('uvod3d/let.js'); assert(/into\(\(\) => R\.compile\(c, cam, scene\)\)/.test(flight) && !/compileAsync/.test(flight), 'programy se chystají pro cíl, do kterého se kreslí');
for (const f of ['ostrovy.js', 'ostrovy2.js', 'odlozeny-lost-signal.js']) assert(!/export function \w+\(at\)/.test(read('uvod3d/' + f)), f + ': ostrov se musí stavět po krocích (function* a yield)');
console.log('Plynulost: ubírání i při načítání, přidávání s rezervou, paměť, strop 30 snímků a návrat k obrázku sedí.');
