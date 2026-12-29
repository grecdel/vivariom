// Comportements locaux du bac créatif. Les tâches ne sont ni des individus ni des objets de stock.
const nourrices=new WeakMap(),enTransit=new WeakMap(),ranges=new WeakSet(),attenteNid=new WeakMap();
function libereOeuf(q){
 nourrices.delete(q.c);enTransit.delete(q.e);q.c.path=null;q.c.v=0
}
function couvain(c,dt){
 const col=c.col;
 let q=nourrices.get(c);
 if(q&&(c.dead||c.malade||c.energy<22||c.load||c.feuille||c.lure||c.state!=='idle'||col!==q.col||col.dead||!col.eggs.includes(q.e)||q.e.dead||
         !walkK(q.but)||WET[q.but]>.8||!col.chamber.has(q.but)||(c.path?.length&&!walkK(c.path[0])))){
  libereOeuf(q);return false
 }
 if(!q){
  if(!col||col.dead||!col.eggs.length||col.chamber.size<2||c.state!=='idle'||c.bebe||c.malade||
     c.load||c.feuille||c.coupe||c.digging||c.lure||c.path?.length||c.energy<28||c.k==null||
     (attenteNid.get(c)||0)>simT)return false;
  attenteNid.set(c,simT+.65);
  for(const e of col.eggs){
   const owner=enTransit.get(e);
   if(owner&&(owner.c.dead||!creatures.includes(owner.c)))libereOeuf(owner);
   if(e.dead||e.t<.15||e.t>7||enTransit.has(e)||ranges.has(e)||!walkK(e.k))continue;
   const approche=bfs(c.k,k=>k===e.k,900);
   if(!approche||approche.length>23)continue;
   const [x,y]=cxy(e.k);
   let best=0,but;
   for(const k of col.chamber){
    if(k==null||k===e.k||!walkK(k)||WET[k]>.8||col.eggs.some(a=>a.k===k||enTransit.get(a)?.but===k))continue;
    const [u,v]=cxy(k),d=Math.hypot(u-x,v-y);
    if(d<6||d>42||Math.abs(WET[k]-.48)>Math.abs(WET[e.k]-.48)+.12)continue;
    const score=Math.min(d,24)-Math.abs(WET[k]-.48)*9;
    if(score>best){best=score;but=k}
   }
   if(but==null)continue;
   const route=bfs(e.k,k=>k===but,900);
   if(!route||route.length<2||e.t+(approche.length+route.length)*CS*1.6/c.sp.spd+1.6>=10)continue;
   q={e,c,col,but,route,phase:'approche',t:0};
   const prev=approche.at(-2)??c.k;
   q.prise=approche.length&&Math.abs(prev-e.k)===1?prev:e.k;
   c.path=q.prise===e.k?approche:approche.slice(0,-1);
   nourrices.set(c,q);enTransit.set(e,q);break
  }
  if(!q)return false
 }
 if(c.path?.length){
  stepPath(c,dt,q.phase==='approche'?.85:.58);
  if(q.phase==='transport')q.e.k=c.k;
  return true
 }
 c.v=0;q.t+=dt;
 if(q.phase==='approche'){
  if(c.k!==q.prise){libereOeuf(q);return false}
  const dx=cxy(q.prise===q.e.k?q.route[0]:q.e.k)[0]-c.x;
  if(dx)c.ang=dx<0?Math.PI:0;
  if(q.t>.38){q.phase='transport';q.t=0;c.path=(q.prise===q.e.k?[]:[q.e.k]).concat(q.route.slice(0,-1))}
 }else{
  const [x,y]=cxy(q.but);
  if(Math.hypot(x-c.x,y-c.y)>CS*1.5){libereOeuf(q);return false}
  q.phase='depot';if(Math.abs(x-c.x)>.1)c.ang=x<c.x?Math.PI:0;
  if(q.t>.38){q.e.k=q.but;ranges.add(q.e);libereOeuf(q)}
 }
 return true
}
function porteOeuf(e){
 const q=enTransit.get(e);
 return !!q&&!q.c.dead&&(q.phase!=='approche'||q.t>0)&&!e.dead
}
function oeufPorte(g,c,top){
 const q=nourrices.get(top?sourceDos.get(c):c);
 if(!q||!porteOeuf(q.e))return;
 const u=realLen(c)*ech(c)/10;
 g.save();g.translate(c.x,c.y);
 if(top)g.rotate(DAXE(c));
 else{g.translate(0,CS/2-u*1.25);g.scale(Math.cos(c.ang)<0?-1:1,1)}
 let x=u*(top?2.45:5.15),y=0;
 if(!top&&q.phase==='approche'){
  const [tx,ty]=cxy(q.e.k),r=clamp(1-q.t/.38,0,1);
  x+=(Math.abs(tx-c.x)-x)*r;y=(ty+.4-c.y-CS/2+u*1.25)*r
 }
 if(!top&&q.phase==='depot'){
  const [tx,ty]=cxy(q.but),r=clamp(q.t/.38,0,1);
  x+=(Math.abs(tx-c.x)-x)*r;y=(ty+.4-c.y-CS/2+u*1.25)*r
 }
 g.translate(x,y);g.rotate(-.16+.1*Math.sin(c.walkPh||0));
 g.fillStyle='#956a42';g.beginPath();g.ellipse(0,0,1.05,.72,0,0,TAU);g.fill();
 g.fillStyle='#fff4d8';g.beginPath();g.ellipse(0,-.04,.91,.58,0,0,TAU);g.fill();
 g.fillStyle='#fff';g.fillRect(-.46,-.38,.57,.19);g.restore()
}

// Une rencontre est temporaire. Pas de sexe persistant, de ponte provoquée ou de bonus.
const RITES=new Map([
 // Code, distance entre acteurs (longueurs du corps), durée du geste, libellé de la fiche en jeu.
 ['araignee:sauteuse',['zebre',1.85,3.8,'Zigzags et pattes avant levées']],
 ['araignee:loup',['palpes',1.95,4,'Pas courts et palpes alternés']],
 ['mouche:drosophile',['aile',1.1,3.4,'Approche et vibration d’une aile']],
 ['papillon',['tambour',.61,3.5,'Tapote les ailes arrière avec ses antennes']],
 ['scorpion',['pinces',1.19,4.2,'Promenade à deux, pinces jointes']],
 ['grillon',['appel',1.28,2.4,'Rapprochement au chant du grillon']],
 ['escargot',['levres',.84,4.1,'Contact des têtes et des lèvres']],
 ['gendarme',['reconnait',1.18,2.7,'Reconnaissance avec les antennes']],
 ['cloporte',['palpe',1.02,3.2,'Explore la carapace avec ses antennes']],
 ['cloporte:boule',['palpe',1.02,3.2,'Explore la carapace avec ses antennes']],
 ['coccinelle',['observe',1.06,2.7,'Approche, arrêt et examen']],
 ['coccinelle:asiatique',['distance',1.31,2.5,'Observation à distance']]
]);
const rencontres=new WeakMap(),reposDuo=new WeakMap(),prochainDuo=new WeakMap();
const identiteRite=c=>c.sp.vid||c.sp.id;
function duo(c){return rencontres.get(sourceDos.get(c)||c)}
function geste(c,code){
 const d=duo(c);
 return d&&d.code===code&&d.a===(sourceDos.get(c)||c)&&d.t>=0?d:null
}
function disponible(c){
 return !c.dead&&!c.bebe&&!c.vieux&&!c.malade&&!c.stade&&!c.leap&&!c.frappe&&!c.load&&!c.dos&&
  !c.lure&&!c.envol&&!c.attire&&!c.prey&&!c.mare&&!c.essaim&&c.energy>38&&c.age>=(c.sp.w?1:4)&&
  (c.state==='idle'||(c.sp.id==='scorpion'&&['rode','repos'].includes(c.state)&&!(c.cd>3)))&&(!c.fly||['papillon','mouche','coccinelle'].includes(c.sp.id))&&
  (c.sp.id!=='araignee'||(!sacOf(c)&&!surMere(c)&&!creatures.some(o=>surMere(o)?.mere===c)))
}
function solRite(x){return surfY(Math.floor(x/CS))-CS/2}
function terrainLibre(a,b,L){
 const vol=a.fly||b.fly;
 if(Math.abs(a.z-b.z)>Math.max(vol?24:9,L*.5)||Math.abs(a.y-b.y)>(vol?17:Math.max(3,L*.25)))return false;
 for(const c of [a,b]){
  const h=solRite(c.x)-c.y;
  if(h<-.5||h>(c.fly?48:1.6))return false
 }
 const start=Math.floor(Math.min(a.x,b.x)/CS),end=Math.floor(Math.max(a.x,b.x)/CS);
 for(let i=start;i<=end;i++){
  if(i<1||i>=COLS-1||Math.abs(SURF[i]-SURF[start])>(L>50?3:1)||!walk(i,SURF[i]-1))return false
 }
 return true
}
function finDuo(d){
 for(const c of [d.a,d.b]){
  rencontres.delete(c);reposDuo.set(c,simT+28);c.v=0;
  if(c.sp.id==='grillon')c.chante=false
 }
}
function avanceDuo(d,dt){
 const {a,b,L,code,dir}=d;
 if(!disponible(a)||!disponible(b)||!creatures.includes(a)||!creatures.includes(b)||!terrainLibre(a,b,L)||
    (code==='appel'&&isDay())||d.t>d.duree||simT>d.limite){finDuo(d);return}
 const t=Math.max(d.t,0),face=code!=='aile'&&code!=='tambour'&&code!=='palpe';
 const dx=Math.abs(b.x-a.x),gap=d.ecart*L;
 let step=Math.min(Math.max(0,dx-gap),dt*Math.min(Math.max(4,L*.64),a.sp.spd||10));
 if(code==='palpes'&&Math.sin((simT-d.debut)*11)<0)step=0;
 if(code==='observe'&&simT-d.debut>.35&&simT-d.debut<1)step=0;
 if(code==='distance'&&simT-d.debut<.65)step=0;
 if(code==='appel'&&simT-d.debut<.42)step=0;
 if(code==='levres')step=Math.min(step,2*dt*a.sp.spd);
 let da=step,db=0;
 if(code==='appel'){da=0;db=-step}
 if(code==='levres'||code==='pinces'){da=step/2;db=-step/2}
 if(code==='pinces'&&d.t>=0)da=db=-L*.095*Math.sin(Math.PI*2*t/d.duree)*dt;
 if(code==='levres'&&d.t>=0){da=L*.022*Math.sin(t*5)*dt;db=-da}
 for(const [c,m,dd] of [[a,dir,da],[b,face?-dir:dir,db]]){
  const nx=c.x+dd*dir;
  if(nx<CS||nx>WW-CS||Math.abs(solRite(nx)-solRite(c.x))>CS){finDuo(d);return}
  c.ang+=clamp(angDiff(c.ang,m<0?Math.PI:0),-dt*7,dt*7);
  c.v=Math.abs(dd)/dt;c.x=nx;
  c.y+=clamp(solRite(nx)-c.y,-18*dt,18*dt);
  if(Math.abs(solRite(nx)-c.y)<.2){c.k=cellOf(c.x,c.y);c.fly=false}
  const zig=code==='zebre'&&c===a?L*.45*Math.sin((simT-d.debut)*6):0;
  c.z+=clamp(d.z+zig-c.z,-18*dt,18*dt);c.tz=c.z;
  if(code==='appel')c.chante=c===a
 }
 if(d.t<0){
  if(Math.abs(dx-gap)<.18&&Math.abs(a.z-b.z)<(code==='zebre'?L:1)&&!a.fly&&!b.fly)d.t=0
 }else d.t+=dt
}
function rencontresTick(dt){
 if(!lvl.sandbox)return;
 const check=(prochainDuo.get(T)??0)<=simT;
 if(check)prochainDuo.set(T,simT+.45);
 for(const c of creatures){
  const d=rencontres.get(c);
  if(d){if(c===d.a||!creatures.includes(d.a))avanceDuo(d,dt);continue}
  if(!check||!RITES.has(identiteRite(c))||!disponible(c)||(reposDuo.get(c)||0)>simT)continue;
  const [code,ecart,duree,nom]=RITES.get(identiteRite(c));
  if(code==='appel'&&(!c.chante||isDay()))continue;
  const L=realLen(c);
  for(const o of creatures){
   if(o===c||identiteRite(o)!==identiteRite(c)||rencontres.has(o)||(reposDuo.get(o)||0)>simT||!disponible(o))continue;
   const dist=Math.abs(o.x-c.x);
   if(dist<L*ecart||dist>L*ecart+Math.max(14,L*1.6)||!terrainLibre(c,o,L))continue;
   const pair={a:c,b:o,code,nom,ecart,duree,t:-1,L,dir:Math.sign(o.x-c.x),z:(c.z+o.z)/2,debut:simT,limite:simT+10+duree};
   c.path=o.path=null;rencontres.set(c,pair);rencontres.set(o,pair);break
  }
 }
}
{const avant=mission;mission=function(c){
 const d=duo(c),q=nourrices.get(c);
 if(d)return d.nom;
 if(q)return q.phase==='approche'?'Rejoint le couvain':q.phase==='depot'?'Dépose un œuf':'Transporte un œuf dans le nid';
 return avant(c)
}}
