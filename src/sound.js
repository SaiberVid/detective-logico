// ===== Sonido: voces grabadas, efectos y música sintetizados =====
let AC=null;const bufs={};
let busM=null,duck=null,busF=null;
function ac(){try{
  if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();const lim=AC.createDynamicsCompressor();lim.threshold.value=-8;lim.ratio.value=8;lim.connect(AC.destination);busM=AC.createGain();duck=AC.createGain();busF=AC.createGain();busM.connect(duck).connect(lim);busF.connect(lim);volumes()}
  if(AC.state==='suspended'&&!document.hidden)AC.resume()}catch(e){}return AC}
// el oído no es lineal: el volumen se eleva al cuadrado
function volumes(){if(!AC)return;busM.gain.value=opt.mmute?0:(opt.vm/100)**2*1.6;busF.gain.value=opt.fmute?0:(opt.vf/100)**2*1.6}
const fxOn=()=>opt.vf>0&&!opt.fmute;
function tone(f,t,d,type='square',v=.06,f2){const a=ac();if(!a||!fxOn())return;const o=a.createOscillator(),g=a.createGain(),s=a.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+d);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(g).connect(busF);o.start(s);o.stop(s+d)}
function noise(t,d,v=.12,fc=1800){const a=ac();if(!a||!fxOn())return;const n=a.sampleRate*d|0,b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);let h=0;for(let i=0;i<n;i++){if(i%5===0)h=Math.random()*2-1;x[i]=h*(1-i/n)}const s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();s.buffer=b;f.type='lowpass';f.frequency.value=fc;g.gain.value=v;s.connect(f).connect(g).connect(busF);s.start(a.currentTime+t)}
const SFX={cut:()=>{noise(0,.28,.2,5000);tone(180,0,.3,'sawtooth',.06,1100);noise(.2,.18,.25,900)},tap:()=>tone(620,0,.05,'square',.03),flip:()=>{tone(400,0,.06,'triangle',.08,900)},no:()=>tone(160,0,.15,'square',.05,90),
 throw:()=>noise(.05,.22,.09,3500),hit:()=>{noise(0,.22,.22,1400);tone(220,0,.2,'square',.07,60)},crit:()=>{noise(0,.4,.28,2200);tone(330,0,.35,'sawtooth',.07,50);tone(880,.05,.3,'square',.04,220)},
 block:()=>{tone(900,0,.08,'square',.04);tone(700,.07,.1,'square',.04)},hurt:()=>{noise(0,.3,.25,700);tone(130,0,.3,'sawtooth',.09,45)},
 win:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>{tone(f,i*.11,.2,'square',.05);tone(f/2,i*.11,.2,'triangle',.07)}),lose:()=>[392,370,330,247].forEach((f,i)=>tone(f,i*.2,.3,'square',.05))};
async function voice(k){const a=ac();if(!a||!fxOn()||!VOZ[k])return;try{if(!bufs[k]){const s=atob(VOZ[k]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);bufs[k]=await a.decodeAudioData(u.buffer)}const s=a.createBufferSource(),g=a.createGain();s.buffer=bufs[k];g.gain.value=.95;s.connect(g).connect(busF);const t=a.currentTime,d=s.buffer.duration;duck.gain.cancelScheduledValues(t);duck.gain.setTargetAtTime(.45,t,.03);duck.gain.setTargetAtTime(1,t+d,.18);s.start()}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():AC.resume()});
