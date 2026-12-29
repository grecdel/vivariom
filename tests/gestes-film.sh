#!/usr/bin/env bash
set -eu
cd "${REPORT_DIR:?}/scene"
# Une seule trajectoire par sujet. Le second panneau est son reflet, sans inverser le temps.
inputs=()
filters=""
rows=""
label="drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:fontcolor=0xffe9b9"
titles=('Épeire' 'Sauteuse' 'Araignée-loup' 'Atta' 'Grillon')
sub=('Capture' 'Bond puis repas' 'Éclosion' 'Dépôt de feuille' 'Chant nocturne')
i=0
for name in toile saut profil coupe chant;do
 inputs+=(-framerate 30 -i "$name%d.png")
 filters+="[$i:v]trim=end_frame=90,scale=270:202:force_original_aspect_ratio=decrease,pad=270:202:(ow-iw)/2:(oh-ih)/2:0x1b312b,split=2[a$i][b$i];[b$i]hflip[c$i];[a$i][c$i]hstack,pad=780:212:230:5:0x1b312b,$label:fontsize=28:text='${titles[i]}':x=14:y=65,$label:fontsize=23:text='${sub[i]}':x=14:y=109[r$i];"
 rows+="[r$i]"
 i=$((i+1))
done
filters+="$rows vstack=inputs=5,pad=780:1274:0:130:0x10261f,$label:fontsize=36:text='Vivariom    /    Gestes autonomes':x=20:y=22,$label:fontsize=24:text='PRISE DU JEU':x=272:y=87,$label:fontsize=24:text='REFLET':x=588:y=87,$label:fontsize=23:text='Scènes préparées · même action dans les deux sens':x=20:y=1217,split=2[n][s];[s]setpts=2*PTS,drawbox=x=16:y=16:w=744:h=55:color=0x10261f:t=fill,$label:fontsize=36:text='Relecture    /    Vitesse × 0,5':x=20:y=22[slow];[n][slow]concat=n=2:v=1:a=0[out]"
ffmpeg -loglevel error -y "${inputs[@]}" -filter_complex_threads 2 -filter_complex "$filters" -map '[out]' -vcodec libx264 -threads 3 -fps_mode vfr -crf 17 -pix_fmt yuv420p -movflags +faststart ../../Vivariom-Gestes-Autonomes.mp4
