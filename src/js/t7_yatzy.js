/* yatzy against the computer. It sees only what lies on the table: the five dice D, the roll r (1-3) and its own column S (null = empty row).
   Answer: {c: row to fill} or {h: which dice to keep}. Level 0 goes for what it has most of. Level 1 counts out what every way to keep the dice gives on average this turn.
   YAP: what a row is usually worth, so that a good row is not wasted. YAB: what a point over or under three of a kind is worth because of the bonus. Chosen by Claude and measured in test_yatzy.js */
var YAP=[1.9,5.3,8.4,12.2,15.7,19.2,9.1,17.5,14.5,8.5,4.6,6.9,11.9,22,16],YAB=.75,YAK=[1,6,36,216,1296,7776],YAL=null;
function yakey(D){return D.reduce(function(a,v){return a+YAK[v-1]},0)}
/* every set of 0-5 dice, smaller sets last: {k key, n how many, D dice, s keys of the sets you can keep from it} */
function yasets(){if(YAL)return YAL;var o=[];(function go(D,v){o.push(D);if(D.length<5)for(var i=v;i<7;i++)go(D.concat(i),i)})([],1);return YAL=o.map(function(D){var s={},i,m;if(D.length===5)for(m=0;m<32;m++)s[yakey(D.filter(function(v,i){return m>>i&1}))]=1;return{k:yakey(D),n:D.length,D:D,s:Object.keys(s).map(Number)}}).sort(function(a,b){return b.n-a.n})}
/* how good a row is now: the points, minus what the row is usually worth, plus what it does for the bonus */
function yaval(c,D,S){var x=yz(c,D),v=x-YAP[c],u=0,mx=0,i;if(c>5)return v;for(i=0;i<6;i++){if(S[i]!=null)u+=S[i];else if(i!==c)mx+=5*(i+1)}if(u>=63||u+x+mx<63)return v;if(u+x>=63)return v+50-YAB*Math.max(0,63-u-3*(c+1));return v+YAB*(x-3*(c+1))}
function yarow(D,S){var b=-1,m=-1e9;for(var c=0;c<15;c++)if(S[c]==null){var v=yaval(c,D,S);if(v>m){m=v;b=c}}return{c:b,v:m}}
/* W[key] = average value of keeping that set with j rolls left */
function yaplan(S,j){var L=yasets(),V=[],W;L.forEach(function(x){if(x.n===5)V[x.k]=yarow(x.D,S).v});for(;;){W=[];L.forEach(function(x){if(x.n===5)W[x.k]=V[x.k];else{var t=0;for(var i=0;i<6;i++)t+=W[x.k+YAK[i]];W[x.k]=t/6}});if(!--j)return W;V=[];L.forEach(function(x){if(x.n===5)V[x.k]=x.s.reduce(function(m,k){return Math.max(m,W[k])},-1e9)})}}
function yacpu(D,r,S,lv,R){var m,b,h;if(lv){if(r>2)return{c:yarow(D,S).c};var W=yaplan(S,3-r),mx=-1e9;for(m=0;m<32;m++){b=W[yakey(D.filter(function(v,i){return m>>i&1}))];if(b>mx+1e-9||Math.abs(b-mx)<1e-9&&m===31){mx=b;h=m}}return h===31?{c:yarow(D,S).c}:{h:D.map(function(v,i){return h>>i&1})}}
var o=[],i,c,n=[0,0,0,0,0,0,0];for(c=0;c<15;c++)if(S[c]==null)o.push([yz(c,D),c]);o.sort(function(a,b){return b[0]-a[0]||a[1]-b[1]});c=o[0][1];if(r>2||c>9&&c!==13&&o[0][0]>0)return{c:c};
D.forEach(function(v){n[v]++});b=1;for(i=2;i<7;i++)if(n[i]>=n[b])b=i;if(R(5)===0)b=D[R(5)];return{h:D.map(function(v){return v===b?1:0})}}
