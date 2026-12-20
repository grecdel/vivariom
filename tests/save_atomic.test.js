const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {gzipSync}=require('node:zlib');
const source=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
class Storage {
  constructor(values={},quota=Infinity){this.map=new Map(Object.entries(values));this.quota=quota;this.fail=null}
  get length(){return this.map.size}
  key(i){return [...this.map.keys()][i]??null}
  getItem(k){return this.map.get(k)??null}
  setItem(k,v){
    if(this.fail&&this.fail(k,v))throw Error('quota/panne simulée');
    const next=new Map(this.map);next.set(k,String(v));
    if([...next].reduce((n,[k,v])=>n+k.length+v.length,0)>this.quota)throw Error('quota');
    this.map=next
  }
  removeItem(k){this.map.delete(k)}
  snapshot(){return Object.fromEntries(this.map)}
}
const env=vm.createContext({TextEncoder,TextDecoder,Uint8Array,Blob,Response,btoa,atob,CompressionStream,DecompressionStream,Storage,window:{},openOpts(){}});
vm.runInContext(source('save_storage.js')+'\n'+source('save.js')+'\nthis.api={saveTransaction,saveRecover,saveDecode,saveEncode,saveValidate,saveSummary,SAVE_JOURNAL,SAVE_MAX_BYTES,SAVE_MAX_TEXT}',env);
const {saveTransaction,saveRecover,saveDecode,saveEncode,saveValidate,saveSummary,SAVE_JOURNAL:J,SAVE_MAX_BYTES:M,SAVE_MAX_TEXT:T}=env.api;
const old={biome_done:'[1]',biome_opts:'{"left":true}',biome_viv_a:'x',foreign:'ne pas toucher'};
const incoming={app:'vivariom',v:1,date:'2026-01-01',data:{biome_done:'[0,1,2]',biome_stars:'{"0":3}',biome_unlocked:'4'}};
const raw=o=>'VIVA0:'+Buffer.from(JSON.stringify(o)).toString('base64');
const plain=o=>JSON.parse(JSON.stringify(o));
test('succès : remplacement exact et clés étrangères préservées',()=>{
  const s=new Storage(old);saveTransaction(s,incoming);
  assert.deepEqual(s.snapshot(),{foreign:old.foreign,...incoming.data})
});
test('quota avant journal : ancienne sauvegarde strictement intacte',()=>{
  const s=new Storage(old,80);assert.throws(()=>saveTransaction(s,incoming),/Espace insuffisant/);assert.deepEqual(s.snapshot(),old)
});
test('quota pendant les écritures : récupération intégrale',()=>{
  const s=new Storage(old,270);const huge={...incoming,data:{biome_done:'[]',biome_payload:'x'.repeat(500)}};
  assert.throws(()=>saveTransaction(s,huge),/restaurée/);assert.deepEqual(s.snapshot(),old)
});
test('interruption après première écriture : journal restauré au démarrage',()=>{
  const s=new Storage({foreign:old.foreign,biome_done:'[]',[J]:JSON.stringify({v:1,data:Object.fromEntries(Object.entries(old).filter(([k])=>k.startsWith('biome_')))})});
  assert.equal(saveRecover(s),true);assert.deepEqual(s.snapshot(),old);assert.equal(saveRecover(s),false)
});
test('échec de récupération : journal conservé et récupération possible ensuite',()=>{
  const s=new Storage(old);s.fail=k=>k==='biome_opts'||k==='biome_stars';
  assert.throws(()=>saveTransaction(s,incoming),/journal est conservé/);assert.ok(s.getItem(J));
  s.fail=null;saveRecover(s);assert.deepEqual(s.snapshot(),old)
});
test('journal préexistant : ne jamais écraser l\'ancien état',()=>{
  const s=new Storage({...old,[J]:'journal'});const prior=s.snapshot();
  assert.throws(()=>saveTransaction(s,incoming),/récupération/);assert.deepEqual(s.snapshot(),prior)
});
test('VIVA0 historique et VIVA1 gzip restent compatibles',async()=>{
  assert.deepEqual(plain(await saveDecode(raw(incoming))),incoming);
  const compressed=await saveEncode(incoming);assert.match(compressed,/^VIVA1:/);assert.deepEqual(plain(await saveDecode(compressed)),incoming);
  assert.deepEqual(plain(await saveDecode(' \n'+compressed+' \r\n')),incoming)
});
test('format futur, autre application, tableaux, clés hors périmètre et valeurs non texte refusés',()=>{
  for(const item of [{...incoming,v:2},{...incoming,app:'autre'},{...incoming,data:[]},{...incoming,data:{foreign:'x'}},{...incoming,data:{biome_done:[]}}]){
    const s=new Storage(old);assert.throws(()=>saveTransaction(s,item));assert.deepEqual(s.snapshot(),old)
  }
});
test('code endommagé, UTF-8 invalide et limites encodées',async()=>{
  await assert.rejects(saveDecode('VIVA1:abc'));
  await assert.rejects(saveDecode('VIVA0:'+Buffer.from([0xff]).toString('base64')));
  await assert.rejects(saveDecode('x'.repeat(T+1)),/volumineux/);
});
test('décompression bornée (charge gzip de plus de 8 Mio)',async()=>{
  const big='VIVA1:'+gzipSync(Buffer.from('x'.repeat(M+1))).toString('base64');
  await assert.rejects(saveDecode(big),/décompressée trop volumineuse/);
});
test('résumé ne compte pas les données invalides comme étoiles',()=>{
  assert.match(saveSummary({...incoming,data:{biome_stars:'{"a":"42","b":3,"c":null}'}}),/3 ★/)
});
test('structure de progression invalide refusée avant modification',async()=>{
  for(const data of [{biome_done:'{}'},{biome_unlocked:'1000000000'},{biome_stars:'{"0":99}'},{biome_room:'[null]'},{biome_opts:'{"vol":"<img>"}'}]){
    const s=new Storage(old);const obj={...incoming,data};
    assert.throws(()=>saveTransaction(s,obj),/Donnée invalide/);
    await assert.rejects(saveDecode(raw(obj)),/Donnée invalide/);
    assert.deepEqual(s.snapshot(),old);
  }
});
