/* Balut, in TS (t7_box.js). S[i][c] = up to four results of player i on row c: 0 fours, 1 fives, 2 sixes, 3 straight, 4 full house, 5 choice, 6 balut. T = the sum of all results, r = rolls used. ['r',[0/1 ...]] roll those marked 1, ['c',row] write there. Uses the table of hands in TS.pokert */
TS.balut=(function(){var AIM=[52,65,78,0,0,100,0],PT=[2,2,2,4,3,2,2];
function val(c,d){var n=[0,0,0,0,0,0,0],t=0,m=0,k=0,i;d.forEach(function(x){n[x]++;t+=x});for(i=1;i<7;i++){m=Math.max(m,n[i]);if(n[i])k++}if(c<3)return n[c+4]*(c+4);if(c===3)return k===5?!n[6]?15:!n[1]?20:0:0;if(c===4)return k===2&&m===3?t:0;if(c===5)return t;return m===5?20+t:0}
function sum(a){return a.reduce(function(x,y){return x+y},0)}
/* the points of one row, and those for the total. Only counted when all is filled in */
function rowp(c,a){if(c===6)return 2*a.filter(function(x){return x}).length;if(c===3||c===4)return a.length===4&&a.every(function(x){return x})?PT[c]:0;return sum(a)>=AIM[c]?PT[c]:0}
function totp(t){return t<300?-2:t>649?6:Math.floor(t/50)-7}
function pts(S){var t=0,p=0;S.forEach(function(a,c){t+=sum(a);p+=rowp(c,a)});return p+totp(t)}
function start(o,R){var s={n:o.n,T:[],L:[],S:[],t:R(o.n),D:[6,5,4,3,2],r:0,ro:null,w:'',ph:'spel',h:0};for(var i=0;i<o.n;i++){s.T.push(0);s.L.push(null);s.S.push([[],[],[],[],[],[],[]])}return s}
function legal(s){if(s.ph!=='spel')return[];if(!s.r)return[['r',[1,1,1,1,1]]];var o=[],m,i,a;for(i=0;i<7;i++)if(s.S[s.t][i].length<4)o.push(['c',i]);if(s.r<3)for(m=1;m<32;m++){a=[];for(i=0;i<5;i++)a.push(m>>i&1);o.push(['r',a])}return o}
function play(s,m,R){if(!m||s.ph!=='spel')return false;var i,v;if(m[0]==='c'){if(!s.r||m[1]!==Math.floor(m[1])||!(m[1]>=0&&m[1]<7)||s.S[s.t][m[1]].length>3)return false;v=val(m[1],s.D);s.S[s.t][m[1]].push(v);s.T[s.t]+=v;s.L[s.t]=[m[1],v];s.r=0;s.ro=null;s.h++;if(s.h>=28*s.n)s.ph='slut';else s.t=(s.t+1)%s.n;return true}
if(m[0]!=='r'||s.r>2||!Array.isArray(m[1])||m[1].length!==5||m[1].some(function(x){return x!==0&&x!==1})||!m[1].some(function(x){return x})||!s.r&&m[1].some(function(x){return !x}))return false;s.ro=[];for(i=0;i<5;i++)if(m[1][i]){s.D[i]=1+R(6);s.ro.push(i)}s.r++;return true}
/* what a row is worth in points at the end, on average, with a filled in: its share of the total (50 is a point) and the chance of its own points. ME, SD = what one more try usually gives, Q = how often it works */
var ME=[11.5,14.5,17.5,7.5,9.5,24,3.5],SD=[4,5,6,0,0,3,0],Q=[0,0,0,.45,.6,0,.1];
function phi(x){return 1/(1+Math.exp(-1.7*x))}
function worth(c,a){var l=4-a.length,t=sum(a),w=(t+l*ME[c])/50;if(c===6)return w+rowp(6,a)+2*l*Q[6];if(c===3||c===4)return w+(a.some(function(x){return !x})?0:PT[c]*Math.pow(Q[c],l));return w+PT[c]*(l?phi((t+l*ME[c]-AIM[c]+.5)/(SD[c]*Math.sqrt(l))):t>=AIM[c]?1:0)}
function cpu(s,lv,R){var S=s.S[s.t],P=TS.pokert,t,d=s.D,n=[0,0,0,0,0,0,0],i,b,m,V,B,G=[],W=[],k;if(!s.r)return['r',[1,1,1,1,1]];d.forEach(function(x){n[x]++});function free(c){return S[c].length<4}
if(!lv){/* Easy keeps what it has most of, and writes where it gives most */if(s.r<3&&!(free(3)&&val(3,d))&&!(free(4)&&val(4,d))){m=6;for(i=5;i>0;i--)if(n[i]>n[m])m=i;if(n[m]<5)return['r',d.map(function(x){return x===m?0:1})]}b=-1;for(i=0;i<7;i++)if(free(i)&&(b<0||val(i,d)-(i===5?6:0)>val(b,d)-(b===5?6:0)))b=i;return['c',b]}
t=P.tab();for(i=0;i<7;i++)if(free(i))G.push([i,worth(i,S[i])]);V=t.HN.map(function(h,j){var q=h.split('').map(Number),b=-99,x;G.forEach(function(g){x=worth(g[0],S[g[0]].concat([val(g[0],q)]))-g[1];if(x>b){b=x;W[j]=g[0]}});return b});
i=t.HX[d.slice().sort().join('')];if(s.r<3){B=P.back(V);if(s.r===1)B=P.back(B[0].map(function(x,j){return Math.max(x,V[j])}));k=t.KP[B[1][i]].split('').filter(Boolean).map(Number);if(k.length<5)return['r',d.map(function(x){var j=k.indexOf(x);if(j<0)return 1;k.splice(j,1);return 0})]}return['c',W[i]]}
return{start:start,legal:legal,play:play,cpu:cpu,val:val,rowp:rowp,totp:totp,pts:pts,sum:sum,ME:ME,Q:Q,SD:SD}})();
