/* Shared by Krypkasino, Mulle, Gurka, Femhundra, President and Cribbage: the Normal level by trying moves in guessed deals.
KO.fillin(v,all,R,cards) -> a copy of a view where every -1 in the hands (h) and the stock (st) is one of the cards that has not been seen. all = every card in the game, cards(v) = the visible ones
KO.roll(G,v,L,R,o) -> the move in L that did best on average. o: n = guessed deals, all, fast(s,R) = a quick move for anybody, stop(s,me) = far enough, gain(s,me) = how good it became for me, base(m) = a small extra for the move, fix(s,me,R) = make a guess agree with what everyone has seen. G.ap(s,m,R) plays without checking */
KO.D104=KO.D52.concat(KO.D52.map(function(c){return c+54}));
KO.fillin=function(v,all,R,cards){var w=KO.cp(v),seen={},un;cards(v).forEach(function(c){if(c>=0)seen[c]=1});un=KO.mix(all.filter(function(c){return !seen[c]}),R);w.h.concat([w.st||[]]).forEach(function(h){for(var i=0;i<h.length;i++)if(h[i]<0)h[i]=un.pop()});return w};
KO.roll=function(G,v,L,R,o){if(L.length<2)return L[0];var me=v.t,sum=L.map(function(m){return o.base?o.base(m)*o.n:0}),k,i,w,s,q,b=0;for(k=0;k<o.n;k++){w=KO.fillin(v,o.all,R,G.cards);if(o.fix)o.fix(w,me,R);for(i=0;i<L.length;i++){s=KO.cp(w);G.ap(s,L[i],R);q=0;while(s.ph==='spel'&&!o.stop(s,me)&&q++<400)G.ap(s,s.t<0?['go']:o.fast(s,R),R);sum[i]+=o.gain(s,me)}}
for(i=1;i<L.length;i++)if(sum[i]>sum[b]+1e-9)b=i;return L[b]};
/* Sums of table cards, where every card has one value (ace 1, king 13) */
var KF={v:function(c){return c%54%13+1},
/* can the cards be divided into groups that each make V? */
split:function(a,V){var s=0;a=a.map(KF.v).sort(function(x,y){return y-x});a.forEach(function(x){s+=x});if(!a.length)return true;if(s%V||a[0]>V)return false;return(function f(a){if(!a.length)return true;var ok=false;(function g(i,left,rest){if(ok)return;if(!left){ok=f(rest.concat(a.slice(i)));return}for(var j=i;j<a.length&&!ok;j++)if(a[j]<=left&&(j===i||a[j]!==a[j-1]))g(j+1,left-a[j],rest.concat(a.slice(i,j)))})(1,V-a[0],[]);return ok})(a)},
/* cards that make V together, or null */
one:function(a,V){a=a.filter(function(c){return KF.v(c)<=V}).sort(function(x,y){return KF.v(y)-KF.v(x)});var b=0,r=null,g=[];a.forEach(function(c){b|=1<<KF.v(c)|b<<KF.v(c)});if(!(b>>V&1))return null;(function f(i,left){if(!left){r=g.slice();return true}for(;i<a.length;i++)if(KF.v(a[i])<=left){g.push(a[i]);if(f(i+1,left-KF.v(a[i])))return true;g.pop()}return false})(0,V);return r},
has:function(a,V){var b=0;a.forEach(function(c){b|=1<<KF.v(c)|b<<KF.v(c)});return !!(b>>V&1)},
less:function(a,g){return a.filter(function(c){return g.indexOf(c)<0})},
/* take groups until none is left: one way, quickly */
quick:function(a,V){var o=[],g;while(g=KF.one(a,V)){o=o.concat(g);a=KF.less(a,g)}return o},
groups:function(a,V,mx){var o=[],g=[];(function f(i,left){if(!left){o.push(g.slice());return}for(;i<a.length&&o.length<mx;i++)if(KF.v(a[i])<=left){g.push(a[i]);f(i+1,left-KF.v(a[i]));g.pop()}})(0,V);return o},
/* every way to take groups until none is left, at most mx of them */
packs:function(a,V,mx){var G=KF.groups(a,V,300),o=[],seen={},st=0;(function f(k,u){if(o.length>=mx||st++>3000)return;var any=false;G.forEach(function(g,j){if(g.some(function(c){return u.indexOf(c)>-1}))return;any=true;if(j>=k)f(j+1,u.concat(g))});if(!any&&u.length){var q=u.slice().sort(function(x,y){return x-y}),y=q.join();if(!seen[y]){seen[y]=1;o.push(q)}}})(0,[]);if(!o.length&&G.length)o.push(KF.quick(a,V));return o}};
