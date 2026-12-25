/* Four in a row: b = 42 squares, column + 7*row, row 0 at the bottom. 0 empty, 1 and 2. Move: a column 0-6 */
SD.fyra=(function(){var W=7,H=6,L=[],AT=[],ORD=[3,2,4,1,5,0,6],i,r,c;[[1,0],[0,1],[1,1],[1,-1]].forEach(function(d){for(r=0;r<H;r++)for(c=0;c<W;c++){var x=c+3*d[0],y=r+3*d[1];if(x<0||x>=W||y<0||y>=H)continue;L.push([0,1,2,3].map(function(k){return c+k*d[0]+W*(r+k*d[1])}))}});for(i=0;i<42;i++)AT.push(L.filter(function(l){return l.indexOf(i)>-1}));
function start(){return{b:KO0(42),t:0,n:0,l:-1}}function KO0(n){var a=[];while(a.length<n)a.push(0);return a}
function drop(b,c){for(var r=0;r<H;r++)if(!b[c+W*r])return c+W*r;return -1}
function mv(g){return ORD.filter(function(c){return !g.b[c+35]})}
function step(g,c){var b=g.b.slice(),p=drop(b,c);b[p]=g.t+1;return{b:b,t:1-g.t,n:g.n+1,l:p}}
function line(b,p){var i,l,a=AT[p],v=b[p];for(i=0;i<a.length;i++){l=a[i];if(b[l[0]]===v&&b[l[1]]===v&&b[l[2]]===v&&b[l[3]]===v)return l}return null}
function out(g){return g.l>=0&&line(g.b,g.l)?-1e6:g.n>41?1:0}
function ev(g){var b=g.b,me=g.t+1,s=0,i,j,l,x,y;for(i=0;i<L.length;i++){l=L[i];x=y=0;for(j=0;j<4;j++){if(b[l[j]]===me)x++;else if(b[l[j]])y++}if(!y)s+=x===3?40:x===2?6:x;else if(!x)s-=y===3?40:y===2?6:y}return s+(b[3]===me?3:b[3]?-3:0)}
function win(g){var l=g.l>=0&&line(g.b,g.l),i,a=[];if(l){L.forEach(function(q){if(q.every(function(p){return g.b[p]===g.b[g.l]}))q.forEach(function(p){if(a.indexOf(p)<0)a.push(p)})});return{w:1-g.t,l:a}}return g.n>41?{w:-1,l:[]}:null}
function play(g,m){return typeof m==='number'&&m%1===0&&m>=0&&m<W&&!g.b[m+35]&&!win(g)?step(g,m):null}
function legal(g){return win(g)?[]:mv(g)}
function cpu(g,lv,R){var M=mv(g),i;if(!lv){/* sees a win and most threats */for(i=0;i<M.length;i++)if(out(step(g,M[i]))<0)return M[i];if(R(4)===0)return M[R(M.length)];return sdbest(SD.fyra,g,250,R,2)}return sdbest(SD.fyra,g,150000,R,24)}
return{start:start,legal:legal,play:play,win:win,cpu:cpu,mv:mv,step:step,out:out,ev:ev,drop:drop}})();
