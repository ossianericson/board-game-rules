/* Solitaires on the shared table (t8_cards.js) from December 2026. No page access, tested in Node (tests/patlib.js).
s = {p piles, o choices, x how many times the stock has been turned over}. Cards as in the rest of the app, face down is -(card+1).
Each game in PAT: n piles, all cards, deal(k,o) -> p, pick(s,a,i) may the cards from i on in pile a be moved, drop(s,cards,to), after(s,to) what follows by itself, st the stock, can(s) and turn(s) = tap on the stock, won(s), hint(s) -> [from, card, to], [st,-1] or null */
var PAT={empty:function(n){var p=[];while(n--)p.push([]);return p},
up:function(A){if(A.length&&A[A.length-1]<0)A[A.length-1]=cid(A[A.length-1])},
/* every move. [st,-1] = the stock */
moves:function(G,s){var o=[],a,i,t,A;for(a=0;a<G.n;a++){A=s.p[a];for(i=0;i<A.length;i++)if(G.pick(s,a,i))for(t=0;t<G.n;t++)if(t!==a&&G.drop(s,A.slice(i),t))o.push([a,i,t])}if(G.can&&G.can(s))o.push([G.st,-1]);return o},
/* makes a move in the same way as the table does */
make:function(G,s,m){if(m[1]<0){G.turn(s);return}var c=s.p[m[0]].splice(m[1]);s.p[m[2]]=s.p[m[2]].concat(c);if(G.after)G.after(s,m[2])},
/* over = turned over again: the cards in the piles from go back to the stock */
back:function(s,st,from){from.forEach(function(f){while(s.p[f].length)s.p[st].push(-(s.p[f].pop()+1))});s.x=(s.x||0)+1},
/* the move that begins the longest row of cards taken one after the other. next(s) -> moves to look at */
chain:function(G,s,next){var N=0;function go(z,d){var L=next(z),b=0,m=null,i,q,v;if(!L.length||N>1500||d>14)return[0,null];for(i=0;i<L.length;i++){N++;q={p:z.p.map(function(A){return A.slice()}),o:z.o,x:z.x};PAT.make(G,q,L[i]);v=1+go(q,d+1)[0]+(G.gain?G.gain(z,L[i])*.01:0);if(v>b){b=v;m=L[i]}}return[b,m]}return go(s,0)[1]},
/* the first move on the shortest way to one that is worth something. val(z, m) -> 0 when it is not. At most N positions */
look:function(G,s,val,deep,N){var Q=[{z:s,m:null}],n=0,d,nx,seen={},k,q,L,b,v,i,m,w;for(d=0;d<deep;d++){nx=[];b=null;v=0;for(k=0;k<Q.length;k++){q=Q[k];L=PAT.moves(G,q.z);for(i=0;i<L.length;i++){m=L[i];if(m[1]<0)continue;w=val(q.z,m);if(w<0)continue;if(w>v){v=w;b=q.m||m}if(!w&&d+1<deep&&n<N){var z={p:q.z.p.map(function(A){return A.slice()}),o:q.z.o,x:q.z.x},y;PAT.make(G,z,m);y=z.p.join('|');if(!seen[y]){seen[y]=1;n++;nx.push({z:z,m:q.m||m})}}}}if(b)return b;Q=nx}return null}};
