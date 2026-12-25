/* Sea battle (Sänka skepp), 10 x 10. No page access, tested in Node.
A ship is {p first square, d 0 across or 1 down, l length}. g = {a: [ships of 0, ships of 1], f: [shots at 0, shots at 1], t whose turn, touch 1 = ships may lie next to each other, again 1 = a hit gives another shot}
f: 0 not fired at, 1 miss, 2 hit, 3 sunk. The computer only gets view(g, me): the shots it has fired and which lengths are left */
var SKE=(function(){var LEN=[5,4,3,3,2];
function cells(s){var o=[],i;for(i=0;i<s.l;i++)o.push(s.p+i*(s.d?10:1));return o}
function inside(s){return s.p>=0&&s.p<100&&s.p===Math.floor(s.p)&&(s.d?(s.p/10|0)+s.l<=10:s.p%10+s.l<=10)}
function around(c){var o=[],x,y,r=c/10|0,k=c%10;for(x=Math.max(0,r-1);x<Math.min(10,r+2);x++)for(y=Math.max(0,k-1);y<Math.min(10,k+2);y++)o.push(10*x+y);return o}
/* may ship s lie there together with the others? */
function fits(s,others,touch){if(!inside(s))return false;var no={};others.forEach(function(q){cells(q).forEach(function(c){(touch?[c]:around(c)).forEach(function(k){no[k]=1})})});return cells(s).every(function(c){return !no[c]})}
function fleet(touch,R){for(;;){var a=[],i,n,s;for(i=0;i<LEN.length;i++){for(n=0;n<200;n++){s={p:R(100),d:R(2),l:LEN[i]};if(fits(s,a,touch))break}if(n===200)break;a.push(s)}if(a.length===LEN.length)return a}}
function good(a,touch){return a.length===LEN.length&&a.every(function(s,i){return s.l===LEN[i]&&fits(s,a.filter(function(q,k){return k!==i}),touch)})}
function zero(){var o=[],i;for(i=0;i<100;i++)o.push(0);return o}
function start(o,a,b,t){return{a:[a,b],f:[zero(),zero()],t:t,touch:o.touch?1:0,again:o.again?1:0}}
function left(g,w){return g.a[w].filter(function(s){return g.f[w][s.p]!==3})}
function won(g){return left(g,1).length?left(g,0).length?-1:1:0}
/* the player in turn fires at square c: a new position with .r = 1 miss, 2 hit, 3 sunk and .s = the ship that was sunk, or null */
function fire(g,c){var w=1-g.t,f,h,s;if(won(g)>=0||typeof c!=='number'||c!==Math.floor(c)||c<0||c>99||g.f[w][c])return null;f=g.f[w].slice();s=g.a[w].filter(function(q){return cells(q).indexOf(c)>-1})[0];f[c]=s?2:1;if(s&&cells(s).every(function(k){return f[k]===2}))cells(s).forEach(function(k){f[k]=3});h={a:g.a,f:w?[g.f[0],f]:[f,g.f[1]],t:g.t,touch:g.touch,again:g.again,r:f[c]};if(f[c]===3)h.s=s;if(won(h)<0&&!(g.again&&s))h.t=w;return h}
function view(g,me){return{f:g.f[1-me].slice(),l:left(g,1-me).map(function(s){return s.l}),touch:g.touch}}
/* how many ways the ships that are left can cover each square. Open hits must be explained first */
function chances(v){var w=zero(),no=[],any=v.f.indexOf(2)>-1,i,d,k,c,h,ok;for(i=0;i<100;i++)no.push(v.f[i]===1||v.f[i]===3);if(!v.touch)v.f.forEach(function(x,i){if(x===3)around(i).forEach(function(k){no[k]=true})});v.l.forEach(function(l){for(d=0;d<(l>1?2:1);d++)for(i=0;i<100;i++){if(d?(i/10|0)+l>10:i%10+l>10)continue;h=0;ok=true;for(k=0;k<l&&ok;k++){c=i+k*(d?10:1);if(no[c])ok=false;else if(v.f[c]===2)h++}if(!ok||any&&!h)continue;for(k=0;k<l;k++){c=i+k*(d?10:1);if(!v.f[c])w[c]+=h?Math.pow(12,h):1}}});return w}
function cpu(v,lv,R){var o=[],i,b,w,n;if(!lv){/* Easy fires next to a hit, otherwise anywhere */for(i=0;i<100;i++)if(v.f[i]===2)[[-10,i>9],[10,i<90],[-1,i%10>0],[1,i%10<9]].forEach(function(q){if(q[1]&&!v.f[i+q[0]])o.push(i+q[0])});if(!o.length||R(100)<15){o=[];for(i=0;i<100;i++)if(!v.f[i])o.push(i)}return o[R(o.length)]}
w=chances(v);b=Math.max.apply(null,w);/* nearly as good squares too, so that it is not the same every time */n=v.f.indexOf(2)>-1?1:.93;for(i=0;i<100;i++)if(!v.f[i]&&w[i]>=b*n)o.push(i);return o[R(o.length)]}
return{LEN:LEN,cells:cells,inside:inside,fits:fits,fleet:fleet,good:good,start:start,fire:fire,won:won,view:view,cpu:cpu,left:left,chances:chances}})();
