/* Card lookup on a game's rules page: by number (digit keypad) or by name. The cards come from src/cards, the format is in CLAUDE.md.
   A box per language shares one state, so the language switch keeps what was typed. No <details> here: the switch matches them by position */
(function(){var K=/*CARDS*/,MAX=12;
[].forEach.call(d.querySelectorAll('.en .kx'),function(b0){var id=b0.getAttribute('data-kx'),D=K[id];if(!D)return;
var B=[b0,[].filter.call(d.querySelectorAll('.sv .kx'),function(b){return b.getAttribute('data-kx')===id})[0]],mode='n',q={n:'',t:''},open={};
/* card: 0 number, 1 name, 2 type, 3 cost, 4 tags, 5 set, then en+sv of 6 requirement, 8 points, 10 effect, 12 easily missed */
function plain(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’.]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
var C=D.c.map(function(c,i){var w=plain(c[1]).split(' '),m=/^([A-Z]*)0*(\d+)([A-Z]?)$/.exec(c[0]);return{i:i,c:c,w:w,l:m?(m[1]+m[3]).toLowerCase():'',k:m?+m[2]:-1,z:m?(m[1]+(+m[2])+m[3]).toLowerCase():''}});
/* a card that comes again in a later set, with the same number and name, is replaced by it. o = the older one, y = the newer one */
var ST=Object.keys(D.set),RP=[];C.forEach(function(x){if(x.c[0])C.forEach(function(y){if(y.i>x.i&&y.c[0]===x.c[0]&&y.c[1]===x.c[1]&&ST.indexOf(y.c[5])>ST.indexOf(x.c[5])){x.y=y;y.o=x;RP.push(x)}})});
function rep(x,l){var a=x.y?D.set[x.y.c[5]][l]:'',b=x.o?D.set[x.o.c[5]][l].toLowerCase():'';return x.y?(l?'Byts ut mot ett nytt kort i '+a:'Replaced by a new card in '+a):x.o?(l?'Ersätter kortet i '+b+'et':'Replaces the card in the '+b):''}
/* "001–208", worked out from the cards without a letter */
var rng=(function(){var a=C.filter(function(x){return x.k>-1&&!x.l}).sort(function(x,y){return x.k-y.k}),r=[];a.forEach(function(x){var t=r[r.length-1];if(t&&x.k<=t[1].k+1)t[1]=x;else r.push([x,x])});return r.map(function(t){return t[0]===t[1]?t[0].c[0]:t[0].c[0]+'–'+t[1].c[0]}).join(', ')})();
function byNum(s){var m=/^([a-z]*)0*(\d+)([a-z]?)$/.exec(s.toLowerCase().replace(/[^a-z0-9]/g,''));if(!m)return[];var a=m[1]+m[3];return C.filter(function(x){return x.k>-1&&(a?x.z===m[1]+(+m[2])+m[3]:x.k===+m[2])}).sort(function(x,y){return x.l<y.l?-1:x.l>y.l?1:x.i-y.i})}
function byName(s){var p=plain(s),t=p.replace(/ /g,''),r=[];if(t.length<2)return r;
C.forEach(function(x){var v=9,j,n=x.w.join('');if(n===t)v=0;else{for(j=0;j<x.w.length&&v>2;j++)if(x.w.slice(j).join('').indexOf(t)===0)v=j?2:1;if(v>2&&x.w.some(function(w){return w.indexOf(t)>-1}))v=3}if(v<9)r.push([v,x])});
return byNum(t).concat(r.sort(function(a,b){return a[0]-b[0]||a[1].i-b[1].i}).map(function(a){return a[1]})).filter(function(x,i,a){return a.indexOf(x)===i})}
function e(s){return String(s).replace(/&/g,'&amp;').replace(/[<]/g,'&lt;').replace(/"/g,'&quot;')}
function txt(s,l){return e(s.replace(/\{(\w+)\}/g,function(m,k){return D.note[k][l]}))}
function cost(c,l){return c[3]===''?'':D.type[c[2]][l?4:3].replace('{}',c[3]).replace(' M€','\u00a0M€')}
function head(x,l){var c=x.c;return(c[0]?'<i>'+c[0]+'</i>':'')+'<b>'+e(c[1])+'</b><em>'+e(cost(c,l))+'</em>'}
function body(x,l){var c=x.c,T=D.type[c[2]],pay=[],w=[['Requirement','Krav'],['Points','Poäng'],['Effect','Effekt'],['Easily missed','Lätt att missa']];
var tg=c[4]?c[4].split(' ').map(function(t){var v=D.tag[t],h=v.length/2,p=h>1&&v[l*h+1];if(p&&pay.indexOf(p)<0)pay.push(p);return'<span>'+e(v[l*h])+'</span>'}).join(''):'<span class="kx-0">'+(D.z?e(D.z[l]):l?'inga märken':'no tags')+'</span>';
function row(k,o){var s=c[o+l];return s?'<dt>'+w[k][l]+'</dt><dd'+(k===3?' class="kx-m"':'')+'>'+txt(s,l).split(' // ').map(function(p){return'<p>'+p+'</p>'}).join('')+'</dd>':''}
return'<div class="kx-b"><p class="kx-t"><span class="kx-y">'+e(T[l?2:1])+'</span>'+tg+'<span class="kx-s">'+e(D.set[c[5]][l])+'</span></p>'+(x.y||x.o?'<p class="kx-q'+(x.y?' kx-old':'')+'">'+e(rep(x,l))+'</p>':'')+(pay.length&&c[3]!==''&&c[0]?'<p class="kx-p">'+e(pay.join(', ').replace(/^./,function(a){return a.toUpperCase()}))+'.</p>':'')+'<dl>'+row(0,6)+row(2,10)+row(1,8)+row(3,12)+'</dl></div>'}
function list(l){var s=q[mode].trim(),r,o;
if(!s||(mode==='n'&&/^0{1,2}$/.test(s)))return'<p class="kx-h">'+e(D.h[l])+'</p>'+ST.map(function(k){var a=RP.filter(function(x){return x.y.c[5]===k});return a.length?'<p class="kx-h kx-rl"><b>'+e(D.set[k][l])+'</b>'+(l?' byter ut '+a.length+' kort i grundspelet: ':' replaces '+a.length+' cards in the base game: ')+a.map(function(x){return x.c[0]}).join(', ')+'.</p>':''}).join('');
if(mode==='n'){r=byNum(s);if(!r.length)return'<p class="kx-h kx-no">'+(l?'Inget kort har nummer ':'No card has the number ')+e(s)+'. '+(l?'Här finns ':'The cards here are ')+rng+'.</p>'}
else{r=byName(s);if(!r.length)return plain(s).length<2?'<p class="kx-h">'+(l?'Skriv minst två bokstäver av det engelska namnet.':'Type at least two letters of the name.')+'</p>':'<p class="kx-h kx-no">'+(l?'Inget kort heter så. Namnen står på engelska, som på korten.':'No card has that name. Check the spelling or type fewer letters.')+'</p>'}
o=r.slice(0,MAX).map(function(x,j){var col=' style="--k:'+D.type[x.c[2]][0]+'"',on=x.i in open?open[x.i]:mode==='n'||r.length===1||(j===0&&x.w.join('')===plain(s).replace(/ /g,''));
return r.length===1?'<article class="kx-c"'+col+'><h4>'+head(x,l)+'</h4>'+body(x,l)+'</article>':'<article class="kx-c"'+col+'><h4><button type="button" data-i="'+x.i+'" aria-expanded="'+on+'">'+head(x,l)+'</button></h4>'+(on?body(x,l):'')+'</article>'}).join('');
return o+(r.length>MAX?'<p class="kx-h">'+(r.length-MAX)+(l?' kort till. Skriv mer av namnet.':' more cards. Type more of the name.')+'</p>':'')}
function draw(l,only){B.forEach(function(b,k){if(!b||(only&&k!==l))return;var i=b.querySelector('input'),n=mode==='n';if(i.value!==q[mode])i.value=q[mode];
i.setAttribute('inputmode',n?'numeric':'text');i.setAttribute('aria-label',n?(k?'Kortnummer':'Card number'):(k?'Kortets namn':'Card name'));i.placeholder=n?(k?'Kortnummer':'Card number'):(k?'Namn på engelska':'Card name');
b.querySelector('.kx-x').hidden=!q[mode];[].forEach.call(b.querySelectorAll('[data-m]'),function(t){t.setAttribute('aria-pressed',t.getAttribute('data-m')===mode)});b.querySelector('.kx-r').innerHTML=list(k)})}
B.forEach(function(b,l){if(!b)return;
b.innerHTML='<p class="kx-l">'+(l?'Slå upp ett kort':'Look up a card')+'</p><div class="kx-g" role="group"><button type="button" data-m="n">'+(l?'Nummer':'Number')+'</button><button type="button" data-m="t">'+(l?'Namn':'Name')+'</button></div><div class="kx-f"><input type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><button type="button" class="kx-x" hidden aria-label="'+(l?'Töm':'Clear')+'">×</button></div><div class="kx-r" aria-live="polite"></div>';
var i=b.querySelector('input');
i.addEventListener('input',function(){q[mode]=i.value;open={};draw()});
i.addEventListener('focus',function(){setTimeout(function(){try{i.setSelectionRange(0,i.value.length)}catch(x){}},0)});
i.addEventListener('keydown',function(v){if(v.key==='Enter')i.blur()});
b.querySelector('.kx-x').onclick=function(){q[mode]='';open={};draw();i.focus()};
[].forEach.call(b.querySelectorAll('[data-m]'),function(t){t.onclick=function(){mode=t.getAttribute('data-m');open={};i.blur();draw();i.focus()}});
b.querySelector('.kx-r').onclick=function(v){var t=v.target.closest('[data-i]');if(!t)return;open[t.getAttribute('data-i')]=t.getAttribute('aria-expanded')!=='true';draw();var n=b.querySelector('[data-i="'+t.getAttribute('data-i')+'"]');if(n)n.focus({preventScroll:true})}});
draw()})})();
