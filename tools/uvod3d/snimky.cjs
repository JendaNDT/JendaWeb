// Vyrobí obrázky moře pro úvod (bez nápisu, lodí a ostrovů) ze skutečné 3D scény.
// Spuštění z kořene: node tools/uvod3d/snimky.cjs, potom python3 tools/uvod3d/webp.py
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const root = path.join(__dirname, '../..'), out = path.join(os.tmpdir(), 'uvod3d-snimky'); fs.mkdirSync(out, { recursive:true });
const types = { html:'text/html; charset=utf-8', js:'text/javascript', webp:'image/webp', png:'image/png', jpg:'image/jpeg', woff2:'font/woff2' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(root, u); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type':types[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
(async () => {
  const b = await chromium.launch({ args:['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const shot = async (name, scheme, width, height) => { const c = await b.newContext({ viewport:{ width, height }, colorScheme:scheme, serviceWorkers:'block' }), p = await c.newPage(); await p.route(u => u.hostname !== 'localhost', r => r.abort()); await p.goto(`http://localhost:${srv.address().port}/?uvodtest=0`); await p.waitForFunction(() => document.documentElement.classList.contains('sea-live') && window.__uvod, null, { timeout:60000 });
    const url = await p.evaluate(() => { __uvod.intro = false; __uvod.step(90); __uvod.hide(true); __uvod.draw(.016); return document.querySelector('.sea-canvas').toDataURL('image/png'); }); fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(url.split(',')[1], 'base64')); console.log(name); await c.close(); };
  await Promise.all([shot('vecer-sirka', 'dark', 1920, 1080), shot('rano-sirka', 'light', 1920, 1080), shot('vecer-vyska', 'dark', 1000, 1900), shot('rano-vyska', 'light', 1000, 1900)]); await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
