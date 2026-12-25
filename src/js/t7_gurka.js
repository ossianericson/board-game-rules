/* Gurka, 3 to 6 players. Move: ['p',card]. A full trick stays on the table with t = -1 until ['go'].
tr = [[seat,card]...], sq = tricks played in the deal, pd = cards played earlier in the deal, lo = the lowest value each player can still have, as everyone has seen it (whoever cannot beat plays the lowest), pl = place when out (0 = still in), to = points, gl = limit, pv = 1 when only the card before has to be beaten, ac = 1 when nobody can beat an ace, fo = 1 when the game ends as soon as somebody is out, gp = points of the deal, wc = value that cost */
SP.gurka=(function(){var hi=KO.hi,N=6;
function start(o,R){var s={ver:1,n:o.n,lv:o.lv,gl:o.gl,pv:o.pv||0,ac:o.ac||0,fo:o.fo||0,gv:0,D:R(o.n),to:KO.fill(o.n,0),pl:KO.fill(o.n,0),nr:0};deal(s,R);return s}
function live(s){var a=[],i;for(i=0;i<s.n;i++)if(!s.pl[i])a.push(i);return a}
function next(s,i){do{i=(i+1)%s.n}while(s.pl[i]);return i}
function deal(s,R){var k=KO.deck(R),A=live(s);s.gv++;s.D=next(s,s.D);s.h=KO.fill(s.n,function(i){return s.pl[i]?[]:k.splice(0,N)});s.st=k;s.tr=[];s.sq=0;s.pd=[];s.lo=KO.fill(s.n,2);s.gp=null;s.wc=0;s.la=KO.fill(s.n,null);s.ld=s.t=next(s,s.D);s.ph='spel'}
/* the value that must be reached, 15 when nothing is good enough */
function need(s){var m=0,i;if(!s.tr.length)return 0;if(s.pv)m=hi(s.tr[s.tr.length-1][1]);else for(i=0;i<s.tr.length;i++)m=Math.max(m,hi(s.tr[i][1]));return s.ac&&m===14?15:m}
function low(h){return Math.min.apply(null,h.map(hi))}
function lawful(s){var h=s.h[s.t],n=need(s),l=low(h);return h.filter(function(c){return !n||hi(c)>=n||hi(c)===l})}
function best(tr){var b=0,i;for(i=1;i<tr.length;i++)if(hi(tr[i][1])>=hi(tr[b][1]))b=i;return b}
function play(s,m,R){if(!m)return false;if(m[0]==='ny'){if(s.ph!=='klar')return false;deal(s,R);return true}if(s.ph!=='spel')return false;if(m[0]==='go'){if(s.t!==-1)return false}else if(s.t<0||m[0]!=='p'||s.h[s.t].indexOf(m[1])<0||lawful(s).indexOf(m[1])<0)return false;ap(s,m,R);return true}
function ap(s,m,R){var i=s.t,c=m[1],n,A,w,x;if(m[0]==='go'){w=s.tr[best(s.tr)];s.pd=s.pd.concat(s.tr.map(function(q){return q[1]}));s.sq++;if(s.sq<N){s.tr=[];s.ld=s.t=w[0];return}
x=hi(w[1]);s.wc=x;s.gp=KO.fill(s.n,0);s.tr.forEach(function(q){if(hi(q[1])===x)s.gp[q[0]]=x});s.to=s.to.map(function(t,j){return t+s.gp[j]});over(s,R);return}
n=need(s);x=hi(c);KO.rm(s.h[i],c);s.tr.push([i,c]);s.la[i]=c;s.nr++;if(n&&x<n)s.lo[i]=Math.max(s.lo[i],x);s.t=s.tr.length===live(s).length?-1:next(s,i)}
function over(s,R){var A=live(s),O=A.filter(function(i){return s.to[i]>=s.gl}),B=A.filter(function(i){return s.to[i]<s.gl}),was=!s.pl[0];s.t=-1;if(O.length)
if(!B.length||s.fo)A.forEach(function(i){s.pl[i]=1+A.filter(function(j){return s.to[j]<s.to[i]}).length});else O.forEach(function(i){s.pl[i]=B.length+1});
if(!O.length||B.length>1&&!s.fo){s.ph='klar';/* when the person is out the deals go on by themselves */if(!was&&R)deal(s,R);return}if(B.length===1&&!s.fo)s.pl[B[0]]=1;s.ph='slut'}
function legal(s){return s.ph==='klar'?[['ny']]:s.ph!=='spel'?[]:s.t<0?[['go']]:lawful(s).map(function(c){return['p',c]})}
/* quick: get rid of high cards while they can win, and save a low one for the end */
function fast(s,R){var L=lawful(s),l=low(s.h[s.t]),A=L.filter(function(c){return hi(c)>l}).sort(function(a,b){return hi(a)-hi(b)});if(!A.length)return['p',L[0]];return['p',A[R(10)<5?0:R(3)?A.length-1:R(A.length)]]}
function fix(s,me,R){s.h.forEach(function(h,i){if(i===me||s.lo[i]<3)return;h.forEach(function(c,k){if(hi(c)>=s.lo[i])return;for(var t=0;t<25;t++){var j=R(s.st.length);if(hi(s.st[j])>=s.lo[i]){var x=s.st[j];s.st[j]=c;h[k]=x;return}}})})}
function gain(s,i){var g,o=0,k=0;if(!s.gp)return 0;function f(j){return s.gp[j]?s.gp[j]+(s.to[j]>=s.gl?12:0):0}for(g=0;g<s.n;g++)if(g!==i&&s.h[g]&&s.gp[g]!=null){o+=f(g);k++}return -f(i)+o/Math.max(1,k)}
function cpu(v,lv,R){var L=lawful(v),l,A,seen={};if(L.length<2)return['p',L[0]];if(!lv){if(R(4)===0)return['p',KO.pick(L,R)];l=low(v.h[v.t]);A=L.filter(function(c){return hi(c)>l}).sort(function(a,b){return hi(a)-hi(b)});return['p',A.length?A[v.tr.length?0:A.length-1]:L[0]]}
L=L.filter(function(c){if(seen[hi(c)])return false;return seen[hi(c)]=1}).map(function(c){return['p',c]});return KO.roll(SP.gurka,v,L,R,{n:KO.NS,all:KO.D52,fast:fast,fix:fix,stop:function(){return false},gain:gain})}
function cards(s){return KO.flat(s.h).concat(s.st,s.sq<N?s.tr.map(function(q){return q[1]}):[],s.pd)}
return{ver:1,start:start,legal:legal,play:play,ap:ap,view:KO.view,cpu:cpu,cards:cards,lawful:lawful,need:need,best:best,live:live,low:low}})();
