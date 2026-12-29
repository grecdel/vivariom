// Étude locale : calques tirés de la première pose des deux propositions.
// Repères en pixels dans les images 420 × 330. Les pivots restent attachés au corps.
const artEtude={};
function chargerEtude(id,src){
 const im=new Image();im.src=src;
 return im.decode().then(()=>{
  const c=document.createElement('canvas');c.width=420;c.height=330;
  const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
  const data=g.getImageData(0,0,420,330),D=data.data;
  for(let i=0;i<D.length;i+=4){
   const d=Math.hypot(D[i]-35,D[i+1]-45,D[i+2]-37);
   D[i+3]=d<18?0:255
  }
  g.putImageData(data,0,0);
  function cut(coords){
   const canvas=document.createElement('canvas');canvas.width=420;canvas.height=330;
   const q=canvas.getContext('2d');q.beginPath();
   for(let j=0;j<coords.length;j+=2)q.lineTo(coords[j],coords[j+1]);
   q.closePath();q.clip();q.drawImage(c,0,0);return canvas
  }
  artEtude[id]=id==='abeille'?{
   corps:cut([90,250,90,160,183,132,193,133,215,149,239,152,240,130,275,124,300,162,304,188,311,293,189,295,150,288]),
   aile:cut([150,0,221,0,236,91,239,152,215,152,191,132,154,123]),
   loin:cut([222,0,290,0,270,121,241,144,237,144,235,88]),
   ant:cut([298,164,296,120,367,120,367,182,299,178])
  }:{
   corps:cut([47,148,124,148,132,150,158,147,178,152,257,148,282,138,300,128,315,130,323,149,279,156,262,164,50,165]),
   legs:[cut([50,225,55,202,105,161,130,162,85,227]),cut([119,150,143,110,158,110,188,153,166,150]),cut([99,281,85,260,130,193,179,155,192,160,141,210,120,281]),cut([218,161,237,162,263,202,237,260,207,261]),cut([272,152,294,152,363,179,370,260,342,262,327,192,277,173]),cut([273,145,287,117,295,134,295,145])],
   ant:cut([312,136,319,66,406,66,405,130,320,142])
  }
 })
}
// État strictement visuel. Projection du demi-tour autour du centre de l'animal.
const turns=new WeakMap();
function profileArt(g,c,x,y,L,t,alpha=1){
 const id=c.sp.id,A=artEtude[id],bee=id==='abeille';
 if(!A)return false;
 let r=turns.get(c),dir=Math.cos(c.ang)>=0?1:-1;
 if(!r||r.t>t||t-r.t>.45)r={x:c.x,t,dir,a:dir};
 const dx=c.x-r.x,dt=t-r.t;
 if(Math.abs(dx)>1e-5)r.dir=Math.sign(dx);
 else if(dt>.001&&c.v>.5&&Math.abs(Math.cos(c.ang))>.15)r.dir=dir;
 // Demi-tour symétrique en 1/6 s, sans inertie après le changement de cap.
 const delta=r.dir-r.a;r.a+=Math.sign(delta)*Math.min(Math.abs(delta),dt*12);
 r.x=c.x;r.t=t;turns.set(c,r);
 const k=L/(bee?195:265),yaw=Math.sin(Math.PI*r.a/2);
 g.save();g.globalAlpha*=alpha;g.translate(x,y);
 g.rotate((1-Math.abs(yaw))*.14*r.dir);
 g.scale((yaw<0?-1:1)*Math.max(.19,Math.abs(yaw))*k,k);
 g.translate(bee?-207:-190,bee?-185:-157);
 g.imageSmoothingEnabled=k<.77;
 function rotate(im,x,y,a){g.save();g.translate(x,y);g.rotate(a);g.drawImage(im,-x,-y);g.restore()}
 const wag=Math.sin(t*5+c.phase*7)*.15;
 if(bee){
  const a=c.fly?Math.sin(t*60)*.6-.4:-1.12;
  rotate(A.loin,243,140,a*.85);g.drawImage(A.corps,0,0);
  rotate(A.aile,230,148,a);rotate(A.ant,298,170,wag)
 }else{
  function leg(im,i,far,x,y,u,v,X,Y){
   const phase=(c.walkPh||0)*TAU*.5+i*Math.PI+(far?Math.PI:0);
   const amount=Math.min(1,c.v/.5),d=amount*Math.sin(phase)*18.55,h=amount*Math.max(0,Math.cos(phase))*13.25;
   // Segments d'origine découpés au genou et rattachés au même pivot.
   const a=u+d*.45,b=v-h*.35;
   function piece(p,q,j,l,P,Q,J,K,top){
    g.save();g.translate(P,Q);
    g.rotate(Math.atan2(K-Q,J-P)-Math.atan2(l-q,j-p));
    const z=Math.hypot(J-P,K-Q)/Math.hypot(j-p,l-q);
    g.scale(z,z);g.translate(-p,-q);g.beginPath();
    if(top)g.rect(0,0,420,v+2);else g.rect(0,v-2,420,330-v+2);
    g.clip();g.drawImage(im,0,0);g.restore()
   }
   piece(x,y,u,v,x,y,a,b,true);piece(u,v,X,Y,a,b,X+d,Y-h,false)
  }
  const legs=A.legs;
  rotate(legs[1],176,155,.11*Math.sin(c.walkPh*TAU*.5||0));
  rotate(legs[5],281,143,.1*Math.sin(c.walkPh*TAU*.5||0));
  leg(legs[0],2,true,112,161,92,184,69,215);
  g.drawImage(A.corps,0,0);
  leg(legs[2],2,false,184,157,134,203,110,271);
  leg(legs[3],1,false,230,159,247,204,223,250);
  leg(legs[4],0,false,281,151,339,180,354,250);
  rotate(A.ant,316,137,wag)
 }
 g.restore();return true
}
