;(()=>{
const dial=(c,t,h)=>{
 const g=c.getContext('2d'),S=c.width;
 g.setTransform(S/320,0,0,S/320,S/2,S/2);
 const PI=Math.PI;
 function circle(x,y,r,color){g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=color;g.fill()}
 function arc(x,y,r,a,b,w,col){g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
 function line(x,y,u,v,w,col){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
 function text(str,x,y,size,col='#253933',font='Georgia'){g.font='bold '+size+'px '+font;g.textBaseline='middle';g.textAlign='center';g.fillStyle=col;g.fillText(str,x,y)}
 function metal(r,palette){
  let k=g.createLinearGradient(-r*.7,-r*.8,r*.7,r*.8);
  palette.forEach((col,i)=>k.addColorStop(i/(palette.length-1),col));circle(0,0,r,k)
 }
 circle(0,0,160,'#181910');
 metal(158,['#635036','#ffefb9','#b78542','#fae5b6','#7d5627','#412a18','#edcc7e']);
 metal(151,['#e6c797','#826844','#b69254','#563f2b','#fce5a9']);
 circle(0,0,144,'#352d21');
 let bg=g.createRadialGradient(-34,-44,4,0,0,145);
 bg.addColorStop(0,'#fffdf1');bg.addColorStop(.84,'#f2e6c1');bg.addColorStop(.96,'#d5be91');bg.addColorStop(1,'#837350');circle(0,0,141,bg);
 arc(0,0,131,0,2*PI,1,'#826c4e');
 const red='#ac4527',blue='#156574';
 function scale(val,max,step,sign,col){
  const cy=sign*12,start=(sign>0?1.13:.87)*PI,sweep=sign*.74*PI;
  const at=v=>start+sweep*v/max;
  arc(0,cy,126,Math.min(start,start+sweep),Math.max(start,start+sweep),4,col);
  const n=max/step;
  for(let i=0;i<=n;i++){
   const a=at(i*step),cs=Math.cos(a),sn=Math.sin(a),maj=i%10===0,med=i%5===0,r=maj?102:med?108:114;
   line(cs*121,cy+sn*121,cs*r,cy+sn*r,maj?2.8:med?1.7:1,'#302f24');
   if(maj)text(i*step,cs*88,cy+sn*88,16,'#2f332b','sans-serif')
  }
  const a=at(Math.max(0,Math.min(max,val)));
  g.save();g.translate(0,cy);g.rotate(a);
  g.shadowColor='#352d1e60';g.shadowBlur=5;g.shadowOffsetY=2;
  g.beginPath();g.moveTo(-18,-3.5);g.lineTo(-2,-4.5);g.lineTo(119,0);g.lineTo(-2,4.5);g.lineTo(-18,3.5);g.closePath();g.fillStyle=col;g.fill();
  g.restore()
 }
 // Upper scale, 0–50 °C. Lower scale, 0–100 percent of surface wetness.
 scale(t,50,1,1,red);scale(h,100,2,-1,blue);
 for(let n of [-1,1]){
  circle(0,n*12,8,'#493523');circle(0,n*12,5,'#d3aa5f');circle(-1,n*12-1,2,'#ffefbf')
  circle(n*120,0,5,'#67553b');circle(n*120,0,4,'#ba9e61');line(n*120-2,-2,n*120+2,2,1.4,'#664f34')
 }
 text('°C',49,-10,20,red,'sans-serif');text('%',-49,10,19,blue,'sans-serif');
 text('AIR',-47,-8,10,red,'sans-serif');text('SOL',49,10,10,blue,'sans-serif');
 arc(0,0,148,3.43,4.65,1.8,'#fff5bf');arc(0,0,153,0,.86,1,'#e3c88b');
};
const meter=$('glassTemp');meter.innerHTML='<canvas width="320" height="320"></canvas><b hidden></b>';meter.setAttribute('aria-label','Température et humidité du sol');
meter.onclick=()=>{
 openedThermo=true;
 showSheet('<p class="kicker">MESURES DU BAC</p><h2>Thermo-hygromètre</h2><canvas width="800" height="800" id="grand"></canvas><div class="lectures"><div>Air <strong id="deg"></strong></div><div>Sol en surface <strong id="perc"></strong></div></div><p id="avis"></p>');refresh()
};
let cache='';
function refresh(){
 if(state!=='play'||!lvl)return;
 const t=temp(),h=surfWet()*100,key=t.toFixed(2)+'/'+h.toFixed(2);
 if(key!==cache){cache=key;dial(meter.firstElementChild,t,h)}
 if(sheet.open&&$('grand')){
  dial($('grand'),t,h);
  $('deg').textContent=fr1(t)+' °C';$('perc').textContent=Math.round(h)+' %';
  $('avis').textContent=h<25?'Le sol sèche. Utilise Brume pour l’humidifier.':h>80?'La surface est très humide. Attends avant de brumiser.':'L’aiguille bleue indique l’eau en surface du sol. Elle monte quand le sol absorbe la brume.'
 }
}
setInterval(refresh,140);
})();
;(()=>{
const marks={
 hand:[['#f7d495','M7 4h2v7h1V2h2v9h1V3h2v8h1V5h2v7h2v6h-2v2h-2v2H9v-2H7v-2H5v-3H3v-4h2v2h2z'],['#bc7c43','M7 14h2v2H7zm2 2h2v2H9zm2 3h5v2h-5z'],['#fff4c9','M10 12h6v2h-6z']],
 plant:[['#ecad6a','M5 15h14v3h-2v4H7v-4H5z'],['#915734','M7 18h10v1H7z'],['#9cc853','M11 9h2v6h-2zM3 5h5v2h2v2h1v3H6v-2H4V8H3z'],['#d0eb81','M13 6h2V4h3V2h4v5h-2v2h-3v1h-4z'],['#ffd89b','M5 15h8v2H5z']],
 mist:[['#a8e0e5','M3 12h3V9h2V6h4V3h5v3h3v2h2v5H3z'],['#e4faf4','M7 9h3V7h3V5h3v2h-2v2h-3v2H7z'],['#65bde1','M6 15h2v3H7v2H4v-3h2zm6-1h2v4h-3v-2h1zm6 2h2v4h-3v-2h1z']],
 tools:[['#f4d7a6','M8 3h8v2h2v3h-3V6H9v2H6V5h2z'],['#d78d59','M2 8h20v12H2z'],['#fabe74','M2 8h20v4H2z'],['#5c402e','M2 12h20v2H2z'],['#ffe8ac','M10 11h4v5h-4z']],
 book:[['#d4914a','M4 2h16v20H4z'],['#ffe3a3','M8 3h11v17H8z'],['#a86941','M2 5h4v2H2zm0 6h4v2H2zm0 6h4v2H2z'],['#507342','M10 12h2v-2h2V8h3v4h-2v2h-3v2h-2z'],['#ce5b35','M14 18h3v5h-3z']],
 side:[['#c2e1ce','M2 5h20v14H2z'],['#233d35','M4 7h16v6H4z'],['#d9a26b','M4 15h16v2H4z']],
 ens:[['#b6e1cb','M2 7h4V5h4V3h5v2h4v2h3v10h-4v2h-4v2h-4v-2H6v-2H2z'],['#427567','M4 10h4v2h3v6H8v-2H4z'],['#976437','M13 12h4v-2h3v6h-4v2h-3z'],['#d8a05b','M7 7h10v2H7z']],
 top:[['#b6e1cb','M3 3h18v18H3z'],['#315e50','M5 5h14v14H5z'],['#ebc082','M7 8h4v4H7zm6 5h4v4h-4z']],
 fit:[['#e7d8ac','M3 3h7v2H5v5H3zm11 0h7v7h-2V5h-5zM3 14h2v5h5v2H3zm16 0h2v7h-7v-2h5zM9 9h6v6H9z']]
};
const art=k=>'<svg width="24" height="24" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">'+marks[k].map(([fill,d])=>'<path fill="'+fill+'" d="'+d+'"/>').join('')+'</svg>';
const hud=document.createElement('div');hud.id='observatoire';
const rack=document.createElement('nav');rack.id='rack';
const action=(id,k,n)=>'<button id="'+id+'">'+art(k)+'<span>'+n+'</span></button>';
rack.innerHTML=action('moveP','hand','Déplacer')+action('seedP','plant','Planter')+action('rainP','mist','Brume')+action('toolsP','tools','Outils')+action('bookP','book','Carnet');
const cam=$('viewsw');
for(const e of cam.children)e.innerHTML=art(e.dataset.v)+({side:'Côté',ens:'3/4',top:'Dessus'}[e.dataset.v]);
const fit=document.createElement('button');fit.id='fitP';fit.innerHTML=art('fit');fit.setAttribute('aria-label','Recentrer');fit.onclick=()=>$('zens').click();
glass.append(hud,rack,fit);
$('moveP').onclick=()=>{tool=null;closeDrawer();renderBar();say('Glisse le doigt pour déplacer la vue.')};
$('rainP').onclick=()=>$('fog').click();
$('bookP').onclick=()=>$('mission').click();
$('toolsP').onclick=()=>$('pal').querySelector('.viv-open')?.click();
$('seedP').onclick=()=>{const b=$('pal').querySelector('[data-id^="plante"]');if(b&&tool!==b.dataset.id)b.click();closeDrawer()};
const ui=()=>{
 if(state!=='play'||!lvl)return;
 const active=document.body.classList.contains('viv-compact')&&!lvl.sandbox&&lvlIdx===2;
 document.body.classList.toggle('petit',active);
 if(!active)return;
 const n=counts();
 const message=tool==='abeille'?'Abeille sélectionnée · touche le bac':tool==='plante'?'Planter · touche une zone libre':!tool?'Déplacer · glisse un doigt':nameOf(tool);
 const info='<div><small>JARDIN　/　03</small><strong>Pollinisation</strong><time>'+fmt(goalT)+' / '+fmt(lvl.goal.t)+'</time></div><p>'+n.plante+'/7 plantes　·　'+(n.abeille||0)+' abeille'+(n.abeille>1?'s':'')+'　·　'+(n.cloporte||0)+' cloporte'+(n.cloporte>1?'s':'')+'　·　'+(n.lombric||0)+' lombric'+(n.lombric>1?'s':'')+'</p><div class="born">Naissances attendues　'+especesNaiss().filter(k=>(NAISSP[k]||0)<DIFFS[DIFF].naiss).length+' espèces</div><label>'+message+'</label>';
 if(hud.innerHTML!==info)hud.innerHTML=info;
 for(const [id,on] of [['moveP',!tool],['seedP',tool==='plante'],['rainP',clouds.length>0],['toolsP',!!drawer]])$(id).classList.toggle('current',!!on);
};
setInterval(ui,130);
})();
