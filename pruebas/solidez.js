const fs=require('fs');eval(fs.readFileSync('src/logic.js','utf8')+`
const mk=(p,c)=>newProof(p.map(parse),parse(c));
const no=(n,S,m,cls=Miss)=>{const k=JSON.stringify(S);try{play(S,m);console.log('MAL, aceptada:',n)}catch(e){console.log(e instanceof cls&&JSON.stringify(S)===k?'ok':'MAL','·',n,'·',e.message)}};
let S=mk(['P→Q','Q','¬(P∧Q)','P∧Q→R','¬Q'],'P');
no('afirmar consecuente',S,{r:'E→',sel:[0,1]});no('E∧ en implicación',S,{r:'E∧',sel:[3],side:'a'});no('E¬ simple',S,{r:'E¬',sel:[2]});no('cerrar sin caja',S,{r:'I→',mode:'close',sel:[1]});
play(S,{r:'I¬',mode:'open',f:parse('P')});no('I¬ con choque fuera',S,{r:'I¬',mode:'close',sel:[1,4]});no('QS con choque fuera',S,{r:'QS',sel:[1,4],f:parse('R')},Nota);no('I→ cerrando en la hipótesis',S,{r:'I→',mode:'close',sel:[5]},Nota);
play(S,{r:'It',sel:[1]});play(S,{r:'It',sel:[4]});play(S,{r:'I¬',mode:'close',sel:[6,7]});no('usar línea de caja cerrada',S,{r:'It',sel:[6]});
S=mk(['P∨Q','P→R','Q→S'],'R');play(S,{r:'E∨',mode:'open',sel:[0],f:parse('R')});play(S,{r:'E→',sel:[1,3]});play(S,{r:'E∨',mode:'close',sel:[4]});play(S,{r:'E→',sel:[2,5]});no('casos con finales distintos',S,{r:'E∨',mode:'close',sel:[6]});
// solidez: 4000 jugadas aleatorias nunca producen algo que no se siga de premisas + hipótesis abiertas
let n=0,bad=0;const R=a=>a[Math.random()*a.length|0],F=['P','¬P','Q→R','P∧Q','¬(P∨R)','R','¬Q∨P','P→¬¬R','¬(Q→R)','Q∧¬R'].map(parse),sm=Sem(['P','Q','R']);
for(let g=0;g<400;g++){const T=newProof([R(F),R(F),R(F)],R(F));for(let i=0;i<60;i++){const r=R(['It','I∧','E∧','I∨','E→','I→','I¬','E¬','E∨','MT','SH','SD','Res','DM','CO','IM','QS','I→','I¬','E∨','H','H']),k={'I∧':2,'E→':2,MT:2,SH:2,SD:2,Res:2,QS:2,'I¬':2}[r]||1,mode=R(['open','close']);const sel=[...Array(k)].map(()=>Math.random()*T.lines.length|0);if(new Set(sel).size<k)continue;let f=R(F);if(r==='I→')f=Bin('→',R(F),R(F));if(r==='I∨')f=Bin('∨',T.lines[sel[0]].f,R(F));
 try{play(T,{r,mode,sel:(r==='I→'||r==='I¬')&&mode==='open'?[]:sel,f,side:R(['a','b'])})}catch(e){if(!(e instanceof Miss||e instanceof Nota))throw e;continue}
 n++;const l=T.lines.at(-1),hy=T.lines.filter((x,j)=>x.r==='P'||(x.r==='H'&&l.scope.includes(j))).map(x=>x.f);if(!sm.follows(hy,l.f)){bad++;console.log('NO SÓLIDA',l.r,show(l.f))}}}
console.log('jugadas aleatorias aceptadas',n,'incorrectas',bad);if(bad)process.exitCode=1`);
