// Aucun tirage, déplacement ou changement de cible. Le chasseur annonce uniquement
// la cible retenue par uLibellule et la capture validée par le moteur.
const approcheVol=new WeakMap();
function volNaturel(proxy){
 const c=sourceDos.get(proxy)||proxy;
 if(!c.fly||c.dead||c.state==='caught'||c.lure||c.envol&&c.age<2.46)return null;
 if(c.sp.id==='papillon'){
  const p=c.fl;
  if(c.state!=='sip'||!p?.alive||!p.fl.open||p.fl.nectar<1||c.t<=0)return null;
  const r=clamp(Math.min((2-c.t)/.34,c.t/.30),0,1);
  return {type:'nectar',p,ouverture:r*r*(3-2*r)}
 }
 const q=approcheVol.get(c);
 if(!q)return null;
 const t=c.age-q.age;
 if(q.cible){
  const o=q.cible;
  if(t>1e-6||o.dead||!(o.fly||o.vol)||o.state==='caught')return null;
  const r=clamp((39-dist3(c,o))/31,0,1);
  return r>0?{type:'approche',ouverture:r*r*(3-2*r),ferme:0}:null
 }
 if(t<0||t>=.45)return null;
 const r=clamp((.45-t)/.30,0,1);
 return {type:'prise',ouverture:r*r*(3-2*r),ferme:clamp(t/.085,0,1)}
}
// Panier de trois paires de pattes sous le thorax. L’ancre du monde reste
// au centre de la saisie. Le corps se cabre dans le dessin uniquement.
function panierVol(v,u,dos){
 const r=v.ouverture,f=v.ferme;
 const mix=(a,b)=>a+(b-a)*r;
 const g=ctx;g.save();g.globalAlpha*=Math.min(1,4*r);g.scale(u,u);
 for(const s of [-1,1])for(let j=0;j<3;j++){
  const base=(dos?1.05:2.46)-j*.43;
  const x=dos?2.85:2.38;
  const genou=base+mix(-.7,(1-j)*.82+.34);
  const pointe=mix(base-.35,x+(1-j)*(.97-.69*f)+.65*f);
  const h=dos?s:1,ecart=dos?0:(s<0?-.23:0);
  const segment=[[base,h*.45],[genou,ecart+h*mix(.98,1.88-j*.07)],
    [pointe,ecart+h*mix(.75,dos?1.35-1.1*f:2.22-.98*f)],
    [pointe+(j-1)*.32,ecart+h*mix(.68,dos?1.04-.94*f:2.17-.99*f)]];
  // De dessus, recourber les tarses antérieurs vers le centre du panier
  // déjà ouvert. La fermeture de la prise garde son horloge indépendante.
  if(dos&&j===0){
   const crochet=r*r*(1-f);
   segment[3][0]-=.12*crochet;
   segment[3][1]-=h*.76*crochet
  }
  trait(segment,'#101c22',.24);trait(segment,s<0&&!dos?'#7d8c77':'#d9be80',.108)
 }
 g.restore()
}
function coeurFleur(p,dos){
 const x=p.col*CS+CS/2,y=Y0+(p.base+1)*CS;
 if(p.kind==='fleur'&&VEG==='organique'){
  const [a,b]=tigeXY(p,x,y,(p.h-1)*CS,Math.sin(simT*1.3+p.col)*3,1);
  return [a,dos?-zOfPlant(p):b-2]
 }
 return [x,dos?-zOfPlant(p):flowerPos(p)[1]]
}
function trompeVol(c,v,u,dos){
 const g=ctx,r=v.ouverture,[x,y]=coeurFleur(v.p,dos),m=Math.cos(c.ang)<0?-1:1;
 const a=dos?DAXE(c):0,dx=x-c.x,dy=y-c.y;
 const tx=(dos?Math.cos(a)*dx+Math.sin(a)*dy:m*dx)/u;
 const ty=(dos?Math.cos(a)*dy-Math.sin(a)*dx:dy)/u;
 g.save();
 if(!dos){g.translate(c.x,c.y);g.scale(m,1)}
 g.scale(u,u);g.globalAlpha*=Math.min(1,5*r);
 const hx=dos?1.26:1.52,hy=dos?0:.04;
 // Les quatre pattes de marche des Nymphalidés prennent appui.
 for(const s of [-1,1])for(let j=0;j<2;j++){
  const pos=[[.6-j*.65,dos?s*.27:.25],[.95-j*1.1,dos?s:1.25],[r*tx*.82+.55-j*.98,dos?r*ty*.8+s*.95:r*ty*.79+.36+s*.14]];
  trait(pos,'#1c1411',.19);trait(pos,'#b08959',.07)
 }
 const ex=hx+.5*(1-r)+(tx-hx)*r,ey=hy+.46*(1-r)+(ty-hy)*r;
 g.beginPath();g.moveTo(hx,hy);g.bezierCurveTo(hx+1,hy+.08,ex+.88*(1-r)+.54,ey-.6*r+.86*(1-r),ex,ey);
 for(const [col,w] of [['#211611',.24],['#ffe299',.103]]){g.strokeStyle=col;g.lineWidth=w;g.stroke()}
 g.restore()
}
