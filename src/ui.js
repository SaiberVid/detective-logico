// ===== Interfaz y combate =====
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// Lo guardado se vuelve a pintar como HTML: si algún texto lleva caracteres de marcado, se descarta todo
const clean=x=>typeof x==='string'?(x[0]==='{'?clean(JSON.parse(x)):!/[<>"&]/.test(x)):!x||typeof x!=='object'||Object.entries(x).every(([k,v])=>clean(k)&&clean(v));
const mem={get(k,d){try{const v=JSON.parse(localStorage.getItem('dnj_'+k));return v!=null&&(d===null||typeof v===typeof d)&&clean(v)?v:d}catch(e){return d}},set(k,v){try{localStorage.setItem('dnj_'+k,JSON.stringify(v))}catch(e){}}};
const opt=Object.assign({aid:1,cut:1,vm:50,vf:80,mmute:0,fmute:0},mem.get('opt',{})),prog=mem.get('prog',{});
for(const [k,d] of [['vm',50],['vf',80]])opt[k]=opt[k]>=0&&opt[k]<=100?+opt[k]:d;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let L=null,S=null,B=null,sel=null,deck='n',msg=null,pl=null,hist=[],anim=[],shoutT=0,peek=null;
// B: {hp,max,hearts,err,hint,star,over}

const findLv=id=>HIPS.find(l=>l.id===id)||LESSONS.find(l=>l.id===id)||LEVELS.find(l=>l.id===id);
const thumb=(m,v,t=1.1)=>drawMon(m,t,v).canvas();
const paint=(root=document)=>root.querySelectorAll('canvas[data-m]').forEach(c=>{const s=c.dataset.m,o=s==='hero'?drawHero(.5,'win').canvas():thumb(s,+c.dataset.v);c.width=o.width;c.height=o.height;c.getContext('2d').drawImage(o,0,0)});
const artC={};const cardArt=k=>artC[k]??=drawCard(k).canvas().toDataURL();
const seq=l=>l.p.map(x=>show(parse(x))).join(',  ')+'  ∴  '+show(parse(l.c));
const medal=id=>{const g=prog[id];return '<span class="med" aria-label="'+(g?['','Bronce','Plata','Oro'][g]:'Sin vencer')+'">'+[1,2,3].map(i=>'<i class="'+(g>=i?'on':'')+'">★</i>').join('')+'</span>'};

// ---------- Portada ----------
function home(tab){
  L=null;S=null;mem.set('battle',null);document.body.className='home';if(AC)music();
  tab=tab||mem.get('tab','tut');mem.set('tab',tab);
  const done=LEVELS.filter(l=>prog[l.id]).length,dl=[...LESSONS,...HIPS].filter(l=>prog[l.id]).length;
  const row=(l,extra)=>'<button class="foe'+(l.boss?' boss b'+l.boss:'')+(prog[l.id]?' won':'')+'" data-lv="'+l.id+'"><canvas data-m="'+l.m+'" data-v="'+(l.v||0)+'"></canvas><span class="ft"><b>'+(l.lesson&&!l.hip?esc(CARD[l.card].nom)+' <em>'+l.card+'</em>':esc(l.n))+'</b><span class="fq">'+seq(l)+'</span>'+'</span>'+medal(l.id)+'</button>';
  $('#app').innerHTML='<header class="cover"><canvas id="cv"></canvas><h1 class="vh">El detective lógico</h1></header>'+
  '<nav class="tabs" role="tablist">'+[['tut','Tutorial',dl+'/'+(LESSONS.length+HIPS.length)],['arc','Arcade',done+'/'+LEVELS.length],['car','Cartas',Object.keys(CARD).length],['lab','Crear','']].map(([k,n,c])=>'<button role="tab" aria-selected="'+(tab===k)+'" data-tab="'+k+'">'+n+(c?' <small>'+c+'</small>':'')+'</button>').join('')+'</nav><main class="page">'+
  (tab==='tut'?'<p class="lead">Una lección corta por carta. Las nueve primeras son las reglas básicas; las especiales y las mágicas son atajos. Si las hipótesis no te quedan claras, tienes su propio curso.</p>'+[['Cartas normales',0,9],['Cartas especiales',9,14],['Cartas mágicas',14,17]].map(([n,a,b])=>'<h2>'+n+'</h2><div class="foes">'+LESSONS.slice(a,b).map(l=>row(l)).join('')+'</div>'+(a?'':'<h2>Hipótesis <small>qué son y cuándo usarlas</small></h2><div class="bar guia"><button class="btn" data-guia>Cuándo suponer</button><button class="btn" data-quiz>Practicar: ¿qué supones?</button></div><div class="foes">'+HIPS.map(l=>row(l)).join('')+'</div>')).join(''):
   tab==='arc'?'<div class="bar"><button class="big" data-rnd>Combate al azar</button>'+tog('aid','Ayudas')+'</div><p class="note">'+(opt.aid?'Con ayudas se iluminan las cartas y las líneas que cumplen los requisitos.':'Sin ayudas nada se ilumina: eliges tú y un fallo cuesta un corazón.')+'</p>'+ZONES.map(z=>'<h2>'+z.n+' <small>'+z.d+'</small></h2><div class="foes">'+z.lv.map(l=>row(l)).join('')+'</div>').join(''):
   tab==='car'?'<p class="lead">Toca una carta para verla grande y darle la vuelta.</p>'+Object.values(DECKS).map(d=>'<h2>'+d.n+'</h2><div class="album">'+d.keys.map(k=>cardHTML(k,'data-see="'+k+'"')).join('')+'</div>').join('')+
     '<p class="note">Con las cartas normales se puede demostrar todo. Las especiales y las mágicas son atajos: ahorran pasos, pero bajan la medalla.</p>':
   labHTML())+'<section class="set"><h2>Ajustes</h2>'+mixHTML()+'<div class="bar">'+tog('aid','Ayudas')+tog('cut','Retrato al atacar')+'</div><p class="note">La portada (hecha con Gemini), los retratos y las voces están generados con inteligencia artificial; la música, los monstruos y las cartas están hechos por código. Fuentes DotGothic16 y Jersey 10, con licencia SIL OFL 1.1.</p><p class="note"><b>Privacidad.</b> El juego no pide datos, no usa cookies ni estadísticas y no envía nada: tu progreso se queda en este navegador.</p><p class="note">Made by saibervid.</p><p class="note"><b>Entrenador de deducción natural.</b> Los ejercicios son de práctica. La forma de anotar las reglas puede cambiar según el libro o el profesor.</p></section></main>';
  paint($('#app'));drawCover();if(tab==='lab')labBind();
}
const tog=(k,n)=>'<button class="tog" role="switch" aria-checked="'+!!opt[k]+'" data-opt="'+k+'"><i></i>'+n+'</button>';
const mixHTML=()=>'<div class="mix">'+[['m','Música'],['f','Voz y efectos']].map(([k,n])=>'<div><button class="btn mute" data-mute="'+k+'" aria-pressed="'+!!opt[k+'mute']+'">'+(opt[k+'mute']?'Activar':'Silenciar')+'</button><label>'+n+' <output>'+(opt[k+'mute']?'silencio':opt['v'+k]+' %')+'</output><input type="range" min="0" max="100" step="5" value="'+opt['v'+k]+'" data-vol="'+k+'"></label></div>').join('')+'</div>';
const remix=()=>{mem.set('opt',opt);volumes();music();document.querySelectorAll('.mix').forEach(m=>['m','f'].forEach((k,i)=>{const r=m.children[i];r.querySelector('output').textContent=opt[k+'mute']?'silencio':opt['v'+k]+' %';const b=r.querySelector('.mute');b.textContent=opt[k+'mute']?'Activar':'Silenciar';b.setAttribute('aria-pressed',!!opt[k+'mute'])}));const h=$('#snd');if(h)h.classList.toggle('off',!!opt.mmute||!opt.vm)};
function mixer(){const d=$('#dlg');d.innerHTML='<div class="shade" data-x></div><div class="kb" role="dialog" aria-label="Sonido"><h2>Sonido</h2>'+mixHTML()+'<button class="big" data-x>Listo</button></div>';d.hidden=false}
function drawCover(t=.6){const c=$('#cv');if(c)('full' in c.dataset?drawTitulo:drawMenu)(c,t)}
function cardHTML(k,attr='',cls=''){const c=CARD[k];return '<button class="card '+c.tier+' '+cls+'" '+attr+' aria-label="'+esc(c.nom)+'"><span class="k">'+k+'</span>'+(c.tier==='n'?'':'<span class="st">'+(c.tier==='m'?'✦':'★')+'</span>')+'<img src="'+cardArt(k)+'" alt=""><span class="cn">'+esc(c.nom)+'</span></button>'}
// Carta grande, con giro
function seeCard(k,use){
  const c=CARD[k],d=$('#dlg');
  d.innerHTML='<div class="shade" data-x></div><div class="bigwrap"><button class="flip" id="flip" aria-label="Girar la carta"><span class="face front card '+c.tier+'"><span class="bh"><b>'+esc(c.nom)+'</b><em>'+k+'</em></span><img src="'+cardArt(k)+'" alt=""><span class="ty">'+TIER[c.tier]+'</span><span class="jp" lang="ja">'+c.jp+'<small>'+c.ro+'</small></span><span class="tx"><b>Requisitos</b>'+esc(c.req)+'</span><span class="tx"><b>Efecto</b>'+esc(c.ef)+'</span><i class="turn">Toca para girar</i></span>'+
  '<span class="face back card '+c.tier+'"><span class="bh"><b>'+esc(c.mote)+'</b><em>'+k+'</em></span><span class="ej">'+c.ej.map(r=>{const p=r.split('|'),ind=p.length>2;const [a,b]=ind?p.slice(1):p;return '<span class="'+(ind?'in':'')+'"><b>'+esc(a.trim())+'</b><i>'+esc(b)+'</i></span>'}).join('')+'</span><span class="tx"><b>Cuándo usarla</b>'+esc(c.uso)+'</span><span class="tx"><b>Ojo</b>'+esc(c.ojo)+'</span>'+(STAR(k)?'<span class="tx"><b>Medalla</b>'+(c.tier==='m'?'Es una equivalencia: ahorra pasos, pero baja la medalla.':'Es un atajo que se puede demostrar con cartas normales. Usarla baja la medalla.')+'</span>':'')+'<i class="turn">Toca para girar</i></span></button><div class="bar">'+(use?'<button class="big" data-use="'+k+'">Elegir esta carta</button>':'')+'<button class="btn" data-x>Cerrar</button></div></div>';
  d.hidden=false;SFX.flip();const f=$('#flip');f.onclick=()=>{f.classList.toggle('on');SFX.flip()};f.focus({preventScroll:true});
}
const closeDlg=()=>{$('#dlg').hidden=true;$('#dlg').innerHTML=''};

// ---------- Crear tu propio monstruo ----------
const LAB0={p:['P→Q','¬Q∨R'],c:'P→R'};let lab=mem.get('lab',LAB0);
// lo guardado puede estar dañado: si no son fórmulas correctas, se empieza de cero
try{lab.p.forEach(x=>x&&parse(x));parse(lab.c)}catch(e){lab=LAB0}
function labHTML(){
  return '<p class="lead">Mete aquí cualquier ejercicio y lucha contra él. Antes compruebo que el razonamiento sea válido.</p><div class="lab"><h2>Premisas</h2>'+lab.p.map((x,i)=>'<div class="lf"><button class="inp" data-lab="'+i+'">'+esc(x?show(parse(x)):'Toca para escribir')+'</button><button class="btn" data-del="'+i+'" aria-label="Quitar premisa">✕</button></div>').join('')+(lab.p.length<6?'<button class="btn" data-lab="'+lab.p.length+'">Añadir premisa</button>':'')+'<h2>Conclusión</h2><div class="lf"><button class="inp" data-lab="c">'+esc(show(parse(lab.c)))+'</button></div><button class="big" data-go>Invocar monstruo</button><p id="labm" class="note" role="status"></p></div>';
}
function labBind(){
  const re=()=>{mem.set('lab',lab);home('lab')};
  document.querySelectorAll('[data-lab]').forEach(b=>b.onclick=()=>{const k=b.dataset.lab;kbd('Escribe la fórmula',[...'PQRSTWABCDEF'],k==='c'?lab.c:lab.p[k]||'',f=>{const s=show(f).replace(/ /g,'');if(k==='c')lab.c=s;else lab.p[k]=s;re()})});
  document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{lab.p.splice(+b.dataset.del,1);re()});
  $('[data-go]').onclick=()=>{
    const P=lab.p.map(parse),C=parse(lab.c),A=atomsOf([...P,C]),out=$('#labm');
    if(A.length>7){out.textContent='Usa como mucho siete letras distintas.';return}
    const sm=Sem(A);
    if(!sm.follows(P,C)){const m=sm.all(P)&~sm.ev(C);let v=0;while(!(m>>BigInt(v)&1n))v++;out.innerHTML='<b>No es válido, así que no se puede demostrar.</b> Contraejemplo: '+A.map((a,j)=>a+' = '+(v>>j&1?'V':'F')).join(', ')+'. Las premisas salen verdaderas y la conclusión falsa.';SFX.no();return}
    const ms=Object.keys(MON),m=ms[(lab.p.join()+lab.c).split('').reduce((a,x)=>a+x.charCodeAt(0),0)%ms.length];
    start({id:'lab',m,v:0,n:'Tu monstruo',p:lab.p,c:lab.c,bg:'castle',own:1});
  };
}
// Teclado de fórmulas
function kbd(title,atoms,init,ok){
  let s=init||'';const d=$('#dlg');
  const draw=()=>{let f=null,e='';try{f=parse(s)}catch(x){e=s?x.message:'Construye la fórmula con los botones'}
    d.innerHTML='<div class="shade" data-x></div><div class="kb" role="dialog" aria-label="'+esc(title)+'"><h2>'+esc(title)+'</h2><output class="scr">'+esc(f?show(f):s||' ')+'</output><p class="note">'+(e||'Fórmula correcta')+'</p><div class="keys">'+atoms.map(a=>'<button data-k="'+a+'">'+a+'</button>').join('')+'</div><div class="keys op">'+[...'¬∧∨→()'].map(a=>'<button data-k="'+a+'">'+a+'</button>').join('')+'</div><div class="bar"><button class="btn" data-k="del">Borrar</button><button class="btn" data-x>Cancelar</button><button class="big" data-ok '+(f?'':'disabled')+'>Usar</button></div></div>';
    d.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{SFX.tap();s=b.dataset.k==='del'?s.slice(0,-1):s+b.dataset.k;draw()});
    d.querySelector('[data-ok]').onclick=()=>{closeDlg();ok(f)}};
  d.hidden=false;draw();
}

// ---------- Combate ----------
const snap=()=>({S:JSON.stringify(S),hp:B.hp,star:B.star,mag:B.mag});
function calcPlan(){
  if(L.sol){const s=L.sol.filter(x=>!S.lines.some(l=>eq(l.f,x.f)));return {steps:s}}
  return plan(S,250);
}
function start(l,saved){
  L=l;sel=null;hist=[];anim=[];deck='n';msg=null;document.body.className='fight';
  if(saved){S=saved.S;B=saved.B;hist=saved.hist||[]}
  else{S=newProof(l.p.map(parse),parse(l.c));B={hearts:3,err:0,hint:0,star:0,mag:0}}
  pl=calcPlan();
  if(!saved){B.max=B.hp=pl.steps?pl.steps.length:10}
  if(l.lesson){deck=l.hip?'n':Object.keys(DECKS).find(k=>DECKS[k].keys.includes(l.card));msg=l.hip?coach():{t:l.say,k:'say'}}
  else if(!saved)msg={t:l.own?'Tu ejercicio ha cobrado vida. '+guia():(l.boss?'Un jefe. ':'')+guia(),k:'say'};
  $('#app').innerHTML='<section class="scene"><canvas id="sc"></canvas><div class="hud"><button class="ic" data-home aria-label="Salir del combate">✕</button><button class="ic'+(opt.mmute||!opt.vm?' off':'')+'" id="snd" data-mixer aria-label="Sonido">♪</button><span id="hearts"></span><div class="hpb"><span id="mn"></span><div class="hp"><i id="hpi"></i></div></div></div></section><section id="goal"></section><section id="field"></section><section id="strip"></section><section id="hand"></section>';
  scrollTo(0,0);bgC=null;render();save();loop();music();
  if(l.lesson&&!saved)setTimeout(()=>{if(L===l)l.hip?seeIntro(l):seeCard(l.card)},350);
}
const save=()=>{if(L)mem.set('battle',B.over?null:{id:L.id,own:L.own?L:null,S,B,hist})};
const snapState=()=>L&&!B.over?{id:L.id,own:L.own?L:null,S,B,hist}:document.body.className==='home'?{menu:1}:null;
const clone=()=>({lines:S.lines.slice(),boxes:S.boxes.slice(),concl:S.concl});
const top_=()=>S.boxes.at(-1);
const need=(k,mode)=>mode==='open'?(k==='E∨'?1:0):CARD[k].n;
const modes=k=>k==='I→'||k==='I¬'?(top_()&&top_().rule!=='E∨'?['close','open']:['open']):k==='E∨'?(top_()?.rule==='E∨'?['close','open']:['open']):[null];
// ¿es legal esta selección completa?
function legal(k,mode,ls){
  const a=ls[0]!=null&&S.lines[ls[0]].f,m={r:k,mode,sel:ls,side:'a'};
  m.f=k==='I∨'?Bin('∨',a,a):S.concl;
  try{play(clone(),m);return true}catch(e){return false}
}
function okLines(k,mode,pre=[]){
  const n=need(k,mode),r=new Set(),N=S.lines.length;if(!n)return r;
  if(pre.length>=n)return r;
  for(let i=0;i<N;i++){if(pre.includes(i))continue;
    if(n-pre.length===1){if(legal(k,mode,[...pre,i]))r.add(i)}
    else for(let j=0;j<N;j++)if(j!==i&&legal(k,mode,[i,j])){r.add(i);break}}
  return r;
}
const usable=k=>modes(k).some(m=>need(k,m)===0||okLines(k,m).size>0);
const hands=()=>L.cards?DECKS[deck].keys.filter(k=>L.cards.includes(k)):DECKS[deck].keys;
const CAJA=['I→','I¬','E∨'];
function pick(k){
  if(B.over)return;SFX.tap();
  // estas tres cartas trabajan con hipótesis: o se supone algo o se cierra lo que ya está abierto
  if(CAJA.includes(k)){sel=null;render();return top_()&&(top_().rule==='E∨'||cierres().o.some(c=>c.k===k))?seeShut():seeHips(k)}
  if(sel&&sel.k===k){sel=null;render();return}
  sel={k,mode:null,ls:sel&&!sel.k?sel.ls:[]};const n=need(k,sel.mode);if(sel.ls.length>n)sel.ls=sel.ls.slice(-n);if(!n)sel.ls=[];
  msg=null;render();
}
// ---------- Hipótesis libres ----------
// Se puede suponer cualquier fórmula; las sugerencias salen de la forma de lo que buscas y de lo que tienes
const ventana=(t,h)=>{const d=$('#dlg');d.innerHTML='<div class="shade" data-x></div><div class="hipw" role="dialog" aria-label="'+esc(t)+'"><div class="ph"><b>'+esc(t)+'</b><button class="btn sm" data-x aria-label="Cerrar">✕</button></div>'+h+'</div>';d.hidden=false;d.querySelector('.hips button,.big')?.focus({preventScroll:true})};
const conHip=()=>['I→','I¬','E∨'].filter(k=>!L.cards||L.cards.includes(k));
const usar=k=>conHip().includes(k);
const hipDe=st=>st.r==='I→'?st.f.a:st.r==='E∨'?st.use[0].a:st.f; // qué se supone en un paso del plan
function sugs(){
  const g=goalOf(S),o=new Map(),av=S.lines.filter((l,i)=>canUse(S,i)).map(l=>l.f),has=f=>av.some(x=>eq(x,f)),ad=(f,q,k)=>{if(!has(f)&&!o.has(show(f)))o.set(show(f),{f,q,k})};
  if(g?.t==='→'&&usar('I→'))ad(g.a,'Buscas '+show(g)+': supón su izquierda y llega a '+show(g.b)+'.','I→');
  if(g?.t==='¬'&&usar('I¬'))ad(g.a,'Buscas '+show(g)+': supón '+show(g.a)+' y encuentra un choque.','I¬');
  if(usar('E∨'))av.forEach(f=>{if(f.t==='∨'&&!has(f.a)&&!has(f.b))ad(f.a,'Tienes '+show(f)+': este es el primer caso; después irá '+show(f.b)+'.','E∨')});
  if(g&&g.t!=='¬'&&g.t!=='→'&&usar('I¬'))ad(Not(g),'Si no ves camino directo a '+show(g)+': supón lo contrario y busca un choque.','I¬');
  if(usar('I→'))universe().forEach(f=>{if(f.t==='→'&&!has(f)&&o.size<4)ad(f.a,'Te daría '+show(f)+' si llegas a '+show(f.b)+'.','I→')});
  if(g===null&&usar('I→'))av.forEach(f=>{if(f.t==='¬'&&f.a.t==='→'&&o.size<4)ad(f.a.a,'Para construir '+show(f.a)+', que choca con '+show(f)+'.','I→')});
  // la que propone la pista está siempre, para que nadie se quede sin salida
  const st=pl.steps?.find(x=>x.mode==='open'),v=[...o.values()];
  if(st&&st===pl.steps[0]&&!v.slice(0,5).some(x=>eq(x.f,hipDe(st))))v.splice(Math.min(4,v.length),0,{f:hipDe(st),q:st.r==='E∨'?'Es un lado de '+show(st.use[0])+': prueba por casos.':st.r==='I→'?'Te daría '+show(st.f)+' si llegas a '+show(st.f.b)+'.':'Si provoca un choque, tendrás '+show(Not(hipDe(st)))+'.',k:st.r});
  return v.slice(0,5);
}
const PARA={'I→':'I→ sirve para demostrar una flecha A → B. Supón A; cuando llegues a B, cierras la caja.','I¬':'I¬ sirve para demostrar ¬A. Supón A; cuando aparezca un choque, cierras la caja.','E∨':'E∨ sirve cuando tienes A ∨ B. Supón un lado, llega a algo y después haz lo mismo con el otro.'};
function seeHips(k){
  const o=sugs(),mia=x=>!k||x.k===k,fila=(x,i)=>mia(x)?'<button data-hip="'+i+'"><b>'+show(x.f)+' <em>'+x.k+'</em></b><small>'+x.q+'</small></button>':'',l=o.map(fila).join('');
  ventana('¿Qué quieres suponer?','<p>'+(k?PARA[k]:'Imagina que algo es cierto y mira adónde te lleva. Puedes suponer lo que quieras: se abre una caja y decides cómo cerrarla cuando llegues a algo.')+'</p>'+(l?'<h3>Sugerencias</h3><div class="hips">'+l+'</div>':k?'<p>Ahora mismo no veo nada que pida '+k+'.</p>':'')+'<div class="bar"><button class="big" data-otra>Escribir otra</button>'+(k?'<button class="btn" data-hips>Ver todas</button>':'<button class="btn" data-guia>Cuándo suponer</button>')+(k?'<button class="btn" data-see="'+k+'">Ver carta</button>':'')+'</div>');
}
function suponer(f){closeDlg();sel={k:'I→',mode:'libre',ls:[]};attack({r:'H',f})}
// Todas las formas de cerrar la caja abierta con lo que hay dentro
function cierres(){
  const b=top_(),hf=S.lines[b.h].f,dentro=S.lines.map((l,i)=>i).filter(i=>i!==b.h&&inBox(S,i)),sc=cur(S).slice(0,-1),fuera=S.boxes.length>1?S.boxes.at(-2).goal:S.concl,o=[],F=i=>S.lines[i].f;
  let nota='',trae=null;
  const ad=(f,k,ls,q,mas={})=>{if(!o.some(x=>x.k===k&&eq(x.f,f)))o.push({f,k,ls,q,...mas,p:(fuera&&eq(f,fuera)?4:0)+(k===(b.rule==='libre'?b.por:b.rule)?2:0)+(mas.p||0)})};
  if(b.rule==='E∨'){
    dentro.slice().reverse().forEach(i=>{if(b.phase===1)ad(F(i),'E∨',[i],'Pasar al segundo caso con este final.',{p:b.goal&&eq(F(i),b.goal)?3:0});else if(eq(F(i),F(b.c1)))ad(F(i),'E∨',[i],'Los dos casos acaban igual.')});
    if(!o.length)nota=b.phase===1?'Deduce algo a partir de '+show(hf)+' antes de pasar al otro caso.':'Este caso tiene que acabar en '+show(F(b.c1))+', igual que el primero.';
  }else{
    if(usar('I¬')){
      const todo=[b.h,...dentro],vis=S.lines.map((l,i)=>i).filter(i=>canUse(S,i));
      for(const x of todo)for(const y of todo)if(isNeg(F(y),F(x)))ad(Not(hf),'I¬',[x,y],'Hay un choque: líneas '+(x+1)+' y '+(y+1)+'.',{p:1});
      if(!o.length)for(const x of vis)for(const y of vis)if(!nota&&isNeg(F(y),F(x))){const f=[x,y].filter(i=>!inBox(S,i));if(f.length<2||b.por==='I¬')nota='Hay un choque entre las líneas '+(x+1)+' y '+(y+1)+', pero '+(f.length>1?'las dos están':'la '+(f[0]+1)+' está')+' fuera de la caja. Tiene que estar todo dentro.';trae=f[0]}
    }
    if(usar('E∨')){const or=S.lines.findLastIndex(l=>pre(l.scope,sc)&&l.f.t==='∨'&&(eq(l.f.a,hf)||eq(l.f.b,hf)));
      if(or>=0)dentro.slice().reverse().forEach(i=>ad(F(i),'E∨',[i],'Primer caso terminado: ahora supones '+show(otro(F(or),hf))+'.',{or,p:b.goal&&eq(F(i),b.goal)?1:0}))}
    if(usar('I→'))dentro.slice().reverse().forEach(i=>ad(Bin('→',hf,F(i)),'I→',[i],'Has supuesto '+show(hf)+' y has llegado a '+show(F(i))+'.'));
    if(b.goal&&!dentro.some(i=>eq(F(i),b.goal))){const i=S.lines.findLastIndex((l,i)=>canUse(S,i)&&eq(l.f,b.goal));if(i>=0){trae=i;nota='Ya tienes '+show(b.goal)+' en la línea '+(i+1)+(i===b.h?', pero es la propia hipótesis. Repítela para poder cerrar.':', pero está fuera de la caja. Tráela dentro y podrás cerrar.')}}
    if(!o.length&&!nota)nota='En la caja solo está la hipótesis. Deduce algo con ella, o trae una línea de fuera con It.';
  }
  return {o:o.sort((x,y)=>y.p-x.p).slice(0,6),nota,trae,fuera};
}
function seeShut(){
  const {o,nota,trae,fuera}=cierres(),dos=c=>c.k==='E∨'&&top_().phase!==2;
  ventana(o.length?'¿Qué te llevas de la caja?':'Todavía no se puede cerrar',(nota?'<p>'+nota+'</p>'+(trae==null?'':'<div class="bar"><button class="big" data-trae="'+trae+'">Copiar la línea '+(trae+1)+' con It</button></div>'):'')+(o.length?'<p>Al cerrar, lo de dentro deja de poder usarse.</p><div class="hips">'+o.map((c,i)=>'<button data-cierre="'+i+'"><b>'+show(c.f)+' <em>'+c.k+'</em></b><small>'+(fuera&&eq(c.f,fuera)&&!dos(c)?'Es lo que buscas. ':'')+c.q+'</small></button>').join('')+'</div>':trae==null?'<div class="bar"><button class="big" data-x>Seguir</button></div>':'')+(top_().rule==='E∨'&&top_().phase===2?'':'<div class="bar"><button class="btn" data-hips>Suponer algo más</button></div>'));
}
// ---------- Curso de hipótesis ----------
const MINI=r=>'<span class="ej">'+r.map((x,i)=>{const [n,f,j]=x.split('|');return '<span class="'+(n?'in':'')+(n&&j==='H'&&i&&r[i-1][0]==='1'?' otra':'')+'"><b>'+f+'</b><i>'+j+'</i></span>'}).join('')+'</span>';
function seeIntro(l){ventana(l.n,'<p class="gr">'+esc(l.t[0])+'</p>'+l.t.slice(1).map(x=>'<p>'+esc(x)+'</p>').join('')+'<div class="bar"><button class="big" data-x>Empezar</button></div>')}
function seeGuia(){
  ventana('Cuándo suponer','<p>Mira la forma de lo que <b>buscas</b> y de lo que <b>tienes</b>, por este orden:</p><ol class="guia"><li><b>¿Sale directo?</b> Si una carta ya te da lo que buscas, no supongas nada.</li><li><b>Buscas A → B.</b> Supón A y llega a B. Cierras con I→.'+MINI(['1|A|H','1|B|…','|A → B|I→'])+'</li><li><b>Buscas ¬A.</b> Supón A y encuentra un choque. Cierras con I¬.'+MINI(['1|A|H','1|B|…','1|¬B|…','|¬A|I¬'])+'</li><li><b>Tienes A ∨ B.</b> Supón A y llega a C; después supón B y llega también a C. Cierras con E∨.'+MINI(['|A ∨ B|P','1|A|H','1|C|…','1|B|H','1|C|…','|C|E∨'])+'</li><li><b>Nada de lo anterior.</b> Supón lo contrario de lo que buscas. El choque te da ¬¬A, y con E¬ sale A.</li></ol><h3>Tres errores típicos</h3><ul class="guia"><li>Suponer lo que quieres demostrar. Tienes que llegar a ello, no empezar por ello.</li><li>Usar una línea de una caja ya cerrada.</li><li>Dejar una caja abierta al terminar. La conclusión va fuera de todas.</li></ul><div class="bar"><button class="big" data-x>Entendido</button></div>');$('.hipw').scrollTop=0;
}
let qz={i:0,ok:0};
function quiz(i,ok){
  qz={i,ok};if(i>=QUIZ.length)return ventana('¿Qué supones?','<p class="gr">'+ok+' de '+QUIZ.length+'</p><p>'+(ok===QUIZ.length?'Perfecto. Ya sabes qué suponer mirando solo la forma.':'Repasa «Cuándo suponer» y vuelve a intentarlo.')+'</p><div class="bar"><button class="big" data-quiz>Repetir</button><button class="btn" data-guia>Cuándo suponer</button></div>');
  const [p,c,o]=QUIZ[i];
  ventana('¿Qué supones? '+(i+1)+'/'+QUIZ.length,'<div class="sheet qz">'+p.map(x=>'<p>Tienes <b>'+show(parse(x))+'</b></p>').join('')+'<p>Buscas <b>'+show(parse(c))+'</b></p></div><div class="hips">'+o.map((x,j)=>'<button data-resp="'+j+'"><b>'+(/^[^a-z]+$/.test(x)?show(parse(x)):x)+'</b></button>').join('')+'</div><div id="qr" role="status"></div>');
}
function quizResp(j){
  const [,,,b,q]=QUIZ[qz.i],si=j===b;if(si)qz.ok++;SFX[si?'win':'no']();
  document.querySelectorAll('[data-resp]').forEach((x,i)=>{x.disabled=true;x.classList.toggle('bien',i===b);x.classList.toggle('mal',i===j&&!si)});
  $('#qr').innerHTML='<p>'+(si?'Eso es. ':'No. ')+esc(q)+'</p><div class="bar"><button class="big" data-sig="'+(qz.i+1)+'">Siguiente</button></div>';$('[data-sig]').focus();$('#qr').scrollIntoView({block:'nearest'});
}
function tapLine(i){
  if(B.over)return;SFX.tap();
  if(!sel)sel={k:null,ls:[]};
  const p=sel.ls.indexOf(i);if(p>=0)sel.ls.splice(p,1);
  else{const n=sel.k?need(sel.k,sel.mode):2;sel.ls.push(i);if(sel.ls.length>n)sel.ls.shift()}
  if(!sel.k&&!sel.ls.length)sel=null;msg=null;render();
}
// Fórmulas candidatas para las cartas que piden elegir
function universe(){const o=new Map();const g=goalOf(S);if(g)subs(g,o);subs(S.concl,o);S.lines.forEach(l=>subs(l.f,o));return [...o.values()]}
function choices(){
  const {k,mode,ls}=sel,g=goalOf(S),U=universe(),out=new Map(),add=(f,label)=>{const s=show(f);if(!out.has(s))out.set(s,{f,label:label||s})};
  if(ls.length<need(k,mode))return null;
  if(k==='E∧'){const f=S.lines[ls[0]].f;if(f.t!=='∧')return null;return {q:'¿Con qué lado te quedas?',o:[{side:'a',f:f.a,label:show(f.a)},{side:'b',f:f.b,label:show(f.b)}],raw:1}}
  if(k==='I∨'){const a=S.lines[ls[0]].f;if(g?.t==='∨'&&(eq(g.a,a)||eq(g.b,a)))add(g);U.forEach(f=>{if(f.t==='∨'&&(eq(f.a,a)||eq(f.b,a)))add(f)});return {q:'¿Qué disyunción quieres formar?',o:[...out.values()],free:'Otra fórmula'}}
  if(k==='QS'){if(!legal(k,mode,ls))return null;if(g)add(g);U.filter(f=>f.t==='p').forEach(f=>add(f));add(S.concl);return {q:'Pide lo que quieras:',o:[...out.values()].slice(0,8),free:'Otra fórmula'}}
  return null;
}
const REQT={'It':'Toca la línea que quieres copiar aquí.','I∧':'Toca A y luego B, en el orden que quieras escribir.','E∧':'Toca una conjunción A ∧ B.','I∨':'Toca la línea que ya tienes.','E→':'Toca la implicación A → B y su izquierda, A.','E¬':'Toca una doble negación ¬¬A.','MT':'Toca A → B y ¬B.','SH':'Toca A → B y B → C.','SD':'Toca A ∨ B y la negación de un lado.','DM':'Toca una fórmula con la forma ¬(A ∧ B) o ¬(A ∨ B), o su versión repartida.','CO':'Toca una implicación.','IM':'Toca A → B, o bien ¬A ∨ B.','Res':'Toca A ∨ B y ¬A ∨ C.','QS':'Toca una contradicción: A y ¬A.'};
function attack(extra={}){
  const {k,mode,ls}=sel,m={r:k,mode,sel:ls.slice(),...extra},before=snap(),wasPhase=top_()?.phase,n0=S.lines.length;
  try{play(S,m)}catch(e){
    if(e instanceof Nota){msg={t:e.message,k:'tip'};sel.ls=[];SFX.no();return render()}
    if(!(e instanceof Miss))throw e;
    B.err++;B.hearts--;msg={t:e.message,k:'bad'};sel.ls=[];
    fx('mon');voice('hit');setTimeout(SFX.hurt,150);
    if(B.hearts<=0){B.over='lose';setTimeout(()=>endScreen(false),1100);voice('lose')}
    render();save();return;
  }
  hist.push(before);if(CARD[k].tier==='m')B.mag++;else if(STAR(k))B.star++;
  const opened=S.lines.at(-1).r==='H',casoTwo=opened&&k==='E∨'&&mode==='close';
  const old=B.hp;pl=calcPlan();const now=pl.steps?pl.steps.length:pl.bad||pl.libre?old:Math.max(1,old-1);
  const win=proofDone(S);B.hp=win?0:Math.max(1,Math.min(old,now));const dmg=old-B.hp;
  const c=CARD[k],name=opened?(casoTwo?{jp:'場合分け',ro:'BAAI WAKE',es:'Segundo caso: supones '+show(S.lines.at(-1).f),v:'caso'}:{jp:'仮定',ro:'KATEI',es:'Hipótesis: supones '+show(S.lines.at(-1).f),v:'H'}):{jp:c.jp,ro:c.ro,es:c.es,v:k};
  const D=opt.cut?CUT:0,lv=L;SFX.cut();shout(name,c.tier);voice(name.v);
  setTimeout(()=>{if(L!==lv)return;SFX.throw();fx('atk',{k,dmg,crit:dmg>2||STAR(k),win});setTimeout(dmg?(dmg>2||win?SFX.crit:SFX.hit):SFX.block,430)},D);
  sel=null;
  if(win){B.over='win';msg={t:'¡Demostrado!',k:'ok'};finish();setTimeout(()=>{voice('win');SFX.win()},1000+D);setTimeout(()=>endScreen(true),2100+D)}
  else if(pl.bad&&opt.aid)msg={t:'Jugada legal, pero desde esta caja no se puede llegar a '+(S.boxes[pl.k-1]?.goal?show(S.boxes[pl.k-1].goal):'una contradicción')+'. Mejor deshazla.',k:'bad'};
  else if(opened)msg=L.hip&&pl.steps?coach():abierta();
  else if(L.hip&&pl.steps)msg=coach();
  else if(pl.libre)msg={t:'Sigues explorando con '+show(S.lines[S.boxes[pl.k-1].h].f)+'. Cierra la caja cuando quieras.',k:'say'};
  else if(!dmg)msg={t:'Jugada válida, pero no te acerca al final. El monstruo la ha bloqueado. '+(lista()||S.boxes.length?guia():''),k:'say'};
  else msg=null;
  render();save();
}
function undo(){if(!hist.length||B.over)return;const h=hist.pop();S=JSON.parse(h.S);B.hp=h.hp;B.star=h.star;B.mag=h.mag;sel=null;pl=calcPlan();msg={t:'Última jugada deshecha.',k:'say'};SFX.tap();render();save()}
function finish(){
  const g=B.err+B.hint+B.star+B.mag===0?3:B.err+B.hint<=1&&!B.star&&!B.mag?2:1;B.medal=L.lesson?3:g;
  if(!L.own){prog[L.id]=Math.max(prog[L.id]||0,B.medal);mem.set('prog',prog)}
}
// ---------- Pistas ----------
function why(st){
  const g=goalOf(S),G=g&&show(g),f=st.f&&show(st.f);
  if(st.mode==='open'){
    if(st.r==='I→')return g&&eq(st.f,g)?'Buscas '+G+', una implicación: supón '+show(st.f.a)+' y llega a '+show(st.f.b)+'.':'Te falta '+f+' para poder usar otra línea. Constrúyela: supón '+show(st.f.a)+' y llega a '+show(st.f.b)+'.';
    if(st.r==='I¬')return g&&eq(st.res,g)?'Buscas una negación, '+G+': supón '+f+' y provoca un choque.':'No hay camino directo a '+show(st.f.t==='¬'?st.f.a:st.res)+'. Reducción al absurdo: supón '+f+' y busca un choque.';
    return 'Tienes '+show(st.use[0])+' y no sabes qué lado es cierto: prueba por casos y llega a '+f+' en los dos.';
  }
  if(st.mode==='close')return st.r==='I¬'?'Ya tienes el choque dentro de la caja. Ciérrala.':st.r==='E∨'&&!st.last?'Este caso ya está. Pasa al segundo.':'Ya has llegado a donde querías. Cierra la caja.';
  return {'It':'Necesitas '+f+' dentro de la caja, y está fuera.','E→':'Una flecha ya tiene su izquierda. Puedes conseguir '+f+'.','E∧':'Dentro de una conjunción está '+f+', y te hace falta.','I∧':'Junta dos piezas para formar '+f+'.','I∨':'Forma '+f+' a partir de algo que ya tienes.','E¬':'Hay una doble negación que limpiar.'}[st.r]||CARD[st.r].uso;
}
// Qué consigues al cerrar la caja b
const alCerrar=b=>{const h=S.lines[b.h].f,p=b.rule==='libre'?b.por:b.rule;return p==='I→'?Bin('→',h,b.goal):p==='I¬'?Not(h):p==='E∨'?b.goal:null};
// ¿La caja de arriba ya tiene lo que buscaba?
function lista(){
  const b=top_();if(!b)return false;const d=S.lines.map((l,i)=>i).filter(i=>inBox(S,i));
  if(b.rule==='E∨'&&b.phase===2)return d.some(i=>i!==b.h&&eq(S.lines[i].f,S.lines[b.c1].f));
  if(b.goal)return d.some(i=>i!==b.h&&eq(S.lines[i].f,b.goal));
  return b.goal===null&&d.some(x=>d.some(y=>isNeg(S.lines[y].f,S.lines[x].f)));
}
const botonCaja=()=>{const b=top_();return (b.rule==='E∨'&&b.phase===1)||b.por==='E∨'?'Ir al caso 2':'Cerrar caja'};
// Orientación sin gastar pista: dice en qué momento estás, no qué carta toca
function guia(){
  if(!(opt.aid||L.lesson)||L.sol)return 'Elige una carta.';
  const b=top_(),g=goalOf(S),st=pl.steps?.[0];
  if(b){
    const h=show(S.lines[b.h].f);
    if(lista()){const r=alCerrar(b);return (b.goal?'Has llegado a '+show(b.goal):'Ya tienes el choque')+'. Pulsa '+botonCaja()+(botonCaja()==='Cerrar caja'&&r?' y te llevas '+show(r):'')+'.'}
    const c=cierres();if(c.trae!=null)return c.nota+' Usa la carta It.';
  }
  if(st?.mode==='open'){
    if(st.r==='I→')return g&&eq(st.f,g)?'Buscas una flecha, '+show(g)+'. Es momento de suponer: pulsa Hipótesis.':'Te falta una flecha para seguir. Puedes fabricarla suponiendo su izquierda: pulsa Hipótesis.';
    if(st.r==='E∨')return 'Tienes una disyunción y no sabes qué lado es cierto. Prueba los dos: pulsa Hipótesis.';
    return g?.t==='¬'?'Buscas una negación, '+show(g)+'. Supón lo que niega y busca un choque: pulsa Hipótesis.':'No hay camino directo. Prueba a suponer lo contrario: pulsa Hipótesis.';
  }
  if(!st)return 'Elige una carta.';
  if(b)return 'Estás imaginando '+show(S.lines[b.h].f)+'. '+(b.goal?'Llega a '+show(b.goal):'Busca una fórmula y su negación')+' con tus cartas.';
  return pl.steps.some(x=>x.mode==='open')?'Todavía no hace falta suponer: primero hay algo que sale directo.':'No hace falta suponer nada: sale directo. Elige una carta.';
}
// Esqueleto de lo que falta, dentro del cuaderno: adónde llegar en cada caja y qué queda al cerrarla
function esqueleto(){
  if(!S.boxes.length||B.over)return '';
  const f=[],ya=lista()&&(opt.aid||L.lesson),pon=(n,t,q)=>f.push([n,t,q]),meta=g=>g?show(g):g===null?'B y ¬B':'lo que quieras';
  for(let n=S.boxes.length;n>0;n--){
    const b=S.boxes[n-1],p=b.rule==='libre'?b.por:b.rule,g=b.goal,ext=n>1?S.boxes[n-2].goal:S.concl,r=alCerrar(b);
    if(n===S.boxes.length)pon(n,meta(g),ya?'¡lo tienes!':g===null?'busca un choque':g?'llega aquí':'explora');
    if(p==='E∨'&&(b.phase||1)===1){pon(n,show(otro(S.lines[b.or].f,S.lines[b.h].f)),'segundo caso');pon(n,meta(g),'llega aquí')}
    if(r&&!(ext&&eq(r,ext)))pon(n-1,show(r),'al cerrar');
    pon(n-1,meta(ext),r&&ext&&eq(r,ext)?'al cerrar':n>1?'después':'final');
  }
  return f.map(([n,t,q],i)=>'<'+(i||!ya?'div':'button data-shut')+' class="ln gh'+(i?'':' g0'+(ya?' ya':''))+'"><span class="no">'+(i||!ya?'':'✓')+'</span>'+'<span class="br"></span>'.repeat(n)+'<span class="f">'+t+'</span><span class="ju">'+q+'</span></'+(i||!ya?'div':'button')+'>').join('');
}
// En el curso de hipótesis, qué toca hacer ahora y dónde pulsar
function coach(){
  const st=pl.steps?.[0];if(!st)return msg;
  return {t:why(st)+(st.mode==='open'?' Pulsa Hipótesis y elige '+show(hipDe(st))+'.':st.mode==='close'?' Pulsa '+botonCaja()+'.':' Carta '+st.r+'.'),k:'tip',st:1};
}
// Lo que pasa al abrir una caja, contado según para qué sirve
function abierta(){
  const b=top_(),h=show(S.lines[b.h].f),p=b.rule==='libre'?b.por:b.rule,g=b.goal&&show(b.goal);
  if(b.phase===2)return {t:'Segundo caso: ahora supones '+h+'. Tienes que llegar otra vez a '+g+'.',k:'ok'};
  const c=cierres();if(c.trae===b.h)return {t:'Supones '+h+', que ya es justo lo que buscas aquí. Repítelo con la carta It y podrás seguir.',k:'ok'};
  return {t:'Supones '+h+'. '+(p==='I→'?'Si llegas a '+g+', al cerrar tendrás '+show(Bin('→',S.lines[b.h].f,b.goal))+'.':p==='I¬'?'Si aparece un choque, una fórmula y su negación, al cerrar tendrás '+show(Not(S.lines[b.h].f))+'.':p==='E∨'?'Es el primer caso de '+show(S.lines[b.or].f)+'. Llega a '+g+' y después prueba el otro.':'Puedes explorar: si llegas a X, al cerrar tendrás '+show(Bin('→',S.lines[b.h].f,{t:'p',n:'X'}))+'. No veo que te acerque al final.'),k:'ok'};
}
function hint(){
  if(B.over)return;const lvl=msg?.st!=null?2:1;
  if(!pl.steps){msg={t:pl.libre?'Esta hipótesis no la necesitas para llegar al final. Ciérrala con lo que hayas sacado o deshazla.':pl.bad?'Desde esta caja no se puede llegar a lo que buscas. Deshaz la última jugada.':'Esta vez no encuentro el siguiente paso a tiempo. Prueba a deshacer una jugada.',k:'say'};render();return}
  const st=pl.steps[0],m=toMove(S,st);if(lvl===1&&!L.lesson)B.hint++;
  if(lvl===1){msg={t:why(st),k:'tip',st:1}}
  else if(st.mode)msg={t:(st.mode==='open'?'Pulsa Hipótesis y elige '+show(hipDe(st)):'Pulsa '+botonCaja()+' y quédate con '+show(st.f))+'.',k:'tip',st:1};
  else{deck=Object.keys(DECKS).find(d=>DECKS[d].keys.includes(st.r));sel={k:st.r,mode:st.mode||null,ls:m.sel.slice()};msg={t:'Carta '+st.r+(m.sel.length?' con '+(m.sel.length>1?'las líneas ':'la línea ')+m.sel.map(i=>i+1).join(' y '):'')+(['E∧','I∨','QS'].includes(st.r)?', eligiendo '+show(st.f):'')+'. Ya la tienes preparada.',k:'tip'}}
  SFX.flip();render();save();
}

// ---------- Pintado ----------
// La misma línea, contada con palabras
function glosa(l,St){
  const n=l.refs.map(x=>x+1),f=l.refs.map(x=>show(St.lines[x].f)),t=show(l.f);
  return {P:'Es una premisa: nos la dan por cierta.',H:'Suponemos que '+t+' es cierto y abrimos una caja.',It:'Copiamos la línea '+n[0]+' para tenerla en esta caja.','I∧':'Tenemos '+f[0]+' y tenemos '+f[1]+': los juntamos.','E∧':'La línea '+n[0]+' dice que se cumplen las dos cosas. Nos quedamos con una.','I∨':'Si '+f[0]+' es cierto, también lo es «'+f[0]+' o cualquier otra cosa».','E→':'La línea '+n[0]+' dice que con '+f[1]+' se llega a '+t+', y tenemos '+f[1]+'.','E¬':'Dos negaciones seguidas se anulan.','I→':'Suponiendo '+f[0]+' hemos llegado a '+f[1]+'. Cerramos la caja y nos queda la flecha.','I¬':'Suponer '+f[0]+' nos ha llevado a '+f[1]+' y a '+f[2]+', que no pueden darse a la vez. Así que '+f[0]+' es falso.','E∨':'La línea '+n[0]+' deja dos caminos y los dos acaban en '+t+'. Da igual cuál sea el cierto.'}[l.r]||CARD[l.r].nom+' con '+(n.length>1?'las líneas '+n.join(' y '):'la línea '+n[0])+'. '+CARD[l.r].ef;
}
function lineHTML(i,St,o={}){
  const l=St.lines[i],d=l.scope.length,just=l.r+(l.refs.length?' '+l.refs.map(x=>x+1).join(', '):'');
  return '<'+(o.tag||'button')+' class="ln '+(o.cls||'')+'" data-i="'+i+'"><span class="no">'+(i+1)+'</span>'+'<span class="br"></span>'.repeat(Math.max(0,d-1))+(d?'<span class="br'+(l.r==='H'?' ini':'')+'"></span>':'')+'<span class="f'+(l.r==='H'?' hy':'')+'">'+show(l.f)+(o.badge?'<sup>'+o.badge+'</sup>':'')+'</span><span class="ju">'+just.replace(/^(DM|CO|IM)\b/,'ED')+'</span></'+(o.tag||'button')+'>'+(o.exp?'<p class="gl">'+esc(glosa(l,St))+'</p>':'');
}
function render(){
  if(!L)return;
  $('#hearts').innerHTML=[0,1,2].map(i=>'<i class="'+(i<B.hearts?'':'off')+'">♥</i>').join('');$('#hearts').setAttribute('aria-label',B.hearts+' corazones');
  $('#mn').innerHTML='<span>'+esc(L.n)+'</span><b>'+B.hp+'/'+B.max+'</b>';$('#hpi').style.width=100*B.hp/B.max+'%';
  const g=goalOf(S),chain=[S.concl,...S.boxes.map(b=>b.goal)];
  $('#goal').innerHTML='<span>'+(S.boxes.length?'Ahora buscas':'Buscas')+'</span><b>'+(g?show(g):g===null?'un choque':'lo que quieras desde '+show(S.lines[top_().h].f))+'</b>'+(S.boxes.length&&chain.some(x=>!x!==!g||(x&&g&&!eq(x,g)))?'<small>para conseguir '+chain.map(x=>x?show(x):x===null?'un choque':'explorar').filter((x,i,a)=>i<a.length-1&&x!==a[i+1]).reverse().join(' ‹ ')+'</small>':'');
  const k=sel?.k,act=opt.aid||L.lesson,good=act&&k?okLines(k,sel.mode,sel.ls.length<need(k,sel.mode)?sel.ls:[]):new Set();
  const last=S.lines.length-1;
  $('#field').innerHTML=S.lines.map((l,i)=>{const p=sel?sel.ls.indexOf(i):-1;return lineHTML(i,S,{cls:(p>=0?'on ':'')+(good.has(i)&&p<0?'ok ':'')+(canUse(S,i)?'':'shut ')+(l.r==='P'?'':l.r==='H'?'mine hyp ':'mine ')+(i===last&&l.r!=='P'?'new':''),badge:p>=0&&sel.k&&need(sel.k,sel.mode)>1?p+1:''})}).join('')+esqueleto();
  // panel de jugada
  let h='';
  if(k){
    const n=need(k,sel.mode),full=sel.ls.length===n,ch=full&&choices();
    h='<div class="ph"><b>'+esc(CARD[k].nom)+'</b><button class="btn sm" data-see="'+k+'">Ver carta</button><button class="btn sm" data-cancel aria-label="Cancelar">✕</button></div>';
    if(msg?.k==='tip'||msg?.k==='bad')h+='<p class="'+msg.k+'">'+esc(msg.t)+'</p>';
    if(ch)h+='<p>'+ch.q+'</p><div class="chips">'+ch.o.map((c,i)=>'<button data-ch="'+i+'">'+c.label+'</button>').join('')+(ch.free?'<button class="alt" data-free>'+ch.free+'</button>':'')+'</div>';
    else if(full&&n)h+='<button class="big atk" data-atk>¡Atacar!</button>';
    else if(!msg||msg.k==='say')h+='<p>'+esc(REQT[k])+'</p>';
  }else{
    h=(msg?'<p class="'+msg.k+'">'+esc(msg.t)+'</p>':sel?'<p>Líneas elegidas. Ahora toca una carta.</p>':'<p>'+esc(guia())+'</p>');
    const nh=act&&pl.steps?.[0]?.mode==='open';
    if(!B.over)h+='<div class="bar">'+(conHip().length?'<button class="btn'+(nh?' hipb'+(L.lesson?' want':''):'')+'" data-hips>Hipótesis</button>':'')+(top_()?'<button class="btn'+(act&&lista()?' hipb':'')+'" data-shut>'+botonCaja()+'</button>':'')+'<button class="btn" data-hint>'+(msg?.st?'Más pista':'Pista')+'</button><button class="btn" data-undo '+(hist.length?'':'disabled')+'>Deshacer</button>'+(L.tip?'<button class="btn" data-tip>Consejo</button>':'')+'</div>';
  }
  $('#strip').innerHTML=h;
  // mano
  const ks=hands(),mid=(ks.length-1)/2,ds=Object.entries(DECKS).filter(([,d])=>!L.cards||d.keys.some(x=>L.cards.includes(x)));
  const want=act&&L.lesson&&!k&&pl.steps?.[0]?.r;
  $('#hand').innerHTML='<div class="decks">'+(ds.length>1?ds.map(([x,d])=>'<button data-deck="'+x+'" aria-pressed="'+(deck===x)+'">'+d.n+'</button>').join(''):'<span>'+ds[0][1].n+'</span>')+'</div><div class="fan" style="--n:'+ks.length+'">'+ks.map((x,i)=>{const a=i-mid;return cardHTML(x,'data-card="'+x+'" style="--a:'+a+';--d:'+(Math.abs(a)**1.7*(ks.length>5?1.5:2)).toFixed(1)+'"',(k===x?'up ':'')+(act&&!B.over?(usable(x)?'can ':'cant '):'')+(want===x?'want':''))}).join('')+'</div>';
  fit();
}
// El cuaderno mide lo que ocupan sus líneas más dos en blanco; las cartas van justo debajo y bajan con él.
// Si el panel de jugada crece, se come antes las líneas en blanco para que la mano no salte.
function fit(){
  const f=$('#field');if(!L||!f||!f.lastElementChild)return;
  const wide=matchMedia('(min-width:1000px)').matches,H=$('#app').clientHeight,h=s=>$(s).offsetHeight,ln=f.firstElementChild.offsetHeight,alto=()=>[...f.children].reduce((a,x)=>a+x.offsetHeight,0);let body=(f.classList.remove('corto'),alto());
  // se encoge un instante para medir el panel entero, sin que el cuaderno lo aplaste
  const antes=f.offsetHeight,pos=f.scrollTop;f.style.transition='none';f.style.height=ln+'px';
  const room=H-(wide?0:$('.scene').offsetHeight)-h('#goal')-h('#strip')-h('#hand'),extra=Math.max(0,h('#strip')-115)+Math.max(0,h('#goal')-48);
  if(body>room&&f.querySelector('.gh')){f.classList.add('corto');body=alto()} // sin sitio, del esqueleto solo queda la próxima meta
  const v=Math.max(ln*2.5,Math.min(room,Math.max(body,body+(f.querySelector('.gh')?0:ln*2-extra))));f.style.height=antes+'px';f.scrollTop=pos;f.offsetHeight;f.style.transition='';f.style.height=v+'px';f.style.setProperty('--ln',ln+'px');
  if(!sel){const baja=()=>{f.scrollTop=body-v>0?body-v:0};baja();clearTimeout(f.tb);f.tb=setTimeout(()=>{if(!sel)baja()},280)}
}
// Corte de anime: el detective entra en primer plano gritando el nombre del ataque
const CUT=1250;
const RAYS='<svg class="rays" viewBox="0 0 1200 440" preserveAspectRatio="none" aria-hidden="true"><g><path class="a" d="M663 203.0l237 -1.0v2z"/><path class="a" d="M-537 203.0l237 -1.0v2z"/><path class="a" d="M1097 192.0l208 -5.0v10z"/><path class="a" d="M-103 192.0l208 -5.0v10z"/><path class="b" d="M1039 20.0l269 -1.0v2z"/><path class="b" d="M-161 20.0l269 -1.0v2z"/><path class="b" d="M856 124.0l195 -1.0v2z"/><path class="b" d="M-344 124.0l195 -1.0v2z"/><path class="a" d="M121 290.0l583 -1.0v2z"/><path class="a" d="M-1079 290.0l583 -1.0v2z"/><path class="b" d="M1193 300.0l191 -5.0v10z"/><path class="b" d="M-7 300.0l191 -5.0v10z"/><path class="a" d="M101 28.0l273 -5.0v10z"/><path class="a" d="M-1099 28.0l273 -5.0v10z"/><path class="a" d="M593 78.0l374 -5.0v10z"/><path class="a" d="M-607 78.0l374 -5.0v10z"/><path class="a" d="M1169 287.5l317 -1.5v3z"/><path class="a" d="M-31 287.5l317 -1.5v3z"/><path class="a" d="M1191 328.5l452 -1.5v3z"/><path class="a" d="M-9 328.5l452 -1.5v3z"/><path class="a" d="M199 365.0l440 -1.0v2z"/><path class="a" d="M-1001 365.0l440 -1.0v2z"/><path class="b" d="M421 353.0l414 -5.0v10z"/><path class="b" d="M-779 353.0l414 -5.0v10z"/><path class="a" d="M643 302.0l398 -3.0v6z"/><path class="a" d="M-557 302.0l398 -3.0v6z"/><path class="a" d="M613 407.5l287 -1.5v3z"/><path class="a" d="M-587 407.5l287 -1.5v3z"/><path class="b" d="M167 158.0l454 -5.0v10z"/><path class="b" d="M-1033 158.0l454 -5.0v10z"/><path class="a" d="M703 231.0l533 -2.0v4z"/><path class="a" d="M-497 231.0l533 -2.0v4z"/><path class="a" d="M241 215.5l422 -1.5v3z"/><path class="a" d="M-959 215.5l422 -1.5v3z"/><path class="a" d="M311 216.0l410 -1.0v2z"/><path class="a" d="M-889 216.0l410 -1.0v2z"/><path class="a" d="M1142 406.0l453 -2.0v4z"/><path class="a" d="M-58 406.0l453 -2.0v4z"/><path class="b" d="M717 259.0l464 -5.0v10z"/><path class="b" d="M-483 259.0l464 -5.0v10z"/><path class="b" d="M140 49.0l590 -2.0v4z"/><path class="b" d="M-1060 49.0l590 -2.0v4z"/><path class="b" d="M133 376.0l191 -2.0v4z"/><path class="b" d="M-1067 376.0l191 -2.0v4z"/><path class="a" d="M582 199.0l526 -2.0v4z"/><path class="a" d="M-618 199.0l526 -2.0v4z"/><path class="a" d="M945 91.0l341 -5.0v10z"/><path class="a" d="M-255 91.0l341 -5.0v10z"/><path class="a" d="M1011 113.0l190 -2.0v4z"/><path class="a" d="M-189 113.0l190 -2.0v4z"/><path class="a" d="M507 203.0l363 -3.0v6z"/><path class="a" d="M-693 203.0l363 -3.0v6z"/><path class="a" d="M340 210.0l389 -5.0v10z"/><path class="a" d="M-860 210.0l389 -5.0v10z"/><path class="a" d="M280 225.0l579 -5.0v10z"/><path class="a" d="M-920 225.0l579 -5.0v10z"/><path class="a" d="M850 352.0l343 -3.0v6z"/><path class="a" d="M-350 352.0l343 -3.0v6z"/><path class="a" d="M309 91.5l202 -1.5v3z"/><path class="a" d="M-891 91.5l202 -1.5v3z"/><path class="a" d="M477 253.0l166 -5.0v10z"/><path class="a" d="M-723 253.0l166 -5.0v10z"/><path class="b" d="M538 3.5l304 -1.5v3z"/><path class="b" d="M-662 3.5l304 -1.5v3z"/><path class="a" d="M1094 317.0l349 -5.0v10z"/><path class="a" d="M-106 317.0l349 -5.0v10z"/><path class="a" d="M257 444.0l513 -5.0v10z"/><path class="a" d="M-943 444.0l513 -5.0v10z"/><path class="b" d="M935 404.0l620 -5.0v10z"/><path class="b" d="M-265 404.0l620 -5.0v10z"/><path class="b" d="M815 202.0l364 -1.0v2z"/><path class="b" d="M-385 202.0l364 -1.0v2z"/><path class="a" d="M820 98.0l191 -1.0v2z"/><path class="a" d="M-380 98.0l191 -1.0v2z"/><path class="a" d="M902 58.0l243 -2.0v4z"/><path class="a" d="M-298 58.0l243 -2.0v4z"/><path class="a" d="M209 291.5l160 -1.5v3z"/><path class="a" d="M-991 291.5l160 -1.5v3z"/><path class="a" d="M744 14.0l474 -1.0v2z"/><path class="a" d="M-456 14.0l474 -1.0v2z"/><path class="a" d="M770 326.0l236 -2.0v4z"/><path class="a" d="M-430 326.0l236 -2.0v4z"/><path class="b" d="M745 63.0l402 -1.0v2z"/><path class="b" d="M-455 63.0l402 -1.0v2z"/><path class="a" d="M954 249.0l405 -2.0v4z"/><path class="a" d="M-246 249.0l405 -2.0v4z"/><path class="a" d="M295 385.0l212 -2.0v4z"/><path class="a" d="M-905 385.0l212 -2.0v4z"/><path class="a" d="M980 355.5l584 -1.5v3z"/><path class="a" d="M-220 355.5l584 -1.5v3z"/><path class="a" d="M420 186.5l430 -1.5v3z"/><path class="a" d="M-780 186.5l430 -1.5v3z"/></g></svg>';
function shout(n,tier){
  document.querySelector('.cut')?.remove();clearTimeout(shoutT);
  const e=document.createElement('div'),pose=n.v==='H'||n.v==='caso'?'hipotesis':tier==='n'?'ataque':'especial';
  e.className=opt.cut?'cut '+tier+' '+pose:'cut mini '+tier;
  e.innerHTML='<div class="band">'+(opt.cut?''+RAYS+'<img src="'+RETRATO[pose]+'" alt="">':'')+'<div class="say" role="status"><b lang="ja" style="--c:'+n.jp.length+'">'+n.jp+'！</b><span>'+n.ro+'</span><em>'+esc(n.es)+'</em></div></div>';
  document.body.append(e);shoutT=setTimeout(()=>e.remove(),opt.cut?1700:1300);
}
function endScreen(win){
  if(!L)return;const d=$('#dlg'),all=L.hip?HIPS:L.lesson?LESSONS:LEVELS,ix=all.indexOf(L),nx=all[ix+1];
  const proof=S.lines.map((l,i)=>lineHTML(i,S,{tag:'div',exp:win})).join('');
  d.innerHTML='<div class="shade"></div><div class="end" role="dialog" aria-label="Resultado"><div class="eh"><canvas data-m="'+(win?'hero':L.m)+'" data-v="'+(L.v||0)+'"></canvas><div><h2>'+(win?(L.hip?'Lección superada':L.lesson?'Carta dominada':'Caso cerrado'):'Te ha vencido')+'</h2>'+(win?(L.hip?'<p>'+esc(L.fin)+'</p>':L.lesson?'<p>'+esc(CARD[L.card].nom)+': '+esc(CARD[L.card].mote.toLowerCase())+'.</p>':'<p class="em">'+[1,2,3].map(i=>'<i class="'+(B.medal>=i?'on':'')+'">★</i>').join('')+'</p><p>'+S.lines.length+' líneas, '+B.err+(B.err===1?' fallo':' fallos')+' y '+B.hint+(B.hint===1?' pista':' pistas')+'.</p>'):'<p>Tres reglas mal aplicadas. '+esc(msg?.t||'')+'</p>')+'</div></div>'+
   (win&&!L.lesson?'<p class="ex">'+(B.err?'Has perdido corazones por el camino. Repítelo hasta que salga limpio.':B.mag?'Has usado cartas mágicas, que son equivalencias. Prueba a sacarla sin ellas.':B.star?'Has usado cartas especiales, que son atajos. El siguiente reto es hacerlo solo con las normales.':'Solo cartas normales y ningún fallo: demostración perfecta.')+'</p>':'')+
   '<div class="sheet"><h3>'+(win?'Así queda la demostración':'Hasta aquí habías llegado')+'</h3>'+proof+'</div>'+(win?'<button class="tog" role="switch" aria-checked="false" data-glosa><i></i>Explicada con palabras</button>':'')+'<div id="model"></div><div class="bar">'+(win&&nx?'<button class="big" data-lv="'+nx.id+'">Siguiente</button>':'')+'<button class="'+(win?'btn':'big')+'" data-again>'+(win?'Repetir':'Reintentar')+'</button>'+(L.sol||L.hip?'':'<button class="btn" data-model>Ver solución modelo</button>')+'<button class="btn" data-home>Salir</button></div></div>';
  d.hidden=false;paint(d);
}
function model(){
  const T=newProof(L.p.map(parse),parse(L.c));let ok=true;
  for(let i=0;i<60&&!proofDone(T);i++){const p=plan(T,600);if(!p.steps){ok=false;break}play(T,toMove(T,p.steps[0]))}
  $('#model').innerHTML='<div class="sheet"><h3>Una solución modelo, '+T.lines.length+' líneas</h3>'+(ok?T.lines.map((l,i)=>lineHTML(i,T,{tag:'div',exp:1})).join(''):'<p>No he encontrado una a tiempo.</p>')+'</div>';
  $('#model').scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'});
}

// ---------- Escena animada ----------
let bgC=null,raf=0,lastF=0;
function fx(t,o={}){anim.push({t,s:performance.now(),...o})}
function loop(){cancelAnimationFrame(raf);const f=n=>{raf=requestAnimationFrame(f);if(n-lastF<45)return;lastF=n;if(L)drawScene(n);else if($('#cv')&&!calm)drawCover(n/1000)};raf=requestAnimationFrame(f)}
function drawScene(n){
  const c=$('#sc');if(!c)return;const w=c.clientWidth,h=c.clientHeight,k=h>640&&w>520?4:h>330?3:2,W=Math.ceil(w/k),H=Math.ceil(h/k);
  if(c.width!==W||c.height!==H){c.width=W;c.height=H;bgC=null}
  bgC??=drawBg(L.bg,W,H);const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  const t=calm?.5:n/1000,at=anim.find(a=>a.t==='atk'),mo=anim.find(a=>a.t==='mon'),ea=at?(n-at.s)/1000:9,em=mo?(n-mo.s)/1000:9;
  anim=anim.filter(a=>n-a.s<1900);
  let sx=0;if(!calm&&((ea>.43&&ea<.6&&at.dmg)||(em>.15&&em<.35)))sx=(Math.floor(n/45)%2?2:-2);
  g.setTransform(1,0,0,1,sx,0);g.drawImage(bgC,0,0);
  if(!calm)for(let i=0;i<9;i++){const x=(i*37+t*(4+i%3))%W,y=H*.3+((i*53)%(H*.5))+Math.sin(t+i)*4;g.fillStyle=L.bg==='castle'||L.bg==='library'?'#ffd75e':'#b9f0dc';if(Math.sin(t*2+i*2)>.1)g.fillRect(x|0,y|0,1,1)}
  const hx=Math.max(2,W*.23-31)|0,fy=H-68,mx=Math.min(W-86,W*.74-42)|0,my=H-82;
  const pose=B.over==='win'&&ea>1?'win':em<.7&&em>.12||B.over==='lose'?'hurt':ea<.45?'throw':'idle';
  // sombra
  g.fillStyle='#0004';g.fillRect(hx+13,H-7,32,3);g.fillRect(mx+14,H-7,56,3);
  const dead=B.over==='win'&&ea>.9;
  let dx=0,dy=0;if(em<.4&&!calm)dx=-Math.sin(em/.4*Math.PI)*(mx-hx-44);if(ea>.43&&ea<.7&&at?.dmg)dx=5;
  if(!dead||ea<1.7){const mc=drawMon(L.m,t,L.v).canvas(ea>.43&&ea<.53&&at.dmg?'#ffffff':dead&&Math.floor(n/70)%2?'#ffe45e':null);
    if(dead&&!calm){const p=Math.min(1,(ea-.9)/.7);for(let y=0;y<mc.height;y+=2)if((y*7%23)/23>p)g.drawImage(mc,0,y,mc.width,2,mx+Math.sin(y+n/50)*p*7,my+y-p*8,mc.width,2)}
    else if(!dead)g.drawImage(mc,mx+dx|0,my+dy|0)}
  g.drawImage(drawHero(t,pose).canvas(em>.15&&em<.24?'#ff5a4e':null),hx+(em>.15&&em<.5?-5:0),fy);
  // carta lanzada
  if(ea>.12&&ea<.45){const p=(ea-.12)/.33,x=hx+50+(mx+34-hx-50)*p,y=H-34-Math.sin(p*Math.PI)*16,col=FAM[CARD[at.k].fam];
    for(let i=1;i<7;i++){g.fillStyle=col[i<3?2:1];const q=Math.max(0,p-i*.05);g.fillRect(hx+50+(mx+34-hx-50)*q|0,(H-34-Math.sin(q*Math.PI)*16+(i%2?2:-2))|0,5-i*.6,3)}
    const sw=Math.max(2,Math.abs(Math.cos(p*14))*13);g.fillStyle='#1a0b1c';g.fillRect(x-sw/2-1|0,y-9|0,sw+2|0,18);g.fillStyle=col[1];g.fillRect(x-sw/2|0,y-8|0,sw|0,16);g.fillStyle=col[2];g.fillRect(x-sw/2+1|0,y-6|0,Math.max(1,sw-3)|0,7)}
  if(ea>.43&&ea<1.05){const p=(ea-.43)/.62,col=FAM[CARD[at.k].fam],cx=mx+38,cy=my+44,N=at.crit?22:13;
    if(at.dmg){for(let i=0;i<N;i++){const a=i*2.39,r=(8+i%5*7)*Math.sqrt(p)*(at.crit?1.6:1.1),s=Math.max(1,(1-p)*5|0);g.fillStyle=i%3?col[1+i%2]:'#fff';g.fillRect(cx+Math.cos(a)*r|0,cy+Math.sin(a)*r+p*p*14|0,s,s)}
      if(p<.35){g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();const f=CARD[at.k].fam;if(f==='¬'||at.crit){g.moveTo(cx-22,cy-20);g.lineTo(cx+22,cy+20);g.moveTo(cx+22,cy-20);g.lineTo(cx-22,cy+20)}else if(f==='∨'){g.moveTo(cx-20,cy);g.lineTo(cx+20,cy-18);g.moveTo(cx-20,cy);g.lineTo(cx+20,cy+18)}else if(f==='∧'){g.moveTo(cx-20,cy+18);g.lineTo(cx,cy-18);g.lineTo(cx+20,cy+18)}else{g.moveTo(cx-26,cy);g.lineTo(cx+26,cy)}g.stroke()}}
    else if(p<.7){g.strokeStyle='#dff6ff';g.lineWidth=2;g.beginPath();g.arc(cx-20,cy,22+p*6,2.2,4.1);g.stroke()}
    g.font='16px DotGothic16,monospace';g.textAlign='center';const s=at.dmg?'-'+at.dmg:'BLOQUEO',yy=my+26-p*14;g.fillStyle='#1a0b1c';for(const [a,b] of [[-1,0],[1,0],[0,1],[0,-1]])g.fillText(s,cx+a,yy+b);g.fillStyle=at.dmg?'#ffe45e':'#dff6ff';g.fillText(s,cx,yy)}
  g.setTransform(1,0,0,1,0,0);
}

// ---------- Eventos ----------
document.addEventListener('click',e=>{
  const b=e.target.closest('button,[data-x]');if(!b)return;const d=b.dataset;
  if('x' in d)return closeDlg();
  if(d.tab)return SFX.tap(),home(d.tab),undefined;
  if(d.lv){closeDlg();return start(findLv(d.lv))}
  if('rnd' in d){const p=LEVELS.filter(l=>!prog[l.id]),a=p.length?p:LEVELS;return start(a[Math.random()*a.length|0])}
  if(d.opt){opt[d.opt]=opt[d.opt]?0:1;mem.set('opt',opt);b.setAttribute('aria-checked',!!opt[d.opt]);if(d.opt==='aid')home();SFX.tap();return}
  if('start' in d){SFX.win();home();scrollTo(0,0);return}
  if('mixer' in d)return SFX.tap(),mixer();
  if(d.mute){opt[d.mute+'mute']=opt[d.mute+'mute']?0:1;remix();SFX.tap();return}
  if(d.see)return seeCard(d.see,!!L&&!B.over&&sel?.k!==d.see);
  if(d.use){closeDlg();return pick(d.use)}
  if('home' in d){closeDlg();return home()}
  if('guia' in d)return SFX.tap(),seeGuia();
  if('quiz' in d)return SFX.tap(),quiz(0,0);
  if(d.resp)return quizResp(+d.resp);
  if(d.sig)return SFX.tap(),quiz(+d.sig,qz.ok);
  if(!L)return;
  if('again' in d){closeDlg();return start(L)}
  if('model' in d)return model();
  if('glosa' in d){SFX.tap();b.setAttribute('aria-checked',$('.end').classList.toggle('con'));return}
  if(d.card)return;
  if(d.deck){deck=d.deck;sel=null;SFX.flip();return render()}
  if(d.i!=null)return tapLine(+d.i);
  if('cancel' in d){sel=null;msg=null;return render()}
  if('hint' in d)return hint();
  if('undo' in d)return undo();
  if('tip' in d){msg={t:L.tip,k:'tip'};return render()}
  if('hips' in d){SFX.tap();sel=null;render();return seeHips()}
  if(d.hip){const s=sugs()[+d.hip];return suponer(s.f)}
  if('otra' in d)return kbd('¿Qué quieres suponer?',atomsOf([S.concl,...S.lines.map(l=>l.f)]),'',suponer);
  if('shut' in d)return SFX.tap(),seeShut();
  if(d.trae){closeDlg();deck='n';sel={k:'It',mode:null,ls:[+d.trae]};return attack()}
  if(d.cierre){const c=cierres().o[+d.cierre];closeDlg();deck='n';sel={k:c.k,mode:'close',ls:c.ls};return attack(c.or==null?{}:{or:c.or})}
  if('atk' in d)return attack();
  if(d.ch){const c=choices().o[+d.ch];return attack(c.side?{side:c.side}:{f:c.f})}
  if('free' in d)return kbd('Escribe la fórmula',atomsOf([S.concl,...S.lines.map(l=>l.f)]),'',f=>attack({f}))
});
// La mano: arrastrar el dedo por encima va sacando cartas; al soltar se elige
const cardAt=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest?.('[data-card]');
const lift=c=>{if(peek===c)return;peek?.classList.remove('peek');peek=c;c?.classList.add('peek')};
let drag=false;
document.addEventListener('pointerdown',e=>{const c=e.target.closest?.('[data-card]');drag=!!c;if(c){lift(c);if(c.hasPointerCapture?.(e.pointerId))c.releasePointerCapture(e.pointerId)}});
document.addEventListener('pointermove',e=>{if(drag){const c=cardAt(e);if(c&&c!==peek){lift(c);SFX.tap()}}});
document.addEventListener('pointerup',e=>{if(drag){drag=false;const c=cardAt(e);const p=peek;lift(null);if(c&&c===p)pick(c.dataset.card)}});
document.addEventListener('pointercancel',()=>{drag=false;lift(null)});
document.addEventListener('keydown',e=>{
  if(document.body.className==='title'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();$('[data-start]').click();return}
  if(e.key==='Escape'){if(!$('#dlg').hidden&&!$('.end'))closeDlg();else if(sel){sel=null;render()}}
  const c=e.target.closest?.('[data-card]');if(c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();const k=c.dataset.card;pick(k);document.querySelector('[data-card="'+k+'"]')?.focus()}
});
addEventListener('input',e=>{const k=e.target.dataset?.vol;if(!k)return;opt['v'+k]=+e.target.value;opt[k+'mute']=0;remix()});
addEventListener('change',e=>{if(e.target.dataset?.vol==='f')SFX.hit()});
for(const v of ['pointerup','keydown'])addEventListener(v,()=>music(),{once:true});
addEventListener('resize',()=>{fit();bgC=null;if(!L){T=null;drawCover()}});
// Arranque: recupera el combate a medias, también tras una actualización de la página
function boot(d){
  let s=null;
  try{s=d&&d.S&&clean(d)?d:mem.get('battle',null);const l=s&&(s.own||findLv(s.id));if(l&&s.S){start(l,s);return}}catch(e){}
  if(d&&d.menu){home();loop()}else titulo();
}
// las letras del logotipo se dibujan en el lienzo: se repinta cuando están cargadas
Promise.all([document.fonts.load('20px "Jersey 10"','ELÓ'),document.fonts.load('16px DotGothic16','論')]).then(()=>{for(const b in LOGOS)delete LOGOS[b];T=M=null;drawCover()}).catch(()=>{});
const hot=window.claude?.hot;hot?.snapshot?.(snapState);
if(hot?.ready)hot.ready(boot);else boot(hot?.data);
