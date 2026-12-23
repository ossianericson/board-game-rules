// Bismarck: goals, points, who deals, kinds left, corrections
const fs=require('fs'),N='bisset bisn bisdeal bisgoal bispts bisfill bisok bisused bisput bissum'.split(' ');
const {bisset,bisn,bisdeal,bisgoal,bispts,bisfill,bisok,bisused,bisput,bissum}=new Function(fs.readFileSync(__dirname+'/../js/t7_bismarck.js','utf8')+';return {'+N.join(',')+'}')();
let bad=0;const eq=(n,a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b)){bad++;console.log('FAIL',n,a,'want',b)}};
// examples from published rules: forehand 10 = +2, other 2 = -2, other 1 = -3, and those in our own text
eq('trumps',bispts('f',0,[10,3,3]),[2,-1,-1]);eq('sang',bispts('n',1,[2,10,4]),[-2,2,0]);eq('spades',bispts('s',2,[1,7,8]),[-3,3,0]);
eq('pass',bispts('p',1,[7,5,4]),[-1,-1,2]);eq('pass on goal',bispts('p',0,[4,6,6]),[0,0,0]);eq('goal',bispts('u',0,[8,4,4]),[0,0,0]);
// extremes
eq('all to forehand',bispts('s',0,[16,0,0]),[8,-4,-4]);eq('none to forehand',bispts('n',0,[0,16,0]),[-8,12,-4]);eq('all in pass',bispts('p',0,[16,0,0]),[-12,6,6]);eq('no trick in pass',bispts('p',0,[0,8,8]),[4,-2,-2]);eq('no minus zero',bispts('p',0,[4,6,6]).map(x=>Object.is(x,-0)),[false,false,false]);
// every split of 16 tricks adds up to 0
let c=0;for(const k of 'sufnp')for(let f=0;f<3;f++)for(let a=0;a<17;a++)for(let b=0;a+b<17;b++){const p=bispts(k,f,[a,b,16-a-b]);c++;if(p[0]+p[1]+p[2]!==0)bad++}eq('splits',c,153*15);
// everyone is forehand once per game kind, forehand sits left of the dealer
for(const v of [bisset(0,0,0),bisset(1,0,0),bisset(1,1,1),bisset(0,1,1)])for(let a=0;a<3;a++){const n=[0,0,0],seen=[{},{},{}];for(let i=0;i<bisn(v);i++){const z=bisdeal(v,a,i);n[z.f]++;if(z.f!==(z.d+1)%3)bad++;if(z.k)seen[z.f][z.k]=1}eq('turns',n,Array(3).fill(v.k.length));if(v.f)eq('fixed',seen.map(x=>Object.keys(x).length),Array(3).fill(v.k.length))}
eq('12 deals',bisn(bisset(0,0,0)),12);eq('9 deals',bisn(bisset(1,0,0)),9);eq('fixed order',[0,2,3,11].map(i=>bisdeal(bisset(0,0,1),0,i).k),['s','s','f','p']);
// the third player is worked out
eq('fill',bisfill([10,3,null],[0,1]),[10,3,3]);eq('fill latest two',bisfill([10,3,5],[0,1,2]),[8,3,5]);eq('fill too many',bisfill([10,9],[0,1]),[10,9,null]);eq('fill one',bisfill([10],[0]),[10,null,null]);eq('zero counts',bisfill([0,0],[0,1]),[0,0,16]);
eq('ok',[[8,4,4],[8,4,5],[17,-1,0],[8,4,null],[8.5,4,3.5]].map(bisok),[true,false,false,false,false]);
// corrections
{const v=bisset(0,0,0);let g=[];const add=(k,t)=>{g=bisput(v,2,g,g.length,k,t)};add('f',[10,3,3]);add('p',[7,5,4]);add('s',[4,4,8]);eq('sum',bissum(v,2,g),[1,-2,1]);add('n',[9,4,3]);eq('sum 4',bissum(v,2,g),[2,-2,0]);
eq('used',bisused(v,2,g,0),{f:0,n:3});const h=bisput(v,2,g,0,'n',[10,3,3]);eq('trade kinds',h.map(x=>x.k),['n','p','s','f']);eq('original untouched',g[0].k,'f');const e=bisput(v,2,g,0,'p',[4,6,6]);eq('correct',bissum(v,2,e),[0,-1,1])}
// random full games
for(let r=0;r<3000;r++){const R=n=>Math.floor(Math.random()*n),v=bisset(R(2),R(2),R(2)),a=R(3);let g=[],raw=[0,0,0];for(let i=0;i<bisn(v);i++){const z=bisdeal(v,a,i),u=bisused(v,a,g,z.f),l=v.k.filter(k=>u[k]==null),k=z.k||l[R(l.length)],x=R(17),y=R(17-x),t=[x,y,16-x-y];if(!l.includes(k))bad++;g=bisput(v,a,g,i,k,t);t.forEach((n,s)=>raw[s]+=k==='p'?-n:n)}
const s=bissum(v,a,g);// goals even out over a whole game, so the totals differ from plain trick counting by the same amount for all
if(new Set(s.map((x,i)=>x-raw[i])).size!==1||s[0]+s[1]+s[2])bad++;for(let f=0;f<3;f++)if(Object.keys(bisused(v,a,g,f)).length!==v.k.length)bad++}
console.log(bad?'FAIL '+bad:'bismarck logic ok');process.exit(bad?1:0);
