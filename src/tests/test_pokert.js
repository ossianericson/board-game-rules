// Poker dice: the hands, rounds, whole games
const T=require('./tslib.js'),G=T.load('t7_pokert.js').pokert,R=T.rng(5),{eq}=T;const H=x=>G.hand([...x].map(Number));
eq('kinds',['13562','11234','11223','11123','12345','23456','11122','11112','11111'].map(x=>G.kind(H(x))),[0,1,2,3,4,4,5,6,7]);eq('higher',[H('66543')>H('55643'),H('66543')>H('66542'),H('23456')>H('12345'),H('66611')>H('55566'),H('66112')>H('55443')],[true,true,true,true,true]);
const c=Array(8).fill(0);G.throws(5).forEach(t=>c[G.kind(G.hand(t[0]))]+=t[1]*7776);eq('how often, as published',c.map(Math.round),[480,3600,1800,1200,240,300,150,6]);
const u=G.usual();T.near('all shares',u[u.length-1][1]+u[u.length-1][2],1,1e-9);
T.games('Poker dice',G,{games:250,opt:g=>({n:2+g%5,gl:[1,3,5][g%3]})});for(const n of[2,4])T.strength('Poker dice '+n,G,{games:3000,opt:{n,gl:3}});T.done('Poker dice');
