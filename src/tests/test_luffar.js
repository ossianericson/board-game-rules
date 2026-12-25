// Five in a row, and three in a row
const T=require('./duellib.js'),{SD}=T.load('t7_luffar.js'),G=SD.luffar,{eq}=T,R=T.rng(4);
eq('starts in the middle',G.legal(G.start()),[112]);eq('three in a row starts anywhere',G.legal(G.start({three:1})).length,9);
const pos=(x,o,t)=>{const g=G.start();x.forEach(i=>g.b[i]=1);o.forEach(i=>g.b[i]=2);g.c=x.length+o.length;g.t=t||0;g.l=-1;return g};
let g=G.play(pos([31,32,33,34],[]),35);eq('five wins',G.win(g),{w:0,l:[31,32,33,34,35],y:'row'});g=G.play(pos([31,32,33,35,36],[]),34);eq('six too',G.win(g).l.length,6);eq('not round the edge',G.win(G.play(pos([12,13,14,15],[]),16)),null);
const k=(x,o,i)=>G.rate(pos(x,o).b,i,1).m;eq('classes: five, open four, four, open three, three, open two, nothing',[k([110,111,113,114],[],112),k([110,111,113],[],112),k([110,111,113],[109],112),k([111,113],[],112),k([111,113],[110],112),k([113],[],112),k([],[110,114],112)],[6,5,4,3,2,1,0]);
eq('split three',k([111,114],[],112),3);eq('four in the corner',k([0,1,2],[],3),4);
// the same thing counted in a slow way: how many squares would give five after a move
const slow=(b,i,p)=>{const c=b.slice();c[i]=p;let n=0;const w=(c,j)=>G.win({n:15,k:5,b:c,l:j,t:2-p,c:99});if(w(c,i))return 9;for(let j=0;j<225;j++)if(!c[j]){c[j]=p;c[i]=0;const old=w(c,j);c[i]=p;const q=w(c,j);if(q&&!old)n++;else if(old)return null;c[j]=0}return n};
let bad=0,seen=0;for(let r=0;r<300;r++){const x=[],o=[];for(let i=0;i<60;i++){const c=15*(3+R(8))+3+R(8);if(![...x,...o].includes(c))(i%2?x:o).push(c)}const b=pos(x,o).b;for(let i=0;i<225;i+=7)if(!b[i]&&!G.win(pos(x,o))){const a=G.rate(b,i,1).m,s=slow(b,i,1);if(s===null)continue;seen++;if((s===9)!==(a===6)||(s>0)!==(a>3))bad++}}eq('fives and fours as when counted slowly, '+(seen>3000),bad,0);
// a win by fours holds whatever the other does
let wins=0,lost=0;for(let r=0;r<400;r++){let g=G.start();while(!G.win(g)&&g.c<30)g=G.play(g,G.cpu(g,0,R));if(G.win(g))continue;const me=g.t;if(G.fours(g.b.slice(),me+1,3000,9)<0)continue;wins++;
let n=0;while(!G.win(g)&&n++<40){let m;if(g.t===me){m=G.fours(g.b.slice(),me+1,3000,9);if(m<0)break}else m=R(2)?G.cpu(g,1,R):G.cpu(g,0,R);g=G.play(g,m)}if(!G.win(g)||G.win(g).w!==me)lost++}eq('forced wins found: '+(wins>20)+', lost',lost,0);
for(const three of[0,1])T.games(three?'Three in a row':'Five in a row',G,{games:three?2000:60,opt:()=>({three}),check:(g,m,n)=>n.b.filter(x=>x).length!==g.b.filter(x=>x).length+1?'count':''});
// Normal never loses three in a row, whatever the other plays
let nl=0;const all=(g,me)=>{const w=G.win(g);if(w){if(w.w===1-me)nl++;return}if(g.t===me)all(G.play(g,G.cpu(g,1,R)),me);else for(const m of G.legal(g))all(G.play(g,m),me)};all(G.start({three:1}),0);all(G.start({three:1}),1);eq('three in a row is never lost',nl,0);
T.strength('Easy against random',G,{games:40,a:0,b:g=>{const L=G.legal(g);return L[R(L.length)]},min:.95});T.strength('Normal against Easy',G,{games:40,a:1,b:0,open:0,min:.85,cap:300});T.strength('Three in a row, Normal against Easy',G,{games:300,opt:()=>({three:1}),a:1,b:0,open:0,min:.6});
T.done('Five in a row');
