/* Dice in 3D on a canvas: six sides, and 4, 8, 10, 12 and 20. What to call:
   D3.show(canvas, items, roll)  draws the dice where their elements are; the elements stay as buttons and labels.
   item {el, f: side 0-5 that is up, set: name of the set, S: six sides, bg, fg, mk: ring color, tk: faded, blank}. f is 0-19 for a D20. A D4 has no side up: its number is the one at the top corner
   side {p: pips 1-6} or {t: text or emoji} and c: own color or nothing. The number of sides in S decides the shape
   roll {ids, toss: thrown over the table (else rolled where they are), done}  The sides are drawn at random by the caller, before.
   World: x right, y towards the viewer, z up. One unit is half a die. Everything down to "drawing" is without page access, tested in test_dice3d.js. */
var D3=(function(){
var sin=Math.sin,cos=Math.cos,PI=Math.PI,abs=Math.abs,max=Math.max,min=Math.min,sqrt=Math.sqrt,ran=Math.random;
function len(v){var s=0;for(var i=0;i<v.length;i++)s+=v[i]*v[i];return sqrt(s)}
function mul(a,b){return[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]]}
function unit(q){var l=len(q);return q.map(function(x){return x/l})}
function ax(v,a){var l=len(v)||1,s=sin(a/2)/l;return[cos(a/2),v[0]*s,v[1]*s,v[2]*s]}
function rot(q,v){var w=q[0],x=q[1],y=q[2],z=q[3],a=2*(y*v[2]-z*v[1]),b=2*(z*v[0]-x*v[2]),c=2*(x*v[1]-y*v[0]);return[v[0]+w*a+y*c-z*b,v[1]+w*b+z*a-x*c,v[2]+w*c+x*b-y*a]}
function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function dt(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function mix_(a,b,t){return a.map(function(x,i){return x+(b[i]-x)*t})}
function slerp(a,b,t){var k=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];if(k<0){b=b.map(function(x){return -x});k=-k}if(k>.9995)return unit(mix_(a,b,t));var o=Math.acos(k),s=sin(o),p=sin((1-t)*o)/s,r=sin(t*o)/s;return a.map(function(x,i){return x*p+b[i]*r})}
/* FN directions, FI the side printed there: opposite sides of an ordinary die add up to 7 */
var FN=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],FI=[0,5,1,4,2,3],FU=FN.map(function(n){return n[2]?[1,0,0]:[n[1],-n[0],0]}),COR=[],SYM=[],RR=.24,IN=1-RR;
[-1,1].forEach(function(x){[-1,1].forEach(function(y){[-1,1].forEach(function(z){COR.push([x,y,z])})})});
for(var i=0;i<4;i++)[[[1,0,0],0],[[1,0,0],PI/2],[[1,0,0],PI],[[1,0,0],-PI/2],[[0,1,0],PI/2],[[0,1,0],-PI/2]].forEach(function(b){SYM.push(mul(ax(b[0],b[1]),ax([0,0,1],i*PI/2)))});
function top(q){var b=0,m=-2;FN.forEach(function(n,i){var z=rot(q,n)[2];if(z>m){m=z;b=i}});return b}
function up(q){return FI[top(q)]}
/* turns of the die onto itself that put side f in direction k */
function swaps(f,k){var n=FN[FI.indexOf(f)];return SYM.filter(function(s){return dt(rot(s,n),FN[k])>.9})}
function some(a){return a[Math.floor(ran()*a.length)]}
function yaw(){return ax([0,0,1],(ran()-.5)*.26)}
/* side f up, almost straight. Text needs to be the right way up, so then the turn is not random */
function rest(f,txt){var a=swaps(f,4),u=FU[FI.indexOf(f)];return mul(yaw(),txt?a.filter(function(s){return rot(s,u)[0]>.9})[0]:some(a))}
function flat(q){var n=rot(q,FN[top(q)]),a=cross(n,[0,0,1]),l=len(a);return l<1e-6?q:mul(ax(a,Math.asin(min(1,l))),q)}
/* height of the middle when the lowest corner touches the table */
function sup(q){return max.apply(null,COR.map(function(c){return -rot(q,c)[2]}))*IN+RR}
function cl(t){return max(0,min(1,t))}
/* the other shapes. V corners, F sides {n outward, D distance, c its corners in order, w reading direction down, v index of its value}, E edges {a, b sides, u, w corners}, r rounding, h how high the middle of the picture lies.
   Every side is equally far from the middle, so the inner shape that the rounding is laid around is the same shape made smaller (k) */
var KIN={},PHI=(1+sqrt(5))/2,RAD={4:.56,8:.86,10:.9,12:1.04,20:1.08};
function kin(n){if(n===6)return null;if(KIN[n])return KIN[n];var V=[],F=[],E=[],i,j,k,a,s=[-1,1];
if(n===4)V=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]];else if(n===8)FN.forEach(function(v){V.push(v.slice())});
else if(n===10){for(i=0;i<10;i++)V.push([cos(i*PI/5),sin(i*PI/5),i%2?.112:-.112]);a=.112*(1+cos(PI/5))/(1-cos(PI/5));V.push([0,0,a],[0,0,-a])}
else s.forEach(function(x){s.forEach(function(y){if(n===20)V.push([0,x,y*PHI],[x,y*PHI,0],[y*PHI,0,x]);else{V.push([0,x/PHI,y*PHI],[x/PHI,y*PHI,0],[y*PHI,0,x/PHI]);s.forEach(function(z){V.push([x,y,z])})}})});
/* a side is a plane through three corners with nothing outside it */
for(i=0;i<V.length;i++)for(j=i+1;j<V.length;j++)for(k=j+1;k<V.length;k++){var c=cross([0,1,2].map(function(q){return V[j][q]-V[i][q]}),[0,1,2].map(function(q){return V[k][q]-V[i][q]})),l=len(c);if(l<1e-6)continue;c=c.map(function(x){return x/l});var D=dt(c,V[i]);if(D<0){D=-D;c=c.map(function(x){return -x})}if(D<1e-6||V.some(function(v){return dt(v,c)>D+1e-6})||F.some(function(f){return dt(f.n,c)>.9999}))continue;F.push({n:c,D:D,c:V.map(function(v,q){return q}).filter(function(q){return dt(V[q],c)>D-1e-6})})}
var z=RAD[n]/F[0].D;V=V.map(function(v){return v.map(function(x){return x*z})});
F.forEach(function(f){f.D=RAD[n];var o=f.n,x=unit([0,1,2].map(function(q){return V[f.c[0]][q]-o[q]*f.D})),y=cross(o,x);f.c.sort(function(p,q){return ang(V[p])-ang(V[q])});function ang(v){return Math.atan2(dt(v,y),dt(v,x))}});
F.forEach(function(f,i){F.forEach(function(g,j){if(j<=i)return;var c=f.c.filter(function(q){return g.c.indexOf(q)>-1});if(c.length===2)E.push({a:i,b:j,u:c[0],w:c[1]})})});
/* values: opposite sides add up to one more than the number of sides, low and high mixed. On a D4 the value belongs to the corner that is not on the side */
var m=0;F.forEach(function(f,i){if(n===4){f.v=[0,1,2,3].filter(function(q){return f.c.indexOf(q)<0})[0];return}if(f.v!=null)return;f.v=m%2?n-1-m:m;m++;F.forEach(function(g){if(dt(g.n,f.n)<-.9999)g.v=n-1-f.v})});
F.forEach(function(f){var c=n===10?f.c.filter(function(q){return q>9})[0]:f.c[0],v=V[c];f.w=unit([0,1,2].map(function(q){return(f.n[q]*f.D-v[q])*(n===10?-1:1)}));/* how far it is from the middle of the side to its edge */var r=9;f.c.forEach(function(q,i){var a=V[q],b=V[f.c[(i+1)%f.c.length]],e=[0,1,2].map(function(k){return(a[k]+b[k])/2-f.n[k]*f.D}),t=unit([0,1,2].map(function(k){return b[k]-a[k]})),d=dt(e,t);r=min(r,len(e.map(function(x,k){return x-t[k]*d})))});f.r=r});
var R=n===4?.13:.11;return KIN[n]={n:n,V:V,F:F,E:E,r:R,k:1-R/RAD[n],h:n===4?.42:.25}}
/* turn so that direction n (seen on the die) points up and direction w points at the viewer */
function stand(n,w){var c=cross(n,[0,0,1]),l=len(c),q=l<1e-6?n[2]>0?[1,0,0,0]:[0,1,0,0]:ax(c,Math.atan2(l,n[2])),v=rot(q,w);return mul(ax([0,0,1],PI/2-Math.atan2(v[1],v[0])),q)}
function rest_(K,f){if(K.n===4){/* corner f up, one of the three sides around it towards the viewer */var g=some(K.F.filter(function(x){return x.v!==f}));return mul(ax([0,0,1],(ran()-.5)*.16),stand(unit(K.V[f]),g.n))}var F=K.F.filter(function(x){return x.v===f})[0];return mul(yaw(),stand(F.n,F.w))}
function up_(K,q){var b=0,m=-9;if(K.n===4)K.V.forEach(function(v,i){var z=rot(q,v)[2];if(z>m){m=z;b=i}});else K.F.forEach(function(f){var z=rot(q,f.n)[2];if(z>m){m=z;b=f.v}});return b}
function sup_(K,q){var m=-9;K.V.forEach(function(v){m=max(m,-rot(q,v)[2])});return m*K.k+K.r}
/* both make a function of the time in seconds that moves the dice d {q,x,y,z} and says if it goes on. Its .hits are the knocks to be heard: [seconds, strength 0-1, 1 if die against die]. k = [{d, to:[x,y], f, txt}] */
function hop(k){var M=k.map(function(m,i){return{d:m.d,K:m.d.K,s:m.to,a:m.d.q,b:m.d.K?rest_(m.d.K,m.f):rest(m.f,m.txt),x:[-1-ran(),(ran()-.5)*1.2,(ran()-.5)*.8],n:(ran()<.5?4:6)*PI*(ran()<.8?1:-1),t0:min(.055*i,.4*i/k.length),T:.92+ran()*.16,h:3.1+ran()*1.2,dx:(ran()-.5)*.5}});
var go=function(t){var on=false;M.forEach(function(m){var u=cl((t-m.t0)/m.T),e=1-Math.pow(1-u,2.2),d=m.d,b=0,j;d.q=unit(mul(ax(m.x,m.n*(e-1)),slerp(m.a,m.b,cl(u*1.5))));if(u<.58){j=u/.58;b=4*j*(1-j)*m.h}else if(u<.84){j=(u-.58)/.26;b=.8*j*(1-j)*m.h}d.x=m.s[0]+sin(u*PI)*m.dx;d.y=m.s[1]-sin(u*PI)*.5;d.z=(m.K?sup_(m.K,d.q):sup(d.q))+b;d.hi=cl((u-.72)/.28);if(u<1)on=true});return on};go.hits=[];M.forEach(function(m){var a=m.t0+m.T*.58,b=m.t0+m.T*.84;go.hits.push([a,.4+m.h*.12,0],[a+.018+ran()*.02,.4,0],[b,.45,0],[b+.016+ran()*.016,.25,0],[m.t0+m.T*.92,.22,0],[m.t0+m.T*.97,.12,0])});return go}
/* a throw, worked out before it is shown. x0, x1: the sides, y0: the dice's own row */
function simulate(k,x0,x1,y0){var now=0,G=150,h=1/480,far=max(2,y0-15),near=y0-3.4,B=k.map(function(m){return{p:[m.to[0],m.to[1],m.d.z+.05],q:m.d.q,v:[((x0+x1)/2-m.to[0])*.7+(ran()-.5)*9,-27-ran()*9,20+ran()*7],w:[17+ran()*10,(ran()-.5)*16,(ran()-.5)*12],f:[]}}),still=0,n=0,H=[];
function hit(b,r,n,pen,e,mu){var c=cross(b.w,r),v=[b.v[0]+c[0],b.v[1]+c[1],b.v[2]+c[2]],vn=dt(v,n),i;for(i=0;i<3;i++)b.p[i]+=n[i]*pen*.35;if(vn>=0)return;if(vn<-5&&now-(b.h||-1)>.03){b.h=now;H.push([now,min(1,-vn/34)*(n[2]?1:.6),0])}var rn=cross(r,n),j=-(1+(vn<-3?e:0))*vn/(1+1.5*dt(rn,rn)),t=[v[0]-vn*n[0],v[1]-vn*n[1],v[2]-vn*n[2]],tl=len(t),J=[n[0]*j,n[1]*j,n[2]*j];
if(tl>1e-4){t=[t[0]/tl,t[1]/tl,t[2]/tl];var rt=cross(r,t),jt=min(mu*j,tl/(1+1.5*dt(rt,rt)));for(i=0;i<3;i++)J[i]-=t[i]*jt}var w=cross(r,J);for(i=0;i<3;i++){b.v[i]+=J[i];b.w[i]+=w[i]*1.5}}
for(;n<912;n++){now=n*h;var late=n>552;B.forEach(function(b){var i,a;b.v[2]-=G*h;for(i=0;i<3;i++){b.v[i]*=late&&i<2?.995:.9997;b.w[i]*=late?.994:.9994;b.p[i]+=b.v[i]*h}a=len(b.w);if(a>1e-6)b.q=unit(mul(ax(b.w,a*h),b.q));if(b.p[1]<near-.3)b.on=true;
var low=[];COR.forEach(function(c){var o=rot(b.q,c),x,y;o=[o[0]*IN,o[1]*IN,o[2]*IN];if(b.p[2]+o[2]-RR<0)low.push([o[0],o[1],o[2]-RR]);x=b.p[0]+o[0];y=b.p[1]+o[1];if(x-RR<x0)hit(b,[o[0]-RR,o[1],o[2]],[1,0,0],x0-x+RR,.4,.2);if(x+RR>x1)hit(b,[o[0]+RR,o[1],o[2]],[-1,0,0],x+RR-x1,.4,.2);if(y-RR<far)hit(b,[o[0],o[1]-RR,o[2]],[0,1,0],far-y+RR,.4,.2);if(b.on&&y+RR>near+1.2)hit(b,[o[0],o[1]+RR,o[2]],[0,-1,0],y+RR-near-1.2,.4,.2)});
low.sort(function(a,c){return a[2]-c[2]});for(i=0;i<2;i++)low.forEach(function(r){hit(b,r,[0,0,1],i?0:max(0,-(b.p[2]+r[2])),.42,.42)})});
for(var i=0;i<B.length;i++)for(var j=i+1;j<B.length;j++){var a=B[i],b=B[j],u=[b.p[0]-a.p[0],b.p[1]-a.p[1],(b.p[2]-a.p[2])*.8],l=len(u),c;if(l<2.62&&l>1e-6){u=[u[0]/l,u[1]/l,u[2]/l];if(abs(u[2])>.5){c=len([u[0],u[1]])||1;u=[u[0]/c,u[1]/c,0]}var o=(2.62-l)*.04,vn=dt([b.v[0]-a.v[0],b.v[1]-a.v[1],b.v[2]-a.v[2]],u),J=vn<0?-vn*.72:0;if(vn<-4)H.push([now,min(1,-vn/40),1]);for(c=0;c<3;c++){a.p[c]-=u[c]*o;b.p[c]+=u[c]*o;a.v[c]-=u[c]*J;b.v[c]+=u[c]*J}}}
if(n%8===0)B.forEach(function(b){b.f.push([b.p.slice(),b.q])});still=B.every(function(b){return len(b.v)<1.3&&len(b.w)<1.3&&rot(b.q,FN[top(b.q)])[2]>.985})?still+1:0;if(still>24)break}
B.T=n/480;B.hits=H;return B}
function toss(k,x0,x1,y0){var B=simulate(k,x0,x1,y0),T=B.T,A=.13,P=.22,R=.34,ONE=[1,0,0,0],M=B.map(function(b,i){var m=k[i],q=flat(b.q),s=some(swaps(m.f,top(b.q))),e=mul(q,s),r,g=-1;/* home with as small a turn as possible */
(m.txt?[rest(m.f,1)]:swaps(m.f,4).map(function(c){return mul(yaw(),c)})).forEach(function(c){var x=abs(c[0]*e[0]+c[1]*e[1]+c[2]*e[2]+c[3]*e[3]);if(x>g){g=x;r=c}});return{d:m.d,f:b.f,q:q,s:s,e:e,r:r,to:m.to}});
var go=function(t){M.forEach(function(m){var d=m.d,l=m.f[m.f.length-1],p,u;if(t<T){u=min(m.f.length-1,t*60);var a=m.f[u|0],b=m.f[min(m.f.length-1,(u|0)+1)];p=mix_(a[0],b[0],u%1);d.x=p[0];d.y=p[1];d.z=p[2];/* turn the right side up while the die is in the air */d.q=mul(slerp(a[1],b[1],u%1),slerp(ONE,m.s,cl(t/.4)));d.z=max(d.z,sup(d.q)-.05)}
else if(t<T+A){d.q=mul(slerp(l[1],m.q,(t-T)/A),m.s);d.x=l[0][0];d.y=l[0][1];d.z=sup(d.q)}else{u=cl((t-T-A-P)/R);u=u*u*(3-2*u);d.q=slerp(m.e,m.r,u);d.x=l[0][0]+(m.to[0]-l[0][0])*u;d.y=l[0][1]+(m.to[1]-l[0][1])*u;d.z=1+sin(u*PI)*.8}});return t<T+A+P+R};go.hits=B.hits;return go}

/* drawing */
var CT=cos(.5),ST=sin(.5),LI=unit([-.42,-.3,.86]),BIG={},COL={};
function rgb(c){if(COL[c])return COL[c];var m=/^#(\w)(\w)(\w)$/.exec(c),h=m?m[1]+m[1]+m[2]+m[2]+m[3]+m[3]:String(c).slice(1);return COL[c]=[0,2,4].map(function(i){return parseInt(h.substr(i,2),16)||0})}
/* a dark die gets some light added, or its sides would look the same */
function tone(c,n){var b=rgb(c),k=max(0,min(1,dt(n,LI)*.62+.42)),dk=b[0]+b[1]+b[2]<260?70*(k-.35):0;k=.6+.41*k;return 'rgb('+b.map(function(x){return max(0,min(255,x*k+dk))|0}).join()+')'}
var PP={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[-1,0],[-1,1],[1,-1],[1,0],[1,1]]};
/* text and emoji are drawn once and then reused as a picture */
function pic(t,fg){var k=t+fg;if(BIG[k])return BIG[k];var c=document.createElement('canvas'),g=c.getContext('2d'),a=Array.from(t.replace(/\uFE0F/g,'')),n=a.length,num=/^(\d+_?|Kn)$/.test(t);c.width=c.height=192;g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';function w(s,z,x,y){g.font='700 '+z+'px -apple-system,"Segoe UI",Roboto,sans-serif';g.fillText(s,x,y)}
if(num){w(t.replace('_',''),130,96,102);if(/_/.test(t))g.fillRect(64,154,64,11)}else if(n===1)w(a[0],118,96,104);else if(n===2){w(a[0],84,58,62);w(a[1],84,134,142)}else a.slice(0,3).forEach(function(s,i){w(s,70,[96,50,142][i],[54,138,138][i])});return BIG[k]=c}
function hull(P){P=P.slice().sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});function h(Q){var r=[];Q.forEach(function(p){while(r.length>1){var o=r[r.length-2],a=r[r.length-1];if((a[0]-o[0])*(p[1]-o[1])-(a[1]-o[1])*(p[0]-o[0])>0)break;r.pop()}r.push(p)});r.pop();return r}return h(P).concat(h(P.reverse()))}
function poly(g,P){g.beginPath();for(var i=0;i<P.length;i++)g[i?'lineTo':'moveTo'](P[i][0],P[i][1]);g.closePath()}
function shadow(g,H,d){var far=max(0,d.z-(d.K?sup_(d.K,d.q):1)),k=d.K?d.K.k:IN,h=hull((d.K?d.K.V:COR).map(function(c){var r=rot(d.q,c),z=d.z+r[2]*k;return[(d.x+r[0]*k+z*.21)*H,(d.y+r[1]*k+z*.05)*H*CT]}));g.lineJoin='round';g.fillStyle=g.strokeStyle='#04121a';g.globalAlpha=.062/(1+far*.35);[.05,.2,.36,.53,.71,.9,1.1].forEach(function(w){poly(g,h);g.lineWidth=(w+far*.12)*H;g.fill();g.stroke()});g.globalAlpha=1}
var MK;function die(g,H,d,it,k){if(d.K)return die_(g,H,d,it,k);var s=H*(1+max(0,d.z-1)*.035),X_=d.x*H,Y_=d.y*H*CT-d.z*H*ST,C=COR.map(function(c){return rot(d.q,c)}),N=FN.map(function(n){return rot(d.q,n)}),vis=N.map(see),K=H>18?4:2,bg=it.bg;
function see(n){return n[1]*ST+n[2]*CT}function P(v){return[X_+v[0]*s,Y_+(v[1]*CT-v[2]*ST)*s]}function put(Q,n){poly(g,Q);g.fillStyle=g.strokeStyle=tone(bg,n);g.lineWidth=.6;g.fill();g.stroke()}
var h=hull(C.map(function(c){return P([c[0]*IN,c[1]*IN,c[2]*IN])}));g.lineJoin='round';if(it.mk){poly(g,h);g.strokeStyle=it.mk;g.lineWidth=2*RR*s+max(6,H*.32);g.stroke();g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=2*RR*s+2;g.stroke()}
poly(g,h);g.fillStyle=g.strokeStyle=tone(bg,[0,1,0]);g.lineWidth=2*RR*s;g.fill();g.stroke();
/* rounded edges and corners, shaded from one side to the next */
for(var a=0;a<6;a++)for(var b=a+1;b<6;b++){if(a>>1===b>>1||vis[a]<=.02&&vis[b]<=.02)continue;(function(A,B){var e=cross(A,B);function m(t){return unit(mix_(A,B,t))}function at(n,k){return P(A.map(function(x,i){return(x+B[i]+e[i]*k)*IN+n[i]*RR}))}for(var j=0;j<K;j++){var n0=m(j/K),n1=m((j+1)/K),c=m((j+.5)/K);if(see(c)>0)put([at(n0,-1),at(n0,1),at(n1,1),at(n1,-1)],c)}})(N[a],N[b])}
COR.forEach(function(c,i){var o=C[i].map(function(x){return x*IN}),x=N[c[0]>0?0:1],y=N[c[1]>0?2:3],z=N[c[2]>0?4:5];if(see([x[0]+y[0]+z[0],x[1]+y[1]+z[1],x[2]+y[2]+z[2]])<-.6)return;function m(a,b){return unit([0,1,2].map(function(i){return x[i]*a+y[i]*b+z[i]*(K-a-b)}))}function tri(p,q,t){var n=[(p[0]+q[0]+t[0])/3,(p[1]+q[1]+t[1])/3,(p[2]+q[2]+t[2])/3];if(see(n)>0)put([p,q,t].map(function(u){return P([o[0]+u[0]*RR,o[1]+u[1]*RR,o[2]+u[2]*RR])}),n)}
for(var a=0;a<K;a++)for(var b=0;a+b<K;b++){tri(m(a,b),m(a+1,b),m(a,b+1));if(a+b<K-1)tri(m(a+1,b),m(a+1,b+1),m(a,b+1))}});
/* flat sides with pips, text or a color of their own */
N.forEach(function(n,i){if(vis[i]<=.01)return;var u=rot(d.q,FU[i]),w=cross(n,u),o=P(n),q=IN+.012,S=it.S[FI[i]];function vec(v){var p=P([n[0]+v[0],n[1]+v[1],n[2]+v[2]]);return[p[0]-o[0],p[1]-o[1]]}var ux=vec(u),wx=vec(w);g.save();g.transform(ux[0],ux[1],wx[0],wx[1],o[0],o[1]);
function box(q,r){g.beginPath();g.moveTo(-q+r,-q);g.arcTo(q,-q,q,q,r);g.arcTo(q,q,-q,q,r);g.arcTo(-q,q,-q,-q,r);g.arcTo(-q,-q,q,-q,r);g.closePath();g.fill()}g.fillStyle=tone(bg,n);box(q,.1);if(S.c&&S.c!==bg){g.fillStyle=tone(S.c,n);box(q-.02,.16)}
if(!it.blank){if(S.p){g.fillStyle=it.fg;PP[S.p].forEach(function(p){g.beginPath();g.arc(p[0]*.47,p[1]*.47,S.p===1?.23:.185,0,7);g.fill()})}else if(S.t)g.drawImage(pic(S.t,it.fg),-.74,-.74,1.48,1.48)}g.restore()});
if(it.tk)fade(g,h,s,k,X_,Y_,RR)}
/* taken away evenly over the whole die, from a mask, so that no part fades twice */
function fade(g,h,s,k,X_,Y_,R){MK=MK||document.createElement('canvas');var w=Math.ceil(s*5*k),m=MK.getContext('2d');MK.width=MK.height=w;m.setTransform(k,0,0,k,w/2-X_*k,w/2-Y_*k);m.lineJoin='round';m.lineWidth=2*R*s+1.5;poly(m,h);m.fill();m.stroke();g.globalCompositeOperation='destination-out';g.globalAlpha=.7;g.drawImage(MK,X_-w/2/k,Y_-w/2/k,w/k,w/k);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
/* the same for the other shapes. When the die lies still (hi = 1) only the number that counts is dark, the others are pale */
function die_(g,H,d,it,k){var K=d.K,R=K.r,s=H*(1+max(0,d.z-sup_(K,d.q))*.035),X_=d.x*H,Y_=d.y*H*CT-d.z*H*ST,C=K.V.map(function(c){return rot(d.q,c).map(function(x){return x*K.k})}),N=K.F.map(function(f){return rot(d.q,f.n)}),Q=H>18?3:2,bg=it.bg,hi=d.hi==null?1:d.hi;
function see(n){return n[1]*ST+n[2]*CT}function P(v){return[X_+v[0]*s,Y_+(v[1]*CT-v[2]*ST)*s]}function add(a,b,m){return[a[0]+b[0]*m,a[1]+b[1]*m,a[2]+b[2]*m]}function put(q,n){poly(g,q);g.fillStyle=g.strokeStyle=tone(bg,n);g.lineWidth=.6;g.fill();g.stroke()}
var h=hull(C.map(P));g.lineJoin='round';if(it.mk){poly(g,h);g.strokeStyle=it.mk;g.lineWidth=2*R*s+max(6,H*.32);g.stroke();g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=2*R*s+2;g.stroke()}
poly(g,h);g.fillStyle=g.strokeStyle=tone(bg,[0,1,0]);g.lineWidth=2*R*s;g.fill();g.stroke();
/* a round spot on each corner */
C.forEach(function(c,i){var n=unit(c);if(see(n)<-.2)return;var p=P(c);g.beginPath();g.arc(p[0],p[1],R*s,0,7);g.fillStyle=tone(bg,n);g.fill()});
K.E.forEach(function(e){var A=N[e.a],B=N[e.b];if(see(A)<=.02&&see(B)<=.02)return;for(var j=0;j<Q;j++){var n0=unit(mix_(A,B,j/Q)),n1=unit(mix_(A,B,(j+1)/Q)),c=unit(mix_(A,B,(j+.5)/Q));if(see(c)>0)put([P(add(C[e.u],n0,R)),P(add(C[e.w],n0,R)),P(add(C[e.w],n1,R)),P(add(C[e.u],n1,R))],c)}});
K.F.forEach(function(f,i){var n=N[i];if(see(n)<=.01)return;put(f.c.map(function(q){return P(add(C[q],n,R))}),n);if(it.blank||see(n)<(K.n===4?.3:.14))return;
function text(t,at,w,z,al){var u=cross(w,n),o=P(at);function vec(v){var p=P(add(at,v,1));return[p[0]-o[0],p[1]-o[1]]}var a=vec(u),b=vec(w);g.save();g.transform(a[0],a[1],b[0],b[1],o[0],o[1]);g.globalAlpha=al;g.drawImage(pic(t,it.fg),-z,-z,2*z,2*z);g.restore()}
var m=[n[0]*f.D,n[1]*f.D,n[2]*f.D],on=f.v===it.f;if(K.n!==4){text(it.S[f.v].t+(K.n>8&&/^[69]$/.test(it.S[f.v].t)?'_':''),m,rot(d.q,f.w),f.r*{8:1.15,10:1.15,12:1,20:1.25}[K.n]*(on?1+.2*hi:1),on?1:1-.62*hi);return}
f.c.forEach(function(q){var v=C[q],w=unit([m[0]*K.k-v[0],m[1]*K.k-v[1],m[2]*K.k-v[2]]),on=q===it.f;text(it.S[q].t,add(m,w,-(.7-(on?.3*hi:0))),w,.45+(on?.37*hi:-.07*hi),on?1:1-.68*hi)})});
if(it.tk)fade(g,h,s,k,X_,Y_,R)}
function fitc(cv,z){var r=cv.getBoundingClientRect(),k=min(3,window.devicePixelRatio||1);if(z.W!==r.width||z.Hh!==r.height||z.k!==k){z.W=r.width;z.Hh=r.height;z.k=k;cv.width=Math.round(r.width*k);cv.height=Math.round(r.height*k)}return r}
/* where the die belongs: the middle of the box .bx in its element */
function home(z,i,r){var b=(z.it[i].el.querySelector('.bx')||z.it[i].el).getBoundingClientRect();var K=z.d[i].K;return[(b.left+b.width/2-r.left)/z.H,((b.top+b.height/2-r.top)/z.H+(K?low(K)-K.h:1)*ST)/CT]}
/* how high the middle of a die that lies still is */
function low(K){return K?K.n===4?RAD[4]:RAD[K.n]:1}
function place(cv,z){var r=fitc(cv,z);if(z.it.length)z.H=(z.it[0].el.querySelector('.bx')||z.it[0].el).getBoundingClientRect().width*.45;z.d.forEach(function(d,i){var p=home(z,i,r);d.x=p[0];d.y=p[1];d.z=low(d.K)+(z.it[i].mk?.3:0)})}
function paint(cv,z){var g=cv.getContext('2d');g.setTransform(z.k,0,0,z.k,0,0);g.clearRect(0,0,z.W,z.Hh);if(!z.H)return;var o=z.d.map(function(d,i){return i}).sort(function(a,b){return z.d[a].y-z.d[b].y||z.d[a].z-z.d[b].z});o.forEach(function(i){if(!z.it[i].tk)shadow(g,z.H,z.d[i])});o.forEach(function(i){die(g,z.H,z.d[i],z.it[i],z.k)})}
function show(cv,items,roll){if(!cv)return;var z=cv._z=cv._z||{it:[],d:[],n:0},my=++z.n,ids=roll?roll.ids:[];if(z.run)SND.stop();z.it=items;z.d.length=min(z.d.length,items.length);function txt(i){return !items[i].S[0].p}function lie(i,f){var K=kin(items[i].S.length);return K?rest_(K,f):rest(f,txt(i))}
items.forEach(function(x,i){var d=z.d[i];if(!d||d.set!==x.set||ids.indexOf(i)<0&&d.f!==x.f)z.d[i]={q:lie(i,ids.indexOf(i)<0?x.f:Math.floor(ran()*x.S.length)),set:x.set,K:kin(x.S.length)};z.d[i].f=x.f});
if(!cv._o&&window.ResizeObserver){cv._o=new ResizeObserver(function(){if(cv._z.run||!cv.isConnected)return;place(cv,cv._z);paint(cv,cv._z)});cv._o.observe(cv)}
place(cv,z);z.run=false;if(!roll){paint(cv,z);return}
if(!ids.length||calm()){ids.forEach(function(i){z.d[i].q=lie(i,items[i].f)});paint(cv,z);if(ids.length)SND.hits(SND.land(ids.length));roll.done();return}
var r=fitc(cv,z),k=ids.map(function(i){return{d:z.d[i],to:home(z,i,r),f:items[i].f,txt:txt(i)}}),w=z.W/z.H,f,t0=0;if(roll.toss)f=toss(k,max(.2,w/2-9.5),min(w-.2,w/2+9.5),k[0].to[1]);else f=hop(k);
z.run=true;paint(cv,z);SND.hits(SND.hand(ids.length).concat(f.hits));requestAnimationFrame(function step(t){if(!cv.isConnected){SND.stop();return}if(my!==z.n)return;t0=t0||t;var on=f((t-t0)/1000);if(!on){z.run=false;place(cv,z)}paint(cv,z);if(on)requestAnimationFrame(step);else roll.done()})}
return{show:show,hop:hop,toss:toss,rest:rest,up:up,sup:sup,kin:kin,rest_:rest_,up_:up_,sup_:sup_}})();
/* sides of an ordinary die */
var D6S=[1,2,3,4,5,6].map(function(n){return{p:n}});
