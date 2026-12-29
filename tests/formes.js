const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
const html=fs.readFileSync(process.env.HTML||__dirname+'/../web/index.html','utf8');
const api=`
window.probe=()=>{
 const e=document.createElement('canvas');e.width=900;e.height=1500;const g=e.getContext('2d');ctx=g;
 g.fillStyle='#354239';g.fillRect(0,0,900,1500);let n=571;Math.random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
 const ids=['gerris','puceron','larvemou','larvelib','moustique','libellule','fourmi','cloporte','mouche','coccinelle'];
 const rows=[];
 for(const [j,id] of ids.entries()){
  const c=mk(id,150,130,{ang:0,z:120});c.v=c.sp.spd;c.fly=AQUA.includes(id)||!!c.sp.w;c.phase=.3;
  const k=(id==='gerris'||id==='puceron'?76:95)/realLen(c);
  g.fillStyle='#eee';g.font='18px sans-serif';g.fillText(String.fromCharCode(65+j),10,j*150+30);
  for(let q=0;q<4;q++){
   simT=q*.07;moveBody(c,1/30);g.save();g.translate((id==='gerris'?125:149)+q*219,150*j+(id==='puceron'?99:75));g.scale(k,k);g.translate(-c.x,-c.y+(c.fly?0:-CS/2));
   drawProfile(c,1,false);g.restore()
  }
  rows.push([id,realLen(c)])
 }
 return [rows,e.toDataURL()]
};`;
(async()=>{const b=await chromium.launch({executablePath:process.env.VIVARIOM_CHROMIUM||'/usr/bin/chromium'});
try{const p=await b.newPage(),k=html.lastIndexOf('})();\n</script>');assert(k>0);
 await p.route('**/*',r=>r.request().resourceType()==='document'?r.fulfill({body:html.slice(0,k)+api+html.slice(k),contentType:'text/html;charset=utf-8'}):r.abort());
 await p.goto('https://local.test/');const [rows,png]=await p.evaluate(()=>probe());
 fs.writeFileSync(process.env.REPORT_DIR+'/'+(process.env.TAG||'apres')+'-formes.png',Buffer.from(png.split(',')[1],'base64'));console.log(rows)
}finally{await b.close()}})()
