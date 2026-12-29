// ================= BAC À SABLE ET SALLE (lot 4) =================
// partager un vivarium par un code, modèles tout prêts, étiquettes de couleur, mode observation,
// le vivarium vit pendant ton absence, carnet daté, album photo, lumière de la salle selon l'heure.

// ---------- outils communs ----------
async function gz(obj,prefix){const raw=new TextEncoder().encode(JSON.stringify(obj));
  if(raw.byteLength>SAVE_MAX_BYTES)throw new Error('Ce vivarium est trop volumineux.');
  if(typeof CompressionStream==='function'){const buf=await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();return prefix+'1:'+b64enc(new Uint8Array(buf))}
  return prefix+'0:'+b64enc(raw)}
async function ungz(code,prefix){code=String(code||'');
  if(code.length>SAVE_MAX_TEXT)throw new Error('Code de vivarium trop volumineux.');
  code=code.replace(/\s+/g,'');const m=code.match(new RegExp('^'+prefix+'([01]):([A-Za-z0-9+/=]+)$'));if(!m)throw new Error(`Ce n'est pas un code de vivarium (il doit commencer par ${prefix}).`);
  let b;try{b=b64dec(m[2])}catch(e){throw new Error('Le code est abîmé : il manque peut-être un morceau.')}
  if(b.byteLength>SAVE_MAX_BYTES)throw new Error('Ce vivarium est trop volumineux.');
  if(m[1]==='1'){if(typeof DecompressionStream!=='function')throw new Error('Ce navigateur ne sait pas lire ce code : mets-le à jour.');try{b=await saveReadBounded(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip')))}catch(e){if(e.message.includes('volumineuse'))throw e;throw new Error('Le code est abîmé : il manque peut-être un morceau.')}}
  try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b))}catch(e){throw new Error('Le code est abîmé : il manque peut-être un morceau.')}}
function bacValidateGrid(value,expected,max,name){
  // Pas d'allocation de la taille annoncée par RLE : somme des plages vérifiée d'abord.
  if(typeof value!=='string'||value.length>Math.ceil(expected*2/3)*4+8)
    throw new Error('Grille de vivarium invalide : '+name);
  let bytes;try{bytes=b64dec(value[0]==='R'?value.slice(1):value)}catch(e){throw new Error('Grille de vivarium illisible : '+name)}
  let count=0;if(value[0]==='R'){
    if(bytes.length%2)throw new Error('Grille de vivarium tronquée : '+name);
    for(let i=0;i<bytes.length;i+=2){if(!bytes[i]||bytes[i+1]>max)throw new Error('Grille de vivarium invalide : '+name);count+=bytes[i];if(count>expected)throw new Error('Grille de vivarium trop grande : '+name)}
  }else{count=bytes.length;if(bytes.some(x=>x>max))throw new Error('Grille de vivarium invalide : '+name)}
  if(count!==expected)throw new Error('Dimensions de grille incompatibles : '+name)
}
function bacValidateState(S,F){
  const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  if(!obj(S)||S.v!==1)throw new Error('Version de vivarium inconnue.');
  const cols=Math.round(F.w/2.5),rows=Math.round(F.h/2.5),n=cols*rows;
  for(const [k,max] of [['T',6],['DUG',1],['NUT',255],['WET',255]])bacValidateGrid(S[k],n,max,k);
  const number=v=>typeof v==='number'&&Number.isFinite(v);
  const int=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;
  const index=k=>int(k,0,n-1),indexOrNull=k=>k==null||index(k);
  const list=(a,limit,check)=>Array.isArray(a)&&a.length<=limit&&a.every(check);
  const arr=(k,limit)=>{if(!list(S[k],limit,obj))throw new Error('Liste de vivarium invalide : '+k);return S[k]};
  const plants=arr('plants',2048),items=arr('items',8192),decos=arr('decos',2048),creatures=arr('creatures',2048),colonies=arr('colonies',256);
  if(plants.some(p=>!int(p.id,0,1e9)||!int(p.col,0,cols-1)||!int(p.base,0,rows-1)||!number(p.h)||p.h<0||p.h>rows*4||!obj(p.fl)))
    throw new Error('Plante invalide dans le vivarium.');
  if(items.some(p=>typeof p.type!=='string'||!number(p.x)||!number(p.y)||!number(p.age)||!number(p.val)||
    (p.i!=null&&!int(p.i,0,cols-1))||(p.k!=null&&!index(p.k))||
    (p.pi!=null&&!int(p.pi,-1,1e9))||(p.type==='oeuf'&&p.n!=null&&!int(p.n,1,100)))||
     decos.some(d=>!int(d.i,0,cols-1)||!number(d.w)||d.w<=0||d.w>cols*2||
        (d.type==='tronc'&&(!number(d.h)||d.h<=0||d.h>F.h*2)))||
     creatures.some(c=>typeof c.id!=='string'||!number(c.x)||!number(c.y)||!number(c.energy)||!int(c.col,-1,colonies.length-1)||
       (c.plan!=null&&!list(c.plan,n,indexOrNull))||(c.state==='found'&&(c.col<0||!list(c.plan,n,indexOrNull))))||
     colonies.some(c=>!int(c.i,0,cols-1)||!index(c.entr)||!number(c.food)||!indexOrNull(c.home)||
       !list(c.chamber,n,indexOrNull)||!list(c.cells,n*4,index)||!list(c.eggs,256,e=>obj(e)&&number(e.t)&&index(e.k))))
    throw new Error('Objet, créature ou colonie invalide dans le vivarium.');
  if(S.journal!=null&&!list(S.journal,80,e=>obj(e)&&number(e.t)&&typeof e.ic==='string'&&typeof e.txt==='string'))throw new Error('Journal du vivarium invalide.');
  // Borne aussi les structures imbriquées et les nombres utilisés par le moteur.
  let seen=0;function inspect(v,depth){if(++seen>300000||depth>32)throw new Error('Vivarium trop complexe.');
    if(typeof v==='number'&&(!Number.isFinite(v)||Math.abs(v)>1e12))throw new Error('Valeur de vivarium invalide.');
    if(v&&typeof v==='object')for(const [k,value] of Object.entries(v)){if(k==='__proto__'||k==='constructor'||k==='prototype')throw new Error('Structure de vivarium invalide.');inspect(value,depth+1)}}
  // Les dates du carnet sont des millisecondes depuis 1970, donc > 1e12 aujourd'hui.
  // Les borner séparément évite de refuser un carnet normal.
  for(const [k,value] of Object.entries(S))if(k!=='journal')inspect({[k]:value},0);else{
    for(const row of value||[]){const {d,...rest}=row;if(d!=null&&(!number(d)||Math.abs(d)>8.64e15))throw new Error('Date de journal invalide.');inspect(rest,1)}
  }
  return S
}
// Même contrat pour VIVB, VIVA et le bouton Reprendre. Un identifiant de
// variante inconnu ne doit jamais être rabattu sur l'espèce de base.
function validateResidents(S){
  const known=id=>typeof id==='string'&&(hasOwn(SPI,id)||hasOwn(VSP,id));
  const invalid=!familleValide(S)||S.creatures.some(c=>!known(c.id)||
    (hasOwn(c,'envol')&&(!['moustique','libellule'].includes(c.id)||!c.envol||
      !Number.isFinite(c.age)||c.age<0||c.age>=2.46||!['x','y','z'].every(k=>Number.isFinite(c.envol[k])&&Math.abs(c.envol[k])<10000)))||
    (hasOwn(c,'pond')&&(!AQUA.includes(c.id)||!Number.isInteger(c.pond)||S.decos[c.pond]?.type!=='mare'))||
    (c.state==='chrysalide'&&(c.id!=='chenille'||(hasOwn(c,'t')&&(!Number.isFinite(c.t)||c.t<0))))||
    (c.stade!=null&&(!hasOwn(CYCLE,baseOf(c.id))||!['larve','nymphe'].includes(c.stade)||!Number.isFinite(c.stT)||c.stT<0)))||
    S.colonies.some(c=>c.wv!=null&&(!hasOwn(VSP,c.wv)||VSP[c.wv].id!=='fourmi'))||
    S.items.some(it=>(it.cs!=null&&!known(it.cs))||(it.sp!=null&&!known(it.sp))||
      (it.type==='oeuf'&&it.hatch!=null&&(!known(it.sp)||!Number.isFinite(it.hatch)||it.hatch<0)));
  if(invalid)throw new Error('Espèce, variante ou œuf incompatible dans la sauvegarde.');
  return true
}
function validateSavedTank(S){
  if(!S||typeof S!=='object'||!hasOwn(FORMATS,S.fmt??'std')||!hasOwn(SOILS,S.soil??'foret'))return false;
  bacValidateState(S,FORMATS[S.fmt??'std']);
  return validateResidents(S)
}
function ovl(id){let O=$(id);if(!O){O=document.createElement('div');O.id=id;O.className='ov';document.body.appendChild(O)}O.style.display='flex';return O}
const esc=s=>String(s).replace(/[<>&"'`]/g,'');

// ---------- 26. partager un vivarium ----------
async function partagerViv(v){const S=v===curViv&&state==='play'?serialize():loadViv(v);if(!S){toast('Ce vivarium est encore vide : entre dedans d\'abord.');return}
  let code;try{code=await gz({app:'vivariom-bac',name:v.name,fmt:v.fmt,soil:v.soil,climat:v.climat,etiq:v.etiq,thumb:v.thumb,S},'VIVB')}catch(e){toast('⚠ Export impossible : '+htmlText(e.message));return}const O=ovl('partp');
  O.innerHTML=`<div class="box"><div class="mhead"><h1>📤 Partager « ${esc(v.name)} »</h1><button class="back" id="pclose">Fermer</button></div>
   <p class="dim">Envoie ce code (ou le fichier) à un ami : dans sa grande salle, il touche 📥 et le colle. Son vivarium sera la copie exacte du tien, avec ses bêtes.</p>
   <textarea id="pcode" readonly rows="5">${code}</textarea><p class="dim">${Math.round(code.length/1024)} Ko</p>
   <button class="btn" id="pcopy">📋 Copier le code</button>${navigator.share?'<button class="btn2" id="pshare">↗ Envoyer…</button>':''}<button class="btn2" id="pfile">⬇ Fichier .vivarium</button><p class="dim" id="pmsg"></p></div>`;
  $('pclose').onclick=()=>{O.style.display='none'};
  $('pcopy').onclick=async()=>{try{await navigator.clipboard.writeText(code);$('pmsg').textContent='✔ Code copié'}catch(e){$('pcode').select();document.execCommand&&document.execCommand('copy');$('pmsg').textContent='✔ Code sélectionné : copie-le'}};
  if($('pshare'))$('pshare').onclick=()=>{const f=new File([code],esc(v.name)+'.vivarium',{type:'text/plain'});const d=navigator.canShare&&navigator.canShare({files:[f]})?{files:[f],title:'Vivariom : '+v.name}:{title:'Vivariom : '+v.name,text:code};navigator.share(d).catch(()=>{})};
  $('pfile').onclick=async()=>{const blob=new Blob([code+'\n'],{type:'text/plain'}),file=esc(v.name).replace(/\s+/g,'-')+'.vivarium';const dl=window.claude&&window.claude.use?await window.claude.use('downloads').catch(()=>null):null;
    if(dl){await dl.save({filename:file,data:blob});$('pmsg').textContent='✔ Fichier enregistré';return}const u=URL.createObjectURL(blob),A=document.createElement('a');A.href=u;A.download=file;document.body.appendChild(A);A.click();A.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);$('pmsg').textContent='✔ Fichier téléchargé'}}
function importerViv(){const O=ovl('partp');
  O.innerHTML=`<div class="box"><div class="mhead"><h1>📥 Recevoir un vivarium</h1><button class="back" id="pclose">Fermer</button></div><p class="dim">Colle le code reçu (il commence par VIVB), ou choisis le fichier .vivarium. Ferme les autres onglets Vivariom avant l’import.</p>
   <textarea id="pcode" rows="5" placeholder="VIVB1:…"></textarea><button class="btn" id="pok">Ajouter à la salle</button><label class="btn2" style="display:block;text-align:center">📂 Choisir un fichier<input type="file" id="pfile" accept=".vivarium,.txt,text/plain" style="display:none"></label><p class="dim" id="pmsg"></p></div>`;
  const dialog=$('pcode'),button=$('pok'),file=$('pfile'),msg=$('pmsg');let busy=false,closed=false;
  const live=()=>!closed&&$('pcode')===dialog&&O.style.display!=='none';
  $('pclose').onclick=()=>{closed=true;O.style.display='none'};
  const go=async read=>{if(busy||!live())return;busy=true;button.disabled=true;dialog.disabled=true;file.disabled=true;msg.textContent='Vérification du vivarium…';
    try{const code=await read();if(!live())return;const o=await ungz(code,'VIVB');if(!live())return;
      if(!o||o.app!=='vivariom-bac'||!o.S)throw new Error("Ce n'est pas un vivarium Vivariom.");
      const s=freeSlot();if(ROOM.list.length>=vivMax()||!s)throw new Error('Plus de place dans la salle : ajoute une étagère ou retire un bac.');
      const own=(O,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(O,k);
      // Les codes historiques contiennent fmt/soil dans l'état même lorsque l'enveloppe les omet.
      const fmt=o.fmt??o.S.fmt??'std',soil=o.soil??o.S.soil??'foret';
      if(!own(FORMATS,fmt)||!own(SOILS,soil)||(o.S.fmt!=null&&o.S.fmt!==fmt)||(o.S.soil!=null&&o.S.soil!==soil))
        throw new Error('Format ou sol du vivarium incompatible.');
      if(!own(CLIMATS,o.climat))o.climat=undefined;if(!ETIQS.includes(o.etiq))o.etiq=undefined;
      const S=bacValidateState(o.S,FORMATS[fmt]);S.fmt=fmt;S.soil=soil;
      validateResidents(S);
      if(S.plants.some(p=>p.kind!=null&&!own(PLANTS,p.kind))||S.decos.some(d=>!own(DECOS,d.type))||
         S.items.some(it=>!['litiere','graine','cadavre','miellat','oeuf','fruit'].includes(it.type)))
        throw new Error('Ce vivarium contient des objets inconnus de cette version.');
      // Un ancien export peut conserver une référence à une plante morte ou une case nulle.
      // Au lieu de décaler les autres entités, neutralise uniquement la référence impossible.
      for(const it of S.items)if(it.pi>=S.plants.length)it.pi=-1;
      for(const c of S.colonies)c.chamber=c.chamber.filter(k=>k!==null);
      if(S.DEV&&typeof S.DEV==='object'){const D={};for(const k in DEV){if(!S.DEV[k]||typeof S.DEV[k]!=='object')continue;D[k]={};for(const q in DEV[k])if(typeof S.DEV[k][q]===typeof DEV[k][q])D[k][q]=S.DEV[k][q]}S.DEV=D}else S.DEV=undefined;
      let id;do{id='v'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12)}while(ROOM.list.some(v=>v.id===id)||localStorage.getItem('biome_viv_'+id)!==null);
      const v={id,name:esc(typeof o.name==='string'?o.name:'Vivarium reçu').slice(0,24),slot:s.id,fmt,soil,climat:o.climat,etiq:o.etiq,thumb:typeof o.thumb==='string'&&o.thumb.length<500000&&/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(o.thumb)?o.thumb:undefined};
      if(Array.isArray(S.journal))S.journal=S.journal.map(e=>({t:e.t,n:Number.isFinite(e.n)?e.n:1,ic:e.ic.slice(0,16),txt:e.txt.slice(0,500),...(e.d!=null?{d:e.d}:{})}));
      // Ne change pas l'état en mémoire ou l'écran avant la validation du stockage.
      bacAppend(localStorage,id,ROOM.list,[...ROOM.list,v],S);
      ROOM.list.push(v);VIV.set(id,S);O.style.display='none';closed=true;drawRoom();toast(`📥 « ${htmlText(v.name)} » est arrivé dans la salle`)
    }catch(e){if(localStorage.getItem(BAC_JOURNAL)!==null){saveBlockAutosave();saveRecoveryNotice()}if(live())msg.textContent='⚠ '+e.message}
    finally{busy=false;if(live()){button.disabled=false;dialog.disabled=false;file.disabled=false}}};
  button.onclick=()=>go(()=>dialog.value);
  file.onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;go(()=>{if(f.size>SAVE_MAX_TEXT)throw new Error('Fichier de vivarium trop volumineux.');return f.text()})}}
$('radd').insertAdjacentHTML('beforebegin','<button class="back" id="rimp" title="Recevoir un vivarium">📥</button><button class="back" id="ralb" title="Album photo">🖼</button>');
$('rimp').onclick=()=>importerViv();

// ---------- 27. modèles tout prêts ; 28. étiquettes ----------
const MODELES={
  foret:{ic:'🌳',nom:'Forêt',soil:'foret',climat:'tempere',plantes:['fleur','fleur','fougere','arbo','fleur','fougere','fleur'],decos:['pierre','branche','mousse'],betes:{cloporte:4,lombric:3,fourmi:1,puceron:6,coccinelle:2,abeille:2,grillon:2},litiere:4},
  desert:{ic:'🏜',nom:'Désert',soil:'desert',climat:'desert',plantes:['cactus','cactus','cactus','cactus'],decos:['pierre','volcan','pierre'],betes:{tenebrion:5,scorpion:1,grillon:2},litiere:3},
  mare:{ic:'🐸',nom:'Mare',soil:'marais',climat:'tropical',plantes:['fougere','dionee','champignon','fleur','fougere','dionee','champignon'],decos:['mare','mousse','liege'],betes:{escargot:4,luciole:1,mouche:4,cloporte:3,lombric:2},litiere:5}};
const ETIQS=['','#ffe94d','#ff7a5a','#6ad0ff','#8bff6a','#d9a0ff'];
{const fs=fillSheet;fillSheet=function(){fs();const v=ROOM.list[sheetIdx],ci=document.querySelector('#rsheet .cinfo');if(!v||!ci)return;
  let h=`<div class="clims"><span class="dim">Étiquette</span>${ETIQS.map(c=>`<button class="etq ${(v.etiq||'')===c?'on':''}" data-e="${c}" style="background:${c||'#222'}">${c?'':'∅'}</button>`).join('')}</div>`;
  if(v.fresh)h+=`<div class="clims"><span class="dim">Modèle</span><button class="mod ${!v.modele?'on':''}" data-m="">∅ Vide</button>${Object.entries(MODELES).map(([k,M])=>`<button class="mod ${v.modele===k?'on':''}" data-m="${k}">${M.ic} ${M.nom}</button>`).join('')}</div>`;
  else h+=`<div class="clims"><button class="clim" id="spart">📤 Partager ce vivarium</button></div>`;
  ci.insertAdjacentHTML('beforeend',h);
  ci.querySelectorAll('.etq').forEach(b=>b.onclick=e=>{e.stopPropagation();v.etiq=b.dataset.e||undefined;saveRoom();drawRoom();fillSheet()});
  ci.querySelectorAll('.mod').forEach(b=>b.onclick=e=>{e.stopPropagation();const M=MODELES[b.dataset.m];v.modele=b.dataset.m||undefined;if(M){v.soil=M.soil;v.climat=M.climat}saveRoom();fillSheet()});
  const sp=$('spart');if(sp)sp.onclick=e=>{e.stopPropagation();partagerViv(v)}}}
{const vt=vivTile;vivTile=function(v,cls=''){let h=vt(v,cls);if(v.etiq)h=h.replace('<span class="vtag">',`<span class="vtag" style="background:${v.etiq};color:#000">`);return h}}
function remplirModele(M){const keep=tool,sx=WW/(M.plantes.length+1);
  for(const p of plants){p.alive=false;for(let r=0;r<p.h;r++){const k=K(p.col,p.base-r);if(k>=0&&STEM[k]>0)STEM[k]--}}plants=[];
  for(let q=0;q<(M.litiere||3);q++){tool='compost';const x=WW*(0.15+0.7*q/Math.max(1,(M.litiere||3)-1));tapAction(x,surfY(Math.floor(x/CS))-4)}
  M.decos.forEach((d,q)=>{tool=d;const i=Math.round((q+0.6)/(M.decos.length+0.2)*COLS*0.9);tapAction(i*CS,surfY(i)-4)});
  M.plantes.forEach((k,q)=>{tool='plante:'+k;const x=sx*(q+1)+rnd(-6,6);tapAction(x,surfY(Math.floor(x/CS))-4)});
  for(const [id,n] of Object.entries(M.betes))for(let q=0;q<n;q++){tool=id;const x=rnd(WW*0.1,WW*0.9),fly=SPI[id]&&SPI[id].w;tapAction(x,surfY(Math.floor(x/CS))-(fly?30:4))}
  tool=keep;refreshPalette();jlog('📦','Vivarium préparé : modèle '+M.nom)}

// ---------- 30. le vivarium vit pendant ton absence ----------
{const sc=saveCurrent;saveCurrent=function(){if(curViv)curViv.vu=Date.now();return sc()}}
function rattrapage(v){const ms=Date.now()-(v.vu||Date.now());if(ms<60000)return;
  const sim=Math.min(300,ms/1000/12),n0=counts(),j0=JOURNAL.length;let fait=0;const O=ovl('absp');
  O.innerHTML=`<div class="box" style="text-align:center"><h1>⏳ Pendant ton absence…</h1><p class="dim" id="abst">Le vivarium a continué de vivre.</p><div class="cbar"><i id="absb" style="width:0%"></i></div></div>`;
  paused=true;const step=()=>{const t0=performance.now();while(fait<sim&&performance.now()-t0<30){update(1/15);fait+=1/15}$('absb').style.width=(fait/sim*100)+'%';
    if(fait<sim){setTimeout(step,0);return}
    const n1=counts(),dif=Object.keys({...n0,...n1}).filter(k=>FICHES[k]&&(n1[k]||0)!==(n0[k]||0)).map(k=>`${FICHES[k].ic} ${(n0[k]||0)}→${n1[k]||0}`).join(' · '),ev=JOURNAL.slice(j0).slice(-6).map(e=>`${htmlText(e.ic)} ${htmlText(e.txt)}`).join('<br>');
    const h=Math.floor(ms/3600000),m=Math.floor(ms/60000)%60;
    O.innerHTML=`<div class="box"><div class="mhead"><h1>⏳ Pendant ton absence</h1></div><p>Tu es parti ${h?h+' h ':''}${m} min : le vivarium a vécu <b>${fmt(sim)}</b> de plus.</p>${dif?`<p>${dif}</p>`:'<p class="dim">Rien n\'a changé dans les populations.</p>'}${ev?`<p class="dim">${ev}</p>`:''}<button class="btn" id="absok">Voir le vivarium</button></div>`;
    $('absok').onclick=()=>{O.style.display='none';paused=false;last=performance.now()}};
  setTimeout(step,30)}
{const ev=enterViv;enterViv=function(v){const neuf=!!v.fresh;ev(v);
  if(neuf&&v.modele&&MODELES[v.modele]){remplirModele(MODELES[v.modele]);delete v.modele;saveRoom()}
  else if(!neuf&&v.vu)rattrapage(v);v.vu=Date.now()}}

// ---------- 29. mode observation ----------
document.body.insertAdjacentHTML('beforeend','<button id="obsx" title="Quitter le mode observation">✕</button>');
$('vnav').insertAdjacentHTML('beforeend','<button id="vnobs" title="Mode observation : sans interface">👁</button><button id="vnalb" title="Album photo">🖼</button>');
function observer(on){document.body.classList.toggle('obs',on);if(on){selC=null;toast('👁 Mode observation · touche ✕ en haut à droite pour revenir')}resize()}
{const ts=tapScreen;tapScreen=function(x,y){if(document.body.classList.contains('obs'))return;ts(x,y)}}
$('vnobs').onclick=()=>observer(true);$('obsx').onclick=()=>observer(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('obs'))observer(false)});

// ---------- 31. carnet daté ----------
{const jl=jlog;jlog=function(ic,txt){jl(ic,txt);const L=JOURNAL[JOURNAL.length-1];if(L&&!L.d)L.d=Date.now()}}
$('vnjournal').onclick=()=>{const J=$('journal');if(J.style.display==='flex'){J.style.display='none';return}
  const dd=d=>{const x=new Date(d);return x.toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit'})+' '+x.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})};
  const rows=JOURNAL.slice().reverse().map(e=>`<div class="jrow"><span class="jt">${e.d?dd(e.d):fmtT(e.t)}</span><span class="ji">${htmlText(e.ic)}</span><span>${htmlText(e.txt)}${e.n>1?` <b>×${e.n}</b>`:''}</span></div>`).join('')||'<p class="dim">Rien à signaler pour l\'instant.</p>';
  J.innerHTML=`<div class="box"><div class="mhead"><h1>📓 Carnet de bord</h1><button class="back" id="jclose">Fermer</button></div><p class="dim">Naissances, chasses, extinctions… avec la date et l'heure.</p><div class="jlist">${rows}</div></div>`;J.style.display='flex';
  $('jclose').onclick=()=>{J.style.display='none'}};

// ---------- 32. album photo (gardé sur l'appareil) ----------
const ALB={db:null,open(){return this.db||(this.db=new Promise((ok,ko)=>{try{const r=indexedDB.open('vivariom-album',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)}catch(e){ko(e)}}))},
  async tx(mode,fn){const db=await this.open();return new Promise((ok,ko)=>{const t=db.transaction('photos',mode),s=t.objectStore('photos'),r=fn(s);t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>ko(t.error)})},
  add(p){return this.tx('readwrite',s=>s.put(p))},all(){return this.tx('readonly',s=>s.getAll())},del(id){return this.tx('readwrite',s=>s.delete(id))}};
{const tp=takePhoto;takePhoto=function(){tp();const img=document.querySelector('#photop img');if(!img)return;const im=new Image();im.onload=()=>{const k=Math.min(1,900/im.width),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    ALB.add({id:Date.now(),d:Date.now(),nom:photoName(),url:c.toDataURL('image/jpeg',0.8)}).then(()=>{const m=$('phmsg');if(m)m.insertAdjacentHTML('beforebegin','<p class="dim">🖼 Rangée dans l\'album.</p>')}).catch(()=>{})};im.src=img.src}}
async function ouvrirAlbum(){const O=ovl('albp');let L=[];try{L=(await ALB.all()).sort((a,b)=>b.d-a.d)}catch(e){}
  O.innerHTML=`<div class="box wide"><div class="mhead"><h1>🖼 Album</h1><span class="dim">${L.length} photo${L.length>1?'s':''}</span><button class="back" id="aclose">Fermer</button></div>
   ${L.length?`<div class="agrid">${L.map(p=>`<figure data-id="${p.id}"><img src="${p.url}" loading="lazy"><figcaption>${esc(p.nom)}<br><small>${new Date(p.d).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'})}</small></figcaption></figure>`).join('')}</div>`:'<p class="dim">Pas encore de photo : touche 📷 dans un vivarium.</p>'}</div>`;
  $('aclose').onclick=()=>{O.style.display='none'};
  O.querySelectorAll('figure').forEach(f=>f.onclick=()=>{const p=L.find(x=>String(x.id)===f.dataset.id);if(!p)return;const V=ovl('albv');
    V.innerHTML=`<div class="box"><img src="${p.url}" style="width:100%;border-radius:8px"><p>${esc(p.nom)} · ${new Date(p.d).toLocaleString('fr-FR')}</p>
     ${navigator.share?'<button class="btn" id="avshare">↗ Partager</button>':''}<button class="btn2" id="avdl">⬇ Enregistrer</button><button class="btn2" id="avdel">🗑 Retirer de l'album</button><button class="btn2" id="avx">Fermer</button></div>`;
    $('avx').onclick=()=>{V.style.display='none'};
    $('avdl').onclick=()=>{const A=document.createElement('a');A.href=p.url;A.download='vivariom-'+p.id+'.jpg';document.body.appendChild(A);A.click();A.remove()};
    if($('avshare'))$('avshare').onclick=async()=>{try{const b=await (await fetch(p.url)).blob(),f=new File([b],'vivariom.jpg',{type:'image/jpeg'});await navigator.share({files:[f],title:'Mon vivarium',text:'Mon vivarium dans Vivariom : https://grecdel.github.io/vivariom/'})}catch(e){}};
    $('avdel').onclick=async()=>{await ALB.del(p.id).catch(()=>{});V.style.display='none';ouvrirAlbum()}})}
$('vnalb').onclick=()=>ouvrirAlbum();$('ralb').onclick=()=>ouvrirAlbum();

// ---------- 33. lumière de la salle selon l'heure réelle ----------
function heureSalle(){const d=new Date(),h=d.getHours()+d.getMinutes()/60;
  const nuit=h<6||h>=22?1:h<8?(8-h)/2:h>=19?(h-19)/3:0;// 0 = plein jour, 1 = nuit
  return {nuit,ciel:nuit>0.7?'#0b1530':nuit>0.2?'#c8703a':'#9cc8f0'}}
{const dr=drawRoom;drawRoom=function(){dr();const R=$('roomin');if(!R||roomMode!=='salle')return;const {nuit,ciel}=heureSalle();
  R.querySelectorAll('.win').forEach(w=>{w.style.background=`linear-gradient(${ciel},${nuit>0.7?'#1a2448':'#e8f0ff'})`});
  if(nuit>0.05)R.insertAdjacentHTML('beforeend',`<div class="nuitsalle" style="opacity:${(nuit*0.55).toFixed(2)}"></div>`);
  if(nuit>0.5)R.querySelectorAll('.viv').forEach(v=>v.classList.add('allume'))}}
setInterval(()=>{if($('room').style.display==='block'&&sheetIdx<0)drawRoom()},60000);
if(window.__sim){window.__sim.partageCode=async i=>{const v=ROOM.list[i];const S=loadViv(v);return gz({app:'vivariom-bac',name:v.name,fmt:v.fmt,soil:v.soil,S},'VIVB')};window.__sim.importer=importerViv;window.__sim.observer=observer;window.__sim.album=ouvrirAlbum}
