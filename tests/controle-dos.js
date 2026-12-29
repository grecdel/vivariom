// Matrices calculées avec tests/silhouettes.js sur le même Chromium.
const fs=require('fs'),assert=require('assert/strict');
const [base,post]=process.argv.slice(2).map(f=>JSON.parse(fs.readFileSync(f)));
const attendus=['escargot','chenille','verfarine','verblanc','phasme:feuille','fourmi:noire','reine:noire','araignee','araignee:loup','araignee:sauteuse','araignee:mygale','araignee:mygale_bleue'];
for(const [k,serie] of post.entries()){
 assert.equal(serie.length,76);
 const change=[];
 for(const [i,row] of serie.entries()){
  const [id,etat,cote,dos]=row,avant=base[k][i];
  if(etat==='base'&&attendus.includes(id)){
   if(JSON.stringify(dos)!==JSON.stringify(avant[3]))change.push(id);
   if(!id.endsWith(':noire'))assert.deepEqual(cote,avant[2],id+' profil ordinaire');
   if(id.startsWith('araignee')||id.startsWith('ver')){
    console.log(id,new Set(avant[3]).size,'→',new Set(dos).size);
    assert(new Set(dos).size>=10,id+' dessus figé en marche')
   }
  }else assert.deepEqual(row,avant,id+' '+etat)
 }
 assert.deepEqual(change.sort(),attendus.slice().sort());console.log('OK 12 changements ciblés, 64 témoins, profils='+k)
}
