// Checkers. The number of positions after each depth is the published one for English draughts (perft): 7, 49, 302, 1469, 7361, 36768, 179740
const T=require('./duellib.js'),{SD}=T.load('t7_dam.js'),G=SD.dam,{eq}=T,R=T.rng(2);
const perft=(g,d)=>d?G.mv(g).reduce((t,m)=>t+perft(G.step(g,m),d-1),0):1;eq('every position to depth 7',[1,2,3,4,5,6,7].map(d=>perft(G.start(),d)),[7,49,302,1469,7361,36768,179740]);
const pos=(o,x)=>{const g=G.start();g.b=g.b.map(()=>0);for(const k in o)g.b[k]=o[k];return Object.assign(g,x)},L=g=>G.legal(g).map(m=>m.join('-')).sort();
let g=pos({44:1,35:2,17:2,46:1});eq('must capture, and go on',L(g),['44-26-8']);g=pos({44:1,35:2,37:2,12:2});eq('a free choice',L(g),['44-26','44-30']);eq('men do not capture backwards',L(pos({28:1,35:2,37:2,62:1})).some(m=>m.includes('28-42')||m.includes('28-46')),false);eq('kings do',L(pos({28:3,35:2,5:2})),['28-42']);
g=pos({17:1,8:0,10:2,12:2,14:2});eq('a new king stops',L(g),['17-3']);eq('and is a king',G.play(g,[17,3]).b[3],3);
eq('a king one step',L(pos({35:3,0:0,1:2})).length,4);eq('or any distance',L(pos({35:3,1:2},{fk:1})).length,13);g=pos({56:3,28:2,1:2},{fk:1});eq('captures from afar, lands anywhere behind',L(g),['56-14','56-21','56-7']);
eq('nothing left',G.win(pos({1:2})),{w:1,l:[],y:'all'});eq('shut in',G.win(pos({40:1,33:2,26:2})),{w:1,l:[],y:'shut'});eq('40 moves each',G.win(pos({35:3,1:4},{q:80})).y,'forty');
for(const fk of[0,1])T.games('Checkers '+(fk?'with long kings':''),G,{games:400,opt:()=>({fk}),check:(g,m,n)=>{const c=x=>x.b.filter(p=>p).length;return n.b.some((p,i)=>p&&!(((i>>3)+i)%2))?'on a light square':c(g)-c(n)!==(G.isc(m)&&(fk===0||c(g)!==c(n))?m.length-1:0)?'wrong number captured':''}});
T.strength('Easy against random',G,{games:60,a:0,b:g=>{const L=G.legal(g);return L[R(L.length)]},min:.85});T.strength('Normal against Easy',G,{games:16,a:1,b:0,open:4,min:.85,cap:300});T.strength('Normal against Easy, long kings',G,{games:12,opt:()=>({fk:1}),a:1,b:0,open:4,min:.8,cap:300});
T.done('Checkers');
