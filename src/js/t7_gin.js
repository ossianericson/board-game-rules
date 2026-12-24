/* Gin rummy, two players. Moves: ['t'] take the top discard, ['n'] no thanks (only for the first card), ['d'] draw from the stock, ['s',card] discard, ['k',card] discard and knock.
sg = 'u' the first card is offered, 'd' draw, 's' discard. dn = card just drawn (hidden from the other), tk = card just taken from the pile (may not be thrown at once), pu = cards each took from the pile and still holds, which everyone has seen, hw = deals won, gl = goal (0 = one deal), ok = Oklahoma: the first card turned up sets the knock limit, kl = the limit in this deal, sum = totals with the bonuses when the game is over.
rv = result {k who knocked, r 'g' gin, 'k' knocked, 'u' undercut or 'v' void, M groups per player, D loose cards per player, L cards laid off, d loose points per player, w winner, p points} */
SP.gin=(function(){
function pt(c){return Math.min(10,c%13+1)}function sum(a){return a.reduce(function(x,c){return x+pt(c)},0)}
/* all groups of three or more in a hand, as lists of places */
function groups(h){var o=[],R=[],i,j,k,a,at={};for(i=0;i<13;i++)R.push([]);h.forEach(function(c,i){R[c%13].push(i);at[c]=i});R.forEach(function(a){if(a.length>2)o.push(a.slice(0,3));if(a.length===4){o.push(a.slice());o.push([a[0],a[1],a[3]],[a[0],a[2],a[3]],[a[1],a[2],a[3]])}});
for(k=0;k<4;k++)for(i=0;i<11;i++){a=[];for(j=i;j<13&&at[k*13+j]!=null;j++){a.push(at[k*13+j]);if(a.length>2)o.push(a.slice())}}return o.map(function(a){return a.reduce(function(m,x){return m|1<<x},0)})}
/* fewest loose points. each: called for every way of laying out the hand, returns its cost */
function lay(h,each){var G=groups(h),b=1e9,B=null,P=h.map(pt),all=sum(h);function pv(m){var s=0,i;for(i=0;m;i++,m>>=1)if(m&1)s+=P[i];return s}(function f(k,used,g,v){var c=each?each(used,g):v;if(c<b){b=c;B=g.slice()}for(;k<G.length;k++)if(!(G[k]&used)){g.push(G[k]);f(k+1,used|G[k],g,v-pv(G[k]));g.pop()}})(0,0,[],all);
var M=B.map(function(m){return h.filter(function(c,i){return m>>i&1})}),u=B.reduce(function(a,m){return a|m},0);return{d:b,M:M.map(order),D:h.filter(function(c,i){return !(u>>i&1)})}}
function order(a){return a.slice().sort(function(x,y){return x-y})}
function dead(h){return lay(h).d}
/* cards from a that can be laid off on the groups M */
function off(a,M){var L=[],G=M.map(function(g){return g.slice()}),go=true,i,j,c,g;a=a.slice();while(go){go=false;for(i=0;i<a.length&&!go;i++)for(j=0;j<G.length;j++){c=a[i];g=G[j];if(g[0]%13===g[1]%13?false:(c/13|0)===(g[0]/13|0)&&(c===g[0]-1||c===g[g.length-1]+1)){g.push(c);G[j]=order(g);L.push(c);a.splice(i,1);go=true;break}}}
G.forEach(function(g){if(g[0]%13===g[1]%13)a=a.filter(function(c){if(c%13===g[0]%13){L.push(c);return false}return true})});return{L:L,D:a}}
function start(o,R){var s={ver:1,n:2,lv:o.lv,gl:o.gl,ok:o.ok||0,gv:0,D:R(2),to:[0,0],hw:[0,0],sum:null};deal(s,R);return s}
function deal(s,R){var k=KO.deck(R),i;s.gv++;s.h=[[],[]];for(i=0;i<20;i++)s.h[(s.D+1+i)%2].push(k.pop());s.dc=[k.pop()];s.kl=s.ok?pt(s.dc[0]):10;s.st=k;s.pu=[[],[]];s.dn=-1;s.tk=-1;s.sg='u';s.of=0;s.rv=null;s.gp=null;s.la=[null,null];s.t=1-s.D;s.ph='spel'}
/* most loose points when knocking */
function lim(s){return s.kl||10}
function top(s){return s.dc[s.dc.length-1]}
function end(s,k,w,r,p,x){s.rv=x||{};s.rv.k=k;s.rv.r=r;s.rv.w=w;s.rv.p=p;s.gp=[0,0];if(w>=0){s.gp[w]=p;s.to[w]+=p;s.hw[w]++;s.D=w}s.t=-1;s.ph='klar';if(!s.gl&&w>=0||s.gl&&w>=0&&s.to[w]>=s.gl){s.ph='slut';s.sum=s.to.map(function(t,i){return t+(s.gl?20*s.hw[i]+(i===w?s.to[1-w]?100:200:0):0)})}}
function knock(s,i){var o=1-i,A=lay(s.h[i]),h=s.h[o],B,x,p;if(!A.d){B=lay(h);end(s,i,i,'g',B.d+20,{M:i?[B.M,A.M]:[A.M,B.M],D:i?[B.D,A.D]:[A.D,B.D],L:[],d:i?[B.d,0]:[0,B.d]});return}
/* the other lays out the hand so that as little as possible is left after laying off */
B=lay(h,function(used){return sum(off(h.filter(function(c,j){return !(used>>j&1)}),A.M).D)});x=off(B.D,A.M);p=B.d-A.d;end(s,i,p>0?i:o,p>0?'k':'u',p>0?p:10-p,{M:i?[B.M,A.M]:[A.M,B.M],D:i?[x.D,A.D]:[A.D,x.D],L:x.L,d:i?[B.d,A.d]:[A.d,B.d]})}
function play(s,m,R){var i=s.t,c=m[1],h;if(m[0]==='ny'){if(s.ph!=='klar')return false;deal(s,R);return true}if(s.ph!=='spel')return false;h=s.h[i];
if(m[0]==='t'){if(s.sg==='s'||s.of===2)return false;c=s.dc.pop();h.push(c);s.tk=c;s.dn=-1;s.pu[i].push(c);s.sg='s';s.la[i]=['t',c];return true}
if(m[0]==='n'){if(s.sg!=='u')return false;s.la[i]=['n'];s.t=1-i;if(++s.of===2)s.sg='d';return true}
if(m[0]==='d'){if(s.sg!=='d')return false;c=s.st.pop();h.push(c);s.dn=c;s.tk=-1;s.of=0;s.sg='s';s.la[i]=['d'];return true}
if(m[0]!=='s'&&m[0]!=='k'||s.sg!=='s'||h.indexOf(c)<0||c===s.tk)return false;if(m[0]==='k'&&dead(h.filter(function(x){return x!==c}))>lim(s))return false;
KO.rm(h,c);KO.rm(s.pu[i],c);s.dc.push(c);s.la[i]=[s.la[i]&&s.la[i][0]==='t'?'ts':'ds',c,s.la[i]&&s.la[i][1]];s.dn=s.tk=-1;s.of=0;if(m[0]==='k'){knock(s,i);return true}if(s.st.length<3){end(s,-1,-1,'v',0);return true}s.t=1-i;s.sg='d';return true}
function legal(s){var o=[],h;if(s.ph==='klar')return[['ny']];if(s.ph!=='spel')return o;if(s.sg==='u')return[['t'],['n']];if(s.sg==='d')return s.of===2?[['d']]:[['t'],['d']];h=s.h[s.t];h.forEach(function(c){if(c===s.tk)return;o.push(['s',c]);if(dead(h.filter(function(x){return x!==c}))<=lim(s))o.push(['k',c])});return o}
function view(s,p){var v=KO.view(s,p);if(v.t!==p)v.dn=-1;return v}
/* loose points, less for cards that can still become something. gone = cards that are out */
function rate(h,gone){var A=lay(h),z=A.d,D=A.D;D.forEach(function(c){var b=0,k,q;h.forEach(function(x){if(x===c)return;if(x%13===c%13)b+=.13*open([0,1,2,3].map(function(k){return k*13+c%13}).filter(function(y){return h.indexOf(y)<0}));if((x/13|0)===(c/13|0)){k=Math.abs(x-c);q=Math.min(x,c);if(k===1)b+=.13*open([q%13>0?q-1:-1,q%13<11?q+2:-1]);else if(k===2)b+=.12*open([q+1])}});z-=pt(c)*Math.min(.6,b)});function open(a){return a.filter(function(y){return y>=0&&!gone[y]}).length}return z}
function cpu(v,lv,R){var me=v.t,h=v.h[me],o=1-me,gone={},cur,b,bv,t=top(v),L,n=v.st.length,K;v.dc.concat(v.pu[o]).forEach(function(c){gone[c]=1});
function bestdrop(h,no){var x=1e9,y=-1;h.forEach(function(c){if(c===no)return;var r=h.filter(function(q){return q!==c}),z=lv?rate(r,gone):dead(r)-pt(c)*.01;if(lv){/* do not feed the other player */v.pu[o].forEach(function(p){if(p%13===c%13)z+=2.2;if((p/13|0)===(c/13|0)&&Math.abs(p-c)<3)z+=1.8});if(!gone[c]&&c%13<12&&c%13>0)z+=.2}if(z<x){x=z;y=c}});return[y,x]}
if(v.sg!=='s'){if(v.of===2)return['d'];cur=lv?rate(h,gone):dead(h);b=bestdrop(h.concat(t),t);if(lv){bv=lay(h.concat(t));K=bv.D.indexOf(t)<0;return(K&&b[1]<cur-1)||b[1]<cur-7&&pt(t)<4?['t']:[v.sg==='u'?'n':'d']}return dead(h.concat(t).filter(function(c){return c!==b[0]}))<cur-pt(b[0])*.5&&lay(h.concat(t)).D.indexOf(t)<0?['t']:[v.sg==='u'?'n':'d']}
b=bestdrop(h,v.tk)[0];/* knock with the discard that leaves least */K=h.filter(function(c){return c!==v.tk}).map(function(c){return[dead(h.filter(function(x){return x!==c})),c]}).sort(function(a,b){return a[0]-b[0]||pt(b[1])-pt(a[1])})[0];
if(K[0]===0)return['k',K[1]];if(K[0]<=lim(v)&&(lv?K[0]<=(n>20?10:n>14?8:n>8?5:3):K[0]<6||R(3)===0))return['k',K[1]];return['s',b]}
function cards(s){return KO.flat(s.h).concat(s.st,s.dc)}
return{ver:1,start:start,legal:legal,play:play,view:view,cpu:cpu,cards:cards,lay:lay,dead:dead,off:off,pt:pt,sum:sum,lim:lim}})();
