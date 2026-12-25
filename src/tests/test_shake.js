// Shake to roll: real shakes are felt quickly and end when the hand stops, and nothing else that happens to a phone counts as one
const fs=require('fs'),path=require('path');
const S=new Function('load','save','X','d','window','navigator','PC','addEventListener','removeEventListener',fs.readFileSync(path.join(__dirname,'../js/t6_shake.js'),'utf8')+';return SHK')(()=>0,()=>{},a=>a,{},{},{},null,()=>{},()=>{});
let bad=0;const ok=(n,v,...x)=>{console.log(v?'ok':'FAIL',n,...x);if(!v)bad++};
let q=11;const R=()=>{q=(q*1103515245+12345)%2147483648;return q/2147483648},N=()=>(R()+R()+R()+R()-2)*1.2;
// plays a movement: a(t in s) is the acceleration in m/s2 along a direction that sways a little, hz = how often the phone tells. Gives the times of turns and stops
function feel(a,T,hz,o={}){const f=S.sense(),d=o.d||(()=>{const v=[N(),N(),N()],l=Math.hypot(...v)||1;return v.map(x=>x/l)})(),e=[N()*.2,N()*.2,N()*.2],r={turn:[],stop:[]};for(let i=0;i<T*hz;i++){const t=i/hz+(R()-.5)*.004,x=a(t),w=f(1000+t*1000,d.map((c,j)=>x*(c+e[j]*Math.sin(t*3))+N()*(o.n==null?.5:o.n)));if(w===1)r.turn.push(t);if(w===2)r.stop.push(t)}return r}
// a shake from .3 s to .3+len: f times a second, strength A, ends as a hand does
const shake=(f,A,len)=>t=>{const u=t-.3;if(u<0)return 0;const w=u<len?Math.min(1,u*f*1.5):Math.exp(-(u-len)*14);return A*w*Math.sin(2*Math.PI*f*u)};
{let miss=0,late=0,slow=0,twice=0,n=0,mx=0,me=0;for(const hz of[30,60,100])for(const f of[2.5,3,3.5,4,5,6,7])for(const A of[16,20,28,40])for(const len of[.9,1.5,3]){for(let i=0;i<6;i++){n++;const r=feel(shake(f,A,len),len+1.6,hz);if(!r.stop.length){miss++;if(miss<6)console.log('   missed',hz,f,A,len,r.turn.length);continue}if(r.stop.length>1)twice++;const a=r.turn[0]-.3,b=r.stop[0]-.3-len;mx=Math.max(mx,a);me=Math.max(me,b);if(a>1.1)late++;if(b>.45||b<-.2)slow++}}
ok('every shake is felt, once',miss===0&&twice===0,n,'shakes, missed',miss,'double',twice);ok('it is felt while the hand still shakes',late===0,'at most',mx.toFixed(2),'s');ok('and the dice roll when it stops',slow===0,'at most',me.toFixed(2),'s after')}
const none=(n,a,T,o)=>{let k=0,t=0;for(const hz of[60,100])for(let i=0;i<300;i++){const r=feel(a(),T,hz,o);k+=r.stop.length;t+=r.turn.length}ok('no roll: '+n,k===0,'turns felt',t)};
none('lying still',()=>()=>0,6);
none('walking',()=>{const f=1.7+R()*.6,A=3+R()*4;return t=>A*Math.sin(2*Math.PI*f*t)+A*.4*Math.sin(4*Math.PI*f*t)},8);
none('put down hard on the table',()=>{const A=25+R()*35,f=18+R()*30;return t=>t<.5?0:A*Math.exp(-(t-.5)*28)*Math.cos(2*Math.PI*f*(t-.5))},2);
none('handed to the next player',()=>{const A=6+R()*8,w=.35+R()*.4;return t=>t<.3||t>.3+2*w?0:A*Math.sin(Math.PI*(t-.3)/w)},3);
none('one quick jerk to and fro',()=>{const A=18+R()*20,f=3+R()*3;return t=>t<.3||t>.3+1/f?0:A*Math.sin(2*Math.PI*f*(t-.3))},2);
none('typing and tapping',()=>{const A=4+R()*8,k=[...Array(12)].map(()=>R()*5);return t=>k.reduce((s,x)=>s+(t<x?0:A*Math.exp(-(t-x)*60)*Math.cos(150*(t-x))),0)},5.5);
none('a bumpy bus',()=>{const p=[R()*6,R()*6,R()*6];return t=>4*Math.sin(2*Math.PI*1.3*t+p[0])+3*Math.sin(2*Math.PI*9*t+p[1])+2.5*Math.sin(2*Math.PI*13*t+p[2])},8);
// two shakes in a row are two rolls
{const a=shake(4.5,22,1),r=feel(t=>t<2.6?a(t):a(t-2.6),5.4,60);ok('two shakes, two rolls',r.stop.length===2,r.stop.map(x=>x.toFixed(2)).join(' '))}
console.log(bad?'FAIL '+bad:'shake ok');process.exit(bad?1:0);
