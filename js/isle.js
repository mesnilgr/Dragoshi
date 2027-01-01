// isle.js — what the child can build on the island by writing it, and the days that follow the first week.
// « Il y a un pont. » builds it for good, « Le pont est rouge. » paints it, « Il passe sur le pont. » makes the dragon use it: three sentences, three effects.
import { hash, wordFor, wordLine } from './words.js';
import { feedLine, orderLine } from './train.js';

// v: the model in build.js; at: its place (x, z); r: the grass kept clear around it; use: what the dragon does with it; bed: it can sleep there
const b = (v, fr, g, en, at, r, useFr, useEn, o = {}) => ({ v, fr, g, en, at, r, use: { fr: useFr, en: useEn }, ...o });
export const BUILD = [
  b('hut', 'cabane', 'f', 'hut', [-6.5, -.9], 1.7, 'Il entre dans la {w}.', 'It goes into the {w}.', { bed: true }),
  b('tent', 'tente', 'f', 'tent', [-7.0, 3.3], 1.5, 'Il se cache dans la {w}.', 'It hides in the {w}.', { bed: true }),
  b('igloo', 'igloo', 'm', 'igloo', [8.3, -1.3], 1.7, 'Il rentre dans son {w}.', 'It goes into its {w}.', { bed: true }),
  b('bridge', 'pont', 'm', 'bridge', [4.9, -.35], 0, 'Il passe sur le {w}.', 'It walks over the {w}.'),
  b('well', 'puits', 'm', 'well', [-1.6, -6.4], .9, 'Il boit au {w}.', 'It drinks at the {w}.'),
  b('mill', 'moulin', 'm', 'mill', [1.0, -8.6], 1.5, 'Il souffle sur le {w}.', 'It blows on the {w}.'),
  b('light', 'phare', 'm', 'lighthouse', [9.4, -6.9], 1.4, 'Il allume le {w}.', 'It lights the {w}.'),
  b('bench', 'banc', 'm', 'bench', [-.9, -2.6], .9, 'Il se repose sur le {w}.', 'It rests on the {w}.'),
  b('swing', 'balançoire', 'f', 'swing', [-5.3, 6.3], 1.1, 'Il joue sur la {w}.', 'It plays on the {w}.'),
  b('slide', 'toboggan', 'm', 'slide', [7.1, 4.9], 1.5, 'Il glisse du {w}.', 'It slides down the {w}.'),
  b('castle', 'château', 'm', 'castle', [-9.0, -6.6], 2.0, 'Il garde le {w}.', 'It guards the {w}.'),
  b('boat', 'bateau', 'm', 'boat', [-5.2, -19], 0, 'Il part en {w}.', 'It sails on the {w}.'),
];
export const byName = (v) => BUILD.find((x) => x.v === v);
const PAINT = [['blue', 'bleu', 'bleue', 'blue'], ['red', 'rouge', 'rouge', 'red'], ['green', 'vert', 'verte', 'green'], ['yellow', 'jaune', 'jaune', 'yellow'], ['orange', 'orange', 'orange', 'orange'], ['violet', 'violet', 'violette', 'purple'], ['pink', 'rose', 'rose', 'pink']];
const mix = (L, salt, k = (x) => x.v) => L.map((x) => [hash(salt + k(x)), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]), built = (kid) => (kid.picks && kid.picks.isle) || {};
export { built };
const art = (x, L) => (L[2] && /^[aeiouéâ]/.test(x.fr) ? L[2] : x.g === 'm' ? L[0] : L[1]);

/** Something new for the island, three to choose from; null once everything stands. */
export function buildLine(kid, i, { free = 0, bed = false } = {}) {
  const have = built(kid), rest = BUILD.filter((x) => !(x.v in have) && (!bed || x.bed)); if (!rest.length) return null; const salt = `${kid.id}b${i}-${free}`, say = [['Il y a', 'There is'], ['Voici', 'Here is'], ['Il construit', 'It builds']][Math.floor(hash(salt) * 3)];
  const opts = mix(rest, salt).slice(0, 3).map((x) => ({ v: x.v, pic: '', fr: x.fr, en: x.en, s: { fr: `${say[0]} ${art(x, ['un', 'une'])} {w}.`, en: `${say[1]} ${/^[aeiou]/.test(x.en) ? 'an' : 'a'} {w}.` } }));
  return { do: 'build', fr: opts[0].s.fr, en: opts[0].s.en, opts, ask: bed ? { fr: 'Il lui faut un abri pour la nuit. Que construit-on ?', en: 'It needs a shelter for the night. What shall we build?' } : { fr: 'Ce que tu écris se construit, et reste sur l’île. Que bâtit-on ?', en: 'What you write gets built, and stays on the island. What shall we build?' } };
}
/** Another colour for something that stands already. */
export function paintLine(kid, i, free = 0, only = null) {
  const have = built(kid), salt = `${kid.id}p${i}-${free}`, x = mix(BUILD.filter((q) => q.v in have && (!only || q.v === only)), salt)[0]; if (!x) return null; const le = art(x, ['Le ', 'La ', 'L\'']);
  return { do: 'paint', on: x.v, fr: `${le}${x.fr} est {w}.`, en: `The ${x.en} is {w}.`, opts: mix(PAINT.filter((c) => c[0] !== have[x.v]), salt, (c) => c[0]).slice(0, 3).map(([v, m, f, en]) => ({ v, pic: '', fr: x.g === 'm' ? m : f, en })), ask: { fr: `De quelle couleur ${art(x, ['sera le ', 'sera la ', 'sera l’'])}${x.fr} ?`, en: `What colour will the ${x.en} be?` } };
}
const one = (x, s, ask, act) => ({ do: act, on: x.v, fr: s.fr, en: s.en, opts: [{ v: x.v, pic: '', fr: x.fr, en: x.en }], ask });
export function useLine(kid, i, free = 0) { const have = built(kid), x = mix(BUILD.filter((q) => q.v in have), `${kid.id}u${i}-${free}`)[0]; return x ? one(x, x.use, { fr: 'Il se promène sur son île. Oh, que fait-il ?', en: 'It walks around its island. Oh, what is it doing?' }, 'use') : null; }
export function bedLine(kid, i) { const have = built(kid), x = mix(BUILD.filter((q) => q.bed && q.v in have), `${kid.id}n${i}`)[0]; return x ? one(x, { fr: `Il dort dans ${art(x, ['le ', 'la ', 'l\''])}{w}.`, en: 'It sleeps in the {w}.' }, { fr: 'Ses yeux se ferment. Où va-t-il dormir cette nuit ?', en: 'Its eyes are closing. Where will it sleep tonight?' }, 'bed') : { do: 'sleep', fr: 'Il fait {w}.', en: 'It goes to {w}.', opts: [{ v: '', pic: '', fr: 'dodo', en: 'sleep' }], ask: { fr: 'Ses yeux se ferment…', en: 'Its eyes are closing…' } }; }

// ---------------------------------------------------------------- after the first week: as many days as the child likes
const AM = [['Le chantier', 'The building site'], ['Une idée pour l’île', 'An idea for the island'], ['On construit !', 'Let’s build!'], ['L’île s’agrandit', 'The island gets bigger']], PM = [['Les couleurs du soir', 'Evening colours'], ['L’île s’endort', 'The island falls asleep'], ['Un soir tranquille', 'A quiet evening']];
const PAPER = [['Dessine ton île, et écris le nom d’une construction.', 'Draw your island, and write the name of one building.'], ['Écris « Entrée » sur une petite feuille : c’est le panneau de ta cabane.', 'Write “Welcome” on a small paper: it is the sign of your hut.'], ['Écris trois mots de ta journée, l’un sous l’autre.', 'Write three words from your day, one under the other.'], ['Invente une construction. Dessine-la, et écris son nom en grand.', 'Invent a building. Draw it, and write its name in big letters.'], ['Écris un ordre avec un chiffre, et demande à quelqu’un de le faire !', 'Write an order with a number, and ask someone to do it!']];
export function islandStep(i) {
  const day = Math.floor(i / 2) + 1, am = i % 2 === 0, n = day - 8, P = PAPER[n % 5], T = am ? (n ? AM[(n - 1) % 4] : ['Il est revenu !', 'It is back!']) : PM[n % 3];
  return { day, am, back: i === 14, title: { fr: T[0], en: T[1] }, lines: [], ...(am ? {} : { paper: { fr: P[0], en: P[1] } }) };
}
export function islandLines(i, kid, lang, drawable) {
  const s = islandStep(i), bubble = (dream) => wordLine(wordFor(kid, i, s.day, lang, drawable, !dream), dream), last = s.day % 2;
  if (s.am) return [feedLine(i, kid), buildLine(kid, i) || bubble(false), (last && useLine(kid, i)) || orderLine(kid, i)];
  return [bubble(true), paintLine(kid, i) || orderLine(kid, i), bedLine(kid, i)];
}
