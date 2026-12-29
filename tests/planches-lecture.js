const {chromium}=require('playwright'),fs=require('fs');
process.chdir(process.env.REPORT_DIR);
const img=(file,x,y,w,h,width=175)=>`<div style="width:${width}px;height:${h*width/w}px;background:url(data:image/png;base64,${fs.readFileSync(file+'.png').toString('base64')}) -${x*width/w}px -${y*width/w}px / ${width*780/w}px auto no-repeat"></div>`;
const pair=(f,...opt)=>'<section><b>AVANT</b><b>APRÈS</b></section><section>'+img('avant/'+f,...opt)+img('apres/'+f,...opt)+'</section>';
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
 const p=await b.newPage({viewport:{width:390,height:200},deviceScaleFactor:2});
 async function panel(name,title,body){
 await p.setContent(`<meta charset=utf-8><style>
 *{box-sizing:border-box}body{margin:0;padding:18px 16px;background:#122620;color:#e8ebda;font:15px/1.36 sans-serif}
 h1{font: bold 26px Georgia;color:#ffdda0;margin:8px 0 16px}
 h2{font:bold 17px sans-serif;margin:16px 0 7px}
 section{display:flex;gap:8px;margin:5px 0}b,header{font:bold 13px sans-serif;color:#f4cc85;letter-spacing:1px}b{width:175px}
 p{margin:7px 0 14px}footer{margin-top:14px;border-top:1px solid #57766b;padding-top:9px;font-size:13px;color:#a8c9b6}
 </style><header>VIVARIOM　 /　 ESSAI TACTILE</header><h1>${title}</h1>${body}<footer>Extraits de Chromium · 390 × 844 simulé. Scènes de test reproductibles.</footer>`);
 await p.screenshot({path:'../Vivariom-'+name+'.png',fullPage:true})
 }
 await panel('Accueil-Outils','Reconnaître les petites formes','<h2>La file de fourmis à l’accueil</h2>'+pair('titre',184,413,302,108)+
 '<p>Même taille et même vitesse de référence. Les corps sont espacés et éclaircis sur le fond sombre.</p><h2>Le tiroir Bêtes</h2>'+pair('tiroir',0,686,318,360)+
 '<p>Le dessin de profil occupe davantage de place dans la case de l’abeille. Le Carnet conserve son illustration.</p><h2>Le phasme et les autres outils</h2>'+img('apres/tiroir',0,686,780,523,358));
 await panel('Toucher-Portee','Toucher la portée','<section><b>COUPE</b><b>DESSUS</b></section><section>'+img('apres/tap-side',164,632,448,408)+img('apres/tap-top',164,604,448,408)+'</section><p>Un toucher sur un petit porté sélectionne sa mère. Le cercle jaune montre la cible.</p><h2>Trois-quarts · loupe de la famille</h2>'+img('apres/tap-ens',0,259,780,568,358)+
 '<p>Quatre jeunes sur le dos. Un deuxième toucher ferme la sélection sans déplacer la famille.</p><h2>Après la dispersion</h2><p>Le test laisse passer cinq secondes de simulation. Un toucher sur un jeune séparé le sélectionne individuellement.</p>');
 fs.copyFileSync('apres/echelle.png','../Vivariom-Echelle-Fleur.png')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
