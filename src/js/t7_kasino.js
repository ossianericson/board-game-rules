/* Swedish Kasino without building, 2 to 4 players. Move: ['p',card,[table cards]], an empty list leaves the card on the table.
tbl = cards on the table, cp = cards each has taken, tb = tabbar each, lt = who took last (-1 nobody), hv = 1 when the 2 of spades is 15 and the 10 of diamonds 16 in hand, gl = goal (0 = one deal), it = items counted at the end {s most spades, c most cards, a aces, d storan, l lillan, x sistan} */
SP.kasino=(function(){var S2=1,D10=35;
function start(o,R){var s={ver:1,n:o.n,lv:o.lv,gl:o.gl,hv:o.hv||0,gv:0,D:R(o.n),to:KO.fill(o.n,0)};deal(s,R);return s}
function deal(s,R){var n=s.n;s.gv++;s.D=(s.D+1)%n;s.st=KO.deck(R);s.h=KO.fill(n,function(){return[]});s.tbl=s.st.splice(0,4);s.cp=KO.fill(n,function(){return[]});s.tb=KO.fill(n,0);s.lt=-1;s.la=KO.fill(n,null);s.gp=s.it=null;s.t=(s.D+1)%n;s.nr=0;s.ph='spel';hand(s)}
function hand(s){for(var i=0;i<4*s.n;i++)s.h[(s.D+1+i)%s.n].push(s.st.pop())}
function vals(c){var r=c%13+1;return r===1?[1,14]:[r]}
function hvals(s,c){return s.hv&&c===S2?[15]:s.hv&&c===D10?[16]:vals(c)}
/* can the cards be split into groups that each make V? */
function split(a,V){if(!a.length)return true;var ok=false;(function f(i,sum,rest){if(ok)return;if(sum===V){if(split(rest.concat(a.slice(i)),V))ok=true;return}if(i>=a.length||sum>V)return;vals(a[i]).forEach(function(v){f(i+1,sum+v,rest)});if(i>0)f(i+1,sum,rest.concat(a[i]))})(0,0,[]);return ok}
function takes(s,c,a){return hvals(s,c).some(function(V){return split(a.slice().sort(function(x,y){return y%13-x%13}),V)})}
/* every group on the table that makes V */
function groups(t,V){var o=[];(function f(i,sum,g){if(sum===V){o.push(g);return}if(i>=t.length||o.length>400)return;vals(t[i]).forEach(function(v){if(sum+v<=V)f(i+1,sum+v,g.concat(t[i]))});f(i+1,sum,g)})(0,0,[]);return o}
/* captures with card c: single groups and groups together */
function caps(s,c,t,mx){var o=[],seen={};t=t||s.tbl;hvals(s,c).forEach(function(V){var G=groups(t,V);(function f(k,g){for(;k<G.length&&o.length<mx;k++){if(G[k].some(function(x){return g.indexOf(x)>-1}))continue;var u=g.concat(G[k]),key=u.slice().sort(function(a,b){return a-b}).join();if(!seen[key]){seen[key]=1;o.push(u);f(k+1,u)}}})(0,[])});return o}
function worth(c){return .11+((c/13|0)===0?.32:0)+(c%13===0?1:c===D10?2:c===S2?1:0)}
function count(s){var n=s.n,g=KO.fill(n,0),it={},A=s.cp.map(function(a){return a.length}),B=s.cp.map(function(a){return a.filter(function(c){return c<13}).length});function most(a){var m=Math.max.apply(null,a);return a.filter(function(x){return x===m}).length>1?-1:a.indexOf(m)}
it.c=most(A);it.s=most(B);it.d=s.cp.findIndex(function(a){return a.indexOf(D10)>-1});it.l=s.cp.findIndex(function(a){return a.indexOf(S2)>-1});it.x=s.lt;it.a=s.cp.map(function(a){return a.filter(function(c){return c%13===0}).length});it.nc=A;it.ns=B;
if(it.c>=0)g[it.c]++;if(it.s>=0)g[it.s]+=2;if(it.d>=0)g[it.d]+=2;if(it.l>=0)g[it.l]++;if(it.x>=0)g[it.x]++;s.it=it;return g.map(function(x,i){return x+it.a[i]+s.tb[i]})}
function play(s,m,R){var i=s.t,c=m[1],a=m[2],k,tab=0;if(m[0]==='ny'){if(s.ph!=='klar')return false;deal(s,R);return true}if(s.ph!=='spel'||m[0]!=='p'||s.h[i].indexOf(c)<0)return false;a=a||[];if(!Array.isArray(a))return false;for(k=0;k<a.length;k++)if(s.tbl.indexOf(a[k])<0||a.indexOf(a[k])!==k)return false;if(a.length&&!takes(s,c,a))return false;
KO.rm(s.h[i],c);s.nr++;if(a.length){a.forEach(function(x){KO.rm(s.tbl,x)});s.cp[i]=s.cp[i].concat(a,[c]);s.lt=i;if(!s.tbl.length){tab=1;s.tb[i]++}s.la[i]=['t',c,a.slice(),tab]}else{s.tbl.push(c);s.la[i]=['l',c]}
s.t=(i+1)%s.n;if(!s.h[s.t].length){if(s.st.length)hand(s);else{if(s.lt>=0){s.cp[s.lt]=s.cp[s.lt].concat(s.tbl);s.tbl=[]}s.gp=count(s);s.to=s.to.map(function(x,j){return x+s.gp[j]});s.t=-1;s.ph=s.gl&&Math.max.apply(null,s.to)<s.gl?'klar':'slut'}}return true}
function legal(s){var o=[];if(s.ph==='klar')return[['ny']];if(s.ph!=='spel')return o;s.h[s.t].forEach(function(c){o.push(['p',c,[]]);caps(s,c,null,60).forEach(function(a){o.push(['p',c,a])})});return o}
function val(a){return a.reduce(function(x,c){return x+worth(c)},0)}
/* what the next player is likely to take from a table: each value they may hold, times the best capture with it */
function risk(v,t,un,k){var g=0,r,c,b,n,u=un.length;if(!t.length)return 0;for(r=0;r<13;r++){c=un.filter(function(x){return x%13===r});if(!c.length)continue;n=1-Math.pow(1-c.length/u,k);b=0;caps(v,c[0]===S2&&c.length>1?c[1]:c[0],t,40).forEach(function(a){b=Math.max(b,val(a)+(a.length===t.length?1:0))});g+=n*b}return g/Math.max(1,Math.min(3,k))}
function cpu(v,lv,R){var L=legal(v),h=v.h[v.t],un,nx=(v.t+1)%v.n,seen={};if(!lv){if(R(4)===0)return KO.pick(L,R);return KO.best(L,function(m){return m[2].length?m[2].length+1:-worth(m[1])},R)}
h.concat(v.tbl,KO.flat(v.cp)).forEach(function(c){seen[c]=1});un=KO.D52.filter(function(c){return !seen[c]});L.forEach(function(m){m.z=m[2].length?val(m[2])+worth(m[1])+(m[2].length===v.tbl.length?1:0):-.25-worth(m[1])*.25});L.sort(function(a,b){return b.z-a.z});L=L.slice(0,28);
var last=!v.st.length&&v.h.every(function(x,i){return i===v.t||x.length<2});return KO.best(L,function(m){var t=v.tbl.filter(function(c){return m[2].indexOf(c)<0});if(!m[2].length)t.push(m[1]);return m.z+(last&&m[2].length?1+val(t):0)-(un.length&&v.h[nx].length?.75*risk(v,t,un,v.h[nx].length):0)},R).slice(0,3)}
function cards(s){return KO.flat(s.h.concat(s.cp)).concat(s.st,s.tbl)}
return{ver:1,start:start,legal:legal,play:play,view:KO.view,cpu:cpu,cards:cards,takes:takes,caps:caps,val:val}})();
