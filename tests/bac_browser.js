const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');
const {gunzipSync}=require('node:zlib');
const {pathToFileURL}=require('node:url');
const options=process.env.VIVARIOM_CHROMIUM?{executablePath:process.env.VIVARIOM_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']}:{};
const url=pathToFileURL(path.resolve(__dirname,'../biome.html')).href;
const legacy=process.env.VIVARIOM_LEGACY_HTML?pathToFileURL(path.resolve(process.env.VIVARIOM_LEGACY_HTML)).href:url;
const raw=o=>'VIVB0:'+Buffer.from(JSON.stringify(o)).toString('base64');
const unpack=c=>JSON.parse((c.startsWith('VIVB1:')?gunzipSync(Buffer.from(c.slice(6),'base64')):Buffer.from(c.slice(6),'base64')).toString());
const unRLE=s=>{if(s[0]!=='R')return s;const b=Buffer.from(s.slice(1),'base64'),chunks=[];for(let i=0;i<b.length;i+=2)chunks.push(Buffer.alloc(b[i],b[i+1]));return Buffer.concat(chunks).toString('base64')};
const J='vivariom.bac.pending.v1';
const snapshot=p=>p.evaluate(J=>{const room=JSON.parse(localStorage.getItem('biome_room')||'[]');return {room,states:room.map(v=>JSON.parse(localStorage.getItem('biome_viv_'+v.id)||'null')),journal:localStorage.getItem(J),foreign:localStorage.getItem('foreign')}},J);
const openImport=async p=>{await p.click('#tsand');await p.click('#rimp')};
const submit=async(p,code)=>{await p.fill('#pcode',code);await p.click('#pok');await p.waitForFunction(()=>document.getElementById('partp').style.display==='none'||document.getElementById('pmsg').textContent.startsWith('⚠'))};
const reloadRoom=async p=>{await p.reload();await p.click('#tsand')};
(async()=>{
  const b=await chromium.launch(options),errors=[];let standard,mural;
  const page=async address=>{const p=await b.newPage({viewport:{width:1366,height:800}});p.on('pageerror',e=>errors.push(e.message));await p.goto(address);return p};
  try{
    // Exports VIVB générés réellement par le jeu, avec plantes, animaux, objets et colonies.
    for(const fmt of ['std','fourmi','grand','cube','mural']){
      const a=await page(legacy);await a.click('#tsand');await a.click('.slotfree');
      await a.click('#rsheet [data-fmt="'+fmt+'"]');await a.click('#rsheet [data-m="foret"]');await a.click('#rsheet .cin');
      await a.evaluate(()=>window.__sim.run(10));await a.click('#vnsalle');
      const code=await a.evaluate(()=>window.__sim.partageCode(0)),src=unpack(code);
      assert.ok(src.S.plants.length>0&&src.S.creatures.length>0&&src.S.items.length>0&&src.S.decos.length>0&&src.S.colonies.length>0);
      if(fmt==='std')standard=src;if(fmt==='mural')mural=src;
      let incoming=code;
      // Ancien support VIVB0 + grilles base64 non RLE (le lecteur historique les accepte).
      if(fmt==='cube'){const old=JSON.parse(JSON.stringify(src));for(const key of ['T','DUG','NUT','WET'])old.S[key]=unRLE(old.S[key]);incoming=raw(old)}
      const p=await page(url);await openImport(p);await submit(p,incoming);
      assert.equal(await p.isVisible('#partp'),false,await p.locator('#pmsg').textContent());
      const saved=await snapshot(p);assert.equal(saved.room.length,1);assert.equal(saved.room[0].fmt,fmt);assert.equal(saved.journal,null);
      const S=saved.states[0];assert.ok(S);
      for(const key of ['plants','items','decos','creatures','colonies'])assert.equal(S[key].length,src.S[key].length,key);
      for(const key of ['T','DUG','NUT','WET'])assert.equal(unRLE(S[key]),unRLE(src.S[key]),key);
      if(src.S.journal.some(e=>e.d!=null))assert.deepEqual(S.journal.map(e=>e.d),src.S.journal.map(e=>e.d));
      await reloadRoom(p);await p.click('.rv');await p.click('#rsheet .cin');await p.evaluate(()=>window.__sim.run(5));
      console.log(fmt, 'VIVB roundtrip',src.S.plants.length,'plantes',src.S.creatures.length,'créatures',src.S.colonies.length,'colonies',fmt==='cube'?'VIVB0/grilles brutes':'VIVB1/RLE');
      await a.close();await p.close()
    }
    console.log('Source:',legacy===url?'version testée':'version historique indépendante');
    const code=raw(standard);
    // Chaque étape du journal doit échouer sans annoncer un ajout.
    for(const target of ['viv','room']){
      const p=await page(url);await openImport(p);await p.evaluate(()=>localStorage.setItem('foreign','test'));
      const before=await snapshot(p);
      await p.evaluate(target=>{const base=Storage.prototype.setItem;let hit=false;Storage.prototype.setItem=function(k,v){
        if(!hit&&(target==='viv'?String(k).startsWith('biome_viv_'):k==='biome_room')){hit=true;throw new DOMException('Quota de test','QuotaExceededError')}return base.call(this,k,v)}},target);
      await submit(p,code);assert.equal(await p.isVisible('#partp'),true);assert.match(await p.locator('#pmsg').textContent(),/reste intacte/);
      assert.deepEqual(await snapshot(p),before);await p.close()
    }
    // Quota réel : remplit l'origine, sans utiliser un faux Storage.
    const real=await page(url);await openImport(real);
    const quota=await real.evaluate(()=>{let n=0,error;for(const step of [100000,1000,10]){while(true){try{localStorage.setItem('foreign_filler','x'.repeat(n+step));n+=step}catch(e){error=e.name;break}}}return {n,error}});
    assert.equal(quota.error,'QuotaExceededError');assert.ok(quota.n>1000000);
    await submit(real,raw(mural));assert.equal(await real.isVisible('#partp'),true);assert.match(await real.locator('#pmsg').textContent(),/intacte/);
    assert.deepEqual((await snapshot(real)).room,[]);assert.equal(await real.evaluate(()=>localStorage.getItem('foreign_filler').length),quota.n);assert.equal((await snapshot(real)).journal,null);await real.close();
    // Journal d'une opération interrompue : reprise avant l'initialisation, contenu et fiche supprimés.
    const crash=await page(url);await crash.evaluate(J=>{localStorage.setItem('foreign','ok');localStorage.setItem(J,JSON.stringify({v:1,id:'vghost',room:null,next:JSON.stringify([{id:'vghost'}])}));localStorage.setItem('biome_room',JSON.stringify([{id:'vghost'}]));localStorage.setItem('biome_viv_vghost','{}')},J);
    await crash.reload();assert.equal(await crash.evaluate(()=>!!window.__sim),true);assert.deepEqual(await snapshot(crash),{room:[],states:[],journal:null,foreign:'ok'});assert.equal(await crash.evaluate(()=>localStorage.getItem('biome_viv_vghost')),null);await crash.close();
    // Import refusé pour état manifestement malformé; aucun sous-ensemble silencieusement effacé.
    const malformed=await page(url);await openImport(malformed);
    const variants=[
      o=>{o.S.T='R/wA='},o=>{o.S.colonies[0].cells=null},o=>{o.S.plants[0].kind='non_connue'},o=>{o.S.fmt='mural'}
    ];
    for(const modify of variants){const obj=JSON.parse(JSON.stringify(standard));modify(obj);await submit(malformed,raw(obj));assert.equal(await malformed.isVisible('#partp'),true);assert.deepEqual((await snapshot(malformed)).room,[])}
    // Le même dialog est réutilisable après plusieurs refus; double clic ne crée qu'un bac.
    await malformed.fill('#pcode',code);await malformed.evaluate(()=>{const e=document.getElementById('pok');e.click();e.click()});await malformed.waitForFunction(()=>document.getElementById('partp').style.display==='none');
    assert.equal((await snapshot(malformed)).room.length,1);await malformed.close();
    // Sauvegarde des champs de reproduction absents des anciennes versions.
    const eggs=await page(url);await openImport(eggs);const obj=JSON.parse(JSON.stringify(standard)),template=obj.S.items.find(i=>i.type==='litiere');
    obj.S.items.push({...template,type:'oeuf',sp:'phasme',hatch:1000,n:2,age:0,ooth:false,snail:false});
    await submit(eggs,raw(obj));await eggs.click('.rv');await eggs.click('#rsheet .cin');await eggs.evaluate(()=>window.__sim.run(1));await eggs.click('#vnsalle');
    const egg=(await snapshot(eggs)).states[0].items.find(i=>i.type==='oeuf'&&i.sp==='phasme');assert.ok(egg);assert.equal(egg.n,2);assert.equal(egg.hatch,1000);
    // Simulation de panne de la sauvegarde normale : rester dans le bac et offrir son export courant.
    await eggs.click('.rv');await eggs.click('#rsheet .cin');
    const beforeSave=await snapshot(eggs);
    await eggs.evaluate(()=>{const base=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(String(k).startsWith('biome_viv_'))throw new DOMException('Quota de test','QuotaExceededError');return base.call(this,k,v)}});
    await eggs.click('#vnsalle');await eggs.waitForSelector('#partp #pcode',{state:'visible'});
    assert.equal(await eggs.isVisible('#vnav'),true);assert.match(await eggs.locator('#pcode').inputValue(),/^VIVB/);assert.deepEqual((await snapshot(eggs)).states,beforeSave.states);await eggs.close();
    // Création et suppression d'une fiche : pas de bac fantôme ni destruction des données avant la fiche.
    const cards=await page(url);await openImport(cards);await submit(cards,code);
    const previous=await snapshot(cards);
    await cards.evaluate(()=>{const base=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='biome_room')throw new DOMException('Quota de test','QuotaExceededError');return base.call(this,k,v)}});
    await cards.click('.slotfree');assert.equal(await cards.locator('.rv').count(),1);assert.deepEqual(await snapshot(cards),previous);
    await cards.click('.rv');await cards.click('#rsheet .cdel');await cards.click('#rsheet .cdel');
    assert.equal(await cards.locator('.rv').count(),1);assert.deepEqual(await snapshot(cards),previous);await cards.close();
    assert.deepEqual(errors,[]);
    console.log('OK : 5 formats, vrais bacs, VIVB0/grilles historiques, VIVB1, quota simulé/réel, reprise, refus malformés, double clic, œuf sauvegardé, échec sauvegarde normale, création et suppression sous quota; aucune erreur JS.')
  }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
