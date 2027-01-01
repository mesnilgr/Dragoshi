// phrases.mjs — every sentence the game can say aloud, so that it can be recorded: node tools/phrases.mjs [fr|en]
import { T } from '../js/i18n.js';
import { WEEK, sentence } from '../js/week.js';
import { MORE } from '../js/month.js';
import { WORDS, wordLine } from '../js/words.js';
import { BUILD, buildLine, paintLine, useLine, bedLine, islandStep } from '../js/isle.js';
import { MENU, FEED, feedLine, TRICKS, order, orderLine } from '../js/train.js';
import { MOVES, airLine } from '../js/flight.js';
import { CUES } from '../js/cues.js';
import { sentences, keyOf } from '../js/voice.js';
export function phrases(lang = 'fr') {
  const out = new Set(), t = T[lang], j = lang === 'fr' ? 0 : 1, have = new Set(), add = (x) => { if (!x) return; for (const p of sentences(x)) { const k = keyOf(p); if (!have.has(k)) { have.add(k); out.add(p); } } }, line = (L) => { const q = L.ask && L.ask[lang]; if (q) typeof q === 'string' ? add(q) : Object.values(q).forEach(add); for (const o of L.opts) { add(sentence(L, o, lang).text); add(o[lang]); for (const m of L.opts.more || []) { add(sentence(L, m, lang).text); add(m[lang]); } } };
  [t.writeWord, t.writeAll, t.follow, t.faded, t.memo, ...Object.values(t.hint), ...t.praise, t.best, t.free, t.freeEgg, t.ballTip, t.sleepy, t.rest, t.learnt, t.better, t.mastered, t.takePen, ...t.tips].forEach(add);
  for (const [a, b] of [[t.doneAm, t.doneAmText], [t.donePm, t.donePmText], [t.over, t.lastText]]) { add(a); add(b); }
  for (let n = 9; n <= 28; n++) add(t.grew(n)); for (let n = 0; n < 10; n++) add(String(n)); for (const c of Object.values(CUES)) add(c[j]);
  for (const s of WEEK) { add(s.title[lang].replace(/([^.!?…])$/, '$1.')); if (s.paper) add(s.paper[lang]); s.lines.forEach(line); }
  for (const s of MORE) { add(s.title[lang].replace(/([^.!?…])$/, '$1.')); if (s.paper) add(s.paper[lang]); for (const L of s.lines) if (!L.auto) { line(L); if (L.small) add(L.small[lang]); } }
  for (let i = 14; i < 80; i++) { const s = islandStep(i); add(s.title[lang].replace(/([^.!?…])$/, '$1.')); if (s.paper) add(s.paper[lang]); }
  for (const w of WORDS) if (w[lang]) { line(wordLine(w, true)); line(wordLine(w, false)); if (lang === 'fr') add(w.tale); }
  for (const f of Object.values(FEED)) add(f[j]);
  for (const tr of TRICKS) { line({ opts: [order(tr)] }); for (let n = 0; n < 10; n++) line({ opts: [order(tr, n)] }); }
  const all = {}; for (const b of BUILD) all[b.v] = '';
  // every way the island builds its sentences, tried with many children
  for (let c = 0; c < 400; c++) { const k = { id: 'k' + c, g: {}, tricks: {}, picks: { fed: [], isle: {} } }; line(feedLine(6 + c % 9, k)); line(buildLine(k, c)); line(buildLine(k, c, { bed: true })); for (const b of BUILD) { k.picks.isle = { [b.v]: '' }; line(paintLine(k, c)); if (c < 2) { line(useLine(k, c)); line(bedLine(k, c)); } } line(orderLine(k, c)); line(orderLine(k, c, { free: 1 })); line(orderLine(k, c, { plain: true })); }
  line({ opts: MOVES.map((m) => ({ v: m.v, fr: m.w.fr, en: m.w.en, s: m.s })) }); for (let r = 0; r < 3; r++) line(airLine({ id: 'k' }, 0, r)); add(t.airCome); add(t.airDone);
  line(bedLine({ id: 'k', g: {}, picks: { isle: {} } }, 0));
  return [...out];
}
if (process.argv[1].endsWith('phrases.mjs')) { const L = phrases(process.argv[2] || 'fr'); if (process.argv[3]) console.log(L.join('\n')); console.log(L.length, 'phrases,', L.join('').length, 'characters'); }
