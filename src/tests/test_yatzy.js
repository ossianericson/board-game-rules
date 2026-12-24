// The computer in Yatzy: adds up averages right, uses only the dice on the table and its own column, and Normal beats Easy beats random
const fs=require('fs');const L=new Function(['t7_logic','t7_yatzy'].map(f=>fs.readFileSync(__dirname+'/../js/'+f+'.js','utf8')).join('')+';return {yz,ysum,yacpu,yaplan,yakey,yarow,yasets}')();let bad=0;const ok=(n,v,...x)=>{console.log(v?'ok':'FAIL',n,...x);if(!v)bad++};
let sd=7;const rn=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296},R=n=>Math.floor(rn()*n),five=()=>[0,0,0,0,0].map(()=>1+R(6)),close=(a,b)=>Math.abs(a-b)<1e-6;
ok('252 throws, 462 sets',L.yasets().filter(x=>x.n===5).length===252&&L.yasets().length===462);
// one roll left: the average compared with rolling every outcome
{let e=0;for(let t=0;t<60;t++){const S=Array(15).fill(null).map(()=>R(3)?null:0);S[R(15)]=null;const K=five().slice(0,R(6)),W=L.yaplan(S,1);let sum=0,n=0;(function go(D){if(D.length===5){sum+=L.yarow(D,S).v;n++}else for(let i=1;i<7;i++)go(D.concat(i))})(K);if(!close(sum/n,W[L.yakey(K)]))e++}ok('average of one roll',!e)}
// two rolls left: at least as good as one roll, and equal to the best keep after one roll
{let e=0;for(let t=0;t<6;t++){const S=Array(15).fill(null).map(()=>R(2)?null:0);S[R(15)]=null;const K=five().slice(0,3),W1=L.yaplan(S,1),W2=L.yaplan(S,2);let sum=0;for(let a=1;a<7;a++)for(let b=1;b<7;b++){const D=K.concat(a,b);let m=-1e9;for(let k=0;k<32;k++)m=Math.max(m,W1[L.yakey(D.filter((v,i)=>k>>i&1))]);sum+=m}if(!close(sum/36,W2[L.yakey(K)])||W2[L.yakey(K)]<W1[L.yakey(K)]-1e-6)e++}ok('average of two rolls',!e)}
// legal answers, nothing changed, and level 1 never asks for a random number
{let e=0;for(let t=0;t<4000;t++){const S=Array(15).fill(null).map(()=>R(2)?null:R(20)),D=five(),r=1+R(3),lv=t%2;S[R(15)]=null;const b=JSON.stringify([D,S]),a=L.yacpu(D,r,S,lv,lv?()=>{throw 'random'}:R);if(JSON.stringify([D,S])!==b||(a.c!=null?S[a.c]!=null:r>2||a.h.length!==5||a.h.every(x=>x)))e++}ok('legal choices, table untouched',!e);ok('is given only dice, roll, own column, level and random numbers',L.yacpu.length===5)}
const E=Array(15).fill(null),but=(o)=>Object.keys(o).reduce((a,k)=>(a[k]=o[k],a),E.slice());
ok('keeps a yatzy',L.yacpu([4,4,4,4,4],1,E,1).c===14);ok('keeps four sixes',L.yacpu([6,6,2,6,6],1,E,1).h.join('')==='11011');ok('takes the small straight',L.yacpu([1,2,3,4,5],3,E,1).c===10);
ok('fills the only row left',L.yacpu([1,1,2,2,3],3,E.map((x,i)=>i===14?null:5),1).c===14);
function game(lv){const S=Array(15).fill(null);for(let t=0;t<15;t++){let D=five(),r=1,a;while((a=lv<0?(r<3?{h:D.map(()=>R(2))}:{c:(m=>m[R(m.length)])(S.map((x,i)=>x==null?i:-1).filter(i=>i>-1))}):L.yacpu(D,r,S,lv,R)).c==null){D=D.map((v,i)=>a.h[i]?v:1+R(6));r++}S[a.c]=L.yz(a.c,D)}return L.ysum(S).t}
for(const [n,a,b,N,min] of[['easy beats random',0,-1,200,.95],['normal beats easy',1,0,400,.7]]){let w=0,x=0,y=0;const t=Date.now();for(let i=0;i<N;i++){const p=game(a),q=game(b);x+=p;y+=q;w+=p>q?1:p===q?.5:0}ok(n,w/N>=min,(100*w/N).toFixed(0)+' %','points',(x/N).toFixed(0),(y/N).toFixed(0),'· '+((Date.now()-t)/N).toFixed(0)+' ms a game')}
console.log('yatzy problems',bad);process.exit(bad?1:0);
