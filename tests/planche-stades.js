const {chromium}=require('playwright'),fs=require('fs');
const dir=process.env.REPORT_DIR;
const pic=n=>'data:image/png;base64,'+fs.readFileSync(dir+'/'+n+'.png').toString('base64');
const crops=(view,x,y,w,h)=>['avant','apres'].map(tag=>'<div style="height:'+h*178/w+'px"><img style="width:'+780*178/w+'px;left:'+(-x*178/w)+'px;top:'+(-y*178/w)+'px" src="'+pic(tag+'-'+view)+'"></div>').join('');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.VIVARIOM_CHROMIUM||'/usr/bin/chromium'});
 try{
 const p=await b.newPage({viewport:{width:390,height:1200},deviceScaleFactor:2});
 await p.setContent(`<meta charset="utf-8"><style>
 body{margin:0;background:#10231d;color:#fff1d3;font:14px/1.4 sans-serif}main{padding:19px 13px}
 section{display:grid;grid-template-columns:178px 178px;gap:8px}
 div{position:relative;overflow:hidden;border-radius:7px}div img{position:absolute}
 h1{font:bold 27px Georgia,serif;margin:4px 0}b{letter-spacing:2px;font-size:11px;color:#efbf77}h2{font-size:15px;margin:14px 0 5px}strong{text-align:center;color:#efbf77}p{color:#bed0bf;margin:6px 0 11px}
 aside{display:grid;grid-template-columns:repeat(5,1fr);text-align:center;font-size:12px;color:#dfdfc9}hr{border:0;border-top:1px solid #45624d;margin:17px 0}
 footer{font-size:12px;color:#bed0bf;padding-top:12px}.strip{width:100%;border-radius:6px}
 </style><main><b>VIVARIOM　 /　 ÉTUDE 02</b><h1>La chrysalide reste en place</h1>
 <p>Trois secondes simulées dans le même bac. Chaque vue suit le sujet au même zoom avant et après correction.</p>
 <section><strong>Avant · d087031</strong><strong>Après · essai</strong></section>
 <h2>Dessus　·　la chenille a changé de stade</h2><section>${crops('top',178,658,424,336)}</section>
 <h2>Coupe　·　le cocon d’origine</h2><section>${crops('side',245,670,290,215)}</section>
 <h2>Trois-quarts　·　échelle du bac</h2><section>${crops('ens',0,490,780,524)}</section>
 <footer>Captures Chromium à 390 px simulés, recadrées. Le cocon mesure 8 mm dans le jeu. Il reste très petit à cette distance en trois-quarts.</footer>
 <hr><b>SONDE DU MOTEUR　 /　 HORS DU BAC</b>
 <h2>Larves et nymphes au même grossissement</h2>
 <p>Les deux rangées montrent les larves puis les nymphes. Les tailles suivent les proportions des variantes du jeu.</p>
 <aside><span>Cocc.</span><span>2 points</span><span>Asiatique</span><span>Mouche</span><span>Drosophile</span></aside>
 <strong>Avant</strong><img class="strip" src="${pic('avant-larves')}">
 <strong>Après</strong><img class="strip" src="${pic('apres-larves')}">
 <aside><span>6 mm</span><span>4,5 mm</span><span>6,9 mm</span><span>5 mm</span><span>1,75 mm</span></aside><footer>Longueurs des larves dans la simulation. Les contours des dessins ne sont pas compris.</footer></main>`);
 await p.locator('main').screenshot({path:dir+'/planche.png'})
 }finally{await b.close()}
})();
