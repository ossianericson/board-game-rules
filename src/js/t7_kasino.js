/* Swedish Kasino, 2 to 4 players, with builds as a choice. Move: ['p',card,[table cards]], an empty list leaves the card on the table.
With builds (bld:1): ['p',card,[loose cards],value of a build to take or 0] and ['b',card,[loose cards],value,value of the build that is raised or 0].
bd = builds on the table {v value, c cards, m 1 when it has several groups, o owner}, at most one for each value. tbl = loose cards on the table, cp = cards each has taken, tb = tabbar each, lt = who took last (-1 nobody), hv = 1 when the 2 of spades is 15 and the 10 of diamonds 16 in hand, gl = goal (0 = one deal), it = items counted at the end {s most spades, c most cards, a aces, d storan, l lillan, x sistan} */
SP.kasino=(function(){var S2=1,D10=35;
function start(o,R){var s={ver:1,n:o.n,lv:o.lv,gl:o.gl,hv:o.hv||0,bld:o.bld||0,bd:[],gv:0,D:R(o.n),to:KO.fill(o.n,0)};deal(s,R);return s}
function deal(s,R){var n=s.n;s.gv++;s.D=(s.D+1)%n;s.st=KO.deck(R);s.h=KO.fill(n,function(){return[]});s.tbl=s.st.splice(0,4);s.cp=KO.fill(n,function(){return[]});s.tb=KO.fill(n,0);s.lt=-1;s.bd=[];s.la=KO.fill(n,null);s.gp=s.it=null;s.t=(s.D+1)%n;s.nr=0;s.ph='spel';hand(s)}
function hand(s){for(var i=0;i<4*s.n;i++)s.h[(s.D+1+i)%s.n].push(s.st.pop())}
function vals(c){var r=c%13+1;return r===1?[1,14]:[r]}
function hvals(s,c){return s.hv&&c===S2?[15]:s.hv&&c===D10?[16]:vals(c)}
/* can the cards be split into groups that each make V? */
function split(a,V){if(!a.length)return true;var ok=false;(function f(i,sum,rest){if(ok)return;if(sum===V){if(split(rest.concat(a.slice(i)),V))ok=true;return}if(i>=a.length||sum>V)return;vals(a[i]).forEach(function(v){f(i+1,sum+v,rest)});if(i>0)f(i+1,sum,rest.concat(a[i]))})(0,0,[]);return ok}
function takes(s,c,a,b){return hvals(s,c).some(function(V){return(!b||V===b)&&split(down(a),V)})}
function down(a){return a.slice().sort(function(x,y){return y%13-x%13})}
function at(s,V){return(s.bd||[]).filter(function(b){return b.v===V})[0]}
/* does seat i have another card than c that takes V? */
function holds(s,i,V,c){return s.h[i].some(function(x){return x!==c&&hvals(s,x).indexOf(V)>-1})}
function own(s,i){return(s.bd||[]).filter(function(b){return b.o===i})}
/* may the player in turn make the move? '' yes, 'sum' it does not add up, 'hold' no card left that takes the build, 'keep' the card is needed for their own build, 'own' the owner of a build may not leave a card */
function why(s,m){var i=s.t,c=m[1],a=m[2]||[],V=m[3]||0,k=m[4]||0,b,x;if(m[0]==='p'){if(!a.length&&!V)return own(s,i).length?'own':'';if(V&&!at(s,V)||!takes(s,c,a,V))return 'sum'}
else{if(!s.bld||!(V>1&&V<15)||V%1)return 'sum';b=at(s,k||V);if(k){if(!b||b.m||b.o===i||a.length||vals(c).every(function(x){return k+x!==V}))return 'sum'}else if(!b&&!a.length||!split(down(a.concat(c)),V))return 'sum';if(!holds(s,i,V,c))return 'hold'}
return own(s,i).some(function(b){return !(m[0]==='p'&&b.v===V)&&!holds(s,i,b.v,c)})?'keep':''}
/* every group on the table that makes V */
function groups(t,V){var o=[];(function f(i,sum,g){if(sum===V){o.push(g);return}if(i>=t.length||o.length>400)return;vals(t[i]).forEach(function(v){if(sum+v<=V)f(i+1,sum+v,g.concat(t[i]))});f(i+1,sum,g)})(0,0,[]);return o}
/* captures with card c: single groups and groups together */
function caps(s,c,t,mx){var o=[],seen={};t=t||s.tbl;hvals(s,c).forEach(function(V){var G=groups(t,V);(function f(k,g){for(;k<G.length&&o.length<mx;k++){if(G[k].some(function(x){return g.indexOf(x)>-1}))continue;var u=g.concat(G[k]),key=u.slice().sort(function(a,b){return a-b}).join();if(!seen[key]){seen[key]=1;o.push(u);f(k+1,u)}}})(0,[])});return o}
/* captures that take a build: [loose cards, value] */
function capb(s,c,mx){var o=[];if(s.bld)hvals(s,c).forEach(function(V){if(!at(s,V))return;o.push([[],V]);caps(s,c,null,mx).forEach(function(a){if(split(down(a),V))o.push([a,V])})});return o}
/* builds with card c: one group with c in it, with or without all other groups of the same value, and raised builds */
function blds(s,c){var o=[],seen={};function add(m){var k=m.slice(2).join('/');if(!seen[k]&&!why(s,m)){seen[k]=1;o.push(m)}}
for(var V=2;V<15;V++)if(holds(s,s.t,V,c))vals(c).forEach(function(x){if(x>V)return;(x===V?[[]]:groups(s.tbl,V-x).slice(0,12)).forEach(function(g){var u=g.slice();add(['b',c,g.slice().sort(num),V,0]);groups(s.tbl,V).forEach(function(q){if(!q.some(function(y){return u.indexOf(y)>-1}))u=u.concat(q)});add(['b',c,u.sort(num),V,0])});s.bd.forEach(function(b){if(b.v+x===V)add(['b',c,[],V,b.v])})});return o}
function num(a,b){return a-b}
function worth(c){return .11+((c/13|0)===0?.32:0)+(c%13===0?1:c===D10?2:c===S2?1:0)}
function count(s){var n=s.n,g=KO.fill(n,0),it={},A=s.cp.map(function(a){return a.length}),B=s.cp.map(function(a){return a.filter(function(c){return c<13}).length});function most(a){var m=Math.max.apply(null,a);return a.filter(function(x){return x===m}).length>1?-1:a.indexOf(m)}
it.c=most(A);it.s=most(B);it.d=s.cp.findIndex(function(a){return a.indexOf(D10)>-1});it.l=s.cp.findIndex(function(a){return a.indexOf(S2)>-1});it.x=s.lt;it.a=s.cp.map(function(a){return a.filter(function(c){return c%13===0}).length});it.nc=A;it.ns=B;
if(it.c>=0)g[it.c]++;if(it.s>=0)g[it.s]+=2;if(it.d>=0)g[it.d]+=2;if(it.l>=0)g[it.l]++;if(it.x>=0)g[it.x]++;s.it=it;return g.map(function(x,i){return x+it.a[i]+s.tb[i]})}
function play(s,m,R){var i=s.t,c=m[1],a=m[2],k,b,tab=0;if(m[0]==='ny'){if(s.ph!=='klar')return false;deal(s,R);return true}if(s.ph!=='spel'||m[0]!=='p'&&m[0]!=='b'||s.h[i].indexOf(c)<0)return false;a=a||[];if(!Array.isArray(a))return false;for(k=0;k<a.length;k++)if(s.tbl.indexOf(a[k])<0||a.indexOf(a[k])!==k)return false;if(why(s,m))return false;
KO.rm(s.h[i],c);s.nr++;a.forEach(function(x){KO.rm(s.tbl,x)});if(m[0]==='b'){k=a.concat(c);s.la[i]=['b',c,k,m[3]];if(m[4]){b=at(s,m[4]);KO.rm(s.bd,b);k=b.c.concat(k)}b=at(s,m[3]);if(b){b.c=b.c.concat(k);b.m=1;b.o=i}else s.bd.push({v:m[3],c:k,m:m[4]||[0,1,2,3,4].some(function(x){return x<=k.filter(function(y){return y%13===0}).length&&k.reduce(function(t,y){return t+y%13+1},13*x)===m[3]})?0:1,o:i})}
else if(a.length||m[3]){if(m[3]){b=at(s,m[3]);KO.rm(s.bd,b);a=a.concat(b.c)}s.cp[i]=s.cp[i].concat(a,[c]);s.lt=i;if(!s.tbl.length&&!(s.bd||[]).length){tab=1;s.tb[i]++}s.la[i]=['t',c,a.slice(),tab]}else{s.tbl.push(c);s.la[i]=['l',c]}
s.t=(i+1)%s.n;if(!s.h[s.t].length){if(s.st.length)hand(s);else{if(s.lt>=0){s.cp[s.lt]=s.cp[s.lt].concat(s.tbl);s.tbl=[]}s.gp=count(s);s.to=s.to.map(function(x,j){return x+s.gp[j]});s.t=-1;s.ph=s.gl&&Math.max.apply(null,s.to)<s.gl?'klar':'slut'}}return true}
function legal(s){var o=[];if(s.ph==='klar')return[['ny']];if(s.ph!=='spel')return o;s.h[s.t].forEach(function(c){o.push(['p',c,[]]);caps(s,c,null,60).forEach(function(a){o.push(['p',c,a])});if(s.bld){capb(s,c,60).forEach(function(q){o.push(['p',c,q[0],q[1]])});o=o.concat(blds(s,c))}});return s.bld?o.filter(function(m){return !why(s,m)}):o}
function val(a){return a.reduce(function(x,c){return x+worth(c)},0)}
/* what the next player is likely to take from a table: each value they may hold, times the best capture with it */
function risk(v,t,un,k){var g=0,r,c,b,n,u=un.length;if(!t.length)return 0;for(r=0;r<13;r++){c=un.filter(function(x){return x%13===r});if(!c.length)continue;n=1-Math.pow(1-c.length/u,k);b=0;caps(v,c[0]===S2&&c.length>1?c[1]:c[0],t,40).forEach(function(a){b=Math.max(b,val(a)+(a.length===t.length?1:0))});g+=n*b}return g/Math.max(1,Math.min(3,k))}
/* the builds after a move: mine may be taken by others, theirs are lost most of the time. un = cards not seen */
function later(v,m,un){var i=v.t,B=v.bd.filter(function(b){return b.v!==(m[0]==='b'?m[4]:m[3])||m[0]==='b'&&b.v===m[3]}).map(function(b){return{v:b.v,c:b.c,o:b.o}}),x,q=v.n>2?.4:.75,k=0;if(m[0]==='b'){x=B.filter(function(b){return b.v===m[3]})[0];if(!x)B.push(x={v:m[3],c:[]});x.c=x.c.concat(m[2],m[1],m[4]?at(v,m[4]).c:[]);x.o=i}
v.h.forEach(function(h,j){if(j!==i)k+=h.length});return B.reduce(function(t,b){var w=val(b.c)+.2,n=un.filter(function(c){return hvals(v,c).indexOf(b.v)>-1}).length,p=un.length?.85*(1-Math.pow(1-n/un.length,k)):0;return t+(b.o===i?(1-p)*w-p*q*w:-q*w)},0)}
function cpu(v,lv,R){var L=legal(v),h=v.h[v.t],un,nx=(v.t+1)%v.n,seen={},B;function got(m){return m[2].concat(m[0]==='p'&&m[3]?at(v,m[3]).c:[])}if(!lv){if(R(4)===0)return KO.pick(L,R);if(v.bld&&R(3)){B=L.filter(function(m){return m[0]==='p'});if(B.length)L=B}return KO.best(L,function(m){return m[0]==='b'?.5:got(m).length?got(m).length+1:-worth(m[1])},R)}
h.concat(v.tbl,KO.flat(v.cp),KO.flat((v.bd||[]).map(function(b){return b.c}))).forEach(function(c){seen[c]=1});un=KO.D52.filter(function(c){return !seen[c]});L.forEach(function(m){var g=got(m);m.z=m[0]==='b'?val(m[2])*.01:g.length?val(g)+worth(m[1])+(m[2].length===v.tbl.length&&(!v.bld||v.bd.length===(m[3]?1:0))?1:0):-.25-worth(m[1])*.25});L.sort(function(a,b){return b.z-a.z});if(v.bld)L=L.filter(function(m){return m[0]==='p'}).slice(0,22).concat(L.filter(function(m){return m[0]==='b'}).slice(0,16));else L=L.slice(0,28);
var last=!v.st.length&&v.h.every(function(x,i){return i===v.t||x.length<2});return KO.best(L,function(m){var t=v.tbl.filter(function(c){return m[2].indexOf(c)<0});if(m[0]==='p'&&!m[2].length&&!m[3])t.push(m[1]);return m.z+(v.bld?later(v,m,un):0)+(last&&m[0]==='p'&&(m[2].length||m[3])?1+val(t):0)-(un.length&&v.h[nx].length?.75*risk(v,t,un,v.h[nx].length):0)},R).slice()}
function cards(s){return KO.flat(s.h.concat(s.cp)).concat(s.st,s.tbl,KO.flat((s.bd||[]).map(function(b){return b.c})))}
return{ver:1,start:start,legal:legal,play:play,view:KO.view,cpu:cpu,cards:cards,takes:takes,caps:caps,capb:capb,val:val,why:why,at:at,own:own}})();
