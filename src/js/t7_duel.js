/* Board games for two: Four in a row, Nine men's morris, checkers and five in a row. No page access, tested in Node.
Each game is an object in SD with the same functions, so that one screen (t8_duel.js) and one test (tests/duellib.js) work for all:
start(o) -> g, a position. g.t = who moves, 0 starts
legal(g) -> all moves, play(g,m) -> a new position or null when the move is not allowed. g is never changed
win(g) -> null while the game goes on, otherwise {w: 0, 1 or -1 for a draw, l: squares to mark, y: why}
cpu(g,lv,R) -> a move, lv 0 easy, 1 normal
For the search: mv(g) moves in a good order, step(g,m) a new position without checking, ev(g) how good it is for the player to move, out(g) 0 or the score when the game has just been decided (always bad for the player to move) */
var SD={},SDN=0;
/* deeper and deeper until N positions have been looked at. Returns the best move, equal ones are drawn */
function sdbest(G,g,N,R,D){var L=G.mv(g),b=L[0],d,i,v,al,o,top;if(L.length<2)return b;SDN=0;top=L.map(function(m){return[0,m]});for(d=1;d<=D;d++){al=-1e9;o=[];for(i=0;i<top.length;i++){v=-sdab(G,G.step(g,top[i][1]),d-1,-1e9,-al+(d<3?1:0),N,1);if(SDN>N&&d>1)break;top[i][0]=v;if(v>al)al=v}if(SDN>N&&d>1)break;top.sort(function(x,y){return y[0]-x[0]});o=top.filter(function(x){return x[0]>=top[0][0]-1e-9&&(d<3||x===top[0])});b=o[R(o.length)][1];if(top[0][0]>9e5||top[0][0]<-9e5&&d>3||top.length<2)break;for(i=1;i<top.length;i++)if(top[i][0]<=al-1)top[i][0]=top[i][0]}return b}
function sdab(G,g,d,al,be,N,ply){SDN++;var w=G.out(g),L,i,v,best=-1e9;if(w)return w===1?0:w+ply;if(d<=0&&!(G.loud&&ply<14&&G.loud(g)))return G.ev(g);if(SDN>N)return G.ev(g);L=G.mv(g);if(!L.length)return G.none?G.none(g)+ply:0;for(i=0;i<L.length;i++){v=-sdab(G,G.step(g,L[i]),d-1,-be,-al,N,ply+1);if(v>best)best=v;if(v>al)al=v;if(al>=be)break}return best}
