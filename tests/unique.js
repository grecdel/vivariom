const {chromium}=require('playwright'), assert=require('node:assert/strict'),fs=require('fs'),crypto=require('crypto');
const origin=process.env.ENTRY||'http://127.0.0.1:8767/',sha=a=>crypto.createHash('sha256').update(a).digest('hex');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.VIVARIOM_CHROMIUM||'/usr/bin/chromium'});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}),errors=[],external=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().startsWith('http')&&!r.url().startsWith(origin))external.push(r.url())});
 p.setDefaultTimeout(7000);
 const wait=ms=>p.waitForTimeout(ms),tap=async s=>{await p.locator(s).first().tap();await wait(330)};
 const snap=async n=>p.screenshot({path:n+'.png'});
 const state=()=>p.evaluate(()=>{const r=JSON.parse(localStorage.biome_room||'[]');return r.map(i=>[i.id,i.name,!!localStorage.getItem('biome_viv_'+i.id)])});
 const open=async fresh=>{await tap('#tsand');await tap(fresh?'.slotfree':'.rv');if(fresh)await tap('#rsheet [data-m=foret]');await tap('#rsheet .cin');await wait(500);assert.equal(await p.evaluate(()=>__sim.state),'play')};
 const before=async()=>{await p.route('**/previous.html*',r=>r.fulfill({path:'bac.html',contentType:'text/html;charset=utf-8'}));await p.goto(origin+'previous.html?profils=1')};
 const load=async()=>{let response=await p.goto(origin);assert.equal(sha(await response.body()),sha(fs.readFileSync('dist/index.html')));console.log('HTML',sha(await response.body()),await p.locator('meta[name=vivariom-version]').getAttribute('content'));await wait(500)};
 await before();await open(true);await tap('#vnsalle');const old=await state();assert(old.length===1&&old[0][2]);console.log('initial',old);
 await p.goto(origin+'bac.html?profils=1');await p.waitForURL(origin);await load();await snap('home');
 await tap('#observer');const f=p.frames().at(-1);
 await f.waitForFunction(()=>document.querySelector('video')?.currentTime>.1);await snap('film');
 await f.tap('#scenes');await f.waitForFunction(()=>document.querySelector('video').currentTime>.05);await tap('#revue button');assert.equal(p.frames().length,1);
 await open(false);assert.deepEqual(await state(),old);console.log('reprise OK');
 assert.equal(await p.locator('#viewsw svg').count(),3);
 assert.equal(await p.locator('#pal [data-hand] svg').count(),1);
 assert(await p.evaluate(()=>document.querySelector('#vnav').getBoundingClientRect().top>=document.querySelector('#viewsw').getBoundingClientRect().bottom));
 await wait(2400);await snap('foret');const start=await p.evaluate(()=>__sim.crs());await wait(450);assert.notEqual(start,await p.evaluate(()=>__sim.crs()));
 await tap('#ctrlbar [data-id=thermo]');await snap('cadran');assert(await p.evaluate(()=>{const r=document.querySelector('#devp h2').getBoundingClientRect();return !!document.elementFromPoint(r.x+r.width/2,r.y+10)?.closest('#devp')}));assert(await p.locator('#devp img').isVisible());console.log((await p.locator('#devp').innerText()).slice(0,130));await tap('#devp [data-act=close]');
 await tap('#pal [data-cat=jardin]');await tap('#drawer [data-id=pluie]');await tap('#pal [data-hand]');
 const z=await p.evaluate(()=>__sim.camZ);await tap('#zin');const z1=await p.evaluate(()=>__sim.camZ);console.log('zoom',z,z1);assert(z1>z);await tap('#zout');
 for(const v of ['ens','top','side']){await tap('[data-v='+v+']');await p.waitForFunction(v=>__sim.view===v,v);await wait(950);await snap(v);console.log(v,'ok')}
 await tap('#vnsalle');assert.deepEqual(await state(),old);
 await before();await open(false);assert.deepEqual(await state(),old);await tap('#vnsalle');console.log('rollback OK');
 await load();await open(false);assert.deepEqual(await state(),old);console.log('reprise après retour OK');
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log('OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
