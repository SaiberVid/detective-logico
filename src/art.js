// ===== Pixel art dibujado por código: cada pieza va en su capa y recibe contorno propio =====
const hex=(()=>{const m={};return c=>m[c]??=(()=>{let h=c.slice(1);if(h.length===3)h=[...h].map(x=>x+x).join('');const n=parseInt(h,16);return (255<<24|(n&255)<<16|(n>>8&255)<<8|n>>16)>>>0})()})();
class Px{
  constructor(w,h){this.w=w;this.h=h;this.o=new Uint32Array(w*h);this.d=this.o;this.dx=0;this.dy=0}
  p(x,y,c){x=Math.round(x+this.dx);y=Math.round(y+this.dy);if(x>=0&&y>=0&&x<this.w&&y<this.h)this.d[y*this.w+x]=c?hex(c):0}
  r(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.p(x+i,y+j,c)}
  e(cx,cy,rx,ry,c){for(let y=Math.floor(-ry);y<=ry;y++)for(let x=Math.floor(-rx);x<=rx;x++)if((x/(rx+.3))**2+(y/(ry+.3))**2<=1)this.p(cx+x,cy+y,c)}
  // bola con sombra abajo y luz arriba; c=[oscuro,medio,claro]
  b(cx,cy,rx,ry,c){for(let y=-Math.ceil(ry);y<=ry;y++)for(let x=-Math.ceil(rx);x<=rx;x++)if((x/(rx+.3))**2+(y/(ry+.3))**2<=1){
    const k=((x-rx*.25)/(rx+.3))**2+((y+ry*.3)/(ry+.3))**2,l=((x+rx*.35)/(rx*.5))**2+((y+ry*.45)/(ry*.4))**2;
    this.p(cx+x,cy+y,l<1?c[2]:k>.95?c[0]:c[1])}}
  g(pts,c){let a=1e9,z=-1e9;for(const p of pts){a=Math.min(a,p[1]);z=Math.max(z,p[1])}
    for(let y=Math.round(a);y<=z;y++){const xs=[];for(let i=0;i<pts.length;i++){const [x1,y1]=pts[i],[x2,y2]=pts[(i+1)%pts.length];if((y1<=y+.01&&y2>y+.01)||(y2<=y+.01&&y1>y+.01))xs.push(x1+(y+.01-y1)*(x2-x1)/(y2-y1))}
      xs.sort((m,n)=>m-n);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.round(xs[i]);x<=Math.round(xs[i+1]);x++)this.p(x,y,c)}}
  l(x0,y0,x1,y1,c,w=1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;w>1?this.r(Math.round(x-w/2+.5),Math.round(y-w/2+.5),w,w,c):this.p(x,y,c)}}
  part(fn,ol='#1a0b1c'){const t=this.d=new Uint32Array(this.w*this.h);fn(this);this.d=this.o;const {w,h,o}=this,k=ol&&hex(ol);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(t[i])o[i]=t[i];else if(ol&&((x&&t[i-1])||(x<w-1&&t[i+1])||(y&&t[i-w])||(y<h-1&&t[i+w])))o[i]=k}}
  canvas(flash){const c=document.createElement('canvas');c.width=this.w;c.height=this.h;const g=c.getContext('2d'),im=g.createImageData(this.w,this.h),u=new Uint32Array(im.data.buffer);const f=flash&&hex(flash);for(let i=0;i<u.length;i++)u[i]=f&&this.o[i]?f:this.o[i];g.putImageData(im,0,0);return c}
}
const sn=(t,s=1,a=1)=>Math.sin(t*s)*a;

// --- Detective (72x64, mira a la derecha, suelo en y=62). pose: idle | throw | hurt | win ---
const TELA=['#6e4322','#a66d33','#cf9449','#efc074'],PIEL=['#c98360','#f2c096','#ffe0bd'],FIELTRO=['#33203f','#533561','#74508a','#9a74ad'],PELO=['#2c1812','#4a2a1c','#6d4028'];
const COL=['#2f7fc4','#2f9e6f','#8a4fc4']; // reversos del abanico
// Carta girada: a = ángulo, (x,y) = esquina inferior por donde se sujeta
function naipe(g,x,y,a,col,oro,w=9,h=14){
  const c=Math.cos(a),s=Math.sin(a),P=(u,v)=>[x+u*c+v*s,y+u*s-v*c],R=(q,m,k)=>q.g([P(-w/2+m,m),P(w/2-m,m),P(w/2-m,h-m),P(-w/2+m,h-m)],k);
  g.part(q=>{R(q,0,oro?'#fff3a0':'#fff6e2');R(q,1.6,col);const [i,j]=P(0,h/2);q.r(Math.round(i)-1,Math.round(j)-1,2,3,oro?'#fffbe0':'#fff6e2');if(oro){const [m,n]=P(0,h*.78);q.p(m,n,'#fff');const [e,f]=P(0,h*.22);q.p(e,f,'#c4761c')}});
}
function drawHero(t,pose='idle'){
  const g=new Px(72,64),quieto=pose==='idle'||pose==='win',y=quieto?Math.round(sn(t,3.2,.9)):0,lean=pose==='throw'?3:pose==='hurt'?-4:0,vu=Math.round(sn(t,2.6,1.6))+(pose==='throw'?-5:pose==='hurt'?4:0);
  // faldón trasero, al viento
  g.dx=lean*.5;
  g.part(q=>{q.g([[17,42+y],[30,42+y],[30,56],[8+vu,57]],TELA[0]);q.l(12+vu,55,18,44+y,TELA[1],2)});
  // piernas y zapatos
  const p=pose==='throw'?3:0;
  g.part(q=>{q.g([[18-p,48],[25-p,48],[24-p,58],[18-p,58]],'#272b47');q.l(20-p,49,20-p,57,'#3d4468',2);q.g([[17-p,57],[25-p,57],[27-p,61],[17-p,61]],'#5b3222');q.r(18-p,57,4,1,'#8a5236')});
  g.part(q=>{q.g([[28+p,48],[35+p,48],[35+p,58],[29+p,58]],'#30365a');q.l(31+p,49,31+p,57,'#4b5480',2);q.g([[28+p,57],[36+p,57],[39+p,61],[28+p,61]],'#6b3c28');q.r(30+p,57,4,1,'#a5673f')});
  g.dx=lean;
  // brazo de atrás: lleva el abanico; al ganar, la lupa
  if(pose==='win'){
    g.part(q=>{q.l(17,37+y,9,28+y,TELA[1],6);q.l(16,35+y,9,27+y,TELA[2],2);q.r(6,24+y,6,3,TELA[0]);q.e(8,22+y,2,2,PIEL[1])});
    g.part(q=>{q.l(8,20+y,8,15+y,'#8a5236',2);for(let a=0;a<6.3;a+=.1)for(const r of [5,5.8])q.p(8+Math.cos(a)*r,9+y+Math.sin(a)*r,'#ffd75e');q.e(8,9+y,4,4,'#a9e6ee');q.l(6,10+y,9,6+y,'#fff')});
  }else g.part(q=>{q.l(17,37+y,12,46+y,TELA[0],6);q.l(16,37+y,11,45+y,TELA[1],3);q.e(11,49+y,2,2,PIEL[0])});
  // gabardina
  g.part(q=>{q.g([[16,33+y],[36,33+y],[36,42+y],[40+vu*.3,55],[13,55],[17,42+y]],TELA[2]);
    q.g([[16,33+y],[21,33+y],[20,43+y],[18,55],[13,55],[17,42+y]],TELA[1]);q.g([[33,43+y],[36,43+y],[40+vu*.3,55],[36,55]],TELA[3]);
    q.l(27,44+y,26,55,TELA[0]);q.l(28,45+y,28,54,TELA[3]);
    q.r(16,41+y,21,4,'#5b3222');q.r(16,41+y,21,1,'#8a5236');q.r(25,40+y,6,6,'#ffd75e');q.r(27,42+y,2,2,'#5b3222');q.p(25,40+y,'#fff3a0');
    q.r(31,48+y,5,1,TELA[0]);q.p(24,48+y,TELA[0]);q.p(24,51+y,TELA[0]);
    q.g([[21,32+y],[33,32+y],[28,40+y]],'#3b2a30');q.g([[23,32+y],[33,32+y],[28,37+y]],'#fff6e2');q.g([[27,33+y],[30,33+y],[31,39+y],[28,41+y],[27,39+y]],'#d8324a');q.p(28,35+y,'#ff7a7a');q.p(28,36+y,'#ff7a7a')});
  // solapas
  g.part(q=>{q.g([[15,29+y],[23,32+y],[24,40+y],[15,36+y]],TELA[3]);q.l(16,35+y,22,38+y,TELA[1])});
  g.part(q=>{q.g([[38,29+y],[32,32+y],[31,39+y],[38,36+y]],TELA[2]);q.l(37,31+y,37,35+y,TELA[3])});
  // cabeza: pelo, cara y mechones
  g.part(q=>{q.g([[14,17+y],[22,15+y],[22,28+y],[18,29+y],[17,27+y],[13,27+y],[14,24+y],[11,23+y]],PELO[1]);q.l(16,18+y,14,23+y,PELO[2]);q.l(19,27+y,20,24+y,PELO[0],2)});
  g.part(q=>{q.g([[18,16+y],[38,16+y],[39,24+y],[36,30+y],[30,33+y],[24,32+y],[18,27+y]],PIEL[1]);q.g([[18,24+y],[22,28+y],[26,32+y],[24,32+y],[18,27+y]],PIEL[0]);q.r(31,24+y,6,1,PIEL[2]);q.r(18,16+y,21,2,PIEL[0]);
    q.g([[17,16+y],[24,16+y],[21,20+y],[21,26+y],[18,23+y]],PELO[1]);q.g([[24,16+y],[30,16+y],[27,20+y]],PELO[1]);q.g([[34,16+y],[39,16+y],[38,20+y]],PELO[0]);q.e(19,25+y,1,2,PIEL[1])});
  // cara
  const bl=(t%3.4)<.12;
  if(pose==='hurt'){for(const x of [25,33]){g.l(x,20+y,x+3,23+y,'#1a0b1c');g.l(x+3,20+y,x,23+y,'#1a0b1c')}g.r(28,27+y,5,3,'#7a1f2b');g.r(29,27+y,3,1,'#fff')}
  else{
    for(const x of [25,33]){if(bl)g.r(x,23+y,4,1,'#1a0b1c');else{g.r(x,20+y,4,5,'#fff');g.r(x+1,20+y,3,5,'#1a0b1c');g.r(x+2,22+y,1,2,'#8a5236');g.p(x+1,21+y,'#fff')}}
    g.l(24,18+y,28,19+y,PELO[0]);g.l(33,19+y,37,18+y,PELO[0]);g.p(32,25+y,PIEL[0]);
    if(pose==='idle'){g.r(29,28+y,4,1,'#8a4b32');g.p(33,27+y,'#8a4b32')}else{g.r(27,27+y,7,3,'#7a1f2b');g.r(28,27+y,5,1,'#fff');g.r(29,29+y,3,1,'#e8667a')}}
  // sombrero de fieltro
  const hy=y+(pose==='hurt'?-1:0);
  g.part(q=>{q.g([[16,14+hy],[17,6+hy],[18,4+hy],[20,2+hy],[25,2+hy],[27,3+hy],[29,2+hy],[34,2+hy],[36,4+hy],[37,6+hy],[38,14+hy]],FIELTRO[1]);q.g([[18,10+hy],[19,5+hy],[22,3+hy],[24,5+hy],[22,10+hy]],FIELTRO[2]);q.l(20,5+hy,22,3+hy,FIELTRO[3]);q.g([[34,4+hy],[37,6+hy],[38,12+hy],[35,12+hy]],FIELTRO[0]);q.l(27,4+hy,28,9+hy,FIELTRO[0]);
    q.r(16,10+hy,23,4,'#c4263c');q.r(17,10+hy,15,1,'#ff6a5a');q.r(35,10+hy,4,4,'#8a1230')});
  g.part(q=>{q.g([[8,16+hy],[13,13+hy],[40,13+hy],[48,15+hy],[45,18+hy],[34,17+hy],[14,18+hy]],FIELTRO[1]);q.l(12,14+hy,38,14+hy,FIELTRO[2]);q.l(14,13+hy,24,13+hy,FIELTRO[3]);q.g([[38,16+hy],[48,15+hy],[45,18+hy]],FIELTRO[0])});
  // brazo de delante y cartas
  if(pose==='throw'){
    g.part(q=>{q.l(33,37+y,47,33+y,TELA[2],6);q.l(33,35+y,46,31+y,TELA[3],2);q.g([[46,29+y],[49,29+y],[50,36+y],[47,37+y]],TELA[1])});
    g.part(q=>{q.e(53,32+y,3,2,PIEL[1]);q.r(54,30+y,5,2,PIEL[2])});
  }else if(pose==='win'){
    naipe(g,47,18+y,.12+sn(t,3,.06),'#ffc83a',1,10,16);
    g.part(q=>{q.l(35,37+y,45,27+y,TELA[2],6);q.l(34,35+y,43,26+y,TELA[3],2);q.g([[42,23+y],[48,25+y],[47,28+y],[41,26+y]],TELA[1])});
    g.part(q=>{q.e(47,20+y,3,3,PIEL[1]);q.r(46,16+y,2,4,PIEL[2])});
    for(let i=0;i<4;i++){const a=i*1.57+t*1.5,x=48+Math.cos(a)*11,z=10+y+Math.sin(a)*8;if(sn(t*4+i*2)>-.2){g.p(x,z,'#fff');g.p(x+1,z,'#ffe86a');g.p(x-1,z,'#ffe86a');g.p(x,z+1,'#ffe86a');g.p(x,z-1,'#ffe86a')}}
  }else{
    // abanico de cartas: tres de color y, delante, la dorada
    const cx=47,cy=44+y,v=pose==='hurt'?.12:sn(t,1.6,.03);
    [-.42,.06,.54].forEach((a,n)=>naipe(g,cx+a*3,cy,a*(1+v),COL[n],0,9,17));naipe(g,cx+3,cy+1,1.08*(1+v),'#ffc83a',1,9,16);
    g.part(q=>{q.l(35,38+y,43,44+y,TELA[2],6);q.l(35,36+y,42,42+y,TELA[3],2);q.g([[42,40+y],[46,43+y],[43,48+y],[40,46+y]],TELA[1])});
    g.part(q=>{q.e(48,44+y,3,2,PIEL[1]);q.r(47,42+y,4,1,PIEL[2]);q.p(47,45+y,PIEL[0]);q.p(49,45+y,PIEL[0])});
  }
  return g;
}

// --- Monstruos (84x76, miran a la izquierda, suelo en y=74) ---
const MON={
 bat(g,t,v){const c=v?['#7a1f3d','#b8335a','#e8668a']:['#3f2a6b','#6b48a8','#9a78d8'],y=Math.round(34+sn(t,5,3)),f=sn(t,11,9);
  for(const s of [-1,1])g.part(q=>{const X=x=>42+s*x;q.g([[X(6),y],[X(20),y-10-f],[X(36),y-8-f*1.3],[X(33),y+4-f*.4],[X(27),y+1],[X(23),y+9],[X(16),y+3],[X(10),y+9]],c[0]);q.l(X(7),y-1,X(20),y-9-f,c[2]);q.l(X(20),y-9-f,X(35),y-7-f*1.3,c[2]);q.l(X(20),y-8-f,X(23),y+7,c[1])});
  g.part(q=>{q.g([[31,y-6],[32,y-19],[39,y-10]],c[1]);q.g([[45,y-10],[51,y-19],[53,y-6]],c[1]);q.g([[33,y-9],[33,y-15],[37,y-10]],'#e88aa8')});
  g.part(q=>q.b(42,y,12,11,c));
  g.part(q=>{q.e(36,y-2,3,3,'#ffe45e');q.e(46,y-2,3,3,'#ffe45e')});g.r(34,y-2,2,3,'#1a0b1c');g.r(44,y-2,2,3,'#1a0b1c');
  g.r(36,y+4,10,2,'#1a0b1c');g.r(37,y+5,2,3,'#fff');g.r(43,y+5,2,3,'#fff');g.r(38,y+11,2,3,c[0]);g.r(44,y+11,2,3,c[0])},
 slime(g,t,v){const q0=sn(t,4,2),w=22+q0,h=19-q0,c=v?['#1f5a9e','#3f9fe0','#b0e6ff']:['#1f7a4d','#3fbf6a','#a4f0a0'];
  g.part(q=>{for(let y=0;y<=h;y++){const k=Math.sqrt(1-((h-y)/h-0)**2*1),wd=w*Math.pow(y/h,.42);q.r(Math.round(42-wd),74-Math.round(h*1.4)+Math.round(y*1.4),Math.round(wd*2),2,y>h*.82?c[0]:c[1])}q.e(28,74,6,2,c[0]);q.e(58,74,7,2,c[0])});
  const y=74-Math.round(h);g.e(34,y-2,5,3,c[2]);g.e(29,y+4,1,2,c[2]);g.e(54,y+5,3,3,c[0]);g.e(54,y+4,1,1,c[2]);g.e(48,y+12,2,2,c[0]);
  g.part(q=>{q.e(33,y+5,4,4,'#fff');q.e(46,y+5,4,4,'#fff')});g.r(31,y+4,3,4,'#1a0b1c');g.r(44,y+4,3,4,'#1a0b1c');g.g([[33,y+12],[46,y+12],[42,y+16],[36,y+16]],'#134a33');g.r(35,y+12,2,2,'#fff')},
 skull(g,t){const y=Math.round(42+sn(t,3,3)),B=['#b39b86','#f0e4cc','#fffaf0'];
  for(let k=0;k<3;k++)g.part(q=>{const c=['#1f6f9e','#39b5d8','#c5f6ff'][k],r=1-k*.27;const pts=[];for(let i=0;i<=8;i++){const x=(i-4)*5.5*r;pts.push([44+x,y-10-(i%2?20+sn(t*9+i*2+k,1,5):8)*r])}q.g([[44+24*r,y+8],[44+18*r,y+18*r],[44-18*r,y+18*r],[44-24*r,y+8],...pts],c)},k?null:'#123a5a');
  g.part(q=>{q.b(42,y,18,15,B);q.r(31,y+10,22,8,B[1])});
  g.part(q=>{const o=Math.round(1+sn(t,6,1.5));q.r(32,y+18+o,20,5,B[1]);q.r(32,y+22+o,20,1,B[0])});
  g.e(34,y+1,5,5,'#1a0b1c');g.e(48,y+1,5,5,'#1a0b1c');g.e(33,y+1,1.5,1.5,'#ff5a4e');g.e(47,y+1,1.5,1.5,'#ff5a4e');g.g([[40,y+7],[43,y+7],[44,y+11],[39,y+11]],'#1a0b1c');
  for(let i=0;i<5;i++)g.r(33+i*4,y+14,1,4,'#8a7362')},
 ghost(g,t,v){const y=Math.round(36+sn(t,2.6,3)),c=v?['#c76a86','#ffc4cf','#fff0f2']:['#7fa8c9','#d3ecf7','#ffffff'];
  g.part(q=>{q.b(42,y-6,17,17,c);for(let x=-17;x<=17;x++){const b=y+24+sn(x*.75+t*5,1,3);q.r(42+x,y-6,1,Math.round(b-y+6),x>11?c[0]:c[1])}q.e(34,y-14,4,3,c[2])});
  for(const s of [0,1])g.part(q=>{const x=s?58:26;q.g([[x-(s?2:0),y+2],[x+(s?8:-10),y+3+sn(t+s,4,3)],[x+(s?9:-11),y+8+sn(t+s,4,3)],[x+(s?0:4),y+10]],c[1])});
  g.e(35,y-6,3,5,'#1a0b1c');g.e(47,y-6,3,5,'#1a0b1c');g.r(34,y-9,2,2,v?'#ff5a4e':'#5ff');g.r(46,y-9,2,2,v?'#ff5a4e':'#5ff');g.e(41,y+6,4,4+sn(t,3,1),'#1a0b1c');g.e(41,y+8,2,1,'#d8324a')},
 zombie(g,t,v){const y=Math.round(sn(t,2.4,1)),S=v?['#2f6f8a','#5fb3c4','#a5e3e0']:['#5f8a3a','#93c05a','#c8e68a'],R=v?'#4a3f8a':'#a8433a';
  g.part(q=>{q.r(33,60,8,13,'#3d4668');q.r(46,60,8,13,'#3d4668');q.r(30,70,11,4,S[0]);q.r(44,70,10,4,'#4a2a20')});
  g.part(q=>{q.g([[32,43+y],[55,43+y],[57,62+y],[52,59+y],[48,63+y],[43,59+y],[38,63+y],[31,61+y]],R);q.g([[41,46+y],[49,48+y],[46,56+y],[40,54+y]],S[1]);q.l(41,48+y,47,50+y,S[0]);q.l(41,51+y,46,53+y,S[0])});
  g.part(q=>{q.l(52,46+y,30,45+y+sn(t,2,2),S[0],6);q.e(27,45+y+sn(t,2,2),4,3,S[0])});
  g.part(q=>{q.b(42,26+y,18,16,S);q.e(24+36,28+y,3,4,S[1])});
  g.part(q=>{q.g([[28,18+y],[33,8+y],[38,11+y],[43,6+y],[48,11+y],[55,9+y],[60,22+y],[54,16+y],[46,16+y],[36,16+y]],v?'#1f3a5a':'#4a3524')});
  g.part(q=>{q.e(33,26+y,5,5,'#fff6d8');q.e(47,26+y,4,4,'#fff6d8')});g.r(31,25+y,3,3,'#d8324a');g.r(46,26+y,2,2,'#1a0b1c');
  g.r(31,35+y,18,4,'#3a1522');g.r(33,35+y,3,2,'#fff6d8');g.r(41,35+y,3,2,'#fff6d8');g.r(37,37+y,3,2,'#fff6d8');g.l(52,18+y,56,24+y,'#a8433a');g.l(52,22+y,56,20+y,'#a8433a');
  g.part(q=>{q.l(36,49+y,20,50+y+sn(t+1,2,2),S[1],6);q.e(17,50+y+sn(t+1,2,2),4,4,S[1]);q.r(13,48+y,2,2,S[2])})},
 skeleton(g,t,v){const y=Math.round(sn(t,3,1)),B=v?['#8a2f3a','#d8606a','#ffb0a8']:['#b39b86','#f0e4cc','#fffaf0'],D='#1a0b1c';
  g.part(q=>{q.r(36,58,4,13,B[1]);q.r(47,58,4,13,B[1]);q.r(32,71,9,3,B[1]);q.r(44,71,9,3,B[1])});
  g.part(q=>{q.l(52,42+y,60,54+y,B[1],4);q.e(61,56+y,3,3,B[1])});
  g.part(q=>{q.r(41,40+y,5,20,B[1]);q.r(34,56+y,19,5,B[1]);for(let i=0;i<3;i++)q.r(33+i,42+y+i*5,21-i*2,3,i%2?B[1]:B[2])});
  g.part(q=>{q.b(42,23+y,18,15,B);q.r(31,33+y,20,6,B[1])});
  g.e(34,24+y,5,5,D);g.e(48,24+y,5,5,D);g.r(32,23+y,3,3,v?'#ffe45e':'#5fe0c0');g.r(46,23+y,3,3,v?'#ffe45e':'#5fe0c0');g.g([[39,29+y],[42,29+y],[43,33+y],[38,33+y]],D);for(let i=0;i<5;i++)g.r(32+i*4,35+y,1,4,B[0]);g.l(50,10+y,54,17+y,B[0]);
  const a=sn(t,2,.18);g.part(q=>{q.l(34,44+y,24,50+y,B[1],4)});
  g.part(q=>{const x0=22,y0=51+y,x1=x0-14+a*20,y1=y0-34;q.l(x0,y0,x1,y1,'#9fb4c4',4);q.l(x0-1,y0-2,x1-1,y1,'#e4f1f5',1)});
  g.part(q=>{q.r(16,49+y,12,3,'#c98d45');q.r(20,51+y,4,7,'#6b3a1e')})},
 spider(g,t,v){const y=Math.round(48+sn(t,3,1.5)),c=v?['#23213f','#454072','#7d78c0']:['#5a2a1a','#8f4a28','#cf8248'];
  for(const s of [-1,1])for(let i=0;i<4;i++)g.part(q=>{const X=x=>42+s*x,k=sn(t*6+i*1.7+s,1,2);q.l(X(10),y+2,X(22+i*3),y-22+i*9+k,c[1],3);q.l(X(22+i*3),y-22+i*9+k,X(26+i*3-i*i*1.2),74,c[1],2)});
  g.part(q=>{q.b(50,y-8,19,16,c);q.g([[48,y-18],[56,y-18],[52,y-11]],v?'#5fe0c0':'#e23b4e');q.g([[52,y-11],[57,y-3],[47,y-3]],v?'#5fe0c0':'#e23b4e')});
  g.part(q=>q.b(32,y+4,13,11,c));
  for(const [x,yy,r] of [[26,2,3.4],[36,2,3.4],[22,-4,1.6],[31,-5,1.8],[40,-4,1.6]]){g.e(x,y+yy,r,r,'#ffe45e');g.r(x-1,y+yy-1,2,2,'#1a0b1c')}
  g.part(q=>{q.g([[25,y+11],[30,y+11],[28,y+20]],'#f0e4cc');q.g([[33,y+11],[38,y+11],[35,y+20]],'#f0e4cc')})},
 mummy(g,t,v){const y=Math.round(sn(t,2.2,1)),B=v?['#6f6a4a','#b8b078','#e4dea6']:['#a08a66','#e2cfa2','#fbf0cf'],w=(q,x,yy,n,l)=>{for(let i=0;i<n;i++)q.l(x,yy+i*4,x+l,yy+i*4+(i%2?2:-2),B[0])};
  g.part(q=>{q.r(33,58,8,16,B[1]);q.r(46,58,8,16,B[1]);w(q,33,62,3,7);w(q,46,62,3,7);q.r(30,71,11,3,B[1]);q.r(44,71,10,3,B[1])});
  g.part(q=>{q.l(53,44+y,64,38+y,B[1],7);q.l(64,38+y,68,50+y+sn(t,3,3),B[2],2)});
  g.part(q=>{q.g([[31,42+y],[55,42+y],[54,62+y],[33,62+y]],B[1]);w(q,32,46+y,4,22)});
  g.part(q=>{q.b(42,25+y,17,17,B);for(let i=0;i<7;i++){const yy=12+i*4.5+y,k=Math.sqrt(1-((yy-25-y)/17)**2)*16||0;q.l(42-k,yy+(i%2),42+k,yy-(i%2?2:-2),B[0])}});
  g.part(q=>q.g([[25,22+y],[52,20+y],[52,28+y],[26,30+y]],'#2a1120'),null);
  g.e(33,25+y,3,3,v?'#5fe0c0':'#ff8a3d');g.e(33,25+y,1,1,'#fff');g.e(45,24+y,2,2,v?'#5fe0c0':'#ff8a3d');
  g.part(q=>{q.l(34,46+y,20,44+y+sn(t,2,2),B[1],7);q.r(13,41+y+sn(t,2,2),7,6,B[1]);q.l(20,48+y,19,62+y+sn(t+1,3,3),B[2],2)})},
 book(g,t,v){const y=Math.round(38+sn(t,2.6,3)),c=v?['#123f46','#1f7a78','#5fe0c0']:['#5a1626','#a8283f','#ff7a7a'],o=sn(t,5,3);
  g.part(q=>{q.g([[10,y-18],[42,y-10],[74,y-18],[74,y+20],[42,y+28],[10,y+20]],c[1]);q.g([[10,y+14],[42,y+22],[74,y+14],[74,y+20],[42,y+28],[10,y+20]],c[0])});
  g.part(q=>{q.g([[14,y-21],[30,y-20],[42,y-12],[42,y+21],[28,y+13],[14,y+13]],'#fbf0cf');q.g([[70,y-21],[54,y-20],[42,y-12],[42,y+21],[56,y+13],[70,y+13]],'#e2cfa2')});
  for(let i=0;i<6;i++){g.l(17,y-14+i*4,36,y-10+i*4,'#c4a878');g.l(48,y-10+i*4,67,y-14+i*4,'#b3966a')}
  g.part(q=>{q.g([[20,y-6],[32,y-14],[44,y-14],[58,y-6],[46,y+3],[31,y+3]],'#fffaf0')});g.e(38,y-6,7,7,c[1]);g.e(38,y-6,5,5,c[2]);g.r(36,y-10,3,9,'#1a0b1c');
  g.part(q=>{q.g([[22,y+7],[42,y+10],[62,y+7],[56,y+16+o],[42,y+20+o],[28,y+16+o]],'#3a1522')});for(let i=0;i<6;i++)g.g([[26+i*5.5,y+8+(i>2?5-i:i)*.6],[30+i*5.5,y+8+(i>2?5-i:i)*.6],[28+i*5.5,y+13]],'#fff');
  g.part(q=>q.g([[42,y+18],[48,y+18],[50,y+32+o],[46,y+29+o],[43,y+33+o]],'#e23b4e'));
  for(let i=0;i<3;i++){const a=t*1.4+i*2.1;g.e(42+Math.cos(a)*36,y+Math.sin(a)*24,1.5,1.5,c[2])}},
 witch(g,t,v){const y=Math.round(sn(t,2.6,1.2)),S=v?['#8f7aa8','#cbb6dd','#efe3fa']:['#5f8a3a','#9fcf62','#d4f0a0'],R=v?['#5a1626','#a8283f','#e0596a']:['#2b2350','#4b3f86','#7a6cc0'];
  g.part(q=>{q.l(20,30+y,24,74,'#8a5a2b',3)});g.part(q=>{q.b(20,24+y,7,7,v?['#8a1f2f','#ff5a4e','#ffd0b0']:['#1f7a78','#5fe0c0','#e6fff6'])});
  g.part(q=>{q.g([[34,40+y],[54,40+y],[64,74],[26,74]],R[1]);q.g([[50,42+y],[55,42+y],[64,74],[54,74]],R[0]);q.l(36,44+y,31,73,R[2]);q.r(31,56+y,25,3,'#c98d45')});
  g.part(q=>{q.g([[28,16+y],[56,16+y],[62,44+y],[54,40+y],[52,30+y],[32,30+y],[28,42+y],[24,38+y]],v?'#2a1120':'#d06a2e')});
  g.part(q=>{q.b(41,28+y,14,12,S);q.g([[28,27+y],[34,25+y],[34,32+y],[22,33+y]],S[1]);});g.p(27,30+y,S[0]);
  g.part(q=>{q.e(35,25+y,3,3,'#fff');q.e(46,25+y,3,3,'#fff')});g.r(33,24+y,2,3,'#1a0b1c');g.r(44,24+y,2,3,'#1a0b1c');g.l(31,20+y,37,22+y,'#1a0b1c');g.l(43,22+y,50,20+y,'#1a0b1c');g.l(34,35+y,46,34+y,'#1a0b1c');g.l(46,34+y,48,32+y,'#1a0b1c');g.r(37,35+y,2,2,'#fff');
  g.part(q=>{q.g([[30,16+y],[38,2+y],[46,-3+y],[60,3+y],[50,5+y],[54,16+y]],R[1]);q.g([[48,5+y],[50,5+y],[54,16+y],[48,16+y]],R[0]);q.r(30,12+y,25,4,'#ffd75e')});
  g.part(q=>{q.e(42,17+y,24,3,R[1]);q.r(24,16+y,22,1,R[2])});
  g.part(q=>{q.l(35,46+y,23,46+y,R[1],6);q.e(21,45+y,3,3,S[1])})},
 armor(g,t,v){const y=Math.round(sn(t,2,1)),M=v?['#1f1c2e','#45405f','#8a84ad']:['#5a6b80','#9fb4c4','#e4f1f5'],G=v?'#e23b4e':'#ffd75e';
  g.part(q=>{q.r(31,58,10,16,M[1]);q.r(46,58,10,16,M[1]);q.r(28,70,13,4,M[2]);q.r(44,70,12,4,M[1]);q.r(38,58,3,12,M[0]);q.r(53,58,3,12,M[0])});
  g.part(q=>{q.g([[26,38+y],[60,38+y],[56,62+y],[31,62+y]],M[1]);q.g([[52,38+y],[60,38+y],[56,62+y],[50,62+y]],M[0]);q.l(29,41+y,33,60+y,M[2],2);q.r(31,56+y,25,3,G);q.g([[40,43+y],[46,43+y],[43,52+y]],G)});
  g.part(q=>{q.b(61,42+y,8,7,M)});
  g.part(q=>{const s=sn(t,4,3);q.g([[44,8+y],[54,-1+y],[72,6+y+s],[76,20+y+s],[66,14+y+s],[60,20+y+s],[52,14+y]],v?'#7a1f3d':'#d8324a')});
  g.part(q=>{q.b(42,22+y,17,16,M);q.r(27,26+y,29,11,M[1]);q.r(50,26+y,6,11,M[0]);q.r(40,5+y,4,14,G)});
  g.part(q=>{q.r(24,20+y,29,6,'#1a0b1c')},M[2]);const k=sn(t,2,2);g.r(29+k,21+y,5,4,v?'#ff5a4e':'#5fe0c0');g.r(42+k,21+y,5,4,v?'#ff5a4e':'#5fe0c0');for(let i=0;i<4;i++)g.r(29+i*5,30+y,2,5,'#1a0b1c');
  g.part(q=>{const x=16,a=sn(t,2,2);q.g([[x-3,42+y],[x-4,4+y+a],[x,-2+y+a],[x+4,4+y+a],[x+3,42+y]],'#cfe0e8');q.l(x,3+y+a,x,40+y,v?'#e23b4e':'#7f95a8')});g.part(q=>{q.r(8,42+y,17,4,G);q.r(14,45+y,5,10,'#6b3a1e')});
  g.part(q=>{q.b(28,42+y,8,7,M);q.e(18,49+y,4,4,M[1])})},
 gargoyle(g,t,v){const y=Math.round(sn(t,2.2,1.5)),c=v?['#5a1626','#a13a45','#e0807a']:['#4a5568','#8593a3','#c6d2da'],f=sn(t,3,4);
  for(const s of [-1,1])g.part(q=>{const X=x=>44+s*x;q.g([[X(8),42+y],[X(18),20+y-f],[X(30),6+y-f],[X(38),24+y-f],[X(36),46+y-f*.5],[X(29),38+y],[X(23),50+y],[X(16),44+y]],c[0]);q.l(X(9),40+y,X(29),8+y-f,c[2],2);q.l(X(29),9+y-f,X(29),36+y,c[1]);q.l(X(26),13+y-f,X(23),47+y,c[1])});
  g.part(q=>{q.g([[56,66],[70,68],[76,58],[79,62],[72,74],[54,74]],c[0])});
  g.part(q=>{q.b(44,54+y,16,15,c);q.e(41,57+y,8,8,c[2])});
  g.part(q=>{q.e(30,68,8,6,c[1]);q.e(58,68,8,6,c[0]);q.r(22,72,14,3,c[1]);q.r(50,72,14,3,c[0])});
  g.part(q=>{q.g([[29,24+y],[22,8+y],[27,10+y],[37,17+y]],'#f0e4cc');q.g([[57,24+y],[64,8+y],[59,10+y],[49,17+y]],'#f0e4cc')});
  g.part(q=>{q.b(42,30+y,16,13,c);q.e(33,35+y,8,5,c[1])});
  g.part(q=>{q.e(34,27+y,4,3,'#ffe45e');q.e(47,27+y,4,3,'#ffe45e')});g.r(32,26+y,2,3,'#1a0b1c');g.r(45,26+y,2,3,'#1a0b1c');g.l(29,22+y,38,25+y,c[0],2);g.l(43,25+y,52,22+y,c[0],2);
  g.r(27,37+y,20,2,'#1a0b1c');g.g([[29,37+y],[33,37+y],[31,32+y]],'#fff');g.g([[41,37+y],[45,37+y],[43,32+y]],'#fff');
  g.part(q=>{q.l(32,48+y,23,58+y,c[1],6);for(let i=0;i<3;i++)q.l(19+i*3,60+y,17+i*3,65+y,'#f0e4cc',2)})},
 vampire(g,t,v){const y=Math.round(sn(t,1.8,1)),s=sn(t,2,2);
  if(v)g.part(q=>q.g([[24,14+y],[34,3+y],[54,3+y],[66,16+y],[70,50+y],[60,46+y],[28,46+y],[20,52+y]],'#b8335a'));
  g.part(q=>{q.g([[24,34+y],[62,34+y],[78+s,74],[60,70],[44,74],[26,70],[8-s,74]],'#7a1226');q.g([[30,36+y],[56,36+y],[64,72],[22,72]],'#d8324a')});
  g.part(q=>{q.r(34,58,8,16,'#241a33');q.r(46,58,8,16,'#241a33');q.r(30,71,12,3,'#120a1a');q.r(45,71,11,3,'#120a1a')});
  g.part(q=>{q.g([[32,40+y],[56,40+y],[55,62+y],[33,62+y]],'#33264a');q.g([[39,40+y],[49,40+y],[46,58+y],[42,58+y]],'#f7f0e0');q.g([[40,41+y],[48,41+y],[44,47+y]],'#d8324a');q.r(43,50+y,2,2,'#ffd75e');q.r(43,55+y,2,2,'#ffd75e')});
  for(const k of [-1,1])g.part(q=>{const X=x=>44+k*x;q.g([[X(7),42+y],[X(22),20+y],[X(26),30+y],[X(16),46+y]],k<0?'#a8283f':'#5a0d1c')});
  g.part(q=>{q.b(43,24+y,15,14,['#b49ab8','#efe0ec','#fff']);q.g([[57,18+y],[64,14+y],[60,28+y]],'#efe0ec')});
  g.part(q=>{q.g([[27,22+y],[27,10+y],[36,4+y],[52,4+y],[60,12+y],[60,24+y],[55,16+y],[46,11+y],[42,18+y],[37,11+y],[31,15+y]],v?'#b8335a':'#1f1630');q.l(34,7+y,48,6+y,v?'#ff8fa8':'#5a4a80')});
  g.r(32,22+y,6,3,'#ffe9e9');g.r(45,22+y,6,3,'#ffe9e9');g.r(33,22+y,3,3,'#e8112d');g.r(46,22+y,3,3,'#e8112d');g.l(30,18+y,38,21+y,'#1f1630',2);g.l(45,21+y,53,18+y,'#1f1630',2);
  g.r(35,31+y,12,2,'#7a1226');g.g([[36,32+y],[39,32+y],[37,37+y]],'#fff');g.g([[43,32+y],[46,32+y],[45,37+y]],'#fff');
  g.part(q=>{q.l(33,46+y,18,38+y+s,'#33264a',6);q.r(16,35+y+s,3,6,'#f7f0e0');q.e(13,36+y+s,3,3,'#efe0ec');for(let i=0;i<3;i++)q.l(11,34+i*2+y+s,7,32+i*3+y+s,'#efe0ec')});
  for(let i=0;i<4;i++){const a=t*3+i*1.6;g.e(8+Math.cos(a)*5,30+y+Math.sin(a)*6,1.6,1.6,i%2?'#ff5a4e':'#ffd0b0')}},
 demon(g,t,v){const y=Math.round(sn(t,2,1.4)),c=v?['#2a2f7a','#4a63d0','#8fc4ff']:['#8a1a1a','#d8402e','#ff8f5a'];
  for(const s of [-1,1])g.part(q=>{const X=x=>44+s*x,f=sn(t,2.5,3);q.g([[X(14),36+y],[X(28),8+y-f],[X(38),12+y-f],[X(39),34+y-f],[X(31),30+y],[X(26),42+y]],'#4a1230');q.l(X(15),35+y,X(28),9+y-f,'#8a2f5a',2)});
  g.part(q=>{q.e(31,66,9,8,c[0]);q.e(57,66,9,8,c[0]);q.r(20,71,17,3,'#2a1120');q.r(50,71,17,3,'#2a1120')});
  g.part(q=>{q.b(44,50+y,22,19,c);q.e(41,55+y,12,11,c[2]);for(let i=0;i<4;i++)q.l(32,49+i*5+y,50,49+i*5+y,c[1])});
  g.part(q=>{q.l(62,42+y,72,54+y,c[1],8);for(let i=0;i<3;i++)q.l(68+i*4,58+y,67+i*4,64+y,'#f0e4cc',2)});
  g.part(q=>{q.g([[30,18+y],[18,12+y],[14,-1+y],[21,5+y],[36,10+y]],'#f0e4cc');q.g([[56,18+y],[68,12+y],[72,-1+y],[65,5+y],[50,10+y]],'#e2cfa2')});
  g.part(q=>{q.b(43,24+y,17,14,c);q.r(32,30+y,22,7,c[1])});
  g.part(q=>{q.g([[30,20+y],[41,24+y],[38,28+y],[31,27+y]],'#ffe45e');q.g([[56,20+y],[45,24+y],[48,28+y],[55,27+y]],'#ffe45e')});g.r(35,23+y,2,4,'#1a0b1c');g.r(48,23+y,2,4,'#1a0b1c');g.g([[41,15+y],[45,15+y],[43,20+y]],'#ffe45e');
  g.r(31,31+y,24,5,'#2a0a12');for(let i=0;i<6;i++)g.g([[32+i*4,31+y],[35+i*4,31+y],[33+i*4,34+y]],'#fff');g.g([[32,36+y],[36,36+y],[34,29+y]],'#fff');g.g([[50,36+y],[54,36+y],[52,29+y]],'#fff');
  g.part(q=>{const a=sn(t,2,2);q.l(28,44+y,15,46+y+a,c[1],8);q.e(12,45+y+a,5,5,c[1]);for(let i=0;i<3;i++)q.l(8,42+i*4+y+a,3,41+i*5+y+a,'#f0e4cc',2)});
  for(let k=0;k<2;k++)g.g([[6,38+y],[9,26+y+sn(t*9,1,3)+k*4],[12,33+y+k*2],[15,24+y+sn(t*8+1,1,3)+k*4],[18,38+y]],k?(v?'#dff6ff':'#ffe45e'):(v?'#5fe0c0':'#ff8a3d'))},
 dragon(g,t,v){const y=Math.round(sn(t,2,1.5)),c=v?['#1d5a8f','#4a9fd8','#c8f0ff']:['#1f6b45','#3fa860','#b8f090'],W=v?'#8a5fc0':'#e07b2a',f=sn(t,2.5,5);
  g.part(q=>{q.g([[50,40+y],[56,6+y-f],[80,2+y-f],[74,16+y-f],[82,24+y-f*.6],[72,30+y-f*.4],[74,42+y],[60,46+y]],W);q.l(56,8+y-f,78,3+y-f,c[0],2);q.l(57,10+y-f,72,28+y-f*.4,c[0]);q.l(57,12+y-f,68,42+y,c[0])});
  g.part(q=>{q.g([[58,60],[74,66],[78,52],[83,56],[80,74],[54,74]],c[0]);q.g([[76,50],[83,46],[83,58]],W)});
  g.part(q=>{q.e(38,69,8,6,c[0]);q.e(60,67,10,8,c[1]);for(let i=0;i<3;i++){q.r(30+i*4,72,3,3,'#f0e4cc');q.r(50+i*4,72,3,3,'#f0e4cc')}});
  g.part(q=>{q.b(50,54+y,18,17,c);q.g([[34,48+y],[46,42+y],[48,68+y],[38,68+y]],c[2]);for(let i=0;i<5;i++)q.l(35,49+i*4+y,47,48+i*4+y,c[1])});
  g.part(q=>{q.g([[44,52+y],[58,46+y],[52,20+y],[38,22+y]],c[1]);q.l(41,26+y,46,48+y,c[2],3)});
  for(let i=0;i<4;i++)g.part(q=>q.g([[53+i,22+i*7+y],[60+i,20+i*7+y],[55+i,29+i*7+y]],W));
  g.part(q=>{q.g([[48,12+y],[62,2+y],[56,16+y]],'#f0e4cc');q.g([[42,10+y],[50,-1+y],[50,12+y]],'#e2cfa2')});
  const o=Math.max(0,sn(t,2.2,4));g.part(q=>q.g([[16,27+y+o],[44,26+y],[44,32+y],[20,32+y+o]],c[0]));
  g.part(q=>{q.b(42,18+y,13,11,c);q.g([[12,19+y],[36,13+y],[40,27+y],[14,27+y]],c[1]);q.l(16,19+y,34,14+y,c[2],2)});g.r(14,20+y,2,2,'#1a0b1c');for(let i=0;i<5;i++)g.g([[15+i*5,27+y],[18+i*5,27+y],[16+i*5,31+y]],'#fff');
  g.part(q=>q.g([[34,12+y],[45,13+y],[42,19+y],[35,18+y]],'#ffe45e'));g.r(38,13+y,2,5,'#1a0b1c');g.l(32,10+y,45,12+y,c[0],2);
  if(o>1.5)for(let i=0;i<5;i++)g.e(11-i*2.2,28+y+sn(t*12+i,1,2),4-i*.6,3-i*.4,v?['#fff','#dff6ff','#9fdcff','#5ab4ee','#5ab4ee'][i]:['#fff6cf','#ffe45e','#ffb03d','#ff7a3d','#e23b4e'][i])},
 medusa(g,t,v){const y=Math.round(sn(t,2.2,1)),S=v?['#b0705a','#f0b48a','#ffe0c0']:['#4f8a6a','#8fd0a0','#d2f5cc'],T=v?['#7a1038','#d8325a','#ff9ab0']:['#1f6b6a','#2f9e8f','#a2eed8'];
  g.part(q=>{for(let i=0;i<=26;i++){const a=i/26,x=44+Math.sin(a*4.6+.2)*17*(.4+a*.8)+a*8,r=9-a*6;q.e(x,60+a*9,r,r*.75,i%3?T[1]:T[0])}});
  g.part(q=>{q.e(42,68,18,7,T[1]);q.e(38,66,10,3,T[2]);for(let i=0;i<5;i++)q.l(28+i*6,64,30+i*6,73,T[0])});
  g.part(q=>{q.g([[34,40+y],[54,40+y],[52,52+y],[56,68],[30,68],[36,52+y]],'#ffd75e');q.g([[50,40+y],[54,40+y],[52,52+y],[56,68],[50,68]],'#c98d45');q.r(35,50+y,18,3,'#d8324a')});
  for(let i=0;i<9;i++){const a=-2.9+i*.36,k=sn(t*4+i*1.3,1,2.5);g.part(q=>{const x=43+Math.cos(a)*13,yy=24+y+Math.sin(a)*12,X=43+Math.cos(a)*24+k,Y=24+y+Math.sin(a)*22;q.l(x,yy,(x+X)/2-k,(yy+Y)/2,T[1],4);q.l((x+X)/2-k,(yy+Y)/2,X,Y,T[1],4);q.e(X,Y,3,2.4,T[2]);q.p(X-1,Y-1,'#d8324a');q.p(X-4,Y,'#ff5a4e')})}
  g.part(q=>q.b(42,27+y,14,13,S));g.part(q=>{q.e(35,26+y,4,3,'#fff6cf');q.e(48,26+y,4,3,'#fff6cf')});const b=sn(t,3)>.2?'#ff5a4e':'#d8324a';g.r(34,24+y,2,5,b);g.r(47,24+y,2,5,b);g.l(30,21+y,38,24+y,'#1f4a3a',2);g.l(45,24+y,53,21+y,'#1f4a3a',2);
  g.r(36,34+y,12,2,'#7a1226');g.g([[37,35+y],[40,35+y],[38,39+y]],'#fff');g.g([[44,35+y],[47,35+y],[46,39+y]],'#fff');
  g.part(q=>{q.l(35,44+y,20,48+y,S[1],5);q.e(17,48+y,3,3,S[1])});g.part(q=>{for(let a=-1.3;a<=1.3;a+=.04)q.r(17-Math.cos(a)*9,47+y+Math.sin(a)*19,2,2,'#c98d45')});g.part(q=>q.l(18,29+y,18,65+y,'#fff6e0'),null);g.part(q=>{q.l(3,47+y,24,47+y,'#dfeef5',2);q.g([[-1,47+y],[5,43+y],[5,51+y]],'#ffd75e')})},
 reaper(g,t,v){const A=v?'#7a1f3d':'#33264a',D=v?'#4a0f24':'#1f1630',I=v?'#c04a6a':'#5a4a80';const y=Math.round(sn(t,1.8,2)),s=sn(t,2.4,2);
  g.part(q=>{q.l(16,8+y,26,74,'#8a5a2b',3)});
  g.part(q=>{q.g([[13,8+y],[22,0+y],[44,-1+y],[62,8+y],[72,22+y],[56,14+y],[40,10+y],[20,13+y]],'#cfe0e8');q.g([[20,12+y],[40,9+y],[56,13+y],[72,22+y],[54,17+y],[38,13+y]],'#7f95a8')});
  g.part(q=>{q.g([[32,36+y],[60,36+y],[70,70+s],[63,66+y],[57,74],[49,67+y],[42,74],[35,67+y],[25,72-s]],A);q.g([[54,38+y],[60,36+y],[70,70+s],[62,65+y],[56,70]],D);q.l(35,42+y,30,66+y,I,2)});
  g.part(q=>{q.g([[24,40+y],[25,22+y],[36,11+y],[50,10+y],[63,21+y],[66,42+y],[54,46+y],[34,46+y]],A);q.g([[56,18+y],[63,21+y],[66,42+y],[56,46+y]],D);q.l(27,24+y,37,14+y,I,2)});
  g.part(q=>q.e(41,31+y,13,13,'#120a1a'),null);
  g.part(q=>{q.b(39,30+y,11,10,['#b39b86','#f0e4cc','#fffaf0']);q.r(32,37+y,13,5,'#f0e4cc')},null);
  g.e(34,30+y,3,4,'#120a1a');g.e(43,30+y,3,4,'#120a1a');g.r(33,29+y,2,3,'#5fe0c0');g.r(42,29+y,2,3,'#5fe0c0');g.g([[37,35+y],[40,35+y],[39,37+y]],'#120a1a');for(let i=0;i<4;i++)g.r(33+i*3,39+y,1,3,'#8a7362');
  g.part(q=>{q.l(38,50+y,24,46+y,A,7);q.g([[22,42+y],[28,42+y],[30,56+y],[24,52+y]],D)});g.part(q=>{for(let i=0;i<3;i++)q.r(18,42+i*3+y,7,2,'#f0e4cc')});
  for(let i=0;i<5;i++){const k=(t*.5+i*.2)%1;g.e(30+i*9,74-k*22,1.4,1.4,k<.6?'#5fe0c0':'#1f7a78')}}
};
function drawMon(m,t,v){const g=new Px(84,78);g.dy=2;MON[m](g,t,v||0);return g}

// --- Ilustraciones de carta (30x20) ---
const FAM={'→':['#8f1d33','#e23b4e','#ff9a8a'],'∧':['#14594f','#2f9e8f','#a2eed8'],'∨':['#8a4310','#e07b2a','#ffd08a'],'¬':['#4a2466','#8a4bb0','#dcb0f5'],'·':['#2c4a66','#5585ad','#bfe0f5'],'★':['#7a5208','#d9a21b','#ffeaa0']};
const orb=(q,x,y,c,r=4)=>q.b(x,y,r,r,c),arrow=(q,x0,x1,y,c,h=4)=>{q.r(x0,y-1,x1-x0-3,3,c);q.g([[x1-5,y-h],[x1,y],[x1-5,y+h+1]],c)};
const A1=['#8f1d33','#ff6a5e','#ffd6c8'],A2=['#1d5a8f','#5ab4ee','#dcf3ff'],GO=['#a87410','#ffd75e','#fff6cf'],W='#fff6e0';
const ART={
 'It':q=>{q.part(g=>{g.r(14,2,2,17,W)});q.part(g=>orb(g,7,10,A2,5));q.part(g=>orb(g,23,10,A2,5))},
 'I∧':q=>{q.part(g=>orb(g,6,10,A1));q.part(g=>orb(g,24,10,A2));q.part(g=>{g.g([[15,2],[21,10],[15,18],[9,10]],GO[1]);g.g([[15,5],[18,10],[15,15],[12,10]],GO[2])})},
 'E∧':q=>{q.part(g=>{g.e(9,11,6,6,A1[1]);g.r(10,4,8,15,0)});q.part(g=>{g.e(21,11,6,6,A2[1]);g.r(13,4,7,15,0)});q.part(g=>{g.g([[14,0],[17,0],[17,14],[15.5,17],[14,14]],'#dfeef5');g.r(12,1,7,2,GO[1])})},
 'I∨':q=>{q.part(g=>orb(g,5,10,A1));q.part(g=>{g.l(11,10,16,10,W,3);g.l(16,10,22,4,W,3);g.l(16,10,22,16,W,3)});q.part(g=>orb(g,25,4,A1,3));q.part(g=>{g.e(25,16,3,3,'#6b3a1e');g.r(25,14,1,3,W);g.p(25,18,W)})},
 'E∨':q=>{for(const [x,c] of [[8,A1],[22,A2]])q.part(g=>{g.r(x-5,5,11,9,c[1]);g.e(x,5,5,4,c[1]);g.r(x-2,7,5,7,c[0]);g.p(x+3,9,GO[1])});q.part(g=>{g.g([[4,15],[26,15],[15,20]],GO[1])})},
 'I→':q=>{q.part(g=>{for(let a=-1.25;a<=1.25;a+=.04)g.r(9+Math.cos(a)*9,10+Math.sin(a)*9,2,2,'#c98d45')});q.part(g=>g.l(12,2,12,18,W),null);q.part(g=>arrow(g,3,28,10,W))},
 'E→':q=>{q.part(g=>{g.e(23,10,7,8,'#c23');g.e(23,10,5,6,W);g.e(23,10,3,3.5,'#c23')});q.part(g=>{arrow(g,2,23,10,GO[1],3);g.g([[0,6],[4,6],[7,10],[4,14],[0,14],[3,10]],A2[1])})},
 'I¬':q=>{q.part(g=>g.g([[15,1],[25,4],[24,12],[15,19],[6,12],[5,4]],'#dfeef5'));q.part(g=>{g.r(9,7,12,3,'#d8324a');g.r(18,7,3,6,'#d8324a')},null)},
 'E¬':q=>{for(const [x,y] of [[3,4],[14,9]])q.part(g=>{g.r(x,y,11,3,W);g.r(x+8,y,3,7,W)});q.part(g=>{g.l(27,1,3,18,'#ff6a5e',3)})},
 'MT':q=>{q.part(g=>{for(let a=-1.7;a<1.7;a+=.05)g.r(16+Math.cos(a)*9,10+Math.sin(a)*7,2,2,W);g.g([[17,12],[17,20],[9,16]],W)});q.part(g=>{g.l(3,2,10,9,'#ff6a5e',2);g.l(10,2,3,9,'#ff6a5e',2)})},
 'SH':q=>{for(let i=0;i<3;i++)q.part(g=>{const x=6+i*9;for(let a=0;a<6.3;a+=.1)g.r(x+Math.cos(a)*4,10+Math.sin(a)*(i%2?3:5),2,2,[A1[1],GO[1],A2[1]][i])})},
 'SD':q=>{q.part(g=>{g.r(3,2,10,16,A1[0]);g.l(4,4,11,15,W,2);g.l(11,4,4,15,W,2)});q.part(g=>{g.r(17,2,11,16,A2[2]);g.g([[17,2],[21,5],[21,20],[17,18]],A2[1])})},
 'QS':q=>{q.part(g=>{const p=[];for(let i=0;i<18;i++){const r=i%2?5:i%4?11:9;p.push([15+Math.cos(i*.349)*r*1.35,10+Math.sin(i*.349)*r*.9])}g.g(p,'#ff6a3d')});q.part(g=>{const p=[];for(let i=0;i<14;i++){const r=i%2?3:6;p.push([15+Math.cos(i*.449)*r,10+Math.sin(i*.449)*r])}g.g(p,'#ffe45e')},null)},
 'Res':q=>{q.part(g=>orb(g,5,10,A2,4));q.part(g=>orb(g,25,10,GO,4));q.part(g=>{g.g([[11,4],[14,8],[15,3],[17,8],[20,5],[18,10],[21,15],[16,13],[14,18],[13,13],[9,14],[12,10]],'#ff6a5e')});q.part(g=>g.e(15,10,2,2,W),null)},
 'DM':q=>{q.part(g=>g.g([[2,3],[14,3],[8,15]],A1[1]));q.part(g=>g.g([[22,3],[28,15],[16,15]],A2[1]));q.part(g=>{arrow(g,9,21,18,W,2)})},
 'CO':q=>{q.part(g=>arrow(g,3,27,5,A1[1]));q.part(g=>{g.r(6,14,21,3,A2[1]);g.g([[8,11],[3,15],[8,20]],A2[1])})},
 'IM':q=>{q.part(g=>{g.g([[12,2],[18,2],[18,8],[25,18],[5,18],[12,8]],'#dfeef5')});q.part(g=>{g.g([[11,11],[19,11],[23,17],[7,17]],A1[1]);g.p(12,13,W);g.p(17,15,W)},null);q.part(g=>{g.p(15,-1,GO[1])},null)}
};
function drawCard(k){const g=new Px(30,21),f=FAM[CARD[k].fam];g.r(0,0,30,21,f[0]);for(let i=0;i<12;i++){const a=i*Math.PI/6;g.l(15,10,15+Math.cos(a)*22,10+Math.sin(a)*22,f[1],2)}ART[k](g);return g}

// --- Fondos ---
function drawBg(kind,W_,H){
  const g=new Px(W_,H),fl=H-14;let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  const bricks=(a,b,c)=>{g.r(0,0,W_,H,a);for(let y=0;y<fl;y+=7)for(let x=(y/7%2)*-8;x<W_;x+=16){if(rnd()<.35)g.r(x+1,y+1,14,5,b);g.r(x,y,1,7,c);g.r(x,y+6,16,1,c)}};
  const win=(x,y,w,h)=>{g.part(q=>{q.r(x,y+w/2,w,h,'#f2a65e');q.e(x+w/2-.5,y+w/2,w/2,w/2,'#f2a65e')},'#2a1120');g.r(x+w/2-1,y,1,h+w/2,'#2a1120');g.r(x,y+h/2+2,w,1,'#2a1120')};
  if(kind==='grave'){
    ['#1c3f5c','#27607a','#3a8590','#73ad9b','#d3cf9b'].forEach((c,i)=>g.r(0,Math.round(H*i*.17),W_,H,c));
    g.e(W_*.5,H*.36,17,17,'#fff3c9');g.e(W_*.5-5,H*.36-3,4,3,'#efd99a');g.e(W_*.5+6,H*.36+6,3,2,'#efd99a');
    for(let x=0;x<W_;x++){g.r(x,Math.round(H*.63+Math.sin(x*.035)*7+Math.sin(x*.11)*2),1,H,'#2f6b6a')}
    const cx=W_*.76;g.r(cx,H*.34,26,H*.4,'#1f4a52');for(let i=0;i<4;i++)g.r(cx+i*7,H*.34-4,4,5,'#1f4a52');g.g([[cx+18,H*.12],[cx+26,H*.34],[cx+10,H*.34]],'#1f4a52');g.r(cx+16,H*.4,3,5,'#ffd75e');g.r(cx+7,H*.5,3,5,'#ffd75e');
    for(let x=0;x<W_;x++)g.r(x,Math.round(H*.76+Math.sin(x*.06+2)*3),1,H,'#1d4a45');
    for(let i=0;i<W_/22;i++){const x=6+i*22+rnd()*8,y=fl-3-rnd()*5;g.part(q=>{if(i%3){q.r(x,y-8,9,11,'#8593a3');q.e(x+4,y-8,4,4,'#8593a3');q.r(x+2,y-7,5,1,'#4a5568');q.r(x+2,y-4,4,1,'#4a5568')}else{q.r(x+3,y-13,3,16,'#8593a3');q.r(x,y-9,9,3,'#8593a3')}},'#12302f')}
    g.part(q=>{q.l(8,fl,10,H*.35,'#3b2416',4);q.l(10,H*.5,24,H*.25,'#3b2416',2);q.l(10,H*.42,-2,H*.2,'#3b2416',2);q.l(18,H*.36,30,H*.34,'#3b2416',1)},null);
    g.r(0,fl,W_,14,'#3f7a3f');g.r(0,fl+3,W_,11,'#4a3524');for(let x=0;x<W_;x+=3)g.r(x,fl-1-rnd()*2,1,3,'#5fa84a');for(let i=0;i<W_/5;i++)g.r(rnd()*W_,fl+5+rnd()*8,2,1,'#6b4c33');
  }else if(kind==='crypt'){
    bricks('#2c4148','#36525a','#1f2f36');
    for(let x=W_*.08;x<W_;x+=54){g.part(q=>{q.r(x,H*.42,28,H,'#152227');q.e(x+14,H*.42,14,12,'#152227')},'#5f8086');g.part(q=>{q.r(x+7,H*.45,14,fl-H*.45,'#8a5a2b');q.g([[x+7,H*.45],[x+10,H*.36],[x+18,H*.36],[x+21,H*.45]],'#8a5a2b');q.r(x+13,H*.47,2,12,'#c98d45');q.r(x+10,H*.52,8,2,'#c98d45')})}
    g.r(0,fl,W_,14,'#4d6b70');for(let x=0;x<W_;x+=18){g.r(x,fl,1,14,'#1f2f36');g.r(x+9,fl+7,1,7,'#1f2f36')}g.r(0,fl+6,W_,1,'#1f2f36');g.r(0,fl,W_,1,'#8fb0b0');
  }else if(kind==='library'){
    g.r(0,0,W_,H,'#4a2417');const cs=['#a8283f','#2f7f74','#c98d45','#3d5a8f','#7a4a86','#d9c08a'];
    for(let x=2;x<W_;x+=46){g.part(q=>q.r(x,2,42,fl,'#2a120c'),'#8a4b28');for(let y=5;y<fl-8;y+=17){let u=x+2;while(u<x+38){const w=2+Math.floor(rnd()*3),h=9+Math.floor(rnd()*5);if(rnd()<.88){const c=cs[Math.floor(rnd()*6)];g.r(u,y+14-h,w,h,c);g.r(u,y+16-h,w,1,'#f2dfb8')}u+=w+1}g.r(x,y+14,42,3,'#8a4b28');g.r(x,y+14,42,1,'#c07a45')}}
    g.r(0,fl,W_,14,'#6b3a1e');g.r(0,fl+3,W_,8,'#a8283f');g.r(0,fl+3,W_,1,'#ffd75e');g.r(0,fl+10,W_,1,'#ffd75e');
  }else{
    bricks('#4b2140','#5c2b4d','#361530');
    for(let x=W_*.5-60;x<W_;x+=48)if(x>0)win(x,H*.12,16,H*.34);
    for(let x=-6;x<W_;x+=48){g.part(q=>{q.r(x+4,0,10,fl,'#8a5070');q.r(x+4,0,2,fl,'#b57a94');q.r(x+12,0,2,fl,'#5c2b4d');q.r(x,fl-6,18,6,'#8a5070');q.r(x,0,18,5,'#8a5070')});g.part(q=>{q.r(x+5,H*.2,8,H*.34,'#d8324a');q.g([[x+5,H*.54],[x+13,H*.54],[x+9,H*.62]],'#d8324a');q.e(x+9,H*.34,2,3,'#ffd75e')})}
    g.r(0,fl,W_,14,'#7a3a58');g.r(0,fl+3,W_,8,'#d8324a');g.r(0,fl+3,W_,1,'#ffd75e');g.r(0,fl+10,W_,1,'#ffd75e');
  }
  return g.canvas();
}
