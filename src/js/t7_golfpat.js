/* Golf solitaire: piles 0-6 columns, 7 the used cards, 8 the stock. o.w = 1: ace and king go together and a queen may be put on a king */
PAT.golfpat=(function(){function deal(k){var p=PAT.empty(9),i;for(i=0;i<35;i++)p[i%7].push(k[i]);p[7].push(k[35]);for(i=36;i<52;i++)p[8].push(-(k[i]+1));return p}
function pick(s,a,i){return a<7&&i>=0&&i===s.p[a].length-1}
function drop(s,cs,to){if(to!==7||cs.length!==1)return false;var A=s.p[7],t=crk(A[A.length-1]),d=Math.abs(t-crk(cs[0]));return s.o.w?d===1||d===12:t!==12&&d===1}
function can(s){return s.p[8].length>0}
function turn(s){s.p[7].push(cid(s.p[8].pop()))}
function won(s){return s.p.slice(0,7).every(function(A){return !A.length})}
var G={n:9,all:52,st:8,deal:deal,pick:pick,drop:drop,can:can,turn:turn,won:won,gain:function(s,m){return s.p[m[0]].length},
hint:function(s){return PAT.chain(G,s,function(z){var o=[],i,A;for(i=0;i<7;i++){A=z.p[i];if(A.length&&drop(z,A.slice(-1),7))o.push([i,A.length-1,7])}return o})||(can(s)?[8,-1]:null)}};return G})();
