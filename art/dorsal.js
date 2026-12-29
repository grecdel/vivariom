// Dorsal reconstruction from the right-hand artwork. The original is a side view.
// Pixel samples preserve the amber bands, eye highlights and translucent wing veins.
const beePlate=(()=>{
 let parts;
 const source=new Image();
 source.onload=()=>{
  const el=document.createElement('canvas');el.width=420;el.height=330;
  const c=el.getContext('2d');c.drawImage(source,0,0);const d=c.getImageData(0,0,420,330).data;
  function rgb(x,y,m=1){const k=(Math.round(y)*420+Math.round(x))*4,r=d[k],g=d[k+1],b=d[k+2];
   if(Math.hypot(r-35,g-45,b-37)<18)return null;
   return 'rgb('+[r,g,b].map(v=>Math.min(255,Math.round(v*m))).join(',')+')'
  }
  function draw(W,H,fn){let e=document.createElement('canvas');e.width=W;e.height=H;let g=e.getContext('2d');
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){const f=fn(x,y);if(f){g.fillStyle=f;g.fillRect(x,y,1,1)}}return e}
  const wing=draw(20,33,(x,y)=>{
   const sx=166+x*4,sy=18+y*4,v=rgb(sx,sy);
   if(!v||sx>212+.22*sy||sy>131&&sx<214||sx<179&&sy>110)return;
   const k=(sy*420+sx)*4;if(d[k+2]>d[k]+2||d[k+2]>145)return v;
  });
  const body=draw(55,23,(x,y)=>{
   const v=y-11,t=Math.abs(v),bright=1-.11*v/11;
   if(x<29){
    const a=x/28,r=9.6*Math.pow(Math.sin(Math.PI*a),.55)*(x<8?.88:1);
    if(t>r)return;
    if(t>r-1.1||x<3)return '#302325';
    const u=4*(x-14),n=3.9*v;
    return rgb(157+.83*u+.55*n,189-.55*u+.83*n,bright)||'#433432';
   }
  });
  const t=body.getContext('2d');
  const fur=draw(22,23,(x,y)=>{
    const a=Math.hypot((x-10.5)/10.6,(y-11)/10.9);
    if(a>1+((x+y)%3)*.027)return;
    return rgb(192+4*x,169+3.5*(y-11),1.03-(y-11)*.009)||'#754b29'
  });
  t.drawImage(fur,24,0);
  t.drawImage(draw(14,19,(x,y)=>{
    if(Math.hypot((x-6.2)/7.1,(y-9)/9.8)>1)return;
    if(y>5&&y<13&&x<11)return rgb(255+3*x,147+2*y)||'#9d632e';
    const r=Math.min(y,18-y);
    return rgb(259+x*3,162+5*r)||'#241e1e';
  }),41,2);
  parts={body,wing}
 };
 source.src='@@SOURCE@@';
 return (g,x,y,l,theta,time,phase,fly)=>{
  if(!parts)return;
  const flap=fly?Math.sin(time*60):-.94;
  g.save();g.translate(x,y);g.rotate(theta);g.scale(l/55,l/55);g.imageSmoothingEnabled=false;
  function stroke(points,col,w){
   g.fillStyle=col;
   for(let j=2;j<points.length;j+=2){
    let ax=points[j-2],ay=points[j-1],bx=points[j],by=points[j+1],n=Math.ceil(Math.max(Math.abs(bx-ax),Math.abs(by-ay)));
    for(let i=0;i<=n;i++)g.fillRect(Math.round(ax+(bx-ax)*i/n),Math.round(ay+(by-ay)*i/n),w,w)
   }
  }
  for(const sign of [-1,1]){
   g.save();g.scale(1,sign);
   for(let j=0;j<3;j++){
    const o=5-j*9,b=1.8*Math.sin(phase*6.28+j*3.14+sign);
    const line=[o+4,-5,o+5-j*5,-13,o+12-j*12+b,-17,o+14-j*14+b,-16];
    stroke(line,'#271f20',2);stroke(line.slice(0,6),'#9d6a3c',1);
   }
   stroke([21,-4,28,-7,31,-11,36,-12+Math.sin(phase*6.28)],'#342528',2);
   stroke([28,-7,31,-11,36,-12+Math.sin(phase*6.28)],'#d49957',1);g.restore()
  }
  g.drawImage(parts.body,-28,-11.5);
  for(const sign of [-1,1]){
   g.save();g.scale(1,sign);g.translate(6,-5);
   g.rotate((fly?-.11+.33*flap:-.91));
   g.scale(1,.83+.16*flap);g.globalAlpha*=.78;
   g.save();g.rotate(-.48);g.scale(.72,.76);g.drawImage(parts.wing,-14,-32);g.restore();
   g.globalAlpha=Math.min(1,g.globalAlpha*1.19);g.drawImage(parts.wing,-14,-32);g.restore()
  }
  g.restore()
 }
})();
