// Forty thieves: deal, one card at a time, runs, the stock, whole games
const T=require('./patlib.js'),{eq,C}=T,G=T.load('rovare');let s={p:G.deal([...Array(104).keys()]),o:{m:0,r:0},x:0};
eq('deal',[s.p.slice(0,10).map(a=>a.length),s.p[19].length],[Array(10).fill(4),64]);
const e=(o,m,r)=>{const p=Array.from({length:20},()=>[]);for(const i in o)p[i]=typeof o[i]==='string'?C(o[i]):o[i];return{p,o:{m:m||0,r:r||0},x:0}};
s=e({0:'9s 8s 7s',1:'Ts',2:'8h',10:'As',18:'2h 2s'});eq('one card',[G.pick(s,0,2),G.pick(s,0,1),G.pick(s,18,1),G.pick(s,18,0),G.pick(s,10,0)],[true,false,true,false,false]);eq('same suit',[G.drop(s,C('7h'),2),G.drop(s,C('7s'),2),G.drop(s,C('7s'),5)],[true,false,true]);eq('either pack',[G.drop(s,[C('2s')[0]+52],10),G.drop(s,[C('As')[0]+52],11),G.drop(s,C('2h'),10)],[true,true,false]);
s.o.m=1;eq('a run, as a choice',[G.pick(s,0,0),G.drop(s,C('9s 8s 7s'),1),G.drop(s,C('9s 8s'),10)],[true,true,false]);
s=e({18:[5,6]},0,1);eq('once more',G.can(s),true);G.turn(s);eq('in the same order',[s.p[19],s.x,G.can(e({18:[5]},0,0))],[[-7,-6],1,false]);G.turn(s);G.turn(s);eq('not twice',[s.p[18],G.can(s)],[[5,6],false]);
T.run('Forty thieves',G,[{m:0,r:0},{m:0,r:1},{m:1,r:1}],{games:120});T.done('Forty thieves');
