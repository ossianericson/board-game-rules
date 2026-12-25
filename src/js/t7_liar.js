/* Liar's dice, 2 to 6 players, on the card table (SP). h = the dice of each player, 1-6. bd = [how many, of what, by whom] or null, hb = all bids of the round, wl = 1 when ones are wild, pa = 1 when a player who comes down to one die gets a round of its own (palifico), pq = 1 in such a round.
Moves: ['b',how many,of what], ['l'] = do not believe it, ['go'] = next round. rs = what the call showed: {by, of, n: how many there were, lo: who lost a die}. pl = place when out */
SP.liar=(function(){
function start(o,R){var s={ver:1,n:o.n,lv:o.lv,wl:o.wl?1:0,pa:o.pa?1:0,gv:0,fs:R(o.n),c:KO.fill(o.n,o.d||5),pl:KO.fill(o.n,0),was:KO.fill(o.n,0),pq:0,to:KO.fill(o.n,0),nr:0};round(s,R);return s}
function round(s,R){s.gv++;s.h=s.c.map(function(k){var a=[];while(k--)a.push(1+R(6));return a.sort()});s.bd=null;s.hb=[];s.rs=null;s.la=KO.fill(s.n,null);s.t=s.fs;s.ph='spel';s.sg='b'}
function total(s){return s.h.reduce(function(t,h){return t+h.length},0)}
function wild(s){return s.wl&&!s.pq}
/* may [q,f] follow the bid that stands? */
function ok(s,q,f){var b=s.bd,w=wild(s);if(q!==Math.floor(q)||f!==Math.floor(f)||q<1||f<1||f>6||q>total(s))return false;if(!b)return !(w&&f===1);if(s.pq)return f===b[1]&&q>b[0];if(!w)return q>b[0]||q===b[0]&&f>b[1];if(b[1]===1)return f===1?q>b[0]:q>=2*b[0]+1;return f===1?q>=Math.ceil(b[0]/2):q>b[0]||q===b[0]&&f>b[1]}
function count(s,f){var n=0,w=wild(s);s.h.forEach(function(h){h.forEach(function(x){if(x===f||w&&x===1)n++})});return n}
function legal(s){var o=[],q,f,T;if(s.ph!=='spel')return o;if(s.t<0)return[['go']];if(s.bd)o.push(['l']);T=total(s);for(q=1;q<=T;q++)for(f=1;f<7;f++)if(ok(s,q,f))o.push(['b',q,f]);return o}
function next(s,i){do{i=(i+1)%s.n}while(!s.c[i]);return i}
function play(s,m,R){if(!m||s.ph!=='spel')return false;if(m[0]==='go'){if(s.t!==-1)return false;round(s,R);return true}if(s.t<0)return false;if(m[0]==='b'){if(!ok(s,m[1],m[2]))return false;s.nr++;s.bd=[m[1],m[2],s.t];s.hb.push(s.bd);s.la[s.t]=['b',m[1],m[2]];s.t=next(s,s.t);return true}if(m[0]!=='l'||!s.bd)return false;
var n=count(s,s.bd[1]),lo=n>=s.bd[0]?s.t:s.bd[2],i,k;s.nr++;s.la[s.t]=['l'];s.rs={by:s.t,of:s.bd[2],n:n,lo:lo,w:wild(s)?1:0};s.c[lo]--;s.fs=lo;s.pq=0;s.sg='v';s.t=-1;k=s.c.filter(function(x){return x}).length;if(!s.c[lo]){s.pl[lo]=k+1;s.fs=next(s,lo)}else if(s.c[lo]===1&&!s.was[lo]&&s.pa&&k>2){s.was[lo]=1;s.pq=1}
if(k===1){for(i=0;i<s.n;i++)if(s.c[i])s.pl[i]=1;s.ph='slut'}return true}
function view(s,p){return s.sg==='v'?KO.cp(s):KO.view(s,p)}
/* chance that there are at least q of f, when k of my own count. Dice of somebody who has bid on f are thought to be f more often. out=1: how it looks to the others, who do not see my dice */
function chance(v,q,f,mine,hint,out){var w=wild(v),base=(w&&f!==1?2:1)/6,D=[1],i,j,k,p,E,a;for(i=0;i<v.n;i++){if(i===v.t&&!out)continue;p=base;if(hint)v.hb.forEach(function(b){if(b[2]===i)p+=b[1]===f?.2:-.02});if(i===v.t)p+=.2;p=Math.max(.05,Math.min(.8,p));for(j=0;j<v.h[i].length;j++){E=[];for(k=0;k<=D.length;k++)E.push((D[k]||0)*(1-p)+(k?D[k-1]*p:0));D=E}}a=0;for(k=Math.max(0,q-mine);k<D.length;k++)a+=D[k];return a}
function own(v,f){var w=wild(v);return v.h[v.t].filter(function(x){return x===f||w&&x===1}).length}
function cpu(v,lv,R){var L=legal(v),T=total(v),b=v.bd,best=null,bv=9,i,m,r,P,Q,c,g;if(L.length<2)return L[0];
if(!lv){if(b&&chance(v,b[0],b[1],own(v,b[1]),0)<.12+R(26)/100)return['l'];c=L.filter(function(m){return m[0]==='b'&&(!b||m[1]<=b[0]+1)});c.sort(function(x,y){return y[2]===x[2]?x[1]-y[1]:own(v,y[2])-own(v,x[2])+(R(100)-50)/60});return c.length?c[0]:['l']}
g=1/(v.c.filter(function(x){return x}).length-1);
/* r = how much this costs: a lost die is 1, that another one loses a die is worth g */
for(i=0;i<L.length;i++){m=L[i];if(m[0]==='l'){P=chance(v,b[0],b[1],own(v,b[1]),1);r=P-(1-P)*g}else{if(m[1]>T*.7+2)continue;P=chance(v,m[1],m[2],own(v,m[2]),1);Q=chance(v,m[1],m[2],0,1,1);c=Math.max(.03,Math.min(.97,1.3-1.45*Q));r=c*(1-P-P*g)+(1-c)*-.1}r+=R(100)/2500;if(r<bv){bv=r;best=m}}return best||L[0]}
return{ver:1,start:start,legal:legal,play:play,view:view,cpu:cpu,cards:function(){return[]},ok:ok,count:count,total:total,chance:chance,own:own,wild:wild,next:next}})();
