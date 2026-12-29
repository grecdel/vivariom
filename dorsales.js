// Repère local de 32 unités par longueur de corps. Translation et phase continues.
// Le proxy conserve uniquement un lien de dessin vers son acteur, jamais sérialisé.
const sourceDos=new WeakMap();
function dessinDos(c,alpha){
 const g=ctx,id=c.sp.id,k=realLen(c)*ech(c)/32,b=sourceDos.get(c)||c;
 const marche=(c.walkPh||0),actif=c.v>.15,onde=actif?Math.sin(marche):0;
 g.save();g.globalAlpha=alpha;g.scale(1/c.sp.sf,1/c.sp.sf);g.translate(c.x,c.y);
 let angle=c.ang;
 const orb=id==='araignee'&&orbOf(b),proie=orb&&proieToile(b);
 if(proie)angle=Math.atan2(b.z-proie.z,proie.x-b.x);
 else if(orb&&orb.prog<1)angle=b.ang;
 else if(id==='araignee'&&(b.leap||b.state==='stalk')){
  const o=b.leap?.prey||preyNear(b,PROIES_SAUT,150,45);
  if(o)angle=Math.atan2(b.z-o.z,o.x-b.x)
 }
 g.rotate(angle);g.scale(k,k);
 const encre='#211e19',creme='#ffe5a5';
 function bloc(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function corps(x,y,w,h,col,clair,bord=encre){
  for(let j=-h;j<h;j++){
   const r=Math.max(1,Math.round(w*Math.sqrt(1-((j+.5)/h)**2)));
   bloc(x-r,y+j,r*2,1.03,bord);
   if(j>-h&&j<h-1)bloc(x-r+1,y+j,r*2-2,1.03,j===1-h?clair:col)
  }
 }
 function fil(col,w,...a){
  g.strokeStyle=col;g.lineWidth=w;g.lineCap='square';g.lineJoin='bevel';g.beginPath();
  for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.stroke()
 }
 if(id==='escargot'){
  for(let i=0;i<10;i++){
   const r=Math.min(5,1+i*.8)+.35*(actif?Math.sin(marche-i):0);
   bloc(-16+3*i,-r,4,r*2,'#baa072')
  }
  corps(12,0,4,4,'#94794e','#e4ca91');
  for(const s of [-1,1]){
   const y=s*(7+Math.sin(b.age*2+s));
   fil('#e8ce92',1.2,13,s*2,18,s*4,21,y);bloc(20,y-1,2,2,encre);
   fil('#dfc897',1,15,s,18,s*1.6)
  }
  // De dessus, le dernier tour domine. L'apex est décalé sur le flanc.
  for(let i=-10;i<=10;i++){
   const r=Math.round(Math.sqrt(111-i*i));
   bloc(i-4,-r,1,2*r,'#392414');bloc(i-4,1-r,1,2*r-2,i>4?'#865226':'#ba7e41')
  }
  for(const y of [-7,-3,3,7]){
   const w=Math.round(Math.sqrt(97-y*y));
   fil('#603719',1.6,-4-w,y,-5,y+1,-4+w,y)
  }
  bloc(-10,-5,5,1,'#ffdc85');bloc(-8,-4,4,1,'#ffdc85')
 }else if(id==='phasme'){
  const vert='#659235',clair='#c2da69';
  for(const s of [-1,1])for(let i=0;i<3;i++){
   const x=10-i*4,dx=10-i*10+Math.sin(marche+i*TAUP)*s*(actif?2:0);
   fil('#95b94a',1.3,x,0,x+dx*.45,s*6,x+dx,s*10,x+dx+2,s*11);
   g.save();g.translate(x+dx*.65,s*7);g.rotate(Math.atan2(s*5,dx));bloc(-3,-2,6,4,vert);bloc(-2,-2,5,1,clair);g.restore()
  }
  for(let i=-16;i<=4;i++){
   const r=Math.min(8,1+(i+16)*.85,3+(4-i)*.69)|0;
   bloc(i,-r,1,2*r,'#44672b');bloc(i,-r+1,1,2*r-2,i<-10?vert:'#86af41')
  }
  corps(8,0,6,3,vert,clair);corps(14,0,2,3,'#91b847',clair);
  for(const s of [-1,1]){
   fil(clair,.65,15,s,20,s*4);
   for(let i=-12;i<=0;i+=4)fil('#b6d760',.75,i+3,0,i,Math.min(6,i+16)*s)
  }
  bloc(-14,-.5,24,1,clair)
 }else if(id==='araignee'){
  const K=couleursAra(b),lou=estLoup(b),sau=estSauteuse(b),myg=estMygale(b);
  const parade=geste(b,'zebre'),palpe=geste(b,'palpes');
  const bond=b.leap?Math.sin(b.leap.t*TAUP):0;
  const guet=sau&&b.state==='stalk'?clamp((b.stalk||0)/.6,0,1):0;
  const tissu=orb&&orb.prog<1,prise=proie&&dist(b.x,b.y,proie.x,proie.y)<8;
  const bord=myg?K.poils:lou?'#bb945e':sau?'#96938b':'#b78044';
  for(const s of [-1,1])for(let i=0;i<4;i++){
   const phase=marche+i*TAUP+(s<0?TAUP:0);
   const pas=actif?Math.sin(phase)*3:0;
   const tend=i===0?(bond*6-guet*4+(prise?2*Math.sin(b.age*19):0)):0;
   const x=9-i*2,fx=[24,14,-6,-20][i]+pas+tend;
   const fy=s*((parade&&i===0?7*Math.sin(parade.t*10):0)+[12,20,21,14][i]-(i===0?guet*4+bond*6:0)+(tissu?Math.sin(orb.prog*100+i)*2:0));
   const mx=(x+fx)*.5,my=fy*.64,w=myg?3.7:sau?2.15:1.65;
   const tx=fx+(i<2?2:-2),ty=fy-s*3;
   fil(bord,w+.65,x,0,mx,my,tx,ty,fx,fy);fil(K.patte,w,x,0,mx,my,tx,ty,fx,fy);
   bloc(mx-w*.6,my-w*.6,w*1.2,w*1.2,K.genou)
  }
  if(lou&&sacOf(b)?.kind==='carry'){
   fil('#ede2bc',1.3,-14,0,-19,0);
   corps(-21,0,5,5,'#d4c199','#fff7da','#fff1ce')
  }
  corps(-7,0,9,lou?6:sau?7:8,K.abdo,bord,K.fonce);
  corps(8,0,8,sau?7:6,K.corps,bord,K.fonce);
  if(lou){bloc(-14,-1,12,2,K.raie);bloc(2,-1,10,2,K.raie)}
  if(sau)for(const x of [-13,-9,-5])for(const s of [-1,1])fil(K.raie,1.6,x,s*5,x+2,s*2);
  if(K.croix){for(const x of [-13,-10,-7,-4])bloc(x,-1,2,2,K.croix);bloc(-6,-4,2,8,K.croix)}
  for(const s of [-1,1]){
   const y=s*(sau?3:2);
   bloc(12,y-1,3,3,'#070909');bloc(13,y-1,1,1,'#feffec');
   const j=palpe?Math.max(0,s*Math.sin(palpe.t*8)):0;
   fil(bord,1.6,12,s*4,16,s*5,18+5*j,s*(3+5*j+(b.state==='eat'?Math.sin(b.age*19):0)))
  }
 }else{
  const blanc=id==='verblanc',chen=id==='chenille';
  const fond=blanc?'#d6c39a':chen?'#484627':'#bc7226';
  const bord=blanc?'#826344':chen?'#1e1d15':'#683918';
  for(let i=9;i>=0;i--){
   const a=i*.46,x=blanc?8*Math.cos(a):-3*i+13,y=blanc?-8*Math.sin(a)+2:0;
   const h=blanc?5:chen?4:3,dy=actif?.65*Math.sin(marche-i*.8):0;
   g.save();g.translate(x,y+dy);if(blanc)g.rotate(TAUP/2-a);
   for(const s of [-1,1]){
    if(i>=1&&i<=3)fil('#be9358',1.15,0,s*2,1+onde,s*(h+1),3+onde,s*(h+2));
    if(chen&&[5,6,7,8].includes(i))bloc(-1,s*h-1,2,2,'#bfb35b')
   }
   corps(0,0,i===0?3:blanc?3.6:3.1,h,i?fond:'#793516',i?(chen?'#ad9e48':creme):'#df954b',bord);
   if(chen&&i)bloc(-1,-1,2,2,'#f6c331');
   if(!i)for(const s of [-1,1])bloc(2,2*s-1,1.4,1.4,encre);
   g.restore()
  }
 }
 g.restore()
}
function proieToile(c){
 return creatures.find(o=>!o.dead&&o.state==='caught'&&o.strand?.owner===c)
}
{const ancien=drawCreature;
 const ids=new Set(['escargot','chenille','verfarine','verblanc','araignee']);
 drawCreature=function(c,a,gris,preview){
  if(!gris&&!preview&&ANAT&&NAT()&&!c.stade&&!c.malade&&!c.vieux&&!isChrysalis(c)&&
      (ids.has(c.sp.id)||c.sp.vid==='phasme:feuille'))return dessinDos(c,a);
  ancien(c,a,gris,preview)
 }
}
