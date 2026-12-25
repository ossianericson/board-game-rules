/* Aces up (Idioten): piles 0-3, 4 thrown away, 5 the stock. o.a = 1 when only an ace may go in an empty place */
PAT.idioten=(function(){function hi(c){return crk(c)||13}
function top(p,i){var A=p[i];return A[A.length-1]}
function deal(k){var p=PAT.empty(6),i;for(i=0;i<4;i++)p[i].push(k[i]);for(;i<52;i++)p[5].push(-(k[i]+1));return p}
function pick(s,a,i){return a<4&&i>=0&&i===s.p[a].length-1}
function drop(s,cs,to){var c=cs[0],p=s.p;if(cs.length>1)return false;if(to===4)return [0,1,2,3].some(function(i){var t=top(p,i);return t!=null&&csu(t)===csu(c)&&hi(t)>hi(c)});if(to>3||p[to].length||s.o.a&&crk(c))return false;/* a card that is alone gains nothing by moving */return p.slice(0,4).some(function(A){return A.length>1&&A[A.length-1]===c})}
function can(s){return s.p[5].length>0}
function turn(s){for(var i=0;i<4;i++)s.p[i].push(cid(s.p[5].pop()))}
function won(s){return s.p[4].length===48}
/* throw what can be thrown, then fill an empty place so that most can be thrown after that */
function hint(s){var L=PAT.moves(this,s),me=this,b=null,v=-1;function worth(z,d){var n=0,M=PAT.moves(me,z).filter(function(m){return m[1]>=0}),q=M.filter(function(m){return m[2]===4})[0],w=0;if(q){PAT.make(me,z,q);return 1+worth(z,d)}if(d>0)M.forEach(function(m){var y={p:z.p.map(function(A){return A.slice()}),o:z.o};PAT.make(me,y,m);w=Math.max(w,worth(y,d-1))});return n+w}
var t=L.filter(function(m){return m[2]===4})[0];if(t)return t;L.forEach(function(m){if(m[1]<0)return;var z={p:s.p.map(function(A){return A.slice()}),o:s.o},w;PAT.make(me,z,m);w=worth(z,2)*10+(crk(s.p[m[0]][m[1]])?0:5)+s.p[m[0]].length*.1;if(w>v){v=w;b=m}});return b||(can(s)?[5,-1]:null)}
return{n:6,all:52,st:5,deal:deal,pick:pick,drop:drop,can:can,turn:turn,won:won,hint:hint}})();
