// ===== Lógica: fórmulas, motor de deducción natural y buscador de demostraciones =====
const Not=a=>({t:'¬',a}),Bin=(t,a,b)=>({t,a,b});
function parse(s){
  const k=[...s.replace(/\s/g,'')];let i=0;
  const bad=m=>{throw new Error(m||'Fórmula incompleta')};
  function un(){
    const c=k[i++];
    if(c==='¬')return Not(un());
    if(c==='('){const f=imp();if(k[i++]!==')')bad('Falta cerrar un paréntesis');return f}
    if(c&&/[A-Z]/.test(c))return {t:'p',n:c};
    bad();
  }
  function ao(){
    let f=un(),op=null;
    while(k[i]==='∧'||k[i]==='∨'){
      if(op&&op!==k[i])bad('Mezclas ∧ y ∨: pon paréntesis');
      op=k[i++];f=Bin(op,f,un());
    }
    return f;
  }
  function imp(){
    const f=ao();
    if(k[i]==='→'){i++;const g=ao();if(k[i]==='→')bad('Dos → seguidas: pon paréntesis');return Bin('→',f,g)}
    return f;
  }
  const f=imp();if(i<k.length)bad(k[i]===')'?'Sobra un paréntesis':'Falta una conectiva');return f;
}
function show(f){
  if(f._s)return f._s;
  const w=(g,ok)=>ok.includes(g.t)?show(g):'('+show(g)+')';
  let s;
  if(f.t==='p')s=f.n;
  else if(f.t==='¬')s='¬'+w(f.a,['p','¬']);
  else if(f.t==='→')s=w(f.a,['p','¬','∧','∨'])+' → '+w(f.b,['p','¬','∧','∨']);
  else s=w(f.a,['p','¬',f.t])+' '+f.t+' '+w(f.b,['p','¬']);
  Object.defineProperty(f,'_s',{value:s,enumerable:false});return s;
}
const eq=(a,b)=>show(a)===show(b);
const isNeg=(x,y)=>x.t==='¬'&&eq(x.a,y); // x es ¬y
function subs(f,o=new Map()){if(!o.has(show(f))){o.set(show(f),f);if(f.a)subs(f.a,o);if(f.b)subs(f.b,o)}return o}
function atomsOf(fs){const s=new Set();const w=f=>f.t==='p'?s.add(f.n):(w(f.a),f.b&&w(f.b));fs.forEach(w);return [...s].sort()}
// semántica: tabla de verdad empaquetada en un BigInt
function Sem(atoms){
  const n=atoms.length,N=1<<n,full=(1n<<BigInt(N))-1n,memo=new Map(),at={};
  atoms.forEach((a,j)=>{let m=0n;for(let v=0;v<N;v++)if(v>>j&1)m|=1n<<BigInt(v);at[a]=m});
  const ev=f=>{
    const k=show(f);let r=memo.get(k);if(r!==undefined)return r;
    if(f.t==='p')r=at[f.n]??0n;
    else if(f.t==='¬')r=full&~ev(f.a);
    else{const a=ev(f.a),b=ev(f.b);r=f.t==='∧'?a&b:f.t==='∨'?a|b:(full&~a)|b}
    memo.set(k,r);return r;
  };
  const all=fs=>fs.reduce((m,f)=>m&ev(f),full);
  return {ev,all,full,follows:(fs,g)=>(all(fs)&~(g?ev(g):0n))===0n};
}

// ---------- Estado de una demostración ----------
// líneas: {f,r,refs,scope}   cajas: {h,rule,goal,target,or,phase,c1,por}
const newProof=(prem,concl)=>({lines:prem.map(f=>({f,r:'P',refs:[],scope:[]})),boxes:[],concl});
const cur=S=>S.boxes.map(b=>b.h);
const pre=(a,b)=>a.length<=b.length&&a.every((x,i)=>b[i]===x);
const canUse=(S,i,sc=cur(S))=>pre(S.lines[i].scope,sc);
const inBox=(S,i)=>S.boxes.length>0&&S.lines[i].scope.length===S.boxes.length&&canUse(S,i);
const goalOf=S=>S.boxes.length?S.boxes.at(-1).goal:S.concl; // null = contradicción
const proofDone=S=>!S.boxes.length&&S.lines.some(l=>!l.scope.length&&eq(l.f,S.concl));

class Miss extends Error{}
class Nota extends Error{} // aviso sin perder corazón
const miss=m=>{throw new Miss(m)};
const L_=i=>'('+(i+1)+')';
// El otro lado de una disyunción: se puede empezar por cualquiera de los dos
const otro=(d,h)=>eq(d.a,h)?d.b:d.a;
// ¿Para qué puede servir suponer h? {por, goal, or?}; goal null = buscar un choque. Sin «por», la hipótesis es solo exploración
function para(S,h){
  const g=goalOf(S),av=S.lines.filter((l,i)=>canUse(S,i)).map(l=>l.f),has=f=>av.some(x=>eq(x,f));
  const c=[],U=new Map(),or=S.lines.findLastIndex((l,i)=>canUse(S,i)&&l.f.t==='∨'&&(eq(l.f.a,h)||eq(l.f.b,h))&&!has(l.f.a)&&!has(l.f.b));
  if(g?.t==='→'&&eq(g.a,h))c.push({por:'I→',goal:g.b});
  if(g&&(isNeg(g,h)||isNeg(h,g)))c.push({por:'I¬',goal:null});
  if(g&&or>=0)c.push({por:'E∨',goal:g,or});
  [S.concl,...S.boxes.map(b=>b.goal).filter(Boolean),...av].forEach(f=>subs(f,U));
  const sem=Sem(atomsOf([h,...U.values()]));
  for(const f of U.values())if(f.t==='→'&&eq(f.a,h)&&!has(f)&&c.length<5&&!c.some(x=>x.por==='I→'&&eq(x.goal,f.b))&&sem.follows([...av,h],f.b))c.push({por:'I→',goal:f.b});
  // los casos también pueden acabar en un paso intermedio
  if(or>=0)[...U.values()].filter(f=>f.t==='p'&&!has(f)&&!(g&&eq(f,g))&&sem.follows([...av,h],f)&&sem.follows([...av,otro(S.lines[or].f,h)],f)).forEach(f=>c.push({por:'E∨',goal:f,or}));
  if(!c.some(x=>x.por==='I¬')&&sem.follows([...av,h],null))c.push({por:'I¬',goal:null});
  if(c.length<2)return c[0]||{};
  // si vale para varias cosas, se queda con la que lleva antes al final
  const n=x=>{const n0=S.lines.length,T={lines:[...S.lines,{f:h,r:'H',refs:[],scope:[...cur(S),n0]}],boxes:[...S.boxes,{...x,rule:'libre',h:n0}],concl:S.concl};return plan(T,60).steps?.length??999};
  return c.map((x,i)=>[n(x),i,x]).sort((x,y)=>x[0]-y[0]||x[1]-y[1])[0][2];
}
// Aplica una jugada. m={r,sel:[índices],mode:'open'|'close',f,side}. Lanza Miss si no cumple los requisitos.
function play(S,m){
  const L=S.lines,sel=m.sel||[],F=i=>L[i].f;
  sel.forEach(i=>{if(!canUse(S,i))miss('La línea '+L_(i)+' está dentro de una subdemostración ya cerrada. Desde fuera no se puede usar.')});
  const add=(f,r,refs)=>{L.push({f,r,refs,scope:cur(S)})};
  const open=(f,box)=>{const h=L.length;S.boxes.push({...box,h});L.push({f,r:'H',refs:[],scope:cur(S)})};
  const top=S.boxes.at(-1);
  const notHyp=i=>{if(i===top.h)throw new Nota('Casi: aquí la fórmula es la propia hipótesis. Repítela antes con It y después cierra.')};
  const orient=(test,msg)=>{const [x,y]=sel;if(test(F(x),F(y)))return [x,y];if(test(F(y),F(x)))return [y,x];miss(msg)};
  switch(m.r){
    // hipótesis libre: se supone cualquier fórmula y la regla se decide al cerrar la caja
    case 'H':return open(m.f,{rule:'libre',...para(S,m.f)});
    case 'It':return add(F(sel[0]),'It',sel);
    case 'I∧':return add(Bin('∧',F(sel[0]),F(sel[1])),'I∧',sel);
    case 'E∧':{const f=F(sel[0]);if(f.t!=='∧')miss('E∧ necesita una conjunción A ∧ B, y '+show(f)+' no lo es: su conectiva principal es otra.');return add(m.side==='b'?f.b:f.a,'E∧',sel)}
    case 'I∨':{const a=F(sel[0]),f=m.f;if(f.t!=='∨'||!(eq(f.a,a)||eq(f.b,a)))miss('Con I∨ el resultado es una disyunción y uno de sus lados tiene que ser justo '+show(a)+'.');return add(f,'I∨',sel)}
    case 'E→':{const r=orient((x,y)=>x.t==='→'&&eq(x.a,y),sel.some(i=>F(i).t==='→')?'E→ necesita el antecedente exacto: lo que está a la izquierda de la flecha. Con el consecuente no vale.':'E→ necesita una implicación A → B y además A.');return add(F(r[0]).b,'E→',r)}
    case 'E¬':{const f=F(sel[0]);if(!(f.t==='¬'&&f.a.t==='¬'))miss('E¬ solo quita una doble negación ¬¬A que afecte a toda la fórmula. '+show(f)+' no lo es.');return add(f.a.a,'E¬',sel)}
    case 'I→':
      if(m.mode==='open'){if(m.f.t!=='→')miss('Tienes que elegir una implicación.');return open(m.f.a,{rule:'I→',goal:m.f.b,target:m.f})}
      if(!top||top.rule==='E∨')miss('No hay ninguna hipótesis abierta que puedas cerrar con I→.');
      if(!inBox(S,sel[0]))miss('La línea '+L_(sel[0])+' está fuera de la subdemostración. Tráela dentro con It y después cierra.');
      notHyp(sel[0]);S.boxes.pop();return add(Bin('→',F(top.h),F(sel[0])),'I→',[top.h,sel[0]]);
    case 'I¬':{
      if(m.mode==='open')return open(m.f,{rule:'I¬',goal:null,target:Not(m.f)});
      if(!top||top.rule==='E∨')miss('No hay ninguna hipótesis abierta que puedas cerrar con I¬.');
      const [x,y]=orient((b,a)=>isNeg(b,a),'Para cerrar con I¬ hacen falta B y ¬B: la misma fórmula, una sin negar y otra negada.');
      sel.forEach(i=>{if(!inBox(S,i))miss('La línea '+L_(i)+' está fuera de la subdemostración. Las dos partes de la contradicción tienen que estar dentro: usa It primero.')});
      S.boxes.pop();return add(Not(F(top.h)),'I¬',[top.h,y,x]);
    }
    case 'E∨':{
      if(m.mode==='open'){const f=F(sel[0]);if(f.t!=='∨')miss('E∨ necesita una disyunción A ∨ B, y '+show(f)+' no lo es.');return open(f.a,{rule:'E∨',goal:m.f,target:m.f,or:sel[0],phase:1})}
      if(top?.rule==='libre'){
        const vale=l=>l&&pre(l.scope,cur(S).slice(0,-1))&&l.f.t==='∨'&&(eq(l.f.a,F(top.h))||eq(l.f.b,F(top.h))),or=m.or??L.findLastIndex(vale);
        if(!vale(L[or]))miss('Para seguir por casos necesitas una disyunción que tenga '+show(F(top.h))+' en uno de sus lados.');
        if(!inBox(S,sel[0]))miss('La línea '+L_(sel[0])+' está fuera del caso. Cada caso tiene que acabar dentro de su subdemostración: usa It.');
        notHyp(sel[0]);S.boxes.pop();return open(otro(L[or].f,F(top.h)),{rule:'E∨',goal:F(sel[0]),target:F(sel[0]),or,phase:2,c1:sel[0]});
      }
      if(!top||top.rule!=='E∨')miss('No hay ninguna prueba por casos abierta.');
      if(!inBox(S,sel[0]))miss('La línea '+L_(sel[0])+' está fuera del caso. Cada caso tiene que acabar dentro de su subdemostración: usa It.');
      notHyp(sel[0]);
      if(top.phase===1){S.boxes.pop();return open(F(top.or).b,{rule:'E∨',goal:F(sel[0]),target:F(sel[0]),or:top.or,phase:2,c1:sel[0]})}
      if(!eq(F(sel[0]),F(top.c1)))miss('Los dos casos tienen que acabar en la misma fórmula. El primero acabó en '+show(F(top.c1))+'.');
      S.boxes.pop();return add(F(sel[0]),'E∨',[top.or,top.c1,sel[0]]);
    }
    // ----- derivadas -----
    case 'MT':{const r=orient((x,y)=>x.t==='→'&&isNeg(y,x.b),'Modus tollens necesita A → B y la negación del consecuente, ¬B.');return add(Not(F(r[0]).a),'MT',r)}
    case 'SH':{const r=orient((x,y)=>x.t==='→'&&y.t==='→'&&eq(x.b,y.a),'El silogismo hipotético necesita dos implicaciones encadenadas: A → B y B → C.');return add(Bin('→',F(r[0]).a,F(r[1]).b),'SH',r)}
    case 'SD':{const r=orient((x,y)=>x.t==='∨'&&(isNeg(y,x.a)||isNeg(y,x.b)),'El silogismo disyuntivo necesita A ∨ B y la negación de uno de los dos lados.');const f=F(r[0]);return add(isNeg(F(r[1]),f.a)?f.b:f.a,'SD',r)}
    case 'Res':{const lits=f=>f.t==='∨'?[f.a,f.b]:[],[x,y]=sel,A=lits(F(x)),C=lits(F(y));
      for(const i of [0,1])for(const j of [0,1])if(A.length&&C.length&&(isNeg(C[j],A[i])||isNeg(A[i],C[j])))return add(eq(A[1-i],C[1-j])?A[1-i]:Bin('∨',A[1-i],C[1-j]),'Res',[x,y]);
      miss('Resolución necesita dos disyunciones con piezas opuestas: A ∨ B y ¬A ∨ C.')}
    case 'QS':{const r=orient((x,y)=>isNeg(y,x),'Esta carta necesita una contradicción: A y ¬A.');if(S.boxes.length&&!r.every(i=>inBox(S,i)))throw new Nota('La contradicción tiene que estar en la caja actual. Trae dentro con It la parte que falta.');return add(m.f,'QS',r)}
    case 'DM':{const f=F(sel[0]),n=x=>Not(x);let g=null;
      if(f.t==='¬'&&(f.a.t==='∧'||f.a.t==='∨'))g=Bin(f.a.t==='∧'?'∨':'∧',n(f.a.a),n(f.a.b));
      else if((f.t==='∧'||f.t==='∨')&&f.a.t==='¬'&&f.b.t==='¬')g=n(Bin(f.t==='∧'?'∨':'∧',f.a.a,f.b.a));
      if(!g)miss('De Morgan se aplica a ¬(A ∧ B), a ¬(A ∨ B) o a sus equivalentes ¬A ∨ ¬B y ¬A ∧ ¬B.');return add(g,'DM',sel)}
    case 'CO':{const f=F(sel[0]);if(f.t!=='→')miss('El contrarrecíproco necesita una implicación.');
      return add(f.a.t==='¬'&&f.b.t==='¬'?Bin('→',f.b.a,f.a.a):Bin('→',Not(f.b),Not(f.a)),'CO',sel)}
    case 'IM':{const f=F(sel[0]);
      if(f.t==='→')return add(Bin('∨',Not(f.a),f.b),'IM',sel);
      if(f.t==='∨'&&f.a.t==='¬')return add(Bin('→',f.a.a,f.b),'IM',sel);
      if(f.t==='¬'&&f.a.t==='→')return add(Bin('∧',f.a.a,Not(f.a.b)),'IM',sel);
      if(f.t==='∧'&&f.b.t==='¬')return add(Not(Bin('→',f.a,f.b.a)),'IM',sel);
      miss('Esta carta convierte A → B en ¬A ∨ B, y ¬(A → B) en A ∧ ¬B. También al revés.')}
  }
  miss('Carta desconocida');
}

// ---------- Buscador de demostraciones (solo reglas primitivas) ----------
// Devuelve un árbol; linear() lo convierte en jugadas y cuenta las líneas reales.
function Searcher(sem,limit=350){
  const t0=Date.now();let fails=new Map();
  const ax=f=>({r:'ax',f});
  const put=(c,n)=>{const k=show(n.f);if(c.has(k))return false;c.set(k,n);return true};
  function sat(c0){
    const c=new Map(c0);let ch=true;
    while(ch){ch=false;
      for(const n of [...c.values()]){const f=n.f;
        if(f.t==='∧'){ch=put(c,{r:'E∧',f:f.a,p:[n],side:'a'})||ch;ch=put(c,{r:'E∧',f:f.b,p:[n],side:'b'})||ch}
        else if(f.t==='→'&&c.has(show(f.a)))ch=put(c,{r:'E→',f:f.b,p:[n,c.get(show(f.a))]})||ch;
        else if(f.t==='¬'&&f.a.t==='¬')ch=put(c,{r:'E¬',f:f.a.a,p:[n]})||ch;
      }}
    return c;
  }
  const clash=c=>{let best=null,bc=1e9;for(const n of c.values())if(n.f.t==='¬'&&c.has(show(n.f.a))){const x={r:'⊥',p:[c.get(show(n.f.a)),n]},k=weight(x);if(k<bc){bc=k;best=x}}return best};
  const weight=n=>{const s=new Set();const w=x=>{if(s.has(x))return 0;s.add(x);return (x.r==='ax'||x.r==='⊥'?0:x.r==='E∨'?3:x.r==='I→'||x.r==='I¬'?2:1)+(x.p||[]).reduce((a,y)=>a+w(y),0)};return w(n)};
  const plus=(c,f)=>{const d=new Map(c);if(!d.has(show(f)))d.set(show(f),{r:'ax',f});return d};
  function prove(c0,g,d,path){
    if(Date.now()-t0>limit)return null;
    const fs=[...c0.values()].map(n=>n.f);
    if(!sem.follows(fs,g))return null;
    const c=sat(c0),gk=g?show(g):'⊥';
    if(g&&c.has(gk))return c.get(gk);
    const cl=clash(c);
    if(!g&&cl)return cl;
    const id=[...c.keys()].sort().join()+'|'+gk;
    if(path.has(id)||(fails.get(id)??-1)>=d)return null;
    const P=new Set(path).add(id),out=[];
    const box=(r,h,gg,f)=>{const b=prove(plus(c,h),gg,d-1,P);if(b)out.push({r,f,h,p:[b]})};
    if(d>0){
      if(g){
        if(g.t==='→')box('I→',g.a,g.b,g);
        else if(g.t==='¬')box('I¬',g.a,null,g);
        else if(g.t==='∧'){const a=prove(c,g.a,d,P),b=a&&prove(plus2(c,a),g.b,d,P);if(b)out.push({r:'I∧',f:g,p:[a,b]})}
        else{
          if(g.t==='∨')for(const s of [g.a,g.b]){const a=prove(c,s,d-1,P);if(a)out.push({r:'I∨',f:g,p:[a]})}
          const h=Not(g),b=prove(plus(c,h),null,d-1,P);
          if(b)out.push({r:'E¬',f:g,p:[{r:'I¬',f:Not(h),h,p:[b]}]});
        }
        for(const n of c.values())if(n.f.t==='∨'&&!c.has(show(n.f.a))&&!c.has(show(n.f.b))){
          const a=prove(plus(c,n.f.a),g,d-1,P);if(!a)continue;
          const b=prove(plus(c,n.f.b),g,d-1,P);if(b)out.push({r:'E∨',f:g,p:[n],cs:[a,b]});
        }
      }else for(const n of c.values())if(n.f.t==='¬'){const a=prove(c,n.f.a,d-1,P);if(a)out.push({r:'⊥',p:[a,n]})}
      for(const n of c.values())if(n.f.t==='→'&&!c.has(show(n.f.b))){
        const a=prove(c,n.f.a,d-1,P);if(!a)continue;
        const e={r:'E→',f:n.f.b,p:[n,a]};
        const z=prove(plus2(c,a,e),g,d,P);if(z)out.push(z);
      }
    }
    if(!out.length){fails.set(id,d);return null}
    return out.map(n=>[linear(n,c0).length,n]).sort((x,y)=>x[0]-y[0])[0][1];
  }
  const plus2=(c,...ns)=>{const d=new Map(c);ns.forEach(n=>put(d,n));return d};
  // árbol -> jugadas. ctx: Map fórmula->nivel
  function linear(n,ctx,lev){
    const env=new Map([...ctx.keys()].map(k=>[k,ctx.get(k).lev??-1])),out=[];
    emit(n,env,lev??0,out);return out;
  }
  function emit(n,env,lev,out){
    if(n.r==='⊥'){
      n.p.forEach(x=>emit(x,env,lev,out));
      n.p.forEach(x=>{if(env.get(show(x.f))!==lev){out.push({r:'It',f:x.f});env.set(show(x.f),lev)}});return;
    }
    const k=show(n.f);if(env.has(k))return;
    if(n.r==='ax')return; // ya está en el contexto
    if(n.r==='I→'||n.r==='I¬'){
      const e=new Map(env);e.set(show(n.h),lev+1);
      out.push({r:n.r,mode:'open',f:n.r==='I→'?n.f:n.h,res:n.f});
      emit(n.p[0],e,lev+1,out);
      if(n.r==='I→'){const b=n.p[0];if(e.get(show(b.f))!==lev+1||eq(b.f,n.h))out.push({r:'It',f:b.f});out.push({r:'I→',mode:'close',use:[b.f],f:n.f})}
      else out.push({r:'I¬',mode:'close',use:n.p[0].p.map(x=>x.f),f:n.f});
    }else if(n.r==='E∨'){
      emit(n.p[0],env,lev,out);
      n.cs.forEach((b,i)=>{
        const e=new Map(env);e.set(show(i?n.p[0].f.b:n.p[0].f.a),lev+1);
        if(!i)out.push({r:'E∨',mode:'open',use:[n.p[0].f],f:n.f});
        emit(b,e,lev+1,out);
        if(e.get(show(n.f))!==lev+1||eq(n.f,i?n.p[0].f.b:n.p[0].f.a))out.push({r:'It',f:n.f});
        out.push({r:'E∨',mode:'close',use:[n.f],f:n.f,last:i});
      });
    }else{
      n.p.forEach(x=>emit(x,env,lev,out));
      out.push({r:n.r,use:n.p.map(x=>x.f),f:n.f,side:n.side});
    }
    env.set(k,lev);
  }
  function best(c,g,lev){
    let r=null,at=0;
    for(let d=0;d<9;d++){
      fails=new Map();const n=prove(c,g,d,new Set());
      if(n){const l=linear(n,c,lev);if(!r||l.length<r.length)r=l;if(++at>1)break}
      if(Date.now()-t0>limit)break;
    }
    return r;
  }
  return {best};
}
// Plan completo desde el estado actual. {steps} o {bad:true} si la subdemostración abierta no lleva a ningún sitio.
function plan(S,limit){
  const all=[S.concl,...S.lines.map(l=>l.f)];S.boxes.forEach(b=>b.goal&&all.push(b.goal));
  const sem=Sem(atomsOf(all)),steps=[];
  const ctxAt=k=>{const sc=cur(S).slice(0,k),c=new Map();S.lines.forEach(l=>{if(pre(l.scope,sc)){const o=c.get(show(l.f));if(!o||o.lev<l.scope.length)c.set(show(l.f),{r:'ax',f:l.f,lev:l.scope.length})}});return c};
  const run=(c,g,lev,hyp,done)=>{
    if(!sem.follows([...c.values()].map(n=>n.f),g))return 'bad';
    const l=Searcher(sem,limit).best(c,g,lev);if(!l)return 'time';
    steps.push(...l);
    if(g&&lev&&!l.length&&!done&&(c.get(show(g))?.lev!==lev||eq(g,hyp)))steps.push({r:'It',f:g});
    return null;
  };
  let extra=[];
  for(let k=S.boxes.length;k>=0;k--){
    const c=ctxAt(k);extra.forEach(f=>c.set(show(f),{r:'ax',f,lev:k}));extra=[];
    if(!k){const e=run(c,S.concl,0);return e?{[e]:true,k}:{steps}}
    const b=S.boxes[k-1],regla=b.rule==='libre'?b.por:b.rule,fase=b.phase||1;if(!regla)return {libre:true,k};
    const hf=S.lines[b.h].f;let e=run(c,b.goal,k,hf,S.lines.some((l,i)=>i!==b.h&&b.goal&&k===S.boxes.length&&inBox(S,i)&&eq(l.f,b.goal)));if(e)return {[e]:true,k};
    if(regla==='E∨'){
      steps.push({r:'E∨',mode:'close',use:[b.goal],f:b.goal,last:fase-1});
      if(fase===1){const c2=ctxAt(k-1),h=otro(S.lines[b.or].f,hf);c2.set(show(h),{r:'ax',f:h,lev:k});e=run(c2,b.goal,k,h);if(e)return {[e]:true,k};steps.push({r:'E∨',mode:'close',use:[b.goal],f:b.goal,last:1})}
      extra=[b.goal];
    }else if(b.goal){steps.push({r:'I→',mode:'close',use:[b.goal],f:Bin('→',hf,b.goal)});extra=[Bin('→',hf,b.goal)]}
    else{let u=null;const last=steps.filter(s=>s.f);
      const cs=[...c.values()].map(n=>n.f).concat(last.map(s=>s.f));
      for(const x of cs)for(const y of cs)if(!u&&isNeg(y,x))u=[x,y];
      steps.push({r:'I¬',mode:'close',use:u,f:Not(hf)});extra=[Not(hf)]}
  }
}
// Traduce un paso del plan a una jugada concreta sobre el estado
function toMove(S,st){
  const need=st.mode==='close',find=f=>{for(let i=S.lines.length-1;i>=0;i--)if(canUse(S,i)&&eq(S.lines[i].f,f)&&(!need||inBox(S,i)))return i;return -1};
  if(st.r==='It')return {r:'It',sel:[find(st.f)]};
  if(st.r==='I¬'&&need){
    const n=S.lines.map((_,i)=>i).filter(i=>inBox(S,i));
    for(const x of n)for(const y of n)if(isNeg(S.lines[y].f,S.lines[x].f))return {r:'I¬',mode:'close',sel:[x,y]};
  }
  return {r:st.r,mode:st.mode,sel:(st.use||[]).map(find),f:st.f,side:st.side};
}
