// Fixtures en mémoire. Aucune consigne de déplacement après la création des sujets.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
const out=process.env.REPORT_DIR,html=fs.readFileSync(process.env.HTML||__dirname+'/../web/index.html','utf8');
const api=`
window.lab={
 init(){
  paused=true;tool=null;selC=null;reseed(65);
  const [x,y]=cxy(findWalk(WW/2,100));this.x=x;this.y=y;this.z=ZD/2;
  this.reset();
  const m=this.add('araignee:loup');spiderLay(m);const sac=sacOf(m);sac.t=sac.hatch-.65;
  this.m=m;this.pre=serialize();this.trace=[];this.poses=[];
  this.el=document.createElement('canvas');this.el.width=388;this.el.height=260
 },
 reset(){creatures=[];newborns=[];colonies=[];sacs=[];nests=[];orbs=[];items=[];strands=[];prox.clear();reseed(771);view='side';ensE=0},
 add(id,x=this.x,y=this.y,z=this.z,energy=70){
  const a=mk(spOf(id),x,y,{ang:0,z,energy});a.zt=10;a.mute=true;a.k=findWalk(x,y);creatures.push(a);return a
 },
 step(i,frames){
  update(1/30);updProxies(1/30);
  if(i===30)this.mid=serialize();
  const m=this.m,links=c=>typeof surMere==='function'&&surMere(c);
  this.trace.push(creatures.map(c=>[c.sp.vid||c.sp.id,c.age,c.x,c.y,c.z,c.energy,c.state]));
  this.poses.push(creatures.filter(links).length);
  if(!frames)return;
  const old=ctx,g=this.el.getContext('2d'),rows=[];
  ctx=g;
  for(const top of [false,true]){
   g.setTransform(1,0,0,1,0,0);g.fillStyle='#243932';g.fillRect(0,0,388,260);
   const a=clamp((i-48)/43,0,1),r=a*a*(3-2*a);
   const k=top?9-7.24*r:9-3.3*r;
   g.setTransform(k,0,0,k,194-k*m.x,130-k*(top?-m.z*(1-r)-160*r:m.y-3+3*r));
   if(!top){g.fillStyle='#6c5136';g.fillRect(m.x-55,m.y+CS/2,110,60);drawSoie()}
   for(const c of creatures){
    if(links(c))continue;
    if(top){const p=prox.get(c);if(!p)continue;g.save();g.scale(p.sp.sf,p.sp.sf);drawCreature(p,1,false);g.restore()}
    else drawProfile(c,1,false)
   }
   for(const c of creatures)if(links(c))dessinerPetit(top?prox.get(c):c,top);
   rows.push(this.el.toDataURL())
  }
  ctx=old;return rows
 },
 end(){
  const {poses,trace,pre,mid}=this;
  const result={trace,n:mid.creatures.length-1,avant:poses[12],portage:poses[30],suite:poses[115],fin:poses.at(-1)};
  if(typeof surMere==='undefined')return result;
  const count=()=>creatures.filter(surMere).length;
  if(!validateSavedTank(pre)||!validateSavedTank(mid))throw Error('sauvegarde invalide');
  restore(pre);result.sac=sacOf(creatures[0])?.n;
  restore(mid);result.reprise=count();creatures[0].dead=true;result.orphelins=count();
  const bad=[];
  for(const patch of [{portePar:1},{portePar:99},{rangDos:8},{id:'araignee:sauteuse'},{age:100}]){
   const S=structuredClone(mid);Object.assign(S.creatures[1],patch);try{bad.push(!!validateSavedTank(S))}catch{bad.push(false)}
  }
  for(const patch of [{n:50},{hatch:0},{t:-1}]){
   const S=structuredClone(pre);Object.assign(S.creatures[0].coconLoup,patch);try{bad.push(!!validateSavedTank(S))}catch{bad.push(false)}
  }
  result.bad=bad;
  this.reset();const s=this.add('araignee:sauteuse');spiderLay(s);sacs[0].t=sacs[0].hatch-.01;update(.03);update(.03);result.autres=[creatures.length,count()];
  return result
 },
 signal(c,n,clip){
  let arcs=0;const old=ctx,g=this.el.getContext('2d'),arc=g.arc;
  const k=c.sp.id==='grillon'?8:6;
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#293e39';g.fillRect(0,0,388,260);
  g.setTransform(k,0,0,k,194-c.x*k,151-c.y*k);
  g.arc=function(x,y,r,a,...rest){if(a===-2.4&&(r===3||r===5))arcs++;arc.call(g,x,y,r,a,...rest)};
  try{ctx=g;drawProfile(c,1,false)}finally{g.arc=arc;ctx=old}
  if(clip)this.snaps.push([n,this.el.toDataURL()]);
  return arcs
 },
 actions(clip){
  this.snaps=[];
  const r={};this.reset();
  const c=this.add('coccinelle'),preys=[];for(let j=0;j<4;j++)preys.push(this.add('puceron',this.x+j,this.y));
  for(let i=0;i<60;i++){update(1/30);if(c.energy>80)break}
  r.chasse=[c.energy,preys.filter(o=>!o.dead).length];
  this.reset();const f=plants.find(p=>p.alive&&p.h>5);
  if(f){f.fl.open=true;f.fl.nectar=4;f.fl.poll=false;const [x,y]=flowerPos(f);
   const b=this.add('abeille',x,y-4,f.z);b.fly=true;
   let sip=false;for(let i=0;i<120;i++){update(1/30);if(b.state==='sip')sip=true;if(b.energy>75)break}
   r.nectar=[sip,b.energy,f.fl.poll]
  }
  this.reset();const gr=this.add('grillon',this.x,this.y,this.z,95);
  DEV.spot.on=false;DEV.neon.on=false;
  for(let i=0;i<300&&!gr.chante;i++)update(1/30);
  r.chant=[gr.chante,isDay()];
  r.arcs=this.signal(gr,'chant0',clip);
  if(clip)for(let i=1;i<90;i++){update(1/30);this.signal(gr,'chant'+i,clip)}
  this.reset();const young=this.add('grillon',this.x,this.y,this.z,95);young.bebe=1;
  let song=false;for(let i=0;i<300;i++){update(1/30);if(young.chante)song=true}r.jeune=song;r.arcsJeune=this.signal(young,'jeune',false);
  this.reset();const l=this.add('luciole'),g=this.el.getContext('2d'),old=ctx,draw=g.drawImage;
  const signals=[];dayClock=0;
  try{
   ctx=g;
   for(const on of [false,true]){
    DEV.neon.on=on;let n=0;
    g.drawImage=function(...args){if(g.globalCompositeOperation==='lighter')n++;draw.apply(g,args)};
    drawProfile(l,1,false);signals.push([isDay(),n,mission(l)])
   }
  }finally{ctx=old;g.drawImage=draw}
  r.lueur=signals;
  DEV.neon.on=false;
  if(clip)for(let i=0;i<90;i++){update(1/30);this.signal(l,'lueur'+i,clip)}
  return r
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
 for(const s of ['#tsand','.slotfree','#rsheet [data-m=foret]','#rsheet .cin']){if(s==='#rsheet .cin')await p.evaluate(()=>reseed(99));await tap(s)}

 await p.waitForTimeout(400);await p.evaluate(()=>step(8));


 await p.evaluate(()=>lab.init());
 for(let i=0;i<155;i++){
  const rows=await p.evaluate(([i,frames])=>lab.step(i,frames),[i,!!out]);
  if(out)rows.forEach((img,j)=>fs.writeFileSync(out+'/'+(j?'dos':'profil')+i+'.png',Buffer.from(img.split(',')[1],'base64')))
 }
 const {trace,...r}=await p.evaluate(()=>lab.end());console.log(r);
 if(process.env.TRACE)fs.writeFileSync(process.env.TRACE,JSON.stringify(trace));
 if(process.env.BEFORE){assert.deepEqual(trace,JSON.parse(fs.readFileSync(process.env.BEFORE)));console.log('155 pas identiques')}
 const a=await p.evaluate(clip=>lab.actions(clip),!!out);console.log(a,errors);
 if(out)for(const [name,img] of await p.evaluate(()=>lab.snaps))fs.writeFileSync(out+'/'+name+'.png',Buffer.from(img.split(',')[1],'base64'));
 assert.equal(a.arcs,2,'signal du chant absent');assert.equal(a.arcsJeune,0);
 assert.deepEqual(errors,[]);assert(r.n>1&&r.portage===r.n&&r.avant===0&&r.fin===0&&r.suite>0&&r.suite<r.n,'portage et dispersion');
 assert(r.reprise===r.n&&r.sac===r.n&&!r.orphelins&&r.autres[0]>1&&!r.autres[1]&&!r.bad.some(Boolean));
 assert(!a.lueur[0][0]&&a.lueur[0][1]>0&&a.lueur[1][0]&&!a.lueur[1][1]);
 assert(a.chasse[0]>80&&a.chasse[1]<4&&a.nectar[0]&&a.nectar[1]>75&&a.nectar[2]&&a.chant[0]&&!a.chant[1]&&!a.jeune);console.log('OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,600));process.exitCode=1})
