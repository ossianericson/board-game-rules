// Plump: rules, whole games, computer players
const T=require('./cardlib.js'),{SP,KO}=T.load('t7_tricks.js','t7_plump.js'),G=SP.plump,{eq,C}=T,R=T.rng(3);
let s=G.start({n:4,lv:1,mx:10},R);eq('ten cards',[s.h.map(h=>h.length),s.st.length,s.tp],[[10,10,10,10],12,-1]);eq('left of the dealer bids',s.t,(s.D+1)%4);
[3,3,2].forEach(b=>eq('bid',G.play(s,['n',b],R),true));eq('dealer may not make it even',[G.play(s,['n',2],R),G.legal(s).length],[false,10]);eq('too high',G.play(s,['n',11],R),false);G.play(s,['n',1],R);eq('highest bid leads, first after the dealer',s.t,(s.D+1)%4);
s=G.start({n:3,lv:1,mx:5},R);[1,3,3].forEach(b=>G.play(s,['n',b],R));eq('second bidder leads',s.t,s.bd.every(b=>b>=0)?(s.D+2)%3:-1);
eq('points',[G.pts(3,3),G.pts(0,0),G.pts(2,3),G.pts(10,10)],[13,5,0,20]);
{KO.NS=2;const n=[];s=G.start({n:4,lv:1,mx:4},R);for(;;){if(!s.pd.length&&!s.tr.length&&s.bt===4)n.push(s.nk);if(s.ph==='slut')break;G.play(s,s.ph!=='spel'||s.t<0?G.legal(s)[0]:G.cpu(G.view(s,s.t),0,R),R)}eq('4 down to 1 and up',n,[4,3,2,1,2,3,4])}
KO.NS=2;T.games('Plump',G,KO,{games:1200,opt:g=>({n:3+g%3,lv:1,mx:g%3===0?10:5,tf:g%4===3?1:0}),rand:15,cap:6000,keep:s=>!s.bt&&s.ph==='spel'&&G.sum(s)===s.nk?'even bids':0});
KO.NS=80;{const t=Date.now();let n=0,m=0;s=G.start({n:5,lv:1,mx:10},R);while(s.ph==='spel'){const q=Date.now();if(s.t>=0)n++;G.play(s,s.t<0?['go']:G.cpu(G.view(s,s.t),1,R),R);m=Math.max(m,Date.now()-q)}console.log('time per move',((Date.now()-t)/n).toFixed(1),'ms, longest',m)}
KO.NS=16;for(const n of[3,5])T.strength('Plump '+n,G,{games:200,opt:()=>({n,lv:1,mx:7}),won:T.high,fair:1/n});
T.done('Plump');
