// Shut the box: which tiles fit, one die, the average against the table, whole games
const T=require('./tslib.js'),G=T.load().box,R=T.rng(5),{eq}=T;
const S=(up,D,o)=>{const s=G.start(Object.assign({n:2,rn:1,one:1},o),R);s.up=s.up.map((x,i)=>up.includes(String(i+1))?1:0);if(D){s.D=D;s.q=1}s.t=s.f=0;return s};
eq('ways to make 7',G.legal(S('123456789',[3,4])).map(m=>m[1].join('')).sort(),['124','16','25','34','7']);eq('only tiles that stand',G.legal(S('1689',[3,4])).map(m=>m[1].join('')),['16']);eq('one die',[G.legal(S('123456')),G.legal(S('1237')),G.legal(S('123456',null,{one:0}))],[[['r',2],['r',1]],[['r',2]],[['r',2]]]);
let s=S('19');G.play(s,['r',2],()=>1);eq('nothing fits',[s.D,s.w],[[2,2],'x']);G.play(s,['n'],R);eq('what is left',[s.T,s.t,s.up.length],[[10,0],1,9]);
s=S('34',[3,4]);G.play(s,['c',[4,3]],R);eq('shut',s.w,'all');G.play(s,['n'],R);eq('nothing left',s.L[0],0);
{const k=G.table(9,1);let N=60000;const s=G.start({n:1,rn:N,one:1},R);let all=0;while(s.ph!=='slut'){if(s.w==='all')all++;G.play(s,G.cpu(s,1,R),R)}console.log('average left',k.E[511].toFixed(3),(s.T[0]/N).toFixed(3),'shut everything',(100*all/N).toFixed(1)+' %');T.near('average',s.T[0]/N,k.E[511],.12)}
{const s=G.start({n:1,rn:20000,one:1},R);while(s.ph!=='slut')G.play(s,G.cpu(s,0,R),R);console.log('Easy leaves',(s.T[0]/20000).toFixed(2))}
T.games('Shut the box',G,{games:1500,opt:g=>({n:1+g%4,rn:1+g%5,one:g%2,N:g%3?9:12}),keep:s=>s.up.some(x=>x!==0&&x!==1)?'tiles':s.T.some(x=>x<0)?'total':''});
for(const n of[2,4])T.strength('Shut the box '+n,G,{games:4000,opt:{n,rn:3,one:1}});
T.done('Shut the box');
