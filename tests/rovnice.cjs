const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),dir=path.join(root,'rovnice'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('rovnice/index.html'),css=read('rovnice/vendor/katex.min.css');
// Aplikace musí fungovat bez cizích serverů: všechny skripty, styly, písma a obrázky leží ve složce.
const refs=[...html.matchAll(/<(?:script|link|image)[^>]+(?:src|href)="([^"]+)"/g)].map(m=>m[1]).concat([...html.matchAll(/url\((vendor[^)]+)\)/g)].map(m=>m[1])).filter(u=>u!=='https://jenda.cool/rovnice/');
for(const u of refs){assert(!/^(https?:)?\/\//.test(u),'cizí server: '+u);assert(fs.existsSync(path.join(dir,u)),u);}
for(const need of ['anim.js','vendor/katex.min.js','vendor/katex.min.css','original.jpg','manifest.webmanifest','3d/engine.js','3d/higgs.js','3d/vlny.js','3d/kvarky.js','3d/setkani.js','3d/rozpad.js','3d/neutrina.js','3d/duchove.js'])assert(refs.includes(need),need);
const fonts=[...css.matchAll(/url\(([^)]+)\)/g)].map(m=>m[1]);assert.equal(fonts.length,20);for(const f of fonts)assert(fs.existsSync(path.join(dir,'vendor',f)),f);
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
for(const f of ['engine','higgs','vlny','kvarky','setkani','rozpad','neutrina','duchove'])new vm.Script(read('rovnice/3d/'+f+'.js'));
// Každý prvek, na který sahá základ 3D kapitol, musí na stránce být (nebo ho základ sám vytváří).
const eng=read('rovnice/3d/engine.js');for(const id of new Set([...eng.matchAll(/\$\('([a-z]+)'\)/g)].map(m=>m[1])))assert(html.includes('id="t-'+id+'"')||eng.includes('id="t-'+id+'"'),'prvek t-'+id);
// Fyzika: pravděpodobnosti neutrin dávají 1, náboj se v každém ději zachová.
const box={window:{},document:{},Math,Object,Float32Array};vm.runInNewContext(read('rovnice/anim.js'),box);const A=box.window.ANIM;assert.equal(A.LIST.length,7);
for(const from of [0,1])for(let L=0;L<=1500;L+=50)assert(Math.abs(A.prob(from,L,.6).reduce((a,b)=>a+b,0)-1)<1e-9);
let n=0;for(const k in A.VERT)for(let a=20;a<360;a+=60){let i=0,o=0;A.VERT[k][1].forEach((p,j)=>{Math.cos((a+j*120)*Math.PI/180)>0?o+=A.LEG[p][1][2]:i+=A.LEG[p][0][2];});assert.equal(i,o,k+a);n++;}
// Každá plochá kapitola má svou 3D podobu a každá 3D podoba svůj soubor.
const map=eng.match(/const MAP = \{([^}]*)\}/)[1];for(const c of A.LIST){const m=map.match(new RegExp(c.id+": '([a-z]+)'"));assert(m,'3D kapitola '+c.id);assert(read('rovnice/3d/'+m[1]+'.js').includes("id: '"+m[1]+"'"),m[1]);}
const config=JSON.parse(read('vercel.json'));
assert(config.redirects.some(x=>x.source==='/rovnice'&&x.destination==='/rovnice/'));
assert(config.headers.find(x=>x.source==='/rovnice/:path*').headers.some(x=>x.key==='Cache-Control'&&x.value.includes('must-revalidate')));
const row=JSON.parse(read('rovnice/catalog.json'));assert.equal(row.link,'/rovnice/');for(const f of [row.icon_url,...row.screenshots])assert(fs.existsSync(path.join(root,f)),f);
assert(read('data.js').includes(JSON.stringify(row.name))&&read('data.js').includes('"link": "/rovnice/"'),'řádek v data.js');
assert(read('sw.js').includes("startsWith('/rovnice/')"),'service worker aplikaci nekešuje');
console.log(`Rovnice: ${refs.length} odkazů a ${fonts.length} písem v místní složce, ${n} dějů zachovává náboj, neutrina, katalog, pravidla a service worker ověřeny.`);
