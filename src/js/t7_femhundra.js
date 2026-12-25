/* Femhundra (500 rummy), 2 to 4 players, one pack. A turn has two steps, sg: 'd' take cards, 'm' lay out and throw.
Moves: ['d'] draw from the stock, ['t',i] take discard number i and all above it, ['x'] end the deal when the stock is empty, ['m',[cards]] a new group, ['a',[cards],k] add to group k, ['s',card] throw.
dc = discards, last on top, all open. md = groups on the table {k 's' same rank or 'r' run, z suit, lo, hi, c cards in order, o who laid each}. rq = a card from the pile that must be laid out first (-1 none), tk = the only card taken, which may not be thrown (-1), tp = points on the table, kn = cards everyone has seen each player take, out = who went out (-1), gl = goal, 0 = one deal */
SP.femhundra=(function(){
function pos(p){return p===1?1:p===14?15:p>10?10:p}
/* a card in hand, or in a group of the same rank: ace 15 */
function v(c){return pos(KO.hi(c))}
function sum(a){return a.reduce(function(x,c){return x+v(c)},0)}
function start(o,R){var s={ver:1,n:o.n,lv:o.lv,gl:o.gl,gv:0,D:R(o.n),to:KO.fill(o.n,0)};deal(s,R);return s}
function deal(s,R){var n=s.n,k=KO.deck(R);s.gv++;s.D=(s.D+1)%n;s.h=KO.fill(n,function(){return k.splice(0,n===2?13:7)});s.dc=[k.pop()];s.st=k;s.md=[];s.tp=KO.fill(n,0);s.kn=KO.fill(n,function(){return[]});s.rq=s.tk=-1;s.gp=null;s.out=-1;s.la=KO.fill(n,null);s.nr=0;s.sg='d';s.ph='spel';s.t=(s.D+1)%n}
/* the group that the cards make, or null */
function group(a){var n=a.length,r,z,p,i;if(n<3)return null;r=a[0]%13;if(a.every(function(c){return c%13===r}))return n<5?{k:'s',z:r,lo:0,hi:0,c:a.slice(),o:[]}:null;z=a[0]/13|0;if(!a.every(function(c){return(c/13|0)===z}))return null;
p=a.map(function(c){return c%13+1}).sort(function(x,y){return x-y});if(p[0]===1&&p[1]!==2)p=p.slice(1).concat(14);for(i=1;i<n;i++)if(p[i]!==p[i-1]+1)return null;return{k:'r',z:z,lo:p[0],hi:p[n-1],c:p.map(function(x){return z*13+(x-1)%13}),o:[]}}
function gv(g,j){return g.k==='s'?v(g.c[j]):pos(g.lo+j)}
function gsum(g){return g.c.reduce(function(x,c,j){return x+gv(g,j)},0)}
/* place for a card in a group: -1 first, 1 last, 0 none */
function fits(g,c){if(g.k==='s')return c%13===g.z?1:0;if((c/13|0)!==g.z)return 0;var p=c%13+1;return p===g.lo-1?-1:p===g.hi+1||p===1&&g.hi===13?1:0}
function put1(g,c,i){var w=fits(g,c);if(!w)return 0;if(w<0){g.c.unshift(c);g.o.unshift(i);g.lo--}else{g.c.push(c);g.o.push(i);if(g.k==='r')g.hi++}return g.k==='s'?v(c):pos(w<0?g.lo:g.hi)}
/* add cards in whatever order works. Points, or 0 when it does not work */
function putall(g,a,i){var t=0,k,x,z=true;a=a.slice();while(a.length&&z){z=false;for(k=0;k<a.length;k++){x=put1(g,a[k],i);if(x){t+=x;a.splice(k,1);z=true;break}}}return a.length?0:t}
/* every group that can be made from the hand (with card c if given) */
function groups(h,c){var o=[],by={},z,i,j,r=c==null?-1:c%13;h.forEach(function(x){(by[x%13]=by[x%13]||[]).push(x)});for(z in by){if(c!=null&&+z!==r)continue;var a=by[z];if(a.length>2)o.push(a.slice());if(a.length===4)a.forEach(function(x){o.push(a.filter(function(y){return y!==x}))})}
for(z=0;z<4;z++){if(c!=null&&(c/13|0)!==z)continue;var P=[];h.forEach(function(x){if((x/13|0)===z){P[x%13+1]=x;if(x%13===0)P[14]=x}});for(i=1;i<13;i++){for(j=i;j<=14&&P[j]!=null;j++){if(i===1&&j===14)break;if(j-i>1)o.push(P.slice(i,j+1))}}}
return c==null?o:o.filter(function(a){return a.indexOf(c)>-1})}
/* the most points that can be laid out from a hand: {p, m: moves}. Cards that fit groups on the table are added first when no group wants them */
function plan(h,md){var G=groups(h).map(function(a){return[gsum(group(a)),a]}).sort(function(a,b){return b[0]-a[0]}),best={p:-1,m:[]},st=0,n=G.length;function adds(rest){var T=md.map(function(g){return{k:g.k,z:g.z,lo:g.lo,hi:g.hi,c:[],o:[]}}),z=true,t=0,m=[],k,x;rest=rest.slice();while(z){z=false;for(k=0;k<rest.length&&!z;k++)for(x=0;x<T.length&&!z;x++){var w=put1(T[x],rest[k],0);if(w){t+=w;m.push(['a',[rest[k]],x]);rest.splice(k,1);z=true}}}return{p:t,m:m,r:rest}}
(function f(i,p,used,m){if(st++>400)return;var a=adds(h.filter(function(c){return used.indexOf(c)<0}));if(p+a.p>best.p)best={p:p+a.p,m:m.concat(a.m),r:a.r};for(;i<n;i++)if(!G[i][1].some(function(c){return used.indexOf(c)>-1}))f(i+1,p+G[i][0],used.concat(G[i][1]),m.concat([['m',G[i][1]]]))})(0,0,[],[]);return best}
/* can the card be laid out at once, with these cards in hand? */
function usable(s,h,c){return s.md.some(function(g){return fits(g,c)})||groups(h,c).length>0||s.md.some(function(g){return g.k==='r'&&(c/13|0)===g.z&&reach(g,h,c)})}
/* a run on the table that reaches the card with cards from the hand in between */
function reach(g,h,c){var q={k:'r',z:g.z,lo:g.lo,hi:g.hi,c:[],o:[]},p=c%13+1,x;if(p<q.lo)for(x=q.lo-1;x>=p;x--)if(h.indexOf(g.z*13+x-1)<0)return false;if(p>q.hi)for(x=q.hi+1;x<=p;x++)if(h.indexOf(g.z*13+x-1)<0)return false;return p<q.lo||p>q.hi}
function take(s,i){return s.dc.slice(i)}
/* '' the discard may be taken, 'use' it cannot be laid out at once */
function whyt(s,i){if(i===s.dc.length-1)return '';return usable(s,s.h[s.t].concat(take(s,i)),s.dc[i])?'':'use'}
/* '' or why the cards may not be laid out or thrown: 'no' they do not fit, 'rq' the card from the pile first, 'tk' just taken, 'left' only the card just taken would be left */
function why(s,m){var g,i=s.t;if(m[0]==='s')return s.rq>=0?'rq':m[1]===s.tk?'tk':'';if(m[0]==='m'){if(!group(m[1]))return 'no'}else{g=s.md[m[2]];if(!g||!putall(KO.cp(g),m[1],i))return 'no'}
if(s.rq>=0&&m[1].indexOf(s.rq)<0)return 'rq';/* a card to throw must be left */return s.tk>=0&&s.h[i].length===m[1].length+1&&m[1].indexOf(s.tk)<0?'left':''}
function play(s,m,R){var i=s.t,a,k,h=i>=0?s.h[i]:null;if(!m)return false;if(m[0]==='ny'){if(s.ph!=='klar')return false;deal(s,R);return true}if(s.ph!=='spel')return false;
if(s.sg==='d'){if(m[0]==='d'){if(!s.st.length)return false}else if(m[0]==='x'){if(s.st.length)return false}else if(m[0]==='t'){if(!(m[1]>=0&&m[1]<s.dc.length)||m[1]%1||whyt(s,m[1]))return false}else return false}
else if(m[0]==='s'){if(h.indexOf(m[1])<0||why(s,m))return false}else if(m[0]==='m'||m[0]==='a'){a=m[1];if(!Array.isArray(a)||!a.length)return false;for(k=0;k<a.length;k++)if(h.indexOf(a[k])<0||a.indexOf(a[k])!==k)return false;if(m[0]==='a'&&!(m[2]>=0&&m[2]%1===0)||why(s,m))return false}else return false;ap(s,m);return true}
function ap(s,m){var i=s.t,h=s.h[i],a,g,p,L;s.nr++;switch(m[0]){case 'd':h.push(s.st.pop());s.sg='m';s.tk=-1;s.la[i]=['d',[],0,-1];break;case 'x':return end(s,-1);
case 't':a=take(s,m[1]);s.dc=s.dc.slice(0,m[1]);s.h[i]=h.concat(a);s.kn[i]=s.kn[i].concat(a);s.sg='m';s.rq=a.length>1?a[0]:-1;s.tk=a.length>1?-1:a[0];s.la[i]=['t',a,0,-1];break;
case 'm':case 'a':a=m[1];if(m[0]==='m'){g=group(a);g.o=KO.fill(a.length,i);p=gsum(g);s.md.push(g)}else p=putall(s.md[m[2]],a,i);a.forEach(function(c){KO.rm(h,c);KO.rm(s.kn[i],c)});s.tp[i]+=p;s.la[i][2]+=p;if(a.indexOf(s.rq)>-1)s.rq=-1;if(a.indexOf(s.tk)>-1)s.tk=-1;if(!h.length)end(s,i);break;
case 's':KO.rm(h,m[1]);KO.rm(s.kn[i],m[1]);s.dc.push(m[1]);s.la[i][3]=m[1];if(!h.length)return end(s,i);s.sg='d';s.tk=-1;s.t=(i+1)%s.n}}
function end(s,w){s.out=w;s.lf=s.h.map(sum);s.gp=s.tp.map(function(x,i){return x-s.lf[i]});s.to=s.to.map(function(x,i){return x+s.gp[i]});s.t=-1;var m=Math.max.apply(null,s.to);s.ph=!s.gl||m>=s.gl&&s.to.filter(function(x){return x===m}).length===1?'slut':'klar'}
/* useful moves that lay cards out */
function lays(s){var h=s.h[s.t],o=groups(h).map(function(a){return['m',a]});s.md.forEach(function(g,k){h.forEach(function(c){if(fits(g,c))o.push(['a',[c],k])});if(g.k==='r'&&s.rq>=0&&(s.rq/13|0)===g.z&&!fits(g,s.rq)&&reach(g,h,s.rq)){var p=s.rq%13+1,a=[],x;if(p<g.lo)for(x=p;x<g.lo;x++)a.push(g.z*13+x-1);else for(x=g.hi+1;x<=p;x++)a.push(g.z*13+x-1);o.push(['a',a,k])}});return o.filter(function(m){return !why(s,m)})}
function legal(s){var o=[],i;if(s.ph==='klar')return[['ny']];if(s.ph!=='spel')return o;if(s.sg==='d'){o.push(s.st.length?['d']:['x']);for(i=0;i<s.dc.length;i++)if(!whyt(s,i))o.push(['t',i]);return o}o=lays(s);if(s.rq<0)s.h[s.t].forEach(function(c){if(c!==s.tk)o.push(['s',c])});return o}
/* how much a hand may still become: pairs and neighbours, by how many cards that help are not seen. un = cards not seen, or in the pile */
function hope(h,un){var t=0,i,j,a,b,d;for(i=0;i<h.length;i++)for(j=i+1;j<h.length;j++){a=h[i];b=h[j];if(a%13===b%13){var k=0;for(d=0;d<4;d++)if(un[d*13+a%13])k++;t+=k*(v(a)*3)*.05}else if((a/13|0)===(b/13|0)){d=Math.abs(a%13-b%13);if(d<3){var lo=Math.min(a,b),hi=Math.max(a,b),z=a/13|0,q=0;if(d===1){if(lo%13>0&&un[lo-1])q++;if(hi%13<12?un[hi+1]:un[z*13])q++}else if(un[lo+1])q++;t+=q*(v(a)+v(b)+6)*.05}else if(d>10&&d<13){/* king or queen with the ace */q=z*13+(d===12?11:12);if(un[q])t+=30*.05}}}return t}
function unseen(s){var un={},c;for(c=0;c<52;c++)un[c]=1;s.h[s.t].forEach(function(c){un[c]=0});s.md.forEach(function(g){g.c.forEach(function(c){un[c]=0})});return un}
/* what the others can get from the pile if c is thrown */
function danger(s,c,un){var t=0,dc=s.dc.concat(c),i,K={},near=Math.min.apply(null,s.h.map(function(h,i){return i===s.t?99:h.length}));s.md.forEach(function(g){if(fits(g,c))t+=v(c)*1.1});s.kn.forEach(function(a,i){if(i!==s.t)a.forEach(function(x){K[x]=1})});
function p(x){return !un[x]?dc.indexOf(x)>-1?1:0:K[x]?1:dc.indexOf(x)>-1?1:.28}
var z=c/13|0,r=c%13,q=0,a=[],w;for(i=0;i<4;i++)if(i!==z)a.push(p(i*13+r));a.sort(function(x,y){return y-x});t+=a[0]*a[1]*v(c)*3*.8;function at(x){return x<0||x>13?0:p(z*13+x%13)}q=Math.max(at(r-1)*at(r-2),at(r-1)*at(r+1),r<12?at(r+1)*at(r+2):0);t+=q*(3*Math.min(10,v(c)))*.8;return t*(near<3?.7:1)}
function cpu(vw,lv,R){var s=vw,i=s.t,h=s.h[i],un,L,b,P,base,near,k,o;if(s.sg==='d'){if(!lv){/* takes a card that gives points at once, seldom from far down */b=null;k=plan(h,s.md).p;for(o=s.dc.length-1;o>=0&&o>s.dc.length-6;o--){if(whyt(s,o))continue;L=plan(h.concat(take(s,o)),s.md).p-(s.dc.length-1-o)*4;if(L>k){k=L;b=['t',o]}}return b&&R(5)?b:s.st.length?['d']:['x']}
un=unseen(s);near=Math.min.apply(null,s.h.map(function(x,j){return j===i?99:x.length}));function worth(a){var q=plan(a,s.md),l=q.r;return q.p+(near<2?.25:near<4?.6:.9)*hope(l,un)-sum(l)*(near<2?.75:near<4?.5:.28)}
base=worth(h);b=s.st.length?['d']:['x'];k=s.st.length?base+3:s.tp[i]-sum(h)>Math.max.apply(null,s.tp.filter(function(x,j){return j!==i}))-14?base+4:base-30;for(o=s.dc.length-1;o>=0;o--){if(whyt(s,o))continue;var a=take(s,o),w=worth(h.concat(a))-(o===s.dc.length-1?2:0);if(o<s.dc.length-1&&!must(s,h.concat(a),s.dc[o]))continue;if(w>k){k=w;b=['t',o]}}return b}
/* lay out: first the card that must be used, then everything */
if(s.rq>=0){L=lays(s);return KO.best(L,function(m){var r=KO.cp(s);ap(r,m);return r.ph==='spel'?r.tp[i]+plan(r.h[i],r.md).p:1e3},R)}
P=plan(h,s.md);P.m=P.m.filter(function(m){return !why(s,m)});if(P.m.length&&(lv||R(6)))return P.m[0];L=h.filter(function(c){return c!==s.tk});if(!L.length)return lays(s)[0];if(!lv)return['s',R(3)?KO.best(L,function(c){return v(c)-(h.filter(function(x){return x%13===c%13}).length-1)*9},R):KO.pick(L,R)];
un=unseen(s);near=Math.min.apply(null,s.h.map(function(x,j){return j===i?99:x.length}));return['s',KO.best(L,function(c){var r=h.filter(function(x){return x!==c});return(near<3?.5:.9)*hope(r,un)-sum(r)*(near<2?1:near<4?.6:.3)-danger(s,c,un)*.6},R)]}
/* with these cards, is there a way to lay out c first? */
function must(s,h,c){return usable(s,h,c)}
function cards(s){return KO.flat(s.h).concat(s.st,s.dc,KO.flat(s.md.map(function(g){return g.c})))}
return{ver:1,start:start,legal:legal,play:play,ap:ap,view:KO.view,cpu:cpu,cards:cards,group:group,groups:groups,fits:fits,plan:plan,why:why,whyt:whyt,take:take,v:v,sum:sum,gsum:gsum,lays:lays,putall:putall}})();
