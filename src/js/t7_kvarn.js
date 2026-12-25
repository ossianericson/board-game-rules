/* Nine men's morris: b = 24 points, 0-7 the outer square clockwise from its upper left corner, 8-15 the middle one, 16-23 the inner one. Odd points are the middles of the sides.
Moves: ['s',to,take] set a man, ['m',from,to,take] move one. take = the man that is removed after a mill, -1 when there is no mill.
h = men left to set, c = men on the board, fly = 1 when three men may go anywhere, q = moves since a man was set or taken, ps = positions since then, for the draw */
SD.kvarn=(function(){var AD=[],M=[],AT=[],r,k,i;
for(i=0;i<24;i++)AD.push([]);function join(a,b){AD[a].push(b);AD[b].push(a)}for(r=0;r<3;r++)for(k=0;k<8;k++){join(8*r+k,8*r+(k+1)%8);if(k%2&&r<2)join(8*r+k,8*r+k+8)}for(r=0;r<3;r++)for(k=0;k<8;k+=2)M.push([8*r+k,8*r+k+1,8*r+(k+2)%8]);for(k=1;k<8;k+=2)M.push([k,k+8,k+16]);for(i=0;i<24;i++)AT.push(M.filter(function(m){return m.indexOf(i)>-1}));
function start(o){var b=[];while(b.length<24)b.push(0);return{b:b,t:0,h:[9,9],c:[0,0],fly:o&&o.fly===0?0:1,q:0,ps:[]}}
function mill(b,p){var v=b[p],a=AT[p],i;for(i=0;i<a.length;i++)if(b[a[i][0]]===v&&b[a[i][1]]===v&&b[a[i][2]]===v)return true;return false}
/* the men that may be taken: not from a mill unless all are in mills */
function takes(b,o){var a=[],f=[],i;for(i=0;i<24;i++)if(b[i]===o){a.push(i);if(!mill(b,i))f.push(i)}return f.length?f:a}
function mv(g){var o=[],b=g.b,v=g.t+1,i,j,A,x=[];function add(m,to){if(mill(b,to))takes(b,3-v).forEach(function(q){x.push(m.concat(q))});else o.push(m.concat(-1))}
if(g.h[g.t]){for(i=0;i<24;i++)if(!b[i]){b[i]=v;add(['s',i],i);b[i]=0}}else{var fl=g.fly&&g.c[g.t]===3;for(i=0;i<24;i++)if(b[i]===v){b[i]=0;A=fl?null:AD[i];for(j=0;j<(fl?24:A.length);j++){var t=fl?j:A[j];if(b[t]||t===i)continue;b[t]=v;add(['m',i,t],t);b[t]=0}b[i]=v}}return x.concat(o)}
function step(g,m){var b=g.b.slice(),v=g.t+1,h=g.h.slice(),c=g.c.slice(),x;if(m[0]==='s'){b[m[1]]=v;h[g.t]--;c[g.t]++;x=m[2]}else{b[m[1]]=0;b[m[2]]=v;x=m[3]}if(x>=0){b[x]=0;c[2-v]--}return{b:b,t:1-g.t,h:h,c:c,fly:g.fly,q:x>=0||m[0]==='s'?0:g.q+1}}
/* the player to move has lost: too few men, or shut in */
function few(g){return !g.h[g.t]&&g.c[g.t]<3}
function shut(g){if(g.h[g.t]||g.fly&&g.c[g.t]===3)return false;for(var i=0,j;i<24;i++)if(g.b[i]===g.t+1)for(j=0;j<AD[i].length;j++)if(!g.b[AD[i][j]])return false;return true}
function out(g){return few(g)||shut(g)?-1e6:g.q>=50?1:0}
function ev(g){var b=g.b,s=[0,0],i,j,m,a,o,k;for(i=0;i<16;i++){m=M[i];a=o=0;for(j=0;j<3;j++)if(b[m[j]]===1)a++;else if(b[m[j]])o++;if(a===3)s[0]+=14;else if(o===3)s[1]+=14;else if(a===2&&!o)s[0]+=10;else if(o===2&&!a)s[1]+=10}
for(i=0;i<24;i++)if(b[i]){k=0;for(j=0;j<AD[i].length;j++)if(!b[AD[i][j]])k++;s[b[i]-1]+=k*2+(AD[i].length===4?2:0)}s[0]+=60*(g.c[0]+g.h[0]);s[1]+=60*(g.c[1]+g.h[1]);return g.t?s[1]-s[0]:s[0]-s[1]}
function key(g){return g.t+g.b.join('')}
function win(g){if(few(g))return{w:1-g.t,l:[],y:'few'};if(shut(g))return{w:1-g.t,l:[],y:'shut'};if(g.q>=50)return{w:-1,l:[],y:'fifty'};var k=key(g),n=0;(g.ps||[]).forEach(function(x){if(x===k)n++});return n>2?{w:-1,l:[],y:'three'}:null}
function play(g,m){if(!Array.isArray(m)||win(g))return null;var s=JSON.stringify(m),L=mv(g),i,n;for(i=0;i<L.length;i++)if(JSON.stringify(L[i])===s){n=step(g,L[i]);n.ps=n.q?(g.ps||[]).slice():[];if(!n.h[0]&&!n.h[1])n.ps.push(key(n));return n}return null}
function legal(g){return win(g)?[]:mv(g)}
function cpu(g,lv,R){var L=mv(g),b;if(!lv){if(R(5)===0)return L[R(L.length)];return sdbest(SD.kvarn,g,120,R,1)}b=sdbest(SD.kvarn,g,90000,R,14);/* do not go round in circles: a third time only if nothing else is as good */var n=step(g,b),k=key(n),c=(g.ps||[]).filter(function(x){return x===k}).length;if(c>1&&ev(n)<40){L=L.filter(function(m){return(g.ps||[]).indexOf(key(step(g,m)))<0});if(L.length)b=sdbest({mv:function(q){return q===g?L:mv(q)},step:step,out:out,ev:ev},g,20000,R,6)}return b}
return{start:start,legal:legal,play:play,win:win,cpu:cpu,mv:mv,step:step,out:out,ev:ev,mill:mill,takes:takes,AD:AD,M:M}})();
