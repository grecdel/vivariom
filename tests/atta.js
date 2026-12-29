// Fixtures en mémoire. Aucune consigne de déplacement après la création des sujets.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
const out=process.env.REPORT_DIR,html=fs.readFileSync(process.env.HTML||__dirname+'/../web/index.html','utf8');
const api=`
window.lab={

 init(){
  paused=true;tool=null;selC=null;reseed(623);creatures=[];colonies=[];newborns=[];items=[];
  const p=plants.find(p=>p.alive&&p.h>6&&p.kind!=='cactus'&&p.col>14&&p.col<COLS-23);
  if(!p)throw Error(JSON.stringify(plants.map(q=>[q.kind,q.h,q.col,q.alive])));
  const col=newColony(p.col+13);col.wsp=spOf('fourmi:atta');col.food=10;col.chamber.add(col.entr);
  const [x,y]=cxy(col.entr);
  const add=(id,k)=>{const [x,y]=cxy(k),c=mk(spOf(id),x,y,{ang:0,z:p.z,energy:100});c.k=k;c.col=col;c.zt=60;c.mute=true;creatures.push(c);return c};
  const r=add('reine:atta',col.entr);r.state='nest';col.queen=r;
  for(let i=0;i<5;i++)add('fourmi:atta',col.entr);
  this.col=col;this.workers=new Set(creatures.slice(1));this.cuts=0;this.egg=false;this.n=0;this.trace=[];
  this.frame=document.createElement('canvas');this.frame.width=388;this.frame.height=260;
  view='side';ensE=0;zoneSetup(x,false);
  return [x,y,p.col,p.h]
 },
 run(images){
  const col=this.col;let marked;const frames=[],events={};
  for(let i=0;i<1650;i++){
   update(1/30);
   if(col.eggs.length&&!this.egg){this.egg=true;events.ponte=i}
   if(!events.ouvriere&&creatures.some(c=>c.col===col&&estAtta(c)&&!this.workers.has(c)))events.ouvriere=i;
   if(!events.coupe&&creatures.some(c=>estAtta(c)&&c.cutT>0))events.coupe=i;
   if(!marked){
    marked=creatures.find(c=>c.feuille&&estAtta(c));
    if(marked)events.prise=i
   }
   if(marked&&!marked.feuille&&events.fin==null){events.fin=i;events.distance=Math.abs(marked.x-(col.i+.5)*CS);events.jardin=col.jardin}
   this.trace.push([col.eggs.length,col.food,col.jardin,creatures.length,marked?.x??null,marked?.y??null,marked?.z??null,marked?.feuille??null]);
   if(marked&&i-events.prise<105){
    updProxies(1/30);
    const p=prox.get(marked);
    if(p&&p.feuille)this.n++;
    if(images){
     const g=this.frame.getContext('2d'),old=ctx;ctx=g;
     for(const top of [false,true]){
      const c=top?p:marked;if(!c)throw Error('projection manquante');
      g.setTransform(1,0,0,1,0,0);g.fillStyle='#253b31';g.fillRect(0,0,388,260);
      g.setTransform(15,0,0,15,194-c.x*15,(top?130:175)-c.y*15);
      if(top){g.save();g.scale(p.sp.sf,p.sp.sf);drawCreature(p,1,false);g.restore()}else drawProfile(c,1,false);
      if(typeof feuilleAtta==='function')feuilleAtta(g,c,top);
      frames.push(this.frame.toDataURL())
     }
     ctx=old
    }
   }
   if(events.fin&&i>events.prise+105&&events.ouvriere)break
  }
  return {events,n:this.n,frames,trace:this.trace}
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
 console.log(await p.evaluate(()=>lab.init()));
 const {events,n,frames,trace}=await p.evaluate(f=>lab.run(f),!!out);
 console.log(events,n,frames.length,errors);
 if(process.env.TRACE)fs.writeFileSync(process.env.TRACE,JSON.stringify(trace));
 if(process.env.BEFORE){assert.deepEqual(JSON.parse(JSON.stringify(trace)),JSON.parse(fs.readFileSync(process.env.BEFORE)));console.log(trace.length,'pas identiques')}
 frames.forEach((img,i)=>fs.writeFileSync(out+'/'+(i%2?'feuille':'coupe')+Math.floor(i/2)+'.png',Buffer.from(img.split(',')[1],'base64')));
 assert.deepEqual(errors,[]);assert(events.coupe<events.prise&&events.prise<events.fin&&events.jardin>0&&events.distance<8);assert(events.ponte<events.ouvriere);assert(n>0,'charge absente de dessus');
 console.log('OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,460));process.exitCode=1})
