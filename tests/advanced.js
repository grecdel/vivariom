// Les injections préparent les états rares dans une copie en mémoire. Entrée, export et restauration du jeu réels.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const current=fs.readFileSync(path.join(__dirname,'../web/index.html'),'utf8');
const prior=process.env.VIVARIOM_PRIOR?fs.readFileSync(process.env.VIVARIOM_PRIOR,'utf8'):current;
const token=(obj,prefix='VIVA0:')=>prefix+Buffer.from(JSON.stringify(obj)).toString('base64');
const options=process.env.VIVARIOM_CHROMIUM?{executablePath:process.env.VIVARIOM_CHROMIUM}:{};
const api=`
window.lab={
 stage(){
  const col=colonies[0];if(!col)throw Error('colony missing');
  col.wsp=VSP['fourmi:noire'];
  for(const c of creatures)if(c.col===col)c.sp=VSP[c.sp.id+':noire'];
  let k=col.home??col.entr;const queen=creatures.find(c=>c.col===col&&c.sp.id==='reine');if(!queen)throw Error('queen missing');queen.state='nest';col.queen=queen;col.home=k;col.chamber.add(k); WET[k]=.34;col.eggs=[{t:1,k}];
  const a=mk('phryne',180,surfY(72),{z:67});creatures.push(a);
  layEggs(a,'phasme:epineux',{hatch:30,n:2});paused=true;
  return this.check()
 },
 check(){
  let col=colonies[0];return {queen:col?.queen?.sp.vid,kind:col?.wsp?.vid,eggs:col?.eggs.length,
   workers:creatures.filter(c=>c.col===col&&c.sp.vid==='fourmi:noire'&&!c.dead).length,
   parents:creatures.filter(c=>c.sp.id==='phryne'&&!c.dead).length,
   children:creatures.filter(c=>c.sp.vid==='phasme:epineux'&&!c.dead).length,
   eggs2:items.find(x=>x.sp==='phasme:epineux'&&!x.dead)?.n,
   foreign:creatures.some(c=>c.col&&!colonies.includes(c.col))}},
 hatch(){
  const col=colonies[0];col.eggs[0].t=9.94;WET[col.eggs[0].k]=.3;
  items.find(it=>it.sp==='phasme:epineux').age=29.95;
  __sim.run(.16);return this.check()
 },
 gone(){for(const c of creatures)if(c.sp.vid==='phasme:epineux')die(c);return this.check()}
};`;
const url='https://lab.test/';
(async()=>{
 const b=await chromium.launch(options);try{
 const errors=[];
 async function open(doc){
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  p.setDefaultTimeout(7000);p.on('pageerror',e=>errors.push(e.message));
  const end=doc.lastIndexOf('})();\n</script>');assert(end>0);
  const body=doc.slice(0,end)+api+doc.slice(end);
  await p.route('**/*',r=>r.request().url()===url?r.fulfill({body,contentType:'text/html;charset=utf-8'}):r.abort());
  await p.addInitScript(n=>{Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)},+(process.env.SEED||9007));
  await p.goto(url);return p
 }
 const a=await open(prior);
 for(const x of ['#tsand','.slotfree','#rsheet [data-m=foret]','#rsheet .cin'])await a.locator(x).first().tap();
 const start=await a.evaluate(()=>{__sim.run(14);return lab.stage()});console.log('source',start);
 assert.equal(start.queen,'reine:noire');assert.equal(start.kind,'fourmi:noire');assert.equal(start.eggs2,2);
 await a.tap('#vnsalle');
 const code=await a.evaluate(()=>__sim.partageCode(0)),full=await a.evaluate(()=>__sim.saveCollect());
 const id=JSON.parse(full.data.biome_room)[0].id,key='biome_viv_'+id,S=JSON.parse(full.data[key]);
 const p=await open(current);
 async function enter(){await p.tap('.rv');await p.tap('#rsheet .cin');return p.evaluate(()=>lab.check())}
 await p.tap('#tsand');await p.tap('#rimp');await p.fill('#pcode',code);await p.tap('#pok');await p.locator('#partp').waitFor({state:'hidden'});
 // Un seul tap ouvre la fiche. Un autre, commencé sur le voile, la ferme.
 await p.tap('.rv');
 const sheet=p.locator('#rsheet.open');
 await sheet.evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)));
 assert(await sheet.count());
 await p.touchscreen.tap(12,70);
 await p.locator('#rsheet:not(.open)').waitFor({state:'attached'});
 console.log('ouverture puis fermeture extérieure OK');
 assert.deepEqual(await enter(),start);
 const born=await p.evaluate(()=>lab.hatch());console.log('après éclosions',born);
 assert.equal(born.workers,start.workers+1);assert.equal(born.children,2);assert(!born.foreign);
 assert.equal((await p.evaluate(()=>lab.gone())).children,0);await p.tap('#vnsalle');await p.reload();await p.tap('#tsand');
 const back=await enter();assert.equal(back.children,0);assert.equal(back.parents,1);assert.equal(back.kind,start.kind);assert.equal(back.queen,start.queen);
 console.log('VIVB puis disparition forcée, rechargement et retour OK');
 const d=await open(current);await d.tap('#topt');await d.tap('#osave');
 const before=await d.evaluate(()=>JSON.stringify(localStorage));
 async function fill(data){await d.fill('#svin',token({...full,data}));await d.waitForFunction(()=>document.querySelector('#svmsg2').textContent!=='');return d.isVisible('#svgo')}
 const failed=[];
 const dup=JSON.parse(full.data.biome_room);dup.push({...dup[0]});if(await fill({...full.data,biome_room:JSON.stringify(dup)}))failed.push("duplicate room");
 for(const [label,change] of Object.entries({
  egg:x=>x.items.find(i=>i.type==='oeuf').sp='phasme:absent',
  queen:x=>x.colonies[0].wv='coccinelle:2pts',
  link:x=>x.creatures.find(c=>c.col===0).col=999,
  species:x=>x.creatures[0].id='phantom'
 })){
  const x=structuredClone(S);change(x);
  if(await fill({...full.data,[key]:JSON.stringify(x)}))failed.push('bac '+label);
  if(await fill({...full.data,biome_resume:JSON.stringify({v:1,i:1,S:x})}))failed.push('reprise '+label);
  assert.equal(await d.evaluate(()=>JSON.stringify(localStorage)),before)
 }
 console.log('invalides acceptés',failed);assert.deepEqual(failed,[]);
 const two={...full.data,biome_room:JSON.stringify([dup[0],{...dup[0],id:"vOld2",name:"Deuxième bac"}]),biome_viv_vOld2:full.data[key]};assert(await fill(two));
 assert(await fill(full.data));assert(await fill(two));await d.tap('#svgo');await d.tap('#svgo');await d.locator('#tsand').waitFor();await d.tap('#tsand');assert.equal(await d.locator('.rv').count(),2);await d.locator('.rv').first().tap();await d.tap('#rsheet .cin');
 assert.deepEqual(await d.evaluate(()=>lab.check()),start);assert.equal(await d.evaluate(()=>localStorage.biome_viv_vOld2===localStorage['biome_viv_'+JSON.parse(localStorage.biome_room)[0].id]),true);assert.deepEqual(errors,[]);console.log('VIVA complet et références OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,440),e.stack.split('\n').filter(x=>x.includes('advanced.js')));process.exitCode=1});
