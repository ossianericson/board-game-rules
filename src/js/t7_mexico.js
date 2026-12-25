/* Mexico, in TS (t7_box.js). T = lives. v[i] = the throw of each player this round (a number, higher is better, or null), mx = most rolls this round (3 until the first has stopped), r = rolls used, k = players in the round (a playoff has fewer), pay = lives at stake, p0 = 1 in a playoff. ['r'] roll, ['s'] stop. w: 'e' the turn is over, 'l' somebody has lost: lo = who */
TS.mexico=(function(){
function val(d){var a=Math.max(d[0],d[1]),b=Math.min(d[0],d[1]);return a===2&&b===1?1000:a===b?100+a:a*10+b}
function start(o,R){var s={n:o.n,mxl:o.k||5,T:[],L:[],D:[3,1],ro:null,w:'',ph:'spel',pl:[]};for(var i=0;i<o.n;i++){s.T.push(s.mxl);s.L.push(null);s.pl.push(0)}s.f=R(o.n);round(s);return s}
function alive(s){return s.T.map(function(x,i){return i}).filter(function(i){return s.T[i]>0})}
function round(s){s.k=alive(s);s.v=s.T.map(function(){return null});s.mx=3;s.pay=1;s.p0=0;s.lo=-1;s.t=s.f;s.r=0;s.ro=null;s.ld=1}
function legal(s){return s.ph!=='spel'?[]:s.w?[['n']]:s.r?[['r'],['s']]:[['r']]}
function nxt(s,i){do{i=(i+1)%s.n}while(s.k.indexOf(i)<0);return i}
/* the turn of player t is over with the dice on the table */
function done(s){var x=val(s.D),i,low,a;s.L[s.t]=x;s.v[s.t]=x;if(x===1000&&!s.p0)s.pay=2;/* the first to throw decides how many rolls the others get. With Mexico the next one decides */if(s.ld&&x!==1000){s.mx=s.r;s.ld=0}s.r=0;s.ro=null;i=nxt(s,s.t);if(s.v[i]==null){s.t=i;s.w='';return}
low=Math.min.apply(null,s.k.map(function(i){return s.v[i]}));a=s.k.filter(function(i){return s.v[i]===low});if(a.length>1){s.k=a;a.forEach(function(i){s.v[i]=null});s.p0=1;s.mx=1;s.ld=0;s.t=a[0];s.w='';return}s.lo=a[0];s.w='l'}
function play(s,m,R){if(!m||s.ph!=='spel')return false;var a;if(m[0]==='n'){if(!s.w)return false;if(s.w==='e'){done(s);return true}s.T[s.lo]=Math.max(0,s.T[s.lo]-s.pay);a=alive(s);if(!s.T[s.lo])s.pl[s.lo]=a.length+1;s.w='';if(a.length<2){s.pl[a[0]]=1;s.ph='slut';return true}s.f=s.lo;while(!s.T[s.f])s.f=(s.f+1)%s.n;round(s);return true}
if(s.w)return false;if(m[0]==='s'){if(!s.r)return false;done(s);return true}if(m[0]!=='r')return false;s.D=[1+R(6),1+R(6)];s.ro=[0,1];s.r++;if(s.r>=s.mx||val(s.D)===1000)s.w='e';return true}
var VS=[],PR=[];(function(){for(var a=1;a<7;a++)for(var b=1;b<=a;b++){VS.push(val([a,b]));PR.push(a===b?1/36:1/18)}})();
/* chance that one throw is lower than x */
function under(x){for(var i=0,t=0;i<21;i++)if(VS[i]<x)t+=PR[i];return t}
/* cpu: how likely x is to be the lowest, when m rolls each are left for those to come. Somebody who is lowest so far makes the others safe */
function risk(s,x,m){var i,b=9999,q=0,p,e;s.k.forEach(function(i){if(i!==s.t){if(s.v[i]!=null)b=Math.min(b,s.v[i]);else q++}});if(b<x)return 0;p=Math.pow(under(x),m);e=Math.pow(1-p,q);return b===x?.5*e:e}
function cpu(s,lv,R){if(s.w)return['n'];if(!s.r)return['r'];var x=val(s.D),l;if(!lv)return x>100||R(2)?['s']:['r'];l=s.mx-s.r;function best(k,m){/* the risk with k more rolls, m = what the others get */var t=0;for(var i=0;i<21;i++){var a=risk(s,VS[i],m);if(k>1&&VS[i]<1000)a=Math.min(a,best(k-1,m));t+=PR[i]*a}return t}
if(!s.ld)return risk(s,x,s.mx)<=best(l,s.mx)?['s']:['r'];/* the first one decides for the others too */var now=risk(s,x,s.r),t=0,i,a;for(i=0;i<21;i++){a=risk(s,VS[i],s.r+1);if(l>1&&a>0){var u=0;for(var j=0;j<21;j++)u+=PR[j]*risk(s,VS[j],s.r+2);a=Math.min(a,u)}t+=PR[i]*a}return now<=t?['s']:['r']}
return{start:start,legal:legal,play:play,cpu:cpu,val:val,alive:alive,under:under}})();
