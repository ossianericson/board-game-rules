/* Five in a row (luffarschack), 15 x 15, or three in a row on 3 x 3. b = squares from the top left, 0 empty, 1 crosses, 2 noughts. k = how many in a row, l = the last square.
A move is the number of a square. On the large board the first cross goes in the middle. More than five also wins */
SD.luffar=(function(){var D=[[0,1],[1,0],[1,1],[1,-1]],TB=null;
function start(o){var n=o&&o.three?3:15,b=[],i;for(i=0;i<n*n;i++)b.push(0);return{n:n,k:n===3?3:5,b:b,t:0,l:-1,c:0}}
function line(g){var i=g.l,n=g.n,p=g.b[i],d,k,x,y,L;if(i<0)return null;for(d=0;d<4;d++){L=[i];for(k=-1;k<2;k+=2){x=(i/n|0)+k*D[d][0];y=i%n+k*D[d][1];while(x>=0&&y>=0&&x<n&&y<n&&g.b[x*n+y]===p){L.push(x*n+y);x+=k*D[d][0];y+=k*D[d][1]}}if(L.length>=g.k)return L.sort(function(a,b){return a-b})}return null}
function win(g){var L=line(g);return L?{w:1-g.t,l:L,y:'row'}:g.c===g.b.length?{w:-1,l:[],y:'full'}:null}
function ok(g,m){return m===Math.floor(m)&&m>=0&&m<g.b.length&&!g.b[m]&&(g.c>0||g.n===3||m===112)}
function legal(g){var o=[],i;if(win(g))return o;for(i=0;i<g.b.length;i++)if(ok(g,i))o.push(i);return o}
function step(g,m){var b=g.b.slice();b[m]=g.t+1;return{n:g.n,k:g.k,b:b,t:1-g.t,l:m,c:g.c+1}}
function play(g,m){return typeof m!=='number'||win(g)||!ok(g,m)?null:step(g,m)}
/* What a mark is worth along one line, from the four squares on each side: a = 9 squares, 0 empty, 1 own, 2 blocked, the mark in the middle.
6 five, 5 open four (two ways to five), 4 four, 3 open three (can become an open four), 2 three, 1 open two, 0 less */
function fives(a){var o={},s,j,n,e;for(s=0;s<5;s++){n=0;e=-1;for(j=s;j<s+5;j++)if(a[j]===1)n++;else if(!a[j])e=j;else n=-9;if(n===5)return-1;if(n===4)o[e]=1}return Object.keys(o).length}
function look(a){var f=fives(a),j,b,x=0,t;if(f<0)return 6;if(f)return f>1?5:4;for(j=1;j<8;j++)if(!a[j]){b=a.slice();b[j]=1;t=fives(b);x=Math.max(x,t>1?2:t)}if(x===2)return 3;if(x)return 2;for(j=2;j<7;j++)if(!a[j]){a[j]=1;for(var k=1;k<8;k++)if(!a[k]){a[k]=1;if(fives(a)>1)x=1;a[k]=0}a[j]=0}return x}
function table(){var i,j,c,a;TB=[];for(i=0;i<6561;i++){a=[];c=i;for(j=0;j<9;j++)if(j===4)a.push(1);else{a.push(c%3);c=c/3|0}TB.push(look(a))}}
var P3=[1,3,9,27,0,81,243,729,2187];
function cls(b,i,d,p){var r=i/15|0,c=i%15,j,x,y,s=0,v;for(j=-4;j<5;j++){if(!j)continue;x=r+j*D[d][0];y=c+j*D[d][1];v=x<0||y<0||x>14||y>14?3:b[15*x+y];s+=(v?v===p?1:2:0)*P3[j+4]}return TB[s]}
var W=[1,12,30,130,150,3000,1e5];
/* all four lines at once: v = worth, m = best class, f = lines with a four, t = open threes */
function rate(b,i,p){var d,k,o={v:0,m:0,f:0,t:0};for(d=0;d<4;d++){k=cls(b,i,d,p);o.v+=W[k];if(k>o.m)o.m=k;if(k===4)o.f++;if(k===3)o.t++}if(o.m<5){if(o.f>1||o.f&&o.t)o.v+=2000;else if(o.t>1)o.v+=700}return o}
function near(b,i){var r=i/15|0,c=i%15,x,y;for(x=Math.max(0,r-2);x<Math.min(15,r+3);x++)for(y=Math.max(0,c-2);y<Math.min(15,c+3);y++)if(b[15*x+y])return true;return false}
function cells(b){var o=[],i;for(i=0;i<225;i++)if(!b[i]&&near(b,i))o.push(i);return o}
function five(b,p,C){var o=[],i,d;for(i=0;i<C.length;i++)if(!b[C[i]])for(d=0;d<4;d++)if(cls(b,C[i],d,p)===6){o.push(C[i]);break}return o}
/* can p, who is to move, win with fours alone? The first move, or -1. n = budget */
function fours(b,p,n,dep){var C=cells(b),q=3-p,i,j,F=five(b,p,C),r,x;if(F.length)return F[0];if(dep<1||n.n<0)return-1;var O=five(b,q,C),T=[];if(O.length>1)return-1;(O.length?O:C).forEach(function(c){r=rate(b,c,p);if(r.m>=4)T.push([r.v,c])});T.sort(function(a,c){return c[0]-a[0]});for(i=0;i<T.length;i++){x=T[i][1];n.n--;b[x]=p;F=five(b,p,cells(b));if(!five(b,q,F.length?cells(b):[]).length){if(F.length>1){b[x]=0;return x}if(F.length){b[F[0]]=q;j=fours(b,p,n,dep-1);b[F[0]]=0;if(j>=0){b[x]=0;return x}}}b[x]=0}return-1}
/* good squares for p, best first. When the other can make five or an open four, only squares that answer that */
function good(b,p,w){var C=cells(b),q=3-p,A=[],i,a,o,m5=[],o5=[],m4=0,o4=0;for(i=0;i<C.length;i++){a=rate(b,C[i],p);o=rate(b,C[i],q);if(a.m===6)m5.push(C[i]);if(o.m===6)o5.push(C[i]);if(a.m===5)m4=1;if(o.m===5||o.f>1)o4=1;A.push([a.v*1.15+o.v,C[i],a.m,o.m,o.v,a.v])}if(m5.length)return{w:1,L:[m5[0]]};if(o5.length)return{w:o5.length>1?-1:0,L:[o5[0]],f:1};A.sort(function(x,y){return y[0]-x[0]});if(m4)return{w:1,L:[A.filter(function(x){return x[2]===5})[0][1]]};
if(o4){var B=A.filter(function(x){return x[2]>=4||x[3]>=2});if(B.length)A=B}
return{w:0,L:A.slice(0,w).map(function(x){return x[1]}),e:A.length?Math.max.apply(null,A.map(function(x){return x[5]}))*1.2-Math.max.apply(null,A.map(function(x){return x[4]})):0}}
function ab(b,p,d,al,be,n,w){var g=good(b,p,w),i,v,x,best=-1e8;n.n--;if(g.w)return g.w*(1e6+d);if(!g.L.length)return 0;if((d<=0&&!(g.f&&d>-6))||n.n<0)return g.f?0:g.e;for(i=0;i<g.L.length;i++){x=g.L[i];b[x]=p;v=-ab(b,3-p,d-1,-be,-al,n,w);b[x]=0;if(v>best)best=v;if(v>al)al=v;if(al>=be)break}return best}
function normal(g,R){var b=g.b.slice(),p=g.t+1,q=3-p,s=good(b,p,14),i,x,v,o=[],n,B;if(s.w>0||s.L.length<2)return s.L[0];x=fours(b,p,{n:500},9);if(x>=0)return x;n={n:2600};B=-1e9;for(i=0;i<s.L.length;i++){x=s.L[i];b[x]=p;v=i<9&&fours(b,q,{n:60},6)>=0?-9e5:-ab(b,q,i<6?3:2,-1e9,-B+6,n,7);b[x]=0;if(v>B)B=v;o.push([v,x])}o=o.filter(function(z){return z[0]>=B-4});return o[R(o.length)][1]}
/* Easy looks one move ahead: it always sees a five, but now and then misses a three */
function easy(g,R){var b=g.b,p=g.t+1,q=3-p,C=cells(b),blind=R(100)<30,o=C.map(function(c){var a=rate(b,c,p),z=rate(b,c,q),v=Math.min(a.v,a.m===6?1e7:900)*1.1,u=z.m===6?1e5:Math.min(z.v,400);if(blind&&z.m<6)u*=.15;return[(v+u)*(.6+R(80)/100),c]});o.sort(function(x,y){return y[0]-x[0]});return o[0][1]}
/* three in a row: every way to the end */
function solve(g){var w=win(g),b=-9,i;if(w)return w.w<0?0:-1;for(i=0;i<9;i++)if(!g.b[i]){b=Math.max(b,-solve(step(g,i)));if(b===1)break}return b}
function cpu(g,lv,R){var L=legal(g),o,m;if(L.length===1)return L[0];if(g.n===3){if(!lv&&R(100)<45||!g.c)return L[R(L.length)];o=L.map(function(x){return[-solve(step(g,x)),x]});m=Math.max.apply(null,o.map(function(x){return x[0]}));o=o.filter(function(x){return x[0]===m});return o[R(o.length)][1]}if(!TB)table();return lv?normal(g,R):easy(g,R)}
return{start:start,legal:legal,play:play,win:win,cpu:cpu,step:step,rate:function(b,i,p){if(!TB)table();return rate(b,i,p)},fours:function(b,p,n,d){if(!TB)table();return fours(b,p,{n:n},d)}}})();
