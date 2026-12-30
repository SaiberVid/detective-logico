// Hipótesis libres: todos los niveles abriendo las cajas con H, y soltando hipótesis que no vienen a cuento
const fs=require('fs');eval(fs.readFileSync('src/logic.js','utf8')+fs.readFileSync('src/levels.js','utf8')+`
let mal=0,abiertas=0;const run=(l,raro)=>{const S=newProof(l.p.map(parse),parse(l.c));if(raro)play(S,{r:'H',f:parse('Y')});let q;
 if(raro){q=plan(S,1500);if(!q.libre&&!Sem(['P','Q','R','S','T','W','A','B','C','D','E','F','Y','Z']).follows(l.p.map(parse),null)){console.log(l.id,'debería ser libre',JSON.stringify(q).slice(0,80));mal++}play(S,{r:'It',sel:[0]});play(S,{r:'I→',mode:'close',sel:[S.lines.length-1]})}
 for(let g=0;g<70&&!proofDone(S);g++){q=plan(S,1500);if(!q.steps){console.log(l.id,'sin plan',JSON.stringify(q));mal++;return}
  const st=q.steps[0],m=toMove(S,st);if(st.mode==='open'){abiertas++;const f=st.r==='I→'?st.f.a:st.r==='E∨'?st.use[0].a:st.f;play(S,{r:'H',f});if(!S.boxes.at(-1).por){console.log(l.id,'sin para qué',show(f));mal++}}else play(S,m)}
 if(!proofDone(S)){console.log(l.id,'no acaba');mal++}};
for(const l of [...LEVELS,...HIPS,...LESSONS.filter(l=>!l.sol)]){run(l,0);run(l,1)}
console.log('hipótesis libres',abiertas,'mal',mal);if(mal)process.exitCode=1`);
