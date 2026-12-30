// ===== Música chiptune original (4 canales: dos pulsos, triángulo y ruido) =====
// Melodía: «nota.duración» en semicorcheas; cada compás suma 16. ch: acorde de cada compás.
const SONGS={
 title:{bpm:112,drum:'soft',ch:'Am F C G Am F E E F G C Am F G E E',
  mel:`E5.6 D5.2 C5.4 A4.4|A4.6 C5.2 F5.8|E5.6 D5.2 C5.4 G4.4|B4.4 D5.4 G5.8|E5.6 D5.2 C5.4 A4.4|F5.4 E5.4 D5.4 C5.4|B4.8 G#4.8|E4.4 G#4.4 B4.4 E5.4|
  A5.4 G5.4 F5.4 C5.4|B5.4 A5.4 G5.4 D5.4|G5.6 E5.2 C5.8|E5.4 A5.4 C6.8|A5.2 G5.2 F5.4 A5.4 C6.4|B5.2 A5.2 G5.4 B5.4 D6.4|E6.8 B5.8|G#5.4 B5.4 E5.8`},
 grave:{bpm:150,drum:'drive',ch:'Am F G Am Am F G E F G Em Am F G E E',
  mel:`A4.3 C5.3 E5.2 D5.3 C5.3 D5.2|C5.6 A4.2 F4.2 A4.2 C5.4|B4.3 D5.3 G5.2 F5.3 E5.3 D5.2|E5.8 -.2 E5.2 D5.2 C5.2|A4.3 C5.3 E5.2 A5.3 G5.3 E5.2|F5.6 E5.2 D5.2 C5.2 A4.4|B4.3 D5.3 G5.2 B5.4 A5.2 G5.2|G#5.8 E5.4 B4.4|
  A5.4 G5.2 F5.2 E5.2 F5.2 C5.4|B5.4 A5.2 G5.2 F5.2 G5.2 D5.4|G5.4 F#5.2 E5.2 B4.4 E5.4|C6.6 B5.2 A5.8|A5.2 C6.2 A5.2 F5.2 C5.2 F5.2 A5.4|B5.2 D6.2 B5.2 G5.2 D5.2 G5.2 B5.4|G#5.2 B5.2 E6.4 D6.2 B5.2 G#5.4|E5.2 G#5.2 B5.2 G#5.2 E5.2 F#5.2 G#5.2 B5.2`},
 crypt:{bpm:134,drum:'groove',ch:'Dm A# Gm A Dm C A# A Gm Dm D# A Gm Dm A Dm',
  mel:`D5.2 -.2 D5.2 F5.2 E5.2 D5.2 A4.4|A#4.6 C5.2 D5.8|G4.2 A#4.2 D5.2 G5.2 F5.4 D5.4|E5.6 C#5.2 A4.8|D5.2 -.2 D5.2 F5.2 A5.4 F5.4|G5.6 E5.2 C5.4 E5.4|F5.4 D5.4 A#4.4 D5.4|C#5.4 E5.4 A5.8|
  A#5.6 A5.2 G5.4 D5.4|A5.6 G5.2 F5.4 D5.4|G5.4 D#5.4 A#4.4 D#5.4|E5.4 C#5.4 E5.4 A5.4|A#5.2 A5.2 G5.2 F5.2 G5.4 D5.4|A5.2 G5.2 F5.2 E5.2 F5.4 D5.4|C#5.2 D5.2 E5.2 F5.2 G5.2 F5.2 E5.2 C#5.2|D5.12 -.4`},
 boss:{bpm:172,drum:'boss',ch:'Em Em C D Em G D B C D Em Em Am C B B',
  mel:`E5.2 E5.1 E5.1 G5.2 E5.2 B5.2 A5.2 G5.2 F#5.2|E5.2 E5.1 E5.1 G5.2 B5.2 E6.4 D6.4|C6.3 B5.3 G5.2 E5.4 G5.4|A5.3 F#5.3 D5.2 F#5.4 A5.4|B5.2 B5.1 B5.1 G5.2 B5.2 E6.2 D6.2 B5.2 G5.2|D6.3 B5.3 G5.2 B5.4 D6.4|C6.2 A5.2 F#5.2 A5.2 D6.4 C6.4|B5.4 D#6.4 F#6.4 B5.4|
  E6.6 D6.2 C6.4 G5.4|F#6.6 E6.2 D6.4 A5.4|G6.4 F#6.2 E6.2 B5.4 E6.4|B5.2 C6.2 B5.2 A5.2 G5.4 E5.4|C6.4 B5.2 A5.2 E5.4 A5.4|E6.4 D6.2 C6.2 G5.4 C6.4|D#6.2 F#6.2 D#6.2 B5.2 F#5.2 B5.2 D#6.4|B5.2 A5.2 G5.2 F#5.2 D#5.2 F#5.2 A5.2 B5.2`}};
const NN=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],hz=m=>440*2**((m-69)/12);
const midi=n=>{const m=/^([A-G]#?)(\d)$/.exec(n);return NN.indexOf(m[1])+12*(+m[2]+1)};
for(const s of Object.values(SONGS)){
  s.bars=s.ch.split(' ').map(c=>{const m=/^([A-G]#?)(m?)$/.exec(c),r=NN.indexOf(m[1]);return {r,t:[0,m[2]?3:4,7,12].map(i=>r+i)}});
  s.steps=[];for(const b of s.mel.split('|')){let p=0;const bar=Array(16).fill(null);for(const x of b.trim().split(/\s+/)){const [n,d]=x.split('.');if(n!=='-')bar[p]=[midi(n),+d];p+=+d}s.steps.push(...bar)}
}
const DRUM={ // K bombo, S caja, h charles, . nada
 soft: ['K...h...S...h...','K...h...S...h.h.'],
 drive:['K.h.S.h.K.K.S.h.','K.h.S.h.K.K.S.SS'],
 groove:['K..hS..K.hK.S.h.','K..hS..K.hK.S.SS'],
 boss: ['KhKhShKhKhKhShKh','KhKhShKhKKShSSSS']};
let waves=null,nz=null;
function instr(a){ // onda de pulso con el ciclo de trabajo de las consolas de 8 bits
  const pulse=d=>{const N=32,re=new Float32Array(N),im=new Float32Array(N);for(let n=1;n<N;n++){re[n]=2/(n*Math.PI)*Math.sin(2*Math.PI*n*d);im[n]=2/(n*Math.PI)*(1-Math.cos(2*Math.PI*n*d))}return a.createPeriodicWave(re,im)};
  waves={lead:pulse(.25),arp:pulse(.125),half:pulse(.5)};
  nz=a.createBuffer(1,a.sampleRate/2,a.sampleRate);const x=nz.getChannelData(0);let h=0;for(let i=0;i<x.length;i++){if(i%3===0)h=Math.random()*2-1;x[i]=h}
}
function note(a,out,f,t,d,w,v,o={}){
  const s=a.createOscillator(),g=a.createGain();w==='tri'?s.type='triangle':s.setPeriodicWave(waves[w]);
  s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+d);
  if(o.vib&&d>.22){const l=a.createOscillator(),lg=a.createGain();l.frequency.value=6;lg.gain.setValueAtTime(0,t);lg.gain.setValueAtTime(0,t+.14);lg.gain.linearRampToValueAtTime(f*.008,t+.26);l.connect(lg).connect(s.frequency);l.start(t);l.stop(t+d)}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.linearRampToValueAtTime(v*(o.sus??.6),t+Math.min(.09,d*.6));g.gain.setValueAtTime(v*(o.sus??.6),t+d*.85);g.gain.linearRampToValueAtTime(0,t+d);
  s.connect(g).connect(out);s.start(t);s.stop(t+d+.01);
}
function hiss(a,out,t,d,v,f,type='highpass'){const s=a.createBufferSource(),g=a.createGain(),q=a.createBiquadFilter();s.buffer=nz;q.type=type;q.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(q).connect(g).connect(out);s.start(t);s.stop(t+d)}
// Una semicorchea de la canción. hot: segunda mitad del combate, con más arpegio y segunda voz
function playStep(a,out,s,i,t,hot){
  const q=60/s.bpm/4,n=s.steps.length,loop=Math.floor(i/n),p=i%n,bar=p>>4,k=p%16,c=s.bars[bar],soft=s.drum==='soft',thin=loop%3===2&&bar<4&&!hot;
  const e=s.steps[p];
  if(e&&!thin){const d=e[1]*q*.94;note(a,out,hz(e[0]),t,d,'lead',.13,{vib:1});note(a,out,hz(e[0]),t+q*3,d,'arp',.035);
    if(hot||bar>7){let h=null;for(const x of c.t)for(let o=3;o<8;o++){const m=x+12*o;if(m<e[0]-2&&(h===null||m>h))h=m}if(h)note(a,out,hz(h),t,d,'arp',.05)}}
  const ar=c.t[[0,1,2,3,2,1,2,3][k%8]]+60+(hot&&k%2?12:0);if(!soft||k%2===0)note(a,out,hz(ar>79?ar-12:ar),t,q*(soft?1.7:.8),'arp',soft?.045:thin?.06:.036,{sus:.4});
  const oct=soft?k%8===4:k%4===2,go=soft?k%4===0:s.drum==='groove'?[0,3,4,6,8,10,11,14].includes(k):k%2===0;
  if(go){let b=c.r+36+(oct?12:0);if(k===14&&!soft)b=c.t[2]+36;note(a,out,hz(b),t,q*(soft?3.4:1.6),'tri',.24,{sus:.85})}
  const dr=DRUM[s.drum][bar%4===3?1:0][k];if(thin&&bar<3&&dr!=='h')return;
  if(dr==='K'){note(a,out,150,t,.1,'tri',.34,{to:42});hiss(a,out,t,.03,.05,900)}
  if(dr==='S'){hiss(a,out,t,soft?.09:.13,soft?.09:.17,1500);note(a,out,220,t,.06,'tri',.15,{to:110})}
  if(dr==='h'||(hot&&k%2))hiss(a,out,t,k%4===2?.05:.025,.05,7000);
}
let song=null,mstep=0,mnext=0,mtimer=0;
const wantSong=()=>!L?'title':L.bg==='grave'?'grave':L.boss===2||L.boss===1?'boss':L.bg==='castle'?'boss':'crypt';
function music(){
  const a=ac();if(!a)return;volumes();
  if(!opt.vm||opt.mmute){clearInterval(mtimer);mtimer=0;song=null;return}
  const w=wantSong();if(w!==song){song=w;mstep=0;mnext=a.currentTime+.12}
  if(!waves)instr(a);
  if(!mtimer)mtimer=setInterval(()=>{if(a.state!=='running')return;if(mnext<a.currentTime-.2)mnext=a.currentTime+.05;
    while(mnext<a.currentTime+.35){playStep(a,busM,SONGS[song],mstep++,mnext,!!L&&!L.lesson&&B&&B.hp<=B.max/2);mnext+=60/SONGS[song].bpm/4}},80);
}
