// Rendu seul de 12 instants à vitesse prescrite. Aucune conclusion sur l'IA.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.env.HTML||__dirname+'/../web/index.html','utf8');
const draw=`
window.probe=()=>{
 const e=document.createElement('canvas');e.width=256;e.height=192;
 const g=e.getContext('2d',{willReadFrequently:true}),old=ctx,clock=simT,rows=[];
 ctx=g;
 function test(s,stage,top){
  let seed=713; Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const c=mk(s,155,90,{ang:0,z:120});c.mute=true;c.fly=!!s.w;c.v=s.spd;
  if(stage==='malade'||stage==='vieux'||stage==='bebe'){c[stage]=true;c.age=0}else if(stage==='chrysalide')c.state=stage;else if(stage!=='base')c.stade=stage;
  const k=98/realLen(c),seq=[];
  for(let j=0;j<12;j++){
   simT=j/30;c.phase=(simT*s.hz)%1;moveBody(c,1/30);
   g.clearRect(0,0,256,192);g.save();g.translate(128,96);g.scale(k,k);g.translate(-c.x,-c.y);
   if(top){g.scale(s.sf,s.sf);drawCreature(c,1,false)}
   else if(c.stade)dessinStade(c,g,c.x,c.y-1.2,1);
   else if(stage==='chrysalide')drawChrysalis(c);
   else drawProfile(c,1,false);
   g.restore();
   if(top&&stage==='malade'&&location.search.endsWith('1')&&j===0){
    const data=g.getImageData(0,0,256,192).data;
    let points=0;
    for(let i=0;i<data.length;i+=4)if(data[i]>230&&data[i+1]>230&&data[i+2]>230&&data[i+3]>80)points++;
    if(!points)throw Error('points de maladie hors champ '+s.id)
   }
   const d=new Uint32Array(g.getImageData(0,0,256,192).data.buffer);
   let h=0;for(const x of d)h=Math.imul(h^x,31);seq.push(h);
  }
  return seq
 }
 try{
  for(const [id,s] of Object.entries({...SPI,...VSP})){
   const stages=['abeille','phasme'].includes(id)?['base','bebe','vieux','malade']:CYCLE[s.id]?['base','larve','nymphe']:s.id==='chenille'?['base','chrysalide']:['base'];
   for(const stage of stages)rows.push([id,stage,test(s,stage,false),test(s,stage,true)])
  }
 }finally{ctx=old;simT=clock}
 return rows
};`;
(async()=>{
 const b=await chromium.launch(process.env.VIVARIOM_CHROMIUM?{executablePath:process.env.VIVARIOM_CHROMIUM}:{});
 try{
 const results=[];
 for(const enabled of [0,1]){
  const p=await b.newPage();const k=html.lastIndexOf('})();\n</script>');assert(k>0);
  await p.route('**/*',r=>r.request().resourceType()==='document'?r.fulfill({body:html.slice(0,k)+draw+html.slice(k),contentType:'text/html;charset=utf-8'}):r.abort());
  await p.goto('https://local.test/?profils='+enabled);await p.waitForTimeout(300);
  results.push(await p.evaluate(()=>probe()));await p.close()
 }
 if(process.env.MATRIX)fs.writeFileSync(process.env.MATRIX,JSON.stringify(results));
 if(process.env.REFERENCE){
  const original=JSON.parse(fs.readFileSync(process.env.REFERENCE));
  for(const [i,series] of results.entries()){
   const diff=series.filter((row,j)=>JSON.stringify(row)!==JSON.stringify(original[i][j])).map(r=>r[0]+'/'+r[1]);
   console.log('écarts depuis la référence',i,diff);
   const evolutions=series.filter(([id,s])=>s==='base'&&['fourmi','reine','coccinelle'].includes(id.split(':')[0])).map(([id])=>id+'/base');
   assert.equal(evolutions.length,11);
   if(process.env.BASE_MARE!=='7cb01c9')evolutions.push('gerris/base','larvelib/base','larvemou/base','moustique/base','puceron/base');
   if(process.env.BASE_MARE==='a73d886')evolutions.length=0;
   for(const id of ['araignee','araignee:loup','araignee:sauteuse','araignee:mygale','araignee:mygale_bleue',
       'escargot','chenille','verfarine','verblanc','phasme:feuille','fourmi:noire','reine:noire']){
    if(!evolutions.includes(id+'/base'))evolutions.push(id+'/base')
   }
   if(process.env.BASE_MARE==='97a853a')evolutions.length=0;
   for(const id of ['lombric','lombric:compost','verfarine','verblanc']){
    if(!evolutions.includes(id+'/base'))evolutions.push(id+'/base')
   }
   if(i===1)for(const id of ['abeille','phasme'])for(const stage of ['bebe','vieux','malade'])evolutions.push(id+'/'+stage);
   assert.deepEqual(diff.sort(),evolutions.sort())
  }
 }
 const rows=['id;état;profil distincts sur 12;dessus distincts sur 12;diffère avec profils activés'];
 for(const [i,[id,s,a,d]] of results[1].entries()){
  const changed=JSON.stringify(results[0][i])!==JSON.stringify(results[1][i]);
  rows.push([id,s,new Set(a).size,new Set(d).size,changed?'oui':'non'].join(';'));
  assert(!a.includes(0)&&!d.includes(0),'image vide '+id+' '+s);
  if(s==='chrysalide'||s==='nymphe'){
   assert.equal(new Set(a).size,1,id+' profil immobile');assert.equal(new Set(d).size,1,id+' dessus immobile')
  }
  if(s==='larve'){assert(new Set(a).size>1);assert(new Set(d).size>1)}
  if(['lombric','lombric:compost','verfarine','verblanc'].includes(id))assert(new Set(a).size>1,id+' profil rigide');
  assert.equal(changed,id==='abeille'||id==='phasme',id+' '+s)
 }
 console.log(rows.length-1,'cas, écarts limités aux deux profils et dessus');
 if(process.env.REPORT_DIR)fs.writeFileSync(process.env.REPORT_DIR+'/poses.csv',rows.join('\n'))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
