/* Texas hold'em without any page access, tested in Node.
s = {ch chips, D button, sb, bb seats, hn hand number, ev hands per level, H cards, bd board, dk deck, b bet this street, tot bet this hand, f 0 in, 1 folded, 2 out of the game, lb the bet each has answered (-1 not yet), t turn, cur bet to match, mr smallest raise, st street 0-3, ph bet deal end done, la last action, ag shown strength, rz raises this street, s0 chips before the hand, pl place when out}
All amounts are in tens. */
var NLHB=[[10,20],[20,40],[30,60],[50,100],[80,160],[100,200],[150,300],[200,400],[300,600],[500,1000],[800,1600],[1000,2000],[1500,3000],[2000,4000],[3000,6000],[5000,10000]];
function nlhr(c){return c%13||13}
/* value of the best five cards. Higher is better, equal is a split. First digit (base 16) is the kind of hand, 0-8 */
function nlhval(C){var n=[0,0,0,0,0,0,0,0,0,0,0,0,0,0],u=[0,0,0,0],k=[0,0,0,0],m=0,i,c,r,z;for(i=0;i<C.length;i++){c=C[i];r=c%13||13;z=c/13|0;n[r]++;u[z]|=1<<r;k[z]++;m|=1<<r}
function str(x){if(x&8192)x|=1;for(var h=13;h>3;h--)if((x>>(h-4)&31)===31)return h;return 0}
function out(t,a){for(var j=0;j<5;j++)t=t*16+(a[j]||0);return t}
function tops(x,q){var a=[];for(var h=13;h>0&&a.length<q;h--)if(x>>h&1)a.push(h);return a}
var fl=-1,s,q=0,t=0,p=0,p2=0;for(i=0;i<4;i++)if(k[i]>4)fl=i;if(fl>=0&&(s=str(u[fl])))return out(8,[s]);
for(r=13;r>0;r--){if(n[r]===4&&!q)q=r;else if(n[r]===3&&!t)t=r;else if(n[r]>1){if(!p)p=r;else if(!p2)p2=r}}
if(q)return out(7,[q].concat(tops(m&~(1<<q),1)));if(t&&p)return out(6,[t,p]);if(fl>=0)return out(5,tops(u[fl],5));if(s=str(m))return out(4,[s]);
if(t)return out(3,[t].concat(tops(m&~(1<<t),2)));if(p2)return out(2,[p,p2].concat(tops(m&~(1<<p)&~(1<<p2),1)));if(p)return out(1,[p].concat(tops(m&~(1<<p),3)));return out(0,tops(m,5))}
function nlhkind(v){var a=[];for(var i=0;i<5;i++){a.unshift(v%16);v=Math.floor(v/16)}return{k:v,r:a}}
function nlhblinds(s,n){return NLHB[Math.min(NLHB.length-1,Math.floor((n-1)/s.ev))]}
function nlhnew(ch,ev,first){return{ch:ch.slice(),ev:ev,hn:0,D:first,bb:-1,pl:ch.map(function(){return 0}),ph:'done'}}
function nlhup(s,i,ok){for(var k=1,n=s.ch.length;k<=n;k++)if(ok((i+k)%n))return(i+k)%n;return -1}
function nlhput(s,i,a){a=Math.min(a,s.ch[i]);s.ch[i]-=a;s.b[i]+=a;s.tot[i]+=a;return a}
/* a new hand. The button moves to the next player still in. With two left, whoever had the big blind gets the button, so nobody has it twice in a row */
function nlhdeal(s,dk){var n=s.ch.length,liv=function(i){return s.ch[i]>0},c=s.ch.filter(function(x){return x>0}).length,i,k,B;
s.D=c===2&&s.bb>=0&&liv(s.bb)?s.bb:s.hn||!liv(s.D)?nlhup(s,s.D,liv):s.D;s.hn++;s.s0=s.ch.slice();s.f=s.ch.map(function(x){return x>0?0:2});s.sb=c===2?s.D:nlhup(s,s.D,liv);s.bb=nlhup(s,s.sb,liv);
function z(v){return s.ch.map(function(){return v})}s.b=z(0);s.tot=z(0);s.lb=z(-1);s.la=z(null);s.ag=z(0);s.H=z(0).map(function(){return[]});s.bd=[];s.dk=dk;s.w=null;s.pots=null;s.back=null;s.st=0;s.rz=1;
for(k=0;k<2;k++)for(i=nlhup(s,s.D,liv),B=0;B<c;B++){s.H[i].push(dk.pop());i=nlhup(s,i,liv)}
B=nlhblinds(s,s.hn);nlhput(s,s.sb,B[0]);nlhput(s,s.bb,B[1]);s.cur=s.mr=s.B=B[1];return nlhgo(s,s.bb)}
function nlhin(s){var a=[];s.f.forEach(function(x,i){if(!x)a.push(i)});return a}
/* what seat i must have in front of it. Alone with chips left, it only has to match the biggest bet that is really there */
function nlhneed(s,i){var a=nlhin(s).filter(function(j){return j!==i});return a.some(function(j){return s.ch[j]>0})?s.cur:Math.min(s.cur,Math.max.apply(null,a.map(function(j){return s.b[j]})))}
function nlhgo(s,i){var a=nlhin(s),n=s.ch.length,j,k,al;if(a.length>1)for(k=1;k<=n;k++){j=(i+k)%n;if(s.f[j]||!s.ch[j])continue;al=!a.some(function(q){return q!==j&&s.ch[q]>0});if(s.b[j]<nlhneed(s,j)||s.lb[j]<0&&!al){s.t=j;s.ph='bet';return s}}
/* betting is over: a bet nobody matched goes back */
var m=s.tot.slice().sort(function(x,y){return y-x}),e=m[0]-m[1];if(e>0){k=s.tot.indexOf(m[0]);s.tot[k]-=e;s.b[k]-=e;s.ch[k]+=e;s.back=[k,e]}
s.t=-1;s.ph=a.length<2||s.st>2?'end':'deal';return s}
/* choices: call = chips to put in, min and max = total bet after a raise. A raise that was all-in and too small does not open the betting again */
function nlhcan(s){if(s.ph!=='bet')return{};var i=s.t,c=Math.min(s.ch[i],Math.max(0,nlhneed(s,i)-s.b[i])),mx=s.b[i]+s.ch[i],o={call:c,r:false};if(s.ch[i]>c&&mx>s.cur&&(s.lb[i]<0||s.cur-s.lb[i]>=s.mr)&&nlhin(s).some(function(j){return j!==i&&s.ch[j]>0})){o.r=true;o.max=mx;o.min=Math.min(mx,s.cur+s.mr)}return o}
function nlhact(s,a,to){var i=s.t,o=nlhcan(s),z,c;if(s.ph!=='bet')return false;
if(a==='f'){s.f[i]=1;s.la[i]=['f',0]}
else if(a==='c'){c=nlhput(s,i,o.call);s.la[i]=[!c?'k':s.ch[i]?'c':'a',s.b[i]];if(c)s.ag[i]=Math.max(s.ag[i],Math.min(2,s.rz-1));s.lb[i]=s.cur}
else{if(!o.r||to%10||to>o.max||to<o.min)return false;z=to-s.cur;s.la[i]=[to===o.max?'a':s.cur?'r':'b',to];nlhput(s,i,to-s.b[i]);if(z>=s.mr)s.mr=z;s.cur=to;s.lb[i]=to;s.rz++;s.ag[i]=Math.max(s.ag[i],Math.min(3,s.rz))}
nlhgo(s,i);return true}
function nlhstreet(s){s.st++;s.b=s.b.map(function(){return 0});s.lb=s.b.map(function(){return -1});s.la=s.la.map(function(x,i){return s.f[i]||x&&x[0]==='a'?x:null});s.cur=0;s.mr=s.B;s.rz=0;s.back=null;s.dk.pop();for(var k=s.st===1?3:1;k--;)s.bd.push(s.dk.pop());return nlhgo(s,s.D)}
/* main pot first, then side pots. T = what each has put in */
function nlhpots(s,T){var a=nlhin(s),L=[],p=0,r=[];a.forEach(function(i){if(T[i]>0&&L.indexOf(T[i])<0)L.push(T[i])});L.sort(function(x,y){return x-y});L.forEach(function(l,k){var q=0;T.forEach(function(t){q+=(k===L.length-1?t:Math.min(t,l))-Math.min(t,p)});r.push({a:q,e:a.filter(function(i){return T[i]>=l})});p=l});return r}
function nlhpay(s){var a=nlhin(s),n=s.ch.length,V={},lv,bu;s.w=s.ch.map(function(){return 0});s.sh=a.length>1;s.pots=nlhpots(s,s.tot);if(s.sh)a.forEach(function(i){V[i]=nlhval(s.H[i].concat(s.bd))});s.v=V;
s.pots.forEach(function(p){var m=Math.max.apply(null,p.e.map(function(i){return V[i]||0})),w=p.e.filter(function(i){return(V[i]||0)===m}),q=Math.floor(p.a/w.length/10)*10,x=(p.a-q*w.length)/10;w.sort(function(i,j){return(i-s.D-1+2*n)%n-(j-s.D-1+2*n)%n});p.w=w;w.forEach(function(i,k){s.w[i]+=q+(k<x?10:0)})});
s.w.forEach(function(x,i){s.ch[i]+=x});lv=s.ch.filter(function(x){return x>0}).length;bu=[];s.ch.forEach(function(x,i){if(!x&&!s.pl[i])bu.push(i)});bu.forEach(function(i){s.pl[i]=lv+1+bu.filter(function(j){return s.s0[j]>s.s0[i]}).length});if(lv===1)s.pl[s.ch.findIndex(function(x){return x>0})]=1;s.t=-1;s.ph='done';return s}
/* rough strength of two cards, about -1 to 20 (Bill Chen's formula) */
function nlhchen(a,b){var x=nlhr(a)+1,y=nlhr(b)+1,t,g,p;if(x<y){t=x;x=y;y=t}p=x===14?10:x===13?8:x===12?7:x===11?6:x/2;if(x===y)return Math.max(5,p*2);if((a/13|0)===(b/13|0))p+=2;g=x-y-1;p-=g<3?g:g===3?4:5;if(g<2&&x<12)p++;return p}
/* chance to win against k others, by dealing the rest at random. Uses only the seat's own cards, the board and what everyone has seen being bet. al = weakest hands to give each of the others */
function nlheq(me,bd,al,R,N){var u=[],i,j,k,q,t,w=0,z,nb=5-bd.length;for(i=0;i<52;i++)if(me.indexOf(i)<0&&bd.indexOf(i)<0)u.push(i);
for(i=0;i<N;i++){z=0;function dr(){j=z+R(u.length-z);t=u[z];u[z]=u[j];u[j]=t;return u[z++]}
var O=[];for(k=0;k<al.length;k++){for(q=0;;q++){var a=dr(),b=dr();if(q>11||nlhchen(a,b)>=al[k])break;z-=2}O.push([a,b])}
var B=bd.slice();for(k=0;k<nb;k++)B.push(dr());var m=nlhval(me.concat(B)),e=1,lo=false;for(k=0;k<O.length&&!lo;k++){q=nlhval(O[k].concat(B));if(q>m)lo=true;else if(q===m)e++}if(!lo)w+=1/e}return w/N}
/* the computer's move: ['f'], ['c'] or ['r', total]. lv 0 easy, 1 normal */
function nlhcpu(s,lv,R){var i=s.t,o=nlhcan(s),me=s.H[i],a=nlhin(s).filter(function(j){return j!==i}),k=a.length,P=s.tot.reduce(function(x,y){return x+y},0),c=o.call,st=s.ch[i],od=c/(P+c),eq,rel,h=nlhchen(me[0],me[1]),left,T;
function ch(p){return R(1000)<p*1000}
function to(x){if(!o.r)return['c'];x=Math.round(x/10)*10;x=Math.max(o.min,Math.min(o.max,x));if(x-s.b[i]>st*.65)x=o.max;return['r',x]}
function no(){return c?['f']:['c']}
if(!lv){eq=nlheq(me,s.bd,a.map(function(){return -9}),R,120);rel=eq*(k+1);if(rel>1.75&&s.rz<3&&ch(.5))return to(s.cur+Math.max(s.mr,P*.5));if(!c)return ch(.06)?to(s.cur+Math.max(s.mr,P*.4)):['c'];return eq>od-.05+(c>st*.4?.12:0)||c<=s.B&&!s.st&&ch(.6)?['c']:['f']}
eq=nlheq(me,s.bd,a.map(function(j){return[-9,4,7,9][s.ag[j]]}),R,260);rel=eq*(k+1);
if(!s.st){left=a.filter(function(j){return s.lb[j]<0}).length;T=[3,4,6,7,8,8.5][Math.min(5,left)]+a.filter(function(j){return s.lb[j]>=0}).length*.8;
var eff=Math.min(st+s.b[i],Math.max.apply(null,a.map(function(j){return s.ch[j]+s.b[j]})));
if(s.rz<2){if(h>=T)return eff<=10*s.B?to(o.max):to(s.B*2.5+(P-s.B*1.5));if(!c)return['c'];return i===s.sb&&h>=T-3&&eff>10*s.B?['c']:['f']}
if(c>=st*.5||c>eff*.5)return eq>od+.02?(rel>1.3&&o.r?to(o.max):['c']):['f'];
if(h>=12&&s.rz<4||h>=9&&k===1&&s.rz<3&&ch(.25))return to(s.cur*3);return eq>od+(k>1?.04:.07)&&h>=(i===s.bb?4:6)||h>=10?['c']:['f']}
if(!c){if(rel>1.3&&ch(.8))return to(P*(ch(.5)?.5:.7));if(k<3&&s.st<3&&eq>.3&&ch(.3))return to(P*.5);if(k<2&&eq<.3&&ch(.2))return to(P*.55);return['c']}
eq-=.1*Math.min(1,c/Math.max(1,P-c))*(s.rz>1?1.5:1);rel=eq*(k+1);if(rel>1.5&&s.rz<3&&ch(.8)||rel>1.75)return to(s.cur+Math.max(s.mr,P*.7));return eq>od?['c']:['f']}
