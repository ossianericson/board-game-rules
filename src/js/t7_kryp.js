/* Krypkasino, 2 to 6 players, two packs. Move: ['p',card,[table cards]], an empty list when the card takes nothing.
tbl = cards on the table, ps = pictures put aside, cp = cards each has taken, pt = penalty points so far in this game (sweeps included), tb = sweeps each, lt = who took last, gn = game, gl = number of games, hd = hands dealt, la = ['l',card] or ['t',card,taken,sweep 0-2,points] */
SP.krypkasino=(function(){var TB={2:[6,4],3:[5,5],4:[5,4],5:[4,4],6:[5,2]};
function pc(c){c%=54;return c===35?3:c<2?2:c%13===0||c<13?1:0}
function pts(a){return a.reduce(function(x,c){return x+pc(c)},0)}
/* value in hand: an ace is 14 */
function hv(c){return c%54%13?KF.v(c):14}
function start(o,R){var s={ver:1,n:o.n,lv:o.lv,gl:o.gl,gn:0,gv:0,D:R(o.n),to:KO.fill(o.n,0)};deal(s,R);return s}
function deal(s,R){var n=s.n,i,k=TB[n];s.gn++;s.D=(s.D+1)%n;s.st=KO.mix(KO.D104.slice(),R);s.h=KO.fill(n,function(){return[]});s.cp=KO.fill(n,function(){return[]});s.pt=KO.fill(n,0);s.tb=KO.fill(n,0);s.lt=-1;s.ps=[];s.gp=null;for(i=0;i<k[0]*n;i++)s.h[(s.D+1+i)%n].push(s.st.pop());s.tbl=s.st.splice(0,k[1]);s.la=KO.fill(n,null);s.nr=0;s.hd=1;s.gv++;s.ph='spel';s.t=(s.D+1)%n;aside(s)}
function aside(s){s.ps=s.ps.concat(s.tbl.filter(function(c){return KF.v(c)>10}));s.tbl=s.tbl.filter(function(c){return KF.v(c)<11})}
/* cards in hand that can clear the table: one of them must be played */
function must(s){return s.tbl.length?s.h[s.t].filter(function(c){return KF.split(s.tbl,hv(c))}):[]}
/* '' the move is allowed, 'tabbe' the table must be cleared, 'sum' it does not add up, 'more' more can be taken */
function why(s,m){var c=m[1],a=m[2]||[],V=hv(c),M=must(s);if(M.length&&(M.indexOf(c)<0||a.length<s.tbl.length))return M.indexOf(c)<0?'tabbe':'all';if(a.length&&!KF.split(a,V))return 'sum';return KF.has(KF.less(s.tbl,a),V)?'more':''}
function play(s,m,R){var a,k;if(!m)return false;if(m[0]==='ny'){if(s.ph!=='klar')return false;deal(s,R);return true}a=m[2]||[];if(s.ph!=='spel'||m[0]!=='p'||!Array.isArray(a)||s.h[s.t].indexOf(m[1])<0)return false;for(k=0;k<a.length;k++)if(s.tbl.indexOf(a[k])<0||a.indexOf(a[k])!==k)return false;if(why(s,m))return false;ap(s,m);return true}
function ap(s,m){var i=s.t,c=m[1],a=m[2]||[],n=s.n,g,k=0;KO.rm(s.h[i],c);s.nr++;if(a.length){g=pts(a)+pc(c);if(a.length===s.tbl.length){k=a.length===1&&a[0]%54===c%54?2:1;s.tb[i]++;s.pt[i]+=5*k;s.pt[(i+n-1)%n]-=5*k}s.tbl=KF.less(s.tbl,a);s.cp[i]=s.cp[i].concat(a,[c]);s.pt[i]+=g;s.lt=i;s.la[i]=['t',c,a.slice(),k,g]}else{s.tbl.push(c);s.la[i]=['l',c]}
s.t=(i+1)%n;if(!s.h[s.t].length){aside(s);if(s.st.length){s.hd++;s.gv++;for(k=0;k<4*n;k++)s.h[(s.D+1+k)%n].push(s.st.pop())}else{a=s.tbl.concat(s.ps);s.rest=pts(a);if(s.lt>=0){s.cp[s.lt]=s.cp[s.lt].concat(a);s.pt[s.lt]+=s.rest;s.tbl=[];s.ps=[]}s.gp=s.pt.slice();s.to=s.to.map(function(x,j){return x+s.gp[j]});s.t=-1;s.ph=s.gn<s.gl?'klar':'slut'}}}
/* the moves for one card */
function ways(s,c,mx){var P=KF.packs(s.tbl,hv(c),mx||40);return P.length?P.map(function(a){return['p',c,a]}):[['p',c,[]]]}
function legal(s){if(s.ph==='klar')return[['ny']];if(s.ph!=='spel')return[];var M=must(s);if(M.length)return M.map(function(c){return['p',c,s.tbl.slice()]});return KO.flat(s.h[s.t].map(function(c){return ways(s,c)}))}
/* a quick move: few points now, and a table that the next player may have to clear */
function fast(s,R){var h=s.h[s.t],b=null,bv=1e9,i,c,a,v,t,M=must(s);if(M.length)return['p',M[0],s.tbl.slice()];t=pts([]);for(i=0;i<h.length;i++){c=h[i];a=KF.quick(s.tbl,hv(c));t=0;s.tbl.forEach(function(x){if(a.indexOf(x)<0)t+=KF.v(x)});if(!a.length)t+=KF.v(c);v=(a.length?pts(a)+pc(c):-.1*pc(c))-(t>1&&t<15?1.2:0)+R(10)*.02;if(v<bv){bv=v;b=['p',c,a]}}return b}
/* my points against the average of the others: low is good */
function gain(s,i){var t=0;s.pt.forEach(function(x){t+=x});return(t-s.pt[i])/(s.n-1)-s.pt[i]}
function cpu(v,lv,R){var L=legal(v),hd=v.hd;if(L.length<2)return L[0];if(!lv)return R(3)?KO.best(L,function(m){return m[2].length?-pts(m[2])-pc(m[1])-.5:0},R):KO.pick(L,R);L=L.map(function(m){return[pts(m[2])+(m[2].length?pc(m[1]):0),m]}).sort(function(a,b){return a[0]-b[0]}).slice(0,10).map(function(x){return x[1]});
return KO.roll(SP.krypkasino,v,L,R,{n:Math.max(4,Math.round(KO.NS)),all:KO.D104,fast:fast,stop:function(s){return s.hd!==hd},gain:function(s,i){return gain(s,i)-.25*(s.ph==='spel'&&s.lt===i?pts(s.ps):0)}})}
function cards(s){return KO.flat(s.h).concat(KO.flat(s.cp),s.st,s.tbl,s.ps)}
return{ver:1,start:start,legal:legal,play:play,ap:ap,view:KO.view,cpu:cpu,cards:cards,why:why,must:must,ways:ways,hv:hv,pc:pc,pts:pts,fast:fast}})();
