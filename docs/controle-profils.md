# Reprise locale après 0aa3883

La partie sauvegardes est séparable du rendu. Ne pas fusionner ni déployer. Aucun travail sur les APK.

## Contrat de reprise

- menu.js et salle2.js partagent validateSavedTank. Le contrôle structurel précède la résolution des identifiants SPI et VSP. Une variante de colonie doit être une fourmi. Un œuf temporisé doit avoir une espèce reconnue. Les œufs historiques sans métadonnées restent lisibles.
- save_storage.js vérifie chaque bac indexé présent avant restauration globale. Une fiche neuve peut être vide. Deux identifiants identiques sont refusés. Les données sans fiche ne sont pas nettoyées.
- tests/advanced.js construit dans un bac forêt une reine et des ouvrières noires, une chambre, un œuf de colonie, une Phryne témoin et une ponte de phasmes épineux. Ces états sont injectés, les âges avancés et les décès forcés. L'import, l'éclosion, le retour à la salle et le rechargement utilisent le jeu. Le second bac est une copie témoin. Les droits Atelier ne sont pas présents dans cette branche.
- Rejouer depuis la racine avec Node, Playwright et Chromium. Préparer ../ancien.html depuis web/index.html de 0fdbc46 et ../p0.html depuis 0aa3883. Lancer python3 assemble.py, npm test puis python3 tests/loopback.py. Le serveur éphémère sur 127.0.0.1 sert les HTML aux trois tests normalement lancés depuis file://. Les 404 d'icônes et du service worker sur ces seules pages ne valident pas l'installation PWA. Refaire avec VIVARIOM_PRIOR=../p0.html SEED=1837 node tests/advanced.js. Exporter VIVARIOM_CHROMIUM=/usr/bin/chromium selon la machine.

## Contrat graphique

Lancer web/index.html sur une origine locale isolée. Ajouter ?profils=1 à l'adresse pour le pilote. Sans option, les dessins natifs restent actifs. Aucun paramètre de simulation, niveau ou visiteur supplémentaire. Le pilote inclut les PNG dans le HTML, même désactivé.

Les images de 420 × 330 viennent des patchs Profils et Essai-25D. art/profils.js reprend les pivots et le cycle corrigé de Cadence. art/dorsal.js est la reconstruction précédemment retenue pour l'abeille. assemble.py ajoute au chargement le signal de disponibilité du dessin dorsal. art/raccord.js branche les deux rendus sur drawProfile et drawCreature, annule le facteur local sp.sf une fois et conserve la taille corporelle de realLen. La coupe et le trois-quarts partagent le profil. Le phasme du dessus reste le profil tourné dans le plan. Aucun nouveau dessin dorsal. Tiges en coupe, variantes, malades, âgés et jeunes conservent le dessin du jeu. La caméra P0 n'est pas celle de la V7.

Créer deux répertoires vides, exporter REPORT_DIR et, pour le film seulement, FRAMES. Exécuter node tests/art.js, node tests/planche.js et node tests/silhouettes.js. Le test passe par l'accueil et la campagne, place deux sujets dans la première mission en mémoire, puis compare les onglets et six relevés sur trois secondes autonomes. Les graines sont réinitialisées avant la mission, les placements, les sondes et le mouvement. Les relevés ne constituent pas une preuve d'identité pour toute partie. Le film reproduit un demi-tour guidé avec moveBody et les fonctions de dessin, à deux grossissements. Encodage local facultatif avec FFmpeg.

    ffmpeg -framerate 60 -i "$FRAMES/0-%d.png" -framerate 60 -i "$FRAMES/1-%d.png" -filter_complex hstack -c:v libx264 -crf 16 -pix_fmt yuv420p -movflags +faststart profils.mp4

Les sondes comparent 12 images par angle à vitesse imposée sur fond transparent. Les coordonnées restent fixes. L'immobilité dans le test ne prouve pas l'absence de mouvement naturel. À suivre en priorité dans un vrai bac avec une chenille en chrysalide, puis les stades larvaires et les variantes. Vérifier l'orientation du phasme à plat avant toute généralisation. Garder les autres planches et prototypes en attente de confirmation de provenance.
