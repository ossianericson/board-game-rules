/* Chicago, 2 to 4 players. Hands are valued by nlhval in t7_holdem.js. Moves: ['b',[cards]] swap, ['c',1 or 0] Chicago or not, ['p',[card]], ['go'] on after a result.
sg = 'b' swapping, 'r' result shown, 'c' Chicago?, 's' tricks. rd = round 1-3, bt = seats left to act, ks = may not swap (46 or more when the deal began), rs = last result {rd, w winner or -1, k kind, r rank, p points, sd what each said}, bw = who scored last, pc = cards played by each, sl = cards thrown by each (hidden from the others), ch = who said Chicago (-1), lw = winner of the last trick, gp = points of the deal */
SP.chicago=(function(){var PT=[0,1,2,3,4,5,6,7,8];
function pts(v){var h=nlhkind(v);return h.k===8&&h.r[0]===13?52:PT[h.k]}
function start(o,R){var s={ver:1,n:o.n,lv:o.lv,gv:0,D:R(o.n),to:KO.fill(o.n,0)};deal(s,R);return s}
function deal(s,R){var n=s.n,k=KO.deck(R),i;s.gv++;s.D=(s.D+1)%n;s.h=KO.fill(n,function(){return[]});for(i=0;i<5*n;i++)s.h[(s.D+1+i)%n].push(k.pop());s.st=k;s.sl=KO.fill(n,function(){return[]});s.pc=KO.fill(n,function(){return[]});s.la=KO.fill(n,null);s.ks=s.to.map(function(x){return x>45?1:0});s.gp=KO.fill(n,0);s.rs=null;s.bw=-1;s.ch=-1;s.lw=-1;s.rd=0;KO.trick0(s,(s.D+1)%n,-1);s.ph='spel';round(s,R)}
function round(s,R){s.rd++;s.sg='b';s.bt=s.n;s.t=s.D;s.la=KO.fill(s.n,null);nextb(s,R)}
/* next to swap. Whoever may not is passed over */
function nextb(s,R){while(s.bt>0){s.t=(s.t+1)%s.n;if(!s.ks[s.t])return;s.la[s.t]=['k'];s.bt--}if(s.rd<3){s.sg='r';s.t=-1;best(s,s.h)}else{s.sg='c';s.bt=s.n;s.t=s.D;nextc(s)}}
function nextc(s){while(s.bt>0){s.t=(s.t+1)%s.n;if(s.to[s.t]>14)return;s.bt--}s.sg='s';s.t=s.ld=(s.D+1)%s.n}
function add(s,i,x){var a=Math.max(0,s.to[i]+x);s.gp[i]+=a-s.to[i];s.to[i]=a}
/* everyone says in turn what they have, if it is as good as the best so far. The best hand scores, equal hands do not */
function best(s,H){var V=H.map(nlhval),m=Math.max.apply(null,V),w=V.filter(function(v){return v===m}).length>1?-1:V.indexOf(m),k=nlhkind(m),b=0,i,j,x,sd=KO.fill(s.n,-1);for(j=1;j<=s.n;j++){i=(s.D+j)%s.n;x=nlhkind(V[i]).k;if(x&&x>=b){b=x;sd[i]=x}}if(!k.k)w=-1;s.rs={rd:s.rd,w:w,k:k.k,r:k.r[0],r2:k.r[1],p:w<0?0:pts(m),sd:sd};s.bw=w;if(w>=0)add(s,w,s.rs.p)}
function lawful(s){return KO.follow(s.h[s.t],s.tr)}
function over(s){s.t=-1;s.ph=Math.max.apply(null,s.to)>51?'slut':'klar'}
/* does this swap break the hand that scored last? */
function breaks(h,a){var v=nlhkind(nlhval(h)).k,n={};if(v>3&&v!==7)return a.length>0;h.forEach(function(c){n[c%13]=(n[c%13]||0)+1});return a.some(function(c){return n[c%13]>1})}
function play(s,m,R){var i=s.t,a=m[1],k,old,w;if(m[0]==='ny'){if(s.ph!=='klar')return false;deal(s,R);return true}if(s.ph!=='spel')return false;
if(m[0]==='go'){if(i!==-1)return false;if(s.sg==='r'){round(s,R);return true}w=KO.take(s);if(s.ch>=0&&w!==s.ch){s.lw=w;add(s,s.ch,-15);s.rs=null;s.bad=1;over(s);return true}if(!s.h.some(function(h){return h.length})){s.lw=w;if(s.ch>=0)add(s,s.ch,15);add(s,w,5);s.rd=4;best(s,s.pc);over(s)}return true}
if(s.sg==='b'){if(m[0]!=='b'||!Array.isArray(a)||a.length>5)return false;for(k=0;k<a.length;k++)if(s.h[i].indexOf(a[k])<0||a.indexOf(a[k])!==k)return false;old=s.bw===i&&breaks(s.h[i],a)?s.h[i].slice():null;a.forEach(function(c){KO.rm(s.h[i],c);s.sl[i].push(c)});for(k=0;k<a.length;k++){if(!s.st.length){/* the cards just thrown are not dealt back at once */s.st=KO.mix(KO.flat(s.sl.map(function(x,j){return j===i?x.slice(0,x.length-a.length):x})),R);s.sl=s.sl.map(function(x,j){return j===i?x.slice(x.length-a.length):[]})}s.h[i].push(s.st.pop())}s.la[i]=['b',a.length,old];s.bt--;nextb(s,R);return true}
if(s.sg==='c'){if(m[0]!=='c'||a!==0&&a!==1)return false;s.bt--;if(a){s.ch=i;s.la[i]=['c'];s.sg='s';s.t=s.ld=(s.D+1)%s.n}else nextc(s);return true}
if(i<0||m[0]!=='p'||!Array.isArray(a)||a.length!==1||lawful(s).indexOf(a[0])<0)return false;s.pc[i].push(a[0]);KO.lay(s,a[0]);return true}
function subsets(h){var o=[],x;for(x=0;x<32;x++)o.push(h.filter(function(c,j){return x>>j&1}));return o}
function legal(s){if(s.ph==='klar')return[['ny']];if(s.ph!=='spel')return[];if(s.t<0)return[['go']];if(s.sg==='b')return subsets(s.h[s.t]).map(function(a){return['b',a]});if(s.sg==='c')return[['c',0],['c',1]];return lawful(s).map(function(c){return['p',[c]]})}
function view(s,p){var v=KO.view(s,p);v.sl=v.sl.map(function(a,i){return i===p?a:KO.fill(a.length,-1)});return v}
function swap(v,R){var me=v.t,h=v.h[me],M=subsets(h),S=KO.fill(32,0),N=Math.max(4,Math.round(KO.NS*.4)),U=KO.D52.filter(function(c){return h.indexOf(c)<0&&v.sl[me].indexOf(c)<0}),k,j,i,x,H,o,b,a,q,r,z;
for(k=0;k<N;k++){U=KO.mix(U,R);z=0;o=[];b=0;for(i=1;i<v.n;i++){/* the others have swapped too: the better of two hands */a=U.slice(z,z+5);q=U.slice(z+5,z+10);z+=10;if(U.length-z<16)z-=5;if(nlhval(q)>nlhval(a))a=q;o.push(a);b=Math.max(b,nlhval(a))}
for(j=0;j<32;j++){H=h.filter(function(c){return M[j].indexOf(c)<0}).concat(U.slice(U.length-M[j].length));x=nlhval(H);S[j]+=x>b?pts(x)+.4:0;S[j]+=pts(x)*.12+x/1e7;if(v.rd===3){q=[];q[me]=H;for(i=1;i<v.n;i++)q[(me+i)%v.n]=o[i-1];i=(v.D+1)%v.n;r=KO.sim(q,[],i,i,-1,KO.fill(v.n,0),null,{want:function(){return 2}},R);if(r.lw===me)S[j]+=5}}}
for(j=1,i=0;j<32;j++)if(S[j]>S[i])i=j;return M[i]}
function cpu(v,lv,R){var me=v.t,h=v.h[me],k,n={},L,o,N,i,w=0,q;
if(v.sg==='b'){if(lv)return['b',swap(v,R)];k=nlhkind(nlhval(h)).k;if(k===4||k===5||k===6||k===8)return['b',[]];h.forEach(function(c){n[c%13]=(n[c%13]||0)+1});return['b',h.filter(function(c){return n[c%13]<2&&(k||KO.hi(c)<13)})]}
if(v.sg==='c'){if(!lv)return['c',h.filter(function(c){return KO.hi(c)>12}).length>3?1:0];N=Math.max(6,KO.NS);for(i=0;i<N;i++){q=(v.D+1)%v.n;if(KO.sim(KO.guess(v,R,null,v.sl[me]),[],q,q,-1,KO.fill(v.n,0),null,{want:function(){return 1}},R).tn[me]===5)w++}return['c',w/N>.66?1:0]}
L=lawful(v);o={seen:v.sl[me],want:v.ch<0?function(){return 2}:function(){return 1},side:v.ch<0?null:function(i){return i===v.ch?1:0},score:v.ch<0?function(t,p,lw){return lw===me?1:0}:function(t){return(t[v.ch]===5)===(v.ch===me)?1:0}};return['p',[lv?KO.think(v,L,o,R):KO.easy(v,L,o,R)]]}
function cards(s){return KO.flat(s.h.concat(s.sl)).concat(s.st,s.tr,s.pd)}
return{ver:1,start:start,legal:legal,play:play,view:view,cpu:cpu,cards:cards,lawful:lawful,pts:pts,breaks:breaks}})();
