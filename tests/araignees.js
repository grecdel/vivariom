// Fixtures en mémoire. Aucune consigne de déplacement après la création des sujets.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
const out=process.env.REPORT_DIR,html=fs.readFileSync(process.env.HTML||__dirname+'/../web/index.html','utf8');
const api=`
window.lab={


 world(){
  this.start('araignee:loup');
  for(let i=0;i<23;i++)update(1/30);
  camX=this.a.x;camY=this.a.y-4;camZ=6;camClamp();
 },
 focus(){
  const a=this.a;
  if(view==='top'){ZM=5;zx0=a.x-W/(2*ZM);zz0=a.z-(TYB-TY0)/(2*ZM);topClamp()}
  if(view==='side'){camX=a.x;camY=a.y-4;camZ=6;camClamp()}
 },
 allow(){paused=false;tool=null},
 checkLoupe(){
  paused=true;let label=null;
  const orig=mainCtx.fillText;mainCtx.fillText=function(t,...args){if(/^×/.test(t))label=t;return orig.call(this,t,...args)};
  step(1);mainCtx.fillText=orig;
  return [selC===this.a,label]
 },
 naissances(){
  const s=sacOf(this.a);s.t=s.hatch-.02;
  for(let i=0;i<11;i++){update(1/30);updProxies(1/30)}
 },
 cible(){
  const b=creatures.find(c=>surMere(c));
  return scrOf(b)
 },
 dispersion(){
  const b=creatures.find(c=>surMere(c));
  for(let i=0;i<150;i++){update(1/30);updProxies(1/30)}
  if(surMere(b)||b.dead)throw Error('dispersion absente');
  this.jeune=b;
  camX=b.x;camY=b.y;camZ=9;camClamp();
  const pt=scrOf(b);return [pt,Math.hypot(...scrOf(this.a).map((a,i)=>a-pt[i]))]
 },
 choisi(){paused=true;return selC===this.jeune},
 famille(){return creatures.map(c=>[c.x,c.y,c.z,c.age,c.energy,petitRepere(c,false)])},
 point(){
  const a=this.a;return {view,z:view==='top'?ZM:camZ,pos:[a.x,a.y,a.z,a.age,a.energy,sacOf(a)?.t],screen:scrOf(a)}
 },
 start(kind){
  paused=true;reseed(76);simT=0;view='side';ensE=0;orbs=[];sacs=[];nests=[];strands=[];creatures=[];newborns=[];
  const [x,y]=cxy(findWalk(WW/2,100)),z=ZD*.5;
  function spawn(id,x,y){
   const c=mk(spOf(id),x,y,{ang:0,z,energy:70});c.zt=9;c.mute=true;creatures.push(c);return c
  }
  const web=kind==='araignee',a=spawn(kind,x,web?y-48:y);
  if(web){
   orbs.push({owner:a,world:T,x,y:a.y,z,r:23,prog:.94,life:200,vib:0});
  }else if(estLoup(a)){
   spiderLay(a)
  }else if(estSauteuse(a)){
   spawn('puceron',x+13,y);
   spawn('puceron',x+128,y);
  }
  this.a=a;this.x=x;this.y=a.y;this.web=web;this.trace=[];this.seen=new Set();this.spawn=spawn;
  this.g=document.createElement('canvas');this.g.width=388;this.g.height=296;
  this.events=[];this.checks=0;this.silk=[];
  prox.clear();zoneSetup(x,false);
 },
 run(i,images){
  const a=this.a,web=this.web,loup=estLoup(a);
  if(web&&i===36){
   const f=this.spawn('mouche',this.x+10,this.y+2);f.fly=true;
   f.z=f.tz=a.z;
   reseed(2000);webCheck(f) // tirage reproductible dans le vrai contrôle de collision
  }
  update(1/30);
  if(loup)updProxies(1/30);
  const prey=creatures.find(o=>!o.dead&&o.state==='caught'&&o.strand?.owner===a);
  const state=web?(prey?'capture':orbOf(a).prog<1?'tisse':'attente'):a.state;
  if(!this.seen.has(state)){this.events.push([state,i]);this.seen.add(state)}
  this.trace.push(creatures.map(c=>[c.sp.vid||c.sp.id,c.x,c.y,c.z,c.energy,c.age,c.state]));
  const old=ctx,g=this.g.getContext('2d');ctx=g;
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#233930';g.fillRect(0,0,388,296);
  const zoom=web?6:loup?7.8:10;
  const [cx,cy]=web?[this.x,this.y]:loup?[a.x,-a.z]:[this.x+6,this.y-5];
  g.setTransform(zoom,0,0,zoom,194-zoom*cx,148-zoom*cy);
  if(loup){
   this.renderWolf(g,a,i,zoom);
   if(sacOf(a)?.kind==='carry')this.checks++
  }else{
   if(web){camZ=zoom;drawSoie()}
   else{g.fillStyle='#70563a';g.fillRect(cx-30,this.y+CS*.5,60,18)}
   for(const c of creatures)if(!c.dead)drawProfile(c,1,false)
  }
  ctx=old;
  if(images)return this.g.toDataURL()
 },
 renderWolf(g,a,i,zoom){
  const p=prox.get(a),orig=g.fillRect,silk=this.silk;
  g.fillRect=function(x,y,w,h){
   if(g.fillStyle==='#d4c199'){
    const t=g.getTransform(),k=realLen(a)*ech(a)/32*zoom;
    const centre=t.transformPoint({x:x+w/2,y:0});
    const ecart=Math.hypot(centre.x-194+21*k*Math.cos(p.ang),centre.y-148+21*k*Math.sin(p.ang));
    if(ecart>.01)throw Error('écart du cocon en pixels '+ecart);
    silk.push(i)
   }
   orig.call(g,x,y,w,h)
  };
  g.save();g.scale(p.sp.sf,p.sp.sf);drawCreature(p,1,false);g.restore();
  g.fillRect=orig
 },
 end(){
  const a=this.a,dist=Math.hypot(this.x-a.x,this.y-a.y);
  const gain=a.energy-70;
  let hatch=null;
  if(estLoup(a)){
   const sac=sacOf(a);sac.t=sac.hatch-.02;update(1/30);update(1/30);
   updProxies(1/30);
   const g=this.g.getContext('2d'),old=ctx;ctx=g;g.setTransform(7.8,0,0,7.8,194-7.8*a.x,148+7.8*a.z);
   this.renderWolf(g,a,100,7.8);ctx=old;
   if(this.silk.includes(100))throw Error('cocon après éclosion');
   hatch=[!!sacOf(a),creatures.filter(c=>c!==a&&estLoup(c)&&c.bebe).length]
  }
  return {silk:new Set(this.silk).size,trace:this.trace,events:this.events,checks:this.checks,dist,gain,hatch}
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

 const all={};let drawn=0;
 for(const [name,id] of [['toile','araignee'],['loup','araignee:loup'],['saut','araignee:sauteuse']]){
  await p.evaluate(id=>lab.start(id),id);
  for(let i=0;i<100;i++){
   const img=await p.evaluate(([i,images])=>lab.run(i,images),[i,!!out]);
   if(out)fs.writeFileSync(out+'/'+name+i+'.png',Buffer.from(img.split(',')[1],'base64'))
  }
  const {trace,silk,...r}=await p.evaluate(()=>lab.end());console.log(name,r,"cocon dessiné",silk);if(name==="loup")drawn=silk;all[name]={trace,...r};
 }
 assert.deepEqual(errors,[]);
 if(process.env.TRACE)fs.writeFileSync(process.env.TRACE,JSON.stringify(all));
 if(process.env.BEFORE){assert.deepEqual(all,JSON.parse(fs.readFileSync(process.env.BEFORE)));console.log('300 pas identiques')}
 const has=(name,mode)=>all[name].events.some(([s])=>s===mode);
 assert(has('toile','tisse')&&has('toile','capture')&&all.toile.gain>0);
 assert(has('saut','stalk')&&has('saut','leap')&&has('saut','eat'));
 assert(all.loup.checks===100&&all.loup.dist>1&&!all.loup.hatch[0]&&all.loup.hatch[1]>0);
 await p.evaluate(()=>{lab.world();step(5)});
 // Le carnet reste ouvert pendant les taps de zoom.
 let ref;
 for(const v of ['side','ens','top']){
  if(v!=='side')await tap('#viewsw [data-v='+v+']');
  const get=()=>p.evaluate(()=>lab.point());
  await p.evaluate(()=>{step(45);lab.focus();step(5)});
  const a=await get();console.log(v,a);assert.equal(a.view,v);
  ref??=a.pos;assert.deepEqual(a.pos,ref);assert(Number.isFinite(a.pos[5]));
  if(v!=='ens'){
   if(process.env.SCREEN)await p.screenshot({path:process.env.SCREEN+'/'+v+'0.png'});await tap('#zin');const b=await get();await tap('#zout');const c=await get();
   console.log('zoom',a.z,b.z,c.z);assert(b.z>a.z&&Math.abs(c.z-a.z)<.001);assert.deepEqual(b.pos,ref);assert.deepEqual(c.pos,ref)
  }
  if(process.env.SCREEN)await p.screenshot({path:process.env.SCREEN+'/'+v+'.png'});
  if(v==='ens'){
   await p.evaluate(()=>lab.allow());await p.touchscreen.tap(...a.screen);
   const [ok,label]=await p.evaluate(()=>lab.checkLoupe());console.log('loupe',ok,label);
   assert(ok);assert.deepEqual((await get()).pos,ref);
   if(process.env.SCREEN)await p.screenshot({path:process.env.SCREEN+'/loupe.png'});
   if(!process.env.HTML)assert(label);
   await p.evaluate(()=>lab.allow());await p.touchscreen.tap(...a.screen);
   assert.deepEqual(await p.evaluate(()=>lab.checkLoupe()),[false,null])
  }
 }
 if(!process.env.HTML){
  await p.evaluate(()=>{lab.naissances();lab.focus();step(4)});
  const famille=()=>p.evaluate(()=>lab.famille()),groupe=await famille();
  assert(groupe.filter(a=>a[5]).length>=3);
  for(const v of ['top','ens','side']){
   if(v!=='top')await tap('#viewsw [data-v='+v+']');
   await p.evaluate(()=>{step(45);lab.focus();step(5)});
   assert.equal((await p.evaluate(()=>lab.point())).view,v);
   if(v!=='ens'){
    await tap('#zin');assert.deepEqual(await famille(),groupe);await tap('#zout')
   }else{
    const a=await p.evaluate(()=>lab.point());await p.evaluate(()=>lab.allow());await p.touchscreen.tap(...a.screen);
    assert.deepEqual(await p.evaluate(()=>lab.checkLoupe()),[true,'×9,3']);
    await p.evaluate(()=>lab.allow());await p.touchscreen.tap(...a.screen);
    assert.deepEqual(await p.evaluate(()=>lab.checkLoupe()),[false,null])
   }
   const petit=await p.evaluate(()=>lab.cible());
   for(const expected of [true,false]){
    await p.evaluate(()=>lab.allow());await p.touchscreen.tap(...petit);
    const [m,lens]=await p.evaluate(()=>lab.checkLoupe());
    console.log(v,'toucher un petit au dos',petit,'mère',m,lens);
    assert.equal(m,expected,'sélection de la famille sur le dos');
    if(v==='ens')assert.equal(!!lens,expected);
    if(expected&&process.env.SCREEN)await p.screenshot({path:process.env.SCREEN+'/tap-'+v+'.png'})
   }
   assert.deepEqual(await famille(),groupe);
   if(process.env.SCREEN)await p.screenshot({path:process.env.SCREEN+'/groupe-'+v+'.png'})
  }
  const [pt,dist]=await p.evaluate(()=>lab.dispersion());
  console.log('après dispersion',pt,dist);assert(dist>10);
  await p.evaluate(()=>lab.allow());await p.touchscreen.tap(...pt);
  assert(await p.evaluate(()=>lab.choisi()),'jeune autonome à nouveau sélectionnable');
  console.log('Zoom et trois vues avec portée',groupe.length-1,'jeunes, positions identiques')
 }
 assert.equal(drawn,100,'cocon non dessiné');
 await p.goto('https://local.test/?profils=1');await p.evaluate(()=>step(4));await tap('#tfiche');
 const text=await p.locator('#fgrid').innerText();assert(text.includes('dispersion des petits'),'fiche du menu absente');
 assert.deepEqual(errors,[]);console.log('OK fiche accueil');
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,520));process.exitCode=1})
