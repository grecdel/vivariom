# Vivariom • métamorphoses et portage

Base d087031, copie locale. Aucun nouveau dessin de bestiaire. Le répertoire art reste intact. Les captures correspondent au jeu web dans Chromium avec l’option profils activée. Aucun APK, aucune installation Android, aucun déploiement.

## Comportement vérifié

- species2.js partage le cocon existant de 4 × 8 mm entre coupe, trois-quarts et dessus. vie.js applique à la taille des larves et nymphes le coefficient vsize existant de la variante. Ces valeurs sont des dimensions du jeu.
- biome_core.js suspend la dérive de profondeur des nymphes et chrysalides. biome_main.js, lure.js et topview.js écartent le guidage et le décalage de plante pendant cette phase. Les décomptes et transformations continuent. Le changement de trajectoires peut modifier les tirages aléatoires ultérieurs.
- menu.js conserve le temps restant t de la chrysalide. Sans ce champ historique, la durée exacte est irrécupérable. La reprise accorde un cycle de chrysalide complet, 22 secondes divisées par le facteur de reproduction du niveau. salle2.js contrôle les types, états et minuteries avant import.
- drawCargo dans biome_main.js s’appuie sur la tête de l’acteur ou sa projection du dessus. Le grain de 3 mm est centré 5 mm devant la tête comme en coupe. Aucun transport n’est ajouté à la simulation.

## Preuves et limites

Un bac vide a été ouvert par l’interface tactile simulée. Le banc initialise une chenille proche de la métamorphose et cinq œufs à éclosion rapide, puis observe le moteur sans déplacer les animaux. Il sauvegarde via la salle, recharge et rouvre le bac. Il suit la chenille initiale par identité pour ne pas la confondre avec ses descendants. Les positions sont contrôlées à chaque pas de 1/30 s. Trois données invalides sont refusées. Un essai négatif indépendant impose un ancien ordre de guidage à une chrysalide restaurée sans minuterie. Elle reste fixe.

Avant correction, 21,41 mm de dérive en profondeur en moins de trois secondes, puis environ 22 s restantes au lieu de 19,03 s au retour. Après correction, dérive nulle et 18,99 s au premier relevé après reprise, avec 40 ms de jeu écoulés. Le papillon est observé en vol. Les larves de coccinelle, à deux points, asiatique, de mouche et de drosophile se déplacent, puis traversent un stade immobile avant de devenir adultes. Le test de portage observe une colonie forêt différente. Il contrôle le dessin par les coordonnées de remplissage pendant la prise et le transport, puis sa disparition à la libération. Il ne détermine pas la nature de chaque dépôt ni la survie de la charge après rechargement.

La planche distingue les captures recadrées 390 × 844 simulées des sondes sur canevas hors du bac. La caméra du test suit le sujet pour les captures. Les 76 cas de silhouettes comparent les deux états de l’option graphique sur une même version. Ils ne représentent ni 76 créations ni autant de parcours autonomes. Le cocon reste très petit en trois-quarts. Les stades aquatiques et les autres comportements restent à contrôler. Le module Atelier n’est pas dans cet arbre. Les seules notices de la Library ne permettent pas de tester un droit d’accès. Aucune nouvelle tentative sur le service ayant répondu 401.

## Reproduction

Depuis la racine avec Node et Playwright, Chromium local, Python et Git. Les trois exécutions sur before.html doivent échouer. Pour les tests généraux, voir controle-profils.md pour les deux anciennes versions du HTML.

    python3 assemble.py
    export REPORT_DIR="$(mktemp -d)" VIVARIOM_CHROMIUM=/usr/bin/chromium
    git show d087031:web/index.html > "$REPORT_DIR/before.html"
    for test in stades silhouettes abaque
    do
      HTML="$REPORT_DIR/before.html" TAG=avant node "tests/$test.js"
      node "tests/$test.js"
    done
    node tests/portage.js
    node tests/planche-stades.js
    node tests/art.js
    npm test
    python3 tests/loopback.py

Prochaine vérification indépendante sur un bac avec mare, depuis les œufs jusqu’aux stades aquatiques de la libellule et du moustique. Conserver les dessins déjà validés. Tester sur appareil physique uniquement après autorisation.
