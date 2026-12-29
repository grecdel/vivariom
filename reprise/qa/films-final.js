const {chromium}=require('playwright'),a=require('node:assert/strict'),fs=require('fs');
(async()=>{let b=await chromium.launch({executablePath:'/usr/bin/chromium'});try{
let p=await b.newPage({viewport:{width:360,height:800},hasTouch:true,isMobile:true}),errors=[];
p.on('pageerror',e=>errors.push(e.message));
await p.goto('http://127.0.0.1:8767/');await p.tap('#observer');let f=p.frames()[1];p.setDefaultTimeout(7500);
for(let mode of ['portraits','scenes']){
 if(mode==='scenes')await f.tap('#scenes');
 for(let n=0;n<(mode==='portraits'?12:7);n++){
 if(n)await f.selectOption('select',String(n));
 await f.waitForFunction(n=>{let v=document.querySelector('video');return document.querySelector('select').selectedIndex===n&&v.readyState>=2&&v.currentTime>.05&&!v.paused},n);
 console.log(await f.evaluate(()=>document.querySelector('video').src.split('/').at(-1)))
 }}
await p.tap('#revue button');await p.waitForSelector('#revue iframe',{state:'detached'});a.equal(p.frames().length,1);await p.tap('#tcamp');await p.waitForTimeout(550);a(await p.locator('#menu').isVisible());a.deepEqual(errors,[]);console.log("OK")
}finally{await b.close()}})()
