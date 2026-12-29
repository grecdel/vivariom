# Couvain et rencontres dans le bac créatif

Point de départ local 8c52320. Aucun serveur additionnel. La campagne et le replay gardent leurs règles. Les rencontres restent des interactions visuelles, sans sexe persistant ni fécondation déclenchée. Elles prennent du temps aux animaux dans le bac créatif. Leurs effets à long terme sur la population ne sont pas quantifiés.

## Voir les actions

Dans un bac créatif, choisir la vue de côté. Introduire plusieurs fourmis du même type près de la première, qui fonde la colonie. Laisser creuser la reine et grossir la chambre. Zoomer sur les œufs clairs. Une ouvrière disponible emprunte les galeries, saisit un œuf puis le pose ailleurs dans la chambre. Le modèle du nid ne contient que des œufs avant la naissance des ouvrières. Il n’y a donc aucune larve portée ici.

Pour les rencontres, laisser des adultes de même variante s’approcher sur un sol dégagé à des profondeurs proches. Pour le grillon, attendre la nuit et un chant. Une sélection indique le geste en cours. Aucun bouton de parade. Une rencontre dépend des trajectoires et peut être interrompue.

## Contrat et limites

- rencontres.js réserve un œuf existant par ouvrière. Chemin BFS, préférence de dépôt et délais sont des conventions du jeu. L’âge de l’œuf continue de progresser. Sauvegarder pendant le transport conserve sa dernière cellule et son âge. Le travail précis, les temporisations et les duos sont transitoires. Une reprise ne garantit donc pas la même pose. Une autre tâche de rangement peut commencer après rechargement.
- biome_main.js exécute les décisions dans la simulation. Les dessinateurs anatomie*.js, dorsales.js, dessus.js, famille_art.js et topview.js lisent ces décisions. Les détails de contact sont travaillés de profil. Le dessus ne restitue pas chaque geste fin. Le nid s’observe en coupe. Aucune refonte de l’abeille ou du phasme.
- Les rôles d’initiateur et de partenaire sont locaux. Les prises de pinces ou contacts sont dessinés par alignement de silhouettes. Les séquences sont abrégées. Pas de nouvelle règle de ponte, de calendrier saisonnier ni d’attribution permanente d’un sexe. Les seuils de distance, âge, énergie et durée sont des réglages de simulation.
- 4 variantes ouvrières partagent le transfert d’œufs. 12 entrées adultes ont 11 séquences. Les deux cloportes sont inscrits sous le même nom scientifique. Les autres espèces et les jeunes n’ont pas reçu une parade générique. Ce lot ne couvre pas tout le bestiaire.

## Références de gestes

Ces sources orientent la représentation et ne valident pas les valeurs du jeu.

- Transport de couvain chez les coupe-feuilles, modèle partagé dans le jeu avec les autres fourmis. https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0097872
- Salticus scenicus, pattes avant et décalage latéral. https://britishspiders.org.uk/sites/default/files/2020-08/Salticus_online.pdf
- Pardosa amentata, palpes et pas courts. https://publish.iupress.indiana.edu/read/how-animals-communicate/section/e6cc9a19-f5a7-4ee7-9304-d2f08eaae3a2
- Drosophila melanogaster, vibration unilatérale. https://pmc.ncbi.nlm.nih.gov/articles/PMC8612648/
- Aglais urticae, antennes sur les ailes postérieures. https://www.ukbutterflies.co.uk/species.php?species=urticae
- Buthus occitanus, promenade à deux. https://mds.marshall.edu/euscorpius/vol2011/iss117/1/
- Gryllus campestris, approche à l’appel. Scheuber, Jacot et Brinkhof, « Condition-dependent signaling affects male sexual attractiveness in field crickets ». Seul le rapprochement est illustré. Les MP4 sont muets.
- Cornu aspersum, rapprochement des têtes. https://www.researchgate.net/publication/237154316_A_mechanism_aiding_simultaneously_reciprocal_mating_in_snails
- Premiers contacts seulement pour Pyrrhocoris apterus (https://www.jstor.org/stable/4533355) et Armadillidium vulgare (https://onlinelibrary.wiley.com/doi/full/10.1002/ece3.3858).
- Seules les phases d’approche et d’examen des coccinelles sont montrées. « The reproductive behaviour of an aphidophagous ladybeetle, Coccinella septempunctata » et Obata (1987) pour Harmonia axyridis.

## Reproduire sur copie

Depuis la racine du dépôt avec Playwright, Chromium dans /usr/bin, FFmpeg et DejaVu Sans. Les essais utilisent un profil Chromium jetable à 390 × 844. Ils ouvrent le menu du bac et un modèle forêt par touches simulées. Le banc instrumente ensuite la boucle du jeu en mémoire, avec un pas de 1/30 s. Il ne valide ni une cadence matérielle, ni le tactile Android. La caméra de prise de vue cadre le canevas sans interface. La drosophile est agrandie et l’exposition nocturne du grillon est relevée dans le montage.

```sh
python3 assemble.py
npm test
VIVARIOM_CHROMIUM=/usr/bin/chromium python3 tests/loopback.py
node tests/dansbac.js
LIBRE=1 node tests/dansbac.js
export REPORT_DIR="$(mktemp -d)"
NID=1 node tests/dansbac.js
DUO=araignee:sauteuse node tests/dansbac.js
FILM=fourmi,fourmi:noire,fourmi:moissonneuse,fourmi:atta,araignee:sauteuse,araignee:loup,mouche:drosophile,papillon,grillon,scorpion,escargot,gendarme,cloporte,cloporte:boule,coccinelle,coccinelle:asiatique N=140 node tests/dansbac.js
bash tests/clips-rituels.sh
```

Vie-du-bac montre deux lâchers séparés via tapAction, avec les stocks de test nécessaires. En haut, cinq introductions de fourmis et aucune chambre préconstruite, puis le passage à 0,6× du premier transfert. En bas, huit sauteuses en vitesse normale. Des animaux passent devant. Les huit autres vidéos utilisent des chambres ou des paires proches préparées au départ. Aucun déplacement piloté pendant la prise. Le montage synchronise deux observations distinctes. Les rapports LIBRE comptent le début de la séquence après rapprochement et essaient au plus trois graines de hasard. Les distances initiales sont adaptées à la taille et la profondeur initiale est commune. Les gros plans vérifient séparément les fins de gestes et le retour à l’activité.

Prochaine étape proposée, mesurer la fréquence réelle des rencontres sur de longues parties libres puis documenter les espèces restantes avant tout élargissement.
