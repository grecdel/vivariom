// Profils du moteur en studio. Aucun ordre envoyé à une créature du bac.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict'),{spawn}=require('child_process'),{once}=require('events');
const dir=process.env.REPORT_DIR||'../films';
const groups=[
 ['La colonie','fourmi reine fourmi:noire reine:noire fourmi:moissonneuse reine:moissonneuse fourmi:atta/charge reine:atta'],
 ['Le feuillage','phasme phasme:feuille phasme:epineux phasme:peruvien phasme:geant puceron puceron:vert mante'],
 ['Fleurs et pollens','abeille abeille:bourdon abeille:syrphe mouche mouche:drosophile chenille chenille/chrysalide papillon'],
 ['Élytres et ailes','coccinelle coccinelle/vol coccinelle:2pts coccinelle:2pts/vol coccinelle:asiatique coccinelle:asiatique/vol gendarme perce'],
 ['Le sous-bois','cloporte cloporte:boule cloporte:mousse escargot lombric lombric:compost grillon luciole'],
 ['Sous les pierres','scolopendre scolopendre:lithobie scolopendre:iule scorpion solifuge phryne'],
 ['Les araignées','araignee araignee:loup araignee:sauteuse araignee:mygale araignee:mygale_bleue'],
 ['Les coléoptères','tenebrion verfarine bousier rhinoceros verblanc'],
 ['La mare','larvelib libellule larvemou larvemou/pupe moustique gerris tetard grenouille'],
 ['Métamorphoses','coccinelle/larve coccinelle/nymphe coccinelle:2pts/larve coccinelle:2pts/nymphe coccinelle:asiatique/larve coccinelle:asiatique/nymphe'],
 ['Les mouches','mouche/larve mouche/nymphe mouche mouche:drosophile/larve mouche:drosophile/nymphe mouche:drosophile'],
 ['États du corps','abeille abeille/bebe abeille/vieux abeille/malade phasme phasme/bebe phasme/vieux phasme/malade']
];
function studio(){
 const el=document.createElement('canvas'),g=el.getContext('2d'),tmp=document.createElement('canvas');
 tmp.width=tmp.height=400;
 const q=tmp.getContext('2d',{willReadFrequently:true});
 const names={'fourmi:noire':'Fourmi noire','reine:noire':'Reine noire','reine:moissonneuse':'Reine moissonneuse','fourmi:atta':'Ouvrière Atta','reine:atta':'Reine Atta','phasme:feuille':'Phyllie','phasme:geant':'Nymphe de la jungle','araignee:mygale':'Mygale à genoux rouges'};
 let seed=177;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 let rows;
 function pairColor(o,i){return ['grillon','phasme:peruvien','fourmi:moissonneuse','reine:moissonneuse','phryne','tenebrion','bousier','rhinoceros'].includes(o.id)?'#82947c':i%2?'#30443a':'#263931'}
 function actor(key,d){
  const [id,s]=key.split('/'),sp=spOf(id),c=mk(sp,220,90,{ang:d<0?Math.PI:0,z:0});c.mute=true;c.phase=.1;c.flap=0;
  if(s==='larve'||s==='nymphe')c.stade=s;
  if(s==='chrysalide')c.state=s;
  if(['bebe','malade','vieux'].includes(s))c[s]=true;
  if(s==='charge')c.feuille=true;
  if(s==='pupe')c.age=35;
  c.fly=s==='vol'||!c.stade&&['abeille','mouche','libellule','moustique','papillon'].includes(sp.id);
  c.v=fixedStage(c)||s==='pupe'||id==='grenouille'?0:c.fly?(sp.fspd||sp.spd):sp.spd;
  const L=realLen(c),co=sp.id==='coccinelle';
  const mm=c.stade?(s==='larve'?(co?6:5):(co?5.28:4.32))*(sp.vsize||1):s==='chrysalide'?8:L*ech(c);
  return {c,key,id,d,s,L,mm,k:(id==='phryne'?43:90)/mm,seen:new Set(),a:400,b:400,x:0,y:0}
 }
 function paint(o,i,calibrate){
  const {c,d,k}=o;
  simT=i/40;
  c.phase=(.1+simT*c.sp.hz)%1;
  if(!calibrate)c.x+=d*c.v/40;
  if(!fixedStage(c))moveBody(c,1/40);
  q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,400,400);
  q.save();q.setTransform(k,0,0,k,200-k*c.x,200-k*(c.y+(c.stade||fixedStage(c)||c.fly?0:CS/2)));
  const old=ctx;ctx=q;
  if(c.stade)dessinStade(c,q,c.x,c.y,1);
  else if(!drawChrysalis(c)){drawProfile(c,1,false);feuilleAtta(q,c,false)}
  ctx=old;q.restore();
  if(calibrate||i%10===0){
   const data=new Uint32Array(q.getImageData(0,0,400,400).data.buffer);let a=400,b=400,x=0,y=0,h=0;
   for(let j=0;j<data.length;j++)if(data[j]>>>24>12){
    const u=j%400,v=(j/400)|0;a=Math.min(a,u);b=Math.min(b,v);x=Math.max(x,u);y=Math.max(y,v);
    h=Math.imul(h^data[j]^j,31)
   }
   if(a>=x||b>=y||!a||!b||x===399||y===399)throw Error('cadre '+o.key+' '+[i,a,b,x,y]);
   if(calibrate){o.a=Math.min(o.a,a);o.b=Math.min(o.b,b);o.x=Math.max(o.x,x);o.y=Math.max(o.y,y)}
   else o.seen.add(h)
  }
 }
 const label=(txt,x,y,size,col,w,weight='bold')=>{g.fillStyle=col;g.font=weight+' '+size+'px sans-serif';g.fillText(txt,x,y,w)};
 window.prepare=([n,title,keys])=>{
  const ids=keys.split(' ');
  rows=ids.map(key=>[actor(key,1),actor(key,-1)]);
  for(const pair of rows)for(const o of pair){
   for(let i=0;i<40;i+=3)paint(o,i,true);
   const a=actor(o.key,o.d);a.c.hue=o.c.hue;colors(a.c);o.c=a.c
  }
  el.width=780;el.height=204+rows.length*154;
  g.fillStyle='#10261f';g.fillRect(0,0,780,el.height);
  label('VIVARIOM     /     PROFILS     '+String(n).padStart(2,'0')+'   ·   12',22,38,23,'#f3cc85',680);
  label(title,20,92,44,'#fff2ce',730);
  label('FORME',22,137,23,'#b5d1bd',200);label('VERS LA DROITE  →',278,137,22,'#b5d1bd',216);label('←  VERS LA GAUCHE',536,137,22,'#b5d1bd',220);
  for(const [i,[o]] of rows.entries()){
   const {id,c,s,mm}=o,y=154+i*154;
   g.fillStyle=pairColor(o,i);g.fillRect(8,y,756,151);g.fillStyle=i%2?'#30443a':'#263931';g.fillRect(8,y,246,151);
   const nom=names[id]||c.sp.vnom||c.sp.nom;
   let line='',lines=[];
   for(const word of nom.split(' ')){
    if(line&&(line+' '+word).length>14){lines.push(line);line=''}
    line+=(line?' ':'')+word
   }
   lines.push(line);
   const top=y+72-(lines.length-1)*15;
   lines.forEach((l,j)=>label(l,19,top+j*30,27,'#fff4db',230));
   const mode=({vol:'Vol',pupe:'Nymphe',bebe:'Jeune',malade:'Malade',vieux:'Âgé',charge:'Feuille',nymphe:'Fixe · nymphe',chrysalide:'Fixe · chrysalide',larve:'Larve'})[s]||(c.sp.id==='coccinelle'?'Au sol':id==='grenouille'?'Repos':c.fly?'Vol':'');
   const len=Number(mm.toFixed(2)).toString().replace('.',',')+' mm';
   label(fixedStage(c)?mode:(mode?mode+' · ':'')+len,19,top+lines.length*30+6,23,'#f2cc8e',222,'normal');
  }
  label('Étude de mouvement   /   grossissements individuels',22,el.height-16,24,'#c2d5be',735,'normal')
 };
 window.frames=(i)=>{
  for(const [j,pair] of rows.entries()){
   const z=Math.min(...pair.flatMap(o=>[198/(o.x-o.a),129/(o.y-o.b)])),y=154+j*154;
   for(const [a,o] of pair.entries()){
    paint(o,i,false);
    const x=256+258*a;
    g.fillStyle=pairColor(o,j);g.fillRect(x,y,255,151);
    const drift=o.c.v>0?(i/159-.5)*31*o.d:0;
    g.save();g.beginPath();g.rect(x,y,255,151);g.clip();
    g.translate(x+127+drift,y+76);g.scale(z,z);g.drawImage(tmp,-(o.a+o.x)/2,-(o.b+o.y)/2);g.restore()
   }
  }
  return el.toDataURL().split(',')[1]
 };
 window.results=()=>rows.map(([a,b])=>[a.key,a.seen.size,b.seen.size]);
 window.ids=Object.keys({...SPI,...VSP})
}
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
 const html=fs.readFileSync(process.env.HTML||'web/index.html','utf8'),k=html.lastIndexOf('})();\n</script>');
 assert(k>0);
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true});
 await p.route('**/*',r=>r.request().resourceType()==='document'?r.fulfill({body:html.slice(0,k)+'('+studio.toString()+')();'+html.slice(k),contentType:'text/html;charset=utf-8'}):r.abort());
 p.on('pageerror',e=>console.log(e.message));
 await p.addInitScript(()=>{window.requestAnimationFrame=()=>0});await p.goto('https://local.test/?profils=1');await p.waitForTimeout(500);
 assert.deepEqual(new Set(await p.evaluate(()=>ids)),new Set(groups.flatMap(x=>x[1].split(' ').map(k=>k.split('/')[0]))));
 for(const [index,[title,keys]] of groups.entries()){
  const n=index+1,name='Vivariom-Mouvement-'+String(n).padStart(2,'0');
  if(process.env.ONLY&&!process.env.ONLY.split(',').includes(String(n)))continue;
  console.log(n,title);await p.evaluate(v=>prepare(v),[n,title,keys]);
  const ff=process.env.STILL?null:spawn('ffmpeg',['-loglevel','error','-y','-framerate','40','-f','image2pipe','-i','-','-vcodec','libx264','-threads','3','-crf','17','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',dir+'/../'+name+'.mp4'],{stdio:['pipe','ignore','inherit']});
  for(let i=0;i<(ff?160:1);i++){
   const data=Buffer.from(await p.evaluate(i=>frames(i),i),'base64');
   if(!i)fs.writeFileSync(dir+'/'+name+'.png',data);
   if(ff&&!ff.stdin.write(data))await once(ff.stdin,'drain')
  }
  if(ff){ff.stdin.end();assert.equal((await once(ff,'close'))[0],0);console.log(await p.evaluate(()=>results()))}
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
