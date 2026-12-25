// Ship, captain and crew: the order, the cargo, whole games
const T=require('./tslib.js'),G=T.load('t7_skc.js').skc,R=T.rng(5),{eq}=T,seq=a=>()=>a.shift()-1;
let s=G.start({n:2,rn:2},R);s.t=s.f=0;G.play(s,['r'],seq([4,5,1,2,3]));eq('no ship, nothing is kept',s.K,[0,0,0,0,0]);G.play(s,['r'],seq([6,4,1,2,3]));eq('4 has to wait',s.K,[1,0,0,0,0]);G.play(s,['r'],seq([5,4,2,3]));eq('all three',[s.K,G.cargo(s),s.w],[[1,1,1,0,0],5,'e']);G.play(s,['n'],R);eq('cargo',[s.T,s.t],[[5,0],1]);
G.play(s,['r'],seq([6,5,4,1,1]));eq('at once',[G.cargo(s),G.legal(s).length],[2,2]);G.play(s,['r'],seq([6,6]));eq('both cargo dice',[G.cargo(s),s.ro],[12,[3,4]]);G.play(s,['s'],R);eq('stopped',s.T,[5,12]);
T.games('Ship, captain and crew',G,{games:2500,opt:g=>({n:1+g%6,rn:[1,5,10][g%3]}),keep:s=>G.has(s)>3?'kept':''});
{const s=G.start({n:1,rn:40000},R);let c=0;while(s.ph!=='slut'){if(s.w&&G.has(s)===3||0)c++;G.play(s,G.cpu(s,1,R),R)}console.log('Normal: average cargo',(s.T[0]/40000).toFixed(2))}
for(const n of[2,4])T.strength('Ship, captain and crew '+n,G,{games:8000,opt:{n,rn:10},by:.03});T.done('Ship, captain and crew');
