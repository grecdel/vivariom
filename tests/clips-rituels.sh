#!/usr/bin/env bash
# REPORT_DIR contient les images du jeu enregistrées par dansbac.js, 30 Hz, 780×400.
set -eu
cd "${REPORT_DIR:?}"
font=drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
ligne(){
 local filtre=null
 case "$2" in
  mouche-drosophile) filtre='crop=464:238:206:86,scale=780:400:flags=lanczos';;
  grillon) filtre='eq=gamma=1.6';;
 esac
 echo "[$1:v]$filtre,pad=780:508:0:108:0x122922,$font:fontsize=36:x=26:y=15:fontcolor=0xffe6ac:text='$3',$font:fontsize=28:x=26:y=64:fontcolor=0xdce9da:text='$4'[v$1]"
}
film(){
 local a b
 a=$(ligne 0 "$2" "$3" "$4")
 b=$(ligne 1 "$5" "$6" "$7")
 ffmpeg -threads 2 -loglevel error -y -framerate 30 -i "$2/%d.jpg" -framerate 30 -i "$5/%d.jpg" -filter_complex_threads 2 -filter_complex "$a;$b;[v0][v1]vstack=shortest=1,pad=780:1080:0:0:0x122922,$font:fontsize=24:x=26:y=1036:fontcolor=0x9ec8ac:text='VIVARIOM    /    $8    /    VUE DE CÔTÉ'" -frames:v "${9:-140}" -an -c:v libx264 -threads 3 -crf 17 -movflags +faststart -pix_fmt yuv420p "../Vivariom-$1.mp4"
}
film Nid-1 fourmi "Fourmi rousse" "L’ouvrière saisit un œuf du nid." fourmi-noire "Fourmi noire des jardins" "Elle le dépose dans une autre cellule." COUVAIN 115
film Nid-2 fourmi-moissonneuse "Fourmi moissonneuse" "Elle tient l’œuf entre ses mandibules." fourmi-atta "Fourmi coupe-feuille" "Ici, elle porte un œuf au lieu d’une feuille." COUVAIN 118
film Araignees-Duo araignee-sauteuse "Sauteuse zébrée" "Elle lève ses pattes avant." araignee-loup "Araignée-loup" "Petits pas, puis mouvements des palpes." PARADES
film Ailes mouche-drosophile "Drosophile" "Une aile se soulève et vibre." papillon "Papillon petite tortue" "Les antennes tapotent les ailes arrière." PARADES 126
film Tandems scorpion "Scorpion languedocien" "Ils avancent et reculent, pinces jointes." escargot "Escargot petit-gris" "Les deux têtes se rapprochent lentement." RENCONTRES
film Signaux grillon "Grillon champêtre" "La nuit, le second rejoint le chanteur." gendarme "Gendarme" "Les antennes explorent le partenaire." SIGNAUX 108
film Cloportes cloporte "Cloporte" "Les antennes effleurent la carapace." cloporte-boule "Cloporte-boule" "Même espèce, même geste de contact." CONTACTS 123
film Coccinelles coccinelle "Coccinelle à sept points" "Approche, pause et examen de près." coccinelle-asiatique "Coccinelle asiatique" "Elle marque un arrêt à distance." APPROCHES 120
if test -f nid/83.jpg && test -f duo/83.jpg;then
 # La scène de colonie dure 2,8 s. Relecture à 60 % pour voir la prise puis le dépôt.
 a=$(ligne 0 nid "Fourmi rousse  ·  ralenti ×0,6" "La reine a fondé ce nid. Suivre l’œuf blanc.")
 b=$(ligne 1 duo "Sauteuses  ·  vitesse normale" "À gauche, une sauteuse lève les pattes.")
 ffmpeg -threads 2 -loglevel error -y -framerate 18 -i nid/%d.jpg -framerate 30 -i duo/%d.jpg -filter_complex_threads 2 -filter_complex "$a;$b;[v0]fps=30[ral];[ral][v1]vstack=shortest=1,pad=780:1080:0:0:0x122922,$font:fontsize=24:x=26:y=1036:fontcolor=0x9ec8ac:text='VIVARIOM    /    LÂCHER LIBRE    /    VUE DE CÔTÉ'" -frames:v 139 -an -c:v libx264 -threads 3 -crf 17 -movflags +faststart -pix_fmt yuv420p ../Vivariom-Vie-du-bac.mp4
fi
