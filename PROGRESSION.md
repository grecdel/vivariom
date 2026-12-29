# Vivariom — reprise du 29 décembre 2026 UTC

## Quelle version ouvrir ?

La branche `handoff/latest` reprend le client JavaScript et Canvas du candidat **58d629a**, avec sa filiation Git conservée dans reprise/source.bundle. Le dernier essai livré est l’édition privée 2, « Vivariom · Le bac et les 59 formes », entrée racine puis **Observer les 59 formes**. Le propriétaire retrouve le lien dans Sites ou dans le fil Vivariom. L’adresse et les preuves privées restent hors de ce dépôt public. Aucun nouveau déploiement pour cette passation.

- Base `0fdbc46d02b977317cb7d16c2b329da64b12cde3`. Les 19 commits suivants incluent les travaux des deux PR d’audit.
- Client `58d629a23cf634519b98a95b3a5f4d5af3a6e0ef`, arbre `024c8b26490a0e177b44fb6aed9314dc7dc3a8c5`.
- Distribution Sites `836eb11335292a6c4323d8c3f9b9d2126e6f7c75`. Empreintes des 22 fichiers dans [distribution.sha256](reprise/distribution.sha256). Retour arrière privé v1 d498a38.
- Aucun correctif de jeu ajouté ici. Les fichiers supplémentaires de reprise sont indépendants du moteur. La méthode suit AGENTS.md de docs/agent-handoff à ed4a4e8, enrichie de la cadence de livraison.

## Historique exact

Le connecteur GitHub transporte un instantané basé sur b7ca590. Les 17 commits suivants sont dans le petit bundle incrémental fourni. Après clonage complet, depuis client, récupérer le commit original et vérifier que le contenu du client est inchangé :

```sh
git bundle verify reprise/source.bundle
git fetch ./reprise/source.bundle refs/heads/historique-source
git rev-parse FETCH_HEAD 'FETCH_HEAD^{tree}'
git diff --exit-code FETCH_HEAD HEAD -- . ':(exclude)AGENTS.md' ':(exclude)PROGRESSION.md' ':(exclude)reprise'
```

## Jeu autonome depuis GitHub

Utiliser un répertoire parent neuf. Python 3 et Node 24 suffisent pour cet assemblage et les tests unitaires. Ne pas modifier directement les sorties générées.

```sh
git clone --branch handoff/latest https://github.com/grecdel/vivariom.git client
cd client
git status --short
git rev-parse HEAD
python3 assemble.py
sha256sum -c reprise/jeu.sha256
npm test
python3 -m http.server 8766 --bind 127.0.0.1 --directory web
```

Ouvrir http://127.0.0.1:8766/ dans un profil vierge. Le jeu est autonome. La revue vidéo intégrée nécessite l’étape suivante. Arrêter le serveur avant de continuer. Ces empreintes correspondent à la passation initiale, à mettre à jour après toute évolution validée.

## Refaire l’entrée intégrée avec les médias originaux

Le propriétaire peut récupérer **Vivariom-58d629a-passation.zip** dans ses fichiers privés. SHA-256 `5818c1e357e1e176e30c98e542cb2aec16e99f92d910fe5e394bb7a4ae0b6a47`. Les 19 MP4 et depart.png sont dans site.tar, dossier dist. Ils ne sont pas dupliqués ici. Une personne sans accès à cette archive peut assembler le jeu mais ne pourra pas reproduire les vidéos à l’identique. Dans le parent du clone, placer le ZIP puis depuis client exécuter dans une zone de travail neuve :

```sh
set -e
echo '5818c1e357e1e176e30c98e542cb2aec16e99f92d910fe5e394bb7a4ae0b6a47  ../Vivariom-58d629a-passation.zip' | sha256sum -c -
mkdir ../controle
unzip ../Vivariom-58d629a-passation.zip site.tar bac.html -d ../controle
tar xf ../controle/site.tar -C ../controle dist
python3 tests/edition_privee.py ../controle/dist 58d629a
(cd ../controle && sha256sum -c ../client/reprise/distribution.sha256)
python3 -m http.server 8767 --bind 127.0.0.1 --directory ../controle/dist
```

Ouvrir http://127.0.0.1:8767/ et contrôler la revue, les gestes et le retour au jeu. Avec Playwright et Chromium disponibles, lancer depuis un second terminal dans client, sur ce serveur isolé uniquement :

```sh
export VIVARIOM_CHROMIUM=/usr/bin/chromium
git show 0fdbc46:web/index.html > ../ancien.html
git show 0aa3883:web/index.html > ../p0.html
python3 tests/loopback.py
(cd ../controle && node ../client/tests/unique.js)
```

Le verrou npm documente Playwright. Utiliser un environnement déjà équipé ou préparer les dépendances autorisées. Le bac.html du ZIP est le témoin antérieur de migration. Celui de dist redirige vers la racine. Les outils historiques hors client sont conservés sous reprise/qa et reprise/kit. **Ne pas rejouer reprise/apply.py** sur le candidat, ses changements sont déjà présents. Les scripts de capture peuvent supposer les chemins de l’ancien atelier.

## Preuves et travail restant

Le 29 décembre, contrôle de 281 empreintes, réassemblage de biome.html identique au témoin, distribution reconstruite identique aux 22 fichiers extraits, npm test 27/27. Les sept suites Chromium et les parcours finaux sont historiques. Leurs journaux restent dans l’archive. La visite privée antérieure a confirmé l’entrée, la revue et le retour. Aucun essai physique Android ou TalkBack confirmé.

- **P0** Vérifier export, quota et reprise sur copie. L’album IndexedDB reste distinct des données biome_ exportées. Vérifier la promesse affichée et l’ancien lien de partage.
- **P1** Coupe → Dessus → ¾ repasse par Coupe. Une variante de routage essayée en mémoire a satisfait 4 cas sur 4 contre 3 sur 4. Aucun patch persistant ni validation visuelle de cette variante. Contrôler zoom, occultation, vues dorsales et charges sur le même bac.
- **DA** Conserver abeille, phasme, pixel art 2,5D, échelles, comportements et stades autonomes, cadran, neuf pictogrammes, couvain, parades et chasses. Les 59 formes comprennent des variantes. Les séquences préparées ne prouvent pas la fréquence spontanée.
- **P2** Après validation graphique, gameplay, un bac gratuit complet, Atelier enrichi, widget animé en coupe, français puis anglais. Aucun prix à déduire. Aucun retour de Bestioles.

Voir AGENTS.md pour les méthodes disponibles selon l’environnement, les relectures indépendantes, les comparaisons visuelles et les règles de passation. Aucun de ces outils d’équipe n’est une dépendance du jeu.
