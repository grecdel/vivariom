// Profils intégrés par défaut. Aucun changement de la simulation, de la caméra ou du Carnet.
{
 const sources={abeille:'@BEE@',phasme:'@STICK@'};
 let dorsalReady=false;
 // INSERT_ART
 let ready=false;
 Promise.all([chargerEtude('abeille',sources.abeille),chargerEtude('phasme',sources.phasme)]).then(()=>{ready=true}).catch(()=>{});
 const eligible=c=>ready&&ANAT&&NAT()&&!c.dead&&!c.stade&&!c.sp.vid&&c.state!=='caught'&&(c.sp.id==='abeille'||c.sp.id==='phasme');
 // Vignette horizontale dans les outils uniquement. Le Carnet garde son illustration.
 const oldPreview=previewSp;
 previewSp=function(sp,cv){
  oldPreview(sp,cv);
  if(!ready||!ANAT||!NAT()||sp.vid||!cv.closest('.chip')||!['abeille','fourmi','phasme'].includes(sp.id))return;
  const g=cv.getContext('2d'),w=cv.width,h=cv.height;
  g.save();g.resetTransform();g.clearRect(0,0,w,h);
  if(sp.id==='fourmi'){
   const keep=ctx;
   try{
    ctx=g;g.translate(w*.46,h*.71);g.scale(Math.min(w/10.3,h/5),Math.min(w/10.3,h/5));
    insecteCote({sp,x:0,y:-CS/2,ang:0,phase:.1,v:0,walkPh:0},1)
   }finally{ctx=keep}
  }else{
   const bee=sp.id==='abeille',len=bee?Math.min(w*.58,h*.65):Math.min(w*.66,h*1.1);
   profileArt(g,{sp,x:0,ang:0,walkPh:0,v:0,phase:.1,fly:bee},w*(bee?.49:.43),h*(bee?.61:.46),len,.008)
  }
  g.restore()
 };
 const oldProfile=drawProfile,oldTop=drawCreature;
 drawProfile=function(c,alpha,gray){
  if(gray||!eligible(c)||onStem(c))return oldProfile(c,alpha,gray);
  const L=realLen(c)*ech(c);
  const rise=c.fly?0:L*(c.sp.id==='abeille'?.47:.43);
  ctx.save();
  if(c.vieux&&FILTRE)ctx.filter='saturate(0.35) brightness(0.88)';
  profileArt(ctx,c,c.x,c.y+CS/2-rise,L,simT,alpha);
  ctx.restore();
  if(c.malade)dessinPlus(c,ctx)
 };
 drawCreature=function(c,alpha,gray,preview){
  if(gray||preview||!dorsalReady||!eligible(c)||(ctx.canvas!==tcv&&view!=='top'&&view!=='anim'&&ctx===mainCtx))
   return oldTop(c,alpha,gray,preview);
  const L=realLen(c)*ech(c),clock=ctx.canvas===tcv?c.age:simT;
  // Les appelants ont déjà appliqué sp.sf. Le retirer une seule fois.
  ctx.save();ctx.scale(1/c.sp.sf,1/c.sp.sf);
  if(c.vieux&&FILTRE)ctx.filter='saturate(0.35) brightness(0.88)';
  if(c.sp.id==='abeille'){
   ctx.globalAlpha*=alpha;
   beePlate(ctx,c.x,c.y,L,c.ang,clock,c.phase,c.fly)
  }else{
   // Le déplacement du proxy fournit déjà un angle continu. Orienter le plan,
   // sans ajouter de deuxième demi-tour ni toucher à la créature simulée.
   ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.ang);
   profileArt(ctx,{sp:c.sp,x:0,ang:0,walkPh:c.walkPh,v:c.v,phase:c.phase},0,0,L,clock,alpha);ctx.restore()
  }
  if(c.malade){ctx.filter='none';dessinPlus(c,ctx)}
  ctx.restore()
 }
}
