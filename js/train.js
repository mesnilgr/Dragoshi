// train.js — feeding and training: what the dragon can eat to grow, the tricks it can learn, and the numbers that say how many times.
// An order is always written: « Saute 3 fois. » A new number, another trick, and the same word does something else.
import { hash } from './words.js';

// ---------------------------------------------------------------- food: it grows by one apple at every meal
export const MENU = [ // v: the model in world.js; g: m or f
  ['citron', 'm', 'lemon', 'lemon'], ['kiwi', 'm', 'kiwi', 'kiwi'], ['radis', 'm', 'radish', 'radish'], ['melon', 'm', 'melon', 'melon'], ['pain', 'm', 'bread', 'bread'], ['fromage', 'm', 'cheese', 'cheese'], ['poisson', 'm', 'fish', 'fish'], ['gâteau', 'm', 'cake', 'cake'], ['maïs', 'm', 'corn', 'corn'],
  ['pomme', 'f', 'apple', 'apple'], ['banane', 'f', 'banana', 'banana'], ['prune', 'f', 'plum', 'plum'], ['fraise', 'f', 'strawberry', 'strawberry'], ['poire', 'f', 'pear', 'pear'], ['cerise', 'f', 'cherry', 'cherry'], ['carotte', 'f', 'carrot', 'carrot'], ['tomate', 'f', 'tomato', 'tomato'], ['noix', 'f', 'nut', 'nut'], ['glace', 'f', 'icecream', 'ice cream'], ['tarte', 'f', 'tart', 'tart'],
].map(([fr, g, v, en]) => ({ fr, g, v, en }));
/** Moments with a meal: 3 am, 3 pm, 4 am, 5 am, 6 am, 6 pm, 7 am. The others bring a word in a bubble. */
export const MEALS = [4, 5, 6, 8, 10, 11, 12], FEED = { 6: ['Il se réveille avec une faim de dragon ! Que mange-t-il pour grandir ?', 'It wakes up as hungry as a dragon! What does it eat to grow?'], 10: ['C’est l’heure du repas. Que mange-t-il pour grandir ?', 'It is time to eat. What does it eat to grow?'], 12: ['Aujourd’hui, il lui faut des forces ! Que mange-t-il ?', 'Today it needs strength! What does it eat?'] };
export const APPLES = 8, fedBefore = (step) => MEALS.filter((m) => m < step).length;
/** How tall it is, in apples. */
export const tall = (picks, day) => APPLES + Math.min(MEALS.length + 13, picks.fed ? picks.fed.length : fedBefore((day - 1) * 2));
export function feedLine(i, kid) {
  const n = kid.id + i, g = hash(n + 'g') < .5 ? 'm' : 'f', eaten = ((kid.picks && kid.picks.fed) || []).slice(-8), all = MENU.filter((x) => x.g === g), list = all.filter((x) => !eaten.includes(x.v));
  const opts = (list.length < 3 ? all : list).map((x) => [hash(n + x.v), x]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(([, x]) => ({ v: x.v, pic: '', fr: x.fr, en: x.en })), say = [['Il mange {a} {w}.', 'It eats the {w}.'], ['Il avale {a} {w}.', 'It gulps the {w}.'], ['Donne-lui {a} {w}.', 'Give it the {w}.']][Math.floor(hash(n + 's') * 3)];
  return { do: 'feed', fr: say[0].replace('{a}', g === 'm' ? 'un' : 'une'), en: say[1], opts, ask: { fr: (FEED[i] || FEED[10])[0], en: (FEED[i] || FEED[10])[1] } };
}

// ---------------------------------------------------------------- tricks
const t = (v, fr, en, o = {}) => ({ v, fr, en, ...o });
export const TRICKS = [t('jump', 'Saute', 'Jump'), t('spin', 'Tourne', 'Spin'), t('dance', 'Danse', 'Dance'), t('bow', 'Salue', 'Bow'), t('roll', 'Roule', 'Roll'), t('sing', 'Chante', 'Sing'), t('roar', 'Rugis', 'Roar'), t('stomp', 'Tape', 'Stomp'), t('wink', 'Cligne', 'Blink'), t('ring', 'Fais', 'Make', { tail: ['ronds', 'rings', 'ring'] }), t('fly', 'Décolle', 'Take off', { wings: true })];
/** Three numbers for a child: those written the least come first, and they change every time. */
export function digits(kid, salt) { return [...'0123456789'].map((d) => [((kid.g || {})[d] || { n: 0 }).n + hash(kid.id + salt + d) * 1.5, +d]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); }
export function order(tr, n) {
  const [fr, en, en1] = tr.tail || ['fois', 'times', 'time']; if (n === undefined) return { v: tr.v, pic: '', fr: tr.fr, en: tr.en, s: { fr: '{w} !', en: '{w}!' } };
  return { v: tr.v, n, pic: '', fr: `${tr.fr} ${n}`, en: `${tr.en} ${n}`, s: { fr: `{w} ${n < 2 && tr.tail ? fr.slice(0, -1) : fr}.`, en: `{w} ${n === 1 ? en1 : en}.` } };
}
/** An order to write. free: in the free time, known tricks come back along with a new one. */
export function orderLine(kid, i, { free = 0, plain = false } = {}) {
  const P = kid.picks || {}, known = kid.tricks || {}, salt = `${i}-${free}-${Object.values(known).join('')}`, mix = (L) => L.map((x) => [hash(kid.id + salt + x.v), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), can = TRICKS.filter((x) => !x.wings || P.openWings);
  const old = mix(can.filter((x) => known[x.v])), fresh = mix(can.filter((x) => !known[x.v])); let list = plain ? TRICKS.slice(0, 3) : free ? [...old.slice(0, 2), ...fresh, ...old.slice(2)].slice(0, 3) : [...fresh, ...old].slice(0, 3);
  const nb = digits(kid, salt), take = (k, fresh) => nb.splice(nb.findIndex((n) => n > 1 || (!fresh && k === 0)), 1)[0]; // a new trick is done several times; 0 and 1 are for jokes
  return { do: 'trick', fr: '{w} !', en: '{w}!', opts: list.map((x, k) => ({ ...order(x, plain ? undefined : take(k, !known[x.v])), fresh: !known[x.v] })), ask: free ? { fr: 'Quel ordre lui donnes-tu ?', en: 'Which order do you give?' } : plain ? { fr: 'Il apprend à obéir à ce que tu écris. Donne-lui un ordre !', en: 'It learns to obey what you write. Give it an order!' } : { fr: 'Il veut apprendre un nouveau tour. Combien de fois doit-il le faire ?', en: 'It wants to learn a new trick. How many times should it do it?' } };
}
