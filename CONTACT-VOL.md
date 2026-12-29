# Vivariom • Prise de la libellule en vue du dessus

Parent 2e6e79a. Sur les prises 11 et 49, le moustique disparaissait entre deux pattes encore écartées. Seules les pointes des deux pattes avant en dessin dorsal se recourbent vers l’intérieur à mesure que le panier s’ouvre. Le décalage décroît avec la fermeture déjà animée. Ni déplacement d’animal, ni duplication de la proie, ni état de simulation ajouté. La coupe et le trois-quarts servent de témoins.

Le banc entre par l’accueil, le bac créatif et le modèle vide dans Chromium tactile 390 × 844, DPR 2. Il prépare un lâcher reproductible d’une libellule et de deux moustiques par les commandes internes de pose. Les trois animaux se déplacent seuls. La caméra et l’horloge sont pilotées pour la comparaison. Six prises précédemment observées sont rejouées, sans estimation de fréquence en partie libre.

Le test intercepte les traits réellement tracés dans Canvas. Il mesure la distance projetée du centre de la proie au segment terminal le plus proche la dernière image avant consommation. Ce critère graphique en unités du bac n’est ni une collision 3D ni un test de recouvrement de chaque pixel. La cible de 1,6 correspond à une tolérance visuelle pour ces six cas. Zoom ×1,2 puis retour en coupe et dessus. La vue d’ensemble garde son cadrage global. Le montage agrandit les trois détails, surtout celui du trois-quarts. Les 22 images successives de la prise 49 sont relues à 12 i/s au lieu de 60, trois fois. L’image fixe correspond à la dernière image avec la proie.

## Reproduction locale

Dans le dépôt avec le parent disponible, utiliser Python 3, Node, Playwright, Chromium, FFmpeg et DejaVu Sans. Le premier test de contact doit échouer sur le seuil, après avoir écrit les traces et les images. Sur une archive sans historique, commencer par le test après reconstruction et utiliser le patch à rebours sur une copie pour retrouver le HTML parent.

```sh
python3 assemble.py
mkdir -p ../contact
git show 2e6e79a:web/index.html >../contact/base.html
HTML=../contact/base.html REPORT_DIR=../contact/avant node tests/contact-vol.js
node tests/contact-vol.js
cmp ../contact/avant/trace.json ../contact/apres/trace.json
bash tests/clips-contact.sh
REPORT_DIR=../contact/controle FILM=1 node tests/vol.js
npm test
python3 tests/loopback.py
```

La dernière commande nécessite les deux témoins historiques ancien.html et p0.html dans le dossier parent. Les tests de toile ajoutent un fil sur le trajet pour provoquer un accrochage natif. Ils restaurent le bac enregistré avant le fil et contrôlent l’énergie et l’absence de pose transitoire fantôme. Aucun test sur Android physique. La pose reste une approximation graphique. Un suivi exact de chaque proie en profondeur ou une proie tenue après consommation demanderaient un choix distinct.
