/* Pyramid: piles 0-27 one card each, row by row, 28 the stock, 29 the card just turned up, 30 the used cards, 31 taken away. o.r = how many times the used cards may be turned over */
PAT.pyramid=(function(){function row(i){for(var r=0;(r+1)*(r+2)/2<=i;)r++;return r}
function free(p,i){if(!p[i].length)return false;if(i>27)return i===29||i===30;var r=row(i);return r===6||!p[i+r+1].length&&!p[i+r+2].length}
function deal(k){var p=PAT.empty(32),i;for(i=0;i<28;i++)p[i].push(k[i]);for(;i<52;i++)p[28].push(-(k[i]+1));return p}
function pick(s,a,i){return a<31&&a!==28&&i===s.p[a].length-1&&i>=0&&free(s.p,a)}
function drop(s,cs,to){if(cs.length!==1||to===28)return false;var c=crk(cs[0]);if(to===31)return c===12;return free(s.p,to)&&c+crk(s.p[to][s.p[to].length-1])===11}
function after(s,t){if(t!==31){var A=s.p[t];s.p[31]=s.p[31].concat(A.splice(A.length-2))}}
function can(s){return s.p[28].length>0||(s.x||0)<s.o.r&&s.p[29].length+s.p[30].length>0}
function turn(s){var p=s.p;if(!p[28].length){PAT.back(s,28,[29,30]);return}if(p[29].length)p[30].push(p[29].pop());p[29].push(cid(p[28].pop()))}
function won(s){return s.p.slice(0,28).every(function(A){return !A.length})}
function hint(s){var L=PAT.moves(this,s),b=null,v=0;L.forEach(function(m){if(m[1]<0)return;var q=m[2]===31?m[0]<28?9:4:(m[0]<28?3:0)+(m[2]<28?3:0)+((m[0]<28?m[0]:0)+(m[2]<28?m[2]:0))*.01;if(q>v){v=q;b=m}});return b&&v>2?b:can(s)?[28,-1]:b||L[0]||null}
return{n:32,all:52,st:28,deal:deal,pick:pick,drop:drop,after:after,can:can,turn:turn,won:won,hint:hint,free:free,row:row}})();
