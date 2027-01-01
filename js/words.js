// words.js — the words that arrive in bubbles: another one at every moment, so that no week is written like the last.
// Words, pictures and sentences come from "Chevaliers des Étoiles". One line: word | gender, kind, difficulty | picture | English | a sentence to hear.
// Kind: a animal, m food, o thing. Add a line and the word joins the game.
import { hasGlyph } from './letters.js';
const LIST = `
chat|ma1|🐱|cat|Le chat fait ronron.
rat|ma1|🐀|rat|Le rat se cache dans la cave.
lion|ma1|🦁|lion|Le lion est le roi des animaux.
loup|ma2|🐺|wolf|Le loup hurle à la lune.
ours|ma1|🐻|bear|Un ours dort dans la grotte.
lapin|ma1|🐰|rabbit|Le lapin saute dans le pré.
canard|ma1|🦆|duck|Le canard nage sur la mare.
hibou|ma2|🦉|owl|Le hibou se réveille la nuit.
cheval|ma1|🐴|horse|Le cheval galope dans le pré.
cochon|ma1|🐷|pig|Le cochon se roule dans la boue.
mouton|ma2|🐑|sheep|Le mouton a une laine toute douce.
chaton|ma2|🐱|kitten|Le chaton joue avec une pelote.
dragon|ma1|🐉|dragon|Le dragon crache du feu.
renard|ma1|🦊|fox|Le renard se cache dans le terrier.
tigre|ma1|🐯|tiger|Le tigre a des rayures.
crabe|ma1|🦀|crab|Le crabe marche de côté.
puma|ma1|🐆||Le puma court très vite.
koala|ma1|🐨|koala|Le koala dort dans l’arbre.
lama|ma1|🦙|llama|Le lama vit dans les montagnes.
cobra|ma1|🐍|cobra|Le cobra siffle.
faon|ma3|🦌|fawn|Le faon est le petit de la biche.
singe|ma2|🐒|monkey|Le singe mange une banane.
chien|ma1|🐶|dog|Le chien remue la queue.
coq|ma1|🐓|rooster|Le coq chante le matin.
requin|ma2|🦈|shark|Le requin nage vite.
poisson|ma2|🐟|fish|Le poisson nage dans l’eau.
oiseau|ma2|🐦|bird|L’oiseau chante dans l’arbre.
zèbre|ma2|🦓|zebra|Le zèbre a des rayures.
lézard|ma1|🦎|lizard|Le lézard dort au soleil.
escargot|ma3|🐌|snail|L’escargot avance tout doucement.
serpent|ma3|🐍|snake|Le serpent glisse dans l’herbe.
aigle|ma1|🦅|eagle|L’aigle vole très haut.
corbeau|ma1|🐦|crow|Le corbeau est noir.
moineau|ma2|🐦||Le moineau picore des miettes.
taureau|ma2|🐂|bull|Le taureau est très fort.
crapaud|ma2|🐸|toad|Le crapaud saute dans la mare.
chameau|ma2|🐫|camel|Le chameau traverse le désert.
poussin|ma3|🐥|chick|Le poussin sort de son œuf.
papillon|ma3|🦋|butterfly|Le papillon vole de fleur en fleur.
dauphin|ma3|🐬|dolphin|Le dauphin saute hors de l’eau.
phoque|ma2|🦭|seal|Le phoque nage dans l’eau froide.
éléphant|ma3|🐘|elephant|L’éléphant a une longue trompe.
cygne|ma3|🦢|swan|Le cygne nage sur le lac.
pigeon|ma2|🕊️|pigeon|Le pigeon mange des miettes.
agneau|ma2|🐑|lamb|L’agneau suit sa maman.
écureuil|ma3|🐿️|squirrel|L’écureuil cache des noisettes.
canari|ma1|🐤|canary|Le canari chante dans sa cage.
insecte|ma2|🐞|bug|La fourmi est un insecte.
lièvre|ma2|🐇|hare|Le lièvre court très vite.
âne|ma1|🫏|donkey|L’âne a de longues oreilles.
tortue|fa1|🐢|turtle|La tortue marche lentement.
souris|fa1|🐭|mouse|La souris mange du fromage.
poule|fa1|🐔|hen|La poule pond un œuf.
vache|fa1|🐄|cow|La vache donne du lait.
mouche|fa2|🪰|fly|Une mouche vole dans la cuisine.
fourmi|fa2|🐜|ant|La fourmi porte une miette.
oie|fa1|🦢|goose|Une oie blanche nage sur la mare.
pie|fa1|🐦||La pie est un oiseau noir et blanc.
chèvre|fa3|🐐|goat|La chèvre mange de l’herbe.
baleine|fa1|🐋|whale|La baleine nage dans l’océan.
girafe|fa1|🦒|giraffe|La girafe a un très long cou.
abeille|fa2|🐝|bee|L’abeille butine les fleurs du jardin.
cigale|fa1|🦗||La cigale chante l’été.
araignée|fa3|🕷️|spider|L’araignée tisse sa toile.
chenille|fa3|🐛||La chenille deviendra papillon.
marmotte|fa2|🦫||La marmotte dort tout l’hiver.
melon|mm1|🍈|melon|En été, on mange du melon.
bonbon|mm2|🍬|sweet|Ce bonbon est à la fraise.
chou|mm3|🥬|cabbage|La chèvre mange un chou.
kiwi|mm1|🥝|kiwi|Le kiwi est vert à l’intérieur.
citron|mm2|🍋|lemon|Le citron est jaune et acide.
ananas|mm1|🍍|pineapple|Je mange un ananas bien sucré.
gâteau|mm1|🎂|cake|On mange un gâteau au chocolat.
fromage|mm1|🧀|cheese|La souris aime le fromage.
raisin|mm3|🍇|grape|Je mange du raisin.
pain|mm1|🍞||Le boulanger fait du bon pain.
chocolat|mm2|🍫||J’aime le chocolat chaud.
poulet|mm3|🍗||Je mange du poulet.
marron|mm2|🌰||Je ramasse un marron sous l’arbre.
pomme|fm1|🍎|apple|Je croque une pomme rouge.
tomate|fm1|🍅|tomato|La tomate est rouge et ronde.
banane|fm1|🍌|banana|Le singe mange une banane.
carotte|fm2|🥕|carrot|Le lapin croque une carotte.
poire|fm1|🍐|pear|La poire est un fruit sucré.
pêche|fm3|🍑|peach|Je mange une pêche bien mûre.
fraise|fm2|🍓|strawberry|La fraise est rouge et sucrée.
cerise|fm2|🍒|cherry|La cerise est rouge et sucrée.
orange|fm2|🍊|orange|Je presse une orange pour faire du jus.
crêpe|fm2|🥞|pancake|Je fais sauter une crêpe.
tarte|fm1|🥧|pie|
glace|fm1|🍦||Je mange une glace à la fraise.
soupe|fm1|🍲|soup|La soupe est bien chaude.
salade|fm1|🥗|salad|Le lapin mange une salade.
olive|fm1|🫒|olive|L’olive est verte ou noire.
sac|mo1|🎒|bag|Je range mes livres dans mon sac.
bol|mo1|🥣|bowl|Je bois mon chocolat dans un bol.
vélo|mo1|🚲|bike|Je fais du vélo dans la rue.
mur|mo1|🧱|wall|Je peins le mur en bleu.
piano|mo1|🎹|piano|Je joue une chanson au piano.
domino|mo1|🀄||Je pose un domino sur la table.
dé|mo1|🎲||Je lance le dé et je fais un six.
fil|mo2|🧵||Je couds avec du fil.
canapé|mo1|🛋️||Le chat dort sur le canapé.
pédalo|mo1|🚤||On fait du pédalo sur le lac.
tipi|mo1|⛺||Nous dormons dans un tipi.
tutu|mo1|🩰||La danseuse a un joli tutu.
tram|mo1|🚋|tram|Je prends le tram pour aller en ville.
trou|mo1|🕳️|hole|La souris entre dans son trou.
bijou|mo2|💎||La reine a un bijou en or.
ballon|mo2|🎈|ball|Je lance le ballon à mon ami.
savon|mo1|🧼|soap|Je me lave les mains avec du savon.
violon|mo1|🎻|violin|Il joue une jolie musique au violon.
camion|mo1|🚚|truck|Le camion roule sur la route.
avion|mo1|✈️|plane|L’avion vole au-dessus des nuages.
carton|mo1|📦|box|Je range mes jouets dans un carton.
robot|mo1|🤖|robot|Le robot range ma chambre.
flocon|mo2|❄️||Un flocon de neige tombe.
lit|mo1|🛏️|bed|Je dors dans mon lit.
nid|mo1|🪺|nest|L’oiseau fait son nid.
volcan|mo1|🌋|volcano|Le volcan crache de la lave.
tambour|mo2|🥁|drum|Il joue du tambour.
gant|mo2|🧤|glove|J’ai perdu un gant.
pantalon|mo3|👖||Mon pantalon est bleu.
panier|mo1|🧺|basket|Je mets les pommes dans le panier.
cahier|mo2|📓||J’écris dans mon cahier.
train|mo1|🚆|train|Le train roule vite sur les rails.
sapin|mo1|🎄||Nous décorons le sapin de Noël.
jardin|mo1|🌷|garden|Les fleurs poussent dans le jardin.
masque|mo1|🎭|mask|Je porte un masque de tigre.
seau|mo1|🪣|bucket|Je remplis mon seau de sable.
bateau|mo2|⛵|boat|Le bateau glisse sur la mer.
château|mo2|🏰|castle|Le roi habite dans un château.
manteau|mo2|🧥|coat|Je mets mon manteau.
rideau|mo1|🪟||Ferme le rideau, il fait nuit.
marteau|mo1|🔨|hammer|Je plante un clou avec un marteau.
drapeau|mo1|🚩|flag|Le drapeau flotte au vent.
balai|mo1|🧹|broom|La sorcière vole sur un balai.
crayon|mo2|✏️|pencil|J’écris avec un crayon.
cadeau|mo1|🎁|gift|J’ouvre mon cadeau avec joie.
chapeau|mo1|🎩|hat|Le magicien sort un lapin de son chapeau.
trésor|mo1|💰|treasure|Le pirate cache son trésor.
taxi|mo1|🚕|taxi|Le taxi est jaune.
stylo|mo1|🖊️|pen|J’écris avec un stylo bleu.
fantôme|mo2|👻|ghost|Le fantôme dit bouh !
miroir|mo2|🪞|mirror|Je me regarde dans le miroir.
aimant|mo3|🧲|magnet|L’aimant attire les trombones.
livre|mo1|📕|book|J’ouvre mon livre à la page dix.
arbre|mo1|🌳|tree|L’oiseau fait son nid dans l’arbre.
navire|mo1|🚢|ship|Le navire part sur la mer.
robinet|mo2|🚰||Je ferme le robinet.
kayak|mo1|🛶|kayak|On descend la rivière en kayak.
wagon|mo2|🚃||Je monte dans le wagon du train.
réveil|mo2|⏰||Mon réveil sonne à sept heures.
pinceau|mo3|🖌️|brush|Je peins avec un pinceau.
pyjama|mo1|🩳||Je mets mon pyjama le soir.
nuage|mo1|☁️|cloud|Un nuage cache le soleil.
éclair|mo2|⚡||Un éclair traverse le ciel.
manège|mo3|🎠||Je fais un tour de manège.
outil|mo3|🔨|tool|Le marteau est un outil.
pont|mo2|🌉|bridge|Le train passe sur le pont.
roi|mo1|👑|king|Le roi porte une couronne.
lutin|mo1|🧝|elf|Un petit lutin se cache dans la forêt.
pirate|mo1|🏴‍☠️|pirate|Le pirate cherche un trésor.
ogre|mo1|👹||L’ogre a très faim.
clown|mo3|🤡|clown|Le clown fait rire les enfants.
prince|mo2|🤴|prince|Le prince monte un cheval blanc.
géant|mo3|🧌|giant|Le géant fait trembler le sol.
sorcier|mo2|🧙|wizard|Le sorcier prépare une potion.
monstre|mo2|👾|monster|Le monstre est en fait très gentil.
lune|fo1|🌙|moon|La lune brille la nuit.
clé|fo1|🔑|key|J’ouvre la porte avec la clé.
moto|fo1|🏍️||La moto roule très vite.
porte|fo1|🚪|door|Ferme la porte, s’il te plaît.
robe|fo1|👗|dress|
plume|fo1|🪶|feather|L’oiseau a perdu une plume.
carte|fo1|🗺️|map|Je regarde la carte du trésor.
fée|fo1|🧚|fairy|La fée a une baguette magique.
épée|fo1|🗡️|sword|Le chevalier porte une épée.
jupe|fo1|👗|skirt|
tulipe|fo1|🌷|tulip|La tulipe pousse au printemps.
cabane|fo1|🛖|hut|On a construit une cabane dans l’arbre.
cravate|fo1|👔|tie|
radio|fo1|📻|radio|
roue|fo1|🛞|wheel|Mon vélo a une roue crevée.
poupée|fo1|🪆|doll|
cloche|fo1|🔔|bell|La cloche de l’école sonne.
peluche|fo1|🧸||Je dors avec ma peluche.
toile|fo1|🕸️|web|L’araignée tisse sa toile.
lampe|fo1|💡|lamp|J’allume la lampe pour lire.
tente|fo1|⛺|tent|Nous dormons sous la tente.
balle|fo1|🎾||Je lance la balle au chien.
botte|fo1|👢|boot|J’ai perdu une botte dans la boue.
bulle|fo1|🫧||Je fais une bulle de savon.
flamme|fo2|🔥||La flamme de la bougie danse.
planète|fo2|🪐|planet|Mars est une planète rouge.
comète|fo2|☄️|comet|La comète a une longue queue brillante.
île|fo2|🏝️|island|Le bateau arrive sur une île.
échelle|fo3|🪜|ladder|Je monte sur l’échelle.
lettre|fo1|✉️|letter|J’écris une lettre à mamie.
pierre|fo2|🪨|rock|Je ramasse une pierre.
fontaine|fo3|⛲|fountain|Je bois à la fontaine.
veste|fo1|🧥||Je mets ma veste.
rose|fo1|🌹|rose|La rose sent bon.
fusée|fo1|🚀|rocket|La fusée décolle vers la Lune.
valise|fo1|🧳||Je prépare ma valise.
maison|fo2|🏠|house|Ma maison a un toit rouge.
chemise|fo2|👔|shirt|
chaise|fo3|🪑|chair|Je m’assois sur la chaise.
tasse|fo1|☕|cup|Je bois dans une tasse.
brosse|fo1|🪥||Je prends ma brosse à dents.
bougie|fo2|🕯️|candle|Je souffle la bougie.
horloge|fo2|🕰️|clock|L’horloge sonne midi.
guitare|fo1|🎸|guitar|Il joue de la guitare.
bague|fo1|💍|ring|
vague|fo1|🌊|wave|Une vague arrive sur la plage.
feuille|fo1|🍃|leaf|La feuille tombe de l’arbre.
coquille|fo3|🐚|shell|L’escargot a une coquille.
montagne|fo2|⛰️|mountain|Je grimpe en haut de la montagne.
photo|fo1|📷|photo|Nous prenons une photo.
étoile|fo1|⭐|star|Une étoile brille dans le ciel.
voiture|fo1|🚗|car|
reine|fo1|👸|queen|La reine porte une couronne.
voile|fo1|⛵||Le bateau a une grande voile.
montre|fo2|⌚|watch|Je regarde l’heure sur ma montre.
goutte|fo2|💧|drop|Une goutte d’eau tombe.
lumière|fo2|💡|light|J’allume la lumière.
quille|fo2|🎳||J’ai renversé une quille.
statue|fo1|🗽|statue|Il y a une statue sur la place.
`;
export const WORDS = LIST.trim().split('\n').map((l) => { const [fr, k, pic, en, tale] = l.split('|'); return { fr, g: k[0], kind: k[1], d: +k[2], pic, en, tale }; });
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export { hash };

/** The word of a moment: never seen before if possible, short at first, and rich in letters the child has written the least. */
export function wordFor(kid, step, day, lang = 'fr', drawable = () => true, noFood = false) { // food has its own meals, when it makes the dragon grow
  const max = [0, 4, 4, 5, 5, 6, 7, 7][day] || 8, seen = new Set((kid.finds || []).map((f) => f.w)), all = WORDS.filter((w) => w[lang] && [...w[lang]].every(hasGlyph) && drawable(w.pic) && !(noFood && w.kind === 'm')), fit = all.filter((w) => w[lang].length <= max && (lang !== 'fr' || w.d <= (day < 4 ? 2 : day < 6 ? 3 : 4)));
  let list = fit.filter((w) => !seen.has(w[lang])); if (!list.length) list = all.filter((w) => !seen.has(w[lang])); if (!list.length) list = fit;
  const score = (w) => [...new Set(w[lang])].reduce((s, c) => s + 1 / (1 + ((kid.g || {})[c] || { n: 0 }).n), 0) / w[lang].length * .5 + hash(kid.id + step + w.fr + seen.size);
  return list.reduce((a, b) => (score(b) > score(a) ? b : a));
}
const vowel = (w) => /^[aeiouyâàéèêîôû]/i.test(w);
/** The same word is found in the morning and dreamt of in the evening: the sentence decides. */
export function wordLine(w, dream) {
  const un = w.g === 'f' ? 'une' : 'un', an = vowel(w.en || '') ? 'an' : 'a';
  return { do: dream ? 'dream' : 'find', bubble: w, fr: dream ? `Il rêve d'${un} {w}.` : `Il trouve ${un} {w}.`, en: dream ? `It dreams of ${an} {w}.` : `It finds ${an} {w}.`, opts: [{ v: '', pic: w.pic, fr: w.fr, en: w.en || w.fr }], ask: dream ? { fr: 'Une bulle de rêve passe. Que voit-il dedans ?', en: 'A dream bubble floats by. What is inside?' } : { fr: 'Oh, une bulle ! Qu’y a-t-il dedans ?', en: 'Oh, a bubble! What is inside?' } };
}
