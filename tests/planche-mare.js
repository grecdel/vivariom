const {chromium}=require('playwright'),fs=require('fs');
const dir=process.env.REPORT_DIR;
const url=n=>'data:image/png;base64,'+fs.readFileSync(dir+'/'+n+'.png').toString('base64');
function pair(files,x,y,w,h,W=780){
 return '<section>'+files.map(f=>'<div style="height:'+h*178/w+'px"><img style="width:'+W*178/w+'px;left:'+(-x*178/w)+'px;top:'+(-y*178/w)+'px" src="'+url(f)+'"></div>').join('')+'</section>'
}
const game=(v,...a)=>pair(['avant-'+v,'apres-'+v],...a);
(async()=>{
 const b=await chromium.launch({executablePath:process.env.VIVARIOM_CHROMIUM||'/usr/bin/chromium'});
 try{
 const p=await b.newPage({viewport:{width:390,height:1750},deviceScaleFactor:2});
 await p.setContent(`<meta charset="utf-8"><style>
 body{margin:0;background:#10231d;color:#fff1d3;font:14px/1.4 sans-serif}main{padding:18px 13px}
 section{display:grid;grid-template-columns:178px 178px;gap:8px}
 div{position:relative;overflow:hidden;border-radius:7px}div img{position:absolute}
 h1{font:bold 29px Georgia,serif;margin:4px 0}b{letter-spacing:2px;font-size:11px;color:#efbf77}
 h2{font-size:14px;margin:13px 0 5px}strong{text-align:center;color:#efbf77}p{color:#c2d6c7;margin:6px 0 10px}
 hr{border:0;border-top:1px solid #45624d;margin:17px 0}small{font-size:12px;color:#bed0bf;display:block;margin-top:8px}
 </style><main><b>VIVARIOM　/　ÉTUDE 03</b><h1>La vie dans la mare</h1>
 <p>Deux larves et un gerris dans le même bac. Chaque paire garde le même cadrage.</p>
 <section><strong>Avant · 0e6186c</strong><strong>Après · essai</strong></section>
 <h2>Dessus　·　les larves perdent leur ombre de vol</h2>${game('top',12,578,756,570)}
 <h2>Coupe　·　le gerris effleure la surface</h2>${game('side',14,733,752,302)}
 <h2>Trois-quarts　·　vue d’ensemble</h2>${game('ens',0,485,780,515)}
 <small>Captures Chromium recadrées, écran simulé de 390 px. Les larves sont minuscules en vue d’ensemble.</small>
 <hr><b>PROFILS　/　BANC DE DESSIN</b>
 <section><strong>Avant</strong><strong>Après</strong></section>
 ${['Gerris　·　14 mm','Puceron vert　·　2,5 mm','Larve de moustique　·　7 mm','Larve de libellule　·　22 mm','Moustique　·　7 mm'].map((v,i)=>'<h2>'+v+'</h2>'+game('formes',i===0?29:44,i*150+12,184,126,900)).join('')}
 <small>Chaque ligne est agrandie séparément. Les longueurs indiquées sont les valeurs du jeu.</small>
 <hr><b>ÉMERGENCE　/　MOTEUR DU JEU</b>
 <p>Deux images consécutives en coupe, à 1/30 s d’intervalle. Le jeu passe directement à l’adulte.</p>
 <section><strong>Larve</strong><strong>Adulte</strong></section>
 <h2>Moustique　·　bac témoin isolé</h2>${pair(['solo-larvemou','solo-moustique'],205,639,370,389)}
 <h2>Libellule　·　bac partagé</h2>${pair(['apres-larvelib','apres-libellule'],70,606,640,400)}
 <small>Les âges de transformation sont simulés. La larve de libellule a reçu une réserve d’énergie initiale suffisante pour cette observation.</small></main>`);
 await p.locator('main').screenshot({path:dir+'/planche.png'})
 }finally{await b.close()}
})();
