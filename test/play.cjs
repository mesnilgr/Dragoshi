// Plays the whole week in a real browser, writing every letter with a slightly shaky hand.
// node test/play.cjs [--lang=en] [--level=full] [--size=1180x820] [--shots=dir] [--from=0] [--to=14]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.split('=')[1] : d; };
const ROOT = path.join(__dirname, '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.json': 'application/json' };
const LANG = arg('lang', 'fr'), LEVEL = arg('level', 'word'), [w, h] = arg('size', '1180x820').split('x').map(Number), SHOTS = arg('shots', ''), FROM = +arg('from', 0), TO = +arg('to', 14);
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(ROOT, p), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(b || ''); }); });
(async () => {
  await new Promise((r) => srv.listen(0, r)); const errors = [], b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', (e) => errors.push(String(e.stack || e))); p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  p.on('response', (r) => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  await p.addInitScript(() => { window.__hold = true; const P = window.AudioBufferSourceNode.prototype, go = P.start; P.start = function (...a) { this.playbackRate.value = 8; return go.apply(this, a); }; const later = window.setTimeout; window.setTimeout = (f, ms, ...a) => later(f, (ms || 0) / 8, ...a); }); // the voice is heard in full, only faster
  await p.goto(`http://localhost:${srv.address().port}/?essai=1`); await p.waitForFunction('window.__ok', null, { timeout: 60000 });
  await p.evaluate(([l, v, from]) => { const D = window.Dragoshi; D.store.s.lang = l; D.store.s.langSet = true; D.store.k.level = v; D.store.save(); window.__hold = true; if (from) { const P = {}; D.WEEK.slice(0, from).forEach((s) => s.lines.forEach((L) => { P[L.do] = L.opts[0].v || true; })); if (from > 14) P.back = true; if (from > 14) P.isle = { hut: '', mill: 'blue', bridge: '' }; Object.assign(D.store.k, { step: from, picks: P }); D.store.save(); } }, [LANG, LEVEL, FROM]);
  await p.reload(); await p.waitForFunction('window.__ok'); let n = 0; const shot = async (name) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await p.evaluate(() => { const D = window.Dragoshi; D.W.render(); D.pad.draw(); return new Promise((r) => requestAnimationFrame(r)); }); await p.screenshot({ path: `${SHOTS}/${String(++n).padStart(3, '0')}-${name}.jpg`, type: 'jpeg', quality: 70 }); };
  p.setDefaultTimeout(120000); if (!SHOTS) await p.evaluate(() => { window.Dragoshi.W.render = () => {}; }); if (!SHOTS) await p.addStyleTag({ content: '#gl, #ink { visibility: hidden } * { animation: none !important; transition: none !important }' }); // nothing to look at: much faster
  const run = (s) => p.evaluate((x) => window.Dragoshi.run(x), s), vis = (sel) => p.evaluate((q) => { const e = document.querySelector(q); return !!e && !e.closest('[hidden]'); }, sel);
  await run(.6); await shot('home'); let pick = 0; const t0 = Date.now();
  for (let i = FROM; i < TO; i++) {
    await p.click('#cta'); await run(.3); await shot(`j${i}-titre`); await p.click('#box .btn'); let guard = 0, fr = 0, act = 0, writing = false;
    while (await p.evaluate((x) => window.Dragoshi.store.k.step === x, i)) {
      if (++guard > 260) { errors.push(`stuck at moment ${i}: ${await p.evaluate(() => document.body.innerText.slice(0, 200))}`); break; }
      if (await vis('#sheet')) { await run(.5); await shot(`j${i}-papier`); await p.click('#box .btn'); continue; }
      if (await vis('#free')) { // the free time: stroke, play ball, give an order, say goodbye
        const step = fr++ % 5, btns = await p.$$('#free .row .btn'); if (step === 0) { await p.evaluate(() => { const D = window.Dragoshi, cv = document.getElementById('ink'), o = D.W.egg.g.visible ? D.W.egg.g.position.clone().setY(2) : D.W.d.face(), q = o.project(D.W.c), x = (q.x + 1) / 2 * innerWidth, y = (1 - q.y) / 2 * innerHeight, ev = (n, i) => cv.dispatchEvent(new PointerEvent(n, { pointerId: 8, pointerType: 'touch', bubbles: true, clientX: x + Math.sin(i) * 22, clientY: y + i })); ev('pointerdown', 0); for (let i = 0; i < 30; i++) ev('pointermove', i); }); await run(.3); await shot(`j${i}-caresse`); await p.evaluate(() => document.getElementById('ink').dispatchEvent(new PointerEvent('pointerup', { pointerId: 8 }))); await run(1.2); continue; }
        if (step === 1 && btns.length) { await btns[0].click(); await run(1.6); await shot(`j${i}-ballon`); await p.evaluate(() => { const c = document.getElementById('ink'); c.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 9, pointerType: 'touch', bubbles: true, clientX: innerWidth * .2, clientY: innerHeight * .66 })); c.dispatchEvent(new PointerEvent('pointerup', { pointerId: 9 })); }); await run(1.5); await shot(`j${i}-court`); await run(3.5); await shot(`j${i}-rapporte`); continue; }
        if (step === 2 && btns.length) { await btns[Math.max(0, btns.length - (i % 3 === 2 && i > 13 ? 1 : 2))].click(); await run(1); continue; }
        if (step === 3 && btns.length) { await btns[btns.length - 1].click(); await run(1); continue; }
        await p.click('#free > .btn'); await run(.3); continue;
      }
      if (await vis('#cards')) { await run(1); await shot(`j${i}-choix`); const many = (await p.$$('#cards .opt')).length; await p.click(`#cards .opt:nth-child(${(pick++ % many) + 1})`); continue; }
      const st = await p.evaluate(() => { const D = window.Dragoshi; return { on: D.pad.active && !!D.pad.slot, pick: D.pad.picking }; });
      if (st.on) {
        if (!writing) { writing = true; act = 0; await run(1.2); }
        await p.evaluate(() => { const D = window.Dragoshi, P = D.pad, s = P.slot, cv = document.getElementById('ink'); P.stopDemo(); P.cx = P.goal; const ev = (n, q) => cv.dispatchEvent(new PointerEvent(n, { pointerId: 5, pointerType: 'mouse', button: 0, bubbles: true, clientX: P.W / 2 + (q.x + s.x - P.cx) * P.px, clientY: P.midY - (q.y - .5) * P.px }));
          for (const k of s.glyph.strokes.slice(s.tracer.si)) { const a = Math.random() * 6, hand = (i) => ({ x: k.pts[i].x + Math.sin(i * .11 + a) * .05, y: k.pts[i].y + Math.cos(i * .13 + a) * .05 }); ev('pointerdown', hand(0)); for (let i = 2; i < k.pts.length; i += 2) ev('pointermove', hand(i)); if (!k.dot) ev('pointermove', k.pts[k.pts.length - 1]); ev('pointerup', k.pts[k.pts.length - 1]); } });
        await run(.15); if (await p.evaluate(() => window.Dragoshi.pad.cur === 2)) { await run(.5); await shot(`j${i}-ecrit`); } continue;
      }
      if (st.pick) { await shot(`j${i}-plusbelle`); await p.mouse.click(w / 2, h / 2); await p.evaluate(() => { const P = window.Dragoshi.pad; if (P.picking) P.pick({ x: P.slots[0].x, y: 1 }); }); await run(.2); continue; }
      writing = false; await run(+arg('pace', 1.6)); act++; if (SHOTS) await shot(`j${i}-action`);
    }
    for (let q = 0; q < 12 && !(await vis('#box .btn')); q++) await run(1); await run(.5); await shot(`j${i}-fin`); const next = await vis('#box .btn'); if (next && i < TO - 1) { await p.click('#box .btn:last-child'); await run(.5); if (i === 13) { await p.waitForSelector('#panel:not([hidden])'); await p.click('#pBack'); await run(.5); } await shot(`j${i}-accueil`); }
    console.log(`moment ${i + 1}: ok`);
    if (errors.length) break;
  }
  const end = await p.evaluate(() => { const k = window.Dragoshi.store.k; return { step: k.step, texts: k.texts.map((x) => x.text), picks: k.picks, silent: [...new Set((window.Dragoshi.snd.rec || {}).miss || [])], keys: Object.keys(localStorage), days: k.secs }; });
  if (TO === 14 && !errors.length) { await p.evaluate(() => { document.getElementById('sheet').hidden = true; window.Dragoshi.goHome(); }); await p.click('#home .row .btn:first-child'); await p.waitForSelector('#panel:not([hidden]) .pg, #panel:not([hidden]) .story'); await shot('livre'); await p.click('.pg'); await shot('page'); await p.click('#box .btn:last-child'); await p.click('#pBack'); await p.click('#home .row .btn:last-child'); await shot('parents'); }
  console.log(JSON.stringify(end)); console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s', errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no error'); await b.close(); srv.close(); process.exit(errors.length ? 1 : 0);
})();
