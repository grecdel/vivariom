// Fixtures en mémoire. Aucune consigne de déplacement après la création des sujets.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
const out=process.env.REPORT_DIR,html=fs.readFileSync(process.env.HTML||__dirname+'/../web/index.html','utf8');
const api=`
window.lab={
 setup(){
  paused=true;reseed(471);const old=tool;
  const add=(id,x,y)=>{tool=id;tapAction(x,y)};
  add('larvemou',WW/2,70);
  const dry=creatures.filter(c=>!c.dead&&AQUA.includes(c.sp.id)).length;
  add('mare',WW/2,70);const m=mares()[0];
  for(const [id,dx] of [['larvelib',-17],['larvemou',3],['gerris',18]]){
   add(id,m.x+dx,m.sy);
   const c=creatures.at(-1);if(c.sp.id!==id||!mareDe(c))throw Error(id);
   if(id==='larvelib')c.energy=85
  }
  tool=old;paused=false;step(20);paused=true;
  return {dry,m:[m.x,m.sy,m.z],data:this.pos()}
 },
 zoom(){return view==='top'?ZM:camZ},
 pos(){return creatures.filter(c=>!c.dead&&AQUA.includes(c.sp.id)).map(c=>[c.sp.id,c.x,c.y,c.z,c.age,!!mareDe(c)])},
 focus(){
  const m=mares()[0],x=m.x,z=m.z+m.d.w*CS*.4;
  if(view==='side'){camZ=4.55;camX=x;camY=m.sy-3;camClamp()}
  if(view==='top'){ZM=4.55;zx0=x-W/(2*ZM);zz0=z-(TYB-TY0)/(2*ZM);topClamp()}
  const a=JSON.stringify(this.pos());
  if(view!=='ens'){zoomAt(W/2,390,1.15);zoomAt(W/2,390,1/1.15)}
  return [view,a===JSON.stringify(this.pos()),camZ,ZM]
 },
 run(solo=false){
  paused=true;const before=this.pos(),adults={},m=mares()[0];this.backup=serialize();window.framesMare={};
  const snap=id=>{
   // Cadre identique de part et d'autre de chaque transition.
   if(id==='larvemou'||id==='larvelib'){
    camX=creatures.find(c=>c.sp.id===id).x;camZ=id==='larvemou'?8:5;camY=m.sy-4;camClamp()
   }
   draw();window.framesMare[id]=cv.toDataURL()
  };
  camZ=4.5;camX=m.x;camY=m.sy-7;camClamp();
  for(let i=0;i<(solo?1260:3450);i++){
   for(const [larva,adult,limit] of [['larvemou','moustique',40],['larvelib','libellule',110]]){
    const c=creatures.find(c=>c.sp.id===larva);
    if(c&&c.age<=limit&&c.age+1/30>limit&&!adults[adult])snap(larva)
   }
   update(1/30);
   for(const c of creatures){
    const id=c.sp.id;if(!['libellule','moustique'].includes(id))continue;
    if(!adults[id])snap(id);
    const r=adults[id]??={t:i/30,x:c.x,y:c.y,z:c.z,vol:c.fly,d:0,dy:m.sy-c.y};
    r.d=Math.max(r.d,Math.hypot(r.x-c.x,r.y-c.y,r.z-c.z))
   }
  }
  return {before,adults,after:this.pos()}
 },
 guards(){
  const S=this.backup,a=S.creatures.find(c=>c.id==='larvelib');
  const savedPond=a.pond;const bad={};for(const key of [-1,77,0.5]){a.pond=key;try{bad[key]=validateSavedTank(S)}catch{bad[key]=false}}
  const other=structuredClone(S);other.decos.unshift({...other.decos[0],i:30,dz:4});
  for(const c of other.creatures)if(AQUA.includes(c.id))c.pond=1;
  if(!validateSavedTank(other))throw Error('deux mares');
  restore(other);const two=creatures.filter(c=>AQUA.includes(c.sp.id)).every(c=>c.mare===decos[1]);
  other.decos[1].type='pierre';try{bad.stone=validateSavedTank(other)}catch{bad.stone=false}
  for(const c of S.creatures)delete c.pond;
  restore(S);const legacy=this.pos();
  const angles=[];
  for(const v of ['side','ens','top']){
   view=v;ensE=v==='ens'?1:0;zoneSetup(mareProche(WW/2,0).x,true);this.focus();
   const start=this.pos();
   for(let j=0;j<15;j++){
    update(1/30);
    if(v==='top'){updProxies(1/30);drawTop(mainCtx)}else draw()
   }
   const end=this.pos();angles.push([v,end.length,end.every((r,i)=>r[5]&&Math.abs(r[1]-start[i][1])>.001)])
  }
  const result={two,savedPond,bad,legacy,angles};
  // Deuxième bac de test isolé, pour observer le moustique sans occultation.
  S.creatures=S.creatures.filter(c=>c.id==='larvemou');
  view='side';ensE=0;reseed(69);restore(S);const second=this.run(true);
  result.solo=second.adults.moustique?.vol;
  return result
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
 const start=await p.evaluate(()=>lab.setup());console.log(start);assert.equal(start.dry,0);await p.waitForTimeout(350);
 for(const v of ['side','ens','top']){
  if(v!=='side')await tap('#viewsw [data-v='+v+']');
  const a=await p.evaluate(()=>{step(35);const a=lab.focus();step(3);return a});console.log(v,a);assert.equal(a[0],v);assert(a[1]);
  if(v!=='ens'){
   const get=()=>p.evaluate(()=>[lab.zoom(),lab.pos()]);
   const x=await get();await tap('#zin');const y=await get();await tap('#zout');const z=await get();
   console.log('zoom',x[0],y[0],z[0]);assert(y[0]>x[0]&&Math.abs(z[0]-x[0])<.001);assert.deepEqual(x[1],y[1]);assert.deepEqual(y[1],z[1])
  }
  if(out)await p.screenshot({path:out+'/'+(process.env.TAG||'apres')+'-'+v+'.png'})
 }
 const save=await p.evaluate(()=>lab.pos());
 await tap('#vnsalle');await p.reload();await p.evaluate(()=>step(4));
 for(const s of ['#tsand','.rv','#rsheet .cin'])await tap(s);
 const after=await p.evaluate(()=>lab.run());console.log(JSON.stringify(after),errors);
 if(out)for(const [id,png] of Object.entries(await p.evaluate(()=>framesMare)))fs.writeFileSync(out+'/'+(process.env.TAG||'apres')+'-'+id+'.png',Buffer.from(png.split(',')[1],'base64'));
 const guards=await p.evaluate(()=>lab.guards());
 if(out)for(const [id,png] of Object.entries(await p.evaluate(()=>framesMare)))fs.writeFileSync(out+'/solo-'+id+'.png',Buffer.from(png.split(',')[1],'base64'));
 console.log(guards);assert.deepEqual(errors,[]);assert.equal(after.before.length,3);
 for(const [id,x,y,z,age,bound] of after.before){
  assert(bound,'mare perdue '+id);const prev=save.find(r=>r[0]===id);assert(Math.abs(prev[4]-age)<.2);assert(Math.hypot(x-prev[1],y-prev[2],z-prev[3])<1)
 }
 for(const [id,t] of [['moustique',40],['libellule',110]]){
  const r=after.adults[id];assert(r&&r.vol&&r.d>1,id);assert(Math.abs(r.t+after.before[0][4]-t)<.1);assert.equal(r.dy,12)
 }
 assert(after.after.some(r=>r[0]==='gerris'&&r[5]));
 assert(guards.solo);assert(guards.two);assert(guards.angles.every(([v,n,moved])=>n===3&&moved));assert.equal(guards.savedPond,0);assert(guards.legacy.every(r=>r[5]));assert(Object.values(guards.bad).every(v=>!v));console.log('OK mare, reprise, deux émergences et vols')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,550));process.exitCode=1})
