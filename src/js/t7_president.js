/* President, 3 to 6 players. Moves: ['p',[cards of the same rank]], ['x'] pass, ['g',[cards]] give cards back in the exchange, ['go'] when a trick on the table is over.
sg: 'x' exchange, 'p' play. tr = plays in the trick, [seat,cards], last on top. ps = passes since the last play, pl = place in this deal (0 = still in), tl = places in the deal before (null in the first), ex = the exchange {a from, b to, c cards up, d cards back}, only shown to those two, eq = 1 when an equal rank is enough, xc = 0 no exchange, 1 one card, 2 two cards and one, gl = number of deals */
SP.president=(function(){
/* 3 is lowest (0), 2 is highest (12) */
function vl(c){return(c%13+11)%13}
function start(o,R){var s={ver:1,n:o.n,lv:o.lv,gl:o.gl,eq:o.eq||0,xc:o.xc,gv:0,D:R(o.n),to:KO.fill(o.n,0),pl:null};deal(s,R);return s}
function hsort(h){return h.slice().sort(function(a,b){return vl(b)-vl(a)||a-b})}
function deal(s,R){var n=s.n,k=KO.deck(R),i;s.gv++;s.D=(s.D+1)%n;s.h=KO.fill(n,function(){return[]});k.forEach(function(c,i){s.h[(s.D+1+i)%n].push(c)});s.tl=s.pl;s.pl=KO.fill(n,0);s.tr=[];s.ps=0;s.pd=[];s.la=KO.fill(n,null);s.gp=null;s.nr=0;s.ex=[];s.sg='p';s.ph='spel';s.t=(s.D+1)%n;
if(s.tl){s.t=s.tl.indexOf(1);if(s.xc){swap(s,1,s.xc);if(n>3)swap(s,2,s.xc-1);s.sg=s.ex.length?'x':'p'}}}
/* the lowest give their best cards at once. The highest then choose what to give back */
function swap(s,p,k){if(!k)return;var b=s.tl.indexOf(p),a=s.tl.indexOf(s.n+1-p),c=hsort(s.h[a]).slice(0,k);c.forEach(function(x){KO.rm(s.h[a],x);s.h[b].push(x)});s.ex.push({a:a,b:b,c:c,d:[]})}
function giving(s){return s.ex.filter(function(e){return !e.d.length})[0]}
function live(s){return s.pl.filter(function(p){return !p}).length}
function next(s,i){do{i=(i+1)%s.n}while(s.pl[i]);return i}
function top(s){return s.tr[s.tr.length-1]}
function ok(s,a){var i,T=top(s);if(!a.length)return false;for(i=1;i<a.length;i++)if(vl(a[i])!==vl(a[0]))return false;return !T||a.length===T[1].length&&(vl(a[0])>vl(T[1][0])||s.eq===1&&vl(a[0])===vl(T[1][0]))}
function play(s,m,R){var h,a,k;if(!m)return false;if(m[0]==='ny'){if(s.ph!=='klar')return false;deal(s,R);return true}if(s.ph!=='spel')return false;if(m[0]==='go'){if(s.t!==-1)return false;ap(s,m);return true}if(s.t<0)return false;h=s.h[s.t];a=m[1];if(m[0]==='x'){if(s.sg!=='p'||!s.tr.length)return false}else{if(!Array.isArray(a))return false;for(k=0;k<a.length;k++)if(h.indexOf(a[k])<0||a.indexOf(a[k])!==k)return false;if(m[0]==='g'){if(s.sg!=='x'||a.length!==giving(s).c.length)return false}else if(m[0]!=='p'||s.sg!=='p'||!ok(s,a))return false}ap(s,m);return true}
function ap(s,m){var i=s.t,a=m[1],e,o;s.nr++;if(m[0]==='go'){o=top(s)[0];s.tr=[];s.ps=0;s.la=KO.fill(s.n,null);s.t=s.pl[o]?next(s,o):o;return}
if(m[0]==='g'){e=giving(s);a.forEach(function(c){KO.rm(s.h[i],c);s.h[e.a].push(c)});e.d=a.slice();e=giving(s);if(e)s.t=e.b;else{s.sg='p';s.t=s.tl.indexOf(1)}return}
if(m[0]==='x'){s.ps++;s.la[i]=['x']}else{a.forEach(function(c){KO.rm(s.h[i],c);s.pd.push(c)});s.tr.push([i,a.slice()]);s.ps=0;s.la[i]=['p',a.slice()];if(!s.h[i].length){s.pl[i]=s.n-live(s)+1;if(live(s)===1){s.pl[s.pl.indexOf(0)]=s.n;return over(s)}}}
o=top(s)[0];/* nobody can beat a 2 */if(!s.eq&&vl(top(s)[1][0])===12||s.ps>=live(s)-(s.pl[o]?0:1))s.t=-1;else{s.t=next(s,i);if(s.t===o)s.t=-1}}
function over(s){s.gp=s.pl.map(function(p){return s.n-p});s.to=s.to.map(function(x,i){return x+s.gp[i]});s.t=-1;s.ph=s.gv<s.gl?'klar':'slut'}
function ranks(h){var o=[],i;for(i=0;i<13;i++)o.push([]);h.forEach(function(c){o[vl(c)].push(c)});return o}
function legal(s){var o=[],h,k,T;if(s.ph==='klar')return[['ny']];if(s.ph!=='spel')return o;if(s.t<0)return[['go']];h=s.h[s.t];if(s.sg==='x'){k=giving(s).c.length;h.forEach(function(c,i){if(k===1)o.push(['g',[c]]);else h.slice(i+1).forEach(function(d){o.push(['g',[c,d]])})});return o}T=top(s);if(T)o.push(['x']);ranks(h).forEach(function(a){for(k=T?T[1].length:1;k<=(T?T[1].length:4)&&k<=a.length;k++)if(ok(s,a.slice(0,k)))o.push(['p',a.slice(0,k)])});return o}
function view(s,p){var v=KO.view(s,p);v.ex=v.ex.map(function(e){return e.a===p||e.b===p?e:{a:e.a,b:e.b,c:KO.fill(e.c.length,-1),d:KO.fill(e.d.length,-1)}});return v}
/* quick: lead the lowest rank with all its cards, beat as low as possible without splitting, save the best cards */
function fast(s,R){var h=s.h[s.t],r=ranks(h),T=top(s),i,k,b=null,n=0;if(!T){for(i=0;i<13;i++)if(r[i].length){n++;if(!b)b=r[i]}for(i=0;i<13;i++)if(n>1&&r[i].length&&i<11&&R(4)===0){b=r[i];break}return['p',b.slice()]}
k=T[1].length;for(i=vl(T[1][0])+(s.eq?0:1);i<13;i++){if(r[i].length<k)continue;if(r[i].length>k&&(i<11||r[i].length===k+1&&k>1)&&R(3)){b=b||null;continue}if(i>10&&h.length>4&&R(5)<3)return['x'];return['p',r[i].slice(0,k)]}return['x']}
/* cards to give back: low ones that stand alone */
function back(h,k){var r=ranks(h),o=[],i;for(i=0;i<9&&o.length<k;i++)if(r[i].length===1)o.push(r[i][0]);var z=hsort(h).reverse();for(i=0;o.length<k;i++)if(o.indexOf(z[i])<0)o.push(z[i]);return o}
function gain(s,i){return s.pl[i]?(s.n-s.pl[i])*3+(s.pl[i]===1?1:0):(s.n-1-s.pl.filter(function(p){return p}).length)*1.2-s.h[i].length*.2}
function cpu(v,lv,R){var L,h=v.h[v.t],k;if(v.sg==='x'){k=giving(v).c.length;return['g',lv?back(h,k):hsort(h).slice(-k)]}L=legal(v);if(L.length<2)return L[0];if(!lv){if(R(5)===0)return KO.pick(L,R);var T=top(v),P=L.filter(function(m){return m[0]==='p'});return P.length?KO.best(P,function(m){return -vl(m[1][0])+m[1].length*.3},R):['x']}
return KO.roll(SP.president,v,L,R,{n:Math.max(4,Math.round(KO.NS*.6)),all:KO.D52,fast:fast,stop:function(s,me){return s.pl[me]>0},gain:gain})}
function cards(s){return KO.flat(s.h).concat(s.pd)}
return{ver:1,start:start,legal:legal,play:play,ap:ap,view:view,cpu:cpu,cards:cards,vl:vl,ok:ok,top:top,ranks:ranks,giving:giving,hsort:hsort}})();
