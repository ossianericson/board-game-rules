// Scorpion: deal, groups in the same suit, the three extra cards, whole games
const T=require('./patlib.js'),{eq,C}=T,G=T.load('skorpion'),P=T.L.PAT;let s={p:G.deal([...Array(52).keys()]),o:{w:0},x:0};
eq('deal',s.p.map(a=>a.length),[7,7,7,7,7,7,7,3]);eq('three face down in the first four',s.p.slice(0,7).map(a=>a.map(c=>c<0?0:1).join('')),[...Array(4).fill('0001111'),...Array(3).fill('1111111')]);
const e=(o,w)=>{const p=Array.from({length:8},()=>[]);for(const i in o)p[i]=typeof o[i]==='string'?C(o[i]):o[i];return{p,o:{w:w||0},x:0}};
s=e({0:'8s',1:'7s Kc 2d',2:'As',7:[-1,-2,-3]});eq('same suit only',[G.drop(s,C('7s Kc 2d'),0),G.drop(s,C('7c'),0),G.drop(s,C('Ks'),2)],[true,false,false]);eq('empty column',[G.drop(s,C('Kc 2d'),3),G.drop(s,C('2d'),3),G.drop(Object.assign({},s,{o:{w:1}}),C('2d'),3)],[true,false,true]);
G.turn(s);eq('one each on the first three',[s.p.slice(0,4).map(a=>a.length),G.can(s)],[[2,4,2,0],false]);
const run=k=>Array.from({length:13},(_,i)=>k*13+12-i);eq('won',[G.won(e({0:run(0),1:run(1),2:run(2),3:run(3)})),G.won(e({0:run(0).concat(run(1)),2:run(2),3:run(3)})),G.won(e({0:run(0),1:run(1),2:run(2),3:run(3).slice(0,12),4:[39]})),G.won(e({0:run(0),1:run(1),2:run(2),3:run(3).slice(0,12),7:[-40]}))],[true,true,false,false]);
T.run('Scorpion',G,[{w:0},{w:1}],{games:300});T.done('Scorpion');
