#!/usr/bin/env bash
set -eu
cd "${REPORT_DIR:?}"
font='drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
film(){
 for d in new top;do cmp "old/$1.json" "$d/$1.json";done
 local n=$2 rate=$3
 local filt="trim=end_frame=$n"
 if [ "$1" = libellule ];then filt="$filt,loop=loop=1:size=$n:start=0";fi
 ffmpeg -hide_banner -loglevel error -y -threads 2 -framerate "$rate" -i "old/$1/%d.jpg" -framerate "$rate" -i "new/$1/%d.jpg" -framerate "$rate" -i "top/$1/%d.jpg" -filter_complex_threads 2 -filter_complex "
 [0:v]pad=780:564:0:124:0x102822,$font:fontsize=37:x=26:y=18:fontcolor=0xffdfa0:text='$4',$font:fontsize=28:x=26:y=76:fontcolor=0xe1ead9:text='AVANT   /   Vue de côté'[a];
 [1:v]pad=780:514:0:74:0x102822,$font:fontsize=28:x=26:y=23:fontcolor=0xffdfa0:text='ESSAI   /   $5'[b];
 [2:v]pad=780:514:0:74:0x102822,$font:fontsize=28:x=26:y=23:fontcolor=0xffdfa0:text='ESSAI   /   Même instant vu de dessus'[c];
 [a][b][c]vstack=inputs=3,$filt,pad=780:1656:0:0:0x102822,$font:fontsize=24:x=26:y=1613:fontcolor=0xb5d9d0:text='VIVARIOM   /   $6',scale=out_range=tv,format=yuv420p" -threads 3 -an -c:v libx264 -crf 16 -movflags +faststart "../Vivariom-Vol-$7.mp4"
}
film libellule 60 24 'Libellule en chasse' 'Les pattes forment un panier' 'RALENTI ×0,4   /   SÉQUENCE REJOUÉE' Libellule
film papillon 180 30 'Petite tortue sur une fleur' 'La trompe se déroule' 'RALENTI ×0,5' Papillon
