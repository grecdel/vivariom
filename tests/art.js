// Comparaison locale avec le même moteur, deux états de l'option. Aucune écriture réseau.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../web/index.html'),'utf8');
const out=process.env.REPORT_DIR;
const api=`
window.proof={
 movie(){
  reseed(999);
  const e=document.createElement('canvas');e.width=480;e.height=824;
  const g=e.getContext('2d'),models=['abeille','phasme','abeille'].map((id,i)=>{
   const c=mk(id,150,110,{ang:0});c.fly=i!==1;c.mute=true;return c});
  window.frame=i=>{
   const old=ctx;ctx=g;const t=simT=i/60;
   g.fillStyle='#11241f';g.fillRect(0,0,480,824);g.textAlign='center';
   g.fillStyle='#f2c175';g.font='bold 34px serif';g.fillText(location.search.endsWith('1')?'Essai · 2,5D':'Avant · P0',240,50);
   models.forEach((c,j)=>{
    const y=72+249*j;
    g.fillStyle='#24332c';g.fillRect(6,y,468,239);g.fillStyle='#d6e3cb';g.font='bold 22px sans-serif';
    g.fillText(['Abeille   /   profil','Phasme   /   profil','Abeille   /   dessus'][j],240,y+32);
    const u=t*Math.PI/4,a=j===1?5:6;
    c.x=150+a*Math.sin(u);c.v=a*Math.abs(Math.cos(u))*Math.PI/4;
    c.ang=j===2?Math.PI*Math.min(1,Math.max(0,(t-1.82)/.36)):i<120?0:Math.PI;
    c.phase=t*c.sp.hz%1;moveBody(c,i?1/60:0);
    const k=j===1?3.12:9;
    g.save();g.translate(240+43*Math.sin(u),y+(j===1?203:139));g.scale(k,k);g.translate(-c.x,-c.y);
    if(j===2){g.scale(c.sp.sf,c.sp.sf);drawCreature(c,1,false)}else drawProfile(c,1,false);
    g.restore()
   });ctx=old;return e.toDataURL()
  }
 },
 list(){return Object.entries({...SPI,...VSP}).map(([key,s])=>{
 const c=mk(s,200,200,{ang:0,z:130});return [key,s.vnom||s.nom,+realLen(c).toFixed(3),TB.filter(t=>t.sp===s).length,
 s.vid?'variante native':(s.id==='abeille'||s.id==='phasme')?'profil récupéré':INSECTES_DESSINES.includes(s.id)?'anatomie2':DESSINS3[s.id]?'anatomie3':s.id==='phryne'?'phryne':'autre natif',
 s.id==='abeille'&&!s.vid?'dorsal récupéré':s.id==='phasme'&&!s.vid?'profil à plat':DESSUS_IDS.includes(s.id)?'dessus':'autre natif',CYCLE[s.id]?'larve et nymphe':'à vérifier']
 })},
 home(){const c=TB.find(i=>i.sp.id==='abeille');c.x=211/TK;c.y=200/TK;c.tx=c.x+50;c.ty=c.y;c.ang=0;c.age=0;moveBody(c,0)},
 pair(){
  reseed(1715);paused=true;const y=surfY(84)-CS/2;
  const a=mk('abeille',276,y-30,{ang:0,z:154}),b=mk('phasme',210,y,{ang:0,z:134});
  a.fly=true;creatures.push(a,b);return [a.x,b.x,y]
 },
 film(){
  const s=creatures.find(c=>c.sp.id==='phasme');
  camZ=1.95;camX=231;camY=s.y-21;camClamp();
 },
 natural(){paused=false},
 report(){return [view,camZ,ensE,simT,creatures.map(c=>[c.sp.id,c.x,c.y,c.z,c.v,c.walkPh,c.fly,c.state,c.energy])]},
 sample(id,top,variant=false){
  reseed(327);const c=mk(variant?VSP[variant]:SPI[id],120,65,{ang:0,z:60});c.fly=id==='abeille';c.v=4;
  const el=document.createElement('canvas');el.width=800;el.height=420;const g=el.getContext('2d'),old=ctx,clock=simT;ctx=g;
  const frames=[];
  try{for(let j=0;j<32;j++){
    simT=j/60;moveBody(c,1/60);
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,800,420);
    g.setTransform(5,0,0,5,400-c.x*5,222-c.y*5);g.save();
    if(top){g.scale(c.sp.sf,c.sp.sf);drawCreature(c,1,false)}else drawProfile(c,1,false);g.restore();
    const q=g.getImageData(0,0,800,420).data;let hash=0,min=800,max=0;
    for(let k=3;k<q.length;k+=4)if(q[k]>24){const x=(k>>2)%800;hash=Math.imul(hash^k,31)+q[k]|0;min=Math.min(min,x);max=Math.max(max,x)}
    frames.push([hash,max-min+1]);
    if(j===0)window.lastShot=el.toDataURL()
  }}finally{ctx=old;simT=clock}return frames
 }
};`;
const k=html.lastIndexOf('})();\n</script>');assert(k>0);
const doc=(html.slice(0,k)+api+html.slice(k))
 .replaceAll('const L=realLen(c)*ech(c);\n  const rise=', 'const L=realLen(c)*ech(c);window.metrics[view+c.sp.id]=L;\n  const rise=')
 .replace('ctx.globalAlpha*=alpha;\n   beePlate','window.metrics[ctx.canvas===tcv?"home":view]=[L,Math.hypot(ctx.getTransform().a,ctx.getTransform().b)];ctx.globalAlpha*=alpha;\n   beePlate');
(async()=>{
 const b=await chromium.launch(process.env.VIVARIOM_CHROMIUM?{executablePath:process.env.VIVARIOM_CHROMIUM}:{});
 try{
 const patches=[],errors=[];
 for(const enabled of [0,1]){
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2,serviceWorkers:'block'});
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6000);
  await p.route('**/*',r=>r.request().resourceType()==='document'?r.fulfill({body:doc,contentType:'text/html;charset=utf-8'}):r.abort());
  await p.addInitScript(()=>{window.metrics={};let n=715;window.reseed=x=>n=x;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
   let t=5000,q=[];performance.now=()=>t;window.requestAnimationFrame=f=>q.push(f);
   window.step=n=>{while(n--){t+=1000/60;const a=q;q=[];for(const cb of a)cb(t)}}});
  await p.goto('https://local.test/?profils='+enabled);await p.waitForTimeout(270);
  const tick=n=>p.evaluate(n=>step(n),n);
  const shot=async n=>{if(out)await p.screenshot({path:out+'/'+enabled+'-'+n+'.png'})};
  const tap=async s=>{const el=p.locator(s).first();await el.evaluate(e=>e.scrollIntoView({block:'nearest'}));const r=await el.boundingBox();assert(r,s);await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await tick(1)};
  await p.evaluate(()=>proof.home());await tick(6);await shot('title');
  await tap('#tcamp');await tap('.etape');await p.evaluate(()=>reseed(12));await tap('#chapp [data-i="0"]');await tap('#bgo');await p.waitForTimeout(140);await tick(10);await tap('.tskip');
  await p.evaluate(()=>proof.pair());await tick(2);await shot('side');
  await p.evaluate(()=>proof.film());await tick(3);await shot('detail');
  for(const angle of ['ens','top','side']){
   await tap('#viewsw [data-v='+angle+']');await tick(85);
   const state=await p.evaluate(()=>proof.report());console.log(enabled,angle,state.slice(0,4));assert.equal(state[0],angle);
   await shot(angle+'-view')
  }
  const metric=await p.evaluate(()=>metrics);console.log('échelles',metric);
  if(enabled){
   assert.equal(metric.home[0],13);assert(Math.abs(metric.home[1]-4.8)<1e-5);
   for(const a of ['side','ens']){assert.equal(metric[a+'abeille'],13);assert.equal(metric[a+'phasme'],80)}
   assert.equal(metric.top[0],13)
  }
  const snaps={};
  for(const id of ['abeille','phasme','phasme:epineux'])for(const top of [false,true]){
   const key=id+'-'+Number(top);
   const result=await p.evaluate(([id,top])=>proof.sample(id.split(':')[0],top,id.includes(':')?id:false),[id,top]);
   snaps[key]=result;if(out&&!id.includes(':'))fs.writeFileSync(out+'/'+enabled+'-'+key+'.png',Buffer.from((await p.evaluate(()=>lastShot)).split(',')[1],'base64'));
   console.log(enabled,key,'largeur totale',result[0][1],'poses',new Set(result.map(x=>x[0])).size)
  }
  const trace=await p.evaluate(()=>{reseed(117);proof.natural();return Array.from({length:6},()=>{step(30);return proof.report()})});console.log(trace[0]);
  assert(trace.at(-1)[3]>trace[0][3]);patches.push({trace,snaps});
  const rows=await p.evaluate(()=>proof.list());assert.equal(rows.length,59);
  if(out)fs.writeFileSync(out+'/catalogue.csv',['id;nom;mm;accueil;profil;dessus;stades',...rows.map(r=>r.join(';'))].join('\n'));
  if(process.env.FRAMES){
   await p.evaluate(()=>proof.movie());
   for(let i=0;i<240;i++)fs.writeFileSync(process.env.FRAMES+'/'+enabled+'-'+i+'.png',Buffer.from((await p.evaluate(i=>frame(i),i)).split(',')[1],'base64'))
  }
  await p.close()
 }
 assert.deepEqual(errors,[]);assert.deepEqual(patches[0].trace,patches[1].trace);
 const [a,b1]=patches.map(r=>r.snaps);
 for(const key of Object.keys(a)){
  if(key.includes(':'))assert.deepEqual(a[key],b1[key]);
  else {assert.notEqual(a[key][0][0],b1[key][0][0],'nouveau dessin absent '+key);assert(new Set(b1[key].map(x=>x[0])).size>8)}
 }
 console.log('OK deux dessins actifs, variante conservée, traces de simulation identiques')
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,420),e.stack.split('\n').filter(x=>x.includes('art.js')));process.exitCode=1})
