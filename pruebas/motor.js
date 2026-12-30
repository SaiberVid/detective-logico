const fs=require('fs');eval(fs.readFileSync('src/logic.js','utf8')+fs.readFileSync('src/levels.js','utf8')+`
let fails=0;
for(const l of [...LEVELS,...HIPS,...LESSONS.filter(l=>!l.sol)]){
  const S=newProof(l.p.map(parse),parse(l.c));let t=Date.now(),pl=plan(S,3000);const t1=Date.now()-t;
  if(!pl.steps){console.log(l.id,'NO PLAN',JSON.stringify(pl));fails++;continue}
  let n0=pl.steps.length,prev=n0,max=0,ok=true,log=[];
  // sigue el plan replanificando en cada jugada, como hará el juego
  for(let g=0;g<60&&!proofDone(S);g++){
    const a=Date.now(),q=plan(S,3000);max=Math.max(max,Date.now()-a);
    if(!q.steps){console.log(l.id,'plan perdido en jugada',g,JSON.stringify(q));ok=false;break}
    if(q.steps.length>prev)log.push('sube '+prev+'>'+q.steps.length);prev=q.steps.length;
    const m=toMove(S,q.steps[0]);
    try{play(S,m)}catch(e){console.log(l.id,'FALLA',JSON.stringify(q.steps[0]),JSON.stringify(m),e.message);ok=false;break}
  }
  if(!proofDone(S))ok=false;if(!ok)fails++;
  console.log(l.id,ok?'ok':'MAL','plan',n0,'líneas',S.lines.length,'ms',t1,'max',max,log.join());
  if(process.argv[2]===l.id)S.lines.forEach((x,i)=>console.log('  '+'| '.repeat(x.scope.length)+(i+1)+' '+show(x.f)+'   '+x.r+' '+x.refs.map(r=>r+1)));
}
console.log('fallos',fails);if(fails)process.exitCode=1`);
