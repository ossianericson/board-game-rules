/* Ludo (Fia med knuff). No page access, tested in Node.
g = {n seats, b: [[steps of the four men] per seat], t whose turn, d the die or 0 before it is rolled, o: 1 = a 1 also brings a man out, w: 1 = two on a square block}
Steps: -1 in the nest, 0 the own start square, 0-39 round the board, 40-43 the own home row, 44 home.
A move is the number of a man, or -1 for bringing men out: one with a 1, two with a 6 when a 1 also counts, otherwise one */
var FIA=(function(){var HOME=44;
function start(n,o){var b=[],i;for(i=0;i<n;i++)b.push([-1,-1,-1,-1]);return{n:n,b:b,t:0,d:0,o:o&&o.six?0:1,w:o&&o.block?1:0}}
/* where a seat starts: two players sit opposite each other */
function corner(g,p){return g.n===2?2*p:p}
function sq(g,p,s){return s<0||s>39?-1:(10*corner(g,p)+s)%40}
function on(g,q,not){var o=[],p,i;for(p=0;p<g.n;p++)if(p!==not)for(i=0;i<4;i++)if(sq(g,p,g.b[p][i])===q)o.push([p,i]);return o}
function wall(g,q,me){var c={},r=false;on(g,q,me).forEach(function(x){c[x[0]]=(c[x[0]]||0)+1;if(c[x[0]]>1)r=true});return r}
function can(g,i,d){var a=g.b[g.t],s=a[i],e=s+d,k;if(s<0||s===HOME||e>HOME)return false;for(k=0;k<4;k++)if(k!==i&&a[k]>s&&a[k]<e&&a[k]<HOME)return false;/* no passing your own */if(g.w)for(k=s+1;k<=Math.min(e,39);k++)if(wall(g,sq(g,g.t,k),g.t))return false;return true}
function out(g){var a=g.b[g.t],n=a.filter(function(s){return s<0}).length;if(!n||!(g.d===6||g.o&&g.d===1))return 0;if(g.w&&wall(g,sq(g,g.t,0),g.t))return 0;return g.o&&g.d===6?Math.min(2,n):1}
/* men on the same square are the same move */
function legal(g){var o=[],a=g.b[g.t],i;if(!g.d||won(g)>=0)return o;if(out(g))o.push(-1);for(i=0;i<4;i++)if(a.indexOf(a[i])===i&&can(g,i,g.d))o.push(i);return o}
function won(g){for(var p=0;p<g.n;p++)if(g.b[p].every(function(s){return s===HOME}))return p;return -1}
function copy(g){return{n:g.n,b:g.b.map(function(a){return a.slice()}),t:g.t,d:g.d,o:g.o,w:g.w}}
/* a new position with .hit = the men sent home [seat, man], or null. A 6 gives the same player another roll */
function play(g,m){if(legal(g).indexOf(m)<0)return null;var h=copy(g),a=h.b[g.t],n,i,e;if(m<0){n=out(g);for(i=0;i<4&&n;i++)if(a[i]<0){a[i]=0;n--}e=0}else e=a[m]+=g.d;h.hit=e<40?on(h,sq(h,g.t,e),g.t):[];h.hit.forEach(function(x){h.b[x[0]][x[1]]=-1});return next(h)}
function next(h){if(h.d!==6&&won(h)<0)h.t=(h.t+1)%h.n;h.d=0;return h}
function pass(g){return g.d&&!legal(g).length?next(copy(g)):null}
/* how a seat stands: steps gone, less what is likely to be lost before the next turn */
function worth(g,p){var v=0,i,k,q,d,r,a=g.b[p];for(i=0;i<4;i++){if(a[i]<0)continue;v+=14+a[i]+(a[i]>39?8:0)+(a[i]===HOME?6:0);if(a[i]>39)continue;q=sq(g,p,a[i]);r=0;if(!(g.w&&a.filter(function(s){return s===a[i]}).length>1))for(k=0;k<g.n;k++)if(k!==p){g.b[k].forEach(function(s){if(s<0||s>39)return;d=(q-sq(g,k,s)+40)%40;if(d>0&&s+d<40){if(d<7)r+=.17;else if(d<13)r+=.03}});if(q===10*corner(g,k)%40&&g.b[k].indexOf(-1)>-1)r+=g.o?.33:.17}v-=Math.min(.9,r)*(14+a[i])*.9}return v}
function cpu(g,lv,R){var L=legal(g),b,o;if(L.length<2)return L[0];if(!lv){if(R(3))return L[R(L.length)];o=L.filter(function(m){return play(g,m).hit.length});return o.length?o[0]:L[R(L.length)]}
b=-1e9;o=[];L.forEach(function(m){var h=play(g,m),v=worth(h,g.t),p;for(p=0;p<g.n;p++)if(p!==g.t)v-=worth(h,p)*(g.n===2?.9:.45);if(v>b+1e-9){b=v;o=[m]}else if(v>b-1e-9)o.push(m)});return o[R(o.length)]}
return{HOME:HOME,start:start,sq:sq,corner:corner,legal:legal,play:play,pass:pass,won:won,out:out,cpu:cpu,worth:worth}})();
