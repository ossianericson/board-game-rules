/* The screens of the solitaires in PAT: patgame(id, o). o: cols, slots, f and fn (finished suits), info, texts and so on as in table() in t8_cards.js, opt(x) = choices -> s.o, quickly = no way to be stuck */
function patgame(id,o){var G=PAT[id],T,m;function S(){return T._()}
m={all:G.all,x0:0,cols:o.cols,slots:o.slots,f:o.f==null?0:o.f,fn:o.fn||0,fu:o.fu,mu:o.mu,hu:o.hu,wfan:o.wfan,face:o.face,hm:o.hm,info:o.info,paint:o.paint,deal:function(k){return G.deal(k)},pick:function(p,a,i){return G.pick(S(),a,i)},drop:function(p,cs,t){return G.drop(S(),cs,t)},won:G.won,canAuto:o.canAuto||function(){return false},
after:function(s,go,t){if(G.after)G.after(s,t)},
tap:function(s,i,sn,j){if(G.can&&i===G.st){if(!G.can(s)){msg(X('The stock is empty','Talongen är slut'));return 0}sn();G.turn(s);if(o.sel)o.sel(null);return 1}return o.tap?o.tap(s,i,sn,j):0},
/* finished suits first, then what the hint says, then columns with cards, last the empty ones */
order:function(a,j,s){var r=[],e=[],w=[],h,i;for(i=0;i<G.n;i++){if(i===a||i===G.st)continue;if(o.fn&&i>=o.f&&i<o.f+o.fn||i===o.first)w.push(i);else(s.p[i].length?r:e).push(i)}r=w.concat(r);h=G.hint(s);if(h&&h[0]===a&&h[1]===j&&!(o.fn&&h[2]>=o.f&&h[2]<o.f+o.fn)){r=r.filter(function(x){return x!==h[2]});var k=0;while(o.fn&&k<r.length&&r[k]>=o.f&&r[k]<o.f+o.fn)k++;r.splice(k,0,h[2])}return r.concat(e)},
stuck:o.never?null:function(s){return !PAT.moves(G,s).length},hint:function(s){return G.hint(s)}};T=table(m);
PG[id]={kort:1,snd:1,n:o.n,fe:o.fe,set:{chips:o.chips||[]},help:o.help,start:function(x){T.start(o.opt?o.opt(x):{})},resume:function(z){if(!z.o||!z.p)return false;if(o.sel)o.sel(null);return T.resume(z)},layout:T.layout};return T}
