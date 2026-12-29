const fs=require('fs'),{chromium}=require('playwright'),assert=require('assert/strict');
const out=process.env.REPORT_DIR||'../dansbac',html=fs.readFileSync(process.env.HTML||'dist/index.html','utf8');
function labo(){
 const ids=['araignee:sauteuse','araignee:loup','mouche:drosophile','papillon','grillon','scorpion','escargot','gendarme','cloporte','cloporte:boule','coccinelle','coccinelle:asiatique'];
 const monde=serialize(),jour=JSON.parse(JSON.stringify(DEV));
 function reset(){
  paused=true;tool=null;selC=null;view='side';ensE=0;reseed(21);
  restore(structuredClone(monde));DEV=structuredClone(jour);simT=0;dayClock=0;
  creatures=[];newborns=[];colonies=[];sacs=[];orbs=[];items=[];waves=[];rings=[];decos=[];soilT=0;strands=[];prox.clear();
  DEV.neon.on=true;DEV.spot.on=true;reseed(389)
 }
 function plateau(n){
  let score=-Infinity,pos;
  for(let i=12;i<COLS-n-12;i++){
   const h=SURF.slice(i,i+n+1);
   const v=-100*(Math.max(...h)-Math.min(...h))-Math.abs(i+n/2-COLS/2)/COLS-
    plants.filter(p=>Math.abs(p.col-i-n/2)<n*.6+3).length*2;
   if(v>score){score=v;pos=i}
  }
  return pos
 }
 const e=document.createElement('canvas');e.width=780;e.height=400;
 const g=e.getContext('2d');let a,b,id,stats;
 let cy;function camera(x,y,z){cy=y;camX=x;camY=y;camZ=z;camClamp()}
 function shot(){
  draw();g.drawImage(cv,0,(clamp(w2s(camX,cy)[1],110,H-110)-100)*DPR,W*DPR,200*DPR,0,0,780,400);
  return e.toDataURL('image/jpeg',.965).split(',')[1]
 }
 function init(key,mode){
  reset();id=key;stats=[];
  if(key.startsWith('fourmi')){
   const i=Math.floor(COLS/2)-20,j=SURF[i]+13,col=newColony(i);
   col.wsp=key==='fourmi'?null:spOf(key);col.food=0;
   for(let h=SURF[i];h<j;h++)digCell(K(i,h),col);
   for(let dx=-6;dx<=6;dx++)for(let r=-2;r<=0;r++){
    const k=K(i+dx,j+r);digCell(k,col);col.chamber.add(k);WET[k]=.45
   }
   const add=(sp,dx)=>{const k=K(i+dx,j),[x,y]=cxy(k),c=mk(spOf(sp),x,y,{ang:0,z:0,energy:85});c.k=k;c.col=col;c.mute=true;creatures.push(c);return c};
   digCell(K(i-5,j-3),col);digCell(K(i-5,j-4),col);a=add(key,-6);b=add(key.replace('fourmi','reine'),-5);b.k=K(i-5,j-4);b.y=cxy(b.k)[1];col.queen=b;b.state='nest';b.t=0;
   col.eggs.push({k:K(i-3,j),t:1});camera((i+.5)*CS,cxy(K(i,j))[1]-4,8.35);
   if(mode==='étranger')a.col=null;
   if(mode==='charge')a.feuille=true;
   return
  }
  if(key==='scorpion')plants=[];
  const sp=spOf(key),L=realLen({sp}),r=typeof RITES!=='undefined'?RITES.get(key)?.[1]:1.3;
  const dist=L*r+(key==='escargot'?2:Math.min(11,Math.max(3,L*.52))),n=Math.ceil(dist/CS);
  const x=(plateau(n)+.5)*CS;
  const add=(sid,px,ang)=>{
   const k=K(Math.floor(px/CS),SURF[Math.floor(px/CS)]-1),y=cxy(k)[1],c=mk(spOf(sid),px,y,{z:100,ang,energy:95});
   c.k=k;c.age=18;c.zt=30;c.mute=true;creatures.push(c);return c
  };
  if(key==='grillon'){DEV.spot.on=DEV.neon.on=false;reseed(11)}
  a=add(key,x,0);b=add(mode==='variante'?'araignee:loup':key,x+dist,Math.PI);
  if(mode==='jeune')b.bebe=1;
  if(mode==='malade')b.malade=true;
  if(mode==='faim')b.energy=20;
  if(mode==='mort')b.dead=true;
  if(mode==='profondeur')b.z=220;
  if(mode==='nymphe')b.stade='nymphe';
  if(mode==='jour')DEV.neon.on=true;
  if(mode==='campagne')lvl.sandbox=false;
  const pad=key==='scorpion'?2.15:key==='araignee:loup'?2.18:1.75;
  camera(x+dist/2,(a.y+b.y)/2+1-L*(key==='papillon'?.35:.23),Math.min(18,355/(dist+pad*L)))
 }
 function tick(){
  update(1/30);
  const q=typeof nourrices==='undefined'?null:nourrices.get(a),d=typeof duo==='undefined'?null:duo(a);
  const state=q?q.phase:d?d.t<0?'approche':d.code:'libre';
  if(stats.at(-1)?.[0]!==state)stats.push([state,Math.round(simT*30),+[a.x].join(),b.x,a.state,b.state]);
  return state
 }
 window.banc={ids,init,run(key,mode){
  init(key,mode);const col=colonies[0];let save,peak=0,dist=0;
  const start=col?.eggs[0]?.k;
  for(let i=0;i<500;i++){
   const s=tick();
   if(s==='transport'&&!save)save=structuredClone(serialize());
   if(col?.eggs.length)peak=Math.max(peak,col.eggs.length);
   if(s==='depot')dist=Math.abs(start%COLS-col.eggs[0].k%COLS);
   if(mode&&i>=20)break;
   if(!col&&stats.length>=3&&s==='libre')break;
   if(col&&s==='libre'&&stats.length>2)break
  }
  if(mode==='campagne')lvl.sandbox=true;
  const result={key,events:stats,peak,dist};
  if(save){
   result.valid=validateSavedTank(save);result.target=col.eggs[0].k;result.start=start;
   restore(save);result.count=colonies[0].eggs.length;
   for(let i=0;i<340;i++)update(1/30);
   result.hatch=creatures.filter(c=>c.sp.id==='fourmi').length
  }
  return result
 },film(n){
  const frames=[],labels=[];
  for(let i=0;i<n;i++){labels.push(tick());frames.push(shot())}
  return {frames,labels}
 },spontane(key,seed=389,filmer=false){
  reset();reseed(seed);tool=key;stock[key]=12;
  const z=PLACE_DZ;PLACE_DZ=100;
  if(key==='grillon'||key==='scorpion')DEV.spot.on=DEV.neon.on=false;
  for(let i=0;i<8;i++){
   const gap=Math.min(60,realLen({sp:spOf(key)})*RITES.get(key)[1]+6);
   const x=key==='scorpion'?(plateau(38)+.5)*CS+((i%2)*94):WW/2+(i-3.5)*gap;tapAction(x,solRite(x)-2)
  }
  tool=null;PLACE_DZ=z;
  const result={key,n:creatures.length,approches:0};let suivi,frames=[],log=[];
  for(let i=0;i<900;i++){
   update(1/30);
   for(const c of creatures){
    const d=duo(c);
    if(d&&d.debut===simT&&d.a===c)result.approches++;
    if(filmer&&d&&!suivi){
      suivi=d;const {a,b,L}=d;rings=[];
      camera((a.x+b.x)/2,(a.y+b.y)/2-L*.22,Math.min(18,340/(Math.abs(a.x-b.x)+2.2*L)))
    }
    if(!filmer&&d&&d.t>=0)return {...result,code:d.code,sec:+simT.toFixed(2)}
   }
   if(suivi){
    const phase=!duo(suivi.a)?'libre':suivi.t<0?'approche':suivi.code;
    if(log.at(-1)?.[1]!==phase)log.push([frames.length,phase]);
    frames.push(shot());if(phase==='libre'||frames.length===150)return {frames,log}
   }
  }
  return result
 },angles(key){
  init(key);
  for(let i=0;i<70;i++)tick();
  const coords=()=>creatures.map(c=>[c.x,c.y,c.z,c.age,c.energy]);
  const before=JSON.stringify(coords());
  draw();view='ens';ensE=1;draw();
  view='top';zoneSetup(a.x,true);prox.clear();updProxies(1/30);drawTop(mainCtx);
  view='side';ensE=0;draw();
  return before===JSON.stringify(coords())
 },interrupt(){
  init('fourmi');const col=a.col,e=col.eggs[0];
  const other=mk(a.sp,a.x,a.y,{energy:85});other.col=col;other.k=a.k;creatures.push(other);
  for(let i=0;i<40;i++)tick();
  const unique=porteOeuf(e)&&nourrices.has(a)&&!nourrices.has(other);
  a.dead=true;tick();
  const safe=!porteOeuf(e)&&col.eggs[0]===e&&col.eggs.length===1;
  init('araignee:sauteuse');tick();b.malade=true;tick();
  return [unique,safe,!duo(a)&&!duo(b)]
 },fondation(filmer=false){
  reset();tool='fourmi';stock.fourmi=10;
  for(let i=0;i<5;i++)tapAction(WW/2,120);
  tool=null;
  const events=new Set(),col=colonies[0];let debut=0,frames=[],log=[];
  for(let i=0;i<3600;i++){
   update(1/30);
   for(const c of creatures){const q=nourrices.get(c);if(q)events.add(q.phase)}
   if(filmer){
    if(!debut&&events.has('approche')){
     const c=creatures.find(c=>nourrices.has(c)),q=nourrices.get(c);
     const [x,y]=cxy(q.e.k),[u,v]=cxy(q.but);
     camera((x+u)/2,(y+v)/2,Math.min(10,315/(Math.abs(x-u)+18)));debut=simT;rings=[]
    }
    if(debut){
     const c=creatures.find(c=>nourrices.has(c));const phase=c?nourrices.get(c).phase:'libre';
     if(log.at(-1)?.[1]!==phase)log.push([frames.length,phase]);
     frames.push(shot());if(events.has('depot')&&phase==='libre'||frames.length>255)break
    }
   }else if(events.has('depot'))break
  }
  if(filmer)return {frames,log,debut};
  return [col.chamber.size,creatures.length,[...events],simT]
 }};
}
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
 const errors=[],p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(7500);
 const k=html.slice(0,html.indexOf("<dialog id=\"revue\"")).lastIndexOf('})();\n</script>');assert(k>0);
 await p.route('**/*',r=>r.request().resourceType()==='document'?r.fulfill({body:html.slice(0,k)+'window.initBanc='+labo.toString()+';'+html.slice(k),contentType:'text/html;charset=utf-8'}):r.abort());
 await p.addInitScript(()=>{let n=715;window.reseed=x=>n=x;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
 let t=5000,q=[];performance.now=()=>t;window.requestAnimationFrame=f=>q.push(f);window.step=n=>{while(n--){t+=40;const a=q;q=[];for(const cb of a)cb(t)}}});
 const tap=async s=>{const el=p.locator(s).first();await el.evaluate(e=>e.scrollIntoView({block:'nearest'}));await p.waitForTimeout(330);const r=await el.boundingBox();assert(r,s);await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await p.evaluate(()=>step(1))};
 await p.goto('https://local.test/');await p.evaluate(()=>step(4));
 for(const s of ['#tsand','.slotfree','#rsheet [data-m=foret]','#rsheet .cin']){if(s==='#rsheet .cin')await p.evaluate(()=>reseed(99));await tap(s)}
 await p.waitForTimeout(400);await p.evaluate(()=>{step(8);initBanc()});
 const keys=['fourmi','fourmi:noire','fourmi:moissonneuse','fourmi:atta',...await p.evaluate(()=>banc.ids)];
 if(process.env.DUO){
  const {frames,log}=await p.evaluate(k=>banc.spontane(k,389,true),process.env.DUO);
  const dir=out+'/duo';fs.mkdirSync(dir,{recursive:true});
  console.log(log,frames.length);frames.forEach((f,i)=>fs.writeFileSync(dir+'/'+i+'.jpg',Buffer.from(f,'base64')));
  assert(log.length>=2)
 }else if(process.env.NID){
  const {frames,log,debut}=await p.evaluate(()=>banc.fondation(true));
  const dir=out+'/nid';fs.mkdirSync(dir,{recursive:true});
  console.log(debut,log,frames.length);frames.forEach((f,i)=>fs.writeFileSync(dir+'/'+i+'.jpg',Buffer.from(f,'base64')));
  assert(log.some(x=>x[1]==='depot'))
 }else if(process.env.LIBRE){
  const interruption=await p.evaluate(()=>banc.interrupt());assert.deepEqual(interruption,[true,true,true]);console.log('interruption',interruption);
  for(const key of keys.slice(4)){let vu=false;for(const seed of [389,704,1123]){const r=await p.evaluate(([k,s])=>banc.spontane(k,s),[key,seed]);console.log(JSON.stringify({...r,seed}));if(r.code){vu=true;break}}assert(vu,key)}
 }else if(process.env.FILM){
  for(const key of process.env.FILM.split(',')){
   await p.evaluate(k=>banc.init(k),key);
   const dir=out+'/'+key.replace(':','-');fs.mkdirSync(dir,{recursive:true});let labels=[];
   for(let i=0;i<Number(process.env.N||150);i+=10){
    const data=await p.evaluate(()=>banc.film(10));labels.push(...data.labels);
    data.frames.forEach((f,j)=>fs.writeFileSync(dir+'/'+(i+j)+'.jpg',Buffer.from(f,'base64')))
   }
   console.log(key,labels.filter((l,i)=>labels[i-1]!==l));fs.writeFileSync(dir+'/events.json',JSON.stringify(labels))
  }
 }else{
 const result=[];
 for(const key of keys){
  const v=await p.evaluate(k=>banc.run(k),key);console.log(JSON.stringify(v));result.push(v)
 }
 if(!process.env.HTML){const f=await p.evaluate(()=>banc.fondation());console.log('fondation',f);assert(f[2].includes('depot'))}
 for(const mode of ['variante','jeune','malade','faim','mort','profondeur','campagne','nymphe','jour','étranger','charge']){
  const v=await p.evaluate(m=>banc.run(m==='nymphe'?'coccinelle':m==='jour'?'grillon':['étranger','charge'].includes(m)?'fourmi':'araignee:sauteuse',m),mode);
  console.log(mode,v.events.map(x=>x[0]));assert(v.events.every(x=>x[0]==='libre'))
 }
 if(!process.env.HTML){
  for(const key of keys)assert(await p.evaluate(k=>banc.angles(k),key),key);
  console.log('16 rendus profil, ensemble, dessus et retour sans déplacement ni variation âge/énergie')
 }
 for(const v of result){
  if(v.key.startsWith('fourmi'))assert(v.valid&&v.count===1&&v.start!==v.target&&v.peak===1&&v.dist>=2&&v.hatch===2,v.key);
  else assert(v.events.some(e=>!['libre','approche'].includes(e[0]))&&v.events.at(-1)[0]==='libre',v.key)
 }
 }
 assert.deepEqual(errors,[]);console.log('OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
