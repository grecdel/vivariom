// Fixtures en mémoire. Aucune consigne de déplacement après la création des sujets.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
const out=process.env.REPORT_DIR,html=fs.readFileSync(process.env.HTML||__dirname+'/../web/index.html','utf8');
const api=`
window.lab={

 start(id){
  paused=true;reseed(77);const old=tool;
  tool='mare';tapAction(WW/2,70);const m=mares()[0];
  this.m=m;tool=id;tapAction(m.x,m.sy);tool=old;
  const c=creatures.at(-1);if(c.sp.id!==id||!mareDe(c))throw Error(id);
  step(20);c.age=(id==='larvemou'?40:110)-1;c.energy=85;
  const lib=id==='larvelib';
  camZ=lib?3.6:12;camX=m.x;camY=m.sy-(lib?18:3);camClamp();
  this.trace=[];this.valid=[];this.lib=lib;
  return [cv.width,cv.height,camZ,camX,camY,m.x,m.sy,m.z]
 },
 run(i,images){
  const m=this.m;
  update(1/30);for(const r of rings)r.t+=1/30;rings=rings.filter(r=>r.t<.6);
  const c=creatures.find(c=>!c.dead);
  this.trace.push([c.sp.id,c.age,c.energy,c.x,c.y,c.z,c.fly]);
  if(i===73){
   this.save=serialize();
   for(const e of [null,{x:1,y:2,z:'3'},{x:1,z:3},{x:-1e99,y:0,z:2}]){
    const S=structuredClone(this.save);S.creatures[0].envol=e;
    try{this.valid.push(!!validateSavedTank(S))}catch{this.valid.push(false)}
   }
  }
  view='side';ensE=0;ensDir=0;
  const t=clamp((c.age-1.62)/.84,0,1),r=c.mare?0:t*t*(3-2*t);
  camZ=this.lib?3.35:14;camX=m.x+(c.x-m.x)*r;camY=(m.sy-(this.lib?19:2))*(1-r)+c.y*r;camClamp();
  draw();
  if(i===70&&typeof repereEnvol==='function'){
   const pt=repereEnvol(c),s=w2s(pt.x,pt.y);
   if(pickCreature(...s)!==c||Math.hypot(pt.x-c.x,pt.y-c.y)<1)throw Error('sélection pendant envol')
  }
  if(images){
   const el=document.createElement('canvas');el.width=780;el.height=600;
   const g=el.getContext('2d');g.drawImage(cv,0,cv.height/2-300,780,600,0,0,780,600);
   g.fillStyle='#10251fed';g.fillRect(0,0,780,68);g.fillStyle='#f6e6bf';g.font='bold 31px sans-serif';
   g.fillText((this.lib?'Libellule':'Moustique')+'   /   '+(c.mare?(this.lib?'Larve':'Nymphe'):c.age<.7?'Sortie':c.age<1.65?'Déploiement':'Envol'),24,45);
   return el.toDataURL()
  }
 },
 end(){
  const S=this.save,ref=S.creatures[0].envol;
  if(!validateSavedTank(S))throw Error('reprise');
  restore(S);const b=creatures[0];
  const reprise=ref&&JSON.stringify(b.envol)===JSON.stringify(ref);
  const angles=[];
  if(reprise){
   for(const v of ['ens','top']){
    view=v;ensE=1;
    if(v==='ens')draw();
    else{
     zoneSetup(ref.x,true);ZM=this.lib?2.25:8;zx0=ref.x-W/(2*ZM);zz0=ref.z-(TYB-TY0)/(2*ZM);topClamp();
     prox.clear();updProxies(1/30);drawTop(mainCtx)
    }
    const s=scrOf(b);
    if(!s||pickCreature(...s)!==b)throw Error('cible perdue '+v);
    angles.push(cv.toDataURL())
   }
   view='side';ensE=0
  }
  const ant=mk('fourmi',camX,camY,{z:ZD/2});creatures=[ant];
  const before=JSON.stringify([ant.path,ant.lure,ant.x,ant.y,ant.z]);
  const [sx,sy]=scrOf(ant);handFree(sx,sy);const selected=selC===ant;handFree(sx+80,sy);
  return {angles,trace:this.trace,selected,free:before===JSON.stringify([ant.path,ant.lure,ant.x,ant.y,ant.z]),valid:this.valid,reprise}
 }
};`;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.VIVARIOM_CHROMIUM||'/usr/bin/chromium'});
 try{
 const errors=[],p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6000);
 const k=html.lastIndexOf('})();\n</script>');assert(k>0);
 await p.route('**/*',r=>r.request().resourceType()==='document'?r.fulfill({body:html.slice(0,k)+api+html.slice(k),contentType:'text/html;charset=utf-8'}):r.abort());
 await p.addInitScript(()=>{let n=715;window.reseed=x=>n=x;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
 let t=5000,q=[];performance.now=()=>t;window.requestAnimationFrame=f=>q.push(f);
 window.step=n=>{while(n--){t+=40;const a=q;q=[];for(const cb of a)cb(t)}}});
 const tap=async s=>{const el=p.locator(s).first();await el.evaluate(e=>e.scrollIntoView({block:'nearest'}));await p.waitForTimeout(350);const r=await el.boundingBox();assert(r,s);await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await p.evaluate(()=>step(1))};
 await p.goto('https://local.test/?profils=1');await p.evaluate(()=>step(4));
 for(const s of ['#tsand','.slotfree','#rsheet [data-m=""]','#rsheet .cin']){if(s==='#rsheet .cin')await p.evaluate(()=>reseed(99));await tap(s)}

 await p.waitForTimeout(400);await p.evaluate(()=>step(8));
 const id=process.env.ID||'larvemou';
 console.log(id,await p.evaluate(id=>lab.start(id),id));
 for(let i=0;i<115;i++){
  const img=await p.evaluate(([i,images])=>lab.run(i,images),[i,!!out]);
  if(out)fs.writeFileSync(out+'/'+id+i+'.png',Buffer.from(img.split(',')[1],'base64'))
 }
 const {angles,trace,...r}=await p.evaluate(()=>lab.end());console.log(r);
 if(out)angles.forEach((img,i)=>fs.writeFileSync(out+'/'+id+'-'+['ens','top'][i]+'.png',Buffer.from(img.split(',')[1],'base64')));
 if(process.env.TRACE)fs.writeFileSync(process.env.TRACE,JSON.stringify(trace));
 if(process.env.BEFORE){assert.deepEqual(trace,JSON.parse(fs.readFileSync(process.env.BEFORE)));console.log('115 pas identiques')}
 assert.deepEqual(errors,[]);assert(r.selected);assert(r.free,'destination imposée');assert(r.reprise,'ancrage de sortie perdu');assert.equal(angles.length,2);assert(!r.valid.some(Boolean));
 console.log('OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,450));process.exitCode=1})
