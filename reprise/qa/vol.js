const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const out=process.env.REPORT_DIR||'../vol',html=fs.readFileSync(process.env.HTML||'dist/index.html','utf8');
fs.mkdirSync(out,{recursive:true});
function banc(){
 const base=structuredClone(serialize());
 window.vol={
 init(id,seed,negative=false){
  paused=true;view='side';ensE=0;reseed(771);restore(structuredClone(base));reseed(seed);
  simT=0;dayClock=0;creatures=[];plants=[];newborns=[];decos=[];items=[];prox.clear();
  const x=WW/2;this.id=id;this.trace=[];this.f=0;this.hit=0;this.p=null;
  function add(sp,x,y){tool=sp;stock[sp]=10;PLACE_DZ=120;tapAction(x,y);return creatures.at(-1)}
  if(id==='libellule'){
   this.c=add(id,x-29,74);
   this.o=add('moustique',x+30,78);if(!negative)add('moustique',x+145,84)
  }else{
   const p=this.p=newPlant(Math.floor(COLS/2),true,120,'fleur');
   p.maxH=p.h=23;for(let j=1;j<p.h;j++)STEM[K(p.col,p.base-j)]++;
   Object.assign(p.fl,{open:true,nectar:negative?0:3,t:0});
   this.c=add(id,x-23,flowerPos(p)[1]-6);this.o=null
  }
  PLACE_DZ=-1;tool=null;rings=[];this.negative=negative
 },
 tick(){
  const c=this.c,o=this.o,p=this.p;update(1/60);this.f++;
  if(!this.hit&&(o?o.dead:c.state==='sip'))this.hit=this.f;
  this.trace.push([c.x,c.y,c.z,c.energy,c.ang,c.state,c.cd||0,creatures.length,o?.x,o?.y,o?.z,p?.fl.nectar,p?.fl.poll])
 },
 run(id,seed,n,neg){
  this.init(id,seed,neg);while(this.f<n)this.tick();
  return [this.hit,this.trace]
 }
 ,frames(begin,end,top){
  const f=[],lib=this.id==='libellule',pic=document.createElement('canvas');
  pic.width=780;pic.height=440;
  camX=lib?278:247;camY=lib?78:93;camZ=lib?(top?2.12:3.04):6.5;camClamp();
  const z=lib?149:120;
  for(let i=begin;i<end;i++){
   this.tick();
   const rng=seedNow();
   if(top){
    view='top';zoneSetup(camX,true);ZM=camZ;zx0=camX-W/(2*ZM);zz0=z-(TYB-TY0)/(2*ZM);topClamp();
    updProxies(1/60);drawTop(mainCtx);view='side'
   }else draw();
   reseed(rng);
   const mid=top?TYB-(z-zz0)*ZM:w2s(camX,lib?78:93)[1];
   pic.getContext('2d').drawImage(cv,0,(mid-110)*DPR,W*DPR,220*DPR,0,0,780,440);
   f.push(pic.toDataURL('image/jpeg',.975).split(',')[1])
  }return f
 }
 ,interruption(id,seed,h){
  this.init(id,seed);while(this.f<h+(id==='libellule'?-2:30))this.tick();
  const c=this.c,avant=volNaturel(c)?.type,s=structuredClone(serialize());
  // Un seul fil dans le plan du vol. C’est le test de collision natif
  // qui décide de l’accrochage. Aucun changement de position.
  const x=c.x,y=c.y,z=c.z;
  strands=[{life:5,hits:0,a:{x,y:y-5,z},b:{x,y:y+5,z}}];reseed(1);
  webCheck(c);
  const pris=c.state==='caught'&&c.strand===strands[0]&&strands[0].hits===1;
  const stop=volNaturel(c)===null&&x===c.x&&y===c.y&&z===c.z;
  strands=[];restore(s);
  const retour=creatures.find(o=>o.sp.id===id);
  return {avant,pris,stop,reprise:validateSavedTank(s)&&!!retour&&!volNaturel(retour)&&retour.energy===c.energy}
 }
 ,pose(id,seed,h){
  this.init(id,seed);const lib=id==='libellule',active=()=>typeof volNaturel==='function'&&volNaturel(this.c);
  while(this.f<h-1)this.tick();
  const avant=active()?.ouverture||0;
  if(lib){
   const o=this.o,old=o.state;o.state='caught';
   if(active())throw Error('proie prise dans la toile');
   o.state=old
  }
  this.tick();
  for(let i=0;i<(lib?3:36);i++)this.tick();
  const c=this.c,etat=c.state,geste=active()?.type||null;
  const position=()=>[c.x,c.y,c.z,c.energy,c.age],start=position(),diff=[];
  for(view of ['side','ens','top']){
   camX=c.x;camY=c.y;camZ=4;camClamp();
   if(view==='ens')ensE=1;
   if(view==='top'){zoneSetup(c.x,true);ZM=4;zx0=c.x-W/8;zz0=c.z-(TYB-TY0)/8;topClamp();updProxies(1/60)}
   const photo=()=>{if(view==='top')drawTop(mainCtx);else draw();return mainCtx.getImageData(0,0,cv.width,cv.height).data};
   photo();const a=photo();let b=a;
   if(geste){const fn=volNaturel;try{volNaturel=()=>null;b=photo()}finally{volNaturel=fn}}
   const d=photo();let change=0,bruit=0;
   for(let i=0;i<a.length;i+=4){if(a[i]!==b[i])change++;if(a[i]!==d[i])bruit++}
   diff.push([view,change,bruit])
  }
  view='side';ensE=0;c.state='caught';const stop=!active();c.state=etat;
  const stable=JSON.stringify(start)===JSON.stringify(position());
  if(!lib)this.p.fl.open=false;
  else c.dead=true;
  const coupe=!active();if(lib)c.dead=false;else this.p.fl.open=true;
  for(let i=0;i<145;i++)this.tick();
  return {geste,avant,stop,coupe,stable,diff,fin:!active()}
 }
 }
}
async function avecBac(main,extra=()=>{}){
 const api='('+banc.toString()+')();('+extra.toString()+')();';
 const b=await chromium.launch({executablePath:process.env.VIVARIOM_CHROMIUM||'/usr/bin/chromium'});
 try{
 const errors=[],p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000);
 const k=html.slice(0,html.indexOf("<dialog id=\"revue\"")).lastIndexOf('})();\n</script>');assert(k>0);
 await p.route('**/*',r=>r.request().resourceType()==='document'?r.fulfill({body:html.slice(0,k)+api+html.slice(k),contentType:'text/html;charset=utf-8'}):r.abort());
 await p.addInitScript(()=>{let n=715;window.reseed=x=>n=x;window.seedNow=()=>n;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
 let t=5000,q=[];performance.now=()=>t;window.requestAnimationFrame=f=>q.push(f);
 window.step=n=>{while(n--){t+=40;const a=q;q=[];for(const cb of a)cb(t)}}});
 const tap=async s=>{const el=p.locator(s).first();await el.evaluate(e=>e.scrollIntoView({block:'nearest'}));await p.waitForTimeout(350);const r=await el.boundingBox();assert(r,s);await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await p.evaluate(()=>step(1))};
 await p.goto('https://local.test/');await p.evaluate(()=>step(4));
 for(const s of ['#tsand','.slotfree','#rsheet [data-m=""]','#rsheet .cin']){if(s==='#rsheet .cin')await p.evaluate(()=>reseed(99));await tap(s)}
 await main(p);
 assert.deepEqual(errors,[]);console.log('OK')
 }finally{await b.close()}
}
module.exports=avecBac;
if(require.main===module)avecBac(async p=>{
 const cas=[];
 for(const id of ['libellule','papillon']){
  const sim=(seed,n,neg=false)=>p.evaluate(x=>vol.run(...x),[id,seed,n,neg]);
  if(process.env.SCAN){
   for(let s=1;s<=60;s++){
    const [h,t]=await sim(s,id==='papillon'?125:82);
    if(h){const a=t[h-1];console.log(id,s,h,a.slice(0,5).map(x=>x.toFixed(1)),a.slice(8,11).map(x=>x?.toFixed(1)))}
   }
   continue
  }
  const seed=id==='libellule'?26:49,n=240;
  const [h,t]=await sim(seed,n);
  console.log(id,h,t[h-1],t.at(-1));assert(h);
  const path=out+'/'+id;fs.writeFileSync(path+'.json',JSON.stringify(t));
  if(process.env.BASE)assert.deepEqual(JSON.parse(JSON.stringify(t)),JSON.parse(fs.readFileSync(process.env.BASE+'/'+id+'.json')));
  if(process.env.FILM){
   fs.mkdirSync(path,{recursive:true});
   const start=id==='libellule'?12:0,end=id==='libellule'?72:180;
   await p.evaluate(x=>{vol.init(...x);while(vol.f<x[3])vol.tick()},[id,seed,false,start]);
   for(let i=start;i<end;i+=12){
    const frames=await p.evaluate(x=>vol.frames(...x),[i,i+12,!!process.env.TOP]);
    frames.forEach((f,k)=>fs.writeFileSync(path+'/'+(i+k-start)+'.jpg',Buffer.from(f,'base64')))
   }
   assert.deepEqual(await p.evaluate(()=>vol.trace),t.slice(0,end));console.log('images',end-start,'capture',h-start)
  }
  cas.push({id,seed,h,sim})
 }
 // Les contrôles qui préparent une collision ou restaurent un bac se font après
 // les deux traces. Ils ne doivent pas modifier l’état de la scène suivante.
 if(!process.env.HTML){
  for(const {id,seed,h,sim} of cas){
   const q=await p.evaluate(x=>vol.pose(...x),[id,seed,h]);console.log(q);
   assert.equal(q.geste,id==='libellule'?'prise':'nectar');assert(q.stop&&q.coupe&&q.stable&&q.fin&&q.diff.every(([,change,noise])=>change>0&&!noise));
   if(id==='libellule')assert(q.avant>.5);
   const fil=await p.evaluate(x=>vol.interruption(...x),[id,seed,h]);console.log('fil',fil);
   assert(fil.avant&&fil.pris&&fil.stop&&fil.reprise);
   const [hit]=await sim(seed,120,true);assert.equal(hit,0)
  }
 }
}).catch(e=>{console.error(e);process.exitCode=1})
