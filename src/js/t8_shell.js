/* play here: full-screen games */
var PG={},PST=load('play',{}),PSE=load('playSets',{}),pv=d.createElement('div'),PC=null,ptok=0,pY=0,ppush=false;
if(!PST||typeof PST!=='object')PST={};if(!PSE||typeof PSE!=='object')PSE={};
pv.id='pv';pv.hidden=true;pv.setAttribute('role','dialog');pv.setAttribute('aria-modal','true');d.body.appendChild(pv);
function pq(s){return pv.querySelector(s)}function pqa(s){return [].slice.call(pv.querySelectorAll(s))}
function psave(s){if(s)PST[PC.id]=s;else delete PST[PC.id];save('play',PST)}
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
function playClose(){if(!PC)return;if(fson())fsgo(false);ptok++;SND.off();PC=null;pv.hidden=true;pv.innerHTML='';H.classList.remove('playing');ppush=false;scrollTo(0,pY);LAT.draw();try{history.scrollRestoration='auto'}catch(e){}}
addEventListener('popstate',function(){if(PC)playClose()});
addEventListener('keydown',function(e){if(e.key==='Escape'&&PC){if(!pq('#pp').hidden&&pq('#pno'))pq('#pno').click();else pq('#px').click()}});
addEventListener('resize',function(){if(PC&&PC.g.layout)PC.g.layout()});
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-play]');if(b)playOpen(b.getAttribute('data-play'))});
function msg(t){var m=pq('#pm');if(m&&m.innerHTML!==t)m.innerHTML=t}
function ppanel(h){var p=pq('#pp');p.innerHTML='<div class="pc">'+h+'</div>';p.hidden=false;p.scrollTop=0;return p}
function ppoff(){var p=pq('#pp');if(p){p.hidden=true;p.innerHTML=''}}
function pend(t,s,a,f){var p=ppanel('<h3>'+t+'</h3>'+(s||'')+pbtn('pag',a||X('Play again','Spela igen'),'go')+pbtn('pno',X('Look at the table','Titta på bordet'),'go2'));pq('#pag').onclick=function(){ppoff();f()};pq('#pno').onclick=ppoff;pq('#pag').focus({preventScroll:true});return p}
/* set-up form. o: chips [[id,label,[[value,text]]]], names: number or function, duel */
function pset(){var o=PC.g.set||{},s=PSE[PC.id]=PSE[PC.id]||{};(o.chips||[]).forEach(function(c){if(!c[2].some(function(v){return v[0]===s[c[0]]}))s[c[0]]=c[3]});return s}
function pcount(s){var g=PC.g;return g.count?g.count(s):0}
function pnames(n,cols){var u={},r=[];for(var i=0;i<n;i++){var q=last[i]||{},c=cols?cols[i]:q.c;if(!C[c]||u[c]||STD.indexOf(c)<0)c=STD.filter(function(x){return !u[x]&&(cols||last.every(function(l,j){return j<=i||l.c!==x}))})[0];u[c]=1;r.push({n:(PSE.names||[])[i]!=null?PSE.names[i]:q.n||'',c:c})}return r}
function psetup(can){var g=PC.g,s=pset(),o=g.set||{};can=can&&!!PST[PC.id];
function draw(){var n=pcount(s),N=pnames(n,g.cols),h='<h3>'+g.n[L()]+'</h3>';(o.chips||[]).forEach(function(c){if(c[4]&&!c[4](s))return;h+='<p class="ph2">'+c[1][L()]+'</p><div class="chs" data-c="'+c[0]+'">'+c[2].map(function(v,i){return '<button type="button" data-i="'+i+'" aria-pressed="'+(v[0]===s[c[0]])+'">'+(Array.isArray(v[1])?v[1][L()]:v[1])+'</button>'}).join('')+'</div>'});
if(n&&!(g.skip&&N.every(function(p,i){return g.skip(s,i)})))h+='<p class="ph2">'+X('Names (optional)','Namn (valfritt)')+'</p>'+N.map(function(p,i){return g.skip&&g.skip(s,i)?'':'<label class="nm">'+dot(p.c)+'<input type="text" maxlength="16" autocomplete="off" data-n="'+i+'" value="'+esc(p.n)+'" placeholder="'+(g.pn?g.pn[i][L()]:cn(p.c))+'" aria-label="'+X('Name of player ','Namn på spelare ')+(i+1)+'"></label>'}).join('');
var kx=pq('#kdx');h+=pbtn('pgo',can?X('Start a new game','Starta nytt'):X('Start','Starta'),'go')+(can?pbtn('pno',X('Keep playing','Fortsätt spela'),'go2'):'')+fsbox()+(kdon(g,PC.id)?kdbox(kx&&kx.open):'')+(g.help?'<details class="hlp"'+(can?'':' open')+'><summary>'+X('How to play','Så spelar man')+'</summary>'+g.help[L()]+'</details>':'');ppanel(h);kdwire();if(pq('#fsb'))pq('#fsb').onclick=function(){var on=!fson();fsgo(on);if(on&&pq('#pno'))pq('#pno').click()};
pqa('[data-c] button').forEach(function(b){b.onclick=function(){var k=b.parentNode.getAttribute('data-c');s[k]=o.chips.filter(function(c){return c[0]===k})[0][2][+b.getAttribute('data-i')][0];save('playSets',PSE);var i=b.getAttribute('data-i');draw();var e=pq('[data-c="'+k+'"] [data-i="'+i+'"]');if(e)e.focus({preventScroll:true})}});
pqa('[data-n]').forEach(function(i){i.oninput=function(){PSE.names=PSE.names||last.map(function(p){return p.n});PSE.names[+i.getAttribute('data-n')]=i.value;save('playSets',PSE)}});
pq('#pgo').onclick=function(){save('playSets',PSE);ppoff();ptok++;g.start(s,pnames(pcount(s),g.cols))};if(pq('#pno'))pq('#pno').onclick=ppoff}draw()}
function pnm(p,i){return p.cpu?X('Computer','Datorn'):(p.n||'').trim()||(PC.g.pn?PC.g.pn[i][L()]:cn(p.c))}
var DUEL=[['m',['Opponent','Motståndare'],[['2',['Two players','Två spelare']],['c',['The computer','Datorn']]],'c'],['l',['Level','Nivå'],[[0,['Easy','Lätt']],[1,['Medium','Medel']],[2,['Hard','Svår']]],1,function(s){return s.m==='c'}]];
function duel(s,N,cols){var P=[{n:N[0].n,c:cols[0]},{n:N[1]?N[1].n:'',c:cols[1]}];if(s.m==='c'){P[1]={n:'',c:cols[1],cpu:1};if(rnd(2))P=[{n:'',c:cols[0],cpu:1},{n:N[0].n,c:cols[1]}]}return P}
var SU='♠♥♦♣',RK=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
function kf(c){var r=RK[crk(c)],s=SU[csu(c)]+'\uFE0E';if(L()&&crk(c)===10)r='Kn';if(L()&&crk(c)===11)r='D';return '<span class="kt fz'+csu(c)+'">'+r+'<i>'+s+'</i></span><span class="km fz'+csu(c)+'">'+s+'</span>'}
function kname(c){return X(['ace','2','3','4','5','6','7','8','9','10','jack','queen','king'][crk(c)]+' of '+['spades','hearts','diamonds','clubs'][csu(c)],['spader','hjärter','ruter','klöver'][csu(c)]+' '+['ess','2','3','4','5','6','7','8','9','10','knekt','dam','kung'][crk(c)])}
function deck(){var a=[];for(var i=0;i<52;i++)a.push(i);return mix(a)}
