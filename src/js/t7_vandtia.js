/* Vändtia. Moves: ['b',hand card,table card] swap before the start, ['k'] done swapping, ['p',[cards]] play equal cards, ['v',place] turn up a face-down card, ['t'] take the pile, ['c'] try the top card of the stock.
u = face-up cards on the table, d = face-down cards (hidden from everyone, -1 in the view), dc = the pile, ut = cards turned away, sw = players still swapping, lp = cards of the last play, tv = that play turned the pile, pl = place when out, sj = 7 is see-through, ch = one try from the stock allowed */
SP.vandtia=(function(){var hi=KO.hi;
function start(o,R){var n=o.n,k=KO.deck(R),i,j,s={ver:1,n:n,lv:o.lv,sj:o.sj||0,ch:o.ch||0,h:[],u:[],d:[]};s.D=R(n);for(i=0;i<n;i++){s.h.push([]);s.u.push([]);s.d.push([])}['d','u','h'].forEach(function(z){for(j=0;j<3;j++)for(i=0;i<n;i++)s[z][i].push(k.pop())});
s.st=k;s.dc=[];s.ut=[];s.sw=n;s.t=0;s.la=KO.fill(n,null);s.pl=KO.fill(n,0);s.lp=[];s.tv=0;s.nr=0;s.ph='spel';return s}
/* the card to beat, or -1 when anything goes */
function under(s){var i=s.dc.length-1;if(s.sj)while(i>=0&&hi(s.dc[i])===7)i--;return i<0||hi(s.dc[i])===2?-1:s.dc[i]}
function fits(s,c){var r=hi(c),t;if(r===2||r===10||s.sj&&r===7)return true;t=under(s);return t<0||r>=hi(t)}
function zone(s,i){return s.h[i].length?'h':s.u[i].length?'u':'d'}
function left(s){return s.pl.filter(function(x){return !x}).length}
function next(s,i){do{i=(i+1)%s.n}while(s.pl[i]);s.t=i}
/* after cards have been put on the pile */
function done(s,i,cs,act){var n=s.dc.length,k,r;s.lp=cs.slice();s.tv=0;s.nr++;while(s.h[i].length<3&&s.st.length)s.h[i].push(s.st.pop());r=hi(s.dc[n-1]);k=n;while(k>0&&hi(s.dc[k-1])===r)k--;if(r===10||n-k>3){s.ut=s.ut.concat(s.dc);s.dc=[];s.tv=1}s.la[i]=act.concat(s.tv);
if(!s.h[i].length&&!s.u[i].length&&!s.d[i].length){s.pl[i]=s.n-left(s)+1;if(left(s)===1){s.pl[s.pl.indexOf(0)]=s.n;s.t=-1;s.ph='slut';return true}next(s,i)}else if(!s.tv)next(s,i);return true}
function grab(s,i){s.h[i]=s.h[i].concat(s.dc);s.dc=[];s.lp=[];s.tv=0;s.nr++}
function play(s,m,R){var i=s.t,z,a,c,n;if(s.ph!=='spel'||!m||!m.length)return false;if(s.sw){if(m[0]==='k'){s.sw--;s.t=s.sw?i+1:(s.D+1)%s.n;return true}if(m[0]!=='b')return false;a=s.h[i].indexOf(m[1]);c=s.u[i].indexOf(m[2]);if(a<0||c<0)return false;s.h[i][a]=m[2];s.u[i][c]=m[1];return true}
z=zone(s,i);if(m[0]==='p'){a=m[1];if(z==='d'||!Array.isArray(a)||!a.length||!fits(s,a[0]))return false;for(n=0;n<a.length;n++)if(s[z][i].indexOf(a[n])<0||a.indexOf(a[n])!==n||hi(a[n])!==hi(a[0]))return false;a.forEach(function(x){KO.rm(s[z][i],x);s.dc.push(x)});return done(s,i,a,['p',a.slice()])}
if(m[0]==='v'){if(z!=='d'||!(m[1]>=0&&m[1]<s.d[i].length))return false;c=s.d[i].splice(m[1],1)[0];if(fits(s,c)){s.dc.push(c);return done(s,i,[c],['p',[c]])}n=s.dc.length;grab(s,i);s.h[i].push(c);s.la[i]=['m',c,n+1];next(s,i);return true}
if(m[0]==='t'){if(!s.dc.length||z==='d')return false;n=s.dc.length;grab(s,i);s.la[i]=['t',n];next(s,i);return true}
if(m[0]==='c'){if(!s.ch||!s.st.length||z!=='h'||canplay(s,i))return false;c=s.st.pop();if(fits(s,c)){s.dc.push(c);return done(s,i,[c],['c',c])}n=s.dc.length;grab(s,i);s.h[i].push(c);s.la[i]=['m',c,n+1];next(s,i);return true}return false}
function canplay(s,i){return s[zone(s,i)][i].some(function(c){return fits(s,c)})}
function legal(s){var o=[],i=s.t,z,a,g={},x;if(s.ph!=='spel')return o;if(s.sw){s.h[i].forEach(function(a){s.u[i].forEach(function(b){o.push(['b',a,b])})});o.push(['k']);return o}z=zone(s,i);if(z==='d')return s.d[i].map(function(c,j){return['v',j]});
a=s[z][i];a.forEach(function(c){(g[hi(c)]=g[hi(c)]||[]).push(c)});for(x in g)if(fits(s,g[x][0]))for(var b=1;b<1<<g[x].length;b++)o.push(['p',g[x].filter(function(c,j){return b>>j&1})]);if(s.dc.length)o.push(['t']);if(s.ch&&s.st.length&&z==='h'&&!canplay(s,i))o.push(['c']);return o}
/* how much a card is worth keeping for the end */
function worth(v,c){var r=hi(c);return r===10?20:r===2?18:r===7&&v.sj?16:r}
function cpu(v,lv,R){var i=v.t,L=legal(v),noise=Math.max(0,v.nr-50-15*v.n)*.15,P,m,h,a,b,nx,nz,top,dc=v.dc,low;if(v.sw){if(!lv)return['k'];h=v.h[i].slice().sort(function(x,y){return worth(v,y)-worth(v,x)});a=v.u[i].slice().sort(function(x,y){return worth(v,x)-worth(v,y)});return worth(v,h[0])>worth(v,a[0])?['b',h[0],a[0]]:['k']}
P=L.filter(function(m){return m[0]==='p'});if(!P.length){m=L.filter(function(m){return m[0]==='c'})[0];return m&&(lv||R(2))?m:L.filter(function(m){return m[0]!=='c'})[0]}
if(!lv){if(dc.length&&R(16)===0)return['t'];if(R(5)===0)return KO.pick(P,R);b=R(3);return KO.best(P,function(m){return-worth(v,m[1][0])*10+(b?m[1].length:-m[1].length)},R)}
nx=i;do{nx=(nx+1)%v.n}while(v.pl[nx]);nz=v.h[nx].length?null:v.u[nx].length?v.u[nx]:null;top=dc.length?hi(dc[dc.length-1]):0;low=v.st.length>0;
m=KO.best(P,function(m){var c=m[1][0],r=hi(c),k=m[1].length,own=v[zone(v,i)][i],z=-worth(v,c)*(low?1:.8),same=0,j=dc.length;while(j>0&&hi(dc[j-1])===r){same++;j--}
/* a set can go together, but good cards are kept while there is a stock */
z+=(k-1)*(low?r<10&&r>2?6:-6:10);if(r===10||same+k>3){z+=6+Math.min(12,dc.length*.8);if(r!==10)z+=8}
if(r===2&&own.length-k>0)z-=2;if(nz&&r>2&&r!==10&&!nz.some(function(x){var q=hi(x);return q===2||q===10||q>=r}))z+=9;
if(own.length===k&&!low&&!v.d[i].length&&(zone(v,i)==='u'||!v.u[i].length))z+=1e3;return z+(noise?R(1000)/1000*noise:0)},R);
/* a small pile early is worth taking instead of wasting a 2, 10 or ace */
if(low&&dc.length&&dc.length<3&&worth(v,m[1][0])>13&&v.h[i].length<6&&hi(m[1][0])!==14)return['t'];return m}
function view(s,p){var v=KO.view(s,p);v.d=s.d.map(function(x){return KO.fill(x.length,-1)});return v}
function cards(s){return KO.flat(s.h.concat(s.u,s.d)).concat(s.st,s.dc,s.ut)}
return{ver:1,start:start,legal:legal,play:play,view:view,cpu:cpu,cards:cards,fits:fits,zone:zone,under:under,canplay:canplay}})();
