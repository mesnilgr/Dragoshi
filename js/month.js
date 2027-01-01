// month.js — weeks 2 to 4 (days 8 to 28, moments 14 to 55): the light far out at sea, the sky school, the friend.
// Same shape as WEEK in week.js, and a few words more:
//   auto   ligne fabriquée par le jeu : 'feed' feedLine, 'lesson' orderLine, 'build' buildLine, 'paint' paintLine, 'use' useLine, 'bed' bedLine, 'find' et 'dream' wordLine.
//   key    nom sous lequel garder le choix dans picks, quand une action revient (sinon le choix de la semaine 1 serait écrasé).
//   whole  toute la phrase est à écrire, même pour un débutant ; small : le mot de repli si trop de lettres ont encore la route.
//   page   cette phrase est une page du livre du soir (1, 2 ou 3).   on : la construction utilisée.   n : le nombre écrit.
//   fam    famille de lettres du jour (semaine 2).   px : taille de départ de l'écriture.   arrive / back : le dragon revient d'abord.
const o = (v, fr, en, x = {}) => ({ v, pic: '', fr, en, ...x }), one = (fr, en, v = '') => [o(v, fr, en)], auto = (kind) => ({ auto: kind });
const L = (act, fr, en, opts, askFr, askEn, x = {}) => ({ do: act, fr, en, opts, ask: { fr: askFr, en: askEn }, ...x });
const T = (fr, en) => ({ fr, en }), W = { whole: true };
const COLORS = [o('blue', 'bleu', 'blue'), o('red', 'rouge', 'red'), o('green', 'vert', 'green'), o('yellow', 'jaune', 'yellow'), o('orange', 'orange', 'orange'), o('violet', 'violet', 'purple'), o('pink', 'rose', 'pink')];
const nb = (v, fr, en, ...list) => list.map((n) => o(v, `${n} ${fr}`, `${n} ${en}`, { n }));
const page = (book, fr, en, opts, askFr, askEn, x = {}) => L('story', fr, en, opts, askFr, askEn, { page: book, ...x });

export const BOOKS = [T('Le petit voyageur', 'The little traveller'), T('La dame sur son nuage', 'The lady on her cloud'), T('Un visiteur dans la nuit', 'A visitor in the night')];

export const MORE = [
  // ================================================ SEMAINE 2 : L'ÎLE S'ÉVEILLE (un mot, une famille de lettres par jour)
  { day: 8, am: true, back: true, fam: 'lituj', title: T('Le retour de la lune', 'Back from the moon'), lines: [
    auto('feed'),
    L('answer', '{w} !', '{w}!', [o('hello', 'Bienvenue', 'Welcome'), o('bravo', 'Génial', 'Great'), o('thanks', 'Ouf', 'Phew')], '« Je suis revenu ! Et la lune m’a donné un secret. » Que lui réponds-tu ?', '“I am back! And the moon gave me a secret.” What do you answer?', { key: 'answer8' }),
    L('map', 'Il {w} la carte.', 'It {w} the map.', one('lit', 'reads', 'upside'), 'Une carte, sous son aile ! Oh, il la tient à l’envers…', 'A map, under its wing! Oh, it is holding it upside down…')] },
  { day: 8, am: false, fam: 'lituj', title: T('La petite lumière', 'The little light'), lines: [
    L('signal', 'Une lumière {w}.', 'A light {w}.', one('luit', 'glows', 'first'), 'Regarde la mer, tout au fond…', 'Look at the sea, far away…'),
    L('trick', '{w} !', '{w}!', one('Rugis', 'Roar', 'roar'), 'Il veut dire bonjour, mais c’est loin. Donne-lui un ordre !', 'It wants to say hello, but it is far. Give it an order!', { key: 'roar8' }),
    page(1, 'Il était une fois un {w}.', 'Once upon a time, there was a {w}.', [o('cat', 'chat', 'cat'), o('wolf', 'loup', 'wolf'), o('rabbit', 'lapin', 'rabbit')], 'Trop loin, elle n’a rien entendu. C’est l’heure de l’histoire ! De qui parle-t-elle ?', 'Too far, it heard nothing. Story time! Who is the story about?')],
    paper: T('Écris « il lit » trois fois. Le point du i se pose en dernier.', 'Write “it is lit” twice. The dot on the i comes last.') },
  { day: 9, am: true, fam: 'coad', title: T('On construit !', 'Let’s build!'), lines: [
    auto('find'),
    auto('build'),
    auto('paint')] },
  { day: 9, am: false, fam: 'coad', title: T('Plic, ploc', 'Drip, drop'), lines: [
    L('sky', 'Il {w}.', 'It {w}.', one('pleut', 'rains', 'rain'), 'Plic, ploc… Que se passe-t-il ?', 'Drip, drop… What is happening?', { key: 'sky9' }),
    auto('use'),
    page(1, 'Il vivait dans une {w}.', 'He lived in a {w}.', [o('trunk', 'malle', 'trunk'), o('tower', 'tour', 'tower'), o('boot', 'botte', 'boot')], 'La pluie chante sur le toit. Où vivait le héros de l’histoire ?', 'The rain sings on the roof. Where did our hero live?')],
    paper: T('Écris « coucou » sur un petit papier et cache-le. Qui va le trouver ?', 'Write “good dog” on a small paper and hide it. Who will find it?') },
  { day: 10, am: true, fam: 'esfgq', title: T('Le ruisseau', 'The stream'), lines: [
    auto('feed'),
    L('build', 'Il y a un {w}.', 'There is a {w}.', one('pont', 'bridge', 'bridge'), 'La pluie a rempli la mare. Comment passer ?', 'The rain has filled the pond. How can it cross?'),
    L('use', 'Il passe sur le {w}.', 'It walks over the {w}.', one('pont', 'bridge', 'bridge'), 'Il se promène sur son île. Oh, que fait-il ?', 'It walks around its island. Oh, what is it doing?', { on: 'bridge' })] },
  { day: 10, am: false, fam: 'esfgq', title: T('La bouteille', 'The bottle'), lines: [
    auto('dream'),
    L('bottle', 'Il {w} la bouteille.', 'It {w} the bottle.', one('ouvre', 'opens', 'open'), 'Une bouteille dans les vagues, avec un papier dedans !', 'A bottle in the waves, with a paper inside!', { key: 'bottle10' }),
    page(1, 'Un jour, il trouva une {w}.', 'One day, he found a {w}.', [o('key', 'clé', 'key'), o('map', 'carte', 'map'), o('lamp', 'lampe', 'lamp')], '« Qui es-tu ? » dit le papier. On répondra demain. Et dans l’histoire, que trouva-t-il ?', '“Who are you?” says the paper. We will answer tomorrow. And in the story, what did he find?')],
    paper: T('Réponds au papier : écris « C\'est moi ! » en grand sur une feuille.', 'Answer the paper: write “It is me!” in big letters.') },
  { day: 11, am: true, fam: 'rnmh', title: T('La réponse', 'The answer'), lines: [
    auto('lesson'),
    L('bottle', 'Je suis un {w}.', 'I am a {w}.', one('ami', 'friend', 'send'), '« Qui es-tu ? » Écris la réponse, et il la mettra dans la bouteille.', '“Who are you?” Write the answer, and it will put it in the bottle.', { key: 'bottle11' }),
    L('bigBreath', 'Souffle vers la {w}.', 'Blow towards the {w}.', one('mer', 'sea', 'sea'), 'La bouteille revient toujours ! Il faut du vent.', 'The bottle keeps coming back! We need some wind.', { key: 'breath11' })] },
  { day: 11, am: false, fam: 'rnmh', title: T('Les étoiles filantes', 'Shooting stars'), lines: [
    L('count', 'Il compte {w} étoiles.', 'It counts {w} stars.', [3, 5, 8].map((n) => o('star', `${n}`, `${n}`, { n })), 'Le ciel s’allume ! Combien d’étoiles filantes ?', 'The sky lights up! How many shooting stars?', { key: 'count11' }),
    auto('bed'),
    page(1, 'Il partit en {w}.', 'He left by {w}.', [o('train', 'train', 'train'), o('boat', 'bateau', 'boat'), o('bike', 'vélo', 'bike')], 'Et dans l’histoire, comment partit-il ?', 'And in the story, how did he travel?')],
    paper: T('Écris « mer » une fois en grand et une fois en petit. Puis les chiffres 1, 2, 3.', 'Write “moon” once big and once small. Then the numbers 1, 2, 3.') },
  { day: 12, am: true, fam: 'bpk', title: T('Le moulin', 'The windmill'), lines: [
    auto('lesson'),
    L('build', 'Il y a un {w}.', 'There is a {w}.', one('moulin', 'mill', 'mill'), 'Quel vent ce matin ! Qu’est-ce qui tourne avec le vent ?', 'So windy this morning! What turns in the wind?'),
    L('feed', 'Il mange du {w}.', 'It eats some {w}.', one('pain', 'bread', 'bread'), 'Le moulin a fait de la farine. Ça sent bon !', 'The mill has made flour. It smells so good!')] },
  { day: 12, am: false, fam: 'bpk', title: T('Elle a bougé !', 'It moved!'), lines: [
    L('signal', 'La lumière {w}.', 'The light {w}.', one('bouge', 'moves', 'moves'), 'Regarde la mer. Quelque chose a changé…', 'Look at the sea. Something has changed…', { key: 'signal12' }),
    L('map', 'Il dessine un {w}.', 'It draws a {w}.', one('phare', 'lighthouse', 'plan'), 'Il a une idée ! Il la dessine dans le sable.', 'It has an idea! It draws it in the sand.', { key: 'map12' }),
    page(1, 'Il rencontra un {w}.', 'He met a {w}.', [o('robot', 'robot', 'robot'), o('dolphin', 'dauphin', 'dolphin'), o('pirate', 'pirate', 'pirate')], 'Demain, on le construit ! Et dans l’histoire, qui rencontra-t-il ?', 'We will build it tomorrow. And in the story, whom did he meet?')],
    paper: T('b commence par le poteau, d par le ballon. Écris « bol », puis « dos ».', 'b starts with the post, d with the ball. Write “bed”, then “bird”.') },
  { day: 13, am: true, fam: 'vwyxz', title: T('Le phare', 'The lighthouse'), lines: [
    auto('feed'),
    L('build', 'Il y a un {w}.', 'There is a {w}.', one('phare', 'lighthouse', 'light'), 'C’est le grand jour ! Que construit-on, pour répondre à la lumière ?', 'Today is the day! What shall we build, to answer the light?'),
    L('paint', 'Le phare est {w}.', 'The lighthouse is {w}.', COLORS, 'De quelle couleur sera le phare ?', 'What colour will the lighthouse be?', { on: 'light' })] },
  { day: 13, am: false, fam: 'vwyxz', title: T('Les lucioles', 'The fireflies'), lines: [
    L('sky', 'Elles {w}.', 'They {w}.', one('volent', 'wave', 'fireflies'), 'La lampe du phare est vide. Oh, qui arrive ?', 'The lamp is empty. Oh, who is coming?', { key: 'sky13' }),
    auto('bed'),
    page(1, 'Ils virent un {w}.', 'They saw a {w}.', [o('volcano', 'volcan', 'volcano'), o('ship', 'navire', 'ship'), o('zebra', 'zèbre', 'zebra')], 'Elles brillent, mais pas assez fort. Et dans l’histoire, que virent-ils ?', 'They shine, but not enough. And in the story, what did they see?')],
    paper: T('Écris « vive le vent » en laissant un ballon d’espace entre les mots.', 'Write “very windy” and leave one ball of space between the words.') },
  { day: 14, am: true, title: T('Il a grandi !', 'It has grown!'), lines: [
    auto('feed'),
    auto('use'),
    L('stage', 'Il devient {w} !', 'It becomes {w}!', one('grand', 'big', '2'), 'Il a bien mangé, il a bien travaillé… Regarde !', 'It has eaten well and worked well… Look!', { key: 'stage2' })] },
  { day: 14, am: false, title: T('Quelqu’un répond', 'Someone answers'), lines: [
    L('use', 'Il allume le {w}.', 'It lights the {w}.', one('phare', 'lighthouse', 'light'), 'La nuit est là. C’est le moment !', 'Night has come. Now is the time!', { on: 'light' }),
    L('signal', 'Elle {w} !', 'It {w}!', one('répond', 'answers', 'answer'), 'Chut… Regarde la petite lumière.', 'Shh… Watch the little light.', { key: 'signal14' }),
    page(1, 'Ils dansèrent toute la {w}.', 'They danced all {w}.', one('nuit', 'night', 'end'), 'Trois éclairs ! Il y a quelqu’un. Mais qui ? Finis d’abord ton histoire.', 'Three flashes! Someone is there. But who? First, finish your story.')],
    paper: T('Ton premier livre est fini ! Dessine la couverture et écris son titre.', 'Your first book is finished! Draw the cover and write its title.') },

  // ================================================ SEMAINE 3 : L'ÉCOLE DU CIEL (deux mots, un ballon d'espace entre les deux)
  { day: 15, am: true, title: T('Première leçon de vol', 'First flying lesson'), lines: [
    auto('feed'),
    L('air', 'Tourne {w}.', 'Turn {w}.', [o('left', 'à gauche', 'to the left'), o('right', 'à droite', 'to the right')], 'La lumière est loin. Il doit mieux voler ! De quel côté tourne-t-il ?', 'The light is far away. It must fly better! Which way does it turn?', { key: 'air15' }),
    L('air', 'Vole {w}.', 'Fly {w}.', [o('up', 'en haut', 'up high'), o('down', 'en bas', 'down low')], 'Il t’écoute, même là-haut !', 'It listens to you, even up there!', { key: 'air15b' })] },
  { day: 15, am: false, title: T('Le premier voyage', 'The first journey'), lines: [
    auto('use'),
    page(2, 'Il y avait {w}.', 'There was {w}.', [o('queen', 'une reine', 'a queen'), o('fairy', 'une fée', 'a fairy'), o('pirate', 'une pirate', 'a pirate')], 'D’abord, une nouvelle histoire. De qui parle-t-elle ?', 'First, a new story. Who is it about?'),
    L('trip', 'Va sur {w}.', 'Go to {w}.', one('l\'île blanche', 'the white island', 'snow'), 'Une île toute blanche l’attend. Il y fait très froid !', 'An island, all white, is waiting. It is very cold there!', { key: 'trip15' })],
    paper: T('Écris « bon vol » en laissant un ballon d’espace entre les deux mots.', 'Write “fly well” and leave one ball of space between the two words.') },
  { day: 16, am: true, arrive: 'snow', title: T('L’île blanche', 'The white island'), lines: [
    L('answer', '{w} !', '{w}!', [o('hello', 'Bon retour', 'Welcome back'), o('bravo', 'Bien joué', 'Well done'), o('thanks', 'Merci beaucoup', 'Thank you')], '« J’ai glissé sur la neige ! Je t’ai rapporté un flocon qui ne fond jamais. » Que lui réponds-tu ?', '“I slid on the snow! I brought you a snowflake that never melts.” What do you answer?', { key: 'answer16' }),
    L('fireColor', 'Il crache {w}.', 'It breathes {w}.', [o('blue', 'un feu bleu', 'blue fire'), o('red', 'un feu rouge', 'red fire'), o('green', 'un feu vert', 'green fire')], 'Il a encore froid ! Comment se réchauffe-t-il ?', 'It is still cold! How does it warm up?', { key: 'fire16' }),
    auto('lesson')] },
  { day: 16, am: false, title: T('Un dessin dans la nuit', 'A drawing in the night'), lines: [
    L('signal', 'La lumière {w}.', 'The light {w}.', one('dit bonsoir', 'says hello', 'hello'), 'Regarde la mer, tout au fond…', 'Look at the sea, far away…', { key: 'signal16' }),
    L('skyDraw', 'Il dessine {w}.', 'It draws {w}.', [o('star', 'une étoile', 'a star'), o('flower', 'une fleur', 'a flower'), o('moon', 'une lune', 'a moon')], 'Le ciel est sa feuille. Que dessine-t-il ?', 'The sky is its paper. What does it draw?', { key: 'sky16' }),
    page(2, 'Elle cherchait {w}.', 'She was looking for {w}.', [o('cat', 'son chat', 'her cat'), o('nose', 'son nez', 'her nose'), o('bag', 'son sac', 'her bag')], 'Et dans l’histoire, que cherchait-elle ?', 'And in the story, what was she looking for?')],
    paper: T('Découpe un flocon en papier et écris « il neige » dessus.', 'Cut out a paper snowflake and write “it snows” on it.') },
  { day: 17, am: true, title: T('Le looping', 'The loop'), lines: [
    auto('feed'),
    L('air', 'Fais {w}.', 'Do {w}.', [o('loop', 'un looping', 'a loop')], 'Une figure difficile, la tête en bas !', 'A hard move, upside down!', { key: 'air17' }),
    L('air', 'Descends {w}.', 'Go down {w}.', [o('dive', 'en piqué', 'in a dive')], 'Il est tout en haut. Comment descend-il ?', 'It is very high up. How does it come down?', { key: 'air17b' })] },
  { day: 17, am: false, title: T('L’île qui fume', 'The smoking island'), lines: [
    L('map', 'Il voit {w}.', 'It sees {w}.', one('un volcan', 'a volcano', 'volcano'), 'Il regarde la carte, à l’endroit cette fois. Que voit-il ?', 'It looks at the map, the right way up this time. What does it see?', { key: 'map17' }),
    page(2, 'Elle monta sur {w}.', 'She climbed on {w}.', [o('horse', 'un cheval', 'a horse'), o('cloud', 'un nuage', 'a cloud'), o('broom', 'un balai', 'a broom')], 'Et dans l’histoire, sur quoi monta-t-elle ?', 'And in the story, what did she climb on?'),
    L('trip', 'Va sur {w}.', 'Go to {w}.', one('l\'île rouge', 'the red island', 'volcano'), 'Cette nuit, il va là où la terre est chaude.', 'Tonight, it goes where the ground is hot.', { key: 'trip17' })],
    paper: T('Dessine un looping d’un seul trait. Écris « il vole » en dessous.', 'Draw a loop without lifting your pencil. Write “it flies” below.') },
  { day: 18, am: true, arrive: 'volcano', title: T('Tout noir !', 'All black!'), lines: [
    L('answer', '{w} !', '{w}!', [o('hello', 'Te voilà', 'Here you are'), o('bravo', 'Quel feu', 'What a fire'), o('thanks', 'Tu fumes', 'You smoke')], '« J’ai volé au-dessus de la lave ! Je t’ai rapporté une pierre qui brille. » Que lui réponds-tu ?', '“I flew over the lava! I brought you a stone that glows.” What do you answer?', { key: 'answer18' }),
    L('bath', 'Il prend {w}.', 'It takes {w}.', one('un bain', 'a bath'), 'Il est tout noir de fumée !', 'It is all black with smoke!', { key: 'bath18' }),
    auto('lesson')] },
  { day: 18, am: false, title: T('L’ombre', 'The shadow'), lines: [
    auto('paint'),
    L('signal', 'Il voit {w}.', 'It sees {w}.', one('une ombre', 'a shadow', 'shadow'), 'Regarde la lune ! Quelque chose est passé devant…', 'Look at the moon! Something flew past it…', { key: 'signal18' }),
    page(2, 'Elle tomba dans {w}.', 'She fell into {w}.', [o('soup', 'la soupe', 'the soup'), o('snow', 'la neige', 'the snow'), o('pond', 'la mare', 'the pond')], 'Et dans l’histoire, patatras ! Où tomba-t-elle ?', 'And in the story, crash! Where did she fall?')],
    paper: T('Pose ta main sur la feuille et trace son ombre. Écris « ma main » à côté.', 'Put your hand on the paper and trace its shadow. Write “my hand” next to it.') },
  { day: 19, am: true, title: T('Un indice', 'A clue'), lines: [
    auto('feed'),
    L('gift', 'Il trouve {w}.', 'It finds {w}.', one('une écaille', 'a scale', 'scale'), 'Ce n’est pas une des siennes… Qu’est-ce que c’est ?', 'It is not one of its own… What is it?', { key: 'gift19' }),
    L('air', 'Fais {w}.', 'Do {w}.', [o('twist', 'une vrille', 'a twist'), o('waves', 'des vagues', 'some waves')], 'Un autre dragon ! Vite, il faut finir l’école du ciel.', 'Another dragon! Quick, we must finish sky school.', { key: 'air19' })] },
  { day: 19, am: false, title: T('La tête dans les nuages', 'Head in the clouds'), lines: [
    L('count', 'Il compte {w}.', 'It counts {w}.', nb('cloud', 'nuages', 'clouds', 4, 6, 9), 'Les nuages passent comme des moutons. Combien ?', 'Clouds go by like sheep. How many?', { key: 'count19' }),
    page(2, 'Il faisait {w}.', 'It was {w}.', [o('dark', 'très noir', 'very dark'), o('cold', 'très froid', 'so cold'), o('hot', 'très chaud', 'very hot')], 'Et dans l’histoire, quel temps faisait-il ?', 'And in the story, what was it like there?'),
    L('trip', 'Va dans {w}.', 'Go into {w}.', one('les nuages', 'the clouds', 'clouds'), 'La dernière île flotte tout en haut.', 'The last island floats high above.', { key: 'trip19' })],
    paper: T('Dessine trois nuages. Écris un mot que tu aimes dans chacun.', 'Draw three clouds. Write a word you like in each one.') },
  { day: 20, am: true, arrive: 'clouds', title: T('Le petit nuage', 'The little cloud'), lines: [
    L('answer', '{w} !', '{w}!', [o('hello', 'Bonjour toi', 'Hello you'), o('bravo', 'Bien volé', 'Well flown'), o('thanks', 'Il est doux', 'So soft')], '« J’ai dormi dans un nuage. Regarde, un petit m’a suivi ! » Que lui réponds-tu ?', '“I slept in a cloud. Look, a little one followed me!” What do you answer?', { key: 'answer20' }),
    L('sky', 'Il pleut {w}.', 'It rains {w}.', one('sur lui', 'on its head', 'cloud'), 'Oh non, le petit nuage est trop content…', 'Oh no, the little cloud is too happy…', { key: 'sky20' }),
    L('sky', 'Voilà {w} !', 'Here is {w}!', one('le soleil', 'the sun', 'rainbow'), 'De la pluie… Que manque-t-il pour faire un arc-en-ciel ?', 'We have the rain… What is missing to make a rainbow?', { key: 'sky20b' })] },
  { day: 20, am: false, title: T('Les trois souvenirs', 'The three keepsakes'), lines: [
    auto('bed'),
    L('map', 'Il suit {w}.', 'It follows {w}.', one('la ligne', 'the line', 'line'), 'Il pose ses trois souvenirs sur la carte. Oh, un chemin s’allume !', 'It puts its three keepsakes on the map. Oh, a path lights up!', { key: 'map20' }),
    page(2, 'Elle ouvrit {w}.', 'She opened {w}.', [o('door', 'la porte', 'the door'), o('chest', 'le coffre', 'the chest'), o('letter', 'la lettre', 'the letter')], 'Et dans l’histoire, qu’ouvrit-elle ?', 'And in the story, what did she open?')],
    paper: T('Dessine une carte avec un chemin. Écris « le but » à l’arrivée.', 'Draw a map with a path. Write “the end” where it stops.') },
  { day: 21, am: true, title: T('L’épreuve des anneaux', 'The ring challenge'), lines: [
    L('air', 'Montre {w}.', 'Show {w}.', [o('eight', 'un grand huit', 'a big eight'), o('zig', 'un zigzag', 'a zigzag'), o('back', 'ton ventre', 'your belly')], 'C’est la grande épreuve ! Par quelle figure commence-t-il ?', 'Here is the big challenge! Which move comes first?', { key: 'air21' }),
    L('air', 'Finis par {w}.', 'End with {w}.', [o('loop', 'un looping', 'a loop'), o('dive', 'un piqué', 'a dive'), o('twist', 'une vrille', 'a twist')], 'Et pour finir en beauté ?', 'And for a beautiful ending?', { key: 'air21b' }),
    L('stage', 'Il est {w} !', 'It is {w}!', [o('3strong', 'très fort', 'very strong'), o('3pretty', 'très beau', 'so pretty'), o('3big', 'très grand', 'very big')], 'L’école du ciel est finie. Regarde ce qu’il est devenu !', 'Sky school is over. Look what it has become!', { key: 'stage3' })] },
  { day: 21, am: false, title: T('Demain, on part', 'We leave tomorrow'), lines: [
    L('gift', 'Il emporte {w}.', 'It packs {w}.', [o('snow', 'le flocon', 'the snowflake'), o('volcano', 'la pierre', 'the stone'), o('clouds', 'le nuage', 'the cloud')], 'Demain, il va voir la lumière ! Quel cadeau apporte-t-il ?', 'Tomorrow, it will visit the light! Which gift does it bring?', { key: 'gift' }),
    L('signal', 'Dis-lui {w}.', 'Tell it {w}.', one('à demain', 'see you soon', 'soon'), 'Envoie un dernier message avec le phare.', 'Send one last message with the lighthouse.', { key: 'signal21' }),
    page(2, 'C\'était {w} !', 'It was {w}!', [o('party', 'une fête', 'a party'), o('cake', 'un gâteau', 'a cake'), o('baby', 'un bébé', 'a baby')], 'Et dans l’histoire, la surprise ! Qu’est-ce que c’était ?', 'And in the story, surprise! What was it?')],
    paper: T('Ton deuxième livre est fini ! Dessine la couverture et écris son titre.', 'Your second book is finished! Draw the cover and write its title.') },

  // ================================================ SEMAINE 4 : L'AMI (une petite phrase entière par moment)
  { day: 22, am: true, title: T('Le grand voyage', 'The great journey'), lines: [
    L('journey', '{w} !', '{w}!', one('On y va', 'Here we go', 'go'), 'Le sac est prêt, le ciel est clair. Donne le départ !', 'The bag is ready, the sky is clear. Give the signal!', { ...W, small: T('va', 'go'), key: 'go22' }),
    L('air', 'Passe {w}.', 'Go {w}.', [o('left', 'à gauche', 'to the left'), o('right', 'à droite', 'to the right'), o('down', 'par en bas', 'down below')], 'Un gros nuage devant ! Par où passe-t-il ?', 'A big cloud ahead! Which way does it go?', { key: 'air22' }),
    L('journey', 'Je vois {w}.', 'I see {w}.', one('une île', 'an island', 'land'), 'Là-bas, tout petit… Que vois-tu ?', 'Over there, so tiny… What do you see?', { key: 'land22' })] },
  { day: 22, am: false, away: true, title: T('Derrière le rocher', 'Behind the rock'), lines: [
    L('friend', '{w} ?', '{w}?', one('Qui es-tu', 'Who are you', 'meet'), 'Quelqu’un tient la lumière, caché derrière un rocher. Parle-lui.', 'Someone holds the light, hiding behind a rock. Say something.', { ...W, small: T('tu', 'you'), key: 'meet22' }),
    L('friend', 'Il s\'appelle {w}.', 'Its name is {w}.', [o('Lulu', 'Lulu', 'Lulu'), o('Nino', 'Nino', 'Nino'), o('Coco', 'Coco', 'Coco')], 'Un tout petit dragon ! Comment s’appelle-t-il ?', 'A tiny little dragon! What is its name?', { key: 'friendName' }),
    page(3, '{w}', '{w}', [o('rain', 'Il pleut.', 'It rains.'), o('snow', 'Il neige.', 'It snows.'), o('dark', 'Il fait nuit.', 'It is dark.')], 'Il n’a jamais entendu d’histoire ! Comment commence-t-elle ?', 'It has never heard a story! How does it begin?', { ...W, small: null })],
    paper: T('Écris « On joue ? » C’est une lettre pour le petit dragon.', 'Write “Shall we play?” It is a letter for the little dragon.') },
  { day: 23, am: true, away: true, title: T('Le cadeau', 'The gift'), lines: [
    L('gift', 'Il offre {w}.', 'It gives {w}.', one('son cadeau', 'its gift', 'give'), 'Il a apporté quelque chose, tu te souviens ?', 'It brought something, remember?', { key: 'gift23' }),
    L('friend', '{w}.', '{w}.', one('Il sourit', 'It smiles', 'smile'), 'Regarde bien le petit dragon…', 'Watch the little dragon…', { ...W, small: T('sourit', 'smiles'), key: 'smile23' }),
    L('friend', 'Il croque {w}.', 'It crunches {w}.', [o('apple', 'une pomme', 'an apple'), o('pear', 'une poire', 'a pear'), o('carrot', 'une carotte', 'a carrot')], 'Le petit a faim lui aussi ! Que croque-t-il ?', 'The little one is hungry too! What does it crunch?', { key: 'food23' })] },
  { day: 23, am: false, away: true, title: T('Le secret de la lumière', 'The secret of the light'), lines: [
    L('friend', 'Il était {w}.', 'It was {w}.', one('seul', 'alone', 'tale'), 'Pourquoi allumait-il sa lumière, chaque nuit ?', 'Why did it light its lamp every night?', { key: 'tale23' }),
    L('friend', 'Viens {w} !', 'Come {w}!', one('avec nous', 'with us', 'invite'), 'Et si on l’invitait sur notre île ?', 'What if we invited it to our island?', { key: 'invite23' }),
    page(3, '{w}', '{w}', [o('wolf', 'Un loup arrive.', 'A wolf comes.'), o('king', 'Un roi arrive.', 'A king comes.'), o('giant', 'Un ogre arrive.', 'An ogre comes.')], 'Plus maintenant ! Écoute, il veut la suite. Qui arrive dans l’histoire ?', 'Not any more! It wants the next page. Who comes into the story?', { ...W, small: null })],
    paper: T('Écris « Viens chez moi ! » sur une carte, et donne-la à quelqu’un.', 'Write “Come and play!” on a card, and give it to someone.') },
  { day: 24, am: true, away: true, title: T('Le retour à deux', 'Flying home together'), lines: [
    L('duo', '{w}.', '{w}.', one('Ils volent', 'They fly', 'fly'), 'Le petit ouvre ses ailes. Il y arrive ?', 'The little one opens its wings. Can it do it?', { ...W, small: T('volent', 'fly'), key: 'duo24' }),
    L('duo', 'Ils font {w}.', 'They do {w}.', [o('loop', 'un tour', 'a loop'), o('race', 'une course', 'a race'), o('waves', 'une danse', 'a dance')], 'À deux, c’est plus drôle ! Que font-ils dans le ciel ?', 'It is more fun together! What do they do in the sky?', { key: 'air24' }),
    L('duo', 'Voilà {w} !', 'Here is {w}!', one('la maison', 'our home', 'home'), 'Regarde en bas. Tu reconnais ?', 'Look down. Do you know this place?', { key: 'home24' })] },
  { day: 24, am: false, title: T('Un lit de plus', 'One more bed'), lines: [
    L('nest', 'Il dort sur {w}.', 'It sleeps on {w}.', [o('moss', 'la mousse', 'the moss'), o('straw', 'la paille', 'the straw'), o('feathers', 'les plumes', 'the feathers'), o('leaves', 'les feuilles', 'the leaves')], 'Il faut un lit pour son ami ! Sur quoi dort-il ?', 'Its friend needs a bed! What does it sleep on?', { key: 'nest24' }),
    L('duo', 'Ils {w}.', 'They {w}.', one('bâillent', 'yawn', 'yawn'), 'Quelle longue journée…', 'What a long day…', { key: 'yawn24' }),
    page(3, '{w}', '{w}', [o('hungry', 'Il a faim.', 'He is hungry.'), o('scared', 'Il a peur.', 'He is scared.'), o('cold', 'Il a froid.', 'He is cold.')], 'Tous les deux écoutent. Et dans l’histoire, qu’a-t-il ?', 'They are both listening. And in the story, how does he feel?', { ...W, small: null })],
    paper: T('Écris « dodo » comme le premier soir. Compare avec ta première feuille !', 'Write “sleep” like on the first evening. Compare it with your first page!') },
  { day: 25, am: true, title: T('La visite de l’île', 'A tour of the island'), lines: [
    auto('lesson'),
    L('duo', 'Ils jouent {w}.', 'They play {w}.', one('au ballon', 'with a ball', 'ball'), 'Le petit veut tout essayer ! À quoi jouent-ils ?', 'The little one wants to try everything! What do they play?', { key: 'ball25' }),
    L('friend', '{w} ?', '{w}?', one('Où est-il', 'Where is it', 'hide'), 'Il joue à cache-cache. Appelle-le !', 'It is playing hide and seek. Call it!', { ...W, small: T('est', 'is'), key: 'hide25' })] },
  { day: 25, am: false, title: T('Une nuit très noire', 'A very dark night'), lines: [
    L('friend', 'Il a {w}.', 'It is {w}.', one('peur', 'scared', 'scared'), 'Des nuages cachent la lune. Le petit se serre contre son ami…', 'Clouds hide the moon. The little one snuggles up to its friend…', { key: 'scared25' }),
    L('sky', 'Allume {w}.', 'Light {w}.', one('les étoiles', 'the stars', 'stars'), 'Avec un peu de lumière, tout va mieux.', 'With a little light, all is well.', { key: 'sky25' }),
    page(3, '{w}', '{w}', [o('hello', 'Il dit bonjour.', 'He says hello.'), o('thanks', 'Il dit merci.', 'He says thanks.'), o('sorry', 'Il dit pardon.', 'He says sorry.')], 'Voilà, il n’a plus peur. Et dans l’histoire, que dit le visiteur ?', 'There, it is not scared any more. And in the story, what does the visitor say?', { ...W, small: null })],
    paper: T('Écris « Je suis là. » et offre ce papier à quelqu’un qui a eu peur.', 'Write “I am here.” and give it to someone who was scared.') },
  { day: 26, am: true, title: T('Les invitations', 'The invitations'), lines: [
    auto('feed'),
    L('bottle', '{w} !', '{w}!', one('Venez tous', 'Come all', 'party'), 'Et si on faisait une grande fête ? Écris l’invitation.', 'What about a big party? Write the invitation.', { ...W, small: T('tous', 'all'), key: 'bottle26' }),
    L('deco', 'Ils mettent {w}.', 'They hang {w}.', [o('balloons', 'des ballons', 'balloons'), o('flowers', 'des fleurs', 'flowers'), o('lanterns', 'des lampions', 'lanterns')], 'L’île doit être belle. Que mettent-ils partout ?', 'The island must be beautiful. What do they hang everywhere?')] },
  { day: 26, am: false, title: T('Des lumières partout', 'Lights everywhere'), lines: [
    L('signal', 'Il y a {w}.', 'There are {w}.', nb('many', 'lumières', 'lights', 2, 4, 7), 'Regarde la mer ! Combien de lumières répondent ?', 'Look at the sea! How many lights are answering?', { key: 'signal26' }),
    auto('paint'),
    page(3, '{w}', '{w}', [o('bread', 'Il mange du pain.', 'He eats bread.'), o('milk', 'Il boit du lait.', 'He drinks milk.'), o('bath', 'Il prend un bain.', 'He takes a bath.')], 'Ils viennent tous ! Et dans l’histoire, que fait le visiteur ?', 'They are all coming! And in the story, what does the visitor do?', { ...W, small: null })],
    paper: T('Écris une vraie invitation : « Viens à la fête ! »', 'Write a real invitation: “Come to the party!”') },
  { day: 27, am: true, title: T('La répétition', 'The rehearsal'), lines: [
    L('duo', 'Ils sautent {w}.', 'They jump {w}.', nb('jump', 'fois', 'times', 2, 3, 6), 'Ils préparent un spectacle. Combien de fois sautent-ils ?', 'They are preparing a show. How many times do they jump?', { key: 'jump27' }),
    L('wear', 'Il met {w}.', 'It puts on {w}.', [o('hat', 'un chapeau', 'a hat'), o('crown', 'une couronne', 'a crown'), o('scarf', 'un foulard', 'a scarf')], 'Pour la fête, il se fait beau. Que met-il ?', 'It dresses up for the party. What does it put on?'),
    L('duo', '{w}.', '{w}.', one('Ils sont prêts', 'They are ready', 'pose'), 'Regarde-les, tous les deux !', 'Look at the two of them!', { ...W, small: T('prêts', 'ready'), key: 'pose27' })] },
  { day: 27, am: false, title: T('Le ciel danse', 'The sky is dancing'), lines: [
    L('sky', 'Le ciel est {w}.', 'The sky is {w}.', [o('green', 'tout vert', 'all green'), o('pink', 'tout rose', 'all pink'), o('blue', 'tout bleu', 'all blue')], 'Demain, c’est la fête, et le ciel fait un cadeau. De quelle couleur ?', 'The party is tomorrow, and the sky gives a present. What colour?', { key: 'sky27' }),
    auto('bed'),
    page(3, '{w}', '{w}', [o('laugh', 'Ils rient.', 'They laugh.'), o('dance', 'Ils dansent.', 'They dance.'), o('sing', 'Ils chantent.', 'They sing.')], 'Et dans l’histoire, que font le visiteur et ses amis ?', 'And in the story, what do the visitor and his friends do?', { ...W, small: null })],
    paper: T('Écris ton programme pour demain : « D\'abord, on mange. »', 'Write your plan for tomorrow: “First, we eat.”') },
  { day: 28, am: true, title: T('Le super dragon', 'The super dragon'), lines: [
    auto('feed'),
    L('stage', '{w} !', '{w}!', one('Un super dragon', 'A super dragon', '4'), 'Il a grandi avec tout ce que tu as écrit. Regarde-le !', 'It has grown with everything you wrote. Look at it!', { ...W, small: T('super', 'super'), key: 'stage4' }),
    L('friend', 'Ils sont {w} !', 'They are {w}!', one('tous là', 'all here', 'guests'), 'Écoute ces battements d’ailes…', 'Listen to those flapping wings…', { key: 'guests28' })] },
  { day: 28, am: false, title: T('La grande fête', 'The big party'), lines: [
    L('fireworks', 'Ils crachent {w}.', 'They breathe {w}.', [o('stars', 'des étoiles', 'stars'), o('flowers', 'des fleurs', 'flowers'), o('rainbow', 'des couleurs', 'rainbows')], 'Tous ensemble, trois, deux, un… Que crachent-ils dans le ciel ?', 'All together, three, two, one… What do they breathe into the sky?'),
    page(3, '{w}', '{w}', one('Ils sont amis.', 'They are friends.', 'end'), 'Et voici la dernière page de ton livre…', 'And here is the last page of your book…', { ...W, small: T('amis', 'friends') }),
    L('newEgg', 'Oh, {w} !', 'Oh, {w}!', one('un nid', 'a nest'), 'Chut… Un invité a laissé quelque chose derrière le rocher.', 'Shh… A guest has left something behind the rock.')],
    paper: T('Recopie ta plus belle phrase du mois. Entoure ta plus belle lettre, et compare avec ta première feuille.', 'Copy your favourite sentence of the month. Circle your best letter, and compare with your first page.') },
];
// La lettre rapetisse doucement : 87 au jour 8, 58 au jour 28. Toute la phrase à écrire : 20 de moins, jamais sous 52.
for (const s of MORE) s.px = Math.round(87 - (s.day - 8) * 1.45);
