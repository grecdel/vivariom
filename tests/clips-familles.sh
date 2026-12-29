#!/usr/bin/env bash
set -eu
cd "${REPORT_DIR:?}"
style="drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:fontcolor=0xffebac:fontsize=30"
for name in Portee Atta;do
 modes='profil dos';n=155
 fin="drawtext=fontcolor=white:fontsize=26:text='Araignée-loup   /   Éclosion et dispersion':x=28:y=705[out]"
 if [[ $name == Atta ]];then
 modes='coupe feuille';n=51
 fin="split=2[c][d];[c]drawtext=fontcolor=white:fontsize=26:text='Atta   /   Transport et dépôt':x=28:y=705[e];[d]setpts=2*PTS,drawtext=fontcolor=white:fontsize=26:text='Atta   /   Même séquence au ralenti ×0,5':x=28:y=705[f];[e][f]concat=n=2:v=1:a=0[out]"
 fi
 args=()
 for mode in $modes;do
 for etat in avant apres;do args+=(-framerate 30 -i "$etat/$mode%d.png");done;done
 ffmpeg -loglevel error -y "${args[@]}" -filter_complex "[0:v][1:v]hstack,pad=776:314:0:54:0x10251f,$style:text='Coupe':x=24:y=12[a];[2:v][3:v]hstack,pad=776:314:0:54:0x10251f,$style:text='Dessus':x=24:y=12[b];[a][b]vstack,pad=776:750:0:60:0x254239,$style:text='AVANT':x=128:y=14,$style:text='APRÈS':x=510:y=14,trim=end_frame=$n,$fin" -map '[out]' -vcodec libx264 -threads 3 -crf 17 -pix_fmt yuv420p -movflags +faststart -fps_mode vfr "../Vivariom-$name.mp4"
done
