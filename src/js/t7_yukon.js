/* Yukon: piles 0-6 columns, 7-10 finished suits */
PAT.yukon=(function(){function deal(k){var p=PAT.empty(11),n=0,i,j;for(i=0;i<7;i++)for(j=0;j<(i?i+5:1);j++){p[i].push(j<i?-(k[n]+1):k[n]);n++}return p}
function pick(s,a,i){var A=s.p[a];return a<7&&i>=0&&i<A.length&&A[i]>=0}
function drop(s,cs,to){var T=s.p[to],c=cs[0],t=T[T.length-1];if(to<7)return T.length?t>=0&&crk(t)===crk(c)+1&&crd(t)!==crd(c):crk(c)===12;return cs.length===1&&(T.length?csu(t)===csu(c)&&crk(c)===crk(t)+1:!crk(c))}
function after(s){for(var i=0;i<7;i++)PAT.up(s.p[i])}
function won(s){return s.p[7].length+s.p[8].length+s.p[9].length+s.p[10].length===52}
/* finished cards first, then what turns a card up, then what frees a card that is needed soon */
function need(s){return[0,1,2,3].map(function(u){for(var i=7;i<11;i++)if(s.p[i].length&&csu(s.p[i][0])===u)return s.p[i].length;return 0})}
function val(s,m){var N=need(s),A=s.p[m[0]],up=A[m[1]-1],c=A[m[1]];if(m[2]>6)return 20-crk(c)*.1;if(up!=null&&up<0)return 12-m[1]*.3;if(up==null)return crk(c)===12?-1:s.p.slice(0,7).some(function(B){return B.some(function(x,k){return k>0&&crk(x)===12})})?8:0;if(crk(up)===N[csu(up)])return 9;return 0}
function hint(s){return PAT.look(this,s,val,4,500)}
return{n:11,all:52,deal:deal,pick:pick,drop:drop,after:after,won:won,hint:hint}})();
