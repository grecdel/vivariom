const {chromium}=require('playwright'),assert=require('assert/strict'),fs=require('fs');
const dir=process.env.REPORT_DIR,html=fs.readFileSync(process.env.HTML||'web/index.html','utf8');
function lab(){
 window.home=()=>{
  const [a,b,c,d]=TB.filter(c=>c.sp.id==='fourmi');
  const spacing=a.x-b.x;
  const bee=TB.find(c=>c.sp.id==='abeille');
  // Départ reproductible dans la fenêtre du titre, puis boucle native.
  for(const e of [a,b,c,d]){e.x=85-(e===a?0:e===b?1:e===c?2:3)*spacing;e.y=97;e.tx=140;e.ty=97;e.ang=0}
  Object.assign(bee,{x:116,y:78,ang:0,tx:146,ty:78});
  return [spacing,realLen(a),realLen(bee),TK,TB.length]
 };
 window.plate=()=>{
  const e=document.createElement('canvas');e.width=780;e.height=1450;
  const g=e.getContext('2d'),keep=ctx,clock=simT;ctx=g;simT=1.2;
  const text=(s,y,n=30,x=24)=>{g.fillStyle='#ffebc3';g.font='bold '+n+'px sans-serif';g.fillText(s,x,y,730)};
  g.fillStyle='#10261f';g.fillRect(0,0,780,1450);
  text('VIVARIOM    /    ÉCHELLE DU BAC',48,26);
  text('Un millimètre du jeu = 3 px à 390 px',103,35);
  g.fillStyle='#314b3c';g.fillRect(12,130,756,710);
  const lengths=[];
  for(const [i,id] of ['phasme','abeille','fourmi','coccinelle'].entries()){
   const c=mk(id,0,0,{ang:0});c.fly=id==='abeille';c.phase=.4;c.flap=.7;
   const l=realLen(c);lengths.push(l);
   const y=[520,651,720,801][i];
   text(['Phasme','Abeille','Fourmi','Coccinelle'][i],i?y-12:170,25);
   text(l+' mm',i?y+19:170,24,i?24:176);
   g.save();g.translate(i?435:332,y);g.scale(6,6);drawProfile(c,1,false);g.restore();
   g.fillStyle='#edca7a';g.fillRect(i?685-l*6:92,i?y+25:573,l*6,3)
  }
  text('Fleur ouverte puis pollinisée',901,34);
  text('COUPE',957,24,146);text('DESSUS',957,24,509);
  const p={kind:'fleur',id:7,z:33,col:22,base:30,h:18,maxH:18,hue:104,e:3,wet:.6,fl:{open:true,poll:false,nectar:2}};
  const shift=[];const x=(p.col+.5)*CS,y=Y0+(p.base+1)*CS-(p.h-1)*CS-2;
  for(let i=0;i<2;i++){
   p.fl.poll=!!i;
   for(let j=0;j<2;j++){
    const cx=194+390*j,cy=1078+i*209;
    g.save();g.beginPath();g.rect(cx-182,cy-99,364,197);g.clip();g.fillStyle='#24362e';g.fillRect(cx-182,cy-99,364,197);
    const arc=g.arc;
    g.arc=function(a,b,r,...etc){if(Math.abs(r-1.4)<.01&&Math.abs(a-x)<8)shift.push(a);return arc.call(g,a,b,r,...etc)};
    g.translate(cx+47,cy);g.scale(12,12);g.translate(-x,j?zOfPlant(p):-y);
    if(j)drawPlantTop(g,p);else fleurOrga(p);
    g.arc=arc;g.restore()
   }
  }
  text('Fleurs agrandies · même tige et même instant',1426,24);
  simT=clock;ctx=keep;return [e.toDataURL(),lengths,shift]
 }
}
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium'});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6500);
 const k=html.lastIndexOf('})();\n</script>');
 await p.route('**/*',r=>r.request().resourceType()==='document'?r.fulfill({body:html.slice(0,k)+'('+lab.toString()+')();'+html.slice(k),contentType:'text/html;charset=utf-8'}):r.abort());
 await p.addInitScript(()=>{let n=715;window.reseed=x=>n=x;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
 let t=5000,q=[];performance.now=()=>t;window.requestAnimationFrame=f=>q.push(f);window.step=k=>{while(k--){t+=16.67;const a=q;q=[];for(const cb of a)cb(t)}}});
 const tap=async s=>{const el=p.locator(s).first();await el.evaluate(e=>e.scrollIntoView({block:'nearest'}));await p.waitForTimeout(270);const r=await el.boundingBox();assert(r,s);await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await p.evaluate(()=>step(2))};
 await p.goto('https://local.test/?profils=1');await p.waitForTimeout(460);
 const m=await p.evaluate(()=>home());console.log('écart initial, longueurs, échelle et effectif',m);
 await p.evaluate(()=>step(16));await p.screenshot({path:dir+'/titre.png'});
 for(const s of ['#tsand','.slotfree','#rsheet [data-m=""]','#rsheet .cin']){if(s==='#rsheet .cin')await p.evaluate(()=>reseed(99));await tap(s)}
 await p.waitForTimeout(350);await p.evaluate(()=>step(8));
 const [img,lengths,shift]=await p.evaluate(()=>plate());console.log('longueurs et abscisses',lengths,shift);fs.writeFileSync(dir+'/echelle.png',Buffer.from(img.split(',')[1],'base64'));
 await tap('#pal [data-cat=betes]');await p.waitForTimeout(350);
 const bsel='#drawer .chip[data-id=abeille]';
 const span=await p.locator(bsel+' canvas').evaluate(cv=>{
  const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let a=cv.width,b=0;
  for(let i=0;i<d.length/4;i++)if(d[i*4+3]>80){a=Math.min(a,i%cv.width);b=Math.max(b,i%cv.width)}
  return [a,b,cv.width]
 });console.log('vignette abeille',span)
 await p.screenshot({path:dir+'/tiroir.png'});await tap(bsel);
 assert(await p.locator('#pal .chip[data-id=abeille]').count());
 assert.deepEqual(errors,[]);assert.deepEqual(lengths,[80,13,7,7]);assert.equal(m[4],12);
 assert(span[1]-span[0]>span[2]*.44&&span[0]>0&&span[1]<span[2]-1);assert(m[0]>=m[1],'fourmis superposées au départ');assert.equal(shift.length,4);assert(Math.abs(shift[0]-shift[1])<.001&&Math.abs(shift[2]-shift[3])<.001);
 console.log('OK accueil, bac, tiroir et fleur')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
