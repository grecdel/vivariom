// Contact visuel et contrôles du bac. Les poses isolées sont mises à taille comparable.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
const out=process.env.REPORT_DIR,tag=process.env.TAG||'apres',html=fs.readFileSync(process.env.HTML||__dirname+'/../web/index.html','utf8');
const api=`
window.revue={
 cards(){return ficheIds()},
 beats(){
  const report={};
  for(const id of Object.keys({...SPI,...VSP}).filter(id=>baseOf(id)==='coccinelle')){
   const c=mk(spOf(id),80,65,{ang:0,z:100});c.phase=.22;c.v=0;moveBody(c,.01);
   const old=ctx,clock=simT,e=document.createElement('canvas');e.width=240;e.height=220;
   ctx=e.getContext('2d',{willReadFrequently:true});
   const counts=[];
   for(const top of [false,true])for(const flying of [false,true]){
    c.fly=flying;const distinct=new Set();
    for(let i=0;i<30;i++){
     ctx.clearRect(0,0,240,220);ctx.save();simT=i/60;
     ctx.translate(120,110);ctx.scale(12,12);ctx.translate(-80,-65);
     if(top){ctx.scale(c.sp.sf,c.sp.sf);drawCreature(c,1,false)}
     else drawProfile(c,1,false);
     ctx.restore();distinct.add(e.toDataURL())
    }
    counts.push(distinct.size)
   }
   ctx=old;simT=clock;report[id]=counts
  }
  return report
 },
 keys(){return Object.keys({...SPI,...VSP})},
 sheet(ids){
  const el=document.createElement('canvas');el.width=780;el.height=118+ids.length*130;
  const g=el.getContext('2d'),old=ctx,clock=simT;ctx=g;
  g.fillStyle='#10261f';g.fillRect(0,0,780,el.height);
  g.fillStyle='#ecd29a';g.font='bold 30px serif';g.fillText('Vivariom   /   silhouettes',22,43);
  g.font='24px sans-serif';g.fillText('Profil     ·     Dessus     /     agrandissements individuels',22,87);
  for(const [i,key] of ids.entries()){
   const [id,mode]=key.split('/'),s=spOf(id),c=mk(s,180,90,{ang:0,z:130});
   c.fly=mode==='vol'||(!mode&&['mouche','libellule','abeille','moustique','papillon',...AQUA].includes(s.id));
   if(mode==='nymphe'||mode==='larve')c.stade=mode;
   if(mode==='pupe')c.age=35;
   c.phase=.17;c.mute=true;c.v=c.fly?s.spd:0;moveBody(c,1/30);simT=.54;
   const y=110+130*i,L=realLen(c);
   g.fillStyle=i%2?'#30443a':'#263931';g.fillRect(10,y,760,128);
   g.fillStyle='#f2ecd7';g.font='bold 23px sans-serif';g.fillText(s.vnom||s.nom,24,y+51,278);
   g.fillStyle='#ddbd80';g.font='21px sans-serif';g.fillText(mode||Number(L.toFixed(2))+' mm',24,y+85);
   for(const top of [false,true]){
    const tmp=document.createElement('canvas');tmp.width=480;tmp.height=400;const q=tmp.getContext('2d',{willReadFrequently:true});
    ctx=q;const k=108/L;
    q.setTransform(k,0,0,k,240-c.x*k,200-(c.y+(c.fly?0:CS/2))*k);
    if(top){q.scale(s.sf,s.sf);drawCreature(c,1,false)}
    else if(c.stade)dessinStade(c,q,c.x,c.y,1);else drawProfile(c,1,false);
    const px=q.getImageData(0,0,480,400).data;let a=480,b=400,r=0,d=0;
    for(let j=3;j<px.length;j+=4)if(px[j]>20){const x=(j>>2)%480,y=Math.floor((j>>2)/480);a=Math.min(a,x);r=Math.max(r,x);b=Math.min(b,y);d=Math.max(d,y)}
    if(r<a)throw Error('vide '+key);const w=r-a+1,h=d-b+1,z=Math.min(186/w,107/h,1.8);
    g.drawImage(tmp,a,b,w,h,(top?650:420)-w*z/2,y+64-h*z/2,w*z,h*z/2*2);ctx=g
   }
  }
  ctx=old;simT=clock;return el.toDataURL()
 },
 home(){return TB.map(c=>[c.sp.id,realLen(c),c.fly,c.x,c.y])},
 world(ids){
  paused=true;const log=[];
  const el=document.createElement('canvas');el.width=780;el.height=110+ids.length*190;
  const g=el.getContext('2d');g.fillStyle='#10261f';g.fillRect(0,0,780,el.height);
  g.fillStyle='#dcc488';g.font='bold 28px sans-serif';g.fillText('COUPE                         3/4                        DESSUS',54,58);
  function snap(c,i,col){
   const pt=scrOf(c),x=10+255*col,y=145+i*190;
   if(!pt){g.fillStyle='#dabf84';g.font='22px sans-serif';g.fillText('Sous terre',x+50,y+80);return}
   const w=col===1?95:124;
   g.drawImage(cv,pt[0]*DPR-w,pt[1]*DPR-w*.57,2*w,w*1.14,x,y,249,142)
  }
  const pos=()=>JSON.stringify(creatures.map(c=>[c.x,c.y,c.z,c.age,c.energy]));
  for(const [i,id] of ids.entries()){
   const c=mk(spOf(id),WW/2,surfY(Math.floor(WW/2/CS))-CS/2,{z:ZD/2,ang:0});
   c.fly=!!c.sp.w||AQUA.includes(c.sp.id);c.mute=true;creatures=[c];
   g.fillStyle='#faf0dc';g.font='bold 23px sans-serif';g.fillText((c.sp.vnom||c.sp.nom)+'   /   '+Number(realLen(c).toFixed(2))+' mm',12,135+i*190);
   if(AQUA.includes(c.sp.id)){if(!placeDeco('mare',Math.floor(c.x/CS))||!mettreALeau(c))throw Error(id)}
   const start=pos();camZ=Math.min(15,39/realLen(c));camX=c.x;camY=c.y;camClamp();
   view='side';ensE=0;draw();snap(c,i,0);view='ens';ensE=1;draw();snap(c,i,1);
   view='top';zoneSetup(c.x,true);ZM=Math.min(8,30/realLen(c));zx0=c.x-W/(2*ZM);zz0=c.z-(TYB-TY0)/(2*ZM);topClamp();prox.clear();updProxies(1/30);drawTop(mainCtx);snap(c,i,2);
   log.push([id,realLen(c),!!prox.get(c),pos()===start]);if(c.mare)decos.pop();
  }
  return [log,el.toDataURL()]
 }
};`;
(async()=>{const b=await chromium.launch({executablePath:process.env.VIVARIOM_CHROMIUM||'/usr/bin/chromium'});
try{
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});
const k=html.lastIndexOf('})();\n</script>');assert(k>0);
await p.route('**/*',r=>r.request().resourceType()==='document'?r.fulfill({body:html.slice(0,k)+api+html.slice(k),contentType:'text/html;charset=utf-8'}):r.abort());
await p.addInitScript(()=>{let n=440;Math.random=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
let t=800,q=[];performance.now=()=>t;requestAnimationFrame=f=>q.push(f);window.step=k=>{while(k--){t+=1000/60;const a=q;q=[];a.forEach(f=>f(t))}}});
await p.goto('https://local.test/?profils=1');await p.waitForTimeout(400);
const a=await p.evaluate(()=>{step(2);return revue.home()});const h=await p.evaluate(()=>{step(55);return revue.home()});
assert.equal(h.length,12);console.log('accueil',h.map(([id,l,f,x,y],i)=>[id,l,f,Math.hypot(x-a[i][3],y-a[i][4]).toFixed(2)]));
await p.screenshot({path:out+'/'+tag+'-accueil.png'});
const ids=await p.evaluate(()=>revue.keys());assert.equal(ids.length,59);
const save=async(name,keys)=>fs.writeFileSync(out+'/'+tag+'-'+name+'.png',Buffer.from((await p.evaluate(keys=>revue.sheet(keys),keys)).split(',')[1],'base64'));
for(let i=0;i<ids.length;i+=10)await save('serie'+i,ids.slice(i,i+10));
await save('details',['fourmi','reine','coccinelle/sol','coccinelle/vol','coccinelle:2pts/vol','coccinelle:asiatique/vol','larvemou','larvemou/pupe','larvelib','abeille','phasme']);
for(const s of ['#tsand','.slotfree','#rsheet [data-m=""]','#rsheet .cin']){
 const el=p.locator(s).first();await el.evaluate(e=>e.scrollIntoView({block:'nearest'}));await p.waitForTimeout(320);const r=await el.boundingBox();await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await p.evaluate(()=>step(2))
}
for(let i=0;i<ids.length;i+=10){
 const [rows,png]=await p.evaluate(ids=>revue.world(ids),ids.slice(i,i+10));console.log(rows);assert(rows.every(r=>r[3]&&r[2]!==r[0].startsWith("lombric")));
 fs.writeFileSync(out+'/'+tag+'-bac'+i+'.png',Buffer.from(png.split(',')[1],'base64'))
}
const counts=await p.evaluate(()=>revue.beats());console.log('poses sol/vol coupe puis dessus',counts);
for(const a of Object.values(counts))assert(a[1]>20&&a[3]>20);
console.log('fiches du bac',await p.evaluate(()=>revue.cards()));
console.log('OK 59 identités, trois appels de rendu sans modification des positions, âge ou énergie')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
