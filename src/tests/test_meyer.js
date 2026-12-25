// Meyer: the order, claims, lives, whole games, computer players
const T=require('./cardlib.js'),{SP,KO}=T.load('t7_meyer.js'),G=SP.meyer,{eq}=T,R=T.rng(3);
const nm=(o)=>G.list(o).map(x=>x.join('')).join(' ');eq('order',nm({}),'31 32 41 42 43 51 52 53 54 61 62 63 64 65 11 22 33 44 55 66 21');eq('with little Meyer',nm({lm:1}),'32 41 42 43 51 52 53 54 61 62 63 64 65 11 22 33 44 55 66 31 21');
const V=x=>G.list({}).findIndex(q=>q.join('')===x),S=(d,cl,o)=>{const s=G.start(Object.assign({n:3,lv:1},o),R);s.t=s.fs=0;if(cl){s.cl=V(cl);s.by=2;s.h[2]=[...d].map(Number);s.hc=[[2,s.cl,-1]];s.q='v'}return s};
eq('chance of Meyer',G.atl({},20).toFixed(4),(1/18).toFixed(4));eq('all throws',G.atl({},0).toFixed(6),'1.000000');eq('a pair or better',G.atl({},V('11')).toFixed(4),(8/36).toFixed(4));
let s=S();eq('must throw first',G.legal(s),[['r']]);G.play(s,['r'],()=>3);eq('may say anything',G.legal(s).length,21);G.play(s,['a',V('65')],R);eq('next: believe or not',[s.t,G.legal(s)],[1,[['l'],['r']]]);G.play(s,['r'],()=>0);eq('must be higher',G.legal(s)[0],['a',V('11')]);eq('the old throw is gone',s.h[0],[]);
s=S('64','64');G.play(s,['l'],R);eq('true: the doubter loses',[s.c,s.rs.lo,s.fs],[[5,6,6],0,1]);s=S('66','64');G.play(s,['l'],R);eq('better than said is true',s.rs.lo,0);s=S('31','64');G.play(s,['l'],R);eq('a lie',[s.c,s.fs],[[6,6,5],0]);
s=S('21','21');eq('after Meyer',G.legal(s),[['l'],['g']]);G.play(s,['l'],R);eq('it was',s.c,[4,6,6]);s=S('21','21');G.play(s,['g'],R);eq('gave up, and nobody sees it',[s.c,G.view(s,0).h[2]],[[5,6,6],[-1,-1]]);s=S('41','21');G.play(s,['l'],R);eq('false Meyer',s.c,[6,6,5]);
s=S('41','21');s.c=[6,0,1];s.pl=[0,3,0];G.play(s,['l'],R);eq('over',[s.ph,s.pl],['slut',[1,3,2]]);
T.games('Meyer',G,KO,{games:800,opt:g=>({n:2+g%5,lv:1,lm:g%2,eq:g%3?0:1,k:g%4?6:3}),rand:9,cap:4000,swapEvery:4,keep:s=>s.c.some(c=>c<0)?'lives':s.ph==='slut'&&[...s.pl].sort().join()!==[...Array(s.n).keys()].map(i=>i+1).join()?'places':''});
const won=s=>[s.pl.indexOf(1)];for(const n of[2,3,4,6])T.strength('Meyer '+n,G,{games:2500,opt:()=>({n,lv:1,k:6}),won,fair:1/n});
T.done('Meyer');
