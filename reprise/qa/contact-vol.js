// Rejoue les lâchers de tests/vol.js. Mesure les traits réels dans le repère écran.
const fs=require('fs'),assert=require('node:assert/strict'),avecBac=require('./vol');
const out=process.env.REPORT_DIR||'../contact/apres';
fs.mkdirSync(out,{recursive:true});
function instrument(){
 const paint=panierVol,stroke=trait;
 let traits=[],inside=false;
 panierVol=function(...args){inside=true;try{paint(...args)}finally{inside=false}};
 trait=function(pts,col,w){
  if(inside&&col==='#101c22'){
   const matrix=ctx.getTransform();
   traits.push(pts.map(([x,y])=>{const v=matrix.transformPoint({x,y});return [v.x/DPR,v.y/DPR]}))
  }
  return stroke(pts,col,w)
 };
 const distance=([x,y],[ax,ay],[bx,by])=>{
  const dx=bx-ax,dy=by-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1),0,1);
  return Math.hypot(ax+t*dx-x,ay+t*dy-y)
 };
 window.mesure=(seed,h,film)=>{
  vol.init('libellule',seed);const c=vol.c,o=vol.o,frames=[],result={};
  const pos=()=>JSON.stringify([c.x,c.y,c.z,c.age,c.energy,o.x,o.y,o.z,o.energy,creatures.length]);
  for(let i=1;i<=h+8;i++){
   vol.tick();if(i<h-13)continue;
   const saved=seedNow(),a=pos();
   const pics={};
   for(view of ['side','ens','top']){
    const top=view==='top',ens=view==='ens';
    camX=seed===49?289:c.x;camY=78;camZ=11;camClamp();ensE=ens?1:0;
    if(top){
     zoneSetup(camX,true);ZM=6;zx0=camX-W/(2*ZM);zz0=(seed===49?68:c.z)-(TYB-TY0)/(2*ZM);topClamp();
     updProxies(1/60)
    }
    const render=()=>{traits=[];if(top)drawTop(mainCtx);else draw()};
    render();
    const zoom=top?ZM:ens?ensRect(1).w/WW:camZ;
    if(film){
     const pic=document.createElement('canvas');pic.width=384;pic.height=270;
     const mid=ens?scrOf({x:289,y:78,z:68,sp:c.sp}):[W/2,top?(TY0+TYB)/2:H/2];
     const w=ens?44:top?175:184;
     const g=pic.getContext('2d');g.imageSmoothingEnabled=!ens;
     g.drawImage(cv,(mid[0]-w/2)*DPR,(mid[1]-w*135/384)*DPR,w*DPR,w*270/384*DPR,0,0,384,270);
     pics[view]=pic.toDataURL().split(',')[1]
    }
    if(i===h-1){
     if(traits.length!==6||o.dead)throw Error('absence de panier '+view);
     const gap=()=>Math.min(...traits.map(pts=>distance(scrOf(o),pts[2],pts[3])));
     const row=result[view]={ecart:gap()/zoom};
     if(!ens){
      const [x,y]=scrOf(c);
      zoomAt(x,y,1.2);render();row.zoom=gap()/(top?ZM:camZ);
      zoomAt(x,y,1/1.2);render();row.retour=gap()/zoom
     }
    }
   }
   view='side';ensE=0;reseed(saved);
   if(a!==pos())throw Error('mouvement au rendu');
   if(film)frames.push(pics)
  }
  return {result,frames,trace:vol.trace,hit:vol.hit}
 }
}
avecBac(async p=>{
 const logs=[],gaps=[];
 for(const seed of [26,11,23,30,49,59]){
  const [h,t]=await p.evaluate(s=>vol.run('libellule',s,240),seed);assert(h);
  const {result,frames,trace,hit}=await p.evaluate(a=>mesure(...a),[seed,h,seed===49]);
  assert.equal(hit,h);assert.deepEqual(trace,t.slice(0,h+8));
  gaps.push(result.top.ecart);logs.push([seed,h,t]);console.log(seed,h,result);
  for(const [i,pics] of frames.entries())for(const [v,src] of Object.entries(pics))fs.writeFileSync(out+'/'+v+i+'.png',Buffer.from(src,'base64'));
  for(const r of [result.side,result.top])assert(Math.abs(r.ecart-r.zoom)<.001&&Math.abs(r.ecart-r.retour)<.001)
 }
 fs.writeFileSync(out+'/trace.json',JSON.stringify(logs));
 assert(Math.max(...gaps)<1.6,"écart dorsal trop grand "+gaps);
},instrument).catch(e=>{console.error(e);process.exitCode=1})
