/* Canfield: piles 0-3 columns, 4 the reserve, 5 the used cards, 6 the stock, 7-10 finished suits, which all begin with the same rank. o.d = cards from the stock at a time, o.m = 1 when a part of a column may be moved */
PAT.canfield=(function(){function deal(k){var p=PAT.empty(11),i;for(i=0;i<13;i++)p[4].push(i<12?-(k[i]+1):k[i]);p[7].push(k[13]);for(i=0;i<4;i++)p[i].push(k[14+i]);for(i=18;i<52;i++)p[6].push(-(k[i]+1));return p}
function base(p){for(var i=7;i<11;i++)if(p[i].length)return crk(p[i][0]);return 0}
function below(t,c){return crk(t)===(crk(c)+1)%13}
function pick(s,a,i){var A=s.p[a];if(i<0||i>=A.length||A[i]<0)return false;if(a<4)return i===A.length-1||i===0||!!s.o.m;return(a===4||a===5)&&i===A.length-1}
function drop(s,cs,to){var T=s.p[to],t=T[T.length-1],c=cs[0];if(to<4)return !T.length||below(t,c)&&crd(t)!==crd(c);if(to<7||cs.length>1)return false;return T.length?T.length<13&&csu(t)===csu(c)&&below(c,t):crk(c)===base(s.p)}
/* an empty column is filled from the reserve at once */
function after(s){for(var i=0;i<4;i++)if(!s.p[i].length&&s.p[4].length){s.p[i].push(s.p[4].pop());PAT.up(s.p[4])}PAT.up(s.p[4])}
function can(s){return s.p[6].length+s.p[5].length>0}
function turn(s){if(!s.p[6].length){PAT.back(s,6,[5]);return}for(var i=0;i<s.o.d&&s.p[6].length;i++)s.p[5].push(cid(s.p[6].pop()))}
function won(s){return s.p[7].length+s.p[8].length+s.p[9].length+s.p[10].length===52}
function hint(s){var b=null,v=0,R=s.p[4].length;PAT.moves(this,s).forEach(function(m){if(m[1]<0)return;var q=0,a=m[0];if(m[2]>6)q=20+(a===4?5:0);else if(a===4)q=15;else if(a<4)q=m[1]===0&&s.p[m[2]].length?R?10:4:0;else q=s.p[m[2]].length?5:R?0:6;if(q>v){v=q;b=m}});return b||(can(s)?[6,-1]:null)}
return{n:11,all:52,st:6,deal:deal,pick:pick,drop:drop,after:after,can:can,turn:turn,won:won,hint:hint,base:base}})();
