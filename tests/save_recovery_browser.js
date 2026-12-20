// Test réel dans Chromium, y compris le quota localStorage et la reprise avant initialisation.
const assert=require('node:assert/strict');
const {chromium}=require('playwright'),path=require('node:path');
const url='file://'+path.resolve(__dirname,'../biome.html');
const options=process.env.VIVARIOM_CHROMIUM?{executablePath:process.env.VIVARIOM_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']}:{};
const code=obj=>'VIVA0:'+Buffer.from(JSON.stringify({app:'vivariom',v:1,data:obj})).toString('base64');
const J='vivariom.import.pending.v1';
(async()=>{
  const b=await chromium.launch(options);const errors=[];
  try{
    const p=await b.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url);
    const old={biome_done:'[0]',biome_opts:'{"left":true}',biome_lang:'fr',biome_unlocked:'2'};
    await p.evaluate(({J,old})=>{localStorage.setItem('foreign','test');localStorage.setItem(J,JSON.stringify({v:1,data:old}));localStorage.setItem('biome_done','[0,1,2]');localStorage.setItem('biome_extra','partiel')},{J,old});
    await p.reload();assert.equal(await p.evaluate(()=>!!window.__sim),true);
    assert.deepEqual(await p.evaluate(({J,old})=>({restored:Object.fromEntries(Object.keys(old).map(k=>[k,localStorage.getItem(k)])),journal:localStorage.getItem(J),extra:localStorage.getItem('biome_extra'),foreign:localStorage.getItem('foreign')}),{J,old}),{restored:old,journal:null,extra:null,foreign:'test'});
    await p.click('#topt');await p.click('#osave');
    const historic=code({...old,biome_lang:'fr'});
    await p.fill('#svin',historic);await p.waitForSelector('#svgo',{state:'visible'});
    // L'édition suivante invalide la confirmation précédente.
    await p.click('#svgo');await p.fill('#svin','invalide');
    await p.waitForSelector('#svgo',{state:'hidden'});assert.match(await p.textContent('#svmsg2'),/pas un code/);
    await p.fill('#svin',historic);await p.waitForSelector('#svgo',{state:'visible'});assert.match(await p.textContent('#svgo'),/Remplacer/);
    // Code VIVA1 lent suivi immédiatement d'une saisie invalide : jamais de retour de l'ancien résultat.
    const zip=await p.evaluate(async o=>window.__sim.saveEncode({app:'vivariom',v:1,data:o}),{...old,biome_payload:'x'.repeat(1024*1024)});
    await p.evaluate(zip=>{const el=document.getElementById('svin');el.value=zip;el.dispatchEvent(new Event('input',{bubbles:true}));el.value='invalide';el.dispatchEvent(new Event('input',{bubbles:true}))},zip);
    await p.waitForTimeout(300);assert.equal(await p.isVisible('#svgo'),false);assert.match(await p.textContent('#svmsg2'),/pas un code/);
    // Remplit réellement le quota avec une clé d'une autre application + charge ancienne.
    const fill=await p.evaluate(()=>{localStorage.setItem('biome_payload','x'.repeat(1024*1024));let n=0;try{for(;;){localStorage.setItem('foreign_filler','x'.repeat(n+100000));n+=100000}}catch(e){return {n,name:e.name}}});
    assert.equal(fill.name,'QuotaExceededError');assert.ok(fill.n>0);
    await p.fill('#svin',historic);await p.waitForSelector('#svgo',{state:'visible'});await p.click('#svgo');await p.click('#svgo');
    assert.match(await p.textContent('#svmsg2'),/progression actuelle est intacte/);
    assert.deepEqual(await p.evaluate(J=>({payload:localStorage.getItem('biome_payload').length,foreign:localStorage.getItem('foreign_filler').length,done:localStorage.getItem('biome_done'),journal:localStorage.getItem(J)}),J),{payload:1024*1024,foreign:fill.n,done:old.biome_done,journal:null});
    // Une sauvegarde issue d'un véritable bac nouvellement créé reste importable.
    const real=await b.newPage({viewport:{width:1280,height:720}});real.on('pageerror',e=>errors.push(e.message));
    await real.goto(url);await real.click('#tsand');await real.click('.slotfree');
    await real.click('#rsheet .cin');await real.waitForTimeout(100);
    // Le retour au menu enregistre le bac; le test utilise la progression produite par le jeu.
    await real.evaluate(()=>{window.__sim.run(3)});
    const state=await real.evaluate(async()=>{const x=window.__sim.saveCollect(),c=await window.__sim.saveEncode(x);const y=await window.__sim.saveDecode(c);return {keys:Object.keys(y.data),room:JSON.parse(y.data.biome_room||'[]').length}});
    assert.equal(state.room,1);assert.ok(state.keys.includes('biome_room'));
    await real.close();
    assert.deepEqual(errors,[]);
    console.log('OK : récupération avant démarrage, VIVA0 langue non JSON, confirmation réinitialisée, course de décodage, quota Chromium réel, clés étrangères préservées, sauvegarde créée dans un vrai bac à sable, aucune erreur JS.')
  }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
