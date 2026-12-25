/* TriPeaks: piles 0-2 the tops, 3-8, 9-17 and 18-27 the rows below, 28 the used cards, 29 the stock. o.w = 1 when ace and king go together */
PAT.tripeaks=(function(){function under(i){return i<3?[3+2*i,4+2*i]:i<9?(i-=3,[9+3*(i>>1)+(i&1),10+3*(i>>1)+(i&1)]):i<18?[i+9,i+10]:[]}
function free(p,i){return i<28&&p[i].length>0&&under(i).every(function(k){return !p[k].length})}
function deal(k){var p=PAT.empty(30),i;for(i=0;i<28;i++)p[i].push(i<18?-(k[i]+1):k[i]);p[28].push(k[28]);for(i=29;i<52;i++)p[29].push(-(k[i]+1));return p}
function pick(s,a,i){return a<28&&i===0&&free(s.p,a)&&s.p[a][0]>=0}
function next(s,c){var A=s.p[28],d=Math.abs(crk(A[A.length-1])-crk(c));return d===1||d===12&&!!s.o.w}
function drop(s,cs,to){return to===28&&cs.length===1&&next(s,cs[0])}
function after(s){for(var i=0;i<18;i++)if(s.p[i].length&&s.p[i][0]<0&&free(s.p,i))PAT.up(s.p[i])}
function can(s){return s.p[29].length>0}
function turn(s){s.p[28].push(cid(s.p[29].pop()))}
function won(s){return s.p.slice(0,28).every(function(A){return !A.length})}
function gain(s,m){var n=0,i;for(i=0;i<18;i++)if(under(i).indexOf(m[0])>-1&&under(i).every(function(k){return k===m[0]||!s.p[k].length}))n++;return n*5+(m[0]<18?2:0)}
var G={n:30,all:52,st:29,deal:deal,pick:pick,drop:drop,after:after,can:can,turn:turn,won:won,gain:gain,free:free,under:under,
hint:function(s){return PAT.chain(G,s,function(z){var o=[],i;for(i=0;i<28;i++)if(pick(z,i,0)&&next(z,z.p[i][0]))o.push([i,0,28]);return o})||(can(s)?[29,-1]:null)}};return G})();
