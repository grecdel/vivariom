const assert=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const current=fs.readFileSync(path.join(__dirname,'../web/index.html'),'utf8');
const legacy=process.env.VIVARIOM_LEGACY_HTML?fs.readFileSync(process.env.VIVARIOM_LEGACY_HTML,'utf8'):current;
const url='https://vivariom.test/';
const launch=process.env.VIVARIOM_CHROMIUM?{executablePath:process.env.VIVARIOM_CHROMIUM}:{};
const pack=R=>'VIVA0:'+Buffer.from(JSON.stringify({app:'vivariom',v:1,data:{biome_resume:JSON.stringify(R)}})).toString('base64');
function inspect(s){
 const k=s.lastIndexOf('})();\n</script>');assert(k>0);
 return s.slice(0,k)+'window.catalog={species:Object.keys(SPI).sort(),variants:Object.keys(VSP).sort(),levels:LEVELS.map(x=>x.nom)};'+s.slice(k)
}
(async()=>{
 const b=await chromium.launch(launch);
 try{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'});
 p.setDefaultTimeout(7000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
 let body=inspect(legacy);
 await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html;charset=utf-8'}):r.abort());
 await p.addInitScript(()=>{let n=21337;Math.random=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)});
 await p.goto(url);
 const initial=await p.evaluate(()=>catalog);
 assert(initial.species.includes('phryne'));assert(initial.variants.length>0);assert.equal(initial.levels.length,22);
 await p.evaluate(()=>{localStorage.biome_done=JSON.stringify(Array.from({length:22},(_,i)=>i));localStorage.biome_tuto='1';localStorage.biome_carte='false'});
 await p.reload();
 const saves=await p.evaluate(()=>catalog.levels.map((_,i)=>{
  document.querySelector('#tcamp').click();
  document.querySelector('#menu .lv[data-i="'+i+'"]').click();document.querySelector('#bgo').click();
  document.querySelector('#blv').click();
  const r=JSON.parse(localStorage.biome_resume);if(r.i!==i)throw Error('save '+i);
  return r
 }));
 body=inspect(current);await p.reload();assert.deepEqual(await p.evaluate(()=>catalog),initial);
 console.log('Catalogues identiques, Phryne incluse',initial.species.length,initial.variants.length);
 const good=await p.evaluate(async rows=>{
  const results=[];
  for(const r of rows){
   const raw=await __sim.saveEncode({app:'vivariom',v:1,data:{biome_resume:JSON.stringify(r)}});
   const parsed=await __sim.saveDecode(raw);localStorage.biome_resume=parsed.data.biome_resume;
   document.querySelector('#tcamp').click();document.querySelector('#mresume').click();
   if(__sim.state!=='play')throw Error('resume '+r.i);
   document.querySelector('#blv').click();
   const back=JSON.parse(localStorage.biome_resume);
   if(back.i!==r.i||back.S.T!==r.S.T||back.S.plants.length!==r.S.plants.length)throw Error('mismatch '+r.i);
   results.push(r.i)
  }return results
 },saves);
 assert.equal(good.length,22);console.log('22 reprises, terrain et nombre de plantes conservés');
 body=current;await p.reload();await p.tap('#topt');await p.tap('#osave');
 const before=await p.evaluate(()=>JSON.stringify(localStorage));
 for(const bad of [{...saves[1],i:999},{...saves[1],S:{...saves[1].S,T:'R/wA='}},{...saves[1],goalT:'invalid'}]){
  await p.fill('#svin',pack(bad));await p.waitForFunction(()=>document.querySelector('#svmsg2').textContent!=='');
  assert.equal(await p.locator('#svgo').isVisible(),false,'reprise invalide acceptée');
  assert.equal(await p.evaluate(()=>JSON.stringify(localStorage)),before)
 }
 await p.fill('#svin',pack(saves[1]));await p.locator('#svgo').waitFor();assert.deepEqual(errors,[]);
 const damaged=JSON.stringify({...saves[1],S:{...saves[1].S,T:'R/wA='}});
 await p.evaluate(v=>localStorage.biome_resume=v,damaged);await p.reload();
 await p.tap('#tcamp');await p.tap('#mresume');
 assert.equal(await p.evaluate(()=>__sim.state),'menu');
 assert.equal(await p.evaluate(()=>localStorage.biome_resume),damaged);
 await p.reload();await p.tap('#tcontact');await p.locator('#ctmsg').waitFor();
 assert.deepEqual(errors,[]);console.log('Reprise abîmée conservée, Contact accessible sans envoi');
 console.log('VIVA0 valide accepté et trois invalides refusés avant écriture');
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,400),e.stack.split('\n').filter(l=>l.includes('resume.js')));process.exitCode=1})
