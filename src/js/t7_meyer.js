/* Meyer (Mia), 2 to 6 players, on the card table (SP). A throw is a number 0-20 in rising order, see RK. h[i] = the two dice that player i has seen under the cup, or []. cl = the claim that stands or -1, by = who made it. c = lives.
q: 'r' = first, must throw. 'v' = believe or not. 's' = has thrown and looked, must say something.
Moves: ['r'] throw, ['a',n] say n, ['l'] do not believe it, ['g'] give up when somebody has said Meyer, ['go'] next round. rs = {by, of, cl, n: what it was or -1, lo: who lost, k: how many lives}. lm = 1 when 31 is second best, eq = 1 when it is enough to say the same */
SP.meyer=(function(){
var RK=[],a,b;for(a=3;a<7;a++)for(b=1;b<a;b++)RK.push([a,b]);for(a=1;a<7;a++)RK.push([a,a]);RK.push([2,1]);
/* with lm, 31 moves up to just below Meyer */
var RL=RK.slice(1);RL.splice(19,0,RK[0]);
function list(s){return s.lm?RL:RK}
function val(s,d){var L=list(s),x=Math.max(d[0],d[1]),y=Math.min(d[0],d[1]),i;for(i=0;i<21;i++)if(L[i][0]===x&&L[i][1]===y)return i;return -1}
function odds(s,i){return list(s)[i][0]===list(s)[i][1]?1/36:1/18}
/* chance to throw at least v */
function atl(s,v){for(var t=0,i=Math.max(0,v);i<21;i++)t+=odds(s,i);return t}
function start(o,R){var s={ver:1,n:o.n,lv:o.lv,lm:o.lm?1:0,eq:o.eq?1:0,mx:o.k||6,gv:0,fs:R(o.n),c:KO.fill(o.n,o.k||6),pl:KO.fill(o.n,0),to:KO.fill(o.n,0),nr:0};round(s);return s}
function round(s){s.gv++;s.h=KO.fill(s.n,0).map(function(){return[]});s.cl=-1;s.by=-1;s.hc=[];s.rs=null;s.la=KO.fill(s.n,null);s.t=s.fs;s.q='r';s.ph='spel'}
function next(s,i){do{i=(i+1)%s.n}while(!s.c[i]);return i}
function low(s){return s.cl<0?0:s.eq?s.cl:s.cl+1}
function legal(s){var o=[],i;if(s.ph!=='spel')return o;if(s.t<0)return[['go']];if(s.q==='r')return[['r']];if(s.q==='v')return s.cl===20?[['l'],['g']]:[['l'],['r']];for(i=low(s);i<21;i++)o.push(['a',i]);return o}
function lose(s,i,k,r){r.lo=i;r.k=Math.min(k,s.c[i]);s.rs=r;s.c[i]-=r.k;var left=s.c.filter(function(x){return x}).length,j;if(!s.c[i])s.pl[i]=left+1;s.t=-1;/* the player after the one who lost begins */s.fs=next(s,i);if(left===1){for(j=0;j<s.n;j++)if(s.c[j])s.pl[j]=1;s.ph='slut'}}
function play(s,m,R){if(!m||s.ph!=='spel')return false;var i=s.t,n;if(m[0]==='go'){if(i!==-1)return false;round(s);return true}if(i<0)return false;
if(m[0]==='r'){if(s.q!=='r'&&!(s.q==='v'&&s.cl<20))return false;s.nr++;s.h=s.h.map(function(){return[]});s.h[i]=[1+R(6),1+R(6)];s.la[i]=['r'];s.q='s';return true}
if(m[0]==='a'){if(s.q!=='s'||m[1]!==Math.floor(m[1])||!(m[1]>=low(s)&&m[1]<21))return false;s.nr++;s.hc.push([i,m[1],s.cl]);s.cl=m[1];s.by=i;s.la[i]=['a',m[1]];s.t=next(s,i);s.q='v';return true}
if(s.q!=='v'||m[0]!=='l'&&!(m[0]==='g'&&s.cl===20))return false;s.nr++;s.la[i]=[m[0]];if(m[0]==='g'){lose(s,i,1,{by:i,of:s.by,cl:s.cl,n:-1});return true}n=val(s,s.h[s.by]);if(n>=s.cl)lose(s,i,s.cl===20?2:1,{by:i,of:s.by,cl:s.cl,n:n,ok:1});else lose(s,s.by,1,{by:i,of:s.by,cl:s.cl,n:n,ok:0});return true}
function view(s,p){return s.rs&&s.rs.n>=0?KO.cp(s):KO.view(s,p)}
/* chance that the claim is true: thrown honestly, against made up because the throw was too low */
function truth(s,v,o){var lo=o<0?0:s.eq?o:o+1,q=v-lo,t=odds(s,v)*.85+(atl(s,v)-odds(s,v))*.06,l=(1-atl(s,lo))*Math.pow(.72,q)*.32;if(v===20)l=(1-atl(s,lo))*.1+.01;return t/(t+l)}
function cpu(v,lv,R){var L=legal(v),me,lo,o,P,n,i,b,k,w;if(L.length<2)return L[0];
if(v.q==='v'){P=truth(v,v.cl,v.hc[v.hc.length-1][2]);if(v.cl===20){if(!lv)return R(2)?['l']:['g'];/* 2 lives or -1 for another */return P*2-(1-P)*.5<1?['l']:['g']}n=atl(v,low({cl:v.cl,eq:v.eq}));if(!lv)return R(100)<8+(1-n)*42?['l']:['r'];
/* to go on costs more the harder the claim is to beat */k=1/(v.c.filter(function(x){return x}).length-1);return P-(1-P)*k<(1-n)*.52-n*.2*k?['l']:['r']}
me=val(v,v.h[v.t]);lo=low(v);if(!lv){if(me>=lo)return['a',me];return['a',Math.min(20,lo+R(R(3)?2:7))]}
/* honest when it is enough, now and then a little more */if(me>=lo&&(R(12)||me>18))return['a',me];b=null;for(i=Math.max(lo,me<lo?0:me+1);i<Math.min(20,lo+9);i++){P=truth(v,i,v.cl);n=atl(v,i+1);w=P+(1-n)*.35-(i-lo)*.012+R(100)/330;if(b==null||w>b[0])b=[w,i]}return['a',b?b[1]:20]}
return{ver:1,start:start,legal:legal,play:play,view:view,cpu:cpu,cards:function(){return[]},val:val,list:list,low:low,atl:atl,next:next}})();
