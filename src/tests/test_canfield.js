// Canfield: the first rank, round the corner, the reserve, whole games
const T=require('./patlib.js'),{eq,C}=T,G=T.load('canfield'),P=T.L.PAT;let s={p:G.deal([...Array(52).keys()]),o:{d:3,m:0},x:0};
eq('deal',s.p.map(a=>a.length),[1,1,1,1,13,0,34,1,0,0,0]);eq('only the top of the reserve is seen',s.p[4].filter(c=>c>=0).length,1);
const e=(o,m)=>{const p=Array.from({length:11},()=>[]);for(const i in o)p[i]=typeof o[i]==='string'?C(o[i]):o[i];return{p,o:{d:3,m:m||0},x:0}};
s=e({0:'As',1:'5h 4s 3h',2:'6c',3:'2c',4:[-9,-10,...C('Jd')],5:'9d 9c',7:'9s Ts Js Qs Ks'});eq('begins with 9',G.base(s.p),8);eq('up round the corner',[G.drop(s,C('As'),7),G.drop(s,C('9c'),8),G.drop(s,C('Ac'),8),G.drop(s,C('2s'),7)],[true,true,false,false]);eq('down round the corner',[G.drop(s,C('Kh'),0),G.drop(s,C('Kc'),0)],[true,false]);
eq('whole column or the last card',[G.pick(s,1,0),G.pick(s,1,1),G.pick(s,1,2),G.pick(e({1:'5h 4s 3h'},1),1,1)],[true,false,true,true]);
P.make(G,s,[1,0,2]);eq('the reserve fills the empty column',[s.p[1],s.p[2],s.p[4]],[C('Jd'),C('6c 5h 4s 3h'),[-9,9]]);
s=e({6:[-1,-2,-3,-4],7:'9s'});G.turn(s);eq('three at a time',s.p[5],[3,2,1]);G.turn(s);eq('the rest',s.p[5],[3,2,1,0]);G.turn(s);eq('turned over',s.p[6],[-1,-2,-3,-4]);
eq('13 cards and no more',G.drop(e({7:Array.from({length:13},(_,i)=>i)}),[0],7),false);
T.run('Canfield',G,[{d:3,m:0},{d:1,m:0},{d:1,m:1}],{games:150});T.done('Canfield');
