/* One screen for the board games for two (SD in t7_duel.js). dbord(id,make): make(T) gives
n, fe, chips, help, cols, pn     as in PG. Opponent and level are added in front
opt(x)                           choices -> what SD[id].start wants
board(g)                         the board as HTML. Everything with data-i can be tapped, class "do" = that can be used now
tap(i,g)                         a tap when it is the person's turn
seat(g,i)                        small text under the name (may be left out)
way(m,x)                         the data-i that the man passes in the move m, the last one is where it ends, or nothing if it does not glide. The man has the class pce. x = T.x before the move
snd                              [kind of sound (SND.fx), seconds to wait, pitch], else wood
tip(m,g)                         [the move m in words, [data-i to mark, in order]]
msg(g)                           what to do now, after "Your turn" or the name (may be left out)
end(g,w)                         a line under the result (may be left out)
wire(el)                         own listeners, instead of tap
T: g the position, w the result or null, hum the person may move, l the last move, x free for the game (cleared after each move), act(m), draw(), say(t) a message for a moment, col(i) color of a player */
var DLV=plevel([0,1],0,DUEL[1][4]);
function dbord(id,make){var s,busy=false,note='',tk=0,G=SD[id],o,T={x:{}};
function store(){psave(s.e?null:s)}function nm(i){return esc(pwho(s.P,i))}T.nm=nm;T.col=function(i){return C[o.cols[i]][2]};
function build(){pq('#pb').innerHTML='<div id="db" class="d-'+id+'"></div>';pq('#pf').innerHTML=pbtn('du_',X('Undo','Ångra'))+'<div id="rs"></div>';pq('#du_').onclick=undo;var e=pq('#db');if(o.wire)o.wire(e,T);else e.onclick=function(ev){var b=ev.target.closest('[data-i]');if(!b)return;if(s.e)return;if(busy||s.P[s.g.t].cpu){return}note='';o.tap(+b.getAttribute('data-i'),s.g)};draw()}
function draw(){T.g=s.g;T.w=s.w||null;T.l=s.l;T.P=s.P;T.hum=!busy&&!s.e&&!s.P[s.g.t].cpu;/* the message first: when it needs two lines the board gets less room */msg(s.e?'':note||(s.P[s.g.t].cpu?pthink(s.P,s.g.t):pturn(s.P,s.g.t,(o.msg&&o.msg(s.g))||X('make a move','gör ett drag'))));var e=pq('#db');e.style.setProperty('--h',e.clientHeight+'px');var h=o.board(s.g);pq('#db').innerHTML=h;if(o.after)o.after(pq('#db'));pq('#rs').innerHTML=s.P.map(function(p,i){return '<span class="'+(i===s.g.t&&!s.e?'cu':'')+'">'+dot(o.cols[i])+'<b>'+(o.seat?o.seat(s.g,i):'')+'</b><small>'+nm(i)+'</small></span>'}).join('');pq('#du_').disabled=!s.h.length&&!half()||busy||!!s.e;}
T.draw=draw;T.say=function(t){note=t;draw();var k=++tk;later(2600,function(){if(k===tk&&note===t){note='';draw()}})};
T.act=function(m){if(busy||s.e||s.P[s.g.t].cpu)return false;var b=JSON.stringify([s.g,s.l]);if(!put(m))return false;s.h.push(b);if(!s.e)store();draw();return true};
function put(m){var n=G.play(s.g,m),w,x=T.x;if(!n)return false;note='';T.x={};s.l=m;s.g=n;w=G.win(n);if(w){s.e=1;s.w=w;busy=false;psave(null);draw();later(calm()?300:1300,function(){over(w)})}else{store();think()}var q=o.way&&o.way(m,x),f=o.snd||['wood',0,1];if(q&&q.length>1)T.glide(q);else SND.fx(f[0],1,calm()?0:f[1],f[2]);return true}
/* the man on the last of the places q glides there from the others */
T.glide=function(q){function at(i){return pq('#db [data-i="'+i+'"]')}glide(function(){return pq('#db [data-i="'+q[q.length-1]+'"] .pce')},q.slice(0,-1).map(function(i){return mid(at(i))}),function(){SND.fx('wood')})};
function think(){if(s.e||!s.P[s.g.t].cpu){draw();return}busy=true;draw();later(calm()?60:o.pause||650,function(){var m=G.cpu(s.g,s.lv,rnd);busy=false;put(m)})}
/* the tip: what the computer would do here. A move that has been begun is taken back first */
function tip(){if(busy||s.e||s.P[s.g.t].cpu)return;T.x={};var q=o.tip(G.cpu(s.g,1,rnd),s.g);note=tipt(q[0]);draw();note='';tiprings(q[1].map(function(i,k){return[pq('#db [data-i="'+i+'"]'),q[1].length>1?k+1:'']}))}
/* a move that has been begun is only cancelled */
function half(){return Object.keys(T.x).length>0}
function undo(){if(busy||s.e)return;if(half()){T.x={};note='';draw();return}if(!s.h.length)return;var z=JSON.parse(s.h.pop());s.g=z[0];s.l=z[1];note='';T.x={};store();draw()}
function over(w){pend(w.w<0?X('A draw','Oavgjort'):pwon(s.P,w.w),(o.end?'<p>'+o.end(s.g,w)+'</p>':''),'',function(){go([s.P[1],s.P[0]].map(function(p,i){return{n:p.n,cpu:p.cpu,c:o.cols[i]}}),s.lv,s.x)})}
function go(P,lv,x){busy=false;note='';T.x={};s={ver:G.ver||1,g:G.start(x),P:P,lv:lv,x:x,h:[],l:null,e:0};store();build();think()}
o=make(T);PG[id]={tip:tip,snd:1,n:o.n,fe:o.fe,set:{chips:[DUEL[0],DLV].concat(o.chips||[])},cols:o.cols,pn:o.pn||[['Player 1','Spelare 1'],['Player 2','Spelare 2']],count:function(x){return x.m==='c'?1:2},help:o.help,
start:function(x,N){go(duel(x,N,o.cols),x.l,o.opt?o.opt(x):{})},resume:function(z){if(!z.g||z.ver!==(G.ver||1)||z.e||!z.P||G.win(z.g)||!G.legal(z.g).length)return false;s=z;busy=false;note='';T.x={};build();think()},layout:function(){if(s&&pq('#db'))draw()}}}
