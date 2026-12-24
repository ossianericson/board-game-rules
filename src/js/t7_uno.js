/* Uno, official rules (108 cards). A card is 0-107: color*25 + place for the four colors, 100-103 wild, 104-107 wild +4. unv = 0-9, 10 skip, 11 reverse, 12 +2, 13 wild, 14 wild +4.
Moves: ['p',[card],color after a wild or -1,said "Uno",seat to swap hands with after a 7 when sev], ['d'] draw, ['x'] keep the drawn card or pass, ['a'] take the cards, ['c'] challenge a wild +4, ['f',color] name the color when the first card is a wild.
co = color to follow (-1 not named yet), di = direction 1 or -1, dn = card just drawn that may be played (-1 none), w4 = seat whose +4 waits for an answer (-1 none), pc = color before it, hit = cards waiting when +2 is stacked, sh = hand shown in a challenge, gl = points to win (0 = one round), stk, til and sev (7-0) = house rules, sm = hands that just moved: [who, with whom] after a 7, [who] after a 0 */
SP.uno=(function(){
function val(c){if(c>103)return 14;if(c>99)return 13;c%=25;return c<19?c?(c-1)%9+1:0:c<21?10:c<23?11:12}function col(c){return c>99?-1:c/25|0}function top(s){return s.dc[s.dc.length-1]}
function pt(c){var v=val(c);return v<10?v:v<13?20:50}
function start(o,R){var s={ver:1,n:o.n,lv:o.lv,gl:o.gl,stk:o.stk||0,til:o.til||0,sev:o.sev||0,sm:null,gv:0,D:R(o.n),to:KO.fill(o.n,0)};deal(s,R);return s}
function deal(s,R){var k=KO.mix(KO.fill(108,function(i){return i}),R),i,j,v;s.gv++;s.D=(s.D+1)%s.n;s.h=KO.fill(s.n,function(){return[]});for(j=0;j<7;j++)for(i=0;i<s.n;i++)s.h[(s.D+1+i)%s.n].push(k.pop());
while(val(k[k.length-1])===14)k.splice(R(k.length-1),0,k.pop());s.dc=[k.pop()];s.st=k;s.la=KO.fill(s.n,null);s.kv=KO.fill(s.n,0);s.di=1;s.dn=-1;s.w4=-1;s.pc=-1;s.hit=0;s.sh=null;s.sm=null;s.pa=0;s.w=-1;s.gp=s.lft=null;s.ph='spel';s.co=col(top(s));s.t=(s.D+1)%s.n;v=val(top(s));
if(v===12){if(s.stk)s.hit=2;else{give(s,s.t,2,R);s.la[s.t]=['t',2];s.t=nx(s,s.t)}}else if(v===11){s.di=-1;s.t=s.D}else if(v===10){s.la[s.t]=['s'];s.t=nx(s,s.t)}}
function nx(s,i){return(i+s.di+s.n)%s.n}
function take(s,i,R){if(!s.st.length){if(s.dc.length<2)return -1;var t=s.dc.pop();s.st=KO.mix(s.dc,R);s.dc=[t]}var c=s.st.pop();s.h[i].push(c);s.kv[i]=0;return c}
function give(s,i,n,R){var k=0;while(k<n&&take(s,i,R)>=0)k++;return k}
function fits(s,c){if(s.hit)return val(c)===12;return c>99||col(c)===s.co||val(c)===val(top(s))&&val(c)<13}
function over(s,w){s.w=w;s.lft=KO.cp(s.h);var g=KO.flat(s.h).reduce(function(a,c){return a+pt(c)},0);s.gp=KO.fill(s.n,function(i){return i===w?g:0});if(w>=0)s.to[w]+=g;s.t=-1;s.ph=s.gl&&Math.max.apply(null,s.to)<s.gl?'klar':'slut'}
function hascol(s){return s.h[s.w4].some(function(c){return col(c)===s.pc})}
function candraw(s){return s.st.length>0||s.dc.length>1}
function go(s,i){s.t=i;s.dn=-1}
/* 7-0: does this card move hands? Not when it is the last card */
function moves(s,c,n){return !!s.sev&&n>1&&(val(c)===7||val(c)===0)}
function hands(s,i,j){var a=[s.h,s.kv],x;if(j!=null)a.forEach(function(q){x=q[i];q[i]=q[j];q[j]=x});else{s.h=s.h.map(function(_,k){return s.h[(k-s.di+s.n)%s.n]});s.kv=s.kv.map(function(_,k){return s.kv[(k-s.di+s.n)%s.n]})}s.sm=j!=null?[i,j]:[i]}
function play(s,m,R){var i=s.t,h,c,v,k,j;if(m[0]==='ny'){if(s.ph!=='klar')return false;deal(s,R);return true}if(s.ph!=='spel')return false;h=s.h[i];
if(m[0]==='f'){if(s.co>=0||!(m[1]>=0&&m[1]<4))return false;s.co=m[1];s.la[i]=['f',m[1]];return true}if(s.co<0)return false;
if(s.w4>=0){if(m[0]==='a'){k=give(s,i,4,R);s.la[i]=['t',k];s.w4=-1;go(s,nx(s,i));return true}if(m[0]!=='c')return false;j=s.w4;s.w4=-1;v=s.h[j].some(function(x){return col(x)===s.pc});s.sh={by:j,to:i,ok:v?0:1,h:s.h[j].slice()};if(v){s.la[i]=['c',1];k=give(s,j,4,R);s.la[j]=['t',k]}else{k=give(s,i,6,R);s.la[i]=['c',0,k];go(s,nx(s,i))}return true}
if(m[0]==='a'){if(!s.hit)return false;s.sh=null;k=give(s,i,s.hit,R);s.la[i]=['t',k];s.hit=0;s.pa=0;go(s,nx(s,i));return true}
if(m[0]==='d'){if(s.hit||s.dn>=0||!candraw(s))return false;s.sh=s.sm=null;v=0;do{c=take(s,i,R);if(c>=0)v++}while(s.til&&c>=0&&!fits(s,c));s.la[i]=['d',v];s.pa=0;if(c>=0&&fits(s,c))s.dn=c;else{if(!s.til)s.kv[i]=1<<s.co;go(s,nx(s,i))}return true}
if(m[0]==='x'){if(s.hit||s.dn<0&&candraw(s))return false;s.sh=s.sm=null;if(s.dn<0){s.la[i]=['x'];if(++s.pa>=s.n){over(s,-1);return true}}go(s,nx(s,i));return true}
if(m[0]!=='p'||!Array.isArray(m[1])||m[1].length!==1)return false;c=m[1][0];if(h.indexOf(c)<0||!fits(s,c)||s.dn>=0&&c!==s.dn)return false;v=val(c);if(v>12&&!(m[2]>=0&&m[2]<4))return false;k=moves(s,c,h.length);if(k&&v===7&&!(m[4]>=0&&m[4]<s.n&&m[4]!==i&&m[4]%1===0))return false;s.sm=null;
KO.rm(h,c);s.dc.push(c);s.pc=s.co;s.co=v>12?m[2]:col(c);s.pa=0;s.sh=null;s.la[i]=['p',c,v>12?m[2]:-1];if(k)hands(s,i,v===7?m[4]:null);else if(h.length===1){if(m[3])s.la[i].push(1);else{give(s,i,2,R);s.la[i].push(2)}}
if(v===11){s.di=-s.di;go(s,s.n===2?i:nx(s,i))}else go(s,nx(s,i));j=s.t;
if(!h.length){k=v===12?2+s.hit:v===14?4:0;if(k)s.la[j]=['t',give(s,j,k,R)];s.hit=0;over(s,i);return true}
if(v===10){s.la[j]=['s'];go(s,nx(s,j))}else if(v===12){if(s.stk)s.hit+=2;else{s.la[j]=['t',give(s,j,2,R)];go(s,nx(s,j))}}else if(v===14)s.w4=i;return true}
function legal(s){var o=[],x;if(s.ph!=='spel')return s.ph==='klar'?[['ny']]:[];if(s.co<0){for(x=0;x<4;x++)o.push(['f',x]);return o}if(s.w4>=0)return[['a'],['c']];
s.h[s.t].forEach(function(c){if(!fits(s,c)||s.dn>=0&&c!==s.dn)return;if(val(c)===7&&moves(s,c,s.h[s.t].length))for(x=0;x<s.n;x++){if(x!==s.t)o.push(['p',[c],-1,1,x])}else if(c>99)for(x=0;x<4;x++)o.push(['p',[c],x,1]);else o.push(['p',[c],-1,1])});o.push(s.hit?['a']:s.dn>=0||!candraw(s)?['x']:['d']);return o}
function view(s,p){var v=KO.view(s,p);if(v.dn>=0&&p!==v.t)v.dn=-1;if(v.sh&&v.sh.to!==p)v.sh.h=KO.fill(v.sh.h.length,-1);return v}
function cpu(v,lv,R){var h=v.h[v.t],L=legal(v),P,m,i=v.t,n1,near,cnt=[0,0,0,0];h.forEach(function(c){if(c<100)cnt[col(c)]+=1+(val(c)>9?.3:0)});
function col1(s){return .2*cnt[s]/Math.sqrt(h.length)}function bestcol(){return KO.best([0,1,2,3],function(x){return cnt[x]+(v.kv[nx(v,i)]>>x&1?1:0)},R)}
if(v.co<0)return['f',lv?bestcol():R(4)];
if(v.w4>=0)return !lv?[R(6)?'a':'c']:[!(v.kv[v.w4]>>v.pc&1)&&v.h[v.w4].length>5&&R(5)===0?'c':'a'];
P=L.filter(function(m){return m[0]==='p'});if(!P.length)return L[L.length-1];
if(!lv){m=KO.pick(P,R).slice();if(val(m[1][0])===14&&cnt[v.co]&&R(4))m=P[0].slice();m[3]=R(6)?1:0;return m}
n1=v.h[nx(v,i)].length;near=Math.min.apply(null,v.h.map(function(x,j){return j===i?99:x.length}));
P=P.filter(function(m){return val(m[1][0])!==14||!cnt[v.co]});if(!P.length)return L[L.length-1];
return KO.best(P,function(m){var c=m[1][0],k=val(c),s=k>12?m[2]:col(c),r=h.filter(function(x){return x!==c}),z=0;if(!r.length)return 1e4;if(moves(v,c,h.length))/* 7-0: a smaller hand is worth more than anything else */return 2.5+col1(s)+1.8*(r.length-v.h[k===7?m[4]:(i-v.di+v.n)%v.n].length);z+=2*r.filter(function(x){return col(x)===s}).length/Math.sqrt(r.length);
if(k<10)z+=1+k*.12;else if(k<13)z+=(n1<4?6:1.5)+(k===12?.8:0)-(k===11&&v.n>2?.7:0);else z+=near<3?5+(k===14&&n1<4?5:0):k===14?-1:-3;
if(r.length===1){var q=r[0];if(q>99||col(q)===s)z+=8}if(v.kv[nx(v,i)]>>s&1)z+=1.5;return z},R)}
function cards(s){return KO.flat(s.h).concat(s.st,s.dc)}
return{ver:1,start:start,legal:legal,play:play,view:view,cpu:cpu,cards:cards,val:val,col:col,fits:fits,candraw:candraw,pt:pt,moves:moves}})();
