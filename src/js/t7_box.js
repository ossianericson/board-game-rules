/* The dice games with several seats that share one screen (t8_dice.js), one object per game in TS. No page access, tested in Node with tests/tslib.js. Every game has:
start(o,R)      a new game. o.n = players. R(n) draws 0..n-1. The state always has n, t (whose turn), T (totals), D (the dice), ph 'spel' or 'slut', ro (the dice that were just thrown, or null) and w (what just happened, when the only thing left is to go on)
legal(s)        all allowed moves. ['n'] = go on
play(s,m,R)     makes a move, or changes nothing and returns false
cpu(s,lv,R)     what the computer does: lv 0 easy, 1 normal
Shut the box: up[k] = 1 while tile k+1 stands, one = 1 when one die may be used after 7 and higher are shut, q = 1 when the dice have been thrown. ['r',dice], ['c',tiles] */
var TS={};
TS.box=(function(){var CB={};
/* all sets of tiles up to N that make the sum v */
function combos(N,v){var k=N+'.'+v;if(CB[k])return CB[k];var o=[];(function go(a,from,left){if(!left){o.push(a);return}for(var i=from;i<=N&&i<=left;i++)go(a.concat([i]),i+1,left-i)})([],1,v);return CB[k]=o}
function sum(s){return s.D[0]+s.D[1]}
function rest(s){return s.up.reduce(function(t,u,i){return t+(u?i+1:0)},0)}
function fits(s,v){return combos(s.N,v).filter(function(a){return a.every(function(k){return s.up[k-1]})})}
function mayone(s){return s.one&&s.up.slice(6).every(function(u){return !u})}
function fresh(s){s.up=[];for(var i=0;i<s.N;i++)s.up.push(1);s.q=0}
function start(o,R){var s={n:o.n,N:o.N||9,one:o.one?1:0,rn:o.rn||1,rd:0,f:R(o.n),T:[],L:[],D:[6,6],ro:null,w:'',ph:'spel'};s.t=s.f;for(var i=0;i<o.n;i++){s.T.push(0);s.L.push(null)}fresh(s);return s}
function legal(s){if(s.ph!=='spel')return[];if(s.w)return[['n']];if(!s.q)return mayone(s)?[['r',2],['r',1]]:[['r',2]];return fits(s,sum(s)).map(function(a){return['c',a]})}
function play(s,m,R){if(!m||s.ph!=='spel')return false;var i,a;if(m[0]==='n'){if(!s.w)return false;i=rest(s);s.L[s.t]=i;s.T[s.t]+=i;s.w='';s.ro=null;s.t=(s.t+1)%s.n;if(s.t===s.f)s.rd++;if(s.rd>=s.rn){s.ph='slut';return true}fresh(s);return true}if(s.w)return false;
if(m[0]==='r'){if(s.q||m[1]!==2&&!(m[1]===1&&mayone(s)))return false;s.D=[1+R(6),m[1]>1?1+R(6):0];s.ro=m[1]>1?[0,1]:[0];s.q=1;if(!fits(s,sum(s)).length)s.w='x';return true}
if(m[0]!=='c'||!s.q||!Array.isArray(m[1]))return false;a=m[1].slice().sort(function(x,y){return x-y}).join();if(!fits(s,sum(s)).some(function(b){return b.join()===a}))return false;m[1].forEach(function(k){s.up[k-1]=0});s.q=0;s.ro=null;if(!rest(s))s.w='all';return true}
/* E[mask] = the sum that is left on average with best play */
var EV={};function table(N,one){var key=N+'.'+one;if(EV[key])return EV[key];var E=new Float64Array(1<<N),C=[],v,m,hi=((1<<N)-1)&~63;for(v=1;v<13;v++)C[v]=combos(N,v).map(function(a){return a.reduce(function(t,k){return t|1<<k-1},0)});
function best(m,v,r){var b=r;C[v].forEach(function(c){if((m&c)===c&&E[m^c]<b)b=E[m^c]});return b}
for(m=1;m<1<<N;m++){var r=0,i,s2=0,s1=0;for(i=0;i<N;i++)if(m>>i&1)r+=i+1;for(v=2;v<13;v++)s2+=(6-Math.abs(v-7))/36*best(m,v,r);if(one&&!(m&hi)){for(v=1;v<7;v++)s1+=best(m,v,r)/6;E[m]=Math.min(s1,s2)}else E[m]=s2;}
return EV[key]={E:E,best:best,sum:function(m){for(var i=0,r=0;i<N;i++)if(m>>i&1)r+=i+1;return r}}}
function mask(s){return s.up.reduce(function(t,u,i){return t|(u?1<<i:0)},0)}
function cpu(s,lv,R){var L=legal(s),k,b,m,o,v;if(L.length<2)return L[0];if(!lv)return s.q?L[R(L.length)]:L[0];k=table(s.N,s.one);m=mask(s);if(!s.q){o=k.sum(m);var a1=0,a2=0;for(v=1;v<7;v++)a1+=k.best(m,v,o)/6;for(v=2;v<13;v++)a2+=(6-Math.abs(v-7))/36*k.best(m,v,o);return a1<a2?L[1]:L[0]}
L.forEach(function(q){var x=m;q[1].forEach(function(t){x^=1<<t-1});if(!b||k.E[x]<b[0])b=[k.E[x],q]});return b[1]}
return{start:start,legal:legal,play:play,cpu:cpu,sum:sum,rest:rest,fits:fits,mayone:mayone,table:table,low:1}})();
