// Sonde du moteur à grossissement constant, indépendante des captures mobiles.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
const html=fs.readFileSync(process.env.HTML||__dirname+'/../web/index.html','utf8');
const api=`
window.measure=()=>{
 const old=ctx,e=document.createElement('canvas');e.width=672;e.height=138;
 const g=e.getContext('2d');ctx=g;g.fillStyle='#26372d';g.fillRect(0,0,672,138);
 const rows=[];
 for(const [i,id] of ['coccinelle','coccinelle:2pts','coccinelle:asiatique','mouche','mouche:drosophile'].entries()){
  const c=mk(spOf(id),0,0,{ang:0});c.phase=0;simT=0;
  const co=c.sp.id==='coccinelle';
  for(const stade of ['larve','nymphe']){
   c.stade=stade;
   const row=[id,stade,(co?stade==='larve'?6:5.28:stade==='larve'?5:4.32)*(c.sp.vsize||1)];
   const base=g.ellipse;
   g.ellipse=function(x,y,a,...rest){const m=g.getTransform();row.push(a*2*Math.hypot(m.a,m.b)/14);return base.call(this,x,y,a,...rest)};
   g.save();g.translate(67+134*i,stade==='larve'?28:91);g.scale(14,14);
   g.save();g.beginPath();g.rect(0,0,0,0);g.clip();dessinStade(c,g,0,0,1);g.restore();
   g.scale(c.sp.sf,c.sp.sf);drawCreature(c,1,false);g.restore();
   g.ellipse=base;rows.push(row)
  }
 }
 ctx=old;return [rows,e.toDataURL()]
};`;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.VIVARIOM_CHROMIUM||'/usr/bin/chromium'});
 try{
  const p=await b.newPage(),k=html.lastIndexOf('})();\n</script>');assert(k>0);
  await p.route('**/*',r=>r.request().resourceType()==='document'?r.fulfill({body:html.slice(0,k)+api+html.slice(k),contentType:'text/html;charset=utf-8'}):r.abort());
  await p.goto('https://local.test/');const [rows,png]=await p.evaluate(()=>measure());
  if(process.env.REPORT_DIR)fs.writeFileSync(process.env.REPORT_DIR+'/'+(process.env.TAG||'apres')+'-larves.png',Buffer.from(png.split(',')[1],'base64'));
  console.log('id,stade,mm attendus,profil,dessus',JSON.stringify(rows));
  for(const [id,s,t,a,d] of rows)assert(Math.abs(a-t)<1e-5&&Math.abs(d-t)<1e-5,id+' '+s)
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,450));process.exitCode=1})
