#!/bin/bash
set -eu
cd "${REPORT_DIR:-../contact}"
font=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
input=()
for mode in top side ens; do
 for dir in avant apres; do
  input+=(-framerate 12 -i "$dir/$mode%d.png")
 done
done
label="drawtext=fontfile=$font:fontcolor=0xf6edd4:fontsize=32:x=(w-tw)/2:y=9"
row='hstack,pad=768:324:0:54:0x16282a'
ffmpeg -loglevel error -y -filter_complex_threads 2 "${input[@]}" -filter_complex "
[0:v][1:v]$row,$label:text='Dessus · pattes avant'[a];
[2:v][3:v]$row,$label:text='Côté'[b];
[4:v][5:v]$row,$label:text='Trois-quarts · détail agrandi'[c];
[a][b][c]vstack=3,pad=768:1140:0:104:0x102022,
drawbox=x=382:y=158:w=4:h=270:c=0x102022:t=fill,drawbox=x=382:y=482:w=4:h=270:c=0x102022:t=fill,drawbox=x=382:y=806:w=4:h=270:c=0x102022:t=fill,
$label:text='Libellule  /  Prise en vol',
drawtext=fontfile=$font:fontsize=34:fontcolor=0xffca83:x=192-tw/2:y=58:text='AVANT',
drawtext=fontfile=$font:fontsize=34:fontcolor=0x99e4c5:x=576-tw/2:y=58:text='ESSAI',
drawtext=fontfile=$font:fontsize=28:fontcolor=0xffca83:x=(w-tw)/2:y=1095:text='Ralenti ×5  ·  même prise répétée 3 fois',
loop=loop=2:size=22:start=0" -c:v libx264 -threads 3 -crf 15 -pix_fmt yuv420p -movflags +faststart -an ../Vivariom-Contact.mp4
ffmpeg -loglevel error -y -ss 1 -i ../Vivariom-Contact.mp4 -frames:v 1 ../Vivariom-Contact.png
