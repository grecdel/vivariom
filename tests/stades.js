// Fixtures en mémoire. Aucune consigne de déplacement après la création des sujets.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
const out=process.env.REPORT_DIR,html=fs.readFileSync(process.env.HTML||__dirname+'/../web/index.html','utf8');
const api=`
window.lab={
 setup(){
  reseed(17);paused=true;
  const i=Math.floor(COLS/2),k=K(i,SURF[i]-1),[x,y]=cxy(k);
  const c=mk('chenille',x,y,{energy:98,z:ZD/2});c.k=k;c.age=48;creatures.push(c);
  if(state!=='play')throw Error(state);this.c=c;this.ids=['coccinelle','mouche','coccinelle:asiatique','coccinelle:2pts','mouche:drosophile'];
  for(const [j,id] of this.ids.entries())groundItem('oeuf',i-38+10*j+(j>=3?45:0),{val:1,sp:id,z:ZD/2,hatch:1,n:1});
  this.obs={};this.run(90);camZ=6;camX=c.x;camY=c.y-2;camClamp();
  return [c.state,c.t,c.x,c.y,c.z,c.v,view]
 },
 run(n){
  for(let j=0;j<n;j++){
   update(1/30);
   for(const c of creatures){
    const id=c.sp.vid||c.sp.id;
    if(id==='chenille'&&c!==this.c)continue;
    if(!this.ids.includes(id)&&!['chenille','papillon'].includes(id))continue;
    const s=c.state==='chrysalide'?c.state:c.stade||'libre',key=id+'/'+s;
    const r=this.obs[key]??={p:[c.x,c.y,c.z],d:0,n:0};
    r.d=Math.max(r.d,Math.hypot(c.x-r.p[0],c.y-r.p[1],c.z-r.p[2]));r.n++
   }
  }
 },
 focus(){
  const c=this.c;
  if(view==='side'){camZ=8;camX=c.x;camY=c.y;camClamp()}
  if(view==='top'){ZM=8;zx0=c.x-W/(2*ZM);zz0=c.z-(TYB-TY0)/(2*ZM);topClamp()}
  return [view,prox.get(c)?.state,c.state,c.t]
 },
 check(){
  const c=this.c,S=serialize(),row=S.creatures.find(a=>a.id==='chenille');
  const probes={};
  for(const [label,bad] of Object.entries({clock:{t:-1},wrong:{id:'fourmi'},stade:{stade:'larve',stT:3}})){
   const s=structuredClone(S);Object.assign(s.creatures.find(a=>a.id==='chenille'),bad);
   try{probes[label]=validateSavedTank(s)}catch{probes[label]=false}
  }
  const legacy=structuredClone(S);delete legacy.creatures.find(a=>a.id==='chenille').t;
  const compatible=validateSavedTank(legacy);
  return {t:c.t,saved:row.t,probes,compatible,observed:this.obs}
 },
 resume(){
  paused=true;const c=creatures.find(c=>c.sp.id==='chenille');
  const historical=serialize();delete historical.creatures.find(a=>a.id==='chenille').t;
  this.c=c;this.obs={};this.ids=['coccinelle','mouche','coccinelle:asiatique','coccinelle:2pts','mouche:drosophile'];
  const initial=[c.state,c.t];this.run(720);const emerged=creatures.some(a=>a.sp.id==='papillon'&&a.fly);this.run(2580);
  const n=creatures.filter(a=>a.sp.id==='papillon').length;
  restore(historical);
  const old=creatures.find(a=>a.sp.id==='chenille');
  const fallback=[old.state,old.t,22/RF()];
  const fixed=[old.x,old.y,old.z];old.lure={x:old.x+30,y:old.y,z:old.z+20};old.lureT=30;
  update(1/30);
  return {initial,emerged,obs:this.obs,n,fallback,stable:old.state==='chrysalide'&&fixed.every((v,i)=>v===[old.x,old.y,old.z][i])&&old.t<fallback[1]}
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
 console.log('départ',await p.evaluate(()=>lab.setup()));await p.waitForTimeout(430);
 for(const v of ['side','ens','top']){
  if(v!=='side')await tap('#viewsw [data-v='+v+']');
  const a=await p.evaluate(()=>{step(35);const a=lab.focus();step(3);return a});console.log(v,a);assert.equal(a[0],v);
  if(out)await p.screenshot({path:out+'/'+(process.env.TAG||'apres')+'-'+v+'.png'})
 }
 const before=await p.evaluate(()=>lab.check());console.log('avant',JSON.stringify(before));
 await tap('#vnsalle');await p.reload();await p.evaluate(()=>step(4));
 for(const s of ['#tsand','.rv','#rsheet .cin']){if(s==='#rsheet .cin')await p.evaluate(()=>reseed(99));await tap(s)}
 const after=await p.evaluate(()=>lab.resume());console.log('après',JSON.stringify(after),'erreurs',errors);
 assert.deepEqual(errors,[]);assert.equal(before.saved,before.t);assert.equal(after.initial[0],'chrysalide');
 assert(Math.abs(after.initial[1]-before.t)<.2);assert(before.compatible);assert.deepEqual(Object.values(before.probes),[false,false,false]);
 assert.equal(before.observed['chenille/chrysalide'].d,0);assert.equal(after.obs['chenille/chrysalide'].d,0);assert(after.emerged);assert(after.stable);assert.equal(after.fallback[0],'chrysalide');assert.equal(after.fallback[1],after.fallback[2]);
 for(const id of ['coccinelle','mouche','coccinelle:asiatique','coccinelle:2pts','mouche:drosophile']){
  assert(after.obs[id+'/larve'].d>0,id);assert.equal(after.obs[id+'/nymphe'].d,0,id);assert(after.obs[id+'/libre'],id)
 }
 console.log('OK cycles, immobilité, variantes, migration et reprise')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,550));process.exitCode=1})
