# Dragoshi

Un œuf, une île, un dragon. **Ce que tu écris, il le fait.** Un jeu web pour apprendre à écrire en script, matin et soir, cinq à sept minutes à chaque fois.

La première semaine va de l'œuf au premier vol. Ensuite, on construit l'île avec lui et on part voler au-dessus de l'archipel.

## Jouer
- En ligne : https://mesnilgr.github.io/Dragoshi/
- Pour essayer toute la semaine d'un coup, sans attendre le soir ou le lendemain : ajouter `?essai` à l'adresse. Le coin Parents permet aussi d'aller à un moment précis.

## Ce qui compte
- Script uniquement. Le sens et l'ordre des traits comptent toujours.
- Jamais « faux », rien ne se perd, le dragon attend. Un échec amène plus d'aide.
- La lettre à écrire reste au centre de la tablette, pour que la main puisse se poser.
- C'est la phrase entière qui décide de l'action : un même mot ne fait jamais toujours la même chose.
- Une mission sur vrai papier chaque soir.
- Il grandit quand il mange, il ne dépérit jamais. Un tour raté n'existe qu'une fois, pour rire, avant d'être appris.
- Chaque séance a un moment libre, sans rien à écrire : caresses et ballon. Deux ordres écrits au plus, pour ménager la main.
- Écritures et photos restent sur l'appareil.

Ce programme n'a pas été validé par un ergothérapeute. Si un enfant a mal, se fatigue vite ou reste bloqué, parlez-en à un ergothérapeute.

## Le code
Site statique, modules JavaScript, sans étape de build. Rien n'est chargé depuis un autre site : three.js 0.170 est dans `lib/`, les polices sont dans `fonts/`.

| Fichier | Rôle |
|---|---|
| `js/week.js` | le déroulé : phrases, choix, missions papier, et ce que les repas changent |
| `js/train.js` | les repas qui le font grandir (une pomme par repas), les tours et les chiffres qui disent combien de fois |
| `js/words.js` | les mots des bulles : image, genre, difficulté, phrase à écouter |
| `js/actions.js` | ce que chaque phrase provoque |
| `js/isle.js`, `js/isle-acts.js`, `js/build.js` | les constructions de l'île : phrases, actions, modèles |
| `js/month.js`, `js/month-acts.js`, `js/pictures.js` | semaines 2 à 4 : phrases, choix, livres du soir ; constante `STORY` dans `js/week.js` = nombre de moments ouverts après la première semaine |
| `js/journey-acts.js`, `js/friend-acts.js` | les scènes des voyages (semaine 3), de l'ami et de la fête (semaine 4) |
| `js/flight.js`, `js/sky.js` | le vol par consignes écrites, ses figures et ses anneaux ; l'archipel survolé |
| `js/shell.js` | la coquille de l'œuf : fissures, morceaux, éclosion |
| `js/world.js` | île, ciel, mer, œuf, particules, caméra, horloge du jeu |
| `js/magic.js` | le mot magique : ce que chaque lettre éveille, et le mot écrit qui rejoint le dragon |
| `js/nature.js` | ciel, nuages, eau, herbe, fleurs, arbres, rochers, vent, papillons |
| `js/thumbs.js` | les images des cartes de choix, prises avec les objets du jeu |
| `js/dragon.js` | le dragon (repris de Course des Dragons), du bébé au jeune dragon |
| `js/pad.js` | la ligne d'écriture |
| `js/letters.js`, `tracer.js`, `desk.js`, `ink.js`, `photos.js`, `pen.js`, `cues.js` | repris de Crayon d'Or |
| `js/store.js` | progression, aide par lettre, ouverture du matin et du soir |
| `js/audio.js`, `music/` | sons fabriqués par le code, musique classique enregistrée (crédits et licences dans `music/CREDITS.md`) |
| `js/voice.js`, `voix/` | la voix enregistrée : `voix/fr.json` liste les phrases, une par fichier ; sans enregistrement, la voix de l'appareil prend le relais |
| `js/keep.js` | enregistrer les pages en photo, avec la date d'écriture (EXIF) |
| `js/follow.js` | le suivi par lettre, dans Parents |
| `js/main.js`, `js/i18n.js` | écrans et textes, en français et en anglais |

Sauvegarde : `localStorage` clé `dragoshi.save.v1`, IndexedDB `dragoshi` (photos) et `dragoshi-ink` (tracés). Crayon d'Or et Course des Dragons vivent à la même adresse : ne pas réutiliser leurs noms, ne pas renommer ceux-ci.

Un grand élève écrit toute la phrase, un débutant le mot qui manque : réglage dans Parents.

## La voix
Voix de synthèse : Gemini 3.8 Flash TTS, voix Sulafat. `node tools/phrases.mjs fr 1` donne toutes les phrases que le jeu peut dire. Une phrase nouvelle ou changée doit être enregistrée : `fileOf(keyOf(phrase))` dans `js/voice.js` donne le nom de son fichier. Le test de la semaine rejouée liste celles qui manquent (`silent`).

## Tester
`node test/week.test.mjs`, `node test/tracer.test.mjs`, `node test/ink.test.mjs`, `node test/keep.test.mjs`. `node test/play.cjs` rejoue la semaine entière dans un navigateur (il faut Playwright) ; `--shots=dossier` garde les images, `--from` et `--to` choisissent les moments, `--lang=en`, `--level=full` et `--size=412x880` changent le reste.
