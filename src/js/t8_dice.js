/* The screen shared by the dice games with several seats in TS (t7_box.js): the players at the top, the middle of the game, the dice and one or two buttons. Each seat is a person or the computer.
tbord(id,make): make(T) gives
n, fe, help, min, max     name, background, short rules, fewest and most seats (defn: how many from the start, else 2)
chips, opt(x)             own choices -> what start wants (n comes by itself)
row(s,i)                  [small text, big text] beside a name, bar(s,i) 0-1 = the line under it, out(s,i) = no longer in the game
mid(s)                    the middle. Things to tap have data-q, handled by tapq(key,s)
hint                      a line about points below (HTML in both languages), or nothing
dice(s)                   one {f: side 0-5, mk, tk, blank, S, set} per die, or null for s.D. tapd(i,s) when a die is tapped, dl(s,i) its label
btn(s)                    [[text, move or function, disabled], ...]: the first is the white one
msg(s), wtxt(s)           what the person can do, and what happened when s.w is set
show(m,s)                 marks what the computer is about to do in T.sel, returns true if there is something to see
stxt(s), did(m,s)          what is said after somebody stops, and what to do after any move (marks to keep)
end(s)                    [[place, seat, text], ...]. rec(s): for one player [key, value, 1 when low is best, text, text for a record value]
msg starts with a small letter: it stands after "Your turn" or the name.
T has: s() the state, sel (marked things), x, act(move), draw(), nm(i) name, sh(i) short name, say(i, he, you, sv) "Red takes" or "You take", no(text), num(n), rank(totals, low).
The dice and the new state are saved before the dice move. */
var tbcur=null;
function tbord(id,make){var s=null,busy=false,note='',o,G=TS[id],T={sel:[],x:{}},HR=null;
T.s=function(){return s};T.num=function(n){return String(n).replace(/(\d)(?=(\d{3})+$)/g,'$1\u00a0').replace('-','−')};
T.nm=function(i){return pwho(s.P,i)};T.sh=function(i){return esc(s.P[i].cpu&&!pone(s.P)?cn(s.P[i].c):T.nm(i))};T.say=function(i,he,you,sv){return psay(s.P,i,he,you,sv)};
T.rank=function(t,low){return t.map(function(x,i){return[1+t.filter(function(y){return low?y<x:y>x}).length,i,x]}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1]})};
function cpuT(){return s.ph==='spel'&&!!s.P[s.t].cpu}
function store(){psave(s.ph==='slut'?null:s)}
function build(){tbcur=T;pq('#pb').innerHTML='<div id="tb" class="b-'+id+'"><div class="tt-l"></div><div class="tb-m"></div>'+(o.hint?'<p class="tt-h">'+o.hint(s)+'</p>':'')+'</div>';var n=(o.dice?o.dice(s):s.D).length,h='';for(var i=0;i<n;i++)h+='<button type="button" class="die c3" data-i="'+i+'"><span class="bx"></span></button>';pq('#pf').innerHTML='<div class="tt-d n'+n+'">'+h+'</div>'+pbtn('tb-g','','go')+pbtn('tb-s','');
pq('.tt-d').onclick=function(e){var b=e.target.closest('[data-i]');if(b&&free()&&o.tapd){note='';o.tapd(+b.getAttribute('data-i'),s)}};pq('.tb-m').onclick=function(e){var b=e.target.closest('[data-q]');if(b&&!b.disabled&&free()&&o.tapq){note='';o.tapq(b.getAttribute('data-q'),s)}};pq('#pb').onclick=function(e){if(!e.target.closest('button')&&HR&&(cpuT()||s.w))HR()};
pq('#tb-g').onclick=function(){if(cpuT())skip();else press(0)};pq('#tb-s').onclick=function(){if(!cpuT())press(1)}}
function free(){return !busy&&s.ph==='spel'&&!s.w&&!cpuT()}
function press(k){if(!free())return;note='';var b=o.btn(s)[k];if(!b||b[2])return;if(typeof b[1]==='function')b[1]();else T.act(b[1])}
T.act=function(m){if(!free())return false;return doit(m)};
T.no=function(t){note=t;draw();later(2600,function(){if(note===t){note='';draw()}})};
function doit(m){var q=m[0]==='s'&&o.stxt?o.stxt(s):'';note='';if(!G.play(s,m,rnd))return false;T.sel=[];T.x={};HR=null;note=q;if(o.did)o.did(m,s);store();if(s.ro&&m[0]!=='n'){busy=true;draw({ids:s.ro,toss:1,done:land(ptok)})}else{draw();after()}return true}
function land(k){return function(){if(k!==ptok||!PC)return;busy=false;draw();after()}}
/* waits ms, or until the person taps the table */
function wait(ms,f){var on=true,g=function(){if(!on)return;on=false;HR=null;f()};HR=g;later(calm()?Math.min(ms,ms>1500?500:60):ms,g)}
function after(){if(s.ph==='slut'){later(calm()?200:900,over);return}if(s.w){wait(o.pause?o.pause(s):1900,function(){doit(['n'])});return}if(cpuT())wait(note?1300:s.ro?800:700,step)}
function step(){note='';var m=G.cpu(s,s.P[s.t].lv,rnd);if(o.show&&o.show(m,s)){draw();wait(950,function(){doit(m)||doit(G.legal(s)[0])})}else doit(m)||doit(G.legal(s)[0])}
/* the tip marks the dice, tiles or row of the move that level Normal would make, and names the button for it */
function tip(){if(!free())return;var m=G.cpu(s,1,rnd),k;note='';T.sel=[];T.x={};if(o.show)o.show(m,s);draw();k=JSON.stringify(m)===JSON.stringify((o.btn(s)[0]||[])[1])?0:1;msg(tipt((m[0]==='r'&&T.sel.length?X('keep the marked dice and ','behåll de markerade och '):'')+(o.btn(s)[k]||[''])[0].replace(/^./,function(c){return c.toLowerCase()})));tiprings([pq(k?'#tb-s':'#tb-g')])}
function skip(){ptok++;busy=false;note='';HR=null;T.sel=[];while(cpuT())G.play(s,G.cpu(s,s.P[s.t].lv,rnd),rnd);s.ro=null;store();draw();after()}
function draw(go){if(!pq('#tb')||tbcur!==T)build();var c=cpuT(),over_=s.ph==='slut',D=o.dice?o.dice(s):s.D.map(function(v){return{f:v-1}}),B=over_||c?[]:o.btn(s),g=pq('#tb-g'),z=pq('#tb-s'),t;
pq('.tt-l').className='tt-l n'+s.n;pq('.tt-l').innerHTML=s.P.map(function(p,i){var r=o.row(s,i);return '<div class="'+(i===s.t&&!over_?'cu':'')+(o.out&&o.out(s,i)?' ej':'')+'">'+(o.bar?'<i style="width:'+Math.max(0,Math.min(100,100*o.bar(s,i)))+'%;background:'+C[p.c][2]+'"></i>':'')+'<span>'+dot(p.c)+esc(pshort(s.P,i))+'</span><small>'+r[0]+'</small><b>'+r[1]+'</b></div>'}).join('');
t=o.mid(s,busy);if(pq('.tb-m').innerHTML!==t)pq('.tb-m').innerHTML=t;
t=c?s.P.every(function(p){return p.cpu})?X('Skip to the end','Hoppa till slutet'):X('Skip ahead','Hoppa fram'):B[0]?B[0][0]:X('Roll','Slå');if(g.innerHTML!==t)g.innerHTML=t;g.disabled=over_||!c&&(busy||!!s.w||!B[0]||!!B[0][2]);t=B[1]?B[1][0]:'';if(z.innerHTML!==t)z.innerHTML=t;z.hidden=!B[1];z.disabled=over_||busy||!!s.w||!B[1]||!!B[1][2];
msg(over_?'':note||(busy?T.say(s.t,'rolls …','roll …','slår …'):s.w?o.wtxt(s):c?pthink(s.P,s.t):pturn(s.P,s.t,o.msg(s),G.legal(s).length<2)));
var E=pqa('.tt-d .die');E.forEach(function(e,i){var d_=D[i]||{};e.hidden=!!d_.gone;e.setAttribute('aria-label',d_.blank?X('not rolled','inte slagen'):o.dl?o.dl(s,i):d_.f+1);if(o.tapd)e.setAttribute('aria-pressed',!!d_.mk)});
D3.show(pq('.d3'),E.map(function(e,i){var d_=D[i];return d_&&!d_.gone?{el:e,f:d_.f,set:d_.set||'d6',S:d_.S||D6S,bg:DW,fg:DK,mk:d_.mk?'#ffd54a':'',tk:!!d_.tk&&!busy,blank:!!d_.blank}:null}).filter(function(x){return x}),go)}
T.draw=function(){draw()};
function over(){var e=o.end(s),w=e.filter(function(q){return q[0]===1}).map(function(q){return q[1]}),r,k,b,nb;if(s.n===1){r=o.rec(s);k=id+r[0];b=PSE[k];nb=b==null||(r[2]?r[1]<b:r[1]>b);if(nb){PSE[k]=r[1];save('playSets',PSE)}pend(r[3],'<p>'+(nb?X('Best so far with these choices!','Bäst hittills med de här valen!'):X('Your best: ','Ditt bästa: ')+(r[4]?r[4](b):T.num(b))+'.')+'</p>','',again);return}
pend(pwon(s.P,w),'<ol class="ord">'+e.map(function(q){return '<li><b>'+q[0]+'</b>'+dot(s.P[q[1]].c)+'<span>'+esc(T.nm(q[1]))+'</span><em>'+q[2]+'</em></li>'}).join('')+'</ol>','',again)}
function again(){go(s.P,s.x)}
function go(P,x){var q=o.opt(x);q.n=P.length;s=G.start(q,rnd);s.ver=o.ver||1;s.P=P;s.x=x;busy=false;T.sel=[];T.x={};HR=null;store();note=P.length>1?pstart(P,s.t,o.msg(s)):'';build();draw();note='';after()}
o=make(T);var mi=o.min||1,cn_=[],i;for(i=mi;i<=o.max;i++)cn_.push([i,''+i]);
function seat(i){return['p'+i,['Player '+(i+1),'Spelare '+(i+1)],PSEAT,i===1?0:'h',function(x){return i<x.n&&x.n>1}]}
var S_=[['n',['How many are playing?','Hur många är med?'],cn_,o.defn||2]];for(i=0;i<o.max;i++)S_.push(seat(i));
PG[id]={tip:tip,n:o.n,fe:o.fe,d3:1,set:{chips:S_.concat(o.chips||[])},skip:function(x,i){return x.n>1&&x['p'+i]!=='h'},count:function(x){return x.n},help:o.help,
start:function(x,N){var k={};(o.chips||[]).forEach(function(c){k[c[0]]=x[c[0]]});go(N.map(function(p,i){var v=x['p'+i];return x.n<2||v==='h'?{n:p.n,c:p.c}:{n:'',c:p.c,cpu:1,lv:v}}),k)},
resume:function(z){if(z.ver!==(o.ver||1)||!z.P||!z.T||!z.D||z.P.length!==z.n||z.ph!=='spel')return false;s=z;busy=false;note='';T.sel=[];T.x={};HR=null;build();draw();after();return true},layout:function(){if(s&&pq('#tb'))draw()}}}
