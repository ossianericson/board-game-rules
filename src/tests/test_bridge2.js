// Bridge against the computer: auction, dummy, points, whole games, computer players
const T=require('./cardlib.js'),{SP,KO}=T.load('t7_bridge.js','t7_tricks.js','t7_bridge2.js'),G=SP.bridge,{eq,C}=T,R=T.rng(3);
const B=t=>t==='p'?0:t==='x'?-1:t==='xx'?-2:(t[0]-1)*5+'cdhsn'.indexOf(t[1])+1,call=(s,t)=>t.split(' ').map(x=>G.play(s,['c',B(x)],R)),fresh=()=>{const s=G.start({lv:1,N:4},R);s.f0=0;s.g=[];s.ph='klar';G.play(s,['ny'],R);return s};
let s=fresh();eq('dealer calls first',[s.D,s.t,s.sg,s.zo],[0,0,'b',0]);eq('higher bids only',[call(s,'1h'),call(s,'1d'),call(s,'1h'),call(s,'1s')],[[true],[false],[false],[true]]);
eq('double only the others',[call(s,'x')],[[true]]);eq('not twice',call(s,'x'),[false]);eq('redouble',call(s,'xx'),[true]);eq('a new bid ends doubling',[call(s,'2c'),G.now(s.au)],[[true],{b:B('2c'),w:0,x:1}]);
s=fresh();call(s,'p p p');eq('three passes at the start is not the end',s.sg+s.ph,'bspel');call(s,'p');eq('passed out',[s.ph,s.g,s.to],['klar',[{n:0}],[0,0]]);G.play(s,['ny'],R);eq('next dealer, dealer pair vulnerable',[s.D,s.zo],[1,1]);
s=fresh();call(s,'1s p 2h p 2s p 4s p p p');eq('declarer named the suit first, left leads',[s.ct,s.dm,s.t,s.tp],[{n:4,s:'s',w:0,x:1},2,1,0]);eq('dummy hidden before the lead',G.view(s,0).h[2].every(c=>c===-1),true);G.play(s,['p',[s.h[1][0]]],R);eq('then everyone sees it',[1,0,3].map(i=>G.view(s,i).h[2].every(c=>c>=0)),[true,true,true]);eq('and nothing more',G.view(s,0).h[1].concat(G.view(s,0).h[3]).every(c=>c===-1),true);eq('declarer plays for dummy',[s.pl,s.t],[2,0]);
s=fresh();call(s,'1n p 3n x xx p p p');eq('redoubled',[s.ct,s.tp],[{n:3,s:'n',w:0,x:4},-1]);
// whole deal gives the points of the score sheet
{KO.NS=3;let n=0;for(let g=0;g<200;g++){s=G.start({lv:1,N:1},R);while(s.ph==='spel')G.play(s,s.t<0?['go']:G.cpu(G.view(s,s.t),0,R),R);const q=s.g[0];if(!q.n)continue;n++;const d=s.ct.w%2;eq('tricks',q.t,s.tn[d]+s.tn[d+2]);const win=q.t>=q.n+6;eq('points to the right side',s.gp[win?d:1-d]>0&&s.gp[win?1-d:d]===0,true)}eq('deals played',n>100,true)}
// the promises: what the computer calls is true for its hand (first call of each side)
{KO.NS=6;let bad=0,n=0;for(let g=0;g<1500;g++){s=G.start({lv:1,N:1},R);let k=0;while(s.sg==='b'&&s.ph==='spel'&&k++<4){const i=s.t,m=G.cpu(G.view(s,i),1,R);if(m[1]>0&&!s.au.some(a=>a[0]===i&&a[1]>0)){n++;if(!G.truth(G.read(s.au.concat([[i,m[1]]]))[i],s.h[i]))bad++}G.play(s,m,R)}}eq('calls are true, '+n,bad,0)}
eq('what 1NT, 1 spade and a raise promise',(()=>{const I=G.read([[0,B('1n')]]),J=G.read([[0,B('1s')],[1,0],[2,B('3s')]]);return[I[0].lo,I[0].hi,J[0].lo,J[0].mn[0],J[2].lo,J[2].hi,J[2].mn[0]]})(),[15,17,12,4,10,12,4]);
// guessed hands agree with the bidding
{let bad=0,n=0;for(let g=0;g<300;g++){s=G.start({lv:1,N:1},R);for(let k=0;k<5&&s.sg==='b'&&s.ph==='spel';k++)G.play(s,G.cpu(G.view(s,s.t),1,R),R);if(s.ph!=='spel'||s.sg!=='b')continue;const v=G.view(s,s.t),I=G.read(s.au),f=[0,1,2,3].filter(i=>i!==s.t),H=G.fit(v,KO.guess(v,R),I,f,R,120);if(KO.flat(H).sort((a,b)=>a-b).join()!==KO.D52.join())bad+=100;f.forEach(i=>{n++;if(!G.truth(I[i],H[i]))bad++})}eq('guesses agree nearly always',bad/n<.06,true)}
KO.NS=3;T.games('Bridge',G,KO,{games:1000,opt:g=>({lv:1,N:[1,4,8][g%3]}),rand:40,cap:3000});
{KO.NS=80;const t=Date.now();let n=0,m=0;for(let g=0;g<10;g++){s=G.start({lv:1,N:1},R);while(s.ph==='spel'){const q=Date.now();n++;G.play(s,s.t<0?['go']:G.cpu(G.view(s,s.t),1,R),R);m=Math.max(m,Date.now()-q)}}console.log('time per move',((Date.now()-t)/n).toFixed(1),'ms, longest',m)}
KO.NS=30;T.strength('Bridge',G,{games:300,opt:()=>({lv:1,N:4}),won:s=>s.to[0]===s.to[1]?[]:s.to[0]>s.to[1]?[0,2]:[1,3],fair:.5,pair:1});
T.done('Bridge');
