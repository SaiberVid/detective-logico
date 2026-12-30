// Curso de hipótesis jugado con los botones nuevos, siguiendo la guía
require('./navegador.js')(async p=>{p.setDefaultTimeout(5000);await p.goto('file://'+require('path').resolve('index.html'));const W=process.argv[2]==='1'?[360,640]:[390,800];await p.setViewportSize({width:W[0],height:W[1]});
 let k=0;const foto=async n=>p.screenshot({path:`capturas/g${W[0]}${n}.png`});
 await p.click('[data-guia]');await foto('guia');await p.click('.hipw .big');await p.click('[data-quiz]');await p.click('[data-resp="1"]');await foto('quiz');for(let i=0;i<5;i++){await p.click('[data-sig]');await p.click('[data-resp="1"]')}await p.click('[data-sig]');console.log(await p.innerText('.hipw .gr'));await p.click('.hipw [data-x]');
 await p.locator('[data-guia]').scrollIntoViewIfNeeded();await foto('home');
 for(const id of ['h1','h2','h3','h4','h5','h6']){await p.click(`[data-lv=${id}]`);await p.waitForSelector('.hipw');if(id==='h1')await foto('intro');await p.click('.hipw .big');
  for(let n=0;n<20;n++){if(!await p.$('[data-hint]'))break;const t=await p.innerText('#strip p');k++;if(W[0]===390)console.log(id,t);
   if(/Pulsa Hipótesis/.test(t)){await p.click('[data-hips]');if(id==='h4'||id==='h6')await foto('sug'+id);const q=t.match(/elige (.*)\.$/)[1];await p.evaluate(q=>[...document.querySelectorAll('[data-hip]')].find(x=>x.querySelector('b').firstChild.textContent.trim()===q).click(),q)}
   else if(/Pulsa (Cerrar|Ir al)/.test(t)){await p.click('[data-shut]');await foto('cierre'+id);await p.click('[data-cierre="0"]')}
   else{await p.click('[data-hint]');const a=await p.$('[data-atk]');if(a)await a.click();else{const w=(await p.innerText('#strip .tip')).match(/eligiendo (.*?)\. Ya/)[1];await p.locator('[data-ch]').filter({hasText:new RegExp('^'+w.replace(/[()]/g,'\\$&')+'$')}).first().click()}}
   await p.waitForTimeout(60)}
  await p.waitForSelector('.end');console.log(id,await p.innerText('.end h2'),await p.innerText('.end .eh p'));if(id==='h4'||id==='h3'){await p.click('[data-glosa]');await foto('end'+id)};await p.click('.end [data-home]')}
});
