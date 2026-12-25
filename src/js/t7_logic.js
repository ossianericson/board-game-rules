/* game logic without any page access */
/* yatzy: c = category 0-14, D = five dice */
function yz(c,D){var n=[0,0,0,0,0,0,0],s=0,i,a;D.forEach(function(x){n[x]++;s+=x});function top(k,no){for(var j=6;j>0;j--)if(n[j]>=k&&j!==no)return j;return 0}
if(c<6)return n[c+1]*(c+1);if(c===6)return 2*top(2);if(c===7){a=top(2);i=top(2,a);return a&&i?2*a+2*i:0}if(c===8)return 3*top(3);if(c===9)return 4*top(4);
if(c===10)return n[1]===1&&n[2]===1&&n[3]===1&&n[4]===1&&n[5]===1?15:0;if(c===11)return n[6]===1&&n[2]===1&&n[3]===1&&n[4]===1&&n[5]===1?20:0;
if(c===12){a=top(3);i=top(2,a);return a&&i?3*a+2*i:0}if(c===13)return s;return top(5)?50:0}
function ysum(S){var u=0,t=0,i;for(i=0;i<15;i++)if(S[i]!=null){t+=S[i];if(i<6)u+=S[i]}return{u:u,b:u>=63?50:0,t:t+(u>=63?50:0)}}
/* reversi: 0 empty, 1 black, 2 white */
var RW=[120,-20,20,5,5,20,-20,120,-20,-40,-5,-5,-5,-5,-40,-20,20,-5,15,3,3,15,-5,20,5,-5,3,3,3,3,-5,5,5,-5,3,3,3,3,-5,5,20,-5,15,3,3,15,-5,20,-20,-40,-5,-5,-5,-5,-40,-20,120,-20,20,5,5,20,-20,120],RO=[];
(function(){for(var i=0;i<64;i++)RO.push(i);RO.sort(function(a,b){return RW[b]-RW[a]})})();
function rnew(){var b=[];for(var i=0;i<64;i++)b.push(0);b[27]=b[36]=2;b[28]=b[35]=1;return b}
function rflip(b,i,p){if(b[i])return null;var q=3-p,out=null,r=i>>3,c=i&7,dr,dc,y,x,n;for(dr=-1;dr<2;dr++)for(dc=-1;dc<2;dc++){if(!dr&&!dc)continue;y=r+dr;x=c+dc;n=0;while(y>=0&&y<8&&x>=0&&x<8&&b[y*8+x]===q){y+=dr;x+=dc;n++}if(n&&y>=0&&y<8&&x>=0&&x<8&&b[y*8+x]===p){out=out||[];while(n){y-=dr;x-=dc;out.push(y*8+x);n--}}}return out}
function rmoves(b,p){return RO.filter(function(i){return !b[i]&&rflip(b,i,p)})}
function rplay(b,i,p){var f=rflip(b,i,p);if(!f)return null;b=b.slice();b[i]=p;f.forEach(function(j){b[j]=p});return b}
function rcount(b){var a=0,c=0;b.forEach(function(x){if(x===1)a++;else if(x===2)c++});return[a,c]}
function reval(b,p){var s=0,e=0,i,q=3-p,n;for(i=0;i<64;i++){n=RW[i];if(!b[i])e++;else{if(n<-10){var c=(i<32?0:56)+((i&7)<4?0:7);if(b[c])n=5}s+=b[i]===p?n:-n}}return s+6*(rmoves(b,p).length-rmoves(b,q).length)}
function rsearch(b,p,d,al,be,ps){var m=rmoves(b,p),v,best=-1e9,i,c;if(!m.length){if(ps){c=rcount(b);return 1e4*(p===1?c[0]-c[1]:c[1]-c[0])}return -rsearch(b,3-p,d,-be,-al,1)}if(d<=0)return reval(b,p);for(i=0;i<m.length;i++){v=-rsearch(rplay(b,m[i],p),3-p,d-1,-be,-al,0);if(v>best)best=v;if(v>al)al=v;if(al>=be)break}return best}
function rbest(b,p,lv,R){var m=rmoves(b,p),e=b.filter(function(x){return !x}).length,d=lv===0?0:lv===1?2:e<=9?12:4,best=-1e9,o=[];if(!m.length)return -1;if(lv===0&&R(3)===0)return m[R(m.length)];m.forEach(function(i){var v=-rsearch(rplay(b,i,p),3-p,d,-1e9,best===-1e9?1e9:-best+1,0)+(lv===0?R(60):0);if(v>best){best=v;o=[i]}else if(v===best)o.push(i)});return o[R(o.length)]}
/* backgammon: b[1..24] seen from player 0 (24 to 1), positive = player 0. x is a player's own numbering, 25 = bar, 0 = off */
function bnew(){var b=[];for(var i=0;i<26;i++)b.push(0);b[24]=2;b[13]=5;b[8]=3;b[6]=5;b[1]=-2;b[12]=-5;b[17]=-3;b[19]=-5;return{b:b,r:[0,0],o:[0,0]}}
function bcp(s){return{b:s.b.slice(),r:s.r.slice(),o:s.o.slice()}}
function bn_(s,p,x){if(x===25)return s.r[p];var v=p?-s.b[25-x]:s.b[x];return v>0?v:0}
function bopp(s,p,x){return bn_(s,1-p,25-x)}
function bback(s,p){for(var x=25;x>0;x--)if(bn_(s,p,x))return x;return 0}
function bone(s,p,d){var a=[],bk=bback(s,p),x,t;for(x=s.r[p]?25:24;x>(s.r[p]?24:0);x--){if(!bn_(s,p,x))continue;t=x-d;if(t>0){if(bopp(s,p,t)<2)a.push({f:x,t:t,d:d})}else if(bk<=6&&(t===0||x===bk))a.push({f:x,t:0,d:d})}return a}
function bdo(s,p,m){s=bcp(s);var g=p?-1:1;if(m.f===25)s.r[p]--;else s.b[p?25-m.f:m.f]-=g;if(!m.t)s.o[p]++;else{var i=p?25-m.t:m.t;if(s.b[i]===-g){s.b[i]=0;s.r[1-p]++}s.b[i]+=g}return s}
function bkey(s){return s.b.join()+'|'+s.r.join()+'|'+s.o.join()}
function bmax(s,p,q,M){if(!q.length)return 0;var k=bkey(s)+'/'+q.join('');M=M||{};if(M[k]!=null)return M[k];var best=0,sn={};for(var i=0;i<q.length&&best<q.length;i++){if(sn[q[i]])continue;sn[q[i]]=1;var rest=q.slice();rest.splice(i,1);var a=bone(s,p,q[i]);for(var j=0;j<a.length;j++){var v=1+bmax(bdo(s,p,a[j]),p,rest,M);if(v>best)best=v;if(best===q.length)break}}return M[k]=best}
function blegal(s,p,q){var M={},mx=bmax(s,p,q,M),o=[],sn={};if(!mx)return o;q.forEach(function(d,i){if(sn[d])return;sn[d]=1;var rest=q.slice();rest.splice(i,1);bone(s,p,d).forEach(function(m){if(1+bmax(bdo(s,p,m),p,rest,M)===mx)o.push(m)})});if(mx===1&&q.length===2&&q[0]!==q[1]){var h=Math.max(q[0],q[1]),z=o.filter(function(m){return m.d===h});if(z.length)o=z}return o}
function ball(s,p,q){var out=[],seen={};(function go(s,q,ms){var a=q.length?blegal(s,p,q):[];if(!a.length){var k=bkey(s);if(!seen[k]){seen[k]=1;out.push({m:ms,s:s})}return}a.forEach(function(m){var r=q.slice();r.splice(r.indexOf(m.d),1);var n=bdo(s,p,m),k2='~'+bkey(n)+r.join('');if(seen[k2])return;seen[k2]=1;go(n,r,ms.concat([m]))})})(s,q,[]);return out}
function bpip(s,p){var t=0;for(var x=1;x<26;x++)t+=x*bn_(s,p,x);return t}
function bwin(s){for(var p=0;p<2;p++)if(s.o[p]===15){var l=1-p,k=1;if(!s.o[l]){k=2;if(bback(s,l)>18)k=3}return{p:p,k:k}}return null}
var BR=[];(function(){for(var i=1;i<7;i++)for(var j=i;j<7;j++)BR.push([i,j,i===j?1:2])})();
function bhit(s,p,x){var y=25-x,n=0,q=1-p;function open(z){return z>0&&bopp(s,q,z)<2}BR.forEach(function(r){var a=r[0],b=r[1],h=false,f,k;for(f=y+1;f<26&&!h;f++){if(!bn_(s,q,f))continue;var D=f-y;if(a===b){for(k=1;k<5;k++){if(D===a*k){h=true;break}if(!open(f-a*k))break}}else h=D===a||D===b||D===a+b&&(open(f-a)||open(f-b))}if(h)n+=r[2]});return n/36}
var BH=[0,1,1.6,2.4,3.6,4,3.6],BW=[2.929,.44,2.286,4.347,.324,.291,.563,.216,.587,.153,6.637,4.275,.794,3.99,.245,.226];
function beval(s,p){var w=bwin(s),q=1-p;if(w)return(w.p===p?1:-1)*(200+100*w.k);var me=bpip(s,p),op=bpip(s,q),ct=bback(s,p)+bback(s,q)>25,x,n,v=0,run=0,best=0,hb=0,ob=0,t;
if(!ct){v=op-me+4*(s.o[p]-s.o[q]);for(x=1;x<7;x++){if(!bn_(s,p,x))v-=BW[14];if(bn_(s,p,x)>4)v-=.4*(bn_(s,p,x)-4)}for(x=7;x<25;x++)v-=BW[15]*bn_(s,p,x);return v}
for(x=1;x<7;x++){if(bn_(s,p,x)>1){hb++;v+=BW[0]*BH[x]}if(bn_(s,q,x)>1)ob++}for(x=1;x<7;x++)if(bn_(s,q,x)>1)v-=BW[0]*BH[x];
v+=BW[1]*(op-me)+BW[2]*(s.o[p]-s.o[q]);if(bn_(s,p,7)>1)v+=BW[3];if(bn_(s,p,8)>1)v+=BW[4];if(bn_(s,p,9)>1)v+=.5;t=Math.max(bn_(s,p,20)>1?3.2:0,bn_(s,p,21)>1?2.8:0,bn_(s,p,18)>1?2:0,bn_(s,p,22)>1?1:0);v+=BW[5]*t;
var ox=25-bback(s,q);for(x=1;x<25;x++){n=bn_(s,p,x);if(n>1){run++;if(run>best&&x-run+1>=ox)best=run}else run=0;if(n>3)v-=BW[6]*(n-3);if(n===1){var h=bhit(s,p,x);v-=h*(BW[7]+BW[8]*(25-x)+BW[9]*ob)}}
if(best>3)v+=BW[10]*(best-3);v+=s.r[q]*(BW[11]+BW[12]*hb)-s.r[p]*(BW[11]+BW[12]*ob);v-=BW[13]*(bn_(s,p,24)+bn_(s,p,23));return v}
function bbest(s,p,q,lv,R){var a=ball(s,p,q),i;if(a.length===1)return a[0];a.forEach(function(x){x.v=beval(x.s,p)+(lv===0?(R(1000)/1000-.5)*14:0)});a.sort(function(x,y){return y.v-x.v});if(lv<2||bwin(a[0].s))return a[0];a=a.slice(0,5);a.forEach(function(x){var t=0;for(i=0;i<BR.length;i++){var r=BR[i],z=ball(x.s,1-p,r[0]===r[1]?[r[0],r[0],r[0],r[0]]:[r[0],r[1]]),b=-1e9;z.forEach(function(y){var v=beval(y.s,1-p);if(v>b)b=v});t+=r[2]*b}x.v=-t/36});a.sort(function(x,y){return y.v-x.v});return a[0]}
/* golf: six cards in two rows, 0-2 above 3-5 */
function gv(c){var r=c%13;return r===12?0:r===1?-2:r>9?10:r+1}
function gscore(g){var t=0;for(var i=0;i<3;i++){var a=g[i],b=g[i+3];if(a.c%13!==b.c%13)t+=gv(a.c)+gv(b.c)}return t}
function gexp(a,b){var U=5.46;if(a.u&&b.u)return a.c%13===b.c%13?0:gv(a.c)+gv(b.c);return(a.u?gv(a.c):U)+(b.u?gv(b.c):U)-(a.u||b.u?.3:0)}
function gbest(g,c,end){var b={i:-1,v:-1e9};for(var i=0;i<6;i++){var o=g[(i+3)%6],n={c:c,u:1},w=gexp(g[i],o)-gexp(n,o);if(!g[i].u){w+=.2;var left=g.filter(function(x){return !x.u}).length;if(left===1&&!end){var h=g.slice();h[i]=n;w-=gscore(h.map(function(x){return x}))>6?3:0}}if(w>b.v)b={i:i,v:w}}return b}
/* blackjack. s = {ch chips, bet, sh shoe, D dealer, H hands, t hand in turn, f phase: bet play bank done, r round}. Hand = {p player, c cards, b bet, sp split, d doubled, x finished, w paid back}. Bets are in tens, so 3:2 is always whole */
var JD=6,JMIN=10;
function jval(c){var r=c%13;return r===0?11:r>9?10:r+1}
function jsum(C){var t=0,a=0;C.forEach(function(c){var v=jval(c);t+=v;if(v===11)a++});while(t>21&&a){t-=10;a--}return{t:t,s:a>0}}
function jbj(C){return C.length===2&&jsum(C).t===21}
function jshoe(R){var a=[],i,j,t;for(i=0;i<52*JD;i++)a.push(i%52);for(i=a.length-1;i>0;i--){j=R(i+1);t=a[i];a[i]=a[j];a[j]=t}return a}
function jcan(s){var h=s.f==='play'&&s.H[s.t];if(!h||h.x)return{};var two=h.c.length===2,pay=s.ch[h.p]>=h.b;return{h:true,s:true,d:two&&pay,p:two&&pay&&h.c[0]%13===h.c[1]%13&&s.H.filter(function(q){return q.p===h.p}).length<4}}
function jdeal(s,R){if(s.sh.length<78)s.sh=jshoe(R);s.H=[];s.D=[];s.bet.forEach(function(b,i){if(b>0){s.ch[i]-=b;s.H.push({p:i,c:[],b:b})}});for(var k=0;k<2;k++){s.H.forEach(function(h){h.c.push(s.sh.pop())});s.D.push(s.sh.pop())}
s.H.forEach(function(h){if(jbj(h.c))h.x=1});s.t=0;s.f=jbj(s.D)?'bank':'play';return s}
/* basic strategy for six decks where the dealer stands on every 17: h hit, s stand, d double, p split */
function jtip(s){var c=jcan(s),h=s.H[s.t],q=jsum(h.c),t=q.t,u=jval(s.D[0]),r=h.c[0]%13+1;function I(a,b){return u>=a&&u<=b}
if(c.p&&(r===1||r===8||(r===2||r===3||r===7)&&I(2,7)||r===4&&I(5,6)||r===6&&I(2,6)||r===9&&(I(2,6)||I(8,9))))return 'p';
if(q.s)return c.d&&t>12&&(t<15&&I(5,6)||(t===15||t===16)&&I(4,6)||(t===17||t===18)&&I(3,6))?'d':t>18||t===18&&u<9?'s':'h';
if(c.d&&(t===11&&u<11||t===10&&u<10||t===9&&I(3,6)))return 'd';return t>16||t>12&&u<7||t===12&&I(4,6)?'s':'h'}
function jact(s,a){var h=s.H[s.t];if(!jcan(s)[a])return false;if(a==='s'){h.x=1;return true}
if(a==='p'){var n={p:h.p,c:[h.c.pop()],b:h.b,sp:1},A=n.c[0]%13===0;s.ch[h.p]-=h.b;h.sp=1;h.c.push(s.sh.pop());n.c.push(s.sh.pop());s.H.splice(s.t+1,0,n);[h,n].forEach(function(q){if(A||jsum(q.c).t===21)q.x=1});return true}
if(a==='d'){s.ch[h.p]-=h.b;h.b*=2;h.d=1}h.c.push(s.sh.pop());if(h.d||jsum(h.c).t>20)h.x=1;return true}
function jnext(s){while(s.t<s.H.length&&s.H[s.t].x)s.t++;if(s.t>=s.H.length)s.f='bank';return s}
function jbank(s){var live=s.H.some(function(h){return jsum(h.c).t<22&&(h.sp||!jbj(h.c))});if(live&&jsum(s.D).t<17){s.D.push(s.sh.pop());return true}return false}
function jback(h,D){var t=jsum(h.c).t,d=jsum(D).t,b=jbj(h.c)&&!h.sp,k=jbj(D);if(t>21)return 0;if(b)return k?h.b:h.b*2.5;if(k)return 0;return d>21||t>d?h.b*2:t===d?h.b:0}
function jpay(s){s.H.forEach(function(h){h.w=jback(h,s.D);s.ch[h.p]+=h.w});s.f='done';return s}
/* kalaha: b[0-5] bowls and b[6] store of player 0, b[7-12] and b[13] of player 1, in sowing order. The bowl opposite i is 12-i */
function kalnew(k){return[k,k,k,k,k,k,0,k,k,k,k,k,k,0]}
/* one move. Returns {b board, t next player, l last bowl, c balls captured (with the last ball), x extra turn, e game over, r balls left over to player w}. P collects the bowls sown, in order */
function kalsow(b,p,i,P){var o=p?7:0,S=o+6,Z=19-S,n=b[i],j=i,q,k,r=0,s0=0,s1=0,z={t:1-p,l:0,c:0,x:false,e:false,r:0,w:-1};if(i<o||i>=S||!n)return null;b=b.slice();b[i]=0;while(n){j=j===13?0:j+1;if(j===Z)continue;b[j]++;n--;if(P)P.push(j)}z.l=j;
if(j===S){z.x=true;z.t=p}else if(j>=o&&j<S&&b[j]===1){z.c=1+b[12-j];b[S]+=z.c;b[j]=b[12-j]=0}
for(k=0;k<6;k++){s0+=b[k];s1+=b[k+7]}if(!s0||!s1){z.e=true;z.x=false;r=s0+s1;if(r){q=s0?1:0;z.r=r;z.w=q;for(k=0;k<6;k++)b[k]=b[k+7]=0;b[q?13:6]+=r}}z.b=b;return z}
function kalval(z,p){var b=z.b,d=b[6]-b[13],k,m=0;if(z.e)d=d*10+(d>0?1e4:d<0?-1e4:0);else{for(k=0;k<6;k++)m+=b[k]-b[k+7];d=d*10+m*KALW}return p?-d:d}
var KALW=1,KALN=0;
function kalsearch(b,p,d,al,be){var o=p?7:0,k,z,v,best=-1e9;for(k=o+5;k>=o;k--){z=b[k]&&kalsow(b,p,k);if(!z)continue;KALN++;if(z.e||d<=1)v=kalval(z,p);else v=z.t===p?kalsearch(z.b,p,d-1,al,be):-kalsearch(z.b,1-p,d-1,-be,-al);if(v>best)best=v;if(v>al)al=v;if(al>=be)break}return best}
/* levels: 0 looks at one move and is careless, 1 looks two moves ahead, 2 goes deeper until the budget of positions is used */
function kalbest(b,p,lv,R,N){var o=p?7:0,m=[],k,d,D=lv===0?1:lv===1?2:40;for(k=o+5;k>=o;k--)if(b[k])m.push({i:k,v:0});if(lv===0&&R(5)===0)return m[R(m.length)].i;KALN=0;N=N||600000;
for(d=lv<2?D:1;d<=D;d++){var al=-1e9,full=true;for(k=0;k<m.length;k++){if(k&&lv===2&&KALN>N){full=false;break}var z=kalsow(b,p,m[k].i),v;if(z.e||d<=1)v=kalval(z,p);else v=z.t===p?kalsearch(z.b,p,d-1,al-1,1e9):-kalsearch(z.b,1-p,d-1,-1e9,1-al);m[k].n=v+(lv===0?R(20):0);if(v>al)al=v}
if(!full)break;m.forEach(function(x){x.v=x.n});m.sort(function(x,y){return y.v-x.v});if(KALN>N/4||m.length<2||Math.abs(m[0].v)>5e3&&lv===2&&d>30)break}
var a=m.filter(function(x){return x.v===m[0].v});return a[R(a.length)].i}
/* solitaire: cards 0-51, face down = -(card+1) */
function cid(c){return c<0?-c-1:c}function crk(c){return c%13}function csu(c){return c/13|0}function crd(c){var s=csu(c);return s===1||s===2}
function kdeal(k){var p=[],i,j,n=0;for(i=0;i<13;i++)p.push([]);for(i=0;i<7;i++)for(j=0;j<=i;j++)p[i].push(j===i?k[n++]:-(k[n++]+1));while(n<52)p[7].push(-(k[n++]+1));return p}
function kpick(p,a,i){var A=p[a];if(a===7||i<0||i>=A.length||A[i]<0)return false;return a<7||i===A.length-1}
function kdrop(p,cs,to){var T=p[to],c=cs[0],t=T[T.length-1];if(to<7)return T.length?t>=0&&crk(t)===crk(c)+1&&crd(t)!==crd(c):crk(c)===12;if(to<9||cs.length>1)return false;return T.length?csu(t)===csu(c)&&crk(c)===crk(t)+1:crk(c)===0}
function fdeal(k){var p=[],i;for(i=0;i<16;i++)p.push([]);k.forEach(function(c,i){p[i%8].push(c)});return p}
function fpick(p,a,i){var A=p[a];if(i<0||i>=A.length)return false;if(a>7)return i===A.length-1;for(;i<A.length-1;i++)if(crk(A[i])!==crk(A[i+1])+1||crd(A[i])===crd(A[i+1]))return false;return true}
function froom(p,to){var f=0,e=0,i;for(i=8;i<12;i++)if(!p[i].length)f++;for(i=0;i<8;i++)if(!p[i].length&&i!==to)e++;return(f+1)*Math.pow(2,e)}
function fdrop(p,cs,to){var T=p[to],c=cs[0],t=T[T.length-1];if(to<8)return cs.length<=froom(p,to)&&(!T.length||crk(t)===crk(c)+1&&crd(t)!==crd(c));if(cs.length>1)return false;if(to<12)return !T.length;return T.length?csu(t)===csu(c)&&crk(c)===crk(t)+1:crk(c)===0}
/* chess: 64 squares, a8 = 0. White KQRBNP, black kqrbnp. s = {b, w: white to move, c: castling, e: en passant square, h: half moves} */
function cnew(){return{b:'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR'.split(''),w:true,c:'KQkq',e:-1,h:0}}
function cw(x){return x!=='.'&&x<'a'}
var CN=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],CR=[[1,0],[-1,0],[0,1],[0,-1]],CB=[[1,1],[1,-1],[-1,1],[-1,-1]];
function cat_(b,i,by){var r=i>>3,c=i&7,k,y,x,p;function at(y,x){return y<0||y>7||x<0||x>7?'':b[y*8+x]}function is(z,L){return z&&z!=='.'&&cw(z)===by&&L.indexOf(z.toLowerCase())>-1}
for(k=0;k<8;k++)if(is(at(r+CN[k][0],c+CN[k][1]),'n'))return true;for(y=-1;y<2;y++)for(x=-1;x<2;x++)if((y||x)&&is(at(r+y,c+x),'k'))return true;p=by?1:-1;if(is(at(r+p,c-1),'p')||is(at(r+p,c+1),'p'))return true;
function ray(D,L){for(var k=0;k<4;k++){y=r+D[k][0];x=c+D[k][1];while(at(y,x)==='.'){y+=D[k][0];x+=D[k][1]}if(is(at(y,x),L))return true}return false}return ray(CR,'rq')||ray(CB,'bq')}
function cking(b,w){return b.indexOf(w?'K':'k')}function cchk(s,w){return cat_(s.b,cking(s.b,w),!w)}
function cdo(s,m){var b=s.b.slice(),p=b[m.f],w=cw(p),e=-1,c=s.c,h=s.h+1;if(b[m.t]!=='.'||p.toLowerCase()==='p')h=0;b[m.t]=m.p||p;b[m.f]='.';if(p.toLowerCase()==='p'){if(m.t===s.e)b[m.t+(w?8:-8)]='.';if(Math.abs(m.t-m.f)===16)e=(m.f+m.t)/2}
if(p.toLowerCase()==='k'){if(m.t-m.f===2){b[m.t-1]=b[m.t+1];b[m.t+1]='.'}else if(m.f-m.t===2){b[m.t+1]=b[m.t-2];b[m.t-2]='.'}}
[[60,'KQ'],[4,'kq'],[63,'K'],[56,'Q'],[7,'k'],[0,'q']].forEach(function(z){if(m.f===z[0]||m.t===z[0])z[1].split('').forEach(function(q){c=c.replace(q,'')})});return{b:b,w:!s.w,c:c,e:e,h:h}}
function cmoves(s,only){var o=[],b=s.b,w=s.w;for(var i=0;i<64;i++){if(only!=null&&i!==only)continue;var p=b[i];if(p==='.'||cw(p)!==w)continue;var r=i>>3,c=i&7,k=p.toLowerCase();function add(y,x){if(y<0||y>7||x<0||x>7)return false;var t=y*8+x,q=b[t];if(q!=='.'&&cw(q)===w)return false;o.push({f:i,t:t});return q==='.'}
if(k==='p'){var g=w?-1:1,L=w?0:7;(function(){function pa(t){if(t>>3===L)(w?'QRBN':'qrbn').split('').forEach(function(z){o.push({f:i,t:t,p:z})});else o.push({f:i,t:t})}if(b[i+8*g]==='.'){pa(i+8*g);if(r===(w?6:1)&&b[i+16*g]==='.')o.push({f:i,t:i+16*g})}[-1,1].forEach(function(z){if(c+z<0||c+z>7)return;var t=i+8*g+z;if(b[t]!=='.'&&cw(b[t])!==w||t===s.e)pa(t)})})()}
else if(k==='n')CN.forEach(function(z){add(r+z[0],c+z[1])});else if(k==='k'){for(var y=-1;y<2;y++)for(var x=-1;x<2;x++)if(y||x)add(r+y,c+x);var H=w?60:4;if(i===H&&!cat_(b,H,!w)){if(s.c.indexOf(w?'K':'k')>-1&&b[H+1]==='.'&&b[H+2]==='.'&&b[H+3]===(w?'R':'r')&&!cat_(b,H+1,!w))o.push({f:i,t:H+2});if(s.c.indexOf(w?'Q':'q')>-1&&b[H-1]==='.'&&b[H-2]==='.'&&b[H-3]==='.'&&b[H-4]===(w?'R':'r')&&!cat_(b,H-1,!w))o.push({f:i,t:H-2})}}
else{var D=k==='r'?CR:k==='b'?CB:CR.concat(CB);D.forEach(function(z){var y=r+z[0],x=c+z[1];while(add(y,x)){y+=z[0];x+=z[1]}})}}return o.filter(function(m){return !cchk(cdo(s,m),w)})}
function cpos(s){var e='';if(s.e>-1&&cmoves(s).some(function(m){return m.t===s.e&&s.b[m.f].toLowerCase()==='p'}))e=s.e;return s.b.join('')+s.w+s.c+e}
function cend(s,seen){if(!cmoves(s).length)return cchk(s,s.w)?'mate':'stale';if(s.h>=100)return 'fifty';var k=cpos(s);if(seen&&seen.filter(function(x){return x===k}).length>2)return 'three';var r=s.b.filter(function(x){return x!=='.'&&x.toLowerCase()!=='k'}).join('').toLowerCase();if(!r||r==='n'||r==='b')return 'bare';if(r==='bb'){var q=[];s.b.forEach(function(x,i){if(x.toLowerCase()==='b')q.push(((i>>3)+i)%2)});if(q[0]===q[1])return 'bare'}return ''}
/* roulette with one zero. A bet is a key: s17 one number, p17-20 split, t16 street and l16 six line from the first number, c16 corner from the lowest number, z1 = 0 1 2, z2 = 0 2 3, f = 0 1 2 3, d1-d3 dozens, k1-k3 columns, red black even odd low high */
var ROUW=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26],ROUR=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36],ROUMIN=10;
function rouCol(n){return n?ROUR.indexOf(n)<0?'black':'red':'green'}
function rouNums(k){var a=[],i,n=+k.slice(1),z={red:function(i){return rouCol(i)==='red'},black:function(i){return rouCol(i)==='black'},even:function(i){return i%2===0},odd:function(i){return i%2===1},low:function(i){return i<19},high:function(i){return i>18}}[k];
if(z){for(i=1;i<37;i++)if(z(i))a.push(i);return a}
switch(k[0]){case 's':return[n];case 'p':return k.slice(1).split('-').map(Number);case 't':return[n,n+1,n+2];case 'l':return[n,n+1,n+2,n+3,n+4,n+5];case 'c':return[n,n+1,n+3,n+4];case 'z':return n===1?[0,1,2]:[0,2,3];case 'f':return[0,1,2,3];case 'd':for(i=1;i<13;i++)a.push((n-1)*12+i);return a;case 'k':for(i=0;i<12;i++)a.push(i*3+n);return a}return a}
/* every bet with its place: x in columns 0-3, y in rows 0-13 where row 0 is the zero. m = how many numbers */
function rouSpots(){var o=[],n;function add(k,m,x,y){o.push({k:k,m:m,x:x,y:y})}add('s0',1,1.5,.5);for(n=1;n<37;n++){var c=(n-1)%3,r=Math.ceil(n/3);add('s'+n,1,c+.5,r+.5);if(c<2)add('p'+n+'-'+(n+1),2,c+1,r+.5);if(r<12)add('p'+n+'-'+(n+3),2,c+.5,r+1);if(r===1)add('p0-'+n,2,c+.5,1);if(!c)add('t'+n,3,.1,r+.5);if(!c&&r<12)add('l'+n,6,.1,r+1);if(c<2&&r<12)add('c'+n,4,c+1,r+1)}add('z1',3,1,1);add('z2',3,2,1);add('f',4,.1,1);return o}
/* what a winning bet gives back, the bet itself included */
function rouBack(k,b,n){var a=rouNums(k);return a.indexOf(n)<0?0:b*36/a.length}
function rouSum(b){return Object.keys(b).reduce(function(t,k){return t+b[k]},0)}
/* a = [[key,amount]...], one undo step */
function rouPut(s,p,a){var t=a.reduce(function(t,q){return t+q[1]},0);if(s.f!=='bet'||!(t>0)||t>s.ch[p])return false;a.forEach(function(q){s.b[p][q[0]]=(s.b[p][q[0]]||0)+q[1]});s.ch[p]-=t;s.h[p].push(a);return true}
function rouUndo(s,p){var a=s.f==='bet'&&s.h[p].pop();if(!a)return false;a.forEach(function(q){s.b[p][q[0]]-=q[1];s.ch[p]+=q[1];if(!s.b[p][q[0]])delete s.b[p][q[0]]});return true}
function rouPay(s){s.w=s.b.map(function(b,p){var o={i:rouSum(b),o:0,k:[]};Object.keys(b).forEach(function(k){var v=rouBack(k,b[k],s.n);if(v){o.o+=v;o.k.push([k,v-b[k]])}});s.ch[p]+=o.o;if(o.i)s.l[p]=b;return o});s.b=s.b.map(function(){return{}});s.h=s.h.map(function(){return[]});s.hi.unshift(s.n);s.hi.length=Math.min(s.hi.length,12);s.f='done';return s}
/* chinese checkers: 121 holes, row z from -8 (top) to 8, b[i] = 0 or player + 1. Corners clockwise from the bottom; the goal of corner c is (c+3)%6 */
var HXP=[],HXN=[],HXJ=[],HXC=[[],[],[],[],[],[]],HXD=[],HXS={2:[0,3],3:[0,2,4],4:[1,2,4,5],6:[0,1,2,3,4,5]};
(function(){var ix={},i,c,k,D=[[1,-1,0],[1,0,-1],[0,1,-1],[-1,1,0],[-1,0,1],[0,-1,1]],T=[[-4,-4,8],[-8,4,4],[-4,8,-4],[4,4,-8],[8,-4,-4],[4,-8,4]];for(var z=-8;z<9;z++)for(var x=-8;x<9;x++){var y=-x-z;if(x<5&&y<5&&z<5||x>-5&&y>-5&&z>-5){ix[x+','+z]=HXP.length;HXP.push([x,y,z])}}
function at(p,d,n){var j=ix[(p[0]+d[0]*n)+','+(p[2]+d[2]*n)];return j==null?-1:j}
for(i=0;i<HXP.length;i++){var p=HXP[i];HXN.push(D.map(function(d){return at(p,d,1)}));HXJ.push(D.map(function(d){return at(p,d,2)}));k=[p[2]>4,p[0]<-4,p[1]>4,p[2]<-4,p[0]>4,p[1]<-4];for(c=0;c<6;c++)if(k[c])HXC[c].push(i)}
for(c=0;c<6;c++)HXD.push(HXP.map(function(p){return Math.max(Math.abs(p[0]-T[c][0]),Math.abs(p[1]-T[c][1]),Math.abs(p[2]-T[c][2]))}))})();
function hxnew(n){var b=[],i;for(i=0;i<121;i++)b.push(0);HXS[n].forEach(function(c,p){HXC[c].forEach(function(j){b[j]=p+1})});return b}
/* where the piece on f may go. Returns [[to, hole before it], ...]; hops come after the steps. g = goal corner: a piece that is there stays there */
function hxmoves(b,f,g,mx){var o=[],i,k,t,v=b[f],inn=HXD[g][f]<4,seen={},q=[[f,-1,0]];for(k=0;k<6;k++){t=HXN[f][k];if(t>-1&&!b[t]&&(!inn||HXD[g][t]<4))o.push([t,f,[f,t]])}
b[f]=0;seen[f]=[f];for(i=0;i<q.length;i++){if(mx&&q[i][2]>=mx)continue;var a=q[i][0];for(k=0;k<6;k++){t=HXJ[a][k];if(t>-1&&!b[t]&&b[HXN[a][k]]&&!seen[t]){seen[t]=seen[a].concat(t);q.push([t,a,q[i][2]+1]);if(!inn||HXD[g][t]<4)o.push([t,a,seen[t]])}}}b[f]=v;return o}
function hxall(b,p,g,mx){var o=[];for(var i=0;i<121;i++)if(b[i]===p+1)hxmoves(b,i,g,mx).forEach(function(m){o.push({f:i,t:m[0],w:m[2]})});return o}
/* won: no empty hole left in the goal, and at least one piece there is your own */
function hxwin(b,p,g){var n=0;for(var i=0;i<10;i++){var v=b[HXC[g][i]];if(!v)return false;if(v===p+1)n++}return n>0}
function hxin(b,p,g){return HXC[g].filter(function(i){return b[i]===p+1}).length}
/* lower is better: distance to the tip, extra for stragglers, and the way from pieces outside to a free hole */
function hxcost(b,p,g){var e=[],s=0,i,j,d,m,A,B,D=HXD[g],C=HXC[g];for(j=0;j<10;j++)if(!b[C[j]])e.push(C[j]);for(i=0;i<121;i++)if(b[i]===p+1){d=D[i];s+=d+.05*d*d;if(d>3){A=HXP[i];m=99;for(j=0;j<e.length;j++){B=HXP[e[j]];m=Math.min(m,Math.max(Math.abs(A[0]-B[0]),Math.abs(A[1]-B[1]),Math.abs(A[2]-B[2])))}if(m<99)s+=.4*m}}return !e.length&&hxwin(b,p,g)?s-1000:s}
function hxlook(b,p,g,d,w){var M=hxall(b,p,g),c0=hxcost(b,p,g),r=c0,L=M.map(function(m){b[m.f]=0;b[m.t]=p+1;var c=hxcost(b,p,g);b[m.t]=0;b[m.f]=p+1;return[c,m]});L.sort(function(x,y){return x[0]-y[0]});for(var i=0;i<L.length&&i<w;i++){var m=L[i][1],c=L[i][0];if(d>1&&c>-500){b[m.f]=0;b[m.t]=p+1;c=.4*c+.6*hxlook(b,p,g,d-1,w);b[m.t]=0;b[m.f]=p+1}if(c<r)r=c}return r}
/* S = corner of each player, l = last own move [from,to], which is not taken straight back. Level 0 sees at most two hops and is careless, 1 looks at its own next moves too */
function hxbest(b,S,p,lv,R,l){b=b.slice();var g=(S[p]+3)%6,M=hxall(b,p,g,lv?0:2),o=[],best=1e9,n=hxin(b,p,g);if(!M.length)return null;if(!lv&&n<6&&R(6)===0){var fw=M.filter(function(m){return HXD[g][m.t]<HXD[g][m.f]});if(fw.length)return fw[R(fw.length)]}
M.forEach(function(m){b[m.f]=0;b[m.t]=p+1;m.c=hxcost(b,p,g)+(l&&l[0]===m.t&&l[1]===m.f?3:0)+(lv?R(100)/1e3:R(100)/40);b[m.t]=0;b[m.f]=p+1});M.sort(function(x,y){return x.c-y.c});if(!lv||M[0].c<-500)return M[0];
M.slice(0,18).forEach(function(m){b[m.f]=0;b[m.t]=p+1;var c=.5*m.c+.5*hxlook(b,p,g,n>6?2:1,n>6?10:20);S.forEach(function(s,q){var h=(s+3)%6,e;if(q===p)return;e=HXC[h].filter(function(i){return !b[i]});if(e.length<2&&hxin(b,q,h)&&(!e.length||hxall(b,q,h).some(function(x){return x.t===e[0]&&HXD[h][x.f]>3})))c+=60});b[m.t]=0;b[m.f]=p+1;if(c<best){best=c;o=m}});return o}

/* fyrmanswhist: a deal is {k:0 play or 1 nolo, w:seat 0-3 that showed red, t:tricks for seats 0 and 2}. Options: one (single points against), minus (minus in nolo), four (four deals), left (left of dealer always leads) */
function fwpts(d,o){var hi=d.t>6?0:1,n=(hi?13-d.t:d.t)-6,r=[0,0];if(!d.k)r[hi]=n*(o.one||d.w%2===hi?1:2);else if(o.minus)r[hi]=-n;else r[1-hi]=n;return r}
function fwsum(r,o){var t=[0,0],w=-1;r.forEach(function(d,i){var p=fwpts(d,o);t[0]+=p[0];t[1]+=p[1];if(w<0)w=o.four?(i===3?(t[0]===t[1]?2:t[0]>t[1]?0:1):-1):t[0]>12?0:t[1]>12?1:-1});return{t:t,w:w}}
function fwlead(d,g,o){return d.k||o.left?(g+1)%4:(d.w+3)%4}
/* Canasta score sheet: a deal is {w:side that went out or -1, hid:1 if hidden, a:[{me cards melded, nc natural, mc mixed canastas, r3 red threes, hd left in hand} per side]} */
function canpts(d,i){var x=d.a[i]||{},n=x.r3||0,r=n*100+(n===4?400:0);return(x.me||0)+500*(x.nc||0)+300*(x.mc||0)+(d.w===i?d.hid?200:100:0)+(x.me?r:-r)-(x.hd||0)}
function canfirst(t){return t<0?15:t<1500?50:t<3000?90:120}
/* totals, and the winner: highest when someone has reached the goal. -1 while the game goes on, also at a tie */
function cansum(r,n,end){var t=[],i,m,w;for(i=0;i<n;i++)t.push(r.reduce(function(s,d){return s+canpts(d,i)},0));m=Math.max.apply(null,t);w=t.filter(function(x){return x===m}).length>1||m<end||!r.length?-1:t.indexOf(m);return{t:t,w:w,tie:m>=end&&w<0}}
