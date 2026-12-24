// Finns i sjön: rules, whole games, computer players
const T=require('./cardlib.js'),{SP,KO}=T.load('t7_sjon.js'),G=SP.sjon,{eq,C}=T,R=T.rng(3);
const S=(h,lake,bk)=>{const H=h.map(C),z=()=>H.map(()=>Array(13).fill(0));return{ver:1,n:H.length,lv:1,h:H,st:C(lake),bk:bk||H.map(()=>[]),mi:z(),no:z().map(x=>x.map(()=>-1)),la:H.map(()=>null),lq:null,dr:-1,gt:[],nr:0,ph:'spel',D:0,t:0}};
let s;for(const n of[2,3,4,5]){s=G.start({n,lv:1},R);eq('cards for '+n,s.h.reduce((a,x)=>a+x.length,0)+s.st.length+4*KO.flat(s.bk).length,52)}
{let a=0,b=0;for(let i=0;i<200;i++){a+=G.start({n:3,lv:1},R).h[1].length>=4?1:0;b=Math.max(b,...G.start({n:4,lv:1},R).h.map(x=>x.length))}eq('five each with four players',b,5)}
s=S(['7s 2h','7h 7d Ks','3c 4c'],'9s 8s 5d');eq('must hold it',G.play(s,['f',1,2],R),false);eq('not yourself',G.play(s,['f',0,6],R),false);eq('ask',G.play(s,['f',1,6],R),true);eq('got both, go again',[s.h[0].length,s.h[1].length,s.t,s.lq.n],[4,1,0,2]);G.play(s,['f',2,1],R);eq('none: draw, next',[s.h[0].length,s.t,s.dr],[5,1,C('5d')[0]]);eq('others do not see it',[G.view(s,1).dr,G.view(s,0).dr],[-1,C('5d')[0]]);
s=S(['7s 2h','7h 7d Ks','3c 4c'],'9s 8s 2d');G.play(s,['f',2,1],R);eq('drew what was asked for: go again, shown',[s.t,s.lq.d,G.view(s,1).dr],[0,1,C('2d')[0]]);
s=S(['7s 7c 2h','7h 7d','3c 4c'],'9s 8s 5d');G.play(s,['f',1,6],R);eq('four on the table',[s.bk[0],s.h[0]],[[6],C('2h')]);eq('empty hand takes a card',s.h[1],C('5d'));
s=S(['7s 7c','7h 7d','3c 4c'],'');G.play(s,['f',1,6],R);eq('both empty, no lake: next with cards',s.t,2);
s=S(['Ks 3h','Kh 3c','Kd 4c'],'9s 8s 5d');G.play(s,['f',1,12],R);G.play(s,['f',2,2],R);eq('remembers',[s.mi[0][12],s.mi[0][2],s.no[2][2]],[2,1,0]);s.t=1;eq('uses it',G.cpu(G.view(s,1),1,R),['f',0,2]);
T.games('Finns i sjön',G,KO,{games:5000,opt:g=>({n:2+g%4,lv:1}),rand:20,cap:3000});
for(const n of[2,3,5])T.strength('Finns i sjön '+n,G,{games:3000,opt:()=>({n,lv:1}),won:s=>{const b=s.bk.map(x=>x.length),m=Math.max(...b);return b.map((x,i)=>x===m?i:-1).filter(i=>i>=0)},fair:1/n});
T.done('Finns i sjön');
