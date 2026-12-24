/* Finns i sjön (Go Fish). Move: ['f',player,rank 0-12]. st = the lake, bk = ranks laid down per player.
What everyone has heard is kept too, so that the computer can remember it like an attentive player: mi[i][r] = cards of rank r player i is known to hold, no[i][r] = cards drawn in secret since player i was known to have none (-1 not known).
lq = last question {a: who asked, b: whom, r: rank, n: cards given, d: drew the rank asked for}, dr = card the last asker drew (hidden from the others unless it was shown), gt = cards given in the last question */
SP.sjon=(function(){
function rk(c){return c%13}
function start(o,R){var n=o.n,k=KO.deck(R),i,j,s={ver:1,n:n,lv:o.lv,h:[],bk:[],mi:[],no:[],la:KO.fill(n,null),lq:null,dr:-1,gt:[],nr:0,ph:'spel'};for(i=0;i<n;i++){s.h.push([]);s.bk.push([]);s.mi.push(KO.fill(13,0));s.no.push(KO.fill(13,-1))}for(j=0;j<(n<4?7:5);j++)for(i=0;i<n;i++)s.h[i].push(k.pop());s.st=k;s.D=R(n);s.t=(s.D+1)%n;for(i=0;i<n;i++)tidy(s,i);return s}
/* a card from the lake that the others do not see */
function draw(s,i){if(!s.st.length)return -1;var c=s.st.pop();s.h[i].push(c);s.no[i]=s.no[i].map(function(x){return x<0?x:x+1});return c}
/* lay down fours, and take a card when the hand is empty */
function tidy(s,i){var n=KO.fill(13,0),r;s.h[i].forEach(function(c){n[rk(c)]++});for(r=0;r<13;r++)if(n[r]===4){s.h[i]=s.h[i].filter(function(c){return rk(c)!==r});s.bk[i].push(r);s.mi.forEach(function(m,j){m[r]=0;s.no[j][r]=0})}if(!s.h[i].length)draw(s,i)}
function play(s,m,R){var i=s.t,b=m[1],r=m[2],g,c,more=false;if(s.ph!=='spel'||m[0]!=='f'||!(b>=0&&b<s.n)||b===i||!s.h[b].length||!s.h[i].some(function(x){return rk(x)===r}))return false;
g=s.h[b].filter(function(x){return rk(x)===r});s.mi[i][r]=Math.max(1,s.mi[i][r]);s.no[i][r]=-1;s.mi[b][r]=0;s.no[b][r]=0;s.dr=-1;s.gt=g;s.lq={a:i,b:b,r:r,n:g.length,d:0};
if(g.length){s.h[b]=s.h[b].filter(function(x){return rk(x)!==r});s.h[i]=s.h[i].concat(g);s.mi[i][r]+=g.length;more=true}else{c=draw(s,i);s.dr=c;if(c>=0&&rk(c)===r){s.lq.d=1;s.mi[i][r]++;more=true}}
s.la.fill(null);s.la[i]=['f',b,r];s.nr++;tidy(s,i);tidy(s,b);if(s.bk.reduce(function(a,x){return a+x.length},0)===13){s.t=-1;s.ph='slut';return true}
if(!more)i=(i+1)%s.n;while(!s.h[i].length)i=(i+1)%s.n;s.t=i;return true}
function legal(s){var o=[],q={},i;if(s.ph!=='spel')return o;s.h[s.t].forEach(function(c){q[rk(c)]=1});for(i=0;i<s.n;i++)if(i!==s.t&&s.h[i].length)Object.keys(q).forEach(function(r){o.push(['f',i,+r])});return o}
function view(s,p){var v=KO.view(s,p);if(v.dr>=0&&v.lq.a!==p&&!v.lq.d)v.dr=-1;return v}
function cpu(v,lv,R){var L=legal(v),i=v.t,own=KO.fill(13,0),un=v.st.length;if(!lv)return KO.pick(L,R);v.h[i].forEach(function(c){own[rk(c)]++});v.h.forEach(function(h,j){if(j!==i)un+=h.length-v.mi[j].reduce(function(a,b){return a+b},0)});
return KO.best(L,function(m){var b=m[1],r=m[2],k=v.mi[b][r],o=0,x=v.no[b][r],left,h,p;if(k)return 10+k+(own[r]+k===4?5:0)+own[r]*.1;v.mi.forEach(function(q,j){if(j!==i)o+=q[r]});left=4-own[r]-o;if(left<=0)return-1;h=x>=0?Math.min(x,v.h[b].length):v.h[b].length-v.mi[b].reduce(function(a,c){return a+c},0);p=un>0?1-Math.pow(1-Math.min(1,left/un),Math.max(0,h)):0;return p*(1+own[r]*.35)},R)}
function cards(s){var a=KO.flat(s.h).concat(s.st);s.bk.forEach(function(b){b.forEach(function(r){for(var x=0;x<4;x++)a.push(x*13+r)})});return a}
return{ver:1,start:start,legal:legal,play:play,view:view,cpu:cpu,cards:cards,rk:rk}})();
