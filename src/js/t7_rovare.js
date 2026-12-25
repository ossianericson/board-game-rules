/* Forty thieves: piles 0-9 columns, 10-17 finished suits, 18 the used cards, 19 the stock. Cards 0-103, shown as c % 52. o.m = 1 when a run in one suit may be moved together, o.r = how many times the stock may be turned over */
PAT.rovare=(function(){function f(c){return c%52}
function on(t,c){return csu(f(t))===csu(f(c))&&crk(f(t))===crk(f(c))+1}
function deal(k){var p=PAT.empty(20),i;for(i=0;i<40;i++)p[i%10].push(k[i]);for(;i<104;i++)p[19].push(-(k[i]+1));return p}
function pick(s,a,i){var A=s.p[a];if(i<0||i>=A.length)return false;if(a===18)return i===A.length-1;if(a>9)return false;if(i<A.length-1&&!s.o.m)return false;for(;i<A.length-1;i++)if(!on(A[i],A[i+1]))return false;return true}
function drop(s,cs,to){var T=s.p[to],t=T[T.length-1],c=cs[0];if(to<10)return !T.length||on(t,c);if(to>17||cs.length>1)return false;return T.length?on(c,t):!crk(f(c))}
function can(s){return s.p[19].length>0||(s.x||0)<(s.o.r||0)&&s.p[18].length>0}
function turn(s){if(s.p[19].length)s.p[18].push(cid(s.p[19].pop()));else PAT.back(s,19,[18])}
function won(s){return s.p.slice(10,18).every(function(A){return A.length===13})}
function hint(s){var b=null,v=0,p=s.p,seen=0;PAT.moves(this,s).forEach(function(m){if(m[1]<0)return;var A=p[m[0]],c=A[m[1]],up=A[m[1]-1],q=0;if(m[2]>9)q=30-crk(f(c));else if(p[m[2]].length){if(m[0]===18)q=6;else if(up==null)q=12;else if(on(up,c))q=0;else q=4-A.length*.1}else if(m[0]===18)q=p[19].length?.5:2;else if(up!=null){/* an empty column: only to free a card that can be used at once */var z=[up];if(PAT.rovare.drop(s,z,10)||p.some(function(T,t){return t!==m[0]&&T.length&&t!==18&&t!==19&&PAT.rovare.drop(s,z,t)}))q=3}if(q>v){v=q;b=m}});return b&&v>=2?b:can(s)&&p[19].length?[19,-1]:b||(can(s)?[19,-1]:null)}
return{n:20,all:104,st:19,deal:deal,pick:pick,drop:drop,can:can,turn:turn,won:won,hint:hint,on:on}})();
