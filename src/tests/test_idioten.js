// Aces up: what may be thrown away, empty places, whole games
const T=require('./patlib.js'),{eq,C}=T,G=T.load('idioten'),P=T.L.PAT;let s={p:G.deal([...Array(52).keys()]),o:{a:0},x:0};
eq('deal',s.p.map(a=>a.length),[1,1,1,1,0,48]);
const e=(o,a)=>{const p=Array.from({length:6},()=>[]);for(const i in o)p[i]=typeof o[i]==='string'?C(o[i]):o[i];return{p,o:{a:a||0},x:0}};
s=e({0:'3h Ks',1:'As',2:'5h 9d'});eq('the lower of a suit, ace highest',[G.drop(s,C('Ks'),4),G.drop(s,C('As'),4),G.drop(s,C('9d'),4)],[true,false,false]);eq('an empty place',[G.drop(s,C('9d'),3),G.drop(s,C('As'),3),G.drop(s,C('9d'),1)],[true,false,false]);s=e({0:'3h Ks',1:'2d As'},1);eq('only an ace, as a choice',[G.drop(s,C('Ks'),3),G.drop(s,C('As'),3)],[false,true]);
s=e({0:'As',5:[-5,-6,-7,-8]});G.turn(s);eq('one on each',s.p.slice(0,4).map(a=>a.length),[2,1,1,1]);
T.run('Aces up',G,[{a:0},{a:1}],{games:600});T.done('Aces up');
