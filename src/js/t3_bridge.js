/* score sheet for bridge: one contract per deal. ST.Bridge.s: o seats clockwise (colors), d first dealer (color), n number of deals, v deal being filled in, r deals (see t7_bridge.js), h earlier versions of r for undo, ed deal being changed */
var brgnames=false,brgzo=false,BRGS={c:'♣\uFE0E',d:'♦\uFE0E',h:'♥\uFE0E',s:'♠\uFE0E'};
function drawBrg(b){pad4();var s=(ST[key]||{}).s;if(!s||!Array.isArray(s.r))s={v:{},r:[],h:[]};
var o={dealer:on("The dealer's pair is vulnerable"),none:on('Never vulnerable')},again=on('Deal again when everyone passes');
function by(c){return P.filter(function(p){return p.c===c})[0]}
/* seats keep their place even if someone changes color during the game */
var seat=(s.o||P.slice(0,4).map(function(p){return p.c})).slice();
seat.forEach(function(c,i){if(by(c))return;var q=P.filter(function(p){return seat.indexOf(p.c)<0})[0];seat[i]=q.c;if(s.d===c)s.d=q.c});
var S=seat.map(by),first=seat.indexOf(s.d||(ORD[key]||[])[0]);if(first<0)first=0;
var N=S.map(nm),v=s.v,ed=s.ed!=null&&s.r[s.ed]?s.ed:-1,i=ed<0?s.r.length:ed,g=(first+i)%4,T=brgsum(s.r),len=Math.max(s.n||4,Math.ceil(s.r.length/4)*4),done=s.r.length>=len&&ed<0,Z=v.z!=null?v.z:brgzone(i,first,o),win=!done?-1:T[0]===T[1]?2:T[0]>T[1]?0:1;
function store(){s.o=seat;if(!s.d)s.d=seat[first];ens().s=s;put()}
function ready(){return v.n===0||!!(v.n&&v.s&&v.w!=null&&v.t!=null)}
function hist(){s.h=(s.h||[]).concat([cp(s.r)]).slice(-20)}
function btn(a,x,on,l,z){return '<button type="button" data-'+a+'="'+x+'" aria-pressed="'+!!on+'"'+(z?' aria-label="'+z+'"':'')+'>'+l+'</button>'}
/* names carry data-q so that typing updates them in place: a redraw would swallow the next tap */
function n1(k){return '<span data-q="'+k+'">'+esc(N[k])+'</span>'}function n2(k){return n1(k)+' & '+n1(k+2)}
function su(k){return k==='n'?X('NT','sang'):'<span class="brs-'+k+'">'+BRGS[k]+'</span>'}
function ct(q){return q.n+(q.s==='n'?' ':'')+su(q.s)+(q.x>1?X(q.x>2?' redoubled':' doubled',q.x>2?' redubblat':' dubblat'):'')}
function rs(q){var y=q.t-6-q.n;return y<0?X('down ','')+-y+X('',' straff'):y?'+'+y:X('just made','precis hemma')}
function zn(z){return z===3?X('both pairs','båda paren'):z?n2(z-1):X('nobody','ingen')}
var KN={t:X('tricks','trick'),g:X('game','utgång'),p:X('part score','delkontrakt'),s:X('small slam','lillslam'),b:X('grand slam','storslam'),x:X('doubled and made','dubblat och hemma'),o:X('overtricks','övertrick'),d:X('tricks short','straff')};
var old=oldNote(),h=old+'<div class="fwt">'+[0,1].map(function(k){return '<div'+(win===k||win===2?' class="win"':'')+'>'+n2(k)+'<b data-br="'+k+'">'+T[k]+'</b>'+(!done&&Z&1<<k?'<small class="brz">'+X('Vulnerable','I zon')+'</small>':'')+'</div>'}).join('')+'</div>';
if(on('Rubber bridge'))h+='<p class="pn" id="brr"><b>'+X('This sheet does not count rubber bridge. It counts each deal on its own.','Den här räknaren räknar inte robbert. Den räknar varje giv för sig.')+'</b></p>';
h+='<p class="ph2">'+X('Number of deals','Antal givar')+'</p>'+seg('brn',[4,8,12,16].concat(len>16?[len]:[]).map(function(n){return[String(n),n]}),String(len));
if(!s.r.length||brgnames){h+='<p class="ph2">'+X('Seats, clockwise around the table','Platser, medurs runt bordet')+'</p><p class="pn">'+X('1 and 3 are partners, and so are 2 and 4.','1 och 3 är partner, liksom 2 och 4.')+'</p>'+S.map(function(p,k){return '<div class="nm"><b>'+(k+1)+'</b>'+dot(p.c)+'<input type="text" maxlength="24" autocomplete="off" data-nm="'+k+'" value="'+esc(p.n)+'" placeholder="'+cn(p.c)+'" aria-label="'+X('Name, seat ','Namn, plats ')+(k+1)+'">'+(s.r.length||k>2?'':'<button type="button" data-sw="'+k+'" aria-label="'+X('Swap with the seat below','Byt plats med den under')+'">↓</button>')+'</div>'}).join('');
if(!s.r.length)h+='<p class="ph2">'+X('Who deals first?','Vem ger först?')+'</p><div class="fwg">'+N.map(function(n,k){return btn('bd',k,k===first,n1(k))}).join('')+'</div>'}
if(done)h+='<p class="res" aria-live="polite">'+(win===2?X('A tie!','Oavgjort!'):n2(win)+X(' win!',' vinner!'))+'</p><p class="pn">'+(len<16?X('Want to go on? Choose more deals above.','Vill ni fortsätta? Välj fler givar ovan.'):'')+'</p>';
else{h+='<p class="ph2" id="brd">'+(ed<0?X('Deal ','Giv '):X('Change deal ','Ändra giv '))+(i+1)+': '+n1(g)+X(' deals and bids first',' ger och bjuder först')+'</p><p class="pn brl"><span id="brv">'+X('Vulnerable: ','I zon: ')+zn(Z)+'</span><button type="button" id="brzb" aria-expanded="'+brgzo+'">'+X('Change','Ändra')+'</button></p>';
if(brgzo)h+='<div class="fwg">'+[0,1,2,3].map(function(z){return btn('bz',z,z===Z,z===3?X('Both','Båda'):z?n2(z-1):X('Nobody','Ingen'))}).join('')+'</div>';
h+='<p class="ph2">'+X('Final contract','Slutkontrakt')+'</p><div class="fwg n">'+[1,2,3,4,5,6,7].map(function(n){return btn('bn',n,v.n===n,n)}).join('')+'</div><div class="fwg brs">'+['c','d','h','s','n'].map(function(k,j){return btn('bs',j,v.n!==0&&v.s===k,k==='n'?X('NT','Sang'):su(k),[X('Clubs','Klöver'),X('Diamonds','Ruter'),X('Hearts','Hjärter'),X('Spades','Spader'),X('No trumps','Sang')][j])}).join('')+'</div>';
if(!again||v.n===0)h+='<div class="fwg one">'+btn('bp',0,v.n===0,X('Everyone passed','Alla passade'))+'</div>';
if(v.n&&v.s)h+='<p class="ph2">'+X('Declarer','Spelförare')+'</p><div class="fwg">'+N.map(function(n,k){return btn('bw',k,v.w===k,n1(k))}).join('')+'</div>';
if(v.n&&v.s&&v.w!=null)h+='<p class="pn" id="brw">'+n1((v.w+1)%4)+X(' leads, ',' spelar ut, ')+n1((v.w+2)%4)+X(' is dummy.',' är träkarl.')+'</p>'+seg('brx',[['1',X('Not doubled','Odubblat')],['2',X('Doubled','Dubblat')],['4',X('Redoubled','Redubblat')]],String(v.x||1))+'<p class="ph2">'+X('Tricks for ','Stick till ')+n2(v.w%2)+'</p><p class="pn">'+X('The contract needs ','Kontraktet kräver ')+(6+v.n)+'.</p><div class="fwg n brt">'+Array.apply(null,Array(14)).map(function(_,k){var y=k-6-v.n;return btn('bt',k,v.t===k,'<b>'+k+'</b><small>'+(y?(y>0?'+':'−')+Math.abs(y):'=')+'</small>',k+X(' tricks',' stick'))}).join('')+'</div>';
var m='';if(ready()){if(v.n===0)m=X('No points. The next player deals.','Inga poäng. Nästa spelare ger.');else{var q=full(),y=brgpts(q);m=ct(q)+', '+rs(q)+'. '+y.v.map(function(a){return a[1]+' '+(a[0]==='x'&&q.x>2?X('redoubled and made','redubblat och hemma'):KN[a[0]])}).join(' + ')+'.<br><b>'+n2(y.to)+' +'+y.p+X(' pts',' p')+'</b>'}}
h+='<p class="pn" id="ck" aria-live="polite">'+m+'</p><button type="button" class="go" id="brg">'+(ed<0?X('Save deal ','Spara giv ')+(i+1):X('Save the change','Spara ändringen'))+'</button>';
if(ed>-1)h+='<div class="fwg"><button type="button" id="brc">'+X('Cancel','Avbryt')+'</button><button type="button" id="bre">'+X('Delete deal','Ta bort given')+'</button></div>'}
if((s.h||[]).length&&ed<0)h+='<button type="button" class="go2" id="bru">'+X('Undo','Ångra')+'</button>';
if(s.r.length)h+='<p class="ph2">'+X('Deals so far','Givar hittills')+'</p><p class="pn">'+X('Tap a deal to change it.','Tryck på en giv för att rätta den.')+'</p>'+s.r.map(function(x,j){var y=brgpts(x);return '<button type="button" class="fwr brr" data-be="'+j+'"'+(j===ed?' aria-current="true"':'')+'><b>'+(j+1)+'</b><span>'+(x.n?ct(x)+', '+n1(x.w)+'<small>'+rs(x)+X('. Vulnerable: ','. I zon: ')+zn(x.z)+'</small>':X('Everyone passed','Alla passade'))+'</span><em>'+(x.n?n2(y.to)+'<b>+'+y.p+X(' pts',' p')+'</b>':'0'+X(' pts',' p'))+'</em></button>'}).join('')+'<p></p><button type="button" class="go2" id="brm">'+(brgnames?X('Hide names','Dölj namn'):X('Change names','Ändra namn'))+'</button>';
if(ST[key]&&!old)h+=newBtn();b.innerHTML=h;
function full(){return v.n?{n:v.n,s:v.s,w:v.w,x:v.x||1,t:v.t,z:Z}:{n:0,z:Z}}
function each(a,f){$$('[data-'+a+']').forEach(function(x){x.onclick=function(){f(+x.getAttribute('data-'+a));store();draw();refocus('[data-'+a+'="'+x.getAttribute('data-'+a)+'"]')}})}
function seats(){P=S.concat(P.filter(function(p){return S.indexOf(p)<0}));keep()}
segOn('brn',function(n){s.n=+n;store();draw();refocus('#brn [data-v="'+n+'"]')});$$('#brn button').forEach(function(x){if(+x.getAttribute('data-v')<s.r.length)x.disabled=true});
each('bd',function(k){s.d=seat[k]});each('bz',function(z){v.z=z;brgzo=false});each('bn',function(n){v.n=n});each('bs',function(j){v.s='cdhsn'[j];if(v.n===0)delete v.n});each('bp',function(){v.n=v.n===0?null:0});each('bw',function(k){v.w=k});each('bt',function(k){v.t=k});
each('sw',function(k){var d1=seat[first],x=S[k];S[k]=S[k+1];S[k+1]=x;seat=S.map(function(p){return p.c});s.d=d1;seats()});
$$('[data-nm]').forEach(function(x){x.oninput=function(){S[+x.getAttribute('data-nm')].n=x.value;store();seats();$$('[data-q="'+x.getAttribute('data-nm')+'"]').forEach(function(e){e.textContent=nm(S[+x.getAttribute('data-nm')])})}});
if($('#brx'))segOn('brx',function(k){v.x=+k;store();draw();refocus('#brx [data-v="'+k+'"]')});
if($('#brzb'))$('#brzb').onclick=function(){brgzo=!brgzo;draw();refocus('#brzb')};
if($('#brg'))$('#brg').onclick=function(){if(!ready()){$('#ck').textContent=!v.n?X('Choose the level of the contract, 1 to 7.','Välj kontraktets nivå, 1 till 7.'):!v.s?X('Choose trumps or no trumps.','Välj trumf eller sang.'):v.w==null?X('Choose the declarer.','Välj spelförare.'):X('Choose the number of tricks.','Välj antal stick.');return}
hist();if(ed<0)s.r.push(full());else s.r[ed]=full();fin()};
function fin(){s.v={};delete s.ed;brgnames=brgzo=false;store();draw();$('.fwt').scrollIntoView({block:'center'})}
if($('#brc'))$('#brc').onclick=fin;if($('#bre'))$('#bre').onclick=function(){hist();s.r.splice(ed,1);fin()};
if($('#bru'))$('#bru').onclick=function(){s.r=s.h.pop();fin()};
$$('[data-be]').forEach(function(x){x.onclick=function(){var j=+x.getAttribute('data-be');s.v=cp(s.r[j]);s.ed=j;brgzo=false;store();draw();$('#brd').scrollIntoView({block:'center'})}});
if($('#brm'))$('#brm').onclick=function(){brgnames=!brgnames;draw()};newOn()}
