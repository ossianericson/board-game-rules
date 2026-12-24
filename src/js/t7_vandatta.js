/* Vändåtta (Swedish crazy eights), rules as on pagat.com. Moves: ['p',[cards],suit after an eight or -1,said "lappen"], ['d'] draw, ['x'] pass.
su = suit to follow (chosen after an eight, otherwise that of the top card), dr = cards drawn this turn, pa = passes in a row without a card drawn, kv = suits (bits) a player has shown not to have, R = deals in the game, gv = this deal, D = dealer, gp = points in this deal, w = who went out (-1 nobody), lft = cards left, shown when the deal is over */
SP.vandatta=(function(){
function rk(c){return c%13}function su(c){return c/13|0}function top(s){return s.dc[s.dc.length-1]}
function pt(c){return rk(c)===7?10:rk(c)?1:5}
function start(o,R){var s={ver:1,n:o.n,lv:o.lv,R:o.r,gv:0,D:R(o.n),to:KO.fill(o.n,0)};deal(s,R);return s}
function deal(s,R){var k=KO.deck(R),i,j;s.gv++;s.D=(s.D+1)%s.n;s.h=KO.fill(s.n,function(){return[]});for(j=0;j<7;j++)for(i=0;i<s.n;i++)s.h[(s.D+1+i)%s.n].push(k.pop());
while(rk(k[k.length-1])===7){k.splice(R(k.length-1),0,k.pop())}s.dc=[k.pop()];s.st=k;s.su=su(top(s));s.la=KO.fill(s.n,null);s.kv=KO.fill(s.n,0);s.dr=0;s.pa=0;s.ag=0;s.w=-1;s.gp=s.lft=null;s.t=(s.D+1)%s.n;s.ph='spel';if(!rk(top(s)))for(i=0;i<s.n;i++)take(s,(s.t+i)%s.n,R)}
function take(s,i,R){if(!s.st.length){if(s.dc.length<2)return false;var t=s.dc.pop();s.st=KO.mix(s.dc,R);s.dc=[t]}s.h[i].push(s.st.pop());s.kv[i]=0;return true}
function candraw(s){return s.dr<3&&(s.st.length>0||s.dc.length>1)}
/* may this card be the first one played? left = cards in hand */
function fits(s,c,left){var r=rk(c),t=rk(top(s));if(r===7)return t!==7&&t!==0&&left>1;if(!r)return left>1&&t!==7&&(t===0||su(c)===s.su);return su(c)===s.su||t!==7&&r===t}
function ok(s,m){var h=s.h[s.t],c=m[1],i;if(!Array.isArray(c)||!c.length||!fits(s,c[0],h.length))return false;for(i=0;i<c.length;i++)if(h.indexOf(c[i])<0||c.indexOf(c[i])!==i||rk(c[i])!==rk(c[0]))return false;if(c.length>1&&(rk(c[0])===7||!rk(c[0])))return false;return rk(c[0])===7?m[2]>=0&&m[2]<4:true}
function next(s){s.t=(s.t+1)%s.n;s.dr=0;s.ag=0}
function over(s,w){s.w=w;s.lft=KO.cp(s.h);s.gp=s.h.map(function(h){return h.reduce(function(a,c){return a+pt(c)},0)});s.to=s.to.map(function(x,i){return x+s.gp[i]});s.t=-1;s.ph=s.gv<s.R?'klar':'slut'}
function play(s,m,R){var i=s.t,h=s.h[i],c,k,n;if(m[0]==='ny'){if(s.ph!=='klar')return false;deal(s,R);return true}if(s.ph!=='spel')return false;
if(m[0]==='d'){if(!candraw(s))return false;s.kv[i]|=1<<s.su;k=s.kv[i];take(s,i,R);s.kv[i]=0;s.dr++;s.pa=0;s.la[i]=['d',s.dr];return true}
if(m[0]==='x'){if(candraw(s))return false;s.la[i]=['x',s.dr];s.pa=s.dr?0:s.pa+1;s.kv[i]|=1<<s.su;if(s.pa>=s.n)over(s,-1);else next(s);return true}
if(m[0]!=='p'||!ok(s,m))return false;c=m[1];c.forEach(function(x){KO.rm(h,x);s.dc.push(x)});k=rk(c[0]);n=c.length;s.su=k===7?m[2]:su(c[n-1]);s.pa=0;s.la[i]=['p',c.slice(),k===7?m[2]:-1];
if(!h.length){over(s,i);return true}if(h.length===1){if(m[3])s.la[i].push(1);else{take(s,i,R)&&take(s,i,R)&&take(s,i,R);s.la[i].push(2)}}
if(!k){for(n=1;n<s.n;n++)take(s,(i+n)%s.n,R);s.dr=0;s.ag=1}else next(s);return true}
function legal(s){var o=[],h,g={};if(s.ph!=='spel')return s.ph==='klar'?[['ny']]:[];h=s.h[s.t];
h.forEach(function(c){var r=rk(c),a,x,n;if(!fits(s,c,h.length))return;if(r===7){for(x=0;x<4;x++)o.push(['p',[c],x,1]);return}o.push(['p',[c],-1,1]);if(!r)return;a=h.filter(function(y){return y!==c&&rk(y)===r});
/* every set that starts with c, and every choice of last card */
for(x=1;x<1<<a.length;x++){var q=a.filter(function(y,j){return x>>j&1});q.forEach(function(l){o.push(['p',[c].concat(q.filter(function(y){return y!==l}),[l]),-1,1])})}});
o.push(candraw(s)?['d']:['x']);return o}
function cpu(v,lv,R){var h=v.h[v.t],L=legal(v),P=L.filter(function(m){return m[0]==='p'}),m,nx=(v.t+1)%v.n,near=Math.min.apply(null,v.h.map(function(x,i){return i===v.t?99:x.length}));if(!P.length)return L[L.length-1];
if(!lv){m=KO.pick(P,R).slice();if(R(3)===0)m[1]=m[1].slice(0,1);if(!ok(v,m))m=P[0].slice();m[3]=R(5)?1:0;return m}
m=KO.best(P,function(m){var c=m[1],r=h.filter(function(x){return c.indexOf(x)<0}),k=rk(c[0]),s=k===7?m[2]:su(c[c.length-1]),n=r.filter(function(x){return rk(x)!==7&&rk(x)}),sp=r.length-n.length,q,z=0;if(!r.length)return 1e4;
if(!n.length)return-50;/* only eights and aces left cannot go out */
z+=c.reduce(function(a,x){return a+(near<3?pt(x)*1.5:1)},0)*4;
/* cards that fit next time, and pairs that go together */
z+=1.6*n.filter(function(x){return su(x)===s}).length/Math.sqrt(r.length);q={};n.forEach(function(x){q[rk(x)]=(q[rk(x)]||0)+1});for(k in q)z+=(q[k]-1)*2;k=rk(c[0]);
if(r.length===1&&su(r[0])===s)z+=9;if(k===7)z-=near<3||h.length<4?-3:7;if(!k)z+=near<3||h.length<6?6:3;if(!k&&!n.some(function(x){return su(x)===s}))z-=4;
if(v.kv[nx]>>s&1)z+=k?2.5:0;return z},R).slice();if(rk(m[1][0])===7&&h.length>4&&near>3&&candraw(v)&&v.dr<1&&R(2))return['d'];return m}
function cards(s){return KO.flat(s.h).concat(s.st,s.dc)}
return{ver:1,start:start,legal:legal,play:play,view:KO.view,cpu:cpu,cards:cards,fits:fits,candraw:candraw,rk:rk}})();
