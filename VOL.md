# Vivariom • Chasse et butinage en vol

Base f870f3d. Branche locale local/chasse-vol. Aucun changement de progression, de sauvegarde, des dessins de l’abeille ou du phasme. L’assembleur inclut vol_art.js. Les gestes utilisent le rendu anatomique et les poses de l’animal d’origine. Ils ne sont pas garantis dans les miniatures ou le rendu simplifié.

## Scènes

**Libellule déprimée.** Les six pattes s’avancent en panier à l’approche d’une proie volante. Lors de la prise, elles se rabattent vers la tête. La posture relève et recule le corps dans le dessin afin de dégager la zone de saisie. La proie garde sa position et disparaît quand le moteur la consomme. Il n’y a aucune seconde proie dessinée. Le point physique du chasseur et la sélection ne changent pas. La concordance au pixel entre les pattes et toutes les proies n’est pas garantie, en particulier de dessus où la hauteur est projetée à plat.

Dans aqua.js, uLibellule choisit comme auparavant le volant le plus proche à moins de 90 unités si l’énergie est sous 110, le délai écoulé et l’effectif de la proie supérieur à un. flyTo pilote le vol, avec une distance 3D de capture de moins de 5. Le dessin commence à ouvrir les pattes à moins de 39 et atteint son amplitude à 8. La prise dure 0,45 seconde à l’écran. Une perte de cible, une proie déjà prise dans une toile ou la fin de la poursuite annulent l’approche. Le jeu ne simule pas la poursuite prédictive d’une libellule réelle.

**Papillon petite tortue.** Les battements ralentissent sur la fleur. Les quatre pattes de marche prennent appui et la trompe se déroule jusqu’au cœur de la corolle. La tige organique et la trompe partagent la même extrémité mobile pour la fleur standard. Les autres plantes conservent le point floral générique. Le corps, les motifs, la parade et les décisions de uPapillon sont conservés. La pose lit le véritable état sip de deux secondes. Elle s’interrompt si la fleur disparaît, se ferme ou manque de nectar. L’animation existante conserve son alternance de couleurs quand les ailes changent de face.

Dans les deux cas, la prise dans une toile, la mort et la phase d’émergence priment. Le moteur de simulation gère seul l’énergie, la pollinisation, les décès et les déplacements. Le suivi de la libellule est transitoire, en table faible. Aucune pose n’est restaurée artificiellement à la reprise.

## Preuves et limites

Chromium tactile simulé, 390 × 844. Accès par le menu du bac créatif et choix d’un bac vide. Le banc prépare le stock puis utilise tapAction pour introduire les insectes. Un essai comporte deux moustiques et une libellule. L’autre comporte un papillon et une fleur préparée à maturité. Le moteur décide seul de l’action après l’introduction. Une série de 60 tirages par scène a donné six captures sur 82 pas et 60 débuts de butinage sur 125 pas, avant et après. Ces fenêtres sont brèves et ces placements choisis. On ne peut pas en déduire une probabilité de chasse libre.

Chaque film compare les deux profils au même cadrage avec une troisième lecture dorsale au même instant. La vue dorsale de la libellule est plus large pour conserver l’envergure. Le cadre ne suit pas les animaux. Les vidéos sont muettes. Le premier film montre deux fois la même seconde à 40 %, le second trois secondes à 50 %. Temps simulé à 60 pas/s. Les films ne mesurent ni le débit d’images Android ni le confort tactile réel. Les contrôles en trois-quarts sont des différences de pixels, sans jugement de lisibilité sur appareil.

Les traces comparent pendant 240 pas par scène les coordonnées, l’énergie, l’orientation, l’état et le délai de l’acteur, l’effectif, les positions du moustique ou le nectar et la pollinisation. À l’image de test on retire temporairement le geste puis on le restitue, sans changer les coordonnées. Le test complémentaire place un fil au niveau de l’acteur et appelle la détection native webCheck avec tirage reproductible. Le fil est préparé. Aucun tissage autonome n’est revendiqué ici. Les témoins négatifs sont un moustique unique et une fleur sans réserve initiale. L’essai de sauvegarde est fait juste avant le contact avec le fil.

## Reproduire sur copie

Utiliser les dépendances du dépôt, Chromium, Playwright, FFmpeg et DejaVu Sans. Les suites historiques utilisent également ancien.html et p0.html dans le répertoire parent. Utiliser le même mode d’enregistrement entre les mesures. Les contrôles de restauration et de collision ont été séparés des traces pour ne pas influer sur les tirages suivants.

```sh
python3 assemble.py
npm test
VIVARIOM_CHROMIUM=/usr/bin/chromium python3 tests/loopback.py
D=$(mktemp -d)
git show f870f3d:web/index.html > "$D/base.html"
HTML="$D/base.html" FILM=1 REPORT_DIR="$D/old" node tests/vol.js
BASE="$D/old" FILM=1 REPORT_DIR="$D/new" node tests/vol.js
BASE="$D/old" FILM=1 TOP=1 REPORT_DIR="$D/top" node tests/vol.js
REPORT_DIR="$D" bash tests/clips-vol.sh
SCAN=1 REPORT_DIR="$D" node tests/vol.js
```

## Repères biologiques

- Royal Entomological Society, pattes épineuses réunies en panier. https://www.royensoc.co.uk/understanding-insects/classification-of-insects/odonata/
- Contrôle visuel de la capture en vol. https://pubmed.ncbi.nlm.nih.gov/22195994/
- Trompe, déroulement et alimentation des lépidoptères adultes. https://pmc.ncbi.nlm.nih.gov/articles/PMC4040413/

Les seuils et durées d’animation sont des choix de lisibilité. Réserver à Grec l’appréciation du contraste des pattes et de l’amplitude du mouvement. Suite suggérée, vérifier les prises sur des trajectoires de face ou décalées en profondeur et les fleurs non standard avant d’étendre les gestes à d’autres espèces.
