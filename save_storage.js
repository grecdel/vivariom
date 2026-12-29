// Sauvegardes transactionnelles. Chargé avant toute lecture de la progression.
const SAVE_PREFIX='biome_';
let saveWritesBlocked=false;
const SAVE_JOURNAL='vivariom.import.pending.v1';
const BAC_JOURNAL='vivariom.bac.pending.v1';
const SAVE_MAX_BYTES=8*1024*1024;
const SAVE_MAX_TEXT=Math.ceil(SAVE_MAX_BYTES/3)*4+1024;
const SAVE_MAX_KEYS=10000;
function saveValidData(data){
  if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('Données de sauvegarde invalides.');
  const keys=Object.keys(data);
  if(keys.length>SAVE_MAX_KEYS)throw new Error('Trop de données dans cette sauvegarde.');
  for(const key of keys){
    if(!key.startsWith(SAVE_PREFIX)||key.length>SAVE_MAX_BYTES||typeof data[key]!=='string')
      throw new Error('Clé ou valeur de sauvegarde invalide.');
  }
  return data;
}
// Refuse les structures connues qui feraient planter le jeu dès l'ouverture.
function saveValidateProgress(data){
  const has=k=>Object.prototype.hasOwnProperty.call(data,k);
  const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const read=(k,valid)=>{if(!has(k))return;let v;try{v=JSON.parse(data[k])}catch(e){throw new Error('Donnée invalide : '+k)}
    if(!valid(v))throw new Error('Donnée invalide : '+k)};
  const int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
  read('biome_unlocked',v=>int(v,1,10000));
  read('biome_resume',v=>validateResume(v));
  read('biome_done',v=>Array.isArray(v)&&v.every(i=>int(i,0,10000)));
  for(const key of ['biome_stars','biome_stars_x'])read(key,v=>object(v)&&Object.values(v).every(n=>int(n,0,3)));
  for(const key of ['biome_opts','biome_style','biome_ach','biome_defis','biome_jours','biome_vsel','biome_decouv','biome_camille'])
    read(key,v=>object(v)&&!Object.prototype.hasOwnProperty.call(v,'__proto__'));
  read('biome_opts',v=>!hasOwn(v,'vol')||(typeof v.vol==='number'&&Number.isFinite(v.vol)&&v.vol>=0&&v.vol<=100));
  read('biome_racks',v=>int(v,2,6));
  read('biome_room',v=>Array.isArray(v)&&v.every(r=>object(r)&&typeof r.name==='string'&&typeof r.id==='string'&&/^[a-zA-Z0-9_-]+$/.test(r.id)&&
    (r.thumb==null||r.thumb===''||typeof r.thumb==='string'&&/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(r.thumb))&&
    (r.etiq==null||r.etiq===''||typeof r.etiq==='string'&&/^#[a-fA-F0-9]{6}$/.test(r.etiq))));
  // Une fiche neuve peut ne pas encore avoir de contenu. Conserver les clés
  // orphelines telles quelles, sans les interpréter comme des bacs actifs.
  if(has('biome_room')){
    const ids=new Set();
    for(const row of JSON.parse(data.biome_room)){
      if(ids.has(row.id))throw new Error('Identifiant de vivarium en double.');
      ids.add(row.id);
      read('biome_viv_'+row.id,v=>validateSavedTank(v))
    }
  }
  read('biome_couve',v=>object(v)&&Array.isArray(v.eggs)&&Array.isArray(v.born));
  read('biome_carnet',Array.isArray);
}
function hasOwn(obj,key){return Object.prototype.hasOwnProperty.call(obj,key)}
function saveValidate(obj){
  if(!obj||obj.app!=='vivariom')throw new Error("Ce n'est pas une sauvegarde Vivariom.");
  if(obj.v!==1)throw new Error('Version de sauvegarde non prise en charge.');
  saveValidData(obj.data);
  if(new TextEncoder().encode(JSON.stringify(obj)).byteLength>SAVE_MAX_BYTES)throw new Error('Sauvegarde trop volumineuse.');
  return obj;
}
function saveSnapshot(storage){
  const data=Object.create(null);
  for(let i=0;i<storage.length;i++){
    const key=storage.key(i);
    if(key&&key.startsWith(SAVE_PREFIX)){const value=storage.getItem(key);if(value!==null)data[key]=value}
  }
  return data;
}
function saveReplace(storage,data){
  for(const key of Object.keys(saveSnapshot(storage)))storage.removeItem(key);
  for(const [key,value] of Object.entries(data))storage.setItem(key,value);
}
function saveRecover(storage){
  const journal=storage.getItem(SAVE_JOURNAL);
  if(journal===null)return false;
  const previous=JSON.parse(journal);
  if(!previous||previous.v!==1)throw new Error('Journal de récupération invalide.');
  saveReplace(storage,saveValidData(previous.data));
  storage.removeItem(SAVE_JOURNAL);
  return true;
}
function saveTransaction(storage,obj){
  const next=saveValidate(obj).data;saveValidateProgress(next);
  // Un journal antérieur indique une interruption : ne jamais l'écraser.
  if(storage.getItem(SAVE_JOURNAL)!==null||storage.getItem(BAC_JOURNAL)!==null)throw new Error('Une récupération est déjà nécessaire. Recharge le jeu.');
  const previous=saveValidData(saveSnapshot(storage));
  // Si cette écriture échoue (quota), aucune ancienne clé n'a été modifiée.
  try{storage.setItem(SAVE_JOURNAL,JSON.stringify({v:1,data:previous}))}
  catch(e){throw new Error("Espace insuffisant pour importer sans risque. La progression actuelle est intacte.")}
  try{
    saveReplace(storage,next);
    storage.removeItem(SAVE_JOURNAL); // Point de validation.
  }catch(e){
    try{saveRecover(storage)}
    catch(recoveryError){throw new Error("Récupération interrompue : le journal est conservé. Ne supprime pas les données du navigateur et recharge le jeu.")}
    throw new Error("Impossible d'importer cette sauvegarde. La progression précédente a été restaurée.")
  }
}
// Un ajout de bac ne touche que deux clés : journal minimal, sans recopier la progression.
function bacJournalRoom(room){
  if(room===null)return [];
  if(typeof room!=='string')throw new Error('Journal de bac invalide.');
  const list=JSON.parse(room);
  if(!Array.isArray(list)||!list.every(v=>v&&typeof v==='object'&&typeof v.id==='string')||new Set(list.map(v=>v.id)).size!==list.length)
    throw new Error('Journal de bac invalide.');
  return list
}
function bacJournalValid(id,room,next){
  if(typeof id!=='string'||!/^v[a-zA-Z0-9_-]+$/.test(id)||typeof next!=='string')throw new Error('Journal de bac invalide.');
  const old=bacJournalRoom(room),future=bacJournalRoom(next);
  if(old.some(v=>v.id===id)||future.length!==old.length+1||future[old.length].id!==id||
     JSON.stringify(future.slice(0,-1))!==JSON.stringify(old))throw new Error('Journal de bac invalide.');
}
function bacRecover(storage){
  const raw=storage.getItem(BAC_JOURNAL);if(raw===null)return false;
  const j=JSON.parse(raw);
  if(!j||j.v!==1)throw new Error('Journal de bac invalide.');
  bacJournalValid(j.id,j.room,j.next);
  const current=storage.getItem('biome_room');
  // La récupération ne doit jamais effacer les bacs présents dans l'ancienne salle,
  // ni réécrire une salle qui ne correspond plus à l'une des deux étapes prévues.
  if(current!==j.room&&current!==j.next)throw new Error('La salle a changé depuis cet import interrompu.');
  storage.removeItem('biome_viv_'+j.id);
  if(j.room===null)storage.removeItem('biome_room');else storage.setItem('biome_room',j.room);
  storage.removeItem(BAC_JOURNAL);return true
}
function bacAppend(storage,id,previousRoom,nextRoom,state){
  const k='biome_viv_'+id;
  if(typeof id!=='string'||!/^v[a-zA-Z0-9_-]+$/.test(id)||storage.getItem(k)!==null)
    throw new Error('Identifiant de vivarium indisponible.');
  if(storage.getItem(BAC_JOURNAL)!==null||storage.getItem(SAVE_JOURNAL)!==null)
    throw new Error('Une récupération est nécessaire. Recharge le jeu.');
  const room=storage.getItem('biome_room');
  // Refus si la salle a évolué dans un autre onglet.
  if((room===null?'[]':room)!==JSON.stringify(previousRoom))
    throw new Error('La salle a changé sur cet appareil. Recharge le jeu avant de réessayer.');
  const snapshot=JSON.stringify(nextRoom),payload=JSON.stringify(state);
  bacJournalValid(id,room,snapshot);
  if(new TextEncoder().encode(payload).byteLength>SAVE_MAX_BYTES)
    throw new Error('Ce vivarium est trop volumineux.');
  try{storage.setItem(BAC_JOURNAL,JSON.stringify({v:1,id,room,next:snapshot}))}
  catch(e){throw new Error('Espace insuffisant pour importer sans risque. La salle reste intacte.')}
  try{
    storage.setItem(k,payload);
    storage.setItem('biome_room',snapshot);
    storage.removeItem(BAC_JOURNAL);
  }catch(e){
    try{bacRecover(storage)}catch(recoveryError){
      throw new Error('Récupération du bac interrompue : recharge le jeu sans effacer les données.')
    }
    throw new Error("Impossible d'ajouter ce vivarium. La salle précédente reste intacte.")
  }
}
function saveRecoveryNotice(){
  if(document.getElementById('saveRecoveryNotice'))return;
  const panel=document.createElement('div');panel.id='saveRecoveryNotice';
  panel.setAttribute('role','alert');
  panel.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#10150f;color:#fff;padding:24px;display:grid;align-content:center;gap:12px;font:18px system-ui';
  const message=document.createElement('p');
  message.textContent='Impossible de récupérer ta sauvegarde. Ne supprime pas les données du navigateur. Ferme les autres onglets Vivariom, puis réessaie.';
  const retry=document.createElement('button');retry.textContent='Réessayer';retry.onclick=()=>location.reload();
  panel.append(message,retry);document.body.appendChild(panel);
}
function saveStartup(){
  try{
    if(localStorage.getItem(SAVE_JOURNAL)!==null&&localStorage.getItem(BAC_JOURNAL)!==null)throw new Error('Deux imports interrompus.');
    saveRecover(localStorage);bacRecover(localStorage);return true
  }catch(e){saveRecoveryNotice();return false}
}
