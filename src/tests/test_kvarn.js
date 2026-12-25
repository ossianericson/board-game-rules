// Nine men's morris
const T=require('./duellib.js'),{SD}=T.load('t7_kvarn.js'),G=SD.kvarn,{eq}=T,R=T.rng(2);
eq('16 mills, 32 lines',[G.M.length,G.AD.reduce((t,a)=>t+a.length,0)/2],[16,32]);eq('each point in two mills',G.AD.every((_,i)=>G.M.filter(m=>m.includes(i)).length===2),true);
const pos=(a,b,o)=>{const g=G.start(o);a.forEach(i=>g.b[i]=1);b.forEach(i=>g.b[i]=2);g.c=[a.length,b.length];g.h=[0,0];return Object.assign(g,o)};
let g=G.start();for(const m of[['s',0,-1],['s',8,-1],['s',1,-1],['s',9,-1]])g=G.play(g,m);eq('a mill must take',[G.play(g,['s',2,-1]),!!G.play(g,['s',2,8])],[null,true]);eq('not one of your own',G.play(g,['s',2,0]),null);
g=pos([0,1,3,20],[8,9,10,16,22]);eq('not from a mill',G.takes(g.b,2),[16,22]);g=pos([0,1,3,20],[8,9,10]);eq('unless all are in mills',G.takes(g.b,2),[8,9,10]);eq('only along the lines',G.legal(g).filter(m=>m[1]===20).map(m=>m[2]).sort(),[19,21]);
g=pos([0,1,3],[8,9,10,16,22]);eq('three may fly',G.legal(g).some(m=>m[1]===0&&m[2]===23),true);eq('or not',G.legal(pos([0,1,3],[8,9,10,16,22],{fly:0})).some(m=>m[1]===0&&m[2]===23),false);eq('fly into a mill',!!G.play(g,['m',3,2,16]),true);
eq('two men left',G.win(pos([0,1],[8,9,10])),{w:1,l:[],y:'few'});eq('shut in',G.win(pos([0,2,4,6],[1,3,5,7,9])),{w:1,l:[],y:'shut'});eq('50 moves',G.win(Object.assign(pos([0,1,3,20],[8,9,10]),{q:50})).y,'fifty');
{g=pos([0,2,12,20],[8,18,14,22,5]);const c=[['m',0,1,-1],['m',8,15,-1],['m',1,0,-1],['m',15,8,-1]];let n=0;while(!G.win(g)&&n<20)g=G.play(g,c[n++%4]);eq('same position three times',[G.win(g).y,n<13],['three',true])}
const slow=g=>{const v=[0,0];g.b.forEach(x=>x&&v[x-1]++);return v[0]===g.c[0]&&v[1]===g.c[1]};
T.games("Nine men's morris",G,{games:500,opt:i=>({fly:i%2}),check:(g,m,n)=>!slow(n)?'wrong count':n.c[0]+n.h[0]>9||n.h[0]<0?'too many men':''});
T.strength('Easy against random',G,{games:60,a:0,b:g=>{const L=G.legal(g);return L[R(L.length)]},min:.85});T.strength('Normal against Easy',G,{games:16,a:1,b:0,open:2,min:.85});
T.done("Nine men's morris");
