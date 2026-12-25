// Pig: ones, the goal, whole games
const T=require('./tslib.js'),G=T.load('t7_gris.js').gris,R=T.rng(5),{eq}=T;
let s=G.start({n:2,gl:100},R);s.t=0;G.play(s,['r'],()=>4);eq('five',[s.p,s.w,G.legal(s).length],[5,'',2]);G.play(s,['r'],()=>0);eq('one',[s.w,G.legal(s)],['1',[['n']]]);G.play(s,['n'],R);eq('nothing',[s.T,s.L,s.t],[[0,0],[0,null],1]);
G.play(s,['r'],()=>5);G.play(s,['s'],R);eq('kept',[s.T,s.t],[[0,6],0]);s.T=[94,6];G.play(s,['r'],()=>5);G.play(s,['s'],R);eq('goal',s.ph,'slut');
s=G.start({n:2,two:1},R);s.t=0;s.T=[40,0];s.p=9;G.play(s,['r'],()=>0);G.play(s,['n'],R);eq('two ones',s.T,[0,0]);let k=0;s=G.start({n:2,two:1},R);s.t=0;s.T=[40,0];s.p=9;G.play(s,['r'],()=>k++);G.play(s,['n'],R);eq('a single one',s.T,[40,0]);
T.games('Pig',G,{games:2000,opt:g=>({n:1+g%6,two:g%2,gl:g%3?100:50}),keep:s=>s.ph!=='slut'&&s.T.some(x=>x>=s.gl)?'should be over':''});
for(const two of[0,1])for(const n of[2,4])T.strength('Pig '+n+(two?' two dice':''),G,{games:4000,opt:{n,two,gl:100}});
T.done('Pig');
