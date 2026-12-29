// Compose des extraits des canevas réels, sans intervention sur les animaux.
const {chromium}=require('playwright'),fs=require('fs');
const dir=process.env.REPORT_DIR,base=process.env.DEST||dir+'/Vivariom';
const src=f=>'data:image/png;base64,'+fs.readFileSync(dir+'/'+f+'.png').toString('base64');
const tile=(f,x,y,w,h)=>'<div style="aspect-ratio:'+w+'/'+h+'"><img style="width:'+78000/w+'%;left:'+(-x*100/w)+'%;top:'+(-y*100/h)+'%" src="'+src(f)+'"></div>';
const pair=(a,b)=>'<section>'+a+b+'</section>';
const compare=(i,x)=>pair(...['avant','apres'].map(t=>tile(t+'-details',x-110,110+130*i,220,128)));
const header=`<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
*{box-sizing:border-box}body{margin:0;background:#10251f;color:#f9efd8;font:15px/1.4 system-ui}
main{max-width:510px;margin:auto;padding:18px 13px 22px}
b{color:#efca78;font:bold 12px system-ui;letter-spacing:2px}
h1{font:bold 29px Georgia,serif;margin:9px 0 14px}p{color:#d4dfcf;margin:7px 0 14px}
h2{font:bold 17px system-ui;margin:17px 0 7px}
section{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:5px 0}
div{position:relative;overflow:hidden;border-radius:7px}div img{position:absolute}
label{padding:5px 8px;background:#26423a;color:#f3cc86;font:bold 14px system-ui;border-radius:5px}
hr{border:0;border-top:1px solid #48665b;margin-top:18px}article img{width:100%;margin:4px 0}small{font:13px/1.35 system-ui;color:#c9d5c2}summary{font-weight:bold;padding:12px 0}
</style><main><b>VIVARIOM　 /　 ÉTUDE 04</b>`;
const states=`<h2>Ce que le carnet ne sépare pas</h2><p>Les larves aquatiques ont leur fiche. La nymphe du moustique, la chrysalide et les stades de la mouche et de la coccinelle n’ont pas de fiche autonome dans ce bac. Le carnet narratif reste inchangé.</p>`;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.VIVARIOM_CHROMIUM||'/usr/bin/chromium'});
 try{
 const p=await b.newPage({viewport:{width:390,height:1650},deviceScaleFactor:2});
 async function png(name,body){
  await p.setContent(header+body+'</main>');
  await p.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())));
  await p.locator('main').screenshot({path:base+'-'+name+'.png'})
 }
 await png('Retouches',`<h1>La tête et les ailes</h1>
 <p>Rendus isolés du jeu, agrandis individuellement pour lire les détails.</p>
 ${pair('<label>Avant · 7cb01c9</label>','<label>Après</label>')}
 <h2>Fourmi rousse · dessus</h2>${compare(0,650)}
 <p>La tête rejoint le thorax. Les mandibules se distinguent des antennes coudées.</p>
 <h2>Coccinelle · vol de profil</h2>${compare(3,420)}
 <p>Le ventre reste visible sous les élytres relevés. Les pattes se replient.</p>
 <h2>Coccinelle · vol de dessus</h2>${compare(3,650)}
 <p>Les points suivent la coque. Seules les ailes fines battent.</p>
 <h2>Variété asiatique · même geste</h2>${compare(5,650)}
 <h2>Au repos · après, sous deux angles</h2>
 ${pair(...[420,650].map(x=>tile('apres-details',x-110,370,220,128)))}
 <hr><p>8 formes de fourmis et reines, 3 coccinelles retouchées. Les dessins de l’abeille et du phasme restent intacts.</p>
 <small>30 poses de vol distinctes sur 30 instants par angle et par coccinelle. Ce test ne mesure pas les performances du téléphone.</small>`);
 const film=(id,t)=>tile('last/larve'+id+t,0,0,780,600);
 await png('Envol',`<h1>À la surface de la mare</h1>
 <p>Un dessin nouveau pour la nymphe du moustique. Les adultes gardent leurs corps et déploient leurs ailes avant le vol.</p>
 ${pair('<label>Avant · 35 s</label>','<label>Après · 35 s</label>')}${compare(7,420)}
 <p>La nymphe se recourbe en virgule. Deux trompettes affleurent à la surface.</p>
 <hr><h2>Moustique · 7 mm</h2>
 ${pair(film('mou',22),film('mou',51))}${pair(film('mou',77),film('mou',91))}
 <h2>Libellule · 22 puis 45 mm</h2>
 ${pair(film('lib',22),film('lib',47))}${pair(film('lib',77),film('lib',91))}
 <p>La larve monte sur un support. L’adulte sort de sa peau sans passer par une pupe.</p>
 <h2>Après reprise · vue du dessus</h2>
 ${pair(tile('last/larvemou-top',260,700,260,236),tile('last/larvelib-top',177,930,374,339))}
 <hr><small>Coupes recadrées du jeu sous Chromium à 390 px. Zoom différent par espèce. Durées condensées et âge initial avancé pour la capture. Le support est dessiné pendant la sortie.</small>${states}`);
 const sheets=[0,10,20,30,40,50];
 const atlas=header+`<h1>59 formes en situation</h1><p>Coupe, trois-quarts et dessus. Même animal dans chaque ligne, sans déplacement par le joueur. Le zoom varie entre sujets. Les longueurs viennent du jeu.</p>
 <p>Les deux lombrics restent sous terre. Les petites formes se distinguent mal dans le trois-quarts général. Certaines longues pattes dépassent les recadrages.</p>
 <h2>Interventions du lot</h2><p>Fourmis et reines vues de dessus, coccinelles et leurs ailes, nymphe de moustique, deux sorties de l’eau. Les autres silhouettes sont des témoins. Les profils approuvés sont activés dans cet essai.</p>
 <details><summary>Accueil · 12 animaux, 8 espèces</summary><article><img src="${src('apres-accueil')}"></article><p>4 fourmis, 2 pucerons, coccinelle, cloporte, araignée, abeille, mouche et lombric. Plusieurs animaux passent derrière les boutons.</p></details>
 ${sheets.map(i=>'<article><img src="'+src('apres-bac'+i)+'"></article>').join('')}
 <details><summary>Silhouettes isolées agrandies</summary>${sheets.map(i=>'<article><img src="'+src('apres-serie'+i)+'"></article>').join('')}</details>
 ${states}<small>Rendus du moteur avec un sujet initialisé par ligne. Les vues sont recadrées. Ce contrôle ne valide ni la survie ni une animation spécifique pour chaque forme. Chromium tactile simulé, 390 × 844.</small></main>`;
 fs.writeFileSync(base+'-Atlas.html',atlas);
 await p.setContent(atlas);await p.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())));
 if(await p.evaluate(()=>document.body.scrollWidth>390))throw Error('débordement');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
