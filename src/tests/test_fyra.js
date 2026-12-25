// Four in a row
const T=require('./duellib.js'),{SD}=T.load('t7_fyra.js'),G=SD.fyra,{eq}=T,R=T.rng(2),seq=a=>a.reduce((g,m)=>g&&G.play(g,m),G.start());
eq('up and down',G.win(seq([0,1,0,1,0,1,0])),{w:0,l:[0,7,14,21]});eq('sideways',G.win(seq([0,0,1,1,2,2,3])).l,[0,1,2,3]);eq('slanting',G.win(seq([0,1,1,2,2,3,2,3,3,6,3])).l,[0,8,16,24]);eq('a full column',G.play(seq([4,4,4,4,4,4]),4),null);eq('five count too',G.win(seq([0,0,1,1,2,2,4,4,3])).l.length,5);
// every line counted: 69 in all
{let n=0;for(let m=0;m<42;m++)for(const d of[[1,0],[0,1],[1,1],[1,-1]]){const x=m%7+3*d[0],y=(m/7|0)+3*d[1];if(x>=0&&x<7&&y>=0&&y<6)n++}eq('69 lines',n,69)}
const slow=g=>{for(let r=0;r<6;r++)for(let c=0;c<7;c++)for(const d of[[1,0],[0,1],[1,1],[1,-1]]){const p=[0,1,2,3].map(k=>[c+k*d[0],r+k*d[1]]);if(p.every(q=>q[0]>=0&&q[0]<7&&q[1]>=0&&q[1]<6)){const v=p.map(q=>g.b[q[0]+7*q[1]]);if(v[0]&&v.every(x=>x===v[0]))return true}}return false};
T.games('Four in a row',G,{games:4000,check:(g,m,n)=>slow(n)!==!!(G.win(n)&&G.win(n).w>=0)?'wrong winner':''});
eq('takes the win',G.cpu(seq([0,6,1,6,2,5]),1,R),3);eq('stops a win',G.cpu(seq([0,6,1,6,2]),1,R),3);
T.strength('Easy against random',G,{games:100,a:0,b:g=>{const L=G.legal(g);return L[R(L.length)]},min:.9});T.strength('Normal against Easy',G,{games:30,a:1,b:0,open:2,min:.85});
T.done('Four in a row');
