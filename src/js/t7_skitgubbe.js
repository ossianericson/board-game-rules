/* Skitgubbe, 2 to 4 players. Moves in phase 1: ['p',card] or ['v'] turn up the top card of the stock and play it. In phase 2: ['p',card] lead or beat, ['t'] pick up the top card.
f = phase, tb = cards on the table in order as [seat, card], a = who leads, b = who answers (phase 1), w = cards won in phase 1, tc = the last card of the stock (hidden from the others until phase 2), tw = who has it, tp = trumps in phase 2, sz = cards that fill the pile, ut = cards put aside, pl = place when out,
last = a pile that was just put aside, kn = cards that everyone has seen going to each player. Normal remembers them, as an attentive player can */
SP.skitgubbe=(function(){var hi=KO.hi;
function start(o,R){var n=o.n,k=KO.deck(R),i,s={ver:1,n:n,lv:o.lv,D:R(n),f:1,h:[],w:[],kn:[],tb:[],ut:[],tc:-1,tw:-1,tp:-1,sz:0,pl:KO.fill(n,0),la:KO.fill(n,null),nr:0,ph:'spel'};for(i=0;i<n;i++){s.h.push([]);s.w.push([]);s.kn.push([])}for(i=0;i<3*n;i++)s.h[(s.D+1+i)%n].push(k.pop());s.st=k;lead1(s,(s.D+1)%n);return s}
function lead1(s,i){s.a=i;s.b=(i+1)%s.n;s.t=i;if(!s.h[i].length)phase2(s)}
function draw(s,i){if(s.st.length>1)s.h[i].push(s.st.pop());else if(s.st.length){s.tc=s.st.pop();s.tw=i}}
function phase2(s){var i;/* an unfinished trick goes back */s.tb.forEach(function(x){s.h[x[0]].push(x[1]);s.kn[x[0]].push(x[1])});s.tb=[];for(i=0;i<s.n;i++){s.h[i]=s.h[i].concat(s.w[i]);s.w[i]=[]}s.h[s.tw].push(s.tc);s.kn[s.tw].push(s.tc);s.tp=s.tc/13|0;s.f=2;s.la=KO.fill(s.n,null);for(i=0;i<s.n;i++)if(!s.h[i].length)s.pl[i]=1;s.t=s.tw;s.sz=liv(s).length;over(s)}
function liv(s){var a=[];s.pl.forEach(function(p,i){if(!p)a.push(i)});return a}
function over(s){var a=liv(s);if(a.length>1)return false;if(a.length)s.pl[a[0]]=s.n;s.t=-1;s.ph='slut';return true}
function next(s,i){do{i=(i+1)%s.n}while(s.pl[i]);return i}
function top(s){return s.tb[s.tb.length-1][1]}
function beats(s,c,t){var z=c/13|0,y=t/13|0;return z===y?hi(c)>hi(t):z===s.tp}
function ok(s,c){return !s.tb.length||beats(s,c,top(s))}
function play(s,m,R){var i=s.t,c,x,y,w;if(s.ph!=='spel'||!m)return false;
if(m[0]==='go'){if(i!==-1||s.f!==1)return false;x=s.tb[s.tb.length-2];y=s.tb[s.tb.length-1];s.nr++;if(hi(x[1])===hi(y[1])){s.t=s.a;if(!s.h[s.a].length)phase2(s);return true}w=hi(x[1])>hi(y[1])?x[0]:y[0];s.tb.forEach(function(q){s.w[w].push(q[1]);s.kn[w].push(q[1])});s.tb=[];lead1(s,w);return true}if(i<0)return false;
if(s.f===1){if(m[0]==='v'){if(s.st.length<2)return false;c=s.st.pop();s.la[i]=['v',c]}else{c=m[1];if(m[0]!=='p'||!KO.rm(s.h[i],c))return false;s.la[i]=['p',c];draw(s,i)}s.tb.push([i,c]);s.nr++;if(s.tb.length%2===0)s.t=-1;else{s.t=s.b;if(!s.h[s.b].length)phase2(s)}return true}
if(m[0]==='t'){if(!s.tb.length)return false;s.last=null;c=s.tb.pop()[1];s.h[i].push(c);s.kn[i].push(c);s.la[i]=['t',c];s.nr++;s.t=next(s,i);if(!s.tb.length)s.sz=liv(s).length;return true}
c=m[1];if(m[0]!=='p'||s.h[i].indexOf(c)<0||!ok(s,c))return false;s.last=null;KO.rm(s.h[i],c);KO.rm(s.kn[i],c);s.tb.push([i,c]);s.la[i]=['p',c];s.nr++;if(!s.h[i].length){s.pl[i]=s.n-liv(s).length+1;if(over(s))return true}
if(s.tb.length>=s.sz){s.ut=s.ut.concat(s.tb.map(function(q){return q[1]}));s.last=s.tb;s.tb=[];s.t=s.pl[i]?next(s,i):i;s.sz=liv(s).length;s.la[i]=['f',c]}else s.t=next(s,i);return true}
function legal(s){var o;if(s.ph!=='spel')return[];if(s.t<0)return[['go']];o=s.h[s.t].filter(function(c){return s.f===1||ok(s,c)}).map(function(c){return['p',c]});if(s.f===1){if(s.st.length>1)o.push(['v'])}else if(s.tb.length)o.push(['t']);return o}
function view(s,p){var v=KO.view(s,p);if(s.f===1&&p!==s.tw)v.tc=-1;return v}
/* phase 1: how good it is to own a card. Trumps are known only to whoever holds the last card */
function u(v,c){return hi(c)-8.2+(v.tc>=0&&(c/13|0)===(v.tc/13|0)?7:0)}
function answer(v,L,c,pot){var g=u(v,L)+u(v,c)+pot;return hi(c)>hi(L)?g:hi(c)<hi(L)?-.6*g:0}
function phase1(v,R){var i=v.t,h=v.h[i],pot=0,un=[],seen={},L,N=Math.max(4,Math.round(KO.NS*.4)),o=[],k,q;v.tb.forEach(function(x,j){if(j<v.tb.length-(v.tb.length%2))pot+=u(v,x[1])});h.concat(KO.flat(v.kn),v.tb.map(function(x){return x[1]}),v.tc>=0?[v.tc]:[]).forEach(function(c){seen[c]=1});un=KO.D52.filter(function(c){return !seen[c]});
if(v.tb.length%2){L=v.tb[v.tb.length-1][1];h.forEach(function(c){o.push([answer(v,L,c,pot),['p',c]])});if(v.st.length>1)o.push([un.reduce(function(a,c){return a+answer(v,L,c,pot)},0)/un.length+.3,['v']])}
else{function ld(c){var z=0,j,b,k;for(k=0;k<N;k++){b=-1e9;q=null;for(j=0;j<Math.min(3,v.h[v.b].length);j++){var d=un[R(un.length)],a=answer(v,c,d,pot);if(a>b){b=a;q=d}}z+=q==null?0:hi(c)>hi(q)?u(v,c)+u(v,q)+pot:hi(c)<hi(q)?-.6*(u(v,c)+u(v,q)+pot):0}return z/N}h.forEach(function(c){o.push([ld(c),['p',c]])});if(v.st.length>1){L=0;for(k=0;k<6;k++)L+=ld(un[R(un.length)])/6;o.push([L,['v']])}}
return KO.best(o,function(x){return x[0]},R)[1]}
/* the usual way to play phase 2: beat as cheaply as possible, lead low */
function simple(s,R,sl){var h=s.h[s.t],b=null,bv=1e9,i,v,c,z;if(sl&&R(100)<sl){z=legal(s);return z[R(z.length)]}for(i=0;i<h.length;i++){c=h[i];if(!ok(s,c))continue;v=hi(c)+((c/13|0)===s.tp?15:0)+(s.tb.length?0:R(4));if(v<bv){bv=v;b=c}}return b==null?['t']:['p',b]}
function phase2cpu(v,R){var L=legal(v),me=v.t,N=Math.max(2,Math.round(KO.NS*.2)),S,k,i,j,un=[],seen={},w,m,q,lim=60+20*v.n;if(L.length<2)return L[0];/* one card per suit is enough to try, lowest and highest */L=L.filter(function(m){if(m[0]==='t')return true;var z=m[1]/13|0,a=L.filter(function(x){return x[0]==='p'&&(x[1]/13|0)===z}).map(function(x){return hi(x[1])}),r=hi(m[1]);return r===Math.min.apply(null,a)||r===Math.max.apply(null,a)});S=KO.fill(L.length,0);
v.h[me].concat(v.ut,v.tb.map(function(x){return x[1]})).forEach(function(c){seen[c]=1});v.kn.forEach(function(a){a.forEach(function(c){seen[c]=1})});un=KO.D52.filter(function(c){return !seen[c]});
for(k=0;k<N;k++){q=KO.mix(un.slice(),R);w=KO.cp(v);w.h=v.h.map(function(h,i){return i===me?h.slice():v.kn[i].concat(q.splice(0,h.length-v.kn[i].length))});for(i=0;i<L.length;i++){m=KO.cp(w);play(m,L[i],R);for(j=0;j<lim&&m.ph==='spel';j++)play(m,simple(m,R,8),R);S[i]+=m.pl[me]?m.pl[me]===m.n?-1:1-.1*m.pl[me]:.5-m.h[me].length/Math.max(1,KO.flat(m.h).length)*1.2}}
for(j=0,i=1;i<L.length;i++)if(S[i]>S[j]+1e-9)j=i;return L[j]}
function cpu(v,lv,R){if(v.f===1)return lv?phase1(v,R):KO.pick(legal(v),R);return lv?phase2cpu(v,R):simple(v,R,15)}
function cards(s){return KO.flat(s.h.concat(s.w)).concat(s.st,s.ut,s.tb.map(function(x){return x[1]}),s.f===1&&s.tc>=0?[s.tc]:[])}
return{ver:1,start:start,legal:legal,play:play,view:view,cpu:cpu,cards:cards,ok:ok,beats:beats}})();
