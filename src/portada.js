// ===== Portada: lámina ilustrada, logotipo metálico de 16 bits y destellos =====
const LAM=new Image();LAM.onload=()=>{T=null;drawCover()};LAM.src=PORTADA;
const LX=960,LW=832,LH=1248,LTOP=.285; // la ilustración vertical empieza en LX; por encima de LTOP solo hay cielo
const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// Rótulo legible: letras separadas, huecos limpios, contorno oscuro, relieve hacia abajo y franjas de color
function rotulo(tx,px,bandas,lado){
  const f=px+'px "Jersey 10"',sp=Math.round(px*.045),o=Math.max(2,Math.round(px*.05)),e=Math.max(2,Math.round(px*.06)),m=lienzo(8,8).getContext('2d');m.font=f;m.letterSpacing=sp+'px';
  const r=m.measureText(tx),up=Math.ceil(r.actualBoundingBoxAscent),dn=Math.ceil(Math.max(0,r.actualBoundingBoxDescent)),cap=m.measureText('L').actualBoundingBoxAscent;
  const c=lienzo(Math.ceil(r.width-sp+o*2),up+dn+o*2+e),g=c.getContext('2d'),y=up+o;g.font=f;g.letterSpacing=sp+'px';g.lineJoin='miter';
  g.strokeStyle=g.fillStyle='#160a1e';g.lineWidth=o*2;for(let i=0;i<=e;i++)g.strokeText(tx,o,y+i);
  g.fillStyle=lado;for(let i=e;i>0;i--)g.fillText(tx,o,y+i);
  const d=g.createLinearGradient(0,y-cap,0,y);bandas.forEach((q,i)=>{d.addColorStop(i/bandas.length,q);d.addColorStop((i+1)/bandas.length,q)});g.fillStyle=d;g.fillText(tx,o,y);
  return c;
}
const ORO=['#fff3a0','#ffe05a','#ffcb3a','#ffb02a','#ff9420'],PLATA=['#ffffff','#ffffff','#e2f0ff','#c2dcff'];
const LOGOS={};
// Logotipo a un ancho exacto en píxeles de pantalla
function logo(w){w=Math.round(w);return LOGOS[w]??=(()=>{
  const ajusta=(tx,an,b,l)=>{const p=rotulo(tx,100,b,l);return rotulo(tx,Math.floor(100*an/p.width),b,l)};
  const l=ajusta('LÓGICO',w,ORO,'#b3261e'),a=ajusta('EL DETECTIVE',w*.96,PLATA,'#3a5fc0'),gap=Math.round(w*.012),c=lienzo(w,a.height+gap+l.height),g=c.getContext('2d');
  g.drawImage(l,(w-l.width)/2|0,a.height+gap);g.drawImage(a,(w-a.width)/2|0,0);return c})()}
// Destello que recorre el logotipo
function brillo(c,p){const o=lienzo(c.width,c.height),g=o.getContext('2d'),x=Math.round(p*(c.width+c.height)-20);g.fillStyle='#fff';for(let y=0;y<c.height;y++){g.fillRect(x-(y>>1),y,c.width*.05,1);g.fillRect(x-(y>>1)+c.width*.075,y,c.width*.015,1)}g.globalCompositeOperation='destination-in';g.drawImage(c,0,0);return o}
let T=null;
const pinta=(g,c,x,y,k)=>{g.imageSmoothingEnabled=false;g.drawImage(c,Math.round(x),Math.round(y),c.width*k,c.height*k)};
function chispa(g,x,y,r,u){g.fillStyle='#fff6c4';g.fillRect(x-u,y-u,u*2,u*2);for(let i=1;i<=r;i++){const s=u*2;g.fillStyle=i<r?'#ffe86a':'#ffb52e';for(const [a,b] of [[i,0],[-i,0],[0,i],[0,-i]])g.fillRect(x+a*s-u,y+b*s-u,s,s)}}
// Coloca la lámina y el logotipo: en vertical, el título va en el cielo; a lo ancho, a la izquierda de los personajes
function medir(c,w,h,t){
  const land=w/h>1.3,z=land?h/(LH*(1-LTOP+.05)):Math.min(w/LW,h*.67/(LH*(1-LTOP)));
  const iw=LW*z,top=land?0:h-LH*(1-LTOP)*z,col=land?Math.min(w-iw,iw*1.15):w,x0=land?(w-iw-col)*.5:0,ix=land?x0+col:(w-iw)/2,iy=h-LH*z;
  const d=Math.min(2,devicePixelRatio||1);c.width=Math.round(w*d);c.height=Math.round(h*d);
  const bg=lienzo(c.width,c.height),g=bg.getContext('2d');g.scale(d,d);g.fillStyle='#1e3d5a';g.fillRect(0,0,w,h);g.imageSmoothingQuality='high';
  const L0=ix-LX*z,R0=ix+(LAM.width-LX)*z;g.drawImage(LAM,L0,iy,LAM.width*z,LH*z);
  // pantallas larguísimas: se repite en espejo
  if(L0>0){g.save();g.translate(L0+.5,0);g.scale(-1,1);g.drawImage(LAM,0,0,LX*.9,LH,0,iy,LX*.9*z,LH*z);g.restore()}
  if(R0<w){g.save();g.translate(R0-.5,0);g.scale(-1,1);const s=(LAM.width-LX-LW)*.9;g.drawImage(LAM,LAM.width-s,0,s,LH,-s*z,iy,s*z,LH*z);g.restore()}
  if(iy>0){g.fillStyle='#16304a';g.fillRect(0,0,w,iy*.45)}
  const s=$('.sub'),pr=$('.press'),by=$('.by'),cw=land?col*.9:w-20;s.style.cssText='left:'+(x0+(land?col*.05:10))+'px;width:'+cw+'px;font-size:'+Math.max(15,Math.min(38,cw/15.5))+'px';
  const libre=(land?h*(h>600?.76:.66):top)-(land?h*.06:8)-s.offsetHeight-8;let an=Math.min(cw,620);const alto=logo(an*d).height/d;if(alto>libre)an*=libre/alto;
  const lg=logo(an*d),k=1/d,hh=lg.height*k+8+s.offsetHeight,ly=land?Math.max(6,h*(h>600?.42:.4)-hh/2):Math.max(6,(top-hh)*.6);s.style.top=ly+lg.height*k+8+'px';
  for(const e of [pr,by]){e.style.left=x0+'px';e.style.width=(land?col:w)+'px'}
  return {c,w,h,d,bg,lg,k,lx:x0+((land?col:w)-lg.width*k)/2,ly,t0:T?.t0??t,z,ix,iy};
}
function drawTitulo(c,t){
  const w=c.parentNode.clientWidth,h=c.parentNode.clientHeight;if(!LAM.complete||!LAM.width)return;
  if(!T||T.c!==c||T.w!==w||T.h!==h)T=medir(c,w,h,t);
  const g=c.getContext('2d'),e=calm?9:t-T.t0,{z,ix,iy,k}=T,ease=x=>1-(1-Math.min(1,Math.max(0,x)))**3;g.setTransform(1,0,0,1,0,0);g.drawImage(T.bg,0,0);g.scale(T.d,T.d);
  if(!calm){[[120,770],[222,690],[250,830],[100,870],[382,525],[705,520]].forEach(([x,y],i)=>{const v=Math.sin(e*3+i*2.1);if(v>.35)chispa(g,ix+x*z,iy+y*z,v>.8?3:v>.6?2:1,Math.max(1,2*z))})}
  const ly=T.ly-(1-ease((e-.2)/.5))*(T.lg.height*k+T.ly+20);pinta(g,T.lg,T.lx,ly,k);
  if(!calm){const p=(e%4.5-1.4)/.7;if(p>0&&p<1){g.globalAlpha=.8;pinta(g,brillo(T.lg,p),T.lx,ly,k);g.globalAlpha=1}
    if(e>.7&&e<.95){g.fillStyle='#fff';g.globalAlpha=(.95-e)*3;g.fillRect(0,0,w,h);g.globalAlpha=1}}
}
// Cabecera del menú, con los dibujos del propio juego
let M=null;
function drawMenu(c,t){
  const w=c.parentNode.clientWidth,k=w>700?3:2,d=Math.min(2,devicePixelRatio||1),q=k*d,W=Math.ceil(w/k),H=Math.ceil((w>700?288:220)/k),g=c.getContext('2d');
  if(M?.c!==c||M.w!==w){c.width=W*q;c.height=H*q;const lg=logo(Math.min(w>700?400:230,w*.6)*d);M={c,w,bg:drawBg('grave',W,H),lg,x:Math.round((c.width-lg.width)/2),y:Math.max(4,Math.round((c.height-lg.height)*.2))}}
  g.setTransform(q,0,0,q,0,0);g.imageSmoothingEnabled=false;g.drawImage(M.bg,0,0);g.drawImage(drawHero(t,'idle').canvas(),(W>300?W*.16-30:0)|0,H-65);
  if(W>300){g.drawImage(drawMon('dragon',t).canvas(),W*.9-46|0,H-82);g.drawImage(drawMon('vampire',t).canvas(),W*.72-42|0,H-82)}else g.drawImage(drawMon('slime',t).canvas(),W-66,H-81);
  g.setTransform(1,0,0,1,0,0);g.drawImage(M.lg,M.x,M.y);
}
function titulo(){
  L=null;S=null;document.body.className='title';
  $('#app').innerHTML='<h1 class="vh">El detective lógico</h1><button class="tit" data-start aria-label="Empezar a jugar"><canvas id="cv" data-full></canvas><span class="sub"><b>Juego para entrenar Deducción Natural</b><i>Asignatura: Lógica</i></span><span class="press">Press start</span><span class="by">Made by saibervid</span></button>';
  T=null;drawCover();loop();
}
