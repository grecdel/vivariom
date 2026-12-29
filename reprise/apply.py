from pathlib import Path
def sub(file,a,b):
 p=Path(file);s=p.read_text();assert s.count(a)==1,(file,a);p.write_text(s.replace(a,b))
panel=Path('../kit/panel.js').read_text()
marks=panel[panel.index('const marks='):panel.index('const hud=')]
dial=panel[panel.index(' const PI='):panel.index('};\nconst meter=')]
Path('art/commandes.js').write_text("""// Tracés de l’essai 25D. La même fonction sert au verre et au gros plan.
const pictoBac=(()=>{
"""+marks+"""return art
})();
function dessinCadran(g,t,h){
"""+dial+"""}
""")
p=Path('devices.js');s=p.read_text();p.write_text(s[:s.index('  g.save();',s.index('function drawGauge('))]+"""  g.save();
  g.translate(cx,cy);g.scale(r/160,r/160);
  dessinCadran(g,tC,hum*100);
  g.restore();
}
"""+s[s.index('const SPD='):])
sub('devices.js','width:150px;height:150px','width:min(260px,60vw,37vh);height:auto')
sub('devices.js','<img src="${c.toDataURL()}"','<img alt="Air en degrés et humidité de surface en pourcentage" src="${c.toDataURL()}"')
sub('art/raccord.js',"if(new URLSearchParams(location.search).get('profils')==='1'){","{")
sub('art/raccord.js','Option privée de comparaison.', 'Profils intégrés par défaut.')
sub('assemble.py',"core=open('biome_core.js')","core=open('art/commandes.js').read()+'\\n'+open('biome_core.js')")
sub('biome_main.js','<span class="big">✋</span>',"""<span class="big">${pictoBac('hand')}</span>""")
sub('biome_main.js','<span class="big">${ic}</span>',"""<span class="big">${id==='pluie'?pictoBac('mist'):ic}</span>""")
sub('biome_main.js','<span class="big">${C.ic}</span>',"""<span class="big">${c==='jardin'?pictoBac('plant'):C.ic}</span>""")
sub('ctrl.js',"b.textContent='🎛 Matériel'","b.innerHTML=pictoBac('tools')+' Matériel'")
sub('ctrl.js','${CTRL_NOM[id][0]}</span>',"""${id==='mist'?pictoBac('mist'):CTRL_NOM[id][0]}</span>""")
sub('biome_main.js','function curView()',"""for(const el of vsw.children){
 const label=el.textContent.slice(2);
 el.setAttribute('aria-label',label);el.innerHTML=pictoBac(el.dataset.v)+label
}
for(const [id,mark,label] of [['zens','fit','Vue d’ensemble'],['vnjournal','book','Journal']]){
 const el=document.getElementById(id);el.innerHTML=pictoBac(mark);el.setAttribute('aria-label',label)
}
function curView()""")
sub('assemble.py','</style>\n</head>',"""#devp .dbox{max-height:92dvh;overflow:auto}
#viewsw button svg,#ctrlbtn svg,#vnjournal svg,#ctrlbar .ci svg{vertical-align:middle;width:19px;height:19px}
#viewsw button svg{margin-right:4px}
#viewsw .on svg{background:#17352b;border-radius:4px}
#vnjournal{padding:4px 8px}
#zens svg,.big svg{vertical-align:middle}
body.land #viewsw button svg{margin:0}
@media(min-height:650px){body:not(.land) #viewsw button{min-height:44px}body:not(.land) #zoomui button{width:44px;height:44px}}
</style>
</head>""")
sub('fixes.js',"(hb+38)+'px';$('vstrip').style.top=(hb+76)","(hb+Math.max(38,$('viewsw').offsetHeight+5))+'px';$('vstrip').style.top=(hb+Math.max(76,$('viewsw').offsetHeight+43))")
