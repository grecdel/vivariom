// Temps de présentation dérivé de l'âge déjà simulé. Aucune nouvelle horloge.
const nympheEau=c=>c.sp.id==='larvemou'&&c.age>=32;
function ouverture(c){
 const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 return {sortie:ease((c.age-.16)/.77),aile:ease((c.age-.7)/.96),vol:ease((c.age-1.62)/.84)}
}
// Même ancre pour le dessin, le toucher et le cercle de sélection.
function repereEnvol(c,top=false){
 const petit=petitRepere(c,top);if(petit)return petit;
 if(!ANAT||!NAT())return c;
 if(nympheEau(c)&&!top&&c.mare){
  const m=mareDe(c);
  if(m)return {x:c.x,y:m.sy+realLen(c)*ech(c)*.29,z:c.z}
 }
 if(!c.envol||c.age>=2.46)return c;
 const {x,y,z}=c.envol,{sortie,vol}=ouverture(c),lib=c.sp.id==='libellule';
 const dy=realLen(c)*ech(c)*(lib?.32+.41*sortie:.34*sortie);
 return {x:(1-vol)*x+vol*c.x,y:(1-vol)*(top?-tZ(z):y-dy)+vol*c.y,z:top?0:(1-vol)*z+vol*c.z}
}
function pupeEau(g,battement,vide,top){
 const brun=vide?'#987246':'#4b3423',or=vide?'#daba79':'#c7833a';
 for(let j=0;j<8;j++){
  const a=j*.5+.3;
  g.save();g.translate(1-9*Math.sin(a),13-8*Math.cos(a)+j*battement*.36);g.rotate(-a);
  g.fillStyle=brun;g.fillRect(-3,-3,6,6);g.fillStyle=or;g.fillRect(-2,-2,4,3);
  if(j===7)for(const s of [-1,1]){g.fillStyle='#e4c888';g.fillRect(-6,s*2-1,5,2)}
  g.restore()
 }
 g.fillStyle=brun;g.fillRect(-4,3,16,9);g.fillRect(-2,1,12,13);
 g.fillStyle=or;g.fillRect(-2,3,12,8);g.fillStyle='#ffda84';g.fillRect(0,3,6,2);
 g.fillStyle='#211b14';g.fillRect(7,6,3,3);
 if(top){
  g.fillStyle=brun;g.fillRect(-4,0,15,6);g.fillStyle=or;g.fillRect(-2,1,11,7);
  for(const s of [-1,1]){g.fillStyle='#261f17';g.fillRect(7,6+s*4,3,2);g.fillRect(0,5+s*3,3,3);g.fillStyle='#f6cc81';g.fillRect(1,6+s*3,1,1)}
 }else for(const s of [-1,1]){g.fillRect(3+s*3,-2,2,5);g.fillRect(3+s*4-1,-3,4,2)}
 if(vide){g.fillStyle='#423426';g.fillRect(2,1,3,7)}
}
function dessinerSortie(c,alpha,top,draw){
 const g=ctx,sf=top?c.sp.sf:1,L=realLen(c)*ech(c);
 g.save();g.scale(1/sf,1/sf);
 if(nympheEau(c)){
  const pt=repereEnvol(c,top);
  g.translate(pt.x,pt.y);
  if(top)g.rotate(c.ang);else if(Math.cos(c.ang)<0)g.scale(-1,1);
  g.scale(L/32,L/32);if(top||pt!==c)g.translate(-3,-7);g.globalAlpha=alpha;pupeEau(g,Math.sin(simT*7+c.phase*3),false,top);
 }else{
  const {x,y,z}=c.envol,{sortie,aile,vol}=ouverture(c),lib=c.sp.id==='libellule';
  const dir=Math.cos(c.ang)<0?-1:1;
  g.save();if(!top)zT(z-c.z);
  g.translate(x,top?-tZ(z):y);g.globalAlpha=alpha*(1-vol);
  if(lib){
   // Support et exuvie de la larve. La libellule ne passe pas par une pupe.
   if(!top){g.fillStyle='#637137';g.fillRect(-1,-L*.69,2,L*.77);g.fillStyle='#a3ae53';g.fillRect(-.8,-L*.68,.55,L*.68)}
   g.translate(0,top?0:-L*(.08+.36*clamp(c.age/.36,0,1)));
   g.scale(L/64,L/64);
   for(let i=0;i<7;i++){
    g.fillStyle='#412f1e';g.fillRect(-5+i*.45,i*3-8,10-i*.9,4);
    g.fillStyle='#c39959';g.fillRect(-4+i*.45,i*3-8,8-i*.9,2)
   }
   for(const s of [-1,1])for(let i=0;i<3;i++)trait([[s*3,i*4-6],[s*8,i*5-9],[s*6,i*6-11]],'#674726',1.25);
   g.fillStyle='#292721';g.fillRect(-1,-8,2,7)
  }else{
   if(top){g.translate(-L*.56*sortie,L*.22*sortie);g.globalAlpha*=1-.53*sortie}
   g.scale(L/32,L/32);g.translate(-3,top?-7:2);pupeEau(g,0,true,top)}
  g.restore();
  if(sortie>0){
   const pt=repereEnvol(c,top);
   if(!top)zT(pt.z-c.z);
   g.translate(pt.x,pt.y);
   if(!top)g.rotate(-dir*(1-vol)*(lib?1.23:.48));
   const k=.22+.78*sortie;
   g.scale(k*sf,k*sf);g.translate(-c.x/sf,-c.y/sf);
   draw({...c,deploiement:aile,decollage:vol},alpha*Math.min(1,sortie*5),false)
  }
 }
 g.restore()
}
{const profil=drawProfile,dessus=drawCreature;
 const visible=c=>ANAT&&NAT()&&(nympheEau(c)||c.envol&&c.age<2.46);
 drawProfile=function(c,a,gris){
  if(!gris&&visible(c))return dessinerSortie(c,a,false,profil);
  profil(c,a,gris)
 };
 drawCreature=function(c,a,gris,preview){
  if(!gris&&!preview&&visible(c))return dessinerSortie(c,a,true,dessus);
  dessus(c,a,gris,preview)
 }
}
