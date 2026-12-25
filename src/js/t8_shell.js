/* play here: full-screen games */
var PG={},PST=load('play',{}),PSE=load('playSets',{}),pv=d.createElement('div'),PC=null,ptok=0,pY=0,ppush=false;
if(!PST||typeof PST!=='object')PST={};if(!PSE||typeof PSE!=='object')PSE={};
pv.id='pv';pv.hidden=true;pv.setAttribute('role','dialog');pv.setAttribute('aria-modal','true');d.body.appendChild(pv);
function pq(s){return pv.querySelector(s)}function pqa(s){return [].slice.call(pv.querySelectorAll(s))}
function psave(s){tipoff();if(s)PST[PC.id]=s;else delete PST[PC.id];save('play',PST)}
function later(ms,f){var k=ptok;setTimeout(function(){if(k===ptok&&PC)f()},ms)}
function pbtn(id,t,c){return '<button type="button" id="'+id+'" class="'+(c||'')+'">'+t+'</button>'}
/* the look of the cards, the same in all card games. KD.d deck, KD.b back */
var KD=load('kort',{d:0,b:0}),KDN=[['Classic','Klassisk'],['Four colors','Fyra färger'],['Big signs','Stora tecken'],['Old','Gammaldags'],['Dark','Mörk']],KBN=[['Blue','Blå'],['Red','Röd'],['Green','Grön'],['Night','Natt']];
if(!KD||!KDN[KD.d]||!KBN[KD.b])KD={d:0,b:0};
function kdset(){pv.setAttribute('data-kd',KD.d);pv.setAttribute('data-kb',KD.b)}
function kdon(g,id){return g.kort||/^(klondike|freecell|spider|golf|pairs|blackjack|baccarat|holdem)$/.test(id)}
function kdbox(op){function row(k,N,f){return '<div class="kd-s">'+N.map(function(n,i){return '<button type="button" data-'+k+'d="'+i+'" aria-pressed="'+(KD[k]===i)+'"><span class="kd-c" aria-hidden="true" '+f(i)+'</span>'+n[L()]+'</button>'}).join('')+'</div>'}
return '<details class="hlp" id="kdx"'+(op?' open':'')+'><summary>'+X('Card deck','Kortlek')+'</summary>'+row('d',KDN,function(i){return 'data-kd="'+i+'">'+[12,24,48].map(function(c){return '<i class="gc'+(crd(c)?' rd':'')+'">'+kf(c)+'</i>'}).slice(i===1?0:1).join('')})+'<p class="ph2">'+X('Back','Baksida')+'</p>'+row('b',KBN,function(i){return 'data-kd="'+KD.d+'" data-kb="'+i+'"><i class="gc dn"></i>'})+'</details>'}
function kdwire(){pqa('[data-dd],[data-bd]').forEach(function(b){b.onclick=function(){var k=b.hasAttribute('data-dd')?'d':'b';KD[k]=+b.getAttribute('data-'+k+'d');save('kort',KD);kdset();pqa('[data-'+k+'d]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});if(k==='d')pqa('[data-bd] [data-kd]').forEach(function(x){x.setAttribute('data-kd',KD.d)})}})}
/* full screen. Safari on iPhone only lets films do that, so there the panel tells how to put the page on the Home Screen, where it opens without the address bar */
function fsok(){return !!(d.fullscreenEnabled||d.webkitFullscreenEnabled)}
function fson(){return d.fullscreenElement||d.webkitFullscreenElement}
function fsalone(){return navigator.standalone===true||!!(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)}
function fsgo(on){try{var e=d.documentElement,r=on?(e.requestFullscreen||e.webkitRequestFullscreen).call(e):(d.exitFullscreen||d.webkitExitFullscreen).call(d);if(r&&r.catch)r.catch(function(){})}catch(x){}}
function fsbox(){if(fsok())return pbtn('fsb',fson()?X('Leave full screen','Avsluta helskärm'):X('Full screen','Helskärm'),'go2');if(fsalone()||!/iPhone|iPod/.test(navigator.userAgent))return '';
return '<details class="hlp" id="fsx"><summary>'+X('Without the address bar','Utan adressfält')+'</summary><p>'+X('Safari on iPhone does not let a page hide the address bar. But if you put the page on your Home Screen, it opens like an app and only the game is seen:','Safari på iPhone låter inte en sida dölja adressfältet. Men lägger du sidan på hemskärmen öppnas den som en app, och då syns bara spelet:')+'</p><ol><li>'+X('Open the site in Safari and tap <b>Share</b>.','Öppna webbplatsen i Safari och tryck på <b>Dela</b>.')+'</li><li>'+X('Choose <b>Add to Home Screen</b>.','Välj <b>Lägg till på hemskärmen</b>.')+'</li><li>'+X('Open it from there. It works offline too.','Öppna den därifrån. Det fungerar även utan nät.')+'</li></ol><p>'+X('Games you have started in Safari do not come along.','Spel du har börjat på i Safari följer inte med.')+'</p></details>'}
d.addEventListener('fullscreenchange',function(){var b=pq('#fsb');if(b)b.textContent=fson()?X('Leave full screen','Avsluta helskärm'):X('Full screen','Helskärm')});
function playOpen(id){var g=PG[id];if(!g)return;LAT.note('p:'+id);PC={id:id,g:g};ptok++;pY=scrollY;pv.hidden=false;pv.lang=H.lang;pv.style.setProperty('--fe',g.fe);pv.setAttribute('aria-label',g.n[L()]);kdset();H.classList.add('playing');
pv.innerHTML='<header>'+pbtn('px','‹ '+X('Back','Tillbaka'))+'<b'+(g.n[L()].length>12?' class="hln"':'')+'>'+g.n[L()]+'</b>'+(g.d3||g.snd?SND.btn():'')+pbtn('pn',X('New','Nytt'))+'</header><div id="pm" aria-live="polite"></div><div id="pb"></div><div id="pf"></div>'+(g.d3?'<canvas class="d3" aria-hidden="true"></canvas>':'')+'<div id="pp" hidden></div>';
pq('#px').onclick=function(){if(ppush)history.back();else playClose()};pq('#pn').onclick=function(){psetup(true)};SND.wire(pv);
try{/* we put the page back where it was ourselves, see playClose */history.scrollRestoration='manual';history.pushState({play:id},'');ppush=true}catch(e){ppush=false}
var s=PST[id],ok=false;if(s)try{ok=g.resume(cp(s))!==false}catch(e){ok=false}if(!ok){psave(null);if(g.quick)g.start(pset());else psetup(false)}pq('#px').focus({preventScroll:true})}
/* pieces glide instead of jumping. find() gives the piece where it is drawn now (the board may be drawn again on the way), way = the places on the screen it comes from, as [x, y] of their middles. A copy moves over the game while the piece itself is hidden. Nothing moves when the person wants less motion. end() when it has arrived, at once if nothing moves */
function mid(e){if(!e)return null;var r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}
function glide(find,way,end,ms){var e=find(),a=ptok,p,r,g,b,D,t0=null,hid=null;way=(way||[]).filter(Boolean);if(!e||!way.length||calm()){if(end)end();return}
r=e.getBoundingClientRect();p=pv.getBoundingClientRect();way=way.concat([[r.left+r.width/2,r.top+r.height/2]]);D=(ms||230)*(way.length-1);g=d.createElement('div');g.className='gli';g.setAttribute('aria-hidden','true');
if(e.ownerSVGElement){b=e.getBBox();var u=r.width/(e.getBBox().width||1),m=4;g.innerHTML='<svg viewBox="'+[b.x-m,b.y-m,b.width+2*m,b.height+2*m].join(' ')+'">'+e.outerHTML+'</svg>';g.style.cssText='left:'+(r.left-p.left-m*u)+'px;top:'+(r.top-p.top-m*u)+'px;width:'+(r.width+2*m*u)+'px;height:'+(r.height+2*m*u)+'px'}else{g.appendChild(e.cloneNode(true));g.style.cssText='left:'+(r.left-p.left)+'px;top:'+(r.top-p.top)+'px;width:'+r.width+'px;height:'+r.height+'px'}
pv.appendChild(g);function hide(){var q=find();if(q!==hid){if(hid)hid.style.visibility='';hid=q;if(q)q.style.visibility='hidden'}}
function step(t){if(a!==ptok||!PC){if(hid)hid.style.visibility='';if(g.parentNode)g.parentNode.removeChild(g);return}if(t0==null)t0=t;var k=Math.min(1,(t-t0)/D),n=way.length-1,i=Math.min(n-1,Math.floor(k*n)),z=k*n-i,z2=n>1?z:z*z*(3-2*z),A=way[i],B=way[i+1],E=way[n];g.style.transform='translate('+(A[0]+(B[0]-A[0])*z2-E[0])+'px,'+(A[1]+(B[1]-A[1])*z2-E[1])+'px)';hide();if(k<1)requestAnimationFrame(step);else{if(hid)hid.style.visibility='';g.parentNode.removeChild(g);if(end)end()}}
hide();g.style.transform='translate('+(way[0][0]-way[way.length-1][0])+'px,'+(way[0][1]-way[way.length-1][1])+'px)';requestAnimationFrame(step)}
function playClose(){if(!PC)return;if(fson())fsgo(false);ptok++;SND.off();PC=null;pv.hidden=true;pv.innerHTML='';H.classList.remove('playing');ppush=false;scrollTo(0,pY);LAT.draw();try{history.scrollRestoration='auto'}catch(e){}}
addEventListener('popstate',function(){if(PC)playClose()});
addEventListener('keydown',function(e){if(e.key==='Escape'&&PC){if(!pq('#pp').hidden&&pq('#pno'))pq('#pno').click();else pq('#px').click()}});
addEventListener('resize',function(){tipoff();if(PC&&PC.g.layout)PC.g.layout()});
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-play]');if(b)playOpen(b.getAttribute('data-play'))});
function msg(t){var m=pq('#pm');if(m&&m.innerHTML!==t)m.innerHTML=t}
function ppanel(h){tipoff();var p=pq('#pp');p.innerHTML='<div class="pc">'+h+'</div>';p.hidden=false;p.scrollTop=0;return p}
function ppoff(){var p=pq('#pp');if(p){p.hidden=true;p.innerHTML=''}}
function pend(t,s,a,f){var p=ppanel('<h3>'+t+'</h3>'+(s||'')+pbtn('pag',a||X('Play again','Spela igen'),'go')+pbtn('pno',X('Look at the table','Titta på bordet'),'go2'));pq('#pag').onclick=function(){ppoff();f()};pq('#pno').onclick=ppoff;pq('#pag').focus({preventScroll:true});return p}
/* set-up form. o: chips [[id,label,[[value,text]]]], names: number or function, duel */
function pset(){var o=PC.g.set||{},s=PSE[PC.id]=PSE[PC.id]||{};(o.chips||[]).forEach(function(c){if(!c[2].some(function(v){return v[0]===s[c[0]]}))s[c[0]]=c[3]});return s}
/* the whole rules page of a game, laid over the game so that nobody loses their place. A copy of its sections: the tools and the card lookup stay on the page itself */
function rpage(id){var b=d.querySelector('main.'+(L()?'sv':'en')+' .g .pbt[data-play="'+id+'"]');return b&&b.closest('.g')}
function rshow(can){var g=rpage(PC.id),y=pq('#pp').scrollTop,p;if(!g)return;p=ppanel('<h3>'+PC.g.n[L()]+'</h3><div class="rlp">'+[].map.call(g.querySelectorAll('.in>.m,.in>.s'),function(e){return e.outerHTML}).join('')+'</div><div class="pgs up">'+pbtn('pno',can?X('Keep playing','Fortsätt spela'):X('Close the rules','Stäng reglerna'),'go')+'</div>');pq('#pno').onclick=function(){if(can){ppoff();return}p.scrollTop=y;psetup(false);pq('#prl').focus({preventScroll:true})};pq('#pno').focus({preventScroll:true});return p}
function pcount(s){var g=PC.g;return g.count?g.count(s):0}
function pnames(n,cols){var u={},r=[];for(var i=0;i<n;i++){var q=last[i]||{},c=cols?cols[i]:q.c;if(!C[c]||u[c]||STD.indexOf(c)<0)c=STD.filter(function(x){return !u[x]&&(cols||last.every(function(l,j){return j<=i||l.c!==x}))})[0];u[c]=1;r.push({n:(PSE.names||[])[i]!=null?PSE.names[i]:q.n||'',c:c})}return r}
function psetup(can){var g=PC.g,s=pset(),o=g.set||{};can=can&&!!PST[PC.id];
/* a shadow over Start as long as there are more choices under it */
function edge(){var b=pq('.pgs'),n=b&&b.nextElementSibling;if(n)b.classList.toggle('up',n.getBoundingClientRect().top-b.getBoundingClientRect().bottom>6)}
function draw(){var n=pcount(s),N=pnames(n,g.cols),h='<h3>'+g.n[L()]+'</h3>';(o.chips||[]).forEach(function(c){if(c[4]&&!c[4](s))return;h+='<p class="ph2">'+c[1][L()]+'</p><div class="chs" data-c="'+c[0]+'">'+c[2].map(function(v,i){return '<button type="button" data-i="'+i+'" aria-pressed="'+(v[0]===s[c[0]])+'">'+(Array.isArray(v[1])?v[1][L()]:v[1])+'</button>'}).join('')+'</div>'});
if(n&&!(g.skip&&N.every(function(p,i){return g.skip(s,i)})))h+='<p class="ph2">'+(N.filter(function(p,i){return !(g.skip&&g.skip(s,i))}).length>1?X('Names (optional)','Namn (valfritt)'):X('Your name (optional)','Ditt namn (valfritt)'))+'</p>'+N.map(function(p,i){return g.skip&&g.skip(s,i)?'':'<label class="nm">'+dot(p.c)+'<input type="text" maxlength="16" autocomplete="off" data-n="'+i+'" value="'+esc(p.n)+'" placeholder="'+(g.pn?g.pn[i][L()]:cn(p.c))+'" aria-label="'+X('Name of player ','Namn på spelare ')+(i+1)+'"></label>'}).join('');
var kx=pq('#kdx');/* always in sight, see .pgs in play.css */h+='<div class="pgs">'+pbtn('pgo',can?X('Start a new game','Starta nytt'):X('Start','Starta'),'go')+(can?pbtn('pno',X('Keep playing','Fortsätt spela'),'go2'):'')+'</div><div class="pgx">'+(rpage(PC.id)?pbtn('prl',X('All the rules','Hela reglerna'),'go2'):'')+(fsok()?fsbox():'')+'</div>'+(fsok()?'':fsbox())+(kdon(g,PC.id)?kdbox(kx&&kx.open):'')+(g.help?'<details class="hlp"'+(can?'':' open')+'><summary>'+X('How to play','Så spelar man')+'</summary>'+g.help[L()]+'</details>':'');/* a choice far down does not send you back to the top */var q=pq('#pp'),y=q.hidden?0:q.scrollTop;ppanel(h).scrollTop=y;q.onscroll=edge;edge();kdwire();if(pq('#prl'))pq('#prl').onclick=function(){rshow(can)};if(pq('#fsb'))pq('#fsb').onclick=function(){var on=!fson();fsgo(on);if(on&&pq('#pno'))pq('#pno').click()};
pqa('[data-c] button').forEach(function(b){b.onclick=function(){var k=b.parentNode.getAttribute('data-c');s[k]=o.chips.filter(function(c){return c[0]===k})[0][2][+b.getAttribute('data-i')][0];save('playSets',PSE);var i=b.getAttribute('data-i');draw();var e=pq('[data-c="'+k+'"] [data-i="'+i+'"]');if(e)e.focus({preventScroll:true})}});
pqa('[data-n]').forEach(function(i){i.oninput=function(){PSE.names=PSE.names||last.map(function(p){return p.n});PSE.names[+i.getAttribute('data-n')]=i.value;save('playSets',PSE)}});
pq('#pgo').onclick=function(){save('playSets',PSE);ppoff();ptok++;g.start(s,pnames(pcount(s),g.cols))};if(pq('#pno'))pq('#pno').onclick=ppoff}draw()}
/* how the games speak, the same in all of them. One person at the table is "you": "Your turn · roll", "You win!". Several persons go by their names or colors: "Red · roll", "Red wins!". P = the players, i = a seat */
function pone(P){return P.filter(function(p){return !p.cpu}).length<2}
function pme(P,i){return !P[i].cpu&&pone(P)}
/* the name of a seat. One computer player is called that, several go by their colors */
function pwho(P,i){var p=P[i];return p.cpu?P.filter(function(q){return q.cpu}).length<2?X('Computer','Datorn'):cn(p.c)+(pone(P)?'':X(' (computer)',' (datorn)')):(p.n||'').trim()||(pone(P)?X('You','Du'):PC.g.pn?PC.g.pn[i][L()]:cn(p.c))}
/* the same where there is little room */
function pshort(P,i){return P[i].cpu&&!pone(P)?X('Computer','Datorn'):pwho(P,i)}
/* the name as the first word of a sentence */
function pfirst(P,i){var n=pwho(P,i);return pme(P,i)?X('You','Du'):P[i].cpu&&n==='Computer'?'The computer':esc(n)}
/* whose turn it is, and t = what to do now. no = 1 when there is nothing to choose between, so no tip */
function pturn(P,i,t,no){return '<b>'+(pme(P,i)?X('Your turn','Din tur'):esc(pwho(P,i)))+'</b>'+(t?' · '+t:'')+(pme(P,i)&&!no?tipb():'')}
/* Tips: what level Normal would do with what the person can see, never more (a higher level if that is the opponent). A game that has them gives PG.id.tip, which finds the move, marks it with tiprings and says it with tipt. The button stands after "Your turn", and the whole line can be tapped */
function tipb(){return PC&&PC.g.tip?' <button type="button" class="tipb">'+X('Hint','Tips')+'</button>':''}
function tipt(t){return '<b>'+X('Hint','Tips')+'</b> · '+t}
pv.addEventListener('click',function(e){if(!PC||!e.target.closest('#pm')||!pq('#pm .tipb'))return;msg(tipt(X('thinking …','tänker …')));later(30,function(){PC.g.tip()})});
/* rings round what the tip is about. E: elements or places on the screen {left, top, width, height}, or [one of these, number to show]. They stay until the game goes on (psave) or something is laid over it */
var tpk=0;function tipoff(){tpk++;var o=pq('#tpr');if(o)o.parentNode.removeChild(o)}
function tiprings(E,again){tipoff();var k=tpk,o=d.createElement('div'),p=pv.getBoundingClientRect();o.id='tpr';o.setAttribute('aria-hidden','true');
o.innerHTML=E.map(function(q){var a=Array.isArray(q)?q:[q],e=a[0],r,s;if(!e)return '';r=e.getBoundingClientRect?e.getBoundingClientRect():e;if(!r.width)return '';s=!e.getBoundingClientRect||e.ownerSVGElement?Math.abs(r.width-r.height)<4?'50%':'8px':'calc('+getComputedStyle(e).borderTopLeftRadius+' + 3px)';
return '<i style="left:'+(r.left-p.left-4)+'px;top:'+(r.top-p.top-4)+'px;width:'+(r.width+8)+'px;height:'+(r.height+8)+'px;border-radius:'+s+'">'+(a[1]?'<u>'+a[1]+'</u>':'')+'</i>'}).join('');pv.appendChild(o);
/* once more when the cards have come to rest */if(!again)later(260,function(){if(k===tpk)tiprings(E,1)})}
/* something a player does: another "takes", you "take", in Swedish "tar". plain = nothing in bold */
function psay(P,i,he,you,sv,plain){var n=pfirst(P,i);return(plain?n:'<b>'+n+'</b>')+' '+X(pme(P,i)?you:he,sv)}
/* who begins, and for a person also what to do */
function pstart(P,i,t){return '<b>'+pfirst(P,i)+' '+X(pme(P,i)?'start':'starts','börjar')+'</b>'+(P[i].cpu?'':' · '+t)}
function pthink(P,i){return psay(P,i,'is thinking …','','tänker …')}
/* w = the winner, or a list of them */
function pwon(P,w){w=[].concat(w);return w.length>1?w.map(function(i){return esc(pwho(P,i))}).join(X(' and ',' och '))+X(' share the win',' delar segern'):psay(P,w[0],'wins!','win!','vinner!',1)}
/* one set of names for the levels. plevel([0,2,3],2) = Easy, Normal and Hard are 0, 2 and 3 in that game, and Normal is chosen from the start */
var PLV=[['Easy','Lätt'],['Normal','Normal'],['Hard','Svår']],PSEAT=[['h',['Person','Person']],[0,['Computer easy','Dator lätt']],[1,['Computer normal','Dator normal']]];
function plevel(v,std,when){return['l',['Level','Nivå'],v.map(function(x,i){return[x,PLV[i]]}),std,when]}
var DUEL=[['m',['Opponent','Motståndare'],[['2',['Two players','Två spelare']],['c',['The computer','Datorn']]],'c'],plevel([0,1,2],1,function(s){return s.m==='c'})];
function duel(s,N,cols){var P=[{n:N[0].n,c:cols[0]},{n:N[1]?N[1].n:'',c:cols[1]}];if(s.m==='c'){P[1]={n:'',c:cols[1],cpu:1};if(rnd(2))P=[{n:'',c:cols[0],cpu:1},{n:N[0].n,c:cols[1]}]}return P}
var SU='♠♥♦♣',RK=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
function kf(c){var r=RK[crk(c)],s=SU[csu(c)]+'\uFE0E';if(L()&&crk(c)===10)r='Kn';if(L()&&crk(c)===11)r='D';return '<span class="kt fz'+csu(c)+'">'+r+'<i>'+s+'</i></span><span class="km fz'+csu(c)+'">'+s+'</span>'}
function kname(c){return X(['ace','2','3','4','5','6','7','8','9','10','jack','queen','king'][crk(c)]+' of '+['spades','hearts','diamonds','clubs'][csu(c)],['spader','hjärter','ruter','klöver'][csu(c)]+' '+['ess','2','3','4','5','6','7','8','9','10','knekt','dam','kung'][crk(c)])}
function deck(){var a=[];for(var i=0;i<52;i++)a.push(i);return mix(a)}
