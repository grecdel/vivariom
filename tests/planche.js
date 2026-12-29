// Planche composée des captures de tests/art.js, sans substituer les dessins.
const {chromium}=require('playwright'),fs=require('node:fs');
(async()=>{
 const b=await chromium.launch(process.env.VIVARIOM_CHROMIUM?{executablePath:process.env.VIVARIOM_CHROMIUM}:{});
 try{
 const p=await b.newPage({viewport:{width:390,height:1100},deviceScaleFactor:2});
 const crop=(name,x,y,w,h)=>[0,1].map(i=>'<div style="height:'+h*179/w+'px"><img style="width:'+780*179/w+'px;left:'+(-x*179/w)+'px;top:'+(-y*179/w)+'px" src="data:image/png;base64,'+fs.readFileSync(process.env.REPORT_DIR+'/'+i+'-'+name+'.png').toString('base64')+'"></div>').join('');
 await p.setContent(`<meta charset="utf-8"><style>
 body{margin:0;background:#0e211c;color:#efe9d2;font:14px/1.42 sans-serif}main{padding:17px 12px}
 section{display:grid;grid-template-columns:179px 179px;gap:8px}
 div{position:relative;overflow:hidden;background:#24332c;border-radius:6px}img{position:absolute}
 h1{font:bold 28px Georgia,serif;margin:6px 0}b{letter-spacing:2px;font-size:11px;color:#efbf77}h2{font-size:14px;margin:16px 0 6px}strong{text-align:center;color:#efbf77}p{color:#bad0bf;margin:5px 0 12px}footer{font-size:13px;color:#b6cabc;padding-top:15px}
 </style><main><b>VIVARIOM　 /　 ÉTUDE 01</b><h1>Deux silhouettes en jeu</h1>
 <p>Corps de 13 mm pour l’abeille et de 80 mm pour le phasme, hors antennes et pattes.</p>
 <section><strong>Avant · P0</strong><strong>Essai · 2,5D</strong></section>
 <h2>Coupe　·　même zoom</h2><section>${crop('detail',38,463,656,288)}</section>
 <h2>Accueil　·　abeille en vol</h2><section>${crop('title',344,322,205,133)}</section>
 <h2>Trois-quarts　·　bac entier</h2><section>${crop('ens-view',0,467,780,565)}</section>
 <h2>Dessus　·　le profil du phasme pivote</h2><section>${crop('top-view',150,673,465,261)}</section>
 <h2>Détail　·　abeille de dessus</h2><section>${crop('abeille-1',315,159,165,130)}</section>
 <footer>Extraits de Chromium à 390 px. Deux adultes placés pour le test dans une copie du premier niveau. Dernière ligne agrandie sur fond uni.</footer></main>`);
 await p.locator('main').screenshot({path:process.env.REPORT_DIR+'/planche.png'})
 }finally{await b.close()}
})();
