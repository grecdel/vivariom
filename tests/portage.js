// Colonie du modèle forêt. Aucun transport déclenché par le test.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
const html=fs.readFileSync(__dirname+'/../web/index.html','utf8');
const api=`
window.observe=()=>{
 paused=true;
 const seen=new Map(),stats={porteurs:0,prises:0,depots:0,coupe:0,dessus:0,ecart:0};
 function check(c,key){
  let n=0;
  drawCargo({fillRect(x,y,w,h){
   n++;stats[key]++;
   stats.ecart=Math.max(stats.ecart,Math.abs(Math.hypot(x+w/2-c.x,y+h/2-c.y)-5));
  }},c);
  if(n!==Number(!!c.load))throw Error('charge fantôme')
 }
 for(let j=0;j<3600;j++){
  update(1/30);
  const ants=creatures.filter(c=>c.sp.id==='fourmi');
  if(ants.some(c=>c.load))updProxies(1/30);
  for(const c of ants){
   if(c.load&&!seen.get(c)){seen.set(c,true);stats.prises++}
   if(!c.load&&seen.get(c)){seen.set(c,false);stats.depots++}
   check(c,'coupe');
   if(c.load&&prox.has(c)){
    const p=prox.get(c);if(p.load!==c.load)throw Error('mauvaise fourmi');
    check(p,'dessus')
   }
  }
  if(stats.depots>=2&&stats.dessus>2)break
 }
 stats.porteurs=seen.size;return stats
};`;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.VIVARIOM_CHROMIUM||'/usr/bin/chromium'});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const k=html.lastIndexOf('})();\n</script>');assert(k>0);
 await p.route('**/*',r=>r.request().resourceType()==='document'?r.fulfill({body:html.slice(0,k)+api+html.slice(k),contentType:'text/html;charset=utf-8'}):r.abort());
 await p.addInitScript(()=>{let n=9007;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);localStorage.biome_stars='{"0":3,"1":2}'});
 await p.goto('https://local.test/');
 for(const s of ['#tsand','.slotfree','#rsheet [data-m=foret]','#rsheet .cin'])await p.locator(s).first().tap({timeout:7000});
 const r=await p.evaluate(()=>observe());console.log(r);
 assert(r.prises&&r.depots&&r.coupe&&r.dessus&&r.ecart<1e-6);
 assert.equal(await p.evaluate(()=>localStorage.biome_stars),'{"0":3,"1":2}');
 console.log('OK prise, portage et libération autonomes, étoiles conservées')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,480));process.exitCode=1})
