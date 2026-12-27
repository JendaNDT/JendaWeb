/* Pokus Jiný vesmír: co se stane s atomy, když se změní dvě čísla v rovnici. */
{
const E = window.E3, { gl, clamp, mix, ss, num, add, TAU } = E, r = String.raw;
let s = 0, d = 1, b = [0, 0, 0]; const v = () => 6 ** s, me = () => .511 * v(), dn = () => 2.5 * v() * d - 1.2;
/* podmínky rozpadu: vodík, deuterium, těžší jádra */
const bad = () => [dn() < me(), dn() - me() > 2.2, dn() - me() > 8], PC = [.93, .27, .2], NC = [.62, .65, .74], EC = [.2, .42, 1];
const mixc = (a, c, k) => a.map((x, i) => mix(x, c[i], k)), CL = []; for (let i = 0; i < 12; i++) { const y = 1 - (i + .5) / 6, q = Math.sqrt(1 - y * y), a = i * 2.39996; CL.push([Math.cos(a) * q, y, Math.sin(a) * q]); }
const POS = [[-1.02, .12, 0], [0, .12, 0], [1.02, .12, 0]], NAME = [['vodík', 'jen neutron'], ['deuterium', 'rozpadlé'], ['uhlík', 'rozpadlý']];
const verdict = () => { const q = bad(); return q[0] ? 'Vesmír bez vodíku' : q[2] ? 'Vesmír jen z vodíku' : q[1] ? 'Hvězdy bez paliva' : Math.abs(s) < .06 && Math.abs(d - 1) < .06 ? 'Náš vesmír' : 'Skoro jako náš'; };
const go = (a, c) => { s = a; d = c; }, ramp = (a, c, t0, t1) => t => mix(a, c, ss(t0, t1, t)), LG = x => Math.log(x) / Math.log(6);
E.scenes.push({
  id: 'vesmir', sec: 'sila', title: 'Nastav si jiný vesmír', calmStep: 0, vf: .7, hint: '', alt: 'Trojrozměrné atomy vodíku, deuteria a uhlíku, které drží nebo se rozpadají podle nastavených čísel',
  freeText: 'Hýbej oběma čísly a hledej, kde ještě drží všechny tři atomy. Zjistíš, že místa k životu moc není.',
  pieces: [['me', r`-\bar e\,(\gamma\partial+m_e)\,e`, 'hmotnost elektronu'], ['mq', r`-\bar u\,(\gamma\partial+m_u)\,u-\bar d\,(\gamma\partial+m_d)\,d`, 'hmotnosti kvarků'], ['mw', r`-M^2W^+_\mu W^-_\mu`, 'hmotnost W']],
  sliders: [{ label: 'Síla Higgsova pole', min: -1, max: 1, step: .01, get: () => s, set: x => { s = x; }, text: () => num(v(), 2) + '× naše' }, { label: 'O kolik je kvark d těžší než u', min: 0, max: 2, step: .02, get: () => d, set: x => { d = x; }, text: () => num(d, 2) + '× naše' }],
  acts: [['home', 'Náš vesmír'], ['rand', 'Náhodný vesmír']],
  ok: ['Hmotnosti elektronu, kvarků i bosonu W jsou přímo úměrné síle Higgsova pole. To plyne z rovnice.', 'Velikost atomu je nepřímo úměrná hmotnosti elektronu.', 'Rozdíl hmotností neutronu a protonu je tu 2,5 MeV za kvarky minus 1,2 MeV za elektrický náboj protonu. Pro naše hodnoty vyjde naměřených 1,3 MeV.', 'Vodík zanikne, když je proton s elektronem těžší než neutron. Podobné úvahy najdeš i v odborné literatuře o jemném vyladění vesmíru.'],
  no: ['Je to hrubý odhad. Síla, která drží jádra, by se s hmotností kvarků měnila taky, a to tu není.', 'Hranice proto ber přibližně: deuterium se tu rozpadá od rozdílu 2,2 MeV, těžší jádra od 8 MeV.', 'Velikosti atomů na obrázku se mění mírněji než ve skutečnosti, aby se vešly. Přesné číslo je dole.', 'Jádra jsou nakreslená asi desettisíckrát větší, než by měla být.'],
  story: [
    { d: 8, h: 'Náš vesmír', t: 'Vodík, deuterium a uhlík. Z vodíku svítí hvězdy, z uhlíku jsi ty. Drží jen díky tomu, jaká čísla v rovnici stojí.', f: null, cam: t => ({ az: 1.3 + t * .05, el: .25, w: 1.55 }), go() { go(0, 1); b = [0, 0, 0]; } },
    { d: 9.5, h: 'Slabší Higgsovo pole', t: 'Elektrony zlehknou a atomy narostou. Jenže proton se pak začne měnit na neutron a vodík zmizí. Bez něj není voda ani hvězdy.', f: 'me', cam: t => ({ az: 1.45 + t * .02, el: .25, w: 1.6 }), go() { go(0, 1); }, tl: t => { s = ramp(0, LG(.4), .8, 5)(t); } },
    { d: 9.5, h: 'Silnější Higgsovo pole', t: 'Atomy se smrští a neutron ztěžkne natolik, že se deuterium rozpadne. Hvězdám chybí první krok, kterým dnes hoří.', f: 'mq', cam: t => ({ az: 1.65 - t * .02, el: .25, w: 1.55 }), go() { go(0, 1); }, tl: t => { s = ramp(0, LG(2.6), .8, 5)(t); } },
    { d: 9, h: 'Ještě o kus dál', t: 'Teď se neutron rozpadne i uvnitř jader. Uhlík, kyslík ani železo neexistují. Zbude vesmír jen z vodíku.', f: 'mq', cam: t => ({ az: 1.5 + t * .02, el: .28, w: 1.6 }), go() { go(LG(2.6), 1); }, tl: t => { s = ramp(LG(2.6), LG(5.6), .6, 4)(t); } },
    { d: 9.5, h: 'Stejně těžké kvarky', t: 'Stačí i maličkost. Kdyby kvark d nebyl těžší než u, byl by proton těžší než neutron a vodík by zase zmizel.', f: 'mq', cam: t => ({ az: 1.6 - t * .02, el: .25, w: 1.55 }), go() { go(0, 1); }, tl: t => { s = 0; d = ramp(1, 0, .8, 5)(t); } }],
  reset() { go(0, 1); b = [0, 0, 0]; }, free() { go(0, 1); Object.assign(E.goal, { x: 0, y: 0, z: 0, az: 1.5, el: .25, w: 1.55 }); }, drift: .02,
  act(a) { if (a === 'home') go(0, 1); else go(E.num ? Math.random() * 2 - 1 : 0, Math.random() * 2); E.slider(); }, down: () => false, move() { }, up() { },
  sim(dt, T) { if (E.mode === 'story') this.story[E.step].tl?.(E.st); const q = bad(), w = b.slice(); b = b.map((x, i) => x + ((q[i] ? 1 : 0) - x) * (1 - Math.exp(-dt * 1.9))); b.forEach((x, i) => { if (w[i] < .5 && x >= .5) { E.hit(260, 55, .5, .6, 'triangle'); E.buzz(35); } if (w[i] > .5 && x <= .5) E.hit(330, 520, .25, .35); }); },
  hud() { const q = bad(); return { val: verdict(), lit: { me: clamp(Math.abs(s) * 1.6), mq: clamp(Math.abs(s) + Math.abs(d - 1)), mw: clamp(Math.abs(s) * 1.1) }, cells: [['', 'atom vodíku', q[0] ? 'není' : num(53 / v(), v() > 3 ? 1 : 0) + ' pm', 'poloměr, náš má 53'], ['', 'neutron − proton', (dn() > 0 ? '+' : '') + num(dn(), 1) + ' MeV', 'náš +1,3'], ['', 'elektron', num(me(), 2) + ' MeV', 'náš 0,51'], ['', 'boson W', num(80.4 * v()) + ' GeV', 'náš 80']] }; },
  gl() { },
  draw() {
    E.floor(0, -.75, 0, 2.2, .22); const k = clamp(.36 / v() ** .55, .2, .5), cloud = [];
    const dots = (c, n, R, al, i0) => { for (let i = 0; i < n; i++) { const a = E.clock * (1.7 - i * .11) + i * TAU / n + i0, t = i * .9 + i0; const p = add(c, [Math.cos(a) * R, Math.sin(a) * R * Math.sin(t), Math.sin(a) * R * Math.cos(t)]); if (al > .05) cloud.push([p, al]); } };
    { const c = POS[0], x = b[0]; E.sphere(c, .1, mixc(PC, NC, ss(.35, .8, x))); dots(c, 1, k * (1 - x), 1 - x, 0); }
    { const c = POS[1], x = b[1], e = .085 + x * .42; E.sphere(add(c, [-e, x * .1, 0]), .09, PC); E.sphere(add(c, [e, -x * .16, 0]), .09, mixc(NC, PC, ss(.4, 1, x))); dots(c, 1, k * (1 + x * .3), 1 - x, 1); }
    { const c = POS[2], x = b[2], R = .135 + x * .42; CL.forEach((p, i) => E.sphere(add(c, [p[0] * R, p[1] * R - x * x * .15, p[2] * R]), .062, i % 2 ? mixc(NC, PC, ss(.4, 1, x)) : PC)); dots(c, 2, k * .72, 1 - x, 2); dots(c, 4, k * 1.12, 1 - x, 3); }
    cloud.forEach(([p, a]) => E.sphere(p, .028 * a, EC, .25)); gl.depthMask(false); POS.forEach((c, i) => { const a = 1 - b[i]; if (a > .03) E.shell(c, (i === 2 ? k * 1.12 : k) * (i ? 1 : 1 - b[0] * .6), a); }); gl.depthMask(true);
    POS.forEach((c, i) => { E.label(NAME[i][b[i] > .5 ? 1 : 0], [c[0], -.56, 0], 6); });
  },
  test: { set: (a, c) => go(LG(a), c), bad, dn, me, v, verdict }
});
}
