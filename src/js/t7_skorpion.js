/* Scorpion: piles 0-6 columns, 7 the three extra cards. o.w = 1 when any card may go in an empty column */
PAT.skorpion=(function(){function deal(k){var p=PAT.empty(8),i;for(i=0;i<49;i++)p[i%7].push(i<21&&i%7<4?-(k[i]+1):k[i]);for(;i<52;i++)p[7].push(-(k[i]+1));return p}
function pick(s,a,i){var A=s.p[a];return a<7&&i>=0&&i<A.length&&A[i]>=0}
function fits(t,c){return t>=0&&csu(t)===csu(c)&&crk(t)===crk(c)+1}
function drop(s,cs,to){var T=s.p[to];return to<7&&(T.length?fits(T[T.length-1],cs[0]):crk(cs[0])===12||!!s.o.w)}
function after(s){for(var i=0;i<7;i++)PAT.up(s.p[i])}
function can(s){return s.p[7].length>0}
function turn(s){for(var i=0;i<3;i++)s.p[i].push(cid(s.p[7].pop()))}
/* every card but the kings lies on the next higher one in its suit */
function won(s){return !s.p[7].length&&s.p.slice(0,7).every(function(A){return A.every(function(c,i){return c>=0&&(crk(c)===12?i===0||crk(A[i-1])===0:i>0&&fits(A[i-1],c))})})}
function val(s,m){var A=s.p[m[0]],up=A[m[1]-1],c=A[m[1]],q;if(!s.p[m[2]].length&&up==null||up!=null&&fits(up,c))return -1;q=s.p[m[2]].length?5:0;if(up!=null&&up<0)q+=6;if(up==null&&s.p.slice(0,7).some(function(B){return B.some(function(x,k){return k>0&&x>=0&&crk(x)===12})}))q+=4;return q?q+m[1]*.05:0}
function hint(s){return PAT.look(this,s,val,3,200)||(can(s)?[7,-1]:null)}
return{n:8,all:52,st:7,deal:deal,pick:pick,drop:drop,after:after,can:can,turn:turn,won:won,hint:hint,fits:fits}})();
