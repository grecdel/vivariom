# AGENTS.md — Vivariom

La référence de conception est le jeu complet de simulation d'écosystème, en JavaScript/canvas, jouable hors ligne. Le jeu reste en français et anglais selon la stabilité des textes, et la DA ne doit pas être modifiée sans essai comparatif. Le guide existant `CLAUDE.md` contient les points d'entrée et les anciens choix ; lire seulement les sections utiles. Les anciennes mentions de Bestioles et la publication automatique ne constituent plus une consigne de développement : ne pas réintroduire ce module dans le nouveau vivarium ; ne pas publier.

## Reprise au 28 décembre 2026 — état vérifiable dans Git
- Base publique `main` : `0fdbc46d02b977317cb7d16c2b329da64b12cde3`. PR brouillon [#1 fiabilité](https://github.com/grecdel/vivariom/pull/1) et [#2 phase 2](https://github.com/grecdel/vivariom/pull/2) encore ouvertes, non fusionnées. Elles ne sont pas la preuve d'une version installée.
- Des révisions graphiques et validations de candidats sont réalisées séparément ; récupérer avec l'intégrateur la référence de test la plus récente, son SHA, ses preuves et les éléments source nécessaires avant toute reprise. Ne pas repartir du vieux README en supposant qu'il reflète le candidat. Les éléments privés ne sont pas inscrits dans ce dépôt public.
- Priorités : P0 intégrité de sauvegarde/import, albums et migration, reproductibilité du candidat ; P1 cohérence des trois vues, zoom et gestes, lecture de l'échelle et animation ; P2 campagne et atelier, widget Android à évaluer, ergonomie et traduction après validation. Aucun test physique Android affirmé ici. Ne pas ouvrir les travaux de gameplay avant validation graphique.

## Contrats de conception
- Abeille et phasme : références du pixel art plat 2,5D, détails propres à chaque espèce, sans uniformiser les silhouettes. Échelles crédibles à zoom égal, mêmes bacs en coupe/3-quarts/dessus avec transitions cohérentes. Tester la reconnaissance sans étiquette, poses comparables, silhouettes et appendices lisibles.
- Vie indépendante : déplacement, prédation, transport du couvain, parades et stades biologiques propres à l'espèce ; ne pas inventer de chasse pour un détritivore ou d'actions pour un stade immobile. Les animaux agissent d'eux-mêmes ; l'observation et le zoom ne déplacent pas l'animal. Carnet pour les phénomènes invisibles.
- Conserver sauvegardes, états des bacs, variantes, galerie, progression, contacts et clés publiques des données ; tester hors ligne. Widget éventuel spécifique à Vivariom, coupe, animation des insectes, sans dépendance de Bestioles.
- Priorité : `audit-interface`, `gameplay-qa`, `optimisation-moteur` pour Canvas/PWA. Pas de nouvelle bibliothèque 3D sans justification.

## Repères et tests présents sur la base
`assemble.py` assemble `biome.html` et `web/`, ne pas éditer les sorties seules. `biome_core.js`/ `biome_main.js` simulation ; `profile.js`, `topview.js`, `bascule.js` vues ; `devices.js` gestes/appareils ; `save.js` sauvegardes ; `variants.js` variantes ; suivre les détails de `CLAUDE.md`.
Tests documentés sur cette base (local, Node/Playwright avec navigateur installé) :
```sh
python3 assemble.py
node tests/fixcheck.js
node tests/all_lv.js
node tests/sauvegarde.js
node tests/appli_web.js
node tests/salle.js
node tests/bascule.js
node tests/tiroir.js
DIFF=normal node tests/duree.js
```
Ces commandes sont des repères, pas des exécutions nouvelles. Choisir la suite adaptée et consigner les résultats. Les workflows Pages et Bestioles peuvent publier sur main ; n'exécuter aucun `workflow_dispatch` de publication.

## Méthode de travail (pour tout agent)
1. Lire ce fichier avant toute modification, puis `README.md`, `CLAUDE.md` et les notes ciblées. Les décisions ultérieures validées et consignées ici priment sur les anciennes notes contradictoires. Vérifier `git status --short`, la branche, le SHA (`git rev-parse HEAD`), la cible et les changements en cours ; ne pas effacer le travail d'autrui. Comparer avec le dernier candidat testable, pas seulement avec main. Utiliser une branche/copie de travail dédiée, sans fusion ou publication automatique.
2. Cadrer en quelques lignes : problème observable, résultat attendu, contraintes, hypothèses et critères vérifiables. Classer P0 (bloquant, sécurité/données), P1 (qualité/usage), P2 (extension). Étudier les options avant une refonte et demander la validation humaine pour changements de règle, DA ou décisions produit importantes.
3. Équipe selon la taille du chantier : pilote/intégrateur unique ; spécialistes logique/données, interface/DA, performance et QA ; relecture indépendante, tests sur des copies ou périmètres non concurrents. Un seul intégrateur assemble les changements et tient ce fichier à jour. Pas de doublons ni de tâches sans résultat exploitable.
4. Reproduire le défaut sur le candidat réel ; écrire le test de non-régression avant correction lorsque possible ; modifier au minimum, mesurer avant/après, tester et vérifier l'entrée utilisateur réelle. Ne pas masquer les problèmes, supprimer arbitrairement un test, ou confondre résultat simulé, émulateur, navigateur et appareil physique.
5. Contexte compact : lire d'abord l'index, les décisions et les fichiers utiles ; `git diff`, `rg`/ripgrep, ast-grep ou carte de symboles Aider si disponibles et utiles. Vérifier le code réel et les symboles avant modification. Ne pas charger systématiquement tout l'historique, les binaires ou tous les journaux.
6. Livraison : un seul candidat de validation à jour (même entrée privée ou même canal d'essai), référencé par SHA, version interne et empreinte de l'artefact. Après intégration, vérifier sur le candidat assemblé : démarrage, parcours critique, nouveaux comportements/rendus, sauvegarde, redémarrage, retour arrière. Fournir captures comparables (même cadrage, échelle, appareil) ou preuve de test. L'artefact ne vaut pas déploiement ; ne jamais annoncer un ancien candidat comme nouveau. Aucun changement de main, lancement de CI de publication, mise en production, achat, compte, ni publication Play Store sans accord spécifique.
7. À chaque fin de lot : compléter la section « Passation » avec date UTC, SHA de base et SHA source testé, branche, fichiers modifiés, commandes exactes et résultats, candidat effectivement accessible et empreinte (si pertinent), limites/échec, prochain P0/P1/P2 et décision attendue. Si aucun changement, conserver l'état précédent et dater la vérification. Maintenir les preuves et les états séparément des promesses. Ne pas créer un nouveau checkpoint pour cacher une intégration manquante. Les journaux détaillés restent dans les notes existantes ou le dossier de contrôle. Ne publier ni secrets, données personnelles, accès privés ni preuves confidentielles dans le dépôt.

## Outils et skills : sélectionner, pas empiler
- `gstack-workflows` : cadrage, revue de plan, design, revue de code, build-check, QA, sécurité, CI, préparation de livraison et passation.
- `matt-pocock-skills` : diagnostic, TDD, architecture/domaine, refactorisation, prototype, specs/tickets et handoff.
- `karpathy-guidelines` : hypothèses explicites, solution simple, changements chirurgicaux, critères de réussite.
- `conception-jeux-protegee`, `audit-projets`, `audit-interface`, `gameplay-qa`, `optimisation-moteur` : choisir selon la tâche et le moteur. `audit-3d` et `animation-3d` uniquement lorsqu'une véritable scène/animation 3D le justifie.
- `sound-design-toolkit` si besoin : Openverse (sons non musicaux, licence vérifiée), Clipwing Real SFX pour placement temporel (vérifier licence et accès), Earshot pour bruitage original. Musique originale/licenciée uniquement, pas de recréation de musique protégée. Ne jamais présenter ces outils comme des dépendances installées du logiciel : ces noms sont des méthodes/skills d'agents, disponibles selon l'environnement. Aucun téléchargement, permission ou installation systématique ; vérifier version, provenance, coût et gain mesurable, et préférer les outils natifs.

## 12 critères de contrôle (adapter à la tranche)
1. Vision, périmètre, DA et décisions validées.
2. Architecture, modularité, contrats et dette technique.
3. Build reproductible, versions, dépendances et licences.
4. Gameplay/pédagogie, règles, progression et cohérence.
5. UI/UX, lisibilité, parcours, gestes et rotation.
6. Rendu, animation, échelle et style.
7. Audio, accessibilité et localisation.
8. Fiabilité des données, sauvegarde/reprise, migrations, export et retour arrière.
9. Sécurité, permissions, vie privée, hors ligne et absence d'effets externes inattendus.
10. Performance, ressources, démarrage et fluidité sur cibles réelles.
11. QA : cas limites, non-régression, tests déterministes et validation humaine.
12. Livrable, preuve, distribution autorisée et passation. Pour chaque critère : état vérifié / reste à vérifier / non applicable justifié ; ne pas inventer de résultats.

## Format de passation à maintenir
```text
Date UTC :
Branche / base SHA / source SHA :
Candidat réellement testé (version / hash) :
Changements :
Tests (commandes + résultats + environnement) :
Limites / décisions attendues :
Prochaine étape (P0 / P1 / P2) :
```

## Direction d'animation — prévisualisation à quatre pistes (à appliquer, pas encore validée)

Inspiration méthodologique : [reel dryxio.us](https://www.instagram.com/reel/DhNtgN-vbmn/). Il s'agit d'une adaptation propre à Vivariom, ni d'une installation du skill du créateur, ni d'une affirmation de reproduire son procédé exact.

- **Mouvement** : documenter le geste naturel et le rôle de l'espèce (anticipation, accélération/freinage progressifs, inertie, prolongement et chevauchement des mouvements, contacts et attaches). Aucun mouvement décoratif ne doit remplacer un comportement biologique : l'œuf suit les mandibules en virage, l'objet transporté se détache réellement, les pattes restent au sol quand elles prennent appui. Pas d'exagération arbitraire.
- **Lumière** : intention, contraste et hiérarchie du point d'intérêt dans les trois vues, en respectant le cycle lumineux du bac, les ombres et le pixel art. Pas d'effet qui brouille les silhouettes ou change l'échelle apparente.
- **Caméra** : intention de cadrage, continuité et occultation cohérente en coupe, trois-quarts et dessus, sprites plats 2,5D. Caméra d'observation contrôlée par le joueur (zoom sans déplacement des animaux), pas de caméra cinématique ou de secousse imposée au gameplay ; respecter les options de mouvement réduit.
- **Son** : bruitage original ou sous licence vérifiée, rare et synchronisé à un geste/contact réel, silence intentionnel lorsqu'aucun bruit utile n'est perceptible. Pas de musique protégée reconstruite ou de son présenté comme entendu si seule l'onde a été inspectée.

Prévisualiser dans le moteur Canvas existant : quatre pistes alignées sur une ligne commune (événements/états et temps/image pour la capture), avec déclencheur, pose initiale, contacts, interruption possible, retour au repos, repères lumière/cadrage/son et contraintes de coût. En simulation, piloter les pistes par les états et événements réels plutôt que par une séquence filmée à durée arbitraire. Livrer un avant/après au même cadrage, éclairage, échelle, cadence et graine ; contrôle visuel distinct des tests de logique/contacts, des mesures de performance, du test d'accessibilité et de la vérification d'écoute réelle. Aucun résultat visuel, auditif ou sur appareil physique n'est déclaré acquis à ce stade. Ne pas ajouter de dépendance ni changer la DA.

## Revue de spécifications et redline visuelle — méthode pilote (non encore appliquée ni validée)

### Spécifications à fort impact
Pour une fonctionnalité majeure, une règle importante ou un changement d'architecture, adapter le principe [Elephant-Goldfish](https://github.com/google/elephant-goldfish-model) (Google, Apache-2.0) :
- Un auteur-intégrateur garde le contexte et rédige une spécification versionnée : besoin, périmètre, invariants, contraintes, alternatives, cas limites, critères d'acceptation et références aux fichiers/commits exacts.
- Deux ou trois relecteurs indépendants, chacun avec un contexte réellement neuf : uniquement la spécification, ses sources exactes et son angle de revue, sans conclusions des autres ni historique de l'auteur. Expliquer si cette indépendance n'est pas possible ; ne pas inventer une validation ou multiplier les relectures mécaniquement.
- Chaque défaut remonte avec preuve vérifiable (fichier/ligne, règle ou cas reproductible), gravité, conséquence et critère d'acceptation proposé. L'intégrateur réconcilie contradictions et doublons ; le propriétaire tranche les vrais arbitrages. Figer la version retenue, revoir les points bloquants, puis implémenter/tester.
- Pas de cérémonial supplémentaire pour une petite correction évidente : diagnostic ciblé, test de non-régression et relecture normale suffisent. Ne pas installer le système natif ni imposer un nombre fixe de dix agents.

### Redline UI à partir de captures réelles
Méthode inspirée de [Unslop](https://github.com/heydamir/unslop), Damir Sokolovsky (CC BY 4.0), adaptée au projet. D'abord préciser l'identité visuelle et le parcours, puis annoter les zones génériques, ambiguës ou inutilisables sur des captures du candidat (même scène, cadrage, échelle, écran, état). Examiner disposition/espacements, typographie, couleurs, libellés, icônes, mouvement, contraste et accessibilité tactile/clavier selon plateforme. Pour chaque anomalie : priorité, raison concrète, correction proposée et test d'acceptation visuel/fonctionnel. Comparer les retouches au même point de vue. Ne pas uniformiser les jeux en une interface moderne générique, ne pas introduire de service payant ou de plugin natif. Ces inspirations constituent des méthodes d'équipe documentées, pas des dépendances installées.

**Application à Vivariom :** relectures distinctes de la cohérence biologique et progression (espèces/cycles), des contrats de vue/sauvegarde, puis de l'observation, des gestes et de l'accessibilité. Captures du même bac avec les trois vues, mêmes paramètres d'éclairage et échelle ; conserver le pixel art et la primauté du vivant. La redline doit clarifier icônes/cadrans, onglets, échelles et lisibilité sans ajouter d'habillage ou d'animations qui masquent la simulation. Ne pas confondre maquette et candidat effectivement jouable.

## Vidéos et cinématiques pré-rendues — méthode de montage pilote

Adaptation du [guide de workflow cinématique](https://github.com/cth9191/cpp-motion-guide/blob/main/WORKFLOW.md), présenté par chase.h.ai. Ce processus ne concerne que les trailers, cinématiques et vidéos pré-rendues, pas les états de jeu ni les interactions :
1. Établir la liste des plans : intention, cadrage, mouvement, raccord, durée, nombre de trames au fps cible, piste sonore et continuité.
2. Prévisualiser les mouvements et le montage en rough animation/graybox hors ligne, puis valider séparément la direction artistique et les ressources visuelles. Assembler un premier montage en basse résolution avant le rendu final.
3. Corriger le seul plan défectueux lorsque c'est possible ; remplacer ce segment localement avec FFmpeg et conserver les autres plans inchangés. Vérifier les raccords, le fps, la durée exacte, la continuité et la synchronisation audio, les droits des ressources et le rendu HD final. Regarder et écouter le résultat si possible ; déclarer clairement les tests non effectués.
Méthode documentée, pas encore appliquée ni validée ici. Pas d'installation du kit d'origine, de dépendance supplémentaire du jeu, de changement de main ni de publication.

**Application à Vivariom :** vidéo illustrative et capture de la simulation réelle restent deux formats distincts, clairement identifiés. Ne pas mettre en scène un comportement autonome de façon à le faire passer pour une fonction jouable : capture à états/graine contrôlés, biologie et échelle cohérentes, pixel art 2,5D et comportement autonome conservés. Une cinématique ne valide pas les comportements du moteur.

## Passation du 29 décembre 2026 UTC

Lire [PROGRESSION.md](PROGRESSION.md) en premier pour les références, commandes et limites actuelles. Base 0fdbc46, source testée 58d629a, branche de reprise handoff/latest. Les notes plus anciennes décrivent leur propre étape. Assemblage identique et 27 tests Node réussis. Prochain contrôle P0 sur les sauvegardes et photos, P1 sur les raccords de vues.

À chaque amélioration indépendante validée, enregistrer le code, les preuves partageables et la progression, puis pousser la branche de reprise sans forcer. Actualiser le seul essai privé autorisé dès que la tranche fonctionne et vérifier ce que le joueur ouvre. Distinguer code poussé, travail en cours et livraison confirmée. Garder les accès, captures et journaux privés hors du dépôt public. Ne pas attendre un lot plus grand pour livrer une tranche prête.

## Production d'assets 3D — référentiel v1.4 (29 décembre 2026)
Ces outils sont autorisés comme pistes de production, pas des dépendances installées ni une autorisation de service externe. **Priorité pilote** : [Blender MCP](https://github.com/ahujasid/mcp-for-blender) pour retouches sur copie isolée (port local uniquement, mode sécurisé `BLENDER_MCP_SAFE_MODE=1`, télémétrie désactivée si possible, droits minimaux, version et risques contrôlés), [UniRig](https://github.com/VAST-AI-Research/UniRig) pour squelettes/poids de skinning (MIT, vérifier aussi les poids exacts et dépendances), [Poly Haven](https://polyhaven.com/fr/license) pour ressources CC0 (provenance et [conditions API](https://polyhaven.com/our-api) si accès live). **Expériences** : [MapAnything Apache](https://huggingface.co/facebook/map-anything-apache) uniquement sur photos autorisées, et [TRELLIS.2](https://github.com/microsoft/TRELLIS.2) MIT si NVIDIA 24 Go VRAM disponibles. **Exclure** [Hunyuan3D 2.1](https://github.com/Tencent-Hunyuan/Hunyuan3D-2.1/blob/main/LICENSE) : licence et résultats hors UE ; pas de contournement. Vérifier licences code/poids/données/assets, version et empreinte. Préserver la DA et les modèles validés ; contrôler géométrie, normales, UV, matériaux, échelle, rig/contacts, clipping, export/import, triangles, textures et performances sur la cible. Revue indépendante et vrais comparatifs avant/après, aucune intégration d'un asset non qualifié. Aucun téléchargement massif, exécution de script tiers ou coût/service externe implicite. Ne pas embarquer les modèles de production dans le jeu.

**Application :** Seulement pour références d'anatomie, textures/décors ou prototype d'animation hors jeu si justifié. Les sprites plats pixel art 2,5D, références abeille/phasme et silhouettes biologiques restent la règle. Aucun passage à la 3D ni changement de style imposé.
