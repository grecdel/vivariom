const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
test('activation PWA : seuls les anciens caches Vivariom sont effacés',async()=>{
  const sw=fs.readFileSync(path.join(__dirname,'..','web','sw.js'),'utf8');
  const current=sw.match(/const CACHE='([^']+)'/)[1];
  const handlers={},deleted=[];let claimed=false;
  const self={addEventListener:(k,fn)=>handlers[k]=fn,clients:{claim:async()=>{claimed=true}}};
  const caches={keys:async()=>['vivariom-obsolete',current,'autre-app-cache'],delete:async key=>deleted.push(key)};
  vm.runInNewContext(sw,{self,caches});
  let promise;handlers.activate({waitUntil:p=>promise=p});await promise;
  assert.deepEqual(deleted,['vivariom-obsolete']);assert.equal(claimed,true)
});
