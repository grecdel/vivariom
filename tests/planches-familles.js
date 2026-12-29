const {chromium}=require('playwright'),fs=require('fs');
process.chdir(process.env.REPORT_DIR);
const img=(file,x=0,y=0,w=388,h=260,width=175)=>`<div style="width:${width}px;height:${h*width/w}px;background:url(data:image/png;base64,${fs.readFileSync(file+'.png').toString('base64')}) -${x*width/w}px -${y*width/w}px / ${width*(file.includes('groupe')||file.includes('side0')||file.includes('loupe')?780:388)/w}px auto no-repeat"></div>`;
const labels='<section><b>AVANT</b><b>APRÈS</b></section>';
const pair=(a,b,...opt)=>'<section>'+img(a,...opt)+img(b,...opt)+'</section>';
const both=f=>pair('avant/'+f,'apres/'+f);
(async()=>{
 const b=await chromium.launch({executablePath:process.env.VIVARIOM_CHROMIUM||'/usr/bin/chromium'});
 try{
 const p=await b.newPage({viewport:{width:390,height:200},deviceScaleFactor:2});
 async function panel(name,n,title,body,footer){
 await p.setContent(`<meta charset=utf-8><style>
 *{box-sizing:border-box}body{margin:0;padding:18px 16px;background:#122620;color:#e8ebda;font:15px/1.36 sans-serif}
 h1{font: bold 26px Georgia;color:#ffdda0;margin:8px 0 16px}
 h2{font:bold 17px sans-serif;margin:16px 0 7px}
 section{display:flex;gap:8px;margin:5px 0}b,header{font:bold 13px sans-serif;color:#f4cc85;letter-spacing:1px}b{width:175px}
 p{margin:7px 0 14px}footer{margin-top:14px;border-top:1px solid #57766b;padding-top:9px;font-size:13px;color:#a8c9b6}
 </style><header>VIVARIOM　 /　 OBSERVATION　 ${n} · 03</header><h1>${title}</h1>${body}<footer>${footer}</footer>`);
 await p.screenshot({path:'../Vivariom-'+name+'.png',fullPage:true})
 }
 await panel('Camille','01','Observer sans perdre le fil',labels+pair('redshots/side0','apres/side0',360,1040,420,300)+
 '<p>Le carnet cachait le bouton −. Il reste ouvert pendant le retour du zoom ×9 à ×6.</p><h2>Trois-quarts · toucher la mère</h2>'+labels+
 pair('avant/loupe','apres/loupe',0,254,780,778)+
 '<p>Le cercle indique sa position dans le bac. Le profil agrandi suit la sélection.</p>'+
 img('apres/groupe-ens',192,274,396,210,358)+
 '<p>Ici, quatre petits ont éclos. Un second toucher ferme la loupe.</p>',
 'Chromium tactile · 390 × 844 simulé. Extraits du bac, temps arrêté pour vérifier les positions.');
 await panel('Portee','02','Sur le dos de la mère',labels+both('profil40')+both('dos40')+
 '<p>À gauche, les jeunes partaient au sol dès la naissance. À droite, trois jeunes restent visibles sur le dos de cette araignée-loup.</p><h2>Dispersion · même instant</h2>'+both('profil102')+
 '<p>Le dessin de chaque petit rejoint sa trajectoire autonome. La durée est condensée pour le jeu.</p><h2>Dans le bac · autre portée de quatre</h2>'+
 pair('apres/groupe-side','apres/groupe-top',190,630,400,340),
 'En haut, rendus isolés du moteur à cadrage égal par paire. En bas, extraits du bac en coupe et de dessus.');
 await panel('Atta','03','La feuille suit les mandibules',labels+both('coupe16')+both('feuille16')+
 '<p>La fourmi coupe-feuille ramenait déjà sa récolte. Elle est maintenant visible de profil et de dessus.</p><h2>À l’entrée de la colonie</h2>'+
 '<section><b>EN APPROCHE</b><b>APRÈS DÉPÔT</b></section>'+pair('apres/feuille32','apres/feuille36')+
 '<p>La feuille disparaît au dépôt. Le jardin atteint trois unités pour la colonie.</p><h2>Et le couvain ?</h2><p>Le test enregistre une ponte, puis une nouvelle ouvrière. Le jeu ne montre pas de transport du couvain.</p>',
 'Rendus isolés · caméra centrée sur l’ouvrière. La simulation détermine la récolte et le dépôt.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
