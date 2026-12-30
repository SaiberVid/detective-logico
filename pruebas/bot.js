const fs=require('fs');const all=[...new Set(fs.readFileSync('src/levels.js','utf8').match(/id:'\w+'/g).map(x=>x.slice(4,-1)))];
const PASO=require('./paso.js');const N=6;const one=k=>{const ids=all.filter((_,i)=>i%N===k);return require('./navegador')(async p=>{
 await p.goto('file://'+require('path').resolve('index.html'));await p.addStyleTag({content:'#field{transition:none!important}'});await p.waitForTimeout(500);let bad=0,minF=1e9;
 for(const id of ids){
  await p.click(`[data-tab=${id[0]==='a'||id[0]==='x'||!/^[th]/.test(id)?'arc':'tut'}]`);await p.click(`[data-lv="${id}"]`);
  if(id[0]==='h')await p.click('.hipw .big');
  if(id[0]==='t'){await p.waitForSelector('.bigwrap');await p.click('.bigwrap [data-x]')}
  let n=0;
  for(;n<60;n++){
   if(!await p.$('[data-hint]'))break;
   await p.evaluate(()=>{document.querySelector('[data-hint]').click()});
   await p.evaluate(()=>{document.querySelector('[data-hint]')?.click()});
   const r=await p.evaluate(PASO);
   if(r[0]!=='a'&&r[0]!=='c'){console.log(id,r);bad++;break}
   minF=Math.min(minF,await p.evaluate(()=>document.querySelector('#field')?.clientHeight||999));
  }
  try{await p.waitForSelector('.end',{timeout:4000});const h=await p.textContent('.end h2');if(!/cerrado|dominada|superada/.test(h)){bad++;console.log(id,h)}}catch(e){bad++;console.log(id,'sin final',await p.textContent('#strip'))}
  if(await p.$('.end [data-home]'))await p.click('.end [data-home]');else{await p.click('[data-home]')}
 }
 console.log('niveles',ids.length,'mal',bad,'campo mínimo px',minF);
},{hasTouch:true,isMobile:true})};Promise.all([...Array(N).keys()].map(one));
