# Vivariom • étude 03 • reprise de la mare

Base 0e6186c, branche locale local/mare. Aucune modification d’APK, de boutique, de publication ou des dessins approuvés de l’abeille et du phasme.

## Ce qui a changé

Avant le correctif, la sauvegarde perdait la référence au décor de la mare. Après retour à la salle et rechargement, les trois habitants n'avaient plus de mare et les deux larves ne parvenaient plus au vol. menu.js enregistre maintenant l’indice du décor et restaure le lien sans replacer les animaux. salle2.js refuse les indices fractionnaires, négatifs, inexistants ou associés à un autre décor. Une sauvegarde ancienne sans indice retrouve la mare la plus proche. Avec plusieurs mares proches et sans historique, le choix d’origine ne peut être garanti.

La simulation utilise le drapeau de vol pour les nageurs. topview.js les exclut des ombres aériennes et initialise leur orientation avec le sens de déplacement. decor.js et decor_top.js centrent l’eau à la profondeur retenue dans aqua.js, au quart de la largeur depuis le bord avant. Les coordonnées des acteurs et les seuils de jeu restent inchangés.

mare_art.js introduit des dessins plats articulés avec une grille de 32 unités par corps, convertie avec realLen et ech. Les membres peuvent dépasser ces longueurs. La larve de moustique (7 mm) se courbe avec une extrémité dirigée vers la surface en coupe. La larve de libellule (22 mm) présente un abdomen annelé, des fourreaux et de grands yeux. Le déploiement du masque dépend du signal de frappe, qui n’a pas été observé ici. Le gerris (14 mm) s'appuie visuellement sur les reflets de surface. Le puceron de base (2,5 mm) a une forme plus large et deux cornicules. Le moustique adulte (7 mm) conserve son corps et ses ailes, avec pattes en vol et trompe éclaircie en profil dans anatomie3.js. La libellule adulte (45 mm) garde son dessin d’origine. Les inflexions et battements sont des conventions graphiques. La vue de dessus ne mesure pas la hauteur dans la colonne d'eau.

## Observation et limites

Sur une première planche à lettres sans noms, une lecture indépendante par un agent a identifié le gerris et la larve de moustique avec peu de confiance. Le puceron évoquait aussi une fourmi et la larve de libellule restait ambiguë. Un second agent a identifié les quatre sujets sur une version intermédiaire retravaillée, avec hésitation pour la larve de libellule. Les derniers ajustements de l’abdomen et du contraste ont été contrôlés visuellement par l’intégrateur. Ce retour qualitatif ne remplace pas un test auprès de joueurs.

Chromium, profil jetable, 390 × 844 CSS, densité 2, tactile simulé. Parcours par les boutons d’accueil, de création, de vue, de zoom, de salle et de reprise. Le banc appelle tapAction pour poser la mare puis trois acteurs dans un bac vide. La larve de libellule dispose de 85 unités d’énergie au départ pour isoler la métamorphose de la chasse. Les acteurs se déplacent ensuite seuls. Ce parcours ne prouve pas la viabilité sans cette réserve. Les larves sont initialisées directement, sans observation de ponte ou d’œuf. Les seuils du jeu restent 40 secondes pour le moustique, 110 secondes et plus de 55 unités d’énergie pour la libellule. Ces durées ne correspondent pas à des durées naturelles.

Le moteur remplace chaque larve par un adulte 12 mm au-dessus de la surface en un pas. Il n'existe pas ici de pupe distincte du moustique, de montée sur tige ou de déploiement progressif des ailes. Les deux adultes ont ensuite changé de position en vol. La planche montre des captures recadrées du navigateur en haut, un banc graphique au milieu et les canevas de jeu à deux pas consécutifs en bas. Le moustique y est isolé dans une copie de test pour éviter une occultation. Les vues ont été vérifiées pour les trois habitants. Les paires d’émergence sont prises en coupe seulement. En trois-quarts les détails des petites espèces restent difficiles à voir à l’échelle du bac. Aucun essai sur appareil Android.

Le grossissement passe de 4,55 à 6,825 puis revient à 4,55 en coupe et dessus, sans déplacement des acteurs en pause. Les témoins incluent absence de mare, deux mares, ancien format et quatre références invalides. Les sondes comparent 12 images par angle sur 76 cas et deux états de l’option profils. Seuls les cinq cas de base cités changent. Ce contrôle porte sur des dessins isolés, pas sur 76 comportements autonomes. Aucun changement des variantes vérifiées. Les suites précédentes couvrent notamment les 22 reprises préparées, le replay et les sauvegardes sous quota.

## Reproduction

Depuis la racine avec Python, Node, Playwright et Chromium, après application sur 0e6186c. La première exécution de mare.js doit échouer sur la perte de la mare. Le test des silhouettes laisse ses empreintes temporaires hors dépôt.

    python3 assemble.py
    export VIVARIOM_CHROMIUM=/usr/bin/chromium REPORT_DIR="$(mktemp -d)"
    git show 0e6186c:web/index.html > "$REPORT_DIR/base.html"
    HTML="$REPORT_DIR/base.html" TAG=avant node tests/mare.js
    HTML="$REPORT_DIR/base.html" TAG=avant node tests/formes.js
    HTML="$REPORT_DIR/base.html" MATRIX="$REPORT_DIR/base.json" node tests/silhouettes.js
    REFERENCE="$REPORT_DIR/base.json" node tests/silhouettes.js
    node tests/mare.js
    node tests/formes.js
    node tests/planche-mare.js
    node tests/stades.js
    node tests/portage.js
    node tests/art.js
    npm test
    python3 tests/loopback.py

Pour les HTML historiques de loopback.py, voir docs/controle-profils.md. Prochain contrôle proposé dans un bac non enrichi, avec observation de la prédation et des seuils d’énergie, puis vérification physique de la lisibilité en trois-quarts. Conserver séparée toute décision de créer un nouveau stade ou une animation de sortie.
