/* Dice sounds, made here: no sound files. Off from the start, the choice is saved as "snd".
   SND.btn(class) gives the button, SND.wire(element) makes the buttons in it work. SND.hits([[seconds from now, strength 0-1, kind]]) plays knocks: kind 0 on the table, 1 die against die. SND.stop() silences what has not sounded yet.
   Nothing is created until the sound is on. An iPhone wants a tap before the first sound, so every tap wakes it */
var SND=(function(){var on=load('snd',0)===1,cx=null,out=null,B=[[],[]],live=[];
/* one knock as numbers from -1 to 1: a click, a few tones that die away fast, and for the table a dull thump. Different each time */
function knock(rate,kind,ran){var n=Math.floor(rate*(kind?.05:.11)),a=new Float32Array(n),f=(kind?[2300,3900,6100]:[720,1480,2650]).map(function(x){return x*(.88+ran()*.24)}),d=kind?[.007,.005,.003]:[.016,.010,.006],g=kind?[.5,.35,.2]:[.42,.3,.16],m=0,i,j,t,y,lp=0;
for(i=0;i<n;i++){t=i/rate;lp+=((ran()*2-1)-lp)*(kind?.7:.45);y=lp*(kind?.5:.75)*Math.exp(-t/(kind?.0016:.0032));for(j=0;j<3;j++)y+=g[j]*Math.sin(6.2832*f[j]*t)*Math.exp(-t/d[j]);if(!kind)y+=.5*Math.sin(6.2832*150*t)*Math.exp(-t/.024);y*=Math.min(1,i/(rate*.0004))*Math.min(1,(n-i)/(rate*.004));a[i]=y;m=Math.max(m,Math.abs(y))}
for(i=0;i<n;i++)a[i]*=.9/m;return a}
function wake(){if(!on)return null;try{if(!cx){var A=window.AudioContext||window.webkitAudioContext;if(!A)return null;try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}cx=new A();out=cx.createGain();out.gain.value=.55;out.connect(cx.destination);
for(var k=0;k<2;k++)for(var i=0;i<4;i++){var a=knock(cx.sampleRate,k,Math.random),b=cx.createBuffer(1,a.length,cx.sampleRate);b.getChannelData(0).set(a);B[k].push(b)}}if(cx.state!=='running'&&cx.resume){var p=cx.resume();if(p&&p.catch)p.catch(function(){})}return cx}catch(e){cx=null;return null}}
function stop(){live.forEach(function(s){try{s.stop()}catch(e){}});live=[]}
function hits(h){if(!on||!h||!h.length||!wake())return 0;stop();var t0=cx.currentTime+.01,last=-1,n=0;h.slice().sort(function(a,b){return a[0]-b[0]}).forEach(function(x){if(x[0]-last<.012||n>59)return;last=x[0];n++;var s=cx.createBufferSource(),g=cx.createGain(),v=Math.max(0,Math.min(1,x[1]));s.buffer=B[x[2]?1:0][Math.floor(Math.random()*4)];s.playbackRate.value=.9+Math.random()*.2;g.gain.value=(x[2]?.35:1)*(.08+.92*v*v);s.connect(g);g.connect(out);s.start(t0+x[0]);live.push(s)});return n}
function set(v){on=!!v;save('snd',on?1:0);if(on)hits([[0,.8,0],[.09,.4,0],[.15,.2,0]]);else stop();[].forEach.call(d.querySelectorAll('.snd'),mark)}
function mark(b){b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',X('Dice sounds','Tärningsljud'));b.title=on?X('Sound on','Ljud på'):X('Sound off','Ljud av');b.classList.toggle('on',on)}
function btn(c){return '<button type="button" class="snd '+(c||'')+'"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 9.500v5h3.500L11.500 19V5L6.500 9.500z" fill="currentColor"/><path class="s1" d="M14.500 9a4 4 0 010 6M17 6.500a7.500 7.500 0 010 11"/><path class="s0" d="M15 9.500l5 5M20 9.500l-5 5"/></svg></button>'}
function wire(e){[].forEach.call(e.querySelectorAll('.snd'),function(b){mark(b);b.onclick=function(){set(!on)}})}
if(d.addEventListener)d.addEventListener('click',function(){if(on&&(!cx||cx.state!=='running'))wake()},true);
return{btn:btn,wire:wire,hits:hits,stop:stop,knock:knock,on:function(){return on}}})();
