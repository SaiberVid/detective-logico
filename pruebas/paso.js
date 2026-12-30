// Hace la jugada que propone la segunda pista, con los mismos botones que una persona. Se ejecuta dentro de la página
module.exports=()=>{
  const q=s=>document.querySelector(s),todas=s=>[...document.querySelectorAll(s)],a=q('[data-atk]');if(a){a.click();return 'a'}
  const t=q('#strip .tip')?.textContent||'',elige=(s,w)=>{const c=todas(s).find(x=>(x.querySelector('b')?.firstChild||x).textContent.trim()===w);if(!c)return 'falta '+w+' en '+todas(s).map(x=>x.textContent);c.click();return 'c'};
  let m=t.match(/Pulsa Hipótesis y elige (.*)\.$/);if(m){q('[data-hips]').click();return elige('[data-hip]',m[1])}
  m=t.match(/quédate con (.*)\.$/);if(m){q('[data-shut]').click();return elige('[data-cierre]',m[1])}
  m=t.match(/eligiendo (.*?)\. Ya/);return m?elige('[data-ch]',m[1]):'sin instrucción: '+t;
};
