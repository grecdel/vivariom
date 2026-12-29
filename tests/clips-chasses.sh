#!/usr/bin/env bash
set -eu
cd "${REPORT_DIR:?}"
font='drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
film(){
 cmp "old/$1.json" "new/$1.json"
 ffmpeg -hide_banner -loglevel error -y -threads 2 -framerate 24 -i "old/$1/%d.jpg" -framerate 24 -i "new/$1/%d.jpg" -filter_complex_threads 2 -filter_complex "
 [0:v]pad=780:504:0:124:0x102822,$font:fontsize=35:x=26:y=18:fontcolor=0xffdfa0:text='$2',$font:fontsize=29:x=26:y=74:fontcolor=0xe1ead9:text='AVANT   /   $3'[a];
 [1:v]pad=780:472:0:92:0x102822,$font:fontsize=29:x=26:y=31:fontcolor=0xffdfa0:text='ESSAI   /   $4'[b];
 [a][b]vstack,pad=780:1056:0:0:0x102822,$font:fontsize=25:x=26:y=1002:fontcolor=0xb5d9d0:text='VIVARIOM   /   MÊME SCÈNE   /   RALENTI ×0,4',scale=out_range=tv,format=yuv420p" -threads 2 -frames:v 132 -an -c:v libx264 -crf 17 -movflags +faststart "../Vivariom-Chasse-$5.mp4"
}
film larvelib 'Larve de libellule' 'Masque fixe à la capture' 'Le masque se déplie et se referme' Masque
film gerris 'Gerris' 'Glisse à la surface' 'Les pattes avant se referment' Gerris
if test -e dos/gerris/131.jpg;then
 for id in gerris larvelib;do cmp "dos/$id.json" "old/$id.json";done
 ffmpeg -hide_banner -loglevel error -y -threads 2 -framerate 24 -i dos/larvelib/%d.jpg -framerate 24 -i dos/gerris/%d.jpg -filter_complex_threads 2 -filter_complex "
 [0:v]pad=780:504:0:124:0x102822,$font:fontsize=35:x=26:y=18:fontcolor=0xffdfa0:text='La mare vue de dessus',$font:fontsize=29:x=26:y=74:fontcolor=0xe1ead9:text='Larve de libellule   /   Masque articulé'[a];
 [1:v]pad=780:472:0:92:0x102822,$font:fontsize=29:x=26:y=31:fontcolor=0xffdfa0:text='Gerris   /   Pattes antérieures'[b];
 [a][b]vstack,pad=780:1056:0:0:0x102822,$font:fontsize=25:x=26:y=1002:fontcolor=0xb5d9d0:text='VIVARIOM   /   DEUX CAPTURES   /   RALENTI ×0,4',scale=out_range=tv,format=yuv420p" -threads 2 -frames:v 132 -an -c:v libx264 -crf 17 -movflags +faststart "../Vivariom-Chasse-Dessus.mp4"
fi
