// el combate a medias y «Deshacer» siguen funcionando después de recargar
const go=require('./navegador');go(async p=>{await p.goto('file://'+require('path').resolve('index.html'));await p.waitForTimeout(300);await p.click('[data-tab=arc]');await p.click('[data-lv=x3]');await p.waitForTimeout(300);
const n=()=>p.locator('#field .ln[data-i]').count();
for(let k=0;k<3;k++){await p.evaluate(()=>{for(let i=0;i<2;i++)document.querySelector('[data-hint]')?.click()});await p.evaluate(require('./paso.js'));await p.waitForTimeout(100)}
const a=await n();await p.reload();await p.waitForTimeout(500);const b=await n();await p.click('[data-undo]');await p.waitForTimeout(100);console.log('líneas antes/después de recargar/tras deshacer',a,b,await n())},{});
