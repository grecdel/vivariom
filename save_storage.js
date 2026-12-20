// Sauvegardes transactionnelles. Chargé avant toute lecture de la progression.
const SAVE_PREFIX='biome_';
const SAVE_JOURNAL='vivariom.import.pending.v1';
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
  read('biome_done',v=>Array.isArray(v)&&v.every(i=>int(i,0,10000)));
  for(const key of ['biome_stars','biome_stars_x'])read(key,v=>object(v)&&Object.values(v).every(n=>int(n,0,3)));
  for(const key of ['biome_opts','biome_style','biome_ach','biome_defis','biome_jours','biome_vsel','biome_decouv','biome_camille'])
    read(key,v=>object(v)&&!Object.prototype.hasOwnProperty.call(v,'__proto__'));
  read('biome_opts',v=>!hasOwn(v,'vol')||(typeof v.vol==='number'&&Number.isFinite(v.vol)&&v.vol>=0&&v.vol<=100));
  read('biome_racks',v=>int(v,2,6));
  read('biome_room',v=>Array.isArray(v)&&v.every(r=>object(r)&&typeof r.name==='string'&&typeof r.id==='string'&&/^[a-zA-Z0-9_-]+$/.test(r.id)&&
    (r.thumb==null||r.thumb===''||typeof r.thumb==='string'&&/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(r.thumb))&&
    (r.etiq==null||r.etiq===''||typeof r.etiq==='string'&&/^#[a-fA-F0-9]{6}$/.test(r.etiq))));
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
  if(storage.getItem(SAVE_JOURNAL)!==null)throw new Error('Une récupération est déjà nécessaire. Recharge le jeu.');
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
function saveStartup(){
  try{saveRecover(localStorage);return true}
  catch(e){
    const panel=document.createElement('div');
    panel.setAttribute('role','alert');
    panel.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#10150f;color:#fff;padding:24px;display:grid;align-content:center;gap:12px;font:18px system-ui';
    const message=document.createElement('p');
    message.textContent='Impossible de récupérer ta sauvegarde. Ne supprime pas les données du navigateur. Ferme les autres onglets Vivariom, puis réessaie.';
    const retry=document.createElement('button');retry.textContent='Réessayer';retry.onclick=()=>location.reload();
    panel.append(message,retry);document.body.appendChild(panel);return false;
  }
}
