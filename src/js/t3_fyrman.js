/* score sheet for fyrmanswhist: fixed pairs, one entry per deal. s: o seats clockwise (colors), d first dealer (color), v deal being filled in, r deals, h earlier versions of r for undo, ed deal being changed */
function pad4(){STD.forEach(function(c){if(P.length<4&&!P.some(function(p){return p.c===c}))P.push({n:'',c:c})})}
var fwnames=false;
function drawFW(b){pad4();var s=(ST[key]||{}).s;if(!s||!Array.isArray(s.r))s={v:{},r:[],h:[]};
var o={one:on('Single points against'),minus:on('Minus points in nolo'),four:on('Four deals'),left:on('Left of the dealer always leads')};
function by(c){return P.filter(function(p){return p.c===c})[0]}
/* seats keep their place even if someone changes color during the game */
var seat=(s.o||P.slice(0,4).map(function(p){return p.c})).slice();
seat.forEach(function(c,i){if(by(c))return;var q=P.filter(function(p){return seat.indexOf(p.c)<0})[0];seat[i]=q.c;if(s.d===c)s.d=q.c});
var S=seat.map(by),first=seat.indexOf(s.d||(ORD[key]||[])[0]);if(first<0)first=0;
var N=S.map(nm),v=s.v,ed=s.ed!=null&&s.r[s.ed]?s.ed:-1,i=ed<0?s.r.length:ed,g=(first+i)%4,R=fwsum(s.r,o),done=R.w>-1&&ed<0;
function store(){s.o=seat;if(!s.d)s.d=seat[first];ens().s=s;put()}
function num(n){return String(n).replace('-','−')}
function ready(){return v.k!=null&&v.t!=null&&(v.k||v.w!=null)}
function hist(){s.h=(s.h||[]).concat([cp(s.r)]).slice(-20)}
function btn(a,x,on,l){return '<button type="button" data-'+a+'="'+x+'" aria-pressed="'+!!on+'">'+l+'</button>'}
/* names carry data-q so that typing updates them in place: a redraw would swallow the next tap */
function n1(k){return '<span data-q="'+k+'">'+esc(N[k])+'</span>'}function n2(k){return n1(k)+' & '+n1(k+2)}
var old=oldNote(),h=old+'<div class="fwt">'+[0,1].map(function(k){return '<div'+(R.w===k||R.w===2?' class="win"':'')+'>'+n2(k)+'<b data-fw="'+k+'">'+num(R.t[k])+'</b></div>'}).join('')+'</div>',va=[o.four&&X('four deals','alla ger en gång'),o.one&&X('single points against','enkla poäng emot'),o.left&&X('left of the dealer always leads','vänster om givaren spelar alltid ut'),o.minus&&X('minus points in nolo','minuspoäng i nolo')].filter(Boolean);
h+='<p class="pn">'+(o.four?X('Most points after 4 deals wins.','Flest poäng efter 4 givar vinner.'):X('First to 13 points wins.','Först till 13 poäng vinner.'))+(va.length?X(' Variants: ',' Varianter: ')+va.join(', ')+'.':'')+'</p>';
if(!s.r.length||fwnames){h+='<p class="ph2">'+X('Seats, clockwise around the table','Platser, medurs runt bordet')+'</p><p class="pn">'+X('1 and 3 are partners, and so are 2 and 4.','1 och 3 är partner, liksom 2 och 4.')+'</p>'+S.map(function(p,k){return '<div class="nm"><b>'+(k+1)+'</b>'+dot(p.c)+'<input type="text" maxlength="24" autocomplete="off" data-nm="'+k+'" value="'+esc(p.n)+'" placeholder="'+cn(p.c)+'" aria-label="'+X('Name, seat ','Namn, plats ')+(k+1)+'">'+(s.r.length||k>2?'':'<button type="button" data-sw="'+k+'" aria-label="'+X('Swap with the seat below','Byt plats med den under')+'">↓</button>')+'</div>'}).join('')+'<p class="ph2">'+X('Who deals first?','Vem ger först?')+'</p><div class="fwg">'+N.map(function(n,k){return btn('fd',k,k===first,n1(k))}).join('')+'</div>'}
if(done)h+='<p class="res" aria-live="polite">'+(R.w===2?X('A tie!','Oavgjort!'):n2(R.w)+X(' win!',' vinner!'))+'</p>';
else{h+='<p class="ph2" id="fwd">'+(ed<0?X('Deal ','Giv '):X('Change deal ','Ändra giv '))+(i+1)+': '+n1(g)+X(' deals',' ger')+'</p>'+seg('fwk',[['0',X('Play (red)','Spel (rött)')],['1',X('Nolo (all black)','Nolo (alla svart)')]],v.k==null?'':String(v.k));
if(v.k===0)h+='<p class="ph2">'+X('Who showed red first?','Vem visade rött först?')+'</p><div class="fwg">'+N.map(function(n,k){return btn('fr',k,v.w===k,n1(k))}).join('')+'</div>';
if(v.k||v.k===0&&v.w!=null)h+='<p class="pn" id="fwl">'+n1(fwlead(v,g,o))+X(' leads first.',' spelar ut först.')+'</p><p class="ph2">'+X('Tricks for ','Stick till ')+n2(0)+'</p><div class="fwg n">'+Array.apply(null,Array(14)).map(function(_,k){return btn('ft',k,v.t===k,k)}).join('')+'</div>';
var m='';if(ready()){var q=fwpts(v,o),k=q[0]?0:1;m=n2(1)+': '+(13-v.t)+X(' tricks. ',' stick. ')+'<b>'+n2(k)+' '+(q[k]>0?'+':'')+num(q[k])+X(' pts',' p')+'</b>'+(!v.k&&!o.one&&v.w%2!==k?X(' (double, the pair that showed red lost)',' (dubbelt, paret som visade rött förlorade)'):'')+'.'}
h+='<p class="pn" id="ck" aria-live="polite">'+m+'</p><button type="button" class="go" id="fws">'+(ed<0?X('Save deal ','Spara giv ')+(i+1):X('Save the change','Spara ändringen'))+'</button>';
if(ed>-1)h+='<div class="fwg"><button type="button" id="fwc">'+X('Cancel','Avbryt')+'</button><button type="button" id="fwx">'+X('Delete deal','Ta bort given')+'</button></div>'}
if((s.h||[]).length&&ed<0)h+='<button type="button" class="go2" id="fwu">'+X('Undo','Ångra')+'</button>';
if(s.r.length)h+='<p class="ph2">'+X('Deals so far','Givar hittills')+'</p><p class="pn">'+X('Tap a deal to change it.','Tryck på en giv för att rätta den.')+'</p>'+s.r.map(function(x,j){var q=fwpts(x,o),k=q[0]?0:1;return '<button type="button" class="fwr" data-fe="'+j+'"'+(j===ed?' aria-current="true"':'')+'><b>'+(j+1)+'</b><span>'+(x.k?'Nolo':X('Play, ','Spel, ')+n1(x.w))+'<small>'+n2(k)+'</small></span><span>'+x.t+'–'+(13-x.t)+'</span><em>'+(q[k]>0?'+':'')+num(q[k])+X(' pts',' p')+'</em></button>'}).join('')+'<p></p><button type="button" class="go2" id="fwn">'+(fwnames?X('Hide names','Dölj namn'):X('Names and first dealer','Namn och första givare'))+'</button>';
if(ST[key]&&!old)h+=newBtn();b.innerHTML=h;
function each(a,f){$$('[data-'+a+']').forEach(function(x){x.onclick=function(){f(+x.getAttribute('data-'+a));store();draw();refocus('[data-'+a+'="'+x.getAttribute('data-'+a)+'"]')}})}
function seats(){P=S.concat(P.filter(function(p){return S.indexOf(p)<0}));keep()}
each('fd',function(k){s.d=seat[k]});each('fr',function(k){v.w=k});each('ft',function(k){v.t=k});
each('sw',function(k){var d1=seat[first],x=S[k];S[k]=S[k+1];S[k+1]=x;seat=S.map(function(p){return p.c});s.d=d1;seats()});
$$('[data-nm]').forEach(function(x){x.oninput=function(){S[+x.getAttribute('data-nm')].n=x.value;store();seats();$$('[data-q="'+x.getAttribute('data-nm')+'"]').forEach(function(e){e.textContent=nm(S[+x.getAttribute('data-nm')])})}});
if($('#fwk'))segOn('fwk',function(k){v.k=+k;store();draw()});
if($('#fws'))$('#fws').onclick=function(){if(!ready()){$('#ck').textContent=v.k==null?X('Choose play or nolo first.','Välj spel eller nolo först.'):!v.k&&v.w==null?X('Choose who showed red.','Välj vem som visade rött.'):X('Choose the number of tricks.','Välj antal stick.');return}
hist();var x=v.k?{k:1,t:v.t}:{k:0,w:v.w,t:v.t};if(ed<0)s.r.push(x);else s.r[ed]=x;fin()};
function fin(){s.v={};delete s.ed;fwnames=false;store();draw();$('.fwt').scrollIntoView({block:'center'})}
if($('#fwc'))$('#fwc').onclick=fin;if($('#fwx'))$('#fwx').onclick=function(){hist();s.r.splice(ed,1);fin()};
if($('#fwu'))$('#fwu').onclick=function(){s.r=s.h.pop();fin()};
each('fe',function(j){s.v=cp(s.r[j]);s.ed=j});$$('[data-fe]').forEach(function(x){var f=x.onclick;x.onclick=function(){f();$('#fwd').scrollIntoView({block:'center'})}});
if($('#fwn'))$('#fwn').onclick=function(){fwnames=!fwnames;draw()};newOn()}
