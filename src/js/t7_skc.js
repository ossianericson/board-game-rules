/* Ship, captain and crew, in TS (t7_box.js). K = which dice are laid aside: 6, then 5, then 4, by themselves. r = rolls used. cg = 1 when all three are there. rn rounds. ['r'] roll the rest, ['s'] stop. w: 'e' the turn is over */
TS.skc=(function(){
function start(o,R){var s={n:o.n,rn:o.rn||5,rd:0,f:R(o.n),T:[],L:[],D:[6,5,4,3,2],K:[0,0,0,0,0],r:0,ro:null,w:'',ph:'spel'};s.t=s.f;for(var i=0;i<o.n;i++){s.T.push(0);s.L.push(null)}return s}
function has(s){return s.K.reduce(function(a,b){return a+b},0)}
function cargo(s){return has(s)<3||!s.r?0:s.D.reduce(function(t,x,i){return t+(s.K[i]?0:x)},0)}
function legal(s){if(s.ph!=='spel')return[];if(s.w)return[['n']];return cargo(s)?[['r'],['s']]:[['r']]}
function play(s,m,R){if(!m||s.ph!=='spel')return false;var i,v,k;if(m[0]==='n'||m[0]==='s'){if(m[0]==='n'?!s.w:s.w||!cargo(s))return false;v=cargo(s);s.L[s.t]=v;s.T[s.t]+=v;s.w='';s.ro=null;s.r=0;s.K=[0,0,0,0,0];s.t=(s.t+1)%s.n;if(s.t===s.f)s.rd++;if(s.rd>=s.rn)s.ph='slut';return true}
if(m[0]!=='r'||s.w)return false;s.ro=[];for(i=0;i<5;i++)if(!s.K[i]){s.D[i]=1+R(6);s.ro.push(i)}s.r++;for(v=6-has(s);v>3;v--){k=-1;for(i=0;i<5;i++)if(!s.K[i]&&s.D[i]===v)k=i;if(k<0)break;s.K[k]=1}if(s.r>2)s.w='e';return true}
/* what the last player in the last round needs, or 0 */
function need(s){if(s.rd!==s.rn-1||(s.t+1)%s.n!==s.f||s.n<2)return 0;for(var i=0,b=0;i<s.n;i++)if(i!==s.t)b=Math.max(b,s.T[i]);return b-s.T[s.t]+1}
/* two dice give 7 on average, 8.17 with two tries, stopping at 7 */
function cpu(s,lv,R){var c=cargo(s),q;if(s.w)return['n'];if(!c)return['r'];if(!lv)return R(2)?['s']:['r'];q=need(s);if(q>0&&q<13)return c>=q?['s']:['r'];return c>=(s.r===1?9:8)||c===7&&s.r===2?['s']:['r']}
return{start:start,legal:legal,play:play,cpu:cpu,cargo:cargo,has:has,need:need}})();
