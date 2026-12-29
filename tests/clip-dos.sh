#!/bin/bash
set -eu
cd "${REPORT_DIR:?dossier avant et apres}"
args=()
for sujet in toile loup saut; do
 for etat in avant apres; do args+=(-framerate 30 -i "$etat/$sujet%d.png"); done
done
style="drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:fontsize=30:fontcolor=0xf4deb0"
ffmpeg -v error -y "${args[@]}" -filter_complex "
[0:v][1:v]hstack,pad=776:356:0:60:0x10251f,$style:text='Épeire   ·   toile et capture':x=24:y=14[a];
[2:v][3:v]hstack,pad=776:356:0:60:0x10251f,$style:text='Araignée-loup   ·   cocon porté':x=24:y=14[b];
[4:v][5:v]hstack,pad=776:356:0:60:0x10251f,$style:text='Sauteuse   ·   guet et bond':x=24:y=14[c];
[a][b][c]vstack=inputs=3,pad=776:1192:0:62:0x254239,$style:text='AVANT':x=128:y=17,$style:text='APRÈS':x=510:y=17,drawbox=x=386:y=0:w=4:h=62:color=0x10251f:t=fill,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:fontsize=25:fontcolor=white:text='Rendus isolés du jeu   /   agrandissements distincts':x=34:y=1150,split=2[normal][slow];[slow]setpts=2*PTS[half];[half]drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:fontsize=22:fontcolor=white:text='× 0.5':x=360:y=22[replay];[normal][replay]concat=n=2:v=1:a=0[out]" -map '[out]' -fps_mode vfr -threads 3 -c:v libx264 -crf 16 -pix_fmt yuv420p -movflags +faststart ../Vivariom-Araignees.mp4
