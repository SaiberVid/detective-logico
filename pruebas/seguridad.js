// seguridad: ninguna petición externa, y datos guardados maliciosos o dañados no ejecutan nada ni rompen el juego
const go=require('./navegador');const U='file://'+require('path').resolve('index.html');
const X='<img src=x onerror="window.PWN=1">';
const run=(n,seed)=>go(async p=>{const req=[],er=[];p.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))req.push(r.url())});p.on('pageerror',e=>er.push(e.message));
 await p.goto(U);if(seed)await p.evaluate(s=>{for(const k in s)localStorage[k]=s[k]},seed);await p.reload();await p.waitForTimeout(500);
 let tabs=0;if(await p.$('[data-home]'))await p.click('[data-home]').catch(()=>{});await p.waitForTimeout(150);
 for(const t of ['tut','arc','car','lab']){const b=await p.$('[data-tab='+t+']');if(b){await b.click();tabs++;await p.waitForTimeout(80)}}
 const fonts=await p.evaluate(async()=>{await document.fonts.ready;return [...document.fonts].map(f=>f.family+':'+f.status).join()});
 console.log(n,'externas',req.length,'inyección',await p.evaluate(()=>!!window.PWN||!!document.querySelector('img[src=x]')),'pestañas',tabs,'errores',er.join('|')||0,'cookies',await p.evaluate(()=>document.cookie.length),fonts);
 if(!seed){await p.evaluate(()=>scrollTo(0,0));await p.click('[data-tab=tut]');await p.locator('.set').scrollIntoViewIfNeeded();await p.evaluate(()=>scrollTo(0,1e6));await p.screenshot({path:'capturas/ajustes.png'})}
},{hasTouch:true,isMobile:true});
// la política de seguridad bloquea scripts inyectados y conexiones, y el juego no la infringe
const csp=()=>go(async p=>{const av=[];p.on('console',m=>{if(/Content Security Policy/i.test(m.text()))av.push(m.text())});
 await p.goto(U);await p.waitForTimeout(500);const antes=av.length;
 const r=await p.evaluate(async()=>{const s=document.createElement('script');s.textContent='window.PWN=1';document.body.append(s);const d=document.createElement('div');d.innerHTML='<img src=x onerror="window.PWN=2">';document.body.append(d);let red='abierta';try{await fetch('https://example.com/',{mode:'no-cors'})}catch(e){red='bloqueada'}await new Promise(r=>setTimeout(r,200));return{pwn:window.PWN||0,red}});
 const ok=!antes&&!r.pwn&&av.length>=3;console.log('csp',ok?'OK':'MAL','avisos propios',antes,'script inyectado',r.pwn,'red',r.red,'bloqueos',av.length-antes);if(!ok)process.exitCode=1},{});
Promise.all([csp(),run('normal'),
 run('lab',{dnj_lab:JSON.stringify({p:[X],c:X})}),run('lab roto',{dnj_lab:'{"p":5}'}),run('json roto',{dnj_lab:'{{',dnj_opt:'x',dnj_prog:'[',dnj_battle:'?'}),
 run('opt',{dnj_opt:JSON.stringify({vm:X,vf:X}),dnj_tab:JSON.stringify(X),dnj_prog:JSON.stringify({c1:X})}),
 run('batalla',{dnj_battle:JSON.stringify({id:X,own:{id:'lab',m:'slime',v:0,n:X,p:['P'],c:'P',bg:'castle',own:1},S:{lines:[{f:{t:'p',n:X},r:X,refs:[],scope:[]}],boxes:[],concl:{t:'p',n:X},closed:[]},B:{hp:X,max:X,hearts:3,err:0,hint:0,star:0,mag:0},hist:[]})})]);
