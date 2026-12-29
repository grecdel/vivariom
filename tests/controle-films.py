"""Vérifier le fichier décodé et les deux colonnes, indépendamment des sondes JS."""
import json, subprocess, pathlib, sys
base = pathlib.Path(sys.argv[1])
for n in range(1,13):
    f=base/f'Vivariom-Mouvement-{n:02}.mp4'
    streams=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',f]))['streams']
    assert len(streams)==1 and f.stat().st_size<5000000
    s=streams[0]
    assert (s['codec_name'],s['pix_fmt'],int(s['nb_frames']),s['avg_frame_rate'])==('h264','yuv420p',160,'40/1')
    w,h=s['width']//2,s['height']//2
    raw=subprocess.check_output(['ffmpeg','-loglevel','error','-threads','2','-i',f,'-vf','fps=10,scale=390:-1','-f','rawvideo','-pix_fmt','gray','-'])
    assert len(raw)==40*w*h
    for x in [128,257]:
        changes=[]
        for i in range(1,40):
            start=i*w*h
            # Une variation de 15 tons dans au moins 18 pixels par colonne.
            count=0
            for y in range(81,h-28,2):
                j=start+y*w+x
                count+=sum(abs(a-b)>15 for a,b in zip(raw[j:j+124:2],raw[j-w*h:j-w*h+124:2]))
                if count>18: break
            changes.append(count>18)
        assert sum(changes)>32,(f,x,sum(changes))
        print(f.name,f.stat().st_size,'gauche' if x==128 else 'droite',sum(changes),'/39')
