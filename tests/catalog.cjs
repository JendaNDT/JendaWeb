// Catalog order, filters, WebP copies, concept studies, sitemap and share previews. No network.
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const Babel = require('../vendor/babel.min.js');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8'), exists = f => fs.existsSync(path.join(root, f));
const sandbox = {}; vm.runInNewContext(read('data.js'), { window:sandbox });

// useState calls in AppsSection: filter, query, showStudies, showAll, then useInView.
let preset = {}, slot = 0; const updates = [];
const React = {
  useState: initial => { const i = slot++; return [i in preset ? preset[i] : typeof initial === 'function' ? initial() : initial, v => updates.push([i, v])]; },
  useRef: current => ({ current }), useCallback: fn => fn, useMemo: fn => fn(), useEffect() {}, useLayoutEffect() {},
  createElement: (type, props, ...children) => ({ type, props:{ ...props, children:children.flat(Infinity) } }),
};
const window = { ...sandbox, isItemLiked:() => false };
const ctx = vm.createContext({ React, window, document:{ documentElement:{ classList:{ contains:() => false } }, getElementById:() => null }, URL, console });
for (const f of ['shared.jsx', 'apps-music.jsx']) vm.runInContext(Babel.transform(read(f), { presets:['react'] }).code, ctx);
const get = name => vm.runInContext(name, ctx);
const walk = n => n && typeof n === 'object' ? [n, ...n.props.children.flatMap(walk)] : [];
const text = n => n == null || typeof n === 'boolean' ? '' : typeof n === 'object' ? n.props.children.map(text).join('') : String(n);
const render = (state = {}, lang = 'cs') => { preset = state; slot = 0; const nodes = walk(ctx.AppsSection({ lang, onOpen() {} })); preset = {}; return nodes; };
const names = nodes => Array.from(nodes.find(n => n.type === ctx.AppGrid && n.props.mode === 'live').props.items.map(a => a.name));
const more = nodes => nodes.find(n => n.props.className === 'catalog-more');

const live = window.APPS_DATA.filter(get('isLiveApp')), slugs = live.map(a => get('appKey')(a));
const categories = get('APP_CATEGORIES'), listed = Object.values(categories).flat();
assert.equal(new Set(listed).size, listed.length, 'aplikace patří jen do jedné kategorie');
for (const slug of slugs) assert(listed.includes(slug), slug + ' nemá kategorii v APP_CATEGORIES (shared.jsx)');

let nodes = render();
assert.deepEqual(names(nodes).slice(0, 4), ['Živý sešit', 'Shadowling', 'BomberMan', 'Škoda Racer']);
assert.equal(names(nodes).length, 6); assert.match(text(more(nodes)), new RegExp(`\\(${live.length}\\)`)); assert.equal(more(nodes).props['aria-expanded'], false);
more(nodes).props.onClick(); assert.deepEqual(Array.from(updates.at(-1)), [3, true]);
nodes = render({ 3:true }); assert.equal(names(nodes).length, live.length); assert.equal(names(nodes).at(-1), 'Rocker', 'Rocker je poslední'); assert.equal(more(nodes).props['aria-expanded'], true);
for (const lang of ['cs', 'en']) {
  const pills = render({}, lang).filter(n => n.props.className === 'catalog-pill').map(text);
  assert.equal(pills.length, 5); assert(!pills.some(p => /PWA/.test(p)), 'filtr bez zkratky PWA'); assert(!pills.some(p => / 0$/.test(p)), 'žádný prázdný filtr');
}
for (const [filter, sample] of [['games', 'Paperlings'], ['browser', 'Ostrov v oblacích'], ['tools', 'Rocker'], ['learning', 'Živý sešit']]) {
  nodes = render({ 0:filter }); assert(names(nodes).includes(sample), filter); assert(!more(nodes), 'filtr ukáže všechny shody bez dalšího tlačítka');
}
assert.equal(names(render({ 0:'browser' })).length, live.filter(a => ['PWA', 'Web'].includes(a.platform)).length);
nodes = render({ 1:'android' }); assert.equal(names(nodes).length, live.filter(a => /Android/.test(a.platform + a.cs + a.en)).length, 'platformu jde dál najít hledáním'); assert(!more(nodes));

// Přejmenování v administraci: aplikace se páruje podle čísla v databázi, takže filtr, pořadí, náhled
// i starý odkaz zůstanou a nový název funguje taky.
{
  const keys = get('APP_KEYS'), key = get('appKey'), find = get('findApp'), before = live.filter(a => keys[a.id]).map(a => [a, a.name, key(a)]); assert(before.length >= 12);
  assert.equal(new Set(Object.values(keys)).size, Object.keys(keys).length, 'klíče se neopakují'); for (const [a] of before) assert.equal(keys[a.id], get('slugify')(a.name), 'klíč patří k jiné aplikaci: ' + a.name);
  const list = f => Array.from(render({ 0:f }).find(n => n.type === ctx.AppGrid && n.props.mode === 'live').props.items.map(a => a.id)), all = () => ['all', 'games', 'learning', 'tools', 'browser'].map(list), old = all(), visuals = get('APP_VISUALS');
  before.forEach(([a], i) => { a.name = 'Úplně nový název ' + i; }); assert.deepEqual(all(), old, 'filtry a pořadí se přejmenováním nezměnily');
  for (const [a, , k] of before) { assert.equal(key(a), k); assert.equal(find(live, k), a, 'starý odkaz'); assert.equal(find(live, get('slugify')(a.name)), a, 'nový odkaz'); assert.equal(find(live, String(a.id)), a); if (k !== 'skoda-racer') assert(visuals[key(a)], k); }
  before.forEach(([a, name]) => { a.name = name; }); for (const [id, file] of [['relax', 'relax-v1'], ['celtic', 'celtic-code-v1']]) assert(get('albumCover')({ id, title:'Jiný název' }).includes(file), 'obal alba drží podle id');
}

// Dočasně skrytá aplikace zmizí ze záložních dat, z databáze i z mezipaměti prohlížeče a stránka hry se nenasazuje.
{
  assert.deepEqual([...window.HIDDEN_APPS], [33]); assert(!window.APPS_DATA.some(a => a.id === 33)); assert(read('.vercelignore').split('\n').includes('/lost-signal/')); assert(!/lost-signal/.test(read('sitemap.xml')));
  const w = { HIDDEN_APPS:window.HIDDEN_APPS, STRINGS:{ cs:{}, en:{} }, dispatchEvent() {} }, cached = JSON.stringify({ apps:[{ id:33, name:'Lost Signal' }, { id:38, name:'Živý sešit' }], config:{} });
  vm.runInNewContext(read('supabase-data.js'), { window:w, localStorage:{ getItem:() => cached, setItem() {} }, fetch:() => new Promise(() => {}), console, Event:class {} }); assert.deepEqual(Array.from(w.APPS_DATA, a => a.id), [38]);
}

// Removed from the website on 2026-12-27; the files stay in GitHub but are not deployed.
for (const f of ['data.js', 'shared.jsx', 'apps-music.jsx', 'sw.js', 'vercel.json', 'index.html', 'sitemap.xml']) assert(!/fyzika.pastelkou/i.test(read(f)), f + ' stále zmiňuje Fyziku pastelkou');
for (const rule of ['/binaries/fyzika-pastelkou-*', '/screenshots/fyzika-pastelkou*', '/icons/fyzika-pastelkou.*']) assert(read('.vercelignore').split('\n').includes(rule), rule);

const copies = [...get('WEBP_IMAGES')]; assert(copies.length > 30);
for (const src of copies) {
  const webp = get('webImage')(src); assert(webp.endsWith('.webp') && exists(webp) && exists(src), src);
  const file = fs.readFileSync(path.join(root, webp)); assert.equal(file.toString('latin1', 0, 4) + file.toString('latin1', 8, 12), 'RIFFWEBP', webp);
  assert(file.length < fs.statSync(path.join(root, src)).size * 0.7, webp + ' nešetří místo');
}
assert.equal(get('webImage')('/novy/obrazek.png'), '/novy/obrazek.png', 'neznámý obrázek zůstane beze změny');
const html = read('index.html');
for (const m of read('sw.js').matchAll(/'(\/icons\/[^']+)'/g)) assert(exists(m[1]), m[1]);
assert(html.includes('.field-err:empty { background: transparent; }')); assert.equal(walk(ctx.SocialIco({ id:'facebook' }))[0].type, 'svg');

const studies = fs.readdirSync(path.join(root, 'case-studies')).filter(f => f.endsWith('.html')); assert.equal(studies.length, 20);
for (const f of studies) {
  const t = read('case-studies/' + f); assert(!/Výsledek|data-en="Result"|Case Study|20\d\d · \d+ týdn/.test(t), f);
  assert(t.includes('class="concept-note"') && t.includes('data-cs="Koncept"') && t.includes('— Koncept · Jenda</title>') && t.includes('data-cs="Stack"'), f);
}
const urls = [...read('sitemap.xml').matchAll(/<loc>https:\/\/jenda\.cool(\/[^<]*)<\/loc>/g)].map(m => m[1]); assert.equal(new Set(urls).size, urls.length);
for (const u of urls) assert(exists(u.endsWith('/') ? u + 'index.html' : u), u);
for (const a of live) if (/^\/[\w-]+\/$/.test(a.link)) assert(urls.includes(a.link), a.name + ' chybí v sitemap.xml');
for (const g of ['lost-signal', 'tower-defense']) {
  const t = read(g + '/index.html'); for (const tag of ['name="description"', 'property="og:title"', `href="https://jenda.cool/${g}/"`, `content="https://jenda.cool/${g}/nahled.jpg"`]) assert(t.includes(tag), g + ' ' + tag);
  assert(fs.statSync(path.join(root, g, 'nahled.jpg')).size < 300_000);
}
console.log(`Katalog: ${live.length} aplikací s kategorií, 6 na úvod, 5 filtrů; ${copies.length} úsporných obrázků; ${studies.length} konceptů bez ohlasů; ${urls.length} adres v mapě webu; náhledy obou her.`);
