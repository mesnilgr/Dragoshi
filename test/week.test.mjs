// The week, the save and the help: what must always stay true.
import { WEEK, sentence, lookOf } from '../js/week.js';
import { hasGlyph } from '../js/letters.js';
import { Store, KEY, dayOf } from '../js/store.js';
import { cue } from '../js/cues.js';
import { T } from '../js/i18n.js';
import fs from 'fs';
let bad = 0; const ok = (n, c, i = '') => { if (!c) { bad++; console.log('BAD', n, i); } };
ok('14 moments', WEEK.length === 14); WEEK.forEach((s, i) => ok('order', s.day === Math.floor(i / 2) + 1 && s.am === !(i % 2), i));
const acts = fs.readFileSync(new URL('../js/actions.js', import.meta.url), 'utf8'), seen = new Set();
for (const lang of ['fr', 'en']) {
  const uses = {};
  for (const s of WEEK) { ok('title', s.title[lang]); ok('paper every evening', s.am || (s.paper && s.paper[lang])); for (const L of s.lines) { seen.add(L.do); ok('ask', typeof L.ask[lang] === 'string' || ['moon', 'sea', 'mountain'].every((k) => L.ask[lang][k]), L.do); ok('one place for the word', L[lang].split('{w}').length === 2, L[lang]);
    for (const o of L.opts) { const S = sentence(L, o, lang); for (const c of S.text) { ok('can be written', hasGlyph(c), S.text + ' -> ' + c); if (c !== ' ') ok('has words for the move', cue(c, lang), c); } ok('word place', S.text.slice(S.from, S.to) === S.word); ok('no cursive ligature', !/[œæ]/i.test(S.text), S.text); (uses[S.word.toLowerCase()] ||= new Set()).add(L.do); } } }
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
console.log(bad ? bad + ' FAILED' : 'week OK'); process.exit(bad ? 1 : 0);
