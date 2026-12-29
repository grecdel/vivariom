// Extraits de tests/revue.js, sans retouche manuelle des sujets.
const fs=require('fs'),{chromium}=require('playwright'),assert=require('assert/strict');
const dir=process.env.REPORT_DIR;
const img=(which,name)=>'data:image/png;base64,'+fs.readFileSync(dir+'/'+which+'/'+(['side','ens','top'].includes(name)?'':'apres-')+name+'.png').toString('base64');
const crop=(f,x,y,w,h)=>'<div style="height:'+h*178/w+'px"><img style="width:'+780*178/w+'px;left:'+(-x*178/w)+'px;top:'+(-y*178/w)+'px" src="'+f+'"></div>';
const pair=fn=>'<section>'+['avant','apres'].map(fn).join('')+'</section>';
const pose=(i,n,scene=false)=>'<h2>'+n+'</h2>'+pair(q=>scene?crop(img(q,'bac'+(i-i%10)),520,145+i%10*190,249,142):crop(img(q,'serie'+(i-i%10)),535,110+i%10*130,230,128));
const top=`<meta charset="utf-8"><style>
body{margin:0;background:#10251f;color:#f9efd8;font:15px/1.37 system-ui}
main{padding:18px 13px}b{color:#efca78;font:bold 12px system-ui;letter-spacing:2px}
h1{font:bold 29px Georgia,serif;margin:9px 0 12px}p{color:#d4dfcf;margin:6px 0 12px}
h2{font:bold 16px system-ui;margin:13px 0 6px}
section{display:grid;grid-template-columns:1fr 1fr;gap:8px}
div{position:relative;overflow:hidden;border-radius:7px}div img{position:absolute}
label{padding:5px 8px;background:#26423a;color:#f3cc86;font:bold 14px system-ui;border-radius:5px}
small{font:13px/1.35 system-ui;color:#c9d5c2}
</style><main><b>VIVARIOM　 /　 ÉTUDE 05</b>`;
const cols='<section><label>Avant · a73d886</label><label>Après</label></section>';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.VIVARIOM_CHROMIUM||'/usr/bin/chromium'});
 try{
 const p=await b.newPage({viewport:{width:390,height:1750},deviceScaleFactor:2});
 async function png(name,body){
  await p.setContent(top+body+'</main>');
  await p.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())));
  const path=dir+'/../Vivariom-'+name+'.png';
  await p.locator('main').screenshot({path});assert(fs.statSync(path).size<5000000)
 }
 await png('Dorsales',`<h1>Du dessus, dans le bac</h1>
 <p>Les cinq premières lignes isolent les dessins du jeu. Les deux dernières montrent les fourmis sur le sol du vivarium.</p>${cols}
 ${pose(12,'Escargot · coquille et tentacules')}
 ${pose(13,'Chenille · pattes et fausses pattes')}
 ${pose(17,'Ver de farine · anneaux ambrés')}
 ${pose(20,'Ver blanc · corps recourbé')}
 ${pose(55,'Phyllie · abdomen en feuille')}
 ${pose(34,'Fourmi noire · ouvrière',true)}
 ${pose(35,'Fourmi noire · reine',true)}
 <p>Un reflet gris et des pattes plus claires détachent les fourmis du fond sombre.</p>
 <small>Chromium tactile simulé, 390 px. Les sujets sont agrandis individuellement. Les longueurs du jeu restent inchangées.</small>`);
 await png('Soies',`<h1>Cinq araignées de dessus</h1>
 <p>Les anciennes variantes reprenaient la croix de l’épeire. Chacune retrouve ses propres marques et sa couleur de profil.</p>${cols}
 ${pose(7,'Épeire diadème · croix claire')}
 ${pose(46,'Araignée-loup · rayure dorsale')}
 ${pose(47,'Sauteuse · zébrures')}
 ${pose(48,'Mygale à genoux rouges')}
 ${pose(49,'Mygale bleue')}
 <h2>Après · gestes observés dans le moteur</h2>
 <section>${['toile58','loup18'].map(q=>'<img width="178" src="data:image/png;base64,'+fs.readFileSync(dir+'/apres/'+q+'.png').toString('base64')+'">').join('')}</section>
 <p>À gauche, l’épeire se tourne vers la prise. À droite, le cocon accompagne la course de l’araignée-loup.</p>
 <small>Agrandissements individuels. Les petits apparaissent au sol dans le jeu. La fiche décrit leur portage naturel sur le dos.</small>`)
 await png('Dans-le-bac',`<h1>Le cocon dans le bac</h1>
 <p>Araignée-loup de 14 mm. Le même arrêt de la simulation est rejoué dans les deux versions.</p>${cols}
 <h2>Coupe · zoom 6</h2>${pair(q=>crop(img(q,'side'),121,736,538,268))}
 <p>Le cocon remonte sous les filières, à l’arrière de l’abdomen.</p>
 <h2>Trois-quarts · vue générale</h2>${pair(q=>crop(img(q,'ens'),0,410,780,752))}
 <p>À cette échelle, on distingue à peine l’animal. Le détail du cocon se lit au zoom.</p>
 <h2>Dessus · zoom 5</h2>${pair(q=>crop(img(q,'top'),126,544,528,528))}
 <p>La poche claire reste attachée quand l’animal tourne. Elle disparaît à l’éclosion.</p>
 <small>Captures recadrées de Chromium, 390 × 844 px, tactile simulé. Le test place la mère et initialise la ponte, puis laisse tourner le jeu avant la pause.</small>`);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
