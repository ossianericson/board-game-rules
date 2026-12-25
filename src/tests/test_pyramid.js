// Pyramid: what lies free, pairs, the stock, whole games
const T=require('./patlib.js'),{eq}=T,G=T.load('pyramid');let s={p:G.deal([...Array(52).keys()]),o:{r:1},x:0};
eq('deal',[s.p.slice(0,28).every(a=>a.length===1&&a[0]>=0),s.p[28].length],[true,24]);eq('only the bottom row is free',s.p.map((a,i)=>i).filter(i=>i<28&&G.free(s.p,i)),[21,22,23,24,25,26,27]);
const e=(o,x)=>{const p=Array.from({length:32},()=>[]);for(const i in o)p[i]=o[i];return{p,o:{r:1},x:x||0}};
s=e({15:[4],21:[7],22:[12],29:[0],30:[3,11]});eq('covered',G.pick(s,15,0),false);eq('5 and 8 where one covers the other',G.drop(s,[4],21)&&G.pick(s,15,0),false);eq('king alone',[G.drop(s,[12],31),G.drop(s,[7],31),G.drop(s,[12],21)],[true,false,false]);eq('new card and used card go together',G.drop(s,[0],30),true);
T.L.PAT.make(G,s,[29,0,30]);eq('both are gone, the rest stay',[s.p[29],s.p[30],s.p[31]],[[],[3],[11,0]]);T.L.PAT.make(G,s,[22,0,31]);T.L.PAT.make(G,s,[21,0,31].map((x,i)=>x));eq('free now',G.free(s.p,15),true);
s=e({0:[5],28:[-3,-2]});G.turn(s);G.turn(s);eq('turned up',[s.p[29],s.p[30],s.p[28]],[[2],[1],[]]);eq('once more',G.can(s),true);G.turn(s);eq('same order again',[s.p[28],s.x],[[-3,-2],1]);G.turn(s);G.turn(s);eq('not a second time',G.can(s),false);
eq('won when the pyramid is gone',[G.won(e({28:[-1]})),G.won(e({0:[3]}))],[true,false]);
T.run('Pyramid',G,[{r:0},{r:2},{r:99}]);T.done('Pyramid');
