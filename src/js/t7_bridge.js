/* Bridge scoring without any page access, tested in Node. Duplicate scoring: every deal stands alone.
Deal = {n level 1-7 or 0 when all passed, s strain c d h s n, w seat of declarer 0-3, x 1 / 2 doubled / 4 redoubled, t tricks taken by declarer's side, z who is vulnerable}.
z: 0 nobody, 1 seats 0+2, 2 seats 1+3, 3 both. */
/* zone for deal i (from 0) when seat first dealt deal 0: the 16 standard boards, first dealer as North. o.dealer: the dealer's pair in deals 2 and 3. o.none: never */
function brgzone(i,first,o){if(o.none)return 0;var k=(i+Math.floor(i/4))%4;if(o.dealer){k=i%4;if(k===1||k===2)return 1+(first+i)%2}return first%2&&(k===1||k===2)?3-k:k}
/* p points, to the pair that gets them (0 or 1, null when all passed), v parts [kind, points] kinds: t tricks, g game, p part score, s small slam, b grand slam, x double made, o overtricks, d down */
function brgpts(q){if(!q.n)return{to:null,p:0,v:[]};var k=q.w%2,z=!!(q.z&(1<<k)),o=q.t-6-q.n,v=[],i,n=0;
if(o<0){for(i=1;i<=-o;i++)n+=q.x===1?(z?100:50):(z?(i===1?200:300):(i===1?100:i<4?200:300))*q.x/2;return{to:1-k,p:n,v:[['d',n]]}}
var m=q.s==='c'||q.s==='d'?20:30,c=(m*q.n+(q.s==='n'?10:0))*q.x;v.push(['t',c]);v.push(c<100?['p',50]:['g',z?500:300]);
if(q.n===6)v.push(['s',z?750:500]);if(q.n===7)v.push(['b',z?1500:1000]);if(q.x>1)v.push(['x',25*q.x]);if(o)v.push(['o',o*(q.x===1?m:(z?100:50)*q.x)]);
return{to:k,p:v.reduce(function(a,y){return a+y[1]},0),v:v}}
function brgsum(r){var t=[0,0];r.forEach(function(q){var y=brgpts(q);if(y.p)t[y.to]+=y.p});return t}
