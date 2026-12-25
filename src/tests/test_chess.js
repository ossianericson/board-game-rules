// Chess: the computer player. The rules themselves are tested in test_logic.js
const fs=require('fs'),path=require('path'),J=f=>fs.readFileSync(path.join(__dirname,'../js',f),'utf8'),C=require('./cardlib.js'),{eq}=C;
const {CHE,cnew,cmoves,cdo,cend,cpos}=new Function(J('t7_logic.js')+'\n'+J('t7_chess.js')+';return {CHE,cnew,cmoves,cdo,cend,cpos}')(),R=C.rng(5);
const fen=f=>{const[p,w,c,e]=f.split(' '),b=[];p.split('/').forEach(r=>[...r].forEach(x=>{if(x>'0'&&x<'9')for(let i=0;i<+x;i++)b.push('.');else b.push(x)}));return{b,w:w==='w',c:c==='-'?'':c,e:e==='-'?-1:(8-+e[1])*8+e.charCodeAt(0)-97,h:0}};
// the quick copy of the rules: the published number of positions
const P=(g,d)=>{CHE.load(g);const a=CHE.state(),n=CHE.perft(d);if(CHE.state()!==a)eq('taken back',CHE.state(),a);return n};
eq('start',P(cnew(),4),197281);eq('kiwipete',P(fen('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -'),3),97862);eq('pos3',P(fen('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -'),5),674624);eq('pos4',P(fen('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq -'),4),422333);eq('pos5',P(fen('rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ -'),3),62379);
// the same moves as the rules of the app in random games, and the position is worth the same with the colors changed
const S=a=>a.map(m=>m.f+'-'+m.t+(m.p||'')).sort().join(),flip=g=>({b:g.b.map((_,i)=>{const x=g.b[(7-(i>>3))*8+(i&7)];return x==='.'?x:x<'a'?x.toLowerCase():x.toUpperCase()}),w:!g.w,c:[...g.c].map(x=>x<'a'?x.toLowerCase():x.toUpperCase()).join(''),e:g.e<0?-1:(7-(g.e>>3))*8+(g.e&7),h:g.h});
let bad=0,n=0;for(let k=0;k<60;k++){let g=cnew();for(let i=0;i<120;i++){const L=cmoves(g);if(!L.length)break;CHE.load(g);const v=CHE.ev();if(S(L)!==S(CHE.moves()))bad++;CHE.load(flip(g));if(Math.abs(CHE.ev()-v)>1)bad++;n++;g=cdo(g,L[R(L.length)])}}eq('same moves and fair in '+(n>3000),bad,0);
const best=(f,lv,N)=>{const t=CHE.go(fen(f),null,lv,R,N),m=t.best,q=i=>'abcdefgh'[i&7]+(8-(i>>3));return q(m.f)+q(m.t)+(m.p||'').toLowerCase()};
eq('mate in one',[1,2].map(l=>best('6k1/5ppp/8/8/8/8/8/K3R3 w - -',l)),['e1e8','e1e8']);eq('takes a queen',[1,2].map(l=>best('4k3/8/8/3q4/4P3/8/8/4K3 w - -',l)),['e4d5','e4d5']);eq('does not take a protected pawn',best('4k3/2p5/3p4/8/8/8/3Q4/4K3 w - -',2)!=='d2d6',true);
eq('mate in two',best('kbK5/pp6/1P6/8/8/8/8/R7 w - -',2),'a1a6');eq('a knight when a queen would be stalemate or worse',best('8/5P1k/5K2/8/8/8/8/8 w - -',2).slice(0,4),'f7f8');
// a won ending is won: king and rook, king and queen, king and pawn
const win=(f,lv)=>{let g=fen(f),seen=[cpos(g)],k=0;while(!cend(g,seen)&&k++<130){const m=CHE.go(g,seen,lv,R,lv===2?60000:0).best,z=cmoves(g).find(x=>x.f===m.f&&x.t===m.t&&x.p===m.p);if(!z){bad++;return'illegal'}g=cdo(g,z);seen.push(cpos(g))}return cend(g,seen)};
eq('rook',win('8/8/8/4k3/8/8/8/R3K3 w - -',2),'mate');eq('queen',win('8/8/8/4k3/8/8/8/Q3K3 w - -',2),'mate');eq('pawn',win('8/8/8/8/4k3/8/4PK2/8 w - -',2)!=='illegal',true);
// against each other
const game=(A,N)=>{let g=cnew(),seen=[cpos(g)],k=0,e;while(!(e=cend(g,seen))&&k++<240){const t=Date.now(),lv=A[g.w?0:1],m=CHE.go(g,seen,lv,R,N&&N[lv]).best,z=cmoves(g).find(x=>x.f===m.f&&x.t===m.t&&x.p===m.p);mx[lv]=Math.max(mx[lv]||0,Date.now()-t);if(!z){bad++;break}g=cdo(g,z);seen.push(cpos(g))}
if(e==='mate')return g.w?1:0;/* not finished: count the pieces */const v={p:1,n:3,b:3,r:5,q:9,k:0},s=g.b.reduce((t,x)=>x==='.'?t:t+(x<'a'?1:-1)*v[x.toLowerCase()],0);return e?-1:s>4?0:s<-4?1:-1},mx=[];
for(const[a,b,k,N,min]of[[1,0,16,null,.85],[2,1,8,{2:70000},.7]]){let p=0;const t=Date.now();for(let i=0;i<k;i++){const w=game(i%2?[b,a]:[a,b],N);p+=w<0?.5:(w===0)===(i%2===0)?1:0}console.log(`${['Easy','Normal','Hard'][a]} against ${['Easy','Normal','Hard'][b]}: ${p} of ${k} points, ${((Date.now()-t)/1000).toFixed(0)} s`);eq('stronger',p/k>=min,true)}
{let w=0;for(let i=0;i<20;i++){let g=cnew(),seen=[cpos(g)],k=0,e;while(!(e=cend(g,seen))&&k++<300){const L=cmoves(g),m=g.w===(i%2===0)?(x=>L.find(z=>z.f===x.f&&z.t===x.t&&z.p===x.p))(CHE.go(g,seen,0,R).best):L[R(L.length)];g=cdo(g,m);seen.push(cpos(g))}if(e==='mate')w+=(!g.w)===(i%2===0)?1:0;else w+=.5}console.log('Easy against random moves:',w,'of 20');eq('Easy knows something',w>=16,true)}
{let g=fen('r1bq1rk1/pp2bppp/2n1pn2/3p4/2PP4/2N1BN2/PP3PPP/R2QKB1R w KQ -'),t=Date.now(),x=CHE.go(g,null,2,R);console.log('Hard thinks',Date.now()-t,'ms, depth',x.depth,', nodes',x.nodes,'; longest Normal',mx[1],'ms')}
eq('nothing odd',bad,0);C.done('Chess computer');
