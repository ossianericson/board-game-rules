(function(){var d=document,H=d.documentElement,G=/*DATA*/,W=[].slice.call(d.querySelectorAll('.w'));
var C={red:['Red','Röd','#c62f2f','#fff'],blue:['Blue','Blå','#2563b8','#fff'],green:['Green','Grön','#2f7d3a','#fff'],yellow:['Yellow','Gul','#f0c22e','#222'],black:['Black','Svart','#262626','#fff'],white:['White','Vit','#f7f7f4','#222'],purple:['Purple','Lila','#7440a8','#fff'],orange:['Orange','Orange','#e27a1f','#222'],pink:['Pink','Rosa','#ea8fb4','#222'],brown:['Brown','Brun','#7a4e2d','#fff'],grey:['Grey','Grå','#8a9094','#111'],wood:['Natural wood','Trä','#d9b27c','#222'],
twonky:['Twonky','Twonky','#e27a1f','#222'],hulk:['Hulk x90','Hulk x90','#c62f2f','#fff'],hammer:['Hammer Bot','Hammer Bot','#7440a8','#fff'],smash:['Smash Bot','Smash Bot','#f0c22e','#222'],zoom:['Zoom Bot','Zoom Bot','#2f7d3a','#fff'],spin:['Spin Bot','Spin Bot','#2563b8','#fff'],twitch:['Twitch','Twitch','#8a9094','#111'],trundle:['Trundle Bot','Trundle Bot','#f7f7f4','#222']};
var STD=['red','blue','green','yellow','black','white','purple','orange','pink','brown','grey'];
function L(){return H.lang==='sv'?1:0}function X(e,s){return L()?s:e}
function load(k,z){try{return JSON.parse(localStorage.getItem(k))||z}catch(e){return z}}function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var last=load('players',[{n:'',c:'red'},{n:'',c:'blue'},{n:'',c:'green'},{n:'',c:'yellow'}]),mem=load('playerColors',{}),nameOf=load('colorNames',{}),ST=load('tools',{});
if(!Array.isArray(last)||last.length<2)last=[{n:'',c:'red'},{n:'',c:'blue'}];last=last.filter(function(p){return p&&typeof p.n==='string'}).slice(0,11);
function rnd(n){var a=new Uint32Array(1),m=Math.floor(4294967296/n)*n;do{crypto.getRandomValues(a)}while(a[0]>=m);return a[0]%n}
function mix(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=rnd(i+1),t=a[i];a[i]=a[j];a[j]=t}return a}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function cp(o){return JSON.parse(JSON.stringify(o))}
var pk=d.createElement('div');pk.id='pk';var host=null,key='',g,P=[],pal,all=false,tool='start',mode=0,ang=0,busy=false,tick=0,qi=-1,ORD={};
function $(s){return pk.querySelector(s)}function $$(s){return [].slice.call(pk.querySelectorAll(s))}
function cn(c){return C[c][L()]}function nm(p){return p.n.trim()||cn(p.c)}
function on(x,k){return [].some.call(d.querySelectorAll('.cb:checked'),function(c){return c.getAttribute('data-k')===x+'|'+(k==null?key:k)})}
function dot(c){return '<span class="dot" style="background:'+C[c][2]+'"></span>'}
function gname(k){var w=[].filter.call(d.querySelectorAll('main.'+H.lang+' .g'),function(x){return x.getAttribute('data-n')===k})[0];return w?w.querySelector('.t').textContent:''}
function seg(id,o,v){return '<div class="tabs" id="'+id+'">'+o.map(function(x){return '<button type="button" data-v="'+x[0]+'" aria-pressed="'+(x[0]===v)+'">'+x[1]+'</button>'}).join('')+'</div>'}
function segOn(id,f){$$('#'+id+' button').forEach(function(b){b.onclick=function(){f(b.getAttribute('data-v'))}})}
function refocus(s){var b=$(s);if(b)b.focus({preventScroll:true})}
/* saved game: players, score, round */
function ens(){if(!ST[key])ST[key]={pl:cp(P)};ST[key].at=Date.now();return ST[key]}
function put(){save('tools',ST)}
function fresh0(){delete ST[key];put();if(TM&&TM.g===key)stopT();setup();draw()}
function newBtn(){return '<button type="button" class="go2" id="ng">'+X('New game: clear everything','Nytt parti: nollställ allt')+'</button>'}
function newOn(){var b=$('#ng'),r=false;if(b)b.onclick=function(){if(r)return fresh0();r=true;b.textContent=X('Sure? Tap again to clear','Säkert? Tryck igen för att nollställa');setTimeout(function(){if(b.isConnected){r=false;b.textContent=X('New game: clear everything','Nytt parti: nollställ allt')}},4000)}}
function oldNote(){var s=ST[key];if(!s||!s.at||new Date(s.at).toDateString()===new Date().toDateString())return '';return '<p class="pn old">'+X('Saved from ','Sparat från ')+new Date(s.at).toLocaleDateString(L()?'sv-SE':'en-GB',{day:'numeric',month:'long'})+'.</p>'+newBtn()}
function setup(){pal=g.p||STD;var s=ST[key];if(s&&Array.isArray(s.pl)&&s.pl.length>1&&s.pl.every(function(p){return p&&C[p.c]&&typeof p.n==='string'})){P=cp(s.pl);return}
var used={},max=g.m||11;P=last.slice(0,Math.min(max,pal.length)).map(function(p){return{n:p.n,c:p.c}});
var want=P.map(function(p){return p.n&&mem[key+'|'+p.n]||p.c});P.forEach(function(p,i){p.c=null;if((pal.indexOf(want[i])>-1||mem[key+'|'+p.n]===want[i])&&C[want[i]]&&!used[want[i]]){p.c=want[i];used[p.c]=1}});
P.forEach(function(p){if(!p.c){p.c=pal.filter(function(c){return !used[c]})[0];used[p.c]=1}});if(SC[key]&&SC[key].four)pad4()}
function keep(){var n=P.map(function(p){return{n:p.n,c:C[p.c]&&STD.indexOf(p.c)>-1?p.c:null}});n.forEach(function(p,i){if(!p.c)p.c=(last[i]||{}).c||STD[i]});
if(n.length>=last.length||!g.m||n.length<Math.min(last.length,g.m,pal.length))last=n;else last=n.concat(last.slice(n.length));
P.forEach(function(p){if(p.n.trim()){mem[key+'|'+p.n]=p.c;nameOf[p.c]=p.n}});save('players',last);save('playerColors',mem);save('colorNames',nameOf);if(ST[key]){ST[key].pl=cp(P);put()}
if(TM&&TM.g===key)TM.ord.forEach(function(o){P.forEach(function(p){if(p.c===o.c)o.n=p.n})})}
/* who starts */
var VB={s:[' starts!',' börjar!'],d:[' deals!',' ger!'],e:[' is East!',' är öst!'],b:[' is the bank!',' är bank!'],w:[' is White and starts!',' är vit och börjar!'],k:[' is Black and starts!',' är svart och börjar!']},VQ={s:[' starts',' börjar'],d:[' deals',' ger'],e:[' is East',' är öst'],b:[' is the bank',' är bank'],w:[' is White',' är vit'],k:[' is Black',' är svart']};
function pt(a,r){a=(a-90)*Math.PI/180;return(160+r*Math.cos(a)).toFixed(1)+' '+(172+r*Math.sin(a)).toFixed(1)}
function turn(){var r=$('#rot');if(r)r.setAttribute('transform','rotate('+ang.toFixed(2)+' 160 172)')}
function wheel(){var s=360/P.length;$('#rot').innerHTML=P.map(function(p,i){var m=(i+.5)*s,q=pt(m,102).split(' '),x=nm(p);if(x.length>11)x=x.slice(0,10)+'…';var f=Math.min(P.length>6?15:19,Math.max(10,(P.length>6?100:170)/x.length*1.6));
return '<path d="M160 172L'+pt(i*s,146)+'A146 146 0 '+(s>180?1:0)+' 1 '+pt((i+1)*s,146)+'z" fill="'+C[p.c][2]+'" stroke="#8a8a86" stroke-width="1.5"/><text x="'+q[0]+'" y="'+q[1]+'" transform="rotate('+(P.length>6?m-90:m)+' '+q[0]+' '+q[1]+')" text-anchor="middle" dominant-baseline="central" style="font:600 '+f.toFixed(1)+'px -apple-system,sans-serif;fill:'+C[p.c][3]+'">'+esc(x)+'</text>'}).join('');turn()}
function sws(){var box=$('.sws'),base=pal.slice(),bots=g.p&&g.p[0]==='twonky';P.forEach(function(p){if(base.indexOf(p.c)<0)base.push(p.c)});if(all)STD.forEach(function(c){if(base.indexOf(c)<0)base.push(c)});
box.className='sws'+(bots?' bots':'');box.innerHTML='';base.forEach(function(c){var b=d.createElement('button'),o=P.some(function(p){return p.c===c}),l=cn(c);b.type='button';b.setAttribute('aria-pressed',o);b.setAttribute('aria-label',l);b.style.background=C[c][2];b.style.color=C[c][3];b.textContent=bots?l:(o?'✓':'');
b.onclick=function(){if(busy)return;if(o){if(P.length<3){$('.res').textContent=X('At least two must play','Minst två måste vara med');return}P=P.filter(function(p){return p.c!==c})}else{var n=nameOf[c]||'';if(P.some(function(p){return p.n===n}))n='';P.push({n:n,c:c})}delete ORD[key];keep();fresh()};box.appendChild(b)});
if(g.p&&!all&&key!=='Backgammon'&&!bots){var m=d.createElement('button');m.type='button';m.className='more';m.textContent=X('More colors','Fler färger');m.onclick=function(){all=true;sws()};box.appendChild(m)}}
function rows(){var r=$('#rows');r.innerHTML='';P.forEach(function(p){var l=d.createElement('label'),i=d.createElement('input');l.className='nm';l.innerHTML=dot(p.c);i.type='text';i.maxLength=24;i.autocomplete='off';i.value=p.n;i.placeholder=cn(p.c);i.setAttribute('aria-label',X('Name for ','Namn på ')+i.placeholder);i.oninput=function(){p.n=i.value;if(!busy)wheel();keep()};l.appendChild(i);r.appendChild(l)})}
function fresh(){sws();rows();wheel();$('.res').textContent='';$('.ord').innerHTML='';$('#spin').textContent=X('Spin','Snurra')}
var calm=function(){return matchMedia('(prefers-reduced-motion: reduce)').matches};
function spin(){if(busy)return;busy=true;$('.ord').innerHTML='';$('.res').textContent='';var my=++tick,w=rnd(P.length),p=P[w],s=360/P.length,from=ang%360,end=360-(w+.5)*s+(Math.random()-.5)*s*.8+(calm()?0:2160),D=calm()?1:4500,t0=performance.now();if(end<from)end+=360;
(function f(n){if(my!==tick)return;var x=Math.min(1,Math.max(0,(n-t0)/D));ang=from+(end-from)*(1-Math.pow(1-x,4));turn();if(x<1)requestAnimationFrame(f);else{busy=false;ORD[key]=P.slice(w).concat(P.slice(0,w)).map(function(q){return q.c});$('.res').textContent=nm(p)+VB[g.v][L()];$('#spin').textContent=X('Spin again','Snurra igen');$('#tt').hidden=false}})(t0)}
function order(){if(busy)return;var o=mix(P);ORD[key]=o.map(function(p){return p.c});$('#tt').hidden=false;$('.res').textContent=nm(o[0])+VB[g.v][L()];$('.ord').innerHTML=o.map(function(p,i){return '<li><b>'+(i+1)+'</b>'+dot(p.c)+'<span>'+esc(nm(p))+'</span></li>'}).join('')}
function question(){var a=g.q,n=G[''].q,z=key?a.concat(n):a,i;if(qi<0)i=rnd(a.length);else do{i=rnd(z.length)}while(i===qi);qi=i;$('.qc').textContent=X('Whoever ','Den som ')+z[i].split('|')[1-L()]+VQ[g.v][L()]}
function fingers(){var pad=$('#pad'),m=$('#pad p'),F={},tm=[],done=false,cols=(g.p||[]).concat(STD).filter(function(c,i,a){return a.indexOf(c)===i}),hold=X('Everyone holds one finger here','Alla håller varsitt finger här'),kp=X('Hold still … ','Håll kvar … ');
function ids(){return Object.keys(F)}function arm(){tm.forEach(clearTimeout);tm=[];var k=ids();if(k.length<2){m.textContent=k.length?X('One more finger needed','Ett finger till behövs'):hold;return}m.textContent=kp+3;[2,1].forEach(function(n,i){tm.push(setTimeout(function(){m.textContent=kp+n},1000*(i+1)))});
tm.push(setTimeout(function(){if(!pad.isConnected)return;done=true;pad.classList.add('done');var o=mix(ids());o.forEach(function(k,i){F[k].textContent=i+1;if(!i)F[k].className='win'});$('.res').textContent=cn(F[o[0]].getAttribute('data-c'))+VB[g.v][L()]},3000))}
function pos(e){var r=pad.getBoundingClientRect(),x=F[e.pointerId];x.style.left=e.clientX-r.left+'px';x.style.top=e.clientY-r.top+'px'}
pad.addEventListener('touchstart',function(e){e.preventDefault()},{passive:false});
pad.addEventListener('pointerdown',function(e){e.preventDefault();if(done){ids().forEach(function(k){F[k].remove()});F={};done=false;pad.classList.remove('done');$('.res').textContent=''}var u=ids().map(function(k){return F[k].getAttribute('data-c')}),c=cols.filter(function(x){return u.indexOf(x)<0})[0];if(!c)return;var x=d.createElement('i');x.setAttribute('data-c',c);x.style.background=C[c][2];x.style.color=C[c][3];pad.appendChild(x);F[e.pointerId]=x;try{pad.setPointerCapture(e.pointerId)}catch(z){}pos(e);arm()});
pad.addEventListener('pointermove',function(e){if(F[e.pointerId]&&!done)pos(e)});function up(e){if(done||!F[e.pointerId])return;F[e.pointerId].remove();delete F[e.pointerId];arm()}pad.addEventListener('pointerup',up);pad.addEventListener('pointercancel',up)}
function drawStart(b){var n=g.n?g.n[L()]:'';b.innerHTML=seg('md',[['0',X('Wheel','Hjulet')],['1',X('Fingers','Fingrar')],['2',X('Fun question','Kul fråga')]],String(mode))+(n?'<p class="pn">'+n+'</p>':'')+
(mode===0?'<p class="ph2">'+X('Who is playing?','Vilka är med?')+'</p><div class="sws"></div><svg viewBox="0 0 320 324" role="img" aria-label="'+X('Wheel with the players','Hjul med spelarna')+'"><g id="rot"></g><circle cx="160" cy="172" r="18" fill="var(--pg)" stroke="#8a8a86"/><path d="M143 2h34L160 38z" fill="var(--ink)" stroke="var(--pg)" stroke-width="2"/></svg><div class="res" aria-live="polite" aria-atomic="true"></div><button type="button" class="go" id="spin"></button><button type="button" class="go2" id="ord">'+X('Draw turn order','Lotta turordning')+'</button><ol class="ord"></ol><button type="button" class="go2" id="tt" hidden>'+X('Go to the timer','Gå till timern')+'</button><p class="ph2">'+X('Names (optional)','Namn (valfritt)')+'</p><div id="rows"></div>'
:mode===1?'<div id="pad"><p aria-live="polite">'+X('Everyone holds one finger here','Alla håller varsitt finger här')+'</p></div><div class="res" aria-live="polite" aria-atomic="true"></div><p class="pn">'+X('Works with as many fingers as your phone can feel. An iPhone usually manages five. The numbers show the turn order.','Fungerar med så många fingrar som telefonen känner av. En iPhone brukar klara fem. Siffrorna visar turordningen.')+'</p>'
:'<div class="qc" aria-live="polite" aria-atomic="true"></div><button type="button" class="go" id="nq">'+X('Next question','Ny fråga')+'</button>');
segOn('md',function(v){mode=+v;draw();refocus('#md [data-v="'+v+'"]')});
if(mode===0){fresh();$('#spin').onclick=spin;$('#ord').onclick=order;$('#tt').onclick=function(){tool='timer';draw();refocus('.mt [data-v=timer]')}}else if(mode===1)fingers();else{qi=-1;question();$('#nq').onclick=question}}
