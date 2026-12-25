/* Dominoes, 2 to 4 players. A tile is 0-27, DO.A and DO.B are its two numbers (A <= B).
Moves: ['p',[tile],side] side 0 = the left end, 1 = the right end, ['d'] draw one, ['x'] pass.
ln = the line from left to right [tile, left number, right number], dw = 1 when tiles are drawn from the stock (all but the last two), no = numbers that everyone knows a player has none of, ps = passes in a row, fs = who started the deal, gp = points of the deal, pp = pips left, gl = goal, 0 = one deal, first = the tile that started the line, ls = who laid the last tile, cu = why the deal ended: 'ut' or 'stopp' */
var DO=(function(){var A=[],B=[],i,j;for(i=0;i<7;i++)for(j=i;j<7;j++){A.push(i);B.push(j)}return{A:A,B:B,all:A.map(function(x,i){return i}),pips:function(h){return h.reduce(function(t,c){return t+A[c]+B[c]},0)},has:function(c,x){return A[c]===x||B[c]===x}}})();
SP.domino=(function(){var LEFT=2;
function start(o,R){var s={ver:1,n:o.n,lv:o.lv,dw:o.dw?1:0,gl:o.gl,gv:0,fs:R(o.n),to:KO.fill(o.n,0)};deal(s,R);return s}
function size(s){return s.n===2?7:s.dw?s.n===3?7:6:5}
function deal(s,R){var k=KO.mix(DO.all.slice(),R),z=size(s);s.gv++;if(s.gv>1)s.fs=(s.fs+1)%s.n;s.h=KO.fill(s.n,function(){return k.splice(0,z)});s.st=k;s.ln=[];s.first=null;s.ls=-1;s.ps=0;s.nr=0;s.no=KO.fill(s.n,function(){return[]});s.gp=null;s.pp=null;s.cu='';s.la=KO.fill(s.n,null);s.t=s.fs;s.ph='spel'}
function ends(s){var L=s.ln;return L.length?[L[0][1],L[L.length-1][2]]:null}
function sides(s,c){var e=ends(s);if(!e)return[1];return[0,1].filter(function(k){return DO.has(c,e[k])&&!(k===1&&e[0]===e[1])})}
function lawful(s){return s.h[s.t].filter(function(c){return sides(s,c).length})}
function stock(s){return s.dw?Math.max(0,s.st.length-LEFT):0}
function legal(s){var o=[];if(s.ph==='klar')return[['ny']];if(s.ph!=='spel')return o;s.h[s.t].forEach(function(c){sides(s,c).forEach(function(k){o.push(['p',[c],k])})});return o.length?o:[stock(s)?['d']:['x']]}
function play(s,m,R){if(!m)return false;if(m[0]==='ny'){if(s.ph!=='klar')return false;deal(s,R);return true}if(s.ph!=='spel')return false;
if(m[0]==='p'){if(!Array.isArray(m[1])||m[1].length!==1||s.h[s.t].indexOf(m[1][0])<0)return false;var e=ends(s);if(m[2]!==0&&m[2]!==1||e&&!DO.has(m[1][0],e[m[2]])||!e&&m[2]!==1)return false}else if(m[0]==='d'||m[0]==='x'){if(lawful(s).length||(m[0]==='d')!==(stock(s)>0))return false}else return false;ap(s,m,R);return true}
function ap(s,m,R){var i=s.t,c,e=ends(s),x;s.nr++;if(m[0]==='p'){c=m[1][0];KO.rm(s.h[i],c);s.ls=i;if(!e){s.ln.push([c,DO.A[c],DO.B[c]]);s.first=c}else{x=DO.A[c]===e[m[2]]?DO.B[c]:DO.A[c];if(m[2])s.ln.push([c,e[1],x]);else s.ln.unshift([c,x,e[0]])}s.la[i]=['p',c,s.la[i]&&s.la[i][0]==='d'?s.la[i][1]:0];s.ps=0;if(!s.h[i].length){over(s,'ut');return}}
else if(m[0]==='d'){/* what is drawn may bring numbers that were missing before */s.no[i]=e.slice();s.h[i].push(s.st.pop());s.la[i]=['d',s.la[i]&&s.la[i][0]==='d'?s.la[i][1]+1:1];return}
else{e.forEach(function(q){if(s.no[i].indexOf(q)<0)s.no[i].push(q)});s.la[i]=['x',s.la[i]&&s.la[i][0]==='d'?s.la[i][1]:0];if(++s.ps>=s.n){over(s,'stopp');return}}s.t=(i+1)%s.n;if(s.la[s.t]&&s.la[s.t][0]==='d')s.la[s.t]=null}
/* the lowest number of pips wins the others' pips less the own. Nobody scores when the lowest is shared */
function over(s,why){var p=s.h.map(DO.pips),m=Math.min.apply(null,p),w=p.indexOf(m);s.cu=why;s.pp=p;s.gp=KO.fill(s.n,0);if(p.lastIndexOf(m)===w)s.gp[w]=p.reduce(function(t,x){return t+x},0)-2*m;s.to=s.to.map(function(t,i){return t+s.gp[i]});s.t=-1;s.ph=!s.gl||s.to.some(function(t){return t>=s.gl})?'slut':'klar'}
/* a quick move for anybody: a double or a heavy tile, not always */
function fast(s,R){var L=legal(s),b,v=-1;if(L.length<2)return L[0];L.forEach(function(m){var c=m[1][0],q=DO.A[c]+DO.B[c]+(DO.A[c]===DO.B[c]?4:0)+R(7);if(q>v){v=q;b=m}});return b}
/* make a guess agree with the numbers everyone knows are missing */
function fix(s,me,R){s.h.forEach(function(h,i){if(i===me||!s.no[i].length)return;function bad(c){return s.no[i].some(function(x){return DO.has(c,x)})}h.forEach(function(c,k){if(!bad(c))return;var P=[],j;s.st.forEach(function(q,n){if(!bad(q))P.push([s.st,n])});for(j=0;j<s.n;j++)if(j!==i&&j!==me)s.h[j].forEach(function(q,n){if(!bad(q)&&!s.no[j].some(function(x){return DO.has(c,x)}))P.push([s.h[j],n])});if(P.length){var z=P[R(P.length)],y=z[0][z[1]];z[0][z[1]]=c;h[k]=y}})})}
function gain(s,i){if(!s.gp)return -DO.pips(s.h[i]);var w=s.gp.indexOf(Math.max.apply(null,s.gp));if(!s.gp[w])return 0;return w===i?s.gp[i]+(s.gl&&s.to[i]>=s.gl?15:0):-(s.gp[w]+(s.gl&&s.to[w]>=s.gl?15:0))/(s.n-1)-s.pp[i]*.3}
function cpu(v,lv,R){var L=legal(v);if(L.length<2||!lv)return L[R(L.length)];return KO.roll(SP.domino,v,L,R,{n:KO.NS,all:DO.all,fast:fast,fix:fix,stop:function(){return false},gain:gain})}
function view(s,p){return s.ph==='spel'?KO.view(s,p):KO.cp(s)}
function cards(s){return KO.flat(s.h).concat(s.st,s.ln.map(function(q){return q[0]}))}
return{ver:1,start:start,legal:legal,play:play,ap:ap,view:view,cpu:cpu,cards:cards,lawful:lawful,sides:sides,ends:ends,stock:stock}})();
