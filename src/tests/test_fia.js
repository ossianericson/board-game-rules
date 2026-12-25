// Ludo: the rules, whole games against a second referee that works with squares, and that Normal beats Easy
const fs=require('fs'),path=require('path'),C=require('./cardlib.js'),{eq}=C,F=new Function(fs.readFileSync(path.join(__dirname,'../js/t7_fia.js'),'utf8')+';return FIA')(),S=JSON.stringify;
const at=(b,d,x)=>Object.assign(F.start(b.length),{b,d},x),L=(b,d,x)=>F.legal(at(b,d,x)),N=[-1,-1,-1,-1];
eq('only 1 and 6 bring a man out',[1,2,3,4,5,6].map(d=>L([N,N],d).length),[1,0,0,0,0,1]);eq('only 6, as a choice',[1,6].map(d=>L([N,N],d,{o:0}).length),[0,1]);
eq('one with a 1',F.play(at([N,N],1),-1).b[0],[0,-1,-1,-1]);eq('two with a 6',F.play(at([N,N],6),-1).b[0],[0,0,-1,-1]);eq('or the only one',F.play(at([[3,4,5,-1],N],6),-1).b[0],[3,4,5,0]);eq('one when only 6 counts',F.play(at([N,N],6,{o:0}),-1).b[0],[0,-1,-1,-1]);
eq('a 6 rolls again',[F.play(at([[5,-1,-1,-1],N],6),0).t,F.play(at([[5,-1,-1,-1],N],5),0).t],[0,1]);eq('a 6 without a move too',F.pass(at([[43,43,43,43],N],6)).t,0);
eq('not past your own',L([[3,6,-1,-1],N],4),[1]);eq('onto your own',L([[3,6,-1,-1],N],3),[0,1]);eq('the exact number home',[L([[42,44,44,44],N],2),L([[42,44,44,44],N],3)],[[0],[]]);eq('no way past in the home row',L([[41,42,44,44],N],3),[]);
let g=F.play(at([[3,-1,-1,-1],[27,-1,-1,-1]],4),0);eq('sent home',[g.b[1],g.hit],[N,[[1,0]]]);g=F.play(at([[18,-1,-1,-1],[0,0,-1,-1]],2),0);eq('two at once',g.b[1],N);eq('but not when two block',L([[18,-1,-1,-1],[0,0,-1,-1]],2,{w:1}),[]);eq('nor past them',L([[18,-1,-1,-1],[0,0,-1,-1]],4,{w:1}),[]);
eq('safe in the home row',F.play(at([[39,-1,-1,-1],[19,-1,-1,-1]],3),0).hit,[]);
const play=(n,o,who,R,chk)=>{let g=F.start(n,o),k=0;g.t=R(n);while(F.won(g)<0){if(++k>20000)throw'never ends';g.d=1+R(6);const l=F.legal(g),b=S(g);if(!l.length){if(l.length||F.play(g,0)||F.play(g,-1))throw'moved without a move';g=F.pass(g);continue}if(F.pass(g))throw'may not pass';const m=who[g.t](g,R),h=F.play(g,m);if(!h)throw'refused '+m;if(S(g)!==b)throw'changed';if(chk)chk(g,m,h,R);g=h}return[F.won(g),k]};
const cpu=l=>(g,R)=>F.cpu(g,l,R),any=(g,R)=>{const l=F.legal(g);return l[R(l.length)]};
let turns=0,games=0,bad=0,hits=0;const R=C.rng(3);for(let i=0;i<1200;i++){const n=2+i%3,o={six:i%5===0,block:i%2};const chk=(g,m,h)=>{/* the second referee: where the men stand on the shared squares */
for(const j of[-2,4,.5,null,'0',NaN])if(F.play(g,j))bad++;
const sq=x=>{const q={};x.b.forEach((a,p)=>a.forEach(s=>{if(s>=0&&s<40){const c=(s+(n===2?20*p:10*p))%40;(q[c]=q[c]||new Set).add(p)}}));return q};if(Object.values(sq(h)).some(s=>s.size>1))bad++;const st=x=>x.b.map(a=>a.reduce((t,s)=>t+s,0));const a=st(g),b=st(h),d=b[g.t]-a[g.t];if(m<0?d!==(g.o&&g.d===6?Math.min(2,g.b[g.t].filter(s=>s<0).length):1):d!==g.d)bad++;const lost=a.reduce((t,x,p)=>t+(p!==g.t&&x!==b[p]?1:0),0);if((lost>0)!==(h.hit.length>0))bad++;hits+=h.hit.length;if((h.t===g.t)!==(g.d===6||F.won(h)>=0))bad++};const r=play(n,o,Array(n).fill(any),R,chk);turns+=r[1];games++}
console.log(`${games} games, ${(turns/games).toFixed(0)} rolls each, ${hits} men sent home`);eq('referee',bad,0);
const share=(n,a,b,k,o)=>{let w=0;const R=C.rng(9);for(let i=0;i<k;i++){const me=i%n;const r=play(n,o||{},Array.from({length:n},(_,p)=>p===me?a:b),R);if(r[0]===me)w++}return w/k};
for(const[n,min]of[[2,.6],[3,.45],[4,.36]]){const q=share(n,cpu(1),cpu(0),1500);console.log(`Normal against Easy, ${n} players: ${(100*q).toFixed(0)} % (by luck ${(100/n).toFixed(0)} %)`);eq('stronger with '+n,q>min,true)}
const e=share(2,cpu(0),any,3000);console.log(`Easy against random: ${(100*e).toFixed(0)} %`);eq('Easy is better than chance',e>.5,true);
C.done('Ludo');
