// ===== Lecciones y casos =====
const step=(r,use,f,side)=>({r,use:use.map(parse),f:f&&parse(f),side});
const LESSONS=[
 {id:'t1',card:'E→',m:'slime',n:'Baba',p:['P→Q','P'],c:'Q',cards:['E→'],say:'Tienes una flecha P → Q y también P, lo que hay a su izquierda. La flecha se dispara y sale Q.'},
 {id:'t2',card:'E∧',m:'bat',n:'Murciélago',p:['P∧Q'],c:'Q',cards:['E∧'],say:'Una conjunción es un pack: si tienes P ∧ Q, puedes quedarte con el lado que te haga falta.'},
 {id:'t3',card:'I∧',m:'slime',v:1,n:'Baba azul',p:['P','Q'],c:'P∧Q',cards:['I∧'],say:'Al revés que antes: si tienes las dos piezas sueltas, las pegas con ∧.'},
 {id:'t4',card:'I∨',m:'skull',n:'Calavera',p:['P'],c:'P∨Q',cards:['I∨'],say:'Con una sola pieza cierta puedes añadir la que quieras con ∨. Con que uno de los dos lados sea cierto, basta.'},
 {id:'t5',card:'E¬',m:'ghost',n:'Fantasma',p:['¬¬P'],c:'P',cards:['E¬'],say:'Dos negaciones seguidas se anulan. Ojo: tienen que ser dos, una sola no se quita.'},
 {id:'t6',card:'I→',m:'zombie',n:'Zombi',p:['P→Q','Q→R'],c:'P→R',cards:['I→','E→'],say:'Tu primera hipótesis. Para fabricar P → R pulsa Hipótesis, supón P, llega a R y cierra la caja.'},
 {id:'t7',card:'It',m:'mummy',n:'Momia',p:['Q'],c:'P→Q',cards:['It','I→'],say:'Dentro de la caja hace falta Q, pero Q está fuera. La carta It la trae dentro.'},
 {id:'t8',card:'I¬',m:'skeleton',n:'Esqueleto',p:['P→Q','¬Q'],c:'¬P',cards:['I¬','E→','It'],say:'Para demostrar ¬P pulsa Hipótesis, supones P y buscas un choque: algo y su negación, las dos dentro de la caja.'},
 {id:'t9',card:'E∨',m:'spider',n:'Araña',p:['P∨Q','P→R','Q→R'],c:'R',cards:['E∨','E→'],say:'No sabes cuál de los dos lados es cierto, así que pruebas los dos. Si ambos llegan a R, tienes R. Pulsa Hipótesis y supón P.'},
 {id:'t10',card:'MT',m:'skeleton',v:1,n:'Esqueleto carmesí',p:['P→Q','¬Q'],c:'¬P',cards:['MT'],sol:[step('MT',['P→Q','¬Q'],'¬P')],say:'El mismo enemigo que te costó cuatro cartas con I¬ cae ahora de un golpe.'},
 {id:'t11',card:'SH',m:'zombie',v:1,n:'Zombi ahogado',p:['P→Q','Q→R'],c:'P→R',cards:['SH'],sol:[step('SH',['P→Q','Q→R'],'P→R')],say:'Dos flechas encadenadas se convierten en una sola, sin abrir hipótesis.'},
 {id:'t12',card:'SD',m:'witch',n:'Bruja',p:['P∨Q','¬P'],c:'Q',cards:['SD'],sol:[step('SD',['P∨Q','¬P'],'Q')],say:'Si es uno o el otro, y no es el uno, es el otro. A mano son ocho líneas.'},
 {id:'t17',card:'Res',m:'gargoyle',n:'Gárgola',p:['P∨Q','¬P∨R'],c:'Q∨R',cards:['Res'],sol:[step('Res',['P∨Q','¬P∨R'],'Q∨R')],say:'P y ¬P se destruyen entre sí y lo que queda se junta con ∨. Es la misma regla que usarás en resolución.'},
 {id:'t16',card:'QS',m:'armor',n:'Armadura vacía',p:['P','¬P'],c:'Q',cards:['QS'],sol:[step('QS',['P','¬P'],'Q')],say:'Si me das un absurdo, yo te devuelvo lo que quiera. De P y ¬P se deduce cualquier fórmula.'},
 {id:'t13',card:'DM',m:'ghost',v:1,n:'Alma en pena',p:['¬(P∨Q)'],c:'¬P∧¬Q',cards:['DM'],sol:[step('DM',['¬(P∨Q)'],'¬P∧¬Q')],say:'La negación entra en el paréntesis y le da la vuelta a la conectiva: ∨ pasa a ∧, y ∧ pasa a ∨.'},
 {id:'t14',card:'CO',m:'book',n:'Grimorio',p:['P→Q'],c:'¬Q→¬P',cards:['CO'],sol:[step('CO',['P→Q'],'¬Q→¬P')],say:'La flecha se da la vuelta y se niegan los dos lados. Cambiar solo una de las dos cosas es el error típico.'},
 {id:'t15',card:'IM',m:'mummy',v:1,n:'Escriba momificado',p:['P→Q'],c:'¬P∨Q',cards:['IM'],sol:[step('IM',['P→Q'],'¬P∨Q')],say:'Una implicación es una disyunción disfrazada: o falla la izquierda, o se cumple la derecha.'}
];
const ZONES=[
 {n:'El cementerio',d:'Fácil',bg:'grave',lv:[
  {id:'c1',m:'bat',n:'Murciélago',p:['P→Q','Q→R','P'],c:'R'},
  {id:'c2',m:'slime',n:'Baba',p:['P∧Q'],c:'Q∧P'},
  {id:'c3',m:'skull',n:'Calavera',p:['P','P∨Q→R'],c:'R'},
  {id:'c4',m:'ghost',n:'Fantasma',p:['¬¬P','P→Q∧R'],c:'R'},
  {id:'c5',m:'slime',v:1,n:'Baba azul',p:['P→(Q→R)','P∧Q'],c:'R'},
  {id:'c6',m:'zombie',n:'Zombi',p:['P∧Q','P→R','Q→S'],c:'R∧S'},
  {id:'c7',m:'zombie',v:1,n:'Zombi ahogado',p:['A→B','B→C∧D'],c:'A→C'},
  {id:'c8',m:'mummy',n:'Momia',p:['P→(Q→R)','P→Q'],c:'P→R'},
  {id:'c9',m:'skeleton',n:'Esqueleto',p:['P∧Q→R'],c:'P→(Q→R)'}]},
 {n:'La cripta',d:'Medio',bg:'crypt',lv:[
  {id:'k1',m:'skeleton',v:1,n:'Esqueleto carmesí',p:['P→Q'],c:'¬Q→¬P'},
  {id:'k2',m:'spider',n:'Araña',p:['P∨Q→R','¬R'],c:'¬P'},
  {id:'k3',m:'ghost',v:1,n:'Alma en pena',p:['A→B','¬B'],c:'¬(A∧C)'},
  {id:'k4',m:'spider',v:1,n:'Viuda de tinta',p:['P→R','Q→S','P∨Q'],c:'R∨S'},
  {id:'k5',m:'mummy',v:1,n:'Escriba momificado',p:['P→(Q→R)','¬R'],c:'P→¬Q'},
  {id:'k6',m:'bat',v:1,n:'Murciélago de sangre',p:['T→(W→Z)','¬Z∧W'],c:'¬T'},
  {id:'k7',m:'armor',n:'Armadura vacía',p:['¬(P∨Q)'],c:'¬P∧¬Q'}]},
 {n:'La biblioteca',d:'Medio alto',bg:'library',lv:[
  {id:'b1',m:'book',v:1,n:'Códice maldito',p:['¬(P∧¬Q)'],c:'P→Q'},
  {id:'b2',m:'witch',n:'Bruja',p:['P∨Q','¬P'],c:'Q'},
  {id:'b3',m:'book',n:'Grimorio',p:['A∧B→C','B→(¬C→A)'],c:'B→C'},
  {id:'b4',m:'ghost',n:'Lector eterno',p:['¬P∨Q'],c:'P→Q'},
  {id:'b5',m:'witch',v:1,n:'Bruja mayor',p:['A∨B'],c:'¬A→B'},
  {id:'b6',m:'gargoyle',n:'Gárgola',p:['A→B∨C','¬B'],c:'A→C'},
  {id:'b7',m:'armor',v:1,n:'Caballero negro',p:['A→¬B∨C','¬C','D→B'],c:'A→¬D'},
  {id:'b8',m:'reaper',v:1,n:'El Enterrador',p:['Q→R∧T','S→(¬T→¬P)','P'],c:'Q∨S→T'},
  {id:'b9',m:'skull',n:'Calavera del archivo',p:['Q→W','¬(S∧T)→¬W','P→S'],c:'Q∨P→S'},
  {id:'b10',m:'zombie',v:1,n:'Bibliotecario zombi',p:['¬(Q∧R)→¬T','S→(P→R)','P'],c:'T∨S→R'}]},
 {n:'La torre del reloj',d:'Difícil: minijefes',bg:'library',boss:1,lv:[
  {id:'s1',m:'witch',v:1,n:'La Gran Bruja',p:['P→Q','S→P','T→¬R'],c:'S∨R→((P∧Q)∨¬T)',tip:'Introduce la implicación. Dentro, prueba por casos: cada rama acaba en el consecuente.'},
  {id:'s2',m:'gargoyle',n:'Gárgola',p:['C→¬A','¬C→D∨E','B→¬D','E→¬B'],c:'A→¬B',tip:'Introduce la implicación. Cuando tengas D ∨ E, sigue con una prueba por casos.'},
  {id:'s3',m:'armor',v:1,n:'El Caballero sin Rey',p:['A∨B','A∧¬D→C','C∧A→D','F→D','¬F→¬B'],c:'D',tip:'Prueba por casos en la que cada rama acaba en la conclusión.'},
  {id:'s4',m:'book',v:1,n:'Códice maldito',p:['R→Q','(P→Q)∨(¬P∨R)','¬Q'],c:'¬P',tip:'Prueba por casos en la que las dos ramas acaban en ¬P.'},
  {id:'s5',m:'spider',v:1,n:'La Tejedora',p:['¬E→¬B','(B→D)→E','E∨F→G','A∧B→¬E'],c:'A→G',tip:'Supón A. Para G te basta con E, y para E te basta con B → D.'},
  {id:'s6',m:'gargoyle',v:1,n:'Gárgola de sangre',p:['¬A∨B','¬D→A','C→E','B→¬E'],c:'C→D',tip:'Prueba por casos en la que las dos ramas acaban en la conclusión, o I→ con los casos dentro.'},
  {id:'s7',m:'mummy',v:1,n:'El Faraón',p:['¬T→V','(T→P)∨Q','P→R','¬S→¬Q'],c:'¬V→R∨S',tip:'Supón ¬V y haz casos con la segunda premisa: las dos ramas llevan a R ∨ S.'},
  {id:'s8',m:'ghost',v:1,n:'La Dama de rosa',p:['F→C','E→¬D','B→¬E','C→A∨B','¬A→D∨F','E'],c:'A',tip:'Empieza suponiendo ¬A: la última flecha con ¬A a la izquierda te da una disyunción.'},
  {id:'s9',m:'witch',n:'La Bruja del pantano',p:['¬E','A→(C∨D)∧(D→E)','C→E','¬A→(¬B→E)'],c:'¬A∧B',tip:'Primero consigue ¬A. Con eso, la última premisa te da ¬B → E, y de ahí sale B.'}]},
 {n:'El castillo',d:'Muy difícil: jefes legendarios',bg:'castle',boss:2,lv:[
  {id:'x1',m:'vampire',n:'El Conde',p:['P∧Q→¬S','S∨T→W','(Q→R)→S','¬S→¬Q'],c:'P→W',tip:'Supón P y, dentro, consigue Q → R. Después ya estás muy cerca.'},
  {id:'x2',m:'dragon',n:'Dragón del claustro',p:['A→B','¬C→A∨D','¬(D∨C)'],c:'B∨A',tip:'Antes de nada, intenta encontrar A ∨ D.'},
  {id:'x3',m:'medusa',n:'Medusa',p:['¬A→(B→¬E)','¬B∨E'],c:'¬A→(B→C)',tip:'La forma de la conclusión marca la estrategia. Una prueba por casos te dará C en las dos ramas.'},
  {id:'x4',m:'vampire',v:1,n:'La Condesa',p:['A∧¬D→E','E∨¬C','¬C→(D→¬B)'],c:'A→(B→E)',tip:'Dos hipótesis, A y B. Después, casos con E ∨ ¬C.'},
  {id:'x5',m:'dragon',v:1,n:'Dragón de hielo',p:['A∨B','A→E','D→¬E','B→¬C','C∨F'],c:'¬D∨F',tip:'Prueba por casos con la última premisa. Una de las ramas necesita otra prueba por casos.'},
  {id:'x6',m:'medusa',v:1,n:'Gorgona de rubí',p:['B∨C','B→E','E∧D→C'],c:'(A→D)→(¬C→¬A)',tip:'Dos hipótesis, A → D y ¬C. Después, casos con B ∨ C: las dos ramas acaban en ¬A.'},
  {id:'x7',m:'demon',v:1,n:'Demonio del abismo',p:['T','R→P∨Q','¬P→S∨W','T→¬S','W→R','Q→¬T'],c:'P',tip:'Plantéalo por reducción al absurdo. Aparecerá una disyunción: elimínala llegando a ¬T en las dos ramas.'},
  {id:'x8',m:'demon',n:'Demonio del foso',p:['A∨B','¬E','A∧¬D→C','C∧¬F→¬A','B→F','F→E'],c:'D',tip:'Plantéalo con I¬. Dentro, prueba por casos en la que las dos ramas acaban en E.'},
  {id:'x9',m:'reaper',n:'La Parca',p:['R→T','P→(¬Q→T)','¬P→R∨S','¬P→(S→T)','¬T'],c:'P∧Q',tip:'Consigue P por reducción al absurdo (supón ¬P y llega a T por casos). Luego consigue Q igual.'}]}
];
// Curso de hipótesis: una idea por ejercicio, con guía en cada paso
const HIPS=[
 {id:'h1',m:'zombie',n:'Suponer para la flecha',p:['P→Q∧R'],c:'P→Q',cards:['I→','E→','E∧'],
  t:['Suponer es decir «imagina que».','Buscas P → Q: «si P, entonces Q». Para demostrarlo imaginas que tienes P y miras si llegas a Q.','Lo que deduces mientras imaginas queda dentro de una caja. Al cerrarla te llevas la flecha entera: P → Q.'],fin:'Si buscas A → B, supón A y llega a B.'},
 {id:'h2',m:'mummy',v:1,n:'Dentro y fuera de la caja',p:['Q'],c:'P→P∧Q',cards:['I→','I∧','It'],
  t:['La caja tiene una sola puerta.','Desde dentro puedes usar las líneas de fuera: siguen siendo ciertas.','Al revés no. Cuando cierras, lo de dentro ya no se puede usar; solo te queda el resultado de cerrar.'],fin:'Desde dentro se usa lo de fuera. Lo de dentro, al cerrar, se queda ahí.'},
 {id:'h3',m:'skeleton',n:'Suponer para negar',p:['P→Q','P→¬Q'],c:'¬P',cards:['I¬','E→','It'],
  t:['¿Y si lo que buscas es una negación?','Buscas ¬P. Imagina que P es cierto y tira del hilo hasta que aparezca un disparate: una fórmula y su negación, como Q y ¬Q.','Si imaginar P lleva a un choque, P no puede ser. Cierras la caja y obtienes ¬P.'],fin:'Si buscas ¬A, supón A y busca un choque.'},
 {id:'h4',m:'spider',n:'Suponer por casos',p:['P∨Q'],c:'Q∨P',cards:['E∨','I∨'],
  t:['Tienes P ∨ Q, pero no sabes cuál de los dos es cierto.','Imagina primero que es P y llega a lo que buscas. Después imagina que es Q y llega a lo mismo.','Si por los dos caminos acabas igual, da lo mismo cuál fuera el cierto.'],fin:'Si tienes A ∨ B, prueba los dos casos y acaba en lo mismo.'},
 {id:'h5',m:'gargoyle',n:'Una caja dentro de otra',p:['P∧Q→R'],c:'P→(Q→R)',cards:['I→','I∧','E→'],
  t:['A veces hay que imaginar dos cosas.','Buscas P → (Q → R). Supones P y ahora buscas Q → R, que es otra flecha: supones también Q.','Se cierran en orden inverso: la última caja que abriste es la primera que cierras.'],fin:'Tantas flechas seguidas, tantas cajas. La última en abrirse se cierra primero.'},
 {id:'h6',m:'vampire',n:'Suponer lo contrario',p:['¬P→Q','¬Q'],c:'P',cards:['I¬','E→','It','E¬'],
  t:['¿Y si no ves ningún camino?','Buscas P a secas y ninguna carta te lo da. Imagina lo contrario, ¬P, y busca un choque.','Al cerrar obtienes ¬¬P, y con E¬ te quedas con P. Se llama reducción al absurdo.'],fin:'Si no hay camino directo, supón lo contrario de lo que buscas.'}
];
HIPS.forEach(l=>{l.lesson=1;l.hip=1;l.bg='crypt'});
// Preguntas de «¿qué supones?»: [lo que tienes, lo que buscas, opciones, correcta, por qué]
const QUIZ=[
 [['P→Q','Q→R'],'P→R',['P','R','P→R'],0,'Buscas una flecha: se supone su izquierda, P. R es adonde quieres llegar.'],
 [['P→Q','¬Q'],'¬P',['¬P','P','Q'],1,'Buscas una negación: supones P, sin negar, y esperas el choque entre Q y ¬Q.'],
 [['P∨Q','P→R','Q→R'],'R',['R','P','P∨Q'],1,'Tienes una disyunción: supones primero P y después Q. Los dos casos llegan a R.'],
 [['P→Q','P'],'Q',['Ninguna','Q','¬P'],0,'No hace falta suponer nada: con E→ sale directo. Una hipótesis solo se abre cuando no hay camino corto.'],
 [['¬P→Q','¬Q'],'P',['P','¬P','Q'],1,'No hay camino directo a P: supones lo contrario, ¬P. Sale el choque Q y ¬Q, y te queda ¬¬P.'],
 [['Q'],'P→(R→Q)',['Q','P, y dentro R','R, y dentro P'],1,'Dos flechas, dos cajas. La de fuera es P; dentro buscas R → Q y supones R.']
];
LESSONS.forEach((l,i)=>{l.lesson=1;l.bg=['grave','crypt','library'][i<5?0:i<9?1:2]});
const LEVELS=ZONES.flatMap(z=>z.lv.map(l=>Object.assign(l,{bg:z.bg,boss:z.boss})));
