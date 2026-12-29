const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const out=process.env.REPORT_DIR||'../chasses',html=fs.readFileSync(process.env.HTML||'dist/index.html','utf8');
fs.mkdirSync(out,{recursive:true});
const api=`
window.lab={
 init(id,seed,n=2){
  paused=true;this.base??=structuredClone(serialize());restore(structuredClone(this.base));reseed(seed);simT=0;view='side';ensE=0;
  creatures=[];newborns=[];items=[];decos=[];waves=[];rings=[];RONDS=[];prox.clear();
  const place=(key,x)=>{tool=key;stock[key]=20;tapAction(x,70)};
  place('mare',WW/2);const m=mares()[0];this.m=m;
  place(id,m.x-9);this.c=creatures[0];
  for(let i=0;i<n;i++)place('larvemou',m.x+(i?-29:6));
  tool=null;this.frame=0;this.hit=0;this.trace=[];rings=[];
  if(this.c.sp.id!==id||creatures.length!==n+1)throw Error('placement');
  camZ=6.6;camX=m.x;camY=m.sy+(id==='gerris'?0:4);camClamp()
 },
 tick(){
  const c=this.c,e=c.energy;update(1/60);this.frame++;
  if(c.energy>e+10&&!this.hit)this.hit=this.frame;
  this.trace.push([c.x,c.y,c.z,c.energy,c.cd,c.ang,creatures.length]);
  return this.hit
 },
 test(id,seed,n){
  this.init(id,seed,n);
  let max=0,late=0,last=-100;
  for(let i=0;i<720;i++){
   const old=this.c.energy;this.tick();if(this.c.energy>old+10)last=this.frame;
   const p=typeof priseMare==='function'?priseMare(this.c):null;
   if(!this.hit&&p)throw Error('anticipation');
   if(p)max++;
   if(this.frame-last>45&&p)late++
  }
  return {hit:this.hit,max,late,trace:this.trace}
 },
 pixels(){
  const c=this.c,t=prisesMare.get(c),xy=JSON.stringify([c.x,c.y,c.z,c.energy,c.age]);
  const diff=[];
  for(view of ['side','ens','top']){
   if(view==='ens')ensE=1;
   if(view==='top'){zoneSetup(c.x,true);ZM=7;zx0=c.x-W/(2*ZM);zz0=c.z-(TYB-TY0)/(2*ZM);topClamp();updProxies(1/60)}
   const photo=()=>{if(view==='top')drawTop(mainCtx);else draw();return mainCtx.getImageData(0,0,cv.width,cv.height).data};
   photo();const first=photo();prisesMare.delete(c);const plain=photo();prisesMare.set(c,t);const again=photo();
   let changed=0,unstable=0;
   for(let i=0;i<first.length;i+=4){if(first[i]!==plain[i])changed++;if(first[i]!==again[i])unstable++}
   diff.push([view,changed,unstable])
  }
  view='side';ensE=0;
  const actif=priseMare(c)!==null,avant=c.state,sol=decos;
  c.state='caught';const bloque=priseMare(c)===null;c.state=avant;
  decos=[];const sec=priseMare(c)===null;decos=sol;
  if(!actif||!bloque||!sec)throw Error('interruption');
  const saved=serialize();restore(saved);
  return {diff,unchanged:xy===JSON.stringify([c.x,c.y,c.z,c.energy,c.age]),saved:validateSavedTank(saved),ghost:creatures.some(o=>priseMare(o))}
 },
 frames(begin,end,x,dos){
  camX=x;camClamp();const a=[];
  const pic=document.createElement('canvas');pic.width=780;pic.height=380;
  for(let i=begin;i<end;i++){
   this.tick();draw();
   if(dos){
    // Même séquence de tirages malgré les proxies du dessus.
    const rng=seedNow();view='top';zoneSetup(x,true);ZM=6.6;
    zx0=x-W/(2*ZM);zz0=this.m.z+this.m.d.w*CS*.25-(TYB-TY0)/(2*ZM);topClamp();
    updProxies(1/60);drawTop(mainCtx);view='side';reseed(rng)
   }
   pic.getContext('2d').drawImage(cv,0,((dos?TYB-(this.m.z+this.m.d.w*CS*.25-zz0)*ZM:H/2)-95)*DPR,W*DPR,190*DPR,0,0,780,380);
   a.push(pic.toDataURL('image/jpeg',.98).split(',')[1])
  }return a
 }
};`;
(async()=>{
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
 for(const id of ['larvelib','gerris']){
  const test=(seed,n=2)=>p.evaluate(x=>lab.test(...x),[id,seed,n]);
  if(process.env.SCAN){for(let seed=1;seed<=16;seed++){
    const {hit,trace}=await test(seed);if(hit)console.log(id,seed,hit,trace[hit-1].slice(0,2))
   }continue}
  const seed=Number(process.env[id]||(id==='gerris'?14:1));
  const {hit,trace,max,late}=await test(seed);
  console.log(id,{seed,hit,max,late});assert(hit);
  const path=out+'/'+id;
  fs.writeFileSync(path+'.json',JSON.stringify(trace));
  if(process.env.BASE)assert.deepEqual(trace,JSON.parse(fs.readFileSync(process.env.BASE+'/'+id+'.json')));
  const alone=await test(seed,1);assert(!alone.hit&&!alone.max);
  if(!process.env.HTML){
   assert(max>5&&!late);

  }
  if(process.env.FILM){
   fs.mkdirSync(path,{recursive:true});const start=Math.max(0,hit-62);
   await p.evaluate(([id,seed,start])=>{lab.init(id,seed);while(lab.frame<start)lab.tick()},[id,seed,start]);
   for(let i=0;i<132;i+=12){
    const frames=await p.evaluate(x=>lab.frames(...x),[i,i+12,trace[hit-1][0],!!process.env.DOS]);
    frames.forEach((f,k)=>fs.writeFileSync(path+'/'+(k+i)+'.jpg',Buffer.from(f,'base64')))
   }
   assert.deepEqual(await p.evaluate(()=>lab.trace),trace.slice(0,start+132));
   console.log('capture',await p.evaluate(()=>lab.hit),hit-start);assert.equal(await p.evaluate(()=>lab.hit),hit)
  }
 }
 if(!process.env.HTML&&!process.env.SCAN)for(const id of ['larvelib','gerris']){
   const seed=id==='gerris'?14:1;
   const info=await p.evaluate(([id,seed])=>{lab.init(id,seed);while(!lab.hit&&lab.frame<720)lab.tick();if(!lab.hit)throw Error('aucune capture');for(let i=0;i<5;i++)lab.tick();return lab.pixels()},[id,seed]);
   console.log(id,info);assert(info.saved&&!info.ghost&&info.unchanged&&info.diff.every(([,change,noise])=>change>0&&!noise))
 }
 assert.deepEqual(errors,[]);console.log('OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
