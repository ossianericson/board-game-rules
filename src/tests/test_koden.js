// Code breaker
const fs=require('fs'),path=require('path'),C=require('./cardlib.js'),{eq}=C,K=new Function(fs.readFileSync(path.join(__dirname,'../js/t7_koden.js'),'utf8')+';return KOD')(),R=C.rng(1);
eq('the example at Wikipedia',K.mark([0,0,1,1],[0,0,0,1]),[3,0]);eq('bulls and cows, 4271 and 1234',K.mark([4,2,7,1],[1,2,3,4]),[1,2]);eq('all wrong places',K.mark([0,1,2,3],[3,2,1,0]),[0,4]);eq('one counts once',K.mark([0,1,1,1],[2,0,0,0]),[0,1]);
// against a slow way: strike out pairs one at a time
const slow=(c,g)=>{const a=[...c],b=[...g];let r=0,w=0;for(let i=0;i<a.length;i++)if(a[i]===b[i]){r++;a[i]=b[i]=-1}for(let i=0;i<b.length;i++)if(b[i]>=0){const j=a.indexOf(b[i]);if(j>=0){w++;a[j]=-1}}return[r,w]};let bad=0;
for(let i=0;i<20000;i++){const o={n:4+i%2,k:6+2*(i%2),rep:1},c=K.make(o,R),g=K.make(o,R);if(K.mark(c,g).join()!==slow(c,g).join())bad++}eq('20000 answers',bad,0);
for(const[o,n]of[[{n:4,k:6,rep:1},1296],[{n:4,k:6,rep:0},360],[{n:5,k:8,rep:1},32768],[{n:5,k:8,rep:0},6720]]){eq('number of codes',K.left(o,[]).length,n);for(let i=0;i<300;i++){const c=K.make(o,R);if(c.length!==o.n||c.some(x=>x<0||x>=o.k)||!o.rep&&new Set(c).size!==o.n)bad++}}eq('codes made',bad,0);
// all codes are as likely
const f={};for(let i=0;i<36000;i++){const c=K.make({n:4,k:6,rep:0},R).join('');f[c]=(f[c]||0)+1}eq('every code comes',[Object.keys(f).length,Math.min(...Object.values(f))>60,Math.max(...Object.values(f))<145],[360,true,true]);
// guessing any code that agrees finds it in time
for(const o of[{n:4,k:6,rep:1},{n:5,k:8,rep:1}]){let t=0,mx=0;const N=o.n===4?300:25;for(let i=0;i<N;i++){const c=K.make(o,R),H=[];for(;;){const L=K.left(o,H);if(!L.some(x=>x.join()===c.join())){bad++;break}const g=L[R(L.length)];H.push([g,K.mark(c,g)]);if(H[H.length-1][1][0]===o.n)break}t+=H.length;mx=Math.max(mx,H.length)}console.log(`${o.n} of ${o.k}: ${(t/N).toFixed(1)} guesses by always guessing something possible, at most ${mx} of ${K.rows(o)}`);if(mx>K.rows(o))bad++}eq('always possible',bad,0);
// the tips (next) never see the code, and break it in about four and a half guesses
for(const [o,lim] of[[{n:4,k:6,rep:1},4.8],[{n:4,k:6,rep:0},4.5],[{n:5,k:8,rep:1},6.2]]){let t=0,mx=0;const N=o.n===4?200:25;for(let i=0;i<N;i++){const c=K.make(o,R),H=[];for(;;){const g=K.next(o,H,K.left(o,H),R);H.push([g,K.mark(c,g)]);if(H[H.length-1][1][0]===o.n)break;if(H.length>12){bad++;break}}t+=H.length;mx=Math.max(mx,H.length)}console.log(`tips, ${o.n} of ${o.k}${o.rep?'':' all different'}: ${(t/N).toFixed(2)} guesses, at most ${mx}`);if(t/N>lim||mx>K.rows(o))bad++}eq('tips are good',bad,0);
C.done('Code breaker');
