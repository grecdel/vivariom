// Relations de dessin seulement. Ni naissance supplémentaire ni ordre de déplacement.
const portees=new WeakMap();
function surMere(b){
 const p=portees.get(b);
 return p&&!p.mere.dead&&b.bebe&&b.age<3+p.rang*.24?p:null
}
function petitRepere(c,top){
 const b=top?sourceDos.get(c):c,p=surMere(b);
 if(!p)return null;
 const m=top?prox.get(p.mere):p.mere;
 if(!m)return null;
 const u=realLen(m)*ech(m)/10,r=p.rang;
 const t=clamp((b.age-1.55-r*.24)/1.45,0,1),v=t*t*(3-2*t);
 const dx=[-4,-2.45,-1.05,-3.35,-1.7][r],dy=[-.45,-1,-.45,.7,.83][r];
 const co=Math.cos(m.ang),si=Math.sin(m.ang);
 const x=m.x+u*(top?co*dx-si*dy:Math.sign(co)*dx);
 const y=m.y+(top?u*(si*dx+co*dy):CS/2-u*(5+(r%2)*.48-(r>2?1.38:0)));
 return {x:x+(c.x-x)*v,y:y+(c.y-y)*v,z:top?0:m.z+(c.z-m.z)*v,v,r}
}
function dessinerPetit(c,top){
 const p=petitRepere(c,top);if(!p)return;
 const {x,y,v,r}=p;
 ctx.save();
 if(!top)zT(p.z-c.z);
 // Petit au dos, puis raccord continu à sa taille et à sa trajectoire ordinaires.
 const b=Object.create(c);b.x=x;b.y=y;b.ech=.117+v*(ech(c)-.117);
 if(v===0){b.v=0;b.ang=r%2?TAUP:0}
 if(v<.3){
  // Le liseré détache les jeunes de la bande dorsale de leur mère.
  ctx.save();ctx.globalAlpha=1-v/.3;ctx.translate(x,y);
  ctx.fillStyle='#f0dba1';ctx.beginPath();ctx.ellipse(0,0,1.06,.74,0,0,TAU);ctx.fill();
  ctx.restore()
 }
 if(top){
  ctx.scale(b.sp.sf,b.sp.sf);dessinDos(b,1)
 }else{
  b.y+=(1-v)*(realLen(b)*b.ech*.28-CS/2);
  araigneeCote(b,1)
 }
 ctx.restore()
}
function feuilleAtta(g,c,top){
 if(!c.feuille||!estAtta(c))return;
 const u=realLen(c)*ech(c)/10;
 g.save();g.translate(c.x,c.y);
 if(top)g.rotate(DAXE(c));
 else{g.translate(0,CS/2-1.6*u);g.scale(Math.cos(c.ang)<0?-1:1,1)}
 g.scale(u,u);g.translate(top?1.85:4,0);
 g.rotate((top?.38:0)+.08*Math.sin(c.walkPh||0));
 g.fillStyle='#9ece69';g.fillRect(-.3,-7,.7,7.3);
 const verts=['#61983c','#8bb749','#b1d866'];
 for(let j=0;j<7;j++){
  const w=[2,4,5,6,5,4,2][j];
  g.fillStyle=verts[j%3];g.fillRect(1.7-j*.28-w/2,j-8,w,1.06)
 }
 g.strokeStyle='#ebee9d';g.lineWidth=.3;g.beginPath();g.moveTo(0,0);g.lineTo(2,-8);g.stroke();g.restore()
}
// Grossissement indépendant. Le cadre et tous les rapports de longueur restent fixes.
function loupeBac(){
 const c=selC;
 if(!c||c.dead||ensE<.99||ensDir||!creatures.includes(c)||realLen(c)>30||W<240)return;
 const R=ensRect(1),point=scrOf(c),g=ctx;
 const w=186,h=92,x=(W-w)/2,y=Math.max(BAND_T+6,R.y+R.dy-h-18);
 if(y+h>bandB()-3||!point)return;
 const echelle=Math.min(12,65/realLen(c)),k=echelle/(R.w/WW);
 g.save();g.setTransform(DPR,0,0,DPR,0,0);
 g.strokeStyle='#e1cd80';g.lineWidth=1.2;g.beginPath();g.arc(point[0],point[1],9,0,TAU);g.stroke();
 g.fillStyle='#172722';g.fillRect(x,y,w,h);g.strokeRect(x,y,w,h);
 g.fillStyle='#f2ebca';g.font='bold 13px sans-serif';g.textAlign='left';
 g.fillText(c.sp.vnom||c.sp.nom,x+7,y+17,w-55);
 g.textAlign='right';g.fillText('×'+k.toFixed(1).replace('.',','),x+w-6,y+17);
 g.beginPath();g.rect(x+2,y+20,w-4,h-22);g.clip();
 g.translate(x+w/2,y+58);g.scale(echelle,echelle);g.translate(-c.x,-c.y);
 const axes=OXY;OXY=[0,0];
 try{
  drawProfile(c,1,false);drawCargo(g,c);feuilleAtta(g,c,false);oeufPorte(g,c,false);
  if(estLoup(c)){
   if(sacOf(c)?.kind==='carry')ell(c.x-(Math.cos(c.ang)<0?-1:1)*(realLen(c)*.535+1.6),c.y+CS*.5-realLen(c)*.255,1.6,1.8,0,'#efe6cf');
   for(const b of creatures)if(surMere(b)?.mere===c)dessinerPetit(b,false)
  }
 }finally{OXY=axes;g.restore()}
}
// Références locales dans une sauvegarde. Les bacs antérieurs n'ont aucun de ces champs.
function familleSauvee(c,live){
 if(c.sp.vid!=='araignee:loup')return {};
 const p=surMere(c);
 if(p&&live.includes(p.mere))return {portePar:live.indexOf(p.mere),rangDos:p.rang};
 const s=sacOf(c);
 return s&&s.kind==='carry'&&!c.bebe?{coconLoup:{t:s.t,hatch:s.hatch,n:s.n}}:{}
}
function familleValide(S){
 const places=new Set();
 return S.creatures.every(c=>{
  if(hasOwn(c,'coconLoup')){
   const s=c.coconLoup;
   if(c.id!=='araignee:loup'||c.bebe||!s||!Number.isFinite(s.hatch)||s.hatch<40||s.hatch>55||
      !Number.isFinite(s.t)||s.t<0||s.t>=s.hatch||!Number.isInteger(s.n)||s.n<3||s.n>5)return false
  }
  if(!hasOwn(c,'portePar')&&!hasOwn(c,'rangDos'))return true;
  const m=S.creatures[c.portePar],r=c.rangDos,k=c.portePar+':'+r;
  if(!Number.isInteger(c.portePar)||!m||m.bebe||m.id!=='araignee:loup'||!c.bebe||c.id!==m.id||
     !Number.isInteger(r)||r<0||r>4||!Number.isFinite(c.age)||c.age<0||c.age>=3+r*.24||places.has(k))return false;
  places.add(k);return true
 })
}
function repriseFamille(S){
 if(!familleValide(S))return;
 S.creatures.forEach((row,i)=>{
  const c=creatures[i],s=row.coconLoup;
  if(s)sacs.push({owner:c,sp:c.sp,world:T,kind:'carry',t:s.t,hatch:s.hatch,n:s.n,x:c.x,y:c.y,z:c.z});
  if(row.portePar!=null)portees.set(c,{mere:creatures[row.portePar],rang:row.rangDos})
 })
}
