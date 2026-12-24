// Skitgubbe: rules, whole games, computer players
const T=require('./cardlib.js'),{SP,KO}=T.load('t7_skitgubbe.js'),G=SP.skitgubbe,{eq,C}=T,R=T.rng(3);
const base=(h,o)=>{const H=h.map(C),n=H.length;return Object.assign({ver:1,n,lv:1,D:n-1,f:1,h:H,w:H.map(()=>[]),kn:H.map(()=>[]),tb:[],ut:[],st:[],tc:-1,tw:-1,tp:-1,sz:n,pl:H.map(()=>0),la:H.map(()=>null),nr:0,ph:'spel',a:0,b:1,t:0},o)};
const p=(s,c)=>G.play(s,['p',C(c)[0]],R),go=s=>G.play(s,['go'],R);
let s=G.start({n:3,lv:1},R);eq('deal',[s.h.map(h=>h.length),s.st.length,s.t],[[3,3,3],43,(s.D+1)%3]);
// phase 1
s=base(['5s 9h 2d','7c 3d Kh','4c 6c 8c'],{st:C('Td Jd Qd')});p(s,'9h');eq('draws a card',s.h[0].length,3);p(s,'7c');eq('waits',s.t,-1);go(s);eq('higher wins both and leads',[s.w[0],s.t,s.b,s.tb],[C('9h 7c'),0,1,[]]);eq('last card is kept hidden',[s.tc,s.tw,s.h[1].length],[-1,-1,3]);p(s,'5s');eq('trump card',[s.tc,s.tw,G.view(s,1).tc,G.view(s,0).tc,s.h[0].length],[C('Td')[0],0,-1,C('Td')[0],2]);p(s,'Kh');go(s);eq('winner plays the next to the left',[s.a,s.b],[1,2]);
s=base(['9s 9h','9c 3d','4c'],{st:C('Td Jd Qd Kd')});p(s,'9s');p(s,'9c');go(s);eq('equal cards stay, same two',[s.tb.length,s.a,s.b,s.t],[2,0,1,0]);p(s,'9h');p(s,'3d');go(s);eq('winner takes all four',s.w[0].length,4);
s=base(['9s','3d','4c'],{st:C('Td Jd')});eq('turn one up',[G.play(s,['v'],R),s.tb[0],s.h[0].length],[true,[0,C('Jd')[0]],1]);eq('not the last card',G.play(s,['v'],R),false);
s=base(['','3d','4c'],{st:[],tc:C('Td')[0],tw:2,w:[C('As'),C('2s'),[]],t:1,a:1,b:2});p(s,'3d');p(s,'4c');go(s);eq('nobody to answer: still leads',s.t,2);
s=base(['5s','','4c'],{tc:C('Td')[0],tw:2,w:[C('As'),C('2s'),[]]});p(s,'5s');eq('phase 2: unfinished trick goes back',[s.f,s.h,s.tp,s.t],[2,[C('5s As'),C('2s'),C('4c Td')],2,2]);
// phase 2
const B=(h,o)=>base(h,Object.assign({f:2,tp:1,tc:C('2h')[0],tw:0,ut:[]},o));
s=B(['5s 9h 2d','7c 3d Ks','4c 6s 8c']);eq('lead anything',G.legal(s).length,3);p(s,'5s');eq('beat or pick up',G.legal(s),[['p',C('Ks')[0]],['t']]);eq('lower is not allowed',p(s,'7c'),false);p(s,'Ks');eq('pick up the top card',G.play(s,['t'],R),true);eq('next must beat the one below',[s.h[2].length,s.tb.length,s.t],[4,1,0]);G.play(s,['t'],R);eq('empty pile: next leads',[s.tb.length,s.t],[0,1]);
s=B(['5s 9h 2d','7c 3d 2h','3h 6s 8c']);p(s,'5s');p(s,'2h');eq('trump beaten only by a higher trump',G.legal(s),[['p',C('3h')[0]],['t']]);p(s,'3h');eq('full pile is put aside, last to play leads',[s.ut.length,s.t,s.tb],[3,2,[]]);
s=B(['5s','7s 3d','8s 2c']);p(s,'5s');eq('out is safe, the pile still needs three',[s.pl,s.sz],[[1,0,0],3]);p(s,'7s');p(s,'8s');eq('next pile needs two',[s.sz,s.t],[2,2]);p(s,'2c');eq('last one left loses',[s.pl,s.ph],[[1,3,2],'slut']);
KO.NS=5;T.games('Skitgubbe',G,KO,{games:1200,opt:g=>({n:2+g%3,lv:1}),rand:20,cap:12000,swapEvery:10,keep:s=>s.kn.some((k,i)=>k.some(c=>!s.h[i].includes(c)&&!s.w[i].includes(c)))?'remembers wrong':0});
{KO.NS=80;const t=Date.now();let n=0,m=0;s=G.start({n:4,lv:1},R);while(s.ph==='spel'){const q=Date.now();n++;G.play(s,s.t<0?['go']:G.cpu(G.view(s,s.t),1,R),R);m=Math.max(m,Date.now()-q)}console.log('time per move',((Date.now()-t)/n).toFixed(1),'ms, longest',m,'moves',n)}
// Normal in one seat, Easy in the others: how often is it left with cards?
KO.NS=30;for(const n of[2,3,4]){let last=0;const N=200;for(let g=0;g<N;g++){const z=G.start({n,lv:1},R),me=g%n;while(z.ph!=='slut')G.play(z,z.t<0?['go']:G.cpu(G.view(z,z.t),z.t===me?1:0,R),R);if(z.pl[me]===n)last++}console.log(n+' players: Normal is skitgubbe '+(100*last/N).toFixed(1)+' % (by luck '+(100/n).toFixed(0)+' %)');eq('Normal beats Easy '+n,last/N<.75/n,true)}
T.done('Skitgubbe');
