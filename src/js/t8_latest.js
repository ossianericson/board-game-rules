/* "Latest / Senast" at the top of the front page: the four games and rules pages that were opened last. Saved as "senast", newest first: "p:" and an id is a game, "r:" and a title a rules page.
   A game that is saved says "in progress / pågår" there, and its tile further down has a dot. A rules page counts when something in it is tapped, because a search opens pages by itself.
   The row is only redrawn when a game or a rules page is closed. What is above the screen may then change its height, so the page is moved by the same amount */
var LAT=(function(){var a=load('senast',[]),M=[].slice.call(d.querySelectorAll('main'));if(!Array.isArray(a))a=[];a=a.filter(function(k){return typeof k==='string'&&/^[pr]:./.test(k)});
function note(k){if(a[0]===k)return;a=[k].concat(a.filter(function(x){return x!==k})).slice(0,12);save('senast',a)}
function find(m,k){var p=k[0]==='p',v=k.slice(2);return [].filter.call(m.querySelectorAll(p?'.pti':'.g'),function(x){return x.getAttribute(p?'data-play':'data-n')===v})[0]}
function tile(m,k){var e=find(m,k),l=m.lang==='sv'?1:0,p=k[0]==='p',s=function(q){return esc(e.querySelector(q).textContent)};if(!e)return '';
return '<button type="button" class="snt" data-sen="'+esc(k)+'" style="--c:'+e.style.getPropertyValue('--c')+'"><b>'+s(p?'b':'.t')+'</b><span>'+(p&&PST[k.slice(2)]?'<i>'+['in progress','pågår'][l]+'</i>':p?s('span'):['rules','regler'][l])+'</span></button>'}
function draw(){var h=H.scrollHeight,y=scrollY;M.forEach(function(m){var b=m.querySelector('.sen'),t=a.map(function(k){return tile(m,k)}).filter(function(x){return x}).slice(0,4);b.hidden=!t.length;b.innerHTML=t.length?'<h3>'+(m.lang==='sv'?'Senast':'Latest')+'</h3><div class="pgr">'+t.join('')+'</div>':'';
[].forEach.call(m.querySelectorAll('.pti'),function(e){var o=!!PST[e.getAttribute('data-play')];e.classList.toggle('on_',o);if(o)e.setAttribute('aria-description',m.lang==='sv'?'pågår':'in progress');else e.removeAttribute('aria-description')})});
if(y>200)scrollTo(0,y+H.scrollHeight-h)}
M.forEach(function(m){m.addEventListener('click',function(e){var b=e.target.closest('[data-sen]'),g=e.target.closest('.g'),k,x;
if(b){k=b.getAttribute('data-sen');if(k[0]==='p'){playOpen(k.slice(2));return}x=find(m,k);note(k);x.closest('.cat').open=true;x.open=true;x.scrollIntoView({block:'start'});return}
if(!g||e.target.closest('[data-play]'))return;/* the heading of an open page is about to close it */if(e.target.closest('summary')===g.firstElementChild&&g.open){setTimeout(draw,0);return}note('r:'+g.getAttribute('data-n'))})});
draw();return{note:note,draw:draw}})();
