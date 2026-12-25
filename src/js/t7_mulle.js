/* Mulle, two players, or four in pairs (seats 0+2 and 1+3). Two packs. Moves: ['p',card,[loose cards],value of a build to take or 0], an empty list leaves the card on the table. ['b',card,[loose cards],value,value of the build that is raised or 0].
Everything that belongs to a side is kept for side 0 and 1 (side = seat % 2): cp = cards taken, tb = tabbar, mu = points for mullar, pt = points so far in the deal.
bd = builds {v value, c cards, m 1 when it has several groups and cannot be raised, o owner}, tbl = loose cards, lt = seat that took last, gl = number of deals, hd = hands dealt, la = ['l',card], ['b',card,cards,value] or ['t',card,cards,tabbe,mulle,points] */
SP.mulle=(function(){function side(i){return i%2}
function sp(c){c%=54;return c===1?15:c===35?16:c%13?0:14}
function hv(c){return sp(c)||KF.v(c)}
function pc(c){c%=54;return c===35||c<2?2:c<13||c%13===0?1:0}
function pts(a){return a.reduce(function(x,c){return x+pc(c)},0)}
function twin(c){return c>53?c-54:c+54}
function start(o,R){var s={ver:1,n:o.n,lv:o.lv,gl:o.gl,gn:0,gv:0,D:R(o.n),to:[0,0]};deal(s,R);return s}
function deal(s,R){var n=s.n,i;s.gn++;s.D=(s.D+1)%n;s.st=KO.mix(KO.D104.slice(),R);s.h=KO.fill(n,function(){return[]});s.tbl=s.st.splice(0,8);s.bd=[];s.cp=[[],[]];s.pt=[0,0];s.tb=[0,0];s.mu=[0,0];s.lt=-1;s.gp=null;s.la=KO.fill(n,null);s.nr=0;s.hd=0;s.ph='spel';s.t=(s.D+1)%n;hand(s)}
function hand(s){for(var i=0;i<8*s.n;i++)s.h[(s.D+1+i)%s.n].push(s.st.pop());s.hd++;s.gv++}
function at(s,V){return s.bd.filter(function(b){return b.v===V})[0]}
function holds(s,i,V,c){return s.h[i].some(function(x){return x!==c&&hv(x)===V})}
function own(s,i){return s.bd.filter(function(b){return b.o===i})}
/* can the cards be laid in pairs that make V, or single cards worth V? */
function pairs(a,V){var n={},x,k,ok=true;a.forEach(function(c){x=KF.v(c);n[x]=(n[x]||0)+1});for(k in n){x=+k;if(x===V)continue;if(x>V||(2*x===V?n[x]%2:n[x]!==(n[V-x]||0)))ok=false}return ok}
/* '' the move is allowed, 'sum' it does not add up, 'twin' a mulle takes only the two cards, 'sp' aces, lillan and storan are not laid in builds from the hand, 'hold' no other card in hand that takes the build, 'keep' the card is needed for one's own build, 'own' whoever owns a build may not leave a card */
function why(s,m){var i=s.t,c=m[1],a=m[2]||[],V=m[3]||0,k=m[4]||0,b,B=own(s,i),j;if(m[0]==='p'){if(!a.length&&!V)return B.length?'own':'';if(V&&(V!==hv(c)||!at(s,V)))return 'sum';if(!sp(c)&&a.indexOf(twin(c))>-1&&(a.length>1||V))return 'twin';if(!KF.split(a,hv(c)))return 'sum'}
else{if(sp(c))return 'sp';if(!(V>1&&V<17)||V%1)return 'sum';if(k){b=at(s,k);if(!b||b.m||b.o===i||a.length||k+KF.v(c)!==V)return 'sum'}else if(!a.length&&!at(s,V)||!pairs(a.concat(c),V))return 'sum';if(!holds(s,i,V,c))return 'hold'}
for(j=0;j<B.length;j++)if(!(m[0]==='p'&&B[j].v===V)&&!holds(s,i,B[j].v,c))return 'keep';return ''}
function play(s,m,R){var a,k;if(!m)return false;if(m[0]==='ny'){if(s.ph!=='klar')return false;deal(s,R);return true}if(s.ph!=='spel'||m[0]!=='p'&&m[0]!=='b'||s.h[s.t].indexOf(m[1])<0)return false;a=m[2]||[];if(!Array.isArray(a))return false;for(k=0;k<a.length;k++)if(s.tbl.indexOf(a[k])<0||a.indexOf(a[k])!==k)return false;if(why(s,m))return false;ap(s,m);return true}
function ap(s,m){var i=s.t,z=side(i),c=m[1],a=m[2]||[],b,g,tab=0,mu=0,k;KO.rm(s.h[i],c);s.nr++;if(a.length)s.tbl=KF.less(s.tbl,a);
if(m[0]==='b'){g=a.concat(c);s.la[i]=['b',c,g,m[3]];if(m[4]){b=at(s,m[4]);KO.rm(s.bd,b);g=b.c.concat(g)}b=at(s,m[3]);if(b){b.c=b.c.concat(g);b.m=1;b.o=i}else s.bd.push({v:m[3],c:g,m:m[4]?0:g.reduce(function(t,x){return t+KF.v(x)},0)>m[3]?1:0,o:i})}
else if(a.length||m[3]){if(m[3]){b=at(s,m[3]);KO.rm(s.bd,b);a=a.concat(b.c)}if(a.indexOf(twin(c))>-1&&(sp(c)||a.length===1))mu=hv(c);if(!s.tbl.length&&!s.bd.length)tab=1;g=pts(a)+pc(c)+tab+mu;s.cp[z]=s.cp[z].concat(a,[c]);s.tb[z]+=tab;s.mu[z]+=mu;s.pt[z]+=g;s.lt=i;s.la[i]=['t',c,a.slice(),tab,mu,g]}
else{s.tbl.push(c);s.la[i]=['l',c]}
s.t=(i+1)%s.n;if(!s.h[s.t].length){if(s.st.length)hand(s);else{s.rest=pts(s.tbl);if(s.lt>=0){z=side(s.lt);s.cp[z]=s.cp[z].concat(s.tbl);s.pt[z]+=s.rest;s.tbl=[]}s.gp=s.pt.slice();s.to=s.to.map(function(x,j){return x+s.gp[j]});s.t=-1;s.ph=s.gn<s.gl?'klar':'slut'}}}
/* captures with one card */
function caps(s,c,mx){var V=hv(c),t=s.tbl,w=twin(c),o=[],b=at(s,V)?V:0,P;if(!sp(c)&&t.indexOf(w)>-1){o.push(['p',c,[w],0]);t=t.filter(function(x){return x!==w})}P=KF.packs(t,V,mx||12);P.forEach(function(a){o.push(['p',c,a,b])});if(b)o.push(['p',c,[],b]);return o}
function blds(s,c){var o=[],seen={},V,x=KF.v(c),i=s.t;function add(m){var k=m.slice(2).join('/');if(!seen[k]&&!why(s,m)){seen[k]=1;o.push(m)}}if(sp(c))return o;for(V=2;V<17;V++){if(!holds(s,i,V,c))continue;if(x===V&&at(s,V))add(['b',c,[],V,0]);s.tbl.forEach(function(t){if(x===V?KF.v(t)!==V:x+KF.v(t)!==V)return;var r=KF.less(s.tbl,[t]),u=[t];add(['b',c,[t],V,0]);/* and everything else on the table that fits */r.forEach(function(q,j){if(u.indexOf(q)>-1)return;if(KF.v(q)===V){u.push(q);return}for(var l=j+1;l<r.length;l++)if(u.indexOf(r[l])<0&&KF.v(r[l])+KF.v(q)===V){u.push(q,r[l]);return}});add(['b',c,u,V,0])});if(V>x)s.bd.forEach(function(b){if(b.v+x===V)add(['b',c,[],V,b.v])})}return o}
function legal(s){if(s.ph==='klar')return[['ny']];if(s.ph!=='spel')return[];return KO.flat(s.h[s.t].map(function(c){return[['p',c,[],0]].concat(caps(s,c),blds(s,c))})).filter(function(m){return !why(s,m)})}
/* what a move is worth at once */
function now(s,m){var c=m[1],a=m[2],b;if(m[0]==='b')return .25+.35*(pts(a)+pc(c));if(!a.length&&!m[3])return -.3-pc(c)-.06*KF.v(c)-(sp(c)?.7:0);b=m[3]?at(s,m[3]).c:[];return pts(a)+pts(b)+pc(c)+.04*(a.length+b.length)+(a.length===s.tbl.length&&s.bd.length===(m[3]?1:0)?1:0)+((sp(c)?a.concat(b).indexOf(twin(c))>-1:!m[3]&&a.length===1&&a[0]===twin(c))?hv(c):0)}
/* a quick move from one's own hand and the table */
function fast(s,R){var h=s.h[s.t],o=[],i,c,V,w,t,q,b,j,x,T=s.tbl;function add(m){m.z=now(s,m)+R(10)*.02;o.push(m)}for(i=0;i<h.length;i++){c=h[i];V=hv(c);b=0;for(j=0;j<s.bd.length;j++)if(s.bd[j].v===V)b=V;t=T;add(['p',c,[],0]);if(!sp(c)){w=twin(c);if(T.indexOf(w)>-1){add(['p',c,[w],0]);t=KF.less(T,[w])}for(j=0;j<t.length;j++){x=KF.v(t[j])+V;if(x<17&&holds(s,s.t,x,c)){add(['b',c,[t[j]],x,0]);break}}}q=KF.quick(t,V);if(q.length||b)add(['p',c,q,b])}
o.sort(function(a,b){return b.z-a.z});for(i=0;i<o.length;i++)if(!why(s,o[i]))return o[i];return legal(s)[0]||['p',h[0],[],0]}
/* in a guessed deal, whoever owns a build has a card that takes it */
function fix(s,me,R){s.bd.forEach(function(b){var o=b.o,h=s.h[o],i,k,P,x;if(o===me||holds(s,o,b.v,-1))return;P=s.h.filter(function(q,j){return j!==o&&j!==me}).concat([s.st]);for(i=0;i<P.length;i++)for(k=0;k<P[i].length;k++)if(hv(P[i][k])===b.v){x=h.findIndex(function(c){return !s.bd.some(function(q){return q.o===o&&q.v===hv(c)})});if(x<0)x=0;var t=h[x];h[x]=P[i][k];P[i][k]=t;return}})}
function gain(s,i){var z=side(i),g=s.pt[z]-s.pt[1-z];if(s.ph==='spel'){s.bd.forEach(function(b){g+=(side(b.o)===z?.6:-.6)*(pts(b.c)+.5)});if(s.lt>=0)g+=(side(s.lt)===z?.15:-.15)*pts(s.tbl)}return g}
function cpu(v,lv,R){var L=legal(v),hd=v.hd;if(L.length<2)return L[0];if(!lv)return R(4)?KO.best(L,function(m){return m[0]==='b'?.3:!m[2].length&&!m[3]?-.05*KF.v(m[1]):m[2].length+(m[3]?2:0)+pts(m[2])},R):KO.pick(L,R);L.forEach(function(m){m.z=now(v,m)});L=L.sort(function(a,b){return b.z-a.z}).slice(0,16).map(function(m){return m.slice()});
return KO.roll(SP.mulle,v,L,R,{n:Math.max(3,Math.round(KO.NS*.7)),all:KO.D104,fast:fast,fix:fix,stop:function(s){return s.hd!==hd},gain:gain})}
function cards(s){return KO.flat(s.h).concat(KO.flat(s.cp),s.st,s.tbl,KO.flat(s.bd.map(function(b){return b.c})))}
return{ver:1,start:start,legal:legal,play:play,ap:ap,view:KO.view,cpu:cpu,cards:cards,why:why,caps:caps,blds:blds,now:now,hv:hv,sp:sp,pc:pc,pts:pts,twin:twin,at:at,own:own,fast:fast}})();
