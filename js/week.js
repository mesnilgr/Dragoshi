// week.js — the first week: what is written, morning and evening, and what each sentence makes happen.
// {w} is the word a beginner writes; a bigger child writes the whole sentence. do: the action in actions.js.
// A word never keeps one single effect: it is always the whole sentence that decides.
import { hash, wordFor, wordLine } from './words.js';
import { islandStep, islandLines, buildLine, paintLine, useLine, bedLine, built } from './isle.js';
import { MORE } from './month.js';
import { pictureOf } from './pictures.js';
import { FEED, feedLine, orderLine, tall, MEALS, APPLES } from './train.js';
const o = (v, pic, fr, en) => ({ v, pic, fr, en }), one = (fr, en, ...more) => Object.assign([o('', '', fr, en)], { more: more.map(([f, e]) => o('', '', f, e || en)) });
const L = (act, fr, en, opts, askFr, askEn) => ({ do: act, fr, en, opts, ask: { fr: askFr, en: askEn } });
const COLORS = [o('blue', '🔵', 'bleu', 'blue'), o('red', '🔴', 'rouge', 'red'), o('green', '🟢', 'vert', 'green'), o('yellow', '🟡', 'jaune', 'yellow'), o('orange', '🟠', 'orange', 'orange'), o('violet', '🟣', 'violet', 'purple'), o('pink', '🌸', 'rose', 'pink')];

export const WEEK = [
  // ------------------------------------------------------------ day 1
  { day: 1, am: true, title: { fr: 'Un œuf sur l’île', en: 'An egg on the island' }, lines: [
    L('eggColor', 'Il est {w}.', 'It is {w}.', COLORS, 'Oh, un œuf ! De quelle couleur est-il ?', 'Oh, an egg! What colour is it?'),
    L('sunRise', 'Le soleil {w}.', 'The sun {w}.', one('brille', 'shines', ['monte', 'rises'], ['chauffe', 'glows']), 'Il a un peu froid. Réchauffe-le !', 'It is a bit cold. Warm it up!'),
    L('eggWobble', 'Il {w}.', 'It {w}.', one('bouge', 'moves', ['remue', 'wiggles'], ['tremble', 'shakes']), 'Chut… Regarde bien l’œuf.', 'Shh… Watch the egg.')] },
  { day: 1, am: false, title: { fr: 'Un nid pour la nuit', en: 'A nest for the night' }, lines: [
    L('nest', 'Un lit de {w}.', 'A bed of {w}.', [o('moss', '🌿', 'mousse', 'moss'), o('straw', '🌾', 'paille', 'straw'), o('roses', '🌹', 'roses', 'roses'), o('leaves', '🍃', 'feuilles', 'leaves'), o('feathers', '🪶', 'plumes', 'feathers')], 'Il lui faut un lit bien doux. Un lit de quoi ?', 'It needs a soft bed. A bed of what?'),
    L('moonRise', 'La {w} se lève.', 'The {w} comes up.', one('lune', 'moon'), 'C’est le soir. Qui arrive dans le ciel ?', 'It is evening. Who is coming up in the sky?')],
    paper: { fr: 'Écris « dodo » trois fois sur ta feuille : en grand, en moyen, en petit.', en: 'Write “sleep” three times on your paper: big, medium, small.' } },
  // ------------------------------------------------------------ day 2
  { day: 2, am: true, title: { fr: 'Ça cogne !', en: 'Knock knock!' }, lines: [
    L('eggPlay', 'Il {w}.', 'It {w}.', [o('roll', '🌀', 'roule', 'rolls'), o('jump', '⬆️', 'saute', 'jumps'), o('dance', '🎵', 'danse', 'dances'), o('spin', '🌀', 'tourne', 'spins')], 'L’œuf est réveillé. Que fait-il ?', 'The egg is awake. What does it do?'),
    L('knock', '{w} toc toc.', '{w} knock knock.', one('Toc', 'Knock'), 'Frappe à la coquille. Il y a quelqu’un ?', 'Knock on the shell. Is anyone there?'),
    L('crack', 'Il tape {w}.', 'It taps {w}.', one('fort', 'hard'), 'Il veut sortir ! Comment tape-t-il ?', 'It wants to come out! How does it tap?')] },
  { day: 2, am: false, title: { fr: 'La berceuse', en: 'The lullaby' }, lines: [
    L('sing', 'Je {w} pour lui.', 'I {w} for it.', one('chante', 'sing', ['siffle', 'hum']), 'Il s’agite trop. Calme-le doucement.', 'It is too excited. Calm it down gently.'),
    L('moonSmile', 'La lune {w}.', 'The moon {w}.', one('sourit', 'smiles', ['rit', 'laughs']), 'Quelqu’un écoute, là-haut…', 'Someone is listening, up there…')],
    paper: { fr: 'Écris « Viens ! » sur une petite feuille. C’est un message pour l’œuf : pose-le près de ton lit.', en: 'Write “Come!” on a small paper. It is a message for the egg: put it near your bed.' } },
  // ------------------------------------------------------------ day 3
  { day: 3, am: true, title: { fr: 'L’éclosion', en: 'The hatching' }, lines: [
    L('hatch', 'Il {w} !', 'It comes {w}!', one('sort', 'out', ['naît']), 'C’est le grand moment…', 'This is the big moment…'),
    L('hello', 'Il dit {w}.', 'It says {w}.', one('bonjour', 'hello', ['coucou', 'hi']), 'Il te regarde. Que dit-il ?', 'It looks at you. What does it say?'),
    L('eatCrest', 'Il mange une {w}.', 'It eats the {w}.', [o('apple', '🍎', 'pomme', 'apple'), o('banana', '🍌', 'banane', 'banana'), o('plum', '🟣', 'prune', 'plum'), o('strawberry', '🍓', 'fraise', 'strawberry'), o('pear', '🍐', 'poire', 'pear'), o('cherry', '🍒', 'cerise', 'cherry'), o('orange', '🍊', 'orange', 'orange')], 'Il a très faim ! Que mange-t-il ?', 'It is so hungry! What does it eat?')] },
  { day: 3, am: false, title: { fr: 'Le petit ventre', en: 'The little belly' }, lines: [
    L('eatBelly', 'Il croque une {w}.', 'It crunches the {w}.', [o('carrot', '🥕', 'carotte', 'carrot'), o('salad', '🥬', 'salade', 'salad'), o('plum', '🟣', 'prune', 'plum'), o('tomato', '🍅', 'tomate', 'tomato'), o('olive', '🫒', 'olive', 'olive'), o('pear', '🍐', 'poire', 'pear')], 'Encore faim ! Cette fois, regarde bien son ventre.', 'Hungry again! This time, watch its belly.'),
    L('sleep', 'Il fait {w}.', 'It goes to {w}.', one('dodo', 'sleep'), 'Ses yeux se ferment…', 'Its eyes are closing…')],
    paper: { fr: 'Choisis un nom pour ton dragon. Écris-le en grand sur ta feuille.', en: 'Choose a name for your dragon. Write it in big letters on your paper.' } },
  // ------------------------------------------------------------ day 4
  { day: 4, am: true, title: { fr: 'Les premières formules', en: 'The first spells' }, lines: [
    L('trick', '{w} !', '{w}!', [o('jump', '⬆️', 'Saute', 'Jump'), o('spin', '🌀', 'Tourne', 'Spin'), o('dance', '🎵', 'Danse', 'Dance')], 'Il obéit à ce que tu écris. Donne-lui un ordre !', 'It obeys what you write. Give it an order!'),
    L('ball', 'Il joue au {w}.', 'It plays with the {w}.', one('ballon', 'ball'), 'Il a envie de s’amuser.', 'It wants to have fun.'),
    L('fireColor', 'Crache du feu {w}.', 'Breathe {w} fire.', COLORS, 'Il a chaud dans la gorge… De quelle couleur sera son feu ?', 'Its throat is getting warm… What colour will the fire be?')] },
  { day: 4, am: false, title: { fr: 'Le grand départ', en: 'The big departure' }, lines: [
    L('bath', 'Il prend un {w}.', 'It takes a {w}.', one('bain', 'bath'), 'Il est tout sale avant son voyage !', 'It is all dirty before its journey!'),
    L('trip', 'Va sur la {w}.', 'Go to the {w}.', [o('moon', '🌙', 'lune', 'moon'), o('sea', '🌊', 'mer', 'sea'), o('mountain', '⛰️', 'montagne', 'mountain')], 'La montgolfière est prête. Où l’envoies-tu cette nuit ?', 'The balloon is ready. Where will you send it tonight?')],
    paper: { fr: 'Écris « Bon vent ! » sur ta feuille, pour son voyage.', en: 'Write “Safe trip!” on your paper, for its journey.' } },
  // ------------------------------------------------------------ day 5
  { day: 5, am: true, arrive: true, title: { fr: 'Le retour', en: 'The return' }, lines: [
    L('answer', '{w} !', '{w}!', [o('thanks', '🎁', 'Merci', 'Thanks'), o('bravo', '👏', 'Bravo', 'Bravo'), o('hello', '👋', 'Coucou', 'Hello'), o('hello', '👋', 'Salut', 'Hi')], { moon: '« J’ai dormi sur la lune. Je t’ai rapporté une étoile ! » Que lui réponds-tu ?', sea: '« J’ai suivi les vagues. Je t’ai rapporté un coquillage ! » Que lui réponds-tu ?', mountain: '« J’ai vu la neige. Je t’ai rapporté un cristal ! » Que lui réponds-tu ?' }, { moon: '“I slept on the moon. I brought you a star!” What do you answer?', sea: '“I followed the waves. I brought you a shell!” What do you answer?', mountain: '“I saw the snow. I brought you a crystal!” What do you answer?' }),
    L('eatWings', 'Il mange un {w}.', 'It eats the {w}.', [o('lemon', '🍋', 'citron', 'lemon'), o('kiwi', '🥝', 'kiwi', 'kiwi'), o('radish', '🌸', 'radis', 'radish'), o('melon', '🍈', 'melon', 'melon'), o('grape', '🍇', 'raisin', 'grape')], 'Le voyage creuse ! Oh, son dos le chatouille…', 'Travelling makes you hungry! Oh, its back is tickling…'),
    L('openWings', 'Il ouvre ses {w}.', 'It opens its {w}.', one('ailes', 'wings'), 'Qu’est-ce qu’il y a sur son dos ?', 'What is that on its back?')] },
  { day: 5, am: false, title: { fr: 'Le souffle magique', en: 'The magic breath' }, lines: [
    L('blow', 'Il souffle des {w}.', 'It blows {w}.', [o('bubbles', '🫧', 'bulles', 'bubbles'), o('flowers', '🌼', 'fleurs', 'flowers'), o('stars', '⭐', 'étoiles', 'stars'), o('hearts', '💗', 'baisers', 'kisses'), o('notes', '🎵', 'notes', 'notes')], 'Et s’il ne soufflait pas du feu, ce soir ?', 'What if it did not breathe fire tonight?'),
    L('snore', 'Il {w}.', 'It {w}.', one('ronfle', 'snores', ['dort', 'sleeps']), 'Il est fatigué. Quand il dort, il fait un drôle de bruit…', 'It is tired. When it sleeps, it makes a funny noise…')],
    paper: { fr: 'Dessine le souvenir de ton dragon, et écris son nom dessous.', en: 'Draw your dragon’s keepsake, and write its name below.' } },
  // ------------------------------------------------------------ day 6
  { day: 6, am: true, title: { fr: 'L’île grandit', en: 'The island grows' }, lines: [
    L('tree', 'Il y a un grand {w}.', 'There is a big {w}.', [o('tree', '🌳', 'arbre', 'tree'), o('fir', '🌲', 'sapin', 'fir'), o('palm', '🌴', 'palmier', 'palm'), o('blossom', '🌸', 'cerisier', 'cherry tree')], 'Ce que tu écris ici reste pour toujours. Que fais-tu pousser ?', 'What you write here stays forever. What will you grow?'),
    L('glide', 'Il saute du {w}.', 'It jumps off the {w}.', one('rocher', 'rock'), 'Il veut essayer ses ailes, mais d’où va-t-il sauter ?', 'It wants to try its wings, but where will it jump from?'),
    L('campfire', 'Allume le {w}.', 'Light the {w}.', one('feu', 'fire'), 'Il a des bûches, il manque une étincelle.', 'There are logs, but no spark.')] },
  { day: 6, am: false, title: { fr: 'Un goûter bizarre', en: 'A strange snack' }, lines: [
    L('eatBreath', 'Il mange un {w}.', 'It eats the {w}.', [o('pepper', '🌶️', 'piment', 'pepper'), o('ice', '🧊', 'glaçon', 'ice'), o('candy', '🍬', 'bonbon', 'candy')], 'Attention, ce repas va changer son souffle !', 'Careful, this meal will change its breath!'),
    L('bigBreath', 'Souffle très {w}.', 'Blow very {w}.', one('fort', 'hard'), 'Son ventre gargouille…', 'Its belly is rumbling…')],
    paper: { fr: 'Invente un ordre pour ton dragon et écris-le sur ta feuille.', en: 'Make up an order for your dragon and write it on your paper.' } },
  // ------------------------------------------------------------ day 7
  { day: 7, am: true, title: { fr: 'Le premier vol', en: 'The first flight' }, lines: [
    L('run', 'Il {w} vite.', 'It {w} fast.', one('court', 'runs', ['file', 'goes'], ['fonce', 'dashes']), 'C’est aujourd’hui ! D’abord, il prend de l’élan.', 'Today is the day! First, it builds up speed.'),
    L('fly', 'Il {w} !', 'It {w}!', one('vole', 'flies', ['plane', 'glides'], ['décolle', 'soars']), 'Tu peux y arriver, petit dragon !', 'You can do it, little dragon!'),
    L('flyHow', 'Vole {w}.', 'Fly {w}.', [o('high', '☁️', 'haut', 'high'), o('fast', '💨', 'vite', 'fast'), o('far', '🏝️', 'loin', 'far')], 'Il t’écoute, même là-haut !', 'It listens to you, even up there!')] },
  { day: 7, am: false, title: { fr: 'Un vrai dragon', en: 'A real dragon' }, lines: [
    L('skyDraw', 'Il dessine une {w}.', 'It draws a {w}.', [o('star', '⭐', 'étoile', 'star'), o('flower', '🌼', 'fleur', 'flower'), o('moon', '🌙', 'lune', 'moon')], 'Le ciel est sa feuille. Que dessine-t-il ?', 'The sky is its paper. What does it draw?'),
    L('become', 'Mon dragon est {w}.', 'My dragon is {w}.', [o('strong', '💪', 'fort', 'strong'), o('pretty', '✨', 'beau', 'pretty'), o('big', '📏', 'grand', 'big')], 'Regarde comme il a changé. Comment est ton dragon ?', 'Look how it has changed. What is your dragon like?'),
    L('farewell', '{w} sur la lune.', '{w} to the moon.', one('Va', 'Go', ['Vole', 'Fly'], ['File', 'Zoom']), 'Cette fois, il part avec ses propres ailes.', 'This time, it leaves on its own wings.')],
    paper: { fr: 'Écris ta phrase préférée de la semaine, puis entoure ta plus belle lettre.', en: 'Write your favourite sentence of the week, then circle your best letter.' } },
];

/**
 * The lines of a moment, for this child: among all the choices three are offered, a lone word may be another one that says
 * the same, and one more line comes in: a meal to grow, a trick to learn, or a new word in a bubble. Always the same for the same child and the same moment, so that it can be resumed.
 */
/** The moment number i: the first week, then the days on the island. */
/** How many moments of the story can be played; after them, the island goes on for as long as the child likes. */
export const STORY = 42;
export const stepAt = (i) => WEEK[i] || (i - WEEK.length < STORY ? MORE[i - WEEK.length] : islandStep(i));
/** The lines of a moment of the story: those the game makes by itself, and the choices, three at most. */
function storyLines(i, kid, lang, drawable) {
  const s = stepAt(i), n = kid.id + i, have = built(kid), word = (dream) => wordLine(wordFor(kid, i, s.day, lang, drawable, !dream), dream), soon = new Set(s.lines.filter((l) => l.do === 'build').map((l) => l.opts[0].v)), make = { feed: () => feedLine(i, kid), lesson: () => orderLine(kid, i), build: () => buildLine({ ...kid, picks: { ...kid.picks, isle: { bridge: '', mill: '', light: '', ...have } } }, i) || paintLine(kid, i), // those three have their own day
    paint: () => paintLine(kid, i), use: () => useLine(kid, i), bed: () => bedLine(kid, i), find: () => word(false), dream: () => word(true) };
  return s.lines.map((l) => {
    if (l.auto) return make[l.auto]() || orderLine(kid, i);
    if (l.do === 'build' && l.opts[0].v in have) return paintLine(kid, i, 0, l.opts[0].v); // it stands already
    if ((l.do === 'use' || l.do === 'paint') && !(l.on in have) && !soon.has(l.on)) return { ...l, do: 'build', fr: 'Il y a un {w}.', en: 'There is a {w}.', ...buildOne(l.on) };
    const v = []; for (const x of l.opts.map((x) => [hash(n + l.do + x.fr), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1])) if (v.length < 3 && !v.some((y) => y.v === x.v && y.n === x.n)) v.push(l.page ? { ...x, pic: pictureOf(x.fr) } : x); if (l.opts.some((x) => x.n !== undefined)) v.sort((a, b) => a.n - b.n); return { ...l, opts: v };
  });
}
const buildOne = (v) => { const L = MORE.flatMap((s) => s.lines).find((l) => l.do === 'build' && l.opts[0].v === v); return { opts: L.opts, ask: L.ask }; };
export function linesOf(i, kid, lang, drawable) {
  if (i >= WEEK.length && i - WEEK.length < STORY) return storyLines(i, kid, lang, drawable);
  if (i >= WEEK.length) return islandLines(i, kid, lang, drawable);
  const s = WEEK[i], n = kid.id + i, L = s.lines.map((l) => {
    if (l.opts.more) { const all = [l.opts[0], ...l.opts.more]; return { ...l, opts: [all[Math.floor(hash(n + l.do) * all.length)]] }; }
    const mix = l.opts.map((x) => [hash(n + l.do + x.fr), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), v = []; for (const x of mix) if (v.length < 3 && !v.some((y) => y.v === x.v)) v.push(x); return { ...l, opts: v };
  });
  const at = L.findIndex((l) => l.do === 'trick'); if (at >= 0) L[at] = orderLine(kid, i, { plain: true });
  if (FEED[i]) L.unshift(feedLine(i, kid)); // a meal first
  else if (i === 8) L.push(orderLine(kid, i)); else if (i === 11) L.unshift(orderLine(kid, i)); // a lesson, with a number
  else if (i === 9) L.splice(1, 0, buildLine(kid, i, { bed: true }) || buildLine(kid, i) || wordLine(wordFor(kid, i, s.day, lang, drawable), true)); // a shelter for the night
  else L.splice(1, 0, wordLine(wordFor(kid, i, s.day, lang, drawable, s.am && s.day > 2), !s.am || s.day < 3));
  return L;
}

/** The sentence once the word is chosen, and where the word sits in it (in characters). */
export function sentence(line, opt, lang) { const s = (opt.s || line)[lang], i = s.indexOf('{w}'), w = opt[lang]; return { text: s.replace('{w}', w), word: w, from: i, to: i + w.length }; }

// ---------------------------------------------------------------- what the writing has made of the dragon
const HUE = { blue: 0x3b9be0, red: 0xe0503c, green: 0x5fb84a, yellow: 0xf2c230, orange: 0xf08a34, violet: 0x8d62d6, pink: 0xf07fb0 };
const TINT = { apple: 0xff4b3a, banana: 0xffc928, plum: 0x9a55d6, carrot: 0xffb066, salad: 0xcdef9a, lemon: 0xffdb33, kiwi: 0x8fd63a, radish: 0xff7fb0, strawberry: 0xff3f5a, pear: 0xc6dc4a, cherry: 0xc8203c, orange: 0xff9326, tomato: 0xf0402c, olive: 0x8c9a3a, melon: 0xb4e08a, grape: 0x7d4bd0 };
const TINT_BELLY = { carrot: 0xffb877, salad: 0xd3f0a0, plum: 0xd9b8f5, tomato: 0xffa898, olive: 0xdde0a0, pear: 0xf0f0a8 };
/** picks: { action: chosen value }; day: how old it is. */
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export function lookOf(picks, day, grown = !!picks.become) {
  const N = tall(picks, day), t = Math.min(1, (N - APPLES) / MEALS.length), baby = grown ? .32 : 1 - .5 * t; // it grows by eating
  return { main: HUE[picks.eggColor] || HUE.blue, crest: TINT[picks.eatCrest] || 0xff9a4d, belly: TINT_BELLY[picks.eatBelly] || 0xfff0cf, wing: TINT[picks.eatWings] || 0xffdb33, wings: picks.eatWings ? .62 + .09 * clamp(day - 5, 0, 2) + (grown ? .2 : 0) : 0, baby, lv: grown ? (picks.stage4 ? 4 : picks.stage3 ? 3 : picks.stage2 ? 2 : 1) : 0, scale: grown ? .98 + .025 * Math.min(5, Math.max(0, N - APPLES - MEALS.length)) + .012 * Math.max(0, N - APPLES - MEALS.length - 5) : N * .06 };
}
export const eggHue = (picks) => HUE[picks.eggColor] || 0xf4ead2;
export { HUE, TINT, TINT_BELLY };
