// main.js — the screens and the flow of one moment: greet, choose, write, watch, paper, good night.
import { file, jpegOf, download, whenOf } from './keep.js';
import { samples, stateOf, ORDER, drawLetter } from './follow.js';
import { World, SPOT } from './world.js';
import { makeActions } from './actions.js';
import { WEEK, stepAt, sentence, linesOf } from './week.js';
import { Pad } from './pad.js';
import { pen } from './pen.js';
import { Store } from './store.js';
import { Sound } from './audio.js';
import { InkBook, arrange, drawPage, dayKey } from './ink.js';
import { shrink, savePhoto, listPhotos, deletePhoto, deletePlayerPhotos } from './photos.js';
import { cue } from './cues.js';
import { T } from './i18n.js';
import { makeThumbs } from './thumbs.js';
import { airLine } from './flight.js';
import { BUILD, buildLine, paintLine, useLine } from './isle.js';
import { TRICKS, orderLine, fedBefore, tall } from './train.js';

const $ = (id) => document.getElementById(id), store = new Store(), snd = new Sound(), book = new InkBook();
let t = T.fr, lang = 'fr', W, pad, acts, thumb, run = 0, playing = false, heard = '', wrote = [], playSecs = 0;
const el = (tag, o = {}, ...kids) => { const n = document.createElement(tag); for (const k in o) k === 'on' ? n.addEventListener('click', () => { snd.unlock(); snd.tap(); o.on(); }) : k === 'text' ? (n.textContent = o[k]) : k === 'class' ? (n.className = o[k]) : n.setAttribute(k, o[k]); n.append(...kids.flat().filter((x) => x || x === 0)); return n; };
const btn = (text, on, cls = 'btn') => el('button', { class: cls, text, on });
const step = () => stepAt(store.k.step), stepName = (s) => `${t.day} ${s.day}, ${s.am ? t.morning : t.evening}`;

// ---------------------------------------------------------------- start
function boot() {
  lang = store.s.lang; try { W = new World($('gl'), snd); } catch (e) { console.error(e); toast(T[lang].fail, 1e9); return; }
  store.free = new URLSearchParams(location.search).has('essai') || !!store.s.free; acts = makeActions(W, snd); acts.onCount = (i) => { $('caption').replaceChildren(el('b', { class: 'count', text: i })); $('caption').hidden = false; snd.say(String(i)); snd.prep(String(i + 1)); }; acts.onGrow = (n) => { tell(t.grew(n)); }; thumb = makeThumbs(W); pad = new Pad($('ink'), snd); settings(); wire(); resize(); addEventListener('resize', resize); document.addEventListener('visibilitychange', () => { if (document.hidden) { snd.hush(); book.flush(); store.save(); } last = performance.now(); });
  goHome(); window.__ok = true; requestAnimationFrame(loop);
}
function settings() { lang = store.s.lang; t = T[lang]; document.documentElement.lang = lang; snd.lang = lang; snd.on = store.s.sound; snd.voiceOn = store.s.voice; snd.musicOn = store.s.music; snd.music(); pen.only = store.s.penOnly; pad.lefty = store.k.hand === 'L'; for (const [id, x] of [['bHome', t.home], ['bHear', t.hear], ['bShow', t.show], ['pBack', t.back]]) { $(id).setAttribute('aria-label', x); $(id).title = x; } }
let last = performance.now();
function tick(dt, draw = true) { if (playing) playSecs += dt; W.tick(dt); pad.update(dt); if (draw) { W.render(); pad.draw(); } }
let prev = 0;
function loop(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; if (!window.__hold) { W.adapt((now - prev) / 1000); tick(dt); } prev = now; requestAnimationFrame(loop); }
function resize() { const w = innerWidth, h = innerHeight, d = devicePixelRatio || 1; W.resize(w, h, d); const b = $('bar').hidden ? 84 : $('bar').getBoundingClientRect().bottom + 8; pad.rect = { x: 0, y: b, w, h: h - b - 8 }; pad.resize(w, h, d); }

function wire() {
  $('bHome').addEventListener('click', () => { snd.tap(); leave(); }); $('bHear').addEventListener('click', () => { snd.unlock(); snd.say(heard); }); $('bShow').addEventListener('click', () => { snd.unlock(); pad.help(); }); $('pBack').addEventListener('click', () => { snd.tap(); $('panel').hidden = true; goHome(); });
  pen.onRefuse = () => toast(t.takePen);
  pad.on.ink = (x) => book.letter({ player: store.k.id, kind: store.k.level, ...x }); pad.on.arm = (s) => { showLine(); cueFor(s); }; pad.on.hint = (k) => setCue(t.hint[k], true);
  pad.on.touch = () => { snd.unlock(); }; pad.on.letter = (i, s) => { store.wrote(s.ch, s.help, s.clean, s.precision); store.save(); acts.magic.letter(i + 1, pad.slots.length); };
  freeTouch(); $('gl').style.pointerEvents = 'none'; $('home').addEventListener('pointerdown', (e) => { if (e.target === $('home')) stroke(e); }); $('ink').addEventListener('pointerdown', (e) => { if (!$('home').hidden) stroke(e); });
  $('ink').addEventListener('pointermove', (e) => { if (pad.active && W.look.on) { W.look.x = (e.clientX / innerWidth - .5) * .9; W.look.y = .28; } });
}
let strokes = 0;
/** One line of text under the action, said aloud. */
const tell = (text) => { $('caption').replaceChildren(nb(text)); $('caption').hidden = false; snd.say(text); };
/** In the free time the same sheet of glass is for stroking the dragon and throwing the ball. */
function freeTouch() {
  let p = null; const c = $('ink'), on = () => acts.free.on && !pad.active;
  c.addEventListener('pointerdown', (e) => { if (!on() || p) return; snd.unlock(); const egg = W.egg.g.visible; if (egg ? W.hit(e.clientX, e.clientY) : W.part(e.clientX, e.clientY)[0]) { p = { id: e.pointerId, x: e.clientX, y: e.clientY }; const [part, x] = egg ? ['egg', 0] : W.part(p.x, p.y); acts.free.pet(part, 6, 0, x); } else if (!egg) { const q = W.spot(e.clientX, e.clientY); acts.free.b ? acts.free.throwTo(q.x, q.z) : acts.free.look((e.clientX / innerWidth - .5) * 1.4); } });
  c.addEventListener('pointermove', (e) => { if (!p || e.pointerId !== p.id || !on()) return; const [part, x] = W.egg.g.visible ? ['egg', 0] : W.part(e.clientX, e.clientY); if (part) acts.free.pet(part, e.clientX - p.x, e.clientY - p.y, x); p.x = e.clientX; p.y = e.clientY; });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) c.addEventListener(n, (e) => { if (!p || e.pointerId !== p.id) return; p = null; if (on()) acts.free.petEnd(); });
}
/** An older save: what it has eaten and learnt so far. */
function ready(k) { k.picks.isle ||= {}; if (!k.picks.fed) k.picks.fed = Array(fedBefore(k.step)).fill(''); k.tricks ||= {}; if (k.picks.trick && !Object.keys(k.tricks).length) k.tricks[k.picks.trick] = 1; }
function stroke(e) { snd.unlock(); if (playing || strokes || !W.hit(e.clientX, e.clientY)) return; strokes = 1; snd.purr(); acts.happy().then(() => { strokes = 0; }); }

// ---------------------------------------------------------------- home
function leave() { book.flush(); store.save(); snd.hush(); goHome(); }
function goHome() {
  run++; playing = false; strokes = 0; snd.quiet = false; pad.end(); for (const id of ['bar', 'cards', 'caption', 'sheet', 'panel', 'free']) $(id).hidden = true; const k = store.k, s = step(), open = s && store.ready(s); ready(k);
  const prev = stepAt(Math.max(0, k.step - 1)), shown = open || !k.step ? s : prev, built = Object.keys(k.picks.isle).length, week = Math.floor(k.step / 14) * 14; acts.setup(shown, k.at, k.picks); snd.play(tunes(shown)); if (!open && k.step) { if (!prev.am) acts.sleepNow(); } acts.rest(0, { f: .55 });
  const known = Object.keys(k.tricks).length, foot = el('div', { class: 'foot' }, k.picks.hatch && !W.away ? el('p', { class: 'chip', text: t.tall(tall(k.picks, 3)) + (known ? ', ' + t.knows(known) : '') + (built ? ', ' + t.built(built) : '') }) : null, el('div', { class: 'dots', 'aria-hidden': 'true' }, [1, 2, 3, 4, 5, 6, 7].map((d) => el('i', { class: k.step - week >= d * 2 ? 'on' : k.step - week === d * 2 - 1 ? 'half' : '' }))),
    open ? el('button', { class: 'btn cta', id: 'cta', on: () => start() }, el('span', { class: 'big', text: s.title[lang] }), el('small', { text: stepName(s) })) : el('div', { class: 'wait' }, el('p', { class: 'big', text: W.away ? t.waitTrip : s.am ? t.waitAm : t.waitPm }), W.away ? null : el('p', { text: t.waitSub })),
    el('div', { class: 'row' }, btn(t.book, openBook, 'btn plain'), btn(t.parents, openParents, 'btn plain')));
  $('home').replaceChildren(el('div', { class: 'head' }, el('h1', { text: 'Dragoshi' }), el('p', { class: 'tag', text: t.tag })), foot); $('home').hidden = false;
}

/** Each moment has its music: bright in the morning, calm in the evening, grand on the great days. */
const MUSIC = { '1a': ['printemps1', 'poussins'], '1p': ['aria', 'nuit'], '2a': ['poussins', 'baba'], '2p': ['hiver2', 'aria'], '3a': ['printemps1', 'kiev'], '3p': ['nuit', 'hiver2'], '4a': ['printemps3', 'brandebourg'], '4p': ['hiver2', 'nuit'], '5a': ['automne1', 'printemps3'], '5p': ['aria', 'nuit'], '6a': ['brandebourg', 'automne1'], '6p': ['orage', 'hiver2'], '7a': ['kiev', 'hiver1'], '7p': ['nuit', 'kiev'] };
const tunes = (s) => MUSIC[(s.day - 1) % 7 + 1 + (s.am ? 'a' : 'p')];
/** Can this device draw the picture? Old tablets miss the newest ones, and show an empty box instead. */
const seen = new Map();
function drawable(pic) { if (seen.has(pic)) return seen.get(pic); let ok = true; try { const cv = el('canvas', { width: 24, height: 24 }), x = cv.getContext('2d', { willReadFrequently: true }); x.font = '18px sans-serif'; x.fillText(pic, 0, 19); const d = x.getImageData(0, 0, 24, 24).data; ok = false; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 60 && Math.max(d[i], d[i + 1], d[i + 2]) > 50) { ok = true; break; } } catch (e) { /* cannot tell: keep it */ } seen.set(pic, ok); return ok; }

// ---------------------------------------------------------------- one moment
/** The space before ! ? : ; never starts a line. */
const nb = (x) => x.replace(/ ([!?:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const say = (text) => { heard = text; snd.say(text); };
function setCue(text, speak) { $('cue').textContent = text || ''; if (speak) snd.say(text, speak === 'after'); }
const show = (...kids) => { $('box').replaceChildren(...kids.flat().filter(Boolean)); $('sheet').hidden = false; $('box').scrollTop = 0; }, hide = () => { $('sheet').hidden = true; };
/** Waits for a tap. If the child has gone home meanwhile, the promise simply never ends. */
const ask = (build) => new Promise((res) => { const me = run; build((v) => { if (me === run) res(v); }); });
const need = (p) => { const me = run; return new Promise((res, rej) => p.then((v) => { if (me === run) res(v); }, rej)); };

async function start() {
  run++; const k = store.k, i = k.step, s = stepAt(i); playing = true; wrote = []; playSecs = 0; snd.unlock(); $('home').hidden = true; acts.setup(s, k.at, k.picks); acts.rest(0, { f: .3 });
  const tip = t.tips[i % t.tips.length]; snd.say(s.title[lang] + '. ' + tip); await ask((go) => show(el('p', { class: 'tip', text: stepName(s) }), el('h2', { text: s.title[lang] }), el('p', { text: tip }), btn(t.go, go))); hide(); snd.hush();
  acts.lang = lang; if (s.arrive && !k.picks[(s.lines.find((l) => l.do === 'answer') || {}).key || 'answer']) await need(acts.A.arrive(s.arrive));
  if (s.back && !k.picks.back) { await need(acts.A.comeback()); k.picks.back = true; store.save(); }
  const lines = linesOf(i, k, lang, drawable);
  for (let n = k.at; n < lines.length; n++) { if (!s.am && n === lines.length - 1) await need(freeTime(s)); const fly = acts.needsAir(lines[n]); if (fly && !acts.air.on) { $('bar').hidden = true; await need(acts.aloft()); } if (lines[n].key === 'air22') await need(acts.air.block());
    await need(playLine(s, lines[n], n === lines.length - 1)); k.at = n + 1; store.save(); if (fly && acts.air.on && !acts.needsAir(lines[n + 1])) { $('caption').hidden = true; await need(acts.air.home()); } }
  if (s.am) await need(freeTime(s));
  if (s.paper) await need(paper(s));
  await need(finish(s));
}
/** The free time: stroke it, throw the ball, give one more order if the child feels like it. It ends by itself when the dragon gets sleepy. */
async function freeTime(s) {
  const k = store.k, i = k.step, egg = W.egg.g.visible, F = acts.free, clock = W.wait(100).then(() => 'tired'); let orders = 0, tired = false, ball = false;
  const open = (text) => { $('caption').hidden = true; $('bar').hidden = false; $('bShow').hidden = true; $('line').textContent = nb(text); setCue(''); say(text); acts.rest(1, { f: .5 }); resize(); F.start(); };
  open(egg ? t.freeEgg : t.free);
  for (;;) {
    const more = !egg && !tired, r = await need(Promise.race([ask((go) => { const top = [more && !ball ? btn(t.ball, () => go('ball'), 'btn plain') : null, more && orders < 2 && i >= 6 ? btn(t.order, () => go('order'), 'btn plain') : null, more && orders < 2 && i >= 6 && !acts.abroad ? btn(t.build, () => go('build'), 'btn plain') : null, more && orders < 1 && k.picks.fly && !acts.abroad ? btn(t.air, () => go('air'), 'btn plain') : null].filter(Boolean); $('free').replaceChildren(...(top.length ? [el('div', { class: 'row' }, top)] : []), btn(s.am ? t.freeAm : t.freePm, () => go('end'))); $('free').hidden = false; }), ...(tired ? [] : [clock])]));
    if (r === 'end') break; if (r === 'ball') { ball = true; $('line').textContent = nb(t.ballTip); say(t.ballTip); F.ball(); continue; }
    $('free').hidden = true; while (F.busy) await need(W.wait(.1));
    if (r === 'tired') { tired = true; await need(F.tired()); $('line').textContent = nb(t.sleepy); say(t.sleepy); continue; }
    if (r === 'air') { F.stop(); ball = false; orders = 2; await need(flySession(s)); open(t.rest); continue; }
    F.stop(); ball = false; orders++; const site = r === 'build' && (buildLine(k, i, { free: orders }) || (orders % 2 ? paintLine(k, i, orders) : useLine(k, i, orders))); await need(playLine(s, site || orderLine(k, i, { free: orders }), false, true)); open(orders < 2 ? t.free : t.rest);
  }
  $('free').hidden = true; while (F.busy) await need(W.wait(.1)); F.stop(); $('bar').hidden = true; await need(acts.calm(.3));
}
/** A flight: three orders, one of them to find the rings, then home. */
async function flySession(s) {
  const k = store.k, air = acts.air; $('bar').hidden = true; air.onCome = () => tell(t.airCome); await need(air.start());
  for (let n = 0; n < 3; n++) { const L = airLine(k, k.step, n); if (L.rings) await need(air.show(L.rings)); await need(playLine(s, L, false, true)); }
  tell(t.airDone); await need(air.home()); $('caption').hidden = true; store.save();
}
let cur = null;
/** A whole sentence, for a beginner too, unless too many of its letters still need the road: then only its small word (S is moved to it). */
function wholeOf(L, S) {
  if (!L.whole) return false; if (!L.small) return true; const l = [...S.text].filter((c) => c !== ' '); if (l.filter((c) => store.help(c).mode === 'guide').length <= l.length / 3) return true;
  const w = L.small[lang], i = S.text.toLowerCase().indexOf(w.toLowerCase()); S.from = i; S.to = i + w.length; S.word = S.text.slice(S.from, S.to); return false;
}
async function playLine(s, L, isLast, extra) {
  const k = store.k; $('bar').hidden = false; $('bShow').hidden = true; $('caption').hidden = true; pad.slots = []; cur = null;
  const q = typeof L.ask[lang] === 'string' ? L.ask[lang] : L.ask[lang][k.picks.trip || 'moon']; $('line').textContent = nb(q); setCue(''); say(q); acts.rest(1, { f: .42 }); resize(); if (L.bubble) acts.bubble(L.bubble.pic);
  let o = L.opts[0]; { const all = k.level === 'full'; snd.prep(all ? t.writeAll : t.writeWord, ...L.opts.map((x) => sentence(L, x, lang)[all ? 'text' : 'word'])); }
  if (L.opts.length > 1) { o = await need(ask((go) => { $('cards').replaceChildren(...L.opts.map((x) => el('button', { class: 'opt', on: () => go(x) }, (() => { const src = thumb(L.do, L.do === 'paint' ? L.on + ':' + x.v : x.v, k.picks, s.day); return src ? el('img', { src, alt: '' }) : el('i', { text: x.pic }); })(), x.n === undefined ? null : el('span', { class: 'num' }, String(x.n), el('i', { text: '•'.repeat(x.n) })), el('b', { text: x.s ? sentence(L, x, lang).text.replace(/\.$/, '') : x[lang] }), x.fresh && extra ? el('em', { text: t.fresh }) : null))); $('cards').hidden = false; })); $('cards').hidden = true; } else await need(Promise.all([W.wait(2.6), snd.said()]));
  const S = sentence(L, o, lang), full = k.level === 'full' || wholeOf(L, S), text = full ? S.text : S.word; cur = { S, full }; heard = S.text; snd.say((full ? t.writeAll : t.writeWord) + ' : ' + (full ? S.text : S.word)); $('bShow').hidden = false;
  // big letters first, a little smaller every day
  snd.quiet = true; pad.maxPx = s.px ? Math.max(52, s.px - (full ? 20 : 0)) : Math.max(58, (full ? 92 : 122) - (Math.min(s.day, 8) - 1) * (full ? 4 : 5)); pad.begin(text, (ch) => store.help(ch)); acts.magic.begin(L, o.v); showLine(); resize(); pad.frame(true); framePeek(.8); W.look.on = 1; W.look.x = -.2; W.look.y = .28;
  await need(new Promise((res) => { pad.on.done = res; })); store.k.texts.push({ d: dayKey(), day: s.day, am: s.am, text: S.text, w: text, ...(L.page ? { page: L.page } : {}) }); wrote.push(S.text); store.save();
  if (isLast && pad.slots.length > 1) { $('line').textContent = t.best; setCue(''); $('bShow').hidden = true; snd.say(t.best); await need(W.wait(.3)); pad.askPick(); await need(new Promise((res) => { pad.on.pick = res; })); }
  await need(W.wait(.35)); W.look.on = 0; await need(pad.cast(() => acts.magic.target())); await need(acts.magic.arrive()); acts.magic.end(); pad.end(); Object.assign(W.d.p, { turn: 0, nod: 0, jaw: 0, lid: 0 }); if (!acts.air.on) Object.assign(W.d.p, { fold: 1, flap: 0, squash: 0 }); $('bar').hidden = true; cur = null; const c = $('caption'); c.replaceChildren(S.text.slice(0, S.from), el('b', { text: S.word }), S.text.slice(S.to)); c.hidden = false; snd.quiet = false; snd.say(S.text);
  if (L.bubble) (k.finds ||= []).push({ w: S.word, pic: L.bubble.pic });
  else if (L.do === 'air') { (k.air ||= {})[o.v] = (k.air[o.v] || 0) + 1; if (L.key) k.picks[L.key] = o.v; } else if (L.do === 'build') k.picks.isle[o.v] = ''; else if (L.do === 'paint') k.picks.isle[L.on] = o.v; else k.picks[L.key || L.do] = o.v || true; if (/^(eat|feed)/.test(L.do)) k.picks.fed.push(o.v); if (L.do === 'trick') k.tricks[o.v] = (k.tricks[o.v] || 0) + 1; if (!extra) k.at++; // written is written, even if the child leaves now
  store.save(); await need(acts.A[L.do](o.v, L, { ...o, lvl: Math.min(3, k.tricks[o.v] || 1) })); if (L.do === 'trick') { tell(o.fresh ? t.learnt : k.tricks[o.v] === 3 ? t.mastered : t.better); await need(Promise.all([W.wait(1.9), snd.said()])); } if (L.bubble && lang === 'fr' && L.bubble.tale) { c.replaceChildren(L.bubble.tale); await need(snd.said(3)); snd.say(L.bubble.tale); await need(Promise.all([W.wait(2.6), snd.said(6)])); }
  store.save(); await need(W.wait(.4)); c.hidden = true;
}
/** The dragon looks over the top of the paper while the child writes. */
function framePeek(secs) { const top = $('bar').getBoundingClientRect().bottom, free = Math.max(70, pad.top - top), h = innerHeight, egg = W.egg.g.visible; if (acts.air.on) { acts.air.peek((top + free / 2) / h, free, h); return; } const tall = egg ? 2.9 : 2.3 * W.d.scale + .5, mid = egg ? 1.2 : 1.55 * W.d.scale + .1, D = Math.min(26, tall * h / (free * 2 * Math.tan(W.c.fov * Math.PI / 360))); const [x, z] = egg ? SPOT.nest : SPOT.home, y = (egg ? W.egg.g : W.d.g).position.y; W.view({ at: [x, y + mid, z], dist: D, exact: true, up: 1.1, turn: egg ? .1 : .3, f: (top + free / 2) / h }, secs); }
function showLine() {
  if (!cur || !pad.active) return; const { S, full } = cur, n = $('line'), at = pad.cur; n.replaceChildren(); let w = 0;
  [...S.text].forEach((ch, i) => { const mine = full || (i >= S.from && i < S.to); if (ch === ' ') { n.append(' '); return; } const c = mine ? 'todo' + (w === at ? ' now' : '') : ''; if (mine) w++; n.append(c ? el('span', { class: c, text: ch }) : ch); });
}
let cued = '';
function cueFor(s) { const g = store.k.g[s.ch]; if (s.help === 'guide' && (!g || g.n < 2)) { const c = cue(s.ch, lang); setCue(c || t.follow, cued !== pad.lineNo + s.ch && 'after'); cued = pad.lineNo + s.ch; } else setCue(s.help === 'guide' ? t.follow : s.help === 'fade' ? t.faded : t.memo); }

async function paper(s) {
  const p = s.paper[lang]; if (!W.away) acts.rest(1, { f: .3 }); snd.say(p);
  const r = await ask((go) => { const f = el('input', { type: 'file', accept: 'image/*', capture: 'environment', hidden: '' }); f.addEventListener('change', () => f.files[0] && go(f.files[0])); show(el('h2', { text: t.paper }), el('p', { class: 'tip', text: t.paperTip }), el('p', { text: p }), f, btn(t.paperDone, () => go('done')), btn(t.paperPhoto, () => f.click(), 'btn plain'), btn(t.paperSkip, () => go(null), 'btn text')); });
  hide(); if (r && r !== 'done') { try { await savePhoto({ id: store.k.id + '-' + Date.now(), player: store.k.id, t: Date.now(), d: dayKey(), label: p, src: await shrink(r), star: null }); toast(t.paperKept); } catch (e) { toast(t.photoFail); } }
  if (r) await need(acts.happy());
}
async function finish(s) {
  store.k.secs += Math.round(playSecs); store.finish(); await book.flush(); const end = store.k.step === WEEK.length; if (!s.am) { acts.rest(1, { f: .34 }); await need(Promise.race([acts.sleepNow() || W.wait(.1), W.wait(6)])); } else acts.rest(1, { f: .3 });
  const title = end ? t.over : s.am ? t.doneAm : t.donePm, text = end ? t.lastText : s.am ? t.doneAmText : t.donePmText; snd.say(title + ' ' + text); playing = false;
  show(el('h2', { text: title }), el('p', { text }), wrote.length ? el('p', { class: 'tip', text: t.wrote }) : null, el('ul', {}, [...new Set(wrote)].map((x) => el('li', { text: x }))), step() && store.ready(step()) ? btn(t.next, () => { hide(); start(); }) : null, btn(end ? t.overBtn : t.home, () => { hide(); goHome(); if (end) openBook(); }, step() && store.ready(step()) ? 'btn plain' : 'btn'));
}

// ---------------------------------------------------------------- the book: real strokes, sentences, paper pages
function panel(title, ...kids) { run++; $('home').hidden = true; $('pTitle').textContent = title; $('pBody').replaceChildren(...kids.flat().filter(Boolean)); $('panel').hidden = false; $('pBody').scrollTop = 0; }
const dateOf = (d, full) => (d === dayKey() && !full ? t.bookToday : new Date(d + 'T12:00').toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long', ...(full ? { year: 'numeric' } : {}) }));
async function openBook() {
  const k = store.k, days = await book.days(k.id), grid = el('div', { class: 'pages' }), makes = []; let photos = []; try { photos = await listPhotos(k.id); } catch (e) { /* storage blocked */ }
  for (const d of days) { const lines = await book.day(k.id, d), { mm, pages } = arrange(lines); pages.forEach((p, i) => { makes.push([whenOf(d, lines), () => pageFile(d, p, mm, lines, i, pages.length)]); const cv = el('canvas'); drawPage(cv, p, mm, { px: 360 }); grid.append(el('button', { class: 'pg', on: () => bigPage(d, p, mm, lines, i, pages.length) }, cv, dateOf(d) + (pages.length > 1 ? ` (${i + 1})` : ''))); }); }
  for (const p of photos) makes.push([new Date(p.t), () => sheetFile(p)]); for (const p of photos) grid.append(el('button', { class: 'pg', on: () => bigPhoto(p) }, el('img', { src: p.src, alt: p.label }), dateOf(p.d)));
  const tale = []; for (const x of k.texts) { const key = x.day + (x.am ? 'a' : 'p'); if (!tale.length || tale[tale.length - 1].key !== key) tale.push({ key, x, l: [] }); tale[tale.length - 1].l.push(x.text); }
  const tricks = Object.keys(k.tricks), size = k.picks.hatch ? el('div', { class: 'set' }, el('h3', { text: t.tall(tall(k.picks, 3)) }), tricks.length ? el('div', { class: 'finds' }, TRICKS.filter((x) => k.tricks[x.v]).map((x) => el('span', {}, el('img', { src: thumb('trick', x.v, k.picks, 7), alt: '' }), x[lang], el('small', { text: '★'.repeat(Math.min(3, k.tricks[x.v])) + '☆'.repeat(3 - Math.min(3, k.tricks[x.v])), 'aria-label': k.tricks[x.v] + '' })))) : null) : null;
  panel(t.book, size, tale.length ? el('div', { class: 'story' }, tale.map((m) => el('p', {}, el('b', { text: stepName(m.x) }), m.l.join(' ')))) : el('p', { text: t.bookEmpty }), k.finds && k.finds.length ? el('div', { class: 'set' }, el('h3', { text: t.finds + ' : ' + t.findsMore(k.finds.length) }), el('div', { class: 'finds' }, k.finds.map((f) => el('span', {}, el('i', { text: f.pic }), f.w)))) : null, makes.length ? el('div', { class: 'keep' }, (() => { const b = btn(t.keepAll, () => keepAll(makes.sort((x, y) => x[0] - y[0]).map((m) => m[1]), b)); return b; })(), el('small', { text: t.keepHint })) : null, grid);
}
async function share(f) { try { if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f] }); else download(f); } catch (e) { if (e.name !== 'AbortError') toast(t.shareFail); } }
async function pageFile(d, p, mm, lines, i, n) { const cv = document.createElement('canvas'); drawPage(cv, p, mm, { title: 'Dragoshi, ' + dateOf(d, true) }); return file(await jpegOf(cv), whenOf(d, lines), `dragoshi-${d}${n > 1 ? '-' + (i + 1) : ''}.jpg`); }
const sheetFile = async (p) => file(await (await fetch(p.src)).blob(), new Date(p.t), `dragoshi-${p.d}-feuille-${two(new Date(p.t).getHours())}${two(new Date(p.t).getMinutes())}${two(new Date(p.t).getSeconds())}.jpg`);
const two = (n) => String(n).padStart(2, '0'), keep = async (make) => { try { download(await make()); toast(t.kept); } catch (e) { toast(t.shareFail); } };
function bigPage(d, p, mm, lines, i, n) { const cv = el('canvas', { style: 'max-width:100%;max-height:56vh;box-shadow:0 2px 10px rgba(31,43,86,.25)' }), make = () => pageFile(d, p, mm, lines, i, n); drawPage(cv, p, mm, { title: 'Dragoshi, ' + dateOf(d, true) }); show(cv, btn(t.keep, () => keep(make)), btn(t.share, async () => share(await make()), 'btn plain'), btn(t.close, hide, 'btn plain')); }
function bigPhoto(p) { show(el('img', { src: p.src, alt: p.label, style: 'max-height:50vh' }), el('p', { class: 'tip', text: p.label }), btn(t.keep, () => keep(() => sheetFile(p))), btn(t.share, async () => share(await sheetFile(p)), 'btn plain'), btn(t.close, hide, 'btn plain'), btn(t.del, async () => { await deletePhoto(p.id); hide(); openBook(); }, 'btn text')); }
/** Every page, one file each, oldest first. The browser asks once if several files are all right. */
async function keepAll(makes, b) { b.disabled = true; let n = 0; for (const m of makes) { try { download(await m()); n++; b.textContent = `${n} / ${makes.length}`; } catch (e) { /* the others go on */ } await new Promise((r) => setTimeout(r, 450)); } b.disabled = false; b.textContent = t.keepAll; toast(t.keptAll(n), 4200); }

// ---------------------------------------------------------------- letter by letter, for the parents
async function openLetters() {
  const k = store.k, F = t.F, days = []; for (const d of (await book.days(k.id)).reverse()) days.push({ d, lines: await book.day(k.id, d) });
  const S = samples(days), short = (d) => (d === dayKey() ? t.bookToday : new Date(d + 'T12:00').toLocaleDateString(lang, { day: 'numeric', month: 'short' })), fig = (q, cap) => el('figure', {}, drawLetter(el('canvas'), q), el('figcaption', { text: cap }));
  const L = Object.keys(S).map((c) => ({ c, ...S[c], st: stateOf(k.g[c], store.known(c)) })).sort((a, b) => ORDER.indexOf(a.st) - ORDER.indexOf(b.st) || a.c.localeCompare(b.c)), need = L.filter((x) => x.st === 'help');
  panel(F.title, L.length ? el('p', { class: 'note', text: need.length ? F.need(need.map((x) => x.c).join(', ')) : F.fine }) : el('p', { text: F.empty }), el('div', { class: 'letters' }, L.map((x) => el('button', { class: 'lt ' + x.st, 'aria-label': x.c, on: () => show(el('h2', { text: F.all(x.c) }), el('div', { class: 'many' }, x.days.slice(-24).map((q) => fig(q, short(q.d)))), btn(t.close, hide, 'btn plain')) }, el('div', { class: 'pair' }, fig(x.first, F.first + ' ' + short(x.first.d)), fig(x.last, F.last + ' ' + short(x.last.d))), el('b', { text: F[x.st] }), el('small', { text: F.n(x.n) })))), el('p', { class: 'note', text: F.tip }), btn(t.parents, openParents, 'btn plain'));
}

// ---------------------------------------------------------------- parents
function openParents() {
  const P = t.P, k = store.k, s = store.s, set = (h, body, small) => el('div', { class: 'set' }, el('h3', { text: h }), body, small ? el('small', { text: small }) : null);
  const seg = (o, v, f, wrap) => el('div', { class: 'seg' + (wrap ? ' wrap' : '') }, o.map(([x, n]) => el('button', { class: x === v ? 'on' : '', 'aria-pressed': String(x === v), text: n, on: () => { f(x); store.save(); settings(); openParents(); } }))), yn = (v, f) => seg([[true, P.on], [false, P.off]], !!v, f);
  const known = Object.keys(k.g).filter((c) => store.known(c)).sort();
  panel(t.parents, el('p', { class: 'note', text: P.note }), btn(t.F.title, openLetters), set(P.level, seg([['word', P.word], ['full', P.full]], k.level, (v) => { k.level = v; })), set(P.hand, seg([['R', P.right], ['L', P.left]], k.hand, (v) => { k.hand = v; })), set(P.pen, yn(s.penOnly, (v) => { s.penOnly = v; }), P.penHint), set(P.voice, yn(s.voice, (v) => { s.voice = v; })), set(P.sound, yn(s.sound, (v) => { s.sound = v; })), set(P.music, yn(s.music, (v) => { s.music = v; }), P.credits), el('a', { class: 'note', href: 'https://github.com/mesnilgr/Dragoshi/blob/main/music/CREDITS.md', target: '_blank', rel: 'noopener', text: P.creditsLink }), set(P.lang, seg([['fr', 'Français'], ['en', 'English']], s.lang, (v) => { s.lang = v; s.langSet = true; })), set(P.letters, el('p', { text: known.length ? known.join('  ') : P.none })),
    set(P.free, yn(store.free, (v) => { store.free = s.free = v; }), P.freeHint), set(P.jump, seg([...WEEK, ...[14, 15, 16, 17].map(stepAt)].map((x, i) => [i, `${x.day} ${x.am ? '☀️' : '🌙'}`]), k.step, jump, true), P.jumpHint), btn(P.reset, () => show(el('p', { text: P.resetAsk }), btn(P.no, hide), btn(P.yes, async () => { store.reset(); try { await book.erase(k.id); await deletePlayerPhotos(k.id); } catch (e) { /* ignore */ } hide(); goHome(); }, 'btn plain')), 'btn plain'), el('p', { class: 'note', text: P.priv }));
}
function jump(i) { const k = store.k, P = {}; WEEK.slice(0, i).forEach((s) => s.lines.forEach((L) => { P[L.do] = k.picks[L.do] || L.opts[Math.floor(Math.random() * L.opts.length)].v || true; })); P.fed = Array(fedBefore(i)).fill(''); P.isle = (k.picks && k.picks.isle) || {}; if (i > 9 && !Object.keys(P.isle).length) P.isle.hut = ''; if (i > WEEK.length) P.back = true; k.tricks ||= {}; for (const m of [6, 8, 11]) if (m < i && Object.keys(k.tricks).length < [6, 8, 11].indexOf(m) + 1) { const x = TRICKS.find((y) => !k.tricks[y.v]); k.tricks[x.v] = 1; } Object.assign(k, { step: i, at: 0, picks: P, last: null }); }
function toast(text, ms = 2600) { const n = $('toast'); n.textContent = text; n.hidden = false; clearTimeout(toast.id); toast.id = setTimeout(() => { n.hidden = true; }, ms); }

boot();
/** For the tests: run(seconds) moves the game's clock forward quickly. */
window.Dragoshi = { snd, thumb: (...a) => thumb(...a), store, pad, W, acts, WEEK, book, get playing() { return playing; }, start, goHome, async run(secs, dt = 1 / 30) { window.__hold = true; for (let s = 0; s < secs; s += dt) { tick(dt, false); await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); } window.__hold = false; } };
