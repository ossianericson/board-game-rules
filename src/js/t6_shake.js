/* Shake the phone to roll. Only in the dice tool: in the games a shake could throw away dice that somebody wants to keep (agreed with Ossian on 25 December 2026). Off from the start, the choice is saved as "skaka".
   SHK.can() is true on a phone or tablet, SHK.btn() gives the button, SHK.on() tells the choice.
   SHK.wire(element, f, say) makes the button in it work: f(strength 0-1) is called each time the hand turns during a shake, f(-1) when the shaking has stopped, and say(text) shows a line to the person.
   SHK.sense() feels the shake, without page access, tested in test_shake.js.
   An iPhone has to ask for permission, only after a tap, and forgets the answer when Safari is closed. So it is asked for again when the tool is opened */
var SHK=(function(){var on=load('skaka',0)===1,w=null,ear=null,got=false;
/* give it ms and the acceleration without gravity (m/s2). Answers 1 for each turn of the hand during a shake, 2 when the shaking has stopped, else 0.
   A shake is four strong pulls, each the opposite way of the one before and 55-320 ms after it. Putting the phone down, walking with it or handing it over is weaker or has fewer pulls */
function sense(){var s=[0,0,0],u=null,at=0,hot=0,k=0,was=0;return function(t,a){var i,l,n,z=1-Math.exp(-Math.max(1,Math.min(100,t-was))/14);was=t;/* evened out over 14 ms, so that a knock against the table does not count */for(i=0;i<3;i++)s[i]+=(a[i]-s[i])*z;l=Math.sqrt(s[0]*s[0]+s[1]*s[1]+s[2]*s[2]);if(l>5)hot=t;
if(u&&(t-at>320||k>2&&t-hot>180)){n=k;u=null;k=0;if(n>2)return 2}
/* harder to begin than to go on */if(l<(k>2?6:10))return 0;if(u){if(t-at<55||(s[0]*u[0]+s[1]*u[1]+s[2]*u[2])/l>-.3)return 0;k++}u=[s[0]/l,s[1]/l,s[2]/l];at=t;return k>1?1:0}}
function can(){return typeof window.DeviceMotionEvent!=='undefined'&&(navigator.maxTouchPoints>0||'ontouchstart' in window)}
function deaf(){if(ear)removeEventListener('devicemotion',ear);ear=null}
function listen(){if(ear)return;var f=sense(),g=null;got=false;ear=function(e){var a=e.acceleration,v,r;if(a&&a.x!=null)v=[a.x,a.y,a.z];else{/* no value without gravity: take away what is always there */a=e.accelerationIncludingGravity;if(!a||a.x==null)return;v=[a.x,a.y,a.z];g=g?g.map(function(x,i){return x+(v[i]-x)*.1}):v;v=v.map(function(x,i){return x-g[i]})}
got=true;if(!w||!w.b.isConnected||!w.b.getClientRects().length){deaf();return}if(PC)return;/* a game lies on top */r=f(performance.now(),v);if(r)w.f(r===2?-1:Math.min(1,Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2])/32))};addEventListener('devicemotion',ear)}
function set(v,t){on=v;save('skaka',v?1:0);if(!v)deaf();[].forEach.call(d.querySelectorAll('.shk'),mark);if(w)w.say(t)}
function start(first){var M=window.DeviceMotionEvent;function go(){listen();if(first)set(true,X('Shake the phone. The dice roll when you stop.','Skaka telefonen. Tärningarna slås när du slutar.'));setTimeout(function(){if(ear&&!got)set(false,X('This device does not feel movements.','Den här enheten känner inte av rörelser.'))},1500)}
if(typeof M.requestPermission!=='function'){go();return}M.requestPermission().then(function(r){if(r==='granted')go();else set(false,X('Safari said no. Close Safari completely and open the page again, and it asks once more.','Safari sa nej. Stäng Safari helt och öppna sidan igen, så frågar den en gång till.'))},function(){/* not from a tap. If it was allowed earlier it works anyway */if(on)listen()})}
function mark(b){b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',X('Shake to roll','Skaka för att slå'));b.title=b.getAttribute('aria-label');b.classList.toggle('on',on)}
function btn(){return can()?'<button type="button" class="shk"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><rect x="7.500" y="3.500" width="9" height="17" rx="2"/><path d="M11 17.500h2M4.500 8v8M1.500 10v4M19.500 8v8M22.500 10v4"/></svg></button>':''}
function wire(e,f,say){var b=e.querySelector('.shk');if(!b)return;w={b:b,f:f,say:say};mark(b);b.onclick=function(){if(on)set(false,'');else start(true)};if(on)start(false)}
return{can:can,btn:btn,wire:wire,sense:sense,on:function(){return on&&can()}}})();
