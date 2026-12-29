# Deux chasses dans la mare

Base locale 7f102cc. Dans le bac créatif vide, placer une mare, une larve de libellule ou un gerris et deux larves de moustique. Attendre leur rencontre. Un seul exemplaire de la proie empêche la prise dans ce modèle. La capture est autonome. Les films montrent deux essais distincts, avec un seul chasseur par bac.

## Ce qui change à l’écran

- Larve de libellule. Le masque labial se déplie en deux segments, les palpes se ferment et l’ensemble se replie. L’ancien trait unique disparaît. Le geste dure 0,30 seconde dans la simulation.
- Gerris. Les deux pattes antérieures se rapprochent du rostre pendant 0,64 seconde. Les autres restent en appui. La fiche explique le rôle des pattes et du rostre. La digestion reste hors champ.
- Les durées servent à la lisibilité. Elles ne constituent pas des mesures naturalistes. Les dessins restent plats et les proportions du corps sont inchangées. Aucune retouche de l’abeille ou du phasme.

## Contrat

Dans aqua.js les fonctions uLarvelib et uGerris signalent une prise à mare_art.js seulement lorsque le moteur a consommé la proie. Les seuils préexistants sont conservés. Pour la larve, énergie < 110 et distance 3D < 4 dans la même mare, têtard ou larve de moustique. Pour le gerris, énergie < 100, larve de moustique à moins de 3 de la surface et de 4 en abscisse. Les délais respectifs de 8 et 6 secondes restent en vigueur.

L’âge de l’animal commande le dessin, y compris sur le proxy dorsal. Gel en pause. L’effet cesse d’être visible si le chasseur meurt, est pris dans une toile ou perd sa mare. Une table faible non enregistrée évite de rejouer le geste après restauration. Aucun animal, nourriture, score, message de progression ou champ de sauvegarde ajouté. L’effet accompagne une décision déjà prise. La proie disparaît au moment de cette décision. Elle peut chevaucher la silhouette juste avant, car le moteur vérifie une distance au centre. Les appendices ne visent donc pas exactement un point de contact physique. La petite paire du gerris reste discrète en trois-quarts.

## Vérification

Chromium tactile simulé 390 × 844. Entrée par le menu du bac créatif, modèle vide. Le banc instrumente le jeu en mémoire puis utilise tapAction pour les introductions, avec des stocks de test. Positions initiales et tirages reproductibles. Aucune cible ni heure de prise imposée. Aucun déplacement commandé après introduction. Deux comparatifs avant et après de profil et une lecture dorsale des mêmes scènes. Captures du canevas recadrées, 132 pas à 60 Hz lus à 24 images/s, sans son. Pas de mesure de cadence sur appareil.

Les traces contiennent position du chasseur, énergie, délai, orientation et effectif sur 720 pas. Contrôles supplémentaires par occultation temporaire du geste sur la même image, lecture des pixels de chaque vue, reprise, proie isolée et interruption. La comparaison de pixels en trois-quarts détecte un changement, sans garantir sa lisibilité sur un téléphone. Le têtard comme proie n’a pas été filmé.

## Reproduire dans une copie

Prérequis du dépôt, Chromium, Playwright, FFmpeg et DejaVu Sans. Les sept suites historiques demandent aussi les deux références locales ancien.html et p0.html dans le répertoire parent.

```sh
python3 assemble.py
npm test
VIVARIOM_CHROMIUM=/usr/bin/chromium python3 tests/loopback.py
D=$(mktemp -d)
git show 7f102cc:web/index.html > "$D/avant.html"
HTML="$D/avant.html" REPORT_DIR="$D/old" FILM=1 node tests/chasses.js
BASE="$D/old" REPORT_DIR="$D/new" FILM=1 node tests/chasses.js
BASE="$D/old" REPORT_DIR="$D/dos" DOS=1 FILM=1 node tests/chasses.js
REPORT_DIR="$D" bash tests/clips-chasses.sh
```

## Repères et suite

- Mécanique du labium chez une larve d’odonate, autre espèce que celle du jeu. https://macau.uni-kiel.de/receive/macau_mods_00009346
- Appuis et préhension des gerridés. https://pmc.ncbi.nlm.nih.gov/articles/PMC7231474/
- Fonction du rostre. https://mdc.mo.gov/discover-nature/field-guide/water-striders

Prochaine étape envisagée, vérifier le passage de la chasse aquatique à la capture aérienne de la libellule adulte. Réserver à Grec le choix de rendre les pattes plus contrastées en trois-quarts et la préférence sur la durée visuelle des gestes. Toute révision de la distance de capture relève d’un chantier de simulation séparé.
