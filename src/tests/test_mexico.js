// Mexico: the order, how many rolls, ties, lives, whole games
const T=require('./tslib.js'),G=T.load('t7_mexico.js').mexico,R=T.rng(5),{eq}=T,seq=a=>()=>a.shift()-1;
eq('order',[[2,1],[6,6],[1,1],[6,5],[3,1]].map(G.val),[1000,106,101,65,31]);const S=(n,k)=>{const s=G.start({n,k:k||5},()=>0);return s};
let s=S(3);G.play(s,['r'],seq([6,4]));G.play(s,['s'],R);eq('the first decides',[s.mx,s.t],[1,1]);G.play(s,['r'],seq([3,1]));eq('only one roll',G.legal(s),[['n']]);G.play(s,['n'],R);G.play(s,['r'],seq([5,5]));G.play(s,['n'],R);eq('lowest loses',[s.w,s.lo],['l',1]);G.play(s,['n'],R);eq('one life, and begins',[s.T,s.t],[[5,4,5],1]);
s=S(2);G.play(s,['r'],seq([1,2]));eq('Mexico ends the turn',s.w,'e');G.play(s,['n'],R);eq('the next one decides',[s.pay,s.mx,s.ld],[2,3,1]);G.play(s,['r'],seq([6,6]));G.play(s,['s'],R);G.play(s,['n'],R);eq('two lives',s.T,[5,3]);
s=S(3);G.play(s,['r'],seq([3,1]));G.play(s,['s'],R);G.play(s,['r'],seq([3,1]));G.play(s,['n'],R);G.play(s,['r'],seq([6,1]));G.play(s,['n'],R);eq('the two lowest once more',[s.k,s.t,s.p0,s.mx],[[0,1],0,1,1]);G.play(s,['r'],seq([4,1]));G.play(s,['n'],R);G.play(s,['r'],seq([4,2]));G.play(s,['n'],R);eq('loser',s.lo,0);
T.games('Mexico',G,{games:2500,opt:g=>({n:2+g%5,k:[3,5][g%2]}),keep:s=>s.ph==='slut'&&s.pl.slice().sort().join()!==[...Array(s.n).keys()].map(x=>x+1).join()?'places':''});
for(const n of[2,3,4])T.strength('Mexico '+n,G,{games:6000,opt:{n,k:5},best:s=>[s.pl.indexOf(1)]});T.done('Mexico');
