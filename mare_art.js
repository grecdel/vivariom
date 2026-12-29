// Planches plates locales. Le corps occupe 32 unités, hors pattes et antennes.
// Seuls le dessin et les pivots utilisent cette grille. Aucune écriture dans la simulation.
// Une capture confirmée déclenche une pose temporaire, sans cible supplémentaire.
// L’âge de l'acteur fige le geste en pause. Le proxy du dessus lit la même horloge.
const prisesMare=new WeakMap();
function notePriseMare(c){prisesMare.set(c,{age:c.age,mare:c.mare})}
function priseMare(proxy){
 const c=sourceDos.get(proxy)||proxy,q=prisesMare.get(c);
 if(!q||c.dead||c.state==='caught'||c.mare!==q.mare||!decos.includes(q.mare))return null;
 const t=(c.age-q.age)/(c.sp.id==='gerris'?.64:.30);
 return t>=0&&t<1?t:null
}
function silhouetteMare(c,alpha,top){
 const id=c.sp.id,g=ctx,k=realLen(c)*ech(c)/32;
 const ink='#1c2223',light='#f5e2ac',wave=Math.sin(simT*9+c.phase*3);
 g.save();g.globalAlpha*=alpha;
 if(top)g.scale(1/c.sp.sf,1/c.sp.sf);
 g.translate(c.x,c.y);
 if(top)g.rotate(c.ang);
 else g.scale(Math.cos(c.ang)<0?-1:1,1);
 g.scale(k,k);
 function box(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function limb(col,w,...points){
  g.strokeStyle=col;g.lineWidth=w;g.lineJoin='bevel';g.lineCap='square';
  g.beginPath();for(let i=0;i<points.length;i+=2)i?g.lineTo(points[i],points[i+1]):g.moveTo(points[i],points[i+1]);g.stroke()
 }
 function panel(x,y,w,h,base,rim){
  box(x+2,y,w-4,h,ink);box(x,y+2,w,h-4,ink);box(x+1,y+1,w-2,h-2,base);box(x+3,y+1,w-6,1,rim)
 }
 if(id==='larvemou'){
  // Tête vers le bas en coupe, siphon vers la surface. Pas de stade nymphal simulé.
  const flex=wave*Math.min(1,(c.swimV??c.v)/2);
  if(!top)g.rotate(.99+flex*.18);
  for(let j=0;j<7;j++){
   const x=-13+3*j,y=Math.sin(simT*10-j*.55)*flex*(7-j)*.48;
   if(!j){limb(ink,1.7,x,y,x-3,y-2,x-3,y-4);limb('#efcc87',1,x,y,x-4,y+1)}
   box(x-1,y-2,4,4,ink);box(x,y-1,3,2,'#dfb474');box(x,y-2,2,1,light)
  }
  panel(5,-4,7,8,'#ac794c','#f2d598');panel(11,-3,5,6,'#744f35',light);
  box(13,-2,2,2,ink);for(const s of [-1,1])limb('#f5dcaa',.85,15,s,18,s*2)
 }else if(id==='larvelib'){
  // Abdomen large et annelé, fourreaux alaires et masque déplié uniquement en cas de frappe.
  for(const s of [-1,1])for(let j=0;j<3;j++){
   const x=9-j*3,end=x+8-j*9,dy=top?s:1,b=wave*(j-1)*.6;
   const path=[x,dy*2,(x+end)*.5,dy*(top?7:3),end+b,dy*(top?10:7),end+b+2-j*2,dy*(top?10:7)];
   limb(ink,1.8,...path);limb('#c09554',.8,...path)
  }
  for(const s of [-1,0,1])limb('#392818',1.2,-12,0,-15,s*2);
  for(let j=0;j<6;j++){
   const x=-13+3*j,h=[2,3,4,5,5,5][j];
   box(x,-h,4,h*2,ink);box(x+1,-h+1,3,h*2-2,'#956f3a');
   box(x+1,-h+1,2,1,'#dbb877');box(x+1,h-2,3,1,'#674222')
  }
  panel(2,-5,9,10,'#69532e','#cab073');
  for(const s of top?[-1,1]:[-1]){limb('#44311e',4,6,s*2,-4,s*4);limb('#ac9457',2,6,s*2,-4,s*4)}
  panel(9,-5,7,10,'#956d39','#ebc280');
  for(const s of top?[-1,1]:[-1]){box(11,4*s-2,5,4,ink);box(12,4*s-1,3,2,'#697238');box(12,4*s-1,1,1,light)}
  const t=priseMare(c);
  if(t!==null){
   // Deux segments du masque, puis fermeture des palpes distaux et repli.
   const reach=Math.sin(Math.PI/2*Math.min(1,(t+.05)/.30,(1-t)/.54));
   const spread=1+2.8*Math.sin(Math.PI*clamp(t/.46,0,1));
   const mid=11+8*reach,end=15+11*reach,y=top?0:3,dy=top?0:4-3*reach;
   const bras=[12,y,mid,y+dy,end,y-1];
   limb(ink,3.5,...bras);limb('#daab63',1.9,...bras);
   for(const side of [-1,1]){
    const pince=[end-1,y-1,end+1,y-1+side*spread,end+3,y-1+side*(spread-.95)];
    limb(ink,1.9,...pince);limb(light,.88,...pince)
   }
  }
 }else if(id==='gerris'){
  if(!top)g.translate(0,-1/k);
  const t=priseMare(c);
  const close=t===null?0:Math.sin(Math.PI/2*Math.min(1,t/.27,(1-t)/.30));
  const sweep=Math.sin(simT*2+c.phase*7)*Math.min(1,(c.swimV??c.v)/12)*4;
  for(const s of [-1,1]){
   const dy=top?s:1,far=!top&&s<0;
   for(const [a,b,h] of [[7,17,9],[1,26+sweep,23],[-5,-30,21]]){
    const end=far?b*.76:b,foot=top?dy*h:0;
    if(a===7&&t!==null){
     // Seule la paire antérieure se referme. Les deux autres gardent leurs appuis.
     const l=top?1:far?.76:1;
     const path=[7,top?s:-3,8.84+close*4,top?s*(6.48-2*close):(far?-9:-6)+close*3,
       17*l+(13-17*l)*close,top?s*(9-8*close):close*(far?-1:1)];
     limb(ink,2,...path);limb(far?'#a77e56':'#ffe09b',.95,...path);
     continue
    }
    const path=[a,top?dy:-3,b*.52,top?dy*h*.72:far?-9:-6,end,foot];
    limb(ink,1.9,...path);limb(far?'#987353':'#dfb77a',.82,...path);
    if(!far&&h>10){box(end-3,foot,6,.9,'#c0ecec');box(end-1,foot+1,3,.6,'#6aa3b8')}
   }
  }
  if(close>0){
   const rostre=[15,top?0:-3,14,top?0:-2,15-2*close,top?0:-2+2*close];
   limb(ink,1.8,...rostre);limb('#fed79a',.75,...rostre)
  }
  if(!top)g.translate(0,-3);
  box(-16,-1,8,2,ink);box(-14,-2,22,4,ink);box(-14,-1,21,1,'#f8d190');
  panel(2,-3,10,6,'#714424','#fdce86');box(11,-2,5,4,ink);box(13,-2,2,1,light);
  for(const s of [-1,1])limb('#dfb77a',.9,15,0,19,s*2,23,s*3+wave*.45)
 }else{
  // Puceron vert de base, deux cornicules et abdomen piriforme sans étranglement.
  if(!top)g.translate(0,CS/2/k-11);
  for(const s of [-1,1])for(let j=0;j<3;j++){
   const x=9-6*j,y=top?s:1,dx=Math.sin(c.walkPh+j*3+s)*Math.min(1,c.v)*2;
   limb('#93a45c',1.5,x,1,x+4-4*j,y*7,x+7-7*j+dx,y*11)
  }
  for(const s of [-1,1])limb('#b6c868',1.6,-9,s*3,-15,top?s*10:-10+s*2);
  for(const [j,h] of [4,6,8,9,9,9,8,8,7,6].entries()){
   const x=-16+j*2;box(x,-h,2,2*h,ink);box(x,-h+1,2,h*2-2,'#86ac46');box(x,-h+1,2,1,'#c5de75')
  }
  box(-11,-5,6,2,'#d1e88b');
  box(-9,-6,17,12,'#8cb84a');box(1,-5,10,10,'#9ec651');box(9,-4,7,8,'#b3d565');
  for(const s of [-1,1]){
   const y=top?s:-1;box(13,2*y-1,2,2,ink);
   limb('#d3df97',1.1,14,0,19,y*5,23,y*(7+s*2)+wave*.45)
  }
 }
 g.restore()
}
for(const id of ['larvemou','larvelib','gerris'])DESSINS3[id]=(c,a)=>silhouetteMare(c,a,false);
{const dp=drawProfile,dt=drawCreature;
 const aphid=c=>c.sp.id==='puceron'&&!c.sp.vid&&!c.ailes&&!c.fly&&!c.malade&&!c.vieux;
 drawProfile=function(c,a,gray){
  if(ANAT&&NAT()&&!gray&&aphid(c))return silhouetteMare(c,a,false);
  dp(c,a,gray)
 };
 drawCreature=function(c,a,gray,preview){
  if(ANAT&&NAT()&&!gray&&!preview&&(aphid(c)||['gerris','larvemou','larvelib'].includes(c.sp.id)))return silhouetteMare(c,a,true);
  dt(c,a,gray,preview)
 }
}
