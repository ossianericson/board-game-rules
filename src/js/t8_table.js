/* The card table: one person (seat 0, at the bottom) against computer players. Used by all games in SP (t7_cards.js).
kbord(id,make): make(T) gives the parts of one game:
n, fe, chips, help        name, background, choices, short rules (as in PG)
opt(x)                    choices -> what SP[id].start wants
seat(v,i)                 small text beside the name, usually points
did(v,i)                  what the player last did
mid(v)                    the middle of the table
hand(v)                   the cards in hand, in order (handh(v): own HTML instead, or null). ok(v): those that can be tapped now, or null for no shading
tap(c,v), foot(v), msg(v) a tapped card, the buttons, the line at the top
hint(m,v)                 a tip: the move m in words, or {t: words, sel: cards to mark, x: what to put in T.x, k: data-b keys to put a ring round}. The cards of m in the hand get a ring anyway
pill(v)                   when the button Tips is there, if not simply when there is more than one move
count                     false: no number of cards at the others, or a function (v,i) that says for whom
nofoot                    true when there are seldom buttons: the space goes to the cards
snd(move)                 for games with dice: true for the moves that shake the cup. ['start'] is a new game
fx(move)                  what a move sounds like, when it is not as in KFX: [kind of sound (SND.fx), how many], a kind, or '' for silent
end(v)                    {t: title, rows: [[seat, text, points this deal, total]], s: text below}. After a deal and after the game
wait(v)                   pause before the next move of the table or a computer player, in ms
T.trick, T.trump, T.laytap, T.trickwait and T.trickmsg are the parts of a trick game.
T has: v() the view, sel (marked cards), x (free for the game, cleared after each move), act(move), draw(), nm(i), card(c,class), back(class), btn(id,text,fn,class,disabled), no(text) = that does not work, mini(cards), num(n), list(a). The screen only sees view(s,0), so hidden cards never reach the page. */
var KNM=['','Ada','Bo','Cleo','Dan','Elsa'];
function kbord(id,make){var s,vw,tk=0,H={},old={},note='',seen='',G=SP[id],T={sel:[],x:{}},o;
T.v=function(){return vw};T.nm=function(i){return i?KNM[i]:X('You','Du')};
/* verb after a name: T.vb(i,'wins','win','vinner') */
T.vb=function(i,he,you,sv){return '<b>'+T.nm(i)+'</b> '+X(i?he:you,sv)};
T.num=function(n){return String(n).replace('-','−')};
T.list=function(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+X(' and ',' och ')+a[a.length-1]};
T.face=function(c){return o.face?o.face(c):kf(c%54)};T.cname=function(c){return o.cname?o.cname(c):kname(c%54)};
T.red=function(c){return !o.face&&crd(c%54)};
T.card=function(c,k,st){return c<0?T.back(k):'<i class="gc'+(T.red(c)?' rd':'')+' '+(o.cls?o.cls(c):'')+' '+(k||'')+'" role="img" aria-label="'+T.cname(c)+'"'+(st?' style="'+st+'"':'')+'>'+T.face(c)+'</i>'};
T.back=function(k){return '<i class="gc dn '+(k||'')+'" role="img" aria-label="'+X('face down','nedvänt')+'"></i>'};
T.mini=function(a){return a.map(function(c){return '<span class="ko-m'+(T.red(c)?' rd':'')+(o.minik?' '+o.minik(c):o.face?'':' fz'+csu(c%54))+'">'+(o.minic?o.minic(c):RKX(c)+SU[csu(c%54)]+'\uFE0E')+'</span>'}).join(' ')};
function RKX(c){var r=c%54%13;return L()&&r===10?'Kn':L()&&r===11?'D':RK[r]}T.rank=RKX;
T.suit=function(x){return '<span class="ko-m fz'+x+(x===1||x===2?' rd':'')+'">'+SU[x]+'\uFE0E</span>'};
T.suitn=function(x){return X(['spades','hearts','diamonds','clubs'][x],['spader','hjärter','ruter','klöver'][x])};
T.btn=function(k,t,f,c,dis){H[k]=f;return '<button type="button" data-b="'+k+'" class="'+(c||'')+'"'+(dis?' disabled':'')+'>'+t+'</button>'};
T.no=function(t){note=t;draw();var k=tk;later(2600,function(){if(k===tk&&note===t){note='';draw()}})};
/* gives the class once for each new key, so that a card only slides in when it is new */
T.once=function(k,c){if(seen===k)return '';seen=k;return c};
T.act=function(m){if(s.ph==='spel'&&s.t)return false;note='';if(!G.play(s,m,rnd))return false;T.sel=[];T.x={};store();go();heard(m);return true};
/* the tip: what level Normal would do with the same view. It marks the cards, so that the button for the move is there, and nothing is played */
function tip(){if(!s||s.ph!=='spel'||s.t)return;var v=G.view(s,0),m=G.cpu(v,1,rnd),q=(o.hint?o.hint(m,v):null)||{t:X('play ','lägg ')+T.mini([].concat(m[1]))},e,c;if(typeof q==='string')q={t:q};T.sel=(q.sel||[]).slice();T.x=q.x||{};note=tipt(q.t);draw();note='';
c=q.nocards?[]:T.sel.length?T.sel:[].concat(m[1]);
tiprings(c.filter(function(x){return v.h[0].indexOf(x)>-1}).map(function(x){return pq('#ko-h [data-k="'+x+'"]')}).concat((q.k||[]).map(function(k){return pq('[data-b="'+k+'"]')})))}
function heard(m,v){if(o.wait&&s.ph==='spel'&&s.t&&o.wait(vw)<99)return;if(o.snd){if(o.snd(m))SND.hits(SND.cup());return}
var q=o.fx?o.fx(m):null,k,n,i;if(q==null)q=KFX[m[0]]||'';k=Array.isArray(q)?q[0]:q;n=Array.isArray(q)?q[1]:Array.isArray(m[1])&&k==='card'?m[1].length:1;if(!k)return;if(k==='mix'){SND.pack(7);return}for(i=0;i<Math.min(n,4);i++)SND.fx(k,v||1,i*.07)}
T.draw=draw;
function store(){psave(s.ph==='slut'?null:s)}
function put(k,h){if(old[k]===h)return;old[k]=h;var e=pq('#ko-'+k);if(e)e.innerHTML=h}
/* rows of cards. Never more than fit under a finger */
function hand(v){var z=o.handh?o.handh(v):null;if(z!=null)return z;var a=o.hand?o.hand(v):KO.sort(v.h[0]),ok=v.ph==='spel'&&v.t===0&&o.ok?o.ok(v):null,n=a.length,mx=o.per||8,r=Math.max(n<=mx?1:n<=mx*2+2?2:n<31?3:4,Math.ceil(n/Math.floor((pv.clientWidth-18)/31))),q=Math.ceil(n/r),h='',i;
for(i=0;i<n;i+=q)h+='<div class="ko-r">'+a.slice(i,i+q).map(function(c){var k=T.sel.indexOf(c);return '<span><button type="button" class="gc'+(T.red(c)?' rd':'')+' '+(o.cls?o.cls(c):'')+(k>-1?' va':'')+(ok&&ok.indexOf(c)<0&&k<0?' ej':'')+(o.mark?' '+o.mark(v,c):'')+'" data-k="'+c+'" aria-label="'+T.cname(c)+'" aria-pressed="'+(k>-1)+'">'+T.face(c)+(k>-1&&o.order&&T.sel.length>1?'<u>'+(k+1)+'</u>':'')+'</button></span>'}).join('')+'</div>';
return '<div class="ko-h r'+r+'">'+h+'</div>'}
function seats(v){var h='',i;for(i=1;i<v.n;i++)h+='<div class="ko-p'+(v.t===i&&v.ph==='spel'?' cu':'')+(o.dim&&o.dim(v,i)?' ej':'')+'"><p class="ko-n"><b>'+T.nm(i)+'</b><span>'+(o.seat?o.seat(v,i):'')+'</span></p><p class="ko-d">'+(o.count===false||typeof o.count==='function'&&!o.count(v,i)?'':'<span class="ko-c" aria-label="'+v.h[i].length+X(' cards',' kort')+'"><i></i>'+v.h[i].length+'</span>')+'<span>'+(o.did(v,i)||'')+'</span></p>'+(o.under?o.under(v,i):'')+'</div>';return h}
function table(v){var e=o.end(v);return '<div class="ko-e"><h3>'+e.t+'</h3><table>'+(e.head?'<tr>'+e.head.map(function(x){return '<th>'+x+'</th>'}).join('')+'</tr>':'')+e.rows.map(function(r){return '<tr><td>'+(typeof r[0]==='number'?T.nm(r[0]):r[0])+'</td>'+r.slice(1).map(function(x){return '<td>'+x+'</td>'}).join('')+'</tr>'}).join('')+'</table>'+(e.s?'<p>'+e.s+'</p>':'')+'</div>'}
function draw(){if(!pq('#ko')){old={};pq('#pb').innerHTML='<div id="ko" class="k-'+id+'"><div id="ko-o"></div><div id="ko-m"></div><div id="ko-y"></div><div id="ko-h"></div></div>';pq('#pf').innerHTML='<div id="ko-f"></div>';pv.onclick=click}
vw=G.view(s,0);var v=vw,over=v.ph!=='spel';pq('#ko').className='k-'+id+' n'+(v.n-1)+(over?' over':'')+(o.nofoot?' nf':'');put('o',seats(v));put('m',over?table(v):o.mid(v));
put('y','<span class="ko-me'+(v.t===0&&!over?' cu':'')+'"><b>'+T.nm(0)+'</b> '+(o.seat?o.seat(v,0):'')+'</span><span>'+(o.mine?o.mine(v):o.did(v,0)||'')+'</span>');put('h',over?'':hand(v));
put('f',v.ph==='klar'?T.btn('ny',o.nextt?o.nextt():X('Next deal','Nästa giv'),function(){T.act(['ny'])},'go'):over?T.btn('slut',X('Play again','Spela igen'),again,'go'):v.t===0?o.foot(v):o.idle?o.idle(v):'');
msg(note||(over?'':o.msg(v)+(v.t===0&&(o.pill?o.pill(v):G.legal(v).length>1)?tipb():'')));fitk(v,over)}
/* shrink the cards until everything fits. The size is kept during a deal, so that the table does not jump */
var K=1,KG='';function fitk(v,over){var e=pq('#ko'),k,g=v.gv+(over?'e':'');if(g!==KG){KG=g;K=1}k=K;for(;;){e.style.setProperty('--k',k);e.classList.toggle('ti',k<.93);if(e.scrollHeight<=e.clientHeight+1||k<.52)break;k-=.06}K=k}
function click(e){var b=e.target.closest('[data-b],[data-k]'),k;if(!b||!pq('#ko')||!pq('#ko').contains(b)&&!pq('#pf').contains(b)){/* a tap on the table hurries the computer players */if(!b&&e.target.closest&&e.target.closest('#ko')&&s&&s.ph==='spel'&&s.t!==0&&T.hurry)T.hurry();return}if(b.disabled)return;tipoff();k=b.getAttribute('data-b');if(k){if(H[k])H[k]();return}if(s.ph!=='spel')return;if(s.t){T.no(X('Wait for your turn','Vänta på din tur'));return}note='';o.tap(+b.getAttribute('data-k'),vw,b)}
function step(){var v,m;note='';if(s.t<0)m=['go'];else{v=G.view(s,s.t);m=G.cpu(v,s.lv,rnd)}if(!G.play(s,m,rnd)&&!G.play(s,m=G.legal(s)[0],rnd))return;store();go();heard(m,s.t<0||m[0]==='go'?.7:.8)}
function go(){var k=++tk,done=false;draw();if(s.ph==='slut'){later(1500,function(){if(k===tk)finish()});return}if(s.ph!=='spel'||s.t===0)return;function f(){if(done||k!==tk)return;done=true;step()}T.hurry=f;later(o.wait?o.wait(vw):900,f)}
function finish(){var e=o.end(vw),r=e.rank;if(!r)return;pend(e.win,'<ol class="ord">'+r.map(function(q){return '<li><b>'+q[0]+'</b><span>'+(typeof q[1]==='number'?T.nm(q[1]):q[1])+'</span><em>'+q[2]+'</em></li>'}).join('')+'</ol>'+(e.last?'<p>'+e.last+'</p>':''),'',again)}
function again(){begin(s.o)}
function begin(x){KG='';T.sel=[];T.x={};note='';seen='';s=G.start(o.opt(x),rnd);s.o=cp(x);store();go();heard(['start'])}
/* places 1, 2, 2, 4 from totals. low: lowest wins */
T.rank_=function(t,low){return t.map(function(x,i){return[1+t.filter(function(y){return low?y<x:y>x}).length,i,x]}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1]})};
T.winner=function(r){var w=r.filter(function(q){return q[0]===1}).map(function(q){return q[1]});return w.length>1?T.list(w.map(T.nm))+X(' share the win',' delar segern'):w[0]===0?X('You win!','Du vinner!'):T.nm(w[0])+X(' wins!',' vinner!')};
/* trick games. The cards lie in front of the players: me at the bottom, then clockwise. A finished trick shows who takes it */
var SEAT={2:[[50,50],[50,0]],3:[[50,50],[8,6],[92,6]],4:[[50,50],[10,25],[50,0],[90,25]],5:[[50,50],[6,42],[20,0],[80,0],[94,42]]};
T.trick=function(v,x){var n=v.n,w=v.tr.length===n&&n>1?KO.best_(v.tr,v.tp):-1,P=SEAT[n];return '<div class="ko-t t'+n+'">'+v.tr.map(function(c,k){var i=(v.ld+k)%n,p=P[i];return T.card(c,(k===w?'ko-w ':'')+(k===v.tr.length-1?T.once('k'+(v.gv||0)+'.'+v.pd.length+'.'+c,'ny d'+(i===0?'d':p[0]<40?'l':p[0]>60?'r':'u')):''),'left:'+p[0]+'%;top:'+p[1]+'%;transform:translateX(-'+p[0]+'%);z-index:'+(k+1))}).join('')+(x||'')+'</div>'};
/* cards shown in front of the players instead of a trick: a = card per seat, -1 for none */
T.shown=function(v,a,k){return '<div class="ko-t t'+v.n+'">'+a.map(function(c,i){var p=SEAT[v.n][i];return c<0?'':T.card(c,i===k?'ko-w':'','left:'+p[0]+'%;top:'+p[1]+'%;transform:translateX(-'+p[0]+'%)')}).join('')+'</div>'};
T.trump=function(v){return v.tp<0?X('No trumps','Utan trumf'):X('Trumps ','Trumf ')+T.suit(v.tp)};
T.laytap=function(c,v){if(v.t!==0)return;if(G.lawful(v).indexOf(c)<0){T.no(X('You must follow suit: ','Du måste bekänna färg: ')+T.suitn(csu(v.tr[0])));return}T.act(['p',[c]])};
T.trickwait=function(v){return v.t<0?1500:850};
T.trickmsg=function(v){if(v.t<0){var w=(v.ld+KO.best_(v.tr,v.tp))%v.n;return T.vb(w,'takes the trick','take the trick','tar sticket')}return v.t?'<b>'+T.nm(v.t)+'</b> '+X('is thinking …','tänker …'):'<b>'+X('Your turn','Din tur')+'</b>'+(v.tr.length?'':' · '+X('you lead','du spelar ut'))};
T.taken=function(k){return k+(k===1?X(' trick',' stick'):X(' tricks',' stick'))};
o=make(T);PG[id]={tip:tip,kort:id!=='uno'&&!o.nokort,snd:1,n:o.n,fe:o.fe,set:{chips:o.chips},help:o.help,start:function(x){begin(cp(x))},resume:function(z){if(z.ver!==G.ver||!z.h||z.ph==='slut'||!z.o)return false;s=z;T.sel=[];T.x={};note='';seen='';G.view(s,0);go()},layout:function(){if(s&&pq('#ko')){KG='';draw()}}}}
/* what the moves sound like in most games: p play, s throw, m lay out, d draw, t take the pile, go = the trick is taken, ny and start = a new deal */
var KFX={p:'card',s:'card',m:'card',d:'slide',t:'sweep',go:'sweep',ny:'mix',start:'mix'};
/* common choices */
function kchips(a,b){return[['n',['Computer players','Datorspelare'],(function(){var r=[];for(var i=a;i<=b;i++)r.push([i,''+i]);return r})(),Math.min(b,3)],KLV]}
var KLV=plevel([0,1],0);
