/* Trick games: shared play and shared thinking. Used by Whist, Hearts, Plump, Fyrmanswhist, Bismarck, Chicago and Bridge.
State: tr = cards on the table in order from seat ld, tp = trump suit or -1, tn = tricks per seat, pd = cards of finished tricks, vd = suits (bits) each seat has shown to lack, lt = last trick {c,l,w}. A full trick stays on the table with t = -1 until the move ['go'].
KO.NS = how many ways of dealing the hidden cards the Normal level tries for each decision */
KO.NS=80;
KO.trick0=function(s,ld,tp){s.tr=[];s.ld=ld;s.t=ld;s.tp=tp;s.tn=KO.fill(s.n,0);s.pd=[];s.vd=KO.fill(s.n,0);s.lt=null};
/* place in the trick of the winning card */
KO.best_=function(tr,tp){var b=0,i,x,y;for(i=1;i<tr.length;i++){x=tr[i]/13|0;y=tr[b]/13|0;if(x===y?KO.hi(tr[i])>KO.hi(tr[b]):x===tp)b=i}return b};
KO.follow=function(h,tr){if(!tr.length)return h;var z=tr[0]/13|0,a=h.filter(function(c){return(c/13|0)===z});return a.length?a:h};
/* put a card in the trick. The game has checked that it is allowed */
KO.lay=function(s,c){var i=s.t;KO.rm(s.h[i],c);if(s.tr.length&&(c/13|0)!==(s.tr[0]/13|0))s.vd[i]|=1<<(s.tr[0]/13|0);s.tr.push(c);s.t=s.tr.length===s.n?-1:(i+1)%s.n};
KO.take=function(s){var w=(s.ld+KO.best_(s.tr,s.tp))%s.n;s.lt={c:s.tr,l:s.ld,w:w};s.pd=s.pd.concat(s.tr);s.tn[w]++;s.tr=[];s.ld=s.t=w;return w};
/* Deal the unseen cards at random so that they agree with what everyone has seen: number of cards, suits a player lacks, and known cards kn {card: seat}. seen = more cards known to be out of play */
KO.guess=function(v,R,kn,seen,all){var used={},H=[],need=[],i,j,c,U=[],best=null,a,t,ok;for(i=0;i<v.n;i++){H.push(i===v.me?v.h[i].slice():[]);need.push(i===v.me?0:v.h[i].length)}
v.h[v.me].concat(v.tr||[],v.pd||[],seen||[]).forEach(function(c){used[c]=1});for(c in kn||{})if(!used[c]&&need[kn[c]]>0){H[kn[c]].push(+c);need[kn[c]]--;used[c]=1}
(all||KO.D52).forEach(function(c){if(!used[c])U.push(c)});/* cards left in the stock count as one more hand */need.push(Math.max(0,U.length-need.reduce(function(a,b){return a+b},0)));var m=v.n+1,vd=v.vd.concat(0);
for(t=0;t<12;t++){var N=need.slice(),G=KO.fill(m,function(){return[]}),x=KO.mix(U.slice(),R),bad=0;/* hardest cards first */if(t<11)x.sort(function(a,b){return fr(a)-fr(b)});for(i=0;i<x.length;i++){c=x[i];var tot=0;for(j=0;j<m;j++)if(N[j]&&(t>10||!(vd[j]>>(c/13|0)&1)))tot+=N[j];if(!tot){bad++;continue}a=R(tot);for(j=0;j<m;j++)if(N[j]&&(t>10||!(vd[j]>>(c/13|0)&1))){a-=N[j];if(a<0)break}G[j].push(c);N[j]--}if(!N.some(function(q){return q>0})){best=G;break}}
function fr(c){var k=0,j;for(j=0;j<m;j++)if(need[j]&&!(vd[j]>>(c/13|0)&1))k+=need[j];return k}
return H.map(function(h,i){return h.concat(best?best[i]:[])})};
/* A quick, sensible card. h = own hand, L = allowed cards, tr, tp, last = nobody plays after, w = 1 wants tricks, -1 avoids them, 2 wants the last one, own = my side is winning the trick, pv = penalty of a card or null, top(c) = nobody can beat it, r = random number 0-99 */
KO.quick=function(L,tr,tp,last,w,own,pv,top,r){var i,c,z,v,b=-1,bv=-1e9,W,ws,hw,win,cnt;if(L.length<2)return L[0];
if(!tr.length&&w!==2){cnt=[0,0,0,0];for(i=0;i<L.length;i++)cnt[L[i]/13|0]++;for(i=0;i<L.length;i++){c=L[i];z=c/13|0;v=KO.hi(c);if(w>0){v=top(c)?60+(z===tp?-8:0)+(r<15?-60:0):cnt[z]*4-v+(z===tp?-6:0)}else v=-3*v-cnt[z]*2-(pv?pv(c)*2:0)-(z===tp?6:0);if(v>bv){bv=v;b=c}}return b}
/* 2: only the last trick counts, so high cards are saved most of the time */if(w===2){for(i=0;i<L.length;i++){v=(r<25?1:-1)*KO.hi(L[i]);if(v>bv){bv=v;b=L[i]}}return b}W=tr[KO.best_(tr,tp)];ws=W/13|0;hw=KO.hi(W);z=tr[0]/13|0;
for(i=0;i<L.length;i++){c=L[i];var s=c/13|0,k=KO.hi(c);win=s===ws?k>hw:s===tp;if(w>0){if(win)v=own&&(last||hw>11||s!==z)?-20-k:last?40-k-(s===tp&&z!==tp?0:0):s===tp&&z!==tp?38-k:top(c)?50:tr.length===1&&k<13?4-k*.5:20+k*.4;else v=(s===tp?-12:0)-k-(pv?0:0)}
else{if(!win)v=20+k+(s===z?0:6)+(pv?pv(c)*3:0);else v=last?k-(pv?pv(c)*3:0):-k-(pv?pv(c)*2:0)}
if(v>bv){bv=v;b=c}}return b};
/* Play a guessed deal to the end with KO.quick. o: want(i,tn) -> 1 or -1, side(i), pv, nolead (suit that may not be led until it has been played, br = it has) */
KO.sim=function(H,tr,ld,t,tp,tn,pp,o,R){var n=H.length,L,c,i,b,w=-1,own,br=o.br,z;H=H.map(function(h){return h.slice()});tr=tr.slice();tn=tn.slice();pp=pp?pp.slice():null;
function top(c){var z=c/13|0,k=KO.hi(c),i,j,h;for(i=0;i<n;i++)if(i!==t){h=H[i];for(j=0;j<h.length;j++)if((h[j]/13|0)===z&&KO.hi(h[j])>k)return false}return true}
for(;;){if(tr.length===n){b=KO.best_(tr,tp);w=(ld+b)%n;tn[w]++;if(pp)for(i=0;i<n;i++)pp[w]+=o.pv(tr[i]);tr=[];ld=t=w}if(!H[t].length)break;L=KO.follow(H[t],tr);if(!tr.length&&o.nolead>=0&&!br){z=L.filter(function(c){return(c/13|0)!==o.nolead});if(z.length)L=z}
own=false;if(tr.length&&o.side)own=o.side((ld+KO.best_(tr,tp))%n)===o.side(t);c=KO.quick(L,tr,tp,tr.length===n-1,o.want(t,tn,H[t].length),own,o.pv||null,top,R(100));if(o.nolead>=0&&(c/13|0)===o.nolead)br=true;KO.rm(H[t],c);tr.push(c);t=(t+1)%n}return{tn:tn,pp:pp,lw:w}};
/* The Normal level: try every allowed card in many guessed deals and keep the best. o as in KO.sim, and score(tn,pp,winner of the last trick) from the view of the player, kn, seen */
/* v.pl = the hand the card comes from, when that is not one's own (dummy in bridge) */
KO.think=function(v,L,o,R){if(L.length<2)return L[0];var p=v.pl==null?v.me:v.pl,sum=KO.fill(L.length,0),k,i,H,h,tr,r,N=Math.max(2,Math.round(KO.NS*(o.k||1)));for(k=0;k<N;k++){H=KO.guess(v,R,o.kn,o.seen);if(o.fix)H=o.fix(H)||H;for(i=0;i<L.length;i++){h=H.slice();h[p]=H[p].filter(function(c){return c!==L[i]});tr=v.tr.concat(L[i]);var q=o;if(o.nolead>=0&&!o.br&&(L[i]/13|0)===o.nolead){q={};for(var z in o)q[z]=o[z];q.br=true}r=KO.sim(h,tr,v.ld,(p+1)%v.n,v.tp,v.tn,o.pp||null,q,R);sum[i]+=o.score(r.tn,r.pp,r.lw)}}
var b=0;for(i=1;i<L.length;i++)if(sum[i]>sum[b]+1e-9||Math.abs(sum[i]-sum[b])<1e-9&&KO.hi(L[i])<KO.hi(L[b]))b=i;return L[b]};
/* The Easy level: only looks at its own hand and the cards on the table */
KO.easy=function(v,L,o,R){var own=v.tr.length>0&&o.side&&o.side((v.ld+KO.best_(v.tr,v.tp))%v.n)===o.side(v.t);if(R(100)<(o.slip==null?12:o.slip))return KO.pick(L,R);return KO.quick(L,v.tr,v.tp,v.tr.length===v.n-1,o.want(v.t,v.tn,v.h[v.t].length),own,o.pv||null,function(c){return c%13===0},R(100))};
