const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {gzipSync}=require('node:zlib');
const source=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
class Storage {
  constructor(values={},quota=Infinity){this.map=new Map(Object.entries(values));this.quota=quota;this.fail=null;this.failRemove=null}
  get length(){return this.map.size}
  key(i){return [...this.map.keys()][i]??null}
  getItem(k){return this.map.get(k)??null}
  setItem(k,v){
    if(this.fail&&this.fail(k,v))throw Error('quota/panne simulée');
    const next=new Map(this.map);next.set(k,String(v));
    if([...next].reduce((n,[k,v])=>n+k.length+v.length,0)>this.quota)throw Error('quota');
    this.map=next
  }
  removeItem(k){if(this.failRemove&&this.failRemove(k))throw Error('suppression impossible');this.map.delete(k)}
  snapshot(){return Object.fromEntries(this.map)}
}
const env=vm.createContext({TextEncoder,TextDecoder,Uint8Array,Blob,Response,btoa,atob,CompressionStream,DecompressionStream,Storage,window:{},openOpts(){}});
vm.runInContext(source('save_storage.js')+'\n'+source('save.js')+'\n'+source('salle2.js').split('function ovl(')[0]+'\nthis.api={bacAppend,bacRecover,bacValidateGrid,bacValidateState,ungz,gz,BAC_JOURNAL,SAVE_JOURNAL,SAVE_MAX_BYTES,SAVE_MAX_TEXT}',env);
const {bacAppend,bacRecover,bacValidateGrid,bacValidateState,ungz,gz,BAC_JOURNAL:J,SAVE_JOURNAL:GLOBAL,SAVE_MAX_BYTES:M,SAVE_MAX_TEXT:T}=env.api;
const prior=[{id:'vold',name:'Ancien'}],next=[...prior,{id:'vnew',name:'Nouveau'}];
const old={biome_room:JSON.stringify(prior),biome_viv_vold:'ancien état',biome_done:'[1]',foreign:'à conserver'};
const data={example:'nouveau'};
test('ajout transactionnel, ancienne partie et stockage étranger préservés',()=>{
  const s=new Storage(old);bacAppend(s,'vnew',prior,next,data);
  assert.deepEqual(s.snapshot(),{...old,biome_room:JSON.stringify(next),biome_viv_vnew:JSON.stringify(data)})
});
test('quota avant journal ne modifie aucun octet',()=>{
  const s=new Storage(old,150);assert.throws(()=>bacAppend(s,'vnew',prior,next,data),/intacte/);assert.deepEqual(s.snapshot(),old)
});
test('quota sur le contenu puis sur la fiche : restauration dans les deux cas',()=>{
  for(const key of ['biome_viv_vnew','biome_room']){
    const s=new Storage(old);let failed=false;s.fail=k=>{if(k===key&&!failed){failed=true;return true}return false};
    assert.throws(()=>bacAppend(s,'vnew',prior,next,data),/précédente reste intacte/);assert.deepEqual(s.snapshot(),old)
  }
});
test('écriture interrompue après le contenu et avant la fiche',()=>{
  const s=new Storage({...old,biome_viv_vnew:JSON.stringify(data),[J]:JSON.stringify({v:1,id:'vnew',room:old.biome_room,next:JSON.stringify(next)})});
  assert.equal(bacRecover(s),true);assert.deepEqual(s.snapshot(),old);assert.equal(bacRecover(s),false)
});
test('écriture interrompue après la fiche : annulation au démarrage',()=>{
  const s=new Storage({...old,biome_room:JSON.stringify(next),biome_viv_vnew:JSON.stringify(data),[J]:JSON.stringify({v:1,id:'vnew',room:old.biome_room,next:JSON.stringify(next)})});
  bacRecover(s);assert.deepEqual(s.snapshot(),old)
});
test('salle initialement absente, pas de création fantôme après panne',()=>{
  const s=new Storage({foreign:'1'});s.fail=k=>k==='biome_room';
  assert.throws(()=>bacAppend(s,'vnew',[],[next.at(-1)],data),/intacte/);assert.deepEqual(s.snapshot(),{foreign:'1'})
});
test('journal de reprise conservé si restauration échoue ; réessai ultérieur',()=>{
  const s=new Storage(old);s.fail=k=>k==='biome_room';
  assert.throws(()=>bacAppend(s,'vnew',prior,next,data),/Récupération du bac interrompue/);assert.ok(s.getItem(J));
  s.fail=null;bacRecover(s);assert.deepEqual(s.snapshot(),old)
});
test('refus de réécrire identifiant existant, salle concurrente ou journal actif',()=>{
  for(const [initial,id,room] of [[old,'vold',prior],[old,'vnew',[]],[{...old,[GLOBAL]:'global'},'vnew',prior],[{...old,[J]:'bac'},'vnew',prior]]){
    const s=new Storage(initial),snap=s.snapshot();assert.throws(()=>bacAppend(s,id,room,next,data));assert.deepEqual(s.snapshot(),snap)
  }
});
test('journal invalide ne supprime pas de clé',()=>{
  const s=new Storage({...old,[J]:JSON.stringify({v:1,id:'../',room:''})}),snap=s.snapshot();
  assert.throws(()=>bacRecover(s),/invalide/);assert.deepEqual(s.snapshot(),snap)
});
const b64=a=>Buffer.from(a).toString('base64');
test('grilles brutes historiques et RLE, taille exacte et limites des matériaux',()=>{
  bacValidateGrid(b64([0,2,6,6]),4,6,'T');
  bacValidateGrid('R'+b64([1,0,1,2,2,6]),4,6,'T');
  for(const invalid of ['R'+b64([255,0]),'R'+b64([0,0]),'R'+b64([4]),b64([0,2,7,6]),b64([0,2,6])])assert.throws(()=>bacValidateGrid(invalid,4,6,'T'),/Grille|grille/)
});
const F={w:5,h:5},valid={v:1,T:b64([0,0,1,2]),DUG:b64([0,0,0,0]),NUT:b64([0,0,12,52]),WET:b64([0,0,12,52]),plants:[],items:[],decos:[],creatures:[],colonies:[],journal:[{t:0,d:Date.now(),ic:'🐜',txt:'date préservée',n:1}]};
test('état valide, journal daté et constantes de grille cohérentes',()=>{
  assert.equal(bacValidateState(valid,F),valid)
});
test('références invalides, listes manquantes, version future, prototype interdit',()=>{
  for(const state of [{...valid,v:2},{...valid,items:null},{...valid,colonies:[{i:0,entr:1,food:0,cells:[],chamber:[],eggs:[{t:0,k:99}]}]},{...valid,creatures:[{id:'reine',x:1,y:1,energy:5,col:-1,state:'found',plan:null}]},JSON.parse(JSON.stringify(valid).replace('"v":1','"v":1,"__proto__":{}'))]){
    assert.throws(()=>bacValidateState(state,F))
  }
});
test('VIVB0 et VIVB1, UTF-8 et compression bornés',async()=>{
  const raw='VIVB0:'+Buffer.from(JSON.stringify(valid)).toString('base64');
  const zipped=await gz(valid,'VIVB');
  assert.equal((await ungz(raw,'VIVB')).v,1);assert.equal((await ungz(zipped,'VIVB')).v,1);
  await assert.rejects(ungz('VIVB0:'+b64([255]),'VIVB'),/abîmé/);
  await assert.rejects(ungz('x'.repeat(T+1),'VIVB'),/volumineux/);
  await assert.rejects(ungz('VIVB1:'+gzipSync(Buffer.from('x'.repeat(M+1))).toString('base64'),'VIVB'),/volumineuse/)
});

test('journal avec bac existant ou salle devenue incohérente : blocage sans suppression',()=>{
  const existing={...old,[J]:JSON.stringify({v:1,id:'vold',room:old.biome_room,next:JSON.stringify([...prior,{id:'vold'}])})};
  const moved={...old,biome_room:JSON.stringify([{id:'vother'}]),[J]:JSON.stringify({v:1,id:'vnew',room:old.biome_room,next:JSON.stringify(next)})};
  for(const initial of [existing,moved]){const s=new Storage(initial),snap=s.snapshot();assert.throws(()=>bacRecover(s));assert.deepEqual(s.snapshot(),snap)}
});
