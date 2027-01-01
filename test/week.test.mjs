// The week, the save and the help: what must always stay true.
import { WORDS } from '../js/words.js';
import { WEEK, sentence, lookOf, linesOf } from '../js/week.js';
import { hasGlyph } from '../js/letters.js';
import { Store, KEY, dayOf } from '../js/store.js';
import { cue } from '../js/cues.js';
import { T } from '../js/i18n.js';
import { MENU, MEALS, TRICKS, tall, order, orderLine, digits } from '../js/train.js';
import fs from 'fs';
let bad = 0; const ok = (n, c, i = '') => { if (!c) { bad++; console.log('BAD', n, i); } };
ok('14 moments', WEEK.length === 14); WEEK.forEach((s, i) => ok('order', s.day === Math.floor(i / 2) + 1 && s.am === !(i % 2), i));
const acts = fs.readFileSync(new URL('../js/actions.js', import.meta.url), 'utf8'), seen = new Set();
for (const lang of ['fr', 'en']) {
  const uses = {};
  for (const s of WEEK) { ok('title', s.title[lang]); ok('paper every evening', s.am || (s.paper && s.paper[lang])); for (const L of s.lines) { seen.add(L.do); ok('ask', typeof L.ask[lang] === 'string' || ['moon', 'sea', 'mountain'].every((k) => L.ask[lang][k]), L.do); ok('one place for the word', L[lang].split('{w}').length === 2, L[lang]);
    for (const o of [...L.opts, ...(L.opts.more || [])]) { const S = sentence(L, o, lang); for (const c of S.text) { ok('can be written', hasGlyph(c), S.text + ' -> ' + c); if (c !== ' ') ok('has words for the move', cue(c, lang), c); } ok('word place', S.text.slice(S.from, S.to) === S.word); ok('no cursive ligature', !/[œæ]/i.test(S.text), S.text); (uses[S.word.toLowerCase()] ||= new Set()).add(L.do); } } }
  // a word seen more than once never keeps one single action
  const count = {}; WEEK.forEach((s) => s.lines.forEach((L) => L.opts.forEach((o) => { const w = o[lang].toLowerCase(); count[w] = (count[w] || 0) + 1; }))); for (const w in count) if (count[w] > 1) ok('a word is not one action', uses[w].size > 1, w);
}
for (const a of seen) ok('the action exists', new RegExp(`\\bA\\.${a} = `).test(acts), a);
const keys = (o) => Object.keys(o).map((k) => (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) ? k + '{' + keys(o[k]) + '}' : k)).join(); ok('same screens in both languages', keys(T.fr) === keys(T.en));
ok('it keeps growing', [3, 4, 5, 6, 7].every((d) => d === 3 || lookOf({}, d).scale > lookOf({}, d - 1).scale));
// the save
const box = () => { const m = {}; return { m, getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; }, B = box(); B.m['crayon-dor.save.v1'] = 'x'; const st = new Store(B); st.save(); ok('own name only', KEY.startsWith('dragoshi') && B.m['crayon-dor.save.v1'] === 'x');
ok('a broken save is no trouble', !!new Store({ getItem: () => '{oops', setItem() {} }).k.id);
for (const f of ['ink.js', 'photos.js', 'store.js']) ok('no foreign storage', !/'crayon-dor/.test(fs.readFileSync(new URL('../js/' + f, import.meta.url), 'utf8')), f);
// help fades after two good tries, and comes back when it gets stuck
const t0 = new Date(2027, 0, 4, 9).getTime(), DAY = 864e5; ok('starts with the road', st.help('a').mode === 'guide' && st.help('a').demo); st.wrote('a', 'guide', true, .9); ok('still the road', st.help('a').mode === 'guide'); st.wrote('a', 'guide', true, .9); ok('pale road', st.help('a').mode === 'fade'); st.wrote('a', 'fade', true, .9); st.wrote('a', 'fade', true, .9); ok('memory', st.help('a').mode === 'memo'); st.wrote('a', 'guide', false, .5); ok('help comes back', st.help('a').mode === 'fade'); st.wrote('a', 'fade', true, .9); st.wrote('a', 'fade', true, .9);
for (const d of [0, 0, 1]) st.wrote('a', 'memo', true, .9, t0 + d * DAY); ok('two days are not enough', !st.known('a')); st.wrote('a', 'memo', true, .9, t0 + 2 * DAY); ok('three days: known', st.known('a'));
// when the next moment opens
ok('first moment: at once', st.ready(WEEK[0], t0)); st.finish(t0); ok('evening: not at 10', !st.ready(WEEK[1], t0 + 36e5)); ok('evening: at 17', st.ready(WEEK[1], t0 + 8 * 36e5)); ok('evening missed: next morning is fine', st.ready(WEEK[1], t0 + DAY)); st.finish(t0 + 9 * 36e5); ok('no morning the same evening', !st.ready(WEEK[2], t0 + 11 * 36e5)); ok('morning after the night', st.ready(WEEK[2], t0 + 22 * 36e5)); ok('a week away: nothing lost', st.ready(WEEK[2], t0 + 9 * DAY) && st.k.step === 2); ok('the day turns at 4', dayOf(new Date(2027, 0, 5, 2).getTime()) === dayOf(t0));
// variety: every child and every week get other words, resumed the same, all writable
{ const all = new Set(), A = { id: 'kA', g: {}, finds: [] }; for (let w = 0; w < 6; w++) for (let i = 0; i < 14; i++) { const k = { ...A, id: 'kA' + w }, L = linesOf(i, k, 'fr'), M = linesOf(i, k, 'fr'); ok('resumed the same', JSON.stringify(L) === JSON.stringify(M), i); ok('one line more, or the lesson', L.length === WEEK[i].lines.length + 1); const b = L.find((x) => x.bubble); ok('a meal, a lesson or a bubble', !!b !== L.some((x) => x.do === 'feed' || (x.do === 'trick' && i !== 6)), i); ok('every meal day feeds it', MEALS.includes(i) === L.some((x) => /^(eat|feed)/.test(x.do)), i); if (b) { ok('new word', !all.has(b.opts[0].fr), b.opts[0].fr); all.add(b.opts[0].fr); A.finds.push({ w: b.opts[0].fr }); } for (const l of L) { ok('three choices at most, all different', l.opts.length <= 3 && new Set(l.opts.map((x) => x.v)).size === l.opts.length); for (const o of l.opts) for (const c of sentence(l, o, 'fr').text) ok('can be written', hasGlyph(c) && (c === ' ' || cue(c, 'fr')), c); } } console.log(all.size + ' words in six weeks:', [...all].slice(0, 20).join(' ')); }
// growing and training
{ const world = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8'), thumbs = fs.readFileSync(new URL('../js/thumbs.js', import.meta.url), 'utf8'); for (const m of MENU) { ok('food exists', new RegExp(`^  ${m.v}: \\(`, 'm').test(world), m.v); for (const c of m.fr + m.en) ok('food can be written', c === ' ' || (hasGlyph(c) && cue(c, 'fr')), m.fr); }
  for (const tr of TRICKS) { ok('the trick exists', new RegExp(`^    ${tr.v}: async`, 'm').test(acts), tr.v); ok('its picture too', tr.v === 'dance' || thumbs.includes(`v === '${tr.v}'`), tr.v); for (const n of [undefined, 0, 1, 2, 9]) for (const l of ['fr', 'en']) { const S = sentence({}, order(tr, n), l); ok('the order can be written', S.text.slice(S.from, S.to) === S.word && [...S.text].every((c) => c === ' ' || (hasGlyph(c) && cue(c, l))), S.text); } }
  ok('each meal: one apple more', [0, 1, 2, 7].map((n) => tall({ fed: Array(n).fill('') }, 3)).join() === '8,9,10,15'); ok('eating makes it bigger, never smaller', lookOf({ fed: ['a', 'b'] }, 4).scale > lookOf({ fed: ['a'] }, 4).scale && lookOf({ fed: ['a', 'b'] }, 4).scale === lookOf({ fed: ['a', 'b'] }, 6).scale);
  const k = { id: 'kT', g: {}, picks: {}, tricks: {} }; ok('the first order has no number', orderLine(k, 6, { plain: true }).opts.every((o) => o.n === undefined)); k.tricks = { jump: 1, spin: 2 }; const f = orderLine(k, 8, { free: 1 }); ok('free time: known tricks come back with a new one', f.opts.filter((o) => !o.fresh).length === 2 && f.opts.length === 3); ok('no wings, no flight', !orderLine(k, 8).opts.some((o) => o.v === 'fly')); ok('a new trick is done several times', orderLine(k, 11).opts.every((o) => o.n > 1)); ok('three different numbers', new Set(f.opts.map((o) => o.n)).size === 3);
  const used = new Set(); for (let r = 0; r < 12; r++) { const d = digits(k, 'r' + r)[0]; used.add(d); (k.g[d] ||= { n: 0 }).n++; } ok('every number has its turn', used.size >= 8, [...used]); }
for (const w of WORDS) { ok('word', w.fr && w.pic && /[mf]/.test(w.g) && /[amo]/.test(w.kind), w.fr); for (const l of ['fr', 'en']) if (w[l]) for (const c of w[l]) ok('glyph', hasGlyph(c), w[l]); }
ok('French first', new Store(box()).s.lang === 'fr'); { const B2 = box(); B2.m[KEY] = JSON.stringify({ v: 1, lang: 'en', kids: [{ id: 'k' }] }); ok('back to French', new Store(B2).s.lang === 'fr'); B2.m[KEY] = JSON.stringify({ v: 1, lang: 'en', langSet: true, kids: [{ id: 'k' }] }); ok('a chosen language stays', new Store(B2).s.lang === 'en'); }
for (const f of fs.readFileSync(new URL('../js/main.js', import.meta.url), 'utf8').match(/const MUSIC = .*/)[0].match(/'[a-z]+\d?'/g)) ok('music is there and credited', fs.existsSync(new URL('../music/' + f.slice(1, -1) + '.mp3', import.meta.url)) && fs.readFileSync(new URL('../music/CREDITS.md', import.meta.url), 'utf8').includes(f.slice(1, -1) + '.mp3'), f);
console.log(bad ? bad + ' FAILED' : 'week OK'); process.exit(bad ? 1 : 0);
