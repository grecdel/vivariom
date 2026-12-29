"""Construire l'unique entrée Sites depuis biome.html et le lecteur conservé."""
from pathlib import Path
import sys,html
src=Path(__file__).resolve().parents[1]
dest=Path(sys.argv[1])
game=(src/'biome.html').read_text()
reader=(src/'tests/lecteur.html').read_text()
assert len(list(dest.glob('Vivariom-*.mp4')))==19
assert '<button class="tbtn" id="tfiche">' in game
game=game.replace('<button class="tbtn" id="tfiche">','<button class="tbtn alt" id="observer">Observer les 59 formes</button>\n  <button class="tbtn" id="tfiche">')
game=game.replace('<button class="tlink" id="ttuto">','<small style="display:block;color:#acc0aa;font-size:11px">Essai privé · '+html.escape(sys.argv[2])+'</small><button class="tlink" id="ttuto">')
game=game.replace('</head>','''<meta name="vivariom-version" content="''' +sys.argv[2]+'''">
<link rel="icon" href="data:,">
<style>
#observer{color:#ffdfa4;border-color:#746139;min-height:46px}
#revue{width:100%;height:100%;max-width:none;max-height:none;padding:0;border:none;background:#0e211b;color:#fff3d8}
#revue[open]{display:flex;flex-direction:column}
#revue iframe{flex:1;min-height:0;width:100%;border:0}
#revue button{min-height:46px;width:100%;color:#e4ffdc;border:0;background:#284139;font:bold 16px system-ui}
</style></head>''')
game=game.replace('</body>', '''<dialog id="revue" aria-label="Revue des animaux"><button autofocus>Retour au jeu</button></dialog>
<template id="lecteur">'''+html.escape(reader)+'''</template>
<script>
(()=>{
 const modal=document.getElementById('revue');
 document.getElementById('observer').onclick=()=>{
  if(modal.open)return;
  const f=document.createElement('iframe');
  f.title="Profils et gestes des animaux";
  f.srcdoc=document.getElementById('lecteur').content.textContent;
  modal.append(f);modal.showModal()
 };
 modal.querySelector('button').onclick=()=>modal.close();
 modal.onclose=()=>modal.querySelector('iframe')?.remove()
})();
</script></body>''')
(dest/'index.html').write_text(game)
(dest/'bac.html').write_text('<!doctype html><html lang="fr"><meta charset="utf-8"><title>Vivariom</title><script>location.replace("/")</script><a href="/">Ouvrir Vivariom</a></html>')
