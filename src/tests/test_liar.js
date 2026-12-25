// Liar's dice: bids, calls, palifico, whole games, computer players
const T=require('./cardlib.js'),{SP,KO}=T.load('t7_liar.js'),G=SP.liar,{eq}=T,R=T.rng(3);
const S=(h,o,b)=>{const s=G.start(Object.assign({n:h.length,lv:1,wl:1,pa:1},o),R);s.h=h.map(x=>[...x].map(Number));s.c=s.h.map(x=>x.length);s.t=s.fs=0;s.bd=b?[b[0],b[1],h.length-1]:null;return s};
let s=S(['11234','34566','22334']);eq('no ones first',[G.ok(s,2,1),G.ok(s,2,3)],[false,true]);
const ok=(b,q,f,o)=>G.ok(S(['11234','34566','22334'],o,b),q,f);
eq('more, or as many of a higher number',[ok([5,3],5,4),ok([5,3],5,2),ok([5,3],6,2),ok([5,3],4,6),ok([5,3],5,3)],[true,false,true,false,false]);eq('half as many ones, rounded up',[ok([5,3],3,1),ok([5,3],2,1),ok([4,3],2,1)],[true,false,true]);eq('from ones: double and one more',[ok([3,1],7,2),ok([3,1],6,6),ok([3,1],4,1)],[true,false,true]);eq('without wild ones',[ok([5,1],5,2,{wl:0}),ok([5,3],5,1,{wl:0}),G.ok(S(['1','2'],{wl:0}),1,1)],[true,false,true]);eq('not more than there are',[ok([5,3],15,3),ok([5,3],16,3)],[true,false]);
s=S(['11234','34566','22334'],{},[6,3]);eq('ones count as threes',G.count(s,3),6);G.play(s,['l'],R);eq('it was true',[s.rs.n,s.rs.lo,s.c,s.t,s.fs],[6,0,[4,5,5],-1,0]);s=S(['11234','34566','22334'],{},[7,3]);G.play(s,['l'],R);eq('it was not',[s.rs.lo,s.c],[2,[5,5,4]]);eq('all dice are seen after a call',G.view(s,0).h,s.h);
s=S(['12','34566','22334'],{},[2,2]);s.t=0;s.bd=[9,2,0];s.t=1;G.play(s,['l'],R);eq('palifico',[s.c[0],s.pq],[1,1]);G.play(s,['go'],R);eq('ones are not wild, and may be bid',[G.wild(s),G.ok(s,1,1),s.t],[false,true,0]);G.play(s,['b',2,4],R);eq('only more of the same',[G.ok(s,3,4),G.ok(s,3,5),G.ok(s,2,5)],[true,false,false]);
s=S(['3','4'],{},[2,5]);G.play(s,['l'],R);eq('last die, the other wins',[s.pl,s.ph],[[1,2],'slut']);
// the chance against counting every throw
{const v=G.view(S(['124','345'],{},null),0);let n=0;for(let a=1;a<7;a++)for(let b=1;b<7;b++)for(let c=1;c<7;c++)if([a,b,c].filter(x=>x===4||x===1).length>=2)n++;eq('chance',G.chance(v,4,4,G.own(v,4),0).toFixed(6),(n/216).toFixed(6))}
T.games("Liar's dice",G,KO,{games:500,opt:g=>({n:2+g%5,lv:1,wl:g%4?1:0,pa:g%3?1:0}),rand:9,cap:4000,swapEvery:4,keep:s=>s.c.some((c,i)=>c<0||s.sg==='b'&&s.h[i].length!==c)?'dice':s.ph==='slut'&&[...s.pl].sort().join()!==[...Array(s.n).keys()].map(i=>i+1).join()?'places':''});
const won=s=>[s.pl.indexOf(1)];for(const n of[2,3,4,6])T.strength("Liar's dice "+n,G,{games:n<4?800:900,opt:()=>({n,lv:1,wl:1,pa:1}),won,fair:1/n});
T.done("Liar's dice");
