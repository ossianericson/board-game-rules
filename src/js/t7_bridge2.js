/* Bridge against the computer: seats 0+2 against 1+3. Points and zones come from t7_bridge.js.
Moves: ['c',call] with 0 pass, -1 double, -2 redouble, 1-35 = 5*(level-1)+strain+1, strain c d h s n = 0-4. ['p',[card]].
au = calls as [seat,call], sg = 'b' bidding or 's' play, ct = contract {n,s,w,x} as in t7_bridge.js, dm = dummy, ex = 1 when dummy is on the table, pl = seat whose card is due while t is who decides (declarer for dummy), pb = cards played by each seat, zo = zone, f0 = first dealer, N = deals in the game, g = finished deals.
The bidding system lives in one place, read(): it says what every call promises. The computer only makes calls that are true for its own hand, and the screen shows the same promises in words */
SP.bridge=(function(){var ST='cdhsn';
function lvl(b){return Math.ceil(b/5)}function str(b){return(b-1)%5}function suit(b){return 3-str(b)}
function hp(c){return[4,0,0,0,0,0,0,0,0,0,1,2,3][c%13]}function hcp(h){return h.reduce(function(a,c){return a+hp(c)},0)}
function lens(h){var n=[0,0,0,0];h.forEach(function(c){n[c/13|0]++});return n}
function start(o,R){var s={ver:1,n:4,lv:o.lv,N:o.N,f0:R(4),g:[],to:[0,0]};deal(s,R);return s}
function deal(s,R){var k=KO.deck(R),i;s.gv=s.g.length+1;s.D=(s.f0+s.g.length)%4;s.zo=brgzone(s.g.length,s.f0,{});s.h=[[],[],[],[]];for(i=0;i<52;i++)s.h[(s.D+1+i)%4].push(k[i]);s.au=[];s.sg='b';s.ct=null;s.dm=-1;s.ex=0;s.pb=[[],[],[],[]];s.la=KO.fill(4,null);s.rs=null;s.gp=null;KO.trick0(s,s.D,-1);s.pl=s.D;s.ph='spel'}
/* highest bid so far, who made it, and doubling */
function now(au){var o={b:0,w:-1,x:1};au.forEach(function(a){if(a[1]>0){o.b=a[1];o.w=a[0];o.x=1}else if(a[1]===-1)o.x=2;else if(a[1]===-2)o.x=4});return o}
function calls(s){var q=now(s.au),i=s.t,o=[0],b;if(q.w>=0&&q.w%2!==i%2&&q.x===1)o.push(-1);if(q.w>=0&&q.w%2===i%2&&q.x===2)o.push(-2);for(b=q.b+1;b<36;b++)o.push(b);return o}
function first(au,b,side){for(var k=0;k<au.length;k++)if(au[k][1]>0&&str(au[k][1])===str(b)&&au[k][0]%2===side)return au[k][0]}
function lawful(s){return KO.follow(s.h[s.pl],s.tr)}
function who(s){s.t=s.pl===s.dm?(s.dm+2)%4:s.pl}
function over(s,q){s.rs=brgpts(q);s.g.push(q);s.gp=[0,0];if(s.rs.to!=null)s.gp[s.rs.to]=s.rs.p;s.to=[s.to[0]+s.gp[0],s.to[1]+s.gp[1]];s.t=-1;s.ph=s.g.length<s.N?'klar':'slut'}
function play(s,m,R){var i=s.t,c=m[1],q,k;if(m[0]==='ny'){if(s.ph!=='klar')return false;deal(s,R);return true}if(s.ph!=='spel')return false;
if(s.sg==='b'){if(m[0]!=='c'||calls(s).indexOf(c)<0)return false;s.au.push([i,c]);k=s.au.length;s.t=s.pl=(i+1)%4;q=now(s.au);if(k>3&&s.au.slice(-3).every(function(a){return a[1]===0})){if(!q.b){over(s,{n:0});return true}s.ct={n:lvl(q.b),s:ST[str(q.b)],w:first(s.au,q.b,q.w%2),x:q.x};s.dm=(s.ct.w+2)%4;s.tp=str(q.b)===4?-1:suit(q.b);s.sg='s';s.ld=s.pl=s.t=(s.ct.w+1)%4}return true}
if(m[0]==='go'){if(i!==-1)return false;KO.take(s);if(s.pd.length===52){q=KO.cp(s.ct);q.t=s.tn[q.w]+s.tn[(q.w+2)%4];q.z=s.zo;over(s,q);return true}s.pl=s.ld;who(s);return true}
if(i<0||m[0]!=='p'||!Array.isArray(c)||c.length!==1||lawful(s).indexOf(c[0])<0)return false;s.pb[s.pl].push(c[0]);s.t=s.pl;KO.lay(s,c[0]);s.ex=1;if(s.t>=0){s.pl=s.t;who(s)}return true}
function legal(s){if(s.ph==='klar')return[['ny']];if(s.ph!=='spel')return[];if(s.sg==='b')return calls(s).map(function(c){return['c',c]});if(s.t<0)return[['go']];return lawful(s).map(function(c){return['p',[c]]})}
function view(s,p){var v=KO.view(s,p);if(s.ex&&s.dm>=0)v.h[s.dm]=s.h[s.dm].slice();return v}
/* what the calls promise: high card points lo-hi and least cards per suit */
function read(au){var I=[0,1,2,3].map(function(){return{lo:0,hi:40,mn:[0,0,0,0],b:[]}}),last=0;
au.forEach(function(a,k){var i=a[0],c=a[1],me=I[i],p=I[(i+2)%4],op=I[(i+1)%4].b.length||I[(i+3)%4].b.length,l,z,nt,m,pb=p.b[0],jump,pz,sup;
function R_(lo,hi){me.lo=Math.max(me.lo,lo);me.hi=Math.min(me.hi,hi);if(me.lo>me.hi){me.lo=lo;me.hi=hi}}function N_(z,n){me.mn[z]=Math.max(me.mn[z],n)}
if(c<1){if(c===0&&!me.b.length){if(!last)R_(0,11);else if(pb&&au[k-1][1]===0&&p.b.length===1&&au[k-2]&&au[k-2][1]===pb)R_(0,str(pb)===4?7:lvl(pb)===1?5:9)}return}
l=lvl(c);nt=str(c)===4;z=suit(c);m=lvl(last+1+((str(c)-(last)%5+5)%5));jump=l-m;
if(!me.b.length&&!pb){if(!op){if(nt)R_.apply(null,l===1?[15,17]:l===2?[20,21]:[22,27]);else if(l===1){R_(12,21);N_(z,4)}else if(l===2){R_(18,40);N_(z,5)}else{R_(5,11);N_(z,l+4)}if(nt)[0,1,2,3].forEach(function(q){N_(q,2)})}
else if(nt)R_(15,18);else if(jump>0){R_(5,11);N_(z,6)}else{R_(l===1?9:11,17);N_(z,5)}}
else if(!me.b.length){pz=str(pb)===4?-1:suit(pb);if(nt){if(pz<0)R_.apply(null,l===2?[8,9]:l===3?[10,15]:[16,24]);else R_.apply(null,l===1?[6,9]:l===2?[10,12]:[13,16])}
else if(z===pz){N_(z,p.mn[z]>4?3:4);R_.apply(null,l<3?[5,9]:l===3?[10,12]:[11,16])}else if(pz<0){N_(z,l>3?6:5);R_.apply(null,l===2?[0,7]:l===3?[10,24]:[8,15])}else if(l<3&&jump<1){N_(z,l===1?4:5);R_(l===1?6:10,24)}else{N_(z,5);R_(15,24)}}
else{sup=!nt&&p.mn[z]>0;if(!nt)N_(z,me.mn[z]?Math.min(7,Math.max(5,me.mn[z]+1)):sup?(p.mn[z]>4?3:4):4);
if(me.hi-me.lo>5){if(me.lo>10){if(l<3&&jump<1)R_(12,15);else if(l===3&&!nt)R_(16,18);else R_(15,21)}else if(l<3)R_(6,10);else if(l===3&&!nt)R_(10,12);else R_(12,20)}}
me.b.push(c);last=c});return I}
function truth(I,h){var n=lens(h),p=hcp(h);return p>=I.lo&&p<=I.hi&&n.every(function(x,z){return x>=I.mn[z]})}
/* change a guessed deal until it agrees better with the bidding. free = seats whose cards are not known */
function fit(v,H,I,free,R,rounds){var P=v.pb.map(function(a){return hcp(a)}),Q=v.pb.map(lens),h=H.map(function(x){return hcp(x)}),n=H.map(lens),k,a,b,x,y,d,A,B,w,z;if(free.length<2)return H;H=H.map(function(x){return x.slice()});
function bad(i){var t=h[i]+P[i],e=t<I[i].lo?I[i].lo-t:t>I[i].hi?t-I[i].hi:0;for(z=0;z<4;z++){d=I[i].mn[z]-n[i][z]-Q[i][z];if(d>0)e+=d*2}return e}
for(k=0;k<rounds;k++){a=free[R(free.length)];b=free[R(free.length)];if(a===b||!H[a].length||!H[b].length)continue;w=bad(a)+bad(b);if(!w)continue;x=R(H[a].length);y=R(H[b].length);A=H[a][x];B=H[b][y];if(v.vd[a]>>(B/13|0)&1||v.vd[b]>>(A/13|0)&1)continue;sw(A,B);if(bad(a)+bad(b)>w){sw(B,A)}}
function sw(A,B){H[a][x]=B;H[b][y]=A;h[a]+=hp(B)-hp(A);h[b]+=hp(A)-hp(B);n[a][A/13|0]--;n[a][B/13|0]++;n[b][B/13|0]--;n[b][A/13|0]++}return H}
/* average points for the side of the player in turn if the auction stopped at each of these contracts [bid, declarer, doubling] */
function worth(v,I,C,R){var me=v.t,N=Math.max(4,Math.round(KO.NS*.45)),S=KO.fill(C.length,0),k,free=[0,1,2,3].filter(function(i){return i!==me});for(k=0;k<N;k++){var H=fit(v,KO.guess(v,R),I,free,R,90),seen={};C.forEach(function(c,j){if(!c[0])return;var st=str(c[0]),key=st+'/'+c[1],t,ld=(c[1]+1)%4,q,p;if(seen[key]==null){t=KO.sim(H,[],ld,ld,st===4?-1:3-st,[0,0,0,0],null,{want:function(){return 1},side:function(i){return i%2}},R).tn;seen[key]=t[c[1]]+t[(c[1]+2)%4]}t=seen[key];q={n:lvl(c[0]),s:ST[st],w:c[1],x:c[2],t:t,z:v.zo};if(q.x===1&&t<q.n+4)q.x=2;p=brgpts(q);S[j]+=(p.to===me%2?p.p:-p.p)/N})}return S}
function game(b){var l=lvl(b),s=str(b);return s===4?l===3:s>1?l===4:l===5}
function bid(v,lv,R){var me=v.t,h=v.h[me],n=lens(h),pt=hcp(h),A=v.au,L=calls(v),I=read(A),q=now(A),pr=I[(me+2)%4],mine=I[me],T,C,S,b,i,j,best,bal=n.every(function(x){return x>1})&&n.filter(function(x){return x===2}).length<2,forced,cur;
T=L.filter(function(b){if(b<1)return false;if(str(b)===4&&!mine.b.length&&!pr.b.length&&!bal)return false;return truth(read(A.concat([[me,b]]))[me],h)});
function low(a){return a.sort(function(x,y){return x-y})[0]}
/* the first bid of the side: the longest suit, or no trumps with a balanced hand */
if(!mine.b.length&&!pr.b.length){T=T.filter(function(b){return lvl(b)<4});if(!T.length)return dbl(0);b=T.filter(function(b){return str(b)===4})[0];if(b&&bal&&n[0]<5&&n[1]<5)return b;T=T.filter(function(b){return str(b)<4});if(!T.length)return b||dbl(0);if(q.b&&!lv&&R(3)===0)return 0;return KO.best(T,function(b){var z=suit(b);return n[z]*10+(n[z]>4?3-z:z)*.5-lvl(b)*(q.b||pt<18?6:-6)},R)}
/* answer to partner */
if(!mine.b.length&&pr.b.length===1){if(!T.length)return dbl(0);b=KO.best(T,function(b){var z=suit(b),st=str(b),x=0,pz=str(pr.b[0])===4?-1:suit(pr.b[0]);if(st===4)x=bal?6:2;else if(z===pz)x=z<2?14:5;else x=n[z]+(z<2?5:2)-(lvl(b)>1?1:0);if(lvl(b)>5)x-=30;return x-lvl(b)*.3},R);return b}
/* later: is another contract better than stopping here? */
cur=q.w;forced=cur%2===me%2&&cur!==me&&pr.b.length===1&&mine.b.length===1&&str(pr.b[0])<4&&pr.b[0]!==mine.b[0]&&pr.hi>17&&str(pr.b[0])!==str(mine.b[0])&&A[A.length-1][1]===0;
if(!lv){var tot=pt+(pr.lo+Math.min(pr.hi,pr.lo+6))/2,f=[0,1,2,3].map(function(z){return n[z]+pr.mn[z]}),z=f.indexOf(Math.max.apply(null,f)),g;if(cur%2===me%2&&game(q.b))return 0;if(tot>=25){g=f[0]>7?19:f[1]>7?18:tot>28&&f[z]>8?20+(4-z):15;if(L.indexOf(g)>-1&&g>q.b)return g;return 0}if(forced)return T.length?low(T):low(L.filter(function(b){return b>0&&(str(b)===4||n[suit(b)]>4)}));if(cur%2===me%2&&cur!==me&&str(q.b)<4&&f[suit(q.b)]<7&&T.length&&lvl(low(T.slice()))<3)return low(T);return 0}
C=[[q.b,cur%2===me%2?first(A,q.b,me%2):first(A,q.b,1-me%2),q.x]];L.forEach(function(b){if(b<1)return;var l=lvl(b),z=suit(b),st=str(b),t=T.indexOf(b)>-1;if(!t&&!(st===4||n[z]+pr.mn[z]>7))return;if(!t&&!game(b)&&l<6)return;if(l>3&&st===4&&l<6||l>7)return;var w=first(A,b,me%2);C.push([b,w==null?me:w,1])});S=worth(v,I,C,R);
if(forced)S[0]-=250;for(i=1,j=0;i<C.length;i++){best=S[i]-(lvl(C[i][0])>5?60:cur%2===me%2?18:35);if(best>S[j]-(j?(lvl(C[j][0])>5?60:cur%2===me%2?18:35):0))j=i}if(j)return C[j][0];return dbl(S[0]);
/* double when they are likely to go down */
function dbl(){if(!lv||L.indexOf(-1)<0||lvl(q.b)<2)return 0;var w=first(A,q.b,1-me%2),D=worth2(v,I,q.b,w,R);return D[1]>D[0]+70&&D[1]>150?-1:0}}
function worth2(v,I,b,w,R){var N=Math.max(4,Math.round(KO.NS*.4)),k,a=0,d=0,free=[0,1,2,3].filter(function(i){return i!==v.t}),st=str(b),ld=(w+1)%4,H,t,q,p;for(k=0;k<N;k++){H=fit(v,KO.guess(v,R),I,free,R,90);t=KO.sim(H,[],ld,ld,st===4?-1:3-st,[0,0,0,0],null,{want:function(){return 1},side:function(i){return i%2}},R).tn;q={n:lvl(b),s:ST[st],w:w,x:1,t:t[w]+t[(w+2)%4],z:v.zo};p=brgpts(q);a+=(p.to===v.t%2?p.p:-p.p)/N;q.x=2;p=brgpts(q);d+=(p.to===v.t%2?p.p:-p.p)/N}return[a,d]}
function cpu(v,lv,R){if(v.sg==='b')return['c',bid(v,lv,R)];var me=v.t,L=lawful(v),c=v.ct,I,free,V=[],k,q,p,o={want:function(){return 1},side:function(i){return i%2},kn:{},slip:10};if(!lv)return['p',[KO.easy(v,L,o,R)]];
for(k=0;k<14;k++){q=KO.cp(c);q.t=k;q.z=v.zo;p=brgpts(q);V.push((p.to===me%2?p.p:-p.p)+(c.w%2===me%2?k:-k)*4)}o.score=function(tn){return V[tn[c.w]+tn[(c.w+2)%4]]};if(v.ex)v.h[v.dm].forEach(function(x){o.kn[x]=v.dm});I=read(v.au);free=[0,1,2,3].filter(function(i){return i!==v.me&&!(v.ex&&i===v.dm)});o.fix=function(H){return fit(v,H,I,free,R,50)};return['p',[KO.think(v,L,o,R)]]}
function cards(s){return KO.flat(s.h).concat(s.tr,s.pd)}
return{ver:1,start:start,legal:legal,play:play,view:view,cpu:cpu,cards:cards,lawful:lawful,read:read,calls:calls,now:now,lvl:lvl,str:str,hcp:hcp,truth:truth,fit:fit}})();
