/* Threes, in TS (t7_box.js). K = dice that are kept, 1 for each. After every roll at least one has to be kept. q = 1 when the dice have been thrown. ['r'] roll, ['h',[0/1 ...]] keep these and roll the rest (the turn is over when none are left). A 3 counts 0 */
TS.threes=(function(){
function start(o,R){var s={n:o.n,rn:o.rn||5,rd:0,f:R(o.n),T:[],L:[],D:[3,3,3,3,3],K:[0,0,0,0,0],q:0,ro:null,w:'',ph:'spel'};s.t=s.f;for(var i=0;i<o.n;i++){s.T.push(0);s.L.push(null)}return s}
function pt(x){return x===3?0:x}
function sum(s){return s.D.reduce(function(t,x,i){return t+(s.K[i]?pt(x):0)},0)}
function legal(s){if(s.ph!=='spel')return[];if(s.w)return[['n']];if(!s.q)return[['r']];var o=[],m,i,a,ok;for(m=1;m<32;m++){a=[];ok=true;for(i=0;i<5;i++){a.push(m>>i&1);if(a[i]&&s.K[i])ok=false}if(ok)o.push(['h',a])}return o}
function roll(s,R){s.ro=[];for(var i=0;i<5;i++)if(!s.K[i]){s.D[i]=1+R(6);s.ro.push(i)}s.q=1}
function play(s,m,R){if(!m||s.ph!=='spel')return false;var i,v;if(m[0]==='n'){if(!s.w)return false;v=sum(s);s.L[s.t]=v;s.T[s.t]+=v;s.w='';s.ro=null;s.q=0;s.K=[0,0,0,0,0];s.t=(s.t+1)%s.n;if(s.t===s.f)s.rd++;if(s.rd>=s.rn)s.ph='slut';return true}if(s.w)return false;if(m[0]==='r'){if(s.q)return false;roll(s,R);return true}
if(m[0]!=='h'||!s.q||!Array.isArray(m[1])||m[1].length!==5||!m[1].some(function(x){return x})||m[1].some(function(x,i){return x!==0&&x!==1||x&&s.K[i]}))return false;s.K=s.K.map(function(k,i){return k||m[1][i]?1:0});s.ro=null;if(s.K.every(function(k){return k})){s.w='e';return true}roll(s,R);return true}
/* E[n] = what n dice give on average with best play: sort them and keep the lowest j */
var E=null;function table(){if(E)return E;E=[0];for(var n=1;n<6;n++){var t=0,c=Math.pow(6,n);for(var k=0;k<c;k++){var a=[],q=k,i,b=1e9,u=0;for(i=0;i<n;i++){a.push(pt(1+q%6));q=Math.floor(q/6)}a.sort();for(i=0;i<n;i++){u+=a[i];b=Math.min(b,u+(i<n-1?E[n-1-i]:0))}t+=b}E.push(t/c)}return E}
function cpu(s,lv,R){if(s.w)return['n'];if(!s.q)return['r'];var a=[],i,n,b=null,u=0,e=table(),h=[0,0,0,0,0],k;for(i=0;i<5;i++)if(!s.K[i])a.push(i);a.sort(function(x,y){return pt(s.D[x])-pt(s.D[y])});n=a.length;if(!lv){/* Easy keeps 1, 2 and 3, else the lowest, and sometimes one too many */a.forEach(function(i,j){if(!j||pt(s.D[i])<3||R(4)===0)h[i]=1});return['h',h]}
for(i=0;i<n;i++){u+=pt(s.D[a[i]]);k=u+e[n-1-i];if(!b||k<b[0]-1e-9)b=[k,i+1]}for(i=0;i<b[1];i++)h[a[i]]=1;return['h',h]}
return{start:start,legal:legal,play:play,cpu:cpu,sum:sum,pt:pt,table:table,low:1}})();
