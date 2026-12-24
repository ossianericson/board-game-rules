// Fyrmanswhist against the computer: rules, whole games, computer players
const T=require('./cardlib.js'),{SP,KO}=T.load('t7_logic.js','t7_tricks.js','t7_fyrman.js'),G=SP.fyrman,{eq,C}=T,R=T.rng(3);
const show=(s,want)=>{const c=s.h[s.t].find(c=>G.red(c)===want);return G.play(s,['v',c],R)};
let s=G.start({lv:1},R);const D=s.D;eq('left of the dealer shows first',s.t,(D+1)%4);show(s,false);show(s,true);eq('red: play, right of red leads',[s.k,s.rw,s.t,s.sv.filter(c=>c>=0).length],[0,(D+2)%4,(D+1)%4,2]);eq('no more showing',show(s,true),false);
s=G.start({lv:1},R);for(let i=0;i<4;i++)show(s,false);eq('four black: nolo, left of the dealer leads',[s.k,s.t],[1,(s.D+1)%4]);
const end=(k,rw,t)=>{const z=G.start({lv:1},R);Object.assign(z,{k,rw});z.pd=z.pd.concat(...z.h.map(h=>h.splice(1)));z.tn=[t,0,0,12-t];z.t=z.ld=0;const w0=z.tn[0];while(z.ph==='spel')G.play(z,G.legal(z)[0],R);return[z.gp,z.tn[0]+z.tn[2]]};
for(let i=0;i<40;i++){for(const[k,rw]of[[0,0],[0,1],[1,-1]]){const[g,t]=end(k,rw,i%13),win=t>6?0:1,n=(win?13-t:t)-6;eq('points '+k+rw+' '+t,g,k?(win?[n,0]:[0,n]):(win?[0,n*(rw%2===1?1:2)]:[n*(rw%2===0?1:2),0]))}}
KO.NS=3;T.games('Fyrmanswhist',G,KO,{games:1000,opt:g=>({lv:1,r4:g%2}),rand:15,cap:6000});
KO.NS=80;{const t=Date.now();let n=0,m=0;s=G.start({lv:1},R);while(s.ph==='spel'){const q=Date.now();if(s.t>=0)n++;G.play(s,s.t<0?['go']:G.cpu(G.view(s,s.t),1,R),R);m=Math.max(m,Date.now()-q)}console.log('time per move',((Date.now()-t)/n).toFixed(1),'ms, longest',m)}
KO.NS=20;T.strength('Fyrmanswhist',G,{games:200,opt:()=>({lv:1}),won:s=>s.to[0]>s.to[1]?[0,2]:[1,3],fair:.5,pair:1});
{KO.NS=30;let r=0,k=0;for(let g=0;g<150;g++){s=G.start({lv:1},R);while(s.k<0)G.play(s,G.cpu(G.view(s,s.t),1,R),R);if(s.k)k++}console.log('nolo in',k,'of 150 deals');eq('both kinds are played',k>10&&k<140,true)}
T.done('Fyrmanswhist');
