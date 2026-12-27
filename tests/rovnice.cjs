const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),dir=path.join(root,'rovnice'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('rovnice/index.html'),css=read('rovnice/vendor/katex.min.css');
// Aplikace musí fungovat bez cizích serverů: všechny skripty, styly, písma a obrázky leží ve složce.
const refs=[...html.matchAll(/<(?:script|link|image)[^>]+(?:src|href)="([^"]+)"/g)].map(m=>m[1]).concat([...html.matchAll(/url\((vendor[^)]+)\)/g)].map(m=>m[1])).filter(u=>u!=='https://jenda.cool/rovnice/');
for(const u of refs){assert(!/^(https?:)?\/\//.test(u),'cizí server: '+u);assert(fs.existsSync(path.join(dir,u)),u);}
for(const need of ['anim.js','vendor/katex.min.js','vendor/katex.min.css','original.jpg','manifest.webmanifest','3d/engine.js','3d/higgs.js','3d/vlny.js','3d/kvarky.js','3d/setkani.js','3d/rozpad.js','3d/neutrina.js','3d/duchove.js','3d/objev.js','3d/vesmir.js','rozbor.js','slovnik.js','pokusy.js','hlas/hlas.js'])assert(refs.includes(need),need);
const fonts=[...css.matchAll(/url\(([^)]+)\)/g)].map(m=>m[1]);assert.equal(fonts.length,20);for(const f of fonts)assert(fs.existsSync(path.join(dir,'vendor',f)),f);
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
for(const f of ['engine','higgs','vlny','kvarky','setkani','rozpad','neutrina','duchove','objev','vesmir'])new vm.Script(read('rovnice/3d/'+f+'.js'));
// Každý prvek, na který sahá základ 3D kapitol, musí na stránce být (nebo ho základ sám vytváří).
const eng=read('rovnice/3d/engine.js');for(const id of new Set([...eng.matchAll(/\$\('([a-z]+)'\)/g)].map(m=>m[1])))assert(html.includes('id="t-'+id+'"')||eng.includes('id="t-'+id+'"'),'prvek t-'+id);
// Fyzika: pravděpodobnosti neutrin dávají 1, náboj se v každém ději zachová.
const box={window:{},document:{},Math,Object,Float32Array};vm.runInNewContext(read('rovnice/anim.js'),box);const A=box.window.ANIM;assert.equal(A.LIST.length,7);
for(const from of [0,1])for(let L=0;L<=1500;L+=50)assert(Math.abs(A.prob(from,L,.6).reduce((a,b)=>a+b,0)-1)<1e-9);
let n=0;for(const k in A.VERT)for(let a=20;a<360;a+=60){let i=0,o=0;A.VERT[k][1].forEach((p,j)=>{Math.cos((a+j*120)*Math.PI/180)>0?o+=A.LEG[p][1][2]:i+=A.LEG[p][0][2];});assert.equal(i,o,k+a);n++;}
// Každá plochá kapitola má svou 3D podobu a každá 3D podoba svůj soubor.
const map=eng.match(/const MAP = \{([^}]*)\}/)[1];for(const c of A.LIST){const m=map.match(new RegExp(c.id+": '([a-z]+)'"));assert(m,'3D kapitola '+c.id);assert(read('rovnice/3d/'+m[1]+'.js').includes("id: '"+m[1]+"'"),m[1]);}
// Rozbor: každý kousek rovnice má pojmenované symboly, zkrácená podoba pokrývá všech 44 a kvíz se ptá jen na skutečné kousky.
const rb={window:{}};vm.runInNewContext(read('rovnice/rozbor.js'),rb);const R=rb.window.ROZBOR,ids=[],r=String.raw;let sy=0;
for(const m of html.match(/const T=\[([\s\S]*?)\n\]\.map\(/)[1].matchAll(/^\['([a-z0-9-]+)','[a-z]+',\d+,\d+,'[^']+',r`([^`]+)`/gm)){ids.push(m[1]);const p=R.parse(m[2]);assert(p.list.length>0,m[1]);sy+=p.list.length;assert.equal(p.tex.replace(/\{\\htmlClass\{k k[psmr] q\d+\}\{/g,'').replace(/[{}\s]/g,''),m[2].replace(/[{}\s]/g,''),'beze změny '+m[1]);}
assert.equal(ids.length,44);const cover=new Set([...R.SHORT.flatMap(s=>s[3]),...R.EXTRA]);for(const id of ids)assert(cover.has(id),'zkratka '+id);for(const id of cover)assert(ids.includes(id),id);for(const q of R.QUIZ)assert(ids.includes(q[1]),q[1]);
// Slovník: 17 částic, jedinečné pojmy, výslovnost pro každý symbol a odkazy jen na existující místa.
const wb={window:{},document:{}};vm.runInNewContext(read('rovnice/slovnik.js'),wb);const D=wb.window.SLOVNIK;assert.equal(D.PART.length,17);assert.equal(new Set(D.PART.map(p=>p.id)).size,17);assert.equal(new Set(D.WORDS.map(w=>w.id)).size,D.WORDS.length);
const labs=[...html.match(/const LABS=\[(.*?)\];/)[1].matchAll(/\['([a-z]+)','/g)].map(m=>'pokus-'+m[1]),places=new Set([...ids,...labs,...A.LIST.map(s=>'anim-'+s.id),...D.TABS.map(t=>'slovnik-'+t[0]),'cela']);
for(const w of D.WORDS)for(const [h] of w.go)assert(places.has(h),w.id+' -> '+h);for(const p of D.PART)assert(!p.go||places.has((['objev','vesmir'].includes(p.go)?'pokus-':'anim-')+p.go),p.id);
const names=[...html.match(/const S=\[([\s\S]*?)\]\];/)[1].matchAll(/\},?'([^']+)','|\/,'([^']+)','/g)].map(m=>m[1]||m[2]);assert(names.length>=19,'symboly '+names.length);for(const n of names)assert(D.READ[n],'výslovnost '+n);
assert.equal(D.link('<b>spin</b> a spin a spin'),'<b><button class="gw" data-w="spin">spin</button></b> a spin a spin');
// Komentář: každá část příběhu má nahrávku a ta patří k současnému znění titulku.
const hb={window:{}};vm.runInNewContext(read('rovnice/hlas/hlas.js'),hb);const HL=hb.window.HLAS,caps=require('../tools/rovnice-hlas/titulky.cjs'),md5=x=>require('node:crypto').createHash('md5').update(x).digest('hex').slice(0,8);
assert.equal(Object.keys(HL).length,caps.length);for(const [k,h,t] of caps){assert(HL[k],'chybí hlas '+k);assert.equal(HL[k][1],md5(h+'|'+t),'titulek '+k+' se změnil, nahraj ho znovu: tools/rovnice-hlas/nahraj.py');assert(HL[k][0]>3&&HL[k][0]<25,k);assert(fs.statSync(path.join(dir,'hlas',k+'.mp3')).size>10000,k);}
// Průvodce pokusy: každá složitelná částice má komentář, reakce sedí na to, co je na obrazovce, a řečená čísla odpovídají výpočtu.
const pb={window:{},document:{}};vm.runInNewContext(read('rovnice/pokusy.js'),pb);const PK=pb.window.POKUSY.LAB,HADk=[...html.match(/const HAD=\{(.*?)\};/)[1].matchAll(/'([a-z ]+)':\[/g)].map(m=>m[1]);
assert.deepEqual(Object.keys(PK),['slozit','ctverec','cisla']);for(const id in PK)assert(html.includes('data-lab="'+id+'"'),id);assert.equal(HADk.length,12);assert.deepEqual(Object.keys(PK.slozit.names).sort(),[...HADk].sort());
const ch={u:2,d:-1,ub:-2,db:1},qq=Object.keys(ch);let good=0;for(const a of qq)for(const b of qq)if(a<=b){const two=PK.slozit.pick({q:[a,b]});two==='dva'||good++;for(const c of qq)if(b<=c){const k=PK.slozit.pick({q:[c,a,b]}),whole=[a,b,c].every(x=>x.length===1)||[a,b,c].every(x=>x.length===2);assert.equal(k!=='trojice',whole,a+b+c);assert(PK.slozit.react[k]);if(whole){good++;assert.equal(Math.abs(ch[a]+ch[b]+ch[c])%3,0);}}}assert.equal(good,12);
assert.equal(PK.slozit.pick({q:[]}),null);assert.equal(PK.slozit.pick({q:['u']}),'jeden');const endq=i=>[...PK.slozit.story[i].at(1).q].sort().join(' ');assert.deepEqual([0,1,2].map(endq),['d u u','d d u','db u']);
for(const [H,k] of [[0,'udoli'],[-246,'vrchol'],[-492,'leve'],[70,'stena'],[-120,null]])assert.equal(PK.ctverec.pick({H}),k);for(let i=1;i<PK.ctverec.story.length;i++)assert(Math.abs(PK.ctverec.story[i].at(0).H-PK.ctverec.story[i-1].at(1).H)<1e-9,'kulička neskáče '+i);
const m0=PK.cisla.story[0].at(0).m,calc=([M,Z,h])=>{const s=1-(M/Z)**2,g=2*M/246.22;return {c:M/Z,s,a:h*h/4/M/M,g,e:4*Math.PI/(g*g*s)};},c0=calc(m0);assert(Math.abs(c0.e-132)<.5);for(const x of m0)assert(PK.cisla.story[0].t.includes(String(x).replace('.',',')));
const moved=(i)=>{const m=[...m0];m[i]*=1.01;const c=calc(m);return Object.keys(c).filter(k=>Math.abs(c[k]-c0[k])>1e-9).join('');};assert.deepEqual([0,1,2].map(moved),['csage','cse','a']);
assert.equal(PK.cisla.pick({m:[95,91,125]},'m0'),'chyba');assert.equal(PK.cisla.pick({m:[0,91,125]},'m0'),null);assert.equal(PK.cisla.pick({m:[...m0]},'reset'),'zpet');for(const k of ['w','z','h'])assert(PK.cisla.react[k]);
// Náhled odkazu: obrázek existuje v uvedené velikosti a počty v popisu sedí s aplikací.
const og=k=>html.match(new RegExp('<meta property="og:'+k+'" content="([^"]+)"'))[1],pic=fs.readFileSync(path.join(root,og('image').replace('https://jenda.cool/','')));let at=2;while(pic[at+1]<0xc0||pic[at+1]>0xc2)at+=2+pic.readUInt16BE(at+2);
assert.equal(pic.readUInt16BE(at+7)+'x'+pic.readUInt16BE(at+5),og('image:width')+'x'+og('image:height'));assert(og('description').includes(A.LIST.length+' animací')&&og('description').includes(labs.length+' pokusů')&&og('description').includes('mluvený komentář'));assert.equal(html.match(/<meta name="description" content="([^"]+)"/)[1],og('description'));
// Nabídky: čtyři hlavní části s ikonkou, každý pokus má v okně výběru popisek a tlačítka pro mobil otevírají jen existující okno.
const navh=html.match(/<nav [\s\S]*?<\/nav>/)[0];assert.deepEqual([...navh.matchAll(/data-go="([a-z]+)"><svg class="ni"/g)].map(m=>m[1]),['animace','rovnice','pokusy','slovnik']);
const ld=html.match(/const LD=\{(.*?)\};/)[1];for(const l of labs)assert(ld.includes(l.slice(6)+":'"),'popisek '+l);assert(html.includes('<dialog id="vyb">')&&html.includes('id="vyb-b"'));assert(html.includes('class="home" href="/"'));
const config=JSON.parse(read('vercel.json'));
assert(config.redirects.some(x=>x.source==='/rovnice'&&x.destination==='/rovnice/'));
assert(config.headers.find(x=>x.source==='/rovnice/:path*').headers.some(x=>x.key==='Cache-Control'&&x.value.includes('must-revalidate')));
const row=JSON.parse(read('rovnice/catalog.json'));assert.equal(row.link,'/rovnice/');for(const f of [row.icon_url,...row.screenshots])assert(fs.existsSync(path.join(root,f)),f);
assert(read('data.js').includes(JSON.stringify(row.name))&&read('data.js').includes('"link": "/rovnice/"'),'řádek v data.js');
assert(read('sw.js').includes("startsWith('/rovnice/')"),'service worker aplikaci nekešuje');
console.log(`Rovnice: ${refs.length} odkazů a ${fonts.length} písem v místní složce, ${n} dějů zachovává náboj, ${sy} symbolů pojmenováno, slovník má ${D.PART.length} částic a ${D.WORDS.length} pojmů, ${caps.length} nahrávek komentáře, neutrina, katalog, pravidla a service worker ověřeny.`);
