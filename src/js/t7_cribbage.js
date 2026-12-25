/* Cribbage for two, six cards. Moves: ['k',[two cards]] to the crib, ['p',card] in the play, ['v'] go on to the next hand when they are counted, ['go'] when the table acts by itself.
sg: 'k' crib, 'p' play, 'v' the hands are shown. D = dealer (owns the crib), cb = cards each put in the crib, up = start card (-1 before), kp = the four cards each kept, rd = this round of the play [seat,card], ct = its count, pd = all played, ev = points of the last play [kind,points,seat], gd = seat that could not go on (-1), sw = which hand is shown (0 the other player's, 1 the dealer's, 2 the crib), sc = its points, bk = totals before the last points, gl = 61 or 121 */
SP.cribbage=(function(){
function val(c){return Math.min(10,c%13+1)}
/* points of a hand with the start card: f fifteens, p pairs, r runs, l flush, k jack in the suit of the start card */
function count(h,up,crib){var a=up<0?h.slice():h.concat(up),n=a.length,o={f:0,p:0,r:0,l:0,k:0},i,j,m,t,N=[],V=a.map(val);for(m=1;m<1<<n;m++){t=0;for(i=0;i<n;i++)if(m>>i&1)t+=V[i];if(t===15)o.f+=2}for(i=0;i<n;i++)for(j=i+1;j<n;j++)if(a[i]%13===a[j]%13)o.p+=2;for(i=0;i<15;i++)N.push(0);a.forEach(function(c){N[c%13]++});for(i=0;i<13;i=j+1){t=1;for(j=i;N[j];j++)t*=N[j];if(j-i>2)o.r+=(j-i)*t}
if(h.length===4&&h.every(function(c){return(c/13|0)===(h[0]/13|0)}))o.l=up>=0&&(up/13|0)===(h[0]/13|0)?5:crib?0:4;if(up>=0&&h.some(function(c){return c%13===10&&(c/13|0)===(up/13|0)}))o.k=1;o.t=o.f+o.p+o.r+o.l+o.k;return o}
/* points for the last card of a round, as a list [kind,points]. 31 and the last card are added by the play */
function peg(a){var o=[],n=a.length,t=0,i,k=1,m,b;a.forEach(function(c){t+=val(c)});if(t===15)o.push(['15',2]);while(k<n&&a[n-1-k]%13===a[n-1]%13)k++;if(k>1)o.push(['par',k*(k-1)]);for(m=n;m>2;m--){b=a.slice(n-m).map(function(c){return c%13}).sort(function(x,y){return x-y});for(i=1;i<m&&b[i]===b[i-1]+1;i++);if(i===m){o.push(['run',m]);break}}return o}
function start(o,R){var s={ver:1,n:2,lv:o.lv,gl:o.gl,gv:0,D:R(2),to:[0,0],bk:[0,0]};deal(s,R);return s}
function deal(s,R){var k=KO.deck(R);s.gv++;s.D=1-s.D;s.h=[k.splice(0,6),k.splice(0,6)];s.st=k;s.cb=[[],[]];s.kp=[[],[]];s.up=-1;s.rd=[];s.ct=0;s.pd=[];s.ev=[];s.gd=-1;s.sw=-1;s.sc=null;s.la=[null,null];s.nr=0;s.sg='k';s.ph='spel';s.t=0}
/* true when the game is over */
function add(s,i,p){s.bk=s.to.slice();s.to[i]=Math.min(s.gl,s.to[i]+p);if(s.to[i]>=s.gl){s.ph='slut';s.t=-1;s.wi=i;return true}return false}
function able(s,i){return s.h[i].some(function(c){return s.ct+val(c)<=31})}
function lawful(s){return s.h[s.t].filter(function(c){return s.ct+val(c)<=31})}
function play(s,m,R){var a;if(!m||s.ph!=='spel')return false;a=m[1];if(m[0]==='go'){if(s.t!==-1)return false}else if(s.t<0)return false;else if(m[0]==='k'){if(s.sg!=='k'||!Array.isArray(a)||a.length!==2||a[0]===a[1]||a.some(function(c){return s.h[s.t].indexOf(c)<0}))return false}else if(m[0]==='p'){if(s.sg!=='p'||typeof a!=='number'||lawful(s).indexOf(a)<0)return false}else if(m[0]!=='v'||s.sg!=='v')return false;ap(s,m,R);return true}
function ap(s,m,R){var i=s.t,a=m[1],e,p,o;s.nr++;if(m[0]==='k'){a.forEach(function(c){KO.rm(s.h[i],c)});s.cb[i]=a.slice();s.kp[i]=s.h[i].slice();if(!i){s.t=1;return}s.up=s.st.pop();s.sg='p';s.ev=[];s.t=1-s.D;if(s.up%13===10){s.ev=[['heel',2,s.D]];add(s,s.D,2)}return}
if(m[0]==='p'){KO.rm(s.h[i],a);s.rd.push([i,a]);s.pd.push(a);s.ct+=val(a);s.gd=-1;e=peg(s.rd.map(function(q){return q[1]}));if(s.ct===31)e.push(['31',2]);o=1-i;if(s.ct<31&&!able(s,o)){if(able(s,i))s.gd=o;else e.push(['last',1])}s.ev=e.map(function(q){return[q[0],q[1],i]});p=e.reduce(function(t,q){return t+q[1]},0);s.la[i]=[a,p];if(p&&add(s,i,p))return;
s.t=s.ct===31||!able(s,0)&&!able(s,1)?-1:s.gd<0?o:i;return}
if(m[0]==='go'){if(s.h[0].length+s.h[1].length){o=1-s.rd[s.rd.length-1][0];s.rd=[];s.ct=0;s.ev=[];s.gd=-1;s.t=s.h[o].length?o:1-o}else{s.rd=[];s.ev=[];s.sg='v';s.sw=-1;show(s)}return}
if(s.sw<2)show(s);else deal(s,R)}
function show(s){var i;s.sw++;i=s.sw===0?1-s.D:s.D;s.sc=s.sw<2?count(s.kp[i],s.up,0):count(s.cb[0].concat(s.cb[1]),s.up,1);s.t=0;if(s.sc.t)add(s,i,s.sc.t)}
function legal(s){var h,o=[];if(s.ph!=='spel')return o;if(s.t<0)return[['go']];if(s.sg==='v')return[['v']];h=s.h[s.t];if(s.sg==='k'){h.forEach(function(a,i){h.slice(i+1).forEach(function(b){o.push(['k',[a,b]])})});return o}return lawful(s).map(function(c){return['p',c]})}
function view(s,p){var v=KO.view(s,p),q=1-p;if(s.sg!=='v'){v.cb[q]=KO.fill(s.cb[q].length,-1);v.kp[q]=s.kp[q].map(function(c){return s.pd.indexOf(c)>-1?c:-1})}return v}
/* quick play: the most points now, otherwise do not leave a count that gives points easily */
function fast(s,R){var L=lawful(s),i=s.t;return['p',KO.best(L,function(c){var a=s.rd.map(function(q){return q[1]}).concat(c),t=s.ct+val(c),v=t===31?2:0;peg(a).forEach(function(q){v+=q[1]});return v*10-(t===5||t===21?5:0)-(t<15&&t>4&&t!==5?1:0)+(t<5?3:0)+R(4)},R)]}
/* two cards for the crib: the average of what is kept over every start card, and of the crib with cards nobody has seen */
function toss(v,R){var h=v.h[v.t],un=KO.D52.filter(function(c){return h.indexOf(c)<0}),mine=v.D===v.t,L=legal(v),N=Math.max(12,Math.round(KO.NS*.7)),deal=[],k;for(k=0;k<N;k++)deal.push([un[R(46)],un[R(46)],un[R(46)]]);deal=deal.filter(function(d){return d[0]!==d[1]&&d[1]!==d[2]&&d[0]!==d[2]});
return KO.best(L,function(m){var a=h.filter(function(c){return m[1].indexOf(c)<0}),t=0,c=0;un.forEach(function(u){t+=count(a,u,0).t});deal.forEach(function(d){c+=count(m[1].concat(d[0],d[1]),d[2],1).t});return t/46+(mine?1:-1)*c/deal.length},R)}
function cpu(v,lv,R){var L=legal(v),h=v.h[v.t];if(L.length<2)return L[0];if(v.sg==='k')return lv?toss(v,R):R(4)?KO.best(L,function(m){return count(h.filter(function(c){return m[1].indexOf(c)<0}),-1,0).t},R):KO.pick(L,R);if(!lv)return R(3)?KO.best(L,function(m){var t=0;peg(v.rd.map(function(q){return q[1]}).concat(m[1])).forEach(function(q){t+=q[1]});return t},R):KO.pick(L,R);
var b=v.to.slice();return KO.roll(SP.cribbage,v,L,R,{n:KO.NS,all:KO.D52,fast:fast,stop:function(s){return s.sg!=='p'},gain:function(s,i){return s.ph==='slut'?s.wi===i?50:-50:s.to[i]-b[i]-(s.to[1-i]-b[1-i])}})}
function cards(s){return KO.flat(s.h).concat(s.st,KO.flat(s.cb),s.pd,s.up<0?[]:[s.up])}
return{ver:1,start:start,legal:legal,play:play,ap:ap,view:view,cpu:cpu,cards:cards,count:count,peg:peg,val:val,lawful:lawful,able:able}})();
