/* Plump. Moves: ['n',bid], ['p',[card]]. mx = cards in the first round, gv = round of 2*mx-1, nk = cards this round, bd = bids (-1 not yet), bt = bids left, tr1 = 1 when the round has trumps (the turned-up card up), gp = points of the round, st = cards not dealt */
SP.plump=(function(){
function start(o,R){var s={ver:1,n:o.n,lv:o.lv,mx:o.mx,tf:o.tf||0,gv:0,D:R(o.n),to:KO.fill(o.n,0)};deal(s,R);return s}
function size(s,g){return Math.abs(s.mx-g)+1}
function deal(s,R){var k=KO.deck(R),i,n=s.n;s.gv++;s.nk=size(s,s.gv);s.D=(s.D+1)%n;s.h=KO.fill(n,function(){return[]});for(i=0;i<n*s.nk;i++)s.h[(s.D+1+i)%n].push(k.pop());s.up=s.tf?k.pop():-1;s.st=k;s.la=KO.fill(n,null);s.bd=KO.fill(n,-1);s.bt=n;s.gp=null;KO.trick0(s,(s.D+1)%n,s.tf?s.up/13|0:-1);s.ph='spel'}
function sum(s){return s.bd.reduce(function(a,b){return a+Math.max(0,b)},0)}
function bidok(s,b){return b===Math.floor(b)&&b>=0&&b<=s.nk&&!(s.bt===1&&sum(s)+b===s.nk)}
function first(s,bd){var b=-1,k,i,w=0;for(k=1;k<=s.n;k++){i=(s.D+k)%s.n;if(bd[i]>b){b=bd[i];w=i}}return w}
function pts(b,t){return b!==t?0:b?10+b:5}
function lawful(s){return KO.follow(s.h[s.t],s.tr)}
function play(s,m,R){var i=s.t;if(m[0]==='ny'){if(s.ph!=='klar')return false;deal(s,R);return true}if(s.ph!=='spel')return false;
if(s.bt){if(m[0]!=='n'||!bidok(s,m[1]))return false;s.bd[i]=m[1];s.t=(i+1)%s.n;if(!--s.bt)s.ld=s.t=first(s,s.bd);return true}
if(m[0]==='go'){if(i!==-1)return false;KO.take(s);if(!s.h.some(function(h){return h.length})){s.gp=s.bd.map(function(b,j){return pts(b,s.tn[j])});s.to=s.to.map(function(x,j){return x+s.gp[j]});s.t=-1;s.ph=s.gv<2*s.mx-1?'klar':'slut'}return true}
if(i<0||m[0]!=='p'||!Array.isArray(m[1])||m[1].length!==1||lawful(s).indexOf(m[1][0])<0)return false;KO.lay(s,m[1][0]);return true}
function legal(s){var o=[],b;if(s.ph==='klar')return[['ny']];if(s.ph!=='spel')return o;if(s.bt){for(b=0;b<=s.nk;b++)if(bidok(s,b))o.push(['n',b]);return o}return s.t<0?[['go']]:lawful(s).map(function(c){return['p',[c]]})}
function rough(v){var h=v.h[v.t],e=0;h.forEach(function(c){var k=KO.hi(c),n=h.filter(function(x){return(x/13|0)===(c/13|0)}).length;e+=(c/13|0)===v.tp?k>10?.95:.45+k*.02:k===14?.95:k===13?.65:k===12?.35:k===11&&n<4?.15:0});return e*(v.nk<4?1.15:1)}
function cpu(v,lv,R){var me=v.t,seen=v.up>=0?[v.up]:[],L,o,b,k,i,H,bd,g,S,N,r,est,best;
if(v.bt){est=rough(v);L=legal(v).map(function(m){return m[1]});if(!lv)return['n',KO.best(L,function(b){return-Math.abs(b-est-(R(5)-2)*.2)},R)];
/* try the likely bids: how often do I hit them? */
L=L.filter(function(b){return Math.abs(b-est)<2.6}).slice(0,6);if(!L.length)L=[legal(v)[0][1]];S=KO.fill(L.length,0);N=Math.max(3,Math.round(KO.NS*.7));for(k=0;k<N;k++){H=KO.guess(v,R,null,seen);g=[];for(i=0;i<v.n;i++)g.push(v.bd[i]>=0?v.bd[i]:R(3)?Math.round(v.nk/v.n+(R(3)-1)*.7):Math.floor(v.nk/v.n));for(i=0;i<L.length;i++){bd=g.slice();bd[me]=L[i];r=first(v,bd);S[i]+=pts(L[i],KO.sim(H,[],r,r,v.tp,v.tn,null,{want:function(j,tn){return tn[j]<bd[j]?1:-1}},R).tn[me])}}best=0;for(i=1;i<L.length;i++)if(S[i]>S[best])best=i;return['n',L[best]]}
o={want:function(i,tn){return tn[i]<v.bd[i]?1:-1},seen:seen,slip:15,score:function(tn){var x=pts(v.bd[me],tn[me])*2-Math.abs(v.bd[me]-tn[me]);tn.forEach(function(t,i){if(i!==me)x-=pts(v.bd[i],t)*.3});return x}};L=lawful(v);return['p',[lv?KO.think(v,L,o,R):KO.easy(v,L,o,R)]]}
function cards(s){return KO.flat(s.h).concat(s.tr,s.pd,s.st,s.up>=0?[s.up]:[])}
return{ver:1,start:start,legal:legal,play:play,view:KO.view,cpu:cpu,cards:cards,lawful:lawful,bidok:bidok,sum:sum,pts:pts}})();
