// Uniquement des profils jetables. Aucun appel vers l'extérieur.
const assert=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const html=fs.readFileSync(path.join(__dirname,'../web/index.html'),'utf8');
const url='https://vivariom.test/';
const legacy=process.env.VIVARIOM_LEGACY_HTML;
const launch=process.env.VIVARIOM_CHROMIUM?{executablePath:process.env.VIVARIOM_CHROMIUM}:{};
const keys=p=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith('biome_'))));
const tap=(p,s)=>p.locator(s).first().tap();
async function check(b,width,height){
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6000);
 let body=legacy?fs.readFileSync(legacy,'utf8'):html;
 await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html;charset=utf-8'}):r.abort());
 await p.addInitScript(()=>{let n=1907;Math.random=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)});
 await p.goto(url);
 await p.evaluate(()=>{localStorage.biome_done='[0]';localStorage.biome_unlocked='2';localStorage.biome_stars='{"0":1}';localStorage.biome_tuto='1'});
 await p.reload();await tap(p,'#tcamp');await tap(p,'.etape');await tap(p,'#chapp [data-i="1"]');await tap(p,'#bgo');
 await p.waitForTimeout(800);await tap(p,'#blv');
 const data=await keys(p);const R=JSON.parse(data.biome_resume);assert.equal(R.i,1);
 body=html;await p.reload();await p.locator('#tcontact').waitFor();
 const base=await keys(p);assert.equal(base.biome_resume,data.biome_resume);
 await tap(p,'#ttuto');await tap(p,'.tskip');await p.waitForTimeout(850);
 await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
 const changed=async()=>{const now=await keys(p);return [...new Set([...Object.keys(now),...Object.keys(base)])].filter(k=>now[k]!==base[k])};
 const failures=[await changed()];await tap(p,'#brestart');failures.push(await changed());
 if(await p.locator('#bgo').isVisible())await tap(p,'#bgo');
 if(await p.locator('.tskip').isVisible())await tap(p,'.tskip');
 await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));failures.push(await changed());
 console.log(width,'replay, restart, pagehide',JSON.stringify(failures));assert.deepEqual(failures,[[],[],[]]);
 await p.reload();await tap(p,'#tcamp');await tap(p,'#mresume');
 assert.equal(await p.evaluate(()=>__sim.state),'play');
 assert.deepEqual(await p.evaluate(()=>__sim.plants.map(x=>[x.id,x.col])),R.S.plants.map(x=>[x.id,x.col]));
 await tap(p,'#blv');const resumed=JSON.parse((await keys(p)).biome_resume);assert.equal(resumed.i,1);assert.ok(resumed.t>R.t);
 console.log(width,'resume + normal writes OK',legacy?'legacy':'current');
 // Issues injectées uniquement dans la copie de test, jamais dans la distribution.
 const end=html.lastIndexOf('})();\n</script>');assert.ok(end>0);
 body=html.slice(0,end)+'window.finishTest=ok=>ok?win():lose("test");'+html.slice(end);
 for(const win of [true,false]){
  await p.reload();const before=await keys(p);await tap(p,'#ttuto');await tap(p,'.tskip');
  await p.evaluate(ok=>finishTest(ok),win);await p.locator('#end').waitFor();
  assert.equal(await p.locator('#bnext').isVisible(),false);assert.deepEqual(await keys(p),before);
  await tap(p,'#bretry');await p.waitForTimeout(160);assert.deepEqual(await keys(p),before);
 }
 await p.reload();await tap(p,'#tcamp');await tap(p,'.etape');await tap(p,'#chapp [data-i="1"]');await tap(p,'#bgo');
 await p.evaluate(()=>finishTest(true));assert.ok(JSON.parse((await keys(p)).biome_done).includes(1));
 assert.equal((await keys(p)).biome_resume,undefined);assert.deepEqual(errors,[]);
 console.log(width,'isolated win/loss/retry + campaign win OK');await p.close();
}
(async()=>{const b=await chromium.launch(launch);try{for(const [w,h] of [[390,844],[360,800],[768,1024],[1440,900]])await check(b,w,h)}finally{await b.close()}})().catch(e=>{console.error(e.message.slice(0,400),e.stack.split('\n').filter(l=>l.includes('replay.js')));process.exitCode=1});
